# The Lighthouse Keeper's Last Night

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/w04227518-sudo/escape-room-01/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/w04227518-sudo/escape-room-01/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game built for the make.fun bounty **"Make the best escape room game"** ($100 in USDC, top 50).

A storm has locked you in the lighthouse lamp room. The keeper's door has
three locks — a brass key, a keypad code, and three symbol dials — and you
have twelve minutes before the light goes out.

## How to play

- **Search the room.** Click the coat, shelves, desk, plant and rug.
- **Drag items** from your inventory onto where they belong (or click to
  select, then click the spot).
- **Wind the gramophone** and repeat its four signal bells from memory.
- **Bend the beacon beam** through a prism — drag the lamp until the rainbow
  lands on the painting and burns the hidden code through the varnish.
- **Rebuild the gearworks** with three hidden gears to reach the brass key.
- Hints unlock after 20 seconds without progress and cost 30 seconds.
- Every new night reseeds the code, symbols, bell order and hiding spots.

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in program (copies `game/` + `screenshots/` to `/output` and writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

All art is drawn with canvas paths at runtime and every sound is synthesized
with WebAudio — there are no image or audio assets.

## License

MIT
