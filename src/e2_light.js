/* ================= LIGHTING + ATMOSPHERE: lantern light, fog, sun, shafts, ambient particles, foreground foliage ================= */
const FXQ = {q:'high', auto:true, acc:0, n:0};          // q: 'high' | 'low'. auto = drop to low if the game runs slowly (unless the player chose)
// ambient colour laid over the world; lights cut holes in it (so lamps, crystals, the player and skills glow)
const AMB = {
  village:{col:'255,128,70',  a:.12},
  meadow: {col:'255,190,120', a:.09},
  grove:  {col:'4,30,42',     a:.40},
  hollow: {col:'4,2,30',      a:.46},
  boss:   {col:'34,4,10',     a:.42}
};
const FOGC = {village:'255,190,160', meadow:'255,255,255', grove:'150,232,212', hollow:'150,130,255', boss:'255,140,110'};
const AMBCFG = {
  village:[['firefly',14,'255,226,130'],['petal',9,'255,170,200']],
  meadow: [['pollen',18,'255,246,170'],['petal',12,'255,186,206'],['butterfly',3,'']],
  grove:  [['firefly',24,'170,255,200'],['leaf',9,'170,232,120']],
  hollow: [['spark',34,'160,200,255'],['mote',18,'190,150,255']],
  boss:   [['ember',40,'255,150,70'],['ash',12,'160,140,140']]
};
const FXLIGHT = {flame:[170,.7,'255,150,70'], meteor:[210,.8,'255,130,60'], trapblast:[200,.8,'255,170,90'], nova:[190,.6,'150,220,255'], blink:[120,.6,'210,150,255'], heal:[120,.4,'130,255,170'], dash:[110,.4,'190,150,255']};
let _lc = null, _lg = null, _bc = null, _bg = null, _lightKey = '', _lights = [], _fogTex = {}, _fgTex = {}, _amb = {key:'', q:'', list:[]};
const _rgbc = {};
function hexRgb(h){ if(!h) return '255,255,255'; if(h[0] !== '#') return h; if(_rgbc[h]) return _rgbc[h]; const n = parseInt(h.slice(1), 16); return _rgbc[h] = ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }

/* ---------- static lights (rebuilt per map) ---------- */
function lightsFor(){
  const out = [], th = G.map.theme;
  G.decor.forEach(d => {
    const s = d.s || 1, rr = (d.seed % 100)/100;
    if(d.k === 'lamp') out.push({x:d.x, y:d.y - 72*s, r:170*s, k:.8, col:'255,205,120', fl:.05, ph:d.x});
    else if(d.k === 'house'){ out.push({x:d.x - 37*s, y:d.y - 60*s, r:80*s, k:.6, col:'255,214,140', fl:.02, ph:d.x}); out.push({x:d.x + 37*s, y:d.y - 60*s, r:80*s, k:.6, col:'255,214,140', fl:.02, ph:d.x + 1}); }
    else if(d.k === 'glowmush') out.push({x:d.x, y:d.y - 22*s, r:125*s, k:.65, col:rr > .5 ? '120,255,212' : '200,140,255', fl:.08, ph:d.x});
    else if(d.k === 'crystal') out.push({x:d.x, y:d.y - 26*s, r:160*s, k:.75, col:rr > .5 ? '140,120,255' : '90,225,240', fl:.06, ph:d.x});
    else if(d.k === 'rune') out.push({x:d.x, y:d.y - 30*s, r:140*s, k:.65, col:'255,110,70', fl:.12, ph:d.x});
    else if(d.k === 'fountain') out.push({x:d.x, y:d.y - 30, r:130, k:.5, col:'150,220,255', fl:.03, ph:d.x});
  });
  G.portals.forEach(p => out.push({x:p.x, y:p.y - 36, r:160, k:.85, col:th === 'boss' ? '255,110,80' : '120,225,255', fl:.04, ph:p.x}));
  G.npcs.forEach(n => out.push({x:n.x, y:n.y - 40, r:100, k:.45, col:'255,230,170', fl:0, ph:0}));
  return out;
}

