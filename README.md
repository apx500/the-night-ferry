# The Night Ferry

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/apx500/the-night-ferry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/apx500/the-night-ferry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure for make.fun's *Make the best point and click game* bounty, built as `@nur-arifin`.

**The story.** Sinta, a lighthouse keeper's apprentice at Pelangi Bay, has one hour before the last ferry of the season feels her way in through the fog. The harbour lamp is dark, its lens is filmed with salt, and Pak Ranu — the retired keeper who taught her everything — is too cold in his armchair to remember where the matches are. Light the stove, warm the old man, and he will remember. Fill the lamp before you strike the match — *oil first, flame second* — polish the lens, then ring the fog bell and bring her home.

**How to play.** Click to walk and to use what you find; right-click to look at things; click an object in the strip at the bottom to carry it in hand, then click where it belongs. Arrow keys (or A/D) also walk; Esc puts things back. Pak Ranu's conversation is a menu, and what he says depends on what you have already done — he remembers the tea.

**Scenes.** The keeper's cottage, the foggy dock, and the lamp room — three painted rooms joined by a door, a path, and a ladder, with a puzzle chain that runs key → cupboard → oil → stove → tea → matches → lamp → lens → bell.

## Layout

- `main.ts` — the hand-in program (from the kit): copies `game/` and `screenshots/` to the output and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the game itself, plain static files, no build step, no network:
  - `index.html` — the page shell.
  - `css/style.css` — the frame around the canvas.
  - `js/art.js` — every painting: the three scenes, Sinta, Pak Ranu, the item icons.
  - `js/audio.js` — WebAudio sounds (bell, match, kettle, chime), synthesised, no audio files.
  - `js/story.js` — all dialogue, the puzzle logic, Pak Ranu's memory, the endings.
  - `js/scenes.js` — the map: scenes, hotspots, stand points, items.
  - `js/engine.js` — walking, interaction, dialogue and menu UI, the inventory strip.
  - `js/main.js` — boot, the title screen, and the screenshot staging presets (`?shot=1|2|3`).
- `screenshots/` — three renders of the game itself, taken headlessly from the staged scenes: the cottage (cover), the lamp room lit, and the ferry arriving.

## Run it

Serve `game/` with any static server, or run the kit's `node serve.ts` beside the project, and open the page in a desktop browser. Everything the game loads sits under `game/`; it works fully offline.

## License

MIT — see `LICENSE`.
