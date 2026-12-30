# AI SPEC 12 - Jobs, Ranks, Skill System

## 1. Jobs (b_data.js `JOBS`)
| Job | Primary / Secondary | Weapon | HP base + per Lv | MP base + per Lv | Ranks (1 > 2 > 3) |
|---|---|---|---|---|---|
| Beginner | STR / DEX | Stick | 50 + 12 | 22 + 5 | Beginner |
| Warrior | STR / DEX | Sword | 70 + 22 | 20 + 4 | Warrior > Champion > Warlord |
| Mage | INT / LUK | Staff (magic) | 38 + 11 | 50 + 16 | Mage > Archmage > Grand Sage |
| Archer | DEX / STR | Bow | 48 + 15 | 30 + 8 | Archer > Sharpshooter > Ranger Lord |
| Thief | LUK / DEX | Claws | 48 + 15 | 30 + 8 | Rogue > Shadow > Phantom |
| Devil (dev-only) | STR / INT | Scythe | 62 + 18 | 34 + 9 | Devil Apprentice > Devil Lord > Devil Kaiser |

Identity per job: Warrior = HP/DEF, melee, stuns, leech, rage. Mage = fragile, area/pierce magic, MP guard, heal. Archer = long range, pierce, crit, turret, marks. Thief = speed, dashes, poison, stealth/ambush, mesos steal. Devil = pays HP for power, fire/doom/chains/summons.

## 2. Progression gates
- Lv 10: choose a job from Captain Rowan (Beginner -> one of 4 public jobs). Devil is NOT offered by NPCs; it appears only in the Dev Panel.
- Lv 20: rank-up quest (job-specific `q_rank_<job>`) -> rank 2. Lv 40: `q_rank3_<job>` (requires `atRank:2`) -> rank 3. On rank-up: `rank+1`, `sps['j'+rank] += 6`.
- Level cap 60. Skill requirement levels: rank 1 skills Lv 10; rank 2 skills Lv 20/25/30/35; rank 3 skills Lv 40/45/50/55.
- SP pools: `b` (beginner, Lv<10: 1/level), `j1` (3/level from Lv 10 + 3 on job change), `j2` and `j3` (2/level while at that rank, +6 on rank-up). Skills spend from the pool matching their rank. `learnable = skill.rank <= P.rank && P.lv >= req && job matches`. Max level per skill 10 (Beginner skills 5). First learned skill auto-fills an empty quick slot.
- A skill-reset function exists (`f_player.js`): refunds all spent SP, clears learned skills and their quick slots.

## 3. Skill definition schema
```js
S('warrior', {id:'w_power', name:'Power Strike', req:10, rank:1 /*default*/, max:10,
  type:'melee', glyph:'slash', col:'#ff7a5a',
  cost: l=>5+Math.ceil(l/2),   // MP at level l
  pct:  l=>160+11*l,           // % of weapon damage per hit
  hits:1, targets:2, range:64, h:90, kb:90, fx:'slash', anim:'smash',
  desc:'...'})
```
- `mkSkill` multiplies melee `range` by 1.3.
- Optional fields: `cd` (seconds), `dur` (buff duration function), buff stat functions, `stun`, `slow`, `poison`, `burn`, `ls` (lifesteal fraction), `exec {below,mult}`, `mug` (fn of level), `hpCost` (fraction of max HP paid up front; refuses use if HP <= cost + 8%), `alwaysCrit`, `pierce`, `n` (projectile count), `speed`, `range`, `kind` (projectile art), `dx/w/h` (area box), `fx` (effect name), `anim` (player animation).
- Casting rules (`castSkill`): needs `canAct`, not mid-attack/climbing/hurt, off cooldown, weapon equipped for attack-type skills, MP >= `round(cost*(1-costCut))` (costCut capped .8). Every cast spawns a `castring` FX in the skill colour.

