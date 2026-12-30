# AI SPEC 13 - World Content: Monsters, Maps, Quests, NPCs, Boss, Den, Depths

## 1. Monsters (b_data.js MOBS)
| id | Name | Lv | HP | ATK | DEF | EXP | Mesos | Kind | Size WxH | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| dummy | Training Dummy | 1 | 99999 | 0 | 0 | 0 | 0-0 | dummy | 44x70 |  |
| snail | Pip Snail | 1 | 16 | 4 | 0 | 3 | 3-8 | walker | 36x28 |  |
| gelly | Gelly | 3 | 40 | 7 | 1 | 6 | 6-14 | hopper | 38x32 |  |
| sprout | Sproutling | 5 | 82 | 12 | 3 | 15 | 10-24 | walker | 36x42 | aggro 240 |
| stump | Stumpkin | 10 | 260 | 28 | 8 | 42 | 25-55 | walker | 54x58 | aggro 260 |
| moth | Fluttermoth | 12 | 300 | 32 | 5 | 50 | 30-60 | flyer | 50x42 |  |
| boar | Thornboar | 15 | 480 | 42 | 14 | 78 | 45-90 | walker | 70x48 | aggro 300, charge 130 |
| bat | Glowbat | 20 | 760 | 64 | 18 | 130 | 70-130 | flyer | 48x36 |  |
| pebblin | Pebblin | 22 | 1300 | 80 | 36 | 180 | 90-160 | walker | 60x64 | aggro 200 |
| ember | Embersprite | 25 | 1050 | 72 | 24 | 215 | 110-190 | flyer | 42x50 | shoots |
| boss | Elder Stumpgrom | 30 | 85000 | 150 | 60 | 9000 | 3000-5000 | boss | 160x200 | noKb |

Drop tables (chance): Pip Snail: snail_shell 0.5, potion_r 0.1, equip 0.04, scroll 0.02; Gelly: gel_drop 0.5, potion_r 0.1, potion_b 0.06, equip 0.05, scroll 0.025; Sproutling: sprout_leaf 0.5, potion_r 0.12, potion_b 0.08, equip 0.06, scroll 0.03; Stumpkin: stump_bark 0.5, potion_o 0.12, potion_b 0.1, equip 0.07, scroll 0.035; Fluttermoth: moth_dust 0.5, potion_o 0.12, potion_m 0.08, equip 0.07, scroll 0.035; Thornboar: boar_tusk 0.5, potion_o 0.15, potion_m 0.1, equip 0.08, scroll 0.04; Glowbat: glow_wing 0.5, potion_w 0.1, potion_m 0.12, equip 0.08, scroll 0.04, elixir 0.02; Pebblin: crystal_shard 0.5, potion_w 0.12, potion_m 0.12, equip 0.09, scroll 0.045, elixir 0.02; Embersprite: ember_core 0.5, potion_w 0.14, potion_m 0.12, equip 0.09, scroll 0.05, elixir 0.03; Elder Stumpgrom: root_heart 1, equip4 1, equip4 0.6, scroll 1, scroll 0.7, elixir 1, potion_w 1

Progression logic *(inferred from the data)*: each map has 2-3 mob types whose level matches the map range; mob HP roughly x1.5-2 per tier; ATK scales faster than DEF so that gear (DEF) and potions stay relevant.

## 2. Maps (MAPS)
Format: platforms [x1,x2,y,type] (type 'g' = solid ground, otherwise one-way ledge); ropes [x,y1,y2]; portals {id,x,y,to,toPortal,label}; mob slots [mobId, platformIndex, count]. Every map has 3-4 tiers of ledges linked by ropes, a ground floor, and a west and east portal (a linear chain).

| Map | Range | Size WxH | Theme / BGM | Platforms | Ropes | Mob slots | NPCs |
|---|---|---|---|---|---|---|---|
| Lanternwood Village | Safe Zone | 2200x700 | village / village | 3 | 2 | 1 | fern, pim, rowan, ona |
| Mossy Meadow | Lv 1 - 9 | 2800x760 | meadow / meadow | 10 | 9 | 30 | - |
| Whispering Grove | Lv 10 - 17 | 3000x800 | grove / grove | 13 | 16 | 28 | wren |
| Crystal Hollow | Lv 18 - 28 | 3000x820 | hollow / hollow | 12 | 16 | 28 | gus, moss |
| Elder's Den | Boss - Lv 28+ | 1500x760 | boss / boss | 4 | 4 | 0 | - |

Chain: Village <-> Mossy Meadow <-> Whispering Grove <-> Crystal Hollow <-> Elder's Den (boss). Village is a safe zone with a Training Dummy (never dies, 99999 HP, regenerates).

