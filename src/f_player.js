/* ================= PLAYER: stats, inventory, equipment, quests, movement, drawing ================= */
const INV_CAP = 24, STACK = 100;
const spKey = sk => sk.job === 'beginner' ? 'b' : 'j' + Math.min(3, Math.max(1, sk.rank));
const resetCost = P => P.lv*60;
const mkEquip = id => ({id, ups:0, bonus:{atk:0,def:0}, slots:5});
function newPlayer(name, look){
  const P = {name:name || 'Hero', look:Object.assign({bottom:'#3a3f58'}, look), job:'beginner', rank:1, lv:1, exp:0, ap:{str:4,dex:4,int:4,luk:4}, apLeft:0, sps:{b:0,j1:0,j2:0,j3:0}, denClear:0, denTier:1, spv:2, skills:{}, slots:Array(8).fill(null),
    inv:{equip:[],use:[],etc:[]}, eq:{}, mesos:0, buffs:{}, quests:{}, cd:{}, x:0, y:0, vx:0, vy:0, face:1, onGround:false, climb:null, crouch:false, atk:null, hurtT:0, invT:0, dead:false, ignore:null, ignoreT:0, dash:null, potCd:0, walkT:0, climbCool:0, kills:0, done:{}, playTime:0, ending:false};
  P.eq.weapon = mkEquip('stick_0');
  addItem(P,'potion_r',15); addItem(P,'potion_b',5); addItem(P,'homeward',2);
  recalc(P); P.hp = P.maxHp; P.mp = P.maxMp;
  return P;
}
function weaponOf(P){ const w = P.eq.weapon; return w ? ITEMS[w.id] : null; }

/* ---------- stats ---------- */
function recalc(P){
  const jb = JOBS[P.job], st = {str:P.ap.str, dex:P.ap.dex, int:P.ap.int, luk:P.ap.luk, watk:0, matk:0, def:0, speedM:1, jumpM:1, crit:.05, regen:0, guard:0, dmgM:1, leech:0, ambush:1, stealth:false, thorns:0, rage:0, costCut:0, aspd:0};
  const w = P.eq.weapon;
  Object.keys(P.eq).forEach(sl => { const inst = P.eq[sl]; if(!inst) return; const it = ITEMS[inst.id];
    if(sl === 'weapon'){ const a = (it.atk || 0) + inst.bonus.atk; if(WT[it.wt].mag) st.matk += a; else st.watk += a; }
    else if(sl === 'ring'){ st.watk += (it.atk || 0) + inst.bonus.atk; st.matk += (it.atk || 0) + inst.bonus.atk; st.def += (it.def || 0) + inst.bonus.def; }
    else st.def += (it.def || 0) + inst.bonus.def;
  });
  for(const id in P.buffs){ const b = P.buffs[id], sk = SK[id], l = b.lvl;
    if(sk.atk){ st.watk += sk.atk(l); st.matk += sk.atk(l); } if(sk.def) st.def += sk.def(l); if(sk.speed) st.speedM += sk.speed(l); if(sk.jump) st.jumpM += sk.jump(l);
    if(sk.crit) st.crit += sk.crit(l); if(sk.regen) st.regen += sk.regen(l); if(sk.guard) st.guard = sk.guard(l);
    if(sk.leech) st.leech += sk.leech(l); if(sk.ambush) st.ambush = sk.ambush(l); if(sk.stealth) st.stealth = true;
    if(sk.thornPct) st.thorns = sk.thornPct(l); if(sk.rage) st.rage = sk.rage(l); if(sk.costCut) st.costCut = sk.costCut(l); if(sk.aspd) st.aspd += sk.aspd(l); }
  st.def += Math.floor(st.str*.25 + st.dex*.1); runModsSt(st);
  st.crit = Math.min(.8, st.crit + st.luk*.0015 + st.dex*.0008);
  st.mastery = clamp(.55 + P.lv*.006, .55, .8);
  const hpOld = P.maxHp, mpOld = P.maxMp;
  P.maxHp = Math.round(jb.hp0 + P.lv*jb.hpl + st.str*2.2); P.maxMp = Math.round(jb.mp0 + P.lv*jb.mpl + st.int*3); runModsMax(P);
  P.st = st;
  if(P.hp != null) P.hp = Math.min(P.hp, P.maxHp); if(P.mp != null) P.mp = Math.min(P.mp, P.maxMp);
}
function rollDamage(P, pct){
  const jb = JOBS[P.job], st = P.st, w = weaponOf(P), mag = w && WT[w.wt].mag;
  const atk = mag ? st.matk : st.watk, pri = st[jb.pri], sec = st[jb.sec];
  const max = Math.max(1, atk*(pri*4 + sec)/40*pct/100*st.dmgM), min = max*st.mastery;
  let d = min + Math.random()*(max - min), crit = Math.random() < st.crit; if(crit) d *= 1.55 + P.lv*.004;
  return {d:Math.max(1,Math.round(d)), crit};
}

