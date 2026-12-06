#include <csignal>
#include <cstdlib>
#include <filesystem>
#include <iostream>
#include <string>

#include "http_server.hpp"
#include "game_engine.hpp"

namespace {
cssquest::HttpServer* g_server_ptr = nullptr;

void signal_handler(int) {
  if (g_server_ptr) {
    g_server_ptr->stop();
  }
}
}  // namespace

int main(int argc, char* argv[]) {
#ifdef _WIN32
  SetConsoleOutputCP(CP_UTF8);
#endif

  int port = 8080;
  bool auto_open = false;
  std::filesystem::path root_dir = std::filesystem::current_path();

  for (int i = 1; i < argc; ++i) {
    std::string arg = argv[i];
    if (arg == "--port" && i + 1 < argc) {
      port = std::stoi(argv[++i]);
    } else if (arg == "--root" && i + 1 < argc) {
      root_dir = std::filesystem::path(argv[++i]);
    } else if (arg == "--open") {
      auto_open = true;
    }
  }

  // If invoked from build/ subdirectory, resolve parent workspace root if index.html exists there.
  if (!std::filesystem::exists(root_dir / "index.html") &&
      std::filesystem::exists(root_dir.parent_path() / "index.html")) {
    root_dir = root_dir.parent_path();
  }

  cssquest::GameEngine engine(root_dir);
  cssquest::HttpServer server(root_dir, engine, port);
  g_server_ptr = &server;

  std::signal(SIGINT, signal_handler);
  std::signal(SIGTERM, signal_handler);

  if (!server.start()) {
    std::cerr << "Failed to start CSS Quest C++20 server on port " << port << ".\n";
    return 1;
  }

  std::string url = "http://127.0.0.1:" + std::to_string(port);
  std::cout << "====================================================================\n";
  std::cout << "  CSS QUEST: Calamba Integrated School — C++20 Game Engine Server\n";
  std::cout << "  Researchers: Berlyn Mae Gonzales | Noel Venales | Dexer Alcantara\n";
  std::cout << "====================================================================\n";
  std::cout << "  Workspace Root : " << root_dir.string() << "\n";
  std::cout << "  Server URL     : " << url << "\n";
  std::cout << "  API Endpoints  : /api/health, /api/profile, /api/lab/verify,\n";
  std::cout << "                   /api/assessment/score, /api/assessment/stats,\n";
  std::cout << "                   /api/leaderboard, /api/export/csv\n";
  std::cout << "  Press Ctrl+C to stop the server.\n";
  std::cout << "====================================================================\n" << std::flush;

  if (auto_open) {
#ifdef _WIN32
    std::string cmd = "start \"\" \"" + url + "\"";
    std::system(cmd.c_str());
#endif
  }

  server.run();
  return 0;
}
