/* ================= THE DEPTHS: endless roguelite dungeon ================= */
const DP_MAPS = ['dp_a','dp_b','dp_c'];
(function(){
  const mk = (id, theme, bgm, W, plats, ropes) => { MAPS[id] = {id, name:'The Depths', range:'Floor 1', W, H:760, theme, bgm, spawn:'west', plats, ropes,
    portals:[{id:'west', x:70, y:680, to:'village', toPortal:'east', label:'Leave the Depths'}, {id:'east', x:W - 70, y:680, to:'dp_next', depths:'next', label:'Sealed'}], npcs:[], mobs:[], boss:null}; };
  mk('dp_a', 'hollow', 'hollow', 2400, [[0,2400,680,'g'],[160,720,570],[960,1440,570],[1680,2240,570],[520,1120,450],[1360,1960,450]],
    [[280,570,680],[1760,570,680],[1000,570,680],[600,450,570],[1000,450,570],[1400,450,570],[1750,450,570]]);
  mk('dp_b', 'grove', 'grove', 2000, [[0,2000,680,'g'],[100,600,560],[800,1200,460],[1400,1900,560],[450,900,340],[1100,1550,340]],
    [[200,560,680],[1500,560,680],[1000,460,680],[500,340,560],[850,340,460],[1150,340,460],[1450,340,560]]);
  mk('dp_c', 'meadow', 'meadow', 2800, [[0,2800,680,'g'],[200,800,590],[1000,1800,590],[2000,2600,590],[500,1000,470],[1500,2300,470],[900,1700,350]],
    [[300,590,680],[1400,590,680],[2400,590,680],[600,470,590],[1200,350,590],[950,350,470],[1600,350,470],[2100,470,590]]);
  mk('dp_boss', 'boss', 'boss', 1500, [[0,1500,680,'g'],[150,470,570],[1030,1350,570],[500,1000,458]], [[300,570,680],[1200,570,680],[560,458,680],[940,458,680]]);
  MAPS.dp_boss.name = "The Depths: Heart Chamber";
})();

const BOONS = [
  {id:'might', name:'Boon of Might', desc:'+12% ATK', mod:{atk:.12}},
  {id:'vital', name:'Boon of Vitality', desc:'+15% max HP', mod:{hp:.15}},
  {id:'well', name:'Boon of the Well', desc:'+25% max MP', mod:{mp:.25}},
  {id:'ward', name:'Boon of Warding', desc:'+18% DEF', mod:{def:.18}},
  {id:'eye', name:'Boon of Precision', desc:'+7% critical chance', mod:{crit:.07}},
  {id:'swift', name:'Boon of Swiftness', desc:'+8% speed and jump', mod:{spd:.08}},
  {id:'insight', name:'Boon of Insight', desc:'+20% EXP from kills', mod:{exp:.20}},
  {id:'renew', name:'Boon of Renewal', desc:'Restore 60% HP and MP now', instant:true}
];
// chance per kill that a Depths monster drops a piece of gear, by 10-floor band (1-10, 11-20, 21-30, 31-40, 41+)
const DP_EQUIP_RATE = [.0001, .0005, .001, .002, .003];
const dpEquipRate = f => DP_EQUIP_RATE[Math.min(DP_EQUIP_RATE.length - 1, Math.floor((f - 1)/10))];
const DP_MILESTONES = [5,10,15,20,25,30,40,50];
const DELVE_COST = {weapon:[30,90], armor:[20,60], hat:[15,45], shoes:[12,36], ring:[14,42]};

function runModsSt(st){ const R = G.run; if(!R) return; const m = R.mods;
  st.watk = Math.round(st.watk*(1 + m.atk)); st.matk = Math.round(st.matk*(1 + m.atk)); st.def = Math.round(st.def*(1 + m.def)); st.crit = Math.min(.85, st.crit + m.crit); st.speedM += m.spd; st.jumpM += m.spd*.5; }
