#pragma once

#include <algorithm>
#include <array>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <ctime>
#include <filesystem>
#include <fstream>
#include <iomanip>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <vector>

#include "json_mini.hpp"
#include "stats_engine.hpp"

namespace cssquest {

namespace fs = std::filesystem;

struct QuestionKey {
  std::string id;
  std::string domain;
  std::string correct_text;
};

class GameEngine {
public:
  explicit GameEngine(fs::path root_dir)
      : root_dir_(std::move(root_dir)),
        db_path_(root_dir_ / "data" / "students_db.json"),
        csv_path_(root_dir_ / "data" / "research_records.csv"),
        start_time_(std::chrono::steady_clock::now()) {
    init_question_keys();
    load_db();
  }

  JsonValue get_health() {
    std::lock_guard<std::mutex> lock(mu_);
    auto now = std::chrono::steady_clock::now();
    long long uptime = std::chrono::duration_cast<std::chrono::seconds>(now - start_time_).count();

    int paired_count = 0;
    const auto& students = db_.get("students").as_object();
    for (const auto& kv : students) {
      if (!kv.second.get("preTest").is_null() && !kv.second.get("postTest").is_null()) {
        paired_count++;
      }
    }

    JsonValue res = JsonValue::object();
    res["ok"] = true;
    res["engine"] = "CSSQuest C++20 Engine";
    res["version"] = "2.0.0";
    res["school"] = "Calamba Integrated School";
    res["stack"] = JsonValue(JsonValue::Array{
        "C++20 (Winsock2 HTTP + Stats Engine)",
        "HTML5 Canvas 2D RPG",
        "CSS3 Cyber-Workbench UI",
        "JavaScript ES6+ Client",
        "SQL Schema + JSON/CSV Store"
    });
    res["uptimeSec"] = uptime;
    res["studentsCount"] = static_cast<int>(students.size());
    res["pairedRecordsCount"] = paired_count;
    return res;
  }

  JsonValue get_or_create_profile(const std::string& raw_id) {
    std::lock_guard<std::mutex> lock(mu_);
    std::string id = sanitize_id(raw_id);
    auto& students = db_["students"].as_object_mut();
    auto it = students.find(id);
    if (it == students.end()) {
      students[id] = make_default_student(id);
      save_db_locked();
    }
    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["student"] = students[id];
    out["rank"] = compute_rank_info(students[id].get("xp").as_int(0));
    return out;
  }

  JsonValue save_profile(const JsonValue& payload) {
    std::lock_guard<std::mutex> lock(mu_);
    std::string id = sanitize_id(payload.get("studentId").as_string_or("default_explorer"));
    auto& students = db_["students"].as_object_mut();
    JsonValue current = students.count(id) ? students[id] : make_default_student(id);

    const auto& incoming = payload.contains("state") ? payload.get("state") : payload;
    if (incoming.contains("profile") && incoming.get("profile").is_object()) {
      current["profile"] = incoming.get("profile");
    }
    if (incoming.contains("settings") && incoming.get("settings").is_object()) {
      current["settings"] = incoming.get("settings");
    }
    if (incoming.contains("xp") && incoming.get("xp").is_number()) {
      current["xp"] = std::max(0, incoming.get("xp").as_int(0));
    }
    if (incoming.contains("hintTokens") && incoming.get("hintTokens").is_number()) {
      current["hintTokens"] = std::max(0, incoming.get("hintTokens").as_int(3));
    }
    if (incoming.contains("completedQuests") && incoming.get("completedQuests").is_object()) {
      current["completedQuests"] = incoming.get("completedQuests");
    }
    if (incoming.contains("completedLabs") && incoming.get("completedLabs").is_object()) {
      current["completedLabs"] = incoming.get("completedLabs");
    }
    if (incoming.contains("masteredGuides") && incoming.get("masteredGuides").is_object()) {
      current["masteredGuides"] = incoming.get("masteredGuides");
    }
    if (incoming.contains("badges") && incoming.get("badges").is_array()) {
      current["badges"] = incoming.get("badges");
    }
    if (incoming.contains("worldCollectibles") && incoming.get("worldCollectibles").is_object()) {
      current["worldCollectibles"] = incoming.get("worldCollectibles");
    }
    if (incoming.contains("preTest")) {
      current["preTest"] = incoming.get("preTest");
    }
    if (incoming.contains("postTest")) {
      current["postTest"] = incoming.get("postTest");
    }
    if (incoming.contains("isoRatings") && incoming.get("isoRatings").is_object()) {
      current["isoRatings"] = incoming.get("isoRatings");
    }

    current["studentId"] = id;
    current["updatedAt"] = current_timestamp();
    students[id] = current;
    save_db_locked();

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["student"] = current;
    out["rank"] = compute_rank_info(current.get("xp").as_int(0));
    return out;
  }

