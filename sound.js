/**
 * Web Audio API synthesizer for tactile game feedback (zero external assets).
 */
(function (global) {
  'use strict';

  var CSSSound = {
    enabled: true,
    ctx: null,

    init: function (enabled) {
      this.enabled = enabled !== false;
    },

    _getContext: function () {
      if (!this.enabled) return null;
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AudioCtx();
        } catch (e) {
          return null;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },

    _tone: function (freq, duration, type, volume, delay) {
      var ctx = this._getContext();
      if (!ctx) return;
      var start = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume || 0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    },

    click: function () {
      this._tone(640, 0.045, 'triangle', 0.04, 0);
    },

    crimp: function () {
      this._tone(320, 0.05, 'square', 0.05, 0);
      this._tone(860, 0.06, 'triangle', 0.05, 0.04);
    },

    success: function () {
      this._tone(523.25, 0.11, 'sine', 0.07, 0);
      this._tone(659.25, 0.12, 'sine', 0.07, 0.08);
      this._tone(783.99, 0.18, 'sine', 0.08, 0.16);
    },

    levelUp: function () {
      this._tone(523.25, 0.1, 'triangle', 0.08, 0);
      this._tone(659.25, 0.1, 'triangle', 0.08, 0.09);
      this._tone(783.99, 0.1, 'triangle', 0.08, 0.18);
      this._tone(1046.5, 0.28, 'triangle', 0.09, 0.27);
    },

    error: function () {
      this._tone(210, 0.14, 'sawtooth', 0.05, 0);
      this._tone(165, 0.18, 'sawtooth', 0.05, 0.11);
    }
  };

  global.CSSQuestSound = CSSSound;
})(window);
