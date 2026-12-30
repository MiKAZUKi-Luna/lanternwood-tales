/* ================= ART 3: backgrounds, platforms, decor ================= */
function mkc(w,h){ const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
function rng(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const THEMES = {
  village:{sky:['#5a9ee8','#ffd8a8'], far:'#a6dcc4', mid:'#78c882', near:'#4eb060', grass:['#7ee05e','#4cb04a','#a6f078'], dirt:['#b87c46','#8c5c32','#6a4424'], deco:['tree','house','lamp','bush','flower','fence']},
  meadow:{sky:['#5ebeff','#dcf6ff'], far:'#a8dcc8', mid:'#7ccc78', near:'#52b25a', grass:['#82e460','#4eb44a','#aaf47a'], dirt:['#b87c46','#8c5c32','#6a4424'], deco:['tree','bush','flower','tuft','mush','sign']},
  grove:{sky:['#1f5260','#7ccaa0'], far:'#2e7a62', mid:'#1f5e4c', near:'#144a3a', grass:['#4cc070','#2c9058','#78e08a'], dirt:['#6e4c32','#4c3422','#382416'], deco:['pine','bush','glowmush','fern','tuft','log']},
  hollow:{sky:['#150f30','#40337a'], far:'#2a2860', mid:'#363074', near:'#241e58', grass:['#86ecd8','#3aa8b8','#b8fff0'], dirt:['#4c4880','#343062','#262250'], deco:['crystal','stalag','glowmush','rock','crystal','tuft']},
  boss:{sky:['#2c1020','#b05a3c'], far:'#5c2a30', mid:'#481e28', near:'#321620', grass:['#bca644','#8e7c2c','#e0cc68'], dirt:['#5e3434','#432424','#321a1a'], deco:['deadtree','rune','rock','bone','tuft','deadtree']}
};

function hillPath(g,w,base,amp,freq,seed,fill){
  const r = rng(seed), ph = [r()*6,r()*6,r()*6]; g.beginPath(); g.moveTo(0,base+400);
  for(let x = 0; x <= w+10; x += 8){ const y = base - amp*(.5+.32*Math.sin(x*freq+ph[0])+.2*Math.sin(x*freq*2.3+ph[1])+.1*Math.sin(x*freq*5+ph[2])); g.lineTo(x,y); }
  g.lineTo(w+10,base+400); g.closePath(); g.fillStyle = fill; g.fill();
}
function paintBgLayers(key, mapW){
  const T = THEMES[key], layers = [], LH = 420;
  const mk = (f, fn, opt) => { const w = mapW*f + VW + 120, c = mkc(w,LH), g = c.getContext('2d'); fn(g,w,LH); layers.push(Object.assign({c,f}, opt || {})); };
  // far
  mk(.1, (g,w,h) => {
    if(key === 'hollow'){ const r = rng(5); for(let i = 0; i < 90; i++){ g.fillStyle = 'rgba(200,220,255,'+(.3+r()*.5)+')'; g.fillRect(r()*w,r()*(h-120),1.6,1.6); } }
    if(key === 'boss'){ const gr = g.createRadialGradient(w*.5,120,10,w*.5,120,170); gr.addColorStop(0,'rgba(255,200,140,.95)'); gr.addColorStop(.35,'rgba(255,120,80,.35)'); gr.addColorStop(1,'rgba(255,100,60,0)'); g.fillStyle = gr; g.fillRect(0,0,w,h); }
    const gr2 = g.createLinearGradient(0,150,0,h); gr2.addColorStop(0,lit(T.far,.18)); gr2.addColorStop(1,T.far);
    hillPath(g,w,300,150,.006,11,gr2);
    if(key === 'meadow' || key === 'village'){ g.fillStyle = 'rgba(255,255,255,.55)'; for(let x = 90; x < w; x += 640){ g.beginPath(); g.moveTo(x-90,300); g.lineTo(x,150); g.lineTo(x+90,300); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(x-22,185); g.lineTo(x,150); g.lineTo(x+22,185); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; } }
  });
  // mid
  mk(.3, (g,w,h) => {
    const r = rng(key.length*17);
    const gr = g.createLinearGradient(0,210,0,h); gr.addColorStop(0,lit(T.mid,.12)); gr.addColorStop(1,T.mid);
    hillPath(g,w,330,100,.01,23,gr);
    for(let x = 20; x < w; x += 40 + r()*60){
      const hh = 50 + r()*60, by = 322 + r()*30;
      if(key === 'grove'){ g.fillStyle = drk(T.mid,.15+r()*.1); g.beginPath(); g.moveTo(x,by-hh*1.4); g.lineTo(x-24,by); g.lineTo(x+24,by); g.fill(); g.beginPath(); g.moveTo(x,by-hh*1.7); g.lineTo(x-18,by-hh*.6); g.lineTo(x+18,by-hh*.6); g.fill(); }
      else if(key === 'hollow'){ const col = r() < .5 ? '#6a5ae0' : '#5ad0e0'; glow(g,x,by-hh*.5,40,col,.35); g.fillStyle = lit(col,.1); g.globalAlpha = .75; g.beginPath(); g.moveTo(x-9,by); g.lineTo(x-5,by-hh); g.lineTo(x+1,by-hh*1.25); g.lineTo(x+8,by-hh*.8); g.lineTo(x+11,by); g.fill(); g.globalAlpha = 1; }
      else if(key === 'boss'){ g.strokeStyle = drk(T.mid,.2); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x,by); g.quadraticCurveTo(x+r()*30-15,by-hh*.6,x+r()*50-25,by-hh*1.3); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(x+4,by-hh*.7); g.lineTo(x+r()*40-8,by-hh); g.stroke(); }
      else if(key === 'village'){ if(r() < .5){ g.fillStyle = drk(T.mid,.1); g.fillRect(x-18,by-36,36,36); g.fillStyle = ['#d8705a','#5a8ad8','#e0b84a'][Math.floor(r()*3)]; g.beginPath(); g.moveTo(x-24,by-34); g.lineTo(x,by-62); g.lineTo(x+24,by-34); g.fill(); } else { g.fillStyle = drk(T.mid,.12); ov(g,x,by-hh*.8,22,hh*.6); g.fill(); g.fillRect(x-4,by-hh*.3,8,hh*.3); } }
      else { g.fillStyle = drk(T.mid,.12+r()*.1); g.fillRect(x-4,by-hh*.5,8,hh*.5); ov(g,x,by-hh*.75,24,hh*.52); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; ov(g,x-6,by-hh*.9,10,hh*.2); g.fill(); }
    }
  });
  // near
  mk(.55, (g,w,h) => {
    const r = rng(key.length*31+3);
    const gr = g.createLinearGradient(0,280,0,h); gr.addColorStop(0,lit(T.near,.1)); gr.addColorStop(1,drk(T.near,.1));
    hillPath(g,w,365,70,.014,41,gr);
    for(let x = 10; x < w; x += 24 + r()*40){
      const by = 372 + r()*20, hh = 14 + r()*20;
      if(key === 'hollow'){ glow(g,x,by-6,26,r()<.5?'#7a6aff':'#5aeaff',.3); g.fillStyle = r()<.5?'#8a7aff':'#6aeaf0'; g.globalAlpha = .8; g.beginPath(); g.moveTo(x-5,by); g.lineTo(x,by-hh); g.lineTo(x+6,by); g.fill(); g.globalAlpha = 1; }
      else if(key === 'boss'){ g.fillStyle = drk(T.near,.1); g.beginPath(); g.moveTo(x-8,by); g.lineTo(x,by-hh*1.3); g.lineTo(x+8,by); g.fill(); }
      else { g.fillStyle = drk(T.near,.05+r()*.12); ov(g,x,by-hh*.5,12+r()*10,hh*.7); g.fill(); }
    }
  });
  if(key === 'hollow' || key === 'grove'){ // hanging overhead layer
    const w = mapW*.45 + VW + 120, c = mkc(w,170), g = c.getContext('2d'), r = rng(77);
    g.fillStyle = key === 'hollow' ? '#14103a' : '#0f3a2c';
    g.beginPath(); g.moveTo(0,0); for(let x = 0; x <= w; x += 30 + r()*30){ g.lineTo(x,20+r()*30); g.lineTo(x+10,r()*110+30); g.lineTo(x+22,20+r()*20); } g.lineTo(w,0); g.closePath(); g.fill();
    layers.push({c, f:.45, top:true});
  }
  return layers;
}

function drawSky(g, key, t){
  const T = THEMES[key], gr = g.createLinearGradient(0,0,0,VH); gr.addColorStop(0,T.sky[0]); gr.addColorStop(1,T.sky[1]); g.fillStyle = gr; g.fillRect(0,0,VW,VH);
}
function cloud(g,x,y,s,a){ g.save(); g.globalAlpha = a; g.fillStyle = '#ffffff'; [[0,0,26],[24,-8,22],[48,0,26],[22,6,24]].forEach(c => { g.beginPath(); g.arc(x+c[0]*s,y+c[1]*s,c[2]*s,0,TAU); g.fill(); }); g.fillStyle = '#e0f0ff'; g.beginPath(); g.ellipse(x+24*s,y+14*s,48*s,10*s,0,0,TAU); g.fill(); g.restore(); }

/* ---------- ground patterns & platforms ---------- */
function dirtTile(key, g0){
  const T = THEMES[key], c = mkc(96,96), g = c.getContext('2d'), r = rng(key.length*91);
  const gr = g.createLinearGradient(0,0,0,96); gr.addColorStop(0,T.dirt[0]); gr.addColorStop(1,T.dirt[1]); g.fillStyle = gr; g.fillRect(0,0,96,96);
  if(key === 'hollow'){ g.strokeStyle = 'rgba(10,6,40,.35)'; g.lineWidth = 2; for(let y = 0; y <= 96; y += 24){ g.beginPath(); g.moveTo(0,y); g.lineTo(96,y); g.stroke(); for(let x = (y/24%2)*24; x < 96; x += 48){ g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+24); g.stroke(); } } }
  for(let i = 0; i < 26; i++){ g.fillStyle = r() < .5 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.1)'; const x = r()*96, y = r()*96; g.beginPath(); g.ellipse(x,y,2+r()*5,1.4+r()*3,r(),0,TAU); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for(let i = 0; i < 3; i++){ g.beginPath(); const y = 18+i*30; g.moveTo(0,y); g.bezierCurveTo(30,y-6,60,y+8,96,y); g.stroke(); }
  return c;
}
const _pat = {};
function getDirtPattern(g, key){ if(!_pat[key]) _pat[key] = g.createPattern(dirtTile(key), 'repeat'); return _pat[key]; }
// draw one platform; (x1..x2) top y; vx0..vx1 = visible range for culling
function drawPlatform(g, p, key, vx0, vx1){
  const T = THEMES[key], x1 = p.x1, x2 = p.x2, y = p.y, solid = p.type === 'g', thick = solid ? (VH + 400) : 40;
  const pat = getDirtPattern(g, key);
  g.save();
  if(solid){ g.fillStyle = pat; g.fillRect(x1,y+6,x2-x1,thick); }
  else {
    g.beginPath(); g.moveTo(x1,y+4); g.lineTo(x2,y+4); g.quadraticCurveTo(x2+4,y+30,x2-26,y+thick*.8); g.quadraticCurveTo((x1+x2)/2,y+thick*1.3,x1+26,y+thick*.8); g.quadraticCurveTo(x1-4,y+30,x1,y+4); g.closePath();
    g.fillStyle = pat; g.fill(); g.lineWidth = 2.4; g.strokeStyle = OL; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(x1+20,y+thick*.7); g.quadraticCurveTo((x1+x2)/2,y+thick*1.25,x2-20,y+thick*.7); g.lineTo(x2-20,y+thick*.6); g.quadraticCurveTo((x1+x2)/2,y+thick*1.1,x1+20,y+thick*.6); g.fill();
  }
  // grass cap
  const a = Math.max(x1, vx0-20), b = Math.min(x2, vx1+20);
  g.fillStyle = T.grass[1]; g.fillRect(a,y-2,b-a,12);
  const gg = g.createLinearGradient(0,y-6,0,y+14); gg.addColorStop(0,T.grass[2]); gg.addColorStop(.35,T.grass[0]); gg.addColorStop(1,T.grass[1]); g.fillStyle = gg;
  g.beginPath(); g.moveTo(a,y-4);
  for(let x = Math.floor(a/14)*14; x < b+14; x += 14){ g.lineTo(x,y-4); g.quadraticCurveTo(x+7,y+17+((x/14|0)%3)*2.5,x+14,y+8); }
  g.lineTo(b,y-4); g.closePath(); g.fill(); g.lineWidth = 2.2; g.strokeStyle = OL; g.stroke();
  g.fillStyle = T.grass[2]; g.globalAlpha = .6; g.fillRect(a,y-4,b-a,2.4); g.globalAlpha = 1;
  if(!solid){ g.strokeStyle = OL; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x1,y-4); g.lineTo(x1,y+4); g.moveTo(x2,y-4); g.lineTo(x2,y+4); g.stroke(); }
  g.restore();
}

