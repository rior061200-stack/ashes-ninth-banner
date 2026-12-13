[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/rior061200-stack/ashes-ninth-banner/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/rior061200-stack/ashes-ninth-banner/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Bounty: https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600

# ASHES OF THE NINTH BANNER — 12 battles, 8 unit classes, 24 skills, 36 relics, 3 endings

Eight banners marched away from the bridge town. The ninth stayed.
One chained system: **terrain and height change range and damage, a
shove drops enemies into river and fire, the banner's morale rises and
falls with every rescue and every fall — and reorders every turn that
follows — and whoever survives carries wounds and relics into the next
battle.**

![Mid-battle on Seven Bridge: blue move tiles, red attack range, turn order, morale meter](screenshots/1-battle-seven-bridge.jpg)

## The game

- **12 named battles** — Toll Gate to Dawn over the Ninth Banner —
  each a map that ends: hold the bridge 6 turns, defeat the captain,
  escort the bell-keeper, reach the far bank.
- **8 unit classes, 24 skills**: Blade, Spear, Archer, Mender, Shield,
  Shade, Banner-Bearer, Ember-Keeper — sword, spear, bow, staff,
  shield, twin knives, banner pole and fire pot read by silhouette.
- **Blue move tiles, red attack range**, turn-order portraits, HP bars
  with numbers, and a damage forecast that shows its arithmetic
  (cover, height) before you commit.
- **Terrain changes the plan**: forest is cover (−3 damage), a hill
  gives +1 range and +damage, the river slows (cost 3) and drowns the
  pushed (−12), the shrine heals 6, fire burns 8 and spreads, and a
  push into fire deals 14. The push arrow shows the cause before the
  effect.
- **Banner morale 0–100**: a fallen ally −18, a heal +8, a hazard push
  +14. High morale: heroes +1 move and act sooner. Broken morale:
  −1 move and the enemy strikes first. The meter and the turn order
  move together, on screen.
- **A real enemy AI**: BFS pathfinding around terrain, target priority
  (the wounded, the mender, the banner-bearer), pushes toward river
  and fire, seeded tie-breaks.
- **36 relics**: choose 1 of 3 after every battle — Bridge Nail pushes
  1 extra tile, Forest Chapel makes forest heal, Ashen Standard holds
  morale when a captain falls.
- **The roster remembers**: wounds (scarred arm · move −1) and
  permadeath carry across all 12 battles. **3 endings** decided by
  who survives and whether the banner still flies.
- Procedural WebAudio (sword, bowstring, splash, shrine bell, banner
  cloth), mouse + keyboard, fully offline static files.

## Controls

Click hero → blue tile moves · red foe attacks · **P** push ·
**Space** end turn · **Tab** next hero · arrows cursor ·
**C** campaign · **R** roster · **D** relic draft (choose 1 of 3) ·
**M** mute.

## Run

Open `game/index.html` in a desktop browser, or `node serve.ts` and
visit http://localhost:8080. Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts`.

MIT licensed. Built for the make.fun turn-based tactics bounty.
