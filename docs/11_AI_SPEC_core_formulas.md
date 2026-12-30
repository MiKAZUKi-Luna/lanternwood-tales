# AI SPEC 11 - Core Formulas and Rules

Source: f_player.js, g2_combat.js, g1_mobs.js, b_data.js. `clamp(x,a,b)` is the usual clamp.

## 1. Player creation
- Start: Lv 1, job `beginner`, rank 1, AP `{str:4,dex:4,int:4,luk:4}` (16 total), weapon Wooden Stick, 15 Red Potion, 5 Blue Potion, 2 Homeward Scroll, 8 empty quick slots.
- Inventory: 3 tabs (`equip`,`use`,`etc`), `INV_CAP=24` slots each, `STACK=100`.
- Equipment slots: weapon, hat, armor, shoes, ring. Each equip instance: `{id, ups, bonus:{atk,def}, slots:5}`.

## 2. Level and EXP
- `expNeed(lv) = round(5*lv^2 + 4*lv)`. Level cap `LV_CAP = 60`.
- `gainExp(n)`: loop while `lv < cap && exp >= expNeed(lv)` -> `exp -= expNeed; levelUp()`.
- Over-level penalty in `killMob`: `diff = P.lv - mob.lv; if diff > 6: exp *= max(.15, 1 - (diff-6)*.12)`; minimum 1.
- Depths EXP bonus: `exp *= 1 + run.mods.exp` (Boon of Insight +20%).

## 3. Level-up rewards (`levelUp`)
- +5 AP per level (`apLeft`); if auto-AP toggle on, all go to the job's primary stat.
- SP: Lv<10 -> +1 to pool `b`; else by rank: rank1 -> +3 `j1`; rank2 -> +2 `j2`; rank3 -> +2 `j3`.
- Full heal HP/MP, level-up sfx, flash 0.35, banner. Message at Lv 10 (choose job) and Lv 20 / Lv 40 (rank-up available).
- Job change: +3 SP in `j1`, grants first weapon `<wt>_0`, 20 Orange + 20 Blue potion, refunds all spent AP and re-grants (auto-AP applies).
- Save version `spv:2` marks the SP scheme; `loadGame` migrates older saves.

## 4. Derived stats (`recalc`)
Start `st = {str,dex,int,luk (from AP), watk, matk, def, speedM=1, jumpM=1, crit=.05, regen, guard, dmgM=1, leech, ambush=1, stealth, thorns, rage, costCut, aspd}`.
1. Equipment: weapon ATK (`item.atk + bonus.atk`) goes to `matk` if weapon type is magic (staff) else `watk`. Ring adds to BOTH watk and matk, and def. Other slots add def.
2. Active buffs add their fields (`atk` -> watk+matk, `def`, `speed`, `jump`, `crit`, `regen`, `guard` (set), `leech`, `ambush`, `stealth`, `thornPct`, `rage`, `costCut`, `aspd`).
3. `def += floor(str*.25 + dex*.1)`; then Depths run modifiers (`runModsSt`).
4. `crit = min(.8, crit + luk*.0015 + dex*.0008)`.
5. `mastery = clamp(.55 + lv*.006, .55, .8)`.
6. `maxHp = round(hp0 + lv*hpl + str*2.2)`; `maxMp = round(mp0 + lv*mpl + int*3)` (per-job constants in section 12 file), then run mods (`runModsMax`).

## 5. Damage dealt (`rollDamage` + `strike`)
```
atk  = magicWeapon ? matk : watk
pri  = st[job.pri], sec = st[job.sec]
max  = max(1, atk * (pri*4 + sec) / 40 * pct/100 * dmgM)
min  = max * mastery
d    = min + random*(max-min)
crit = random < st.crit  ->  d *= 1.55 + lv*.004
dmg  = max(1, round(d - mob.def*.5))
```
Then in `strike` (order matters):
1. `rage`: `dmg *= 1 + rage*(1 - hp/maxHp)`.
2. Mark: if `m.markT>0`: `dmg *= 1 + (m.markB||.3)`.
3. Execute: if `o.exec && mob.hp/maxHp < exec.below`: `dmg *= exec.mult` (popup EXECUTE).
4. Ambush (thief Vanish): if `st.ambush>1`: `dmg *= ambush`, forced crit, ends stealth after .55 s.
5. HP leech (`st.leech`) and skill lifesteal (`o.ls`): heal `min(dmg, maxHp*4) * fraction`.
6. Mug (`o.mug`): mesos `round(mug*(1+mobLv*.5)*(.6+rand*.8))`.
7. Knockback (not bosses/noKb), poison (`dps=max(2,dmg*.4)`, 6 s, tick .5), burn (`dmg*.35`), slow (4 s, mob speed x0.5), stun (not boss/dummy).
8. Crit feedback: bigger red number (30 px) and 45 ms hit-stop (`G.hold`).
- `aspd` scales attack animation duration and basic-attack cooldown: `dur/(1+aspd)`.