/* ---------- decor (origin: bottom centre) ---------- */
const DECOR = {
  tree(g,s,r,t){ g.save(); g.scale(s,s); fRR(g,-9,-70,18,70,6,lgrad(g,-9,0,9,0,'#8a5a30','#b87e46','#7a4a28'),2.2); [[-28,-92,34],[16,-100,36],[-6,-120,38],[34,-78,26],[-34,-70,24]].forEach((c,i) => fOv(g,c[0],c[1]+Math.sin(t*1.3+i)*.8,c[2],c[2]*.86,lgrad(g,0,c[1]-c[2],0,c[1]+c[2],i%2 ? '#7ae25a' : '#5cc84c','#2e9a3e'),2.2)); fOv(g,-12,-126,10,6,'rgba(255,255,255,.3)',0); g.restore(); },
  pine(g,s,r,t){ g.save(); g.scale(s,s); fRR(g,-8,-30,16,30,4,'#6a4228',2); [[0,-120,28,70],[0,-92,40,66],[0,-62,50,64]].forEach((c,i) => { poly(g,[c[0],c[1]-c[3]*.55,c[0]-c[2],c[1]+c[3]*.45,c[0]+c[2],c[1]+c[3]*.45],lgrad(g,0,c[1]-30,0,c[1]+30,i%2 ? '#3aa860' : '#2e9050','#1e6a3e'),2.2); }); g.restore(); },
  bush(g,s,r,t){ g.save(); g.scale(s,s); [[-16,-12,16],[0,-18,20],[16,-11,15]].forEach(c => fOv(g,c[0],c[1],c[2],c[2]*.8,lgrad(g,0,c[1]-c[2],0,c[1]+c[2],'#7ae05a','#3aa046'),2)); [[-8,-24],[10,-20]].forEach(f => fOv(g,f[0],f[1],3,3,'#ff9ac0',1.2)); g.restore(); },
  flower(g,s,r,t){ g.save(); g.scale(s,s); for(let i = -1; i <= 1; i++){ const h = 18 + (i+1)*5, sw = Math.sin(t*2+i)*1.5, col = ['#ff8aa8','#ffd84a','#b08aff'][i+1]; g.strokeStyle = OL; g.lineWidth = 3.4; g.beginPath(); g.moveTo(i*8,0); g.quadraticCurveTo(i*8+sw,-h/2,i*8+sw*1.5,-h); g.stroke(); g.strokeStyle = '#4aa84a'; g.lineWidth = 1.6; g.stroke(); for(let k = 0; k < 5; k++){ fOv(g,i*8+sw*1.5+Math.cos(k*1.26)*4.4,-h+Math.sin(k*1.26)*4.4,3.2,3.2,col,1.2); } fOv(g,i*8+sw*1.5,-h,2.6,2.6,'#fff2a0',1); } g.restore(); },
  tuft(g,s,r,t){ g.save(); g.scale(s,s); g.strokeStyle = '#3a9a40'; g.lineWidth = 2.4; g.lineCap = 'round'; for(let i = -3; i <= 3; i++){ g.beginPath(); g.moveTo(i*3,0); g.quadraticCurveTo(i*4+Math.sin(t*2+i)*1.4,-8,i*5.5,-12-(3-Math.abs(i))*2); g.stroke(); } g.restore(); },
  fern(g,s,r,t){ g.save(); g.scale(s,s); g.strokeStyle = OL; for(let i = -2; i <= 2; i++){ g.save(); g.rotate(i*.34+Math.sin(t*1.5+i)*.03); g.lineWidth = 6; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(0,-20,i*3,-38); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#4ac870'; g.stroke(); g.strokeStyle = OL; g.restore(); } g.restore(); },
  mush(g,s,r,t){ g.save(); g.scale(s,s); fRR(g,-4,-18,8,18,3,'#f4ecd0',1.8); g.beginPath(); g.ellipse(0,-18,16,12,0,PI,TAU); g.closePath(); fs(g,'#e8584a',2); [[-7,-23],[3,-26],[8,-20]].forEach(d => fOv(g,d[0],d[1],2.6,2.2,'#fff',0)); g.restore(); },
  glowmush(g,s,r,t){ g.save(); g.scale(s,s); const col = r > .5 ? '#7affd8' : '#c88aff'; glow(g,0,-16,40+Math.sin(t*2)*3,col,.45); fRR(g,-4,-22,8,22,3,'#e8e4ff',1.8); g.beginPath(); g.ellipse(0,-22,20,15,0,PI,TAU); g.closePath(); fs(g,lgrad(g,0,-38,0,-20,lit(col,.4),col),2); [[-9,-27],[5,-31],[11,-24]].forEach(d => fOv(g,d[0],d[1],2.8,2.4,'#fff',0)); g.restore(); },
  fence(g,s,r,t){ g.save(); g.scale(s,s); for(let i = -2; i <= 2; i++) fRR(g,i*14-4,-28,8,28,2.5,'#c8905a',1.8); fRR(g,-34,-22,68,5,2,'#a8703c',1.6); fRR(g,-34,-11,68,5,2,'#a8703c',1.6); g.restore(); },
  sign(g,s,r,t){ g.save(); g.scale(s,s); fRR(g,-3,-34,6,34,2,'#8a5a30',1.8); fRR(g,-18,-52,36,22,4,'#d8aa6a',2); poly(g,[-12,-40,2,-40,2,-36,10,-42,2,-48,2,-44,-12,-44],'#6a3a1a',1); g.restore(); },
  lamp(g,s,r,t){ g.save(); g.scale(s,s); glow(g,0,-70,60,'#ffd878',.5+Math.sin(t*3)*.05); fRR(g,-3,-62,6,62,2,'#4a4a60',1.8); fRR(g,-9,-82,18,22,5,'#ffe89a',2); fRR(g,-11,-86,22,6,3,'#4a4a60',1.6); g.restore(); },
  log(g,s,r,t){ g.save(); g.scale(s,s); fRR(g,-30,-22,60,22,9,lgrad(g,0,-22,0,0,'#a8703c','#7a4a28'),2); fOv(g,-30,-11,6,11,'#e8c88a',1.8); g.restore(); },
  rock(g,s,r,t){ g.save(); g.scale(s,s); g.beginPath(); g.moveTo(-22,0); g.quadraticCurveTo(-26,-20,-8,-26); g.quadraticCurveTo(14,-30,22,-10); g.lineTo(24,0); g.closePath(); fs(g,lgrad(g,0,-30,0,0,'#a8a8c4','#6a6a8a'),2); g.restore(); },
  crystal(g,s,r,t){ g.save(); g.scale(s,s); const col = r > .5 ? '#8a7aff' : '#5ae0f0'; glow(g,0,-24,50+Math.sin(t*2.5+r*5)*4,col,.5); [[-12,26,-.2],[0,44,0],[12,30,.22]].forEach(c => { g.save(); g.rotate(c[2]); poly(g,[c[0]-7,0,c[0]-3,-c[1]*.8,c[0],-c[1],c[0]+4,-c[1]*.8,c[0]+8,0],lgrad(g,c[0]-8,0,c[0]+8,-c[1],lit(col,.5),col,drk(col,.15)),2); g.restore(); }); g.restore(); },
  stalag(g,s,r,t){ g.save(); g.scale(s,s); poly(g,[-14,0,-5,-46,0,-62,6,-40,15,0],lgrad(g,-14,0,15,0,'#5a5690','#7a76b0','#46427a'),2.2); g.restore(); },
  deadtree(g,s,r,t){ g.save(); g.scale(s,s); g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 16; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-6,-50,2,-90); g.stroke(); g.lineWidth = 11; g.strokeStyle = '#6a4a42'; g.stroke(); [[2,-70,-34,-100,5],[0,-56,30,-86,4],[2,-90,14,-124,3.6]].forEach(b => { g.strokeStyle = OL; g.lineWidth = b[4]*2.4+2; g.beginPath(); g.moveTo(b[0],b[1]); g.quadraticCurveTo((b[0]+b[2])/2,b[3]+14,b[2],b[3]); g.stroke(); g.strokeStyle = '#6a4a42'; g.lineWidth = b[4]*2.4-1; g.stroke(); }); g.restore(); },
  rune(g,s,r,t){ g.save(); g.scale(s,s); fRR(g,-14,-52,28,52,8,lgrad(g,-14,0,14,0,'#7a7a98','#a8a8c0','#6a6a88'),2.2); glow(g,0,-30,30,'#ff6a4a',.55+Math.sin(t*3)*.15); g.strokeStyle = '#ff9a6a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6,-40); g.lineTo(6,-40); g.moveTo(0,-40); g.lineTo(0,-20); g.moveTo(-6,-26); g.lineTo(6,-30); g.stroke(); g.restore(); },
  bone(g,s,r,t){ g.save(); g.scale(s,s); g.lineCap = 'round'; g.strokeStyle = OL; g.lineWidth = 8; g.beginPath(); g.moveTo(-18,-6); g.lineTo(18,-10); g.stroke(); g.strokeStyle = '#f0e8d0'; g.lineWidth = 4.4; g.stroke(); fOv(g,-20,-5,4.4,4.4,'#f0e8d0',1.6); fOv(g,20,-11,4.4,4.4,'#f0e8d0',1.6); g.restore(); },
  house(g,s,r,t){ g.save(); g.scale(s,s); const wc = ['#f4dfb4','#f0d0b8','#d8e4f4'][Math.floor(r*3)], rc = ['#d8604a','#4a7ad8','#e0a83a'][Math.floor(r*3)];
    fRR(g,-62,-92,124,92,6,lgrad(g,0,-92,0,0,wc,drk(wc,.1)),2.4); poly(g,[-78,-88,0,-150,78,-88],lgrad(g,0,-150,0,-88,lit(rc,.2),rc),2.6);
    fRR(g,-14,-52,28,52,12,'#7a4a2a',2.2); fOv(g,8,-26,2.4,2.4,'#ffd24a',1); fRR(g,-50,-72,26,24,4,'#bfe8ff',2); fRR(g,24,-72,26,24,4,'#bfe8ff',2);
    g.strokeStyle = OL; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-37,-72); g.lineTo(-37,-48); g.moveTo(-50,-60); g.lineTo(-24,-60); g.moveTo(37,-72); g.lineTo(37,-48); g.moveTo(24,-60); g.lineTo(50,-60); g.stroke();
    fRR(g,34,-136,16,28,3,'#a8604a',2); glow(g,-37,-60,30,'#fff0a0',.25); g.restore(); },
  fountain(g,s,r,t){ g.save(); g.scale(s,s); fOv(g,0,-8,46,12,'#b8c4dc',2); fOv(g,0,-12,40,9,'#6ac8ff',1.6); fRR(g,-7,-46,14,38,4,'#c8d4ec',2); fOv(g,0,-48,16,6,'#b8c4dc',2); g.strokeStyle = 'rgba(170,230,255,.9)'; g.lineWidth = 3; g.lineCap = 'round'; for(let i = -1; i <= 1; i++){ g.beginPath(); g.moveTo(0,-52); g.quadraticCurveTo(i*14,-70+Math.sin(t*5+i)*3,i*26,-14); g.stroke(); } g.restore(); }
};
function drawDecor(g, kind, s, seed, t){ const f = DECOR[kind]; if(f){ FL = 0; f(g, s || 1, (seed%100)/100, t || 0); } }