  JsonValue reset_profile(const std::string& raw_id) {
    std::lock_guard<std::mutex> lock(mu_);
    std::string id = sanitize_id(raw_id);
    db_["students"][id] = make_default_student(id);
    save_db_locked();
    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["student"] = db_["students"][id];
    out["rank"] = compute_rank_info(0);
    return out;
  }

  JsonValue verify_lab(const JsonValue& payload) {
    std::string lab_id = payload.get("labId").as_string();
    if (lab_id == "hardware") return verify_hardware_lab(payload);
    if (lab_id == "network") return verify_network_lab(payload);
    if (lab_id == "server") return verify_server_lab(payload);
    if (lab_id == "diagnostic") return verify_diagnostic_lab(payload);

    JsonValue err = JsonValue::object();
    err["ok"] = false;
    err["passed"] = false;
    err["message"] = "Unknown labId: " + lab_id;
    return err;
  }

  JsonValue score_assessment(const JsonValue& payload) {
    std::lock_guard<std::mutex> lock(mu_);
    std::string id = sanitize_id(payload.get("studentId").as_string_or("default_explorer"));
    std::string mode = payload.get("mode").as_string_or("pre");
    const auto& responses = payload.get("responses").as_array();

    const auto& key_map = (mode == "post") ? post_keys_ : pre_keys_;
    std::map<std::string, std::pair<int, int>> domain_counts = {
        {"sop1_1", {0, 0}},
        {"sop1_2", {0, 0}},
        {"sop1_3", {0, 0}},
        {"sop1_4", {0, 0}}
    };

    int total_correct = 0;
    int total_items = static_cast<int>(key_map.size());
    JsonValue item_results = JsonValue::array();

    for (const auto& resp : responses) {
      std::string qid = resp.get("id").as_string();
      std::string selected_text = resp.get("selectedText").as_string();
      auto it = key_map.find(qid);
      if (it == key_map.end()) continue;

      const QuestionKey& qk = it->second;
      bool is_ok = (selected_text == qk.correct_text);
      if (is_ok) total_correct++;

      domain_counts[qk.domain].second += 1;
      if (is_ok) domain_counts[qk.domain].first += 1;

      JsonValue r = JsonValue::object();
      r["id"] = qid;
      r["correct"] = is_ok;
      r["expected"] = qk.correct_text;
      item_results.push_back(std::move(r));
    }

    JsonValue domain_pcts = JsonValue::object();
    for (const auto& kv : domain_counts) {
      int ok = kv.second.first;
      int tot = std::max(1, kv.second.second);
      domain_pcts[kv.first] = static_cast<int>(std::llround((static_cast<double>(ok) / tot) * 100.0));
    }

    int total_pct = static_cast<int>(
        std::llround((static_cast<double>(total_correct) / std::max(1, total_items)) * 100.0));

    JsonValue result = JsonValue::object();
    result["totalCorrect"] = total_correct;
    result["totalItems"] = total_items;
    result["totalPct"] = total_pct;
    result["domainPcts"] = domain_pcts;
    result["timestamp"] = current_timestamp();
    result["gradedBy"] = "C++20 Assessment Engine";

    auto& students = db_["students"].as_object_mut();
    if (!students.count(id)) {
      students[id] = make_default_student(id);
    }
    if (mode == "post") {
      students[id]["postTest"] = result;
    } else {
      students[id]["preTest"] = result;
    }
    students[id]["updatedAt"] = current_timestamp();
    save_db_locked();

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["mode"] = mode;
    out["result"] = result;
    out["itemResults"] = item_results;
    return out;
  }