## 4. Skill types (dispatch in `castSkill` / `castNew`)
| Type | Behaviour |
|---|---|
| melee | rectangle in front (`swingRect(range,h)`), up to `targets` foes, `hits` strikes per target |
| proj | `n` projectiles, speed/range/pierce; optional `splash` on hit |
| area | box at offset `dx` ahead (`w`x`h`), `hits` timed strikes (rain/meteor/flame) |
| self | box centred on player (`w`x`h`): quake, nova, whirl |
| dash | invulnerable dash through foes |
| buff | adds buff for `dur(l)` seconds; stats read by `recalc` |
| heal | restores `maxHp*heal(l)`; uses `cd` |
| zone | persistent area: vortex (pull+crush), field (slow+dot; styles fire/ice/smoke), trap (max 3, detonates), beam, doom (delayed detonation), turret (auto-fires) |
| backfan | backflip (invulnerable) + fan of arrows |
| blink | teleport behind up to N foes, 2 hits each, invulnerable while stepping |
| summon | familiar (hawks / wisp / clone / hound) via `updateSummonNew`/`drawSummonNew` |
| leap | invulnerable jump forward then slam, stun |
| shift | invulnerable teleport forward + detonation |
| chain | bolt jumps between up to N targets |
| mark | brands foes (`markT`, `markB` bonus damage) |
| beam | rooted channel with N pulses |
| doom | delayed colossal detonation sigil |
| turret | one at a time, fires at nearest foe |

Buff stat fields read by `recalc`: `atk`, `def`, `speed`, `jump`, `crit`, `regen`, `guard`, `leech`, `ambush`, `stealth`, `thornPct`, `rage`, `costCut`, `aspd`.

## 5. Design rule: "each rank plays differently"
- Rank 1: simple core kit (2 attacks + 2 buffs/utility).
- Rank 2: adds control and AoE (stun, slow, big area) - 4 skills.
- Rank 3: introduces NEW MECHANICS not seen before (shockwave projectile, black-hole vortex, traps, backfan, blink-chain, leech, stealth/ambush, summons) - 4 skills.
- All jobs have exactly 4 skills per rank for ranks 1-3 (Devil too). Beginner has 3 skills (Pebble Toss, Second Wind, Quick Steps).

## 6. Full skill table (levels 1 -> 10, evaluated from the shipped formulas)
Columns: Job shows job and rank (R1-R3); Lv = required character level; MP cost and damage % are shown at skill level 1 -> max. "Key fields" lists the remaining numeric fields at level 1 -> max.

