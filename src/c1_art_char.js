/* ================= ART 1: helpers, hero/NPC painter, weapons ================= */
const OL = '#2b1d33';
let FL = 0; // global white-flash amount used by every painter
const PI = Math.PI, TAU = Math.PI*2;
function hx(c){ c = c.replace('#',''); if(c.length === 3) c = c.split('').map(x => x+x).join(''); return [parseInt(c.slice(0,2),16), parseInt(c.slice(2,4),16), parseInt(c.slice(4,6),16)]; }
function rgbHex(r,g,b){ return '#' + [r,g,b].map(v => Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''); }
function mixc(a,b,t){ const A = hx(a), B = hx(b); return rgbHex(A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, A[2]+(B[2]-A[2])*t); }
const lit = (c,t) => mixc(c,'#ffffff',t), drk = (c,t) => mixc(c,'#20103a',t);
const C = c => FL > 0 ? mixc(c,'#ffffff',FL) : c;
const lerp = (a,b,t) => a + (b-a)*t, clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const easeOut = t => 1 - (1-t)*(1-t), easeIn = t => t*t, easeIO = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2,2)/2;

function rrect(g,x,y,w,h,r){ r = Math.min(r,w/2,h/2); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function ov(g,cx,cy,rx,ry,rot){ g.beginPath(); g.ellipse(cx,cy,Math.abs(rx),Math.abs(ry),rot||0,0,TAU); }
function fs(g,fill,lw){ g.fillStyle = typeof fill === 'string' ? C(fill) : fill; g.fill(); if(lw !== 0){ g.lineWidth = lw || 2; g.strokeStyle = OL; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); } }
const fRR = (g,x,y,w,h,r,fill,lw) => { rrect(g,x,y,w,h,r); fs(g,fill,lw); };
const fOv = (g,cx,cy,rx,ry,fill,lw,rot) => { ov(g,cx,cy,rx,ry,rot); fs(g,fill,lw); };
function poly(g,p,fill,lw){ g.beginPath(); g.moveTo(p[0],p[1]); for(let i = 2; i < p.length; i += 2) g.lineTo(p[i],p[i+1]); g.closePath(); fs(g,fill,lw); }
function smooth(g,p,close){ g.beginPath(); g.moveTo(p[0],p[1]); for(let i = 2; i < p.length-2; i += 2){ const mx = (p[i]+p[i+2])/2, my = (p[i+1]+p[i+3])/2; g.quadraticCurveTo(p[i],p[i+1],mx,my); } g.lineTo(p[p.length-2],p[p.length-1]); if(close) g.closePath(); }
function lgrad(g,x0,y0,x1,y1,c0,c1,c2){ const r = g.createLinearGradient(x0,y0,x1,y1); r.addColorStop(0,C(c0)); if(c2) r.addColorStop(.5,C(c1)); r.addColorStop(1,C(c2||c1)); return r; }
function rgrad(g,x,y,r0,r1,c0,c1){ const r = g.createRadialGradient(x,y,r0,x,y,r1); r.addColorStop(0,c0); r.addColorStop(1,c1); return r; }
function shadow(g,w,a){ g.save(); g.globalAlpha = (a == null ? .28 : a); g.fillStyle = '#1a0c2a'; ov(g,0,1,w/2,w/6); g.fill(); g.restore(); }
function glow(g,x,y,r,col,a){ g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a == null ? 1 : a; g.fillStyle = gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); g.restore(); }

