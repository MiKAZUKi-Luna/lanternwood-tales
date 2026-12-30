/* ================= ART 4: item icons & skill icons (32x32) ================= */
function iconBg(g, col, round){ const gr = g.createLinearGradient(0,0,0,32); gr.addColorStop(0,'#fff8e4'); gr.addColorStop(1,'#e8d2a4'); rrect(g,1,1,30,30,5); g.fillStyle = gr; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#8a6030'; g.stroke(); }
function drawItemIcon(g, ic){
  FL = 0; const c = ic.c, k = ic.k; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const sw = (x1,y1,x2,y2,w,col) => { g.strokeStyle = OL; g.lineWidth = w+3; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  if(k === 'sword'){ sw(7,25,24,8,5,lit(c,.2)); sw(5,27,9,23,4,'#7a4a2a'); sw(9,19,14,24,3.4,'#ffd24a'); }
  else if(k === 'scythe'){ sw(8,29,14,7,3,'#3a2430'); g.beginPath(); g.moveTo(15,5); g.quadraticCurveTo(29,3,30,17); g.quadraticCurveTo(24,10,15,11); g.closePath(); fs(g,lgrad(g,0,4,0,16,lit(c,.5),c),1.6); fOv(g,14,6,2.2,2.2,'#d8283f',1); }
  else if(k === 'stick'){ sw(7,25,24,8,4.6,'#b98a4f'); fOv(g,25,7,3.6,3.6,'#a8703c',1.5); }
  else if(k === 'staff'){ sw(7,26,22,11,3.6,'#8a5a32'); glow(g,24,8,10,c,.7); fOv(g,24,8,5.4,5.4,rgrad(g,22,6,1,6,lit(c,.8),c),1.6); }
  else if(k === 'bow'){ g.strokeStyle = OL; g.lineWidth = 5.6; g.beginPath(); g.moveTo(10,4); g.quadraticCurveTo(28,16,10,28); g.stroke(); g.strokeStyle = C(c); g.lineWidth = 3; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(10,4); g.lineTo(10,28); g.stroke(); sw(8,18,26,12,2.4,'#d8b88a'); }
  else if(k === 'claw'){ fRR(g,6,20,9,7,3,'#6a3a5a',1.6); [-1,0,1].forEach(i => { g.save(); g.translate(13,22); g.rotate(-.9+i*.3); poly(g,[0,-1.6,17,0,0,1.6],lit(c,.15),1.4); g.restore(); }); }
  else if(k === 'hat'){ g.beginPath(); g.ellipse(16,18,11,9,0,PI,TAU); g.closePath(); fs(g,lgrad(g,0,8,0,18,lit(c,.3),c),1.8); fRR(g,4,17,26,5,2.5,drk(c,.15),1.6); fOv(g,16,8,2.4,2.4,lit(c,.6),1.1); }
  else if(k === 'armor'){ poly(g,[9,6,13,8,19,8,23,6,29,12,25,16,23,14,23,28,9,28,9,14,7,16,3,12],lgrad(g,0,6,0,28,lit(c,.3),c),1.8); fRR(g,9,19,14,3.4,1.2,'#ffd24a',1.2); }
  else if(k === 'boots'){ poly(g,[9,5,17,5,17,17,26,20,27,27,8,27],lgrad(g,0,5,0,27,lit(c,.3),c),1.8); fRR(g,8,24,19,4,1.5,drk(c,.3),1.4); }
  else if(k === 'ring'){ g.beginPath(); g.arc(16,19,8,0,TAU); g.lineWidth = 5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 2.8; g.strokeStyle = '#ffd24a'; g.stroke(); poly(g,[16,3,21,8,16,13,11,8],lgrad(g,11,3,21,13,lit(c,.6),c),1.6); }
  else if(k === 'potion'){ fRR(g,12,3,8,7,2,'#a87a4a',1.5); g.beginPath(); g.moveTo(13,10); g.lineTo(19,10); g.lineTo(26,25); g.quadraticCurveTo(26,29,22,29); g.lineTo(10,29); g.quadraticCurveTo(6,29,6,25); g.closePath(); fs(g,'rgba(230,240,255,.9)',1.8); g.save(); g.clip(); g.fillStyle = C(c); g.fillRect(4,18,26,13); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(10,12,3,12); g.restore(); }
  else if(k === 'scroll'){ fRR(g,6,8,20,16,3,'#fff2d0',1.8); fOv(g,6,16,3.4,8.4,'#f0dcb0',1.6); fOv(g,26,16,3.4,8.4,'#f0dcb0',1.6); g.strokeStyle = C(c); g.lineWidth = 2; g.beginPath(); g.moveTo(11,13); g.lineTo(21,13); g.moveTo(11,17); g.lineTo(21,17); g.moveTo(11,21); g.lineTo(17,21); g.stroke(); fOv(g,22,22,3.4,3.4,c,1.4); }
  else if(k === 'shell'){ fOv(g,16,17,10,9,lgrad(g,0,8,0,26,lit(c,.4),c),1.8); g.strokeStyle = C(drk(c,.4)); g.lineWidth = 1.6; g.beginPath(); for(let a = 0; a < 8; a += .3){ const r = .5+a*1.2; g.lineTo(16+Math.cos(a)*r,17+Math.sin(a)*r*.9); } g.stroke(); }
  else if(k === 'blob'){ g.beginPath(); g.moveTo(5,26); g.bezierCurveTo(3,12,12,6,16,5); g.bezierCurveTo(20,6,29,12,27,26); g.closePath(); fs(g,lgrad(g,0,5,0,26,lit(c,.5),c),1.8); fOv(g,12,12,3,2,'rgba(255,255,255,.7)',0,-.5); }
  else if(k === 'leaf'){ g.beginPath(); g.moveTo(6,26); g.quadraticCurveTo(4,8,26,6); g.quadraticCurveTo(28,24,6,26); g.closePath(); fs(g,lgrad(g,0,6,26,26,lit(c,.4),c),1.8); g.strokeStyle = C(drk(c,.4)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(7,25); g.lineTo(22,10); g.stroke(); }
  else if(k === 'bark'){ g.beginPath(); g.moveTo(6,10); g.quadraticCurveTo(16,4,26,9); g.lineTo(24,26); g.quadraticCurveTo(15,30,8,25); g.closePath(); fs(g,lgrad(g,6,0,26,0,lit(c,.2),drk(c,.2)),1.8); g.strokeStyle = C(drk(c,.45)); g.lineWidth = 1.4; [[11,10,12,24],[17,8,18,26],[22,10,21,24]].forEach(l => { g.beginPath(); g.moveTo(l[0],l[1]); g.lineTo(l[2],l[3]); g.stroke(); }); }
  else if(k === 'dust'){ fRR(g,9,10,14,17,5,'#8a6aa8',1.7); fRR(g,11,6,10,6,2,'#d8c8e8',1.5); [[8,6],[24,9],[20,3],[5,14]].forEach(d => fOv(g,d[0],d[1],1.8,1.8,lit(c,.6),0)); }
  else if(k === 'tusk'){ g.beginPath(); g.moveTo(8,27); g.quadraticCurveTo(6,10,24,5); g.quadraticCurveTo(14,14,16,27); g.closePath(); fs(g,lgrad(g,6,0,20,0,'#fffbe8',c),1.8); }
  else if(k === 'wing'){ g.beginPath(); g.moveTo(6,26); g.quadraticCurveTo(3,10,20,5); g.quadraticCurveTo(30,12,26,20); g.quadraticCurveTo(18,16,16,26); g.closePath(); fs(g,lgrad(g,0,5,0,26,lit(c,.4),'#4a4aa8'),1.8); glow(g,18,12,10,c,.5); }
  else if(k === 'crystal'){ glow(g,16,16,13,c,.45); poly(g,[9,27,10,13,16,4,22,13,23,27],lgrad(g,9,4,23,27,lit(c,.6),c,drk(c,.2)),1.8); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(13,14); g.lineTo(15,24); g.stroke(); }
  else if(k === 'ember'){ glow(g,16,17,14,c,.6); g.beginPath(); g.moveTo(16,3); g.bezierCurveTo(26,12,27,20,22,25); g.bezierCurveTo(18,30,12,29,9,24); g.bezierCurveTo(5,18,11,10,16,3); fs(g,lgrad(g,0,3,0,29,'#ffe27a',c,'#d8301a'),1.8); fOv(g,16,21,4,5,'#fff6c0',0); }
  else if(k === 'heart'){ glow(g,16,16,15,c,.55); g.beginPath(); g.moveTo(16,27); g.bezierCurveTo(2,18,4,6,12,6); g.bezierCurveTo(15,6,16,9,16,10); g.bezierCurveTo(16,9,17,6,20,6); g.bezierCurveTo(28,6,30,18,16,27); fs(g,lgrad(g,0,6,0,27,lit(c,.5),c,drk(c,.3)),1.9); }
  else if(k === 'meso'){ fOv(g,16,16,11,11,lgrad(g,6,5,26,27,'#fff2a0','#ffc83a','#d89a1a'),1.8); fOv(g,16,16,7,7,'#ffd84a',1.2); g.fillStyle = '#b87a10'; g.font = '800 11px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('M',16,20); }
  else if(k === 'bag'){ g.beginPath(); g.moveTo(10,10); g.quadraticCurveTo(2,22,6,27); g.lineTo(26,27); g.quadraticCurveTo(30,22,22,10); g.closePath(); fs(g,lgrad(g,0,10,0,27,'#ffd96a','#e0a82a'),1.8); fRR(g,10,6,12,6,3,'#c88a1a',1.6); g.fillStyle = '#8a5a10'; g.font = '800 12px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('$',16,23); }
  g.restore();
}
function itemIconCanvas(ic, size){ const c = mkc(size*2,size*2), g = c.getContext('2d'); g.scale(size*2/32,size*2/32); drawItemIcon(g, ic); return c; }

function drawSkillIcon(g, glyph, col){
  FL = 0; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const gr = g.createLinearGradient(0,0,0,32); gr.addColorStop(0,drk(col,.62)); gr.addColorStop(1,drk(col,.85)); rrect(g,1,1,30,30,6); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = lit(col,.1); g.stroke();
  glow(g,16,16,16,col,.35);
  const st = (w,cl) => { g.strokeStyle = cl || col; g.lineWidth = w; g.stroke(); };
  const W = lit(col,.7);
  g.strokeStyle = col; g.fillStyle = col;
  switch(glyph){
    case 'slash': g.beginPath(); g.moveTo(6,26); g.quadraticCurveTo(10,8,26,6); g.quadraticCurveTo(14,14,6,26); g.fillStyle = W; g.fill(); break;
    case 'wave': g.beginPath(); g.arc(14,22,14,-2.4,-.7); st(5,W); g.beginPath(); g.arc(14,24,9,-2.3,-.8); st(3); break;
    case 'shield': g.beginPath(); g.moveTo(16,5); g.lineTo(26,9); g.quadraticCurveTo(26,22,16,28); g.quadraticCurveTo(6,22,6,9); g.closePath(); g.fillStyle = col; g.fill(); st(2,W); break;
    case 'horn': g.beginPath(); g.moveTo(6,20); g.lineTo(18,12); g.lineTo(18,24); g.closePath(); g.fillStyle = W; g.fill(); g.beginPath(); g.arc(18,18,6,-1,1); st(2.4); g.beginPath(); g.arc(18,18,10,-.9,.9); st(2.4); break;
    case 'quake': g.beginPath(); g.moveTo(4,22); g.lineTo(11,22); g.lineTo(14,13); g.lineTo(18,26); g.lineTo(21,18); g.lineTo(28,18); st(3.4,W); g.beginPath(); g.moveTo(6,28); g.lineTo(26,28); st(2.4); break;
    case 'spin': g.beginPath(); g.arc(16,16,9,.4,TAU-1); st(4,W); poly(g,[22,6,28,10,21,13],W,0); break;
    case 'orb': glow(g,16,16,12,col,.9); g.beginPath(); g.arc(16,16,7,0,TAU); g.fillStyle = W; g.fill(); break;
    case 'flame': g.beginPath(); g.moveTo(16,4); g.bezierCurveTo(26,13,27,22,21,27); g.bezierCurveTo(16,30,9,28,7,22); g.bezierCurveTo(4,16,10,12,12,6); g.bezierCurveTo(13,10,15,9,16,4); g.fillStyle = W; g.fill(); break;
    case 'aegis': g.beginPath(); g.arc(16,16,9,0,TAU); st(3,W); g.beginPath(); g.arc(16,16,4,0,TAU); g.fillStyle = col; g.fill(); break;
    case 'plus': g.fillStyle = W; g.fillRect(13,6,6,20); g.fillRect(6,13,20,6); break;
    case 'snow': for(let i = 0; i < 3; i++){ g.save(); g.translate(16,16); g.rotate(i*PI/3); g.beginPath(); g.moveTo(0,-11); g.lineTo(0,11); st(2.6,W); g.restore(); } break;
    case 'meteor': g.beginPath(); g.moveTo(5,5); g.lineTo(18,17); st(5,col); g.beginPath(); g.arc(20,20,6,0,TAU); g.fillStyle = W; g.fill(); break;
    case 'arrows': [[5,12,26,8],[5,22,26,18]].forEach(a => { g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(a[2],a[3]); st(2.4,W); poly(g,[a[2]+3,a[3]-.5,a[2]-4,a[3]-4,a[2]-4,a[3]+3],W,0); }); break;
    case 'arrow': g.beginPath(); g.moveTo(4,16); g.lineTo(24,16); st(3,W); poly(g,[29,16,21,10,21,22],W,0); break;
    case 'rain': for(let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(8+i*6,5+(i%2)*4); g.lineTo(5+i*6,18+(i%2)*4); st(2.2,W); poly(g,[4+i*6,22+(i%2)*4,8+i*6,16+(i%2)*4,1.5+i*6,17+(i%2)*4],W,0); } break;
    case 'eye': g.beginPath(); g.moveTo(3,16); g.quadraticCurveTo(16,3,29,16); g.quadraticCurveTo(16,29,3,16); g.fillStyle = W; g.fill(); g.beginPath(); g.arc(16,16,5,0,TAU); g.fillStyle = col; g.fill(); break;
    case 'scope': g.beginPath(); g.arc(16,16,10,0,TAU); st(2.6,W); g.beginPath(); g.moveTo(16,2); g.lineTo(16,30); g.moveTo(2,16); g.lineTo(30,16); st(1.8); break;
    case 'hawk': g.beginPath(); g.moveTo(3,22); g.quadraticCurveTo(10,6,16,14); g.quadraticCurveTo(22,6,29,22); g.quadraticCurveTo(22,17,16,26); g.quadraticCurveTo(10,17,3,22); g.fillStyle = W; g.fill(); break;
    case 'star': for(let i = 0; i < 4; i++){ g.save(); g.translate(16,16); g.rotate(i*PI/2+.4); poly(g,[0,0,3,-5,0,-13,-3,-5],W,0); g.restore(); } break;
    case 'dash': [[22,10],[24,16],[22,22]].forEach((l,i) => { g.beginPath(); g.moveTo(l[0],l[1]); g.lineTo(l[0]-16+i*2,l[1]); st(3.2,i === 1 ? W : col); }); poly(g,[29,16,22,10,22,22],W,0); break;
    case 'wing': g.beginPath(); g.moveTo(6,24); g.quadraticCurveTo(4,8,22,5); g.quadraticCurveTo(26,12,18,16); g.quadraticCurveTo(22,20,12,26); g.closePath(); g.fillStyle = W; g.fill(); break;
    case 'drop': g.beginPath(); g.moveTo(16,4); g.quadraticCurveTo(26,16,22,23); g.quadraticCurveTo(16,30,10,23); g.quadraticCurveTo(6,16,16,4); g.fillStyle = W; g.fill(); break;
    case 'storm': for(let i = 0; i < 6; i++){ g.save(); g.translate(16,16); g.rotate(i*PI/3); poly(g,[0,-6,2.4,-10,0,-14,-2.4,-10],W,0); g.restore(); } fOv(g,16,16,3,3,col,0); break;
    case 'skull': g.beginPath(); g.arc(16,14,9,PI,TAU); g.lineTo(25,22); g.lineTo(21,22); g.lineTo(21,26); g.lineTo(11,26); g.lineTo(11,22); g.lineTo(7,22); g.closePath(); g.fillStyle = W; g.fill(); fOv(g,12,15,2.6,3,'#2a1a3a',0); fOv(g,20,15,2.6,3,'#2a1a3a',0); break;
    case 'stone': g.beginPath(); g.moveTo(7,22); g.quadraticCurveTo(5,10,16,8); g.quadraticCurveTo(28,10,25,22); g.closePath(); g.fillStyle = W; g.fill(); break;
    case 'heart': g.beginPath(); g.moveTo(16,27); g.bezierCurveTo(2,18,4,6,12,6); g.bezierCurveTo(15,6,16,9,16,10); g.bezierCurveTo(16,9,17,6,20,6); g.bezierCurveTo(28,6,30,18,16,27); g.fillStyle = W; g.fill(); break;
    case 'boot': g.beginPath(); g.moveTo(10,5); g.lineTo(18,5); g.lineTo(18,17); g.lineTo(27,21); g.lineTo(27,27); g.lineTo(8,27); g.closePath(); g.fillStyle = W; g.fill(); break;
    case 'shock': g.beginPath(); g.moveTo(4,26); g.lineTo(28,26); st(2.4); g.beginPath(); g.moveTo(8,25); g.quadraticCurveTo(11,8,24,5); g.quadraticCurveTo(19,14,26,25); g.closePath(); g.fillStyle = W; g.fill(); g.beginPath(); g.arc(7,21,1.6,0,TAU); g.arc(4,17,1.2,0,TAU); g.fillStyle = col; g.fill(); break;
    case 'fang': g.beginPath(); g.moveTo(8,6); g.quadraticCurveTo(10,20,15,28); g.quadraticCurveTo(15,16,14,6); g.closePath(); g.fillStyle = W; g.fill(); g.beginPath(); g.moveTo(18,6); g.quadraticCurveTo(17,16,17,28); g.quadraticCurveTo(22,20,24,6); g.closePath(); g.fill(); g.beginPath(); g.moveTo(16,2); g.quadraticCurveTo(21,8,16,12); g.quadraticCurveTo(11,8,16,2); g.fillStyle = col; g.fill(); break;
    case 'vortex': for(let i = 0; i < 3; i++){ g.beginPath(); g.arc(16,16,4+i*4,i*1.1,i*1.1+4.4); st(2.8-i*.5,i === 0 ? W : col); } fOv(g,16,16,2.6,2.6,'#120a26',0); break;
    case 'familiar': glow(g,16,16,13,col,.8); g.beginPath(); g.arc(16,17,8,0,TAU); g.fillStyle = W; g.fill(); fOv(g,13,16,1.5,2.2,'#2a1a3a',0); fOv(g,19,16,1.5,2.2,'#2a1a3a',0); [[5,6],[27,8],[26,27]].forEach(p => { poly(g,[p[0],p[1]-3,p[0]+1.2,p[1]-1.2,p[0]+3,p[1],p[0]+1.2,p[1]+1.2,p[0],p[1]+3,p[0]-1.2,p[1]+1.2,p[0]-3,p[1],p[0]-1.2,p[1]-1.2],W,0); }); break;
    case 'trap': g.beginPath(); g.ellipse(16,24,12,4,0,0,TAU); g.fillStyle = col; g.fill(); for(let k = -2; k <= 2; k++) poly(g,[16+k*5-2.5,23,16+k*5,11-(k%2 ? 0 : 3),16+k*5+2.5,23],W,0); fOv(g,16,22,2.6,2.6,'#ff4a3a',0); break;
    case 'fan': for(let i = 0; i < 5; i++){ const a = -.9 + i*.45; g.save(); g.translate(7,25); g.rotate(a-.4); g.beginPath(); g.moveTo(0,0); g.lineTo(22,0); st(2.2,W); poly(g,[26,0,20,-3.4,20,3.4],W,0); g.restore(); } break;
    case 'blink': glow(g,16,16,12,col,.6); g.beginPath(); g.ellipse(9,17,3.4,10,0,0,TAU); g.fillStyle = col; g.fill(); g.beginPath(); g.ellipse(23,15,4.4,11,0,0,TAU); g.fillStyle = W; g.fill(); g.beginPath(); g.moveTo(12,16); g.lineTo(18,16); st(2.4,W); break;
    case 'veil': g.beginPath(); g.moveTo(4,6); g.quadraticCurveTo(16,2,28,6); g.quadraticCurveTo(26,22,16,29); g.quadraticCurveTo(6,22,4,6); g.fillStyle = W; g.fill(); fOv(g,12,13,2.4,3.4,'#2a1a3a',0); fOv(g,20,13,2.4,3.4,'#2a1a3a',0); break;

    case 'leap': g.beginPath(); g.moveTo(4,24); g.quadraticCurveTo(14,2,26,18); st(3,W); poly(g,[28,22,21,19,27,13],W,0); g.beginPath(); g.moveTo(6,28); g.lineTo(26,28); st(2.4); break;
    case 'thorn': g.beginPath(); g.arc(16,17,8,0,TAU); st(2.6,W); for(let i = 0; i < 8; i++){ g.save(); g.translate(16,17); g.rotate(i*PI/4); poly(g,[7,-2.4,15,0,7,2.4],W,0); g.restore(); } break;
    case 'guillotine': poly(g,[7,6,25,6,25,9,7,9],col,0); poly(g,[9,10,23,10,23,22,9,26],W,0); g.beginPath(); g.moveTo(9,26); g.lineTo(23,22); st(2,col); break;
    case 'rage': g.beginPath(); g.moveTo(16,3); g.bezierCurveTo(28,12,28,22,22,28); g.bezierCurveTo(16,31,8,28,6,22); g.bezierCurveTo(4,15,11,13,13,6); g.bezierCurveTo(15,9,15,6,16,3); g.fillStyle = W; g.fill(); g.beginPath(); g.moveTo(11,19); g.lineTo(21,15); g.moveTo(11,15); g.lineTo(21,19); st(2.4,'#7a1a1a'); break;
    case 'shift': for(let i = 0; i < 3; i++){ g.globalAlpha = .35 + i*.3; g.beginPath(); g.ellipse(7+i*9,16,2.6+i*.6,9,0,0,TAU); g.fillStyle = i === 2 ? W : col; g.fill(); } g.globalAlpha = 1; break;
    case 'blizzard': for(let i = 0; i < 3; i++){ g.save(); g.translate(11+i*5,15); g.rotate(i*PI/3); g.beginPath(); g.moveTo(0,-8); g.lineTo(0,8); st(2.2,W); g.restore(); } g.beginPath(); g.moveTo(4,24); g.quadraticCurveTo(16,18,28,24); st(2.4,col); g.beginPath(); g.moveTo(5,28); g.quadraticCurveTo(16,22,27,28); st(2,col); break;
    case 'bolt': poly(g,[19,3,8,17,15,17,12,29,25,13,17,13],W,0); break;
    case 'surge': glow(g,16,16,12,col,.8); g.beginPath(); g.arc(16,16,6,0,TAU); g.fillStyle = W; g.fill(); for(let i = 0; i < 8; i++){ g.save(); g.translate(16,16); g.rotate(i*PI/4); g.beginPath(); g.moveTo(9,0); g.lineTo(14,0); st(2.2,W); g.restore(); } break;
    case 'bomb': glow(g,16,16,13,col,.6); g.beginPath(); g.arc(15,18,8,0,TAU); g.fillStyle = '#3a3a4a'; g.fill(); g.beginPath(); g.moveTo(20,11); g.quadraticCurveTo(24,6,26,7); st(2.2,W); poly(g,[26,3,28,7,24,7],'#ffd24a',0); break;
    case 'target': g.beginPath(); g.arc(16,16,10,0,TAU); st(2.4,W); g.beginPath(); g.arc(16,16,4.4,0,TAU); g.fillStyle = col; g.fill(); g.beginPath(); g.moveTo(16,3); g.lineTo(16,9); g.moveTo(16,23); g.lineTo(16,29); g.moveTo(3,16); g.lineTo(9,16); g.moveTo(23,16); g.lineTo(29,16); st(2.2,col); break;
    case 'rapid': [[4,8],[4,16],[4,24]].forEach((a,i) => { g.beginPath(); g.moveTo(a[0]+i*2,a[1]); g.lineTo(a[0]+18+i*2,a[1]); st(2.2,W); poly(g,[a[0]+24+i*2,a[1],a[0]+17+i*2,a[1]-3.4,a[0]+17+i*2,a[1]+3.4],W,0); }); break;
    case 'turret': fOv(g,16,26,11,3.4,col,0); fRR(g,10,15,12,10,2,W,0); g.beginPath(); g.moveTo(18,15); g.lineTo(28,8); st(4,col); fOv(g,16,18,2.4,2.4,'#ff5a3a',0); break;
    case 'smoke': for(let i = 0; i < 4; i++){ g.globalAlpha = .55 + (i%2)*.3; g.beginPath(); g.arc(9+i*5,20-(i%2)*7,6+i%2,0,TAU); g.fillStyle = i%2 ? W : col; g.fill(); } g.globalAlpha = 1; break;
    case 'coin': g.beginPath(); g.arc(16,16,11,0,TAU); g.fillStyle = W; g.fill(); st(2.4,col); g.beginPath(); g.arc(16,16,6.4,0,TAU); st(1.6,col); g.fillStyle = col; g.font = '800 11px sans-serif'; g.textAlign = 'center'; g.fillText('M',16,20); break;
    case 'clone': glow(g,16,16,13,col,.5); for(const sx of [-5,5]){ g.globalAlpha = sx < 0 ? .5 : 1; g.beginPath(); g.arc(16+sx,10,4.4,0,TAU); g.fillStyle = W; g.fill(); g.beginPath(); g.moveTo(16+sx-6,26); g.quadraticCurveTo(16+sx,10,16+sx+6,26); g.closePath(); g.fillStyle = W; g.fill(); } g.globalAlpha = 1; break;
    case 'quick': for(let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(5,10+i*6); g.lineTo(18-i*2,10+i*6); st(2.4,i === 1 ? W : col); } poly(g,[27,16,19,8,19,24],W,0); break;
    case 'scythe': g.beginPath(); g.moveTo(8,28); g.lineTo(19,10); st(3,'#6a4450'); g.beginPath(); g.moveTo(17,11); g.quadraticCurveTo(20,2,30,5); g.quadraticCurveTo(24,7,23,16); g.closePath(); g.fillStyle = W; g.fill(); break;
    case 'hellorb': glow(g,16,16,13,col,.9); g.beginPath(); g.arc(16,17,7,0,TAU); g.fillStyle = W; g.fill(); poly(g,[10,13,12,5,15,11,17,3,19,11,22,6,22,13],col,0); break;
    case 'imp': glow(g,16,17,12,col,.5); g.beginPath(); g.arc(16,18,8,0,TAU); g.fillStyle = W; g.fill(); poly(g,[9,12,6,4,13,9],col,0); poly(g,[23,12,26,4,19,9],col,0); fOv(g,13,17,1.6,2,'#2a1a3a',0); fOv(g,19,17,1.6,2,'#2a1a3a',0); g.beginPath(); g.arc(16,20,3,.2,PI-.2); st(1.6,'#2a1a3a'); break;
    case 'tail': g.beginPath(); g.arc(16,17,10,.5,PI*1.55); st(4,W); poly(g,[10,2,19,3,13,10],col,0); poly(g,[22,5,28,12,20,12],W,0); break;
    case 'pillar': g.beginPath(); g.moveTo(8,28); g.bezierCurveTo(6,18,12,14,12,5); g.bezierCurveTo(15,10,17,8,16,2); g.bezierCurveTo(22,12,26,16,24,28); g.closePath(); g.fillStyle = W; g.fill(); g.beginPath(); g.moveTo(13,28); g.quadraticCurveTo(14,18,16,12); g.quadraticCurveTo(19,18,19,28); g.fillStyle = col; g.fill(); break;
    case 'chains': for(let i = 0; i < 3; i++){ g.beginPath(); g.ellipse(9+i*7,16+(i%2)*4,4.6,3,i%2 ? .6 : -.6,0,TAU); st(2.8,i === 1 ? col : W); } break;
    case 'bwing': g.beginPath(); g.moveTo(16,24); g.quadraticCurveTo(2,18,3,5); g.quadraticCurveTo(8,10,10,8); g.quadraticCurveTo(12,12,16,10); g.quadraticCurveTo(20,12,22,8); g.quadraticCurveTo(24,10,29,5); g.quadraticCurveTo(30,18,16,24); g.closePath(); g.fillStyle = W; g.fill(); st(1.4,col); break;
    case 'blooddrop': g.beginPath(); g.moveTo(16,3); g.quadraticCurveTo(27,16,23,23); g.quadraticCurveTo(16,31,9,23); g.quadraticCurveTo(5,16,16,3); g.fillStyle = col; g.fill(); st(2,W); g.beginPath(); g.moveTo(12,20); g.quadraticCurveTo(12,24,16,25); st(1.8,W); break;
    case 'demon': glow(g,16,16,14,col,.6); g.beginPath(); g.arc(16,18,8,0,TAU); g.fillStyle = W; g.fill(); poly(g,[8,13,3,2,13,9],col,0); poly(g,[24,13,29,2,19,9],col,0); fOv(g,13,17,2,1.6,'#ff2a2a',0); fOv(g,19,17,2,1.6,'#ff2a2a',0); g.beginPath(); g.moveTo(11,22); g.lineTo(14,24); g.lineTo(16,22); g.lineTo(18,24); g.lineTo(21,22); st(1.4,'#2a1a3a'); break;
    case 'beam': glow(g,16,16,13,col,.5); g.fillStyle = col; g.fillRect(4,12,24,8); g.fillStyle = W; g.fillRect(4,14.4,24,3.2); g.beginPath(); g.arc(6,16,5,0,TAU); g.fillStyle = W; g.fill(); break;
    case 'hound': g.beginPath(); g.ellipse(14,20,9,5.4,0,0,TAU); g.fillStyle = W; g.fill(); g.beginPath(); g.ellipse(24,13,5,4.4,0,0,TAU); g.fill(); poly(g,[21,9,22,3,25,9],col,0); poly(g,[24,9,28,4,28,10],col,0); fOv(g,25,12,1.4,1.4,'#2a1a3a',0); for(const x of [8,12,17,20]) g.fillRect(x,23,2.6,6); poly(g,[5,16,2,8,9,14],col,0); break;
    case 'doom': g.beginPath(); g.arc(16,17,11,0,TAU); st(2.6,W); g.beginPath(); for(let k = 0; k < 5; k++){ const a = -PI/2 + k*TAU*2/5; g.lineTo(16+Math.cos(a)*9.4,17+Math.sin(a)*9.4); } g.closePath(); st(2.2,col); fOv(g,16,17,2.4,2.4,'#ffe0e0',0); break;
    default: g.beginPath(); g.arc(16,16,8,0,TAU); g.fillStyle = W; g.fill();
  }
  g.restore();
}
function skillIconCanvas(glyph, col, size){ const c = mkc(size*2,size*2), g = c.getContext('2d'); g.scale(size*2/32,size*2/32); drawSkillIcon(g, glyph, col); return c; }