  JsonValue get_research_stats(bool include_demo_cohort) {
    std::lock_guard<std::mutex> lock(mu_);
    std::vector<PairedSample> samples;

    if (include_demo_cohort) {
      // Illustrative 15-learner Calamba Integrated School pilot cohort simulation
      // explicitly flagged in UI as simulated sample data for demonstration.
      const std::array<std::pair<double, double>, 15> sim = {{
          {42, 83}, {50, 92}, {58, 92}, {42, 75}, {67, 100},
          {50, 83}, {33, 75}, {58, 92}, {50, 83}, {67, 92},
          {42, 83}, {58, 83}, {50, 92}, {42, 75}, {58, 92}
      }};
      for (size_t i = 0; i < sim.size(); ++i) {
        PairedSample ps;
        ps.student_id = "sim_" + std::to_string(i + 1);
        ps.student_name = "Pilot Learner " + std::to_string(i + 1);
        ps.pre_pct = sim[i].first;
        ps.post_pct = sim[i].second;
        samples.push_back(ps);
      }
    } else {
      const auto& students = db_.get("students").as_object();
      for (const auto& kv : students) {
        const auto& st = kv.second;
        if (!st.get("preTest").is_null() && !st.get("postTest").is_null()) {
          PairedSample ps;
          ps.student_id = kv.first;
          ps.student_name = st.get("profile").get("name").as_string_or("ICT Explorer");
          ps.pre_pct = st.get("preTest").get("totalPct").as_number(0.0);
          ps.post_pct = st.get("postTest").get("totalPct").as_number(0.0);
          samples.push_back(ps);
        }
      }
    }

    PairedTTestResult ttest = compute_paired_ttest(samples);

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["isDemoCohort"] = include_demo_cohort;
    out["pairedTTest"] = paired_ttest_to_json(ttest);
    out["isoSummary"] = compute_iso_summary_locked();
    return out;
  }

  JsonValue get_leaderboard() {
    std::lock_guard<std::mutex> lock(mu_);
    struct Row {
      std::string id;
      std::string name;
      std::string section;
      std::string avatar;
      int xp;
      int level;
      std::string rank_title;
      int quests_cleared;
      int labs_cleared;
      int badges_count;
      int pre_pct;
      int post_pct;
    };

    std::vector<Row> rows;
    const auto& students = db_.get("students").as_object();
    for (const auto& kv : students) {
      const auto& st = kv.second;
      int xp = st.get("xp").as_int(0);
      JsonValue rk = compute_rank_info(xp);
      Row r;
      r.id = kv.first;
      r.name = st.get("profile").get("name").as_string_or("ICT Explorer");
      r.section = st.get("profile").get("section").as_string_or("Calamba Integrated School · ICT");
      r.avatar = st.get("profile").get("avatar").as_string_or("CI");
      r.xp = xp;
      r.level = rk.get("level").as_int(1);
      r.rank_title = rk.get("title").as_string_or("Apprentice Technician");
      r.quests_cleared = static_cast<int>(st.get("completedQuests").as_object().size());
      r.labs_cleared = static_cast<int>(st.get("completedLabs").as_object().size());
      r.badges_count = static_cast<int>(st.get("badges").as_array().size());
      r.pre_pct = st.get("preTest").is_null() ? -1 : st.get("preTest").get("totalPct").as_int(-1);
      r.post_pct = st.get("postTest").is_null() ? -1 : st.get("postTest").get("totalPct").as_int(-1);
      rows.push_back(std::move(r));
    }

    std::sort(rows.begin(), rows.end(), [](const Row& a, const Row& b) {
      if (a.xp != b.xp) return a.xp > b.xp;
      return a.quests_cleared > b.quests_cleared;
    });

    JsonValue list = JsonValue::array();
    for (const auto& r : rows) {
      JsonValue item = JsonValue::object();
      item["studentId"] = r.id;
      item["name"] = r.name;
      item["section"] = r.section;
      item["avatar"] = r.avatar;
      item["xp"] = r.xp;
      item["level"] = r.level;
      item["rankTitle"] = r.rank_title;
      item["questsCleared"] = r.quests_cleared;
      item["labsCleared"] = r.labs_cleared;
      item["badgesCount"] = r.badges_count;
      item["prePct"] = r.pre_pct >= 0 ? JsonValue(r.pre_pct) : JsonValue(nullptr);
      item["postPct"] = r.post_pct >= 0 ? JsonValue(r.post_pct) : JsonValue(nullptr);
      list.push_back(std::move(item));
    }

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["leaderboard"] = list;
    return out;
  }

  std::string export_csv_text() {
    std::lock_guard<std::mutex> lock(mu_);
    return build_csv_locked();
  }

private:
  fs::path root_dir_;
  fs::path db_path_;
  fs::path csv_path_;
  std::chrono::steady_clock::time_point start_time_;
  std::mutex mu_;
  JsonValue db_;
  std::map<std::string, QuestionKey> pre_keys_;
  std::map<std::string, QuestionKey> post_keys_;

  static std::string sanitize_id(const std::string& raw) {
    std::string out;
    for (char c : raw) {
      if (std::isalnum(static_cast<unsigned char>(c)) || c == '_' || c == '-') {
        out.push_back(c);
      }
    }
    if (out.empty()) out = "default_explorer";
    if (out.size() > 48) out.resize(48);
    return out;
  }

