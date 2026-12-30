/* ================= DATA: jobs, items, skills, monsters, maps, quests ================= */
const VW = 1024, VH = 576, LV_CAP = 60;
const PHYS = {g:1900, walk:195, jump:680, climb:122, acc:1700, fric:1500};
const STATK = ['str','dex','int','luk'];
const expNeed = lv => Math.round(5*lv*lv + 4*lv);

const JOBS = {
  beginner:{name:'Beginner', pri:'str', sec:'dex', hp0:50, hpl:12, mp0:22, mpl:5, wt:'stick', mag:false, col:'#9fb6d6', ranks:['Beginner','Beginner','Beginner']},
  warrior:{name:'Warrior', pri:'str', sec:'dex', hp0:70, hpl:22, mp0:20, mpl:4, wt:'sword', mag:false, col:'#e0564a', ranks:['Warrior','Champion','Warlord'],
    blurb:'Frontline fighter. High HP and defense, heavy melee strikes. Main stat: STR.'},
  mage:{name:'Mage', pri:'int', sec:'luk', hp0:38, hpl:11, mp0:50, mpl:16, wt:'staff', mag:true, col:'#7a6be0', ranks:['Mage','Archmage','Grand Sage'],
    blurb:'Master of elemental magic. Fragile, but blasts groups from afar. Main stat: INT.'},
  archer:{name:'Archer', pri:'dex', sec:'str', hp0:48, hpl:15, mp0:30, mpl:8, wt:'bow', mag:false, col:'#4fb36a', ranks:['Archer','Sharpshooter','Ranger Lord'],
    blurb:'Long-range hunter with piercing shots and volleys. Main stat: DEX.'},
  thief:{name:'Thief', pri:'luk', sec:'dex', hp0:48, hpl:15, mp0:30, mpl:8, wt:'claw', mag:false, col:'#8a6bb0', ranks:['Rogue','Shadow','Phantom'],
    blurb:'Fast and tricky. Throws stars, dashes, poisons. Crits a lot. Main stat: LUK.'},
  devil:{name:'Devil', pri:'str', sec:'int', hp0:62, hpl:18, mp0:34, mpl:9, wt:'scythe', mag:false, col:'#d8283f', dev:true, ranks:['Devil Apprentice','Devil Lord','Devil Kaiser'],
    blurb:'A dark pact-bearer who wields a scythe, burns with hellfire and pays in blood for power. Dev-only class. Main stat: STR.'}
};
const WT = {
  stick:{name:'Stick', range:54, job:'beginner'}, sword:{name:'Sword', range:59, job:'warrior'},
  staff:{name:'Staff', range:520, job:'mage', mag:true}, bow:{name:'Bow', range:620, job:'archer'}, claw:{name:'Claws', range:520, job:'thief'}, scythe:{name:'Scythe', range:84, job:'devil'}
};
const HAIR_STYLES = ['spiky','long','pony','messy','bob'];
const HAIR_COLORS = ['#7b4a2a','#2d2430','#f0cf6a','#d8503e','#4a7fd8','#f08fb8','#e8e8f4','#5cb86a'];
const SKIN_TONES = ['#ffe0c4','#f7cfa6','#e8b58a','#c98e62','#9a6a48'];
const SHIRT_COLORS = ['#e7694f','#4f8fe0','#58b86a','#f2b640','#a56fe0','#e87fb0'];

/* ---------- items ---------- */
const TIERS = [
  {n:'Wooden',  c:'#b98a4f', lv:1,  price:40},
  {n:'Iron',    c:'#b5c0cc', lv:8,  price:260},
  {n:'Moonsteel',c:'#7fb6ff', lv:16, price:1100},
  {n:'Crimson', c:'#e0565f', lv:24, price:3600},
  {n:'Sunforged',c:'#ffcc4a', lv:32, price:10000},
  {n:'Starforged',c:'#b48cff', lv:40, price:28000},
  {n:'Eclipse', c:'#ff6ad0', lv:50, price:70000}
];
const T_ATK = [10,22,40,64,98,140,190], T_HAT = [2,6,12,20,30,42,56], T_ARM = [4,12,24,40,60,82,110], T_SHO = [2,5,10,17,26,36,48], T_RING = [1,3,6,10,15,21,28];
const ITEMS = {};
(function genItems(){
  const add = o => { ITEMS[o.id] = o; };
  TIERS.forEach((T, t) => {
    ['sword','staff','bow','claw','scythe'].forEach(w => add({id:w+'_'+t, name:T.n+' '+({sword:'Sword',staff:'Staff',bow:'Bow',claw:'Claws',scythe:'Scythe'}[w]), tab:'equip', slot:'weapon', wt:w, tier:t, lv:T.lv, job:WT[w].job,
      atk:T_ATK[t], price:T.price*2, icon:{k:w, c:T.c}}));
    add({id:'hat_'+t, name:T.n+' Cap', tab:'equip', slot:'hat', tier:t, lv:T.lv, def:T_HAT[t], price:Math.round(T.price*.7), icon:{k:'hat', c:T.c}});
    add({id:'arm_'+t, name:T.n+' Tunic', tab:'equip', slot:'armor', tier:t, lv:T.lv, def:T_ARM[t], price:Math.round(T.price*1.4), icon:{k:'armor', c:T.c}});
    add({id:'sho_'+t, name:T.n+' Boots', tab:'equip', slot:'shoes', tier:t, lv:T.lv, def:T_SHO[t], price:Math.round(T.price*.6), icon:{k:'boots', c:T.c}});
    add({id:'ring_'+t, name:T.n+' Ring', tab:'equip', slot:'ring', tier:t, lv:T.lv, atk:T_RING[t], def:T_RING[t], price:Math.round(T.price*1.6), icon:{k:'ring', c:T.c}});
  });
  add({id:'stick_0', name:'Wooden Stick', tab:'equip', slot:'weapon', wt:'stick', tier:0, lv:1, job:'beginner', atk:10, price:10, icon:{k:'stick', c:'#b98a4f'}});
  const U = (id, name, tab, extra) => add(Object.assign({id, name, tab, qty:100}, extra));
  U('potion_r','Red Potion','use',{hp:60, price:15, desc:'Restores 60 HP.', icon:{k:'potion', c:'#e8485a'}});
  U('potion_o','Orange Potion','use',{hp:200, price:55, desc:'Restores 200 HP.', icon:{k:'potion', c:'#f59a3a'}});
  U('potion_w','White Potion','use',{hp:520, price:190, desc:'Restores 520 HP.', icon:{k:'potion', c:'#f4f0ff'}});
  U('potion_b','Blue Potion','use',{mp:60, price:20, desc:'Restores 60 MP.', icon:{k:'potion', c:'#4a8fe8'}});
  U('potion_m','Mana Elixir','use',{mp:240, price:85, desc:'Restores 240 MP.', icon:{k:'potion', c:'#7ad0ff'}});
  U('elixir','Elixir','use',{hpPct:.5, mpPct:.5, price:420, desc:'Restores 50% HP and MP.', icon:{k:'potion', c:'#b46ae8'}});
  U('scroll_w','Weapon ATK Scroll 60%','use',{scroll:'weapon', rate:.6, bonus:3, price:600, desc:'60% chance: +3 ATK on a weapon. Uses one upgrade slot.', icon:{k:'scroll', c:'#ff8a4a'}});
  U('scroll_a','Armor DEF Scroll 60%','use',{scroll:'armor', rate:.6, bonus:3, price:500, desc:'60% chance: +3 DEF on armor, cap or boots. Uses one upgrade slot.', icon:{k:'scroll', c:'#5ab0ff'}});
  U('scroll_w10','Weapon ATK Scroll 10%','use',{scroll:'weapon', rate:.1, bonus:9, price:900, desc:'10% chance: +9 ATK on a weapon. Uses one upgrade slot.', icon:{k:'scroll', c:'#ff4a6a'}});
  U('homeward','Homeward Scroll','use',{home:true, price:120, desc:'Instantly returns you to Lanternwood Village.', icon:{k:'scroll', c:'#c8e86a'}});
  const E = (id, name, price, k, c, desc) => U(id, name, 'etc', {price, desc, icon:{k, c}});
  E('snail_shell','Snail Shell',4,'shell','#e8a85a','A tiny spiral shell.');
  E('gel_drop','Gel Drop',9,'blob','#6ac8ff','Wobbly and cool to the touch.');
  E('sprout_leaf','Sprout Leaf',16,'leaf','#6ad05a','Smells like fresh rain.');
  E('stump_bark','Stump Bark',40,'bark','#a8703c','Rough, thick bark.');
  E('moth_dust','Moth Dust',46,'dust','#d9a8ff','Glittering scales.');
  E('boar_tusk','Boar Tusk',80,'tusk','#f4ecd0','Sharp and curved.');
  E('glow_wing','Glow Wing',130,'wing','#7ae8ff','Faintly luminous.');
  E('crystal_shard','Crystal Shard',160,'crystal','#9a8cff','Hums quietly.');
  E('ember_core','Ember Core',210,'ember','#ff8a3a','Warm to hold.');
  E('root_heart','Heartwood Core',3000,'heart','#7fe05a','The pulsing heart of an ancient tree.');
  E('den_seal','Warden Seal',500,'heart','#ffcf5a','A token earned in the Elder\'s Den. Trade it to Warden Moss.');
  [['ring_den1',"Warden's Ring",18,'#7be3a0'],['ring_den2','Awakened Ring',23,'#7fc4ff'],['ring_den3','Ancient Ring',29,'#ff9a4a'],['ring_den4','Mythic Ring',36,'#e06aff']].forEach(([id,name,v,c]) => add({id, name, tab:'equip', slot:'ring', tier:5, lv:30, atk:v, def:v, price:4000, icon:{k:'ring', c}}));
})();
const SHOP = ['potion_r','potion_o','potion_b','potion_m','potion_w','scroll_w','scroll_a','homeward','sword_0','staff_0','bow_0','claw_0','sword_1','staff_1','bow_1','claw_1','hat_0','arm_0','sho_0','hat_1','arm_1','sho_1'];

