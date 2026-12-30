const fs = require('fs');
const code = fs.readFileSync('b_data.js','utf8');
const {MAPS, MOBS, NPCS} = new Function(code + '; return {MAPS, MOBS, NPCS};')();
let bad = 0;
for(const id in MAPS){
  const M = MAPS[id], P = M.plats.map(p => ({x1:p[0], x2:p[1], y:p[2], t:p[3]||'l'})), R = M.ropes.map(r => ({x:r[0], y1:r[1], y2:r[2]}));
  const ov = (a,b) => Math.min(a.x2,b.x2) - Math.max(a.x1,b.x1);
  const adj = P.map(() => new Set());
  P.forEach((a,i) => P.forEach((b,j) => { if(i===j) return;
    const dy = a.y - b.y; // positive: b is above a
    if(dy > 0 && dy <= 118 && ov(a,b) >= 40) adj[i].add(j);          // jump up
    if(dy < 0 && a.t !== 'g' && (ov(a,b) >= 1 || Math.max(a.x1,b.x1)-Math.min(a.x2,b.x2) <= 60)) adj[i].add(j); // drop/fall
    if(dy <= 0 && dy >= -118 && a.t === 'g' && false) adj[i].add(j);
    if(dy === 0 && Math.max(a.x1,b.x1)-Math.min(a.x2,b.x2) <= 120) adj[i].add(j); // hop gap on same level
  }));
  R.forEach(r => { const on = P.map((p,i) => (r.x >= p.x1 - 16 && r.x <= p.x2 + 16 && (Math.abs(p.y - r.y1) <= 8 || Math.abs(p.y - r.y2) <= 8)) ? i : -1).filter(i => i >= 0);
    if(on.length < 2) { console.log(id, 'ROPE joins <2 plats', JSON.stringify(r), on); bad++; }
    on.forEach(i => on.forEach(j => { if(i !== j) adj[i].add(j); })); });
  const seen = new Set([0]), q = [0]; while(q.length){ const i = q.pop(); adj[i].forEach(j => { if(!seen.has(j)){ seen.add(j); q.push(j); } }); }
  P.forEach((p,i) => { if(!seen.has(i)){ console.log(id, 'UNREACHABLE plat', i, JSON.stringify(M.plats[i])); bad++; } });
  // reverse: can we return to ground (always, falling) - check each plat reaches 0
  const back = P.map((_,i) => { const s = new Set([i]), q = [i]; while(q.length){ const k = q.pop(); adj[k].forEach(j => { if(!s.has(j)){ s.add(j); q.push(j); } }); } return s.has(0); });
  back.forEach((ok,i) => { if(!ok){ console.log(id, 'CANNOT RETURN from plat', i); bad++; } });
  (M.mobs||[]).forEach(([mid,pi,n]) => { if(!P[pi]) { console.log(id,'mob plat idx invalid',mid,pi); bad++; } else if(MOBS[mid].kind === 'dummy' || true){ const w = P[pi].x2 - P[pi].x1; if(w < 140) console.log(id, 'narrow plat for', mid, w); } });
  console.log(id, 'plats', P.length, 'ropes', R.length, 'mobs', (M.mobs||[]).reduce((a,m)=>a+m[2],0));
}
console.log(bad ? 'PROBLEMS: ' + bad : 'ALL CONNECTED');
