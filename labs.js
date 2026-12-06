/**
 * Four Interactive Mini-Actualization Labs (SOP 1.4 & 2.2):
 *  1. hardware   -> ESD & PC Motherboard Assembly (COC 1)
 *  2. network    -> RJ45 T568B Crimp & IPv4 Ping Lab (COC 2)
 *  3. server     -> Server Roles (DHCP/DNS/AD) & 3-2-1 Backup Console (COC 3)
 *  4. diagnostic -> POST Beep, Multimeter & Thermal Repair Bench (COC 4)
 */
(function (global) {
  'use strict';

  var Sound = global.CSSQuestSound;

  var WIRES_T568B = [
    { id: 'wo', name: 'White-Orange', short: 'W-Org', color: 'repeating-linear-gradient(45deg,#fff,#fff 4px,#f97316 4px,#f97316 8px)' },
    { id: 'o',  name: 'Orange',       short: 'Org',   color: '#f97316' },
    { id: 'wg', name: 'White-Green',  short: 'W-Grn', color: 'repeating-linear-gradient(45deg,#fff,#fff 4px,#22c55e 4px,#22c55e 8px)' },
    { id: 'b',  name: 'Blue',         short: 'Blu',   color: '#2563eb' },
    { id: 'wb', name: 'White-Blue',   short: 'W-Blu', color: 'repeating-linear-gradient(45deg,#fff,#fff 4px,#2563eb 4px,#2563eb 8px)' },
    { id: 'g',  name: 'Green',        short: 'Grn',   color: '#22c55e' },
    { id: 'wbr',name: 'White-Brown',  short: 'W-Brn', color: 'repeating-linear-gradient(45deg,#fff,#fff 4px,#92400e 4px,#92400e 8px)' },
    { id: 'br', name: 'Brown',        short: 'Brn',   color: '#92400e' }
  ];

  var EXPECTED_T568B = ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wbr', 'br'];

  function renderLab(labId, container, options) {
    options = options || {};
    if (labId === 'hardware') return mountHardwareLab(container, options);
    if (labId === 'network') return mountNetworkLab(container, options);
    if (labId === 'server') return mountServerLab(container, options);
    if (labId === 'diagnostic') return mountDiagnosticLab(container, options);
  }

  /* ==================== LAB 1: HARDWARE & ESD ASSEMBLY ==================== */
  function mountHardwareLab(container, options) {
    var parts = [
      { id: 'cpu', label: '1. CPU Processor', slotHint: 'CPU Socket (Center Top)' },
      { id: 'cooler', label: '2. Thermal Paste + Cooler', slotHint: 'Mounts over CPU Socket' },
      { id: 'ram', label: '3. DDR4 RAM Module', slotHint: 'DIMM Slots (Right of CPU)' },
      { id: 'nvme', label: '4. M.2 NVMe SSD', slotHint: 'M.2 Slot (Mid-Board)' },
      { id: 'gpu', label: '5. Graphics Card (GPU)', slotHint: 'PCIe x16 Slot (Lower Left)' },
      { id: 'psu', label: '6. 24-Pin ATX + 8-Pin EPS', slotHint: 'Power Connectors (Right Edge)' }
    ];

    var state = {
      esdEquipped: false,
      selectedPart: 'cpu',
      installed: {},
      message: 'Step 1: Equip your Anti-Static (ESD) Wrist Strap before touching motherboard components.',
      msgType: 'hint'
    };

    function draw() {
      var installedCount = Object.keys(state.installed).length;
      var done = installedCount === parts.length;

      container.innerHTML =
        '<div class="lab-header-bar" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">' +
          '<div>' +
            '<span class="badge badge-cyan">COC 1 Mini-Actualization</span>' +
            '<h3 style="margin-top:0.35rem;">ESD Safety &amp; Motherboard Assembly Bench</h3>' +
            '<p class="muted-note" style="margin:0;">Select each part on the left, then click its matching socket on the motherboard diagram.</p>' +
          '</div>' +
          '<div style="display:flex;gap:0.5rem;align-items:center;">' +
            '<button class="btn btn-sm ' + (state.esdEquipped ? 'btn-secondary' : 'btn-primary') + '" id="hwEsdBtn">' +
              (state.esdEquipped ? '✓ ESD Strap Grounded' : '⚡ Equip ESD Wrist Strap') +
            '</button>' +
            '<button class="btn btn-outline btn-sm" id="hwResetBtn">Reset Bench</button>' +
          '</div>' +
        '</div>' +
        '<div class="lab-grid">' +
          '<div class="lab-tray">' +
            '<div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">COMPONENT TRAY (' + installedCount + '/' + parts.length + ')</div>' +
            parts.map(function (p) {
              var isInst = !!state.installed[p.id];
              var isSel = state.selectedPart === p.id;
              return '<button class="part-btn ' + (isSel ? 'active ' : '') + (isInst ? 'installed' : '') + '" data-part="' + p.id + '">' +
                '<span>' + p.label + '</span>' +
                '<span>' + (isInst ? '✓' : '→') + '</span>' +
              '</button>';
            }).join('') +
            '<div class="feedback-banner ' + state.msgType + '" style="margin-top:0.4rem;">' + state.message + '</div>' +
            (done ? '<button class="btn btn-primary" id="hwFinishBtn">Power On &amp; Verify POST ✓</button>' : '') +
          '</div>' +
          '<div class="board-canvas-wrap">' +
            '<svg viewBox="0 0 640 420" width="100%" role="img" aria-label="Interactive Motherboard Diagram">' +
              '<rect x="18" y="14" width="604" height="392" rx="14" fill="#0d2b26" stroke="#10b981" stroke-width="2" />' +
              '<text x="34" y="38" fill="#6ee7b7" font-family="monospace" font-size="12">CIS-ATX-B560 SYSTEM BOARD · ESD: ' + (state.esdEquipped ? 'GROUNDED' : 'UNGROUNDED!') + '</text>' +
              // VRM Heatsink
              '<rect x="40" y="65" width="38" height="145" rx="6" fill="#1e293b" stroke="#475569" />' +
              '<text x="59" y="140" fill="#94a3b8" font-size="10" text-anchor="middle" transform="rotate(-90 59 140)">VRM HEATSINK</text>' +
              // CPU + Cooler Socket
              '<g class="mobo-slot" data-slot="cpu">' +
                '<rect x="155" y="75" width="150" height="135" rx="10" fill="' + (state.installed.cpu ? '#0f766e' : '#1e293b') + '" stroke="' + (state.installed.cpu ? '#34d399' : '#38bdf8') + '" stroke-width="2" />' +
                '<text x="230" y="138" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="middle">' + (state.installed.cpu ? 'CPU INSTALLED' : 'CPU SOCKET (LGA)') + '</text>' +
                '<text x="230" y="156" fill="#94a3b8" font-size="10" text-anchor="middle">' + (state.installed.cooler ? '✓ Cooler + Paste Seated' : 'Click to seat CPU / Cooler') + '</text>' +
                (state.installed.cooler ? '<circle cx="230" cy="142" r="46" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-dasharray="5 3" stroke-width="2" />' : '') +
              '</g>' +
              // RAM DIMM Slots
              '<g class="mobo-slot" data-slot="ram">' +
                '<rect x="350" y="65" width="90" height="165" rx="8" fill="' + (state.installed.ram ? '#065f46' : '#1e293b') + '" stroke="' + (state.installed.ram ? '#34d399' : '#38bdf8') + '" stroke-width="2" />' +
                '<rect x="364" y="78" width="12" height="138" rx="2" fill="' + (state.installed.ram ? '#34d399' : '#334155') + '" />' +
                '<rect x="384" y="78" width="12" height="138" rx="2" fill="#334155" />' +
                '<rect x="404" y="78" width="12" height="138" rx="2" fill="' + (state.installed.ram ? '#34d399' : '#334155') + '" />' +
                '<text x="395" y="246" fill="#cbd5e1" font-size="11" text-anchor="middle">' + (state.installed.ram ? '✓ DDR4 Dual-Ch' : 'DIMM RAM Slots') + '</text>' +
              '</g>' +
              // M.2 NVMe Slot
              '<g class="mobo-slot" data-slot="nvme">' +
                '<rect x="155" y="238" width="175" height="36" rx="6" fill="' + (state.installed.nvme ? '#065f46' : '#1e293b') + '" stroke="' + (state.installed.nvme ? '#34d399' : '#38bdf8') + '" stroke-width="2" />' +
                '<text x="242" y="261" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">' + (state.installed.nvme ? '✓ M.2 NVMe SSD Mounted' : 'M.2 NVMe Slot') + '</text>' +
              '</g>' +
              // PCIe x16 GPU Slot
              '<g class="mobo-slot" data-slot="gpu">' +
                '<rect x="95" y="302" width="275" height="52" rx="8" fill="' + (state.installed.gpu ? '#065f46' : '#1e293b') + '" stroke="' + (state.installed.gpu ? '#34d399' : '#38bdf8') + '" stroke-width="2" />' +
                '<text x="232" y="332" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">' + (state.installed.gpu ? '✓ GPU Seated in PCIe x16' : 'PCIe x16 Expansion Slot (GPU)') + '</text>' +
              '</g>' +
              // 24-pin ATX + 8-pin EPS Power
              '<g class="mobo-slot" data-slot="psu">' +
                '<rect x="495" y="95" width="84" height="185" rx="8" fill="' + (state.installed.psu ? '#065f46' : '#1e293b') + '" stroke="' + (state.installed.psu ? '#34d399' : '#f59e0b') + '" stroke-width="2" />' +
                '<text x="537" y="180" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">' + (state.installed.psu ? '✓ 24-Pin + EPS' : '24-Pin ATX') + '</text>' +
                '<text x="537" y="198" fill="#fbbf24" font-size="10" text-anchor="middle">' + (state.installed.psu ? 'Powered' : '& EPS Power') + '</text>' +
              '</g>' +
              // CMOS Battery + POST LED
              '<circle cx="445" cy="335" r="18" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2" />' +
              '<text x="445" y="339" fill="#0f172a" font-size="8" font-weight="bold" text-anchor="middle">CR2032</text>' +
              '<circle cx="560" cy="345" r="10" fill="' + (done ? '#10b981' : '#334155') + '" />' +
              '<text x="560" y="372" fill="#cbd5e1" font-size="10" text-anchor="middle">' + (done ? 'POST OK' : 'POST LED') + '</text>' +
            '</svg>' +
          '</div>' +
        '</div>';

      container.querySelector('#hwEsdBtn').addEventListener('click', function () {
        state.esdEquipped = true;
        state.message = 'ESD Wrist Strap grounded to chassis! Now install parts starting with CPU.';
        state.msgType = 'success';
        Sound.success();
        draw();
      });

      container.querySelector('#hwResetBtn').addEventListener('click', function () {
        Sound.click();
        mountHardwareLab(container, options);
      });

      container.querySelectorAll('[data-part]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          Sound.click();
          state.selectedPart = btn.getAttribute('data-part');
          draw();
        });
      });

      container.querySelectorAll('[data-slot]').forEach(function (slotEl) {
        slotEl.addEventListener('click', function () {
          var targetSlot = slotEl.getAttribute('data-slot');
          if (!state.esdEquipped) {
            Sound.error();
            state.message = '⚠ ESD Warning! Equip and ground your Anti-Static Wrist Strap first before touching components.';
            state.msgType = 'error';
            draw();
            return;
          }

          var sel = state.selectedPart;
          // Cooler shares the CPU socket area
          var matches = (sel === targetSlot) || (sel === 'cooler' && targetSlot === 'cpu');
          if (!matches) {
            Sound.error();
            state.message = 'Wrong socket! Check the slot shape and alignment before forcing any component.';
            state.msgType = 'error';
            draw();
            return;
          }

          if (sel === 'cooler' && !state.installed.cpu) {
            Sound.error();
            state.message = 'Install the CPU Processor into the socket BEFORE applying thermal paste and mounting the cooler!';
            state.msgType = 'error';
            draw();
            return;
          }

          state.installed[sel] = true;
          Sound.success();
          state.message = '✓ Installed ' + sel.toUpperCase() + ' cleanly!';
          state.msgType = 'success';

          // Advance selection to next uninstalled part
          for (var i = 0; i < parts.length; i++) {
            if (!state.installed[parts[i].id]) {
              state.selectedPart = parts[i].id;
              break;
            }
          }
          draw();
        });
      });

      var finishBtn = container.querySelector('#hwFinishBtn');
      if (finishBtn) {
        finishBtn.addEventListener('click', function () {
          var Api = global.CSSQuestApi;
          var doneCallback = function (msg) {
            Sound.levelUp();
            if (typeof options.onComplete === 'function') {
              options.onComplete('hardware', msg || 'Hardware & ESD Assembly verified! System passed POST cleanly.');
            }
          };
          if (Api && Api.online) {
            Api.verifyLab({
              labId: 'hardware',
              esdEquipped: state.esdEquipped,
              installed: state.installed
            }).then(function (res) {
              if (res && res.passed) {
                doneCallback(res.message);
              } else {
                Sound.error();
                state.message = (res && res.message) || 'Hardware verification failed.';
                state.msgType = 'error';
                draw();
              }
            }).catch(function () { doneCallback(); });
          } else {
            doneCallback();
          }
        });
      }
    }

    draw();
  }

  /* ==================== LAB 2: RJ45 T568B CRIMP & IP PING ==================== */
  function mountNetworkLab(container, options) {
    var state = {
      selectedWire: 'wo',
      pins: [null, null, null, null, null, null, null, null],
      cablePassed: false,
      pingPassed: false,
      ip: '192.168.10.25',
      mask: '255.255.255.0',
      gw: '192.168.10.1',
      terminalLog: 'C:\\CIS-LAB> Waiting for RJ45 crimp test & IPv4 configuration...',
      cableFeedback: 'Order Pins 1–8 using standard T568B straight-through wiring, then click Crimp & Test Cable.',
      cableFeedbackType: 'hint'
    };

    function getWire(id) {
      for (var i = 0; i < WIRES_T568B.length; i++) {
        if (WIRES_T568B[i].id === id) return WIRES_T568B[i];
      }
      return null;
    }

    function draw() {
      var bothPassed = state.cablePassed && state.pingPassed;

      container.innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">' +
          '<div>' +
            '<span class="badge badge-cyan">COC 2 Mini-Actualization</span>' +
            '<h3 style="margin-top:0.35rem;">T568B RJ45 Cable Crimp &amp; IPv4 Ping Simulator</h3>' +
            '<p class="muted-note" style="margin:0;">Part A: Wire Pins 1–8 in T568B order &amp; crimp. Part B: Assign a valid IPv4 address &amp; ping Gateway 192.168.10.1.</p>' +
          '</div>' +
          '<button class="btn btn-outline btn-sm" id="netResetBtn">Reset Network Lab</button>' +
        '</div>' +

        // PART A: T568B Crimping
        '<div class="card" style="background:var(--bg-elevated);margin-bottom:1rem;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">' +
            '<h4 style="margin:0;">Part A: Straight-Through RJ45 Connector (T568B Pinout)</h4>' +
            '<span class="badge ' + (state.cablePassed ? 'badge-emerald' : 'badge-amber') + '">' + (state.cablePassed ? '✓ Cable Tester PASS' : 'Pending Crimp Test') + '</span>' +
          '</div>' +
          '<div class="wire-bank">' +
            WIRES_T568B.map(function (w) {
              return '<button class="wire-chip ' + (state.selectedWire === w.id ? 'selected' : '') + '" data-wire="' + w.id + '">' +
                '<span class="wire-swatch" style="background:' + w.color + ';"></span>' +
                '<span>' + w.name + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="rj45-pins-row">' +
            state.pins.map(function (pinWireId, idx) {
              var wire = pinWireId ? getWire(pinWireId) : null;
              var ok = state.cablePassed && pinWireId === EXPECTED_T568B[idx];
              var err = !state.cablePassed && pinWireId && state.cableFeedbackType === 'error' && pinWireId !== EXPECTED_T568B[idx];
              return '<button class="rj45-pin-slot" data-pin="' + idx + '" title="Click to assign selected wire to Pin ' + (idx + 1) + '">' +
                '<span class="pin-led ' + (ok ? 'lit-ok' : (err ? 'lit-err' : '')) + '"></span>' +
                '<div class="rj45-pin-bar" style="background:' + (wire ? wire.color : 'rgba(148,163,184,0.18)') + ';"></div>' +
                '<strong style="font-size:0.72rem;">Pin ' + (idx + 1) + '</strong>' +
                '<span style="font-size:0.68rem;color:#94a3b8;">' + (wire ? wire.short : 'Empty') + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.85rem;">' +
            '<button class="btn btn-primary btn-sm" id="netCrimpBtn">Crimp &amp; Run Cable Tester</button>' +
            '<button class="btn btn-outline btn-sm" id="netClearPinsBtn">Clear Pins</button>' +
          '</div>' +
          '<div class="feedback-banner ' + state.cableFeedbackType + '">' + state.cableFeedback + '</div>' +
        '</div>' +

        // PART B: IPv4 Config & Ping
        '<div class="card" style="background:var(--bg-elevated);">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">' +
            '<h4 style="margin:0;">Part B: Workstation TCP/IPv4 Setup &amp; Gateway Ping</h4>' +
            '<span class="badge ' + (state.pingPassed ? 'badge-emerald' : 'badge-amber') + '">' + (state.pingPassed ? '✓ Gateway Reachable' : 'Pending Ping') + '</span>' +
          '</div>' +
          '<p class="muted-note">School LAN Router (Default Gateway): <code>192.168.10.1</code> · Subnet Mask: <code>255.255.255.0</code> (/24). Assign a conflict-free IPv4 address for Workstation-04.</p>' +
          '<div class="form-grid" style="margin-bottom:0.85rem;">' +
            '<div class="input-group"><label for="netIpInput">Workstation IPv4 Address</label><input id="netIpInput" class="input-control mono" value="' + state.ip + '" /></div>' +
            '<div class="input-group"><label for="netMaskInput">Subnet Mask</label><input id="netMaskInput" class="input-control mono" value="' + state.mask + '" /></div>' +
            '<div class="input-group"><label for="netGwInput">Default Gateway</label><input id="netGwInput" class="input-control mono" value="' + state.gw + '" /></div>' +
            '<div class="input-group" style="justify-content:flex-end;"><button class="btn btn-secondary" id="netPingBtn">Apply &amp; Run ping 192.168.10.1</button></div>' +
          '</div>' +
          '<pre class="terminal-output">' + state.terminalLog + '</pre>' +
          (bothPassed ? '<div style="margin-top:0.9rem;"><button class="btn btn-primary" id="netFinishBtn">Complete Network Mini-Actualization ✓</button></div>' : '') +
        '</div>';

      container.querySelector('#netResetBtn').addEventListener('click', function () {
        Sound.click();
        mountNetworkLab(container, options);
      });

      container.querySelectorAll('[data-wire]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          Sound.click();
          state.selectedWire = btn.getAttribute('data-wire');
          draw();
        });
      });

      container.querySelectorAll('[data-pin]').forEach(function (slot) {
        slot.addEventListener('click', function () {
          Sound.click();
          var idx = parseInt(slot.getAttribute('data-pin'), 10);
          state.pins[idx] = state.selectedWire;
          // Auto-advance selected wire along T568B convenience if next empty slot
          var currentWireIdx = EXPECTED_T568B.indexOf(state.selectedWire);
          if (currentWireIdx >= 0 && currentWireIdx < 7) {
            state.selectedWire = EXPECTED_T568B[currentWireIdx + 1];
          }
          draw();
        });
      });

      container.querySelector('#netClearPinsBtn').addEventListener('click', function () {
        Sound.click();
        state.pins = [null, null, null, null, null, null, null, null];
        state.cablePassed = false;
        state.cableFeedback = 'Pins cleared. Start with Pin 1: White-Orange.';
        state.cableFeedbackType = 'hint';
        draw();
      });

      container.querySelector('#netCrimpBtn').addEventListener('click', function () {
        var missing = state.pins.some(function (p) { return !p; });
        if (missing) {
          Sound.error();
          state.cableFeedback = 'Assign all 8 pins before crimping the RJ45 connector!';
          state.cableFeedbackType = 'error';
          draw();
          return;
        }

        var Api = global.CSSQuestApi;
        if (Api && Api.online) {
          Api.verifyLab({ labId: 'network', action: 'crimp', pins: state.pins })
            .then(function (res) {
              if (res && res.passed) {
                Sound.crimp();
                state.cablePassed = true;
                state.cableFeedback = '✓ ' + res.message;
                state.cableFeedbackType = 'success';
              } else {
                Sound.error();
                state.cablePassed = false;
                state.cableFeedback = (res && res.message) || 'Cable Tester FAILED.';
                state.cableFeedbackType = 'error';
              }
              draw();
            })
            .catch(runLocalCrimp);
          return;
        }
        runLocalCrimp();

        function runLocalCrimp() {
          var mismatched = [];
          for (var i = 0; i < 8; i++) {
            if (state.pins[i] !== EXPECTED_T568B[i]) {
              mismatched.push('Pin ' + (i + 1));
            }
          }
          if (mismatched.length > 0) {
            Sound.error();
            state.cablePassed = false;
            state.cableFeedback = 'Cable Tester FAILED on ' + mismatched.join(', ') + '. Remember T568B: W-Org, Org, W-Grn, Blu, W-Blu, Grn, W-Brn, Brn.';
            state.cableFeedbackType = 'error';
          } else {
            Sound.crimp();
            state.cablePassed = true;
            state.cableFeedback = '✓ CRIMP & TEST PASS! All 8 pins (1–8) show green continuity in T568B straight-through order.';
            state.cableFeedbackType = 'success';
          }
          draw();
        }
      });

      container.querySelector('#netPingBtn').addEventListener('click', function () {
        state.ip = container.querySelector('#netIpInput').value.trim();
        state.mask = container.querySelector('#netMaskInput').value.trim();
        state.gw = container.querySelector('#netGwInput').value.trim();

        if (!state.cablePassed) {
          Sound.error();
          state.terminalLog = 'C:\\CIS-LAB> Media disconnected! Crimp and verify a valid T568B cable in Part A first.';
          draw();
          return;
        }

        var Api = global.CSSQuestApi;
        if (Api && Api.online) {
          Api.verifyLab({
            labId: 'network',
            action: 'ping',
            cablePassed: state.cablePassed,
            ip: state.ip,
            mask: state.mask,
            gw: state.gw
          }).then(function (res) {
            state.pingPassed = !!(res && res.passed);
            state.terminalLog = (res && res.terminalLog) || 'Ping verification finished.';
            if (state.pingPassed) Sound.success();
            else Sound.error();
            draw();
          }).catch(runLocalPing);
          return;
        }
        runLocalPing();

        function runLocalPing() {
          var ipParts = state.ip.split('.');
          var validFormat = ipParts.length === 4 && ipParts.every(function (oct) {
            return /^\d+$/.test(oct) && Number(oct) >= 0 && Number(oct) <= 255;
          });

          if (!validFormat) {
            Sound.error();
            state.pingPassed = false;
            state.terminalLog = 'C:\\CIS-LAB> Invalid IPv4 syntax: "' + state.ip + '"';
            draw();
            return;
          }

          var lastOctet = Number(ipParts[3]);
          var sameSubnet = ipParts[0] === '192' && ipParts[1] === '168' && ipParts[2] === '10';
          var validMask = state.mask === '255.255.255.0';
          var validGw = state.gw === '192.168.10.1';

          if (!validMask || !validGw || !sameSubnet) {
            Sound.error();
            state.pingPassed = false;
            state.terminalLog =
              'Pinging 192.168.10.1 with 32 bytes of data:\n' +
              'Destination host unreachable.\n' +
              'Hint: Use Subnet 192.168.10.x, Mask 255.255.255.0, Gateway 192.168.10.1.';
          } else if (lastOctet === 0 || lastOctet === 255 || lastOctet === 1) {
            Sound.error();
            state.pingPassed = false;
            state.terminalLog =
              'IP Address Conflict / Invalid Host ID (' + state.ip + ')!\n' +
              '.0 is Network ID, .1 is the Gateway Router, .255 is Broadcast. Pick .2 to .254.';
          } else {
            Sound.success();
            state.pingPassed = true;
            state.terminalLog =
              'C:\\CIS-LAB> ping 192.168.10.1\n' +
              'Pinging 192.168.10.1 from ' + state.ip + ' with 32 bytes of data:\n' +
              'Reply from 192.168.10.1: bytes=32 time<1ms TTL=64\n' +
              'Reply from 192.168.10.1: bytes=32 time<1ms TTL=64\n' +
              'Packets: Sent = 2, Received = 2, Lost = 0 (0% loss) ✓';
          }
          draw();
        }
      });

      var finBtn = container.querySelector('#netFinishBtn');
      if (finBtn) {
        finBtn.addEventListener('click', function () {
          Sound.levelUp();
          if (typeof options.onComplete === 'function') {
            options.onComplete('network', 'T568B Cabling & IPv4 Gateway Connectivity verified!');
          }
        });
      }
    }

    draw();
  }

  /* ==================== LAB 3: SERVER ROLES & 3-2-1 BACKUP ==================== */
  function mountServerLab(container, options) {
    var state = {
      dhcpStart: '192.168.10.100',
      dhcpEnd: '192.168.10.200',
      dnsHost: 'cis-portal.local',
      dnsIp: '192.168.10.5',
      studentPerm: 'Read & Execute',
      backupRule: '3-2-1',
      backupType: 'Differential',
      results: null
    };

    function draw() {
      var allGreen = state.results && state.results.dhcp && state.results.dns && state.results.ad && state.results.backup;

      container.innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">' +
          '<div>' +
            '<span class="badge badge-cyan">COC 3 Mini-Actualization</span>' +
            '<h3 style="margin-top:0.35rem;">School Server Rack &amp; 3-2-1 Backup Configurator</h3>' +
            '<p class="muted-note" style="margin:0;">Configure DHCP Scope, DNS A-Record, Least-Privilege Permissions, and Disaster Recovery Backup Policy.</p>' +
          '</div>' +
          '<button class="btn btn-outline btn-sm" id="srvResetBtn">Reset Server Config</button>' +
        '</div>' +

        '<div class="lab-grid">' +
          // Server Rack Status LEDs
          '<div class="board-canvas-wrap">' +
            '<div style="font-family:var(--font-mono);font-size:0.78rem;color:#22d3ee;margin-bottom:0.75rem;">CIS-SERVER-RACK-01 (192.168.10.5)</div>' +
            [
              { key: 'dhcp', label: 'DHCPv4 Service Pool' },
              { key: 'dns', label: 'DNS Forward Lookup Zone' },
              { key: 'ad', label: 'AD Shared Folder ACL' },
              { key: 'backup', label: '3-2-1 & Differential Policy' }
            ].map(function (unit) {
              var ok = state.results && state.results[unit.key];
              var tested = !!state.results;
              return '<div style="display:flex;align-items:center;justify-content:space-between;padding:0.72rem 0.85rem;margin-bottom:0.55rem;background:#111827;border:1px solid ' + (ok ? '#10b981' : '#334155') + ';border-radius:8px;">' +
                '<span style="font-size:0.84rem;">' + unit.label + '</span>' +
                '<span style="font-family:monospace;font-size:0.76rem;color:' + (ok ? '#34d399' : (tested ? '#fb7185' : '#94a3b8')) + ';">' +
                  (ok ? '● ONLINE' : (tested ? '● CHECK' : '○ STANDBY')) +
                '</span>' +
              '</div>';
            }).join('') +
            '<div class="feedback-banner ' + (allGreen ? 'success' : (state.results ? 'error' : 'hint')) + '" style="color:#e2e8f0;">' +
              (allGreen ? '✓ All 4 Server Roles & Backup safeguards healthy!' :
                (state.results ? state.results.msg : 'Configure parameters on the right and run Health Check.')) +
            '</div>' +
          '</div>' +

          // Config Form
          '<div class="card" style="background:var(--bg-elevated);">' +
            '<div class="form-grid">' +
              '<div class="input-group"><label for="srvDhcpStart">DHCP Pool Start (exclude .1–.10 reserved)</label><input id="srvDhcpStart" class="input-control mono" value="' + state.dhcpStart + '" /></div>' +
              '<div class="input-group"><label for="srvDhcpEnd">DHCP Pool End (same /24 subnet)</label><input id="srvDhcpEnd" class="input-control mono" value="' + state.dhcpEnd + '" /></div>' +
              '<div class="input-group"><label for="srvDnsHost">DNS Hostname (A-Record)</label><input id="srvDnsHost" class="input-control mono" value="' + state.dnsHost + '" /></div>' +
              '<div class="input-group"><label for="srvDnsIp">Target Server IP (192.168.10.5)</label><input id="srvDnsIp" class="input-control mono" value="' + state.dnsIp + '" /></div>' +
              '<div class="input-group"><label for="srvStudentPerm">Student Group Permission (Least Privilege)</label>' +
                '<select id="srvStudentPerm" class="input-control">' +
                  '<option value="Full Control"' + (state.studentPerm === 'Full Control' ? ' selected' : '') + '>Full Control (Everyone can delete)</option>' +
                  '<option value="Read & Execute"' + (state.studentPerm === 'Read & Execute' ? ' selected' : '') + '>Read &amp; Execute (View/Run only)</option>' +
                  '<option value="No Access"' + (state.studentPerm === 'No Access' ? ' selected' : '') + '>No Access (Locked out)</option>' +
                '</select>' +
              '</div>' +
              '<div class="input-group"><label for="srvBackupRule">Backup Redundancy Standard</label>' +
                '<select id="srvBackupRule" class="input-control">' +
                  '<option value="1-1-0"' + (state.backupRule === '1-1-0' ? ' selected' : '') + '>1 copy on same drive</option>' +
                  '<option value="3-2-1"' + (state.backupRule === '3-2-1' ? ' selected' : '') + '>3-2-1 Rule (3 copies, 2 media, 1 off-site)</option>' +
                '</select>' +
              '</div>' +
              '<div class="input-group"><label for="srvBackupType">Fast 2-Set Restore Method (Full + Latest)</label>' +
                '<select id="srvBackupType" class="input-control">' +
                  '<option value="Differential"' + (state.backupType === 'Differential' ? ' selected' : '') + '>Differential Backup</option>' +
                  '<option value="Incremental"' + (state.backupType === 'Incremental' ? ' selected' : '') + '>Incremental Backup (requires entire chain)</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:1.1rem;">' +
              '<button class="btn btn-primary" id="srvVerifyBtn">Provision &amp; Test Server Health</button>' +
              (allGreen ? '<button class="btn btn-secondary" id="srvFinishBtn">Complete Server Mini-Actualization ✓</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelector('#srvResetBtn').addEventListener('click', function () {
        Sound.click();
        mountServerLab(container, options);
      });

      container.querySelector('#srvVerifyBtn').addEventListener('click', function () {
        state.dhcpStart = container.querySelector('#srvDhcpStart').value.trim();
        state.dhcpEnd = container.querySelector('#srvDhcpEnd').value.trim();
        state.dnsHost = container.querySelector('#srvDnsHost').value.trim();
        state.dnsIp = container.querySelector('#srvDnsIp').value.trim();
        state.studentPerm = container.querySelector('#srvStudentPerm').value;
        state.backupRule = container.querySelector('#srvBackupRule').value;
        state.backupType = container.querySelector('#srvBackupType').value;

        var Api = global.CSSQuestApi;
        if (Api && Api.online) {
          Api.verifyLab({
            labId: 'server',
            dhcpStart: state.dhcpStart,
            dhcpEnd: state.dhcpEnd,
            dnsHost: state.dnsHost,
            dnsIp: state.dnsIp,
            studentPerm: state.studentPerm,
            backupRule: state.backupRule,
            backupType: state.backupType
          }).then(function (res) {
            if (res && res.results) {
              state.results = res.results;
              if (res.passed) Sound.success();
              else Sound.error();
              draw();
            } else {
              runLocalServerCheck();
            }
          }).catch(runLocalServerCheck);
          return;
        }
        runLocalServerCheck();

        function runLocalServerCheck() {
          var sOct = Number(state.dhcpStart.split('.')[3]);
          var eOct = Number(state.dhcpEnd.split('.')[3]);
          var dhcpOk = state.dhcpStart.indexOf('192.168.10.') === 0 &&
            state.dhcpEnd.indexOf('192.168.10.') === 0 &&
            sOct >= 11 && eOct <= 254 && sOct < eOct;

          var dnsOk = state.dnsHost === 'cis-portal.local' && state.dnsIp === '192.168.10.5';
          var adOk = state.studentPerm === 'Read & Execute';
          var backupOk = state.backupRule === '3-2-1' && state.backupType === 'Differential';

          var errs = [];
          if (!dhcpOk) errs.push('DHCP range must sit in 192.168.10.11–254 (Start < End)');
          if (!dnsOk) errs.push('DNS must map cis-portal.local -> 192.168.10.5');
          if (!adOk) errs.push('Student permission must enforce Least Privilege (Read & Execute)');
          if (!backupOk) errs.push('Select 3-2-1 Rule + Differential Backup');

          state.results = {
            dhcp: dhcpOk,
            dns: dnsOk,
            ad: adOk,
            backup: backupOk,
            msg: errs.join(' · ')
          };

          if (errs.length === 0) Sound.success();
          else Sound.error();

          draw();
        }
      });

      var finBtn = container.querySelector('#srvFinishBtn');
      if (finBtn) {
        finBtn.addEventListener('click', function () {
          Sound.levelUp();
          if (typeof options.onComplete === 'function') {
            options.onComplete('server', 'Server Roles (DHCP/DNS/AD) & 3-2-1 Backup Policy verified!');
          }
        });
      }
    }

    draw();
  }

  /* ==================== LAB 4: POST & MULTIMETER DIAGNOSTICS ==================== */
  function mountDiagnosticLab(container, options) {
    var cases = [
      {
        id: 'pc1',
        name: 'Lab Unit WS-07',
        symptom: 'Powers on (fans spin), black screen, 3 short repeating POST beeps.',
        probeLabel: 'Run POST Beep Decoder',
        probeReading: 'POST CODE 0x03 (Memory Read/Write Failure): DIMM Slot B2 contact anomaly detected.',
        options: [
          'Format the SSD and reinstall Windows',
          'Power off, ground with ESD strap, reseat & clean DDR4 RAM sticks',
          'Replace the RJ45 patch cable'
        ],
        answer: 1
      },
      {
        id: 'pc2',
        name: 'Lab Unit WS-12',
        symptom: 'Randomly powers off when opening browser or IDE.',
        probeLabel: 'Probe PSU Rails (Multimeter)',
        probeReading: 'Multimeter DC Check: +3.3V = 3.31V (OK) | +5V = 4.98V (OK) | +12V = 10.14V (FAIL: < 11.40V min!)',
        options: [
          'Replace defective Power Supply Unit (PSU)',
          'Change desktop wallpaper resolution',
          'Reset DNS server cache'
        ],
        answer: 0
      },
      {
        id: 'pc3',
        name: 'Lab Unit WS-19',
        symptom: 'Sluggish performance, loud rattle, shuts down after 3 minutes.',
        probeLabel: 'Check BIOS Thermal & Fan Sensor',
        probeReading: 'Sensor Readout: CPU Core Temp = 99°C (CRITICAL!) | CPU Fan Speed = 0 RPM | Dust blockage: High.',
        options: [
          'Assign a new static IPv4 address',
          'Clear heatsink dust, replace seized CPU fan, and apply fresh thermal paste',
          'Remove the CMOS CR2032 battery permanently'
        ],
        answer: 1
      }
    ];

    var state = {
      probed: {},
      fixed: {},
      feedback: 'Use the diagnostic probe on each faulty workstation first, then apply the exact corrective repair.',
      feedbackType: 'hint'
    };

    function draw() {
      var fixedCount = Object.keys(state.fixed).length;
      var allFixed = fixedCount === cases.length;

      container.innerHTML =
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">' +
          '<div>' +
            '<span class="badge badge-cyan">COC 4 Mini-Actualization</span>' +
            '<h3 style="margin-top:0.35rem;">POST, Multimeter &amp; Thermal Repair Bench</h3>' +
            '<p class="muted-note" style="margin:0;">Diagnose all 3 broken Calamba Integrated School workstations (' + fixedCount + '/3 repaired).</p>' +
          '</div>' +
          '<button class="btn btn-outline btn-sm" id="diagResetBtn">Reset Repair Bench</button>' +
        '</div>' +

        '<div class="guide-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));">' +
          cases.map(function (c) {
            var isProbed = !!state.probed[c.id];
            var isFixed = !!state.fixed[c.id];
            return '<div class="card" style="background:var(--bg-elevated);border-color:' + (isFixed ? 'var(--emerald)' : 'var(--border)') + ';">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">' +
                '<strong>' + c.name + '</strong>' +
                '<span class="badge ' + (isFixed ? 'badge-emerald' : 'badge-rose') + '">' + (isFixed ? '✓ FIXED' : 'FAULTY') + '</span>' +
              '</div>' +
              '<p class="muted-note">' + c.symptom + '</p>' +
              '<button class="btn btn-secondary btn-sm" data-probe="' + c.id + '">' + c.probeLabel + '</button>' +
              (isProbed ? '<pre class="terminal-output" style="margin:0.7rem 0;min-height:auto;">' + c.probeReading + '</pre>' : '<div class="muted-note" style="margin:0.6rem 0;font-style:italic;">Probe unit before applying repair.</div>') +
              '<div class="options-stack" style="margin:0.5rem 0 0;">' +
                c.options.map(function (opt, idx) {
                  return '<button class="option-btn ' + (isFixed && idx === c.answer ? 'correct' : '') + '" data-fix="' + c.id + '" data-idx="' + idx + '" ' + (isFixed ? 'disabled' : '') + '>' +
                    '<span class="option-letter">' + String.fromCharCode(65 + idx) + '</span>' +
                    '<span>' + opt + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="feedback-banner ' + state.feedbackType + '" style="margin-top:1rem;">' + state.feedback + '</div>' +
        (allFixed ? '<div style="margin-top:0.9rem;"><button class="btn btn-primary" id="diagFinishBtn">Complete Maintenance Mini-Actualization ✓</button></div>' : '');

      container.querySelector('#diagResetBtn').addEventListener('click', function () {
        Sound.click();
        mountDiagnosticLab(container, options);
      });

      container.querySelectorAll('[data-probe]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          Sound.click();
          state.probed[btn.getAttribute('data-probe')] = true;
          draw();
        });
      });

      container.querySelectorAll('[data-fix]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-fix');
          var idx = parseInt(btn.getAttribute('data-idx'), 10);
          var targetCase = cases.filter(function (c) { return c.id === cid; })[0];
          if (!state.probed[cid]) {
            Sound.error();
            state.feedback = 'Run the diagnostic probe on ' + targetCase.name + ' first so you diagnose from evidence rather than guessing!';
            state.feedbackType = 'error';
            draw();
            return;
          }

          var Api = global.CSSQuestApi;
          if (Api && Api.online) {
            Api.verifyLab({
              labId: 'diagnostic',
              caseId: cid,
              optionIndex: idx,
              probed: !!state.probed[cid]
            }).then(function (res) {
              if (res && res.passed) {
                Sound.success();
                state.fixed[cid] = true;
                state.feedback = '✓ [C++20 Verified] ' + targetCase.name + ': ' + res.message;
                state.feedbackType = 'success';
              } else {
                Sound.error();
                state.feedback = '✗ ' + ((res && res.message) || 'Incorrect repair choice.');
                state.feedbackType = 'error';
              }
              draw();
            }).catch(runLocalDiag);
            return;
          }
          runLocalDiag();

          function runLocalDiag() {
            if (idx === targetCase.answer) {
              Sound.success();
              state.fixed[cid] = true;
              state.feedback = '✓ ' + targetCase.name + ' repaired and passed post-repair verification!';
              state.feedbackType = 'success';
            } else {
              Sound.error();
              state.feedback = '✗ Incorrect repair for ' + targetCase.name + '. Re-read the diagnostic probe readout carefully.';
              state.feedbackType = 'error';
            }
            draw();
          }
        });
      });

      var finBtn = container.querySelector('#diagFinishBtn');
      if (finBtn) {
        finBtn.addEventListener('click', function () {
          Sound.levelUp();
          if (typeof options.onComplete === 'function') {
            options.onComplete('diagnostic', 'All 3 workstations diagnosed and repaired cleanly!');
          }
        });
      }
    }

    draw();
  }

  global.CSSQuestLabs = {
    renderLab: renderLab
  };
})(window);