| Skill | Job | Lv | Type | MP | Dmg% | Key fields |
|---|---|---|---|---|---|---|
| Pebble Toss (`pebble`) | beginner R1 | 2 | proj | 3→7 | 120→160 | n:1, speed:560, range:420, kind:stone |
| Second Wind (`secwind`) | beginner R1 | 2 | buff | 7→11 | - | dur:40→80, regen:4→12 |
| Quick Steps (`quick`) | beginner R1 | 2 | buff | 6→10 | - | dur:75→135, speed:0.08→0.24 |
| Power Strike (`w_power`) | warrior R1 | 10 | melee | 6→10 | 171→270 | hits:1, targets:2, range:83, h:90, kb:90, fx:slash |
| Slash Blast (`w_slash`) | warrior R1 | 10 | melee | 10→14 | 99→162 | hits:2, targets:6, range:221, h:110, kb:60, fx:wide |
| Iron Body (`w_iron`) | warrior R1 | 10 | buff | 13→22 | - | dur:132→240, def:11→56 |
| Battle Cry (`w_cry`) | warrior R1 | 10 | buff | 17→26 | - | dur:100→190, atk:9→36 |
| Earth Cleave (`w_quake`) | warrior R2 | 20 | self | 25→34 | 223→340 | hits:1, targets:8, w:420, h:100, kb:0, stun:1.6, fx:quake |
| Whirlwind Edge (`w_whirl`) | warrior R2 | 30 | self | 29→38 | 78→132 | hits:4, targets:8, w:300, h:110, kb:30, fx:spin |
| Titan Wave (`w_titan`) | warrior R3 | 40 | proj | 41→50 | 340→520 | n:1, pierce:10, speed:520, range:700, kind:wave, kb:160 |
| Blood Oath (`w_bastion`) | warrior R3 | 50 | buff | 31→40 | - | dur:102→210, leech:0.07→0.2, atk:11→38 |
| Leaping Smash (`w_leap`) | warrior R2 | 25 | leap | 27→36 | 202→310 | cd:3, targets:8, w:320, h:130, kb:40, stun:1, dist:260 |
| Thorn Aura (`w_thorn`) | warrior R2 | 35 | buff | 23→32 | - | dur:68→140, def:7→34, thornPct:144→270 |
| Executioner (`w_exec`) | warrior R3 | 45 | melee | 39→48 | 246→390 | hits:1, targets:1, range:120, h:110, kb:0, fx:slash |
| Last Stand (`w_last`) | warrior R3 | 55 | buff | 35→44 | - | dur:70→160, def:14→50, rage:0.9→1.8 |
| Arcane Bolt (`m_bolt`) | mage R1 | 10 | proj | 6→10 | 160→250 | n:1, pierce:2, speed:620, range:560, kind:orb |
| Flame Burst (`m_flame`) | mage R1 | 10 | area | 13→22 | 88→142 | hits:2, targets:6, dx:170, w:200, h:170, fx:flame |
| Mana Aegis (`m_aegis`) | mage R1 | 10 | buff | 12→12 | - | dur:132→240, guard:0.44→0.8 |
| Healing Light (`m_heal`) | mage R1 | 10 | heal | 19→28 | - | heal:0.25→0.52, cd:2.5 |
| Frost Nova (`m_frost`) | mage R2 | 20 | self | 31→40 | 244→370 | hits:1, targets:8, w:400, h:180, kb:60, slow:true, fx:nova |
| Meteor Rain (`m_meteor`) | mage R2 | 30 | area | 43→52 | 98→152 | hits:5, targets:8, dx:210, w:340, h:240, fx:meteor, burn:true |
| Singularity (`m_zero`) | mage R3 | 40 | zone | 51→60 | 86→140 | zone:vortex, ticks:8, rate:0.45, targets:10, dx:210, w:340, h:210, pull:320 |
| Arcane Familiar (`m_arcane`) | mage R3 | 50 | summon | 41→50 | 91→145 | dur:33→60, rate:0.85 |
| Arcane Shift (`m_shift`) | mage R2 | 25 | shift | 19→28 | 128→200 | cd:2.5, targets:6, w:240, h:140, dist:300 |
| Blizzard (`m_blizzard`) | mage R2 | 35 | zone | 45→54 | 63→108 | zone:field, style:ice, ticks:9, rate:0.5, targets:10, dx:240, w:440, h:230, slow:true |
| Chain Lightning (`m_chain`) | mage R3 | 45 | chain | 41→50 | 182→290 | jumps:6, range:540, jumpR:300 |
| Overcharge (`m_over`) | mage R3 | 55 | buff | 31→40 | - | dur:51→105, atk:13→40, costCut:0.32→0.5 |
| Double Shot (`a_double`) | archer R1 | 10 | proj | 5→9 | 103→166 | n:2, speed:720, range:620, kind:arrow |
| Piercing Arrow (`a_pierce`) | archer R1 | 10 | proj | 10→14 | 181→280 | n:1, pierce:8, speed:860, range:700, kind:arrowBig |
| Sky Volley (`a_rain`) | archer R1 | 10 | area | 15→24 | 75→120 | hits:3, targets:8, dx:230, w:300, h:200, fx:arrowrain |
| Focus (`a_focus`) | archer R1 | 10 | buff | 13→22 | - | dur:132→240, crit:0.1→0.28 |
| Snipe (`a_snipe`) | archer R2 | 20 | proj | 27→36 | 454→670 | n:1, pierce:1, speed:1100, range:760, kind:arrowBig, alwaysCrit:true |
| Spirit Hawk (`a_hawk`) | archer R2 | 30 | proj | 33→42 | 144→225 | n:3, pierce:1, speed:420, range:700, kind:hawk, homing:true |
| Blast Trap (`a_tempest`) | archer R3 | 40 | trap | 37→46 | 245→380 | cd:1.2, hits:2, targets:10, w:360, h:170, stun:1.3, life:16 |
| Gale Flip (`a_phoenix`) | archer R3 | 50 | backfan | 45→54 | 160→250 | n:5, spread:0.55, pierce:2, speed:820, range:660, back:200, kind:arrow |
| Explosive Arrow (`a_explode`) | archer R2 | 25 | proj | 29→38 | 266→410 | n:1, pierce:1, speed:820, range:680, kind:arrowBig, splash:210 |
| Hunter's Mark (`a_mark`) | archer R2 | 35 | mark | 23→32 | - | dur:9→18, bonus:0.33→0.6, targets:5, range:640 |
| Rapid Fire (`a_rapid`) | archer R3 | 45 | proj | 43→52 | 70→106 | n:12, pierce:1, speed:900, range:640, kind:arrow, stagger:0.07 |
| Arrow Turret (`a_turret`) | archer R3 | 55 | turret | 47→56 | 117→180 | dur:15→24, rate:0.55 |
| Twin Stars (`t_twin`) | thief R1 | 10 | proj | 5→9 | 99→162 | n:2, pierce:2, speed:760, range:560, kind:star |
| Shadow Dash (`t_dash`) | thief R1 | 10 | dash | 11→15 | 160→250 | targets:6, dx:210, fx:dash |
| Haste (`t_haste`) | thief R1 | 10 | buff | 13→22 | - | dur:132→240, speed:0.12→0.3, jump:0.06→0.15 |
| Venom Edge (`t_venom`) | thief R1 | 10 | melee | 12→16 | 67→112 | hits:3, targets:3, range:81, h:90, kb:20, poison:true, fx:venom |
| Shuriken Storm (`t_storm`) | thief R2 | 20 | self | 31→40 | 120→192 | hits:2, targets:8, w:420, h:150, kb:40, fx:stars |
| Assassinate (`t_assn`) | thief R2 | 30 | melee | 37→46 | 108→180 | hits:5, targets:1, range:91, h:100, kb:0, fx:assn |
| Phantom Step (`t_dance`) | thief R3 | 40 | blink | 45→54 | 161→260 | hits:2, targets:4, reach:420 |
| Vanish (`t_veil`) | thief R3 | 50 | buff | 35→44 | - | dur:15→24, ambush:2.05→4.3, stealth:true, speed:0.08→0.08 |
| Smoke Bomb (`t_bomb`) | thief R2 | 25 | zone | 25→34 | 52→88 | zone:field, style:smoke, ticks:10, rate:0.5, targets:10, dx:150, w:300, h:170, slow:true, poison:true |
| Mesos Raid (`t_mug`) | thief R2 | 35 | melee | 31→40 | 92→146 | hits:3, targets:3, range:88, h:90, kb:20, mug:7→16, fx:slash |
| Shadow Clone (`t_clone`) | thief R3 | 45 | summon | 43→52 | 99→162 | sum:clone, dur:33→60, rate:0.55 |
| Quickening (`t_quick`) | thief R3 | 55 | buff | 35→44 | - | dur:45→90, aspd:0.33→0.6, speed:0.05→0.05 |
| Soul Reap (`d_reap`) | devil R1 | 10 | melee | 7→11 | 108→180 | hits:2, targets:3, range:94, h:100, kb:50, ls:0.05, fx:slash |
| Hellfire Bolt (`d_bolt`) | devil R1 | 10 | proj | 10→14 | 144→225 | n:1, pierce:3, speed:600, range:560, kind:orb, burn:true |
| Imp Pact (`d_pact`) | devil R1 | 10 | buff | 15→24 | - | dur:100→190, atk:8→35, leech:0.04→0.13 |
| Tail Sweep (`d_tail`) | devil R1 | 10 | self | 15→24 | 124→205 | hits:2, targets:6, w:250, h:110, kb:110, slow:true, fx:spin |
| Hellfire Pillar (`d_pillar`) | devil R2 | 20 | zone | 31→40 | 76→130 | zone:field, style:fire, ticks:7, rate:0.5, targets:8, dx:190, w:230, h:260, burn:true |
| Infernal Chains (`d_chains`) | devil R2 | 25 | self | 29→38 | 118→190 | cd:7, hits:1, targets:10, w:540, h:170, kb:0, stun:2.4, slow:true, fx:nova |
| Dark Wings (`d_wings`) | devil R2 | 30 | buff | 25→34 | - | dur:78→150, speed:0.18→0.36, jump:0.17→0.35, def:11→38 |
| Blood Price (`d_blood`) | devil R2 | 35 | self | 11→20 | 428→680 | hpCost:0.18, hits:1, targets:10, w:560, h:210, kb:90, ls:0.25, fx:nova |
| Demon Form (`d_demon`) | devil R3 | 40 | buff | 45→54 | - | dur:45→90, atk:16→52, def:13→40, speed:0.1→0.1, leech:0.06→0.15 |
| Annihilation Beam (`d_beam`) | devil R3 | 45 | beam | 51→60 | 77→122 | ticks:8, rate:0.18, targets:12, len:680, h:80 |
| Hellhound (`d_hound`) | devil R3 | 50 | summon | 45→54 | 123→195 | sum:hound, dur:33→60, rate:0.7 |
| Damnation (`d_doom`) | devil R3 | 55 | doom | 63→72 | 766→1180 | cd:6, targets:14, dx:190, w:480, h:250, delay:1.3, stun:2.2 |

