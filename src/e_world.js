/* ================= WORLD: state, maps, physics helpers, world rendering ================= */
const G = {mode:'title', t:0, dt:0, map:null, mapId:null, P:null, mobs:[], drops:[], projs:[], zones:[], fam:null, mprojs:[], fx:[], dmgs:[], sched:[], hazards:[], cam:{x:0,y:0,tx:0,ty:0}, keys:{}, edge:{}, bg:null, decor:[], npcs:[], portals:[], plats:[], ropes:[], slots:[], boss:null, shake:0,
  log:[], uiOpen:null, near:null, kills:0, startT:0, autoAP:true, banner:null, fade:0, saveT:0};
const BGCACHE = {};

function buildMap(id){
  const M = MAPS[id];
  G.map = M; G.mapId = id;
  G.plats = M.plats.map((p,i) => ({x1:p[0], x2:p[1], y:p[2], type:p[3] || 'l', i}));
  G.ropes = M.ropes.map(r => ({x:r[0], y1:r[1], y2:r[2]}));
  G.portals = M.portals.map(p => Object.assign({}, p));
  if(!BGCACHE[id]) BGCACHE[id] = paintBgLayers(M.theme, M.W);
  G.bg = BGCACHE[id];
  G.mobs = []; G.drops = []; G.projs = []; G.zones = []; G.fam = null; G.mprojs = []; G.fx = []; G.dmgs = []; G.sched = []; G.hazards = []; G.boss = null; G.slots = [];
  // npcs
  G.npcs = (M.npcs || []).map(([nid,x]) => ({def:NPCS[nid], id:nid, x, y:M.plats[0][2], t:Math.random()*5}));
  // decor
  G.decor = genDecor(M);
  // mob spawn slots
  const r = rng(id.length*977 + 5);
  (M.mobs || []).forEach(([mid, pi, n, fx]) => {
    const pl = G.plats[pi], def = MOBS[mid], span = pl.x2 - pl.x1 - 160;
    for(let i = 0; i < n; i++){
      let x = fx != null ? fx : pl.x1 + 80 + span*((i + .5 + (r()-.5)*.5)/n);
      const flyer = def.kind === 'flyer';
      const slot = {mob:mid, plat:pl, x, y:flyer ? pl.y - 100 - r()*50 : pl.y, timer:0, m:null, rate:def.kind === 'dummy' ? 1 : 9 + r()*6, flyer};
      G.slots.push(slot); spawnFromSlot(slot, true);
    }
  });
  if(M.boss){ const slot = {mob:'boss', plat:G.plats[0], x:M.boss.x, y:G.plats[0].y, timer:0, m:null, rate:150, boss:true}; G.slots.push(slot); spawnFromSlot(slot, true); }
}
function genDecor(M){
  const T = THEMES[M.theme], out = [], r = rng(M.id.length*131+9);
  if(M.id === 'village'){
    [[480,'house',1,0],[900,'house',1,.5],[1330,'house',1,.9],[1100,'fountain',1,0],[1750,'house',1,.2],[200,'tree',1.3,.3],[2090,'tree',1.2,.7],[320,'lamp',1,0],[700,'lamp',1,0],[1130,'lamp',1,0],[1540,'lamp',1,0],[1990,'lamp',1,0],[640,'fence',1,0],[2040,'sign',1,0],[60,'bush',1.2,.1],[1620,'flower',1,0],[260,'flower',1,0],[760,'flower',1,0]].forEach(d => out.push({k:d[1],x:d[0],y:600,s:d[2],seed:Math.floor(d[3]*100)}));
    [[420,490],[560,490],[1620,490],[1830,490]].forEach(d => out.push({k:r() < .5 ? 'flower' : 'bush',x:d[0],y:d[1],s:1,seed:7}));
    return out.sort((a,b) => (a.k === 'house' ? -1 : 0) - (b.k === 'house' ? -1 : 0));
  }
  G.plats.forEach(p => {
    const solid = p.type === 'g';
    for(let x = p.x1 + 40; x < p.x2 - 30; x += 70 + r()*(solid ? 150 : 110)){
      if(G.ropes.some(rp => Math.abs(rp.x - x) < 36 && Math.abs(rp.y1 - p.y) < 6)) continue;
      if(G.portals.some(pt => Math.abs(pt.x - x) < 80 && Math.abs(pt.y - p.y) < 6)) continue;
      const k = T.deco[Math.floor(r()*T.deco.length)];
      out.push({k, x:x + r()*20, y:p.y, s:.85 + r()*.45, seed:Math.floor(r()*100)});
    }
  });
  return out;
}
function floorAt(x, y, below){ // highest platform top at/below y (or any) under x
  let best = null; for(const p of G.plats){ if(x >= p.x1 - 4 && x <= p.x2 + 4 && p.y >= (below ? y - 2 : -1e9)){ if(!best || p.y < best.y) best = p; } } return best;
}
function platUnder(x, y){ let best = null; for(const p of G.plats){ if(x >= p.x1 && x <= p.x2 && p.y >= y - 4){ if(!best || p.y < best.y) best = p; } } return best; }

