# AI SPEC 10 - Overview and Architecture

Audience: an AI coding assistant that will build a NEW game using "Lanternwood Tales" (LT) as the reference implementation.
Read order: 10 -> 16 (rules) -> 11 -> 12 -> 13 -> 14 -> 15. All numbers come from the shipped source (v23) unless marked *(inferred)*.

## 1. What LT is
- Genre: 2D side-scrolling action RPG in the style of MapleStory (jobs, ranks, quick slots, ropes, one-way ledges, scrolls, portals, bosses) with a warm J-RPG atmosphere (lantern light, soft particles, gentle music).
- Delivery: ONE self-contained HTML file (~377 KB), no external assets. All art is drawn live with Canvas 2D vector painters; all audio is synthesized with WebAudio. No third-party or copyrighted assets.
- Scope at v23: 5 jobs (4 public + 1 dev-only) x 3 ranks, 63 skills, 5 hand-built maps + endless "Depths" roguelite mode, 1 boss with 4 difficulty tiers, 7 equipment tiers, 21 quests, 7 NPCs, ~44 SFX, 6 BGM loops, level cap 60.
- Viewport: fixed logical 1024x576 (`VW`,`VH`), scaled to fit window. Touch controls appear automatically.

## 2. Module layout (concatenated in this order by `build.sh`)
| Module | Role |
|---|---|
| a_head.html | CSS + DOM skeleton (canvas `#cv`, HUD, windows, dialog layers) |
| b_data.js | ALL data: constants, `JOBS`, `WT`, `TIERS`, `ITEMS` (generated), `SHOP`, skills `SK`/`JOB_SKILLS`, `MOBS`, `DEN_TIERS`, `NPCS`, `QUESTS`, `MAPS` |
| c1_art_char.js | `drawChar(g,o)` character painter, hair/skin/outfits, weapons (`paintWeapon`), job colors `JOBC`, tier gems `TIERGEM`, `sparkle()` |
| c2_art_mobs.js | monster painters + boss painter |
| c3_art_world.js | parallax backgrounds, platforms, decor (trees, lamps, houses, crystals) |
| c4_art_icons.js | item icons `drawItemIcon`, skill icon glyphs `drawSkillIcon` |
| d_audio.js | WebAudio synth: SFX table + step-sequencer BGM |
| e_world.js | map loading, camera, collision helpers, portals, decor generation |
| e2_light.js | lantern-lighting module: ambient overlay, point lights, bloom, sun, shafts, fog, ambient particles, foreground foliage; High/Low quality (`FXQ`) |
| f_player.js | player creation, `recalc`, `rollDamage`, inventory, scrolls, level up, job change, movement/physics, `drawPlayer`, `drawAura` |
| g1_mobs.js | mob spawning/AI (walker/hopper/flyer/boss), `hurtPlayer`, drops, hazards, mob rendering |
| g2_combat.js | `strike`, `killMob`, `basicAttack`, `castSkill`, projectiles, zones, summons, FX |
| g3_newskills.js | later skill mechanics: leap, shift (blink-nova), chain, mark, beam, doom, turret, thorns, hound/clone/wisp summons |
| h1_ui.js | tooltips, HUD, minimap |
| h2_ui.js | windows (inv, equip, stat, skill, quest, map, menu, shop) via `WINDEFS` |
| h3_ui.js | title, character creation, NPC dialogs, save/load, settings |
| h4_dev.js | dev panel (cheat console) |
| h5_depths.js | Depths endless mode (floors, boons, tokens) |
| i_main.js | input, resize, main loop `frame()`, init |

Build: `bash build.sh` -> concatenates modules in that order into `game.js`, prepends `a_head.html`, wraps in `<script>`, writes `lanternwood-tales.html`, runs `node --check`.

## 3. Global state
- `G` = global game object: `G.P` (player), `G.map`, `G.mobs`, `G.drops`, `G.hazards`, `G.mprojs` (mob projectiles), `G.run` (Depths run or null), `G.cam`, `G.t` (time), `G.dt` (clamped 0.05), `G.hold` (hit-stop timer), `G.shake`, `G.flash`, `G.mode` ('title'|'create'|'play'), `G.keys`, `G.edge`, `G.sched` (delayed callbacks), `G.fam` (summon).
- UI state `UIS` (open windows `UIS.wins`, selected tab, scroll mode). Dialog state `DLG`.
- Physics constants `PHYS = {g:1900, walk:195, jump:680, climb:122, acc:1700, fric:1500}`.

## 4. Main loop (i_main.js `frame`)
1. `dt = min(0.05, delta)`.
2. If playing: if `G.hold > 0` (hit-stop) decrement and SKIP the step, else `stepGame(dt)`: held attack -> `updatePlayer`, `updateMobs`, `updateHazards`, `updateDrops`, `updateProjs`, `updateFx`, `updateSched`, `updateBuffs`, `scanNear`, camera; autosave every 30 s; HUD every 0.08 s, minimap 0.1 s, buff UI 0.2 s, chat fade 0.4 s, window refresh 0.3 s.
3. Screen shake and white flash decay; render `renderWorld(g, G.t)`.
4. Whole frame wrapped in try/catch with an error counter (`_errs`) so one bad frame never kills the loop.

## 5. Design patterns worth copying
- **Data-driven everything**: items are generated from `TIERS` x slot tables; skills are declared with `S(job,{...})` using per-level closures (`cost:l=>...`, `pct:l=>...`); maps are plain arrays of platforms/ropes/portals.
- **Skill type dispatch**: `castSkill` switches on `sk.type`; new mechanics are added in a separate module (`g3_newskills.js`) and called by fall-through, keeping the original file stable.
- **One painter, many callers**: `drawChar(g, o)` is used for in-world player, NPCs, title preview, equipment preview, dash after-images and the asset exporter. Option `o.px = {job, rank, at, ht, wt, bt, demon}` carries the "look" derived from `playerLook()`.
- **Delayed events** via `G.sched.push({t, fn})` (not setTimeout) so they respect hit-stop.
- **Quality switch** `FXQ.q` ('high'|'low') with automatic downgrade if frame time is high (tests set `FXQ.auto=false`).
- **Asset exporter** (`export_assets.mjs`) runs the real game code in headless Chromium to dump sprite sheets, icons, backgrounds, JSON data and audio - assets can never drift from the game.

## 6. Constraints that shaped the design
- Must run offline from a double-click; no build tooling required for the player.
- Delivery packaged as a zip with hard limit 30 MiB (31,457,280 bytes). Map screenshots were quantized to 256 colours to fit; never re-export maps over the packaged ones.
- Published also as a hosted artifact; saves use browser `localStorage` (`lw_save`, `lw_set`, `lw_dev`).
