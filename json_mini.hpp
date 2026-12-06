#pragma once

#include <cctype>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <map>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

namespace cssquest {

class JsonValue {
public:
  enum class Type { Null, Bool, Number, String, Array, Object };

  using Array = std::vector<JsonValue>;
  using Object = std::map<std::string, JsonValue>;

  JsonValue() : type_(Type::Null) {}
  JsonValue(std::nullptr_t) : type_(Type::Null) {}
  JsonValue(bool b) : type_(Type::Bool), bool_val_(b) {}
  JsonValue(int n) : type_(Type::Number), num_val_(static_cast<double>(n)) {}
  JsonValue(long n) : type_(Type::Number), num_val_(static_cast<double>(n)) {}
  JsonValue(long long n) : type_(Type::Number), num_val_(static_cast<double>(n)) {}
  JsonValue(double n) : type_(Type::Number), num_val_(n) {}
  JsonValue(const char* s) : type_(Type::String), str_val_(s ? s : "") {}
  JsonValue(std::string s) : type_(Type::String), str_val_(std::move(s)) {}
  JsonValue(Array arr) : type_(Type::Array), arr_val_(std::move(arr)) {}
  JsonValue(Object obj) : type_(Type::Object), obj_val_(std::move(obj)) {}

  static JsonValue array() { return JsonValue(Array{}); }
  static JsonValue object() { return JsonValue(Object{}); }

  Type type() const { return type_; }
  bool is_null() const { return type_ == Type::Null; }
  bool is_bool() const { return type_ == Type::Bool; }
  bool is_number() const { return type_ == Type::Number; }
  bool is_string() const { return type_ == Type::String; }
  bool is_array() const { return type_ == Type::Array; }
  bool is_object() const { return type_ == Type::Object; }

  bool as_bool(bool def = false) const {
    return type_ == Type::Bool ? bool_val_ : def;
  }

  double as_number(double def = 0.0) const {
    return type_ == Type::Number ? num_val_ : def;
  }

  int as_int(int def = 0) const {
    return type_ == Type::Number ? static_cast<int>(std::llround(num_val_)) : def;
  }

  const std::string& as_string() const {
    static const std::string empty;
    return type_ == Type::String ? str_val_ : empty;
  }

  std::string as_string_or(const std::string& def) const {
    return type_ == Type::String ? str_val_ : def;
  }

  const Array& as_array() const {
    static const Array empty;
    return type_ == Type::Array ? arr_val_ : empty;
  }

  Array& as_array_mut() {
    if (type_ != Type::Array) {
      type_ = Type::Array;
      arr_val_.clear();
    }
    return arr_val_;
  }

  const Object& as_object() const {
    static const Object empty;
    return type_ == Type::Object ? obj_val_ : empty;
  }

  Object& as_object_mut() {
    if (type_ != Type::Object) {
      type_ = Type::Object;
      obj_val_.clear();
    }
    return obj_val_;
  }

  bool contains(const std::string& key) const {
    if (type_ != Type::Object) return false;
    return obj_val_.find(key) != obj_val_.end();
  }

  const JsonValue& get(const std::string& key) const {
    static const JsonValue null_val;
    if (type_ != Type::Object) return null_val;
    auto it = obj_val_.find(key);
    return it == obj_val_.end() ? null_val : it->second;
  }

  JsonValue& operator[](const std::string& key) {
    if (type_ != Type::Object) {
      type_ = Type::Object;
      obj_val_.clear();
    }
    return obj_val_[key];
  }

  void push_back(JsonValue val) {
    as_array_mut().push_back(std::move(val));
  }

  static std::string escape_string(const std::string& s) {
    std::string out = "\"";
    out.reserve(s.size() + 4);
    for (unsigned char c : s) {
      switch (c) {
        case '"': out += "\\\""; break;
        case '\\': out += "\\\\"; break;
        case '\b': out += "\\b"; break;
        case '\f': out += "\\f"; break;
        case '\n': out += "\\n"; break;
        case '\r': out += "\\r"; break;
        case '\t': out += "\\t"; break;
        default:
          if (c < 0x20) {
            std::ostringstream oss;
            oss << "\\u" << std::hex << std::setw(4) << std::setfill('0') << static_cast<int>(c);
            out += oss.str();
          } else {
            out.push_back(static_cast<char>(c));
          }
          break;
      }
    }
    out.push_back('"');
    return out;
  }