Balance status: functional behaviour of all 63 skills is verified in real Chromium (strikes, FX, buffs, zones, summons). Numeric BALANCE of the 28 skills added in v1.3 (rank 2/3 expansion) is NOT play-tested. Treat these numbers as a starting point, not tuned values.

## 7. Skill descriptions (player-facing wording)

**beginner**

- Pebble Toss (R1, Lv2): Throw a pebble at distant foes.
- Second Wind (R1, Lv2): Slowly regenerate HP.
- Quick Steps (R1, Lv2): Move faster.

**warrior**

- Power Strike (R1, Lv10): A mighty overhead blow.
- Slash Blast (R1, Lv10): A wide double slash that hits many enemies.
- Iron Body (R1, Lv10): Harden your body to raise DEF.
- Battle Cry (R1, Lv10): A roar that raises ATK.
- Earth Cleave (R2, Lv20): Smash the ground: foes on both sides are stunned for 1.6 seconds.
- Whirlwind Edge (R2, Lv30): Spin with your blade, striking four times.
- Titan Wave (R3, Lv40): Slam the ground and send a roaring shockwave rolling across the floor, smashing everything in its path.
- Blood Oath (R3, Lv50): Swear a blood oath: heal for a share of every hit you deal, and hit harder.
- Leaping Smash (R2, Lv25): Leap forward over danger (you cannot be hit in the air) and crash down, stunning everything around the landing for 1 second.
- Thorn Aura (R2, Lv35): Wrap yourself in thorns: whenever you are hit, nearby foes are lashed for heavy damage, and your DEF rises.
- Executioner (R3, Lv45): A brutal single-target chop. Against foes below 40% HP it deals 2.6 times the damage.
- Last Stand (R3, Lv55): Fight on the edge: the lower your HP, the harder you hit (up to +180% at 1 HP). Also raises DEF.