/* ---------- inventory ---------- */
const invTab = id => ITEMS[id].tab;
function freeSlots(P, tab){ return INV_CAP - P.inv[tab].length; }
function addItem(P, id, qty, inst){
  qty = qty || 1; const it = ITEMS[id], tab = it.tab, list = P.inv[tab];
  if(tab === 'equip'){ if(list.length >= INV_CAP) return false; list.push(inst || mkEquip(id)); return true; }
  let need = qty;
  for(const s of list){ if(s.id === id && s.qty < STACK){ const k = Math.min(STACK - s.qty, need); s.qty += k; need -= k; if(!need) return true; } }
  while(need > 0){ if(list.length >= INV_CAP){ return false; } const k = Math.min(STACK, need); list.push({id, qty:k}); need -= k; }
  return true;
}
function canAdd(P, id, qty){
  const it = ITEMS[id], list = P.inv[it.tab]; if(it.tab === 'equip') return list.length < INV_CAP;
  let room = (INV_CAP - list.length)*STACK; list.forEach(s => { if(s.id === id) room += STACK - s.qty; }); return room >= (qty || 1);
}
function itemCount(P, id){ let n = 0; P.inv[ITEMS[id].tab].forEach(s => { if(s.id === id) n += s.qty || 1; }); return n; }
function removeItem(P, id, qty){
  const list = P.inv[ITEMS[id].tab]; let need = qty;
  for(let i = list.length-1; i >= 0 && need > 0; i--){ const s = list[i]; if(s.id !== id) continue; const k = Math.min(s.qty, need); s.qty -= k; need -= k; if(s.qty <= 0) list.splice(i,1); }
  return need === 0;
}
function sellPrice(entry){ const it = ITEMS[entry.id]; return Math.max(1, Math.floor(it.price*.35*(1 + (entry.ups || 0)*.15))); }
function equipReq(P, it){
  if(P.lv < it.lv) return 'Requires Lv ' + it.lv;
  if(it.slot === 'weapon' && it.job !== P.job) return 'Only for ' + JOBS[it.job].name;
  return null;
}
function equipFromInv(P, idx){
  const list = P.inv.equip, inst = list[idx]; if(!inst) return false; const it = ITEMS[inst.id], err = equipReq(P, it);
  if(err){ sfx('error'); logMsg(err, '#ff9a9a'); return false; }
  const old = P.eq[it.slot]; P.eq[it.slot] = inst; list.splice(idx,1); if(old) list.push(old);
  recalc(P); sfx('equip'); return true;
}
function unequip(P, slot){
  const inst = P.eq[slot]; if(!inst) return; if(P.inv.equip.length >= INV_CAP){ sfx('error'); logMsg('Your equip inventory is full.', '#ff9a9a'); return; }
  P.inv.equip.push(inst); delete P.eq[slot]; recalc(P); sfx('equip');
}
function applyScroll(P, scrollId, inst){
  const sc = ITEMS[scrollId], it = ITEMS[inst.id];
  const ok = (sc.scroll === 'weapon' && it.slot === 'weapon') || (sc.scroll === 'armor' && (it.slot === 'armor' || it.slot === 'hat' || it.slot === 'shoes'));
  if(!ok){ sfx('error'); logMsg('This scroll cannot be used on that item.', '#ff9a9a'); return false; }
  if(inst.slots <= 0){ sfx('error'); logMsg('No upgrade slots left on that item.', '#ff9a9a'); return false; }
  removeItem(P, scrollId, 1); inst.slots--;
  if(Math.random() < sc.rate){ if(sc.scroll === 'weapon') inst.bonus.atk += sc.bonus; else inst.bonus.def += sc.bonus; inst.ups++; sfx('scrollOk'); logMsg('Scroll success! ' + it.name + ' +' + inst.ups, '#9affb0'); G.flash = .25; }
  else { sfx('scrollFail'); logMsg('The scroll failed... (' + inst.slots + ' slots left)', '#ff9a9a'); }
  recalc(P); return true;
}
function useItem(P, idx){
  const e = P.inv.use[idx]; if(!e) return false; const it = ITEMS[e.id];
  if(it.hp || it.mp || it.hpPct || it.mpPct){
    if(P.potCd > 0 || P.dead) return false;
    if(((it.hp || it.hpPct) && P.hp >= P.maxHp) && !((it.mp || it.mpPct) && P.mp < P.maxMp) && !(it.mp && P.mp < P.maxMp)){ if(!it.mp && !it.mpPct){ logMsg('HP is already full.', '#cccccc'); return false; } }
    if(!(it.hp || it.hpPct) && P.mp >= P.maxMp){ logMsg('MP is already full.', '#cccccc'); return false; }
    P.hp = Math.min(P.maxHp, P.hp + (it.hp || 0) + (it.hpPct ? P.maxHp*it.hpPct : 0)); P.mp = Math.min(P.maxMp, P.mp + (it.mp || 0) + (it.mpPct ? P.maxMp*it.mpPct : 0));
    P.potCd = .55; e.qty--; if(e.qty <= 0) P.inv.use.splice(idx,1); sfx('potion');
    addFx({type:'heal', x:P.x, y:P.y, t:0, dur:.7, col:it.hp || it.hpPct ? '#ff8aa8' : '#7ac0ff'}); return true;
  }
  if(it.home){ if(G.mapId === 'village'){ logMsg('You are already in Lanternwood Village.', '#cccccc'); return false; } removeItem(P, e.id, 1); goMap('village', 'west'); return true; }
  if(it.scroll){ UIS.scroll = e.id; logMsg('Choose an equipment item to scroll (click it in Inventory or Equip). Esc cancels.', '#ffe08a'); sfx('open'); refreshWins(); return true; }
  return false;
}
function quickPotion(kind){
  const P = G.P; if(!P || P.dead || P.potCd > 0) return;
  const order = kind === 'hp' ? ['potion_r','potion_o','potion_w','elixir'] : ['potion_b','potion_m','elixir'];
  const need = kind === 'hp' ? P.maxHp - P.hp : P.maxMp - P.mp; if(need <= 0){ return; }
  for(const id of order){ const idx = P.inv.use.findIndex(e => e.id === id); if(idx >= 0){ useItem(P, idx); return; } }
  sfx('error'); logMsg('You have no ' + (kind === 'hp' ? 'HP' : 'MP') + ' potions.', '#ff9a9a');
}

