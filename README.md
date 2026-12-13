# Ember Ledger

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/liule120523-cell/makefun-ember-ledger/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/liule120523-cell/makefun-ember-ledger/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Eight floors of branching rooms. One dragon auditing the books. **Ember
Ledger** is a complete roguelike deckbuilder: climb the map, fight with a
hand of cards, and build a deck strong enough to survive the Archivist.

- **Real deckbuilding** — win 1 of 3 cards after every battle (or skip to stay
  lean), upgrade at rest sites, buy and *remove* cards at the shop, gamble at
  events, collect relics from elites and treasure.
- **Telegraphed intents** — every enemy shows its next move with a number
  (⚔️ Attack 13, 🛡️ Block, 💢 Strength, 🌀 debuff). Plan the exact Block you
  need, or kill it first.
- **Energy & piles** — 3 Energy a turn, 5 cards drawn, draw / discard /
  exhaust piles you can inspect mid-battle.
- **Status synergy** — Vulnerable, Weak, Poison, Strength, Thorns and
  keep-your-Block powers combine into plans: Expose the Seam → Final Audit
  for double damage, Ink Venom ticking behind a Vault Door.
- **A map that ends a run** — battles, elites, rests, shops, events and
  treasure branch across 8 floors and converge on the boss, THE ARCHIVIST.
- Damage numbers, screen shake, synthesized WebAudio sound, keyboard play
  (1–5 cards, Space ends turn), seeded runs — no assets, no network, no
  build step.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Screenshot poses used for
`screenshots/` are real game states: `?shot=battle`, `?shot=map`,
`?shot=reward`, `?shot=boss`.

Hand in the entry (copies `game/` + `screenshots/` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/cards.js` — the card pool, starter deck and relics (pure data)
- `game/src/enemies.js` — bestiary and telegraphed intent machines
- `game/src/map.js` — the 8-floor branching run map
- `game/src/combat.js` — energy, piles, block, statuses, enemy turns
- `game/src/render.js` — battle / map / reward / shop / event screens
- `game/src/audio.js` — synthesized sound bank
- `game/src/rng.js` — seeded deterministic randomness
- `game/src/main.js` — run controller and screenshot staging

MIT licensed. An original game built for the make.fun roguelike deckbuilder bounty.
