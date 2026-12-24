# open-world-game-1224

![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg) ![rank](https://make.fun/badge/best-open-world-game-20261224-0000/a5044673838-gif/open-world-game-1224/rank.svg) ![reward](https://make.fun/badge/best-open-world-game-20261224-0000/a5044673838-gif/open-world-game-1224/reward.svg)

**Lantern Vale** — an original open-world courier adventure that runs offline
in desktop Chrome from plain static files. Entry for the make.fun bounty
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

Five beacons have gone dark across the vale. You are the lantern courier:
cross meadow, pinewood, the Mirror Lake plank bridge, snowfields and desert —
on foot or in the little brass buggy — relight every beacon, and bring the
Lantern Festival home to Clocktower Village.

## The world

One continuous 3400×2600 vale with six biomes (meadow, pine forest, lake,
snow peaks, desert, coast) and ten named landmarks joined by a road network:
Clocktower Village, Market Square, Windmill Hill, Pinewood Camp, Mirrorfall,
the Star Observatory, the Sunken Ruins, Ember Oasis, Lantern Harbor and
Gullspire Lighthouse. Named villagers stroll their home turf with dialogue,
sheep, deer, rabbits, ducks and goats wander the biomes, and a full day
cycle turns the vale blue at dusk while lamps, windows and lit beacons glow.

## The task

A six-step quest chain relights the beacons at the Windmill, Mirrorfall, the
Observatory, the Ruins and Gullspire Lighthouse, then sends you home for the
festival fireworks. The quest panel always shows the current task and its
distance in paces; a dashed gold route and guide lanterns lead you along the
roads, on the always-visible minimap and in the world. Along the way, collect
24 hidden star shards and coins sprinkled along the routes.

## Controls

- **WASD / arrow keys** — walk (the world can be crossed entirely on foot)
- **Shift** — sprint, draining the stamina bar
- **E** — talk to villagers, hop into / out of the brass buggy, light a beacon
- **Space** — hop
- **M** — full map of the vale with landmarks and your route
- **Mouse click** — walk or drive to a spot
- **R** — after the festival, start a fresh day of rounds

The buggy is parked by the village fountain. It is faster on roads than
off them, kicks up dust, and its lantern headlights light the way at night.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/world-data.js` — landmarks, roads, quest chain, villagers
- `game/src/terrain.js` — biomes, water, decor scatter, pre-rendered ground
- `game/src/render-world.js` — trees, houses, landmark buildings, buggy
- `game/src/render-actors.js` — the courier hero, villagers, animals
- `game/src/hud.js` — quest panel, minimap, full map, banners, title
- `game/src/input.js` — keyboard and mouse
- `game/src/quests.js` — quest state and route waypoints
- `game/src/audio.js` — WebAudio oscillator sound effects
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `game/src/main.js` — game loop, movement, driving, day cycle
- `main.ts` — hand-in program: copies `game/` and `screenshots/` out and
  writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny static server for local play
- `screenshots/` — four real browser renders (`1-cover.jpg` is the cover)

All art is drawn in code on a canvas; all sound is WebAudio oscillators.
No network requests, no external assets.

## Run it

Play in the browser (Node 22+):

```sh
node serve.ts
# open http://localhost:8080
```

Produce the hand-in output (`game/`, `screenshots/`, `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
