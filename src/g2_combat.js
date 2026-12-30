/* ================= COMBAT: attacks, skills, projectiles, fx, damage numbers ================= */
function later(sec, fn){ G.sched.push({t:G.t + sec, fn}); }
function updateSched(){ for(let i = G.sched.length-1; i >= 0; i--){ if(G.t >= G.sched[i].t){ const f = G.sched.splice(i,1)[0]; try{ f.fn(); }catch(e){ console.error(e); } } } }
function addFx(o){ o.seed = o.seed || Math.random()*100; G.fx.push(o); return o; }
function addDmg(x, y, txt, col, size, crit){ G.dmgs.push({x:x + (Math.random()-.5)*14, y, txt, col, size, crit, t:0}); }
function burst(x, y, n, col, speed, size, grav, life){ for(let i = 0; i < n; i++){ const a = Math.random()*TAU, s = speed*(.4 + Math.random()*.6); addFx({type:'part', x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s - speed*.2, g:grav == null ? 500 : grav, col, size:size*(.6 + Math.random()*.7), life:life || .5, t:0, dur:life || .5}); } }

function mobsInRect(rc, max){
  const P = G.P, out = []; for(const m of G.mobs){ if(m.dying > 0 || m.hp <= 0) continue; if(rectHit(mobRect(m), rc)) out.push(m); }
  out.sort((a,b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)); return out.slice(0, max || 99);
}
function strike(m, pct, o){
  o = o || {}; if(!m || m.dying > 0 || m.hp <= 0) return; const P = G.P, d = m.def;
  const r = rollDamage(P, pct); if(o.crit && !r.crit){ r.d = Math.round(r.d*(1.55 + P.lv*.004)); r.crit = true; }
  let dmg = DEV.kill ? 99999999 : Math.max(1, Math.round(r.d - d.def*.5));
  if(P.st.rage > 0) dmg = Math.round(dmg*(1 + P.st.rage*(1 - P.hp/P.maxHp)));
  if(m.markT > 0) dmg = Math.round(dmg*(1 + (m.markB || .3)));
  if(o.exec && m.hp/m.maxHp < o.exec.below){ dmg = Math.round(dmg*o.exec.mult); addDmg(m.x, mobCenterY(m) - d.h*.5 - 26, 'EXECUTE', '#ff5a3a', 14, false); }
  if(P.st.ambush > 1){ dmg = Math.round(dmg*P.st.ambush); r.crit = true; if(!P.veilEnd) P.veilEnd = G.t + .55; }
  if(d.kind === 'dummy') m.hitT = .4;
  m.hp -= dmg; m.flash = 1; m.hpShow = 4; m.angry = 6;
  if(P.st.leech > 0 && !P.dead){ const hv = Math.max(1, Math.round(Math.min(dmg, P.maxHp*4)*P.st.leech)); P.hp = Math.min(P.maxHp, P.hp + hv); addDmg(P.x + (Math.random()-.5)*20, P.y - 76, '+' + hv, '#7affa8', 14, false); }
  if(o.ls > 0 && !P.dead){ const hv = Math.max(1, Math.round(Math.min(dmg, P.maxHp*4)*o.ls)); P.hp = Math.min(P.maxHp, P.hp + hv); addDmg(P.x + (Math.random()-.5)*20, P.y - 76, '+' + hv, '#7affa8', 14, false); }
  if(o.mug > 0){ const mg = Math.max(1, Math.round(o.mug*(1 + m.def.lv*.5)*(.6 + Math.random()*.8))); P.mesos += mg; addDmg(m.x + 14, mobCenterY(m) - d.h*.5, '+' + mg + 'm', '#ffd84a', 13, false); }
  const cy = mobCenterY(m);
  addDmg(m.x, cy - d.h*.45 - (o.idx || 0)*4, String(dmg), r.crit ? '#ff5a3a' : '#ffb347', r.crit ? 30 : 23, r.crit);
  sfx(r.crit ? 'crit' : 'hit'); if(r.crit) G.hold = Math.max(G.hold || 0, .045);
  addFx({type:'hitspark', x:m.x + (Math.random()-.5)*10, y:cy, t:0, dur:.28, col:o.col || '#ffffff', big:r.crit});
  if(!d.noKb && o.kb && m.def.kind !== 'boss'){ m.stun = .26; m.vx = (m.x < P.x ? -1 : 1)*o.kb*1.5; if(m.flyer) m.vy = -20; }
  if(o.poison){ m.poison = {t:6, dps:Math.max(2, dmg*.4), tick:.5}; }
  if(o.slow) m.slowT = 4;
  if(o.burn){ m.poison = {t:6, dps:Math.max(2, dmg*.35), tick:.5, fire:true}; }
  if(o.stun && d.kind !== 'boss' && d.kind !== 'dummy'){ m.stun = Math.max(m.stun, o.stun); m.vx = 0; addDmg(m.x, cy - d.h*.5 - 26, 'STUN', '#ffe27a', 13, false); }
  if(m.hp <= 0) killMob(m);
}
function killMob(m){
  if(m.dying > 0) return; const d = m.def, P = G.P;
  if(d.kind === 'dummy'){ m.hp = m.maxHp; return; }
  m.dying = .45; m.hp = 0; m.vx = 0; sfx('mobDie'); G.kills++; P.kills++;
  addFx({type:'poof', x:m.x, y:mobCenterY(m), t:0, dur:.6, col:'#ffffff'}); burst(m.x, mobCenterY(m), 8, '#ffe27a', 220, 4, 600, .6);
  if(d.exp > 0){
    let e = d.exp; const diff = P.lv - d.lv; if(diff > 6) e *= Math.max(.15, 1 - (diff - 6)*.12);
    e = Math.max(1, Math.round(e)); gainExp(e); addDmg(P.x, P.y - 92, 'EXP +' + e, '#9ae0ff', 14, false); logMsg('You gained EXP (+' + e + ')', '#ffe08a');
  }
  onKillQuests(d.id); if(G.run) runKill(m);
  const drops = rollDrops(m); if(drops.length) dropAt(m.x, m.y - (m.flyer ? 0 : d.h*.4), drops);
  if(d.kind === 'boss'){ G.mobs.forEach(x => { if(x !== m && x.id === 'sprout' && x.slot.temp){ x.dying = .01; } }); G.hazards = []; sfx('victory'); G.shake = 14; G.flash = .5; const ti = (d.tier || 0) + 1; if(!G.run && (G.P.denClear || 0) < ti){ G.P.denClear = ti; if(ti < DEN_TIERS.length) setTimeout(() => logMsg('Den Tier ' + (ti + 1) + ' (' + DEN_TIERS[ti].n + ') unlocked! Speak to Warden Moss.', '#ffe08a'), 1500); } showBanner('VICTORY!', 'Elder Stumpgrom has fallen' + (ti > 1 ? ' - ' + d.tierName : ''), 'lv'); burst(m.x, m.y - 100, 40, '#9aff6a', 420, 6, 300, 1.2); logMsg('You defeated Elder Stumpgrom!', '#9affb0'); }
  if(typeof refreshWinsSoft === 'function') refreshWinsSoft();
}