  static std::string current_timestamp() {
    auto now = std::chrono::system_clock::now();
    std::time_t t = std::chrono::system_clock::to_time_t(now);
    std::tm tm_val{};
#ifdef _WIN32
    localtime_s(&tm_val, &t);
#else
    localtime_r(&t, &tm_val);
#endif
    std::ostringstream oss;
    oss << std::put_time(&tm_val, "%Y-%m-%d %H:%M:%S");
    return oss.str();
  }

  static JsonValue compute_rank_info(int xp) {
    struct RankDef {
      int level;
      int min_xp;
      const char* title;
    };
    static const std::array<RankDef, 6> ranks = {{
        {1, 0, "Apprentice Technician"},
        {2, 150, "Hardware Initiate"},
        {3, 350, "Network Ranger"},
        {4, 650, "Server Sentinel"},
        {5, 1000, "Systems Diagnostician"},
        {6, 1450, "CSS NC II Grandmaster"}
    }};

    RankDef cur = ranks[0];
    const RankDef* next = &ranks[1];
    for (size_t i = 0; i < ranks.size(); ++i) {
      if (xp >= ranks[i].min_xp) {
        cur = ranks[i];
        next = (i + 1 < ranks.size()) ? &ranks[i + 1] : nullptr;
      }
    }
    int pct = 100;
    if (next != nullptr) {
      pct = std::clamp(
          static_cast<int>(std::llround(
              static_cast<double>(xp - cur.min_xp) / std::max(1, next->min_xp - cur.min_xp) * 100.0)),
          0, 100);
    }
    JsonValue rk = JsonValue::object();
    rk["level"] = cur.level;
    rk["title"] = cur.title;
    rk["xp"] = xp;
    rk["nextXp"] = next ? next->min_xp : cur.min_xp;
    rk["progressPct"] = pct;
    return rk;
  }

  static JsonValue make_default_student(const std::string& id) {
    JsonValue profile = JsonValue::object();
    profile["name"] = "ICT Explorer";
    profile["section"] = "Calamba Integrated School · ICT Track";
    profile["avatar"] = "CIS";

    JsonValue settings = JsonValue::object();
    settings["theme"] = "dark";
    settings["sound"] = true;
    settings["unlockAll"] = false;
    settings["demoCohort"] = false;

    JsonValue st = JsonValue::object();
    st["studentId"] = id;
    st["profile"] = profile;
    st["settings"] = settings;
    st["xp"] = 0;
    st["hintTokens"] = 3;
    st["completedQuests"] = JsonValue::object();
    st["completedLabs"] = JsonValue::object();
    st["masteredGuides"] = JsonValue::object();
    st["worldCollectibles"] = JsonValue::object();
    st["badges"] = JsonValue::array();
    st["preTest"] = JsonValue(nullptr);
    st["postTest"] = JsonValue(nullptr);
    st["isoRatings"] = JsonValue::object();
    st["updatedAt"] = current_timestamp();
    return st;
  }

  void load_db() {
    fs::create_directories(root_dir_ / "data");
    std::ifstream in(db_path_);
    if (in.is_open()) {
      std::ostringstream ss;
      ss << in.rdbuf();
      JsonValue parsed;
      if (JsonValue::parse(ss.str(), parsed) && parsed.is_object() && parsed.contains("students")) {
        db_ = std::move(parsed);
        return;
      }
    }
    db_ = JsonValue::object();
    db_["students"] = JsonValue::object();
    db_["students"]["default_explorer"] = make_default_student("default_explorer");
    save_db_locked();
  }

  void save_db_locked() {
    fs::create_directories(root_dir_ / "data");
    {
      std::ofstream out(db_path_, std::ios::trunc);
      if (out.is_open()) {
        out << db_.dump(2) << "\n";
      }
    }
    {
      std::ofstream csv_out(csv_path_, std::ios::trunc);
      if (csv_out.is_open()) {
        csv_out << build_csv_locked();
      }
    }
  }

  static std::string csv_escape(const std::string& val) {
    std::string out = "\"";
    for (char c : val) {
      if (c == '"') out += "\"\"";
      else out.push_back(c);
    }
    out.push_back('"');
    return out;
  }