/* ---------- weapons (grip at 0,0, blade along +x) ---------- */
function paintWeapon(g, wt, col, t){
  const c = col || '#b5c0cc', dk = drk(c,.35), lt = lit(c,.45);
  if(wt === 'sword'){
    poly(g,[-6,-2.2,-6,2.2,-1,2.2,-1,-2.2],'#7a4a2a',1.6);
    fRR(g,-1,-6.5,4,13,1.5,'#ffd24a',1.6);
    g.beginPath(); g.moveTo(3,-3.4); g.lineTo(34,-2.4); g.lineTo(42,0); g.lineTo(34,2.4); g.lineTo(3,3.4); g.closePath(); fs(g,lgrad(g,0,-3,0,3,lt,c,dk),1.8);
    g.strokeStyle = C(lit(c,.8)); g.lineWidth = 1; g.beginPath(); g.moveTo(5,-.6); g.lineTo(34,-.4); g.stroke();
  } else if(wt === 'stick'){
    fRR(g,-7,-2.6,38,5.2,2.6,'#b98a4f',1.8);
    fOv(g,31,0,4.4,4.4,'#a8703c',1.8);
    g.strokeStyle = C('#d8aa72'); g.lineWidth = 1; g.beginPath(); g.moveTo(-3,-1); g.lineTo(24,-1); g.stroke();
  } else if(wt === 'staff'){
    fRR(g,-26,-2.4,66,4.8,2.4,'#8a5a32',1.8);
    g.strokeStyle = C('#b88454'); g.lineWidth = 1; g.beginPath(); g.moveTo(-22,-.8); g.lineTo(36,-.8); g.stroke();
    glow(g,46,0,16 + Math.sin((t||0)*6)*2,c,.55);
    fOv(g,46,0,7,7,rgrad(g,44,-2,1,8,lit(c,.8),c),1.8);
    poly(g,[38,-3.5,43,-8,43,8,38,3.5],'#d8b24a',1.4);
  } else if(wt === 'bow'){
    // limbs bulge toward the target (+x), string faces the archer
    g.beginPath(); g.moveTo(-10,-30); g.quadraticCurveTo(16,0,-10,30); g.lineWidth = 5; g.strokeStyle = OL; g.lineCap = 'round'; g.stroke();
    g.lineWidth = 2.8; g.strokeStyle = C(mixc(c,'#8a5a32',.4)); g.stroke();
    fOv(g,-10,-30,2.6,2.6,lit(c,.4),1.1); fOv(g,-10,30,2.6,2.6,lit(c,.4),1.1);
    g.lineWidth = 1; g.strokeStyle = '#f4ecd0'; g.beginPath(); g.moveTo(-10,-30); g.lineTo(-10,30); g.stroke();
    fRR(g,-1,-5,6,10,2,'#7a4a2a',1.4); fRR(g,-1,-5,6,3,1,lit(c,.3),0);
  } else if(wt === 'scythe'){
    // reference look: long pole, blade sweeps sideways from the top (+y = toward the enemy), convex back on top, tip drooping toward the grip, sharp edge on the inner curve
    const PX = 58;
    fRR(g,-10,-2.4,PX+14,4.8,2.4,'#2a1a24',1.8); g.strokeStyle = C('#c8ccd8'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6,-.9); g.lineTo(PX-2,-.9); g.stroke();
    fRR(g,10,-3.4,4,6.8,1.5,'#b08a3a',1.3);
    g.save(); g.translate(PX,0); g.scale(.8,.8); g.translate(-PX,0);
    g.beginPath(); g.moveTo(PX+3,-2); g.quadraticCurveTo(PX+12,30,PX-24,56); g.quadraticCurveTo(PX-11,28,PX-14,6); g.closePath(); fs(g,lgrad(g,PX,0,PX-20,54,lit(c,.45),c,dk),1.8);
    g.save(); g.clip(); g.fillStyle = 'rgba(20,6,14,.88)'; g.beginPath(); g.moveTo(PX-40,0); g.lineTo(PX-7,0);
    for(let k = 0; k <= 8; k++){ const q = k/8, x = PX-6 - q*15 + (k%2 ? 3.2 : -1.4), y = 7 + q*46; g.lineTo(x,y); } g.lineTo(PX-40,62); g.closePath(); g.fill(); g.restore();
    g.strokeStyle = C(lit(c,.95)); g.lineWidth = 1.2; g.beginPath(); g.moveTo(PX-23,55); g.quadraticCurveTo(PX-11,29,PX-13,7); g.stroke();
    fRR(g,PX-5,-5.4,10,10.8,2.4,'#aab0c0',1.5); fOv(g,PX,0,2.2,2.2,'#d8283f',1);
    glow(g,PX-10,32,18,c,.3);
    g.restore();
  } else if(wt === 'claw'){
    fRR(g,-5,-4,9,8,3,'#6a3a5a',1.6);
    for(let i = -1; i <= 1; i++){ g.save(); g.rotate(i*.18); poly(g,[3,i*3-1.4,22+(i === 0 ? 4 : 0),i*3.4,3,i*3+1.4],lgrad(g,3,0,24,0,lt,c),1.5); g.restore(); }
  }
}