  std::string dump(int indent = -1, int level = 0) const {
    switch (type_) {
      case Type::Null: return "null";
      case Type::Bool: return bool_val_ ? "true" : "false";
      case Type::Number: {
        if (!std::isfinite(num_val_)) return "0";
        double intpart = 0.0;
        if (std::modf(num_val_, &intpart) == 0.0 && std::fabs(num_val_) < 9e15) {
          std::ostringstream oss;
          oss << static_cast<long long>(num_val_);
          return oss.str();
        }
        std::ostringstream oss;
        oss << std::setprecision(6) << num_val_;
        return oss.str();
      }
      case Type::String: return escape_string(str_val_);
      case Type::Array: {
        if (arr_val_.empty()) return "[]";
        std::string out = "[";
        for (size_t i = 0; i < arr_val_.size(); ++i) {
          if (i > 0) out += ",";
          if (indent >= 0) {
            out += "\n" + std::string((level + 1) * indent, ' ');
          }
          out += arr_val_[i].dump(indent, level + 1);
        }
        if (indent >= 0) {
          out += "\n" + std::string(level * indent, ' ');
        }
        out += "]";
        return out;
      }
      case Type::Object: {
        if (obj_val_.empty()) return "{}";
        std::string out = "{";
        size_t idx = 0;
        for (const auto& kv : obj_val_) {
          if (idx++ > 0) out += ",";
          if (indent >= 0) {
            out += "\n" + std::string((level + 1) * indent, ' ');
          }
          out += escape_string(kv.first);
          out += (indent >= 0 ? ": " : ":");
          out += kv.second.dump(indent, level + 1);
        }
        if (indent >= 0) {
          out += "\n" + std::string(level * indent, ' ');
        }
        out += "}";
        return out;
      }
    }
    return "null";
  }

  static bool parse(const std::string& input, JsonValue& out, std::string* err = nullptr) {
    size_t pos = 0;
    try {
      skip_ws(input, pos);
      out = parse_value(input, pos);
      skip_ws(input, pos);
      if (pos != input.size()) {
        if (err) *err = "Unexpected trailing characters in JSON";
        return false;
      }
      return true;
    } catch (const std::exception& ex) {
      if (err) *err = ex.what();
      return false;
    }
  }

private:
  Type type_ = Type::Null;
  bool bool_val_ = false;
  double num_val_ = 0.0;
  std::string str_val_;
  Array arr_val_;
  Object obj_val_;

  static void skip_ws(const std::string& s, size_t& pos) {
    while (pos < s.size() && std::isspace(static_cast<unsigned char>(s[pos]))) {
      ++pos;
    }
  }

  static JsonValue parse_value(const std::string& s, size_t& pos) {
    skip_ws(s, pos);
    if (pos >= s.size()) throw std::runtime_error("Unexpected end of JSON");
    char c = s[pos];
    if (c == 'n') return parse_null(s, pos);
    if (c == 't' || c == 'f') return parse_bool(s, pos);
    if (c == '"') return JsonValue(parse_string(s, pos));
    if (c == '[') return parse_array(s, pos);
    if (c == '{') return parse_object(s, pos);
    if (c == '-' || std::isdigit(static_cast<unsigned char>(c))) return parse_number(s, pos);
    throw std::runtime_error(std::string("Invalid JSON token at position ") + std::to_string(pos));
  }

  static JsonValue parse_null(const std::string& s, size_t& pos) {
    if (s.compare(pos, 4, "null") == 0) {
      pos += 4;
      return JsonValue(nullptr);
    }
    throw std::runtime_error("Expected null");
  }

  static JsonValue parse_bool(const std::string& s, size_t& pos) {
    if (s.compare(pos, 4, "true") == 0) {
      pos += 4;
      return JsonValue(true);
    }
    if (s.compare(pos, 5, "false") == 0) {
      pos += 5;
      return JsonValue(false);
    }
    throw std::runtime_error("Expected boolean");
  }

