/* ================= Hidden dev panel (tap the version text in Menu 7 times) ================= */
const DEV = {taps:0, last:0, unlocked:(function(){ try{ return localStorage.getItem('lw_dev') === '1'; }catch(e){ return false; } })(), god:false, inf:false, kill:false, log:['Type "help" for commands.']};
function devTap(){
  const n = performance.now(); DEV.taps = (n - DEV.last < 1300) ? DEV.taps + 1 : 1; DEV.last = n;
  try{ unlockAudio(); tone(420 + DEV.taps*95, .07, {type:'square', vol:.05}); }catch(e){}
  if(DEV.taps >= 7){ DEV.taps = 0; DEV.unlocked = true; try{ localStorage.setItem('lw_dev', '1'); }catch(e){} try{ sfx('scrollOk'); }catch(e){} logMsg('A hidden lantern flickers to life... (Dev panel)', '#ffd66b'); openWin('dev'); }
  else if(DEV.taps >= 3) logMsg((7 - DEV.taps) + ' more tap' + (7 - DEV.taps > 1 ? 's' : '') + '...', '#c9b8ff');
}
function devMark(){ const P = G.P; if(P && !P.cheat){ P.cheat = true; logMsg('Cheats used: this save is now marked.', '#ff9a9a'); } }
function devOut(s){ DEV.log.push(String(s)); if(DEV.log.length > 40) DEV.log.shift(); }
function devPool(){ const P = G.P; return P.job === 'beginner' ? 'b' : (P.rank >= 2 ? 'j2' : 'j1'); }
function devSpTotals(P){
  const lv = P.lv, o = {b:Math.max(0, Math.min(lv, 9) - 1), j1:0, j2:0, j3:0};
  if(P.job !== 'beginner'){ if(lv >= 10) o.j1 = 3 + 3*(Math.min(lv, 20) - 9); if(P.rank >= 2) o.j2 = 6 + 2*Math.max(0, Math.min(lv, 40) - 20); if(P.rank >= 3) o.j3 = 6 + 2*Math.max(0, lv - 40); }
  return o;
}
function devRebuildSp(P){
  const tot = devSpTotals(P), spent = {b:0, j1:0, j2:0, j3:0};
  for(const id in P.skills) if(SK[id]) spent[spKey(SK[id])] += P.skills[id];
  for(const k in tot) P.sps[k] = Math.max(0, tot[k] - spent[k]);
}
function devSetClass(job, rank){
  const P = G.P; devMark(); P.job = job; P.rank = job === 'beginner' ? 1 : rank;
  P.skills = {}; P.slots = P.slots.map(x => x && SK[x] ? null : x); P.buffs = {}; P.cd = {};
  P.ap = {str:4, dex:4, int:4, luk:4}; P.apLeft = 5*(P.lv - 1); if(G.autoAP){ P.ap[JOBS[job].pri] += P.apLeft; P.apLeft = 0; }
  devRebuildSp(P);
  // matching weapon for the new class, best tier for the current level
  const w = P.eq.weapon; if(w && ITEMS[w.id].job !== job){ unequip(P, 'weapon'); }
  if(!P.eq.weapon){ const t = job === 'beginner' ? 0 : P.lv >= 50 ? 6 : P.lv >= 40 ? 5 : P.lv >= 32 ? 4 : P.lv >= 24 ? 3 : P.lv >= 16 ? 2 : P.lv >= 8 ? 1 : 0, wid = job === 'beginner' ? 'stick_0' : JOBS[job].wt + '_' + t;
    let i = P.inv.equip.findIndex(e => e.id === wid); if(i < 0){ addItem(P, wid, 1); i = P.inv.equip.findIndex(e => e.id === wid); } if(i >= 0) equipFromInv(P, i); }
  recalc(P); P.hp = P.maxHp; P.mp = P.maxMp; sfx('levelup'); G.flash = .3; refreshWins();
}
function devRun(line){
  const P = G.P; line = (line || '').trim(); if(!line) return; devOut('> ' + line);
  const [c, ...a] = line.split(/\s+/), n = parseInt(a[0], 10), cmd = c.toLowerCase();
  const num = () => { if(isNaN(n)){ devOut('Needs a number.'); return false; } return true; };
  const C = {
    help(){ devOut('class JOB [RANK] | fixsp | delve N | money N | level N | exp N | ap N | sp N | item ID [qty] | warp MAP | job NAME | rank | skills | quests | god | inf | kill | heal | maps | items | flag'); },
    money(){ if(!num()) return; P.mesos = Math.max(0, P.mesos + n); devOut('Mesos: ' + P.mesos); devMark(); },
    exp(){ if(!num()) return; gainExp(n); devOut('Lv ' + P.lv); devMark(); },
    level(){ if(!num()) return; const t = Math.min(LV_CAP, n); if(t <= P.lv){ devOut('Level can only go up (now ' + P.lv + ').'); return; } while(P.lv < t) levelUp(); P.exp = 0; devRebuildSp(P); P.hp = P.maxHp; P.mp = P.maxMp; devOut('Lv ' + P.lv); devMark(); },
    ap(){ if(!num()) return; P.apLeft += n; devOut('AP left: ' + P.apLeft); devMark(); },
    sp(){ if(!num()) return; const k = devPool(); P.sps[k] += n; devOut('SP (' + k + '): ' + P.sps[k]); devMark(); },
    item(){ const id = a[0], q = Math.max(1, parseInt(a[1], 10) || 1); if(!ITEMS[id]){ devOut('Unknown item. Try "items".'); return; } if(!canAdd(P, id, q)){ devOut('Inventory full.'); return; } addItem(P, id, q); devOut('+' + q + ' ' + ITEMS[id].name); devMark(); },
    warp(){ if(!MAPS[a[0]]){ devOut('Unknown map. Try "maps".'); return; } devMark(); goMap(a[0]); devOut('Warping to ' + MAPS[a[0]].name); },
    class(){ const j = (a[0] || '').toLowerCase(), r = parseInt(a[1], 10) || P.rank; if(!['beginner','warrior','mage','archer','thief','devil'].includes(j)){ devOut('class beginner|warrior|mage|archer|thief|devil [rank 1-3]'); return; } devSetClass(j, Math.max(1, Math.min(3, r))); devOut('Class: ' + JOBS[j].name + ' rank ' + P.rank + '. SP rebuilt, skills reset.'); },
    fixsp(){ devRebuildSp(P); devOut('SP pools rebuilt for Lv ' + P.lv + ' rank ' + P.rank + ': ' + JSON.stringify(P.sps)); devMark(); },
    job(){ const j = (a[0] || '').toLowerCase(); if(!['warrior','mage','archer','thief','devil'].includes(j)){ devOut('warrior | mage | archer | thief | devil'); return; } if(P.job !== 'beginner'){ devOut('Already a ' + JOBS[P.job].name + '.'); return; } if(P.lv < 10){ while(P.lv < 10) levelUp(); } changeJob(j); devOut('Job: ' + JOBS[j].name); devMark(); },
    rank(){ if(P.job === 'beginner'){ devOut('Pick a job first.'); return; } if(P.rank >= 3){ devOut('Already at the top rank.'); return; } P.rank++; P.sps['j' + P.rank] += 6; recalc(P); devOut('Rank: ' + JOBS[P.job].ranks[P.rank - 1]); devMark(); },
    skills(){ let k = 0; Object.values(SK).forEach(s => { if(learnable(P, s) && (P.skills[s.id] || 0) < s.max){ P.skills[s.id] = s.max; k++; } }); recalc(P); devOut('Maxed ' + k + ' skills.'); devMark(); },
    quests(){ let k = 0; Object.keys(QUESTS).forEach(id => { const s = qState(id); if(s === 'avail'){ acceptQuest(id); } const st = P.quests[id]; if(st && !st.done){ QUESTS[id].obj.forEach((o, i) => { if(o.k === 'kill') st.prog[i] = o.n; else if(itemCount(P, o.i) < o.n && canAdd(P, o.i, o.n)) addItem(P, o.i, o.n - itemCount(P, o.i)); }); if(completeQuest(id)) k++; } }); devOut('Completed ' + k + ' quests.'); devMark(); },
    god(){ DEV.god = !DEV.god; devOut('God mode ' + (DEV.god ? 'ON' : 'OFF')); if(DEV.god) devMark(); },
    kill(){ DEV.kill = !DEV.kill; devOut('One-hit kill ' + (DEV.kill ? 'ON' : 'OFF')); if(DEV.kill) devMark(); },
    delve(){ if(!num()) return; P.delve = P.delve || {tokens:0,best:0,ms:{}}; P.delve.tokens += n; devOut('Delve tokens: ' + P.delve.tokens); devMark(); },
    heal(){ P.hp = P.maxHp; P.mp = P.maxMp; devOut('Restored.'); },
    inf(){ DEV.inf = !DEV.inf; devOut('Unlimited HP/MP ' + (DEV.inf ? 'ON' : 'OFF')); if(DEV.inf){ P.hp = P.maxHp; P.mp = P.maxMp; devMark(); } },
    maps(){ devOut(Object.keys(MAPS).join(', ')); },
    items(){ devOut(Object.keys(ITEMS).join(', ')); },
    flag(){ devOut(P.cheat ? 'This save is marked as cheated.' : 'Clean save.'); }
  };
  if(C[cmd]) C[cmd](); else devOut('Unknown command. Type "help".');
  refreshWins();
}
function devAct(a, ds){
  const P = G.P;
  if(a === 'dv_run'){ const i = document.getElementById('dv_in'); if(i){ const v = i.value; i.value = ''; devRun(v); } return; }
  if(a === 'dv_cmd'){ devRun(ds.c); return; }
  if(a === 'dv_item'){ const s = document.getElementById('dv_item'), q = document.getElementById('dv_qty'); if(s) devRun('item ' + s.value + ' ' + (q ? q.value : 1)); return; }
  if(a === 'dv_warp'){ const s = document.getElementById('dv_warp'); if(s) devRun('warp ' + s.value); return; }
  if(a === 'dv_lvl'){ const s = document.getElementById('dv_lvl'); if(s) devRun('level ' + s.value); return; }
}
WINDEFS.dev = {title:'Dev Lantern', w:372, pos:[300, 6], render(b){
  const P = G.P, old = document.getElementById('dv_in'), keep = old ? old.value : '', had = old && document.activeElement === old, sv = {}; ['dv_item','dv_qty','dv_warp','dv_lvl'].forEach(k => { const e = document.getElementById(k); if(e) sv[k] = e.value; });
  const btn = (t, c, on) => '<button class="mini' + (on ? ' on' : '') + '" data-a="dv_cmd" data-c="' + c + '">' + t + '</button>';
  const opts = (tab) => Object.values(ITEMS).filter(i => i.tab === tab).map(i => '<option value="' + i.id + '">' + i.name + '</option>').join('');
  b.innerHTML =
    '<div class="mes" style="margin:0 0 4px"><span>Lv ' + P.lv + ' · ' + fmt(P.mesos) + ' mesos</span><span style="color:' + (P.cheat ? '#c8481c' : '#2a9a4a') + '">' + (P.cheat ? 'CHEATED' : 'clean') + '</span></div>' +
    '<div class="sec">Level</div><div class="row"><span>' + btn('+1 Lv', 'level ' + Math.min(LV_CAP, P.lv + 1)) + btn('+5 Lv', 'level ' + Math.min(LV_CAP, P.lv + 5)) + btn('Max', 'level ' + LV_CAP) + '</span><span><input id="dv_lvl" type="number" min="1" max="' + LV_CAP + '" value="' + Math.min(LV_CAP, P.lv + 1) + '" style="width:48px"> <button class="mini" data-a="dv_lvl">Set</button></span></div>' +
    '<div class="sec">Class (switch freely)</div><div class="row"><span>' + ['beginner','warrior','mage','archer','thief','devil'].map(j => btn(JOBS[j].name, 'class ' + j + ' ' + P.rank, P.job === j)).join('') + '</span></div>' +
    '<div class="row"><span>' + [1,2,3].map(r => btn('Rank ' + r, 'class ' + P.job + ' ' + r, P.rank === r && P.job !== 'beginner')).join('') + btn('Rebuild SP', 'fixsp') + '</span></div>' +
    '<div class="sec">Mesos</div><div class="row"><span>' + btn('+10k', 'money 10000') + btn('+100k', 'money 100000') + btn('+1M', 'money 1000000') + '</span></div>' +
    '<div class="sec">Points</div><div class="row"><span>' + btn('+10 AP', 'ap 10') + btn('+10 SP', 'sp 10') + btn('+50 SP', 'sp 50') + '</span><span style="font-size:11.5px">SP goes to current tier</span></div>' +
    '<div class="sec">Items</div><div class="row"><select id="dv_item" style="max-width:180px"><optgroup label="Use">' + opts('use') + '</optgroup><optgroup label="Equip">' + opts('equip') + '</optgroup><optgroup label="Etc">' + opts('etc') + '</optgroup></select><span><input id="dv_qty" type="number" min="1" value="10" style="width:44px"> <button class="mini" data-a="dv_item">Add</button></span></div>' +
    '<div class="sec">Warp</div><div class="row"><select id="dv_warp" style="max-width:220px">' + Object.values(MAPS).filter(m => m.id.indexOf('dp_') !== 0).map(m => '<option value="' + m.id + '">' + m.name + '</option>').join('') + '</select><button class="mini" data-a="dv_warp">Go</button></div>' +
    '<div class="sec">Test tools</div><div class="row"><span>' + btn('God ' + (DEV.god ? 'ON' : 'OFF'), 'god', DEV.god) + btn('One-hit ' + (DEV.kill ? 'ON' : 'OFF'), 'kill', DEV.kill) + btn('Unlimited HP/MP ' + (DEV.inf ? 'ON' : 'OFF'), 'inf', DEV.inf) + '</span></div>' +
    '<div class="row"><span>' + btn('Max skills', 'skills') + btn('Finish quests', 'quests') + btn('Rank up', 'rank') + '</span></div>' +
    '<div class="sec">Console</div><div class="dvlog">' + DEV.log.slice(-8).map(s => '<div>' + s.replace(/</g, '&lt;') + '</div>').join('') + '</div>' +
    '<div class="row"><input id="dv_in" type="text" placeholder="help" autocomplete="off" spellcheck="false" style="flex:1;min-width:0"><button class="mini" data-a="dv_run">Run</button></div>';
  const i = document.getElementById('dv_in'); if(i){ i.value = keep; i.onkeydown = e => { e.stopPropagation(); if(e.key === 'Enter'){ const v = i.value; i.value = ''; devRun(v); } }; if(had) i.focus(); }
  for(const k in sv){ const e = document.getElementById(k); if(e) e.value = sv[k]; }
  const l = b.querySelector('.dvlog'); if(l) l.scrollTop = 1e6;
}};
setInterval(() => {
  let f = document.getElementById('devflag'); const on = G.P && G.P.cheat && G.mode === 'play';
  if(on && !f){ f = document.createElement('div'); f.id = 'devflag'; f.textContent = 'DEV'; f.title = 'Cheats used on this save'; document.body.appendChild(f); }
  if(f) f.hidden = !on;
}, 1000);
