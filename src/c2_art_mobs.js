/* ================= ART 2: monster painters (origin = feet centre; flyers = body centre) ================= */
function eye(g,x,y,r,dx,dy,col){ fOv(g,x,y,r,r*1.1,col || '#ffffff',1.5); fOv(g,x+(dx||0),y+(dy||0),r*.55,r*.65,'#2a1a3a',0); fOv(g,x+(dx||0)+r*.2,y+(dy||0)-r*.25,r*.2,r*.2,'#ffffff',0); }
function blushes(g,x1,x2,y,r){ g.save(); g.globalAlpha = .5; fOv(g,x1,y,r,r*.6,'#ff7a8a',0); fOv(g,x2,y,r,r*.6,'#ff7a8a',0); g.restore(); }

const MOB_PAINT = {
  dummy(g,o){
    const sw = o.hitT ? Math.sin(o.hitT*30)*o.hitT*8 : 0;
    g.save(); g.rotate(sw*.01);
    fRR(g,-4,-62,8,60,3,'#8a5a32',1.8); fRR(g,-14,-6,28,8,3,'#6a4a2a',1.8);
    fRR(g,-26,-46,52,8,4,'#a8703c',1.8);
    fOv(g,0,-30,14,17,'#d8b878',1.8); fOv(g,0,-30,9,11,'#e84a4a',1.4); fOv(g,0,-30,5,6,'#ffffff',1.2); fOv(g,0,-30,2,2.4,'#e84a4a',0);
    fOv(g,0,-58,13,13,'#e8c888',1.8); eye(g,-4.5,-60,2.6,0,0); eye(g,4.5,-60,2.6,0,0);
    g.strokeStyle = OL; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4,-52); g.lineTo(4,-52); g.stroke();
    g.restore();
  },
  snail(g,o){
    const t = o.t, mv = o.anim === 'move' ? Math.sin(t*6) : 0, sway = Math.sin(t*3);
    g.save(); g.scale(o.dir < 0 ? 1 : 1, 1);
    fOv(g,-1,-6,18+mv*1.2,6.2-mv*.5,lgrad(g,0,-12,0,0,'#fff3d8','#f0d8a8'),1.8);
    fOv(g,14,-10,6.5,7,'#fff3d8',1.8);
    [[10,-3],[16,2]].forEach(([dx,ph]) => { const sx = 13+dx*0 + (ph ? 4 : 0); g.save(); g.strokeStyle = OL; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx,-15); g.quadraticCurveTo(sx+sway*2,-19,sx+2+sway*2.5,-24); g.stroke(); g.strokeStyle = C('#f0d8a8'); g.lineWidth = 2; g.stroke(); eye(g,sx+2+sway*2.5,-25,3.4,.8,.4); g.restore(); });
    fOv(g,-4,-16,12.6,12,lgrad(g,-10,-28,6,-4,'#ffb45a','#e8742a'),1.9);
    g.strokeStyle = C('#a84a1a'); g.lineWidth = 1.8; g.beginPath(); for(let a = 0; a < 9.5; a += .25){ const r = 1+a*1.05; g.lineTo(-4+Math.cos(a)*r,-16+Math.sin(a)*r*.95); } g.stroke();
    fOv(g,-8,-21,3,2,'rgba(255,255,255,.55)',0);
    g.restore();
  },
  gelly(g,o){
    const t = o.t, sq = o.air ? 1.18 : 1 + Math.sin(t*5)*.07, w = 19/sq, h = 15*sq;
    g.save(); g.translate(0,-h+1);
    g.globalAlpha = .96;
    g.beginPath(); g.moveTo(-w,h); g.bezierCurveTo(-w*1.12,h*.1,-w*.7,-h*.9,-2,-h*1.0); g.bezierCurveTo(1,-h*1.5,3,-h*1.05,4,-h*1.0); g.bezierCurveTo(w*.7,-h*.9,w*1.12,h*.1,w,h); g.closePath();
    fs(g,lgrad(g,0,-h,0,h,'#b6ecff','#5ab4f0','#3a8ae0'),1.9);
    fOv(g,-w*.45,-h*.38,w*.28,h*.2,'rgba(255,255,255,.7)',0,-.5);
    eye(g,-6,-1,4.2,.8,.6); eye(g,7,-1,4.2,.8,.6);
    g.strokeStyle = OL; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.arc(1,6,2.8,.15,PI-.15); g.stroke();
    blushes(g,-12,13,6,3);
    g.restore();
  },
  sprout(g,o){
    const t = o.t, mv = o.anim === 'move' ? Math.sin(t*10) : 0, ls = Math.sin(t*4);
    [[-6,1],[6,-1]].forEach(([x,s]) => fRR(g,x-4,-8+(s*mv>0?-2:0),8,8,3,'#8a5a32',1.7));
    fOv(g,-12,-20+mv,3.4,5,'#7ed458',1.6,.3); fOv(g,12,-20-mv,3.4,5,'#7ed458',1.6,-.3);
    fOv(g,0,-20,14,14.5,lgrad(g,0,-34,0,-6,'#b4f080','#6cc84a'),1.9);
    [[-1,-1],[1,1]].forEach(([s]) => { g.save(); g.translate(0,-34); g.rotate(s*(.7+ls*.1)); fOv(g,0,-8,5,10,'#4ab84a',1.7,0); g.strokeStyle = C('#2a8a3a'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0,-1); g.lineTo(0,-15); g.stroke(); g.restore(); });
    eye(g,-5,-23,3.6,.5,.4); eye(g,6,-23,3.6,.5,.4); blushes(g,-9,10,-15,3);
    g.strokeStyle = OL; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.arc(.5,-17,2.4,.2,PI-.2); g.stroke();
  },
  stump(g,o){
    const t = o.t, mv = o.anim === 'move' ? Math.sin(t*8) : 0;
    [[-14,1],[0,-1],[14,1]].forEach(([x,s]) => { g.save(); g.translate(x,-6); g.rotate(s*mv*.25); fRR(g,-5,0,10,8,3,'#6a4020',1.7); g.restore(); });
    g.save(); g.translate(0,-8);
    g.beginPath(); g.moveTo(-23,0); g.quadraticCurveTo(-19,-18,-21,-40); g.lineTo(21,-40); g.quadraticCurveTo(19,-18,23,0); g.closePath(); fs(g,lgrad(g,-22,0,22,0,'#8a5a30','#b87e48','#7a4a28'),1.9);
    g.strokeStyle = C('#5a3418'); g.lineWidth = 1.6; [[-13,-4,-14,-32],[-5,-3,-6,-28],[8,-5,9,-30],[16,-4,15,-26]].forEach(l => { g.beginPath(); g.moveTo(l[0],l[1]); g.quadraticCurveTo(l[0]+2,(l[1]+l[3])/2,l[2],l[3]); g.stroke(); });
    fOv(g,0,-40,22,8,lgrad(g,0,-48,0,-32,'#e8c88a','#c89a5a'),1.9); g.strokeStyle = C('#a87a3a'); g.lineWidth = 1.2; [14,9,4].forEach(r => { ov(g,0,-40,r*1.5,r*.55); g.stroke(); });
    fOv(g,-12,-45,8,3.4,'#6ac84a',1.5); fOv(g,-7,-48,4,2.6,'#4aa84a',1.2);
    // face
    g.save(); g.translate(0,-22);
    [[-8,-1],[8,1]].forEach(([x,s]) => { g.save(); g.translate(x,0); g.rotate(s*.35); fOv(g,0,0,5,4.4,'#fff',1.5); fOv(g,s*-.8,.6,2.2,2.6,'#2a1a3a',0); g.restore(); });
    poly(g,[-14,-8,-3,-4,-3,-6,-13,-12],'#3a2010',1.2); poly(g,[14,-8,3,-4,3,-6,13,-12],'#3a2010',1.2);
    fRR(g,-7,6,14,6,3,'#4a1a2a',1.5); poly(g,[-5,6,-2,6,-3.5,9.5],'#fff',1); poly(g,[2,6,5,6,3.5,9.5],'#fff',1);
    g.restore();
    // arms
    [[-1],[1]].forEach(([s]) => { g.save(); g.translate(s*22,-26); g.rotate(s*(.9+mv*.15)); g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = OL; g.beginPath(); g.moveTo(0,0); g.lineTo(0,18); g.stroke(); g.lineWidth = 5; g.strokeStyle = C('#7a4a28'); g.stroke(); fOv(g,0,22,6.4,4.6,'#58b848',1.6); fOv(g,s*4,24,4.4,3.2,'#6ad058',1.4); g.restore(); });
    g.restore();
  },
  moth(g,o){
    const t = o.t, fl = Math.sin(t*16), bob = Math.sin(t*3)*3;
    g.save(); g.translate(0,bob);
    [[-1,0],[1,0]].forEach(([s]) => {
      g.save(); g.scale(1,.55+Math.abs(fl)*.5); g.translate(-4,-6);
      g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-8,-26,-30,-26,-24,-6); g.bezierCurveTo(-28,8,-8,12,0,4); g.closePath(); fs(g,lgrad(g,-26,-20,0,8,'#ffc8f0','#c88aff'),1.9);
      fOv(g,-16,-10,4.4,4.4,'#fff6c0',1.2); fOv(g,-10,2,3,3,'#8ae0ff',1.1);
      g.restore();
      if(s === -1){ g.save(); g.scale(-1,1); g.translate(-8,0); g.scale(1,.55+Math.abs(fl)*.5); g.globalAlpha = .75; g.beginPath(); g.moveTo(0,-6); g.bezierCurveTo(-8,-30,-34,-28,-26,-8); g.bezierCurveTo(-30,6,-8,10,0,0); g.closePath(); fs(g,'#a870e8',1.6); g.restore(); }
    });
    fOv(g,0,2,8.4,14,lgrad(g,0,-12,0,16,'#f0d8ff','#a888d8'),1.9);
    fOv(g,2,-14,8,7.6,'#f4e6ff',1.8);
    eye(g,-1,-15,3,.5,.3); eye(g,6,-15,3,.5,.3);
    g.strokeStyle = OL; g.lineWidth = 1.8; g.lineCap = 'round'; [[-3,1],[7,1]].forEach(([x],i) => { g.beginPath(); g.moveTo(x,-20); g.quadraticCurveTo(x+(i?6:-6),-30,x+(i?12:-10),-27); g.stroke(); });
    g.restore();
  },
  boar(g,o){
    const t = o.t, mv = o.anim === 'move' ? Math.sin(t*(o.charging ? 18 : 10)) : 0;
    g.save();
    [[-17,1],[-8,-1],[14,-1],[22,1]].forEach(([x,s],i) => { g.save(); g.translate(x,-14); g.rotate(s*mv*.5); fRR(g,-3.4,0,7,14,3,i%2 ? '#5a3a2a' : '#7a4a30',1.7); fRR(g,-4,11,8,4,1.5,'#2a1a1a',1.3); g.restore(); });
    g.beginPath(); g.moveTo(-32,-18); g.quadraticCurveTo(-34,-40,-6,-42); g.quadraticCurveTo(22,-44,34,-28); g.quadraticCurveTo(38,-14,26,-12); g.lineTo(-24,-10); g.quadraticCurveTo(-34,-10,-32,-18); g.closePath(); fs(g,lgrad(g,0,-44,0,-10,'#b27a4a','#7a4a2a'),1.9);
    for(let i = 0; i < 6; i++){ const x = -26 + i*9; poly(g,[x-4,-38+Math.abs(i-2.5)*1.2,x+1,-52+Math.abs(i-2.5)*1.2,x+5,-38+Math.abs(i-2.5)*1.2],'#4a8a3a',1.5); }
    fOv(g,38,-22,14,11.5,lgrad(g,0,-33,0,-10,'#c68a56','#8a5632'),1.9);
    fOv(g,49,-20,6.4,5.6,'#f0a0a0',1.6); fOv(g,47,-21,1,1.4,'#6a2a2a',0); fOv(g,51,-20,1,1.4,'#6a2a2a',0);
    poly(g,[44,-14,53,-6,49,-15],'#fffbe8',1.4); poly(g,[36,-14,40,-6,40,-15],'#fffbe8',1.3);
    fOv(g,34,-32,4.6,5,'#9a6038',1.6,-.3);
    fOv(g,41,-27,2.6,2.8,'#ff4a4a',1.3); fOv(g,41.4,-27,1,1.2,'#2a0a0a',0);
    g.strokeStyle = OL; g.lineWidth = 2; g.beginPath(); g.moveTo(37,-31); g.lineTo(45,-29); g.stroke();
    g.beginPath(); g.moveTo(-31,-24); g.quadraticCurveTo(-42,-30,-38,-40); g.lineWidth = 3.4; g.stroke(); g.strokeStyle = C('#7a4a2a'); g.lineWidth = 1.6; g.stroke();
    g.restore();
  },
  bat(g,o){
    const t = o.t, fl = Math.sin(t*14), bob = Math.sin(t*4)*3;
    g.save(); g.translate(0,bob);
    glow(g,0,0,34,'#5ae8ff',.28);
    [-1,1].forEach(s => { g.save(); g.scale(s,1); g.translate(5,-2); g.rotate(-.35*fl + .1);
      g.beginPath(); g.moveTo(0,-2); g.quadraticCurveTo(16,-24,34,-16); g.quadraticCurveTo(28,-10,32,-2); g.quadraticCurveTo(24,-4,22,6); g.quadraticCurveTo(14,0,12,10); g.quadraticCurveTo(6,4,0,8); g.closePath(); fs(g,lgrad(g,0,-20,30,10,'#4a4aa8','#2a2a6a'),1.9);
      g.strokeStyle = C('#7a7ae0'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(2,0); g.lineTo(30,-14); g.moveTo(3,2); g.lineTo(22,4); g.stroke(); g.restore(); });
    fOv(g,0,0,10,11,lgrad(g,0,-11,0,11,'#5a5ac0','#2a2a70'),1.9);
    poly(g,[-9,-7,-8,-18,-3,-10],'#3a3a90',1.6); poly(g,[9,-7,8,-18,3,-10],'#3a3a90',1.6);
    fOv(g,-4,-2,3,3.4,'#aaf8ff',1.2); fOv(g,4,-2,3,3.4,'#aaf8ff',1.2); fOv(g,-4,-2,1.2,1.6,'#0a3a5a',0); fOv(g,4,-2,1.2,1.6,'#0a3a5a',0);
    poly(g,[-4,5,-2.4,9,-.8,5],'#fff',1); poly(g,[.8,5,2.4,9,4,5],'#fff',1);
    g.restore();
  },
  pebblin(g,o){
    const t = o.t, mv = o.anim === 'move' ? Math.sin(t*6) : 0;
    [[-12,1],[12,-1]].forEach(([x,s]) => { g.save(); g.translate(x,-12); g.rotate(s*mv*.2); fRR(g,-8,0,16,12,5,'#6a6a88',1.8); g.restore(); });
    fOv(g,-27,-30+mv*2,8,10,'#7a7a9a',1.8); fOv(g,27,-30-mv*2,8,10,'#7a7a9a',1.8);
    g.beginPath(); g.moveTo(-22,-12); g.bezierCurveTo(-30,-30,-22,-50,0,-50); g.bezierCurveTo(22,-50,30,-30,22,-12); g.closePath(); fs(g,lgrad(g,0,-50,0,-12,'#a8a8c4','#6a6a8a'),1.9);
    g.strokeStyle = C('#4a4a68'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-14,-40); g.lineTo(-6,-30); g.lineTo(-12,-18); g.moveTo(10,-44); g.lineTo(14,-32); g.lineTo(8,-22); g.stroke();
    fOv(g,-10,-46,9,3.6,'#5ac84a',1.4); fOv(g,-4,-49,4,2.6,'#3aa83a',1.1);
    fOv(g,0,-38,13,10,lgrad(g,0,-48,0,-28,'#b8b8d4','#8a8aa8'),1.9);
    glow(g,-5,-38,10,'#7ae8ff',.5); glow(g,6,-38,10,'#7ae8ff',.5);
    fOv(g,-5,-38,3.2,3.6,'#aaf4ff',1.3); fOv(g,6,-38,3.2,3.6,'#aaf4ff',1.3);
    poly(g,[-19,-46,-26,-64,-12,-50],lgrad(g,0,-64,0,-46,'#d0c4ff','#8a7cf0'),1.6); poly(g,[16,-48,26,-66,22,-44],lgrad(g,0,-66,0,-46,'#d0c4ff','#8a7cf0'),1.6);
  },
  ember(g,o){
    const t = o.t, f = Math.sin(t*9), f2 = Math.sin(t*13+1), bob = Math.sin(t*3)*3;
    g.save(); g.translate(0,bob);
    glow(g,0,0,46,'#ff7a2a',.5);
    g.beginPath(); g.moveTo(0,-30-f*3); g.bezierCurveTo(14,-14,22,-2,15,12); g.bezierCurveTo(10,22,-10,22,-15,12); g.bezierCurveTo(-22,-2,-12,-16,0,-30-f*3); fs(g,lgrad(g,0,-30,0,22,'#ffb02a','#ff5a1a','#d8301a'),1.9);
    g.beginPath(); g.moveTo(0,-14-f2*2); g.bezierCurveTo(9,-4,13,4,9,13); g.bezierCurveTo(5,19,-5,19,-9,13); g.bezierCurveTo(-13,4,-8,-6,0,-14-f2*2); fs(g,lgrad(g,0,-14,0,18,'#fff0a0','#ffc83a'),1.4);
    eye(g,-5,2,3.6,.4,.4,'#fff'); eye(g,5,2,3.6,.4,.4,'#fff');
    g.strokeStyle = OL; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.arc(0,9,2.6,.2,PI-.2); g.stroke();
    for(let i = 0; i < 4; i++){ const a = t*2 + i*1.6; fOv(g,Math.cos(a)*22,Math.sin(a)*9-8-((t*20+i*9)%14),1.8,1.8,'#ffd04a',0); }
    g.restore();
  },
  boss(g,o){
    const t = o.t, up = o.armUp || 0, rage = o.rage ? 1 : 0, mv = o.anim === 'move' ? Math.sin(t*4) : 0, bre = Math.sin(t*2)*1.5;
    g.save();
    // roots / feet
    [[-60,1],[-30,-1],[30,1],[60,-1]].forEach(([x,s]) => { g.save(); g.translate(x,-6); g.rotate(s*.15*mv); g.beginPath(); g.moveTo(-10,0); g.quadraticCurveTo(-6,-26,x < 0 ? 8 : -8,-34); g.lineTo(x < 0 ? 22 : 4,-30); g.quadraticCurveTo(x < 0 ? 10 : 8,-8,x < 0 ? 24 : 10,0); g.closePath(); fs(g,'#6a4020',2.2); g.restore(); });
    // trunk
    g.beginPath(); g.moveTo(-64,-14); g.bezierCurveTo(-72,-70,-58,-130,-52,-156); g.lineTo(52,-156); g.bezierCurveTo(58,-130,72,-70,64,-14); g.closePath(); fs(g,lgrad(g,-64,0,64,0,'#6a4222','#a8703c','#5a361c'),2.4);
    g.strokeStyle = C('#4a2a14'); g.lineWidth = 2.2; [[-40,-20,-44,-100],[-18,-14,-22,-140],[20,-18,24,-130],[44,-22,46,-96],[0,-10,2,-60]].forEach(l => { g.beginPath(); g.moveTo(l[0],l[1]); g.bezierCurveTo(l[0]-6,(l[1]+l[3])/2,l[0]+8,(l[1]+l[3])/2,l[2],l[3]); g.stroke(); });
    [[-44,-130,'#4aa83a'],[40,-60,'#3a983a'],[-30,-40,'#58b848']].forEach(m => { fOv(g,m[0],m[1],18,7,m[2],1.6); });
    // face
    g.save(); g.translate(0,-104+bre);
    const ec = rage ? '#ff4a3a' : '#9aff6a';
    [[-24,-1],[24,1]].forEach(([x,s]) => { g.save(); g.translate(x,0); g.rotate(s*.3); fOv(g,0,0,14,10,'#2a1a10',1.8); glow(g,0,0,26,ec,.8); fOv(g,0,0,9,6.4,ec,1.2); fOv(g,s*-1,0,3,4.6,'#102a10',0); g.restore(); });
    poly(g,[-42,-16,-10,-6,-10,-12,-40,-28],'#2a1608',1.6); poly(g,[42,-16,10,-6,10,-12,40,-28],'#2a1608',1.6);
    g.beginPath(); g.moveTo(-26,22); g.quadraticCurveTo(0,38+up*8,26,22); g.quadraticCurveTo(0,10,-26,22); g.closePath(); fs(g,'#2a0a14',1.9);
    for(let i = -2; i <= 2; i++) poly(g,[i*8-3,19+Math.abs(i),i*8+3,19+Math.abs(i),i*8,27+Math.abs(i)*.5],'#f4ecd0',1.1);
    g.restore();
    // arms (pivot at shoulders)
    [-1,1].forEach(s => { g.save(); g.translate(s*58,-124+bre); g.rotate(s*(-.32 - up*2.75 + mv*.05));
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = OL; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(s*14,40,s*6,86); g.stroke(); g.lineWidth = 25; g.strokeStyle = C('#7a4a26'); g.stroke();
      g.lineWidth = 2; g.strokeStyle = C('#4a2a14'); g.beginPath(); g.moveTo(-3,18); g.quadraticCurveTo(s*9,44,s*3,74); g.stroke();
      for(let i = -2; i <= 2; i++){ g.save(); g.translate(s*6,86); g.rotate(i*.34); fRR(g,-3,0,6,24,3,'#6a4020',1.8); g.restore(); }
      fOv(g,s*14,40,8,3.6,'#5ac84a',1.5,.4);
      g.restore(); });
    // crown of leaves
    [[-52,-156,26],[-24,-170,30],[10,-176,32],[40,-164,28],[62,-146,20],[-70,-140,18],[-4,-150,28]].forEach((c,i) => { fOv(g,c[0],c[1]+Math.sin(t*1.5+i)*1.4,c[2],c[2]*.8,lgrad(g,0,c[1]-c[2],0,c[1]+c[2],i%2 ? '#6ad050' : '#4ab848','#2a8a3a'),2); });
    [[-30,-180],[20,-190],[50,-172],[-60,-160]].forEach(f => fOv(g,f[0],f[1],4,4,'#ffd0e8',1.2));
    g.restore();
  }
};
function paintMob(g, id, o){
  FL = o.flash || 0;
  const f = MOB_PAINT[id]; if(f) f(g, o);
  FL = 0;
}
