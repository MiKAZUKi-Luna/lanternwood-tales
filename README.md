# Lanternwood Tales

A lantern-lit 2D side-scrolling action RPG that runs from a **single HTML file**. Pick a job, climb ropes and ledges, clear four zones, beat the Elder Stumpgrom, and dive into the endless Depths. All art is drawn by code and all audio is synthesized by code, so the game loads no image or sound files.

*เกมแอ็กชัน RPG 2D มุมมองด้านข้างในบรรยากาศแสงตะเกียง เล่นได้จากไฟล์ HTML ไฟล์เดียว ภาพและเสียงทั้งหมดสร้างด้วยโค้ด*

![Village at golden hour](docs/previews/10_village_golden_hour.jpg)

## Play

- **Locally:** download the repository and open `game/lanternwood-tales.html` in a desktop browser (Chrome, Edge, Firefox). No install and no internet needed.
- **Online (optional):** enable GitHub Pages (Settings > Pages > Deploy from branch `main`, folder `/ (root)`), then open `https://<your-user>.github.io/<repo>/`. The root `index.html` redirects to the game.

Progress is saved in the browser (`localStorage`). Use the same browser and profile to continue. Google Fonts load when online; the game falls back to system fonts offline.

## Features

- **4 jobs x 3 ranks:** Warrior, Mage, Archer and Thief, each with 4 skills per rank (48 job skills plus 3 Beginner skills). Rank-ups at Lv 20 and Lv 40 through Captain Rowan's trials; level cap 60.
- **Skills with different mechanics:** shockwaves, black holes, traps, chain lightning, marks, summons, stealth and ambush, teleports, turrets, leeching and thorns. Each rank brings mechanics the earlier ranks do not have.
- **5 hand-built maps:** village, meadow, grove, crystal hollow and the boss den, with multi-tier platforms, ropes and parallax backgrounds.
- **Boss:** Elder Stumpgrom with slam waves, spikes, minions and a charge. Warden Moss unlocks four difficulty tiers and Warden Seals for special rings.
- **The Depths:** an endless roguelite mode with scaling floors, boons, a boss every 10 floors and Delve Tokens for the top gear tiers.
- **Economy and gear:** 7 equipment tiers (Wooden to Eclipse), scroll upgrades, shops, potions, 21 quests and 7 NPCs.
- **Lantern lighting:** ambient light per map, bloom, god rays, fog and particles, with a Low quality mode that is also selected automatically on slow machines.
- **Touch controls** for phones and tablets (not yet tested on a physical device).

| Village | Grove | Crystal Hollow |
|---|---|---|
| ![](docs/previews/10_village_golden_hour.jpg) | ![](docs/previews/12_grove_fireflies.jpg) | ![](docs/previews/13_crystal_hollow.jpg) |

![Characters by job and rank](docs/previews/17_characters_by_job_rank.jpg)

More screenshots are in [`docs/previews/`](docs/previews/).

## Controls

| Key | Action |
|---|---|
| Arrow keys | Move. **Up** climbs ropes, enters portals and talks to NPCs; **Down** crouches or climbs down |
| Space | Jump (Down + Space drops through a ledge; Space + direction jumps off a rope) |
| Z | Basic attack (hold to repeat) |
| X C V B A S D F | Quick slots (skills and items, bound in the Skills window) |
| 1 / 2 | Drink the best HP / MP potion |
| I E T K Q M | Inventory, Equipment, Character stats, Skills, Quests, World map |
| Esc | Close windows, cancel a scroll, open the menu |

## Repository layout

```
lanternwood-tales/
├── index.html          redirects to the game (for GitHub Pages)
├── game/               lanternwood-tales.html, the built single-file game
├── src/                source modules, a_head.html and build.sh
├── assets/             exported sprites, icons, backgrounds, audio and JSON data (see assets/README.md)
├── tools/              asset exporter, catalog builder, map connectivity checker
└── docs/               design guide (Thai), AI specification (English), changelog, previews, PDFs
```

## Build from source

Requires a Unix-like shell (Git Bash or WSL on Windows). Node.js is optional and only used to syntax-check the output.

```bash
bash src/build.sh
```

`build.sh` concatenates the modules in a fixed order into `src/game.js` (a temporary file, not committed), wraps it with `src/a_head.html` and writes `game/lanternwood-tales.html`. Module order matters because later modules call earlier ones at load time:

`b_data` `c1_art_char` `c2_art_mobs` `c3_art_world` `c4_art_icons` `d_audio` `e_world` `e2_light` `f_player` `g1_mobs` `g2_combat` `g3_newskills` `h1_ui` `h2_ui` `h3_ui` `h4_dev` `h5_depths` `i_main`

Edit the modules in `src/` and rebuild. Do not edit `game/lanternwood-tales.html` by hand.

| Module | Role |
|---|---|
| `b_data` | all game data: jobs, skills, items, monsters, maps, quests |
| `c1`-`c4` | art painters: characters, monsters, world, icons |
| `d_audio` | synthesized sound effects and music |
| `e_world`, `e2_light` | map handling and the lighting system |
| `f_player` | stats, damage formula, inventory, level-up, movement |
| `g1`-`g3` | monsters and AI, combat, skill mechanics |
| `h1`-`h5` | UI windows, dialogs, save/load, dev panel, the Depths |
| `i_main` | input and the main loop |

## Assets and tools

`assets/` holds everything exported from the game (sprite sheets, icons, backgrounds, 44 sound effects, 6 music loops, JSON data tables). Open `assets/catalog.html` for a contact sheet. To regenerate them see [`tools/README.md`](tools/README.md).

## Hidden developer panel

Open the menu (Esc) and tap the version text 7 times. A Dev Panel button then appears in the menu (it has no keyboard shortcut). It can set level, job and rank, add items, warp between maps and more, and it unlocks the dev-only Devil job. It is meant for testing, and saves made with it are marked as cheated.

## Documentation

`docs/` holds the design knowledge gathered while building the game, written to be reused as a role model for new games made with AI.

- Thai guide for people: [`01`](docs/01_TH_guide_vision_and_principles.md), [`02`](docs/02_TH_guide_working_with_AI.md), [`03`](docs/03_TH_guide_lessons_learned.md), [`04`](docs/04_TH_guide_building_new_game_with_AI.md)
- English specification for AI assistants: [`10`](docs/10_AI_SPEC_overview_architecture.md) to [`16`](docs/16_AI_SPEC_user_rules_and_collab_protocol.md)
- PDF versions in [`docs/pdf/`](docs/pdf/) and release notes in [`docs/CHANGELOG.md`](docs/CHANGELOG.md)

When a document disagrees with the source code, the code is correct.

## Known limitations

- Skills added in the later rank 2 and 3 expansion are verified to work, but their damage, MP cost and level requirements are not play-tested for balance.
- Audio is simple synthesized sound.
- Mobile play has not been tested on a physical device.

## Credits and legal

Created by Kop, built together with Claude (Anthropic). The genre structure (jobs, quick slots, ropes, scrolls, portals) is inspired by classic 2D side-scrolling MMORPGs. All names, art, music and content are original and no assets from any commercial game are used. "MapleStory" is a trademark of Nexon; this project is an independent homage and is not affiliated with or endorsed by Nexon.

License: not yet chosen. Until a `LICENSE` file is added, all rights are reserved by the author.