## 3. NPCs
| id | Name | Title | Location |
|---|---|---|---|
| fern | Elder Fern | Village Elder | Village |
| pim | Pim | General Store | Village |
| rowan | Captain Rowan | Hero Instructor | Village |
| wren | Ranger Wren | Grove Scout | Grove |
| ona | Delver Ona | Depths Guide | Village |
| moss | Warden Moss | Den Warden | Hollow (east end, next to Den) |
| gus | Prospector Gus | Cave Miner | Hollow |

Roles: Fern = main questline giver; Pim = general store + side quests; Rowan = job advancement + rank-up trials; Wren = Grove quests; Gus = Hollow quests; Ona = Depths guide and Delve Token exchange; Moss = Den warden (trade Warden Seals for rings, choose Den tier).

## 4. Quests (21)
Schema: {name, npc, lv, pre (prerequisite quest), job, atRank, obj:[{k:'kill',m,n}|{k:'item',i,n}], rew:{exp,mesos,items,rank,ending}, t:{start,prog,done}} - three dialogue lines per quest.

| id | Name | NPC | Lv | Objectives | Reward |
|---|---|---|---|---|---|
| q_snail | Snail Trouble | fern | 1 | kill 6 snail | 30 EXP, 90 mesos |
| q_gel | Gooey Business | fern | 3 (after q_snail) | collect 8 gel_drop | 110 EXP, 240 mesos |
| q_sprout | Taming the Sprouts | fern | 5 (after q_gel) | kill 15 sprout | 320 EXP, 600 mesos |
| q_shell | Shell Collector | pim | 4 | collect 12 snail_shell | 160 EXP, 300 mesos |
| q_leaf | Leafy Remedies | fern | 6 (after q_sprout) | collect 12 sprout_leaf | 420 EXP, 700 mesos |
| q_gelmany | Jelly Overflow | pim | 7 (after q_shell) | kill 20 gelly | 480 EXP, 900 mesos |
| q_train | Rowan's Training | rowan | 8 | kill 20 sprout | 620 EXP, 1000 mesos |
| q_bark | Bark and Bite | wren | 10 | collect 8 stump_bark | 700 EXP, 1200 mesos |
| q_moth | Moths and Dust | wren | 12 (after q_bark) | collect 10 moth_dust | 1100 EXP, 1800 mesos |
| q_boar | Tusks and Thorns | wren | 15 (after q_moth) | kill 14 boar | 2000 EXP, 3000 mesos |
| q_wing | Lights in the Dark | gus | 20 | collect 10 glow_wing | 3600 EXP, 5000 mesos |
| q_shard | Heart of the Hollow | gus | 22 (after q_wing) | collect 8 crystal_shard | 5200 EXP, 7500 mesos |
| q_rank_warrior | Trial of Steel | rowan | 20 [warrior] | kill 30 pebblin + collect 5 crystal_shard | 4000 EXP, 12000 mesos, RANK UP |
| q_rank_mage | Trial of the Arcane | rowan | 20 [mage] | collect 8 ember_core + collect 10 moth_dust | 4000 EXP, 12000 mesos, RANK UP |
| q_rank_archer | Trial of the Hunt | rowan | 20 [archer] | kill 25 bat + collect 10 glow_wing | 4000 EXP, 12000 mesos, RANK UP |
| q_rank_thief | Trial of Shadows | rowan | 20 [thief] | collect 8 boar_tusk + collect 6 ember_core | 4000 EXP, 12000 mesos, RANK UP |
| q_rank3_warrior | Trial of the Titan | rowan | 40 [warrior] | kill 1 boss + collect 15 crystal_shard | 30000 EXP, 40000 mesos, RANK UP |
| q_rank3_mage | Trial of the Sage | rowan | 40 [mage] | kill 1 boss + collect 15 ember_core | 30000 EXP, 40000 mesos, RANK UP |
| q_rank3_archer | Trial of the Ranger Lord | rowan | 40 [archer] | kill 1 boss + collect 15 glow_wing | 30000 EXP, 40000 mesos, RANK UP |
| q_rank3_thief | Trial of the Phantom | rowan | 40 [thief] | kill 1 boss + collect 15 boar_tusk | 30000 EXP, 40000 mesos, RANK UP |
| q_boss | The Elder Stump | fern | 28 (after q_boar) | kill 1 boss | 25000 EXP, 30000 mesos, ENDING |

Quest design: a chain of small errands teaches mechanics in order (attack/jump -> ropes/ledges -> collecting drops -> reaching new maps -> boss). Rank-up quests require a mix of kills and drops from TWO different maps so the trial uses the full world. Kill-quests count mobs killed after acceptance; item-quests count inventory. NPC bulbs (!) mark available quests.

