# World design: one plan for the maps, the Murim continent and Dragonfall

A short guide for anyone (or any session) adding to the world, so new work builds on what is there instead of beside it.
Read it before adding ranks, sects, maps, cores or places.

## The world

- **Pangea** is the great continent of the Human Realm (the owner's world sheet, 2026-12-01). The Human Realm's map is the
  whole sheet: Pangea, **Dragonfall Island** off its south-east, and **the Jianghu** (the Murim continent: two continents)
  to the east.
- **The Central Archives** is this site's archive page (the Archives tab), not a place in the world. In the world, six
  city libraries each hold part of the knowledge (`JIANGHU.libraries`).

## One source for each thing

| Thing | Where it lives | Notes |
| --- | --- | --- |
| Martial Cultivation (realms, techniques, manuals, the ten sects, lineages, herbs, spirit beasts, regions, events) | `tools/data/cultivation.js`, `tools/app/parts/cultivation.js`, `tools/app/parts/murim.js` | The ten sects and eight regions here are the core. Add sects here, not elsewhere. |
| The Jianghu (rank ladder, mana cores, extra factions, named masters, hooks, city libraries, its monsters, its map) | `tools/data/jianghu.js`, `tools/app/parts/jianghu.js` | Factions here are only the ones that are *not* sects (alliances, families, the Black Road, the Hall of Silent Knives, the Keepers). |
| Dragonfall Island (quarters, clans, dragonborn, bloodline mixes, its map) | `tools/data/dragonfall.js`, `tools/app/parts/jianghu.js` | |
| Maps (world, Jianghu, Dragonfall) | `tools/data/maps/*.jpg`; places in `REALM_MAPS` (`search-home.js`), `JIANGHU.map`, `DRAGONFALL.map` | One map system: `mapSecHTML()` in `jianghu.js`. |

## Ranks: one ladder for everyone

Eight ranks by **level**, for characters and monsters alike (owner's choice, 2026-12-01): Third-rate 1-3, Second-rate 4-6,
First-rate 7-10, Peak 11-20, Transcendent 21-40, Profound 41-60, Life-and-Death 61-80, Natural 81-100.
Use `jhRank(level)` / `monRank(monster)` / `cultRank(character)`. Manual grades (`MURIM_MRANK`) are a separate thing.

## Mana cores

Every monster carries a core of its rank (`monCore`); humanoids and constructs have none; the undead carry tainted cores.
Named spirit beasts (`cultivation.js` beasts) keep their own special cores on top. Prices, harvesting, absorbing and
impurity are in `JIANGHU.cores`.

## Maps

- Markers follow the owner's key: hollow circle = capital, dot = town/city, small dot = village, the mine sign, star =
  dungeon or tower, X = port city. The site adds: red diamond = sect seat, element diamond = clan seat.
- Positions are percentages of the picture. Pangea's places were matched from the first map to the nearest marker of
  their kind on the new sheet; where a capital had no circle nearby, the nearest town became the capital (owner's rule).
- The pictures are drawn from the owner's photos by scripts (not in the repo); to change a picture, redraw it, do not
  paint over it.

## Before you add

1. Search these files for the name first: a sect, beast or place may already exist under another session's work.
2. Prefer extending an existing list over a new parallel one.
3. Keep the owner's decisions above unless the owner changes them.
