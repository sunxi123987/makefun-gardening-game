[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sunxi123987/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sunxi123987/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpatch Garden

A pocket gardening game for the [make.fun best-gardening-game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant
seeds, keep the soil watered, harvest at the right moment — and chase the
season's bonus crop for double coins. One garden, four seasons, 40 days.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Mouse and keyboard.

- **Click a plot** with the watering can in hand to plant the picked seed, or
  to water a growing crop.
- **1–6** pick a seed, **W** watering can, **H** harvest basket, **B** buy one
  seed of the picked crop, **Space** end the day, **R** restart.
- Watered crops grow twice as fast. Dry soil two days in a row wilts a crop —
  water it to revive it. Ripe crops glow gold; click them with the basket to
  harvest for coins. The season's bonus crop pays double.

## The crops

| Crop | Days to ripen | Seed | Sells | Bonus season |
| --- | --- | --- | --- | --- |
| Dew Lettuce | 2 | $2 | $4 | Spring |
| Sunbean | 3 | $3 | $7 | Summer |
| Starcarrot | 4 | $4 | $10 | Autumn |
| Ember Pepper | 5 | $6 | $14 | Autumn |
| Moonmelon | 6 | $7 | $18 | Summer |
| Cloudberry | 7 | $9 | $24 | Winter |

## Layout

- `game/index.html` — the page; everything is drawn on one canvas.
- `game/src/config.js` — crops, seasons, palette, tuning numbers.
- `game/src/random.js` — the seeded generator for garden decoration.
- `game/src/world.js` — the rules: planting, watering, wilting, harvest, days.
- `game/src/layout.js` — where every panel, bed and button sits.
- `game/src/input.js` — mouse and keyboard, mapped to moves on the world.
- `game/src/render.js` — everything the player sees, drawn from the world.
- `game/src/shots.js` — the deterministic `?shot=` scenes for screenshots.
- `game/src/main.js` — boot, frame loop, sounds, particles, `?autotest=1`.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game in headless Chrome, 1280×720.

## Screenshots

1. `1-mid.png` — summer, mid-growth: ripe, growing and wilted crops together.
2. `2-title.png` — the title card over a spring morning.
3. `3-harvest.png` — autumn harvest: ripe beds and a full harvest basket.
4. `4-season.png` — winter arrives with its season banner.

## License

MIT — see `LICENSE`.
