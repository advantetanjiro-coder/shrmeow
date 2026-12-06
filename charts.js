/**
 * Pure SVG diagram & chart renderers:
 *  - Figure 1: Research Paradigm
 *  - Figure 2: IPO Model
 *  - Pre-Test vs. Post-Test Grouped Bar Chart
 *  - ISO/IEC 25010 7-Axis Radar Chart
 */
(function (global) {
  'use strict';

  function renderResearchParadigmSVG() {
    return (
      '<svg viewBox="0 0 820 260" width="100%" role="img" aria-label="Figure 1 Research Paradigm">' +
        '<defs>' +
          '<marker id="arrowCyan" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
            '<path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />' +
          '</marker>' +
        '</defs>' +
        // Independent Variable Box
        '<rect x="20" y="22" width="335" height="214" rx="14" fill="rgba(6,182,212,0.10)" stroke="#06b6d4" stroke-width="2" />' +
        '<text x="187" y="50" fill="#22d3ee" font-size="13" font-weight="bold" text-anchor="middle">INDEPENDENT VARIABLE</text>' +
        '<text x="187" y="72" fill="currentColor" font-size="14" font-weight="bold" text-anchor="middle">Web-Based CSS Adventure Learning Game</text>' +
        '<text x="44" y="102" fill="currentColor" font-size="12">• Quest-Based Challenges &amp; Missions</text>' +
        '<text x="44" y="126" fill="currentColor" font-size="12">• Interactive Learning Activities (Labs)</text>' +
        '<text x="44" y="150" fill="currentColor" font-size="12">• Levels, Points, &amp; Rewards System</text>' +
        '<text x="44" y="174" fill="currentColor" font-size="12">• CSS Instructional Learning Materials</text>' +
        '<text x="44" y="198" fill="currentColor" font-size="12">• Progress Tracking &amp; Instant Feedback</text>' +

        // Arrow
        '<line x1="362" y1="129" x2="452" y2="129" stroke="#22d3ee" stroke-width="3" marker-end="url(#arrowCyan)" />' +
        '<text x="407" y="114" fill="#94a3b8" font-size="11" text-anchor="middle">Enhances</text>' +

        // Dependent Variable Box
        '<rect x="462" y="42" width="338" height="174" rx="14" fill="rgba(16,185,129,0.10)" stroke="#10b981" stroke-width="2" />' +
        '<text x="631" y="72" fill="#34d399" font-size="13" font-weight="bold" text-anchor="middle">DEPENDENT VARIABLE</text>' +
        '<text x="631" y="98" fill="currentColor" font-size="14" font-weight="bold" text-anchor="middle">Students’ Technical Knowledge &amp; Skills</text>' +
        '<text x="486" y="128" fill="currentColor" font-size="12">• Hardware, Network, Server &amp; Backup Mastery</text>' +
        '<text x="486" y="152" fill="currentColor" font-size="12">• Infrastructure Identification &amp; COC 1–4</text>' +
        '<text x="486" y="176" fill="currentColor" font-size="12">• Mini-Actualization Configuration Readiness</text>' +
        '<text x="486" y="200" fill="currentColor" font-size="12">• Pre-Test to Post-Test Competency Gain</text>' +
      '</svg>'
    );
  }

  function renderIpoModelSVG() {
    return (
      '<svg viewBox="0 0 860 300" width="100%" role="img" aria-label="Figure 2 IPO Model of the Study">' +
        '<defs>' +
          '<marker id="arrowIpo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
            '<path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />' +
          '</marker>' +
        '</defs>' +
        // INPUT
        '<rect x="14" y="20" width="250" height="256" rx="14" fill="rgba(6,182,212,0.09)" stroke="#06b6d4" stroke-width="2" />' +
        '<text x="139" y="48" fill="#22d3ee" font-size="15" font-weight="bold" text-anchor="middle">INPUT</text>' +
        '<text x="30" y="78" fill="currentColor" font-size="11.5">• Hardware &amp; Network Components</text>' +
        '<text x="30" y="102" fill="currentColor" font-size="11.5">• Computer Servers &amp; Backups</text>' +
        '<text x="30" y="126" fill="currentColor" font-size="11.5">• CSS Competencies (COC 1–4)</text>' +
        '<text x="30" y="150" fill="currentColor" font-size="11.5">• Instructional Learning Materials</text>' +
        '<text x="30" y="174" fill="currentColor" font-size="11.5">• User &amp; System Requirements</text>' +
        '<text x="30" y="198" fill="currentColor" font-size="11.5">• Quest Challenges &amp; Missions</text>' +
        '<text x="30" y="222" fill="currentColor" font-size="11.5">• Levels, Points, &amp; Rewards</text>' +
        '<text x="30" y="246" fill="currentColor" font-size="11.5">• Progress Tracking Specs</text>' +

        '<line x1="270" y1="148" x2="300" y2="148" stroke="#34d399" stroke-width="2.5" marker-end="url(#arrowIpo)" />' +

        // PROCESS
        '<rect x="306" y="20" width="250" height="256" rx="14" fill="rgba(245,158,11,0.09)" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="431" y="48" fill="#fbbf24" font-size="15" font-weight="bold" text-anchor="middle">PROCESS</text>' +
        '<text x="322" y="80" fill="currentColor" font-size="11.5">1. Requirements Gathering</text>' +
        '<text x="322" y="108" fill="currentColor" font-size="11.5">2. Website Design &amp; Development</text>' +
        '<text x="322" y="136" fill="currentColor" font-size="11.5">3. Integrating CSS Content &amp; Game</text>' +
        '<text x="322" y="164" fill="currentColor" font-size="11.5">4. Implementing Quest Challenges</text>' +
        '<text x="322" y="192" fill="currentColor" font-size="11.5">5. ISO/IEC 25010 Testing &amp; Eval</text>' +
        '<text x="322" y="220" fill="currentColor" font-size="11.5">6. Pre/Post Statistical Analysis</text>' +
        '<text x="322" y="248" fill="currentColor" font-size="11.5">7. Iterative System Refinement</text>' +

        '<line x1="562" y1="148" x2="592" y2="148" stroke="#34d399" stroke-width="2.5" marker-end="url(#arrowIpo)" />' +

        // OUTPUT
        '<rect x="598" y="20" width="248" height="256" rx="14" fill="rgba(16,185,129,0.10)" stroke="#10b981" stroke-width="2" />' +
        '<text x="722" y="48" fill="#34d399" font-size="15" font-weight="bold" text-anchor="middle">OUTPUT</text>' +
        '<text x="614" y="82" fill="currentColor" font-size="11.5">✓ Functional Web-Based CSS</text>' +
        '<text x="626" y="100" fill="currentColor" font-size="11.5">Adventure Learning Game</text>' +
        '<text x="614" y="134" fill="currentColor" font-size="11.5">✓ Quest Activities, Levels, XP,</text>' +
        '<text x="626" y="152" fill="currentColor" font-size="11.5">Badges &amp; Progress Tracker</text>' +
        '<text x="614" y="186" fill="currentColor" font-size="11.5">✓ ISO/IEC 25010 Quality Rating</text>' +
        '<text x="614" y="220" fill="currentColor" font-size="11.5">✓ Assessed Student Knowledge</text>' +
        '<text x="626" y="238" fill="currentColor" font-size="11.5">&amp; Skills (Pre vs. Post Gain)</text>' +
      '</svg>'
    );
  }

  function renderPrePostBarChartSVG(preDomains, postDomains) {
    var labels = [
      { key: 'sop1_1', name: '1.1 Concepts' },
      { key: 'sop1_2', name: '1.2 Infra ID' },
      { key: 'sop1_3', name: '1.3 Scopes' },
      { key: 'sop1_4', name: '1.4 Config' }
    ];
    var w = 520;
    var h = 235;
    var baseY = 190;
    var maxBarH = 140;

    var gridLines = [0, 25, 50, 75, 100].map(function (pct) {
      var y = baseY - (pct / 100) * maxBarH;
      return '<line x1="46" y1="' + y + '" x2="500" y2="' + y + '" stroke="rgba(148,163,184,0.2)" stroke-dasharray="3 3" />' +
             '<text x="38" y="' + (y + 4) + '" fill="#94a3b8" font-size="10" text-anchor="end">' + pct + '%</text>';
    }).join('');

    var bars = labels.map(function (lbl, idx) {
      var groupX = 76 + idx * 108;
      var preVal = preDomains && typeof preDomains[lbl.key] === 'number' ? preDomains[lbl.key] : 0;
      var postVal = postDomains && typeof postDomains[lbl.key] === 'number' ? postDomains[lbl.key] : 0;
      var preH = (preVal / 100) * maxBarH;
      var postH = (postVal / 100) * maxBarH;

      return (
        '<rect x="' + groupX + '" y="' + (baseY - preH) + '" width="26" height="' + preH + '" rx="4" fill="#64748b" />' +
        '<text x="' + (groupX + 13) + '" y="' + (baseY - preH - 5) + '" fill="#94a3b8" font-size="10" text-anchor="middle">' + preVal + '%</text>' +
        '<rect x="' + (groupX + 32) + '" y="' + (baseY - postH) + '" width="26" height="' + postH + '" rx="4" fill="#10b981" />' +
        '<text x="' + (groupX + 45) + '" y="' + (baseY - postH - 5) + '" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">' + postVal + '%</text>' +
        '<text x="' + (groupX + 29) + '" y="' + (baseY + 18) + '" fill="currentColor" font-size="11" font-weight="600" text-anchor="middle">' + lbl.name + '</text>'
      );
    }).join('');

    return (
      '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="Pre-Test vs Post-Test Competency Chart">' +
        gridLines +
        '<line x1="46" y1="' + baseY + '" x2="500" y2="' + baseY + '" stroke="rgba(148,163,184,0.45)" />' +
        bars +
        '<rect x="330" y="10" width="12" height="12" rx="2" fill="#64748b" />' +
        '<text x="347" y="20" fill="currentColor" font-size="11">Pre-Test</text>' +
        '<rect x="415" y="10" width="12" height="12" rx="2" fill="#10b981" />' +
        '<text x="432" y="20" fill="currentColor" font-size="11">Post-Test</text>' +
      '</svg>'
    );
  }

  function renderIsoRadarChartSVG(meansArray) {
    // 7 axes for ISO/IEC 25010
    var cx = 190;
    var cy = 165;
    var maxR = 110;
    var n = meansArray.length;

    function polar(angleIdx, valueNorm) {
      var angle = -Math.PI / 2 + (angleIdx * 2 * Math.PI) / n;
      return {
        x: cx + Math.cos(angle) * maxR * valueNorm,
        y: cy + Math.sin(angle) * maxR * valueNorm
      };
    }

    var rings = [0.2, 0.4, 0.6, 0.8, 1.0].map(function (r) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var p = polar(i, r);
        pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
      }
      return '<polygon points="' + pts.join(' ') + '" fill="none" stroke="rgba(148,163,184,0.22)" />';
    }).join('');

    var axes = meansArray.map(function (item, i) {
      var outer = polar(i, 1);
      var lblPos = polar(i, 1.24);
      return (
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + outer.x.toFixed(1) + '" y2="' + outer.y.toFixed(1) + '" stroke="rgba(148,163,184,0.25)" />' +
        '<text x="' + lblPos.x.toFixed(1) + '" y="' + lblPos.y.toFixed(1) + '" fill="currentColor" font-size="9.8" font-weight="600" text-anchor="middle">' + item.short + '</text>'
      );
    }).join('');

    var dataPts = meansArray.map(function (item, i) {
      var norm = Math.max(0.05, Math.min(1, item.mean / 5));
      var p = polar(i, norm);
      return p.x.toFixed(1) + ',' + p.y.toFixed(1);
    }).join(' ');

    var dots = meansArray.map(function (item, i) {
      var norm = Math.max(0.05, Math.min(1, item.mean / 5));
      var p = polar(i, norm);
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4" fill="#22d3ee" />';
    }).join('');

    return (
      '<svg viewBox="0 0 380 330" width="100%" role="img" aria-label="ISO/IEC 25010 7-Axis Radar Chart">' +
        rings +
        axes +
        '<polygon points="' + dataPts + '" fill="rgba(6,182,212,0.24)" stroke="#22d3ee" stroke-width="2.2" />' +
        dots +
      '</svg>'
    );
  }

  global.CSSQuestCharts = {
    renderResearchParadigmSVG: renderResearchParadigmSVG,
    renderIpoModelSVG: renderIpoModelSVG,
    renderPrePostBarChartSVG: renderPrePostBarChartSVG,
    renderIsoRadarChartSVG: renderIsoRadarChartSVG
  };
})(window);