/* ---------- hero / NPC ---------- */
function frontHair(g, style, cx, cy, hc){
  const fr = {
    spiky:[15,-1,10,-8,7,-1,3,-9,0,-2,-4,-9,-7,-1,-11,-7,-15,1],
    messy:[15,0,9,-5,6,2,1,-7,-3,1,-8,-6,-11,2,-15,4],
    bob:[15,2,10,-4,2,-7,-6,-5,-12,-1,-15,4],
    long:[15,3,10,-4,2,-7,-6,-5,-12,-1,-15,4],
    pony:[15,1,9,-6,1,-6,-8,-2,-15,4]
  }[style] || [15,2,10,-4,2,-7,-6,-5,-12,-1,-15,4];
  g.save(); g.translate(cx,cy);
  if(style === 'spiky'){ [[-12,-9,-14,-25,-5,-14],[-5,-12,-3,-29,3,-14],[3,-13,10,-27,11,-11],[9,-10,19,-20,15,-4]].forEach(s => poly(g,s,hc,1.8)); }
  if(style === 'messy'){ [[-8,-12,-15,-21,-1,-14],[3,-14,14,-20,10,-9]].forEach(s => poly(g,s,hc,1.8)); }
  g.beginPath(); g.moveTo(fr[0],fr[1]);
  if(style === 'spiky' || style === 'messy'){ for(let i = 2; i < fr.length; i += 2) g.lineTo(fr[i],fr[i+1]); }
  else { for(let i = 2; i < fr.length-2; i += 2){ g.quadraticCurveTo(fr[i],fr[i+1],(fr[i]+fr[i+2])/2,(fr[i+1]+fr[i+3])/2); } g.lineTo(fr[fr.length-2],fr[fr.length-1]); }
  g.ellipse(0,0,16.4,16,0,PI,TAU); g.closePath(); fs(g,lgrad(g,0,-16,0,4,lit(hc,.18),hc),1.9);
  g.strokeStyle = C(lit(hc,.5)); g.lineWidth = 1.3; g.beginPath(); g.arc(-1,-3,11,PI*1.15,PI*1.55); g.stroke();
  g.restore();
}
function backHair(g, style, cx, cy, hc, t, moving){
  g.save(); g.translate(cx,cy);
  if(style === 'long'){ fRR(g,-19,-9,36,32,14,drk(hc,.1),1.9); }
  else if(style === 'bob'){ fRR(g,-18,-12,34,28,13,drk(hc,.08),1.9); }
  else if(style === 'pony'){ const sw = Math.sin(t*(moving ? 12 : 3))*(moving ? 4 : 1.5); g.save(); g.translate(-14,-6); g.rotate(.35+sw*.05); fOv(g,-5+sw*.4,10,6.5,13,hc,1.9,.2); fOv(g,0,0,3,3,'#ffd24a',1.4); g.restore(); }
  else if(style === 'messy'){ fRR(g,-17,-9,32,16,8,drk(hc,.1),1.9); }
  g.restore();
}
function drawFace(g, cx, cy, o){
  const mood = o.face || 'normal', t = o.t || 0, back = o.back;
  if(back) return;
  const ex = [cx-4.2, cx+6.2], ey = cy + 2;
  if(mood === 'ouch'){
    g.strokeStyle = OL; g.lineWidth = 2; g.lineCap = 'round';
    ex.forEach((x,i) => { const s = i ? 1 : -1; g.beginPath(); g.moveTo(x-s*3,ey-3); g.lineTo(x+s*2,ey); g.lineTo(x-s*3,ey+3); g.stroke(); });
    fOv(g,cx+1,cy+9.5,2.4,3,'#8a2a3a',1.3);
  } else {
    const blink = (t % 4.2) < .12 && mood === 'normal';
    ex.forEach((x,i) => {
      if(blink){ g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(x-3,ey+1); g.lineTo(x+3,ey+1); g.stroke(); return; }
      fOv(g,x,ey,2.7,3.8,'#2a1a3a',0); fOv(g,x+.8,ey-1.4,1.1,1.3,'#ffffff',0); fOv(g,x-.9,ey+1.6,.6,.6,'#ffffff',0);
    });
    g.strokeStyle = C(drk(o.look.skin || '#f7cfa6',.5)); g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath();
    if(mood === 'cast' || mood === 'happy'){ g.arc(cx+1,cy+8,2.6,.1,PI-.1); }
    else { g.arc(cx+1,cy+9,2,.2,PI-.2); }
    g.stroke();
  }
  g.save(); g.globalAlpha = .45; fOv(g,cx-8,cy+7,3.4,2,'#ff8a8a',0); fOv(g,cx+10,cy+7,3.4,2,'#ff8a8a',0); g.restore();
}
function drawArm(g, sx, sy, ang, len, col, skin, front){
  g.save(); g.translate(sx,sy); g.rotate(-ang);
  g.beginPath(); g.moveTo(0,0); g.lineTo(0,len); g.lineWidth = 7; g.strokeStyle = OL; g.lineCap = 'round'; g.stroke();
  g.lineWidth = 4.4; g.strokeStyle = C(col); g.stroke();
  fOv(g,0,len+1,3.6,3.6,skin,1.6);
  g.restore();
  return [sx + Math.sin(ang)*(len+1), sy + Math.cos(ang)*(len+1)];
}