  std::string build_csv_locked() const {
    std::ostringstream csv;
    csv << "student_id,name,section,xp,rank_level,quests_cleared,labs_cleared,badges_count,"
           "pre_pct,post_pct,gain_pts,norm_gain_pct,iso_mean,updated_at\n";
    const auto& students = db_.get("students").as_object();
    for (const auto& kv : students) {
      const auto& st = kv.second;
      int xp = st.get("xp").as_int(0);
      int lvl = compute_rank_info(xp).get("level").as_int(1);
      int q_cnt = static_cast<int>(st.get("completedQuests").as_object().size());
      int l_cnt = static_cast<int>(st.get("completedLabs").as_object().size());
      int b_cnt = static_cast<int>(st.get("badges").as_array().size());

      bool has_pre = !st.get("preTest").is_null();
      bool has_post = !st.get("postTest").is_null();
      double pre_v = has_pre ? st.get("preTest").get("totalPct").as_number(0.0) : -1.0;
      double post_v = has_post ? st.get("postTest").get("totalPct").as_number(0.0) : -1.0;

      std::string gain_str;
      std::string norm_str;
      if (has_pre && has_post) {
        double d = post_v - pre_v;
        std::ostringstream g1, g2;
        g1 << std::fixed << std::setprecision(1) << d;
        gain_str = g1.str();
        if (pre_v < 100.0) {
          g2 << std::fixed << std::setprecision(1) << ((d / (100.0 - pre_v)) * 100.0);
          norm_str = g2.str();
        }
      }

      const auto& iso = st.get("isoRatings").as_object();
      double iso_sum = 0.0;
      int iso_cnt = 0;
      for (const auto& ikv : iso) {
        if (ikv.second.is_number()) {
          iso_sum += ikv.second.as_number();
          iso_cnt++;
        }
      }
      std::string iso_mean_str = "";
      if (iso_cnt > 0) {
        std::ostringstream im;
        im << std::fixed << std::setprecision(2) << (iso_sum / iso_cnt);
        iso_mean_str = im.str();
      }

      csv << csv_escape(kv.first) << ","
          << csv_escape(st.get("profile").get("name").as_string_or("ICT Explorer")) << ","
          << csv_escape(st.get("profile").get("section").as_string_or("")) << ","
          << xp << "," << lvl << "," << q_cnt << "," << l_cnt << "," << b_cnt << ","
          << (has_pre ? std::to_string(static_cast<int>(pre_v)) : "") << ","
          << (has_post ? std::to_string(static_cast<int>(post_v)) : "") << ","
          << gain_str << "," << norm_str << "," << iso_mean_str << ","
          << csv_escape(st.get("updatedAt").as_string_or("")) << "\n";
    }
    return csv.str();
  }

  JsonValue compute_iso_summary_locked() const {
    static const std::array<std::pair<const char*, std::array<const char*, 3>>, 7> criteria = {{
        {"Functional Suitability", {"fs1", "fs2", "fs3"}},
        {"Performance Efficiency", {"pe1", "pe2", "pe3"}},
        {"Compatibility", {"co1", "co2", "co3"}},
        {"Usability", {"us1", "us2", "us3"}},
        {"Reliability", {"re1", "re2", "re3"}},
        {"Security", {"se1", "se2", "se3"}},
        {"Maintainability", {"ma1", "ma2", "ma3"}}
    }};

    const auto& students = db_.get("students").as_object();
    JsonValue criteria_arr = JsonValue::array();
    double grand_sum = 0.0;
    int grand_cnt = 0;
    int evaluator_count = 0;

    std::vector<const JsonValue::Object*> active_evals;
    for (const auto& kv : students) {
      const auto& iso_obj = kv.second.get("isoRatings").as_object();
      if (!iso_obj.empty()) {
        active_evals.push_back(&iso_obj);
        evaluator_count++;
      }
    }

    for (const auto& crit : criteria) {
      double c_sum = 0.0;
      int c_cnt = 0;
      for (const auto* eval_map : active_evals) {
        for (const char* item_id : crit.second) {
          auto it = eval_map->find(item_id);
          if (it != eval_map->end() && it->second.is_number()) {
            c_sum += it->second.as_number();
            c_cnt++;
          }
        }
      }
      double mean = c_cnt > 0 ? (c_sum / c_cnt) : 0.0;
      if (c_cnt > 0) {
        grand_sum += mean;
        grand_cnt++;
      }
      JsonValue c_obj = JsonValue::object();
      c_obj["name"] = crit.first;
      c_obj["mean"] = std::round(mean * 100.0) / 100.0;
      c_obj["interpretation"] = interpret_likert_mean(mean);
      criteria_arr.push_back(std::move(c_obj));
    }

    double grand_mean = grand_cnt > 0 ? (grand_sum / grand_cnt) : 0.0;
    JsonValue out = JsonValue::object();
    out["evaluatorsCount"] = evaluator_count;
    out["grandMean"] = std::round(grand_mean * 100.0) / 100.0;
    out["interpretation"] = interpret_likert_mean(grand_mean);
    out["criteria"] = criteria_arr;
    return out;
  }