/* ---------- attack entry points ---------- */
const HIT_PH = {swing:.62, smash:.92, spin:.38, stab:.7, cast:.4, shoot:.5, throw:.4, dash:.3, plain:.5};
const ANIM_DUR = {swing:.44, smash:.62, spin:.7, stab:.4, cast:.48, shoot:.46, throw:.4, dash:.3, plain:.4};
function beginAttack(anim, dur){ const P = G.P; P.atk = {t:0, dur:(dur || ANIM_DUR[anim] || .42)/(1 + (P.st.aspd || 0)), anim}; }
function sOpts(sk, last, h){ return {col:sk.col, kb:sk.kb, burn:!!sk.burn && last, poison:!!sk.poison && last, slow:sk.slow, stun:sk.stun, ls:sk.ls, exec:sk.exec, mug:sk.mug ? sk.mug(skillLevel(sk.id)) : 0, idx:h}; }
function swingRect(range, h, back){ const P = G.P, f = P.face; return {x1:f > 0 ? P.x - (back || 14) : P.x - range, x2:f > 0 ? P.x + range : P.x + (back || 14), y1:P.y - 36 - h/2, y2:P.y - 36 + h/2}; }
function basicAttack(){
  const P = G.P; if(!canAct() || P.atk || P.climb || P.hurtT > .1 || P.cd.basic > 0) return;
  const w = weaponOf(P); if(!w){ logMsg('Equip a weapon first!', '#ff9a9a'); sfx('error'); return; }
  const wt = w.wt; P.cd.basic = .12/(1 + (P.st.aspd || 0)); const sp = 1 + (P.st.aspd || 0), later = (t, f) => G.sched.push({t:G.t + t/sp, fn:f});
  if(wt === 'sword' || wt === 'stick'){
    beginAttack('swing', .42); sfx('swing');
    later(.44*HIT_PH.swing, () => { const f = P.face, rc = swingRect(WT[wt].range, 100, 18); addFx({type:'slash', x:P.x + f*WT[wt].range*.55, y:P.y - 38, face:f, t:0, dur:.28, col:'#ffffff', w:WT[wt].range + 20}); mobsInRect(rc, 1 + (wt === 'sword' ? 1 : 0)).forEach((m,i) => strike(m, 100, {kb:70, col:'#ffffff', idx:i})); });
  } else if(wt === 'scythe'){
    beginAttack('swing', .46); sfx('swing');
    later(.46*HIT_PH.swing, () => { const f = P.face, rc = swingRect(WT.scythe.range, 110, 18); addFx({type:'slash', x:P.x + f*WT.scythe.range*.55, y:P.y - 38, face:f, t:0, dur:.3, col:'#ff7a9a', w:WT.scythe.range + 28}); mobsInRect(rc, 2).forEach((m,i) => strike(m, 104, {kb:60, col:'#ff7a9a', idx:i})); });
  } else if(wt === 'staff'){
    beginAttack('cast', .44); sfx('cast'); later(.2, () => shoot({x:P.x + P.face*30, y:P.y - 32, vx:P.face*540, vy:0, pct:92, pierce:1, kind:'orb', col:'#a89aff', range:400, small:true}));
  } else if(wt === 'bow'){
    beginAttack('shoot', .44); later(.23, () => { sfx('shoot'); shoot({x:P.x + P.face*30, y:P.y - 30, vx:P.face*720, vy:0, pct:100, pierce:1, kind:'arrow', col:'#ffe0a0', range:620}); });
  } else if(wt === 'claw'){
    beginAttack('throw', .38); later(.16, () => { sfx('throw'); shoot({x:P.x + P.face*26, y:P.y - 30, vx:P.face*760, vy:0, pct:96, pierce:1, kind:'star', col:'#ffffff', range:480}); });
  }
}
function shoot(o){ o.dist = 0; o.hit = new Set(); o.life = 3; o.t = 0; o.range = o.range || 500; G.projs.push(o); }
function castSkill(id){
  const P = G.P, sk = SK[id]; if(!sk) return;
  const lvl = skillLevel(id); if(!lvl){ return; }
  if(!canAct() || P.atk || P.climb || P.hurtT > .1) return; if(P.cd[id] > 0) return;
  const isAtk = sk.type !== 'buff' && sk.type !== 'heal' && sk.type !== 'summon';
  const w = weaponOf(P); if(isAtk && !w){ logMsg('Equip a weapon first!', '#ff9a9a'); sfx('error'); return; }
  const cost = Math.max(1, Math.round(sk.cost(lvl)*(1 - Math.min(.8, P.st.costCut || 0)))); if(P.mp < cost){ sfx('error'); logMsg('Not enough MP.', '#ff9a9a'); G.mpFlash = .5; return; }
  const hpc = sk.hpCost ? Math.ceil(P.maxHp*sk.hpCost) : 0; if(hpc && P.hp <= hpc + Math.ceil(P.maxHp*.08)){ sfx('error'); logMsg('Not enough HP to pay the price.', '#ff9a9a'); return; }
  P.mp -= cost; if(hpc){ P.hp -= hpc; addDmg(P.x, P.y - 70, '-' + hpc, '#ff3a5a', 20, false); sfx('hurt'); } if(sk.cd) P.cd[id] = sk.cd; addFx({type:'castring', x:P.x, y:P.y, t:0, dur:.5, col:sk.col}); const f = P.face, pct = sk.pct ? sk.pct(lvl) : 0;
  if(sk.type === 'buff' || sk.type === 'summon'){ beginAttack('cast', .38); sfx('buff'); if(id === 't_veil') P.veilEnd = 0; addBuff(id, lvl); if(sk.type === 'summon') G.fam = null; addFx({type:'buff', x:P.x, y:P.y, t:0, dur:.9, col:sk.col}); logMsg(sk.name + ' activated.', '#9ae0ff'); return; }
  if(sk.type === 'heal'){ beginAttack('cast', .5); sfx('heal'); const hv = Math.round(P.maxHp*sk.heal(lvl)); P.hp = Math.min(P.maxHp, P.hp + hv); addDmg(P.x, P.y - 70, '+' + hv, '#7affa8', 22, false); addFx({type:'heal', x:P.x, y:P.y, t:0, dur:1, col:sk.col}); return; }
  if(sk.type === 'blink'){
    const cyP = P.y - 30, tg = G.mobs.filter(m => m.dying <= 0 && m.hp > 0 && Math.abs(m.x - P.x) <= sk.reach && Math.abs(mobCenterY(m) - cyP) <= 130).sort((a,b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)).slice(0, sk.targets);
    if(!tg.length){ P.mp += cost; if(sk.cd) P.cd[id] = 0; logMsg('No target in reach.', '#ff9a9a'); sfx('error'); return; }
    const step = .17, total = tg.length*step + .3; beginAttack('dash', total); P.atk.dur = total; P.invT = Math.max(P.invT, total + .1); P.vx = 0; P.vy = 0; sfx('dash');
    tg.forEach((m, i) => later(i*step, () => {
      if(m.dying > 0 || m.hp <= 0) return; const dir = m.x >= P.x ? 1 : -1, pl = m.slot && m.slot.plat;
      addFx({type:'blink', x:P.x, y:P.y - 34, t:0, dur:.4, col:sk.col}); let nx = m.x + dir*40; if(pl) nx = clamp(nx, pl.x1 + 10, pl.x2 - 10); P.x = clamp(nx, 24, G.map.W - 24); P.face = -dir; P.vx = 0; P.vy = 0;
      addFx({type:'blink', x:P.x, y:P.y - 34, t:0, dur:.4, col:sk.col}); sfx('throw');
      for(let h = 0; h < sk.hits; h++) later(.05 + h*.07, () => { addFx({type:'assn', x:m.x, y:mobCenterY(m), face:-dir, t:0, dur:.3, col:sk.col}); strike(m, pct, {kb:0, col:sk.col, idx:h}); });
    }));
    return;
  }
  if(sk.type === 'shift'){ doShift(sk, pct); return; }
  const anim = sk.anim || (w.wt === 'staff' ? 'cast' : w.wt === 'bow' ? 'shoot' : w.wt === 'claw' ? 'throw' : w.wt === 'scythe' ? 'swing' : 'swing');
  const anim_unused = (w.wt === 'staff' ? 'cast' : w.wt === 'bow' ? 'shoot' : w.wt === 'claw' ? 'throw' : 'swing');
  beginAttack(anim, ANIM_DUR[anim]);
  const dur = P.atk.dur;
  if(sk.type === 'melee'){
    sfx(sk.id === 'w_power' ? 'swingHeavy' : 'swing');
    later(dur*(HIT_PH[anim] || .6), () => { addFx({type:sk.fx || 'slash', x:P.x + f*sk.range*.5, y:P.y - 38, face:f, t:0, dur:.34, col:sk.col, w:sk.range + 30, h:sk.h});
      const rc = swingRect(sk.range, Math.max(sk.h || 0, 100), 18); const tg = mobsInRect(rc, sk.targets);
      for(let h = 0; h < sk.hits; h++) later(h*.1, () => tg.forEach((m,i) => strike(m, pct, sOpts(sk, h === sk.hits-1, h))));
    });
  } else if(sk.type === 'proj'){
    const n = sk.n || 1;
    for(let i = 0; i < n; i++) later(dur*(HIT_PH[anim] || .45) + i*(sk.stagger || .09), () => {
      if(sk.kind === 'arrow' || sk.kind === 'arrowBig') sfx('shoot'); else if(sk.kind === 'star') sfx('throw'); else sfx('cast');
      const off = n > 1 ? (i - (n-1)/2) : 0;
      const wv = sk.kind === 'wave'; if(wv){ sfx('quake'); G.shake = Math.max(G.shake, 6); }
      shoot({x:P.x + f*28, y:wv ? P.y - 16 : P.y - 30 + (sk.kind === 'hawk' ? 0 : off*8), vx:f*sk.speed, vy:sk.kind === 'hawk' ? off*150 : 0, pct, pierce:sk.pierce || 1, kind:sk.kind, col:sk.col, range:sk.range, homing:sk.homing, big:sk.kind === 'arrowBig', alwaysCrit:sk.alwaysCrit, kb:sk.kb, so:sOpts(sk, true), splash:sk.splash});
    });
  } else if(sk.type === 'area'){
    const cx = P.x + f*sk.dx, rc = {x1:cx - sk.w/2, x2:cx + sk.w/2, y1:P.y - sk.h, y2:P.y + 30};
    sfx(sk.fx === 'flame' ? 'flame' : sk.fx === 'meteor' ? 'meteor' : 'arrowrain');
    const fdur = sk.fx === 'meteor' ? 1.2 : sk.fx === 'arrowrain' ? .9 : .7; later(dur*.25, () => {
      addFx({type:sk.fx, x:cx, y:P.y, w:sk.w, h:sk.h, t:0, dur:fdur, col:sk.col});
      for(let h = 0; h < sk.hits; h++){ const tt = (sk.fx === 'meteor' ? .35 + h*.16 : .15 + h*(fdur*.6/sk.hits)); later(tt, () => mobsInRect(rc, sk.targets).forEach((m,i) => strike(m, pct, Object.assign(sOpts(sk, h === sk.hits-1, h), {kb:30})))); }
    });
  } else if(sk.type === 'self'){
    sfx(sk.fx === 'nova' ? 'ice' : sk.fx === 'quake' ? 'quake' : sk.fx === 'spin' ? 'swingHeavy' : 'throw');
    later(dur*.22, () => {
      addFx({type:sk.fx, x:P.x, y:P.y, w:sk.w, h:sk.h, face:f, t:0, dur:sk.fx === 'spin' ? .55 : .6, col:sk.col});
      const rc = {x1:P.x - sk.w/2, x2:P.x + sk.w/2, y1:P.y - sk.h, y2:P.y + 24};
      for(let h = 0; h < sk.hits; h++) later(h*.12, () => mobsInRect(rc, sk.targets).forEach((m,i) => strike(m, pct, sOpts(sk, h === sk.hits-1, h))));
      if(sk.fx === 'quake') G.shake = Math.max(G.shake, 7);
    });
  } else if(sk.type === 'zone'){
    sfx('cast'); later(dur*.3, () => { const zx = clamp(P.x + f*sk.dx, 30, G.map.W - 30); sfx(sk.style === 'fire' ? 'flame' : sk.style === 'smoke' ? 'throw' : 'ice'); G.zones.push({type:sk.zone, style:sk.style, x:zx, y:P.y, w:sk.w, h:sk.h, t:0, dur:sk.ticks*sk.rate, rate:sk.rate, tick:.05, pct, pull:sk.pull, targets:sk.targets, col:sk.col, so:sOpts(sk, true), seed:Math.random()*100}); });
  } else if(sk.type === 'trap'){
    sfx('throw'); later(dur*.35, () => { const tr = G.zones.filter(z => z.type === 'trap'); while(tr.length >= 3){ const o = tr.shift(); G.zones.splice(G.zones.indexOf(o), 1); }
      G.zones.push({type:'trap', x:clamp(P.x + f*54, 30, G.map.W - 30), y:P.y, w:sk.w, h:sk.h, t:0, dur:sk.life, pct, hits:sk.hits, targets:sk.targets, stun:sk.stun, col:sk.col, seed:Math.random()*100}); addFx({type:'poof', x:P.x + f*54, y:P.y - 6, t:0, dur:.4, col:'#ffd0a0'}); });
  } else if(sk.type === 'backfan'){
    sfx('dash'); P.dash = {t:0, dur:.3, vx:-f*sk.back/.3}; P.invT = Math.max(P.invT, .55); P.atk.dur = .38; P.vy = -300; P.onGround = false;
    addFx({type:'poof', x:P.x, y:P.y - 8, t:0, dur:.5, col:'#bfffe8'}); addFx({type:'dash', x:P.x, y:P.y - 30, face:-f, t:0, dur:.4, col:sk.col, len:170});
    later(.07, () => { sfx('shoot'); const n = sk.n; for(let i = 0; i < n; i++){ const a = (i - (n-1)/2)*(sk.spread/(n-1)); shoot({x:P.x + f*24, y:P.y - 34, vx:f*Math.cos(a)*sk.speed, vy:Math.sin(a)*sk.speed, pct, pierce:sk.pierce, kind:'arrow', col:sk.col, range:sk.range}); } });
  } else if(sk.type === 'dash'){
    sfx('dash'); P.dash = {t:0, dur:.22, vx:f*sk.dx/.22}; P.invT = Math.max(P.invT, .45); P.atk.dur = .3; P.vy = Math.min(P.vy, 0);
    const hit = new Set(); addFx({type:'dash', x:P.x, y:P.y - 30, face:f, t:0, dur:.4, col:sk.col, len:sk.dx});
    for(let k = 0; k < 8; k++) later(k*.03, () => { const rc = {x1:P.x - 40, x2:P.x + 40, y1:P.y - 80, y2:P.y + 10}; mobsInRect(rc, 20).forEach(m => { if(hit.size < sk.targets && !hit.has(m)){ hit.add(m); strike(m, pct, {kb:50, col:sk.col}); strike(m, pct*.4, {kb:0, col:sk.col, idx:1}); } }); });
  } else if(typeof castNew === 'function') castNew(id, sk, lvl, pct, f, dur);
}
function useSlot(i){
  const P = G.P, id = P.slots[i]; if(!id) return;
  if(typeof id === 'string') castSkill(id);
}