/* ---------- exp & levels ---------- */
function gainExp(n){
  const P = G.P; if(P.lv >= LV_CAP) return; n = Math.round(n*runExpMul()); P.exp += n;
  while(P.lv < LV_CAP && P.exp >= expNeed(P.lv)){ P.exp -= expNeed(P.lv); levelUp(); }
  if(P.lv >= LV_CAP) P.exp = 0;
}
function levelUp(){
  const P = G.P; P.lv++; P.apLeft += 5; if(P.lv < 10) P.sps.b += 1; else if(P.rank >= 3) P.sps.j3 += 2; else if(P.rank >= 2) P.sps.j2 += 2; else P.sps.j1 += 3;
  if(G.autoAP){ P.ap[JOBS[P.job].pri] += P.apLeft; P.apLeft = 0; }
  recalc(P); P.hp = P.maxHp; P.mp = P.maxMp; sfx('levelup'); G.flash = .35;
  addFx({type:'levelup', x:P.x, y:P.y, t:0, dur:1.6}); logMsg('Level up! You are now Lv ' + P.lv + '.', '#8ad8ff'); showBanner('LEVEL UP!', 'Lv ' + P.lv, 'lv');
  if(P.lv === 10 && P.job === 'beginner') setTimeout(() => logMsg('You can now choose a job! Visit Captain Rowan in Lanternwood Village.', '#ffe08a'), 1200);
  if(((P.lv === 20 && P.rank === 1) || (P.lv === 40 && P.rank === 2)) && P.job !== 'beginner') setTimeout(() => logMsg('Rank-up is available! Speak to Captain Rowan.', '#ffe08a'), 1200);
  if(typeof refreshWins === 'function') refreshWins();
}
function gainMesos(n){ G.P.mesos += n; }
function changeJob(job){
  const P = G.P; P.job = job; P.sps.j1 += 3; const wid = JOBS[job].wt + '_0'; addItem(P, wid, 1);
  { const spent = P.ap.str + P.ap.dex + P.ap.int + P.ap.luk - 16; if(spent > 0){ P.ap = {str:4, dex:4, int:4, luk:4}; P.apLeft += spent; if(G.autoAP){ P.ap[JOBS[job].pri] += P.apLeft; P.apLeft = 0; } logMsg('Your ability points were refunded for your new path.', '#ffe08a'); } }
  addItem(P,'potion_o',20); addItem(P,'potion_b',20);
  recalc(P); P.hp = P.maxHp; P.mp = P.maxMp; sfx('levelup'); G.flash = .4; addFx({type:'levelup', x:P.x, y:P.y, t:0, dur:1.6});
  showBanner('JOB ADVANCEMENT', JOBS[job].name, 'job'); logMsg('You became a ' + JOBS[job].name + '! Open Skills (K) to spend your new SP.', '#8ad8ff'); refreshWins();
}
function skillLevel(id){ return G.P.skills[id] || 0; }
function learnable(P, sk){ return sk.rank <= P.rank && P.lv >= sk.req && (sk.job === 'beginner' || sk.job === P.job); }
function learnSkill(id){
  const P = G.P, sk = SK[id], l = P.skills[id] || 0;
  if(!learnable(P, sk) || P.sps[spKey(sk)] <= 0 || l >= sk.max){ sfx('error'); return false; }
  P.skills[id] = l + 1; P.sps[spKey(sk)]--; sfx('click');
  if(l === 0 && sk.type !== 'passive' && !P.slots.includes(id)){ const e = P.slots.indexOf(null); if(e >= 0) P.slots[e] = id; }
  recalc(P); refreshWins(); return true;
}
function resetSkills(){
  const P = G.P, cost = resetCost(P), n = Object.values(P.skills).reduce((a, b) => a + b, 0);
  if(!n){ logMsg('You have no skill points to reset.', '#cccccc'); sfx('error'); return false; }
  if(P.mesos < cost){ logMsg('Resetting skills costs ' + cost + ' mesos.', '#ff9a9a'); sfx('error'); return false; }
  P.mesos -= cost; for(const id in P.skills) P.sps[spKey(SK[id])] += P.skills[id];
  P.skills = {}; P.slots = P.slots.map(x => x && SK[x] ? null : x); refreshQuick(); P.buffs = {}; P.cd = {}; recalc(P); sfx('scrollOk'); G.flash = .2; logMsg('Skills reset: ' + n + ' skill points refunded (-' + cost + ' mesos).', '#9ae0ff'); refreshWins(); return true;
}
function addAP(stat){ const P = G.P; if(P.apLeft <= 0) return; P.ap[stat]++; P.apLeft--; sfx('click'); recalc(P); refreshWins(); }

