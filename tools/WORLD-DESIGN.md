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

## The Murim continent's own systems (cultivation.js, murim.js)

- **Spirit herbs** are vault materials: each of the 40 herbs in `CULTIVATION.herbs` is built in four ages ("Frostvein
  Lotus (1,000-year)", grades 2/4/7/10, `m.herb = {n, age, b}`) by `buildapp.js`, found only on the continent. Refining,
  loot (`murimLoot`), alchemists' shops (`murimShop`) and foraging by region (`murimForage`, `MURIM_FORAGE`) all use them.
- **Beasts of the continent** come from two lists in the same form (`name|CR|plan|description|where`): `JIANGHU.monsters`
  and `CULTIVATION.bestiary` (50 more, including the ten named spirit beasts). Both get stat blocks, ranks, cores and
  harvest parts from the build. Add a beast to one list only.
- **The Talisman school** is a school of magic of the continent only: its spells are the TALISMAN block of
  `data/spells-extra.js`; `SCHOOL_INFO.Talisman` and `MAGIC_TOWERS.Talisman` (the Vermilion Ink Hall, Hwaseong). No class
  has it: a caster opens it after the DM marks `c.talisman` (studied there). Talismans are inscribed with a spell slot
  that stays spent until the talisman is torn (`talBind`, owner's balance rule 2026-12-02); anyone who carries one tears it.
- **Shared between players** only through characters (campaigns share characters, not store keys): the party's own sect
  lives on its founder (`c.cult.founded`), a sect's notice board is copied onto every member (`c.cult.board`).
- **Rules decided by the owner**: power dice ×realm; an Action Surge repeats the attacks, not a technique; the Central
  Archives has no place in the world.

## Before you add

1. Search these files for the name first: a sect, beast or place may already exist under another session's work.
2. Prefer extending an existing list over a new parallel one.
3. Keep the owner's decisions above unless the owner changes them.

## Map state at the table (this site's maps)

- The party's place (`c.mapAt`), the last saved journey (`c.mapTrail`) and the places the DM has revealed (`c.mapSeen`)
  are copied onto every party character, so players see them (the same rule as the sect board). Unrevealed hidden
  places stay on the DM's device (`store 'mapsecrets'`). Code: `mapOvHTML` / `mapToolsHTML` in `jianghu.js`.
- Dragonfall's hooks, people and the elders' lairs are in `data/dragonfall.js` (`hooks`, `npcs`, `lairs`).

Added on 2026-12-05:
- Close-ups (`MAP_CLOSE` in jianghu.js) are crops of the owner's sheets in `tools/data/maps/close-*.jpg`, made by cropping a
  percentage box and doubling the size. They are not repainted. A close-up's places come from its parent map, moved
  into the box, so a place added to the parent shows on the close-up too.
- Fog of war is shared on the characters as `c.mapFog = {t, m:{mapId:[squares]}}` (a 10 by 10 grid, squares 0 to 99).
- Standing is shared on the characters as `c.jhStand = {t, s:{name:-3..3}}`. Martial Cultivation's own standing data
  (`c.cult.contrib`, `face`, `sect`) is separate and stays with that page.
- Seasons: a 360-day year, with spring from day 1, summer from 91, autumn from 181 and winter from 271 (`calSeason`).
- A tournament from the Realms page writes `store 'murim'.tour` in the Murim tracker's own shape
  (`{names, rounds:[[{a,b,w}]]}`), so it is fought there with `murimFight`.
- Past journeys are shared on the characters as `c.mapTrails` (the last 12 legs). A saved journey also clears the fog of
  war along its line.
- Festivals (`FESTS` in jianghu.js) fall on fixed days of each season, for each land.
- A Shop can name the faction whose town it is (`shop.fac`); its price change then follows the party's standing there.

- The Laws of Pangea (`LAWS` in jianghu.js, from `archive/pangea/`): each capital's people, the law that holds it, its
  court, its heaviest penalty, what it forbids (patterns matched against the party's `inv` and `gear`) and a DM hook.
  The travel planner uses the capital nearest the destination.
- Bounties are shared on the characters as `c.bounty = {t, L:[{id, on, gp, why, day}]}`. Standing falling to −3 posts
  one (250 gp). Hunters come on the road to a land whose capital, or one of whose factions, posted it.
- Trade goods (`GOODS`): base price, where they are cheap (×0.7) and where dear (×1.5); winter raises food and furs,
  autumn lowers grain and wine, a festival in the land within three days adds a fifth. Tolls are 5% on Pangea's
  roads, port fees 3% by sea, and each fight on the road loses a tenth of the cargo.
- The rumour board and the combat weather are the DM's alone; the weather can be turned off (`store 'cbwx'`).
- The Forge's commission board is shared on the characters as `c.fcShared = {t, day, list, comm}` (the board's orders
  and the taken ones); the newest copy wins. It keeps to the campaign calendar: 15 orders, five more each week.