/* ---------- projectiles ---------- */
function updateProjs(dt){
  updateZones(dt); updateSummon(dt);
  for(let i = G.projs.length-1; i >= 0; i--){
    const p = G.projs[i]; p.t += dt;
    if(p.homing){ let best = null, bd = 1e9; for(const m of G.mobs){ if(m.dying > 0) continue; if(p.hit.has(m)) continue; const dd = Math.hypot(m.x - p.x, mobCenterY(m) - p.y); if(dd < bd && dd < 480){ bd = dd; best = m; } }
      if(best){ const a = Math.atan2(mobCenterY(best) - p.y, best.x - p.x), sp = Math.hypot(p.vx, p.vy) || 400, ca = Math.atan2(p.vy, p.vx); let da = a - ca; while(da > PI) da -= TAU; while(da < -PI) da += TAU; const na = ca + clamp(da, -dt*5, dt*5); p.vx = Math.cos(na)*sp*1.0; p.vy = Math.sin(na)*sp*1.0; } }
    p.x += p.vx*dt; p.y += p.vy*dt; p.dist += Math.hypot(p.vx, p.vy)*dt;
    let dead = p.dist > p.range || p.t > p.life || p.x < 0 || p.x > G.map.W;
    if(!dead){
      for(const m of G.mobs){
        if(m.dying > 0 || p.hit.has(m)) continue; const rc = mobRect(m);
        if(p.x > rc.x1 - 10 && p.x < rc.x2 + 10 && p.y > rc.y1 - 18 && p.y < rc.y2 + 18){
          p.hit.add(m); strike(m, p.pct, Object.assign({kb:p.kb || 40, col:p.col, crit:p.alwaysCrit}, p.so || {}, {idx:0})); p.pierce--; if(p.splash) projSplash(p, m);
          if(p.pierce <= 0){ dead = true; addFx({type:'hitspark', x:p.x, y:p.y, t:0, dur:.25, col:p.col}); break; }
        }
      }
    }
    if(dead) G.projs.splice(i,1);
  }
}
function drawProjs(g, t){
  for(const p of G.projs){
    g.save(); g.translate(p.x, p.y); const a = Math.atan2(p.vy, p.vx);
    if(p.kind === 'orb'){ const s = p.small ? .75 : 1; glow(g, 0, 0, 26*s, p.col, .8); fOv(g, 0, 0, 7*s, 7*s, rgrad(g, -2, -2, 1, 8*s, '#ffffff', p.col), 1.4); for(let k = 1; k <= 4; k++){ g.globalAlpha = .4/k; fOv(g, -Math.sign(p.vx)*k*9, 0, 5.4*s - k, 5.4*s - k, p.col, 0); } }
    else if(p.kind === 'wave'){ g.scale(Math.sign(p.vx) || 1, 1); glow(g, 0, -14, 46, p.col, .5); g.beginPath(); g.moveTo(-14, 12); g.quadraticCurveTo(-8, -32, 18, -50); g.quadraticCurveTo(12, -22, 24, 12); g.closePath(); fs(g, lgrad(g, 0, -50, 0, 12, '#ffffff', p.col), 1.8); g.fillStyle = 'rgba(255,255,255,.5)'; for(let k = 0; k < 4; k++){ g.beginPath(); g.arc(-22 - k*14, 8 - ((p.t*40 + k*7)%12), 2.4, 0, TAU); g.fill(); } }
    else if(p.kind === 'stone'){ g.rotate(t*12); fOv(g, 0, 0, 6, 5, '#c8b898', 1.6); }
    else if(p.kind === 'star'){ g.rotate(t*30); for(let k = 0; k < 4; k++){ g.save(); g.rotate(k*PI/2); poly(g, [0, 0, 3, -4, 0, -11, -3, -4], '#f4f4ff', 1.4); g.restore(); } glow(g, 0, 0, 16, '#c8d0ff', .5); }
    else if(p.kind === 'hawk'){ g.rotate(a); glow(g, 0, 0, 30, p.col, .6); const fl = Math.sin(t*26)*.6; g.beginPath(); g.moveTo(14, 0); g.quadraticCurveTo(0, -10 - fl*8, -14, -3); g.quadraticCurveTo(-4, 0, -14, 3); g.quadraticCurveTo(0, 10 + fl*8, 14, 0); fs(g, lgrad(g, -14, 0, 14, 0, '#4ac8b0', '#e8fff8'), 1.8); fOv(g, 9, -1, 1.6, 1.6, '#2a1a3a', 0); }
    else { // arrows
      g.rotate(a); const big = p.big, L = big ? 36 : 28; if(big) glow(g, 0, 0, 30, p.col, .6);
      g.strokeStyle = OL; g.lineWidth = big ? 5 : 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-L/2, 0); g.lineTo(L/2, 0); g.stroke(); g.strokeStyle = big ? '#d8f6ff' : '#e6c98a'; g.lineWidth = big ? 2.6 : 2; g.stroke();
      poly(g, [L/2 + 7, 0, L/2 - 3, -4.5, L/2 - 3, 4.5], big ? '#9ae8ff' : '#cfd6e8', 1.4); poly(g, [-L/2, 0, -L/2 - 5, -4, -L/2 + 3, 0, -L/2 - 5, 4], '#ff7a6a', 1.2);
    }
    g.restore();
  }
  drawZones(g, t); drawSummon(g, t); drawMarks(g, t);
  for(const p of G.mprojs){ g.save(); g.translate(p.x, p.y); glow(g, 0, 0, 28, '#ff7a2a', .8); fOv(g, 0, 0, 8, 8, rgrad(g, -1, -1, 1, 8, '#fff2a0', '#ff6a2a'), 1.6); g.restore(); }
}