/* ---------- quests ---------- */
function questReady(id){ const q = QUESTS[id], st = G.P.quests[id]; return !!st && !st.done && q.obj.every((o,i) => o.k === 'kill' ? (st.prog[i] || 0) >= o.n : itemCount(G.P, o.i) >= o.n); }
function questProg(id, i){ const q = QUESTS[id], st = G.P.quests[id], o = q.obj[i]; if(!st) return 0; return Math.min(o.n, o.k === 'kill' ? (st.prog[i] || 0) : itemCount(G.P, o.i)); }
function qState(id){
  const P = G.P, q = QUESTS[id], st = P.quests[id];
  if(st && st.done) return 'done'; if(st) return questReady(id) ? 'ready' : 'active';
  if(P.lv < q.lv) return 'locked'; if(q.pre && !(P.quests[q.pre] && P.quests[q.pre].done)) return 'locked';
  if(q.job && (P.job !== q.job || P.rank !== (q.atRank || 1))) return 'locked';
  return 'avail';
}
function npcMarker(nid){
  if(!G.P) return null; let best = null;
  for(const id in QUESTS){ if(QUESTS[id].npc !== nid) continue; const s = qState(id); if(s === 'ready') return 'done'; if(s === 'avail') best = 'avail'; else if(s === 'active' && !best) best = 'prog'; }
  if(nid === 'rowan' && G.P.lv >= 10 && G.P.job === 'beginner') return 'avail';
  return best;
}
function acceptQuest(id){ const q = QUESTS[id]; G.P.quests[id] = {prog:q.obj.map(() => 0), done:false}; sfx('quest'); logMsg('Quest accepted: ' + q.name, '#ffe08a'); refreshWins(); }
function completeQuest(id){
  const P = G.P, q = QUESTS[id], r = q.rew;
  const need = {equip:0,use:0,etc:0}; (r.items || []).forEach(([iid]) => { need[ITEMS[iid].tab]++; });
  for(const tab in need){ if(need[tab] > freeSlots(P, tab) + (q.obj.some(o => o.k === 'item' && ITEMS[o.i].tab === tab) ? 1 : 0)){ logMsg('Make some room in your ' + tab + ' inventory first.', '#ff9a9a'); sfx('error'); return false; } }
  q.obj.forEach(o => { if(o.k === 'item') removeItem(P, o.i, o.n); });
  P.quests[id].done = true; gainExp(r.exp); gainMesos(r.mesos); (r.items || []).forEach(([iid,n]) => addItem(P, iid, n));
  if(r.rank){ P.rank = Math.min(3, P.rank + 1); recalc(P); P.sps['j' + P.rank] += 6; sfx('levelup'); G.flash = .4; showBanner('RANK UP!', JOBS[P.job].ranks[P.rank - 1], 'job'); logMsg('You are now a ' + JOBS[P.job].ranks[P.rank - 1] + '! Two new skills are available.', '#8ad8ff'); }
  sfx('questDone'); logMsg('Quest complete: ' + q.name + '  (+' + r.exp + ' EXP, +' + r.mesos + ' mesos)', '#9affb0');
  if(r.ending){ P.ending = true; setTimeout(showEnding, 900); }
  refreshWins(); return true;
}
function onKillQuests(mid){
  const P = G.P; for(const id in P.quests){ const st = P.quests[id]; if(st.done) continue; const q = QUESTS[id];
    q.obj.forEach((o,i) => { if(o.k === 'kill' && o.m === mid && (st.prog[i] || 0) < o.n){ st.prog[i] = (st.prog[i] || 0) + 1; if(st.prog[i] >= o.n) logMsg('Quest objective complete: ' + q.name, '#9affb0'); } }); }
}

