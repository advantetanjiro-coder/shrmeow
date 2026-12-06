# CSS Quest: Calamba Integrated School — Web-Based CSS Adventure Learning Game

A multi-language web-based adventure learning game built for the research study:
> **"Development of a Web-Based Computer Systems Servicing (CSS) Adventure Learning Game Using Quest-Based Challenges to Enhance Students' Technical Knowledge and Skills"**  
> Researchers: **Berlyn Mae Gonzales**, **Noel Venales**, **Dexer Kheile Alcantara** (Calamba Integrated School)

---

## Multi-Language Architecture

| Language / Tech | Role in System | Files |
|---|---|---|
| **C++20** | Multi-threaded Winsock2 HTTP server, JSON parser, bitwise IPv4 CIDR subnet engine, ATX ±5% rail verifier, server-side Pre/Post grader, Paired-Samples *t*-test statistical engine, ISO/IEC 25010 weighted mean aggregator, CSV exporter | `cpp/main.cpp`, `cpp/http_server.hpp`, `cpp/game_engine.hpp`, `cpp/stats_engine.hpp`, `cpp/json_mini.hpp` |
| **HTML5 + Canvas 2D** | Responsive multi-view layout & 60 FPS playable 2D Campus RPG across Rooms 201–204 | `index.html`, `js/world.js` |
| **CSS3** | Dark Cyber-Workbench & Daylight Blueprint themes, responsive grids, print stylesheets | `css/styles.css` |
| **JavaScript (ES6+)** | Quest Arena, 4 Mini-Actualization Labs, Web Audio API synth, SVG charts, REST client | `js/app.js`, `js/api.js`, `js/data.js`, `js/labs.js`, `js/charts.js`, `js/sound.js`, `js/storage.js` |
| **SQL + JSON/CSV** | Relational research telemetry schema & live file persistence | `data/schema.sql`, `data/students_db.json`, `data/research_records.csv` |
| **Batch / PowerShell / CMake** | Automated build & launch scripts | `build.bat`, `build.ps1`, `CMakeLists.txt` |

---

## Build & Run (Windows)

### Option 1: One-Click Batch Launcher
Double-click `build.bat` (or run from terminal):
```bat
build.bat
```
This compiles `css_quest_server.exe` using MinGW-w64 `g++ -std=c++20` and automatically opens `http://127.0.0.1:8080`.

### Option 2: PowerShell
```powershell
powershell -ExecutionPolicy Bypass -File .\build.ps1 -OpenBrowser
```

### Option 3: CMake + Ninja/MinGW
```powershell
cmake -B build -G Ninja
cmake --build build
.\build\css_quest_server.exe --port 8080 --open
```

---

## C++20 REST API Endpoints

- `GET /api/health` — C++ engine status, stack telemetry, student & paired record counts
- `GET /api/profile?id=<studentId>` — Load or initialize student profile
- `POST /api/profile/save` — Persist XP, quests, labs, collectibles, badges, ISO/IEC 25010 ratings
- `POST /api/lab/verify` — Server-side C++ validation for Hardware ESD/POST, T568B + bitwise IPv4, DHCP/DNS/AD/3-2-1 Server, and ATX Multimeter diagnostics
- `POST /api/assessment/score` — C++ answer-key grading for Pre-Test & Post-Test across SOP 1.1–1.4
- `GET /api/assessment/stats?demo=0|1` — C++ Paired-Samples *t*-test (*t*, *df*, *p*-value, Cohen's *d*, Normalized Gain *g*, H⁰/H¹ decision) & ISO/IEC 25010 weighted means
- `GET /api/leaderboard` — Live Calamba Integrated School student explorer rankings
- `GET /api/export/csv` — Download research-ready CSV telemetry (`data/research_records.csv`)
