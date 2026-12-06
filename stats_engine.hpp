#pragma once

#include <cmath>
#include <numeric>
#include <string>
#include <vector>
#include "json_mini.hpp"

namespace cssquest {

struct PairedSample {
  std::string student_id;
  std::string student_name;
  double pre_pct = 0.0;
  double post_pct = 0.0;
};

struct PairedTTestResult {
  int n = 0;
  double mean_pre = 0.0;
  double mean_post = 0.0;
  double mean_diff = 0.0;
  double sd_diff = 0.0;
  double t_stat = 0.0;
  int df = 0;
  double p_value = 1.0;
  double cohens_d = 0.0;
  double normalized_gain = 0.0;
  bool significant_005 = false;
  std::string hypothesis_decision;
};

// Numerical Student-t two-tailed p-value via Simpson integration of t-PDF.
inline double student_t_two_tailed_p(double abs_t, int df) {
  if (df <= 0 || !std::isfinite(abs_t)) return 1.0;
  if (abs_t <= 0.0) return 1.0;
  if (abs_t > 35.0) return 0.0;

  const double v = static_cast<double>(df);
  const double log_coef = std::lgamma((v + 1.0) / 2.0) -
                          std::lgamma(v / 2.0) -
                          0.5 * std::log(v * 3.14159265358979323846);
  const double coef = std::exp(log_coef);

  auto pdf = [v, coef](double x) {
    return coef * std::pow(1.0 + (x * x) / v, -(v + 1.0) / 2.0);
  };

  // Integrate from 0 to abs_t using composite Simpson's rule (even number of intervals)
  const int steps = 400;
  const double h = abs_t / static_cast<double>(steps);
  double sum = pdf(0.0) + pdf(abs_t);
  for (int i = 1; i < steps; ++i) {
    double x = i * h;
    sum += (i % 2 == 0 ? 2.0 : 4.0) * pdf(x);
  }
  double cdf_half = (h / 3.0) * sum;
  double p = 1.0 - 2.0 * cdf_half;
  if (p < 0.0) p = 0.0;
  if (p > 1.0) p = 1.0;
  return p;
}

inline PairedTTestResult compute_paired_ttest(const std::vector<PairedSample>& samples) {
  PairedTTestResult r;
  r.n = static_cast<int>(samples.size());
  if (r.n == 0) {
    r.hypothesis_decision = "No paired Pre/Post records yet. Complete both Pre-Test and Post-Test.";
    return r;
  }

  double sum_pre = 0.0;
  double sum_post = 0.0;
  std::vector<double> diffs;
  diffs.reserve(samples.size());

  for (const auto& s : samples) {
    sum_pre += s.pre_pct;
    sum_post += s.post_pct;
    diffs.push_back(s.post_pct - s.pre_pct);
  }

  r.mean_pre = sum_pre / r.n;
  r.mean_post = sum_post / r.n;
  r.mean_diff = r.mean_post - r.mean_pre;
  if (r.mean_pre < 100.0) {
    r.normalized_gain = (r.mean_post - r.mean_pre) / (100.0 - r.mean_pre) * 100.0;
  }

  if (r.n < 2) {
    r.hypothesis_decision =
        "Single learner paired record captured (Need N >= 2 paired student records for inferential paired t-test).";
    return r;
  }

  r.df = r.n - 1;
  double sq_sum = 0.0;
  for (double d : diffs) {
    double delta = d - r.mean_diff;
    sq_sum += delta * delta;
  }
  r.sd_diff = std::sqrt(sq_sum / static_cast<double>(r.df));

  if (r.sd_diff < 1e-9) {
    r.t_stat = (r.mean_diff > 0.0) ? 99.99 : ((r.mean_diff < 0.0) ? -99.99 : 0.0);
    r.cohens_d = (r.mean_diff > 0.0) ? 3.0 : 0.0;
    r.p_value = (std::fabs(r.mean_diff) > 1e-6) ? 0.0001 : 1.0;
  } else {
    double se = r.sd_diff / std::sqrt(static_cast<double>(r.n));
    r.t_stat = r.mean_diff / se;
    r.cohens_d = r.mean_diff / r.sd_diff;
    r.p_value = student_t_two_tailed_p(std::fabs(r.t_stat), r.df);
  }

  r.significant_005 = (r.p_value < 0.05) && (r.mean_diff > 0.0);
  if (r.significant_005) {
    r.hypothesis_decision =
        "REJECT H0 (p < 0.05): Significant positive increase in CSS technical knowledge and skills; supports H1.";
  } else if (r.mean_diff > 0.0) {
    r.hypothesis_decision =
        "RETAIN H0 at alpha=0.05: Positive mean score gain observed, but p >= 0.05 for current sample size.";
  } else {
    r.hypothesis_decision =
        "RETAIN H0: No statistically significant positive difference observed yet.";
  }
  return r;
}

inline JsonValue paired_ttest_to_json(const PairedTTestResult& r) {
  JsonValue obj = JsonValue::object();
  obj["n"] = r.n;
  obj["meanPre"] = std::round(r.mean_pre * 100.0) / 100.0;
  obj["meanPost"] = std::round(r.mean_post * 100.0) / 100.0;
  obj["meanDiff"] = std::round(r.mean_diff * 100.0) / 100.0;
  obj["sdDiff"] = std::round(r.sd_diff * 100.0) / 100.0;
  obj["tStat"] = std::round(r.t_stat * 1000.0) / 1000.0;
  obj["df"] = r.df;
  obj["pValue"] = std::round(r.p_value * 100000.0) / 100000.0;
  obj["cohensD"] = std::round(r.cohens_d * 1000.0) / 1000.0;
  obj["normalizedGainPct"] = std::round(r.normalized_gain * 10.0) / 10.0;
  obj["significantAt005"] = r.significant_005;
  obj["decision"] = r.hypothesis_decision;
  return obj;
}

inline std::string interpret_likert_mean(double val) {
  if (val <= 0.0) return "Unrated";
  if (val >= 4.21) return "Highly Acceptable (Strongly Agree)";
  if (val >= 3.41) return "Acceptable (Agree)";
  if (val >= 2.61) return "Moderately Acceptable";
  if (val >= 1.81) return "Slightly Acceptable";
  return "Needs Improvement";
}

}  // namespace cssquest