/* ---------- buffs ---------- */
function addBuff(id, lvl){ const sk = SK[id]; G.P.buffs[id] = {t:sk.dur(lvl), dur:sk.dur(lvl), lvl}; recalc(G.P); }
function updateBuffs(dt){
  const P = G.P; let ch = false;
  for(const id in P.buffs){ P.buffs[id].t -= dt; if(P.buffs[id].t <= 0){ delete P.buffs[id]; ch = true; logMsg(SK[id].name + ' wore off.', '#cccccc'); } }
  if(P.veilEnd && G.t >= P.veilEnd){ P.veilEnd = 0; if(P.buffs.t_veil){ delete P.buffs.t_veil; ch = true; logMsg('You are revealed.', '#cccccc'); } }
  if(ch) recalc(P);
  if(P.st.regen > 0 && !P.dead){ P.regenT = (P.regenT || 0) + dt; if(P.regenT >= 1){ P.regenT = 0; P.hp = Math.min(P.maxHp, P.hp + P.st.regen*P.lv*.8 + P.st.regen); } }
  P.mpT = (P.mpT || 0) + dt; if(P.mpT >= 2.5 && !P.dead){ P.mpT = 0; P.hp = Math.min(P.maxHp, P.hp + Math.max(1, P.maxHp*.004)); P.mp = Math.min(P.maxMp, P.mp + Math.max(1, P.maxMp*.01)); }
}

