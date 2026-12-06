/**
 * Main Application Controller for CSS Quest (Calamba Integrated School)
 */
(function (global) {
  'use strict';

  var Data = global.CSSQuestData;
  var Store = global.CSSQuestStore;
  var Sound = global.CSSQuestSound;
  var Labs = global.CSSQuestLabs;
  var Charts = global.CSSQuestCharts;
  var Api = global.CSSQuestApi;
  var World = global.CSSQuestWorld;

  var activeView = 'hub';
  var activeQuestId = 'coc1_q1';
  var questSession = null; // { questId, stepIndex, correctCount, selectedIdx, hintShown, finished, stars, earnedXp }
  var activeSandboxLab = 'hardware';
  var guideFilter = 'all';
  var guideQuery = '';
  var guideSelections = {};
  var assessmentSession = null; // { mode: 'pre'|'post', index, items: [{...shuffledOptions, correctIdx}], answers: [] }
  var activeResearchTab = 'sop';
  var worldController = null;
  var worldMounted = false;

  var ALL_QUESTS_FLAT = [];
  Data.CHAPTERS.forEach(function (ch) {
    ch.quests.forEach(function (q) {
      ALL_QUESTS_FLAT.push({ chapter: ch, quest: q });
    });
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, title) {
    var stack = document.getElementById('toastStack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = (title ? '<strong>' + escapeHtml(title) + '</strong><br/>' : '') + escapeHtml(msg);
    stack.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3600);
  }

  function awardBadgeIfNew(badgeId) {
    if (Store.unlockBadge(badgeId)) {
      var found = Data.BADGES.filter(function (b) { return b.id === badgeId; })[0];
      if (found) {
        showToast(found.icon + ' ' + found.name + ' — ' + found.desc, 'Badge Unlocked!');
      }
    }
  }

  function grantXp(amount) {
    var res = Store.addXp(amount);
    if (res.leveledUp) {
      Sound.levelUp();
      var rank = Store.getRankInfo();
      showToast('Reached Level ' + rank.level + ': ' + rank.title + '!', 'Rank Promoted!');
    }
    updateHud();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function updateEngineBadge() {
    var pill = document.getElementById('hudEnginePill');
    var txt = document.getElementById('hudEngineText');
    var heroLbl = document.getElementById('heroEngineLabel');
    var isOn = !!(Api && Api.online);
    if (pill) pill.classList.toggle('online', isOn);
    if (txt) txt.textContent = isOn ? 'C++20 Engine Online' : 'Static Offline Mode';
    if (heroLbl) {
      heroLbl.textContent = isOn
        ? 'C++20 Winsock Server (Online) + HTML5 Canvas + CSS3 + JS'
        : 'Static Fallback Mode (Run build.bat for C++20 Server)';
    }
  }

  function updateHud() {
    var s = Store.state;
    var rank = Store.getRankInfo();
    document.getElementById('hudLevel').textContent = rank.level;
    document.getElementById('hudXpFill').style.width = rank.progressPct + '%';
    document.getElementById('hudXpText').textContent = rank.xp + ' XP';
    document.getElementById('hudHints').textContent = s.hintTokens;
    document.getElementById('hudPlayerName').textContent = s.profile.name || 'ICT Explorer';
    document.getElementById('hudAvatar').textContent = s.profile.avatar || 'CIS';
    document.getElementById('soundIcon').textContent = s.settings.sound ? '🔊' : '🔇';
    updateEngineBadge();
  }

  /* ==================== NAVIGATION ==================== */
  function navigateTo(viewId, updateHash) {
    var valid = ['hub', 'world', 'quests', 'labs', 'guide', 'assessment', 'research'];
    if (valid.indexOf(viewId) === -1) viewId = 'hub';
    activeView = viewId;

    if (worldController) {
      if (viewId === 'world') worldController.start();
      else worldController.stop();
    }

    document.querySelectorAll('.app-view').forEach(function (sec) {
      var isTarget = sec.id === 'view-' + viewId;
      sec.hidden = !isTarget;
      sec.classList.toggle('active', isTarget);
    });

    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      if (btn.classList.contains('nav-pill')) {
        btn.classList.toggle('active', btn.getAttribute('data-nav') === viewId);
      }
    });

    var drawer = document.getElementById('mobileNavDrawer');
    if (drawer) drawer.hidden = true;
    var menuBtn = document.getElementById('btnMobileMenu');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');

    if (updateHash !== false) {
      try {
        history.replaceState(null, '', '#' + viewId);
      } catch (e) {
        global.location.hash = viewId;
      }
    }

    renderActiveView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderWorldView() {
    var host = document.getElementById('campusWorldHost');
    if (!host || !World) return;
    if (!worldController) {
      worldController = World.createController({
        Store: Store,
        Sound: Sound,
        Data: Data,
        onNavigate: function (viewId) { navigateTo(viewId); },
        onOpenQuest: function (chapterId) {
          var ch = Data.CHAPTERS.filter(function (c) { return c.id === chapterId; })[0];
          if (ch) {
            var nextQ = ch.quests.filter(function (q) { return !Store.state.completedQuests[q.id]; })[0] || ch.quests[0];
            activeQuestId = nextQ.id;
            if (!isQuestUnlocked(activeQuestId)) {
              Store.state.settings.unlockAll = true;
              Store.save();
            }
            startQuestSession(activeQuestId);
          }
          navigateTo('quests');
        },
        onOpenLab: function (labId) {
          activeSandboxLab = labId || 'hardware';
          navigateTo('labs');
        },
        onGrantXp: function (amt) { grantXp(amt); },
        onToast: function (msg, title) { showToast(msg, title); },
        onBadge: function (badgeId) { awardBadgeIfNew(badgeId); }
      });
    }
    if (!worldMounted) {
      worldController.mount(host);
      worldMounted = true;
    } else {
      worldController.start();
    }
  }

  function renderActiveView() {
    updateHud();
    if (activeView === 'hub') renderHubView();
    if (activeView === 'world') renderWorldView();
    if (activeView === 'quests') renderQuestsView();
    if (activeView === 'labs') renderLabsView();
    if (activeView === 'guide') renderGuideView();
    if (activeView === 'assessment') renderAssessmentView();
    if (activeView === 'research') renderResearchView();
  }

  /* ==================== VIEW 1: ADVENTURE HUB ==================== */
  function renderHubView() {
    var s = Store.state;
    var rank = Store.getRankInfo();
    var clearedCount = Object.keys(s.completedQuests).length;
    var totalQuests = ALL_QUESTS_FLAT.length;

    document.getElementById('heroTerminalRank').textContent = 'Lv.' + rank.level + ' ' + rank.title;
    document.getElementById('heroTerminalProgress').textContent = clearedCount + ' / ' + totalQuests + ' Quests Cleared';

    var preScore = s.preTest ? s.preTest.totalPct + '%' : '—';
    var postScore = s.postTest ? s.postTest.totalPct + '%' : '—';

    document.getElementById('hubLiveMetrics').innerHTML =
      '<div class="metric-pill"><strong>' + clearedCount + '/' + totalQuests + '</strong><span>Quests Cleared</span></div>' +
      '<div class="metric-pill"><strong>' + s.badges.length + '/' + Data.BADGES.length + '</strong><span>Badges Earned</span></div>' +
      '<div class="metric-pill"><strong>' + preScore + '</strong><span>Pre-Test Score</span></div>' +
      '<div class="metric-pill"><strong>' + postScore + '</strong><span>Post-Test Score</span></div>';

    document.getElementById('heroBadgePreview').innerHTML = Data.BADGES.slice(0, 6).map(function (b) {
      var earned = s.badges.indexOf(b.id) !== -1;
      return '<span class="mini-badge-chip ' + (earned ? 'earned' : '') + '">' + b.icon + ' ' + escapeHtml(b.name) + '</span>';
    }).join('');

    document.getElementById('hubWorldMap').innerHTML = Data.CHAPTERS.map(function (ch) {
      var doneInCh = ch.quests.filter(function (q) { return !!s.completedQuests[q.id]; }).length;
      var pct = Math.round((doneInCh / ch.quests.length) * 100);
      return (
        '<article class="world-card">' +
          '<div>' +
            '<span class="world-coc-tag">' + ch.cocCode + ' · ' + ch.realm + '</span>' +
            '<h3>' + escapeHtml(ch.title) + '</h3>' +
            '<p>' + escapeHtml(ch.subtitle) + '</p>' +
          '</div>' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.35rem;">' +
              '<span>Progress</span><strong>' + doneInCh + '/' + ch.quests.length + ' (' + pct + '%)</strong>' +
            '</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
            '<button class="btn btn-secondary btn-sm" style="width:100%;margin-top:0.85rem;" data-enter-chapter="' + ch.id + '">' +
              (doneInCh === ch.quests.length ? 'Replay ' + ch.cocCode : 'Enter ' + ch.cocCode + ' Quests →') +
            '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    document.querySelectorAll('[data-enter-chapter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.click();
        var chId = btn.getAttribute('data-enter-chapter');
        var ch = Data.CHAPTERS.filter(function (c) { return c.id === chId; })[0];
        if (ch) {
          var firstUnfinished = ch.quests.filter(function (q) { return !Store.state.completedQuests[q.id]; })[0];
          activeQuestId = (firstUnfinished || ch.quests[0]).id;
          if (!isQuestUnlocked(activeQuestId)) {
            showToast('Enable Instructor Unlock All in Quest Arena or clear earlier chapters first!', 'Chapter Locked');
          } else {
            startQuestSession(activeQuestId);
          }
          navigateTo('quests');
        }
      });
    });
  }

  /* ==================== VIEW 2: QUEST ARENA ==================== */
  function isQuestUnlocked(questId) {
    if (Store.state.settings.unlockAll) return true;
    for (var i = 0; i < ALL_QUESTS_FLAT.length; i++) {
      var q = ALL_QUESTS_FLAT[i].quest;
      if (q.id === questId) {
        if (i === 0) return true;
        var prevId = ALL_QUESTS_FLAT[i - 1].quest.id;
        return !!Store.state.completedQuests[prevId];
      }
    }
    return false;
  }

  function findQuestEntry(questId) {
    for (var i = 0; i < ALL_QUESTS_FLAT.length; i++) {
      if (ALL_QUESTS_FLAT[i].quest.id === questId) {
        return { index: i, chapter: ALL_QUESTS_FLAT[i].chapter, quest: ALL_QUESTS_FLAT[i].quest };
      }
    }
    return { index: 0, chapter: ALL_QUESTS_FLAT[0].chapter, quest: ALL_QUESTS_FLAT[0].quest };
  }

  function startQuestSession(questId) {
    activeQuestId = questId;
    questSession = {
      questId: questId,
      stepIndex: 0,
      correctCount: 0,
      selectedIdx: null,
      hintShown: false,
      finished: false,
      stars: 0,
      earnedXp: 0
    };
  }

  function completeQuest(quest, stars, customSummary) {
    var prev = Store.state.completedQuests[quest.id];
    var isFirstClear = !prev;
    var xpEarned = isFirstClear ? quest.xp : Math.round(quest.xp * 0.25);

    Store.state.completedQuests[quest.id] = {
      stars: Math.max(prev ? prev.stars : 0, stars),
      attempts: (prev ? prev.attempts : 0) + 1
    };

    if (isFirstClear && stars === 3) {
      Store.state.hintTokens += 1;
    }
    Store.save();

    awardBadgeIfNew('first_quest');
    checkChapterAndLabBadges(quest);
    grantXp(xpEarned);

    questSession.finished = true;
    questSession.stars = stars;
    questSession.earnedXp = xpEarned;
    questSession.customSummary = customSummary || '';
    renderQuestsView();
  }

  function checkChapterAndLabBadges(quest) {
    Data.CHAPTERS.forEach(function (ch) {
      var allDone = ch.quests.every(function (q) { return !!Store.state.completedQuests[q.id]; });
      if (allDone && ch.rewardBadge) {
        awardBadgeIfNew(ch.rewardBadge);
      }
    });
    if (quest.labId) {
      Store.state.completedLabs[quest.labId] = true;
      Store.save();
      var labBadgeMap = {
        hardware: 'esd_guardian',
        network: 't568b_artisan',
        server: 'backup_keeper',
        diagnostic: 'fault_hunter'
      };
      if (labBadgeMap[quest.labId]) awardBadgeIfNew(labBadgeMap[quest.labId]);
    }
  }

  function renderQuestsView() {
    var unlockToggle = document.getElementById('toggleUnlockAll');
    if (unlockToggle) unlockToggle.checked = !!Store.state.settings.unlockAll;

    if (!questSession || questSession.questId !== activeQuestId) {
      startQuestSession(activeQuestId);
    }

    // Render Sidebar
    var sidebar = document.getElementById('questSidebar');
    sidebar.innerHTML = Data.CHAPTERS.map(function (ch) {
      return (
        '<div class="chapter-group">' +
          '<div class="chapter-group-header">' +
            '<h3>' + ch.cocCode + ': ' + escapeHtml(ch.realm) + '</h3>' +
          '</div>' +
          '<div class="quest-list-items">' +
            ch.quests.map(function (q) {
              var unlocked = isQuestUnlocked(q.id);
              var record = Store.state.completedQuests[q.id];
              var starsTxt = record ? ('★'.repeat(record.stars) + '☆'.repeat(3 - record.stars)) : (unlocked ? 'Open' : '🔒');
              return (
                '<button class="quest-item-btn ' + (q.id === activeQuestId ? 'active ' : '') + (!unlocked ? 'locked' : '') + '" data-select-quest="' + q.id + '" ' + (!unlocked ? 'disabled' : '') + '>' +
                  '<span>' + escapeHtml(q.title) + '</span>' +
                  '<span class="quest-stars">' + starsTxt + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');

    sidebar.querySelectorAll('[data-select-quest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.click();
        startQuestSession(btn.getAttribute('data-select-quest'));
        renderQuestsView();
      });
    });

    // Render Stage
    var stage = document.getElementById('questStage');
    var entry = findQuestEntry(activeQuestId);
    var ch = entry.chapter;
    var q = entry.quest;

    if (!isQuestUnlocked(q.id)) {
      stage.innerHTML =
        '<div class="feedback-banner hint">' +
          '<strong>Quest Locked:</strong> Clear earlier quests sequentially or toggle <em>Instructor / Evaluator Unlock All</em> above.' +
        '</div>';
      return;
    }

    if (questSession.finished) {
      var nextEntry = ALL_QUESTS_FLAT[entry.index + 1] || null;
      stage.innerHTML =
        '<div style="text-align:center;padding:1.5rem 0.5rem;">' +
          '<span class="badge badge-emerald">' + ch.cocCode + ' · Mission Accomplished</span>' +
          '<h2 style="margin-top:0.65rem;">' + escapeHtml(q.title) + '</h2>' +
          '<div style="font-size:2.1rem;color:var(--amber-bright);margin:0.5rem 0;">' +
            '★'.repeat(questSession.stars) + '☆'.repeat(3 - questSession.stars) +
          '</div>' +
          '<p style="font-size:1.05rem;">You earned <strong>+' + questSession.earnedXp + ' XP</strong>' +
            (questSession.stars === 3 ? ' and <strong>+1 Hint Token ◆</strong> for a 3-Star mastery run!' : '!') +
          '</p>' +
          (questSession.customSummary ? '<p class="muted-note">' + escapeHtml(questSession.customSummary) + '</p>' : '') +
          '<div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;margin-top:1.25rem;">' +
            '<button class="btn btn-outline" id="btnReplayQuest">Replay Quest</button>' +
            (nextEntry ? '<button class="btn btn-primary" id="btnNextQuest">Next: ' + escapeHtml(nextEntry.quest.title) + ' →</button>' : '<button class="btn btn-primary" data-nav="assessment">Proceed to Post-Test →</button>') +
          '</div>' +
        '</div>';

      stage.querySelector('#btnReplayQuest').addEventListener('click', function () {
        Sound.click();
        startQuestSession(q.id);
        renderQuestsView();
      });

      var nextBtn = stage.querySelector('#btnNextQuest');
      if (nextBtn && nextEntry) {
        nextBtn.addEventListener('click', function () {
          Sound.click();
          startQuestSession(nextEntry.quest.id);
          renderQuestsView();
        });
      }
      bindDynamicNavButtons(stage);
      return;
    }

    // Header & NPC Dialogue
    var headerHtml =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;">' +
        '<span class="badge badge-cyan">' + ch.cocCode + ' · ' + escapeHtml(ch.realm) + '</span>' +
        '<span class="badge badge-amber">Reward: +' + q.xp + ' XP</span>' +
      '</div>' +
      '<h2 style="margin-top:0.6rem;">' + escapeHtml(q.title) + '</h2>' +
      '<div class="quest-dialogue-box">' +
        '<div class="npc-avatar">' + escapeHtml(ch.mentorInitials) + '</div>' +
        '<div><strong>' + escapeHtml(ch.mentor) + '</strong><p style="margin:0.2rem 0 0;color:var(--text-muted);font-size:0.9rem;">' + escapeHtml(q.briefing) + '</p></div>' +
      '</div>';

    // Boss Quest -> Embedded Mini-Actualization Lab
    if (q.type === 'lab') {
      stage.innerHTML = headerHtml + '<div id="questEmbeddedLab"></div>';
      var labHost = stage.querySelector('#questEmbeddedLab');
      Labs.renderLab(q.labId, labHost, {
        onComplete: function (_labId, summary) {
          completeQuest(q, 3, summary);
        }
      });
      return;
    }

    // Scenario Multi-Step Quest
    var step = q.steps[questSession.stepIndex];
    var answered = questSession.selectedIdx !== null;
    var isCorrect = answered && questSession.selectedIdx === step.answer;

    var stepPillsHtml = '<div class="quest-step-pills">' + q.steps.map(function (_s, idx) {
      var cls = idx < questSession.stepIndex ? 'done' : (idx === questSession.stepIndex ? 'current' : '');
      return '<span class="step-pill ' + cls + '">Stage ' + (idx + 1) + '</span>';
    }).join('') + '</div>';

    var optionsHtml = '<div class="options-stack">' + step.options.map(function (opt, idx) {
      var cls = '';
      if (answered) {
        if (idx === step.answer) cls = 'correct';
        else if (idx === questSession.selectedIdx) cls = 'wrong';
      }
      return (
        '<button class="option-btn ' + cls + '" data-qopt="' + idx + '" ' + (answered ? 'disabled' : '') + '>' +
          '<span class="option-letter">' + String.fromCharCode(65 + idx) + '</span>' +
          '<span>' + escapeHtml(opt) + '</span>' +
        '</button>'
      );
    }).join('') + '</div>';

    var controlsHtml =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-top:0.9rem;">' +
        '<button class="btn btn-outline btn-sm" id="btnUseHint" ' + (questSession.hintShown || answered ? 'disabled' : '') + '>' +
          '◆ Reveal Hint (' + Store.state.hintTokens + ' left)' +
        '</button>' +
        (answered ? '<button class="btn btn-primary" id="btnQuestContinue">' + (questSession.stepIndex + 1 < q.steps.length ? 'Continue to Next Stage →' : 'Claim Quest Rewards ★') + '</button>' : '') +
      '</div>';

    var hintHtml = questSession.hintShown
      ? '<div class="feedback-banner hint"><strong>Mentor Hint:</strong> ' + escapeHtml(step.hint) + '</div>'
      : '';

    var explainHtml = answered
      ? '<div class="feedback-banner ' + (isCorrect ? 'success' : 'error') + '">' +
          '<strong>' + (isCorrect ? '✓ Spot On!' : '✗ Not quite — review this concept:') + '</strong> ' +
          escapeHtml(step.explanation) +
        '</div>'
      : '';

    stage.innerHTML =
      headerHtml +
      stepPillsHtml +
      '<h3>' + escapeHtml(step.prompt) + '</h3>' +
      optionsHtml +
      hintHtml +
      explainHtml +
      controlsHtml;

    stage.querySelectorAll('[data-qopt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-qopt'), 10);
        questSession.selectedIdx = idx;
        if (idx === step.answer) {
          questSession.correctCount += 1;
          Sound.success();
        } else {
          Sound.error();
        }
        renderQuestsView();
      });
    });

    var hintBtn = stage.querySelector('#btnUseHint');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        if (Store.state.hintTokens <= 0) {
          Sound.error();
          showToast('No Hint Tokens left! Earn more by clearing quests with 3 stars.', 'Out of Hints');
          return;
        }
        Sound.click();
        Store.state.hintTokens -= 1;
        Store.save();
        questSession.hintShown = true;
        updateHud();
        renderQuestsView();
      });
    }

    var contBtn = stage.querySelector('#btnQuestContinue');
    if (contBtn) {
      contBtn.addEventListener('click', function () {
        Sound.click();
        if (questSession.stepIndex + 1 < q.steps.length) {
          questSession.stepIndex += 1;
          questSession.selectedIdx = null;
          questSession.hintShown = false;
          renderQuestsView();
        } else {
          var ratio = questSession.correctCount / q.steps.length;
          var stars = ratio === 1 ? 3 : (ratio >= 0.66 ? 2 : 1);
          Sound.levelUp();
          completeQuest(q, stars, 'Cleared ' + questSession.correctCount + ' of ' + q.steps.length + ' technical stages.');
        }
      });
    }
  }

  /* ==================== VIEW 3: LAB SANDBOX ==================== */
  function renderLabsView() {
    document.querySelectorAll('.lab-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lab') === activeSandboxLab);
    });
    var host = document.getElementById('sandboxLabHost');
    Labs.renderLab(activeSandboxLab, host, {
      onComplete: function (labId, summary) {
        var firstTime = !Store.state.completedLabs[labId];
        Store.state.completedLabs[labId] = true;
        Store.save();
        var badgeMap = {
          hardware: 'esd_guardian',
          network: 't568b_artisan',
          server: 'backup_keeper',
          diagnostic: 'fault_hunter'
        };
        if (badgeMap[labId]) awardBadgeIfNew(badgeMap[labId]);
        if (firstTime) {
          grantXp(75);
          showToast(summary + ' (+75 XP Bonus!)', 'Mini-Actualization Complete');
        } else {
          showToast(summary, 'Sandbox Practice Verified');
        }
      }
    });
  }

  /* ==================== VIEW 4: FIELD GUIDE ==================== */
  function renderGuideView() {
    var archCard = document.getElementById('competencyArchitectureCard');
    archCard.innerHTML =
      '<h3>3 CSS Competency Scopes &amp; Core Clusters (SOP 1.3)</h3>' +
      '<p class="muted-note" style="margin:0;">Understanding how Basic, Common, and Core (COC 1–4) Competencies connect builds readiness before physical lab servicing.</p>' +
      '<div class="scope-trio-grid">' +
        Data.FIELD_GUIDE_COMPETENCY_SCOPES.map(function (sc) {
          return '<div class="scope-trio-item">' +
            '<span class="badge badge-emerald">' + escapeHtml(sc.focus) + '</span>' +
            '<h4 style="margin-top:0.45rem;">' + escapeHtml(sc.scope) + '</h4>' +
            '<p class="muted-note" style="margin:0;">' + escapeHtml(sc.details) + '</p>' +
          '</div>';
        }).join('') +
      '</div>';

    var q = guideQuery.trim().toLowerCase();
    var filtered = Data.FIELD_GUIDE_ITEMS.filter(function (item) {
      var catMatch = guideFilter === 'all' || item.category === guideFilter;
      var text = (item.title + ' ' + item.summary + ' ' + item.bullets.join(' ') + ' ' + item.tag).toLowerCase();
      var qMatch = !q || text.indexOf(q) !== -1;
      return catMatch && qMatch;
    });

    var grid = document.getElementById('guideCardsGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="card">No Field Guide topics matched "' + escapeHtml(guideQuery) + '". Try searching "RAM", "T568B", "UPS", or "Backup".</div>';
      return;
    }

    grid.innerHTML = filtered.map(function (item) {
      var mastered = !!Store.state.masteredGuides[item.id];
      var sel = guideSelections[item.id];
      return (
        '<article class="card guide-card">' +
          '<div class="guide-card-top">' +
            '<span class="badge badge-cyan">' + escapeHtml(item.tag) + '</span>' +
            (mastered ? '<span class="badge badge-emerald">✓ Mastered</span>' : '') +
          '</div>' +
          '<h3>' + escapeHtml(item.title) + '</h3>' +
          '<p class="muted-note">' + escapeHtml(item.summary) + '</p>' +
          '<ul>' + item.bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') + '</ul>' +
          '<div style="margin-top:auto;padding-top:0.75rem;border-top:1px solid var(--border);">' +
            '<div style="font-size:0.8rem;font-weight:700;margin-bottom:0.45rem;">Quick Check: ' + escapeHtml(item.quickCheck.q) + '</div>' +
            '<div style="display:grid;gap:0.35rem;">' +
              item.quickCheck.options.map(function (opt, idx) {
                var cls = '';
                if (typeof sel === 'number') {
                  if (idx === item.quickCheck.answer) cls = 'correct';
                  else if (idx === sel) cls = 'wrong';
                }
                return '<button class="option-btn ' + cls + '" style="padding:0.48rem 0.65rem;font-size:0.8rem;" data-guide-id="' + item.id + '" data-guide-opt="' + idx + '">' +
                  '<span class="option-letter">' + String.fromCharCode(65 + idx) + '</span><span>' + escapeHtml(opt) + '</span>' +
                '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-guide-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-guide-id');
        var optIdx = parseInt(btn.getAttribute('data-guide-opt'), 10);
        var item = Data.FIELD_GUIDE_ITEMS.filter(function (g) { return g.id === id; })[0];
        guideSelections[id] = optIdx;
        if (optIdx === item.quickCheck.answer) {
          Sound.success();
          if (!Store.state.masteredGuides[id]) {
            Store.state.masteredGuides[id] = true;
            Store.save();
            grantXp(25);
            showToast('Topic mastered! (+25 XP)', item.title);
          }
          if (Object.keys(Store.state.masteredGuides).length >= 4) {
            awardBadgeIfNew('field_scholar');
          }
        } else {
          Sound.error();
        }
        renderGuideView();
      });
    });
  }

  /* ==================== VIEW 5: PRE / POST ASSESSMENT ==================== */
  function buildShuffledExamItems(rawQuestions) {
    return rawQuestions.map(function (item) {
      var pairs = item.options.map(function (text, idx) {
        return { text: text, isCorrect: idx === item.answer };
      });
      for (var i = pairs.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pairs[i];
        pairs[i] = pairs[j];
        pairs[j] = tmp;
      }
      var correctIdx = 0;
      var shuffledOptions = pairs.map(function (p, idx) {
        if (p.isCorrect) correctIdx = idx;
        return p.text;
      });
      return {
        id: item.id,
        domain: item.domain,
        domainLabel: item.domainLabel,
        q: item.q,
        options: shuffledOptions,
        correctIdx: correctIdx
      };
    });
  }

  function startAssessment(mode) {
    var src = mode === 'pre' ? Data.PRE_TEST_QUESTIONS : Data.POST_TEST_QUESTIONS;
    assessmentSession = {
      mode: mode,
      index: 0,
      items: buildShuffledExamItems(src),
      answers: []
    };
    renderAssessmentView();
  }

  function finalizeAssessment() {
    var sess = assessmentSession;

    function applyResult(result) {
      if (sess.mode === 'pre') {
        Store.state.preTest = result;
        awardBadgeIfNew('pre_test_taker');
        grantXp(60);
      } else {
        Store.state.postTest = result;
        grantXp(80);
      }
      if (Store.state.preTest && Store.state.postTest) {
        awardBadgeIfNew('post_victor');
      }
      Store.save();
      Sound.levelUp();
      assessmentSession = null;
      renderAssessmentView();
    }

    if (Api && Api.online) {
      var responses = sess.items.map(function (item, idx) {
        var chosenIdx = sess.answers[idx];
        return {
          id: item.id,
          selectedText: typeof chosenIdx === 'number' ? item.options[chosenIdx] : ''
        };
      });
      Api.scoreAssessment(Store.studentId, sess.mode, responses)
        .then(function (resp) {
          if (resp && resp.ok && resp.result) {
            showToast('Scored & saved by C++20 Assessment Engine (' + resp.result.totalPct + '%).', 'C++20 Graded');
            applyResult(resp.result);
          } else {
            runLocalScoring();
          }
        })
        .catch(runLocalScoring);
      return;
    }

    runLocalScoring();

    function runLocalScoring() {
      var domainStats = {
        sop1_1: { ok: 0, total: 0 },
        sop1_2: { ok: 0, total: 0 },
        sop1_3: { ok: 0, total: 0 },
        sop1_4: { ok: 0, total: 0 }
      };
      var correctTotal = 0;
      sess.items.forEach(function (item, idx) {
        var chosen = sess.answers[idx];
        var isOk = chosen === item.correctIdx;
        if (isOk) correctTotal += 1;
        domainStats[item.domain].total += 1;
        if (isOk) domainStats[item.domain].ok += 1;
      });

      var domainPcts = {};
      Object.keys(domainStats).forEach(function (k) {
        domainPcts[k] = Math.round((domainStats[k].ok / domainStats[k].total) * 100);
      });

      applyResult({
        totalCorrect: correctTotal,
        totalItems: sess.items.length,
        totalPct: Math.round((correctTotal / sess.items.length) * 100),
        domainPcts: domainPcts,
        timestamp: new Date().toLocaleString()
      });
    }
  }

  function renderAssessmentView() {
    var s = Store.state;
    var pre = s.preTest;
    var post = s.postTest;

    var demoOn = !!s.settings.demoCohort;
    var demoToggle = document.getElementById('toggleDemoCohort');
    if (demoToggle) demoToggle.checked = demoOn;

    var dispPre = demoOn
      ? { totalPct: 54, domainPcts: { sop1_1: 50, sop1_2: 58, sop1_3: 52, sop1_4: 55 } }
      : pre;
    var dispPost = demoOn
      ? { totalPct: 89, domainPcts: { sop1_1: 88, sop1_2: 92, sop1_3: 86, sop1_4: 90 } }
      : post;

    var delta = (dispPre && dispPost) ? (dispPost.totalPct - dispPre.totalPct) : null;
    var normGain = (dispPre && dispPost && dispPre.totalPct < 100)
      ? (((dispPost.totalPct - dispPre.totalPct) / (100 - dispPre.totalPct)) * 100).toFixed(1) + '%'
      : '—';

    document.getElementById('assessmentSummaryGrid').innerHTML =
      '<div class="card"><span class="muted-note">Pre-Test (Before Game)</span><h2 style="margin:0.35rem 0;">' + (pre ? pre.totalPct + '%' : 'Not Taken') + '</h2><small class="muted-note">' + (pre ? pre.totalCorrect + '/' + pre.totalItems + ' items' : 'Baseline diagnostic') + '</small></div>' +
      '<div class="card"><span class="muted-note">Post-Test (After Game)</span><h2 style="margin:0.35rem 0;color:var(--emerald-bright);">' + (post ? post.totalPct + '%' : 'Not Taken') + '</h2><small class="muted-note">' + (post ? post.totalCorrect + '/' + post.totalItems + ' items' : 'Mastery assessment') + '</small></div>' +
      '<div class="card"><span class="muted-note">Score Change (Δ)</span><h2 style="margin:0.35rem 0;color:var(--cyan-bright);">' + (delta !== null ? ((delta >= 0 ? '+' : '') + delta + ' pts') : '—') + '</h2><small class="muted-note">Normalized Gain g: ' + normGain + '</small></div>' +
      '<div class="card"><span class="muted-note">Quests &amp; Labs Done</span><h2 style="margin:0.35rem 0;">' + Object.keys(s.completedQuests).length + '/' + ALL_QUESTS_FLAT.length + '</h2><small class="muted-note">' + Object.keys(s.completedLabs).length + '/4 Mini-Actualizations</small></div>';

    // Runner Card
    var runner = document.getElementById('assessmentRunnerCard');
    if (assessmentSession) {
      var curItem = assessmentSession.items[assessmentSession.index];
      var selected = assessmentSession.answers[assessmentSession.index];
      runner.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">' +
          '<span class="badge badge-cyan">' + (assessmentSession.mode === 'pre' ? 'PRE-TEST DIAGNOSTIC' : 'POST-TEST ASSESSMENT') + '</span>' +
          '<span class="mono" style="font-size:0.82rem;">Item ' + (assessmentSession.index + 1) + ' / ' + assessmentSession.items.length + '</span>' +
        '</div>' +
        '<p class="muted-note" style="margin-top:0.5rem;">SOP Domain: <strong>' + escapeHtml(curItem.domainLabel) + '</strong></p>' +
        '<h3 style="margin-bottom:1rem;">' + escapeHtml(curItem.q) + '</h3>' +
        '<div class="options-stack">' +
          curItem.options.map(function (opt, idx) {
            return '<button class="option-btn ' + (selected === idx ? 'selected' : '') + '" data-exam-opt="' + idx + '">' +
              '<span class="option-letter">' + String.fromCharCode(65 + idx) + '</span><span>' + escapeHtml(opt) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:0.5rem;margin-top:1rem;">' +
          '<button class="btn btn-outline btn-sm" id="btnExamPrev" ' + (assessmentSession.index === 0 ? 'disabled' : '') + '>← Previous</button>' +
          '<button class="btn btn-ghost btn-sm" id="btnExamCancel">Cancel</button>' +
          (assessmentSession.index + 1 < assessmentSession.items.length
            ? '<button class="btn btn-primary btn-sm" id="btnExamNext" ' + (typeof selected !== 'number' ? 'disabled' : '') + '>Next Item →</button>'
            : '<button class="btn btn-primary btn-sm" id="btnExamSubmit" ' + (typeof selected !== 'number' ? 'disabled' : '') + '>Submit &amp; Score Exam ✓</button>') +
        '</div>';

      runner.querySelectorAll('[data-exam-opt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          Sound.click();
          assessmentSession.answers[assessmentSession.index] = parseInt(btn.getAttribute('data-exam-opt'), 10);
          renderAssessmentView();
        });
      });

      var prevBtn = runner.querySelector('#btnExamPrev');
      if (prevBtn) prevBtn.addEventListener('click', function () { assessmentSession.index -= 1; renderAssessmentView(); });
      runner.querySelector('#btnExamCancel').addEventListener('click', function () { assessmentSession = null; renderAssessmentView(); });
      var nextBtn = runner.querySelector('#btnExamNext');
      if (nextBtn) nextBtn.addEventListener('click', function () { assessmentSession.index += 1; renderAssessmentView(); });
      var subBtn = runner.querySelector('#btnExamSubmit');
      if (subBtn) subBtn.addEventListener('click', finalizeAssessment);
    } else {
      runner.innerHTML =
        '<h3>Competency Diagnostic Center (SOP 4 &amp; 5)</h3>' +
        '<p class="muted-note">Measures technical knowledge and skills across SOP 1.1–1.4 before and after playing CSS Quest. Options randomize cleanly per attempt.</p>' +
        '<div class="scope-columns" style="margin:1rem 0;">' +
          '<div class="scope-box">' +
            '<h4>Step 1: Pre-Test (Baseline)</h4>' +
            '<p class="muted-note">12 questions across hardware, infrastructure, competency scopes, and configuration.</p>' +
            '<button class="btn btn-secondary btn-sm" id="btnStartPre">' + (pre ? 'Retake Pre-Test' : 'Start Pre-Test') + '</button>' +
          '</div>' +
          '<div class="scope-box">' +
            '<h4>Step 2: Post-Test (After Quests)</h4>' +
            '<p class="muted-note">Parallel 12-item assessment after completing COC 1–4 Quests &amp; Labs.</p>' +
            '<button class="btn btn-primary btn-sm" id="btnStartPost">' + (post ? 'Retake Post-Test' : 'Start Post-Test') + '</button>' +
          '</div>' +
        '</div>' +
        (pre || post ? '<div class="feedback-banner success"><strong>Recorded Progress:</strong> ' +
          (pre ? 'Pre-Test: ' + pre.totalPct + '% (' + pre.timestamp + ') ' : '') +
          (post ? ' · Post-Test: ' + post.totalPct + '% (' + post.timestamp + ')' : '') + '</div>' : '');

      runner.querySelector('#btnStartPre').addEventListener('click', function () { Sound.click(); startAssessment('pre'); });
      runner.querySelector('#btnStartPost').addEventListener('click', function () { Sound.click(); startAssessment('post'); });
    }

    // Analytics Chart & Hypothesis Readout
    document.getElementById('analyticsCaption').textContent = demoOn
      ? 'Illustrative Pilot Cohort Simulation (Sample Demonstration Dataset — NOT actual empirical survey data).'
      : 'Your live session Pre-Test vs. Post-Test scores across all 4 Statement of the Problem competency domains.';

    document.getElementById('prePostChartHost').innerHTML = Charts.renderPrePostBarChartSVG(
      dispPre ? dispPre.domainPcts : null,
      dispPost ? dispPost.domainPcts : null
    );

    var hypBox = document.getElementById('hypothesisReadout');
    if (dispPre && dispPost) {
      var improved = dispPost.totalPct > dispPre.totalPct;
      hypBox.innerHTML =
        '<strong>Hypothesis Evaluation (' + (demoOn ? 'Simulated Pilot Preview' : 'Your Session Telemetry') + '):</strong><br/>' +
        (improved
          ? '<span style="color:var(--emerald-bright);">▲ Observable Positive Competency Gain (+' + (dispPost.totalPct - dispPre.totalPct) + ' percentage points).</span> Supports <strong>H¹</strong> (significant enhancement in technical knowledge &amp; skills); reject H⁰ in formal paired t-test cohort analysis if p &lt; 0.05.'
          : 'No net score increase observed in this attempt. Complete more COC 1–4 Quests &amp; Labs and retake the Post-Test to measure improvement.');
    } else {
      hypBox.innerHTML =
        '<strong>Hypothesis Framework (H⁰ vs. H¹):</strong><br/>' +
        'Complete both the <strong>Pre-Test</strong> and <strong>Post-Test</strong> (or toggle the Illustrative Pilot Cohort Preview above) to inspect domain-by-domain comparison and learning gain.';
    }

    renderCppTelemetryAndLeaderboard(demoOn);
  }

  function renderCppTelemetryAndLeaderboard(demoOn) {
    var ttestHost = document.getElementById('cppTTestPanel');
    var lbHost = document.getElementById('leaderboardCard');
    var csvLink = document.getElementById('btnExportCsvLink');

    if (csvLink) {
      csvLink.style.display = (Api && Api.online) ? 'inline-flex' : 'none';
    }

    if (!Api || !Api.online) {
      if (ttestHost) {
        ttestHost.innerHTML = '<div class="muted-note" style="font-size:0.78rem;">Start <code>css_quest_server.exe</code> via <code>build.bat</code> to enable C++20 Paired-Samples t-Test, multi-student storage, and CSV export.</div>';
      }
      if (lbHost) {
        lbHost.innerHTML = '<h3>Classroom Explorer Leaderboard</h3><p class="muted-note">Run via the C++20 server (<code>http://127.0.0.1:8080</code>) to track all Calamba Integrated School student sessions live.</p>';
      }
      return;
    }

    if (ttestHost) {
      Api.getResearchStats(demoOn).then(function (data) {
        if (!data || !data.pairedTTest) return;
        var t = data.pairedTTest;
        ttestHost.innerHTML =
          '<div style="border-top:1px solid var(--border);padding-top:0.8rem;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;">' +
              '<strong style="font-size:0.85rem;">C++20 Paired-Samples t-Test Engine (SOP 5)</strong>' +
              '<span class="badge ' + (t.significantAt005 ? 'badge-emerald' : 'badge-cyan') + '">' + (demoOn ? 'Demo N=15 Cohort' : 'Live N=' + t.n + ' Paired') + '</span>' +
            '</div>' +
            '<div class="ttest-grid">' +
              '<div class="ttest-cell"><small>Mean Pre / Post</small><strong>' + t.meanPre + '% → ' + t.meanPost + '%</strong></div>' +
              '<div class="ttest-cell"><small>Mean Gain (Δ)</small><strong>' + (t.meanDiff >= 0 ? '+' : '') + t.meanDiff + ' pts</strong></div>' +
              '<div class="ttest-cell"><small>t-stat (df=' + t.df + ')</small><strong>' + t.tStat + '</strong></div>' +
              '<div class="ttest-cell"><small>p-value / Cohen d</small><strong>p=' + t.pValue + ' · d=' + t.cohensD + '</strong></div>' +
            '</div>' +
            '<div class="muted-note" style="font-size:0.8rem;"><strong>Statistical Decision:</strong> ' + escapeHtml(t.decision) + '</div>' +
          '</div>';
      }).catch(function () {});
    }

    if (lbHost) {
      Api.getLeaderboard().then(function (data) {
        var rows = (data && data.leaderboard) || [];
        lbHost.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;">' +
            '<div><span class="badge badge-cyan">C++20 Server Database · data/students_db.json</span><h3 style="margin-top:0.35rem;">Calamba Integrated School — Explorer Leaderboard</h3></div>' +
            '<small class="muted-note">' + rows.length + ' student session(s) recorded</small>' +
          '</div>' +
          '<div class="stats-table-wrap">' +
            '<table class="data-table">' +
              '<thead><tr><th>#</th><th>Student</th><th>Section</th><th>Rank</th><th>XP</th><th>Quests</th><th>Labs</th><th>Pre → Post</th></tr></thead>' +
              '<tbody>' +
                rows.map(function (r, idx) {
                  var activeRow = r.studentId === Store.studentId ? ' style="background:rgba(34,211,238,0.08);"' : '';
                  var pp = (r.prePct !== null ? r.prePct + '%' : '—') + ' → ' + (r.postPct !== null ? r.postPct + '%' : '—');
                  return '<tr' + activeRow + '>' +
                    '<td><strong>' + (idx + 1) + '</strong></td>' +
                    '<td><strong>' + escapeHtml(r.name) + '</strong>' + (r.studentId === Store.studentId ? ' <span class="badge badge-emerald">You</span>' : '') + '</td>' +
                    '<td>' + escapeHtml(r.section) + '</td>' +
                    '<td>Lv.' + r.level + ' ' + escapeHtml(r.rankTitle) + '</td>' +
                    '<td class="mono">' + r.xp + '</td>' +
                    '<td>' + r.questsCleared + '/' + ALL_QUESTS_FLAT.length + '</td>' +
                    '<td>' + r.labsCleared + '/4</td>' +
                    '<td class="mono">' + pp + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>';
      }).catch(function () {});
    }
  }

  /* ==================== VIEW 6: RESEARCH & ISO 25010 ==================== */
  function renderResearchView() {
    document.querySelectorAll('[data-rtab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-rtab') === activeResearchTab);
    });

    var host = document.getElementById('researchTabHost');
    var rd = Data.RESEARCH_DATA;

    if (activeResearchTab === 'sop') {
      host.innerHTML =
        '<div class="sop-grid">' +
          rd.sopList.map(function (sop) {
            return '<article class="card">' +
              '<span class="badge badge-cyan">' + sop.num + '</span>' +
              '<h3 style="margin-top:0.5rem;">' + escapeHtml(sop.title) + '</h3>' +
              '<ul style="padding-left:1.15rem;font-size:0.86rem;color:var(--text-muted);">' +
                sop.items.map(function (it) { return '<li>' + escapeHtml(it) + '</li>'; }).join('') +
              '</ul>' +
              '<div class="feedback-banner success" style="margin-top:0.75rem;"><strong>Website Implementation:</strong> ' + escapeHtml(sop.mappedFeature) + '</div>' +
            '</article>';
          }).join('') +
        '</div>' +
        '<div class="split-feature-grid">' +
          '<article class="card"><span class="badge badge-amber">Null Hypothesis (H⁰)</span><h4 style="margin-top:0.5rem;">No Significant Difference</h4><p class="muted-note">' + escapeHtml(rd.hypotheses.h0) + '</p></article>' +
          '<article class="card"><span class="badge badge-emerald">Alternative Hypothesis (H¹)</span><h4 style="margin-top:0.5rem;">Significant Enhancement</h4><p class="muted-note">' + escapeHtml(rd.hypotheses.h1) + '</p></article>' +
        '</div>';
      return;
    }

    if (activeResearchTab === 'diagrams') {
      host.innerHTML =
        '<div class="card" style="margin-bottom:1.25rem;">' +
          '<span class="badge badge-cyan">Figure 1</span>' +
          '<h3 style="margin-top:0.45rem;">Research Paradigm of the Study</h3>' +
          '<div class="chart-host">' + Charts.renderResearchParadigmSVG() + '</div>' +
          '<p class="muted-note">Illustrates the relationship between the Web-Based Computer Systems Servicing (CSS) Adventure Learning Game (Independent Variable) and Students’ Technical Knowledge and Skills (Dependent Variable).</p>' +
        '</div>' +
        '<div class="card">' +
          '<span class="badge badge-emerald">Figure 2</span>' +
          '<h3 style="margin-top:0.45rem;">Input – Process – Output (IPO) Model of the Study</h3>' +
          '<div class="chart-host">' + Charts.renderIpoModelSVG() + '</div>' +
          '<p class="muted-note">Captures instructional and system requirements (Input), iterative web game engineering and ISO/IEC 25010 evaluation (Process), and the functional CSS Adventure Game with learning gain metrics (Output).</p>' +
        '</div>';
      return;
    }

    // ISO/IEC 25010 Interactive Evaluator
    var ratings = Store.state.isoRatings;
    var means = rd.isoCriteria.map(function (c) {
      var sum = 0;
      var count = 0;
      c.items.forEach(function (it) {
        if (typeof ratings[it.id] === 'number') {
          sum += ratings[it.id];
          count += 1;
        }
      });
      return {
        id: c.id,
        name: c.name,
        short: c.name.split(' ')[0],
        mean: count > 0 ? (sum / count) : 0,
        count: count,
        total: c.items.length
      };
    });

    var ratedMeans = means.filter(function (m) { return m.count > 0; });
    var grandMean = ratedMeans.length > 0
      ? (ratedMeans.reduce(function (acc, m) { return acc + m.mean; }, 0) / ratedMeans.length)
      : 0;

    function interpretLikert(val) {
      if (!val) return 'Unrated';
      if (val >= 4.21) return 'Highly Acceptable (Strongly Agree)';
      if (val >= 3.41) return 'Acceptable (Agree)';
      if (val >= 2.61) return 'Moderately Acceptable';
      if (val >= 1.81) return 'Slightly Acceptable';
      return 'Needs Improvement';
    }

    host.innerHTML =
      '<div class="iso-layout">' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.9rem;">' +
            '<div><h3 style="margin:0;">ISO/IEC 25010 Evaluation Rubric (SOP 3)</h3><small class="muted-note">Rate 1 (Strongly Disagree) to 5 (Strongly Agree)</small></div>' +
            '<div style="display:flex;gap:0.5rem;">' +
              '<button class="btn btn-secondary btn-sm" id="btnIsoFillDemo">Load Sample Evaluator Ratings</button>' +
              '<button class="btn btn-outline btn-sm" id="btnIsoClear">Clear</button>' +
            '</div>' +
          '</div>' +
          rd.isoCriteria.map(function (c, cIdx) {
            var mObj = means[cIdx];
            return '<div class="iso-criterion-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">' +
                '<strong>' + (cIdx + 1) + '. ' + escapeHtml(c.name) + '</strong>' +
                '<span class="badge badge-cyan">' + (mObj.count > 0 ? mObj.mean.toFixed(2) + ' / 5.00' : '—') + '</span>' +
              '</div>' +
              c.items.map(function (it) {
                var val = ratings[it.id] || 0;
                return '<div class="likert-row">' +
                  '<span style="font-size:0.83rem;color:var(--text-muted);">' + escapeHtml(it.text) + '</span>' +
                  '<div class="likert-btns">' +
                    [1, 2, 3, 4, 5].map(function (n) {
                      return '<button class="likert-btn ' + (val === n ? 'active' : '') + '" data-iso-item="' + it.id + '" data-iso-val="' + n + '">' + n + '</button>';
                    }).join('') +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>';
          }).join('') +
        '</div>' +

        '<div class="card" style="position:sticky;top:84px;">' +
          '<h3>Live Quality Telemetry</h3>' +
          '<div class="chart-host">' + Charts.renderIsoRadarChartSVG(means) + '</div>' +
          '<div class="hypothesis-box">' +
            '<div>Overall Weighted Mean: <strong style="font-size:1.15rem;color:var(--cyan-bright);">' + (grandMean > 0 ? grandMean.toFixed(2) : '0.00') + ' / 5.00</strong></div>' +
            '<div style="margin-top:0.25rem;">Verbal Interpretation: <strong>' + interpretLikert(grandMean) + '</strong></div>' +
          '</div>' +
          '<div style="margin-top:0.9rem;display:flex;gap:0.6rem;flex-wrap:wrap;">' +
            '<button class="btn btn-primary btn-sm" id="btnIsoPrint">Print Evaluation Summary</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    host.querySelectorAll('[data-iso-item]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.click();
        var itemId = btn.getAttribute('data-iso-item');
        var val = parseInt(btn.getAttribute('data-iso-val'), 10);
        Store.state.isoRatings[itemId] = val;
        Store.save();
        renderResearchView();
      });
    });

    host.querySelector('#btnIsoFillDemo').addEventListener('click', function () {
      Sound.success();
      var sampleVals = [5, 5, 4, 5, 5, 5, 4, 5, 5, 5, 5, 4, 5, 4, 5, 5, 5, 4, 5, 5, 5];
      var i = 0;
      rd.isoCriteria.forEach(function (c) {
        c.items.forEach(function (it) {
          Store.state.isoRatings[it.id] = sampleVals[i % sampleVals.length];
          i += 1;
        });
      });
      Store.save();
      showToast('Loaded illustrative sample evaluator ratings for preview.', 'ISO/IEC 25010 Preview');
      renderResearchView();
    });

    host.querySelector('#btnIsoClear').addEventListener('click', function () {
      Sound.click();
      Store.state.isoRatings = {};
      Store.save();
      renderResearchView();
    });

    host.querySelector('#btnIsoPrint').addEventListener('click', function () {
      global.print();
    });
  }

  /* ==================== MODALS: PROFILE & CERTIFICATE ==================== */
  function openProfileModal() {
    var s = Store.state;
    var rank = Store.getRankInfo();
    var body = document.getElementById('profileModalBody');

    body.innerHTML =
      '<div class="muted-note" style="font-size:0.78rem;margin-bottom:0.65rem;">Active Session ID: <code>' + escapeHtml(Store.studentId) + '</code></div>' +
      '<div class="form-grid" style="margin-bottom:1rem;">' +
        '<div class="input-group"><label for="profNameInput">Student / Evaluator Name</label><input id="profNameInput" class="input-control" value="' + escapeHtml(s.profile.name) + '" /></div>' +
        '<div class="input-group"><label for="profSecInput">Grade / Section</label><input id="profSecInput" class="input-control" value="' + escapeHtml(s.profile.section) + '" /></div>' +
      '</div>' +
      '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1.1rem;">' +
        '<button class="btn btn-primary btn-sm" id="btnSaveProfile">Save Profile</button>' +
        '<button class="btn btn-secondary btn-sm" id="btnNewStudentSession">+ New Student Session</button>' +
        '<button class="btn btn-outline btn-sm" id="btnExportSave">Export Progress JSON</button>' +
        '<button class="btn btn-danger btn-sm" id="btnResetProgress">Reset Current Student</button>' +
      '</div>' +
      '<div class="hypothesis-box" style="margin-bottom:1rem;">' +
        '<strong>Rank:</strong> Level ' + rank.level + ' — ' + escapeHtml(rank.title) + ' (' + rank.xp + ' XP) · ' +
        '<strong>Hint Tokens:</strong> ' + s.hintTokens + ' ◆' +
      '</div>' +
      '<h4>Achievement Badges (' + s.badges.length + '/' + Data.BADGES.length + ')</h4>' +
      '<div class="badges-grid">' +
        Data.BADGES.map(function (b) {
          var earned = s.badges.indexOf(b.id) !== -1;
          return '<div class="badge-tile ' + (earned ? 'unlocked' : '') + '">' +
            '<div style="font-size:1.5rem;">' + b.icon + '</div>' +
            '<strong style="font-size:0.78rem;display:block;margin:0.2rem 0;">' + escapeHtml(b.name) + '</strong>' +
            '<small class="muted-note" style="font-size:0.7rem;">' + escapeHtml(b.desc) + '</small>' +
          '</div>';
        }).join('') +
      '</div>';

    document.getElementById('profileModal').hidden = false;

    body.querySelector('#btnSaveProfile').addEventListener('click', function () {
      var name = body.querySelector('#profNameInput').value.trim() || 'ICT Explorer';
      var sec = body.querySelector('#profSecInput').value.trim() || 'Calamba Integrated School · ICT Track';
      var initials = name.split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase() || 'CI';
      Store.state.profile = { name: name, section: sec, avatar: initials };
      Store.save();
      Sound.success();
      updateHud();
      showToast('Profile updated for ' + name, 'Saved');
      document.getElementById('profileModal').hidden = true;
    });

    body.querySelector('#btnNewStudentSession').addEventListener('click', function () {
      var newId = 'cis_' + Math.random().toString(36).slice(2, 10);
      Store.setStudentId(newId);
      Store.reset();
      var name = body.querySelector('#profNameInput').value.trim();
      var sec = body.querySelector('#profSecInput').value.trim() || 'Calamba Integrated School · ICT Track';
      if (name && name !== 'ICT Explorer') {
        var initials = name.split(/\s+/).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase() || 'CI';
        Store.state.profile = { name: name, section: sec, avatar: initials };
      }
      Store.syncNow().then(function () {
        questSession = null;
        assessmentSession = null;
        guideSelections = {};
        Sound.success();
        document.getElementById('profileModal').hidden = true;
        renderActiveView();
        showToast('Started fresh session (' + newId + ') for multi-student study!', 'New Student Session');
      });
    });

    body.querySelector('#btnExportSave').addEventListener('click', function () {
      var blob = new Blob([Store.exportJson()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'cis-css-quest-progress.json';
      a.click();
      URL.revokeObjectURL(url);
      Sound.success();
    });

    body.querySelector('#btnResetProgress').addEventListener('click', function () {
      if (global.confirm('Reset all XP, quests, badges, and Pre/Post test scores?')) {
        Store.reset();
        questSession = null;
        assessmentSession = null;
        guideSelections = {};
        Sound.click();
        document.getElementById('profileModal').hidden = true;
        renderActiveView();
        showToast('Progress reset cleanly.', 'Reset Complete');
      }
    });
  }

  function openCertificateModal() {
    var s = Store.state;
    var rank = Store.getRankInfo();
    var cleared = Object.keys(s.completedQuests).length;
    var preStr = s.preTest ? s.preTest.totalPct + '%' : 'N/A';
    var postStr = s.postTest ? s.postTest.totalPct + '%' : 'N/A';

    document.getElementById('certificateModalBody').innerHTML =
      '<div class="certificate-frame">' +
        '<span class="badge badge-cyan">Calamba Integrated School · TVL-ICT</span>' +
        '<h2 style="margin-top:0.8rem;font-size:1.75rem;">Certificate of CSS Adventure Mastery</h2>' +
        '<p class="muted-note">Awarded to</p>' +
        '<h1 style="font-size:2.1rem;color:var(--cyan-bright);margin:0.3rem 0;">' + escapeHtml(s.profile.name) + '</h1>' +
        '<p class="muted-note">' + escapeHtml(s.profile.section) + '</p>' +
        '<p style="max-width:52ch;margin:1rem auto;">For engaging in the <strong>Web-Based Computer Systems Servicing (CSS) Adventure Learning Game</strong> covering Hardware, Networks, Servers, Backups, and COC 1–4 Mini-Actualizations.</p>' +
        '<div style="display:flex;justify-content:center;gap:1.5rem;flex-wrap:wrap;margin:1.2rem 0;">' +
          '<div><strong>Rank</strong><br/>' + escapeHtml(rank.title) + ' (' + rank.xp + ' XP)</div>' +
          '<div><strong>Quests Cleared</strong><br/>' + cleared + ' / ' + ALL_QUESTS_FLAT.length + '</div>' +
          '<div><strong>Pre → Post Score</strong><br/>' + preStr + ' → ' + postStr + '</div>' +
        '</div>' +
        '<p class="muted-note" style="font-size:0.78rem;margin-top:1.4rem;">Study Authors: Berlyn Mae Gonzales · Noel Venales · Dexer Kheile Alcantara</p>' +
      '</div>' +
      '<div class="no-print" style="display:flex;justify-content:flex-end;margin-top:1rem;">' +
        '<button class="btn btn-primary btn-sm" id="btnPrintCert">Print / Save PDF</button>' +
      '</div>';

    document.getElementById('certificateModal').hidden = false;
    document.getElementById('btnPrintCert').addEventListener('click', function () {
      global.print();
    });
  }

  function bindDynamicNavButtons(root) {
    (root || document).querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.click();
        navigateTo(btn.getAttribute('data-nav'));
      });
    });
  }

  /* ==================== INITIALIZATION ==================== */
  document.addEventListener('DOMContentLoaded', function () {
    Store.load();
    Sound.init(Store.state.settings.sound);
    applyTheme(Store.state.settings.theme);

    bindDynamicNavButtons(document);

    document.getElementById('btnThemeToggle').addEventListener('click', function () {
      Sound.click();
      var next = Store.state.settings.theme === 'dark' ? 'light' : 'dark';
      Store.state.settings.theme = next;
      Store.save();
      applyTheme(next);
    });

    document.getElementById('btnSoundToggle').addEventListener('click', function () {
      var next = !Store.state.settings.sound;
      Store.state.settings.sound = next;
      Sound.init(next);
      Store.save();
      if (next) Sound.click();
      updateHud();
    });

    document.getElementById('btnMobileMenu').addEventListener('click', function () {
      var drawer = document.getElementById('mobileNavDrawer');
      var open = !drawer.hidden;
      drawer.hidden = open;
      this.setAttribute('aria-expanded', String(!open));
    });

    document.getElementById('btnOpenProfile').addEventListener('click', function () {
      Sound.click();
      openProfileModal();
    });

    document.getElementById('btnQuickSetup').addEventListener('click', function () {
      Sound.click();
      openProfileModal();
    });

    document.getElementById('btnOpenCertificate').addEventListener('click', function () {
      Sound.click();
      openCertificateModal();
    });

    document.getElementById('btnPrintReport').addEventListener('click', function () {
      global.print();
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-close-modal');
        document.getElementById(id).hidden = true;
      });
    });

    ['profileModal', 'certificateModal'].forEach(function (mId) {
      var backdrop = document.getElementById(mId);
      if (backdrop) {
        backdrop.addEventListener('click', function (ev) {
          if (ev.target === backdrop) backdrop.hidden = true;
        });
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        document.getElementById('profileModal').hidden = true;
        document.getElementById('certificateModal').hidden = true;
      }
    });

    document.getElementById('toggleUnlockAll').addEventListener('change', function () {
      Store.state.settings.unlockAll = this.checked;
      Store.save();
      renderQuestsView();
    });

    document.getElementById('toggleDemoCohort').addEventListener('change', function () {
      Store.state.settings.demoCohort = this.checked;
      Store.save();
      renderAssessmentView();
    });

    document.querySelectorAll('.lab-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        Sound.click();
        activeSandboxLab = tab.getAttribute('data-lab');
        renderLabsView();
      });
    });

    document.querySelectorAll('#guideCategoryFilters .filter-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        Sound.click();
        guideFilter = pill.getAttribute('data-cat');
        document.querySelectorAll('#guideCategoryFilters .filter-pill').forEach(function (p) {
          p.classList.toggle('active', p === pill);
        });
        renderGuideView();
      });
    });

    document.getElementById('guideSearchInput').addEventListener('input', function () {
      guideQuery = this.value;
      renderGuideView();
    });

    document.querySelectorAll('[data-rtab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        Sound.click();
        activeResearchTab = tab.getAttribute('data-rtab');
        renderResearchView();
      });
    });

    var initialHash = (global.location.hash || '').replace('#', '');
    navigateTo(initialHash || 'hub', false);

    if (Api) {
      Api.checkHealth().then(function (health) {
        updateEngineBadge();
        if (health && health.ok) {
          Api.loadProfile(Store.studentId).then(function (res) {
            if (res && res.ok && res.student) {
              var remote = res.student;
              var localHasData = Store.state.xp > 0 || !!Store.state.preTest || !!Store.state.postTest || Object.keys(Store.state.completedQuests).length > 0;
              var remoteHasData = remote.xp > 0 || !!remote.preTest || !!remote.postTest || (remote.completedQuests && Object.keys(remote.completedQuests).length > 0);
              if (remoteHasData) {
                Store.mergeFromRemote(remote);
                applyTheme(Store.state.settings.theme);
                Sound.init(Store.state.settings.sound);
              } else if (localHasData) {
                Store.syncNow();
              }
              renderActiveView();
            }
          }).catch(function () {});
        }
      });
    }

    global.addEventListener('hashchange', function () {
      var h = (global.location.hash || '').replace('#', '') || 'hub';
      if (h !== activeView) navigateTo(h, false);
    });
  });
})(window);
