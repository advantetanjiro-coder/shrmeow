#pragma once

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif

#include <winsock2.h>
#include <ws2tcpip.h>

#include <algorithm>
#include <atomic>
#include <cctype>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <thread>
#include <unordered_map>

#include "game_engine.hpp"
#include "json_mini.hpp"

namespace cssquest {

namespace fs = std::filesystem;

class HttpServer {
public:
  HttpServer(fs::path root_dir, GameEngine& engine, int port = 8080)
      : root_dir_(fs::weakly_canonical(root_dir)), engine_(engine), port_(port) {}

  ~HttpServer() { stop(); }

  bool start() {
    WSADATA wsa_data{};
    if (WSAStartup(MAKEWORD(2, 2), &wsa_data) != 0) {
      std::cerr << "[HTTP] WSAStartup failed.\n";
      return false;
    }

    listen_sock_ = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (listen_sock_ == INVALID_SOCKET) {
      std::cerr << "[HTTP] socket() failed.\n";
      WSACleanup();
      return false;
    }

    int opt = 1;
    setsockopt(listen_sock_, SOL_SOCKET, SO_REUSEADDR, reinterpret_cast<const char*>(&opt), sizeof(opt));

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    addr.sin_port = htons(static_cast<u_short>(port_));

    if (bind(listen_sock_, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) == SOCKET_ERROR) {
      std::cerr << "[HTTP] bind() failed on 127.0.0.1:" << port_ << "\n";
      closesocket(listen_sock_);
      listen_sock_ = INVALID_SOCKET;
      WSACleanup();
      return false;
    }

    if (listen(listen_sock_, SOMAXCONN) == SOCKET_ERROR) {
      std::cerr << "[HTTP] listen() failed.\n";
      closesocket(listen_sock_);
      listen_sock_ = INVALID_SOCKET;
      WSACleanup();
      return false;
    }

    running_ = true;
    return true;
  }

  void run() {
    while (running_) {
      sockaddr_in client_addr{};
      int addr_len = sizeof(client_addr);
      SOCKET client = accept(listen_sock_, reinterpret_cast<sockaddr*>(&client_addr), &addr_len);
      if (client == INVALID_SOCKET) {
        if (!running_) break;
        continue;
      }
      std::thread([this, client]() { handle_client(client); }).detach();
    }
  }

  void stop() {
    running_ = false;
    if (listen_sock_ != INVALID_SOCKET) {
      closesocket(listen_sock_);
      listen_sock_ = INVALID_SOCKET;
      WSACleanup();
    }
  }

  int port() const { return port_; }

private:
  fs::path root_dir_;
  GameEngine& engine_;
  int port_;
  SOCKET listen_sock_ = INVALID_SOCKET;
  std::atomic<bool> running_{false};

  struct HttpRequest {
    std::string method;
    std::string path;
    std::string query;
    std::unordered_map<std::string, std::string> headers;
    std::string body;
  };

  static std::string to_lower(std::string s) {
    for (char& c : s) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    return s;
  }

  static std::string trim(const std::string& s) {
    size_t a = 0;
    while (a < s.size() && (s[a] == ' ' || s[a] == '\t' || s[a] == '\r' || s[a] == '\n')) ++a;
    size_t b = s.size();
    while (b > a && (s[b - 1] == ' ' || s[b - 1] == '\t' || s[b - 1] == '\r' || s[b - 1] == '\n')) --b;
    return s.substr(a, b - a);
  }

  static std::string url_decode(const std::string& in) {
    std::string out;
    out.reserve(in.size());
    for (size_t i = 0; i < in.size(); ++i) {
      if (in[i] == '%' && i + 2 < in.size()) {
        auto hex_val = [](char c) -> int {
          if (c >= '0' && c <= '9') return c - '0';
          if (c >= 'a' && c <= 'f') return c - 'a' + 10;
          if (c >= 'A' && c <= 'F') return c - 'A' + 10;
          return -1;
        };
        int h1 = hex_val(in[i + 1]);
        int h2 = hex_val(in[i + 2]);
        if (h1 >= 0 && h2 >= 0) {
          out.push_back(static_cast<char>((h1 << 4) | h2));
          i += 2;
          continue;
        }
      } else if (in[i] == '+') {
        out.push_back(' ');
        continue;
      }
      out.push_back(in[i]);
    }
    return out;
  }