/* ---------- skills ---------- */
const SK = {};
function mkSkill(o){ o.rank = o.rank || 1; if(o.type === 'melee' && o.range) o.range = Math.round(o.range*1.3); SK[o.id] = o; return o; }
const JOB_SKILLS = {beginner:[], warrior:[], mage:[], archer:[], thief:[], devil:[]};
(function(){
  const S = (job, o) => { o.job = job; mkSkill(o); JOB_SKILLS[job].push(o.id); };
  S('beginner',{id:'pebble', name:'Pebble Toss', req:2, max:5, type:'proj', glyph:'stone', col:'#c8b898', cost:l=>2+l, pct:l=>110+10*l, n:1, speed:560, range:420, kind:'stone',
    desc:'Throw a pebble at distant foes.'});
  S('beginner',{id:'secwind', name:'Second Wind', req:2, max:5, type:'buff', glyph:'heart', col:'#ff8aa8', cost:l=>6+l, dur:l=>30+10*l, regen:l=>2+2*l, desc:'Slowly regenerate HP.'});
  S('beginner',{id:'quick', name:'Quick Steps', req:2, max:5, type:'buff', glyph:'boot', col:'#ffd84a', cost:l=>5+l, dur:l=>60+15*l, speed:l=>.04+.04*l, desc:'Move faster.'});
  // warrior
  S('warrior',{id:'w_power', name:'Power Strike', req:10, max:10, type:'melee', glyph:'slash', col:'#ff7a5a', cost:l=>5+Math.ceil(l/2), pct:l=>160+11*l, hits:1, targets:2, range:64, h:90, kb:90, fx:'slash', anim:'smash',
    desc:'A mighty overhead blow.'});
  S('warrior',{id:'w_slash', name:'Slash Blast', req:10, max:10, type:'melee', glyph:'wave', col:'#ffb04a', cost:l=>9+Math.ceil(l/2), pct:l=>92+7*l, hits:2, targets:6, range:170, h:110, kb:60, fx:'wide', anim:'swing',
    desc:'A wide double slash that hits many enemies.'});
  S('warrior',{id:'w_iron', name:'Iron Body', req:10, max:10, type:'buff', glyph:'shield', col:'#6aa8ff', cost:l=>12+l, dur:l=>120+12*l, def:l=>6+5*l, desc:'Harden your body to raise DEF.'});
  S('warrior',{id:'w_cry', name:'Battle Cry', req:10, max:10, type:'buff', glyph:'horn', col:'#ff5a5a', cost:l=>16+l, dur:l=>90+10*l, atk:l=>6+3*l, desc:'A roar that raises ATK.'});
  S('warrior',{id:'w_quake', name:'Earth Cleave', req:20, rank:2, max:10, type:'self', glyph:'quake', col:'#d89a5a', cost:l=>24+l, pct:l=>210+13*l, hits:1, targets:8, w:420, h:100, kb:0, stun:1.6, fx:'quake', anim:'smash',
    desc:'Smash the ground: foes on both sides are stunned for 1.6 seconds.'});
  S('warrior',{id:'w_whirl', name:'Whirlwind Edge', req:30, rank:2, max:10, type:'self', glyph:'spin', col:'#ffe27a', cost:l=>28+l, pct:l=>72+6*l, hits:4, targets:8, w:300, h:110, kb:30, fx:'spin', anim:'spin',
    desc:'Spin with your blade, striking four times.'});
  // mage
  S('mage',{id:'m_bolt', name:'Arcane Bolt', req:10, max:10, type:'proj', glyph:'orb', col:'#9a86ff', cost:l=>5+Math.ceil(l/2), pct:l=>150+10*l, n:1, pierce:2, speed:620, range:560, kind:'orb', anim:'cast',
    desc:'A bolt of arcane energy that pierces two foes.'});
  S('mage',{id:'m_flame', name:'Flame Burst', req:10, max:10, type:'area', glyph:'flame', col:'#ff7a3a', cost:l=>12+l, pct:l=>82+6*l, hits:2, targets:6, dx:170, w:200, h:170, fx:'flame', anim:'cast',
    desc:'Erupt flames in front of you.'});
  S('mage',{id:'m_aegis', name:'Mana Aegis', req:10, max:10, type:'buff', glyph:'aegis', col:'#7ad0ff', cost:l=>12, dur:l=>120+12*l, guard:l=>.4+.04*l, desc:'Absorb part of incoming damage using MP.'});
  S('mage',{id:'m_heal', name:'Healing Light', req:10, max:10, type:'heal', glyph:'plus', col:'#7aeaa0', cost:l=>18+l, heal:l=>.22+.03*l, cd:2.5, anim:'cast', desc:'Restore a portion of your max HP.'});
  S('mage',{id:'m_frost', name:'Frost Nova', req:20, rank:2, max:10, type:'self', glyph:'snow', col:'#9ae8ff', cost:l=>30+l, pct:l=>230+14*l, hits:1, targets:8, w:400, h:180, kb:60, slow:true, fx:'nova', anim:'cast',
    desc:'A freezing burst around you that slows enemies.'});
  S('mage',{id:'m_meteor', name:'Meteor Rain', req:30, rank:2, max:10, type:'area', glyph:'meteor', col:'#ff5a3a', cost:l=>42+l, pct:l=>92+6*l, hits:5, targets:8, dx:210, w:340, h:240, fx:'meteor', burn:true, anim:'cast',
    desc:'Call meteors down on a wide area. Survivors are left burning.'});
  // archer
  S('archer',{id:'a_double', name:'Double Shot', req:10, max:10, type:'proj', glyph:'arrows', col:'#ffd27a', cost:l=>4+Math.ceil(l/2), pct:l=>96+7*l, n:2, speed:720, range:620, kind:'arrow', anim:'shoot',
    desc:'Fire two arrows in quick succession.'});
  S('archer',{id:'a_pierce', name:'Piercing Arrow', req:10, max:10, type:'proj', glyph:'arrow', col:'#8ae0ff', cost:l=>9+Math.ceil(l/2), pct:l=>170+11*l, n:1, pierce:8, speed:860, range:700, kind:'arrowBig', anim:'shoot',
    desc:'A heavy arrow that pierces every enemy in line.'});
  S('archer',{id:'a_rain', name:'Sky Volley', req:10, max:10, type:'area', glyph:'rain', col:'#7ad06a', cost:l=>14+l, pct:l=>70+5*l, hits:3, targets:8, dx:230, w:300, h:200, fx:'arrowrain', anim:'shoot',
    desc:'Rain arrows on an area ahead.'});
  S('archer',{id:'a_focus', name:'Focus', req:10, max:10, type:'buff', glyph:'eye', col:'#ffe27a', cost:l=>12+l, dur:l=>120+12*l, crit:l=>.08+.02*l, desc:'Sharpen your aim to raise critical chance.'});
  S('archer',{id:'a_snipe', name:'Snipe', req:20, rank:2, max:10, type:'proj', glyph:'scope', col:'#ff6a6a', cost:l=>26+l, pct:l=>430+24*l, n:1, pierce:1, speed:1100, range:760, kind:'arrowBig', alwaysCrit:true, anim:'shoot',
    desc:'One perfect, devastating shot. Always a critical hit.'});
  S('archer',{id:'a_hawk', name:'Spirit Hawk', req:30, rank:2, max:10, type:'proj', glyph:'hawk', col:'#7ae8c8', cost:l=>32+l, pct:l=>135+9*l, n:3, pierce:1, speed:420, range:700, kind:'hawk', homing:true, anim:'shoot',
    desc:'Summon three hawks that hunt down foes.'});
  // thief
  S('thief',{id:'t_twin', name:'Twin Stars', req:10, max:10, type:'proj', glyph:'star', col:'#ffffff', cost:l=>4+Math.ceil(l/2), pct:l=>92+7*l, n:2, pierce:2, speed:760, range:560, kind:'star', anim:'throw',
    desc:'Throw two piercing stars.'});
  S('thief',{id:'t_dash', name:'Shadow Dash', req:10, max:10, type:'dash', glyph:'dash', col:'#b58aff', cost:l=>10+Math.ceil(l/2), pct:l=>150+10*l, targets:6, dx:210, fx:'dash', anim:'dash',
    desc:'Dash forward through foes. You cannot be hit while dashing.'});
  S('thief',{id:'t_haste', name:'Haste', req:10, max:10, type:'buff', glyph:'wing', col:'#ffd84a', cost:l=>12+l, dur:l=>120+12*l, speed:l=>.1+.02*l, jump:l=>.05+.01*l, desc:'Greatly increase speed and jump.'});
  S('thief',{id:'t_venom', name:'Venom Edge', req:10, max:10, type:'melee', glyph:'drop', col:'#7ae05a', cost:l=>11+Math.ceil(l/2), pct:l=>62+5*l, hits:3, targets:3, range:62, h:90, kb:20, poison:true, fx:'venom', anim:'stab',
    desc:'Three poisoned stabs. Poison deals damage over time.'});
  S('thief',{id:'t_storm', name:'Shuriken Storm', req:20, rank:2, max:10, type:'self', glyph:'storm', col:'#e8e8ff', cost:l=>30+l, pct:l=>112+8*l, hits:2, targets:8, w:420, h:150, kb:40, fx:'stars', anim:'spin',
    desc:'Unleash a ring of stars in every direction.'});
  S('thief',{id:'t_assn', name:'Assassinate', req:30, rank:2, max:10, type:'melee', glyph:'skull', col:'#ff6aa8', cost:l=>36+l, pct:l=>100+8*l, hits:5, targets:1, range:70, h:100, kb:0, fx:'assn', anim:'stab',
    desc:'Five lightning-fast strikes on a single target.'});
  // ---- class 3 (each one plays differently from everything before it) ----
  S('warrior',{id:'w_titan', name:'Titan Wave', req:40, rank:3, max:10, type:'proj', glyph:'shock', col:'#ffd24a', cost:l=>40+l, pct:l=>320+20*l, n:1, pierce:10, speed:520, range:700, kind:'wave', kb:160, anim:'smash',
    desc:'Slam the ground and send a roaring shockwave rolling across the floor, smashing everything in its path.'});
  S('warrior',{id:'w_bastion', name:'Blood Oath', req:50, rank:3, max:10, type:'buff', glyph:'fang', col:'#ff4a5a', cost:l=>30+l, dur:l=>90+12*l, leech:l=>.05+.015*l, atk:l=>8+3*l, desc:'Swear a blood oath: heal for a share of every hit you deal, and hit harder.'});
  S('mage',{id:'m_zero', name:'Singularity', req:40, rank:3, max:10, type:'zone', zone:'vortex', glyph:'vortex', col:'#a07aff', cost:l=>50+l, pct:l=>80+6*l, ticks:8, rate:.45, targets:10, dx:210, w:340, h:210, pull:320, anim:'cast',
    desc:'Tear open a black hole ahead. It drags foes into its core and crushes them for 3.6 seconds.'});
  S('mage',{id:'m_arcane', name:'Arcane Familiar', req:50, rank:3, max:10, type:'summon', glyph:'familiar', col:'#c58aff', cost:l=>40+l, dur:l=>30+3*l, pct:l=>85+6*l, rate:.85, desc:'Conjure a familiar that floats beside you and bolts the nearest foe on its own, even while you move.'});
  S('archer',{id:'a_tempest', name:'Blast Trap', req:40, rank:3, max:10, type:'trap', glyph:'trap', col:'#ff9a4a', cost:l=>36+l, cd:1.2, pct:l=>230+15*l, hits:2, targets:10, w:360, h:170, stun:1.3, life:16, anim:'throw',
    desc:'Plant a trap at your feet (up to 3). It detonates when a foe steps close, stunning and blasting everything around it.'});
  S('archer',{id:'a_phoenix', name:'Gale Flip', req:50, rank:3, max:10, type:'backfan', glyph:'fan', col:'#7affd0', cost:l=>44+l, pct:l=>150+10*l, n:5, spread:.55, pierce:2, speed:820, range:660, back:200, kind:'arrow', anim:'shoot',
    desc:'Backflip out of danger (you cannot be hit) while loosing a fan of five arrows.'});
  S('thief',{id:'t_dance', name:'Phantom Step', req:40, rank:3, max:10, type:'blink', glyph:'blink', col:'#d08aff', cost:l=>44+l, pct:l=>150+11*l, hits:2, targets:4, reach:420, anim:'dash',
    desc:'Blink from foe to foe (up to four), slashing each one twice from behind. You cannot be hit while stepping.'});
 S('thief',{id:'t_veil', name:'Vanish', req:50, rank:3, max:10, type:'buff', glyph:'veil', col:'#7a6bd0', cost:l=>34+l, dur:l=>14+l, ambush:l=>1.8+.25*l, stealth:true, speed:l=>.08, desc:'Melt into the shadows: most foes lose track of you. Your next attack hits for multiplied damage and ends the effect.'});

  // ---- class 2 and 3 expansion: four skills per rank ----
  S('warrior',{id:'w_leap', name:'Leaping Smash', req:25, rank:2, max:10, type:'leap', glyph:'leap', col:'#ffb35a', cost:l=>26+l, cd:3, pct:l=>190+12*l, targets:8, w:320, h:130, kb:40, stun:1, dist:260, anim:'smash',
    desc:'Leap forward over danger (you cannot be hit in the air) and crash down, stunning everything around the landing for 1 second.'});
  S('warrior',{id:'w_thorn', name:'Thorn Aura', req:35, rank:2, max:10, type:'buff', glyph:'thorn', col:'#7ad86a', cost:l=>22+l, dur:l=>60+8*l, def:l=>4+3*l, thornPct:l=>130+14*l, desc:'Wrap yourself in thorns: whenever you are hit, nearby foes are lashed for heavy damage, and your DEF rises.'});
  S('warrior',{id:'w_exec', name:'Executioner', req:45, rank:3, max:10, type:'melee', glyph:'guillotine', col:'#ff5a3a', cost:l=>38+l, pct:l=>230+16*l, hits:1, targets:1, range:92, h:110, kb:0, exec:{below:.4, mult:2.6}, fx:'slash', anim:'smash',
    desc:'A brutal single-target chop. Against foes below 40% HP it deals 2.6 times the damage.'});
  S('warrior',{id:'w_last', name:'Last Stand', req:55, rank:3, max:10, type:'buff', glyph:'rage', col:'#ff7a2a', cost:l=>34+l, dur:l=>60+10*l, def:l=>10+4*l, rage:l=>.8+.1*l, desc:'Fight on the edge: the lower your HP, the harder you hit (up to +180% at 1 HP). Also raises DEF.'});
  S('mage',{id:'m_shift', name:'Arcane Shift', req:25, rank:2, max:10, type:'shift', glyph:'shift', col:'#8ad8ff', cost:l=>18+l, cd:2.5, pct:l=>120+8*l, targets:6, w:240, h:140, dist:300, anim:'cast',
    desc:'Teleport forward in a flash (you cannot be hit) and detonate arcane energy where you land.'});
  S('mage',{id:'m_blizzard', name:'Blizzard', req:35, rank:2, max:10, type:'zone', zone:'field', style:'ice', glyph:'blizzard', col:'#bff0ff', cost:l=>44+l, pct:l=>58+5*l, ticks:9, rate:.5, targets:10, dx:240, w:440, h:230, slow:true, anim:'cast',
    desc:'Summon a howling blizzard ahead. It freezes the ground, slowing every foe inside while shredding them for 4.5 seconds.'});
  S('mage',{id:'m_chain', name:'Chain Lightning', req:45, rank:3, max:10, type:'chain', glyph:'bolt', col:'#ffe86a', cost:l=>40+l, pct:l=>170+12*l, jumps:6, range:540, jumpR:300, anim:'cast',
    desc:'A bolt leaps from foe to foe, striking up to six targets in a chain.'});
  S('mage',{id:'m_over', name:'Overcharge', req:55, rank:3, max:10, type:'buff', glyph:'surge', col:'#ff9aff', cost:l=>30+l, dur:l=>45+6*l, atk:l=>10+3*l, costCut:l=>.3+.02*l, desc:'Flood yourself with raw mana: all skill MP costs are cut sharply and your magic grows stronger.'});
  S('archer',{id:'a_explode', name:'Explosive Arrow', req:25, rank:2, max:10, type:'proj', glyph:'bomb', col:'#ff8a3a', cost:l=>28+l, pct:l=>250+16*l, n:1, pierce:1, speed:820, range:680, kind:'arrowBig', splash:210, anim:'shoot',
    desc:'An arrow that bursts on impact, blasting every foe around the target.'});
  S('archer',{id:'a_mark', name:"Hunter's Mark", req:35, rank:2, max:10, type:'mark', glyph:'target', col:'#ff5a7a', cost:l=>22+l, dur:l=>8+l, bonus:l=>.3+.03*l, targets:5, range:640, anim:'shoot',
    desc:'Brand up to five foes ahead. Marked foes take extra damage from everything you throw at them.'});
  S('archer',{id:'a_rapid', name:'Rapid Fire', req:45, rank:3, max:10, type:'proj', glyph:'rapid', col:'#ffe27a', cost:l=>42+l, pct:l=>66+4*l, n:12, pierce:1, speed:900, range:640, kind:'arrow', anim:'shoot', stagger:.07,
    desc:'Unload twelve arrows in a blistering stream.'});
  S('archer',{id:'a_turret', name:'Arrow Turret', req:55, rank:3, max:10, type:'turret', glyph:'turret', col:'#9ae0ff', cost:l=>46+l, dur:l=>14+l, pct:l=>110+7*l, rate:.55, anim:'throw',
    desc:'Deploy a turret beside you. It fires at the nearest foe on its own until it runs out of time (one at a time).'});
  S('thief',{id:'t_bomb', name:'Smoke Bomb', req:25, rank:2, max:10, type:'zone', zone:'field', style:'smoke', glyph:'smoke', col:'#a88ac8', cost:l=>24+l, pct:l=>48+4*l, ticks:10, rate:.5, targets:10, dx:150, w:300, h:170, slow:true, poison:true, anim:'throw',
    desc:'Drop a smoke bomb ahead. Foes inside are slowed and poisoned for 5 seconds.'});
  S('thief',{id:'t_mug', name:'Mesos Raid', req:35, rank:2, max:10, type:'melee', glyph:'coin', col:'#ffd84a', cost:l=>30+l, pct:l=>86+6*l, hits:3, targets:3, range:68, h:90, kb:20, mug:l=>6+l, fx:'slash', anim:'stab',
    desc:'Three greedy slashes that snatch mesos from every foe they hit.'});
  S('thief',{id:'t_clone', name:'Shadow Clone', req:45, rank:3, max:10, type:'summon', glyph:'clone', sum:'clone', col:'#8a7ac8', cost:l=>42+l, dur:l=>30+3*l, pct:l=>92+7*l, rate:.55, desc:'Split off a shadow clone that stands beside you and hurls stars at the nearest foe, even while you move.'});
  S('thief',{id:'t_quick', name:'Quickening', req:55, rank:3, max:10, type:'buff', glyph:'quick', col:'#7affd8', cost:l=>34+l, dur:l=>40+5*l, aspd:l=>.3+.03*l, speed:l=>.05, desc:'Your hands blur: attack speed rises sharply (animations and basic attacks).'});
  // ---- Devil (dev-only job) ----
  S('devil',{id:'d_reap', name:'Soul Reap', req:10, rank:1, max:10, type:'melee', glyph:'scythe', col:'#d83a5a', cost:l=>6+Math.ceil(l/2), pct:l=>100+8*l, hits:2, targets:3, range:72, h:100, kb:50, ls:.05, fx:'slash', anim:'swing',
    desc:'Two reaping arcs of the scythe. You heal for 5% of the damage dealt.'});
  S('devil',{id:'d_bolt', name:'Hellfire Bolt', req:10, rank:1, max:10, type:'proj', glyph:'hellorb', col:'#ff5a2a', cost:l=>9+Math.ceil(l/2), pct:l=>135+9*l, n:1, pierce:3, speed:600, range:560, kind:'orb', burn:true, anim:'cast',
    desc:'A bolt of hellfire that pierces three foes and leaves them burning.'});
  S('devil',{id:'d_pact', name:'Imp Pact', req:10, rank:1, max:10, type:'buff', glyph:'imp', col:'#ff4a8a', cost:l=>14+l, dur:l=>90+10*l, atk:l=>5+3*l, leech:l=>.03+.01*l, desc:'Strike a pact with an imp: raises ATK and heals you for a share of the damage you deal.'});
  S('devil',{id:'d_tail', name:'Tail Sweep', req:10, rank:1, max:10, type:'self', glyph:'tail', col:'#e0507a', cost:l=>14+l, pct:l=>115+9*l, hits:2, targets:6, w:250, h:110, kb:110, slow:true, fx:'spin', anim:'spin',
    desc:'Whip your tail in a full circle, hurling foes away and slowing them.'});
  S('devil',{id:'d_pillar', name:'Hellfire Pillar', req:20, rank:2, max:10, type:'zone', zone:'field', style:'fire', glyph:'pillar', col:'#ff6a2a', cost:l=>30+l, pct:l=>70+6*l, ticks:7, rate:.5, targets:8, dx:190, w:230, h:260, burn:true, anim:'cast',
    desc:'Call a pillar of hellfire ahead. It scorches everything inside for 3.5 seconds and sets foes aflame.'});
  S('devil',{id:'d_chains', name:'Infernal Chains', req:25, rank:2, max:10, type:'self', glyph:'chains', col:'#a83ad8', cost:l=>28+l, cd:7, pct:l=>110+8*l, hits:1, targets:10, w:540, h:170, kb:0, stun:2.4, slow:true, fx:'nova', anim:'cast',
    desc:'Burst chains from the abyss around you. Every foe nearby is bound and stunned for 2.4 seconds.'});
  S('devil',{id:'d_wings', name:'Dark Wings', req:30, rank:2, max:10, type:'buff', glyph:'bwing', col:'#9a4ad8', cost:l=>24+l, dur:l=>70+8*l, speed:l=>.16+.02*l, jump:l=>.15+.02*l, def:l=>8+3*l, desc:'Unfold bat wings: much faster movement, higher jumps and extra DEF.'});
  S('devil',{id:'d_blood', name:'Blood Price', req:35, rank:2, max:10, type:'self', glyph:'blooddrop', col:'#e0204a', cost:l=>10+l, hpCost:.18, pct:l=>400+28*l, hits:1, targets:10, w:560, h:210, kb:90, ls:.25, fx:'nova', anim:'smash',
    desc:'Pay 18% of your max HP for a devastating blast around you. A quarter of the damage returns to you as life. Cannot be used at low HP.'});
  S('devil',{id:'d_demon', name:'Demon Form', req:40, rank:3, max:10, type:'buff', glyph:'demon', col:'#ff3030', cost:l=>44+l, dur:l=>40+5*l, atk:l=>12+4*l, def:l=>10+3*l, speed:l=>.1, leech:l=>.05+.01*l, desc:'Transform: wings and flames erupt, raising ATK, DEF and speed, and healing you with every hit.'});
  S('devil',{id:'d_beam', name:'Annihilation Beam', req:45, rank:3, max:10, type:'beam', glyph:'beam', col:'#ff3a5a', cost:l=>50+l, pct:l=>72+5*l, ticks:8, rate:.18, targets:12, len:680, h:80, anim:'cast',
    desc:'Channel a beam of annihilation across the whole screen ahead. You are rooted while it fires eight rapid pulses.'});
  S('devil',{id:'d_hound', name:'Hellhound', req:50, rank:3, max:10, type:'summon', glyph:'hound', sum:'hound', col:'#ff6a2a', cost:l=>44+l, dur:l=>30+3*l, pct:l=>115+8*l, rate:.7, desc:'Unleash a hellhound that follows you and spits fireballs at the nearest foe on its own.'});
  S('devil',{id:'d_doom', name:'Damnation', req:55, rank:3, max:10, type:'doom', glyph:'doom', col:'#ff2a4a', cost:l=>62+l, cd:6, pct:l=>720+46*l, targets:14, dx:190, w:480, h:250, delay:1.3, stun:2.2, anim:'cast',
    desc:'Inscribe a doom sigil ahead. After 1.3 seconds it detonates for colossal damage and stuns survivors.'});
})();