## 5. Boss: Elder Stumpgrom (map Elder's Den)
Base: Lv 30, HP 85,000, ATK 150, DEF 60, EXP 9,000, mesos 3,000-5,000, size 160x200, speed 34, immune to knockback. Guaranteed drops: Heartwood Core, tier-4 gear (100% and 60%), scrolls, Elixir, White Potion.
Pattern selection (every 2.6 s / spd): slam, spikes, summon (3 Sproutlings, max 4 alive), charge; tier >= 2 adds rain. Enrage below 35% HP (tier 0) or 50% HP (tier >= 1): speed x1.4.
- slam: raise arm .9 s, then two ground waves (speed 360 px/s, life 2.4 s, dmg atk*.85), player must jump.
- spikes: 5 telegraphed spikes around player (1.0 s warning, dmg atk*.9), 110 px apart.
- summon: 3 temporary Sproutlings.
- charge: shake .7 s, dash 1.2 s at 470 px/s bouncing off walls, then rest.
- rain (tier>=2): 8 (10 at tier 3) telegraphed spikes across the map, dmg atk*.8.
Difficulty tiers (Den, chosen at Warden Moss, unlocked by clearing the previous one):

| Tier | HP x | ATK x | Speed x | EXP x | Mesos x | Warden Seals |
|---|---|---|---|---|---|---|
| Normal | 1 | 1 | 1 | 1 | 1 | 1 |
| Awakened | 1.8 | 1.25 | 1.1 | 1.6 | 1.5 | 2 |
| Ancient | 3 | 1.6 | 1.2 | 2.4 | 2 | 4 |
| Mythic | 4.5 | 2 | 1.3 | 3.5 | 3 | 7 |

Den rewards: Warden Seals (`den_seal`, boss drops `seals+1` of them) are traded to Warden Moss for Den rings: Warden's Ring (8 seals, tier 1), Awakened (20, tier 2), Ancient (45, tier 3), Mythic (90, tier 4). `P.denClear` stores the highest tier cleared and gates the next tier.

## 6. The Depths (endless roguelite, h5_depths.js)
- Entry: Delver Ona in the Village. Recommended Lv 35+. Run state `G.run = {floor, boons[], mods{atk,hp,mp,def,crit,spd,exp}, cleared, killed, quota, floorsCleared, bossKills, boonPending, seed}`.
- Floors use 3 procedural-layout maps (`dp_a`,`dp_b`,`dp_c`, rotated by `(floor-1+seed)%3`) with mobs generated by seeded RNG (`rng(f*7919+13)`): count `min(14, 8+floor(f/3))`, pool boar/bat/pebblin/ember. Kill quota = `min(24, mobs+3)`; the east portal is sealed until quota reached. Every 10th floor is the Heart Chamber (`dp_boss`, boss only).
- Scaling per floor f: HP x`5.5*(1+.28(f-1))`, ATK x`2.6*(1+.15(f-1))`, DEF x`1.8*(1+.08(f-1))`, EXP x`1+.35(f-1)`, mesos x`1+.4f`, mob level `max(min(60,34+2f), playerLv-5)`. Boss uses the Den tier `floor(f/10)-1` and extra HP/ATK scaling `(3+.35f)`, `(1.5+.06f)`.
- Gear drop chance per kill by 10-floor band: .01%, .05%, .1%, .2%, .3% (deliberately tiny; progression is via tokens). Extra drops: White Potion 12%, Elixir 4%, 10% Weapon Scroll 2%.
- Boons (choose 1 of 3 random after each floor clear, last for the run): Might +12% ATK, Vitality +15% HP, the Well +25% MP, Warding +18% DEF, Precision +7% crit, Swiftness +8% speed/jump, Insight +20% EXP, Renewal restore 60% HP/MP.
- Delve Tokens on run end: `floorsCleared*2 + bossKills*10` (x0.6 if you died), plus one-time milestone bonus `m*2` at floors 5,10,15,20,25,30,40,50. Tokens are spent at Ona: Starforged (Lv 40) and Eclipse (Lv 50) gear for the player's own weapon type, hat, tunic, boots and ring (token cost, Starforged / Eclipse: weapon 30/90, tunic 20/60, hat 15/45, boots 12/36, ring 14/42), and supplies (Elixir x5 = 4 tokens, 10% Weapon Scroll x3 = 12, Armor Scroll x5 = 5, White Potion x30 = 4). The only way to obtain tier 5-6 gear is therefore the Depths (plus extremely rare drops). Leaving alive keeps all tokens; dying loses 40% of the base.
- Death in a run ends the run (no EXP penalty). Run HUD shows floor, kills/quota, boon count.