/* ---------- zones (black hole, traps) and the arcane familiar ---------- */
function updateZones(dt){
  const P = G.P;
  for(let i = G.zones.length-1; i >= 0; i--){
    const z = G.zones[i]; z.t += dt;
    if(z.type === 'vortex'){
      for(const m of G.mobs){ if(m.dying > 0 || m.hp <= 0 || m.def.kind === 'boss' || m.def.kind === 'dummy') continue; const cy = mobCenterY(m);
        if(Math.abs(m.x - z.x) < z.w/2 + 70 && cy > z.y - z.h && cy < z.y + 40){ const dx = z.x - m.x, st = Math.min(Math.abs(dx), z.pull*dt); m.x += Math.sign(dx)*st; const pl = m.slot && m.slot.plat; if(pl) m.x = clamp(m.x, pl.x1 + 12, pl.x2 - 12); m.stun = Math.max(m.stun, .15); m.vx = 0; } }
      z.tick -= dt; if(z.tick <= 0){ z.tick = z.rate; sfx('hit'); const rc = {x1:z.x - z.w/2, x2:z.x + z.w/2, y1:z.y - z.h, y2:z.y + 30}; mobsInRect(rc, z.targets).forEach((m, k) => strike(m, z.pct, {kb:0, col:z.col, idx:k})); }
      if(z.t >= z.dur){ G.zones.splice(i, 1); addFx({type:'nova', x:z.x, y:z.y, w:z.w, h:z.h, t:0, dur:.5, col:z.col}); }
    } else if(z.type === 'trap'){
      let go = false;
      if(z.t > .5){ for(const m of G.mobs){ if(m.dying > 0 || m.hp <= 0) continue; if(Math.abs(m.x - z.x) < 62 && Math.abs(mobCenterY(m) - (z.y - 24)) < 80){ go = true; break; } } }
      if(go){
        G.zones.splice(i, 1); sfx('quake'); G.shake = Math.max(G.shake, 6); addFx({type:'trapblast', x:z.x, y:z.y, w:z.w, t:0, dur:.55, col:z.col}); burst(z.x, z.y - 20, 18, z.col, 340, 5, 500, .6);
        const rc = {x1:z.x - z.w/2, x2:z.x + z.w/2, y1:z.y - z.h, y2:z.y + 30};
        for(let h = 0; h < z.hits; h++) later(h*.14, () => mobsInRect(rc, z.targets).forEach((m, k) => strike(m, z.pct, {kb:70, col:z.col, stun:z.stun, idx:h})));
      } else if(z.t >= z.dur){ G.zones.splice(i, 1); addFx({type:'poof', x:z.x, y:z.y - 8, t:0, dur:.4, col:'#cccccc'}); }
    } else if(updateZoneNew(z, i, dt)){ G.zones.splice(i, 1); }
  }
}
function updateSummon(dt){ updateSummonNew(dt); }
function drawZones(g, t){
  for(const z of G.zones){
    g.save(); g.translate(z.x, z.y);
    if(z.type === 'vortex'){ const life = Math.min(1, z.t/.3)*Math.min(1, (z.dur - z.t)/.4 + .001), R = z.w/2*life; g.globalAlpha = .9*life;
      glow(g, 0, -z.h*.4, R*.9, z.col, .35);
      for(let k = 0; k < 5; k++){ g.save(); g.translate(0, -z.h*.45); g.rotate(t*(2.4 + k*.5) + k*1.3); g.scale(1, .42); g.strokeStyle = k%2 ? z.col : '#ffffff'; g.globalAlpha = (.75 - k*.1)*life; g.lineWidth = 3.4 - k*.4; g.beginPath(); g.arc(0, 0, R*(1 - k*.17), 0, PI*1.45); g.stroke(); g.restore(); }
      g.globalAlpha = life; fOv(g, 0, -z.h*.45, 22*life, 22*life*.8, '#120a26', 2); glow(g, 0, -z.h*.45, 30, '#6a3aff', .6);
      for(let k = 0; k < 8; k++){ const a = t*3 + k*.8, rr = R*(.35 + ((t*.8 + k*.37)%1)*.65); g.globalAlpha = .8*life; fOv(g, Math.cos(a)*rr, -z.h*.45 + Math.sin(a)*rr*.42, 2.4, 2.4, '#e8d8ff', 0); }
    } else if(z.type === 'trap'){ const armed = z.t > .5, blink = armed && Math.floor(t*4)%2 === 0, fade = z.dur - z.t < 2 ? (Math.floor(t*10)%2 ? .4 : 1) : 1; g.globalAlpha = fade;
      fOv(g, 0, -3, 17, 6, '#4a3a2a', 1.6); fOv(g, 0, -7, 11, 6, '#8a6a4a', 1.6); for(let k = -2; k <= 2; k++) poly(g, [k*5 - 2.4, -9, k*5, -17 - (k%2 ? 0 : 3), k*5 + 2.4, -9], '#d8d0c0', 1.2);
      fOv(g, 0, -9, 3, 3, blink ? '#ff4a3a' : armed ? '#7a2a22' : '#7a7a7a', 0); if(blink) glow(g, 0, -9, 16, '#ff5a3a', .7);
    }
    else drawZoneNew(g, z, t);
    g.restore();
  }
}
function drawSummon(g, t){ drawSummonNew(g, t); }