function runModsMax(P){ const R = G.run; if(!R) return; P.maxHp = Math.round(P.maxHp*(1 + R.mods.hp)); P.maxMp = Math.round(P.maxMp*(1 + R.mods.mp)); }
function runExpMul(){ return G.run ? 1 + G.run.mods.exp : 1; }
function dpScale(f, P){ return {hp:5.5*(1 + .28*(f - 1)), atk:2.6*(1 + .15*(f - 1)), def:1.8*(1 + .08*(f - 1)), exp:1 + .35*(f - 1), meso:1 + .4*f, lv:Math.max(Math.min(60, 34 + 2*f), P.lv - 5)}; }
function dpScaleMob(def){
  const f = G.run.floor, S = dpScale(f, G.P);
  return Object.assign({}, def, {hp:Math.round(def.hp*S.hp), atk:Math.round(def.atk*S.atk), def:Math.round(def.def*S.def), exp:Math.round(def.exp*S.exp), meso:def.meso.map(x => Math.round(x*S.meso)), lv:S.lv,
    drops:def.drops.map(([id, c]) => [id, id === 'equip' ? dpEquipRate(f) : c]).concat([['potion_w', .12], ['elixir', .04], ['scroll_w10', .02]])});
}
function dpScaleBoss(def){
  const f = G.run.floor, ti = Math.max(0, Math.min(DEN_TIERS.length - 1, Math.floor(f/10) - 1)), T = DEN_TIERS[ti];
  return Object.assign({}, def, {name:'Elder Stumpgrom', hp:Math.round(def.hp*T.hp*(3 + .35*f)), atk:Math.round(def.atk*T.atk*(1.5 + .06*f)), exp:Math.round(def.exp*T.exp*(1 + f*.5)), meso:def.meso.map(x => Math.round(x*T.meso*(1 + f*.2))),
    lv:Math.max(def.lv, Math.min(60, 34 + 2*f)), drops:def.drops.concat(Array(T.seals + 1).fill(['den_seal', 1])), tier:ti, tierName:T.n});
}
function dpGenMobs(f, M){
  const n = Math.min(14, 8 + Math.floor(f/3)), pool = ['boar','bat','pebblin','ember'], out = [], rnd = rng(f*7919 + 13);
  for(let i = 0; i < n; i++){
    const mid = pool[Math.floor(rnd()*pool.length)], pi = rnd() < .38 ? 0 : 1 + Math.floor(rnd()*(M.plats.length - 1));
    out.push([mid, pi, 1]);
  }
  return out;
}
function runStart(){
  const P = G.P; P.delve = P.delve || {tokens:0, best:0, ms:{}};
  G.run = {floor:0, boons:[], mods:{atk:0, hp:0, mp:0, def:0, crit:0, spd:0, exp:0}, cleared:false, killed:0, quota:1, floorsCleared:0, bossKills:0, boonPending:false, seed:Math.floor(Math.random()*3)};
  recalc(P); runDescend();
}
function runDescend(){
  const R = G.run, f = R.floor + 1, boss = f % 10 === 0, key = boss ? 'dp_boss' : DP_MAPS[(f - 1 + R.seed) % 3], M = MAPS[key];
  R.floor = f; R.cleared = false; R.killed = 0; R.boonPending = false;
  M.range = 'Floor ' + f; M.mobs = boss ? [] : dpGenMobs(f, M); M.boss = boss ? {x:1000} : null;
  R.quota = boss ? 1 : Math.min(24, M.mobs.length + 3);
  goMap(key, 'west');
}
function runKill(m){
  const R = G.run; if(!R || R.cleared || m.slot && m.slot.temp) return;
  R.killed++; const boss = m.def.kind === 'boss';
  if(boss || R.killed >= R.quota) runClear(boss);
}
function runClear(boss){
  const R = G.run; R.cleared = true; R.floorsCleared++; if(boss) R.bossKills++; R.boonPending = true;
  setTimeout(() => { sfx('levelup'); showBanner('FLOOR CLEAR', 'Floor ' + R.floor + (boss ? ' - the Heart falls' : ''), 'lv'); }, 500);
  setTimeout(() => { if(G.run === R && R.boonPending) boonDlg(); }, 1900);
}
const DP_SPIRIT = {def:{name:'Depths Spirit', title:'A boon appears', look:{hair:'#9ae8ff', hs:'long', skin:'#dff3ff', top:'#3a6a9a', bottom:'#2a4a6a'}, extra:'hood'}, id:'spirit'};
function boonDlg(){
  const R = G.run; if(!R) return;
  const pool = BOONS.slice(), ch = [];
  while(ch.length < 3 && pool.length){ const b = pool.splice(Math.floor(Math.random()*pool.length), 1)[0]; ch.push({label:b.name + ' - ' + b.desc, fn:() => takeBoon(b)}); }
  npcSay(DP_SPIRIT, 'Floor ' + R.floor + ' is quiet now. Take one boon for the rest of this run.', ch);
}
function takeBoon(b){
  const R = G.run, P = G.P; if(!R) return; R.boonPending = false; R.boons.push(b.id); sfx('scrollOk');
  if(b.instant){ P.hp = Math.min(P.maxHp, P.hp + P.maxHp*.6); P.mp = Math.min(P.maxMp, P.mp + P.maxMp*.6); }
  else { for(const k in b.mod) R.mods[k] += b.mod[k]; const hp0 = P.maxHp; recalc(P); if(b.mod.hp) P.hp += P.maxHp - hp0; }
  logMsg('Boon gained: ' + b.name + ' (' + b.desc + ')', '#9ae0ff');
}
function depthsPortal(p){
  const R = G.run; if(!R) return;
  if(!R.cleared){ sfx('error'); logMsg('The way down is sealed. Defeat more monsters (' + R.killed + '/' + R.quota + ').', '#ff9a9a'); return; }
  if(R.boonPending){ boonDlg(); return; }
  sfx('portal'); runDescend();
}
function endRun(reason){
  const R = G.run; if(!R) return; G.run = null; const P = G.P; P.delve = P.delve || {tokens:0, best:0, ms:{}};
  let base = R.floorsCleared*2 + R.bossKills*10; if(reason === 'death') base = Math.floor(base*.6);
  let bonus = 0; DP_MILESTONES.forEach(m => { if(R.floorsCleared >= m && !P.delve.ms[m]){ P.delve.ms[m] = 1; bonus += m*2; } });
  const tokens = base + bonus; P.delve.tokens += tokens; P.delve.best = Math.max(P.delve.best, R.floorsCleared);
  const hp = P.hp; recalc(P); P.hp = Math.min(hp, P.maxHp);
  setTimeout(() => { if(G.P !== P) return; showBanner(reason === 'death' ? 'RUN OVER' : 'RUN COMPLETE', R.floorsCleared + ' floors cleared  -  +' + tokens + ' Delve Tokens', 'lv');
    logMsg('Run ended: ' + R.floorsCleared + ' floors, ' + R.bossKills + ' boss' + (R.bossKills === 1 ? '' : 'es') + '. +' + tokens + ' Delve Tokens' + (bonus ? ' (incl. ' + bonus + ' milestone bonus)' : '') + (reason === 'death' ? ' (40% lost on defeat)' : '') + '.', '#ffe08a'); }, 900);
}
function runTick(dt){
  const R = G.run; let el = document.getElementById('runhud');
  if(!R || G.mode !== 'play'){ if(el) el.hidden = true; return; }
  if(!el){ el = document.createElement('div'); el.id = 'runhud'; document.body.appendChild(el); }
  el.hidden = false; const t = 'Depths  Floor ' + R.floor + '  ' + (R.cleared ? 'CLEAR' : R.killed + '/' + R.quota) + '  Boons ' + R.boons.length;
  if(el.textContent !== t) el.textContent = t;
  const pt = G.portals && G.portals.find(q => q.depths === 'next'); if(pt) pt.label = R.cleared ? (R.boonPending ? 'Choose your boon' : 'Descend to floor ' + (R.floor + 1)) : 'Sealed (' + R.killed + '/' + R.quota + ')';
}
/* ---- Delver Ona ---- */
function onaDlg(who){
  const P = G.P; P.delve = P.delve || {tokens:0, best:0, ms:{}}; sfx('click');
  npcSay(who, "Below the roots, the Depths never end. Each floor is stronger than the last. Clear a floor, take a boon, and descend. Leave in time and you keep every token; fall, and you lose 40%. Best floor cleared: " + P.delve.best + ". Delve Tokens: " + P.delve.tokens + ".", [
    {label:'Descend into the Depths', fn:() => npcSay(who, "Are you sure? Recommended Lv 35 or higher. Boons only last for the run.", [{label:'Yes, descend', fn:() => { runStart(); }}, {label:'Not yet', fn:() => onaDlg(who)}])},
    {label:'Token exchange', fn:() => onaShop(who)}, {label:'About the Depths', fn:() => npcSay(who, "Every floor needs a kill quota before the way down opens. Every 10th floor is the Heart Chamber with a boss. Monsters give far more EXP than anywhere else, so this is the way to climb from Lv 40 to Lv 60.", [{label:'Back', fn:() => onaDlg(who)}])},
    {label:'Goodbye'}]);
}
function onaShop(who){
  const P = G.P;
  npcSay(who, 'Tokens: ' + P.delve.tokens + '. Starforged gear needs Lv 40, Eclipse gear needs Lv 50.', [
    {label:'Starforged gear (Lv 40)', fn:() => onaGear(who, 5)}, {label:'Eclipse gear (Lv 50)', fn:() => onaGear(who, 6)}, {label:'Supplies', fn:() => onaSupplies(who)}, {label:'Back', fn:() => onaDlg(who)}]);
}
function onaGear(who, t){
  const P = G.P, ch = [], i = t - 5, kinds = [['weapon', P.job === 'beginner' ? null : JOBS[P.job].wt + '_' + t], ['hat', 'hat_' + t], ['armor', 'arm_' + t], ['shoes', 'sho_' + t], ['ring', 'ring_' + t]];
  kinds.forEach(([k, id]) => { if(!id) return; const cost = DELVE_COST[k][i];
    ch.push({label:ITEMS[id].name + ' - ' + cost, fn:() => {
      if(P.delve.tokens < cost) npcSay(who, 'You need ' + cost + ' tokens.', [{label:'Back', fn:() => onaGear(who, t)}]);
      else if(!canAdd(P, id, 1)) npcSay(who, 'Make room in your equipment inventory first.', [{label:'Back', fn:() => onaGear(who, t)}]);
      else { P.delve.tokens -= cost; addItem(P, id, 1); sfx('buy'); npcSay(who, 'A fine piece. Tokens left: ' + P.delve.tokens + '.', [{label:'More', fn:() => onaGear(who, t)}, {label:'Done'}]); } }}); });
  ch.push({label:'Back', fn:() => onaShop(who)}); npcSay(who, 'Tokens: ' + P.delve.tokens + '.', ch);
}
function onaSupplies(who){
  const P = G.P, S = [['elixir', 5, 4], ['scroll_w10', 3, 12], ['scroll_a', 5, 5], ['potion_w', 30, 4]], ch = [];
  S.forEach(([id, n, cost]) => ch.push({label:ITEMS[id].name + ' x' + n + ' - ' + cost, fn:() => {
    if(P.delve.tokens < cost) npcSay(who, 'You need ' + cost + ' tokens.', [{label:'Back', fn:() => onaSupplies(who)}]);
    else if(!canAdd(P, id, n)) npcSay(who, 'Your inventory is full.', [{label:'Back', fn:() => onaSupplies(who)}]);
    else { P.delve.tokens -= cost; addItem(P, id, n); sfx('buy'); npcSay(who, 'Tokens left: ' + P.delve.tokens + '.', [{label:'More', fn:() => onaSupplies(who)}, {label:'Done'}]); } }}));
  ch.push({label:'Back', fn:() => onaShop(who)}); npcSay(who, 'Tokens: ' + P.delve.tokens + '.', ch);
}
