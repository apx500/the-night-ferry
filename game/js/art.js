// The Night Ferry — art.js
// Everything the player sees is painted here with canvas 2D: the keeper's cottage,
// the foggy dock and the lamp room, Sinta herself, Pak Ranu, and the inventory item
// icons. No image files exist; the look is layered gradients, soft shapes and a
// little grain in a dusk-and-lamplight palette — deep indigo night, warm amber
// lamplight, teal water, worn wood.

var NFArt = (function () {
  'use strict';

  var W = 1280;        // logical canvas width
  var SCENE_H = 600;   // the painted scene fills the top 600 of 720

  /** A tiny deterministic random, so painted stars and fog stay put between frames. */
  function rnd(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  /** Fill a rounded rectangle path (caller sets the fill style). */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** A soft radial pool of light. */
  function glow(ctx, x, y, r, colour, alpha) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }

  /** Vertical gradient helper. */
  function vgrad(ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  /** Film grain + vignette over a finished scene, for a painted feel. */
  function finish(ctx, t) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#000';
    for (var i = 0; i < 130; i++) {
      var x = rnd(i * 3 + Math.floor(t / 900)) * W;
      var y = rnd(i * 7 + Math.floor(t / 900)) * SCENE_H;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
    var v = ctx.createRadialGradient(W / 2, SCENE_H / 2, SCENE_H * 0.45, W / 2, SCENE_H / 2, W * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(2,4,10,0.42)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, SCENE_H);
  }

  /** Horizontal wood planks between two y values. */
  function planks(ctx, x, y, w, h, base, dark) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    var rows = Math.max(2, Math.round(h / 46));
    for (var i = 0; i <= rows; i++) {
      var yy = y + (h / rows) * i;
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + w, yy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    for (var j = 0; j < 26; j++) {
      var gx = x + rnd(j * 13 + x) * w;
      ctx.beginPath();
      ctx.moveTo(gx, y + rnd(j * 29) * h);
      ctx.lineTo(gx + 26 + rnd(j * 7) * 40, y + rnd(j * 29) * h);
      ctx.stroke();
    }
  }

  // ---------------------------------------------------------------- the cottage

  function paintCottage(ctx, S, t) {
    var F = S.flags;
    // walls and floor
    ctx.fillStyle = vgrad(ctx, 0, SCENE_H, [[0, '#4a3220'], [0.72, '#5a3d24'], [1, '#3c2716']]);
    ctx.fillRect(0, 0, W, SCENE_H);
    planks(ctx, 0, 428, W, 172, '#6b4a2a', '#4c3018');
    // ceiling beams
    ctx.fillStyle = '#2e1d0f';
    ctx.fillRect(0, 0, W, 26);
    ctx.fillRect(300, 0, 26, 120);
    ctx.fillRect(940, 0, 26, 120);
    // window with the night outside
    ctx.fillStyle = '#101c38';
    roundRect(ctx, 292, 158, 132, 142, 8);
    ctx.fill();
    ctx.fillStyle = '#e9eef7';
    ctx.beginPath(); ctx.arc(388, 196, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#101c38';
    ctx.beginPath(); ctx.arc(378, 190, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c1c0d';
    ctx.lineWidth = 8;
    roundRect(ctx, 292, 158, 132, 142, 8);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(358, 160); ctx.lineTo(358, 298); ctx.stroke();
    // ladder to the lamp room, far left
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(48, 470); ctx.lineTo(66, 150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(118, 470); ctx.lineTo(128, 150); ctx.stroke();
    ctx.lineWidth = 6;
    for (var r = 0; r < 7; r++) {
      var ly = 440 - r * 44;
      ctx.beginPath(); ctx.moveTo(52 + r * 1.4, ly); ctx.lineTo(120 + r * 1.2, ly); ctx.stroke();
    }
    ctx.fillStyle = '#241505';
    ctx.fillRect(30, 118, 130, 26);
    // stove with its kettle
    ctx.fillStyle = '#1d1d22';
    roundRect(ctx, 168, 300, 168, 172, 10);
    ctx.fill();
    ctx.fillStyle = '#26262e';
    ctx.fillRect(228, 178, 42, 128);
    ctx.fillStyle = '#101014';
    roundRect(ctx, 196, 356, 112, 88, 8);
    ctx.fill();
    if (F.stoveLit) {
      var fl = 0.75 + Math.sin(t / 90) * 0.15 + Math.sin(t / 37) * 0.1;
      glow(ctx, 252, 400, 92, '#ff8c2e', 0.5 * fl);
      ctx.fillStyle = 'rgba(255,140,40,' + (0.85 * fl) + ')';
      ctx.beginPath(); ctx.ellipse(252, 414, 26, 16 + Math.sin(t / 80) * 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,90,' + (0.9 * fl) + ')';
      ctx.beginPath(); ctx.ellipse(252, 420, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,110,40,0.5)';
      ctx.beginPath(); ctx.ellipse(252, 424, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    // kettle on the stove top
    ctx.fillStyle = '#7e8894';
    ctx.beginPath(); ctx.ellipse(252, 302, 44, 26, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(208, 300, 88, 10);
    ctx.strokeStyle = '#5c646e';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(252, 292, 26, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.fillStyle = '#7e8894';
    ctx.beginPath(); ctx.moveTo(288, 296); ctx.lineTo(312, 282); ctx.lineTo(314, 294); ctx.lineTo(292, 306); ctx.closePath(); ctx.fill();
    if (F.stoveLit) {
      ctx.strokeStyle = 'rgba(230,238,248,0.55)';
      ctx.lineWidth = 3;
      for (var s = 0; s < 3; s++) {
        var sx = 306 + Math.sin(t / 300 + s * 2.1) * 5;
        var sy = 268 - ((t / 14 + s * 22) % 52);
        ctx.beginPath(); ctx.moveTo(sx, sy + 16); ctx.quadraticCurveTo(sx + 5, sy + 8, sx, sy); ctx.stroke();
      }
    }
    // cupboard, centre-left; doors swing when it stands open
    ctx.fillStyle = '#54381d';
    roundRect(ctx, 436, 200, 188, 226, 6);
    ctx.fill();
    ctx.fillStyle = '#664626';
    roundRect(ctx, 448, 212, 164, 202, 4);
    ctx.fill();
    if (F.cupboardOpen) {
      ctx.fillStyle = '#1c1106';
      ctx.fillRect(452, 216, 156, 194);
      ctx.strokeStyle = '#3a2410';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(452, 313); ctx.lineTo(608, 313); ctx.stroke();
      if (!F.tookOil) drawItemIcon(ctx, 'oilcan', 530, 268, 62);
      ctx.save();
      ctx.fillStyle = '#5d3f20';
      ctx.translate(452, 216); ctx.rotate(-0.5); ctx.fillRect(0, 0, 74, 194); ctx.restore();
      ctx.save();
      ctx.translate(608, 216); ctx.rotate(0.5); ctx.fillRect(-74, 0, 74, 194); ctx.restore();
    } else {
      ctx.strokeStyle = '#3a2410';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(530, 214); ctx.lineTo(530, 412); ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.arc(516, 316, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(544, 316, 6, 0, Math.PI * 2); ctx.fill();
      if (F.cupboardUnlocked) {
        ctx.fillStyle = '#8a6d1f';
        ctx.fillRect(522, 330, 16, 10);
      }
    }
    // a small table with a candle, middle of the room
    ctx.fillStyle = '#4c3016';
    ctx.fillRect(648, 402, 130, 12);
    ctx.fillRect(664, 414, 12, 62);
    ctx.fillRect(750, 414, 12, 62);
    ctx.fillStyle = '#e8ddc4';
    ctx.fillRect(704, 372, 12, 30);
    var cf = 0.8 + Math.sin(t / 120) * 0.2;
    glow(ctx, 710, 360, 54, '#ffb347', 0.4 * cf);
    ctx.fillStyle = 'rgba(255,180,70,' + (0.95 * cf) + ')';
    ctx.beginPath(); ctx.ellipse(710, 362, 5, 10 + Math.sin(t / 90) * 2, 0, 0, Math.PI * 2); ctx.fill();
    // hanging lamp, unlit iron ring with a warm candle-glass (ambient light)
    ctx.strokeStyle = '#191008';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(880, 26); ctx.lineTo(880, 84); ctx.stroke();
    glow(ctx, 880, 122, 120, '#ffb347', 0.30);
    ctx.fillStyle = '#2a2a30';
    ctx.beginPath(); ctx.ellipse(880, 96, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,196,92,0.9)';
    roundRect(ctx, 862, 96, 36, 44, 10);
    ctx.fill();
    // Pak Ranu's armchair, right of centre
    paintRanuSeated(ctx, 968, 470, t);
    // the door to the dock, far right, and the key hook beside it
    ctx.fillStyle = '#3d2712';
    roundRect(ctx, 1136, 196, 124, 330, 10);
    ctx.fill();
    ctx.fillStyle = '#4c3016';
    roundRect(ctx, 1148, 208, 100, 306, 8);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(1166, 366, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241505';
    ctx.fillRect(1086, 232, 34, 14);
    if (!F.tookKey) drawItemIcon(ctx, 'key', 1103, 276, 56);
    // rug
    ctx.fillStyle = 'rgba(122,44,40,0.55)';
    ctx.beginPath(); ctx.ellipse(620, 548, 250, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(230,180,90,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(620, 548, 210, 25, 0, 0, Math.PI * 2); ctx.stroke();
    finish(ctx, t);
  }

  /** Pak Ranu in his armchair: flat cap, white beard, grey coat, hands on his knees. */
  function paintRanuSeated(ctx, x, y, t) {
    var bob = Math.sin(t / 1400) * 2;
    // armchair
    ctx.fillStyle = '#5e2f28';
    roundRect(ctx, x - 86, y - 148, 172, 160, 26);
    ctx.fill();
    ctx.fillStyle = '#6d382f';
    roundRect(ctx, x - 70, y - 132, 140, 120, 20);
    ctx.fill();
    ctx.fillStyle = '#53291f';
    roundRect(ctx, x - 96, y - 66, 34, 84, 14);
    ctx.fill();
    roundRect(ctx, x + 62, y - 66, 34, 84, 14);
    ctx.fill();
    // legs and boots
    ctx.fillStyle = '#33302e';
    ctx.fillRect(x - 44, y - 40, 26, 44);
    ctx.fillRect(x + 18, y - 40, 26, 44);
    ctx.fillStyle = '#17130f';
    roundRect(ctx, x - 50, y - 2, 36, 12, 5); ctx.fill();
    roundRect(ctx, x + 14, y - 2, 36, 12, 5); ctx.fill();
    // coat torso
    ctx.fillStyle = '#4a4c4e';
    ctx.beginPath();
    ctx.moveTo(x - 52, y - 34);
    ctx.quadraticCurveTo(x - 58, y - 118 + bob, x - 30, y - 132 + bob);
    ctx.lineTo(x + 30, y - 132 + bob);
    ctx.quadraticCurveTo(x + 58, y - 118 + bob, x + 52, y - 34);
    ctx.closePath();
    ctx.fill();
    // arms resting forward
    ctx.strokeStyle = '#434547';
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 46, y - 112 + bob); ctx.quadraticCurveTo(x - 66, y - 70, x - 40, y - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 46, y - 112 + bob); ctx.quadraticCurveTo(x + 66, y - 70, x + 40, y - 40); ctx.stroke();
    ctx.fillStyle = '#c9a186';
    ctx.beginPath(); ctx.arc(x - 40, y - 38, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 40, y - 38, 9, 0, Math.PI * 2); ctx.fill();
    // head, beard and cap
    ctx.fillStyle = '#c9a186';
    ctx.beginPath(); ctx.arc(x, y - 158 + bob, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e6df';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 148 + bob);
    ctx.quadraticCurveTo(x, y - 96 + bob, x + 24, y - 148 + bob);
    ctx.quadraticCurveTo(x + 10, y - 128 + bob, x, y - 130 + bob);
    ctx.quadraticCurveTo(x - 10, y - 128 + bob, x - 24, y - 148 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b3f45';
    ctx.beginPath(); ctx.ellipse(x, y - 182 + bob, 30, 11, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 34, y - 184 + bob, 68, 6);
    ctx.fillStyle = '#241f1c';
    ctx.beginPath(); ctx.arc(x - 10, y - 160 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 10, y - 160 + bob, 2.6, 0, Math.PI * 2); ctx.fill();
  }

  /** Pak Ranu standing (dock finale): same silhouette, upright, leaning on a stick. */
  function paintRanuStanding(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33302e';
    ctx.fillRect(-24, -62, 18, 58);
    ctx.fillRect(8, -62, 18, 58);
    ctx.fillStyle = '#17130f';
    roundRect(ctx, -30, -8, 26, 10, 4); ctx.fill();
    roundRect(ctx, 4, -8, 26, 10, 4); ctx.fill();
    ctx.fillStyle = '#4a4c4e';
    ctx.beginPath();
    ctx.moveTo(-30, -58);
    ctx.quadraticCurveTo(-34, -118, -20, -128);
    ctx.lineTo(22, -128);
    ctx.quadraticCurveTo(36, -118, 30, -58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(38, -96); ctx.lineTo(46, -2); ctx.stroke();
    ctx.strokeStyle = '#434547';
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(24, -118); ctx.quadraticCurveTo(40, -100, 38, -94); ctx.stroke();
    ctx.fillStyle = '#c9a186';
    ctx.beginPath(); ctx.arc(0, -152, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e6df';
    ctx.beginPath();
    ctx.moveTo(-21, -142);
    ctx.quadraticCurveTo(0, -94, 21, -142);
    ctx.quadraticCurveTo(9, -124, 0, -126);
    ctx.quadraticCurveTo(-9, -124, -21, -142);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b3f45';
    ctx.beginPath(); ctx.ellipse(0, -174, 27, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-30, -176, 60, 5);
    ctx.restore();
  }

  // ------------------------------------------------------------------- the dock

  function paintDock(ctx, S, t) {
    var F = S.flags;
    // night sky
    ctx.fillStyle = vgrad(ctx, 0, 200, [[0, '#0a1128'], [1, '#1d2c52']]);
    ctx.fillRect(0, 0, W, 200);
    ctx.fillStyle = '#dfe8f8';
    for (var i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.25 + rnd(i * 3) * 0.5;
      ctx.fillRect(rnd(i * 11) * W, rnd(i * 17) * 150, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(1120, 74, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16244a';
    ctx.beginPath(); ctx.arc(1104, 64, 27, 0, Math.PI * 2); ctx.fill();
    // the lighthouse tower, far left, and its beam when the lamp is lit
    ctx.fillStyle = '#0d1526';
    ctx.beginPath();
    ctx.moveTo(28, 470); ctx.lineTo(58, 120); ctx.lineTo(148, 120); ctx.lineTo(178, 470); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#131f3a';
    ctx.fillRect(48, 84, 110, 40);
    if (F.lampLit) {
      var sweep = Math.sin(t / 2600) * 0.35;
      var strength = F.lensClean ? 0.30 : 0.13;
      ctx.save();
      ctx.translate(103, 100);
      ctx.rotate(0.5 + sweep);
      var bg = ctx.createLinearGradient(0, 0, 620, 0);
      bg.addColorStop(0, 'rgba(255,214,120,' + strength + ')');
      bg.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(620, -64); ctx.lineTo(620, 52); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
      ctx.restore();
      glow(ctx, 103, 100, 60, '#ffd678', F.lensClean ? 0.75 : 0.4);
      ctx.fillStyle = '#ffd678';
      ctx.fillRect(84, 90, 38, 22);
    } else {
      ctx.fillStyle = '#0a0f1e';
      ctx.fillRect(84, 90, 38, 22);
    }
    // sea
    ctx.fillStyle = vgrad(ctx, 180, 480, [[0, '#16324a'], [0.5, '#123043'], [1, '#0c2233']]);
    ctx.fillRect(0, 180, W, 300);
    ctx.strokeStyle = 'rgba(190,220,255,0.13)';
    ctx.lineWidth = 2;
    for (var wv = 0; wv < 22; wv++) {
      var wy = 200 + rnd(wv * 7) * 250;
      var wx = rnd(wv * 13) * W + Math.sin(t / 900 + wv) * 8;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 30 + rnd(wv * 3) * 60, wy); ctx.stroke();
    }
    // moon glitter path
    ctx.fillStyle = 'rgba(230,238,250,0.10)';
    for (var gl = 0; gl < 16; gl++) {
      var gy = 196 + gl * 17;
      ctx.fillRect(1090 - gl * 3 + Math.sin(t / 700 + gl) * 6, gy, 44 + rnd(gl * 5) * 40, 3);
    }
    paintFerry(ctx, S, t);
    // drifting fog banks
    for (var f = 0; f < 6; f++) {
      var fx = ((rnd(f * 31) * 1500 + t * (0.008 + f * 0.002)) % 1500) - 160;
      var fy = 210 + f * 38 + Math.sin(t / 1500 + f) * 6;
      ctx.fillStyle = 'rgba(200,214,235,' + (0.05 + (f % 3) * 0.02) + ')';
      ctx.beginPath(); ctx.ellipse(fx, fy, 210, 26, 0, 0, Math.PI * 2); ctx.fill();
    }
    // dock planks in the foreground
    ctx.fillStyle = '#54381d';
    ctx.fillRect(0, 472, W, 128);
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 3;
    for (var p = 0; p < 9; p++) {
      ctx.beginPath(); ctx.moveTo(0, 486 + p * 15); ctx.lineTo(W, 486 + p * 15); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (var v = 0; v < 12; v++) {
      ctx.beginPath(); ctx.moveTo(60 + v * 108, 472); ctx.lineTo(46 + v * 108, 600); ctx.stroke();
    }
    ctx.fillStyle = '#2e1d0f';
    ctx.fillRect(0, 464, W, 10);
    // crate with firewood, left of centre
    ctx.fillStyle = '#6b4a2a';
    roundRect(ctx, 196, 392, 168, 108, 4);
    ctx.fill();
    ctx.strokeStyle = '#4c3018';
    ctx.lineWidth = 5;
    roundRect(ctx, 196, 392, 168, 108, 4);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(196, 446); ctx.lineTo(364, 446); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(196, 392); ctx.lineTo(364, 500); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(364, 392); ctx.lineTo(196, 500); ctx.stroke();
    if (!F.tookWood) {
      for (var lg = 0; lg < 3; lg++) drawLog(ctx, 232 + lg * 42, 388 - (lg % 2) * 8, 44);
    }
    // post with the cloth draped over its crossbar
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(528, 316, 18, 190);
    ctx.fillRect(478, 300, 118, 14);
    if (!F.tookCloth) {
      ctx.fillStyle = '#aebfd2';
      ctx.beginPath();
      ctx.moveTo(492, 306);
      ctx.quadraticCurveTo(520, 296, 548, 306);
      ctx.lineTo(552, 366);
      ctx.quadraticCurveTo(520, 356, 494, 368);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7e93ad';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(500, 322); ctx.lineTo(544, 320); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(502, 342); ctx.lineTo(546, 340); ctx.stroke();
    }
    // the fog bell on its frame, right of centre
    ctx.fillStyle = '#33200e';
    ctx.fillRect(972, 252, 20, 254);
    ctx.fillRect(1112, 252, 20, 254);
    ctx.fillRect(952, 232, 200, 22);
    ctx.fillStyle = '#8a6d1f';
    ctx.fillRect(1038, 254, 28, 16);
    var swing = F.bellSwung ? Math.sin(t / 160) * Math.max(0, 1 - (t - F.bellSwung) / 2600) * 0.16 : 0;
    ctx.save();
    ctx.translate(1052, 268);
    ctx.rotate(swing);
    ctx.fillStyle = '#b08a2e';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.quadraticCurveTo(-30, 44, -38, 74);
    ctx.lineTo(38, 74);
    ctx.quadraticCurveTo(30, 44, 13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6d1f';
    ctx.fillRect(-44, 74, 88, 10);
    ctx.fillStyle = '#5e4a14';
    ctx.beginPath(); ctx.arc(0, 92, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(30, 60); ctx.quadraticCurveTo(44, 110, 34, 168); ctx.stroke();
    ctx.restore();
    // path signpost to the cottage, far right
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(1216, 330, 12, 120);
    ctx.fillStyle = '#54381d';
    ctx.beginPath();
    ctx.moveTo(1168, 336); ctx.lineTo(1240, 336); ctx.lineTo(1252, 350); ctx.lineTo(1240, 364); ctx.lineTo(1168, 364); ctx.closePath();
    ctx.fill();
    if (F.ferryArrived && F.helpedRanu) paintRanuStanding(ctx, 880, 556, 0.92);
    finish(ctx, t);
  }

  /** One firewood log, end grain showing. */
  function drawLog(ctx, x, y, len) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#7a5a34';
    roundRect(ctx, -len / 2, -9, len, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#c8a878';
    ctx.beginPath(); ctx.ellipse(len / 2 - 2, 0, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9a7a4c';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(len / 2 - 2, 0, 3, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /** The night ferry: a distant smudge of light, or arrived alongside with lit windows. */
  function paintFerry(ctx, S, t) {
    var F = S.flags;
    var bob = Math.sin(t / 1100) * 3;
    if (F.ferryArrived) {
      var x = 392, y = 340 + bob;
      ctx.fillStyle = 'rgba(6,10,20,0.35)';
      ctx.beginPath(); ctx.ellipse(x + 90, 452, 190, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10151f';
      ctx.beginPath();
      ctx.moveTo(x - 130, y + 44); ctx.lineTo(x + 300, y + 44); ctx.lineTo(x + 262, y + 82); ctx.lineTo(x - 84, y + 82); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1a2334';
      ctx.fillRect(x - 96, y - 6, 330, 52);
      ctx.fillRect(x + 30, y - 44, 150, 40);
      ctx.fillStyle = '#0d1220';
      ctx.fillRect(x + 196, y - 58, 20, 56);
      ctx.fillStyle = 'rgba(210,220,235,0.20)';
      ctx.beginPath(); ctx.ellipse(x + 206, y - 76, 16, 10 + Math.sin(t / 500) * 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffca6a';
      for (var i = 0; i < 8; i++) ctx.fillRect(x - 78 + i * 38, y + 8, 18, 14);
      for (var j = 0; j < 4; j++) ctx.fillRect(x + 44 + j * 34, y - 32, 15, 12);
      glow(ctx, x + 250, y + 20, 30, '#ffca6a', 0.5);
      ctx.fillStyle = '#ffd98c';
      ctx.beginPath(); ctx.arc(x + 250, y + 20, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,220,255,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 120, y + 88); ctx.lineTo(x + 290, y + 88); ctx.stroke();
    } else {
      var dx = 268, dy = 330 + bob * 0.5;
      ctx.fillStyle = 'rgba(13,20,34,0.85)';
      ctx.beginPath();
      ctx.moveTo(dx - 66, dy + 20); ctx.lineTo(dx + 130, dy + 20); ctx.lineTo(dx + 108, dy + 40); ctx.lineTo(dx - 44, dy + 40); ctx.closePath(); ctx.fill();
      ctx.fillRect(dx - 44, dy - 12, 150, 32);
      ctx.fillStyle = 'rgba(255,202,106,0.75)';
      for (var k = 0; k < 4; k++) ctx.fillRect(dx - 30 + k * 32, dy - 4, 12, 9);
      glow(ctx, dx + 122, dy + 4, 22, '#ffca6a', 0.35);
    }
  }

  // ----------------------------------------------------------------- the lamp room

  function paintLampRoom(ctx, S, t) {
    var F = S.flags;
    // iron-panelled round room
    ctx.fillStyle = vgrad(ctx, 0, SCENE_H, [[0, '#232c3d'], [0.7, '#1a2233'], [1, '#121826']]);
    ctx.fillRect(0, 0, W, SCENE_H);
    ctx.strokeStyle = 'rgba(120,140,175,0.14)';
    ctx.lineWidth = 2;
    for (var p = 0; p < 7; p++) {
      ctx.beginPath(); ctx.moveTo(40 + p * 200, 0); ctx.lineTo(40 + p * 200, SCENE_H); ctx.stroke();
    }
    // three great windows onto the night sea
    for (var wn = 0; wn < 3; wn++) {
      var wx = 66 + wn * 402;
      ctx.fillStyle = '#0d1830';
      roundRect(ctx, wx, 74, 330, 316, 14);
      ctx.fill();
      ctx.fillStyle = vgrad(ctx, 250, 390, [[0, '#132a44'], [1, '#0d2036']]);
      ctx.fillRect(wx + 8, 258, 314, 124);
      ctx.fillStyle = '#dfe8f8';
      for (var st = 0; st < 9; st++) {
        ctx.globalAlpha = 0.3 + rnd(st * 7 + wn * 31) * 0.5;
        ctx.fillRect(wx + 20 + rnd(st * 13 + wn) * 290, 92 + rnd(st * 3 + wn) * 130, 2, 2);
      }
      ctx.globalAlpha = 1;
      if (wn === 2) {
        ctx.beginPath(); ctx.arc(wx + 248, 128, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0d1830';
        ctx.beginPath(); ctx.arc(wx + 238, 120, 18, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#0a0e18';
      ctx.lineWidth = 10;
      roundRect(ctx, wx, 74, 330, 316, 14);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(wx + 165, 78); ctx.lineTo(wx + 165, 386); ctx.stroke();
    }
    // floor plates
    ctx.fillStyle = '#141a29';
    ctx.fillRect(0, 452, W, 148);
    ctx.strokeStyle = 'rgba(120,140,175,0.16)';
    for (var fp = 0; fp < 5; fp++) {
      ctx.beginPath(); ctx.moveTo(0, 486 + fp * 28); ctx.lineTo(W, 486 + fp * 28); ctx.stroke();
    }
    // the great lamp on its pedestal, centre stage
    ctx.fillStyle = '#3d3423';
    ctx.beginPath();
    ctx.moveTo(586, 452); ctx.lineTo(606, 330); ctx.lineTo(674, 330); ctx.lineTo(694, 452); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#57492a';
    ctx.fillRect(566, 442, 148, 14);
    // oil hatch on the pedestal
    ctx.fillStyle = F.lampFilled ? '#6e5c2e' : '#2c2517';
    roundRect(ctx, 612, 366, 56, 62, 6);
    ctx.fill();
    ctx.strokeStyle = '#191408';
    ctx.lineWidth = 3;
    roundRect(ctx, 612, 366, 56, 62, 6);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(656, 398, 5, 0, Math.PI * 2); ctx.fill();
    // lamp housing and lens
    ctx.fillStyle = '#241d10';
    ctx.fillRect(520, 128, 240, 20);
    ctx.fillRect(520, 322, 240, 18);
    ctx.fillStyle = '#191408';
    ctx.fillRect(596, 96, 88, 34);
    ctx.beginPath(); ctx.moveTo(580, 96); ctx.lineTo(700, 96); ctx.lineTo(664, 66); ctx.lineTo(616, 66); ctx.closePath(); ctx.fill();
    var lensGlow = F.lampLit ? (F.lensClean ? 1 : 0.45) : 0;
    var glass = ctx.createLinearGradient(536, 0, 744, 0);
    glass.addColorStop(0, 'rgba(160,190,220,0.20)');
    glass.addColorStop(0.5, F.lampLit ? 'rgba(255,214,120,' + (0.35 + lensGlow * 0.4) + ')' : 'rgba(190,205,225,0.16)');
    glass.addColorStop(1, 'rgba(160,190,220,0.20)');
    ctx.fillStyle = glass;
    roundRect(ctx, 536, 148, 208, 174, 16);
    ctx.fill();
    // Fresnel rings
    ctx.strokeStyle = F.lampLit ? 'rgba(255,230,160,' + (0.35 + lensGlow * 0.45) + ')' : 'rgba(170,195,225,0.35)';
    ctx.lineWidth = 5;
    for (var fr = 0; fr < 4; fr++) {
      ctx.beginPath(); ctx.ellipse(640, 235, 88 - fr * 4, 24 + fr * 18, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (!F.lensClean && !F.lampLit) {
      ctx.fillStyle = 'rgba(90,90,86,0.25)';
      ctx.beginPath(); ctx.ellipse(600, 200, 52, 34, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(688, 272, 40, 26, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    if (F.lampLit) {
      var pulse = 0.9 + Math.sin(t / 300) * 0.1;
      glow(ctx, 640, 235, 210, '#ffd678', (F.lensClean ? 0.65 : 0.3) * pulse);
      ctx.fillStyle = 'rgba(255,240,190,0.95)';
      ctx.beginPath(); ctx.ellipse(640, 235, 26, 44, 0, 0, Math.PI * 2); ctx.fill();
      // beams out of the side windows
      ctx.save();
      ctx.globalAlpha = F.lensClean ? 0.16 : 0.07;
      ctx.fillStyle = '#ffd678';
      ctx.beginPath(); ctx.moveTo(536, 210); ctx.lineTo(60, 150); ctx.lineTo(60, 320); ctx.lineTo(536, 262); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(744, 210); ctx.lineTo(1220, 150); ctx.lineTo(1220, 320); ctx.lineTo(744, 262); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (!F.lensClean) {
        ctx.fillStyle = 'rgba(70,66,60,0.35)';
        ctx.beginPath(); ctx.ellipse(606, 196, 46, 30, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(684, 276, 36, 22, -0.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    // gallery rail
    ctx.strokeStyle = '#0d1017';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(430, 352); ctx.lineTo(850, 352); ctx.stroke();
    ctx.lineWidth = 4;
    for (var rl = 0; rl < 8; rl++) {
      ctx.beginPath(); ctx.moveTo(452 + rl * 54, 352); ctx.lineTo(452 + rl * 54, 392); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(430, 392); ctx.lineTo(850, 392); ctx.stroke();
    // stairs hatch down, right
    ctx.fillStyle = '#0b0f18';
    ctx.beginPath();
    ctx.moveTo(1052, 470); ctx.lineTo(1216, 470); ctx.lineTo(1188, 560); ctx.lineTo(1080, 560); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#39445e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1052, 470); ctx.lineTo(1080, 560); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1216, 470); ctx.lineTo(1188, 560); ctx.stroke();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(1040, 452); ctx.lineTo(1040, 380); ctx.lineTo(1108, 380); ctx.stroke();
    finish(ctx, t);
  }

  /** Paint one scene by id. */
  function paintScene(ctx, sceneId, S, t) {
    if (sceneId === 'cottage') paintCottage(ctx, S, t);
    else if (sceneId === 'dock') paintDock(ctx, S, t);
    else paintLampRoom(ctx, S, t);
  }

  // ------------------------------------------------------------------ Sinta

  /**
   * Sinta, the keeper's apprentice: a readable silhouette — dark hair in a bun,
   * amber scarf, deep-red dress — with a bobbing two-step gait while she walks.
   * (x, y) is her feet; she is drawn about 150 * scale px tall.
   */
  function paintSinta(ctx, x, y, scale, facing, phase, moving) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(0, 3, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
    var step = moving ? Math.sin(phase) * 13 : 0;
    var bob = moving ? Math.abs(Math.sin(phase)) * -4 : Math.sin(phase * 0.24) * 1.2;
    ctx.translate(0, bob);
    // legs and shoes
    ctx.strokeStyle = '#2c2733';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + step, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -52); ctx.lineTo(5 - step, -4); ctx.stroke();
    ctx.fillStyle = '#17130f';
    roundRect(ctx, -11 + step, -8, 17, 8, 3); ctx.fill();
    roundRect(ctx, -2 - step, -8, 17, 8, 3); ctx.fill();
    // dress: a bell silhouette
    ctx.fillStyle = '#7e2f35';
    ctx.beginPath();
    ctx.moveTo(-13, -118);
    ctx.quadraticCurveTo(-20, -70, -30, -46);
    ctx.quadraticCurveTo(0, -36, 30, -46);
    ctx.quadraticCurveTo(20, -70, 13, -118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#93393f';
    ctx.beginPath();
    ctx.moveTo(-13, -118);
    ctx.quadraticCurveTo(0, -108, 13, -118);
    ctx.quadraticCurveTo(16, -84, 10, -60);
    ctx.lineTo(-10, -60);
    ctx.quadraticCurveTo(-16, -84, -13, -118);
    ctx.closePath();
    ctx.fill();
    // arms
    ctx.strokeStyle = '#7e2f35';
    ctx.lineWidth = 10;
    var swing = moving ? Math.sin(phase) * 9 : 2;
    ctx.beginPath(); ctx.moveTo(-12, -108); ctx.quadraticCurveTo(-22, -84, -18 + swing * 0.4, -62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -108); ctx.quadraticCurveTo(22, -84, 18 - swing * 0.4, -62); ctx.stroke();
    ctx.fillStyle = '#d9a37e';
    ctx.beginPath(); ctx.arc(-18 + swing * 0.4, -60, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(18 - swing * 0.4, -60, 5.5, 0, Math.PI * 2); ctx.fill();
    // amber scarf
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(-13, -120);
    ctx.quadraticCurveTo(0, -110, 13, -120);
    ctx.lineTo(10, -104);
    ctx.quadraticCurveTo(0, -98, -10, -104);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -106);
    ctx.quadraticCurveTo(18, -92, 14, -74);
    ctx.lineTo(4, -78);
    ctx.quadraticCurveTo(6, -92, 2, -102);
    ctx.closePath();
    ctx.fill();
    // head and hair bun
    ctx.fillStyle = '#d9a37e';
    ctx.beginPath(); ctx.arc(0, -140, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1c14';
    ctx.beginPath(); ctx.arc(-2, -146, 17.5, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
    ctx.beginPath(); ctx.arc(-13, -156, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-19, -148, 5, 22);
    ctx.fillStyle = '#1d130c';
    ctx.beginPath(); ctx.arc(7, -140, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // -------------------------------------------------------------- item icons

  /** Draw one inventory item icon centred at (cx, cy) within a size box. */
  function drawItemIcon(ctx, id, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    var u = size / 64; // icons are designed on a 64 grid
    ctx.scale(u, u);
    ctx.lineCap = 'round';
    if (id === 'key') {
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(-10, -10, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(20, 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 10); ctx.lineTo(22, 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17, 17); ctx.lineTo(26, 18); ctx.stroke();
    } else if (id === 'oilcan') {
      ctx.fillStyle = '#7a4a21';
      roundRect(ctx, -16, -6, 32, 30, 5); ctx.fill();
      ctx.fillStyle = '#96622c';
      ctx.fillRect(-16, -6, 32, 8);
      ctx.fillStyle = '#5e3a18';
      ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(24, -22); ctx.lineTo(29, -18); ctx.lineTo(15, -2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5e3a18';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-4, -12, 10, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2c1c0d';
      ctx.fillRect(-3, -26, 7, 6);
      ctx.fillStyle = 'rgba(255,220,150,0.5)';
      ctx.fillRect(-11, 4, 5, 14);
    } else if (id === 'firewood') {
      drawLog(ctx, -8, -8, 44);
      drawLog(ctx, 6, 8, 44);
      drawLog(ctx, -6, 20, 40);
    } else if (id === 'tea') {
      ctx.fillStyle = '#e8e2d2';
      ctx.beginPath();
      ctx.moveTo(-18, -6); ctx.lineTo(16, -6); ctx.quadraticCurveTo(14, 16, 0, 18); ctx.quadraticCurveTo(-14, 16, -18, -6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8e2d2';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(21, 2, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = '#8a4b21';
      ctx.beginPath(); ctx.ellipse(-1, -6, 16, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(240,244,250,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-6, -14); ctx.quadraticCurveTo(-2, -20, -6, -27); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -14); ctx.quadraticCurveTo(9, -20, 5, -27); ctx.stroke();
      ctx.fillStyle = '#c9ccd4';
      ctx.beginPath(); ctx.ellipse(0, 22, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'matches') {
      ctx.fillStyle = '#b5442f';
      roundRect(ctx, -22, -10, 44, 26, 3); ctx.fill();
      ctx.fillStyle = '#e8ddc4';
      ctx.fillRect(-22, -2, 44, 9);
      ctx.fillStyle = '#b5442f';
      ctx.font = 'bold 8px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText('FERRY', 0, 5);
      ctx.strokeStyle = '#d9b98a';
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-16, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(2, -26); ctx.stroke();
      ctx.fillStyle = '#5e2f16';
      ctx.beginPath(); ctx.arc(-16, -25, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(2, -27, 4, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'cloth') {
      ctx.fillStyle = '#aebfd2';
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.quadraticCurveTo(0, -22, 20, -12);
      ctx.lineTo(16, 16);
      ctx.quadraticCurveTo(0, 8, -18, 18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7e93ad';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(0, -8, 17, -1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, 8); ctx.quadraticCurveTo(0, 2, 15, 8); ctx.stroke();
    }
    ctx.restore();
  }

  return {
    paintScene: paintScene,
    paintSinta: paintSinta,
    paintRanuStanding: paintRanuStanding,
    drawItemIcon: drawItemIcon,
    roundRect: roundRect,
    glow: glow,
    W: W,
    SCENE_H: SCENE_H
  };
})();
