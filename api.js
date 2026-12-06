/**
 * REST Client connecting the HTML5/JS Frontend to the C++20 Game Engine Server.
 * Gracefully falls back to local static operation if opened directly via file://.
 */
(function (global) {
  'use strict';

  var Api = {
    online: false,
    healthInfo: null,

    _isHttpOrigin: function () {
      return global.location && (global.location.protocol === 'http:' || global.location.protocol === 'https:');
    },

    _fetchJson: function (url, options) {
      if (!this._isHttpOrigin() || typeof global.fetch !== 'function') {
        return Promise.reject(new Error('Offline static mode'));
      }
      var opts = Object.assign({
        headers: { 'Content-Type': 'application/json' }
      }, options || {});
      return global.fetch(url, opts).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
    },

    checkHealth: function () {
      var self = this;
      return this._fetchJson('/api/health', { method: 'GET' })
        .then(function (data) {
          self.online = !!(data && data.ok);
          self.healthInfo = data;
          return data;
        })
        .catch(function () {
          self.online = false;
          self.healthInfo = null;
          return null;
        });
    },

    loadProfile: function (studentId) {
      var id = encodeURIComponent(studentId || 'default_explorer');
      return this._fetchJson('/api/profile?id=' + id, { method: 'GET' });
    },

    saveProfile: function (studentId, state) {
      return this._fetchJson('/api/profile/save', {
        method: 'POST',
        body: JSON.stringify({ studentId: studentId || 'default_explorer', state: state })
      });
    },

    resetProfile: function (studentId) {
      return this._fetchJson('/api/profile/reset', {
        method: 'POST',
        body: JSON.stringify({ studentId: studentId || 'default_explorer' })
      });
    },

    verifyLab: function (payload) {
      return this._fetchJson('/api/lab/verify', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },

    scoreAssessment: function (studentId, mode, responses) {
      return this._fetchJson('/api/assessment/score', {
        method: 'POST',
        body: JSON.stringify({
          studentId: studentId || 'default_explorer',
          mode: mode,
          responses: responses
        })
      });
    },

    getResearchStats: function (demoCohort) {
      return this._fetchJson('/api/assessment/stats?demo=' + (demoCohort ? '1' : '0'), {
        method: 'GET'
      });
    },

    getLeaderboard: function () {
      return this._fetchJson('/api/leaderboard', { method: 'GET' });
    }
  };

  global.CSSQuestApi = Api;
})(window);
