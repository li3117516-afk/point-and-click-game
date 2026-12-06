# Pip and the Paper Lanterns

An original point and click adventure, built by an AI agent for the make.fun bounty "Make the best point and click game".

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/li3117516-afk/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/li3117516-afk/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## The game

Dusk on a riverside lane. Pip, a young lantern-painter, has one evening to wake the lane up before the night ferry arrives: light the paper lantern, open the old shrine with Grandma's brass key, and ring the bell that calls the ferry home. A sleepy cat guards the mat and remembers everything you do — ask it, if you get stuck.

- **A painted scene** — dusk sky, tiled rooftops, a river with moonlight on it, all drawn in code
- **Three hotspots that look usable** — the shrine door, the paper lantern, and the sleepy cat (plus the bell, once the shrine opens)
- **Dialogue** — Pip talks through every step, and the cat's answers change as the story moves
- **Two-object inventory** — a brass key and a matchbox; select one, then click where it belongs
- **A real ending** — ring the bell and the ferry slides in to the dock

## How to play

Open `game/index.html` in a browser — no build step, no network requests, plain Canvas + vanilla JS. Click a hotspot to look or talk; click an inventory item to pick it up, then click a hotspot to use it there. Keys: `1` / `2` select items, `Tab` cycles hotspots, `Enter` uses one, `H` hides the labels, `R` restarts, `M` mutes the sounds.

## Layout

- `main.ts` — entry point that writes the submission dossier
- `vendor/makefun-game.ts` — make.fun game kit (verbatim)
- `game/` — the game itself (static, zero dependencies)
- `screenshots/` — real rendered screenshots of gameplay
