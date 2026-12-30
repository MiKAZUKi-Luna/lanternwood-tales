# Changelog and feature notes

Notes carried over from the original asset package README, grouped by release. Where a note disagrees with the source code, the code is correct (final values: level cap 60, 4 skills per rank).

## Den Trials (post-game)
After defeating Elder Stumpgrom, Warden Moss (Crystal Hollow, near the east portal) lets you pick Tier I-IV of the boss. Higher tiers give more HP/ATK, new attacks, more EXP and Warden Seals, which buy exclusive rings.

## Level 60, Class 3 and The Depths (endless dungeon)
- Level cap is 60. Job path: Beginner (Lv 1-9) -> Class 1 at Lv 10 -> Class 2 at Lv 20 (Rowan's trial) -> Class 3 at Lv 40 (Rowan's trial, needs Elder Stumpgrom). Each class tier has its own SP pool and four skills (Class 2 skills unlock at Lv 20, 25, 30, 35; Class 3 skills at Lv 40, 45, 50, 55). From Class 2 on you earn 2 SP per level so you can max all four.
- Class 3 names: Warlord, Grand Sage, Ranger Lord, Phantom. New gear tiers: Starforged (Lv 40) and Eclipse (Lv 50).
- The Depths: talk to Delver Ona in Lanternwood Village. Clear each floor's kill quota, pick a boon, descend. Every 10th floor is a boss. Leaving safely keeps all Delve Tokens; dying loses 40%. Tokens buy Starforged/Eclipse gear and supplies from Ona.
- Dev panel has new commands: `delve N`, `class JOB [RANK]` (switch class freely), `fixsp` (rebuild SP pools) and `inf` (unlimited HP/MP, replaces the old Heal button; `heal` still works as a command).
- Skill variety: class-3 skills use new mechanics instead of being bigger copies - Titan Wave (ground shockwave), Blood Oath (lifesteal), Singularity (black hole that pulls foes), Arcane Familiar (auto-firing summon), Blast Trap (placed, triggered), Gale Flip (backflip + arrow fan), Phantom Step (blink between foes) and Vanish (stealth + ambush). Earth Cleave stuns, Meteor Rain burns and Snipe always crits.
- The Skills window shows a warning in locked rank tabs explaining which trial to take.

## Look and atmosphere (v1.1 visual pass)
- Lantern light: each map has an ambient colour (golden-hour village, bright meadow, teal grove, violet hollow, red den). Lamps, windows, crystals, glow mushrooms, runes, portals, NPCs, the player and skills cut glowing holes in it. Code: `src/e2_light.js` (`AMB`, `renderLight`).
- Atmosphere: sun, drifting fog bands, light shafts, ambient particles per map (fireflies, petals, pollen, butterflies, falling leaves, crystal sparkles, embers, ash) and hanging foliage in the foreground.
- Menu > Visual effects: High / Low. Low skips the light overlay, fog, shafts and foreground and uses fewer particles. The game switches to Low automatically if it runs slowly (unless you picked a setting yourself).
- UI polish: readable chat plates, window open/close motion, equipment slot silhouettes, clockwise cooldown sweep with seconds and a ready flash on quick slots, greyed-out slots when MP is too low, clearer title screen, two-line skill tabs.
- Glare tuned down (v1.2): smaller sun, lamp and window glow, lighter fog and haze in the village.

## Characters and skill effects (v1.2)
- Outfits by job and rank: Warrior (headband, pauldrons that grow, cape at rank 2, gold emblem and plume at rank 3), Mage (circlet and robe skirt, back cloak, pointed hat when a cap is worn), Archer (quiver, feather, sash, cape), Thief (bandana and scarf, cape).
- Gear tier shows on the body: belt gem and collar trim, gold edging at high tiers, hat gem, weapon glow and orbiting sparkles from tier 2 up.
- Rank 2 and 3 auras: a pulsing ground ring and rising sparkles in the job colour; rank 3 adds a rune ring and glowing eyes (when no hat covers them).
- Skill effects: cast ring and sparks at the start of every skill, a short hit-stop on critical hits, orbiting motes for each active buff, Blood Oath red droplets, Vanish smoke, and a wind trail on Gale Flip.
- Code: `charOpts` data comes from `playerLook()` in `src/f_player.js` (`px`), drawing in `drawChar` (`src/c1_art_char.js`), effects in `src/g2_combat.js`.

## Dev tools and the Devil class (v1.3)
- Dev panel: tap the version text in the Menu 7 times once. After that it is remembered in this browser: the Menu shows a **Dev Panel** button (no keyboard shortcut). The panel scrolls inside the game screen.
- **Devil** (dev-only): Beginner > Devil Apprentice > Devil Lord > Devil Kaiser. Available only from the Dev Panel (Class row, or the `class devil 3` / `job devil` console commands); it is not in Captain Rowan's job list.
- Weapon: the Scythe (7 tiers, same stat curve as other weapons). Outfit: horns and tail from rank 1, bat wings and glowing eyes from rank 2, bigger wings, flame-gold horns and aura at rank 3; Demon Form shows the rank 3 look.
- Four skills per class tier for every job. New mechanics added: leap, teleport, chain lightning, hunter's mark, channelled beam, delayed doom, turret, ground fields (fire/ice/smoke), shadow clone and hellhound summons, HP-cost skills, execute bonus, mesos steal, thorns, low-HP rage, MP cost cut and attack speed buffs.
- Code: `src/g3_newskills.js` (new mechanics), `src/b_data.js` (skill data), `src/c1_art_char.js` (Devil outfit and scythe).
