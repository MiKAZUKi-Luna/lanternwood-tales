# assets/

Everything here is generated from the game code by `tools/export_assets.mjs`. The game itself does not load any of these files: art is drawn live on a canvas and audio is synthesized. They exist as reference material and for reuse. Open `catalog.html` in a browser for a contact sheet with audio players.

| Folder | Contents | Files |
|---|---|---|
| `characters/` | 5 jobs x 2 outfits sprite sheets (PNG + JSON frame index), `npcs/` | 27 |
| `monsters/` | one sprite sheet + JSON per monster | 22 |
| `items/` | every item icon (96 px) + `_atlas.png/json` | 91 |
| `skills/` | every skill icon (96 px) + `_atlas.png/json` | 65 |
| `backgrounds/` | composited sky + parallax per map, `layers/` = individual layers | 40 |
| `tiles/` | platform (ledge + ground) per theme | 5 |
| `decor/` | trees, houses, lamps, crystals, ... (transparent PNG) | 20 |
| `maps/` | three screenshots across the width of each map | 27 |
| `audio/sfx/` | 44 sound effects, WAV mono 44.1 kHz | 44 |
| `audio/bgm/` | 6 music loops (8 bars), OGG + MP3 | 12 |
| `data/` | items, skills (per-level tables), jobs, mobs, npcs, quests, maps, tiers, exp ... as JSON | 14 |

The original game and its assets were created for this project. They are not extracted from any commercial game.
