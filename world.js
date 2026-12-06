/**
 * Playable 2D Campus RPG World (HTML5 Canvas 2D)
 * Calamba Integrated School — ICT CSS Adventure Campus
 *
 * 5 Interconnected Zones across a 36x22 tilemap (44px tiles = 1584x968 world):
 *  - Central ICT Atrium (Pre/Post Terminal, C++ Server Leaderboard, Hologram Crest)
 *  - Room 201: COC 1 Hardware Citadel (Engr. Reyes + Assembly Rig)
 *  - Room 202: COC 2 Network Nexus (Ms. Santos + Switch/Router Crimp Terminal)
 *  - Room 203: COC 3 Server Sanctum (Sir Mendoza + Server Rack & 3-2-1 Vault)
 *  - Room 204: COC 4 Diagnostic Foundry (Engr. Bautista + Faulty Workstations WS-07/12/19)
 */
(function (global) {
  'use strict';

  var TILE = 44;
  var COLS = 36;
  var ROWS = 22;
  var WORLD_W = COLS * TILE;
  var WORLD_H = ROWS * TILE;

  // Tile legend:
  // '#' Wall, 'A' Atrium floor, '1' COC1, '2' COC2, '3' COC3, '4' COC4, 'H' Hallway
  function buildTileMap() {
    var grid = [];
    for (var y = 0; y < ROWS; y++) {
      var row = [];
      for (var x = 0; x < COLS; x++) {
        // Outer walls
        if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) {
          row.push('#');
          continue;
        }
        // Central vertical spine wall dividers with wide 3-tile doors
        if (x === 12 || x === 23) {
          if ((y >= 4 && y <= 6) || (y >= 9 && y <= 12) || (y >= 15 && y <= 17)) {
            row.push('H');
          } else {
            row.push('#');
          }
          continue;
        }
        // Horizontal room dividers on left and right wings with 3-tile doors
        if (y === 9 || y === 12) {
          if (x >= 13 && x <= 22) {
            row.push('A');
          } else if ((x >= 5 && x <= 7) || (x >= 28 && x <= 30)) {
            row.push('H');
          } else {
            row.push('#');
          }
          continue;
        }
        // Zone flooring
        if (x < 12 && y < 9) row.push('1');
        else if (x > 23 && y < 9) row.push('2');
        else if (x < 12 && y > 12) row.push('3');
        else if (x > 23 && y > 12) row.push('4');
        else if (x >= 13 && x <= 22 && y >= 5 && y <= 16) row.push('A');
        else row.push('H');
      }
      grid.push(row);
    }
    return grid;
  }

  var MAP = buildTileMap();

  var ZONES = {
    atrium: { name: 'Central ICT Atrium', spawnX: 17.5 * TILE, spawnY: 11 * TILE, color: '#22d3ee' },
    coc1:   { name: 'Room 201 · COC 1 Hardware Citadel', spawnX: 8.5 * TILE, spawnY: 5.5 * TILE, color: '#10b981' },
    coc2:   { name: 'Room 202 · COC 2 Network Nexus', spawnX: 27 * TILE, spawnY: 5.5 * TILE, color: '#38bdf8' },
    coc3:   { name: 'Room 203 · COC 3 Server Sanctum', spawnX: 8.5 * TILE, spawnY: 16.5 * TILE, color: '#a855f7' },
    coc4:   { name: 'Room 204 · COC 4 Diagnostic Foundry', spawnX: 27 * TILE, spawnY: 16.5 * TILE, color: '#f59e0b' }
  };

  // Solid decorative props (x, y, w, h in tiles)
  var PROPS = [
    // Atrium Info Counter & Crest
    { x: 16.2, y: 7.4, w: 3.6, h: 1.1, kind: 'desk', label: 'CIS ICT HUB', color: '#1e293b' },
    // COC 1 Workbenches
    { x: 2.3, y: 2.4, w: 3.8, h: 1.2, kind: 'bench', label: 'ATX BENCH A', color: '#0f2e2b' },
    { x: 2.3, y: 5.4, w: 2.6, h: 1.2, kind: 'bench', label: 'ESD RIG', color: '#0f2e2b' },
    // COC 2 Switch & Crimp Table
    { x: 29.8, y: 2.3, w: 3.8, h: 1.2, kind: 'rack', label: 'CAT6 SWITCH', color: '#172554' },
    { x: 30.8, y: 5.5, w: 2.6, h: 1.2, kind: 'bench', label: 'CRIMP BENCH', color: '#1e293b' },
    // COC 3 Server Racks & UPS
    { x: 2.2, y: 14.3, w: 1.8, h: 2.8, kind: 'server', label: 'RACK-01', color: '#1e1b4b' },
    { x: 4.5, y: 14.3, w: 1.8, h: 2.8, kind: 'server', label: 'UPS + NAS', color: '#1e1b4b' },
    // COC 4 Faulty Workstations
    { x: 29.4, y: 14.2, w: 1.7, h: 1.3, kind: 'ws', id: 'pc1', label: 'WS-07', color: '#1f2937' },
    { x: 31.6, y: 14.2, w: 1.7, h: 1.3, kind: 'ws', id: 'pc2', label: 'WS-12', color: '#1f2937' },
    { x: 30.5, y: 17.5, w: 1.9, h: 1.3, kind: 'ws', id: 'pc3', label: 'WS-19', color: '#1f2937' }
  ];

  // Interactive Entities (NPCs & Quest/Lab Terminals)
  var INTERACTABLES = [
    {
      id: 'npc_reyes',
      kind: 'npc',
      initials: 'ER',
      name: 'Engr. Reyes (COC 1 Lab Lead)',
      tx: 7.2, ty: 3.4,
      color: '#10b981',
      chapterId: 'coc1',
      labId: 'hardware',
      guideCat: 'hardware',
      greeting: 'Welcome to Room 201 — Hardware Citadel! Remember: always ground your ESD wrist strap before touching the CPU or RAM.',
      questId: 'coc1_q1'
    },
    {
      id: 'station_coc1',
      kind: 'terminal',
      initials: 'L1',
      name: 'Motherboard Assembly Bench (COC 1 Lab)',
      tx: 4.2, ty: 4.1,
      color: '#34d399',
      chapterId: 'coc1',
      labId: 'hardware',
      guideCat: 'hardware',
      greeting: 'Ready for hands-on COC 1 mini-actualization? Seat the CPU, paste/cooler, DDR4 RAM, M.2 NVMe, GPU, and ATX power!'
    },
    {
      id: 'npc_santos',
      kind: 'npc',
      initials: 'MS',
      name: 'Ms. Santos (COC 2 NetOps Lead)',
      tx: 27.6, ty: 3.4,
      color: '#38bdf8',
      chapterId: 'coc2',
      labId: 'network',
      guideCat: 'network',
      greeting: 'Welcome to Room 202 — Network Nexus! Master T568B straight-through wiring and bitwise IPv4 subnetting to restore LAN pings.',
      questId: 'coc2_q1'
    },
    {
      id: 'station_coc2',
      kind: 'terminal',
      initials: 'L2',
      name: 'RJ45 Crimp & Ping Terminal (COC 2 Lab)',
      tx: 29.5, ty: 6.2,
      color: '#22d3ee',
      chapterId: 'coc2',
      labId: 'network',
      guideCat: 'network',
      greeting: 'Terminate all 8 RJ45 pins in T568B order and verify IPv4 connectivity with our C++20 Bitwise Subnet Validator!'
    },
    {
      id: 'npc_mendoza',
      kind: 'npc',
      initials: 'SM',
      name: 'Sir Mendoza (COC 3 Systems Admin)',
      tx: 7.8, ty: 15.2,
      color: '#c084fc',
      chapterId: 'coc3',
      labId: 'server',
      guideCat: 'server',
      greeting: 'Welcome to Room 203 — Server Sanctum! Configure DHCP leases, DNS A-records, Least-Privilege ACLs, and our 3-2-1 backup policy.',
      questId: 'coc3_q1'
    },
    {
      id: 'station_coc3',
      kind: 'terminal',
      initials: 'L3',
      name: 'CIS-SERVER-RACK-01 Console (COC 3 Lab)',
      tx: 5.2, ty: 18.0,
      color: '#a855f7',
      chapterId: 'coc3',
      labId: 'server',
      guideCat: 'server',
      greeting: 'Provision the Calamba Integrated School server rack and verify Differential + 3-2-1 backup redundancy!'
    },
    {
      id: 'npc_bautista',
      kind: 'npc',
      initials: 'EB',
      name: 'Engr. Bautista (COC 4 Repair Lead)',
      tx: 26.8, ty: 15.2,
      color: '#fbbf24',
      chapterId: 'coc4',
      labId: 'diagnostic',
      guideCat: 'tools',
      greeting: 'Welcome to Room 204 — Diagnostic Foundry! Three school PCs (WS-07, WS-12, WS-19) are down. Probe with POST & Multimeter first!',
      questId: 'coc4_q1'
    },
    {
      id: 'station_coc4',
      kind: 'terminal',
      initials: 'L4',
      name: 'Fault Isolation & Multimeter Bench (COC 4 Lab)',
      tx: 28.4, ty: 18.2,
      color: '#f59e0b',
      chapterId: 'coc4',
      labId: 'diagnostic',
      guideCat: 'tools',
      greeting: 'Run the POST Beep Decoder, DC Rail Multimeter, and Thermal Probe to repair WS-07, WS-12, and WS-19!'
    },
    {
      id: 'kiosk_assessment',
      kind: 'kiosk',
      initials: '📊',
      name: 'Research Pre/Post Assessment Kiosk',
      tx: 15.0, ty: 13.5,
      color: '#22d3ee',
      actionView: 'assessment',
      greeting: 'Measure your baseline technical knowledge (Pre-Test) or final mastery gain (Post-Test) evaluated by the C++20 Paired t-Test Engine!'
    },
    {
      id: 'kiosk_cpp',
      kind: 'kiosk',
      initials: 'C++',
      name: 'C++20 Research Telemetry & Leaderboard Terminal',
      tx: 20.5, ty: 13.5,
      color: '#34d399',
      actionView: 'research',
      greeting: 'Connected to the C++20 Game Engine & ISO/IEC 25010 Evaluation Studio. Inspect Figure 1 (Paradigm), Figure 2 (IPO), and live quality scores!'
    }
  ];

  // 8 Collectible CSS Gear & Knowledge Cores across the campus
  var COLLECTIBLES = [
    { id: 'item_esd',     tx: 9.8,  ty: 2.8,  icon: '⚡', name: 'ESD Wrist Strap',     fact: 'Drains static via 1 MΩ resistor to chassis ground.' },
    { id: 'item_paste',   tx: 2.5,  ty: 7.5,  icon: '🧪', name: 'Thermal Compound',    fact: 'Fills microscopic air gaps between CPU IHS & cooler.' },
    { id: 'item_rj45',    tx: 25.5, ty: 2.6,  icon: '🔌', name: 'RJ45 Gold Connector', fact: '8-pin modular plug wired in T568B or T568A.' },
    { id: 'item_t568b',   tx: 33.2, ty: 7.7,  icon: '📘', name: 'T568B Pinout Card',   fact: 'W-Org, Org, W-Grn, Blu, W-Blu, Grn, W-Brn, Brn.' },
    { id: 'item_ups',     tx: 2.5,  ty: 19.2, icon: '🔋', name: 'UPS Battery Cell',    fact: 'Protects servers from brownouts & data corruption.' },
    { id: 'item_321',     tx: 10.2, ty: 19.2, icon: '💾', name: '3-2-1 Backup Drive',  fact: '3 copies, 2 media types, 1 off-site copy.' },
    { id: 'item_meter',   tx: 25.4, ty: 19.3, icon: '📟', name: 'Digital Multimeter',  fact: 'Checks +12V, +5V, +3.3V ATX rails (±5% tolerance).' },
    { id: 'item_beacon',  tx: 18.0, ty: 3.4,  icon: '🎓', name: 'CIS ICT Track Crest', fact: 'Calamba Integrated School TVL-ICT CSS Mastery!' }
  ];

  function createController(options) {
    var Store = options.Store;
    var Sound = options.Sound;
    var Data = options.Data;
    var onNavigate = options.onNavigate;
    var onOpenQuest = options.onOpenQuest;
    var onOpenLab = options.onOpenLab;
    var onGrantXp = options.onGrantXp;
    var onToast = options.onToast;
    var onBadge = options.onBadge;

    var canvas = null;
    var ctx = null;
    var rafId = null;
    var active = false;
    var keys = {};
    var clickTarget = null;
    var activeDialog = null;
    var floatingPopups = [];
    var animTick = 0;

    var player = {
      x: ZONES.atrium.spawnX,
      y: ZONES.atrium.spawnY,
      radius: 13,
      speed: 220, // px per sec
      dir: 'down',
      walkPhase: 0
    };

    function isSolidAtPixel(px, py) {
      var r = player.radius;
      var corners = [
        { x: px - r, y: py - r },
        { x: px + r, y: py - r },
        { x: px - r, y: py + r },
        { x: px + r, y: py + r }
      ];
      for (var i = 0; i < corners.length; i++) {
        var tx = Math.floor(corners[i].x / TILE);
        var ty = Math.floor(corners[i].y / TILE);
        if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
        if (MAP[ty][tx] === '#') return true;
      }
      // Check solid props
      for (var p = 0; p < PROPS.length; p++) {
        var pr = PROPS[p];
        var left = pr.x * TILE;
        var top = pr.y * TILE;
        var right = (pr.x + pr.w) * TILE;
        var bottom = (pr.y + pr.h) * TILE;
        if (px + r > left && px - r < right && py + r > top && py - r < bottom) {
          return true;
        }
      }
      return false;
    }

    function currentZoneName() {
      var tx = Math.floor(player.x / TILE);
      var ty = Math.floor(player.y / TILE);
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return ZONES.atrium.name;
      var ch = MAP[ty][tx];
      if (ch === '1') return ZONES.coc1.name;
      if (ch === '2') return ZONES.coc2.name;
      if (ch === '3') return ZONES.coc3.name;
      if (ch === '4') return ZONES.coc4.name;
      return ZONES.atrium.name;
    }

    function nearestInteractable() {
      var best = null;
      var bestDist = 78; // px threshold
      for (var i = 0; i < INTERACTABLES.length; i++) {
        var it = INTERACTABLES[i];
        var ix = it.tx * TILE;
        var iy = it.ty * TILE;
        var d = Math.hypot(player.x - ix, player.y - iy);
        if (d < bestDist) {
          bestDist = d;
          best = it;
        }
      }
      return best;
    }

    function checkCollectibles() {
      var collMap = Store.state.worldCollectibles || {};
      for (var i = 0; i < COLLECTIBLES.length; i++) {
        var c = COLLECTIBLES[i];
        if (collMap[c.id]) continue;
        var cx = c.tx * TILE;
        var cy = c.ty * TILE;
        if (Math.hypot(player.x - cx, player.y - cy) < 28) {
          collMap[c.id] = true;
          Store.state.worldCollectibles = collMap;
          Store.save();
          Sound.success();
          onGrantXp(15);
          floatingPopups.push({
            x: cx,
            y: cy - 10,
            text: c.icon + ' +15 XP · ' + c.name,
            life: 2.2
          });
          onToast(c.icon + ' ' + c.name + ': ' + c.fact + ' (+15 XP)', 'CSS Gear Collected!');

          var totalCollected = Object.keys(collMap).length;
          if (totalCollected >= COLLECTIBLES.length) {
            onBadge('campus_scavenger');
          }
          updateHudOverlay();
        }
      }
    }

    function triggerInteract() {
      var near = nearestInteractable();
      if (!near) {
        Sound.click();
        return;
      }
      Sound.click();
      activeDialog = near;
      renderDialogBox();
    }

    function teleportZone(zoneKey) {
      var z = ZONES[zoneKey];
      if (!z) return;
      Sound.click();
      player.x = z.spawnX;
      player.y = z.spawnY;
      clickTarget = null;
      activeDialog = null;
      renderDialogBox();
      updateHudOverlay();
    }

    function update(dt) {
      animTick += dt;
      var vx = 0;
      var vy = 0;

      if (keys['ArrowUp'] || keys['KeyW'] || keys['dpadUp']) vy -= 1;
      if (keys['ArrowDown'] || keys['KeyS'] || keys['dpadDown']) vy += 1;
      if (keys['ArrowLeft'] || keys['KeyA'] || keys['dpadLeft']) vx -= 1;
      if (keys['ArrowRight'] || keys['KeyD'] || keys['dpadRight']) vx += 1;

      if (vx !== 0 || vy !== 0) {
        clickTarget = null;
      } else if (clickTarget) {
        var dx = clickTarget.x - player.x;
        var dy = clickTarget.y - player.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 6) {
          vx = dx / dist;
          vy = dy / dist;
        } else {
          clickTarget = null;
        }
      }

      if (vx !== 0 || vy !== 0) {
        var mag = Math.hypot(vx, vy);
        vx /= mag;
        vy /= mag;

        if (Math.abs(vx) > Math.abs(vy)) {
          player.dir = vx > 0 ? 'right' : 'left';
        } else {
          player.dir = vy > 0 ? 'down' : 'up';
        }

        var nx = player.x + vx * player.speed * dt;
        var ny = player.y + vy * player.speed * dt;

        var moved = false;
        if (!isSolidAtPixel(nx, player.y)) {
          player.x = nx;
          moved = true;
        }
        if (!isSolidAtPixel(player.x, ny)) {
          player.y = ny;
          moved = true;
        }

        if (moved) {
          player.walkPhase += dt * 12;
          if (activeDialog) {
            var d = Math.hypot(player.x - activeDialog.tx * TILE, player.y - activeDialog.ty * TILE);
            if (d > 110) {
              activeDialog = null;
              renderDialogBox();
            }
          }
        } else if (clickTarget) {
          clickTarget = null;
        }
      }

      checkCollectibles();

      for (var i = floatingPopups.length - 1; i >= 0; i--) {
        floatingPopups[i].life -= dt;
        floatingPopups[i].y -= 24 * dt;
        if (floatingPopups[i].life <= 0) {
          floatingPopups.splice(i, 1);
        }
      }
    }

    function isRealmComplete(cocId) {
      var ch = Data.CHAPTERS.filter(function (c) { return c.id === cocId; })[0];
      if (!ch) return false;
      return ch.quests.every(function (q) { return !!Store.state.completedQuests[q.id]; });
    }

    function draw() {
      if (!ctx || !canvas) return;
      var cw = canvas.width;
      var ch = canvas.height;

      // Smooth camera clamped to world bounds
      var camX = Math.max(0, Math.min(WORLD_W - cw, player.x - cw / 2));
      var camY = Math.max(0, Math.min(WORLD_H - ch, player.y - ch / 2));

      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      ctx.translate(-Math.round(camX), -Math.round(camY));

      // Draw Tiles
      var startCol = Math.max(0, Math.floor(camX / TILE));
      var endCol = Math.min(COLS - 1, Math.ceil((camX + cw) / TILE));
      var startRow = Math.max(0, Math.floor(camY / TILE));
      var endRow = Math.min(ROWS - 1, Math.ceil((camY + ch) / TILE));

      for (var y = startRow; y <= endRow; y++) {
        for (var x = startCol; x <= endCol; x++) {
          var t = MAP[y][x];
          var px = x * TILE;
          var py = y * TILE;
          if (t === '#') {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = '#334155';
            ctx.fillRect(px + 2, py + 2, TILE - 4, 8);
          } else {
            var baseFloor = '#0b1324';
            var accentTint = 'rgba(34,211,238,0.06)';
            if (t === '1') { baseFloor = '#091a19'; accentTint = 'rgba(16,185,129,0.09)'; }
            else if (t === '2') { baseFloor = '#0a162b'; accentTint = 'rgba(56,189,248,0.09)'; }
            else if (t === '3') { baseFloor = '#141029'; accentTint = 'rgba(168,85,247,0.09)'; }
            else if (t === '4') { baseFloor = '#1b1510'; accentTint = 'rgba(245,158,11,0.09)'; }
            else if (t === 'A') { baseFloor = '#0f1b2e'; accentTint = 'rgba(34,211,238,0.08)'; }

            ctx.fillStyle = baseFloor;
            ctx.fillRect(px, py, TILE, TILE);
            if ((x + y) % 2 === 0) {
              ctx.fillStyle = accentTint;
              ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
            }
            ctx.strokeStyle = 'rgba(148,163,184,0.07)';
            ctx.strokeRect(px, py, TILE, TILE);
          }
        }
      }

      // Draw Floor Labels & Atrium Crest
      ctx.font = '700 13px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(16,185,129,0.75)';
      ctx.fillText('ROOM 201 · COC 1 HARDWARE CITADEL', 6.2 * TILE, 1.75 * TILE);
      ctx.fillStyle = 'rgba(56,189,248,0.75)';
      ctx.fillText('ROOM 202 · COC 2 NETWORK NEXUS', 29.2 * TILE, 1.75 * TILE);
      ctx.fillStyle = 'rgba(192,132,252,0.75)';
      ctx.fillText('ROOM 203 · COC 3 SERVER SANCTUM', 6.2 * TILE, 13.7 * TILE);
      ctx.fillStyle = 'rgba(251,191,36,0.75)';
      ctx.fillText('ROOM 204 · COC 4 DIAGNOSTIC FOUNDRY', 29.2 * TILE, 13.7 * TILE);

      // Atrium Hologram Crest
      var realmsDone = ['coc1', 'coc2', 'coc3', 'coc4'].filter(isRealmComplete).length;
      ctx.save();
      ctx.translate(18 * TILE, 10.6 * TILE);
      ctx.strokeStyle = realmsDone === 4 ? '#34d399' : '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 34 + Math.sin(animTick * 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(34,211,238,0.12)';
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('CIS CSS', 0, -4);
      ctx.fillStyle = '#34d399';
      ctx.fillText(realmsDone + '/4 REALMS', 0, 12);
      ctx.restore();

      // Draw Props
      var diagDone = !!Store.state.completedLabs.diagnostic || isRealmComplete('coc4');
      var srvDone = !!Store.state.completedLabs.server || isRealmComplete('coc3');
      var netDone = !!Store.state.completedLabs.network || isRealmComplete('coc2');
      var hwDone = !!Store.state.completedLabs.hardware || isRealmComplete('coc1');

      PROPS.forEach(function (pr) {
        var x = pr.x * TILE;
        var y = pr.y * TILE;
        var w = pr.w * TILE;
        var h = pr.h * TILE;

        ctx.fillStyle = pr.color;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        // Animated indicator LEDs on racks/servers/workstations
        if (pr.kind === 'server' || pr.kind === 'rack') {
          var online = (pr.kind === 'server') ? srvDone : netDone;
          for (var l = 0; l < 4; l++) {
            var blink = ((Math.floor(animTick * 4) + l) % 2 === 0);
            ctx.fillStyle = online ? '#34d399' : (blink ? '#22d3ee' : '#f59e0b');
            ctx.fillRect(x + 8, y + 10 + l * 14, w - 16, 5);
          }
        } else if (pr.kind === 'ws') {
          ctx.fillStyle = diagDone ? '#10b981' : (Math.sin(animTick * 7) > 0 ? '#f43f5e' : '#f59e0b');
          ctx.fillRect(x + 8, y + 8, w - 16, 16);
        } else if (pr.kind === 'bench' && hwDone) {
          ctx.strokeStyle = '#34d399';
          ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
        }

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pr.label, x + w / 2, y + h - 7);
      });

      // Draw Collectibles
      var collMap = Store.state.worldCollectibles || {};
      COLLECTIBLES.forEach(function (c, idx) {
        if (collMap[c.id]) return;
        var cx = c.tx * TILE;
        var cy = c.ty * TILE + Math.sin(animTick * 4 + idx) * 4;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34,211,238,0.22)';
        ctx.fill();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.icon, cx, cy + 1);
        ctx.restore();
      });

      // Draw Click Target Ring
      if (clickTarget) {
        ctx.beginPath();
        ctx.arc(clickTarget.x, clickTarget.y, 10 + Math.sin(animTick * 8) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34,211,238,0.7)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw Interactables (NPCs + Terminals)
      var near = nearestInteractable();
      INTERACTABLES.forEach(function (it) {
        var ix = it.tx * TILE;
        var iy = it.ty * TILE;
        var isNear = (near && near.id === it.id);

        if (isNear) {
          ctx.beginPath();
          ctx.arc(ix, iy, 25, 0, Math.PI * 2);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (it.kind === 'npc') {
          ctx.beginPath();
          ctx.arc(ix, iy, 15, 0, Math.PI * 2);
          ctx.fillStyle = it.color;
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#04121b';
          ctx.font = '700 11px "Space Grotesk", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.initials, ix, iy);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(ix - 15, iy - 15, 30, 30);
          ctx.strokeStyle = it.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(ix - 15, iy - 15, 30, 30);
          ctx.fillStyle = it.color;
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.initials, ix, iy);
        }

        // Quest status badge above NPC/Station
        var chDone = it.chapterId ? isRealmComplete(it.chapterId) : false;
        var badgeChar = chDone ? '✓' : '!';
        var badgeBg = chDone ? '#10b981' : '#f59e0b';
        var bob = Math.sin(animTick * 4) * 2.5;
        ctx.beginPath();
        ctx.arc(ix, iy - 24 + bob, 8, 0, Math.PI * 2);
        ctx.fillStyle = badgeBg;
        ctx.fill();
        ctx.fillStyle = '#090f1d';
        ctx.font = '800 10px sans-serif';
        ctx.fillText(badgeChar, ix, iy - 23.5 + bob);
      });

      // Draw Player Technician Avatar
      ctx.save();
      var bobY = Math.sin(player.walkPhase) * 2;
      if (hwDone) {
        ctx.beginPath();
        ctx.arc(player.x, player.y, 19, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(52,211,153,0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Shadow
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 13, 12, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fill();
      // Body / Vest
      ctx.beginPath();
      ctx.arc(player.x, player.y + bobY, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#22d3ee';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Visor / Direction indicator
      var vxOff = player.dir === 'left' ? -5 : (player.dir === 'right' ? 5 : 0);
      var vyOff = player.dir === 'up' ? -5 : (player.dir === 'down' ? 5 : 0);
      ctx.beginPath();
      ctx.arc(player.x + vxOff, player.y + bobY + vyOff, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#090f1d';
      ctx.fill();
      // Player Tag
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(Store.state.profile.avatar || 'YOU', player.x, player.y - 18 + bobY);
      ctx.restore();

      // Floating XP popups
      floatingPopups.forEach(function (fp) {
        ctx.fillStyle = '#34d399';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(fp.text, fp.x, fp.y);
      });

      ctx.restore();

      // Mini-map (Top-Right corner inside canvas)
      var mmW = 144;
      var mmH = 88;
      var mmX = cw - mmW - 12;
      var mmY = 12;
      ctx.fillStyle = 'rgba(9,15,29,0.82)';
      ctx.fillRect(mmX, mmY, mmW, mmH);
      ctx.strokeStyle = 'rgba(34,211,238,0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(mmX, mmY, mmW, mmH);

      var sx = mmW / WORLD_W;
      var sy = mmH / WORLD_H;
      // Zone blocks on minimap
      ctx.fillStyle = 'rgba(16,185,129,0.22)'; ctx.fillRect(mmX + 2, mmY + 2, 46, 35);
      ctx.fillStyle = 'rgba(56,189,248,0.22)'; ctx.fillRect(mmX + 96, mmY + 2, 46, 35);
      ctx.fillStyle = 'rgba(168,85,247,0.22)'; ctx.fillRect(mmX + 2, mmY + 51, 46, 35);
      ctx.fillStyle = 'rgba(245,158,11,0.22)'; ctx.fillRect(mmX + 96, mmY + 51, 46, 35);

      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(mmX + player.x * sx, mmY + player.y * sy, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Proximity Prompt Banner on Canvas
      if (near && !activeDialog) {
        var promptText = 'Press [E] or Tap Interact → ' + near.name;
        ctx.fillStyle = 'rgba(9,15,29,0.88)';
        ctx.fillRect(cw / 2 - 210, ch - 44, 420, 32);
        ctx.strokeStyle = '#fbbf24';
        ctx.strokeRect(cw / 2 - 210, ch - 44, 420, 32);
        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(promptText, cw / 2, ch - 28);
      }
    }

    function updateHudOverlay() {
      var zEl = document.getElementById('worldZoneLabel');
      var cEl = document.getElementById('worldCollectCount');
      var nEl = document.getElementById('worldInteractBtn');
      if (zEl) zEl.textContent = currentZoneName();
      if (cEl) {
        var count = Object.keys(Store.state.worldCollectibles || {}).length;
        cEl.textContent = count + ' / ' + COLLECTIBLES.length + ' Gear Cores';
      }
      if (nEl) {
        var near = nearestInteractable();
        nEl.disabled = !near;
        nEl.textContent = near ? ('Interact: ' + near.initials) : 'Interact (E)';
      }
    }

    function renderDialogBox() {
      var box = document.getElementById('worldDialogBox');
      if (!box) return;
      if (!activeDialog) {
        box.hidden = true;
        box.innerHTML = '';
        return;
      }

      var it = activeDialog;
      var btns = '';
      if (it.chapterId) {
        btns += '<button class="btn btn-primary btn-sm" id="dlgOpenQuest">Open ' + it.chapterId.toUpperCase() + ' Quests</button>';
      }
      if (it.labId) {
        btns += '<button class="btn btn-secondary btn-sm" id="dlgOpenLab">Launch Mini-Actualization Lab</button>';
      }
      if (it.actionView) {
        btns += '<button class="btn btn-primary btn-sm" id="dlgOpenView">Open Module</button>';
      }
      btns += '<button class="btn btn-outline btn-sm" id="dlgClose">Close</button>';

      box.hidden = false;
      box.innerHTML =
        '<div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">' +
          '<div class="npc-avatar" style="background:' + it.color + ';color:#090f1d;">' + it.initials + '</div>' +
          '<div style="flex:1;min-width:220px;">' +
            '<strong style="display:block;">' + it.name + '</strong>' +
            '<p class="muted-note" style="margin:0.2rem 0 0;font-size:0.86rem;">' + it.greeting + '</p>' +
          '</div>' +
          '<div style="display:flex;gap:0.45rem;flex-wrap:wrap;">' + btns + '</div>' +
        '</div>';

      var qBtn = box.querySelector('#dlgOpenQuest');
      if (qBtn) qBtn.addEventListener('click', function () { onOpenQuest(it.chapterId); });
      var lBtn = box.querySelector('#dlgOpenLab');
      if (lBtn) lBtn.addEventListener('click', function () { onOpenLab(it.labId); });
      var vBtn = box.querySelector('#dlgOpenView');
      if (vBtn) vBtn.addEventListener('click', function () { onNavigate(it.actionView); });
      box.querySelector('#dlgClose').addEventListener('click', function () {
        activeDialog = null;
        renderDialogBox();
      });
    }

    var lastTime = 0;
    function loop(ts) {
      if (!active) return;
      if (!lastTime) lastTime = ts;
      var dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;
      update(dt);
      draw();
      updateHudOverlay();
      rafId = global.requestAnimationFrame(loop);
    }

    function bindCanvasEvents(host) {
      canvas = host.querySelector('#campusRpgCanvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');

      canvas.addEventListener('click', function (ev) {
        var rect = canvas.getBoundingClientRect();
        var scaleX = canvas.width / rect.width;
        var scaleY = canvas.height / rect.height;
        var cx = (ev.clientX - rect.left) * scaleX;
        var cy = (ev.clientY - rect.top) * scaleY;
        var camX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
        var camY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));
        clickTarget = { x: camX + cx, y: camY + cy };
      });

      host.querySelectorAll('[data-warp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          teleportZone(btn.getAttribute('data-warp'));
        });
      });

      var interactBtn = host.querySelector('#worldInteractBtn');
      if (interactBtn) interactBtn.addEventListener('click', triggerInteract);

      // On-screen D-pad hold support
      host.querySelectorAll('[data-dpad]').forEach(function (btn) {
        var keyName = btn.getAttribute('data-dpad');
        var setK = function (val) { keys[keyName] = val; };
        btn.addEventListener('mousedown', function () { setK(true); });
        btn.addEventListener('mouseup', function () { setK(false); });
        btn.addEventListener('mouseleave', function () { setK(false); });
        btn.addEventListener('touchstart', function (e) { e.preventDefault(); setK(true); }, { passive: false });
        btn.addEventListener('touchend', function () { setK(false); });
      });
    }

    function onKeyDown(ev) {
      if (!active) return;
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(ev.code) !== -1) {
        ev.preventDefault();
      }
      keys[ev.code] = true;
      if (ev.code === 'KeyE' || ev.code === 'Space' || ev.code === 'Enter') {
        triggerInteract();
      }
    }

    function onKeyUp(ev) {
      keys[ev.code] = false;
    }

    global.addEventListener('keydown', onKeyDown);
    global.addEventListener('keyup', onKeyUp);

    return {
      mount: function (host) {
        host.innerHTML =
          '<div class="world-toolbar">' +
            '<div class="world-zone-pill">📍 <span id="worldZoneLabel">Central ICT Atrium</span></div>' +
            '<div class="world-zone-pill">🎒 <span id="worldCollectCount">0 / 8 Gear Cores</span></div>' +
            '<div class="world-warps">' +
              '<button class="btn btn-outline btn-sm" data-warp="atrium">Atrium</button>' +
              '<button class="btn btn-outline btn-sm" data-warp="coc1">COC 1 Hardware</button>' +
              '<button class="btn btn-outline btn-sm" data-warp="coc2">COC 2 Network</button>' +
              '<button class="btn btn-outline btn-sm" data-warp="coc3">COC 3 Server</button>' +
              '<button class="btn btn-outline btn-sm" data-warp="coc4">COC 4 Repair</button>' +
            '</div>' +
          '</div>' +
          '<div class="world-canvas-shell">' +
            '<canvas id="campusRpgCanvas" width="920" height="520" aria-label="Playable Calamba Integrated School ICT Campus RPG"></canvas>' +
            '<div class="world-controls-bar">' +
              '<div class="dpad-cluster" aria-label="Movement Controls">' +
                '<button class="dpad-btn" data-dpad="dpadLeft" aria-label="Move Left">◀</button>' +
                '<button class="dpad-btn" data-dpad="dpadUp" aria-label="Move Up">▲</button>' +
                '<button class="dpad-btn" data-dpad="dpadDown" aria-label="Move Down">▼</button>' +
                '<button class="dpad-btn" data-dpad="dpadRight" aria-label="Move Right">▶</button>' +
              '</div>' +
              '<span class="muted-note" style="font-size:0.78rem;">Move: <strong>WASD / Arrows / Click</strong> · Interact: <strong>E / Space</strong></span>' +
              '<button class="btn btn-primary btn-sm" id="worldInteractBtn" disabled>Interact (E)</button>' +
            '</div>' +
            '<div class="world-dialog-box card" id="worldDialogBox" hidden></div>' +
          '</div>';

        bindCanvasEvents(host);
        renderDialogBox();
        this.start();
      },
      start: function () {
        if (active) return;
        active = true;
        lastTime = 0;
        rafId = global.requestAnimationFrame(loop);
      },
      stop: function () {
        active = false;
        keys = {};
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  global.CSSQuestWorld = {
    createController: createController
  };
})(window);