/* ---------- fx ---------- */
function crescent(g, r, a0, a1, th, col){
  g.beginPath(); g.arc(0, 0, r, a0, a1); g.arc(-r*.12, 0, r*(1 - th), a1, a0, true); g.closePath();
  g.fillStyle = col; g.fill();
}
const FXD = {
  castring(g,f,p){ g.save(); g.translate(f.x, f.y); g.scale(1, .3); const r = 14 + easeOut(p)*46; g.globalAlpha = (1 - p)*.85; g.strokeStyle = f.col; g.lineWidth = 3*(1 - p) + 1; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.globalAlpha = (1 - p)*.5; g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r*.7, 0, TAU); g.stroke(); g.restore();
    g.save(); g.translate(f.x, f.y); for(let i = 0; i < 5; i++){ const a = i*1.26 + f.seed; sparkle(g, Math.cos(a)*(10 + p*26), -4 - easeOut(p)*(24 + i*5), 2.4*(1-p) + .6, f.col, 1 - p); } g.restore(); },
  slash(g,f,p){ g.save(); g.translate(f.x, f.y); g.scale(f.face, 1); const a = easeOut(Math.min(1, p*1.8)), fade = 1 - Math.max(0, (p - .35)/.65), r = (f.w || 90)*.62;
    g.globalAlpha = fade; glow(g, 0, 0, r*1.2, f.col, .35); const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(1, f.col);
    crescent(g, r, -1.35 + (1-a)*.3, -1.35 + 2.7*a, .42, gr); g.restore(); },
  wide(g,f,p){ FXD.slash(g, Object.assign({}, f, {w:(f.w || 120)*1.05}), p); if(p > .22) FXD.slash(g, Object.assign({}, f, {y:f.y + 6, w:(f.w || 120)*.85}), (p - .2)*1.1); },
  venom(g,f,p){ FXD.slash(g, f, p); g.save(); g.globalAlpha = 1 - p; for(let i = 0; i < 5; i++){ fOv(g, f.x + f.face*(10 + i*14), f.y + 6 + p*24 + (i%2)*5, 3, 4.4, '#7ae05a', 1.2); } g.restore(); },
  assn(g,f,p){ g.save(); g.translate(f.x, f.y); g.scale(f.face, 1); g.globalAlpha = 1 - p; g.strokeStyle = f.col; g.lineWidth = 4; g.lineCap = 'round'; for(let i = 0; i < 5; i++){ const k = (p*5 - i); if(k < 0 || k > 1.2) continue; g.save(); g.rotate(-.9 + i*.45); g.globalAlpha = Math.max(0, 1 - Math.abs(k - .4)*1.4); g.beginPath(); g.moveTo(-10, -20); g.lineTo(60, 12); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.strokeStyle = f.col; g.lineWidth = 4; g.restore(); } g.restore(); },
  spin(g,f,p){ g.save(); g.translate(f.x, f.y - 36); g.globalAlpha = 1 - p*.8; for(let k = 0; k < 2; k++){ g.save(); g.rotate(p*TAU*3 + k*PI); g.scale(1, .5); const r = (f.w || 200)*.4; const gr = g.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, f.col); crescent(g, r, -2.2, .3, .35, gr); g.restore(); } g.restore(); },
  stars(g,f,p){ g.save(); g.translate(f.x, f.y - 36); for(let i = 0; i < 10; i++){ const a = i/10*TAU + p*1.2, r = 20 + easeOut(p)*(f.w || 400)*.5; g.save(); g.translate(Math.cos(a)*r, Math.sin(a)*r*.45); g.rotate(p*30 + i); g.globalAlpha = 1 - p*.9; for(let k = 0; k < 4; k++){ g.save(); g.rotate(k*PI/2); poly(g, [0, 0, 2.6, -3.4, 0, -9, -2.6, -3.4], '#f4f4ff', 1.2); g.restore(); } g.restore(); } g.restore(); },
  quake(g,f,p){ g.save(); g.translate(f.x, f.y); const r = (f.w || 300)/2*easeOut(p); g.globalAlpha = (1 - p)*.9; g.strokeStyle = f.col; g.lineWidth = 5*(1-p) + 1; g.beginPath(); g.ellipse(0, -2, r, r*.1 + 4, 0, 0, TAU); g.stroke();
    g.strokeStyle = OL; g.lineWidth = 3; for(let i = -3; i <= 3; i++){ const x = i*r/3.2; g.beginPath(); g.moveTo(x*.5, 0); g.lineTo(x, 8 + (i%2)*5); g.stroke(); }
    g.fillStyle = f.col; for(let i = 0; i < 12; i++){ const a = (i/12)*PI*2 + f.seed, k = easeOut(p); const x = Math.cos(a)*r*.9, y = -Math.abs(Math.sin(a))*70*k*(1-p*.4) ; g.beginPath(); g.arc(x, y, 3.4*(1-p), 0, TAU); g.fill(); } g.restore(); },
  nova(g,f,p){ g.save(); g.translate(f.x, f.y - 30); const r = (f.w || 360)/2*easeOut(p); g.globalAlpha = 1 - p; glow(g, 0, 0, r, f.col, .35); g.strokeStyle = '#ffffff'; g.lineWidth = 5*(1-p) + 1; g.beginPath(); g.ellipse(0, 0, r, r*.38, 0, 0, TAU); g.stroke(); g.strokeStyle = f.col; g.lineWidth = 9*(1-p); g.globalAlpha = (1-p)*.5; g.stroke();
    g.globalAlpha = 1 - p; for(let i = 0; i < 10; i++){ const a = i/10*TAU + f.seed; g.save(); g.translate(Math.cos(a)*r*.9, Math.sin(a)*r*.34); g.rotate(a); poly(g, [0, 0, -5, -12*(1-p) - 4, 5, -3], lit(f.col, .7), 1.2); g.restore(); } g.restore(); },
  flame(g,f,p){ g.save(); g.translate(f.x, f.y); const n = 12; for(let i = 0; i < n; i++){ const k = (i/n + f.seed*.01)%1, x = (k - .5)*f.w*.9 + Math.sin(i*7.3)*12, delay = (i%4)*.06, q = clamp((p - delay)/ (1 - delay), 0, 1); if(q <= 0) continue; const h = Math.sin(q*PI)*(60 + (i%3)*22), y = -h*.5 + 12;
      g.globalAlpha = Math.sin(q*PI); glow(g, x, y, 34, '#ff7a2a', .45); g.beginPath(); g.moveTo(x, y - h*.6); g.bezierCurveTo(x + 14, y - h*.1, x + 12, y + 10, x, y + 12); g.bezierCurveTo(x - 12, y + 10, x - 14, y - h*.1, x, y - h*.6); fs(g, lgrad(g, 0, y - h*.6, 0, y + 12, '#fff2a0', '#ff8a2a', '#e03a1a'), 1.6); } g.restore(); },
  meteor(g,f,p){ g.save(); g.translate(f.x, f.y); const s = p*f.dur, n = 5;
    for(let k = 0; k < n; k++){ const x = (k/(n-1) - .5)*f.w*.8 + Math.sin(k*5.1)*14, t0 = .1 + k*.16, fall = .36, q = (s - t0)/fall;
      if(q > 0 && q < 1){ const sx = x + 200*(1-q), sy = -420*(1-q); g.save(); g.translate(sx, sy); glow(g, 0, 0, 40, '#ff6a2a', .7); g.rotate(.9); fOv(g, 0, 0, 14, 12, rgrad(g, -3, -3, 1, 14, '#ffd27a', '#c8481a'), 2); g.globalAlpha = .6; g.fillStyle = '#ff9a4a'; g.beginPath(); g.moveTo(-8, -6); g.lineTo(-70, -14); g.lineTo(-8, 8); g.fill(); g.restore(); }
      else if(q >= 1 && q < 1.8){ const e = (q - 1)/.8; g.save(); g.translate(x, 0); g.globalAlpha = 1 - e; glow(g, 0, -10, 60*e + 20, '#ff8a3a', .8); g.strokeStyle = '#ffd27a'; g.lineWidth = 4*(1-e); g.beginPath(); g.ellipse(0, -2, 20 + e*54, 6 + e*14, 0, 0, TAU); g.stroke(); g.restore(); } } g.restore(); },
  arrowrain(g,f,p){ g.save(); g.translate(f.x, f.y); const s = p*f.dur; for(let k = 0; k < 16; k++){ const x = (((k*37 + f.seed*3)%100)/100 - .5)*f.w, t0 = (k%8)*.07, q = (s - t0)/.28; if(q < 0 || q > 1.5) continue; const y = q < 1 ? -300*(1-q) : 0; g.save(); g.translate(x, y); g.globalAlpha = q > 1 ? Math.max(0, 1 - (q-1)*2.4) : 1; g.rotate(PI/2 + .15); g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.strokeStyle = '#d8f0a8'; g.lineWidth = 2; g.stroke(); poly(g, [20, 0, 12, -4, 12, 4], '#cfd6e8', 1.2); g.restore(); if(q >= 1 && q < 1.4){ g.save(); g.globalAlpha = 1 - (q-1)*2.5; g.fillStyle = f.col; g.beginPath(); g.ellipse(x, -2, 12*(q-.9)*3, 3, 0, 0, TAU); g.fill(); g.restore(); } } g.restore(); },
  dash(g,f,p){ g.save(); g.translate(f.x, f.y); g.scale(f.face, 1); g.globalAlpha = (1 - p)*.8; const L = (f.len || 200)*Math.min(1, p*4 + .3); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, f.col); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -18); g.lineTo(L, -4); g.lineTo(L, 4); g.lineTo(0, 18); g.fill(); g.restore(); },
  blink(g,f,p){ g.save(); g.translate(f.x, f.y); g.globalAlpha = (1 - p)*.9; const w = 20*(1 - p) + 2, h = 52*(.6 + p*.7); glow(g, 0, 0, 40*(1 - p) + 8, f.col, .6); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.fill(); g.fillStyle = f.col; g.globalAlpha *= .6; g.beginPath(); g.ellipse(0, 0, w*1.7, h*.9, 0, 0, TAU); g.fill(); g.restore(); },
  trapblast(g,f,p){ g.save(); g.translate(f.x, f.y); const r = (f.w || 340)/2*easeOut(p); g.globalAlpha = 1 - p; glow(g, 0, -24, r, f.col, .5); g.strokeStyle = '#ffffff'; g.lineWidth = 6*(1 - p) + 1; g.beginPath(); g.ellipse(0, -6, r, r*.28 + 6, 0, 0, TAU); g.stroke(); g.strokeStyle = f.col; g.lineWidth = 10*(1 - p); g.globalAlpha = (1 - p)*.5; g.stroke();
    g.globalAlpha = 1 - p; for(let i = 0; i < 12; i++){ const a = i/12*PI*2 + f.seed, k = easeOut(p); g.save(); g.translate(Math.cos(a)*r*.7, -Math.abs(Math.sin(a))*90*k); g.rotate(a); poly(g, [0, 0, -4, -14*(1 - p) - 3, 4, -3], i%2 ? '#fff0c0' : f.col, 1.1); g.restore(); } g.restore(); },
  heal(g,f,p){ g.save(); g.translate(f.x, f.y); for(let i = 0; i < 8; i++){ const x = Math.sin(i*2.4)*22, y = -p*80 - (i%4)*12 + 10, a = Math.max(0, Math.sin((p + i*.07)*PI)); g.globalAlpha = a; g.fillStyle = f.col; g.fillRect(x - 1.5, y - 5, 3, 10); g.fillRect(x - 5, y - 1.5, 10, 3); } glow(g, 0, -30, 40, f.col, .3*(1-p)); g.restore(); },
  buff(g,f,p){ g.save(); g.translate(f.x, f.y); for(let k = 0; k < 3; k++){ const q = clamp(p*1.3 - k*.15, 0, 1); g.globalAlpha = Math.sin(q*PI)*.8; g.strokeStyle = f.col; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -q*64, 22 - q*4, 6, 0, 0, TAU); g.stroke(); } glow(g, 0, -30, 44, f.col, .3*(1-p)); g.restore(); },
  levelup(g,f,p){ g.save(); g.translate(f.x, f.y); const a = Math.sin(clamp(p,0,1)*PI); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 0, 0, -320); gr.addColorStop(0, 'rgba(255,240,150,'+a*.85+')'); gr.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = gr; g.fillRect(-30*(1-p*.4), -320, 60*(1-p*.4), 320);
    for(let k = 0; k < 4; k++){ const q = (p*1.6 + k*.22)%1; g.strokeStyle = 'rgba(255,230,140,'+(1-q)+')'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -q*140, 40 - q*12, 10, 0, 0, TAU); g.stroke(); }
    for(let i = 0; i < 12; i++){ const q = (p*1.2 + i*.08)%1, x = Math.sin(i*2.9)*34; g.fillStyle = 'rgba(255,250,200,'+(1-q)+')'; g.beginPath(); g.arc(x, -q*180, 2.4, 0, TAU); g.fill(); } g.restore(); },
  hitspark(g,f,p){ g.save(); g.translate(f.x, f.y); g.globalAlpha = 1 - p; const s = (f.big ? 1.5 : 1)*(10 + p*16); g.rotate(f.seed); g.fillStyle = f.col || '#fff'; for(let i = 0; i < 6; i++){ g.save(); g.rotate(i*PI/3); poly(g, [0, -3, s, 0, 0, 3], i%2 ? f.col : '#ffffff', 0); g.restore(); } glow(g, 0, 0, s*1.4, f.col, .6); g.restore(); },
  poof(g,f,p){ g.save(); g.translate(f.x, f.y); g.globalAlpha = (1 - p)*.8; for(let i = 0; i < 6; i++){ const a = i/6*TAU + f.seed, r = easeOut(p)*26; fOv(g, Math.cos(a)*r, Math.sin(a)*r*.8, 8*(1-p) + 3, 8*(1-p) + 3, f.col, 0); } g.restore(); },
  part(g,f,p){ g.save(); g.globalAlpha = 1 - p; g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, f.size*(1 - p*.5), 0, TAU); g.fill(); g.restore(); }
};
function updateFx(dt){
  for(let i = G.fx.length-1; i >= 0; i--){ const f = G.fx[i]; f.t += dt; if(f.type === 'part'){ f.vy += f.g*dt; f.x += f.vx*dt; f.y += f.vy*dt; } if(f.t >= f.dur) G.fx.splice(i,1); }
  for(let i = G.dmgs.length-1; i >= 0; i--){ const d = G.dmgs[i]; d.t += dt; d.y -= (d.crit ? 38 : 46)*dt*Math.max(.15, 1 - d.t*1.1); if(d.t > 1.1) G.dmgs.splice(i,1); }
}
function drawFx(g, t){ for(const f of G.fx){ const fn = FXD[f.type]; if(fn && f.x > G.cam.x - 500 && f.x < G.cam.x + VW + 500){ FL = 0; fn(g, f, Math.min(1, f.t/f.dur)); } } }
function drawDmgs(g, t){
  g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
  for(const d of G.dmgs){
    const k = d.t, pop = k < .12 ? 1 + (1 - k/.12)*.5 : 1, al = k > .8 ? Math.max(0, 1 - (k - .8)/.3) : 1; g.globalAlpha = al;
    g.font = '700 ' + Math.round(d.size*pop) + 'px Fredoka, "Baloo 2", Nunito, sans-serif';
    g.strokeStyle = '#3a1a10'; g.lineWidth = d.size > 20 ? 5 : 4; g.strokeText(d.txt, d.x, d.y);
    const gr = g.createLinearGradient(0, d.y - d.size, 0, d.y); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.35, d.col); gr.addColorStop(1, d.col); g.fillStyle = d.crit || d.col !== '#ffb347' ? d.col : gr; g.fillText(d.txt, d.x, d.y);
    if(d.crit){ g.font = '800 11px Nunito, sans-serif'; g.fillStyle = '#ffe27a'; g.strokeStyle = '#3a1a10'; g.lineWidth = 3; g.strokeText('CRITICAL', d.x, d.y - d.size - 2); g.fillText('CRITICAL', d.x, d.y - d.size - 2); }
  }
  g.restore();
}