**mage**

- Arcane Bolt (R1, Lv10): A bolt of arcane energy that pierces two foes.
- Flame Burst (R1, Lv10): Erupt flames in front of you.
- Mana Aegis (R1, Lv10): Absorb part of incoming damage using MP.
- Healing Light (R1, Lv10): Restore a portion of your max HP.
- Frost Nova (R2, Lv20): A freezing burst around you that slows enemies.
- Meteor Rain (R2, Lv30): Call meteors down on a wide area. Survivors are left burning.
- Singularity (R3, Lv40): Tear open a black hole ahead. It drags foes into its core and crushes them for 3.6 seconds.
- Arcane Familiar (R3, Lv50): Conjure a familiar that floats beside you and bolts the nearest foe on its own, even while you move.
- Arcane Shift (R2, Lv25): Teleport forward in a flash (you cannot be hit) and detonate arcane energy where you land.
- Blizzard (R2, Lv35): Summon a howling blizzard ahead. It freezes the ground, slowing every foe inside while shredding them for 4.5 seconds.
- Chain Lightning (R3, Lv45): A bolt leaps from foe to foe, striking up to six targets in a chain.
- Overcharge (R3, Lv55): Flood yourself with raw mana: all skill MP costs are cut sharply and your magic grows stronger.

**archer**

