// The Night Ferry — story.js
// Every word the game speaks lives here, together with the puzzle logic that the
// hotspots call: the key and the cupboard, the stove and the kettle, the lamp and
// its lens, the fog bell, and Pak Ranu — who remembers. His dialogue is driven by
// flags on the state (S.flags), so what he says depends on what Sinta has already
// done: whether the stove is lit, whether she brought him tea, whether she carries
// the oil, whether the lamp already burns.

var NFStory = (function () {
  'use strict';

  /** The opening narration, shown when the game begins. */
  function openingLines() {
    return [
      ['', 'Pelangi Bay. The last night of the season, and the fog is rolling in off the water.'],
      ['Sinta', 'The night ferry is due within the hour. If the harbour lamp stays dark, she will have to turn back to sea — with half the village\'s winter post aboard.'],
      ['Sinta', 'The lamp first. Then the fog bell. I\'d better hurry.']
    ];
  }

  /** A line for using an item somewhere it plainly does not belong. */
  function genericNo(S, G, itemName, placeName) {
    G.say([['Sinta', 'The ' + itemName + ' won\'t help with the ' + placeName + '.']]);
  }

  // ------------------------------------------------------------ the cottage

  function useKeyHook(S, G) {
    if (S.flags.tookKey) {
      G.say([['Sinta', 'Just the empty hook now. The key is in my pocket.']]);
      return;
    }
    S.flags.tookKey = true;
    G.give('key');
    G.sound('pickup');
    G.say([['Sinta', 'The brass cupboard key. Pak Ranu has hung it here every night for forty years.']]);
  }

  function useCupboard(S, G, item) {
    var F = S.flags;
    if (item && item !== 'key') { genericNo(S, G, item, 'cupboard'); return; }
    if (!F.cupboardUnlocked) {
      if (G.has('key')) {
        F.cupboardUnlocked = true;
        F.cupboardOpen = true;
        G.sound('pickup');
        G.say([['Sinta', 'The brass key turns with a good solid clunk. Inside: lamp oil, and not much else.']]);
      } else {
        G.say([['Sinta', 'Locked tight. The key for it hangs on a hook by the door — it always has.']]);
      }
      return;
    }
    if (!F.cupboardOpen) {
      F.cupboardOpen = true;
      G.say([['Sinta', 'The cupboard creaks open.']]);
      return;
    }
    if (!F.tookOil) {
      F.tookOil = true;
      G.give('oilcan');
      G.sound('pickup');
      G.say([['Sinta', 'A can of lamp oil, near full. This is what the great lamp drinks.']]);
    } else {
      G.say([['Sinta', 'Empty shelves, a jar of nails, and forty years of dust.']]);
    }
  }

  function useStove(S, G, item) {
    var F = S.flags;
    if (item === 'firewood') {
      if (F.stoveLit) { G.say([['Sinta', 'The stove is lit already — the kettle is singing on it.']]); return; }
      F.stoveLit = true;
      F.kettleReady = true;
      G.takeItem('firewood');
      G.sound('match');
      G.say([
        ['Sinta', 'The embers catch the dry wood at once. Up the chimney with you, smoke.'],
        ['Sinta', 'And the kettle is coming to the boil. A cup of tea would thaw anybody out.']
      ], function () { G.sound('kettle'); });
      return;
    }
    if (item) { genericNo(S, G, item, 'stove'); return; }
    if (!F.stoveLit) {
      G.say([
        ['Sinta', 'Cold ash and a few stubborn embers. It wants proper firewood.'],
        ['Sinta', 'There is a crate of it down on the dock, if the fog has not soaked it.']
      ]);
    } else if (F.kettleReady && !F.teaTaken) {
      F.teaTaken = true;
      F.kettleReady = false;
      G.give('tea');
      G.sound('pickup');
      G.say([['Sinta', 'Strong, sweet, and hot enough to fog my glasses — if I wore glasses. One cup of stove tea.']]);
    } else {
      G.say([['Sinta', 'The kettle has given what it had. The stove ticks and glows, content.']]);
    }
  }

  function useCottageWindow(S, G) {
    if (S.flags.lampLit) {
      G.say([['Sinta', 'From here I can just see our own light sweeping the fog. Beautiful, if I say so myself.']]);
    } else {
      G.say([['Sinta', 'Fog, pressed against the glass like a cat wanting in. Somewhere out there is a ferry, feeling her way.']]);
    }
  }

  // ------------------------------------------------------------ Pak Ranu

  /** The greeting line changes with everything Sinta has done so far. */
  function ranuGreeting(S) {
    var F = S.flags;
    if (F.lampLit) return 'I saw the light from my chair, child. Like the old days. What else is left — the bell?';
    if (F.helpedRanu) return 'Warm through, thanks to you. Now — what does my apprentice need?';
    if (F.stoveLit) return 'Is that the stove I smell? You are a good girl, Sinta. Brr — but these old bones are still cold.';
    if (!F.metRanu) return 'Sinta? Come closer, my eyes are not what they were. The lamp is dark and the ferry is coming, and here I sit, too cold to think.';
    return 'Still cold, child. This chill gets into the marrow.';
  }

  /** Build the conversation menu Pak Ranu offers right now. */
  function talkToRanu(S, G) {
    var F = S.flags;
    F.metRanu = true;
    var options = [];
    options.push({
      label: 'Ask about the lamp',
      run: function () { ranuAboutLamp(S, G); }
    });
    options.push({
      label: 'Ask for matches',
      run: function () { ranuAboutMatches(S, G); }
    });
    if (G.has('tea')) {
      options.push({
        label: 'Give him the cup of tea',
        run: function () { ranuGivenTea(S, G); }
      });
    }
    options.push({
      label: 'Farewell',
      run: function () {
        if (S.flags.helpedRanu) G.say([['Ranu', 'Go on, then. Ring that bell like you mean it.']]);
        else G.say([['Ranu', 'Mind the fog on the dock, child. It is a sly one tonight.']]);
      }
    });
    G.menu([['Ranu', ranuGreeting(S)]], options);
  }

  /** After a topic, Ranu offers the menu again — conversations have a memory and a rhythm. */
  function ranuAgain(S, G) {
    G.say([], function () { talkToRanu(S, G); });
  }

  function ranuAboutLamp(S, G) {
    var F = S.flags;
    F.askedLamp = true;
    var lines;
    if (F.lampLit) {
      lines = [
        ['Ranu', 'Lit, is it? Then the lens — did you polish the lens, child? A dirty lens makes a lamp into a candle.'],
        ['Sinta', F.lensClean ? 'Polished already, Pak. It throws a proper beam.' : 'Not yet. The cloth is down on the dock post.'],
        ['Ranu', F.lensClean ? 'Good. Good. Then only the bell stands between that ferry and her berth.' : 'Then fetch it. Salt and soot, that is all a lens ever wears.']
      ];
    } else if (!F.tookOil) {
      lines = [
        ['Ranu', 'The lamp drinks oil before it gives light — remember that order, it matters. The oil is in the cupboard.'],
        ['Ranu', 'And the cupboard key hangs by the door, where it has hung since before you were born.']
      ];
    } else if (!F.lampFilled) {
      lines = [
        ['Ranu', 'You have the oil — I can smell it on your hands. Fill the reservoir up top, all the way. A half-filled lamp dies at the worst hour.']
      ];
    } else {
      lines = [
        ['Ranu', 'Filled and waiting, is she? Then she wants a match, child. A match and a steady hand.']
      ];
    }
    G.say(lines, function () { ranuAgain(S, G); });
  }

  function ranuAboutMatches(S, G) {
    var F = S.flags;
    F.askedMatches = true;
    if (G.has('matches')) {
      G.say([['Ranu', 'The matches are in your pocket, child. I gave them to you myself — these old eyes saw that much.']], function () { ranuAgain(S, G); });
      return;
    }
    if (F.helpedRanu) {
      F.gaveMatches = true;
      G.give('matches');
      G.sound('pickup');
      G.say([
        ['Ranu', 'Matches! Of course. In the drawer by my chair, where they have lived for years. Here — take the box.'],
        ['Sinta', 'Thank you, Pak. Keep warm. The lamp will be lit inside the quarter hour.'],
        ['Ranu', 'See that it is. And Sinta — oil first, flame second. In that order, always.']
      ], function () { ranuAgain(S, G); });
      return;
    }
    var lines = [
      ['Ranu', 'Matches... matches... Brr. My thoughts are frozen stiff, child. I cannot think where anything is in this cold.']
    ];
    if (F.stoveLit && !F.teaTaken) lines.push(['Ranu', 'Is that the kettle I hear singing? A cup of that tea would thaw me to the core.']);
    else if (!F.stoveLit) lines.push(['Ranu', 'Light the stove first, warm this old room, and an old man might remember where he keeps things.']);
    else lines.push(['Ranu', 'A hot cup in my hands — that is what an old keeper needs before his memory wakes.']);
    G.say(lines, function () { ranuAgain(S, G); });
  }

  function ranuGivenTea(S, G) {
    var F = S.flags;
    F.helpedRanu = true;
    G.takeItem('tea');
    G.sound('pickup');
    G.say([
      ['Sinta', 'Here, Pak. Mind it, it is hot.'],
      ['Ranu', 'Ahh. Ah, that is the stuff. Sweet as your grandmother made it, and twice as welcome.'],
      ['Ranu', 'You are a kind child, Sinta. The cold has let go of my bones — ask me anything now, and I will remember it.']
    ], function () { ranuAgain(S, G); });
  }

  // ------------------------------------------------------------ the dock

  function useCrate(S, G) {
    if (S.flags.tookWood) {
      G.say([['Sinta', 'Splinters, rope, and one very surprised spider. Nothing else I need.']]);
      return;
    }
    S.flags.tookWood = true;
    G.give('firewood');
    G.sound('pickup');
    G.say([['Sinta', 'Dry firewood, split small. Just right for the cottage stove.']]);
  }

  function useClothPost(S, G) {
    if (S.flags.tookCloth) {
      G.say([['Sinta', 'The post stands bare. The cloth is in my pocket, smelling of salt.']]);
      return;
    }
    S.flags.tookCloth = true;
    G.give('cloth');
    G.sound('pickup');
    G.say([['Sinta', 'A clean-ish cloth, left by whoever mended nets last. Soft enough for lens glass.']]);
  }

  function lookFog(S, G) {
    if (S.flags.ferryArrived) {
      G.say([['Sinta', 'There she is, sliding out of the murk with all her lights on. Home.']]);
    } else {
      G.say([['Sinta', 'Fog thick as soup, and a smudge of light in it that might be the ferry — or might be wishful thinking.']]);
    }
  }

  function lookTower(S, G) {
    var F = S.flags;
    if (F.lampLit && F.lensClean) G.say([['Sinta', 'Our tower, wearing its crown of light. The beam reaches clean through the fog.']]);
    else if (F.lampLit) G.say([['Sinta', 'The lamp burns, but the beam is a smudge — the dirty lens is strangling it.']]);
    else G.say([['Sinta', 'The tower stands dark against the dark. A lighthouse with no light is just a tall stone worry.']]);
  }

  function useBell(S, G, item) {
    if (item) { genericNo(S, G, item, 'fog bell'); return; }
    var F = S.flags;
    G.sound('bell');
    F.bellSwung = G.now();
    if (F.lampLit && F.lensClean) {
      G.say([
        ['', 'The bell rolls out over the water, and out of the fog an answer comes — the ferry\'s horn, low and glad.'],
        ['Sinta', 'She sees the light! She is turning in!']
      ], function () { G.finishGame(); });
    } else if (F.lampLit) {
      G.say([
        ['', 'The bell rolls out over the water... and fades, unanswered.'],
        ['Sinta', 'No good. The lamp burns, but through that filthy lens she cannot see it well enough to steer by. The lens needs polishing first.']
      ]);
    } else {
      G.say([
        ['', 'The bell rolls out over the water... and fades, unanswered.'],
        ['Sinta', 'A bell alone will not bring her in. She steers by the light — and the light is dark. The lamp has to burn before the bell means anything.']
      ]);
    }
  }

  // ------------------------------------------------------------ the lamp room

  function useLamp(S, G, item) {
    var F = S.flags;
    if (item === 'oilcan') {
      if (F.lampFilled) { G.say([['Sinta', 'The reservoir is full to the brim already.']]); return; }
      F.lampFilled = true;
      G.takeItem('oilcan');
      G.sound('pickup');
      G.say([
        ['Sinta', 'In it goes, every drop. The wick drinks deep.'],
        ['Sinta', 'Oil first, flame second — in that order, always. Pak Ranu would be proud.']
      ]);
      return;
    }
    if (item === 'matches') {
      if (!F.lampFilled) {
        G.say([
          ['Sinta', 'No. Lighting a dry wick would only burn it to a crisp.'],
          ['Sinta', 'The lamp needs its oil first — Pak Ranu drummed that into me: oil first, flame second.']
        ]);
        return;
      }
      if (F.lampLit) { G.say([['Sinta', 'It is lit and burning steady. Leave it be.']]); return; }
      F.lampLit = true;
      G.sound('match');
      var lines = [
        ['Sinta', 'Steady hand... there. There she goes!'],
        ['', 'The great lamp blooms into light, and the room fills with gold.']
      ];
      if (!F.lensClean) lines.push(['Sinta', 'But look at that beam — smoky and weak. The lens is filmed with salt and soot. It needs a polish before the ferry can steer by it.']);
      else lines.push(['Sinta', 'And through a clean lens — a beam like a road laid on the water. Now the bell!']);
      G.say(lines, function () { G.sound('chime'); });
      return;
    }
    if (item) { genericNo(S, G, item, 'great lamp'); return; }
    if (F.lampLit) G.say([['Sinta', 'Burning bright and steady. The best sight in Pelangi Bay tonight.']]);
    else if (F.lampFilled) G.say([['Sinta', 'Full of oil and waiting. All it wants now is a match.']]);
    else G.say([['Sinta', 'The great lamp, cold and dry. Its reservoir is empty — it has not burned in a week of fog.']]);
  }

  function useLens(S, G, item) {
    var F = S.flags;
    if (item === 'cloth') {
      if (F.lensClean) { G.say([['Sinta', 'Polished already — I can see my face in it, upside down.']]); return; }
      F.lensClean = true;
      G.sound('pickup');
      if (F.lampLit) {
        G.say([
          ['Sinta', 'Salt, soot, and a week of gull — off it all comes.'],
          ['', 'The beam sharpens as she wipes, until it cuts the fog like a blade.'],
          ['Sinta', 'Now that is a light a ferry can steer by. The bell, Sinta. Ring the bell.']
        ]);
      } else {
        G.say([
          ['Sinta', 'Salt, soot, and a week of gull — off it all comes.'],
          ['Sinta', 'There. Glass like spring water. When this lamp burns, it will burn clear.']
        ]);
      }
      return;
    }
    if (item) { genericNo(S, G, item, 'lens'); return; }
    if (F.lensClean) G.say([['Sinta', 'The lens is polished to a shine, ring within ring of clean glass.']]);
    else G.say([['Sinta', 'The great lens is filmed with salt and soot. A soft cloth would put it right — there was one on the dock post.']]);
  }

  function lookLampWindow(S, G) {
    var F = S.flags;
    if (F.ferryArrived) G.say([['Sinta', 'Below me the ferry is nosing into her berth, and the whole dock is awake. We did that.']]);
    else if (F.lampLit) G.say([['Sinta', 'Our beam sweeps the water, and in its sweep — there! A smudge of lights, turning toward us.']]);
    else G.say([['Sinta', 'Sea, fog, and one small smudge of light that has to find us in the dark. Hurry, Sinta.']]);
  }

  // ------------------------------------------------------------ the ending

  /** Closing lines for the ending overlay; kinder and warmer if Ranu was helped. */
  function endingText(S) {
    if (S.flags.helpedRanu) {
      return {
        title: 'The End',
        body: 'The ferry slides out of the fog and kisses the dock, every window lit. Pak Ranu has shuffled down in his coat to see her in, leaning on his stick, his tea still warm in him.\n\n"Forty years I kept that light," he says, "and tonight it kept itself — because a kind girl lit a stove before she lit a lamp."\n\nThe post is unloaded. The village will eat. And above it all, the great lamp turns its clean bright face to the sea.',
        credit: 'The Night Ferry — a point and click tale of Pelangi Bay.'
      };
    }
    return {
      title: 'The End',
      body: 'The ferry slides out of the fog and kisses the dock, every window lit. From the cottage window, an old man watches her come in, his cold hands wrapped around nothing, and nods once at the light.\n\nThe post is unloaded. The village will eat. And above it all, the great lamp turns its clean bright face to the sea.\n\nNext time, Sinta thinks, I will light the stove first — for him as much as for the tea.',
      credit: 'The Night Ferry — a point and click tale of Pelangi Bay.'
    };
  }

  /** The hint line under the inventory: what the story asks of the player right now. */
  function objectiveText(S) {
    var F = S.flags;
    if (F.ferryArrived) return 'The ferry is home. Pelangi Bay can sleep.';
    if (!F.tookOil && !F.lampFilled) return 'The ferry is coming through the fog. The lamp needs oil — the cupboard, the key by the door.';
    if (!F.lampFilled) return 'Take the oil up the ladder and fill the great lamp.';
    if (!F.lampLit) return 'The lamp is filled. It needs a match — and Pak Ranu keeps the matches.';
    if (!F.lensClean) return 'The lamp burns, but the lens is dirty. Polish it with the cloth from the dock.';
    return 'Light and lens are ready. Ring the fog bell on the dock!';
  }

  return {
    openingLines: openingLines,
    genericNo: genericNo,
    useKeyHook: useKeyHook,
    useCupboard: useCupboard,
    useStove: useStove,
    useCottageWindow: useCottageWindow,
    talkToRanu: talkToRanu,
    useCrate: useCrate,
    useClothPost: useClothPost,
    lookFog: lookFog,
    lookTower: lookTower,
    useBell: useBell,
    useLamp: useLamp,
    useLens: useLens,
    lookLampWindow: lookLampWindow,
    endingText: endingText,
    objectiveText: objectiveText
  };
})();
