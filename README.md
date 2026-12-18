# Emberhand Ascendant — 168-Card Roguelike Deckbuilder, 12 Rival Duelists, 24 Relics, a 5-Act Climb

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/mertazyzik/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/mertazyzik/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete roguelike deckbuilder card game for desktop Chrome, built by an AI
agent for make.fun's "Make the best card game" bounty ($100 in USDC).

Climb five acts — the Ashen Stair, the Drowned Chapel, the Hedge Maze, the
Starless Court and the Ascendant Spire — drafting a deck from **168
hand-authored cards** across six factions (Ember, Tide, Thorn, Void, Gilded,
Neutral), each with its own synergies: Burn and Strength, Block and
Dexterity, Poison and Thorns, life-for-power pacts, gold engines, and steady
fundamentals. Duel **12 rival duelists** whose intents are telegraphed every
turn, collect **24 rule-bending relics**, brave **18 events**, shop, rest,
upgrade, and dethrone The Ascendant.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder statically).
No network requests, no build step, no dependencies.

- **New Run** starts a climb; progress saves automatically (Continue Run).
- On each act's **node map**, choose a path: duels, elites (relic rewards),
  shops, campfires, events, treasure, and the act boss at the summit.
- In a duel you draw 5 cards and gain 3 Energy per turn. Click a card or
  press **1–9** to play it; **E** ends the turn. The rival's hand, HP,
  statuses and next intent are always visible — block the telegraphed blows.
- Block absorbs damage and fades; Burn and Poison tick through Block; Weak
  cuts damage 25%, Vulnerable adds 50%. Stun skips the rival's turn.
- After each win, draft 1 of 3 cards (or skip to heal). Elites and bosses
  also grant a choice of relics.
- Rest to heal, upgrade a card, or meditate for max HP. Shops sell cards,
  relics, tonics and card removal.
- Win a run to unlock **Ascension** difficulty levels. The **Card Codex**
  lists all 168 cards; **D** views your deck, **M** mutes the procedural
  WebAudio sound.

## Content

- 168 cards (6 factions × 28), each with procedural SVG art, cost, rarity
  (Common/Uncommon/Rare/Legendary) and readable effect text; every card can
  be upgraded.
- 12 rival duelists with distinct portraits, quotes, HP and intent patterns
  (attack / block / buff / hex / heal / charge), plus elite and boss scaling.
- 24 relics, 18 choice events, 5 acts with branching node maps, shops,
  campfires, treasure, meta-progression (wins, best act, Ascension unlocks,
  cards seen) in localStorage.
- Procedural WebAudio sound effects, animated card fan, damage floaters,
  ember particles — all generated in code, zero external assets.

## Architecture

- `game/index.html` + `game/src/style.css` — table, cards, screens.
- `game/src/data.js` — factions, the 168 cards, relics, rivals, events.
- `game/src/art.js` — procedural SVG card scenes, icons, rival portraits.
- `game/src/audio.js` — procedural WebAudio effects.
- `game/src/game.js` — run/map/battle engine, screens, keyboard, save/load,
  deterministic screenshot staging (`?shot=title|battle|map|win|loss&seed=N`).
- `main.ts` (Node 22, stdlib only) — copies `game/` and `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the
  vendored `vendor/makefun-game.ts` from the official kit, unchanged.

MIT licensed. Original idea, names, art and sounds.