/* ---------- monsters ---------- */
const MOBS = {
  dummy:{id:'dummy', name:'Training Dummy', lv:1, hp:99999, atk:0, def:0, exp:0, w:44, h:70, kind:'dummy', speed:0, meso:[0,0], drops:[]},
  snail:{id:'snail', name:'Pip Snail', lv:1, hp:16, atk:4, def:0, exp:3, w:36, h:28, kind:'walker', speed:24, meso:[3,8], drops:[['snail_shell',.5],['potion_r',.1],['equip',.04],['scroll',.02]]},
  gelly:{id:'gelly', name:'Gelly', lv:3, hp:40, atk:7, def:1, exp:6, w:38, h:32, kind:'hopper', speed:60, meso:[6,14], drops:[['gel_drop',.5],['potion_r',.1],['potion_b',.06],['equip',.05],['scroll',.025]]},
  sprout:{id:'sprout', name:'Sproutling', lv:5, hp:82, atk:12, def:3, exp:15, w:36, h:42, kind:'walker', speed:48, aggro:240, meso:[10,24], drops:[['sprout_leaf',.5],['potion_r',.12],['potion_b',.08],['equip',.06],['scroll',.03]]},
  stump:{id:'stump', name:'Stumpkin', lv:10, hp:260, atk:28, def:8, exp:42, w:54, h:58, kind:'walker', speed:42, aggro:260, meso:[25,55], drops:[['stump_bark',.5],['potion_o',.12],['potion_b',.1],['equip',.07],['scroll',.035]]},
  moth:{id:'moth', name:'Fluttermoth', lv:12, hp:300, atk:32, def:5, exp:50, w:50, h:42, kind:'flyer', speed:70, meso:[30,60], drops:[['moth_dust',.5],['potion_o',.12],['potion_m',.08],['equip',.07],['scroll',.035]]},
  boar:{id:'boar', name:'Thornboar', lv:15, hp:480, atk:42, def:14, exp:78, w:70, h:48, kind:'walker', speed:54, aggro:300, charge:130, meso:[45,90], drops:[['boar_tusk',.5],['potion_o',.15],['potion_m',.1],['equip',.08],['scroll',.04]]},
  bat:{id:'bat', name:'Glowbat', lv:20, hp:760, atk:64, def:18, exp:130, w:48, h:36, kind:'flyer', speed:96, meso:[70,130], drops:[['glow_wing',.5],['potion_w',.1],['potion_m',.12],['equip',.08],['scroll',.04],['elixir',.02]]},
  pebblin:{id:'pebblin', name:'Pebblin', lv:22, hp:1300, atk:80, def:36, exp:180, w:60, h:64, kind:'walker', speed:36, aggro:200, meso:[90,160], drops:[['crystal_shard',.5],['potion_w',.12],['potion_m',.12],['equip',.09],['scroll',.045],['elixir',.02]]},
  ember:{id:'ember', name:'Embersprite', lv:25, hp:1050, atk:72, def:24, exp:215, w:42, h:50, kind:'flyer', speed:60, shoot:true, meso:[110,190], drops:[['ember_core',.5],['potion_w',.14],['potion_m',.12],['equip',.09],['scroll',.05],['elixir',.03]]},
  boss:{id:'boss', name:'Elder Stumpgrom', lv:30, hp:85000, atk:150, def:60, exp:9000, w:160, h:200, kind:'boss', speed:34, meso:[3000,5000], noKb:true, drops:[['root_heart',1],['equip4',1],['equip4',.6],['scroll',1],['scroll',.7],['elixir',1],['potion_w',1]]}
};