/* ---------- camera ---------- */
function camUpdate(dt, snap){
  const P = G.P, M = G.map; if(!P) return;
  const tx = clamp(P.x - VW/2, 0, M.W - VW), ty = clamp(P.y - VH*.64, 0, Math.max(0, M.H - VH));
  if(snap){ G.cam.x = tx; G.cam.y = ty; return; }
  const k = 1 - Math.exp(-dt*7);
  G.cam.x += (tx - G.cam.x)*k; G.cam.y += (ty - G.cam.y)*Math.min(1, k*.9);
}

/* ---------- rendering of static world ---------- */
function drawBackdrop(g, t){
  const M = G.map, cam = G.cam, hi = FXQ.q === 'high';
  drawSky(g, M.theme, t);
  drawSun(g, t);
  if(M.theme === 'village' || M.theme === 'meadow'){
    for(let i = 0; i < 6; i++){ const sp = 6 + i*2.2, x = ((i*260 + t*sp - cam.x*.05) % (VW+300)) - 150; cloud(g, x, 60 + (i%3)*52 - cam.y*.04, .9 + (i%3)*.25, M.theme === 'village' ? .6 : .75); }
  }
  G.bg.forEach((l, i) => {
    const x = -cam.x*l.f, by = (M.H - VH - cam.y)*l.f*.55;
    if(l.top) g.drawImage(l.c, x, -cam.y*.05 - 8);
    else g.drawImage(l.c, x, VH - l.c.height + by*.9 + 40);
    if(hi && !l.top && i < 2) drawFog(g, G.t, i);
  });
  drawShafts(g, t);
}
function drawRope(g, rp, t){
  g.save(); g.lineCap = 'round'; const sw = Math.sin(t*1.6 + rp.x)*1.2;
  g.strokeStyle = OL; g.lineWidth = 6.4; g.beginPath(); g.moveTo(rp.x,rp.y1-14); g.quadraticCurveTo(rp.x+sw,(rp.y1+rp.y2)/2,rp.x,rp.y2); g.stroke();
  g.strokeStyle = '#d8a458'; g.lineWidth = 3.6; g.stroke();
  g.strokeStyle = '#9a6a30'; g.lineWidth = 1.6; g.setLineDash([3,7]); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c8944a'; for(let y = rp.y1; y < rp.y2; y += 28){ g.beginPath(); g.arc(rp.x+sw*Math.sin((y-rp.y1)/(rp.y2-rp.y1+1)*PI),y,3.2,0,TAU); g.fill(); g.lineWidth = 1.2; g.strokeStyle = OL; g.stroke(); }
  g.restore();
}
function drawPortal(g, p, t){
  g.save(); g.translate(p.x, p.y);
  if(!p.to && p.id === 'west' && G.mapId === 'village'){ g.restore(); return; }
  const th = THEMES[G.map.theme], col = G.map.theme === 'boss' ? '#ff6a4a' : '#7ae0ff';
  glow(g,0,-36,60,col,.5);
  for(let i = 0; i < 3; i++){ g.save(); g.translate(0,-36); g.scale(1,1.55); g.rotate(t*(1.4+i*.5)*(i%2 ? -1 : 1)); g.strokeStyle = i === 1 ? '#ffffff' : col; g.globalAlpha = .85 - i*.18; g.lineWidth = 3.4 - i*.8; g.beginPath(); g.arc(0,0,13+i*4,0,TAU*.75); g.stroke(); g.restore(); }
  g.globalCompositeOperation = 'lighter'; for(let i = 0; i < 6; i++){ const a = t*2 + i*1.05, r = 6 + (i*7 + t*20) % 22; g.fillStyle = 'rgba(200,245,255,.8)'; g.beginPath(); g.arc(Math.cos(a)*r*.8,-36 + Math.sin(a)*r*1.2,1.8,0,TAU); g.fill(); }
  g.restore();
}
function nameTag(g, text, x, y, col){
  g.save(); g.font = '800 11.5px Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 12; g.fillStyle = 'rgba(18,10,36,.72)'; rrect(g,x-w/2,y-8,w,16,6); g.fill();
  g.fillStyle = col || '#ffffff'; g.fillText(text,x,y+.5); g.restore();
}
function drawNpcWorld(g, n, t){
  g.save(); g.translate(n.x, n.y); shadow(g,36);
  const look = {hair:n.def.look.hair, hs:n.def.look.hs, skin:n.def.look.skin, top:n.def.look.top, bottom:n.def.look.bottom, shoes:'#6a4a3a'};
  const wtn = {fern:'staff', rowan:'sword', wren:'bow', gus:'stick'}[n.id] || null;
  const flip = G.P && G.P.x < n.x ? -1 : 1; g.scale(flip,1);
  drawChar(g,{t:t+n.t, pose:'stand', look, extra:n.def.extra, wt:wtn, wcol:wtn === 'staff' ? '#ffd86a' : '#b5c0cc', capeCol:'#c2394a', hat:null, face:'happy'});
  g.restore();
  nameTag(g, n.def.name, n.x, n.y + 14, '#ffe9a0');
  const st = npcMarker(n.id);
  if(st){ g.save(); g.translate(n.x, n.y - 82); drawBulb(g, t, st); g.restore(); }
  else if(G.near && G.near.npc === n){ g.save(); g.translate(n.x, n.y - 80); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '800 12px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('↑ Talk', 0, -Math.sin(t*5)*2); g.restore(); }
}
function renderWorld(g, t){
  const cam = G.cam, M = G.map, vx0 = cam.x, vx1 = cam.x + VW;
  drawBackdrop(g, t);
  g.save(); g.translate(-Math.round(cam.x*4)/4 + (G.shake ? (Math.random()-.5)*G.shake : 0), -Math.round(cam.y*4)/4 + (G.shake ? (Math.random()-.5)*G.shake : 0));
  const key = M.theme;
  // far-back decor (houses first)
  G.decor.forEach(d => { if(d.x > vx0 - 140 && d.x < vx1 + 140 && (d.k === 'house' || d.k === 'tree' || d.k === 'pine' || d.k === 'deadtree')){ g.save(); g.translate(d.x,d.y); drawDecor(g,d.k,d.s,d.seed,t); g.restore(); } });
  G.ropes.forEach(rp => { if(rp.x > vx0 - 20 && rp.x < vx1 + 20) drawRope(g, rp, t); });
  G.plats.forEach(p => { if(p.x2 > vx0 - 40 && p.x1 < vx1 + 40) drawPlatform(g, p, key, vx0, vx1); });
  G.decor.forEach(d => { if(d.x > vx0 - 140 && d.x < vx1 + 140 && !(d.k === 'house' || d.k === 'tree' || d.k === 'pine' || d.k === 'deadtree')){ g.save(); g.translate(d.x,d.y); drawDecor(g,d.k,d.s,d.seed,t); g.restore(); } });
  G.portals.forEach(p => { if(p.x > vx0 - 80 && p.x < vx1 + 80){ drawPortal(g, p, t); if(p.label && G.near && G.near.portal === p){ g.save(); g.fillStyle = 'rgba(255,255,255,.95)'; g.font = '800 12px Nunito, sans-serif'; g.textAlign = 'center'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.strokeText('↑ ' + p.label, p.x, p.y - 84); g.fillText('↑ ' + p.label, p.x, p.y - 84); g.restore(); } } });
  G.npcs.forEach(n => { if(n.x > vx0 - 100 && n.x < vx1 + 100) drawNpcWorld(g, n, t); });
  drawDrops(g, t);
  drawMobs(g, t);
  drawPlayer(g, t);
  drawProjs(g, t);
  drawFx(g, t);
  drawDmgs(g, t);
  g.restore();
  renderLight(g, t); drawAmbient(g, t); drawForeground(g, t);
}
