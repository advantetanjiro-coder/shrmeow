/**
 * Persistent state manager supporting both C++20 Server API persistence
 * and seamless localStorage fallback for static offline usage.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'cis_css_quest_state_v1';
  var STUDENT_ID_KEY = 'cis_css_student_id_v1';

  var RANKS = [
    { level: 1, minXp: 0, title: 'Apprentice Technician' },
    { level: 2, minXp: 150, title: 'Hardware Initiate' },
    { level: 3, minXp: 350, title: 'Network Ranger' },
    { level: 4, minXp: 650, title: 'Server Sentinel' },
    { level: 5, minXp: 1000, title: 'Systems Diagnostician' },
    { level: 6, minXp: 1450, title: 'CSS NC II Grandmaster' }
  ];

  function createDefaultState() {
    return {
      profile: {
        name: 'ICT Explorer',
        section: 'Calamba Integrated School · ICT Track',
        avatar: 'CIS'
      },
      settings: {
        theme: 'dark',
        sound: true,
        unlockAll: false,
        demoCohort: false
      },
      xp: 0,
      hintTokens: 3,
      streak: 0,
      completedQuests: {},
      completedLabs: {},
      masteredGuides: {},
      worldCollectibles: {},
      badges: [],
      preTest: null,
      postTest: null,
      isoRatings: {}
    };
  }

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(createDefaultState()));
  }

  function ensureStudentId() {
    try {
      var id = global.localStorage.getItem(STUDENT_ID_KEY);
      if (!id) {
        id = 'cis_' + Math.random().toString(36).slice(2, 10);
        global.localStorage.setItem(STUDENT_ID_KEY, id);
      }
      return id;
    } catch (e) {
      return 'default_explorer';
    }
  }

  var saveTimer = null;

  var Store = {
    studentId: ensureStudentId(),
    state: cloneDefaults(),

    setStudentId: function (newId) {
      var clean = String(newId || '').replace(/[^a-zA-Z0-9_-]/g, '') || 'default_explorer';
      this.studentId = clean;
      try {
        global.localStorage.setItem(STUDENT_ID_KEY, clean);
      } catch (e) {}
      return clean;
    },

    mergeFromRemote: function (remoteStudent) {
      if (!remoteStudent || typeof remoteStudent !== 'object') return;
      var def = cloneDefaults();
      this.state = Object.assign(def, remoteStudent);
      this.state.profile = Object.assign(def.profile, remoteStudent.profile || {});
      this.state.settings = Object.assign(def.settings, remoteStudent.settings || {});
      this.state.completedQuests = remoteStudent.completedQuests || {};
      this.state.completedLabs = remoteStudent.completedLabs || {};
      this.state.masteredGuides = remoteStudent.masteredGuides || {};
      this.state.worldCollectibles = remoteStudent.worldCollectibles || {};
      this.state.badges = Array.isArray(remoteStudent.badges) ? remoteStudent.badges : [];
      this.state.isoRatings = remoteStudent.isoRatings || {};
      this.saveLocalOnly();
    },

    load: function () {
      try {
        var raw = global.localStorage.getItem(STORAGE_KEY + '_' + this.studentId) ||
                  global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          this.mergeFromRemote(parsed);
        }
      } catch (e) {
        this.state = cloneDefaults();
      }
      return this.state;
    },

    saveLocalOnly: function () {
      try {
        var serialized = JSON.stringify(this.state);
        global.localStorage.setItem(STORAGE_KEY + '_' + this.studentId, serialized);
        global.localStorage.setItem(STORAGE_KEY, serialized);
      } catch (e) {}
    },

    save: function () {
      this.saveLocalOnly();
      var Api = global.CSSQuestApi;
      if (Api && Api.online) {
        var self = this;
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          Api.saveProfile(self.studentId, self.state).catch(function () {});
        }, 120);
      }
    },

    syncNow: function () {
      this.saveLocalOnly();
      var Api = global.CSSQuestApi;
      if (Api && Api.online) {
        return Api.saveProfile(this.studentId, this.state);
      }
      return Promise.resolve(null);
    },

    reset: function () {
      this.state = cloneDefaults();
      this.saveLocalOnly();
      var Api = global.CSSQuestApi;
      if (Api && Api.online) {
        Api.resetProfile(this.studentId).catch(function () {});
      }
      return this.state;
    },

    getRankInfo: function () {
      var xp = this.state.xp;
      var current = RANKS[0];
      var next = RANKS[1];
      for (var i = 0; i < RANKS.length; i++) {
        if (xp >= RANKS[i].minXp) {
          current = RANKS[i];
          next = RANKS[i + 1] || null;
        }
      }
      var pct = 100;
      if (next) {
        pct = Math.min(
          100,
          Math.max(0, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
        );
      }
      return {
        level: current.level,
        title: current.title,
        xp: xp,
        nextXp: next ? next.minXp : current.minXp,
        progressPct: pct
      };
    },

    addXp: function (amount) {
      var before = this.getRankInfo().level;
      this.state.xp += Math.max(0, amount);
      var after = this.getRankInfo().level;
      this.save();
      return { leveledUp: after > before, newLevel: after };
    },

    unlockBadge: function (badgeId) {
      if (this.state.badges.indexOf(badgeId) === -1) {
        this.state.badges.push(badgeId);
        this.save();
        return true;
      }
      return false;
    },

    exportJson: function () {
      return JSON.stringify({ studentId: this.studentId, state: this.state }, null, 2);
    }
  };

  global.CSSQuestStore = Store;
})(window);