/* ---------- movement ---------- */
const held = c => !!G.keys[c], pressed = c => !!G.edge[c];
function canAct(){ const P = G.P; return P && !P.dead && G.mode === 'play' && !G.uiBlock; }
function nearRope(P, up){ for(const rp of G.ropes){ if(Math.abs(P.x - rp.x) <= 18 && P.y > rp.y1 + (up ? 6 : -10) - 0 && P.y <= rp.y2 + 8 && P.y >= rp.y1 - 12) return rp; } return null; }
function updatePlayer(dt){
  const P = G.P; if(!P) return;
  P.playTime += dt; P.walkT += dt; P.potCd = Math.max(0, P.potCd - dt); P.invT = Math.max(0, P.invT - dt); P.hurtT = Math.max(0, P.hurtT - dt); P.flashT = Math.max(0, (P.flashT || 0) - dt); P.climbCool = Math.max(0, P.climbCool - dt); P.ignoreT = Math.max(0, P.ignoreT - dt); P.flashT = Math.max(0, (P.flashT || 0) - dt);
  for(const k in P.cd) if(P.cd[k] > 0) P.cd[k] -= dt;
  if(P.dead){ return; }
  const ok = canAct(), L = ok && held('ArrowLeft'), R = ok && held('ArrowRight'), U = ok && held('ArrowUp'), D = ok && held('ArrowDown');
  const dir = (R ? 1 : 0) - (L ? 1 : 0), prevY = P.y;
  if(P.atk){ P.atk.t += dt; if(P.atk.t >= P.atk.dur) P.atk = null; }
  if(P.dash){ P.dash.t += dt; P.x += P.dash.vx*dt; P.x = clamp(P.x, 24, G.map.W - 24); if(P.dash.t >= P.dash.dur) P.dash = null; }
  if(P.climb){
    const rp = P.climb; P.x = rp.x; P.vx = 0; P.vy = 0;
    const sp = PHYS.climb*P.st.speedM*.9*dt;
    if(U) P.y -= sp; if(D) P.y += sp;
    if(ok && pressed('Space') && dir){ P.climb = null; P.vx = dir*170; P.vy = -PHYS.jump*.62; P.face = dir; P.climbCool = .3; sfx('jump'); }
    else if(P.y <= rp.y1){ P.y = rp.y1; P.climb = null; P.onGround = true; P.vy = 0; P.plat = platUnder(P.x, P.y - 4) || P.plat; }
    else if(P.y >= rp.y2){ P.y = rp.y2; P.climb = null; P.onGround = true; P.vy = 0; P.plat = platUnder(P.x, P.y - 4) || P.plat; }
    return;
  }
  const control = P.hurtT <= 0 && !P.dash && ok;
  P.crouch = false;
  if(P.onGround){
    if(control && D && !P.atk && !dir){ P.crouch = true; }
    if(control && !P.atk){
      if(dir){ P.face = dir; P.vx = dir*PHYS.walk*P.st.speedM; if(P.crouch) P.vx = 0; }
      else P.vx = Math.abs(P.vx) < 20 ? 0 : P.vx - Math.sign(P.vx)*PHYS.fric*dt;
    } else if(P.atk && !P.dash){ P.vx *= .8; if(Math.abs(P.vx) < 10) P.vx = 0; }
    else if(!P.dash){ P.vx = Math.abs(P.vx) < 20 ? 0 : P.vx - Math.sign(P.vx)*PHYS.fric*dt; }
    // jump / drop
    if(control && pressed('Space') && !P.atk){
      if(D && P.plat && P.plat.type !== 'g'){ P.ignore = P.plat; P.ignoreT = .35; P.onGround = false; P.y += 3; P.vy = 120; sfx('jump'); }
      else if(!D){ P.vy = -PHYS.jump*P.st.jumpM; P.onGround = false; sfx('jump'); }
    }
    // rope
    if(control && !P.atk && P.climbCool <= 0){
      if(U){ const rp = nearRope(P, true); if(rp && !(G.near && (G.near.portal || G.near.npc))){ P.climb = rp; P.x = rp.x; P.onGround = false; P.vx = 0; P.y -= 4; return; } }
      if(D && !P.crouch){ for(const rp of G.ropes){ if(Math.abs(P.x - rp.x) <= 14 && Math.abs(P.y - rp.y1) <= 6){ P.climb = rp; P.x = rp.x; P.y = rp.y1 + 8; P.onGround = false; P.vx = 0; return; } } }
    }
  } else {
    if(control && dir){ P.face = dir; const tv = dir*PHYS.walk*P.st.speedM; P.vx += clamp(tv - P.vx, -1, 1)*Math.min(Math.abs(tv - P.vx), 1100*dt); }
    if(control && !P.climbCool && U){ const rp = nearRope(P, true); if(rp && P.vy > -200){ P.climb = rp; P.x = rp.x; P.vx = 0; P.vy = 0; return; } }
  }
  if(!P.dash){ P.x += P.vx*dt; }
  if(P.ignoreT <= 0) P.ignore = null;
  if(!P.onGround || P.vy !== 0){ P.vy = Math.min(900, P.vy + PHYS.g*dt); P.y += P.vy*dt; }
  P.x = clamp(P.x, 22, G.map.W - 22);
  // support check
  if(P.onGround){ const p = P.plat; if(!p || P.x < p.x1 - 6 || P.x > p.x2 + 6){ P.onGround = false; P.vy = 1; } else P.y = p.y; }
  if(!P.onGround && P.vy >= 0){
    let best = null; for(const p of G.plats){ if(p === P.ignore) continue; if(P.x >= p.x1 - 3 && P.x <= p.x2 + 3 && prevY <= p.y + 1 && P.y >= p.y){ if(!best || p.y < best.y) best = p; } }
    if(best){ P.y = best.y; P.vy = 0; P.onGround = true; P.plat = best; if(P.vyLand > 300) sfx('land'); }
  }
  P.vyLand = P.vy;
  if(P.y > G.map.H + 200){ P.y = G.plats[0].y; P.onGround = true; P.plat = G.plats[0]; }
  // interactions (Up edge)
  if(ok && pressed('ArrowUp')){
    if(G.near && G.near.portal) usePortal(G.near.portal);
    else if(G.near && G.near.npc) openNpc(G.near.npc.id);
  }
}
function scanNear(){
  const P = G.P; G.near = null; if(!P || P.dead) return;
  for(const p of G.portals){ if(p.to && Math.abs(P.x - p.x) < 40 && Math.abs(P.y - p.y) < 46){ G.near = {portal:p}; return; } }
  for(const n of G.npcs){ if(Math.abs(P.x - n.x) < 56 && Math.abs(P.y - n.y) < 46){ G.near = {npc:n}; return; } }
}

