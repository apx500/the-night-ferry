// The Night Ferry — audio.js
// Every sound is synthesised with WebAudio at play time: the harbour bell, a struck
// match, the kettle coming to the boil, a small success chime, soft pickups and
// footsteps. There are no audio files, so the game loads nothing over the network.
// The context is created lazily on the first user gesture (the title-screen click).

var NFAudio = (function () {
  'use strict';

  var ctx = null;      // the shared AudioContext, once unlocked
  var master = null;   // master gain, kept gentle

  /** Create (or resume) the audio context. Call from any click handler. */
  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }

  /** One decaying bell partial. */
  function partial(freq, at, dur, gain) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  /** The fog bell: a low bronze strike with inharmonic partials. */
  function bell() {
    if (!ctx) return;
    var t = ctx.currentTime;
    partial(196, t, 2.8, 0.50);
    partial(294, t, 2.1, 0.28);
    partial(415, t, 1.5, 0.18);
    partial(587, t, 0.9, 0.10);
    partial(98, t, 3.2, 0.30);
  }

  /** A match strike: a short filtered noise scratch, then a tiny flare. */
  function match() {
    if (!ctx) return;
    var t = ctx.currentTime;
    var len = Math.floor(ctx.sampleRate * 0.22);
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(3200, t + 0.18);
    var g = ctx.createGain();
    g.gain.value = 0.35;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t);
  }

  /** The kettle: a whistle that climbs as the water comes to the boil. */
  function kettle() {
    if (!ctx) return;
    var t = ctx.currentTime;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 1.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 2);
  }

  /** A warm two-note chime for when something important is achieved. */
  function chime() {
    if (!ctx) return;
    var t = ctx.currentTime;
    partial(523.25, t, 1.4, 0.22);
    partial(783.99, t + 0.14, 1.8, 0.22);
    partial(1046.5, t + 0.30, 2.2, 0.14);
  }

  /** A soft thunk for picking something up or putting it down. */
  function pickup() {
    if (!ctx) return;
    var t = ctx.currentTime;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.12);
    g.gain.setValueAtTime(0.20, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  /** Play a named sound; unknown names and a locked context are ignored. */
  function play(name) {
    if (!ctx) return;
    if (name === 'bell') bell();
    else if (name === 'match') match();
    else if (name === 'kettle') kettle();
    else if (name === 'chime') chime();
    else if (name === 'pickup') pickup();
  }

  return { unlock: unlock, play: play };
})();