const JOBC = {warrior:'#e0564a', mage:'#7a6be0', archer:'#4fb36a', thief:'#a06bd0', devil:'#d8283f'};
const TIERGEM = ['#cfd6e8','#7be3a0','#7fc4ff','#ff9a4a','#e06aff','#ffe27a'];
function sparkle(g,x,y,r,col,a){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.beginPath(); g.moveTo(x,y-r); g.quadraticCurveTo(x,y,x+r,y); g.quadraticCurveTo(x,y,x,y+r); g.quadraticCurveTo(x,y,x-r,y); g.quadraticCurveTo(x,y,x,y-r); g.fill(); g.restore(); }
// o: {t, pose, ph, wt, wcol, look:{hair,hs,skin,top,bottom,shoes}, hat:color|null, face, flash, back, anim, extra, topc}
function drawChar(g, o){
  const L = o.look, t = o.t || 0, pose = o.pose || 'stand', ph = clamp(o.ph || 0, 0, 1), wt = o.wt || null;
  FL = o.flash || 0;
  const skin = L.skin || '#f7cfa6', top = o.topc || L.top || '#e7694f', bot = L.bottom || '#3a3f58', shoes = o.shoec || L.shoes || '#6a4a3a';
  let off = 0, legA = 0, legB = 0, bob = 0, lean = 0, aF = .3, aB = -.2, wa = -1.1, wx = 0, crouch = 0, tuck = false, spinRot = 0, bowPull = -1, faceMood = o.face;
  if(pose === 'stand'){ bob = Math.sin(t*3)*.9; aF = .35 + Math.sin(t*3)*.04; aB = -.15; }
  else if(pose === 'walk'){ const s = Math.sin(t*13); legA = s*.75; legB = -s*.75; aF = .3 - s*.55; aB = -.1 + s*.55; bob = -Math.abs(Math.cos(t*13))*1.8; lean = .05; }
  else if(pose === 'jump'){ tuck = true; aF = 1.0; aB = -.9; bob = 0; }
  else if(pose === 'crouch'){ crouch = 13; aF = .5; aB = -.2; }
  else if(pose === 'climb'){ const s = Math.sin(t*9); aF = 2.7 + s*.45; aB = 2.7 - s*.45; legA = s*.5; legB = -s*.5; }
  if(wt === 'staff'){ wa = -1.38; } else if(wt === 'bow'){ wa = 0; aF = pose === 'stand' ? .8 : aF; } else if(wt === 'claw'){ wa = .3; } else if(wt === 'scythe'){ wa = -1.3; } else wa = -1.15;
  if(pose === 'attack'){
    const an = o.anim || 'swing', e = easeIO(ph);
    if(an === 'swing'){ aF = lerp(-2.5,1.15,easeOut(ph)); wa = PI/2 - aF - .08 + (wt === 'staff' ? -.4 : 0); lean = lerp(-.05,.16,e); }
    else if(an === 'smash'){ aF = ph < .4 ? lerp(.2,-2.7,easeOut(ph/.4)) : lerp(-2.7,1.45,easeIn((ph-.4)/.6)); wa = PI/2 - aF - .05; crouch = ph > .6 ? 7 : 0; lean = ph > .6 ? .2 : -.05; }
    else if(an === 'spin'){ aF = 1.45; wa = ph*TAU*2.5; spinRot = 0; lean = Math.sin(ph*TAU*2)*.05; aB = -1.2; }
    else if(an === 'stab'){ aF = 1.5; wa = -.02; wx = ph < .3 ? lerp(0,-6,ph/.3) : lerp(-6,12,easeOut((ph-.3)/.7)); lean = ph < .3 ? -.08 : .16; aB = -.8; }
    else if(an === 'cast'){ aF = lerp(.4,2.0,easeOut(Math.min(1,ph*1.6))); wa = wt === 'staff' ? lerp(-1.4,-.55,easeOut(Math.min(1,ph*1.6))) : -.5; aB = lerp(-.2,1.3,easeOut(Math.min(1,ph*1.6))); faceMood = 'cast'; lean = -.03; }
    else if(an === 'shoot'){ aF = 1.5; wa = 0; aB = 1.5; bowPull = ph < .55 ? easeOut(ph/.55) : 0; lean = -.02; }
    else if(an === 'throw'){ aF = ph < .35 ? lerp(.3,-1.5,ph/.35) : lerp(-1.5,1.8,easeOut((ph-.35)/.65)); wa = PI/2 - aF; aB = -.7; lean = ph < .35 ? -.06 : .1; }
    else if(an === 'dash'){ aF = 1.7; aB = -1.4; wa = -.1; lean = .3; legA = .9; legB = -.9; }
    else if(an === 'plain'){ aF = lerp(-2.2,1.0,easeOut(ph)); wa = PI/2 - aF; }
  }
  if(pose === 'hurt'){ faceMood = 'ouch'; aF = 1.2; aB = -1.2; lean = -.15; }
  const body = off + crouch*.78 + bob;
  g.save();
  g.rotate(lean);
  if(o.extra === 'cape' || o.cape){ g.save(); const sw = Math.sin(t*(pose === 'walk' ? 11 : 3))*(pose === 'walk' ? 4 : 1); poly(g,[-6,-30+body,-15+sw,-8,-20+sw*1.4,-2,-4,-4,3,-26+body],drk(o.capeCol || '#c2394a',.05),1.8); g.restore(); }
  const X = o.px, jcol = X ? JOBC[X.job] : null;
  if(X && !o.back){
    if(X.job === 'archer'){ g.save(); g.translate(-11,-27+body); g.rotate(-.35); fRR(g,-4,-4,8,22,3,'#7a4a2a',1.6); fRR(g,-4,-4,8,4,2,drk(jcol,.1),1.2); for(let i = -1; i <= 1; i++){ g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(i*2.4,-5); g.lineTo(i*2.8,-12); g.stroke(); g.strokeStyle = i ? '#f4ecd0' : lit(jcol,.4); g.lineWidth = 1.4; g.stroke(); } g.restore(); }
    if(X.rank >= 2 && X.job !== 'mage' && X.job !== 'devil'){ const sw = Math.sin(t*(pose === 'walk' ? 11 : 3))*(pose === 'walk' ? 4 : 1), cc = X.job === 'warrior' ? '#b8323f' : X.job === 'thief' ? '#4a2f78' : '#2f7a4a'; g.save(); poly(g,[-6,-30+body,-16+sw,-6,-22+sw*1.4,2,-4,-4,3,-26+body],cc,1.8); if(X.rank >= 3){ g.strokeStyle = '#ffd24a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-16+sw,-6); g.lineTo(-22+sw*1.4,2); g.lineTo(-4,-4); g.stroke(); } g.restore(); }
    if(X.job === 'mage' && X.rank >= 2){ const sw = Math.sin(t*3)*1.5; g.save(); poly(g,[-6,-30+body,-14+sw,-10,-17+sw,0,-3,-6,3,-26+body],X.rank >= 3 ? '#3a2f88' : '#4a3f9e',1.8); g.restore(); }
  }
  if(X && X.job === 'devil' && !o.back){
    const R = X.demon ? 3 : X.rank, wr = R >= 2 ? (R >= 3 ? 1.35 : 1) : 0, fl = Math.sin(t*(pose === 'walk' ? 9 : 2.4))*(.12 + (pose === 'walk' ? .1 : 0));
    if(wr){ for(const s of [1, 0]){ g.save(); g.translate(-5,-27+body); g.rotate(-.5 - fl*(s ? 1 : .6) + (s ? .15 : 0)); g.scale(wr*(s ? 1 : .85), wr*(s ? 1 : .85)); g.globalAlpha *= s ? 1 : .8;
        g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-8,-26,-30,-30); g.quadraticCurveTo(-26,-20,-32,-12); g.quadraticCurveTo(-24,-12,-24,-3); g.quadraticCurveTo(-16,-6,-12,4); g.quadraticCurveTo(-8,0,0,0); g.closePath(); fs(g,lgrad(g,0,-30,-30,0,R >= 3 ? '#c4204a' : '#7a2a5a','#3a1230'),1.8);
        g.strokeStyle = C(R >= 3 ? '#ff7a9a' : '#b04a8a'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0,0); g.lineTo(-30,-30); g.moveTo(0,0); g.lineTo(-32,-12); g.moveTo(0,0); g.lineTo(-24,-3); g.stroke(); if(R >= 3 && s) glow(g,-18,-14,22,'#ff3a5a',.35); g.restore(); } }
    g.save(); const tw = Math.sin(t*(pose === 'walk' ? 10 : 3))*(pose === 'walk' ? 6 : 3); g.beginPath(); g.moveTo(-8,-14+body*.5); g.quadraticCurveTo(-24,-10+tw,-26,-26+tw*.6); g.lineWidth = 5; g.strokeStyle = OL; g.lineCap = 'round'; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = C('#8a1a3a'); g.stroke();
    poly(g,[-26+tw*.1,-23+tw*.6,-31,-31+tw*.6,-22,-30+tw*.6,-21,-26+tw*.6],'#d8283f',1.2); g.restore();
  }
  // legs
  const ly = -13 + crouch*.55;
  const legs = [[-5.5,legA,1],[5.5,legB,0]];
  legs.forEach(([lx,la,front]) => {
    g.save(); g.translate(lx,ly + body*.25);
    if(tuck){ g.rotate(front ? .5 : -.35); }
    else g.rotate(la*.9);
    const L2 = crouch ? 9 : 12;
    fRR(g,-3.4,-1,6.8,L2,3,bot,1.8); fRR(g,-4.2,L2-5.2,9.4,5.8,2.6,shoes,1.8);
    g.restore();
  });
  // back arm
  const shY = -29 + body;
  if(!o.back) drawArm(g,-8.6,shY,aB,10,top,skin,false);
  else drawArm(g,-8.6,shY,aB,10,top,skin,false);
  // torso
  fRR(g,-9.6,-33+body,19.2,21+crouch*.2,6.5,lgrad(g,0,-33,0,-12,lit(top,.2),top),1.9);
  g.fillStyle = C(drk(bot,.05)); rrect(g,-9.6,-17+body,19.2,5,2.2); g.fill(); g.lineWidth = 1.6; g.strokeStyle = OL; g.stroke();
  fRR(g,-9.6,-21.5+body,19.2,3.4,1.2,'#ffd24a',1.3);
  if(o.extra === 'apron'){ fRR(g,-7.5,-30+body,15,19,5,'#fffaf0',1.6); }
  if(o.extra === 'armor' || o.armored){ fOv(g,-7,-31+body,4.8,3.6,'#cfd6e8',1.5); fOv(g,7,-31+body,4.8,3.6,'#cfd6e8',1.5); }
  if(X && !o.back){
    const gm = TIERGEM[Math.min(5,X.at)];
    if(X.at >= 1){ fOv(g,0,-19.8+body,2.8,2.8,gm,1.1); if(X.at >= 3) glow(g,0,-19.8+body,9,gm,.35); }
    if(X.at >= 2){ g.strokeStyle = C(lit(top,.55)); g.lineWidth = 1.3; g.beginPath(); g.moveTo(-7,-32+body); g.lineTo(0,-27+body); g.lineTo(7,-32+body); g.stroke(); }
    if(X.at >= 4){ g.strokeStyle = '#ffd24a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-9,-32+body); g.lineTo(-9,-13+body); g.moveTo(9,-32+body); g.lineTo(9,-13+body); g.stroke(); }
    if(X.job === 'warrior'){ const R = X.rank; fOv(g,-8.5,-31+body,5.2+R*.7,4+R*.4,drk(jcol,.05),1.5); fOv(g,8.5,-31+body,5.2+R*.7,4+R*.4,drk(jcol,.05),1.5); if(R >= 2){ poly(g,[-12,-33+body,-8.5,-39+body,-5,-33+body],lit(jcol,.2),1.2); poly(g,[12,-33+body,8.5,-39+body,5,-33+body],lit(jcol,.2),1.2); } if(R >= 3){ glow(g,0,-25+body,9,'#ffd24a',.4); fOv(g,0,-25+body,3.4,3.4,'#ffd24a',1.2); } }
    else if(X.job === 'mage'){ const R = X.rank; poly(g,[-9.6,-14+body+crouch*.3,9.6,-14+body+crouch*.3,12+R,-3+crouch*.3,-12-R,-3+crouch*.3],drk(top,.08),1.8); g.fillStyle = C('#ffd24a'); rrect(g,-12-R,-4.4+crouch*.3,24+R*2,2.4,1,'#ffd24a'); g.fill(); if(R >= 2){ fOv(g,0,-31+body,3,3,jcol,1.2); glow(g,0,-31+body,8,jcol,.5); } }
    else if(X.job === 'archer'){ g.strokeStyle = OL; g.lineWidth = 4; g.beginPath(); g.moveTo(-8,-32+body); g.lineTo(8,-17+body); g.stroke(); g.strokeStyle = C('#8a5a32'); g.lineWidth = 2.2; g.stroke(); if(X.rank >= 2){ fRR(g,-9.6,-22+body,19.2,2.6,1,jcol,1.1); } }
    else if(X.job === 'devil'){ const R = X.demon ? 3 : X.rank; poly(g,[-9.6,-33+body,-3,-33+body,0,-22+body,3,-33+body,9.6,-33+body,9.6,-13+body,-9.6,-13+body],'#2a1220',1.8); poly(g,[-4,-33+body,0,-26+body,4,-33+body,0,-30+body],'#d8283f',1.1);
      fOv(g,0,-19.5+body,3.2,3.2,'#d8283f',1.2); fOv(g,0,-19.5+body,1.2,1.2,'#ffe0e0',0);
      poly(g,[-12,-33+body,-9,-39+body-R*2,-5,-33+body],'#3a1a2a',1.3); poly(g,[12,-33+body,9,-39+body-R*2,5,-33+body],'#3a1a2a',1.3);
      if(R >= 2){ g.strokeStyle = '#ffd24a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-9,-32+body); g.lineTo(-9,-13+body); g.moveTo(9,-32+body); g.lineTo(9,-13+body); g.stroke(); }
      if(R >= 3){ glow(g,0,-19.5+body,10,'#ff3a5a',.55); } }
    else if(X.job === 'thief'){ const sw = Math.sin(t*(pose === 'walk' ? 12 : 4))*(pose === 'walk' ? 3 : 1); poly(g,[-9,-33+body,9,-33+body,7,-28+body,-7,-28+body],jcol,1.6); poly(g,[-6,-29+body,-13+sw,-19+body,-9+sw,-16+body,-3,-27+body],jcol,1.5); if(X.rank >= 3){ glow(g,-12,-18+body,7,'#d8a8ff',.45); } }
  }
  // head
  const hcx = 1, hcy = -45 + body;
  const hc = L.hair || '#7b4a2a', hs = L.hs || 'bob';
  if(!o.back || true) backHair(g,hs,hcx,hcy,hc,t,pose === 'walk');
  fOv(g,hcx,hcy,16,15.4,lgrad(g,0,hcy-15,0,hcy+15,lit(skin,.14),skin),1.9);
  if(o.extra === 'beard' && !o.back){ poly(g,[hcx-11,hcy+4,hcx+10,hcy+4,hcx+4,hcy+22,hcx-3,hcy+24],'#f0f0f6',1.7); }
  if(o.back){ fOv(g,hcx,hcy,16.4,16,lgrad(g,0,hcy-16,0,hcy+15,lit(hc,.1),drk(hc,.1)),1.9); }
  else { drawFace(g,hcx,hcy,{face:faceMood,t,look:L}); frontHair(g,hs,hcx,hcy,hc); }
  if(o.extra === 'hood' && !o.back){ g.beginPath(); g.ellipse(hcx,hcy-1,17.5,17,0,PI*1.02,TAU*.98); g.lineTo(hcx+14,hcy+3); g.quadraticCurveTo(hcx,hcy-8,hcx-16,hcy+3); g.closePath(); fs(g,'#3f8a4a',1.8); }
  if(o.extra === 'helmet' && !o.back){ g.beginPath(); g.ellipse(hcx,hcy-5,17.5,13,0,PI,TAU); g.closePath(); fs(g,'#f2c040',1.8); fRR(g,hcx-19,hcy-6,38,4,2,'#d8a020',1.5); glow(g,hcx+10,hcy-12,12,'#fff2a0',.6); fOv(g,hcx+10,hcy-12,3.4,3.4,'#fff6c0',1.2); }
  if(o.hat){ const hcol = o.hat; g.beginPath(); g.ellipse(hcx,hcy-5,17,13.5,0,PI,TAU); g.closePath(); fs(g,lgrad(g,0,hcy-18,0,hcy-5,lit(hcol,.25),hcol),1.9); fRR(g,hcx-6,hcy-8,24,4.4,2.2,drk(hcol,.15),1.6); fOv(g,hcx+1,hcy-17,2.6,2.6,lit(hcol,.5),1.2); }
  if(X && !o.back){
    if(X.job === 'devil'){ const R = X.demon ? 3 : X.rank, hl = 9 + R*5, hc2 = R >= 3 ? '#ffdc7a' : '#e8d8c8';
      for(const sd of [-1, 1]){ g.save(); g.translate(hcx + sd*10, hcy - 12); g.rotate(sd*.5); g.beginPath(); g.moveTo(-3.4,2); g.quadraticCurveTo(sd*3 - 2,-hl*.55,sd*(2 + R),-hl); g.quadraticCurveTo(sd*5 + 2,-hl*.4,3.4,2); g.closePath(); fs(g,lgrad(g,0,-hl,0,2,hc2,'#7a2030'),1.6); if(R >= 3){ glow(g,sd*(2 + R),-hl,8,'#ff5a2a',.7); } g.restore(); }
      if(R >= 2){ glow(g,hcx+5,hcy+.5,6,'#ff3a3a',.6); glow(g,hcx-5,hcy+.5,6,'#ff3a3a',.6); } }
    else if(X.rank >= 3 && !o.hat){ glow(g,hcx+5,hcy+.5,6,jcol,.55); glow(g,hcx-5,hcy+.5,6,jcol,.55); }
    if(!o.hat && !(o.extra === 'helmet' || o.extra === 'hood') && X.job !== 'devil'){
      if(X.job === 'warrior'){ fRR(g,hcx-16,hcy-8.6,32,3.8,1.6,jcol,1.4); fRR(g,hcx+14,hcy-8,8,2.6,1,jcol,1.2); }
      else if(X.job === 'mage'){ g.strokeStyle = C('#ffd24a'); g.lineWidth = 1.6; g.beginPath(); g.arc(hcx,hcy-3,15.2,PI*1.12,PI*1.88); g.stroke(); fOv(g,hcx,hcy-17.5,2.8,3.4,jcol,1.1); glow(g,hcx,hcy-17.5,8,jcol,.5); }
      else if(X.job === 'archer'){ g.save(); g.translate(hcx+9,hcy-15); g.rotate(.5); fOv(g,0,-5,2.8,8,'#f4ecd0',1.3); fOv(g,0,-6,1.6,6,jcol,0); g.restore(); }
      else if(X.job === 'thief'){ fRR(g,hcx-16,hcy-9,32,4.4,2,drk(jcol,.1),1.4); poly(g,[hcx-14,hcy-8,hcx-21,hcy-3,hcx-17,hcy-1],jcol,1.3); }
    }
    if(o.hat){ const hcol = o.hat;
      if(X.job === 'mage'){ poly(g,[hcx-9,hcy-15,hcx+7,hcy-15,hcx+3,hcy-38,hcx-3,hcy-30],hcol,1.8); fOv(g,hcx+3,hcy-37,2.6,2.6,'#ffe27a',1.1); fRR(g,hcx-15,hcy-9,30,3.4,1.6,drk(hcol,.18),1.5); }
      else if(X.job === 'archer'){ g.save(); g.translate(hcx+11,hcy-14); g.rotate(.6); fOv(g,0,-6,2.8,9,'#f4ecd0',1.3); fOv(g,0,-7,1.6,7,jcol,0); g.restore(); }
      else if(X.job === 'warrior'){ poly(g,[hcx-2,hcy-17,hcx+4,hcy-17,hcx+3,hcy-27,hcx-1,hcy-27],jcol,1.5); }
      else if(X.job === 'thief'){ poly(g,[hcx-15,hcy-7,hcx-24,hcy-1,hcx-17,hcy-1],jcol,1.4); }
      if(X.ht >= 2) fOv(g,hcx+8,hcy-9,2.4,2.4,TIERGEM[Math.min(5,X.ht)],1);
      if(X.ht >= 3) glow(g,hcx+8,hcy-9,8,TIERGEM[Math.min(5,X.ht)],.4);
    }
  }
  // front arm + weapon
  const hand = drawArm(g,8.6,shY,aF,10,top,skin,true);
  if(wt){
    g.save(); g.translate(hand[0] + wx, hand[1]); g.rotate(wa);
    if(wt === 'bow'){ paintWeapon(g,wt,o.wcol,t); }
    else paintWeapon(g,wt,o.wcol,t);
    if(X && X.wt >= 2){ const wc = X.wt >= 5 ? '#ffe9a0' : (o.wcol || '#ffffff'), L2 = wt === 'bow' ? 26 : wt === 'staff' ? 30 : wt === 'claw' ? 14 : wt === 'scythe' ? 58 : 24; glow(g,wt === 'bow' ? 6 : wt === 'scythe' ? 48 : L2,wt === 'scythe' ? 32 : 0,wt === 'bow' ? 30 : 18 + X.wt*2.4,wc,.1 + X.wt*.035);
      if(X.wt >= 4){ for(let i = 0; i < 2 + (X.wt >= 5 ? 1 : 0); i++){ const a = t*2.2 + i*2.1; sparkle(g,L2*(wt === 'bow' ? .15 : .9) + Math.cos(a)*(wt === 'bow' ? 11 : 15),Math.sin(a*1.3)*(wt === 'bow' ? 24 : 9),2.2 + (i%2),'#fffbe0',.5 + .5*Math.sin(a*2)); } } }
    g.restore();
    if(wt === 'bow' && pose === 'attack' && o.anim === 'shoot'){
      const pull = bowPull < 0 ? 0 : bowPull, px = hand[0] - 10 - pull*14, py = hand[1];
      g.strokeStyle = '#f4ecd0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hand[0]-10,hand[1]-30); g.lineTo(px,py); g.lineTo(hand[0]-10,hand[1]+30); g.stroke();
      if(bowPull > 0){ g.strokeStyle = OL; g.lineWidth = 3; g.beginPath(); g.moveTo(px,py); g.lineTo(px+30,py); g.stroke(); g.strokeStyle = '#d8b88a'; g.lineWidth = 1.6; g.stroke(); poly(g,[px+30,py-3,px+38,py,px+30,py+3],'#cfd6e8',1.2); }
      fOv(g,px,py,3.4,3.4,skin,1.5);
    }
  }
  g.restore();
}

function drawBulb(g,t,kind){
  g.save(); const bob = Math.sin(t*4)*2.5; g.translate(0,bob);
  if(kind === 'avail'){ glow(g,0,-8,22,'#fff0a0',.7); fOv(g,0,-10,8.6,9.4,lgrad(g,0,-19,0,-1,'#fff9c0','#ffd02a'),1.8); fRR(g,-4,-2,8,6,2,'#c8a040',1.5); g.strokeStyle = C('#ff9a2a'); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-3,-9); g.quadraticCurveTo(0,-4,3,-9); g.stroke(); }
  else if(kind === 'done'){ glow(g,0,-8,20,'#aaffbb',.7); fOv(g,0,-9,9,9,'#5ee070',1.8); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4,-9); g.lineTo(-1,-5.5); g.lineTo(5,-13); g.stroke(); }
  else { fOv(g,0,-9,9,9,'#9aa6c0',1.8); g.fillStyle = '#fff'; g.font = '800 13px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('...',0,-6); }
  g.restore();
}

/* ---------- character rendering sheets (used for export & title preview) ---------- */
function heroLook(lk){ return {hair:lk.hair, hs:lk.hs, skin:lk.skin, top:lk.top, bottom:lk.bottom || '#3a3f58', shoes:lk.shoes || '#6a4a3a'}; }