- Double Shot (R1, Lv10): Fire two arrows in quick succession.
- Piercing Arrow (R1, Lv10): A heavy arrow that pierces every enemy in line.
- Sky Volley (R1, Lv10): Rain arrows on an area ahead.
- Focus (R1, Lv10): Sharpen your aim to raise critical chance.
- Snipe (R2, Lv20): One perfect, devastating shot. Always a critical hit.
- Spirit Hawk (R2, Lv30): Summon three hawks that hunt down foes.
- Blast Trap (R3, Lv40): Plant a trap at your feet (up to 3). It detonates when a foe steps close, stunning and blasting everything around it.
- Gale Flip (R3, Lv50): Backflip out of danger (you cannot be hit) while loosing a fan of five arrows.
- Explosive Arrow (R2, Lv25): An arrow that bursts on impact, blasting every foe around the target.
- Hunter's Mark (R2, Lv35): Brand up to five foes ahead. Marked foes take extra damage from everything you throw at them.
- Rapid Fire (R3, Lv45): Unload twelve arrows in a blistering stream.
- Arrow Turret (R3, Lv55): Deploy a turret beside you. It fires at the nearest foe on its own until it runs out of time (one at a time).

**thief**

- Twin Stars (R1, Lv10): Throw two piercing stars.
- Shadow Dash (R1, Lv10): Dash forward through foes. You cannot be hit while dashing.
- Haste (R1, Lv10): Greatly increase speed and jump.
- Venom Edge (R1, Lv10): Three poisoned stabs. Poison deals damage over time.
- Shuriken Storm (R2, Lv20): Unleash a ring of stars in every direction.
- Assassinate (R2, Lv30): Five lightning-fast strikes on a single target.
- Phantom Step (R3, Lv40): Blink from foe to foe (up to four), slashing each one twice from behind. You cannot be hit while stepping.
- Vanish (R3, Lv50): Melt into the shadows: most foes lose track of you. Your next attack hits for multiplied damage and ends the effect.
- Smoke Bomb (R2, Lv25): Drop a smoke bomb ahead. Foes inside are slowed and poisoned for 5 seconds.
- Mesos Raid (R2, Lv35): Three greedy slashes that snatch mesos from every foe they hit.
- Shadow Clone (R3, Lv45): Split off a shadow clone that stands beside you and hurls stars at the nearest foe, even while you move.
- Quickening (R3, Lv55): Your hands blur: attack speed rises sharply (animations and basic attacks).

**devil**

- Soul Reap (R1, Lv10): Two reaping arcs of the scythe. You heal for 5% of the damage dealt.
- Hellfire Bolt (R1, Lv10): A bolt of hellfire that pierces three foes and leaves them burning.
- Imp Pact (R1, Lv10): Strike a pact with an imp: raises ATK and heals you for a share of the damage you deal.
- Tail Sweep (R1, Lv10): Whip your tail in a full circle, hurling foes away and slowing them.
- Hellfire Pillar (R2, Lv20): Call a pillar of hellfire ahead. It scorches everything inside for 3.5 seconds and sets foes aflame.
- Infernal Chains (R2, Lv25): Burst chains from the abyss around you. Every foe nearby is bound and stunned for 2.4 seconds.
- Dark Wings (R2, Lv30): Unfold bat wings: much faster movement, higher jumps and extra DEF.
- Blood Price (R2, Lv35): Pay 18% of your max HP for a devastating blast around you. A quarter of the damage returns to you as life. Cannot be used at low HP.
- Demon Form (R3, Lv40): Transform: wings and flames erupt, raising ATK, DEF and speed, and healing you with every hit.
- Annihilation Beam (R3, Lv45): Channel a beam of annihilation across the whole screen ahead. You are rooted while it fires eight rapid pulses.
- Hellhound (R3, Lv50): Unleash a hellhound that follows you and spits fireballs at the nearest foe on its own.
- Damnation (R3, Lv55): Inscribe a doom sigil ahead. After 1.3 seconds it detonates for colossal damage and stuns survivors.
