/* ================= New skill mechanics: leap, shift, chain, mark, beam, doom, turret, fields, summons ================= */
function nearestFoe(x, y, maxD){ let best = null, bd = maxD; for(const m of G.mobs){ if(m.dying > 0 || m.hp <= 0) continue; const dd = Math.hypot(m.x - x, mobCenterY(m) - y); if(dd < bd){ bd = dd; best = m; } } return best; }
function doShift(sk, pct){
  const P = G.P, f = P.face; beginAttack('cast', .3); sfx('dash');
  addFx({type:'blink', x:P.x, y:P.y - 34, t:0, dur:.4, col:sk.col});
  const pl = platUnder(P.x, P.y - 6); let nx = P.x + f*sk.dist; if(pl && P.onGround) nx = clamp(nx, pl.x1 + 12, pl.x2 - 12); nx = clamp(nx, 24, G.map.W - 24);
  P.x = nx; P.vx = 0; P.invT = Math.max(P.invT, .5);
  addFx({type:'blink', x:P.x, y:P.y - 34, t:0, dur:.4, col:sk.col}); addFx({type:'nova', x:P.x, y:P.y + 8, w:sk.w, t:0, dur:.5, col:sk.col});
  later(.08, () => { const rc = {x1:P.x - sk.w/2, x2:P.x + sk.w/2, y1:P.y - sk.h, y2:P.y + 24}; mobsInRect(rc, sk.targets).forEach((m, i) => strike(m, pct, {kb:70, col:sk.col, idx:i})); });
}
function projSplash(p, hitM){
  addFx({type:'nova', x:p.x, y:p.y + 30, w:p.splash*2, t:0, dur:.45, col:p.col}); burst(p.x, p.y, 12, p.col, 300, 4, 500, .5); sfx('quake'); G.shake = Math.max(G.shake, 4);
  const rc = {x1:p.x - p.splash, x2:p.x + p.splash, y1:p.y - p.splash*.7, y2:p.y + p.splash*.7};
  mobsInRect(rc, 12).forEach((m, i) => { if(m !== hitM) strike(m, p.pct*.6, {kb:60, col:p.col, idx:i + 1}); });
}
function thornLash(){
  const P = G.P, pct = P.st.thorns; let n = 0;
  for(const m of G.mobs){ if(n >= 3) break; if(m.dying > 0 || m.hp <= 0) continue; if(Math.abs(m.x - P.x) < 140 && Math.abs(mobCenterY(m) - (P.y - 30)) < 100){ n++; strike(m, pct, {kb:70, col:'#7ad86a', idx:n}); } }
  if(n){ addFx({type:'castring', x:P.x, y:P.y, t:0, dur:.4, col:'#7ad86a'}); }
}
function castNew(id, sk, lvl, pct, f, dur){
  const P = G.P;
  if(sk.type === 'leap'){
    sfx('dash'); P.dash = {t:0, dur:.5, vx:f*sk.dist/.5}; P.invT = Math.max(P.invT, .9); P.vy = -470; P.onGround = false; P.atk.dur = .8;
    addFx({type:'poof', x:P.x, y:P.y - 6, t:0, dur:.5, col:'#ffe0b0'});
    const land = () => { sfx('quake'); G.shake = Math.max(G.shake, 8); addFx({type:'quake', x:P.x, y:P.y, w:sk.w, h:sk.h, face:f, t:0, dur:.6, col:sk.col});
      const rc = {x1:P.x - sk.w/2, x2:P.x + sk.w/2, y1:P.y - sk.h, y2:P.y + 24}; mobsInRect(rc, sk.targets).forEach((m, i) => strike(m, pct, sOpts(sk, true, i))); };
    let tries = 0; const chk = () => { if(P.onGround || ++tries > 16) land(); else later(.05, chk); }; later(.35, chk);
  } else if(sk.type === 'chain'){
    later(dur*.4, () => {
      sfx('cast'); const cy = P.y - 34, f0 = P.face; let cur = null, bd = 1e9;
      for(const m of G.mobs){ if(m.dying > 0 || m.hp <= 0) continue; const dx = (m.x - P.x)*f0; if(dx > -40 && dx < sk.range && Math.abs(mobCenterY(m) - cy) < 170 && dx < bd){ bd = dx; cur = m; } }
      if(!cur){ addFx({type:'castring', x:P.x + f0*40, y:P.y, t:0, dur:.4, col:sk.col}); return; }
      const pts = [{x:P.x + f0*30, y:cy}], hit = new Set();
      for(let i = 0; i < sk.jumps && cur; i++){
        hit.add(cur); const tgt = cur, ii = i; pts.push({x:cur.x, y:mobCenterY(cur)}); later(.06 + i*.07, () => { sfx('hit'); strike(tgt, pct*Math.pow(.92, ii), {kb:20, col:sk.col, idx:ii}); });
        let nx = null, nd = sk.jumpR; for(const m of G.mobs){ if(m.dying > 0 || m.hp <= 0 || hit.has(m)) continue; const dd = Math.hypot(m.x - cur.x, mobCenterY(m) - mobCenterY(cur)); if(dd < nd){ nd = dd; nx = m; } }
        cur = nx;
      }
      addFx({type:'chain', x:P.x, y:P.y, pts, t:0, dur:.55, col:sk.col});
    });
  } else if(sk.type === 'mark'){
    later(dur*.4, () => { sfx('cast'); const rc = {x1:f > 0 ? P.x - 20 : P.x - sk.range, x2:f > 0 ? P.x + sk.range : P.x + 20, y1:P.y - 220, y2:P.y + 60};
      const tg = mobsInRect(rc, sk.targets); if(!tg.length){ logMsg('No target in sight.', '#ff9a9a'); return; }
      tg.forEach(m => { m.markT = sk.dur(lvl); m.markB = sk.bonus(lvl); addFx({type:'castring', x:m.x, y:m.y, t:0, dur:.5, col:sk.col}); }); });
  } else if(sk.type === 'beam'){
    const tot = sk.ticks*sk.rate; P.atk.dur = tot + .55; P.vx = 0;
    later(dur*.3, () => { sfx('flame'); G.zones.push({type:'beam', x:P.x, y:P.y, face:f, len:sk.len, h:sk.h, t:0, dur:tot, rate:sk.rate, tick:.01, pct, targets:sk.targets, col:sk.col, seed:Math.random()*100}); });
  } else if(sk.type === 'doom'){
    later(dur*.4, () => { const cx = clamp(P.x + f*sk.dx, 60, G.map.W - 60); sfx('meteor'); G.zones.push({type:'doom', x:cx, y:P.y, w:sk.w, h:sk.h, t:0, dur:sk.delay, pct, targets:sk.targets, stun:sk.stun, col:sk.col, seed:Math.random()*100}); });
  } else if(sk.type === 'turret'){
    sfx('throw'); later(dur*.4, () => { for(let k = G.zones.length - 1; k >= 0; k--) if(G.zones[k].type === 'turret') G.zones.splice(k, 1);
      G.zones.push({type:'turret', x:clamp(P.x + f*52, 30, G.map.W - 30), y:P.y, face:f, t:0, dur:sk.dur(lvl), cd:.35, rate:sk.rate, pct, col:sk.col, aim:0, seed:Math.random()*100}); addFx({type:'poof', x:P.x + f*52, y:P.y - 6, t:0, dur:.4, col:'#cfeaff'}); });
  }
}
/* ---------- zone updates: returns true when the zone should be removed ---------- */
function updateZoneNew(z, i, dt){
  const P = G.P;
  if(z.type === 'field'){
    z.tick -= dt; if(z.tick <= 0){ z.tick = z.rate; const rc = {x1:z.x - z.w/2, x2:z.x + z.w/2, y1:z.y - z.h, y2:z.y + 30}; mobsInRect(rc, z.targets).forEach((m, k) => strike(m, z.pct, Object.assign({}, z.so, {kb:0, idx:k}))); if(z.style === 'fire') sfx('flame'); }
    if(z.t >= z.dur){ addFx({type:'poof', x:z.x, y:z.y - 8, t:0, dur:.5, col:z.col}); return true; }
  } else if(z.type === 'beam'){
    z.x = P.x; z.y = P.y; if(P.dead || !P.atk || P.hurtT > 0){ return true; }
    z.tick -= dt; if(z.tick <= 0){ z.tick = z.rate; sfx('hit'); G.shake = Math.max(G.shake, 3); const x1 = z.face > 0 ? z.x : z.x - z.len, x2 = z.face > 0 ? z.x + z.len : z.x; mobsInRect({x1, x2, y1:z.y - 36 - z.h/2, y2:z.y - 36 + z.h/2}, z.targets).forEach((m, k) => strike(m, z.pct, {kb:30, col:z.col, idx:k})); }
    if(z.t >= z.dur) return true;
  } else if(z.type === 'doom'){
    if(z.t >= z.dur){ sfx('quake'); G.shake = Math.max(G.shake, 14); G.flash = Math.max(G.flash, .25); addFx({type:'nova', x:z.x, y:z.y + 30, w:z.w*1.3, t:0, dur:.7, col:z.col}); addFx({type:'trapblast', x:z.x, y:z.y, w:z.w, t:0, dur:.7, col:z.col}); burst(z.x, z.y - 30, 26, z.col, 420, 6, 600, .8);
      const rc = {x1:z.x - z.w/2, x2:z.x + z.w/2, y1:z.y - z.h, y2:z.y + 30}; mobsInRect(rc, z.targets).forEach((m, k) => strike(m, z.pct, {kb:140, col:z.col, stun:z.stun, idx:k})); return true; }
  } else if(z.type === 'turret'){
    z.cd -= dt; if(z.cd <= 0 && G.mode === 'play'){ const m = nearestFoe(z.x, z.y - 30, 560); if(m){ z.cd = z.rate; const a = Math.atan2(mobCenterY(m) - (z.y - 30), m.x - z.x); z.aim = a; z.face = Math.cos(a) >= 0 ? 1 : -1; shoot({x:z.x + Math.cos(a)*22, y:z.y - 30 + Math.sin(a)*22, vx:Math.cos(a)*820, vy:Math.sin(a)*820, pct:z.pct, pierce:1, kind:'arrow', col:z.col, range:640}); sfx('shoot'); z.recoil = .12; } else z.cd = .15; }
    z.recoil = Math.max(0, (z.recoil || 0) - dt);
    if(z.t >= z.dur){ addFx({type:'poof', x:z.x, y:z.y - 14, t:0, dur:.5, col:'#cfeaff'}); return true; }
  }
  return false;
}
function drawZoneNew(g, z, t){
  const life = Math.min(1, z.t/.3)*Math.min(1, (z.dur - z.t)/.4 + .001);
  if(z.type === 'field'){
    g.globalAlpha = life; const R = z.w/2, st = z.style;
    g.save(); g.scale(1, .22); glow(g, 0, 0, R, z.col, .5); g.restore();
    if(st === 'fire'){ glow(g, 0, -z.h*.35, R*.9, '#ff5a1a', .25);
      for(let k = 0; k < 11; k++){ const bx = (k/10 - .5)*z.w*.9 + Math.sin(k*7.7)*10, ph = t*(5 + (k%3)) + k*1.7, hh = z.h*(.45 + .5*Math.abs(Math.sin(ph*.5 + k)))*life; g.save(); g.translate(bx, 2); const w = 15 + (k%3)*4;
        g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w*1.1, -hh*.4, -w*.3, -hh*.6, Math.sin(ph)*5, -hh); g.bezierCurveTo(w*.3, -hh*.6, w*1.1, -hh*.4, w, 0); g.closePath(); g.fillStyle = lgrad(g, 0, 0, 0, -hh, 'rgba(255,60,20,.85)', 'rgba(255,170,40,.75)', 'rgba(255,240,150,.35)'); g.fill();
        g.beginPath(); g.moveTo(-w*.45, 0); g.quadraticCurveTo(0, -hh*.55, 0, -hh*.6); g.quadraticCurveTo(0, -hh*.55, w*.45, 0); g.fillStyle = 'rgba(255,245,200,.7)'; g.fill(); g.restore(); } }
    else if(st === 'ice'){ g.fillStyle = 'rgba(210,245,255,.18)'; g.fillRect(-R, -z.h, R*2, z.h);
      for(let k = 0; k < 46; k++){ const q = ((t*.9 + k*.173) % 1), x = ((k*57.3) % (R*2)) - R + Math.sin(t*2 + k)*14 - q*40, y = -z.h + q*(z.h + 6); g.globalAlpha = life*(.9 - q*.4); g.fillStyle = k%3 ? '#ffffff' : z.col; g.beginPath(); g.arc(x, y, 1.6 + (k%3)*.8, 0, TAU); g.fill(); }
      g.globalAlpha = life; g.strokeStyle = 'rgba(230,250,255,.75)'; g.lineWidth = 2.2; for(let k = 0; k < 4; k++){ g.beginPath(); const yy = -20 - k*40 - (t*30 + k*20)%12; g.moveTo(-R*.8 + ((t*160 + k*90)%(R*.5)), yy); g.quadraticCurveTo(0, yy - 14, R*.8 - ((t*120 + k*50)%(R*.5)), yy + 4); g.stroke(); } }
    else { for(let k = 0; k < 14; k++){ const q = ((t*.35 + k*.231) % 1), x = ((k*43.7) % (R*1.6)) - R*.8 + Math.sin(t + k)*8, y = -q*z.h*.8, r2 = 16 + q*30; g.globalAlpha = life*(.5 - q*.4); g.fillStyle = k%2 ? z.col : '#6a4a8a'; g.beginPath(); g.arc(x, y - 8, r2, 0, TAU); g.fill(); }
      g.globalAlpha = life*.6; for(let k = 0; k < 6; k++){ g.fillStyle = '#7ae05a'; g.beginPath(); g.arc(Math.sin(k*5.3 + t*2)*R*.7, -10 - ((t*30 + k*20)%40), 2.2, 0, TAU); g.fill(); } }
  } else if(z.type === 'beam'){
    g.scale(z.face, 1); const f0 = Math.min(1, z.t/.12)*Math.min(1, (z.dur - z.t)/.15 + .001), hh = z.h*f0*(.85 + .15*Math.sin(t*50)), L = z.len; g.translate(0, -36);
    glow(g, 30, 0, 70, z.col, .7*f0);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = lgrad(g, 0, 0, L, 0, 'rgba(255,60,90,.85)', 'rgba(255,90,110,.7)', 'rgba(255,60,90,0)'); g.fillRect(0, -hh/2, L, hh);
    g.fillStyle = lgrad(g, 0, 0, L, 0, 'rgba(255,255,255,.95)', 'rgba(255,230,240,.8)', 'rgba(255,255,255,0)'); g.fillRect(0, -hh*.2, L, hh*.4);
    for(let k = 0; k < 14; k++){ const x = ((t*700 + k*120) % L), y = Math.sin(k*9.1 + t*20)*hh*.5; g.fillStyle = 'rgba(255,220,230,.8)'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  } else if(z.type === 'doom'){
    const p = z.t/z.dur, R = z.w/2; g.save(); g.scale(1, .3);
    g.globalAlpha = .35 + .4*p; glow(g, 0, 0, R, z.col, .6); g.strokeStyle = z.col; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R*(1 - .08*Math.sin(t*8)), 0, TAU); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R*.62, 0, TAU); g.stroke(); g.save(); g.rotate(t*1.4); g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.beginPath(); for(let k = 0; k < 5; k++){ const a = k*TAU*2/5; g.lineTo(Math.cos(a)*R*.6, Math.sin(a)*R*.6); } g.closePath(); g.stroke(); g.restore();
    g.fillStyle = z.col; g.globalAlpha = .12 + .3*p*p; g.beginPath(); g.arc(0, 0, R*p, 0, TAU); g.fill(); g.restore();
    g.globalAlpha = .35 + .5*p; g.fillStyle = lgrad(g, 0, 0, 0, -z.h, 'rgba(255,40,70,.5)', 'rgba(255,40,70,0)'); g.fillRect(-R*.5*p, -z.h, R*p, z.h);
    for(let k = 0; k < 8; k++){ const q = ((t*.8 + k*.13) % 1); g.globalAlpha = (1 - q)*.9; g.fillStyle = '#ffd0d8'; g.beginPath(); g.arc(Math.sin(k*3.7)*R*.6*p, -q*z.h, 2.4, 0, TAU); g.fill(); }
  } else if(z.type === 'turret'){
    const fade = z.dur - z.t < 2 ? (Math.floor(t*10)%2 ? .4 : 1) : 1; g.globalAlpha = fade; g.scale(z.face, 1);
    fOv(g, 0, -2, 15, 5, '#3a3a4a', 1.6); fRR(g, -5, -16, 10, 14, 3, '#7a8aa0', 1.6); fRR(g, -8, -22, 16, 8, 3, '#aab6c8', 1.6);
    g.save(); g.translate(0, -26); g.rotate(z.face > 0 ? z.aim : PI - z.aim); fRR(g, -2 - (z.recoil || 0)*30, -3, 24, 6, 2, '#5a6a80', 1.4); poly(g, [22, -5, 30, 0, 22, 5], '#cfeaff', 1.2); g.restore();
    fOv(g, 0, -17, 2.4, 2.4, (z.cd < .15) ? '#ff5a3a' : '#9ae0ff', 0); glow(g, 0, -17, 12, '#9ae0ff', .5);
  }
}
function drawMarks(g, t){
  for(const m of G.mobs){ if(!(m.markT > 0) || m.dying > 0) continue; const y = mobCenterY(m) - m.def.h*.7 - 22 + Math.sin(t*5)*2;
    g.save(); g.translate(m.x, y); g.globalAlpha = Math.min(1, m.markT); g.strokeStyle = '#ff3a5a'; g.lineWidth = 2.4; g.rotate(t*1.5); g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.stroke(); for(let k = 0; k < 4; k++){ g.rotate(PI/2); g.beginPath(); g.moveTo(7, 0); g.lineTo(15, 0); g.stroke(); } g.restore(); }
}
/* ---------- summons (arcane wisp, shadow clone, hellhound) ---------- */
function updateSummonNew(dt){
  const P = G.P; let sid = null; if(P && !P.dead) for(const id in P.buffs){ if(SK[id] && SK[id].type === 'summon'){ sid = id; break; } }
  if(!sid){ G.fam = null; return; }
  const sk = SK[sid], b = P.buffs[sid], kind = sk.sum || 'wisp'; let fam = G.fam;
  if(!fam || fam.sid !== sid){ fam = G.fam = {sid, kind, x:P.x - P.face*38, y:P.y - (kind === 'wisp' ? 90 : 0), cd:.4, t:0, shot:0, face:P.face}; }
  fam.t += dt; fam.shot = Math.max(0, fam.shot - dt); const k = Math.min(1, dt*(kind === 'wisp' ? 6 : 5)), ox = kind === 'wisp' ? 40 : kind === 'clone' ? 48 : 58;
  const px = fam.x; fam.x += (P.x - P.face*ox - fam.x)*k; fam.moving = Math.abs(fam.x - px) > .4;
  fam.y += ((kind === 'wisp' ? P.y - 88 + Math.sin(fam.t*3)*6 : P.y) - fam.y)*Math.min(1, dt*(kind === 'wisp' ? 6 : 14));
  if(fam.moving && fam.shot <= 0) fam.face = fam.x - px > 0 ? 1 : -1;
  fam.cd -= dt;
  if(fam.cd <= 0 && G.mode === 'play'){
    const oy = kind === 'wisp' ? 0 : -30, best = nearestFoe(fam.x, fam.y + oy, 540);
    if(best){ fam.cd = sk.rate; const a = Math.atan2(mobCenterY(best) - (fam.y + oy), best.x - fam.x), pc = sk.pct(b.lvl); fam.face = Math.cos(a) >= 0 ? 1 : -1; fam.shot = .28;
      if(kind === 'clone') shoot({x:fam.x + fam.face*16, y:fam.y + oy, vx:Math.cos(a)*760, vy:Math.sin(a)*760, pct:pc, pierce:2, kind:'star', col:sk.col, range:560});
      else if(kind === 'hound') shoot({x:fam.x + fam.face*26, y:fam.y - 22, vx:Math.cos(a)*620, vy:Math.sin(a)*620, pct:pc, pierce:2, kind:'orb', col:'#ff5a2a', range:560, so:{burn:true}});
      else shoot({x:fam.x, y:fam.y, vx:Math.cos(a)*640, vy:Math.sin(a)*640, pct:pc, pierce:1, kind:'orb', col:sk.col, range:620, small:true});
      sfx('throw'); } else fam.cd = .15;
  }
}
function drawSummonNew(g, t){
  const f = G.fam; if(!f) return; const sk = SK[f.sid], col = sk.col;
  g.save(); g.translate(f.x, f.y);
  if(f.kind === 'clone'){ g.scale(f.face, 1); glow(g, 0, -28, 34, col, .3); g.globalAlpha = .62;
    drawChar(g, {t, pose:f.shot > 0 ? 'attack' : f.moving ? 'walk' : 'stand', ph:1 - f.shot/.28, anim:'throw', wt:'claw', wcol:'#8a7ac8', look:{hair:'#14121f', hs:'bob', skin:'#4a4560', top:'#2a2540', bottom:'#1a1830', shoes:'#2a2540'}, face:'happy'});
    g.globalAlpha = .5; for(let k = 0; k < 3; k++){ const q = (t*.8 + k/3) % 1; g.fillStyle = col; g.beginPath(); g.arc(Math.sin(k*4 + t)*10, -q*60, 2.4*(1 - q) + .8, 0, TAU); g.fill(); } }
  else if(f.kind === 'hound'){ g.scale(f.face, 1); const run = f.moving ? Math.sin(t*16) : 0, bob = f.moving ? -Math.abs(run)*2.4 : Math.sin(t*3)*.8, fl = f.shot > 0 ? 1 : 0;
    glow(g, 0, -20, 40, '#ff5a1a', .35 + fl*.25); g.translate(0, bob);
    for(let k = 0; k < 4; k++){ const lx = (k < 2 ? 11 : -11) + (k%2 ? 4 : -4), sw = f.moving ? Math.sin(t*16 + k*1.6)*4 : 0; fRR(g, lx - 2.6 + sw, -10, 5.4, 11, 2.4, '#2a1418', 1.5); }
    for(let k = 0; k < 7; k++){ const fx = -16 + k*5.2, hh = 10 + 6*Math.abs(Math.sin(t*9 + k*1.3)); poly(g, [fx - 3, -26, fx, -26 - hh, fx + 3, -26], k%2 ? '#ff8a2a' : '#ffd24a', 1.1); }
    fOv(g, 0, -19, 19, 9.6, lgrad(g, 0, -29, 0, -10, '#4a2028', '#22101a'), 1.8);
    { const tl = Math.sin(t*10)*5; g.beginPath(); g.moveTo(-18, -22); g.quadraticCurveTo(-30, -30 + tl, -32, -40 + tl); g.lineWidth = 6; g.strokeStyle = OL; g.lineCap = 'round'; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#ff7a2a'; g.stroke(); }
    fOv(g, 19, -27, 9, 8, lgrad(g, 0, -35, 0, -19, '#5a2a30', '#2a1418'), 1.8); fRR(g, 23, -26, 12, 7 + fl*3, 3, '#3a1a20', 1.6); if(fl){ glow(g, 36, -23, 14, '#ff7a2a', .9); }
    poly(g, [15, -33, 18, -43, 22, -33], '#2a1418', 1.4); poly(g, [20, -33, 25, -42, 26, -32], '#2a1418', 1.4);
    fOv(g, 21, -29, 2.4, 2.4, '#ffe24a', 0); glow(g, 21, -29, 8, '#ffd24a', .8); }
  else { glow(g, 0, 0, 34, col, .55);
    for(let k = 0; k < 3; k++){ const a = t*3.2 + k*2.1; fOv(g, Math.cos(a)*17, Math.sin(a)*7, 2.2, 2.2, '#ffffff', 0); }
    fOv(g, 0, 0, 10, 10, rgrad(g, -3, -3, 1, 12, '#ffffff', col), 1.8); fOv(g, -3.4, -1, 1.5, 2.1, '#2a1a3a', 0); fOv(g, 3.4, -1, 1.5, 2.1, '#2a1a3a', 0); }
  g.restore();
}
FXD.chain = function(g, f, p){
  const pts = f.pts; g.save(); g.globalAlpha = Math.max(0, 1 - p*p); g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); for(let i = 0; i < pts.length - 1; i++){ const a = pts[i], b = pts[i+1], n = 7, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L; if(i === 0) g.moveTo(a.x, a.y);
      for(let k = 1; k <= n; k++){ const q = k/n, j = k === n ? 0 : Math.sin(f.seed*13.7 + i*91 + k*7.3 + Math.floor(p*9)*3.1)*13; g.lineTo(a.x + dx*q + nx*j, a.y + dy*q + ny*j); } } };
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = f.col; g.lineWidth = 9; g.globalAlpha *= .6; path(); g.stroke(); g.globalAlpha = Math.max(0, 1 - p*p); g.strokeStyle = '#ffffff'; g.lineWidth = 3; path(); g.stroke();
  pts.forEach((q, i) => { if(i) glow(g, q.x, q.y, 34*(1 - p*.5), f.col, .7); }); g.restore();
};