  static std::string get_query_param(const std::string& query, const std::string& key) {
    std::stringstream ss(query);
    std::string pair;
    while (std::getline(ss, pair, '&')) {
      size_t eq = pair.find('=');
      if (eq != std::string::npos) {
        if (url_decode(pair.substr(0, eq)) == key) {
          return url_decode(pair.substr(eq + 1));
        }
      }
    }
    return "";
  }

  static std::string mime_type_for(const fs::path& p) {
    std::string ext = to_lower(p.extension().string());
    if (ext == ".html" || ext == ".htm") return "text/html; charset=utf-8";
    if (ext == ".css") return "text/css; charset=utf-8";
    if (ext == ".js") return "application/javascript; charset=utf-8";
    if (ext == ".json") return "application/json; charset=utf-8";
    if (ext == ".svg") return "image/svg+xml";
    if (ext == ".png") return "image/png";
    if (ext == ".jpg" || ext == ".jpeg") return "image/jpeg";
    if (ext == ".csv") return "text/csv; charset=utf-8";
    if (ext == ".sql") return "text/plain; charset=utf-8";
    return "application/octet-stream";
  }

  static bool read_http_request(SOCKET sock, HttpRequest& req) {
    std::string raw;
    char buf[4096];
    size_t header_end = std::string::npos;

    while ((header_end = raw.find("\r\n\r\n")) == std::string::npos) {
      int n = recv(sock, buf, sizeof(buf), 0);
      if (n <= 0) return false;
      raw.append(buf, n);
      if (raw.size() > 65536) return false;
    }

    std::string head = raw.substr(0, header_end);
    std::string rest = raw.substr(header_end + 4);

    std::istringstream hss(head);
    std::string request_line;
    if (!std::getline(hss, request_line)) return false;
    request_line = trim(request_line);

    std::istringstream rl(request_line);
    std::string target;
    rl >> req.method >> target;
    if (req.method.empty() || target.empty()) return false;

    size_t qpos = target.find('?');
    if (qpos != std::string::npos) {
      req.path = url_decode(target.substr(0, qpos));
      req.query = target.substr(qpos + 1);
    } else {
      req.path = url_decode(target);
    }

    std::string line;
    size_t content_len = 0;
    while (std::getline(hss, line)) {
      line = trim(line);
      if (line.empty()) continue;
      size_t colon = line.find(':');
      if (colon != std::string::npos) {
        std::string k = to_lower(trim(line.substr(0, colon)));
        std::string v = trim(line.substr(colon + 1));
        req.headers[k] = v;
        if (k == "content-length") {
          try {
            content_len = static_cast<size_t>(std::stoul(v));
          } catch (...) {
            content_len = 0;
          }
        }
      }
    }

    if (content_len > 4 * 1024 * 1024) return false;
    req.body = std::move(rest);
    while (req.body.size() < content_len) {
      int n = recv(sock, buf, sizeof(buf), 0);
      if (n <= 0) break;
      req.body.append(buf, n);
    }
    if (req.body.size() > content_len) {
      req.body.resize(content_len);
    }
    return true;
  }

  static void send_response(SOCKET sock, int status_code, const std::string& status_text,
                            const std::string& content_type, const std::string& body,
                            const std::string& extra_headers = "") {
    std::ostringstream hdr;
    hdr << "HTTP/1.1 " << status_code << " " << status_text << "\r\n"
        << "Content-Type: " << content_type << "\r\n"
        << "Content-Length: " << body.size() << "\r\n"
        << "Access-Control-Allow-Origin: *\r\n"
        << "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
        << "Access-Control-Allow-Headers: Content-Type\r\n"
        << "Cache-Control: no-store\r\n"
        << "Connection: close\r\n"
        << extra_headers
        << "\r\n";
    std::string header_str = hdr.str();
    send_all(sock, header_str.data(), header_str.size());
    if (!body.empty()) {
      send_all(sock, body.data(), body.size());
    }
  }

  static void send_all(SOCKET sock, const char* data, size_t len) {
    size_t sent = 0;
    while (sent < len) {
      int n = send(sock, data + sent, static_cast<int>(len - sent), 0);
      if (n <= 0) break;
      sent += static_cast<size_t>(n);
    }
  }

  static void send_json(SOCKET sock, int status_code, const JsonValue& val) {
    send_response(sock, status_code, status_code == 200 ? "OK" : "Bad Request",
                  "application/json; charset=utf-8", val.dump());
  }

