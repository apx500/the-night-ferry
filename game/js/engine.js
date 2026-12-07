// The Night Ferry — engine.js
// The point-and-click engine: Sinta walks to where you click (and to a hotspot's
// stand point before using it), hotspots answer clicks, right-clicks and selected
// inventory items, dialogue and Pak Ranu's menu render above the inventory strip,
// and the strip itself — item slots, selection, and the story's current objective —
// is drawn along the bottom. Everything is painted on the one canvas so a
// screenshot of the game shows the whole game.

var NFEngine = (function () {
  'use strict';

  var W = 1280;
  var SCENE_H = 600;   // scene above, inventory strip below
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  /** A fresh set of story flags: everything the world remembers. */
  function freshFlags() {
    return {
      metRanu: false, askedLamp: false, askedMatches: false,
      tookKey: false, cupboardUnlocked: false, cupboardOpen: false, tookOil: false,
      tookWood: false, stoveLit: false, kettleReady: false, teaTaken: false,
      helpedRanu: false, gaveMatches: false,
      tookCloth: false, lampFilled: false, lampLit: false, lensClean: false,
      bellSwung: 0, ferryArrived: false
    };
  }

  /** The whole game state. */
  var S = {
    mode: 'title',           // 'title' | 'play' | 'end'
    scene: 'cottage',
    inv: [],                 // item ids, in pickup order
    sel: null,               // selected inventory item id, or null
    flags: freshFlags(),
    player: { x: 640, y: 545, tx: 640, ty: 545, facing: 1, phase: 0, moving: false },
    pending: null,           // { hs, item } to run when Sinta arrives
    dialogue: null,          // { lines, idx, after, menu, menuActive }
    hover: null,             // hotspot under the mouse
    mouse: { x: 0, y: 0 },
    staging: false,          // screenshot mode: label every hotspot
    ending: null,            // { title, body, credit } when mode is 'end'
    clock: 0                 // last frame time, the game's one clock
  };

  // ------------------------------------------------------------- game API

  function has(id) { return S.inv.indexOf(id) >= 0; }

  function give(id) { if (!has(id)) S.inv.push(id); }

  function takeItem(id) {
    var i = S.inv.indexOf(id);
    if (i >= 0) S.inv.splice(i, 1);
    if (S.sel === id) S.sel = null;
  }

  function stopWalking() {
    S.pending = null;
    S.player.moving = false;
    S.player.tx = S.player.x;
    S.player.ty = S.player.y;
  }

  /** Show dialogue lines ([who, text] pairs); run `after` when the player clicks through. */
  function say(lines, after) {
    stopWalking();
    if (!lines || lines.length === 0) {
      if (after) after();
      return;
    }
    S.dialogue = { lines: lines, idx: 0, after: after || null, menu: null, menuActive: false };
  }

  /** Show intro lines, then a menu of options the player picks with the mouse. */
  function menu(lines, options) {
    stopWalking();
    S.dialogue = { lines: lines, idx: 0, after: null, menu: options, menuActive: false };
  }

  /** Close the current dialogue and run its continuation, if any. */
  function closeDialogue() {
    var d = S.dialogue;
    S.dialogue = null;
    if (d && d.after) d.after();
  }

  function gotoScene(id, x, y) {
    S.scene = id;
    S.player.x = x; S.player.y = y;
    S.player.tx = x; S.player.ty = y;
    S.player.moving = false;
    S.pending = null;
    S.hover = null;
  }

  function finishGame() {
    S.flags.ferryArrived = true;
    NFAudio.play('chime');
    if (S.flags.helpedRanu) {
      say([
        ['Ranu', 'There she comes, Sinta! Out of the murk, pretty as a painting. You brought her home, child — stove, lamp and all.'],
        ['Sinta', 'We brought her home, Pak. Go on down to the dock — they will want to see the old keeper meet the ferry.']
      ], showEnding);
    } else {
      say([
        ['Sinta', 'There she comes — out of the murk with every light burning. We did it. Lamp, lens and bell.']
      ], showEnding);
    }
  }

  function showEnding() {
    S.ending = NFStory.endingText(S);
    S.mode = 'end';
  }

  function resetGame() {
    S.flags = freshFlags();
    S.inv = [];
    S.sel = null;
    S.dialogue = null;
    S.ending = null;
    S.scene = 'cottage';
    S.player.x = 640; S.player.y = 545;
    S.player.tx = 640; S.player.ty = 545;
    S.player.moving = false;
    S.mode = 'play';
    say(NFStory.openingLines());
  }

  /** The API the story and scenes drive the game through. */
  var G = {
    say: say,
    menu: menu,
    give: give,
    takeItem: takeItem,
    has: has,
    gotoScene: gotoScene,
    finishGame: finishGame,
    sound: function (name) { NFAudio.play(name); },
    now: function () { return S.clock; }
  };

  // ------------------------------------------------------------- movement

  function scaleFor(y) { return 0.78 + ((y - 440) / 220) * 0.30; }

  function walkTo(x, y, pending) {
    var scene = NFScenes.SCENES[S.scene];
    var band = scene.walkBand;
    S.player.tx = Math.max(36, Math.min(W - 36, x));
    S.player.ty = Math.max(band.minY, Math.min(band.maxY, y));
    S.pending = pending || null;
  }

  function update(dt) {
    var p = S.player;
    p.phase += dt * (p.moving ? 11 : 1.6);
    if (S.mode !== 'play' || S.dialogue) { p.moving = false; return; }
    var dx = p.tx - p.x;
    var dy = p.ty - p.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 7) {
      p.x = p.tx; p.y = p.ty;
      if (p.moving && S.pending) {
        var job = S.pending;
        S.pending = null;
        p.moving = false;
        job.hs.interact(S, G, job.item);
        if (S.sel === job.item) S.sel = null;
      }
      p.moving = false;
      return;
    }
    p.moving = true;
    if (Math.abs(dx) > 4) p.facing = dx > 0 ? 1 : -1;
    var speed = 265 * (dt / 1000);
    var step = Math.min(speed, dist);
    p.x += (dx / dist) * step;
    p.y += (dy / dist) * step;
  }

  // ------------------------------------------------------------- input

  function toLogical(evt) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - r.left) * (W / r.width),
      y: (evt.clientY - r.top) * (720 / r.height)
    };
  }

  var SLOT = { x: 24, y: 610, w: 96, h: 96, gap: 104 };

  function slotAt(x, y) {
    if (y < SLOT.y || y > SLOT.y + SLOT.h) return -1;
    for (var i = 0; i < S.inv.length; i++) {
      var sx = SLOT.x + i * SLOT.gap;
      if (x >= sx && x <= sx + SLOT.w) return i;
    }
    return -1;
  }

  /** The menu option rows of the open dialogue, as hit boxes, when the menu is showing. */
  function menuRows() {
    var d = S.dialogue;
    if (!d || !d.menuActive) return [];
    var line = d.lines[d.idx];
    var lines = wrapLines(line[1], 1136, '23px Georgia');
    var textBottom = dialogueTop() + (line[0] ? 68 : 44) + (lines.length - 1) * 29;
    var rows = [];
    for (var i = 0; i < d.menu.length; i++) {
      rows.push({ x: 62, y: textBottom + 18 + i * 36, w: 1156, h: 33, idx: i });
    }
    return rows;
  }

  /** The dialogue box hugs its content: one line takes a low box, a menu a tall one. */
  function dialogueTop() {
    var d = S.dialogue;
    if (!d) return 448;
    var line = d.lines[d.idx];
    var n = wrapLines(line[1], 1136, '23px Georgia').length;
    var h = (line[0] ? 68 : 44) + (n - 1) * 29 + 36;
    if (d.menu) h += d.menu.length * 36 + 18;
    return 596 - h;
  }

  function onClick(x, y) {
    NFAudio.unlock();
    if (S.mode === 'title') { resetGame(); return; }
    if (S.mode === 'end') {
      if (x >= 528 && x <= 752 && y >= 512 && y <= 560) resetGame();
      return;
    }
    var d = S.dialogue;
    if (d) {
      if (d.menuActive) {
        var rows = menuRows();
        for (var i = 0; i < rows.length; i++) {
          if (x >= rows[i].x && x <= rows[i].x + rows[i].w && y >= rows[i].y && y <= rows[i].y + rows[i].h) {
            var opt = d.menu[rows[i].idx];
            S.dialogue = null;
            opt.run();
            return;
          }
        }
        return; // while a menu is up, only its options answer
      }
      if (d.idx < d.lines.length - 1) { d.idx++; return; }
      if (d.menu) { d.menuActive = true; return; }
      closeDialogue();
      return;
    }
    if (y >= SCENE_H) {
      var slot = slotAt(x, y);
      if (slot >= 0) {
        var id = S.inv[slot];
        S.sel = S.sel === id ? null : id;
        NFAudio.play('pickup');
      } else {
        S.sel = null;
      }
      return;
    }
    var scene = NFScenes.SCENES[S.scene];
    var hs = NFScenes.hotspotAt(scene, x, y);
    if (hs) {
      var item = S.sel;
      if (!hs.stand) {
        hs.interact(S, G, item);
        if (S.sel === item && item) S.sel = null;
      } else {
        walkTo(hs.stand[0], hs.stand[1], { hs: hs, item: item });
      }
    } else {
      walkTo(x, y, null);
    }
  }

  function onRightClick(x, y) {
    if (S.mode !== 'play' || S.dialogue) return;
    if (S.sel) { S.sel = null; return; }
    if (y >= SCENE_H) return;
    var scene = NFScenes.SCENES[S.scene];
    var hs = NFScenes.hotspotAt(scene, x, y);
    if (!hs) return;
    stopWalking();
    if (typeof hs.look === 'function') hs.look(S, G);
    else say([['Sinta', hs.look]]);
  }

  canvas.addEventListener('mousedown', function (evt) {
    var p = toLogical(evt);
    if (evt.button === 2) { onRightClick(p.x, p.y); return; }
    if (evt.button === 0) onClick(p.x, p.y);
  });
  canvas.addEventListener('contextmenu', function (evt) { evt.preventDefault(); });
  canvas.addEventListener('mousemove', function (evt) {
    var p = toLogical(evt);
    S.mouse = p;
    if (S.mode === 'play' && !S.dialogue && p.y < SCENE_H) {
      S.hover = NFScenes.hotspotAt(NFScenes.SCENES[S.scene], p.x, p.y);
    } else {
      S.hover = null;
    }
    canvas.style.cursor = S.sel ? 'copy' : S.hover ? 'pointer' : 'default';
  });
  window.addEventListener('keydown', function (evt) {
    if (evt.key === 'Escape') {
      if (S.sel) S.sel = null;
      else if (S.dialogue && !S.dialogue.menuActive) closeDialogue();
      return;
    }
    if (S.mode !== 'play' || S.dialogue) return;
    var p = S.player;
    if (evt.key === 'ArrowLeft' || evt.key === 'a' || evt.key === 'A') walkTo(p.x - 170, p.y, null);
    if (evt.key === 'ArrowRight' || evt.key === 'd' || evt.key === 'D') walkTo(p.x + 170, p.y, null);
  });

  // ------------------------------------------------------------- drawing helpers

  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    var words = String(text).split(' ');
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var trial = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(trial).width > maxWidth && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = trial;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function pill(x, y, text, fill, colour) {
    ctx.font = '600 16px Georgia';
    var w = ctx.measureText(text).width + 22;
    ctx.fillStyle = fill;
    NFArt.roundRect(ctx, x, y, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = colour;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 11, y + 18);
    return w;
  }

  // ------------------------------------------------------------- drawing

  function drawHotspotMarks(t) {
    var scene = NFScenes.SCENES[S.scene];
    if (S.staging) {
      for (var i = 0; i < scene.hotspots.length; i++) {
        var hs = scene.hotspots[i];
        if (!hs.stand) continue; // look-outs get no box: they would fence off half the scene
        var r = hs.rect;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,196,92,0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        NFArt.roundRect(ctx, r[0], r[1], r[2], r[3], 8);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        pill(r[0] + 4, Math.max(4, r[1] - 30), NFScenes.hotspotName(hs, S), 'rgba(10,14,26,0.85)', '#ffd98c');
      }
    }
    if (S.hover && !S.dialogue) {
      var h = S.hover;
      var hr = h.rect;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,214,120,' + (0.55 + Math.sin(t / 180) * 0.25) + ')';
      ctx.lineWidth = 2.5;
      NFArt.roundRect(ctx, hr[0], hr[1], hr[2], hr[3], 8);
      ctx.stroke();
      ctx.restore();
      var label = NFScenes.hotspotName(h, S);
      if (S.sel) label = 'Use ' + NFScenes.ITEMS[S.sel].name + ' with ' + label;
      var lx = Math.min(W - 260, S.mouse.x + 18);
      var ly = Math.max(6, S.mouse.y - 36);
      pill(lx, ly, label, 'rgba(10,14,26,0.88)', '#ffe9b0');
    } else if (S.sel && !S.dialogue) {
      pill(Math.min(W - 260, S.mouse.x + 18), Math.max(6, S.mouse.y - 36),
        NFScenes.ITEMS[S.sel].name, 'rgba(10,14,26,0.88)', '#ffd98c');
    }
  }

  function drawDialogue() {
    var d = S.dialogue;
    if (!d) return;
    var line = d.lines[d.idx];
    var top = dialogueTop();
    ctx.fillStyle = 'rgba(8,11,22,0.92)';
    NFArt.roundRect(ctx, 24, top, W - 48, 596 - top, 12);
    ctx.fill();
    ctx.strokeStyle = '#3d4f78';
    ctx.lineWidth = 2;
    NFArt.roundRect(ctx, 24, top, W - 48, 596 - top, 12);
    ctx.stroke();
    var who = line[0];
    var text = line[1];
    if (who) {
      ctx.font = '700 19px Georgia';
      ctx.fillStyle = who === 'Ranu' ? '#a8c6fa' : '#ffd9a0';
      ctx.textAlign = 'left';
      ctx.fillText(who, 52, top + 34);
    }
    ctx.font = '23px Georgia';
    ctx.fillStyle = '#eef2fa';
    var lines = wrapLines(text, 1136, '23px Georgia');
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 52, top + (who ? 68 : 44) + i * 29);
    }
    if (d.menuActive) {
      var rows = menuRows();
      ctx.font = '600 20px Georgia';
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        var hot = S.mouse.x >= r.x && S.mouse.x <= r.x + r.w && S.mouse.y >= r.y && S.mouse.y <= r.y + r.h;
        ctx.fillStyle = hot ? 'rgba(255,196,92,0.16)' : 'rgba(255,255,255,0.04)';
        NFArt.roundRect(ctx, r.x, r.y, r.w, r.h, 7);
        ctx.fill();
        ctx.fillStyle = hot ? '#ffd98c' : '#cfdaea';
        ctx.fillText('› ' + d.menu[r.idx].label, r.x + 14, r.y + 22);
      }
    } else {
      ctx.font = '15px Georgia';
      ctx.fillStyle = '#7e90ad';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▼', W - 52, 584);
      ctx.textAlign = 'left';
    }
  }

  function drawInventory() {
    var g = ctx.createLinearGradient(0, SCENE_H, 0, 720);
    g.addColorStop(0, '#241708');
    g.addColorStop(1, '#170e04');
    ctx.fillStyle = g;
    ctx.fillRect(0, SCENE_H, W, 120);
    ctx.fillStyle = '#0f0903';
    ctx.fillRect(0, SCENE_H, W, 4);
    for (var i = 0; i < 8; i++) {
      var sx = SLOT.x + i * SLOT.gap;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      NFArt.roundRect(ctx, sx, SLOT.y, SLOT.w, SLOT.h, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(200,160,90,0.25)';
      ctx.lineWidth = 1.5;
      NFArt.roundRect(ctx, sx, SLOT.y, SLOT.w, SLOT.h, 10);
      ctx.stroke();
    }
    for (var j = 0; j < S.inv.length; j++) {
      var id = S.inv[j];
      var cx = SLOT.x + j * SLOT.gap + SLOT.w / 2;
      NFArt.drawItemIcon(ctx, id, cx, SLOT.y + 40, 58);
      ctx.font = '12.5px Georgia';
      ctx.fillStyle = '#d8c9a8';
      ctx.textAlign = 'center';
      ctx.fillText(NFScenes.ITEMS[id].name, cx, SLOT.y + 86);
      ctx.textAlign = 'left';
      if (S.sel === id) {
        ctx.strokeStyle = '#ffc45c';
        ctx.lineWidth = 3;
        NFArt.roundRect(ctx, SLOT.x + j * SLOT.gap - 2, SLOT.y - 2, SLOT.w + 4, SLOT.h + 4, 11);
        ctx.stroke();
      }
    }
    // the story's current ask, right of the slots
    ctx.font = 'italic 16.5px Georgia';
    ctx.fillStyle = '#b9c6da';
    var note = S.sel
      ? NFScenes.ITEMS[S.sel].name + ' in hand — click a hotspot to use it, Esc to put it back.'
      : NFStory.objectiveText(S);
    var noteLines = wrapLines(note, 378, 'italic 16.5px Georgia');
    for (var n = 0; n < noteLines.length && n < 4; n++) {
      ctx.fillText(noteLines[n], 872, 644 + n * 22);
    }
    ctx.font = '12px Georgia';
    ctx.fillStyle = '#66788f';
    ctx.fillText('Click: walk / use · Right-click: look · Esc: put back', 872, 706);
  }

  function drawTitle(t) {
    var fake = { flags: freshFlags(), inv: [] };
    NFArt.paintScene(ctx, 'dock', fake, t);
    NFArt.paintSinta(ctx, 716, 560, 1.02, -1, t / 300, false);
    ctx.fillStyle = 'rgba(4,6,14,0.52)';
    ctx.fillRect(0, 0, W, 720);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98c';
    ctx.font = 'italic 24px Georgia';
    ctx.fillText('P e l a n g i   B a y   p r e s e n t s', W / 2, 168);
    ctx.font = '700 76px Georgia';
    ctx.fillStyle = '#f4e7c8';
    ctx.fillText('The Night Ferry', W / 2, 252);
    ctx.font = '21px Georgia';
    ctx.fillStyle = '#c8d4ea';
    ctx.fillText('A point and click tale. The lamp is dark, the fog is coming,', W / 2, 306);
    ctx.fillText('and the last ferry of the season is feeling her way home.', W / 2, 334);
    ctx.font = '600 22px Georgia';
    ctx.fillStyle = 'rgba(255,217,140,' + (0.65 + Math.sin(t / 420) * 0.35) + ')';
    ctx.fillText('— Click to begin —', W / 2, 428);
    ctx.font = '15.5px Georgia';
    ctx.fillStyle = '#8fa2bd';
    ctx.fillText('Click to walk and use · right-click to look · the old keeper remembers what you do', W / 2, 690);
    ctx.textAlign = 'left';
  }

  function drawEnding() {
    NFArt.paintScene(ctx, S.scene === 'lamp' ? 'dock' : S.scene, S, S.clock);
    NFArt.paintSinta(ctx, S.player.x, S.player.y, scaleFor(S.player.y), 1, 0, false);
    ctx.fillStyle = 'rgba(4,6,14,0.66)';
    ctx.fillRect(0, 0, W, 720);
    var e = S.ending;
    ctx.fillStyle = 'rgba(10,15,28,0.94)';
    NFArt.roundRect(ctx, 220, 120, 840, 472, 16);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    NFArt.roundRect(ctx, 220, 120, 840, 472, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 44px Georgia';
    ctx.fillText(e.title, W / 2, 196);
    ctx.font = '20px Georgia';
    ctx.fillStyle = '#e8eef6';
    var paras = e.body.split('\n\n');
    var y = 248;
    for (var i = 0; i < paras.length; i++) {
      var lines = wrapLines(paras[i], 736, '20px Georgia');
      for (var j = 0; j < lines.length; j++) {
        ctx.fillText(lines[j], W / 2, y);
        y += 29;
      }
      y += 14;
    }
    ctx.font = 'italic 15.5px Georgia';
    ctx.fillStyle = '#93a4bb';
    ctx.fillText(e.credit, W / 2, y + 6);
    ctx.fillStyle = '#c9a227';
    NFArt.roundRect(ctx, 528, 512, 224, 48, 10);
    ctx.fill();
    ctx.fillStyle = '#241a04';
    ctx.font = '700 19px Georgia';
    ctx.fillText('Play again', W / 2, 543);
    ctx.textAlign = 'left';
  }

  function render(t) {
    ctx.clearRect(0, 0, W, 720);
    if (S.mode === 'title') { drawTitle(t); return; }
    if (S.mode === 'end') { drawEnding(); drawInventory(); return; }
    NFArt.paintScene(ctx, S.scene, S, t);
    var p = S.player;
    NFArt.paintSinta(ctx, p.x, p.y, scaleFor(p.y), p.facing, p.phase, p.moving);
    drawHotspotMarks(t);
    drawDialogue();
    drawInventory();
  }

  // ------------------------------------------------------------- main loop

  var last = 0;
  function frame(t) {
    S.clock = t;
    var dt = Math.min(50, last ? t - last : 16);
    last = t;
    update(dt);
    render(t);
    requestAnimationFrame(frame);
  }

  function start() {
    requestAnimationFrame(frame);
  }

  // --------------------------------------- staging and self-test hooks
  // Used by main.js for the screenshot presets and the scripted solution run:
  // they drive the same interaction functions a player's clicks reach.

  /** Use a hotspot of the current scene by id, arriving at its stand point at once. */
  function interactHotspot(id, item) {
    var scene = NFScenes.SCENES[S.scene];
    for (var i = 0; i < scene.hotspots.length; i++) {
      var hs = scene.hotspots[i];
      if (hs.id === id) {
        if (hs.stand) { S.player.x = hs.stand[0]; S.player.y = hs.stand[1]; }
        hs.interact(S, G, item || null);
        return true;
      }
    }
    return false;
  }

  /** Advance the open dialogue exactly as a click does (never picks a menu option). */
  function advanceDialogue() {
    var d = S.dialogue;
    if (!d) return;
    if (d.menuActive) return;
    if (d.idx < d.lines.length - 1) { d.idx++; return; }
    if (d.menu) { d.menuActive = true; return; }
    closeDialogue();
  }

  /** Choose an option of the open dialogue menu by its label. */
  function pickMenuOption(label) {
    var d = S.dialogue;
    if (!d || !d.menuActive) return false;
    for (var i = 0; i < d.menu.length; i++) {
      if (d.menu[i].label === label) {
        var opt = d.menu[i];
        S.dialogue = null;
        opt.run();
        return true;
      }
    }
    return false;
  }

  return {
    game: G,
    state: S,
    start: start,
    resetGame: resetGame,
    interactHotspot: interactHotspot,
    advanceDialogue: advanceDialogue,
    pickMenuOption: pickMenuOption
  };
})();
