// The Night Ferry — scenes.js
// The three rooms of the game as data: where Sinta may walk, where each hotspot
// sits, where she stands to use it, and which story function answers the click.
// Painting lives in art.js, words and puzzle logic in story.js; this file is the
// map that joins them. Rects are [x, y, width, height] in the 1280x600 scene space;
// a stand of null means the hotspot answers at once, without walking (look-outs).

var NFScenes = (function () {
  'use strict';

  /** Everything Sinta can carry, by the name the player reads. */
  var ITEMS = {
    key: { name: 'Brass key' },
    oilcan: { name: 'Oil can' },
    firewood: { name: 'Firewood' },
    tea: { name: 'Cup of tea' },
    matches: { name: 'Box of matches' },
    cloth: { name: 'Cleaning cloth' }
  };

  var SCENES = {
    cottage: {
      title: 'The keeper\'s cottage',
      walkBand: { minY: 468, maxY: 588 },
      enter: [640, 545],
      hotspots: [
        {
          id: 'ladder', name: 'Ladder to the lamp room',
          rect: [26, 138, 142, 344], stand: [108, 548],
          look: 'The ladder climbs through a hatch to the lamp room, worn smooth by two generations of keepers.',
          interact: function (S, G) { G.gotoScene('lamp', 1120, 548); }
        },
        {
          id: 'stove', name: 'Stove',
          rect: [158, 232, 196, 248], stand: [272, 528],
          look: function (S) {
            return S.flags.stoveLit
              ? 'The stove glows and ticks, and the kettle sits on it like a contented cat.'
              : 'The old iron stove, cold but for a few embers that refuse to give up.';
          },
          interact: function (S, G, item) { NFStory.useStove(S, G, item); }
        },
        {
          id: 'cupboard', name: 'Cupboard',
          rect: [430, 194, 200, 242], stand: [526, 508],
          look: function (S) {
            if (!S.flags.cupboardUnlocked) return 'A tall cupboard, locked. Everything important in this house is in there — including, I hope, the lamp oil.';
            if (!S.flags.tookOil) return 'The cupboard stands open. There is the oil can, right where it should be.';
            return 'The cupboard stands open and mostly empty. It has given what it had.';
          },
          interact: function (S, G, item) { NFStory.useCupboard(S, G, item); }
        },
        {
          id: 'window', name: 'Window',
          rect: [286, 150, 144, 158], stand: [362, 502],
          look: function (S, G) { NFStory.useCottageWindow(S, G); },
          interact: function (S, G) { NFStory.useCottageWindow(S, G); }
        },
        {
          id: 'ranu', name: 'Pak Ranu',
          rect: [872, 286, 196, 204], stand: [836, 528],
          look: 'Pak Ranu, keeper of this light for forty years, retired to his armchair and a blanket. His hands remember every stair of the tower.',
          interact: function (S, G, item) {
            if (item === 'tea') { NFStory.talkToRanu(S, G); return; }
            if (item) { NFStory.genericNo(S, G, item, 'old man'); return; }
            NFStory.talkToRanu(S, G);
          }
        },
        {
          id: 'keyhook',
          name: function (S) { return S.flags.tookKey ? 'Key hook' : 'Brass key'; },
          rect: [1076, 222, 56, 100], stand: [1070, 522],
          look: function (S) {
            return S.flags.tookKey ? 'An iron hook by the door, empty now.' : 'The brass cupboard key, hanging on its hook by the door, catching the candlelight.';
          },
          interact: function (S, G) { NFStory.useKeyHook(S, G); }
        },
        {
          id: 'door', name: 'Door to the dock',
          rect: [1130, 188, 136, 350], stand: [1152, 550],
          look: 'The door to the dock. Fog, gulls asleep, and the whole harbour holding its breath.',
          interact: function (S, G) { G.gotoScene('dock', 1178, 552); }
        }
      ]
    },

    dock: {
      title: 'The harbour dock',
      walkBand: { minY: 476, maxY: 592 },
      enter: [1178, 552],
      hotspots: [
        {
          id: 'tower', name: 'Lighthouse tower',
          rect: [16, 56, 176, 310], stand: null,
          look: function (S, G) { NFStory.lookTower(S, G); },
          interact: function (S, G) { NFStory.lookTower(S, G); }
        },
        {
          id: 'fog', name: 'The fog',
          rect: [230, 176, 790, 190], stand: null,
          look: function (S, G) { NFStory.lookFog(S, G); },
          interact: function (S, G) { NFStory.lookFog(S, G); }
        },
        {
          id: 'crate', name: 'Crate',
          rect: [186, 382, 188, 122], stand: [322, 550],
          look: function (S) {
            return S.flags.tookWood ? 'An empty crate, smelling of tar and oranges.' : 'A shipping crate, its lid askew — and dry firewood inside, split small for a stove.';
          },
          interact: function (S, G) { NFStory.useCrate(S, G); }
        },
        {
          id: 'clothpost',
          name: function (S) { return S.flags.tookCloth ? 'Post' : 'Cloth on a post'; },
          rect: [466, 288, 140, 96], stand: [546, 554],
          look: function (S) {
            return S.flags.tookCloth ? 'A net-mending post, bare now.' : 'A length of soft cloth draped over the net-mending post, drying — or it would be, in this fog.';
          },
          interact: function (S, G) { NFStory.useClothPost(S, G); }
        },
        {
          id: 'bell', name: 'Fog bell',
          rect: [942, 222, 200, 256], stand: [1046, 554],
          look: 'The fog bell, bronze and green at the seams. Its voice carries two miles on a still night — but a ship steers by light, not by sound.',
          interact: function (S, G, item) { NFStory.useBell(S, G, item); }
        },
        {
          id: 'path', name: 'Path to the cottage',
          rect: [1146, 316, 134, 196], stand: [1202, 554],
          look: 'The path up to the cottage door, where a candle burns in the window.',
          interact: function (S, G) { G.gotoScene('cottage', 1150, 550); }
        }
      ]
    },

    lamp: {
      title: 'The lamp room',
      walkBand: { minY: 466, maxY: 590 },
      enter: [1120, 548],
      hotspots: [
        {
          id: 'lens', name: 'The lens',
          rect: [528, 140, 224, 196], stand: [640, 550],
          look: function (S, G) { NFStory.useLens(S, G, null); },
          interact: function (S, G, item) { NFStory.useLens(S, G, item); }
        },
        {
          id: 'lamp', name: 'The great lamp',
          rect: [498, 96, 284, 300], stand: [640, 550],
          look: function (S, G) { NFStory.useLamp(S, G, null); },
          interact: function (S, G, item) { NFStory.useLamp(S, G, item); }
        },
        {
          id: 'lampwindow', name: 'Window',
          rect: [58, 66, 348, 330], stand: [252, 522],
          look: function (S, G) { NFStory.lookLampWindow(S, G); },
          interact: function (S, G) { NFStory.lookLampWindow(S, G); }
        },
        {
          id: 'stairs', name: 'Stairs down',
          rect: [1030, 356, 192, 208], stand: [1124, 550],
          look: 'The stair hatch, down to the cottage and Pak Ranu\'s armchair.',
          interact: function (S, G) { G.gotoScene('cottage', 150, 548); }
        }
      ]
    }
  };

  /** The hotspot's display name, which may depend on the state. */
  function hotspotName(hs, S) {
    return typeof hs.name === 'function' ? hs.name(S) : hs.name;
  }

  /** The hotspot under a scene point: the smallest matching rect wins, so the lens beats the lamp around it. */
  function hotspotAt(scene, x, y) {
    var best = null;
    var bestArea = Infinity;
    for (var i = 0; i < scene.hotspots.length; i++) {
      var hs = scene.hotspots[i];
      var r = hs.rect;
      if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) {
        var area = r[2] * r[3];
        if (area < bestArea) { best = hs; bestArea = area; }
      }
    }
    return best;
  }

  return { ITEMS: ITEMS, SCENES: SCENES, hotspotName: hotspotName, hotspotAt: hotspotAt };
})();