  static std::string parse_string(const std::string& s, size_t& pos) {
    if (s[pos] != '"') throw std::runtime_error("Expected '\"'");
    ++pos;
    std::string res;
    while (pos < s.size()) {
      char c = s[pos++];
      if (c == '"') return res;
      if (c == '\\') {
        if (pos >= s.size()) throw std::runtime_error("Unterminated escape");
        char e = s[pos++];
        switch (e) {
          case '"': res.push_back('"'); break;
          case '\\': res.push_back('\\'); break;
          case '/': res.push_back('/'); break;
          case 'b': res.push_back('\b'); break;
          case 'f': res.push_back('\f'); break;
          case 'n': res.push_back('\n'); break;
          case 'r': res.push_back('\r'); break;
          case 't': res.push_back('\t'); break;
          case 'u': {
            if (pos + 4 > s.size()) throw std::runtime_error("Invalid unicode escape");
            unsigned int code = 0;
            for (int i = 0; i < 4; ++i) {
              char h = s[pos++];
              code <<= 4;
              if (h >= '0' && h <= '9') code |= (h - '0');
              else if (h >= 'a' && h <= 'f') code |= (h - 'a' + 10);
              else if (h >= 'A' && h <= 'F') code |= (h - 'A' + 10);
              else throw std::runtime_error("Invalid hex in unicode escape");
            }
            if (code <= 0x7F) {
              res.push_back(static_cast<char>(code));
            } else if (code <= 0x7FF) {
              res.push_back(static_cast<char>(0xC0 | (code >> 6)));
              res.push_back(static_cast<char>(0x80 | (code & 0x3F)));
            } else {
              res.push_back(static_cast<char>(0xE0 | (code >> 12)));
              res.push_back(static_cast<char>(0x80 | ((code >> 6) & 0x3F)));
              res.push_back(static_cast<char>(0x80 | (code & 0x3F)));
            }
            break;
          }
          default: throw std::runtime_error("Invalid escape sequence");
        }
      } else {
        res.push_back(c);
      }
    }
    throw std::runtime_error("Unterminated JSON string");
  }

  static JsonValue parse_number(const std::string& s, size_t& pos) {
    size_t start = pos;
    if (s[pos] == '-') ++pos;
    if (pos >= s.size() || !std::isdigit(static_cast<unsigned char>(s[pos]))) {
      throw std::runtime_error("Invalid JSON number");
    }
    while (pos < s.size() && std::isdigit(static_cast<unsigned char>(s[pos]))) ++pos;
    if (pos < s.size() && s[pos] == '.') {
      ++pos;
      while (pos < s.size() && std::isdigit(static_cast<unsigned char>(s[pos]))) ++pos;
    }
    if (pos < s.size() && (s[pos] == 'e' || s[pos] == 'E')) {
      ++pos;
      if (pos < s.size() && (s[pos] == '+' || s[pos] == '-')) ++pos;
      while (pos < s.size() && std::isdigit(static_cast<unsigned char>(s[pos]))) ++pos;
    }
    double val = std::stod(s.substr(start, pos - start));
    return JsonValue(val);
  }

  static JsonValue parse_array(const std::string& s, size_t& pos) {
    ++pos; // '['
    Array arr;
    skip_ws(s, pos);
    if (pos < s.size() && s[pos] == ']') {
      ++pos;
      return JsonValue(std::move(arr));
    }
    while (true) {
      arr.push_back(parse_value(s, pos));
      skip_ws(s, pos);
      if (pos >= s.size()) throw std::runtime_error("Unterminated array");
      if (s[pos] == ']') {
        ++pos;
        return JsonValue(std::move(arr));
      }
      if (s[pos] != ',') throw std::runtime_error("Expected ',' or ']' in array");
      ++pos;
    }
  }

  static JsonValue parse_object(const std::string& s, size_t& pos) {
    ++pos; // '{'
    Object obj;
    skip_ws(s, pos);
    if (pos < s.size() && s[pos] == '}') {
      ++pos;
      return JsonValue(std::move(obj));
    }
    while (true) {
      skip_ws(s, pos);
      std::string key = parse_string(s, pos);
      skip_ws(s, pos);
      if (pos >= s.size() || s[pos] != ':') throw std::runtime_error("Expected ':' after object key");
      ++pos;
      obj[std::move(key)] = parse_value(s, pos);
      skip_ws(s, pos);
      if (pos >= s.size()) throw std::runtime_error("Unterminated object");
      if (s[pos] == '}') {
        ++pos;
        return JsonValue(std::move(obj));
      }
      if (s[pos] != ',') throw std::runtime_error("Expected ',' or '}' in object");
      ++pos;
    }
  }
};

}  // namespace cssquest