  /* ==================== BITWISE IPv4 & LAB VALIDATORS IN C++ ==================== */
  static bool parse_ipv4(const std::string& ip_str, uint32_t& out_ip, std::array<int, 4>& octets) {
    std::stringstream ss(ip_str);
    std::string seg;
    int idx = 0;
    while (std::getline(ss, seg, '.')) {
      if (idx >= 4 || seg.empty() || seg.size() > 3) return false;
      for (char c : seg) {
        if (!std::isdigit(static_cast<unsigned char>(c))) return false;
      }
      int val = std::stoi(seg);
      if (val < 0 || val > 255) return false;
      octets[idx++] = val;
    }
    if (idx != 4 || (!ip_str.empty() && ip_str.back() == '.')) return false;
    out_ip = (static_cast<uint32_t>(octets[0]) << 24) |
             (static_cast<uint32_t>(octets[1]) << 16) |
             (static_cast<uint32_t>(octets[2]) << 8) |
             static_cast<uint32_t>(octets[3]);
    return true;
  }

  static std::string ip_to_str(uint32_t ip) {
    return std::to_string((ip >> 24) & 0xFF) + "." +
           std::to_string((ip >> 16) & 0xFF) + "." +
           std::to_string((ip >> 8) & 0xFF) + "." +
           std::to_string(ip & 0xFF);
  }

  JsonValue verify_hardware_lab(const JsonValue& payload) {
    bool esd = payload.get("esdEquipped").as_bool(false);
    const auto& installed = payload.get("installed").as_object();
    static const std::array<const char*, 6> required = {"cpu", "cooler", "ram", "nvme", "gpu", "psu"};

    std::vector<std::string> missing;
    for (const char* p : required) {
      auto it = installed.find(p);
      if (it == installed.end() || !it->second.as_bool(false)) {
        missing.push_back(p);
      }
    }

    bool passed = esd && missing.empty();
    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["labId"] = "hardware";
    out["passed"] = passed;
    out["verifiedBy"] = "C++20 Hardware & ATX POST Engine";
    if (!esd) {
      out["message"] = "ESD Hazard: Anti-Static Wrist Strap must be grounded before POST verification.";
    } else if (!missing.empty()) {
      out["message"] = "Missing motherboard component(s): " + missing[0];
    } else {
      out["message"] = "POST 0x00 OK | +12.04V / +5.01V / +3.31V rails nominal | All 6 components verified by C++ engine.";
    }
    return out;
  }