  void handle_client(SOCKET client) {
    HttpRequest req;
    if (!read_http_request(client, req)) {
      closesocket(client);
      return;
    }

    if (req.method == "OPTIONS") {
      send_response(client, 204, "No Content", "text/plain", "");
      closesocket(client);
      return;
    }

    try {
      if (req.path.rfind("/api/", 0) == 0) {
        route_api(client, req);
      } else {
        serve_static(client, req);
      }
    } catch (const std::exception& ex) {
      JsonValue err = JsonValue::object();
      err["ok"] = false;
      err["error"] = ex.what();
      send_json(client, 500, err);
    }

    closesocket(client);
  }

  void route_api(SOCKET client, const HttpRequest& req) {
    if (req.method == "GET" && req.path == "/api/health") {
      send_json(client, 200, engine_.get_health());
      return;
    }

    if (req.method == "GET" && req.path == "/api/profile") {
      std::string id = get_query_param(req.query, "id");
      send_json(client, 200, engine_.get_or_create_profile(id));
      return;
    }

    if (req.method == "POST" && req.path == "/api/profile/save") {
      JsonValue body;
      std::string err;
      if (!JsonValue::parse(req.body, body, &err)) {
        JsonValue e = JsonValue::object();
        e["ok"] = false;
        e["error"] = err;
        send_json(client, 400, e);
        return;
      }
      send_json(client, 200, engine_.save_profile(body));
      return;
    }

    if (req.method == "POST" && req.path == "/api/profile/reset") {
      JsonValue body;
      JsonValue::parse(req.body, body);
      send_json(client, 200, engine_.reset_profile(body.get("studentId").as_string()));
      return;
    }

    if (req.method == "POST" && req.path == "/api/lab/verify") {
      JsonValue body;
      std::string err;
      if (!JsonValue::parse(req.body, body, &err)) {
        JsonValue e = JsonValue::object();
        e["ok"] = false;
        e["error"] = err;
        send_json(client, 400, e);
        return;
      }
      send_json(client, 200, engine_.verify_lab(body));
      return;
    }

    if (req.method == "POST" && req.path == "/api/assessment/score") {
      JsonValue body;
      std::string err;
      if (!JsonValue::parse(req.body, body, &err)) {
        JsonValue e = JsonValue::object();
        e["ok"] = false;
        e["error"] = err;
        send_json(client, 400, e);
        return;
      }
      send_json(client, 200, engine_.score_assessment(body));
      return;
    }

    if (req.method == "GET" && req.path == "/api/assessment/stats") {
      bool demo = (get_query_param(req.query, "demo") == "1");
      send_json(client, 200, engine_.get_research_stats(demo));
      return;
    }

    if (req.method == "GET" && req.path == "/api/leaderboard") {
      send_json(client, 200, engine_.get_leaderboard());
      return;
    }

    if (req.method == "GET" && req.path == "/api/export/csv") {
      std::string csv = engine_.export_csv_text();
      send_response(client, 200, "OK", "text/csv; charset=utf-8", csv,
                    "Content-Disposition: attachment; filename=\"cis-css-research-records.csv\"\r\n");
      return;
    }

    JsonValue nf = JsonValue::object();
    nf["ok"] = false;
    nf["error"] = "Unknown API endpoint: " + req.path;
    send_json(client, 404, nf);
  }

  void serve_static(SOCKET client, const HttpRequest& req) {
    std::string rel = req.path;
    if (rel == "/" || rel.empty()) rel = "/index.html";
    if (rel.front() == '/') rel.erase(rel.begin());

    if (rel.find("..") != std::string::npos) {
      send_response(client, 403, "Forbidden", "text/plain", "Forbidden");
      return;
    }

    fs::path target = fs::weakly_canonical(root_dir_ / fs::path(rel));
    std::string target_str = target.string();
    std::string root_str = root_dir_.string();
    if (target_str.rfind(root_str, 0) != 0 || !fs::exists(target) || fs::is_directory(target)) {
      send_response(client, 404, "Not Found", "text/plain", "404 Not Found: " + req.path);
      return;
    }

    std::ifstream file(target, std::ios::binary);
    if (!file.is_open()) {
      send_response(client, 500, "Internal Server Error", "text/plain", "Could not open file");
      return;
    }
    std::ostringstream ss;
    ss << file.rdbuf();
    send_response(client, 200, "OK", mime_type_for(target), ss.str());
  }
};

}  // namespace cssquest