## 6. Damage taken (`hurtPlayer`)
```
d = max(1, round(raw - st.def*.5))
if guard>0: toMp = d*guard; use = min(mp, toMp*.9); mp -= use; d = max(1, round(d - use/.9))
hp -= d; invulnerable 1.5 s; knockback (vx = +-210, vy=-250 unless noKb)
thorns: thornLash() reflects damage to nearby foes
```
- Contact damage from mobs: `mob.atk * (.85 + rand*.3)` while rects overlap; ignored while `invT>0`, dashing, or dev god mode.
- Death: respawn in village at 50% HP/MP with 2 s invulnerability; lose `floor(expNeed(lv)*.08)` EXP (not inside a Depths run, where the run ends).

## 7. Basic attack
- Key Z (hold to repeat). Cooldown .12 s / (1+aspd). Animations/hit phases: `HIT_PH` and `ANIM_DUR` tables (swing .44, smash .62, spin .7, stab .4, cast .48, shoot .46, throw .4, dash .3).
- Weapon range: stick 54, sword 59, scythe 84 (melee, rect hit); staff 520, bow 620, claw 520 (projectiles).

## 8. Drops and economy
- Every kill: mesos `meso[0] + rand*(meso[1]-meso[0])`, then each drop entry `[id, chance]` rolled independently. Special ids: `equip` (tier-by-level), `equip4` (forced tier 4), `scroll` (8% 10%-scroll, 47% 60%-weapon, 45% 60%-armor).
- Potion drop quantity is 2 when mob Lv > 15.
- Equipment tier by mob level: `lv>=46 ->6; lv>=36 ->5; else min(4, floor((lv-2)/6))`; 25% chance to drop one tier lower. Type pick: player's own weapon type x2, hat, armor, shoes, ring, random weapon (equal weights of 7).
- Sell price: `max(1, floor(item.price*.35*(1 + ups*.15)))`. Shop buys 1 / shift-click x10.
- Scrolls: need a matching item with free slots; consume 1 slot; success chance `rate`; success adds `bonus` ATK (weapon) or DEF (armor/hat/shoes) and `ups++`. Scroll 60%: +3; Scroll 10%: +9 (weapon).
- Potions: Red 60 HP (15 mesos), Orange 200 (55), White 520 (190), Blue 60 MP (20), Mana Elixir 240 (85), Elixir 50%/50% (420). Keys 1/2 drink the best HP/MP potion.
- Drops pop with bounce physics, vanish after 90 s, auto-pickup within 36 px after .55 s.

## 9. Equipment tiers
| Tier | Name | Req Lv | Weapon ATK | Cap DEF | Tunic DEF | Boots DEF | Ring ATK/DEF | Weapon price | Tunic price |
|---|---|---|---|---|---|---|---|---|---|
| 0 | Wooden | 1 | 10 | 2 | 4 | 2 | 1 | 80 | 56 |
| 1 | Iron | 8 | 22 | 6 | 12 | 5 | 3 | 520 | 364 |
| 2 | Moonsteel | 16 | 40 | 12 | 24 | 10 | 6 | 2200 | 1540 |
| 3 | Crimson | 24 | 64 | 20 | 40 | 17 | 10 | 7200 | 5040 |
| 4 | Sunforged | 32 | 98 | 30 | 60 | 26 | 15 | 20000 | 14000 |
| 5 | Starforged | 40 | 140 | 42 | 82 | 36 | 21 | 56000 | 39200 |
| 6 | Eclipse | 50 | 190 | 56 | 110 | 48 | 28 | 140000 | 98000 |

Price rules: weapon `tierPrice*2`, cap `*.7`, tunic `*1.4`, boots `*.6`, ring `*1.6` (tier base prices 40, 260, 1100, 3600, 10000, 28000, 70000). Weapon types per tier: sword, staff, bow, claw, scythe (scythe is Devil-only). Wooden Stick is a separate Beginner weapon (ATK 10).
Den rings (tier 5, Lv 30): Warden's +18, Awakened +23, Ancient +29, Mythic +36 ATK and DEF, 4000 mesos.
Shop stock (Pim): potions, scrolls, homeward, tier 0-1 weapons/armor.

## 10. Monster AI summary (g1_mobs.js)
- Kinds: `walker` (patrols its platform, aggro radius `aggro`, optional `charge` windup .55 s then dash .95 s at speed `charge`), `hopper` (hop toward player within 260 px), `flyer` (hover around spawn slot, chase when within 300 px; `shoot:true` fires a bolt every 2.6 s, speed 230, dmg `atk*.9`), `boss`, `dummy`.
- Stealth (Vanish) makes walkers/hoppers/flyers ignore the player. Slowed mobs move at x0.5.
- Spawn slots per platform with respawn timers; temp minion slots for the boss.