/* ---------- light overlay + coloured glows (drawn over the world, in screen space) ---------- */
function renderLight(g, t){
  const M = G.map; if(!M) return; const A = AMB[M.theme]; if(!A) return;
  const cam = G.cam, hi = FXQ.q === 'high', P = G.P;
  if(_lightKey !== G.mapId){ _lightKey = G.mapId; _lights = lightsFor(); }
  // auto-quality: if the game stays slow, drop to Low once
  if(FXQ.auto && G.mode === 'play' && hi){ FXQ.acc += G.dt || 0; if(++FXQ.n >= 200){ if(FXQ.acc/FXQ.n > .034){ FXQ.q = 'low'; initAmb(); try{ logMsg('Effects set to Low for smoother play (change it in Menu).', '#ffd890'); }catch(e){} } FXQ.acc = 0; FXQ.n = 0; } }
  const dyn = [];
  if(P && !P.dead && G.mode !== 'title') dyn.push({x:P.x, y:P.y - 40, r:160, k:.6, col:'255,236,200', fl:0, ph:0});
  for(const m of G.mobs){ if(m.dying > 0) continue; if(m.id === 'ember') dyn.push({x:m.x, y:m.y, r:105, k:.65, col:'255,150,70', fl:.1, ph:m.t}); else if(m.def.kind === 'boss') dyn.push({x:m.x, y:m.y - 100, r:270, k:.5, col:'255,120,70', fl:.05, ph:0}); }
  for(const f of G.fx){ const L = FXLIGHT[f.type]; if(L && f.t < f.dur) dyn.push({x:f.x, y:f.y - 30, r:L[0], k:L[1]*(1 - f.t/f.dur), col:f.col ? hexRgb(f.col) : L[2], fl:0, ph:0, bl:.45}); }
  for(const p of G.projs){ if(p.kind === 'orb' || p.kind === 'hawk' || p.kind === 'wave') dyn.push({x:p.x, y:p.y, r:p.kind === 'wave' ? 130 : 80, k:.5, col:hexRgb(p.col), fl:0, ph:0}); }
  const all = _lights.concat(dyn);
  const vis = L => { const r = L.r*1.1; return L.x > cam.x - r && L.x < cam.x + VW + r && L.y > cam.y - r && L.y < cam.y + VH + r; };
  if(hi){
    const S = .34, W = Math.ceil(VW*S), H = Math.ceil(VH*S);
    if(!_lc){ _lc = document.createElement('canvas'); _lg = _lc.getContext('2d'); }
    if(_lc.width !== W){ _lc.width = W; _lc.height = H; }
    const lg = _lg; lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H);
    lg.fillStyle = 'rgba(' + A.col + ',' + A.a + ')'; lg.fillRect(0, 0, W, H);
    lg.globalCompositeOperation = 'destination-out';
    for(const L of all){ if(!vis(L)) continue; const r = L.r*(1 + (L.fl || 0)*Math.sin(t*7 + (L.ph || 0))), sx = (L.x - cam.x)*S, sy = (L.y - cam.y)*S, rr = r*S;
      const gr = lg.createRadialGradient(sx, sy, 0, sx, sy, rr); gr.addColorStop(0, 'rgba(0,0,0,' + L.k + ')'); gr.addColorStop(.55, 'rgba(0,0,0,' + (L.k*.45).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = gr; lg.fillRect(sx - rr, sy - rr, rr*2, rr*2); }
    lg.globalCompositeOperation = 'source-over';
    const vg = lg.createRadialGradient(W/2, H/2, H*.5, W/2, H/2, W*.62); vg.addColorStop(0, 'rgba(' + A.col + ',0)'); vg.addColorStop(1, 'rgba(' + A.col + ',' + Math.min(.5, A.a*.9 + .12).toFixed(2) + ')'); lg.fillStyle = vg; lg.fillRect(0, 0, W, H);
    g.drawImage(_lc, 0, 0, VW, VH);
  }
  // warm/cool colour bloom of each light (high: batched on a half-size canvas, then added in one pass)
  if(hi){
    const S = .34, W = Math.ceil(VW*S), H = Math.ceil(VH*S);
    if(!_bc){ _bc = document.createElement('canvas'); _bg = _bc.getContext('2d'); }
    if(_bc.width !== W){ _bc.width = W; _bc.height = H; }
    const bg = _bg; bg.globalCompositeOperation = 'source-over'; bg.clearRect(0, 0, W, H); bg.globalCompositeOperation = 'lighter';
    for(const L of all){ if(!vis(L)) continue; const r = L.r*.5*(1 + (L.fl || 0)*Math.sin(t*7 + (L.ph || 0)))*S, sx = (L.x - cam.x)*S, sy = (L.y - cam.y)*S;
      const gr = bg.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, 'rgba(' + L.col + ',' + (.2*L.k*(L.bl == null ? 1 : L.bl)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + L.col + ',0)'); bg.fillStyle = gr; bg.fillRect(sx - r, sy - r, r*2, r*2); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(_bc, 0, 0, VW, VH); g.restore();
  } else {
    g.save(); g.globalCompositeOperation = 'lighter';
    for(const L of _lights){ if(!vis(L) || (L.k < .6 && !L.fl)) continue; const r = L.r*.5, sx = L.x - cam.x, sy = L.y - cam.y;
      const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, 'rgba(' + L.col + ',' + (.2*L.k).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + L.col + ',0)'); g.fillStyle = gr; g.fillRect(sx - r, sy - r, r*2, r*2); }
    g.restore();
  }
}

