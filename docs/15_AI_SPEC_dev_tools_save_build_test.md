# AI SPEC 15 - Dev Tools, Save Format, Build and Test Pipeline

## 1. Dev panel ("Dev Lantern", h4_dev.js)
- Purpose: let the developer jump to any state to test content quickly. NOT a player feature.
- Activation rule (user-dictated): the Menu shows version text; tapping it **7 times** unlocks dev mode; unlock persists in `localStorage['lw_dev']`; only after unlock does the Menu show a **Dev Panel button**. That button has **no keyboard shortcut** (the backquote shortcut was removed on request).
- Dev-only content: the Devil job appears ONLY inside the Dev Panel class row (and `class devil`); NPC job dialog offers only the 4 public jobs.
- Window geometry: `WINDEFS.dev = {title:'Dev Lantern', w:372, pos:[300,6]}`, body `max-height:330px` with scroll, so it fits the 1024x576 stage.
- Command console (`devRun(line)`): `help`, `class JOB [RANK]` (beginner|warrior|mage|archer|thief|devil), `job NAME`, `rank`, `level N`, `exp N`, `ap N`, `sp N`, `fixsp`, `money N`, `item ID [qty]`, `warp MAP`, `maps`, `skills` (max all), `quests` (finish all), `delve N`, `god`, `kill` (one-hit), `inf` (unlimited HP/MP), `heal`, ...
- Cheated saves are flagged (`cheat:true`).
- `class JOB 3` does NOT set level; combine with `level 60`.
- `devSpTotals(P)` recomputes the SP each pool *should* have (b, j1 = 3+3*(min(lv,20)-9), j2 = 6+2*(min(lv,40)-20), j3 = 6+2*(lv-40)) for `fixsp`.

## 2. Save format
- Key `lw_save` (JSON): `{v:1, name, look, job, rank, lv, exp, ap, apLeft, sps, cheat, spv:2, skills, slots, inv, eq, mesos, quests, hp, mp, kills, playTime, ending, denClear, denTier, mapId, delve}`.
- Map id saved as `hollow` if in the boss den, `village` if inside the Depths.
- Settings key `lw_set` (user settings such as audio and visual quality). Dev unlock key `lw_dev`.
- Autosave: every 30 s (not dead, not transitioning), on map change, and on exit. Wrapped in try/catch (storage may be blocked).
- Migration: `spv` (SP scheme version). Old saves (spv<2) get SP recomputed in `loadGame` so rank 2/3 pools match the 2-SP-per-level rule.

## 3. Build
```
bash build.sh        # in src dir; needs Node only for `node --check`
```
Module order is significant (later modules call earlier ones at load time): `b_data c1_art_char c2_art_mobs c3_art_world c4_art_icons d_audio e_world e2_light f_player g1_mobs g2_combat g3_newskills h1_ui h2_ui h3_ui h4_dev h5_depths i_main`.
Outputs: `lanternwood-tales.html` (single file), `game.js` (same script).

## 4. Test harness (real browser, not mocks)
- `lib.mjs`: puppeteer-core + @sparticuz/chromium. `open(w,h,touch)` loads the built HTML from file:// with all http requests aborted (offline). Helpers: `ev(page, fn)`, `sleep`, `shot`, `snap` (freezes requestAnimationFrame to take a stable screenshot, then resumes).
- Run pattern for long tests: `(nohup timeout N node tX.mjs > tX.out 2>&1 &); sleep M; cat tX.out`.
- Always set `FXQ.auto=false` in tests (otherwise auto quality changes visuals mid-test).
- In-page helpers used by tests: `devRun('level 60')`, `devRun('class mage 3')`, `devRun('skills')`, `devRun('inf')`, `devRun('warp hollow')`; spawn a Training Dummy near the player and compare `m.hp` before/after for melee tests (melee needs a distance under ~150 px; negative damage numbers come from the dummy healing on "death").
- Key regression tests: class-3 skills (t21), Depths flow (t16), all-map screenshots (t25), job/rank montage (t32), skill VFX shots (t33), all 28 expansion skills (t34), Devil job flow (t36), dev panel (t40).
- Verification philosophy: every new skill/feature is exercised in headless Chromium and checked by (a) numeric effect (hp deltas, buffs present, zones created), (b) a screenshot or montage that a human can judge. Balance is never claimed verified by these tests.

## 5. Packaging
- Package folder: `game/` (html + js), `src/` (modules + build.sh), `assets/` (characters, monsters, items, skills, backgrounds, tiles, decor, maps, audio, JSON data, catalog.html), `tools/` (exporters), `previews/`, `README.md` (Thai summary + English).
- Zip limit 30 MiB. Strategies used to stay under: quantize map screenshots to 256 colours, JPG previews, skip optional sheets (Devil character sheets omitted deliberately). Check the size after EVERY addition.
- Asset exporter runs the real game in headless Chromium; JSON data files are produced from the same data tables; `make_catalog.mjs` builds an offline contact sheet.