/* ---------- Den trials (boss tiers) ---------- */
const DEN_TIERS = [
  {n:'Normal',   hp:1,   atk:1,    spd:1,   exp:1,   meso:1,   seals:1},
  {n:'Awakened', hp:1.8, atk:1.25, spd:1.1, exp:1.6, meso:1.5, seals:2},
  {n:'Ancient',  hp:3,   atk:1.6,  spd:1.2, exp:2.4, meso:2,   seals:4},
  {n:'Mythic',   hp:4.5, atk:2.0,  spd:1.3, exp:3.5, meso:3,   seals:7}
];
const DEN_SHOP = [['ring_den1',8,1],['ring_den2',20,2],['ring_den3',45,3],['ring_den4',90,4]];
/* ---------- NPCs ---------- */
const NPCS = {
  fern:{id:'fern', name:'Elder Fern', title:'Village Elder', look:{hair:'#e8e8f4', hs:'long', skin:'#f7cfa6', top:'#6a8a6a', bottom:'#4a5a4a'}, extra:'beard', icon:'elder'},
  pim:{id:'pim', name:'Pim', title:'General Store', look:{hair:'#7b4a2a', hs:'bob', skin:'#f7cfa6', top:'#f2b640', bottom:'#8a5a2a'}, extra:'apron'},
  rowan:{id:'rowan', name:'Captain Rowan', title:'Hero Instructor', look:{hair:'#2d2430', hs:'spiky', skin:'#e8b58a', top:'#4f6fb5', bottom:'#3a3f58'}, extra:'cape'},
  wren:{id:'wren', name:'Ranger Wren', title:'Grove Scout', look:{hair:'#d8503e', hs:'pony', skin:'#f7cfa6', top:'#4f9a5a', bottom:'#3a5a3a'}, extra:'hood'},
  ona:{id:'ona', name:'Delver Ona', title:'Depths Guide', look:{hair:'#3a9a9a', hs:'pony', skin:'#e8b58a', top:'#2a5a7a', bottom:'#2a3a4a'}, extra:'cape'},
  moss:{id:'moss', name:'Warden Moss', title:'Den Warden', look:{hair:'#5a8a4a', hs:'long', skin:'#c9a07a', top:'#3a6a4a', bottom:'#2a4a3a'}, extra:'hood'},
  gus:{id:'gus', name:'Prospector Gus', title:'Cave Miner', look:{hair:'#7b4a2a', hs:'messy', skin:'#c98e62', top:'#c0794a', bottom:'#5a4a3a'}, extra:'helmet'}
};