/* ---------- sun, light shafts, fog ---------- */
function drawSun(g, t){
  const th = G.map.theme; if(th !== 'village' && th !== 'meadow') return; const cam = G.cam;
  const x = (th === 'village' ? VW*.72 : VW*.86) - cam.x*.02, y = (th === 'village' ? VH*.5 : 70) - cam.y*.03, R = th === 'village' ? 60 : 60;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, R*1.9); gr.addColorStop(0, th === 'village' ? 'rgba(255,206,140,.3)' : 'rgba(255,248,200,.35)'); gr.addColorStop(.3, th === 'village' ? 'rgba(255,160,100,.1)' : 'rgba(255,240,180,.1)'); gr.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = gr; g.fillRect(x - R*1.9, y - R*1.9, R*3.8, R*3.8);
  g.restore(); g.save(); g.fillStyle = th === 'village' ? 'rgba(255,236,190,.92)' : 'rgba(255,252,225,.9)'; g.beginPath(); g.arc(x, y, th === 'village' ? 20 : 17, 0, TAU); g.fill(); g.restore();
}
function drawShafts(g, t){
  const th = G.map.theme, cfg = {village:['255,214,150', 4, .035], meadow:['255,250,205', 5, .045], grove:['255,255,190', 5, .05]}[th]; if(!cfg || FXQ.q !== 'high') return;
  const cam = G.cam; g.save(); g.globalCompositeOperation = 'lighter';
  for(let i = 0; i < cfg[1]; i++){ const x = ((i*260 + 60 - cam.x*.2) % (VW + 260)) - 80, a = cfg[2]*(.55 + .45*Math.sin(t*.6 + i*1.3)), w = 60 + (i%3)*26;
    const gr = g.createLinearGradient(x, 0, x + 200, VH); gr.addColorStop(0, 'rgba(' + cfg[0] + ',' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + cfg[0] + ',0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 230, VH); g.lineTo(x + 90, VH); g.fill(); }
  g.restore();
}
function fogTex(th){
  if(_fogTex[th]) return _fogTex[th];
  const W = 1024, H = 150, c = mkc(W, H), g = c.getContext('2d'), r = rng(th.length*29 + 5), col = FOGC[th];
  for(let i = 0; i < 10; i++){ const x = i*W/10 + r()*40, y = 45 + r()*70, rx = 90 + r()*110, ry = 18 + r()*24;
    for(const dx of [0, -W, W]){ const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rx); gr.addColorStop(0, 'rgba(' + col + ',.55)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.save(); g.translate(x + dx, y); g.scale(1, ry/rx); g.translate(-(x + dx), -y); g.fillStyle = gr; g.fillRect(x + dx - rx, y - rx, rx*2, rx*2); g.restore(); } }
  return _fogTex[th] = c;
}
function drawFog(g, t, idx){
  const M = G.map, cam = G.cam, tex = fogTex(M.theme), f = idx === 0 ? .1 : .3, sp = idx === 0 ? 7 : 12;
  const by = (M.H - VH - cam.y)*f*.55, y = VH - 420 + by*.9 + 40 + (idx === 0 ? 150 : 205) - 70;
  const x = -(((cam.x*f*1.6 + t*sp) % 1024) + 1024) % 1024;
  g.save(); g.globalAlpha = (idx === 0 ? .55 : .45)*({village:.6, meadow:.7, grove:1, hollow:.7, boss:.45}[M.theme] || 1); g.drawImage(tex, x, y); g.drawImage(tex, x + 1024, y); g.restore();
}

/* ---------- ambient particles ---------- */
function initAmb(){
  _amb.key = G.mapId; _amb.q = FXQ.q; _amb.list = [];
  const cfg = AMBCFG[G.map.theme] || [], mul = FXQ.q === 'high' ? 1 : .4;
  cfg.forEach(([k, n, col]) => { if(FXQ.q !== 'high' && (k === 'butterfly' || k === 'ash')) return;
    for(let i = 0; i < Math.ceil(n*mul); i++) _amb.list.push({k, col, x:Math.random()*VW, y:(k === 'firefly' ? .3 + Math.random()*.6 : Math.random())*VH, ph:Math.random()*6.28, sz:.8 + Math.random()*.9, par:.12 + Math.random()*.5}); });
}
function drawAmbient(g, t){
  if(_amb.key !== G.mapId || _amb.q !== FXQ.q) initAmb();
  const dt = Math.min(.05, G.dt || .016), cam = G.cam, M = G.map;
  g.save();
  for(const p of _amb.list){
    // motion (screen space, then shifted by camera parallax)
    if(p.k === 'petal' || p.k === 'leaf'){ p.y += (20 + p.sz*12)*dt; p.x += (Math.sin(t*.9 + p.ph)*20 + 16)*dt; if(p.y > VH + 12){ p.y = -12; p.x = Math.random()*VW; } }
    else if(p.k === 'pollen'){ p.y -= 5*dt; p.x += Math.sin(t*.5 + p.ph)*6*dt; if(p.y < -8){ p.y = VH + 8; p.x = Math.random()*VW; } }
    else if(p.k === 'ember'){ p.y -= (34 + p.sz*24)*dt; p.x += Math.sin(t*1.3 + p.ph)*14*dt; if(p.y < -10){ p.y = VH + 10; p.x = Math.random()*VW; } }
    else if(p.k === 'ash'){ p.y += (12 + p.sz*8)*dt; p.x += (Math.sin(t*.7 + p.ph)*10 - 6)*dt; if(p.y > VH + 10){ p.y = -10; p.x = Math.random()*VW; } }
    else if(p.k === 'firefly' || p.k === 'mote'){ p.x += Math.sin(t*.4 + p.ph)*9*dt; p.y += Math.cos(t*.55 + p.ph*1.3)*7*dt; }
    else if(p.k === 'butterfly'){ p.x += (30 + Math.cos(t*.5 + p.ph)*24)*dt; p.y += Math.sin(t*.9 + p.ph)*16*dt; if(p.x > VW + 80) p.x = -80; p.y = clamp(p.y, VH*.2, VH*.8); }
    let x = ((p.x - cam.x*p.par) % (VW + 80) + (VW + 80)) % (VW + 80) - 40, y = p.y;
    if(p.k === 'firefly'){ const a = .25 + .75*Math.max(0, Math.sin(t*1.5 + p.ph)); g.globalCompositeOperation = 'lighter'; const r = 7.5*p.sz; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + p.col + ',' + (a*.85).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(' + p.col + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); g.fillStyle = 'rgba(255,255,230,' + a.toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); }
    else if(p.k === 'mote'){ g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + p.col + ',' + (.25 + .25*Math.sin(t*1.2 + p.ph)).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 2 + p.sz, 0, TAU); g.fill(); }
    else if(p.k === 'spark'){ const a = Math.pow(Math.max(0, Math.sin(t*1.8 + p.ph)), 3); if(a < .03) continue; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + p.col + ',' + a.toFixed(2) + ')'; const s = 2.5 + p.sz*2.2; g.beginPath(); g.moveTo(x, y - s*1.8); g.lineTo(x + s*.35, y - s*.35); g.lineTo(x + s*1.8, y); g.lineTo(x + s*.35, y + s*.35); g.lineTo(x, y + s*1.8); g.lineTo(x - s*.35, y + s*.35); g.lineTo(x - s*1.8, y); g.lineTo(x - s*.35, y - s*.35); g.closePath(); g.fill(); }
    else if(p.k === 'ember'){ const a = clamp(y/VH*1.4, 0, 1)*(.55 + .45*Math.sin(t*5 + p.ph)); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + p.col + ',' + a.toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 1.4 + p.sz, 0, TAU); g.fill(); }
    else if(p.k === 'pollen'){ g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + p.col + ',' + (.3 + .3*Math.sin(t*1.7 + p.ph)).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 1.6 + p.sz*.8, 0, TAU); g.fill(); }
    else if(p.k === 'ash'){ g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(' + p.col + ',.45)'; g.beginPath(); g.arc(x, y, 1.2 + p.sz*.8, 0, TAU); g.fill(); }
    else if(p.k === 'petal' || p.k === 'leaf'){ g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y); g.rotate(t*1.4 + p.ph); g.scale(1, .55 + .45*Math.sin(t*3 + p.ph)); g.fillStyle = 'rgba(' + p.col + ',.9)'; g.beginPath(); g.ellipse(0, 0, p.k === 'leaf' ? 6.5*p.sz : 4.4*p.sz, p.k === 'leaf' ? 3.2*p.sz : 2.6*p.sz, 0, 0, TAU); g.fill(); g.restore(); }
    else if(p.k === 'butterfly'){ const fl = Math.abs(Math.sin(t*13 + p.ph)), cols = ['255,170,60', '120,190,255', '255,255,255']; g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y); g.fillStyle = 'rgba(' + cols[Math.floor(p.ph*3)%3] + ',.95)'; g.strokeStyle = 'rgba(60,30,20,.7)'; g.lineWidth = 1; for(const sgn of [-1, 1]){ g.beginPath(); g.ellipse(sgn*4*fl, -2, 4.6*fl + .6, 5.2, sgn*.5, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = 'rgba(40,20,20,.9)'; g.fillRect(-.8, -4, 1.6, 8); g.restore(); }
  }
  g.restore();
}

/* ---------- foreground foliage (hangs from the top edge, moves faster than the world) ---------- */
function fgTex(th){
  if(_fgTex[th]) return _fgTex[th];
  const W = 1400, H = 130, c = mkc(W, H), g = c.getContext('2d'), r = rng(th.length*71 + 13);
  const base = {village:'#17462c', meadow:'#14502a', grove:'#0a2c24', hollow:'#120c34', boss:'#26090f'}[th], lt = {village:'#2a7a44', meadow:'#2a8a3e', grove:'#16584a', hollow:'#4a3a9a', boss:'#5a1c24'}[th];
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = base; g.beginPath(); g.moveTo(0, 0); for(let x = 0; x <= W; x += 10){ g.lineTo(x, 10 + 5*Math.sin(x/W*TAU*7) + 3*Math.sin(x/W*TAU*19)); } g.lineTo(W, 0); g.closePath(); g.fill();
  for(let x = 24; x < W - 24; x += 38 + r()*64){
    const len = 30 + r()*80, sw = (r() - .5)*34;
    if(th === 'hollow'){ g.fillStyle = base; g.beginPath(); g.moveTo(x - 10, 4); g.lineTo(x + sw*.2, len); g.lineTo(x + 10, 4); g.closePath(); g.fill(); g.strokeStyle = lt; g.globalAlpha = .6; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 10, 4); g.lineTo(x + sw*.2, len); g.stroke(); g.globalAlpha = 1; }
    else if(th === 'boss'){ g.strokeStyle = base; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 4); g.quadraticCurveTo(x + sw, len*.5, x + sw*1.4, len); g.stroke(); g.lineWidth = 2.6; for(let k = 1; k <= 3; k++){ const q = k/4, px = x + sw*1.4*q*q + sw*q*(1 - q)*.6, py = 4 + (len - 4)*q; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (k%2 ? 12 : -12), py + 10); g.stroke(); } }
    else { g.strokeStyle = base; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, 4); g.quadraticCurveTo(x + sw, len*.55, x + sw*.7, len); g.stroke();
      const n = 3 + Math.floor(len/22); for(let k = 1; k <= n; k++){ const q = k/(n + .5), px = x + sw*q*q*.7 + sw*q*(1 - q)*.9, py = 4 + (len - 4)*q, s = 8 + r()*7, side = k%2 ? 1 : -1; g.fillStyle = r() < .3 ? lt : base; g.beginPath(); g.ellipse(px + side*s*.7, py, s, s*.46, side*.7, 0, TAU); g.fill(); } }
  }
  return _fgTex[th] = c;
}
function drawForeground(g, t){
  if(FXQ.q !== 'high' || !G.map) return; const th = G.map.theme, tex = fgTex(th), cam = G.cam, W = 1400;
  const x0 = -(((cam.x*1.45) % W) + W) % W + Math.sin(t*.5)*3, y = Math.sin(t*.8)*2.5 - 6 - cam.y*.04;
  g.save(); g.globalAlpha = .96; g.drawImage(tex, x0, y); g.drawImage(tex, x0 + W, y); g.restore();
}