  JsonValue verify_network_lab(const JsonValue& payload) {
    std::string action = payload.get("action").as_string_or("ping");
    static const std::array<const char*, 8> t568b = {
        "wo", "o", "wg", "b", "wb", "g", "wbr", "br"
    };

    if (action == "crimp") {
      const auto& pins = payload.get("pins").as_array();
      JsonValue pin_ok = JsonValue::array();
      std::vector<std::string> mismatched;
      bool missing = (pins.size() != 8);
      for (size_t i = 0; i < 8; ++i) {
        std::string val = (i < pins.size()) ? pins[i].as_string() : "";
        if (val.empty()) missing = true;
        bool ok = (val == t568b[i]);
        pin_ok.push_back(ok);
        if (!ok) mismatched.push_back("Pin " + std::to_string(i + 1));
      }
      bool passed = !missing && mismatched.empty();
      JsonValue out = JsonValue::object();
      out["ok"] = true;
      out["labId"] = "network";
      out["action"] = "crimp";
      out["passed"] = passed;
      out["pinResults"] = pin_ok;
      out["verifiedBy"] = "C++20 T568B Continuity Analyzer";
      if (missing) {
        out["message"] = "Assign all 8 RJ45 pins before crimping.";
      } else if (!mismatched.empty()) {
        std::string mlist;
        for (size_t i = 0; i < mismatched.size(); ++i) {
          if (i > 0) mlist += ", ";
          mlist += mismatched[i];
        }
        out["message"] = "C++ Cable Tester FAILED on " + mlist +
                         ". Standard T568B: W-Org, Org, W-Grn, Blu, W-Blu, Grn, W-Brn, Brn.";
      } else {
        out["message"] = "CRIMP & TEST PASS! C++ verified 8/8 T568B continuity pairs (1000BASE-T Ready).";
      }
      return out;
    }

    // Action: IPv4 bitwise subnet verification & ICMP simulation
    std::string ip_s = payload.get("ip").as_string();
    std::string mask_s = payload.get("mask").as_string();
    std::string gw_s = payload.get("gw").as_string();
    bool cable_passed = payload.get("cablePassed").as_bool(false);

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["labId"] = "network";
    out["action"] = "ping";
    out["verifiedBy"] = "C++20 Bitwise IPv4 Subnet Engine";

    if (!cable_passed) {
      out["passed"] = false;
      out["terminalLog"] = "C:\\CIS-LAB> Media disconnected! Crimp and verify a valid T568B cable in Part A first.";
      return out;
    }

    uint32_t ip = 0, mask = 0, gw = 0;
    std::array<int, 4> ip_oct{}, mask_oct{}, gw_oct{};
    if (!parse_ipv4(ip_s, ip, ip_oct) || !parse_ipv4(mask_s, mask, mask_oct) || !parse_ipv4(gw_s, gw, gw_oct)) {
      out["passed"] = false;
      out["terminalLog"] = "C:\\CIS-LAB> Invalid IPv4 syntax detected by C++ parser.";
      return out;
    }

    uint32_t expected_gw = (192u << 24) | (168u << 16) | (10u << 8) | 1u;
    uint32_t expected_mask = 0xFFFFFF00u;
    uint32_t net_id = ip & mask;
    uint32_t bcast_id = net_id | (~mask);
    uint32_t gw_net = gw & mask;

    out["networkId"] = ip_to_str(net_id);
    out["broadcastId"] = ip_to_str(bcast_id);

    if (mask != expected_mask || gw != expected_gw || net_id != gw_net) {
      out["passed"] = false;
      out["terminalLog"] =
          "Pinging 192.168.10.1 with 32 bytes of data:\n"
          "Destination host unreachable (Subnet/Gateway mismatch).\n"
          "[C++ Bitwise Check] IP NetID=" + ip_to_str(net_id) +
          " | Expected NetID=192.168.10.0/24, GW=192.168.10.1.";
      return out;
    }

    if (ip == net_id || ip == bcast_id || ip == gw) {
      out["passed"] = false;
      out["terminalLog"] =
          "IP Address Conflict / Reserved Host ID (" + ip_s + ")!\n"
          "[C++ Check] Network=" + ip_to_str(net_id) + ", Gateway=" + ip_to_str(gw) +
          ", Broadcast=" + ip_to_str(bcast_id) + ". Pick .2 to .254.";
      return out;
    }

    std::ostringstream hex_ip;
    hex_ip << "0x" << std::hex << std::uppercase << std::setw(8) << std::setfill('0') << ip;
    out["passed"] = true;
    out["terminalLog"] =
        "C:\\CIS-LAB> ping 192.168.10.1\n"
        "[C++ Bitwise IPv4 Verified: " + ip_s + "/24 (" + hex_ip.str() + ") | Net=" + ip_to_str(net_id) + "]\n"
        "Pinging 192.168.10.1 from " + ip_s + " with 32 bytes of data:\n"
        "Reply from 192.168.10.1: bytes=32 time<1ms TTL=64\n"
        "Reply from 192.168.10.1: bytes=32 time<1ms TTL=64\n"
        "Packets: Sent = 2, Received = 2, Lost = 0 (0% loss) [PASS]";
    return out;
  }

  JsonValue verify_server_lab(const JsonValue& payload) {
    std::string dhcp_start_s = payload.get("dhcpStart").as_string();
    std::string dhcp_end_s = payload.get("dhcpEnd").as_string();
    std::string dns_host = payload.get("dnsHost").as_string();
    std::string dns_ip = payload.get("dnsIp").as_string();
    std::string perm = payload.get("studentPerm").as_string();
    std::string b_rule = payload.get("backupRule").as_string();
    std::string b_type = payload.get("backupType").as_string();

    uint32_t s_ip = 0, e_ip = 0;
    std::array<int, 4> s_oct{}, e_oct{};
    bool valid_ips = parse_ipv4(dhcp_start_s, s_ip, s_oct) && parse_ipv4(dhcp_end_s, e_ip, e_oct);

    uint32_t min_pool = (192u << 24) | (168u << 16) | (10u << 8) | 11u;
    uint32_t max_pool = (192u << 24) | (168u << 16) | (10u << 8) | 254u;
    bool dhcp_ok = valid_ips && (s_ip >= min_pool) && (e_ip <= max_pool) && (s_ip < e_ip);
    bool dns_ok = (dns_host == "cis-portal.local" && dns_ip == "192.168.10.5");
    bool ad_ok = (perm == "Read & Execute");
    bool backup_ok = (b_rule == "3-2-1" && b_type == "Differential");

    std::vector<std::string> errs;
    if (!dhcp_ok) errs.push_back("DHCP range must sit in 192.168.10.11-254 (Start < End)");
    if (!dns_ok) errs.push_back("DNS must map cis-portal.local -> 192.168.10.5");
    if (!ad_ok) errs.push_back("Student ACL must enforce Least Privilege (Read & Execute)");
    if (!backup_ok) errs.push_back("Select 3-2-1 Rule + Differential Backup");

    std::string msg;
    for (size_t i = 0; i < errs.size(); ++i) {
      if (i > 0) msg += " · ";
      msg += errs[i];
    }

    JsonValue results = JsonValue::object();
    results["dhcp"] = dhcp_ok;
    results["dns"] = dns_ok;
    results["ad"] = ad_ok;
    results["backup"] = backup_ok;
    results["msg"] = msg;

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["labId"] = "server";
    out["passed"] = errs.empty();
    out["results"] = results;
    out["verifiedBy"] = "C++20 Server Role & Policy Verifier";
    return out;
  }