/* ---------- quests ---------- */
const QUESTS = {
  q_snail:{name:'Snail Trouble', npc:'fern', lv:1, obj:[{k:'kill', m:'snail', n:6}], rew:{exp:30, mesos:90, items:[['potion_r',5]]},
    t:{start:"Welcome to Lanternwood, traveler! The Pip Snails in Mossy Meadow keep nibbling our crops. Could you thin out six of them? Head east through the portal.", prog:"Six Pip Snails, east of the village. Press Z to attack and Space to jump.", done:"Wonderful! The crops are safe. Here's something for your trouble."}},
  q_gel:{name:'Gooey Business', npc:'fern', lv:3, pre:'q_snail', obj:[{k:'item', i:'gel_drop', n:8}], rew:{exp:110, mesos:240, items:[['potion_b',5],['scroll_w',1]]},
    t:{start:"Pim the shopkeeper needs Gel Drops for her famous jelly. Gellies hop around Mossy Meadow. Bring me eight drops.", prog:"Gel Drops come from Gellies. Eight, please.", done:"Fresh Gel Drops! Pim will be delighted. Take this scroll - it can power up a weapon."}},
  q_sprout:{name:'Taming the Sprouts', npc:'fern', lv:5, pre:'q_gel', obj:[{k:'kill', m:'sprout', n:15}], rew:{exp:320, mesos:600, items:[['potion_o',8],['hat_1',1]]},
    t:{start:"Sproutlings have been getting bold. They chase travelers now! Defeat fifteen to calm them down. They gather on the higher ledges.", prog:"Fifteen Sproutlings. Use ropes (Up/Down) and ledges. Press Down + Space to hop off a ledge.", done:"The meadow is peaceful again. Take this cap - it suits an adventurer."}},
  q_shell:{name:'Shell Collector', npc:'pim', lv:4, obj:[{k:'item', i:'snail_shell', n:12}], rew:{exp:160, mesos:300, items:[['potion_r',6],['potion_b',3]]},
    t:{start:"Hello there! Pip Snail shells make lovely ornaments and I can't keep them in stock. Could you bring me twelve?", prog:"Twelve Snail Shells, please. The snails roam the lower meadow.", done:"What shiny shells! They'll sell like hotcakes. Here's your pay."}},
  q_leaf:{name:'Leafy Remedies', npc:'fern', lv:6, pre:'q_sprout', obj:[{k:'item', i:'sprout_leaf', n:12}], rew:{exp:420, mesos:700, items:[['potion_o',6],['scroll_a',1]]},
    t:{start:"My old knees need a Sproutling-leaf tonic. Bring me twelve Sprout Leaves and I will brew something to share with you.", prog:"Twelve Sprout Leaves from the Sproutlings on the high ledges.", done:"Wonderful! The tonic will be ready by dawn. Please take these for your trouble."}},
  q_gelmany:{name:'Jelly Overflow', npc:'pim', lv:7, pre:'q_shell', obj:[{k:'kill', m:'gelly', n:20}], rew:{exp:480, mesos:900, items:[['potion_b',8],['scroll_w',1]]},
    t:{start:"The Gellies are multiplying faster than I can bottle them! Please defeat twenty of them before the meadow turns into a puddle.", prog:"Twenty Gellies. They hop around the whole meadow.", done:"The meadow is a lot less wobbly now. Thank you!"}},
  q_train:{name:"Rowan's Training", npc:'rowan', lv:8, obj:[{k:'kill', m:'sprout', n:20}], rew:{exp:620, mesos:1000, items:[['potion_o',8],['hat_1',1]]},
    t:{start:"You are almost ready for a real path. Prove your stamina: defeat twenty Sproutlings in the meadow, and I will see you at Lv 10.", prog:"Twenty Sproutlings. Keep your guard up!", done:"Strong and steady. Lv 10 is near. Here is something for the road."}},
  q_bark:{name:'Bark and Bite', npc:'wren', lv:10, obj:[{k:'item', i:'stump_bark', n:8}], rew:{exp:700, mesos:1200, items:[['potion_o',10],['scroll_a',2]]},
    t:{start:"The Whispering Grove is crawling with Stumpkins! Bring me eight pieces of Stump Bark and I'll make sure you're properly equipped.", prog:"Stump Bark drops from Stumpkins. Keep at it.", done:"Fine, sturdy bark. Here, a little something for the road."}},
  q_moth:{name:'Moths and Dust', npc:'wren', lv:12, pre:'q_bark', obj:[{k:'item', i:'moth_dust', n:10}], rew:{exp:1100, mesos:1800, items:[['potion_m',10],['scroll_w',2]]},
    t:{start:"Fluttermoth dust makes the best dye! Collect ten Moth Dust. Those moths fly high, so bring something with reach.", prog:"Ten Moth Dust, please.", done:"Beautiful sparkle! Take these supplies."}},
  q_boar:{name:'Tusks and Thorns', npc:'wren', lv:15, pre:'q_moth', obj:[{k:'kill', m:'boar', n:14}], rew:{exp:2000, mesos:3000, items:[['potion_w',8],['scroll_a',3]]},
    t:{start:"Thornboars charge anything that moves. Defeat fourteen to protect the trail to the Crystal Hollow.", prog:"Fourteen Thornboars. Watch for their charge!", done:"The trail is safer now. Thank you, hero."}},
  q_wing:{name:'Lights in the Dark', npc:'gus', lv:20, obj:[{k:'item', i:'glow_wing', n:10}], rew:{exp:3600, mesos:5000, items:[['potion_w',10],['scroll_w10',1]]},
    t:{start:"These caves need light, and Glowbats are the only thing that glows down here. Bring me ten Glow Wings.", prog:"Glow Wings from Glowbats. They swoop fast!", done:"Ten bright wings. The mine will glow for weeks!"}},
  q_shard:{name:'Heart of the Hollow', npc:'gus', lv:22, pre:'q_wing', obj:[{k:'item', i:'crystal_shard', n:8}], rew:{exp:5200, mesos:7500, items:[['elixir',5],['scroll_a',4]]},
    t:{start:"Pebblins carry crystal shards inside their bodies. Smash a few and bring me eight shards.", prog:"Eight Crystal Shards from Pebblins.", done:"Gorgeous shards. Here is your cut."}},
  q_rank_warrior:{name:'Trial of Steel', npc:'rowan', lv:20, job:'warrior', obj:[{k:'kill', m:'pebblin', n:30},{k:'item', i:'crystal_shard', n:5}], rew:{exp:4000, mesos:12000, items:[['elixir',3],['scroll_w',2]], rank:true},
    t:{start:"A true Champion breaks stone with a single blow. Defeat thirty Pebblins in Crystal Hollow and bring me five of the crystal shards they carry.", prog:"Thirty Pebblins and five Crystal Shards. Hit hard and do not back down.", done:"Stone, shattered. Your blade has earned its edge. Rise, Champion!"}},
  q_rank_mage:{name:'Trial of the Arcane', npc:'rowan', lv:20, job:'mage', obj:[{k:'item', i:'ember_core', n:8},{k:'item', i:'moth_dust', n:10}], rew:{exp:4000, mesos:12000, items:[['elixir',3],['scroll_w',2]], rank:true},
    t:{start:"An Archmage binds fire and starlight. Bring me eight Ember Cores from the Embersprites and ten Moth Dust from the Whispering Grove, and I will teach you to bind them.", prog:"Eight Ember Cores from Crystal Hollow and ten Moth Dust from the Grove.", done:"Fire and starlight, side by side. Your focus is complete. Rise, Archmage!"}},
  q_rank_archer:{name:'Trial of the Hunt', npc:'rowan', lv:20, job:'archer', obj:[{k:'kill', m:'bat', n:25},{k:'item', i:'glow_wing', n:10}], rew:{exp:4000, mesos:12000, items:[['elixir',3],['scroll_w',2]], rank:true},
    t:{start:"A Sharpshooter never misses what moves. Down twenty-five Glowbats in Crystal Hollow and bring back ten of their Glow Wings as proof of your aim.", prog:"Twenty-five Glowbats and ten Glow Wings. They swoop fast, lead your shots.", done:"Not one arrow wasted. Your aim is legend. Rise, Sharpshooter!"}},
  q_rank_thief:{name:'Trial of Shadows', npc:'rowan', lv:20, job:'thief', obj:[{k:'item', i:'boar_tusk', n:8},{k:'item', i:'ember_core', n:6}], rew:{exp:4000, mesos:12000, items:[['elixir',3],['scroll_w',2]], rank:true},
    t:{start:"A Shadow takes what others cannot. Lift eight Thornboar Tusks from the grove and six Ember Cores from the hollow without being caught. Do not get hit too often.", prog:"Eight Boar Tusks and six Ember Cores. Quick fingers, quicker feet.", done:"Not a trace left behind. The dark is yours. Rise, Shadow!"}},
  q_rank3_warrior:{name:'Trial of the Titan', npc:'rowan', lv:40, job:'warrior', atRank:2, obj:[{k:'kill', m:'boss', n:1},{k:'item', i:'crystal_shard', n:15}], rew:{exp:30000, mesos:40000, items:[['elixir',5],['scroll_w10',3]], rank:true},
    t:{start:"A Warlord stands where mountains kneel. Defeat Elder Stumpgrom once more and bring me fifteen Crystal Shards. Then you will command the field.", prog:"Elder Stumpgrom and fifteen Crystal Shards. A Warlord does not retreat.", done:"The Elder fell and the stones are yours. Rise, Warlord!"}},
  q_rank3_mage:{name:'Trial of the Sage', npc:'rowan', lv:40, job:'mage', atRank:2, obj:[{k:'kill', m:'boss', n:1},{k:'item', i:'ember_core', n:15}], rew:{exp:30000, mesos:40000, items:[['elixir',5],['scroll_w10',3]], rank:true},
    t:{start:"A Grand Sage bends the deepest magic. Defeat Elder Stumpgrom again and gather fifteen Ember Cores to bind the last of the old fire.", prog:"Elder Stumpgrom and fifteen Ember Cores. Bind the flame with a calm mind.", done:"Calm, precise and unstoppable. Rise, Grand Sage!"}},
  q_rank3_archer:{name:'Trial of the Ranger Lord', npc:'rowan', lv:40, job:'archer', atRank:2, obj:[{k:'kill', m:'boss', n:1},{k:'item', i:'glow_wing', n:15}], rew:{exp:30000, mesos:40000, items:[['elixir',5],['scroll_w10',3]], rank:true},
    t:{start:"A Ranger Lord leaves nothing standing. Fell Elder Stumpgrom and bring fifteen Glow Wings as proof that you can hunt in the dark.", prog:"Elder Stumpgrom and fifteen Glow Wings. Aim for the heart of the tree.", done:"Every shot a promise kept. Rise, Ranger Lord!"}},
  q_rank3_thief:{name:'Trial of the Phantom', npc:'rowan', lv:40, job:'thief', atRank:2, obj:[{k:'kill', m:'boss', n:1},{k:'item', i:'boar_tusk', n:15}], rew:{exp:30000, mesos:40000, items:[['elixir',5],['scroll_w10',3]], rank:true},
    t:{start:"A Phantom is a rumor that cuts. Bring down Elder Stumpgrom and fifteen Thornboar Tusks, and let no one see how you did it.", prog:"Elder Stumpgrom and fifteen Boar Tusks. Fade in, strike, fade out.", done:"No witnesses, no trace, only legend. Rise, Phantom!"}},
  q_boss:{name:'The Elder Stump', npc:'fern', lv:28, pre:'q_boar', obj:[{k:'kill', m:'boss', n:1}], rew:{exp:25000, mesos:30000, items:[['elixir',10],['scroll_w10',2]], ending:true},
    t:{start:"An ancient tree spirit, Elder Stumpgrom, has awakened beyond Crystal Hollow. Only a seasoned hero can quiet it. Will you go?", prog:"Elder Stumpgrom waits at the far end of Crystal Hollow. Dodge the shockwaves and root spikes!", done:"You did it! You quieted the Elder Stump! Lanternwood will sing of this day forever."}}
};

