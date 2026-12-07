// The Night Ferry — main.js
// Boot: start the engine on the title screen, or — with a ?shot= preset in the
// address — stage one of the three scenes the entry's screenshots are taken from.
// The presets arrange the game's own state (scene, flags, pockets, an open
// dialogue line, hotspot labels on) and let the engine render it exactly as a
// player would see it; nothing is drawn here that the game does not draw itself.
// A ?test=solve run plays the whole solution through the real interaction code
// and reports the result in the document title, for headless verification.

(function () {
  'use strict';

  var S = NFEngine.state;
  var params = new URLSearchParams(location.search);
  var shot = params.get('shot');

  /** Open a dialogue box with a single line, the way the engine's own say() shapes it. */
  function stageDialogue(who, text) {
    S.dialogue = { lines: [[who, text]], idx: 0, after: null, menu: null, menuActive: false };
  }

  /** Place Sinta and face her. */
  function place(x, y, facing) {
    S.player.x = x; S.player.y = y;
    S.player.tx = x; S.player.ty = y;
    S.player.facing = facing;
  }

  if (shot === '1') {
    // The cover: the cottage, Sinta mid-room, pockets already holding the brass
    // key and the firewood, Pak Ranu speaking, every hotspot labelled.
    S.mode = 'play';
    S.scene = 'cottage';
    S.inv = ['key', 'firewood'];
    S.staging = true;
    place(688, 542, 1);
    stageDialogue('Ranu', 'Brr. This cold gets into my bones, Sinta — and the ferry will need that lamp soon, or she will not find us at all.');
  } else if (shot === '2') {
    // The lamp room: the great lamp lit and beaming through a polished lens,
    // pockets holding the oil can, the matches and the cloth.
    S.mode = 'play';
    S.scene = 'lamp';
    S.flags.lampFilled = true;
    S.flags.lampLit = true;
    S.flags.lensClean = true;
    S.inv = ['oilcan', 'matches', 'cloth'];
    S.staging = true;
    place(452, 550, 1);
    stageDialogue('Sinta', 'There — a clean, bright beam laid on the water like a road. Now the fog bell, and the ferry can come home.');
  } else if (shot === '3') {
    // The finale on the dock: the ferry arriving lit through the fog, the beam
    // sweeping from the tower, Pak Ranu come down to meet her, the bell in frame.
    S.mode = 'play';
    S.scene = 'dock';
    S.flags.lampLit = true;
    S.flags.lensClean = true;
    S.flags.helpedRanu = true;
    S.flags.ferryArrived = true;
    S.staging = true;
    place(716, 558, 1);
    stageDialogue('Ranu', 'There she comes, Sinta — out of the murk with every light burning. You brought her home, child.');
  } else if (params.get('play') === '1') {
    NFEngine.resetGame();
  }

  NFEngine.start();

  // ------------------------------------------------ the scripted solution run

  if (params.get('test') === 'solve') {
    var E = NFEngine;
    var G = E.game;

    function fail(msg) {
      document.title = 'TEST-FAIL: ' + msg;
      if (window.console) console.error('TEST-FAIL: ' + msg);
    }
    function assert(cond, msg) { if (!cond) throw new Error(msg); }
    /** Click through dialogue until it closes or a menu opens. */
    function drain() {
      for (var i = 0; i < 40 && S.dialogue && !S.dialogue.menuActive; i++) E.advanceDialogue();
    }
    function use(id, item) {
      if (!E.interactHotspot(id, item)) throw new Error('no hotspot ' + id + ' in ' + S.scene);
      drain();
    }
    function pick(label) {
      drain();
      if (!S.dialogue || !S.dialogue.menuActive) throw new Error('menu not open for ' + label);
      if (!E.pickMenuOption(label)) throw new Error('no menu option ' + label);
      drain();
    }

    var steps = [
      function () { E.resetGame(); drain(); assert(S.scene === 'cottage', 'start scene'); },
      function () { use('keyhook'); assert(G.has('key'), 'key taken'); },
      function () { use('cupboard'); assert(S.flags.cupboardOpen, 'cupboard opened with key'); use('cupboard'); assert(G.has('oilcan'), 'oil can taken'); },
      function () { use('door'); assert(S.scene === 'dock', 'reached the dock'); },
      function () { use('bell'); assert(!S.flags.ferryArrived, 'bell alone must not bring the ferry'); },
      function () { use('crate'); assert(G.has('firewood'), 'firewood taken'); use('clothpost'); assert(G.has('cloth'), 'cloth taken'); },
      function () { use('path'); assert(S.scene === 'cottage', 'back in the cottage'); },
      function () { use('stove', 'firewood'); assert(S.flags.stoveLit, 'stove lit'); assert(!G.has('firewood'), 'firewood used up'); },
      function () { use('stove'); assert(G.has('tea'), 'tea poured'); },
      function () {
        use('ranu');
        assert(S.dialogue && S.dialogue.menuActive, 'Ranu menu open');
        pick('Give him the cup of tea');
        assert(S.flags.helpedRanu, 'Ranu helped');
        assert(!G.has('tea'), 'tea given away');
        pick('Ask for matches');
        assert(G.has('matches'), 'matches received after tea');
        pick('Farewell');
        assert(!S.dialogue, 'conversation closed');
      },
      function () { use('ladder'); assert(S.scene === 'lamp', 'up in the lamp room'); },
      function () { use('lamp', 'matches'); assert(!S.flags.lampLit, 'dry lamp must refuse a match'); },
      function () { use('lamp', 'oilcan'); assert(S.flags.lampFilled, 'lamp filled'); },
      function () { use('lamp', 'matches'); assert(S.flags.lampLit, 'lamp lit'); },
      function () { use('lens', 'cloth'); assert(S.flags.lensClean, 'lens cleaned'); },
      function () { use('stairs'); assert(S.scene === 'cottage', 'down again'); use('door'); assert(S.scene === 'dock', 'out to the dock'); },
      function () {
        use('bell');
        assert(S.flags.ferryArrived, 'ferry arrived');
        assert(S.mode === 'end', 'ending reached, mode=' + S.mode);
      },
      function () {
        document.title = 'TEST-PASS: ending reached, helped Ranu, all puzzle flags set';
        if (window.console) console.log('TEST-PASS: full solution played through the interaction code');
      }
    ];

    var at = 0;
    function next() {
      if (at >= steps.length) return;
      var step = steps[at++];
      try {
        step();
      } catch (err) {
        fail(err.message);
        return;
      }
      setTimeout(next, 70);
    }
    setTimeout(next, 250);
  }
})();