/* ---------- drawing the player ---------- */
function playerLook(P){
  const L = Object.assign({}, P.look), eq = P.eq, out = {look:L, wt:null, wcol:null, hat:null, topc:null, armored:false};
  if(eq.weapon){ const it = ITEMS[eq.weapon.id]; out.wt = it.wt; out.wcol = it.icon.c; }
  if(eq.hat) out.hat = ITEMS[eq.hat.id].icon.c;
  if(eq.armor){ const it = ITEMS[eq.armor.id]; out.topc = mixc(it.icon.c, L.top, .35); out.armored = it.tier >= 1; }
  if(eq.shoes) L.shoes = ITEMS[eq.shoes.id].icon.c;
  const tr = s => eq[s] ? (ITEMS[eq[s].id].tier || 0) : 0;
  out.px = {demon:!!(P.buffs && P.buffs.d_demon), job:P.job === 'beginner' ? null : P.job, rank:P.rank || 1, at:eq.armor ? tr('armor') : 0, ht:eq.hat ? tr('hat') : 0, wt:eq.weapon ? tr('weapon') : 0, bt:eq.shoes ? tr('shoes') : 0};
  if(!out.px.job) out.px = null;
  return out;
}
function drawAura(g, t, P, pl, y){
  const X = pl.px; if(!X || X.rank < 2) return; const col = JOBC[X.job], r3 = X.rank >= 3;
  g.save(); g.translate(0, 0);
  g.save(); g.scale(1, .28); g.globalAlpha = .55; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r3 ? 30 : 24 + Math.sin(t*3)*1.5, 0, TAU); g.stroke();
  if(r3){ g.globalAlpha = .4; g.setLineDash([6, 8]); g.lineDashOffset = -t*24; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.stroke(); } g.restore();
  glow(g, 0, -2, r3 ? 38 : 28, col, r3 ? .22 : .14);
  const n = r3 ? 5 : 3; for(let i = 0; i < n; i++){ const q = (t*.45 + i/n) % 1, a = i*2.4 + t*1.3; sparkle(g, Math.cos(a)*(12 + q*8), -6 - q*58, 1.8 + (1-q)*1.6, r3 ? '#fff4c8' : col, (1 - q)*.9); }
  g.restore();
}
function drawPlayer(g, t){
  const P = G.P; if(!P) return; const pl = playerLook(P);
  const flr = platUnder(P.x, P.y - 6); if(flr) { g.save(); g.translate(P.x, flr.y); shadow(g, 34, clamp(.3 - (flr.y - P.y)/600, .08, .3)); g.restore(); }
  g.save(); g.translate(P.x, P.y);
  if(P.invT > 0 && !P.dead && Math.floor(t*14)%2) g.globalAlpha = .45;
  if(P.st && P.st.stealth) g.globalAlpha = Math.min(g.globalAlpha, .4);
  if(P.dash){ for(let i = 1; i <= 3; i++){ g.save(); g.globalAlpha = .18*(4-i); g.translate(-(Math.sign(P.dash.vx) || P.face)*i*18,0); g.scale(P.face,1); drawChar(g,{t:P.walkT, pose:'attack', ph:.5, anim:'dash', wt:pl.wt, wcol:pl.wcol, look:pl.look, hat:pl.hat, topc:pl.topc, extra:pl.armored ? 'armor' : null, px:pl.px}); g.restore(); } }
  g.scale(P.face, 1);
  let pose = 'stand', ph = 0, anim = null;
  if(P.hurtT > 0) pose = 'hurt'; else if(P.climb) pose = 'climb';
  else if(P.atk){ pose = 'attack'; ph = P.atk.t/P.atk.dur; anim = P.atk.anim; }
  else if(P.crouch) pose = 'crouch'; else if(!P.onGround) pose = 'jump'; else if(Math.abs(P.vx) > 15) pose = 'walk';
  if(pose === 'climb' && !(held('ArrowUp') || held('ArrowDown'))) { /* hold still */ }
  const bk = P.climb ? true : false;
  const buffGlow = Object.keys(P.buffs).length;
  drawAura(g, t, P, pl, 0);
  if(buffGlow){ const ids = Object.keys(P.buffs); glow(g, 0, -30, 36 + Math.sin(t*4)*2, SK[ids[0]].col, .2);
    ids.slice(0,3).forEach((bid, k) => { for(let i = 0; i < 2; i++){ const a = t*(1.6 + k*.3) + i*PI + k*1.7; sparkle(g, Math.cos(a)*24, -30 + Math.sin(a)*30*.5 - Math.sin(a*.5)*8, 2.4, SK[bid].col, .8); } });
    if(P.buffs.w_bastion){ for(let i = 0; i < 4; i++){ const q = ((t*.9 + i*.25) % 1); g.fillStyle = 'rgba(220,40,50,' + (.8*(1-q)).toFixed(2) + ')'; g.beginPath(); g.arc(Math.sin(i*4.1)*14, -8 - q*60, 2.6*(1-q) + .6, 0, TAU); g.fill(); } }
    if(P.buffs.t_veil){ for(let i = 0; i < 4; i++){ const q = ((t*.7 + i*.25) % 1); g.fillStyle = 'rgba(70,40,110,' + (.4*(1-q)).toFixed(2) + ')'; g.beginPath(); g.arc(Math.sin(i*3.3 + t)*16, -4 - q*40, 6 + q*8, 0, TAU); g.fill(); } } }
  drawChar(g,{t:pose === 'climb' ? (held('ArrowUp') || held('ArrowDown') ? P.walkT : 0) : P.walkT, pose, ph, anim, wt:pl.wt, wcol:pl.wcol, look:pl.look, hat:pl.hat, topc:pl.topc, back:bk, extra:pl.armored ? 'armor' : null, px:pl.px, flash:P.flashT > 0 ? .6 : 0});
  g.restore();
  nameTag(g, P.name, P.x, P.y + 14, '#fff6c0');
}