  JsonValue verify_diagnostic_lab(const JsonValue& payload) {
    std::string cid = payload.get("caseId").as_string();
    int option_idx = payload.get("optionIndex").as_int(-1);
    bool probed = payload.get("probed").as_bool(false);

    static const std::map<std::string, int> answers = {
        {"pc1", 1}, {"pc2", 0}, {"pc3", 1}
    };

    JsonValue out = JsonValue::object();
    out["ok"] = true;
    out["labId"] = "diagnostic";
    out["verifiedBy"] = "C++20 ATX Rail & Fault Diagnostic Engine";

    if (!probed) {
      out["passed"] = false;
      out["message"] = "Run the diagnostic probe first so repairs follow measured evidence.";
      return out;
    }

    auto it = answers.find(cid);
    bool correct = (it != answers.end() && it->second == option_idx);
    out["passed"] = correct;
    if (cid == "pc2" && correct) {
      // Real ATX ±5% check in C++
      double measured = 10.14;
      double min_atx = 12.0 * 0.95;
      double dev_pct = ((measured - 12.0) / 12.0) * 100.0;
      std::ostringstream oss;
      oss << std::fixed << std::setprecision(2)
          << "PSU +12V rail measured " << measured << "V (< " << min_atx
          << "V ATX min; " << std::setprecision(1) << dev_pct << "% deviation). Replaced PSU cleanly!";
      out["message"] = oss.str();
    } else if (correct) {
      out["message"] = "Corrective repair verified and workstation passed POST/thermal stability checks.";
    } else {
      out["message"] = "Incorrect repair choice. Re-check the probe readout and ATX/POST thresholds.";
    }
    return out;
  }

  void init_question_keys() {
    pre_keys_ = {
        {"pre_1", {"pre_1", "sop1_1", "Conduct heat efficiently by filling microscopic air gaps"}},
        {"pre_2", {"pre_2", "sop1_1", "DHCP"}},
        {"pre_3", {"pre_3", "sop1_1", "1 copy stored off-site (away from primary location)"}},
        {"pre_4", {"pre_4", "sop1_2", "Network Switch"}},
        {"pre_5", {"pre_5", "sop1_2", "M.2 Slot"}},
        {"pre_6", {"pre_6", "sop1_2", "Uninterruptible Power Supply (UPS)"}},
        {"pre_7", {"pre_7", "sop1_3", "COC 2"}},
        {"pre_8", {"pre_8", "sop1_3", "Common Competencies"}},
        {"pre_9", {"pre_9", "sop1_3", "Disconnect AC power and wear a grounded anti-static (ESD) wrist strap"}},
        {"pre_10", {"pre_10", "sop1_4", "White-Orange, Orange, White-Green"}},
        {"pre_11", {"pre_11", "sop1_4", "192.168.1.50"}},
        {"pre_12", {"pre_12", "sop1_4", "Power off, ground with ESD strap, and reseat the RAM modules"}}
    };

    post_keys_ = {
        {"post_1", {"post_1", "sop1_1", "Poor heat transfer causes CPU overheating and thermal shutdown"}},
        {"post_2", {"post_2", "sop1_1", "DNS"}},
        {"post_3", {"post_3", "sop1_1", "Differential Backup"}},
        {"post_4", {"post_4", "sop1_2", "Router"}},
        {"post_5", {"post_5", "sop1_2", "PCIe x16 Slot"}},
        {"post_6", {"post_6", "sop1_2", "Digital Multimeter"}},
        {"post_7", {"post_7", "sop1_3", "COC 4"}},
        {"post_8", {"post_8", "sop1_3", "Common Competencies (Technical Diagrams & Circuit Testing)"}},
        {"post_9", {"post_9", "sop1_3", "Principle of Least Privilege"}},
        {"post_10", {"post_10", "sop1_4", "Blue and White-Blue"}},
        {"post_11", {"post_11", "sop1_4", "DNS Server IP address"}},
        {"post_12", {"post_12", "sop1_4", "ping 192.168.10.1"}}
    };
  }
};

}  // namespace cssquest
