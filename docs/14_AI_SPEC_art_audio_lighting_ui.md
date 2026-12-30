# AI SPEC 14 - Art, Audio, Lighting, UI

## 1. Art direction
- Target feel: "warm lantern-lit storybook". Soft rounded vector shapes, outlined characters with expressive faces, saturated-but-warm palettes, strong glow on light sources. Original art only (no Nexon/MapleStory assets).
- All art is code: Canvas 2D painters (paths, gradients, arcs), cached into offscreen canvases where it matters (backgrounds, decor). No image files.
- Themes (map `theme`): `village` (warm sunset, lamps, houses, fountain), `meadow` (bright daylight, pollen, butterflies), `grove` (teal-dark forest, fireflies, glowing mushrooms), `hollow` (deep violet cave, crystals, sparks), `boss` (dark crimson den, embers, runes).

## 2. Characters (c1_art_char.js)
- `drawChar(g, o)` draws a chibi character: hair (5 styles x 8 colours), skin (5), shirt (6), face, equipment overlays, weapon, pose parameters (walk, jump, climb, crouch, attack anim).
- Customisation at creation: name, hair style/colour, skin tone, shirt colour; live animated preview.
- Job look via `o.px = {job, rank, at (armor tier), ht (hat tier), wt (weapon tier), bt (boots tier), demon}`:
  - `JOBC[job]` main colour; outfit changes per rank (rank 1 simple, rank 2 added trims/cape/pauldrons, rank 3 full regalia).
  - `TIERGEM[tier]` gem/trim colour per equipment tier; weapon glow starts at higher tiers; sparkle particles at top tiers.
  - Rank 2/3 auras (`drawAura`) in job colour; rank 3 glowing eyes (when no hat).
  - Devil: horns, tail, bat wings (rank 2+, larger rank 3), glowing red eyes (rank 2+), crimson coat and emblem; Demon Form buff renders the rank-3 look.
- Weapons (`paintWeapon`): stick, sword, staff (orb), bow, claws, scythe. Orientation rules learned the hard way: **bow limbs bulge toward the target (+x, facing side) with the string on the archer's side**; **scythe: pole near upright, blade extends forward from the top, tip curves back toward the grip, cutting edge on the INNER curve** (matches a real sickle).
- Feedback effects: hit sparks, damage numbers (crit bigger and red), cast ring per skill, buff motes, hit-stop 45 ms on crits, screen shake on boss slam, Blood Oath droplets, Vanish smoke, Gale Flip trail.

## 3. Monsters and world art (c2, c3)
- Each monster painter produces idle/move/hurt frames from parameters (body blob, eyes, accessories). Boss has extra arm-up and rage tint.
- Backgrounds: sky gradient + 3-4 parallax layers per theme (hills, trees, cave walls), platform tiles per theme, decor objects (tree, bush, lamp, house, fountain, mushroom, crystal, rune stone).
- World-space decor positions are deterministic from a seed (`d.seed`) so lights and decor stay stable.

## 4. Lighting module (e2_light.js)
Pipeline per frame (High quality): ambient colour overlay per theme -> cut holes for point lights (`lightsFor()` + dynamic lights from FX/projectiles/player) -> additive bloom -> sun disc + god-ray shafts (village/meadow) -> fog bands -> ambient particles -> foreground foliage.
- Ambient colours/alphas (`AMB`): village `255,128,70 @.12`, meadow `255,190,120 @.09`, grove `4,30,42 @.40`, hollow `4,2,30 @.46`, boss `34,4,10 @.42`.
- Light sources: lamp (r170), house windows (r80), glow mushroom (r125), crystal (r160), rune (r140), fountain (r130), portals (r160, cyan or red in boss), NPCs (r100, warm), player carries a lantern glow.
- FX lights table `FXLIGHT` gives skill effects a radius/intensity/colour.
- Particles per theme (`AMBCFG`): fireflies, petals, pollen, butterflies, leaves, sparks, motes, embers, ash.
- Quality: `FXQ.q = 'high'|'low'`; auto-downgrade when average frame time is high; Menu > Visual effects toggles. Light pass renders at reduced scale (S=.34) for performance (about 10 ms in software rendering).
- Tuning lessons: user found village glare too strong -> reduced sun radius, lamp/window glow and village fog/haze. Level-up flash blew out to white because additive bloom stacked: removed 'levelup' from `FXLIGHT` and capped bloom (`bl:.45`). Rule: any additive effect needs an explicit alpha cap.

## 5. Audio (d_audio.js)
- WebAudio only. ~44 SFX synthesized from oscillators + noise + envelopes (hit, crit, jump, pickup, levelup, buy, error, portal, boss roar/slam, spike, summon, victory, ...). `sfx(name)`.
- 6 BGM loops (title, village, meadow, grove, hollow, boss), 8 bars each, from a small step sequencer (scales, bass, arpeggio, drum noise). `playMusic(name)`; audio unlocks on first pointer/key event (browser autoplay policy).

## 6. UI (h1-h3)
- DOM windows over the canvas: Inventory (I), Equipment (E), Character/Stats (T), Skills (K), Quests (Q), World map (M), Menu (Esc), Shop, NPC dialog. Windows are DOM panels (default position `pos`), defined in `WINDEFS[name] = {title, w, pos, render(b)}`; refresh only when a content signature changes (`winSig`).
- HUD: HP/MP/EXP bars with numbers, level, 8 quick slots (X C V B A S D F), buff icons with timers, minimap, chat/log with fade, quest tracker, damage numbers on canvas, banners (LEVEL UP, RANK UP, FLOOR CLEAR).
- Tooltips for items and skills (`tipSkill` prints every effect field: stun, slow, thorns, exec, etc.).
- Skill window: tabs per rank (locked tabs warn), SP counter per pool, +/- to learn, drag a learned skill onto a quick slot (HTML5 drag and drop). Long tab labels use a smaller font (Devil titles).
- Controls: arrows move/climb/enter portals/talk; Space jump (Down+Space drops through ledge); Z attack (hold repeats); 1/2 potions; touch overlay on mobile (D-pad, jump, attack, skill buttons, potion buttons).
- Dev panel window kept <= 330 px tall to fit the 576 px stage.
