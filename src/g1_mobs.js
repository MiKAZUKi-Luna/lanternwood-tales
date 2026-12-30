/* ================= MOBS: spawning, AI, boss, drops ================= */
const ICONS = {};
function iconOf(id){ if(!ICONS[id]) ICONS[id] = itemIconCanvas(ITEMS[id].icon, 32); return ICONS[id]; }
function spawnFromSlot(slot, first){
  let def = MOBS[slot.mob]; const pl = slot.plat;
  if(G.run && G.mapId && G.mapId.indexOf('dp_') === 0 && !slot.temp){ if(def.kind === 'boss') def = dpScaleBoss(def); else if(def.kind !== 'dummy') def = dpScaleMob(def); }
  else if(def.kind === 'boss'){ const ti = Math.max(0, Math.min(DEN_TIERS.length - 1, (G.P ? (G.P.denTier || 1) : 1) - 1)), T = DEN_TIERS[ti];
    def = Object.assign({}, def, {hp:Math.round(def.hp*T.hp), atk:Math.round(def.atk*T.atk), exp:Math.round(def.exp*T.exp), meso:def.meso.map(x => Math.round(x*T.meso)), drops:def.drops.concat(Array(T.seals).fill(['den_seal',1])), tier:ti, tierName:T.n}); }
  const m = {def, id:def.id, slot, x:slot.x, y:slot.y, vx:0, vy:0, face:Math.random() < .5 ? -1 : 1, hp:def.hp, maxHp:def.hp, t:Math.random()*5, state:'walk', st:1 + Math.random()*2, dying:0, flash:0, hpShow:0, stun:0, poison:null, slowT:0, air:false, angry:0, ph:Math.random()*6,
    pmin:Math.max(pl.x1 + 18, slot.x - 180), pmax:Math.min(pl.x2 - 18, slot.x + 180), chargeCd:0, shootT:2 + Math.random()*2, hitT:0, armUp:0, rage:false, atkT:2.2, pat:null, patT:0, flyer:def.kind === 'flyer'};
  if(def.kind === 'boss'){ m.pmin = 120; m.pmax = G.map.W - 120; G.boss = m; m.atkT = 2.5; }
  if(m.flyer){ m.baseY = slot.y; m.baseX = slot.x; }
  G.mobs.push(m); slot.m = m;
  if(!first) addFx({type:'poof', x:m.x, y:m.y - def.h/2, t:0, dur:.5, col:'#ffffff'});
  return m;
}
function mobRect(m){ const d = m.def; return m.flyer ? {x1:m.x - d.w/2 + 4, x2:m.x + d.w/2 - 4, y1:m.y - d.h/2 + 4, y2:m.y + d.h/2 - 4} : {x1:m.x - d.w/2 + 5, x2:m.x + d.w/2 - 5, y1:m.y - d.h + 4, y2:m.y}; }
function mobCenterY(m){ return m.flyer ? m.y : m.y - m.def.h*.55; }
const rectHit = (a,b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
function playerRect(){ const P = G.P; return {x1:P.x - 11, x2:P.x + 11, y1:P.y - (P.crouch ? 38 : 58), y2:P.y}; }

function hurtPlayer(raw, srcX, noKb){
  const P = G.P; if(!P || P.dead || P.invT > 0 || P.dash || G.mode !== 'play' || DEV.god) return;
  let d = Math.max(1, Math.round(raw - P.st.def*.5));
  if(P.st.guard > 0){ const toMp = d*P.st.guard, use = Math.min(P.mp, toMp*.9); P.mp -= use; d = Math.max(1, Math.round(d - use/.9)); }
  P.hp -= d; if(DEV.inf) P.hp = P.maxHp; P.invT = 1.5; P.hurtT = noKb ? 0 : .32; P.flashT = .15;
  if(!noKb){ const s = P.x < srcX ? -1 : 1; P.vx = s*210; if(P.onGround || P.climb){ P.vy = -250; P.onGround = false; } if(P.climb){ P.climb = null; P.climbCool = .4; } P.atk = null; }
  addDmg(P.x, P.y - 66, String(d), '#ff6a6a', 22, false);
  sfx('hurt'); G.shake = Math.max(G.shake, 5);
  if(P.st.thorns > 0 && typeof thornLash === 'function') thornLash();
  if(P.hp <= 0){ P.hp = 0; killPlayer(); }
}
function killPlayer(){
  const P = G.P; P.dead = true; sfx('die'); P.climb = null; P.atk = null;
  addFx({type:'part', x:P.x, y:P.y - 30, vx:0, vy:-120, g:-60, col:'#cfe8ff', size:6, life:1.4, t:0, dur:1.4});
  setTimeout(() => { if(G.P === P && P.dead) showDeath(); }, 900);
}
function respawnPlayer(){
  const P = G.P, inRun = !!G.run; if(inRun) endRun('death'); P.dead = false; if(!inRun) P.exp = Math.max(0, P.exp - Math.floor(expNeed(P.lv)*.08)); recalc(P); P.hp = Math.ceil(P.maxHp*.5); P.mp = Math.ceil(P.maxMp*.5); P.invT = 2;
  P.buffs = {}; recalc(P); goMap('village','west');
}

/* ---------- AI ---------- */
function updateMobs(dt){
  runTick(dt);
  const P = G.P;
  for(let i = G.mobs.length-1; i >= 0; i--){
    const m = G.mobs[i], d = m.def;
    m.t += dt; m.hitT = Math.max(0, m.hitT - dt);
    if(m.dying > 0){ m.dying -= dt; if(m.dying <= 0){ G.mobs.splice(i,1); if(m === G.boss) G.boss = null; m.slot.m = null; m.slot.timer = m.slot.rate; } continue; }
    m.flash = Math.max(0, m.flash - dt*7); m.hpShow = Math.max(0, m.hpShow - dt); m.angry = Math.max(0, m.angry - dt); m.slowT = Math.max(0, m.slowT - dt); m.stun = Math.max(0, m.stun - dt); if(m.markT > 0) m.markT -= dt;
    if(m.poison){ m.poison.t -= dt; m.poison.tick -= dt; if(m.poison.tick <= 0){ m.poison.tick = .7; const dd = Math.max(1, Math.round(m.poison.dps)); m.hp -= dd; m.hpShow = 3; addDmg(m.x, mobCenterY(m) - d.h*.5, String(dd), m.poison.fire ? '#ff9a4a' : '#8aff6a', 16, false); sfx('poison'); if(m.hp <= 0){ killMob(m); continue; } } if(m.poison.t <= 0) m.poison = null; }
    if(d.kind === 'dummy'){ m.vx = 0; if(m.hp < m.maxHp) m.hp = Math.min(m.maxHp, m.hp + 4000*dt); continue; }
    if(d.kind === 'boss'){ bossAI(m, dt); }
    else if(m.flyer) flyAI(m, dt);
    else if(d.kind === 'hopper') hopAI(m, dt);
    else walkAI(m, dt);
    // contact damage
    if(P && !P.dead && d.atk > 0 && m.dying <= 0 && !(m.state === 'windup' && d.kind !== 'boss') && P.invT <= 0 && !P.dash && (!P.st.stealth || d.kind === 'boss')){
      if(rectHit(mobRect(m), playerRect())) hurtPlayer(d.atk*(.85 + Math.random()*.3), m.x);
    }
  }
  // respawns
  for(const s of G.slots){ if(!s.m && s.timer > 0){ s.timer -= dt; if(s.timer <= 0){ if(G.run && (G.run.cleared || G.run.killed + G.mobs.filter(x => x.dying <= 0).length >= G.run.quota)){ s.timer = 2; continue; } if(s.boss && G.mobs.some(x => x.def.kind === 'boss')) { s.timer = 5; continue; } spawnFromSlot(s); } } }
}
function walkAI(m, dt){
  const d = m.def, P = G.P, slow = m.slowT > 0 ? .5 : 1, pl = m.slot.plat;
  if(m.stun > 0){ m.x += m.vx*dt; m.vx *= .9; }
  else {
    const dx = P.x - m.x, near = !P.dead && !P.st.stealth && (d.aggro && (Math.abs(dx) < d.aggro || m.angry > 0) && Math.abs(P.y - m.y) < 90 && P.x > pl.x1 - 40 && P.x < pl.x2 + 40);
    m.chargeCd -= dt;
    if(m.state === 'windup'){ m.vx = 0; m.st -= dt; m.shake = Math.sin(m.t*50)*2; if(m.st <= 0){ m.state = 'charge'; m.st = .95; } }
    else if(m.state === 'charge'){ m.vx = m.face*d.charge; m.st -= dt; if(m.st <= 0 || m.x < m.pmin || m.x > m.pmax){ m.state = 'walk'; m.st = 1; m.chargeCd = 2.6; m.vx = 0; } }
    else if(d.charge && near && m.chargeCd <= 0 && Math.abs(dx) < 320 && Math.abs(dx) > 70){ m.state = 'windup'; m.st = .55; m.face = dx > 0 ? 1 : -1; }
    else if(near){ m.face = dx > 0 ? 1 : -1; m.state = 'walk'; m.vx = m.face*d.speed*1.5*slow; }
    else { m.st -= dt; if(m.state === 'idle'){ m.vx = 0; if(m.st <= 0){ m.state = 'walk'; m.st = 2 + Math.random()*3; if(Math.random() < .4) m.face *= -1; } } else { m.vx = m.face*d.speed*slow; if(m.st <= 0){ m.state = 'idle'; m.st = .8 + Math.random()*1.6; } } }
    m.x += m.vx*dt;
    const lo = Math.max(pl.x1 + 16, near || m.state === 'charge' ? pl.x1 + 16 : m.pmin), hi = Math.min(pl.x2 - 16, near || m.state === 'charge' ? pl.x2 - 16 : m.pmax);
    if(m.x < lo){ m.x = lo; m.face = 1; if(m.state === 'charge') m.vx = 0; } else if(m.x > hi){ m.x = hi; m.face = -1; if(m.state === 'charge') m.vx = 0; }
  }
  m.x = clamp(m.x, pl.x1 + 12, pl.x2 - 12); m.y = pl.y;
}
function hopAI(m, dt){
  const d = m.def, P = G.P, pl = m.slot.plat;
  if(m.air){ m.vy += PHYS.g*dt; m.y += m.vy*dt; m.x += m.vx*dt; if(m.y >= pl.y && m.vy > 0){ m.y = pl.y; m.air = false; m.vx = 0; m.st = .8 + Math.random()*1.4; } }
  else if(m.stun > 0){ m.x += m.vx*dt; m.vx *= .9; }
  else { m.st -= dt; if(m.st <= 0){ const dx = P.x - m.x, near = !P.dead && !P.st.stealth && Math.abs(dx) < 260 && Math.abs(P.y - m.y) < 80; m.face = near ? (dx > 0 ? 1 : -1) : (m.x < m.pmin + 20 ? 1 : m.x > m.pmax - 20 ? -1 : (Math.random() < .5 ? 1 : -1)); m.air = true; m.vy = -360; m.vx = m.face*d.speed*(m.slowT > 0 ? .5 : 1)*1.3; } }
  m.x = clamp(m.x, pl.x1 + 12, pl.x2 - 12);
}
function flyAI(m, dt){
  const d = m.def, P = G.P, sl = m.slot, slow = m.slowT > 0 ? .5 : 1;
  if(m.stun > 0){ m.x += m.vx*dt; m.vx *= .9; m.y += (m.vy || 0)*dt; m.vy = (m.vy || 0)*.9; return; }
  const dx = P.x - m.x, dy = (P.y - 34) - m.y, dist = Math.hypot(dx, dy), near = !P.dead && !P.st.stealth && dist < 300 && Math.abs(P.x - sl.x) < 380;
  let tx, ty;
  if(near){ tx = P.x; ty = P.y - 40; } else { tx = sl.x + Math.sin(m.t*.5 + m.ph)*160; ty = sl.y + Math.sin(m.t*1.3 + m.ph)*28; }
  const sp = d.speed*slow*(near ? 1.15 : .8), ddx = tx - m.x, ddy = ty - m.y, L = Math.hypot(ddx, ddy) || 1;
  const k = Math.min(1, L/30); m.vx += ((ddx/L)*sp*k - m.vx)*Math.min(1, dt*3); m.vy = (m.vy || 0) + (((ddy/L)*sp*k) - (m.vy || 0))*Math.min(1, dt*3);
  m.x += m.vx*dt; m.y += m.vy*dt; if(Math.abs(m.vx) > 8) m.face = m.vx > 0 ? 1 : -1;
  m.y = clamp(m.y, sl.plat.y - 230, sl.plat.y - 24);
  if(d.shoot){ m.shootT -= dt; if(m.shootT <= 0 && !P.dead && !P.st.stealth && dist < 480 && dist > 80){ m.shootT = 2.6; const a = Math.atan2(dy, dx); G.mprojs.push({x:m.x, y:m.y, vx:Math.cos(a)*230, vy:Math.sin(a)*230, r:11, dmg:d.atk*.9, life:4, t:0}); sfx('ember'); } }
}

/* ---------- boss ---------- */
function bossAI(m, dt){
  const P = G.P, d = m.def, ts = DEN_TIERS[d.tier || 0].spd, enr = m.hp < m.maxHp*((d.tier || 0) >= 1 ? .5 : .35), spd = (enr ? 1.4 : 1)*ts;
  m.rage = enr;
  const pl = m.slot.plat; m.y = pl.y;
  if(m.stun > 0 && !m.pat) m.stun = 0;
  if(!m.pat){
    m.atkT -= dt*spd;
    const dx = P.x - m.x; m.face = dx > 0 ? 1 : -1;
    if(Math.abs(dx) > 120) m.x += m.face*d.speed*spd*dt; m.state = 'walk';
    m.armUp = Math.max(0, m.armUp - dt*3);
    if(m.atkT <= 0 && !P.dead){
      const r = Math.random(), opts = ['slam','spikes','summon','charge']; if((d.tier || 0) >= 2) opts.push('rain'); let pick = opts[Math.floor(Math.random()*opts.length)];
      if(pick === 'summon' && G.mobs.filter(x => x.id === 'sprout').length >= 4) pick = 'slam';
      m.pat = pick; m.patT = 0; m.patDone = false; m.atkT = 2.6;
      if(pick === 'summon') sfx('bossRoar');
    }
  } else {
    m.patT += dt*spd; const t = m.patT;
    if(m.pat === 'slam'){
      if(t < .9){ m.armUp = Math.min(1, t/.8); }
      else if(!m.patDone){ m.patDone = true; m.armUp = 0; sfx('bossSlam'); G.shake = 12; const gy = m.slot.plat.y;
        [-1,1].forEach(s => G.hazards.push({type:'wave', x:m.x + s*70, dir:s, y:gy, speed:360*spd, life:2.4, t:0, dmg:d.atk*.85, hit:false}));
        addFx({type:'quake', x:m.x, y:gy, t:0, dur:.6, w:320, col:'#d89a5a'}); }
      if(t > 1.5) m.pat = null;
    } else if(m.pat === 'spikes'){
      if(!m.patDone){ m.patDone = true; sfx('bossRoar'); const gy = m.slot.plat.y; const base = P.x;
        for(let k = -2; k <= 2; k++){ const x = clamp(base + k*110 + (Math.random()-.5)*30, 60, G.map.W - 60); G.hazards.push({type:'spike', x, y:gy, t:-k*0 - Math.abs(k)*.12, tel:1.0, dur:.5, dmg:d.atk*.9, hit:false, played:false}); } }
      m.armUp = .5; if(t > 1.9){ m.pat = null; m.armUp = 0; }
    } else if(m.pat === 'summon'){
      m.armUp = Math.min(1, t/.5); if(t > .7 && !m.patDone){ m.patDone = true; sfx('summon'); const gy = m.slot.plat.y;
        for(let k = 0; k < 3; k++){ const x = clamp(m.x + (k-1)*180 + (Math.random()-.5)*50, 80, G.map.W - 80); const s = {mob:'sprout', plat:m.slot.plat, x, y:gy, timer:0, m:null, rate:9999, flyer:false, temp:true}; const mm = spawnFromSlot(s); mm.pmin = 40; mm.pmax = G.map.W - 40; mm.angry = 999; mm.def = Object.assign({}, MOBS.sprout, {exp:0, drops:[], meso:[0,0], aggro:600}); addFx({type:'poof', x, y:gy - 20, t:0, dur:.6, col:'#9aff6a'}); } }
      if(t > 1.5){ m.pat = null; m.armUp = 0; }
    } else if(m.pat === 'rain'){
      m.armUp = Math.min(1, t/.5);
      if(!m.patDone){ m.patDone = true; sfx('bossRoar'); const gy = m.slot.plat.y, n = d.tier >= 3 ? 10 : 8;
        for(let k = 0; k < n; k++){ const x = clamp(60 + (k + Math.random()*.7)*((G.map.W - 120)/n), 60, G.map.W - 60); G.hazards.push({type:'spike', x, y:gy, t:-Math.random()*.9, tel:1.0, dur:.5, dmg:d.atk*.8, hit:false, played:false}); } }
      if(t > 2.2){ m.pat = null; m.armUp = 0; }
    } else if(m.pat === 'charge'){
      if(t < .7){ m.shake = Math.sin(m.t*60)*3; m.armUp = .3; m.face = (P.x - m.x) > 0 ? 1 : -1; m.cdir = m.face; }
      else if(t < 1.9){ if(!m.patDone){ m.patDone = true; sfx('bossRoar'); } m.x += m.cdir*470*spd*dt; if(m.x < 150){ m.x = 150; m.cdir = 1; } else if(m.x > G.map.W - 150){ m.x = G.map.W - 150; m.cdir = -1; } m.face = m.cdir; m.armUp = .2; G.shake = Math.max(G.shake, 3); }
      else if(t < 2.7){ m.armUp = 0; } else m.pat = null;
    }
    if(P.dead) { m.pat = null; }
  }
  m.x = clamp(m.x, 100, G.map.W - 100);
}
function updateHazards(dt){
  const P = G.P;
  for(let i = G.hazards.length-1; i >= 0; i--){
    const h = G.hazards[i];
    if(h.type === 'wave'){
      h.t += dt; h.x += h.dir*h.speed*dt; if(h.t > h.life || h.x < 0 || h.x > G.map.W){ G.hazards.splice(i,1); continue; }
      if(!h.hit && !P.dead && Math.abs(P.x - h.x) < 30 && P.y > h.y - 46){ h.hit = true; hurtPlayer(h.dmg, h.x - h.dir*10); }
    } else if(h.type === 'spike'){
      h.t += dt;
      if(h.t >= h.tel && !h.played){ h.played = true; sfx('spike'); G.shake = Math.max(G.shake, 4); }
      if(h.t >= h.tel && h.t < h.tel + h.dur && !h.hit && !P.dead && Math.abs(P.x - h.x) < 38 && P.y > h.y - 90){ h.hit = true; hurtPlayer(h.dmg, h.x, true); P.vy = -420; P.onGround = false; }
      if(h.t > h.tel + h.dur + .3) G.hazards.splice(i,1);
    }
  }
  for(let i = G.mprojs.length-1; i >= 0; i--){
    const p = G.mprojs[i]; p.t += dt; p.life -= dt; p.x += p.vx*dt; p.y += p.vy*dt;
    if(p.life <= 0){ G.mprojs.splice(i,1); continue; }
    if(!P.dead && Math.hypot(P.x - p.x, (P.y - 30) - p.y) < p.r + 14){ hurtPlayer(p.dmg, p.x); G.mprojs.splice(i,1); addFx({type:'hitspark', x:p.x, y:p.y, t:0, dur:.3, col:'#ff9a4a'}); }
  }
}

/* ---------- drops ---------- */
function dropAt(x, y, list){
  list.forEach((d, i) => { const a = (i - (list.length-1)/2)*.45; G.drops.push(Object.assign({x, y:y - 10, vx:a*130 + (Math.random()-.5)*40, vy:-300 - Math.random()*110, age:0, onGround:false, bob:Math.random()*6}, d)); });
  sfx('drop');
}
function pickEquipDrop(lv, forceTier){
  const P = G.P; let tier = forceTier != null ? forceTier : (lv >= 46 ? 6 : lv >= 36 ? 5 : Math.min(4, Math.floor((lv - 2)/6))); if(Math.random() < .25 && forceTier == null) tier = Math.max(0, tier - 1); if(tier < 0) tier = 0;
  const r = Math.random(), jobWt = P && P.job !== 'beginner' ? JOBS[P.job].wt : ['sword','staff','bow','claw'][Math.floor(Math.random()*4)];
  const kinds = [jobWt, jobWt, 'hat', 'arm', 'sho', 'ring', ['sword','staff','bow','claw'][Math.floor(Math.random()*4)]]; const k = kinds[Math.floor(r*kinds.length)];
  return k + '_' + tier;
}
function rollDrops(m){
  const d = m.def, out = [];
  const mes = Math.round(d.meso[0] + Math.random()*(d.meso[1] - d.meso[0])); if(mes > 0) out.push({kind:'meso', amt:mes});
  d.drops.forEach(([id, ch]) => {
    if(Math.random() > ch) return;
    if(id === 'equip') out.push({kind:'item', id:pickEquipDrop(d.lv), qty:1});
    else if(id === 'equip4') out.push({kind:'item', id:pickEquipDrop(d.lv, 4), qty:1});
    else if(id === 'scroll'){ const r = Math.random(); out.push({kind:'item', id:r < .08 ? 'scroll_w10' : r < .55 ? 'scroll_w' : 'scroll_a', qty:1}); }
    else out.push({kind:'item', id, qty:id.startsWith('potion') && m.def.lv > 15 ? 2 : 1});
  });
  return out;
}
function updateDrops(dt){
  const P = G.P;
  for(let i = G.drops.length-1; i >= 0; i--){
    const d = G.drops[i]; d.age += dt;
    if(!d.onGround){ const py = d.y; d.vy += PHYS.g*.9*dt; d.x += d.vx*dt; d.y += d.vy*dt; d.vx *= .985;
      d.x = clamp(d.x, 12, G.map.W - 12);
      if(d.vy > 0){ let best = null; for(const p of G.plats){ if(d.x >= p.x1 && d.x <= p.x2 && py <= p.y + 1 && d.y >= p.y){ if(!best || p.y < best.y) best = p; } }
        if(best){ d.y = best.y; if(Math.abs(d.vy) > 160){ d.vy *= -.35; d.vx *= .6; } else { d.vy = 0; d.vx = 0; d.onGround = true; } } }
    }
    if(d.age > 90){ G.drops.splice(i,1); continue; }
    if(P && !P.dead && d.age > .55 && Math.abs(P.x - d.x) < 36 && Math.abs((P.y - 20) - d.y) < 64 && G.mode === 'play'){
      if(d.kind === 'meso'){ gainMesos(d.amt); sfx('meso'); addDmg(P.x, P.y - 78, '+' + d.amt, '#ffe27a', 15, false); G.drops.splice(i,1); }
      else if(canAdd(P, d.id, d.qty)){ addItem(P, d.id, d.qty); sfx('pickup'); logMsg('Obtained: ' + ITEMS[d.id].name + (d.qty > 1 ? ' x' + d.qty : ''), ITEMS[d.id].tab === 'equip' ? '#ffd27a' : '#ffffff'); G.drops.splice(i,1); refreshWinsSoft(); }
      else if(!P.fullMsg || G.t - P.fullMsg > 3){ P.fullMsg = G.t; logMsg('Your ' + ITEMS[d.id].tab + ' inventory is full!', '#ff9a9a'); sfx('error'); }
    }
  }
}

/* ---------- rendering ---------- */
function drawMobs(g, t){
  const cam = G.cam;
  for(const m of G.mobs){
    if(m.x < cam.x - 200 || m.x > cam.x + VW + 200) continue;
    const d = m.def;
    g.save(); g.translate(m.x + (m.shake || 0), m.y);
    if(!m.flyer) shadow(g, Math.min(d.w, 150)*.9, .25);
    else { const fl = platUnder(m.x, m.y); if(fl){ g.save(); g.translate(0, fl.y - m.y); shadow(g, d.w*.7, .16); g.restore(); } }
    let al = 1, sc = 1; if(m.dying > 0){ const k = m.dying/.45; al = Math.max(0, k); sc = 1 + (1-k)*.25; }
    if(m.dying > 0 && d.kind === 'boss'){ al = Math.max(0, m.dying/.45); }
    g.globalAlpha = al; g.scale(m.face*sc, sc);
    const anim = (Math.abs(m.vx) > 6 || (m.flyer)) ? 'move' : 'idle';
    paintMob(g, d.sprite || d.id, {t:m.t, anim, flash:m.flash*.85 + (m.hitT > 0 && d.kind === 'dummy' ? .2 : 0), dir:m.face, air:m.air, charging:m.state === 'charge', armUp:m.armUp, rage:m.rage, hitT:m.hitT});
    g.restore();
    if(m.hpShow > 0 && d.kind !== 'boss' && m.dying <= 0 && d.kind !== 'dummy'){
      const w = Math.max(40, d.w), y = (m.flyer ? m.y - d.h/2 : m.y - d.h) - 12; g.save(); g.globalAlpha = Math.min(1, m.hpShow);
      g.fillStyle = 'rgba(20,10,30,.8)'; rrect(g, m.x - w/2 - 1, y - 1, w + 2, 8, 3.5); g.fill(); g.fillStyle = '#ff5a5a'; rrect(g, m.x - w/2, y, Math.max(2, w*m.hp/m.maxHp), 6, 3); g.fill();
      g.restore(); nameTag(g, 'Lv.' + d.lv + ' ' + d.name, m.x, (m.flyer ? m.y + d.h/2 : m.y) + 12, '#ffffff');
    }
  }
  // hazards (boss) are drawn here too
  G.hazards.forEach(h => {
    if(h.type === 'wave'){ g.save(); g.translate(h.x, h.y); g.scale(h.dir, 1); g.globalAlpha = .9; glow(g, 0, -20, 50, '#ffb04a', .6); g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-8, -60, 22, -8); g.quadraticCurveTo(0, -24, -34, 0); fs(g, lgrad(g, 0, -60, 0, 0, '#fff0b0', '#e89a3a'), 2); g.restore(); }
    else if(h.type === 'spike'){
      if(h.t < h.tel){ g.save(); g.translate(h.x, h.y); const a = .25 + .35*Math.abs(Math.sin(h.t*14)); g.fillStyle = 'rgba(255,60,60,'+a+')'; g.beginPath(); g.ellipse(0, 0, 40, 9, 0, 0, TAU); g.fill(); g.restore(); }
      else if(h.t < h.tel + h.dur + .3){ const k = h.t - h.tel, up = k < .12 ? k/.12 : k > h.dur ? Math.max(0, 1 - (k-h.dur)/.3) : 1; g.save(); g.translate(h.x, h.y); poly(g, [-18, 0, -8, -90*up, 0, -112*up, 8, -88*up, 18, 0], lgrad(g, -18, 0, 18, 0, '#7a4a28', '#b8884a', '#6a3c20'), 2.2); poly(g, [-34, 0, -22, -50*up, -12, 0], '#6a3c20', 2); poly(g, [34, 0, 22, -56*up, 12, 0], '#6a3c20', 2); g.restore(); }
    }
  });
}
function drawDrops(g, t){
  for(const d of G.drops){
    if(d.x < G.cam.x - 40 || d.x > G.cam.x + VW + 40) continue;
    g.save(); g.translate(d.x, d.y);
    const by = d.onGround ? Math.sin(t*3 + d.bob)*2.2 - 2 : 0;
    g.save(); g.globalAlpha = .25; g.fillStyle = '#1a0c2a'; ov(g, 0, 1, 10, 3); g.fill(); g.restore();
    if(d.age > 80 && Math.floor(t*6)%2) g.globalAlpha = .4;
    const ic = d.kind === 'meso' ? mesoIcon(d.amt) : iconOf(d.id), s = d.kind === 'meso' ? 24 : 26;
    if(d.kind === 'item' && ITEMS[d.id].tab === 'equip' && ITEMS[d.id].tier >= 2) glow(g, 0, -14 + by, 22, ITEMS[d.id].icon.c, .6);
    g.rotate(d.onGround ? 0 : d.age*7); g.drawImage(ic, -s/2, -s - 2 + by, s, s);
    g.restore();
  }
}
const _mesoIc = {};
function mesoIcon(a){ const k = a >= 100 ? 'bag' : 'meso'; if(!_mesoIc[k]) _mesoIc[k] = itemIconCanvas({k, c:'#fff'}, 32); return _mesoIc[k]; }