/* ---------- maps ---------- */
// plats: [x1,x2,y,type] type 'g' ground (solid), else floating ledge (one-way). ropes: [x,y1,y2]
const MAPS = {
  village:{id:'village', name:'Lanternwood Village', range:'Safe Zone', W:2200, H:700, theme:'village', bgm:'village', spawn:'west',
    plats:[[0,2200,600,'g'],[260,640,490,'l'],[1560,1940,490,'l']],
    ropes:[[300,490,600],[1900,490,600]],
    portals:[{id:'west', x:150, y:600, to:null},{id:'east', x:2120, y:600, to:'meadow', toPortal:'west', label:'Mossy Meadow'}],
    npcs:[['fern',480],['pim',900],['rowan',1330],['ona',1750]], mobs:[['dummy',0,1,1100]]},
  meadow:{id:'meadow', name:'Mossy Meadow', range:'Lv 1 - 9', W:2800, H:760, theme:'meadow', bgm:'meadow', spawn:'west',
    plats:[[0,2800,680,'g'],[200,620,570],[900,1400,570],[1750,2250,570],[2450,2750,570],[480,880,460],[1250,1650,460],[2050,2450,460],[780,1220,350],[1550,2050,350]],
    ropes:[[260,570,680],[960,570,680],[1810,570,680],[2510,570,680],[560,460,570],[1330,460,570],[2150,460,570],[830,350,460],[1600,350,460]],
    portals:[{id:'west', x:70, y:680, to:'village', toPortal:'east', label:'Lanternwood Village'},{id:'east', x:2730, y:680, to:'grove', toPortal:'west', label:'Whispering Grove'}],
    npcs:[], mobs:[['snail',0,6],['gelly',0,4],['snail',1,2],['snail',2,2],['gelly',3,2],['snail',4,2],['sprout',5,2],['sprout',6,2],['sprout',7,2],['gelly',2,2],['sprout',8,2],['sprout',9,2]]},
  grove:{id:'grove', name:'Whispering Grove', range:'Lv 10 - 17', W:3000, H:800, theme:'grove', bgm:'grove', spawn:'west',
    plats:[[0,3000,720,'g'],[150,520,610],[720,1180,610],[1380,1840,610],[2040,2500,610],[2700,2900,610],[380,780,500],[1100,1500,500],[1760,2160,500],[2400,2800,500],[700,1160,390],[1440,1800,390],[2100,2520,390]],
    ropes:[[220,610,720],[800,610,720],[1450,610,720],[2110,610,720],[2760,610,720],[450,500,610],[760,500,610],[1140,500,610],[1800,500,610],[2100,500,610],[2450,500,610],[2760,500,610],[740,390,500],[1470,390,500],[2130,390,500],[2430,390,500]],
    portals:[{id:'west', x:70, y:720, to:'meadow', toPortal:'east', label:'Mossy Meadow'},{id:'east', x:2930, y:720, to:'hollow', toPortal:'west', label:'Crystal Hollow'}],
    npcs:[['wren',300]], mobs:[['stump',0,5],['boar',0,3],['stump',1,2],['moth',2,2],['boar',3,2],['stump',4,1],['moth',5,2],['stump',6,2],['boar',7,2],['moth',8,2],['stump',9,2],['boar',10,2],['moth',11,1]]},
  hollow:{id:'hollow', name:'Crystal Hollow', range:'Lv 18 - 28', W:3000, H:820, theme:'hollow', bgm:'hollow', spawn:'west',
    plats:[[0,3000,740,'g'],[200,600,630],[820,1250,630],[1500,1900,630],[2150,2600,630],[450,900,520],[1150,1600,520],[1850,2300,520],[2500,2900,520],[750,1200,410],[1450,1850,410],[2200,2600,410]],
    ropes:[[280,630,740],[900,630,740],[1580,630,740],[2230,630,740],[520,520,630],[860,520,630],[1200,520,630],[1560,520,630],[1880,520,630],[2250,520,630],[2550,520,630],[800,410,520],[1500,410,520],[1840,410,520],[2250,410,520],[2540,410,520]],
    portals:[{id:'west', x:70, y:740, to:'grove', toPortal:'east', label:'Whispering Grove'},{id:'east', x:2930, y:740, to:'bossden', toPortal:'west', label:'Elder\'s Den'}],
    npcs:[['gus',300],['moss',2760]], mobs:[['bat',0,3],['pebblin',0,4],['bat',1,2],['pebblin',2,2],['ember',3,2],['bat',4,2],['pebblin',5,2],['ember',6,2],['bat',7,2],['pebblin',8,1],['ember',9,2],['ember',10,2],['bat',11,2]]},
  bossden:{id:'bossden', name:"Elder's Den", range:'Boss - Lv 28+', W:1500, H:760, theme:'boss', bgm:'boss', spawn:'west',
    plats:[[0,1500,680,'g'],[150,470,570],[1030,1350,570],[500,1000,458]],
    ropes:[[300,570,680],[1200,570,680],[560,458,680],[940,458,680]],
    portals:[{id:'west', x:70, y:680, to:'hollow', toPortal:'east', label:'Crystal Hollow'}],
    npcs:[], mobs:[], boss:{x:1000}}
};
