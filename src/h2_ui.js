/* ================= UI 2: windows, shop, dialogs, quests ================= */
const _url = {};
function itemURL(id){ if(!_url['i'+id]) _url['i'+id] = iconOf(id).toDataURL(); return _url['i'+id]; }
function skillURL(id){ if(!_url['s'+id]) _url['s'+id] = skillIcon(id).toDataURL(); return _url['s'+id]; }
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const EQLAB = {weapon:'Weapon', hat:'Cap', armor:'Tunic', shoes:'Boots', ring:'Ring'};

function slotHtml(tab, i, e){
  const sel = UIS.sel && UIS.sel.tab === tab && UIS.sel.i === i, tgt = UIS.scroll && tab === 'equip' && e;
  return '<div class="slot' + (sel ? ' sel' : '') + (tgt ? ' tgt' : '') + '" data-tab="' + tab + '" data-i="' + i + '">' + (e ? '<img src="' + itemURL(e.id) + '">' + (e.qty > 1 ? '<b>' + e.qty + '</b>' : '') : '') + '</div>';
}
WINDEFS.inv = {title:'Inventory', w:262, pos:[728,64], render(b){
  const P = G.P, tab = UIS.invTab, list = P.inv[tab];
  let h = '<div class="tabs">' + ['equip','use','etc'].map(t => '<button class="' + (t === tab ? 'on' : '') + '" data-a="tab" data-t="' + t + '">' + {equip:'Equip', use:'Use', etc:'Etc'}[t] + ' ' + P.inv[t].length + '/24</button>').join('') + '</div><div class="grid">';
  for(let i = 0; i < INV_CAP; i++) h += slotHtml(tab, i, list[i]);
  h += '</div>';
  const s = UIS.sel && UIS.sel.tab === tab ? list[UIS.sel.i] : null;
  if(s){ const it = ITEMS[s.id]; h += '<div class="mes" style="margin-top:8px"><span style="font-size:12.5px">' + it.name + '</span><span><button class="mini" data-a="useSel">' + (tab === 'equip' ? 'Equip' : tab === 'use' ? 'Use' : '--') + '</button><button class="mini" data-a="discard">' + (UIS.confirm === 'discard' ? 'Sure?' : 'Discard') + '</button></span></div>'; }
  if(UIS.scroll) h += '<div class="mes" style="color:#2a9a4a;font-size:12px">Select an item to scroll. <button class="mini" data-a="cancelScroll">Cancel</button></div>';
  h += '<div class="mes"><span>Mesos</span><span style="color:#b86a10">' + fmt(P.mesos) + '</span></div>';
  b.innerHTML = h;
}};
WINDEFS.equip = {title:'Equipment', w:268, pos:[444,64], render(b){
  const P = G.P, cell = sl => '<div class="eqs"><div class="slot' + (UIS.scroll && P.eq[sl] ? ' tgt' : '') + (P.eq[sl] ? '' : ' emp q-' + (sl === 'hat' ? 'hat' : sl)) + '" data-eq="' + sl + '">' + (P.eq[sl] ? '<img src="' + itemURL(P.eq[sl].id) + '">' : '') + '</div>' + EQLAB[sl] + '</div>';
  const st = P.st, jb = JOBS[P.job];
  b.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;align-items:center;justify-items:center"><div></div>' + cell('hat') + '<div style="grid-row:1/4;grid-column:3"><canvas id="eqprev" width="150" height="180" style="width:75px;height:90px;background:linear-gradient(#bfe6ff,#fff3d0);border-radius:8px;border:2px solid #b8924a"></canvas></div>' +
    cell('weapon') + cell('armor') + cell('ring') + cell('shoes') + '</div>' +
    '<div class="sec">Combat</div><div class="row"><span>Attack</span><b>' + st.watk + '</b></div><div class="row"><span>Magic Attack</span><b>' + st.matk + '</b></div><div class="row"><span>Defense</span><b>' + st.def + '</b></div>' +
    '<div style="font-size:11.5px;color:#7a5a3a;font-weight:700;margin-top:6px">Right-click or click a slot to unequip. Double-click gear in Inventory to equip it.</div>';
  const c = $('eqprev'); if(c){ const g = c.getContext('2d'); g.save(); g.translate(75, 168); g.scale(1.9, 1.9); const pl = playerLook(P); drawChar(g, {t:0, pose:'stand', wt:pl.wt, wcol:pl.wcol, look:pl.look, hat:pl.hat, topc:pl.topc, extra:pl.armored ? 'armor' : null, px:pl.px}); g.restore(); }
}};
WINDEFS.stat = {title:'Character', w:252, pos:[456,74], render(b){
  const P = G.P, st = P.st, jb = JOBS[P.job], ap = P.apLeft > 0;
  const row = (k, lab) => '<div class="row"><span>' + lab + (jb.pri === k ? ' <small style="color:#c8681c">main</small>' : '') + '</span><span><b>' + P.ap[k] + '</b> ' + (ap ? '<button class="mini plus" data-a="ap" data-s="' + k + '">+</button>' : '') + '</span></div>';
  const w = weaponOf(P), mag = w && WT[w.wt].mag, atk = mag ? st.matk : st.watk, max = Math.round(atk*(st[jb.pri]*4 + st[jb.sec])/40*st.dmgM), min = Math.round(max*st.mastery);
  b.innerHTML = '<div style="font:700 17px Fredoka,sans-serif;color:#c8481c">' + P.name + '</div><div style="font-weight:800;color:#7a5a3a;margin-bottom:6px">' + jb.ranks[P.rank-1] + '  ·  Lv ' + P.lv + '</div>' +
    '<div class="row"><span>HP</span><b>' + Math.ceil(P.hp) + ' / ' + P.maxHp + '</b></div><div class="row"><span>MP</span><b>' + Math.ceil(P.mp) + ' / ' + P.maxMp + '</b></div><div class="row"><span>EXP</span><b>' + (P.lv >= LV_CAP ? 'MAX' : fmt(P.exp) + ' / ' + fmt(expNeed(P.lv))) + '</b></div>' +
    '<div class="sec">Ability Points  <span style="color:#2a9a4a">AP ' + P.apLeft + '</span></div>' + row('str','STR') + row('dex','DEX') + row('int','INT') + row('luk','LUK') +
    '<div class="row"><span>Auto-assign AP to main stat</span><button class="mini" data-a="autoap">' + (G.autoAP ? 'ON' : 'OFF') + '</button></div>' +
    '<div class="sec">Combat</div><div class="row"><span>Damage (basic)</span><b>' + fmt(min) + ' ~ ' + fmt(max) + '</b></div><div class="row"><span>Defense</span><b>' + st.def + '</b></div><div class="row"><span>Critical rate</span><b>' + Math.round(st.crit*100) + '%</b></div><div class="row"><span>Speed / Jump</span><b>' + Math.round(st.speedM*100) + '% / ' + Math.round(st.jumpM*100) + '%</b></div>';
}};
function rankLockMsg(P, tab){
  if(P.job === 'beginner' || (tab !== 'j2' && tab !== 'j3')) return '';
  const need = tab === 'j2' ? 2 : 3; if(P.rank >= need) return '';
  const J = JOBS[P.job], lvReq = need === 2 ? 20 : 40, qid = (need === 2 ? 'q_rank_' : 'q_rank3_') + P.job, q = QUESTS[qid], rn = J.ranks[need - 1];
  let t = '<b>\uD83D\uDD12 ' + rn + ' skills are locked.</b> ';
  if(need === 3 && P.rank < 2) return t + 'First become ' + J.ranks[1] + ' (Lv 20 trial), then pass the Lv 40 trial.';
  const st = qState(qid);
  if(P.lv < lvReq) t += 'Reach <b>Lv ' + lvReq + '</b> (you are Lv ' + P.lv + '), then speak to Captain Rowan for <i>' + q.name + '</i>.';
  else if(st === 'avail') t += 'You are ready! Speak to <b>Captain Rowan</b> and accept <i>' + q.name + '</i> to rank up.';
  else if(st === 'active') t += 'Trial in progress: finish <i>' + q.name + '</i> (see the Quests window).';
  else if(st === 'ready') t += 'Trial complete! Return to <b>Captain Rowan</b> to rank up.';
  else t += 'Speak to Captain Rowan to take <i>' + q.name + '</i> and rank up.';
  return t + '<br><small>Any SP you earn before ranking up stays in the older tier\'s pool.</small>';
}
WINDEFS.skill = {title:'Skills', w:340, pos:[268, 40], render(b){
  const P = G.P, J = JOBS[P.job];
  const tabs = [['b','Beginner'], ['j1', P.job==='beginner' ? 'Job' : J.ranks[0]], ['j2', P.job==='beginner' ? 'Adv.' : J.ranks[1]], ['j3', P.job==='beginner' ? 'Master' : J.ranks[2]]];
  if(!tabs.some(t => t[0] === UIS.skTab)) UIS.skTab = 'b';
  let h = '<div class="sktabs">' + tabs.map(t => '<button class="sktab' + (UIS.skTab === t[0] ? ' on' : '') + '" data-a="sktab" data-t="' + t[0] + '">' + (t[1].length > 11 ? '<span style="font-size:10.5px;letter-spacing:-.3px">' + t[1] + '</span>' : t[1]) + '<i>' + (P.sps[t[0]] || 0) + '</i></button>').join('') + '</div>';
  const tab = UIS.skTab, pool = P.sps[tab] || 0;
  h += '<div class="mes" style="margin:4px 0"><span style="font-size:12.5px">' + (tab === 'b' ? 'Beginner skills' : P.job === 'beginner' ? 'Job skills' : tabs.find(t => t[0] === tab)[1] + ' skills') + '</span><span style="color:#2a9a4a">SP ' + pool + '</span></div>';
  let ids = [];
  if(tab === 'b') ids = JOB_SKILLS.beginner;
  else if(P.job !== 'beginner') ids = JOB_SKILLS[P.job].filter(i => SK[i].rank === (tab === 'j1' ? 1 : tab === 'j2' ? 2 : 3));
  const lockMsg = rankLockMsg(P, tab); if(lockMsg) h += '<div class="sklock">' + lockMsg + '</div>';
  h += '<div class="sklist">';
  if(P.job === 'beginner' && tab !== 'b') h += '<div style="font-weight:700;font-size:12.5px;color:#7a5a3a;padding:6px">' + (tab === 'j1' ? 'Reach Lv 10 and speak to Captain Rowan in Lanternwood Village to choose a job.' : 'Choose a job first. Advanced skills unlock with rank-up trials at Lv 20 and Lv 40.') + '</div>';
  ids.forEach(id => { const sk = SK[id], l = P.skills[id] || 0, can = learnable(P, sk);
    const lock = !can ? '<small style="color:#c8481c">' + (sk.rank > P.rank ? 'Unlocks at rank-up (Lv ' + sk.req + ')' : 'Requires Lv ' + sk.req) + '</small>' : '<small>' + sk.desc + '</small>';
    h += '<div class="skr' + (can ? '' : ' dis') + (UIS.skillSel === id ? ' sel' : '') + '" data-sk="' + id + '"' + (l > 0 ? ' draggable="true"' : '') + '><img src="' + skillURL(id) + '" draggable="false"><div class="t"><b>' + sk.name + ' <span style="font-size:11.5px;color:#8a6a4a">' + l + '/' + sk.max + '</span></b>' + lock + '</div>' + (can && pool > 0 && l < sk.max ? '<button class="mini plus" data-a="learn" data-id="' + id + '">+</button>' : '') + '</div>'; });
  h += '</div>';
  h += '<div class="mes" style="margin-top:6px"><button class="mini" data-a="clearslots">Clear slots</button><button class="mini" data-a="resetsk">' + (UIS.confirm === 'resetsk' ? 'Sure? ' : 'Reset skills ') + fmt(resetCost(P)) + ' mesos</button></div>';
  h += '<div style="font-size:11px;color:#7a5a3a;font-weight:700;margin-top:4px">Each tier has its own SP. Drag a learned skill onto a quick slot; drag a slot off the bar to remove it.</div>';
  b.innerHTML = h;
}};
WINDEFS.quest = {title:'Quests', w:340, pos:[232, 64], render(b){
  const P = G.P, ids = Object.keys(QUESTS); let h = '';
  const obj = id => QUESTS[id].obj.map((o,i) => { const n = questProg(id,i); return '<div class="' + (n >= o.n ? 'ok' : '') + '">' + (o.k === 'kill' ? 'Defeat ' + MOBS[o.m].name : 'Collect ' + ITEMS[o.i].name) + ': ' + n + ' / ' + o.n + '</div>'; }).join('');
  const act = ids.filter(i => { const s = qState(i); return s === 'active' || s === 'ready'; });
  h += '<div class="sec">In progress</div>' + (act.length ? act.map(id => '<div class="qrow"><div style="display:flex;justify-content:space-between;align-items:center"><b>' + QUESTS[id].name + '</b><button class="mini" data-a="pin" data-id="' + id + '">' + ((G.P.pins || {})[id] ? 'Unpin' : 'Pin') + '</button></div>' + obj(id) + '<div>' + (qState(id) === 'ready' ? '<span class="ok">Ready! Return to ' + NPCS[QUESTS[id].npc].name + '</span>' : 'Quest giver: ' + NPCS[QUESTS[id].npc].name) + '</div></div>').join('') : '<div style="font-weight:700;color:#7a5a3a">No active quests.</div>');
  const av = ids.filter(i => qState(i) === 'avail'); if(av.length) h += '<div class="sec">Available</div>' + av.map(id => '<div class="qrow"><b>' + QUESTS[id].name + '</b><div>Speak to ' + NPCS[QUESTS[id].npc].name + ' (Lv ' + QUESTS[id].lv + ')</div></div>').join('');
  b.innerHTML = h;
}};
WINDEFS.shop = {title:"Pim's General Store", w:580, pos:[220, 54], render(b){
  const P = G.P; let buy = '', sell = '';
  SHOP.forEach(id => { const it = ITEMS[id]; buy += '<div class="li" data-a="buy" data-id="' + id + '" data-tip="shop:' + id + '"><img src="' + itemURL(id) + '"><div class="n">' + it.name + (it.lv > 1 ? '<small>Req Lv ' + it.lv + '</small>' : '<small>' + (it.desc || '') + '</small>') + '</div><div class="p">' + fmt(it.price) + '</div></div>'; });
  ['equip','use','etc'].forEach(t => P.inv[t].forEach((e, i) => { const it = ITEMS[e.id], key = t + ':' + i; sell += '<div class="li" data-a="sell" data-t="' + t + '" data-i="' + i + '" data-tip="inv:' + t + ':' + i + '"><img src="' + itemURL(e.id) + '"><div class="n">' + it.name + (e.ups ? ' +' + e.ups : '') + (e.qty > 1 ? '<small>x' + e.qty + '</small>' : '') + '</div><div class="p">' + (UIS.confirm === 'sell' + key ? 'Sell?' : fmt(sellPrice(e))) + '</div></div>'; }));
  b.innerHTML = '<div class="shopc"><div><div class="sec" style="margin-top:0">Buy  <small style="text-transform:none;color:#8a6a4a">(shift+click: x10)</small></div><div class="list">' + buy + '</div></div><div><div class="sec" style="margin-top:0">Sell  <small style="text-transform:none;color:#8a6a4a">(equipment asks twice)</small></div><div class="list">' + (sell || '<div style="padding:10px;font-weight:700;color:#8a6a4a">Nothing to sell.</div>') + '</div></div></div><div class="mes"><span>Your mesos</span><span style="color:#b86a10;font-size:15px">' + fmt(P.mesos) + '</span></div>';
}};
WINDEFS.map = {title:'World Map', w:560, pos:[232, 70], render(b){
  const N = {village:[70,70], meadow:[185,160], grove:[310,80], hollow:[420,170], bossden:[490,80]}, ln = [['village','meadow'],['meadow','grove'],['grove','hollow'],['hollow','bossden']];
  b.innerHTML = '<div style="position:relative;height:250px;background:linear-gradient(#bfe6ff,#e6f6c8);border:2px solid #b8924a;border-radius:10px;overflow:hidden"><svg width="520" height="250" style="position:absolute;inset:0">' + ln.map(l => '<line x1="' + N[l[0]][0] + '" y1="' + N[l[0]][1] + '" x2="' + N[l[1]][0] + '" y2="' + N[l[1]][1] + '" stroke="#8a5a30" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>').join('') + '</svg>' +
    Object.keys(N).map(id => '<div class="mapn' + (G.mapId === id ? ' cur' : '') + '" style="left:' + N[id][0] + 'px;top:' + N[id][1] + 'px">' + MAPS[id].name + '<small>' + MAPS[id].range + (G.mapId === id ? ' · you are here' : '') + '</small></div>').join('') + '</div>' +
    '<div style="font-size:12.5px;color:#7a5a3a;font-weight:700;margin-top:8px">Walk to the glowing portals at the edges of each area and press <span class="kbd">↑</span>. A Homeward Scroll returns you to Lanternwood Village instantly.</div>';
}};
WINDEFS.menu = {title:'Menu', w:300, pos:[360, 70], render(b){
  b.innerHTML = '<div class="row"><span>Music volume</span><input type="range" min="0" max="100" value="' + Math.round(AU.vol.mus*100) + '" data-vol="mus"></div><div class="row"><span>Sound effects</span><input type="range" min="0" max="100" value="' + Math.round(AU.vol.sfx*100) + '" data-vol="sfx"></div>' +
    '<div class="row"><span>Sound</span><button class="mini" data-a="mute">' + (AU.muted ? 'Muted' : 'On') + '</button></div><div class="row"><span>Auto-assign AP</span><button class="mini" data-a="autoap">' + (G.autoAP ? 'ON' : 'OFF') + '</button></div>' +
    '<div class="row"><span title="Lantern light, fog, particles and foliage. Low is lighter on slow devices.">Visual effects</span><button class="mini" data-a="fxq">' + (FXQ.q === 'high' ? 'High' : 'Low') + '</button></div>' +
    '<div style="display:grid;gap:6px;margin-top:10px"><button class="tb sm" style="width:100%" data-a="help">How to Play</button><button class="tb sm" style="width:100%" data-a="save">Save Game</button><button class="tb sm" style="width:100%" data-a="title">Save &amp; Quit to Title</button></div><div style="font-size:11.5px;color:#7a5a3a;font-weight:700;margin-top:8px;text-align:center">The game auto-saves in this browser every 30 seconds.</div>' + (DEV.unlocked ? '<button class="tb sm" style="width:100%;margin-top:8px;background:linear-gradient(#5a3a7a,#3a2552);color:#ffe9a0" data-a="devopen">Dev Panel</button>' : '') + '<div data-a="ver" style="font-size:10.5px;color:#a88a62;font-weight:700;margin-top:6px;text-align:center;user-select:none;cursor:default">Lanternwood Tales v1.0</div>';
}};
WINDEFS.help = {title:'How to Play', w:420, pos:[300, 60], render(b){
  const k = (a, d) => '<span>' + a.split('+').map(x => '<span class="kbd">' + x + '</span>').join('') + '</span><span>' + d + '</span>';
  b.innerHTML = '<div class="helpg">' + k('←+→','Move') + k('Space','Jump  (↓ + Space drops through a ledge)') + k('↑','Climb ropes, enter portals, talk to NPCs') + k('↓','Crouch / climb down a rope') + k('Z','Basic attack (depends on your weapon)') + k('X+C+V+B+A+S+D+F','Skill quick slots (bind in Skills)') + k('1','Use best HP potion') + k('2','Use best MP potion') + k('I+E+T+K+Q+M','Inventory, Equipment, Character, Skills, Quests, Map') + k('Esc','Close windows / menu') + '</div>' +
    '<div class="sec">Tips</div><div style="font-weight:700;font-size:12.5px;line-height:1.5">Items drop where monsters fall and are picked up when you walk over them. Double-click gear to equip it, and use scrolls on equipment to raise its stats (60% success, one upgrade slot used per try). Complete quests from the exclamation-mark NPCs for rewards, and reach Lv 10 to choose a job from Captain Rowan.</div>';
}};
function winAction(a, ds, e){
  const P = G.P;
  if(a === 'tab'){ UIS.invTab = ds.t; UIS.sel = null; sfx('click'); }
  else if(a === 'useSel'){ if(UIS.sel) slotUse(UIS.sel.tab, UIS.sel.i); return; }
  else if(a === 'discard'){ if(!UIS.sel) return; if(UIS.confirm !== 'discard'){ UIS.confirm = 'discard'; setTimeout(() => { UIS.confirm = null; refreshWins(); }, 2000); sfx('click'); }
    else { P.inv[UIS.sel.tab].splice(UIS.sel.i, 1); UIS.sel = null; UIS.confirm = null; sfx('close'); } }
  else if(a === 'pin'){ P.pins = P.pins || {}; if(P.pins[ds.id]) delete P.pins[ds.id]; else P.pins[ds.id] = 1; _hud.qt = null; sfx('click'); }
  else if(a === 'cancelScroll'){ UIS.scroll = null; }
  else if(a === 'ap'){ addAP(ds.s); return; }
  else if(a === 'autoap'){ G.autoAP = !G.autoAP; if(G.autoAP && P.apLeft > 0){ P.ap[JOBS[P.job].pri] += P.apLeft; P.apLeft = 0; recalc(P); } sfx('click'); saveSettings(); }
  else if(a === 'resetsk'){ if(UIS.confirm !== 'resetsk'){ UIS.confirm = 'resetsk'; setTimeout(() => { if(UIS.confirm === 'resetsk'){ UIS.confirm = null; refreshWins(); } }, 2500); sfx('click'); } else { UIS.confirm = null; resetSkills(); } }
  else if(a === 'clearslots'){ P.slots = Array(8).fill(null); sfx('close'); refreshQuick(); }
  else if(a === 'ver'){ devTap(); return; }
  else if(a === 'devopen'){ if(DEV.unlocked){ closeWin('menu'); openWin('dev'); } return; }
  else if(a.startsWith('dv_')){ devAct(a, ds); return; }
  else if(a === 'fxq'){ FXQ.q = FXQ.q === 'high' ? 'low' : 'high'; FXQ.auto = false; saveSettings(); sfx('click'); }
  else if(a === 'sktab'){ UIS.skTab = ds.t; sfx('click'); }
  else if(a === 'learn'){ learnSkill(ds.id); e && e.stopPropagation(); return; }
  else if(a === 'buy'){ const id = ds.id, it = ITEMS[id], n = e.shiftKey && it.tab !== 'equip' ? 10 : 1; const cost = it.price*n;
    if(P.mesos < cost){ sfx('error'); logMsg('Not enough mesos.', '#ff9a9a'); } else if(!canAdd(P, id, n)){ sfx('error'); logMsg('Your inventory is full.', '#ff9a9a'); } else { P.mesos -= cost; addItem(P, id, n); sfx('buy'); } }
  else if(a === 'sell'){ const t = ds.t, i = +ds.i, en = P.inv[t][i]; if(!en) return; const key = 'sell' + t + ':' + i;
    if(t === 'equip' && UIS.confirm !== key){ UIS.confirm = key; setTimeout(() => { if(UIS.confirm === key){ UIS.confirm = null; refreshWins(); } }, 2200); sfx('click'); }
    else { const n = e.shiftKey && en.qty ? en.qty : 1; P.mesos += sellPrice(en)*n; if(en.qty){ en.qty -= n; if(en.qty <= 0) P.inv[t].splice(i, 1); } else P.inv[t].splice(i, 1); UIS.confirm = null; sfx('buy'); } }
  else if(a === 'mute'){ AU.muted = !AU.muted; auApplyVol(); if(!AU.muted) auResume(); saveSettings(); }
  else if(a === 'help'){ openWin('help'); return; }
  else if(a === 'save'){ saveGame(); logMsg('Game saved.', '#9affb0'); sfx('click'); return; }
  else if(a === 'title'){ saveGame(); closeAllWins(); showTitle(); return; }
  refreshWins();
}
function slotClick(tab, i){
  const P = G.P;
  if(UIS.scroll && tab === 'equip'){ const inst = P.inv.equip[i]; if(inst){ applyScroll(P, UIS.scroll, inst); if(!itemCount(P, UIS.scroll)) UIS.scroll = null; } refreshWins(); return; }
  UIS.sel = {tab, i}; sfx('click'); refreshWins();
}
function slotUse(tab, i){
  const P = G.P; if(tab === 'equip') equipFromInv(P, i); else if(tab === 'use') useItem(P, i); UIS.sel = null; refreshWins();
}
function eqClick(sl){
  const P = G.P;
  if(UIS.scroll){ const inst = P.eq[sl]; if(inst){ applyScroll(P, UIS.scroll, inst); if(!itemCount(P, UIS.scroll)) UIS.scroll = null; } refreshWins(); return; }
  unequip(P, sl); refreshWins();
}
document.addEventListener('input', e => { const v = e.target.dataset && e.target.dataset.vol; if(v){ AU.vol[v] = +e.target.value/100; auApplyVol(); saveSettings(); } });

/* ---------- NPC dialog ---------- */
const DLG = {on:false, who:null, full:'', pos:0, timer:null, choices:[], after:null};
function drawPortrait(who){
  const c = $('dcv'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(96, 232); g.scale(3.4, 3.4);
  let o;
  if(who.def){ const lk = who.def.look; const wtn = {fern:'staff', rowan:'sword'}[who.id]; o = {t:0, pose:'stand', look:{hair:lk.hair, hs:lk.hs, skin:lk.skin, top:lk.top, bottom:lk.bottom, shoes:'#6a4a3a'}, extra:who.def.extra, wt:wtn || null, wcol:'#ffd86a', face:'happy'}; }
  else { const pl = playerLook(G.P); o = {t:0, pose:'stand', wt:pl.wt, wcol:pl.wcol, look:pl.look, hat:pl.hat, topc:pl.topc, px:pl.px, face:'happy'}; }
  drawChar(g, o); g.restore();
}
function npcSay(who, text, choices, after){
  DLG.on = true; DLG.who = who; DLG.full = text; DLG.pos = 0; DLG.choices = choices || []; DLG.after = after || null;
  const el = $('dlg'); el.hidden = false; el.querySelector('.nm').textContent = who.def ? who.def.name : (who.name || ''); el.querySelector('.ti').textContent = who.def ? who.def.title : (who.title || '');
  el.querySelector('.tx').textContent = ''; el.querySelector('.ch').innerHTML = ''; el.querySelector('.nx').hidden = true; drawPortrait(who);
  clearInterval(DLG.timer); DLG.timer = setInterval(() => { DLG.pos += 2; el.querySelector('.tx').textContent = DLG.full.slice(0, DLG.pos); if(DLG.pos % 6 === 0) sfx('blip'); if(DLG.pos >= DLG.full.length){ clearInterval(DLG.timer); dlgFinish(); } }, 20);
}
function dlgFinish(){
  const el = $('dlg'); el.querySelector('.tx').textContent = DLG.full; DLG.pos = DLG.full.length;
  const ch = el.querySelector('.ch'); ch.innerHTML = ''; DLG.choices.forEach((c, i) => { const b = document.createElement('button'); b.textContent = (DLG.choices.length > 1 ? (i+1) + '. ' : '') + c.label; b.onclick = () => dlgPick(i); ch.appendChild(b); });
  el.querySelector('.nx').hidden = DLG.choices.length > 0;
}
function dlgPick(i){ const c = DLG.choices[i]; if(!c) return; sfx('click'); closeDlg(); if(c.fn) c.fn(); }
function closeDlg(){ clearInterval(DLG.timer); DLG.on = false; $('dlg').hidden = true; const a = DLG.after; DLG.after = null; if(a) a(); }
function dlgAdvance(){
  if(!DLG.on) return false; if(DLG.pos < DLG.full.length){ clearInterval(DLG.timer); dlgFinish(); return true; }
  if(DLG.choices.length === 1) dlgPick(0); else if(!DLG.choices.length) closeDlg(); return true;
}
function dlgKey(code){
  if(!DLG.on) return false;
  if(code === 'Space' || code === 'Enter') return dlgAdvance();
  if(code.startsWith('Digit') && DLG.pos >= DLG.full.length){ const n = +code.slice(5) - 1; if(DLG.choices[n]) dlgPick(n); return true; }
  if(code === 'Escape'){ closeDlg(); return true; }
  return true;
}
const denCleared = P => Math.max(P.denClear || 0, P.ending ? 1 : 0);
function mossDlg(who){
  const P = G.P, cl = denCleared(P), seals = itemCount(P, 'den_seal'), tier = Math.min(P.denTier || 1, Math.min(DEN_TIERS.length, cl + 1));
  sfx('click');
  if(cl < 1){ npcSay(who, "Few reach the Elder's Den, and fewer return. Fell Elder Stumpgrom once, and I will open the deeper trials to you.", [{label:'I will'}]); return; }
  npcSay(who, "The Den remembers every victory, " + P.name + ". Current trial: Tier " + tier + " (" + DEN_TIERS[tier - 1].n + "). You hold " + seals + " Warden Seals.", [
    {label:'Choose trial tier', fn:() => mossTier(who)}, {label:'Seal exchange', fn:() => mossShop(who)}, {label:'Goodbye'}]);
}
function mossTier(who){
  const P = G.P, cl = denCleared(P), cur = Math.min(P.denTier || 1, Math.min(DEN_TIERS.length, cl + 1)), ch = [];
  DEN_TIERS.forEach((T, i) => { const open = i <= cl; ch.push({label:'Tier ' + (i + 1) + ' ' + T.n + (i + 1 === cur ? '  [selected]' : open ? '' : '  (locked)'), fn:() => {
    if(!open){ npcSay(who, 'Clear Tier ' + i + ' first.', [{label:'Back', fn:() => mossTier(who)}]); return; }
    P.denTier = i + 1; npcSay(who, 'Tier ' + (i + 1) + ' it is. Elder Stumpgrom will have ' + Math.round(T.hp*100) + '% health and ' + Math.round(T.atk*100) + '% strength. Rewards grow with the tier. Enter the Den to begin.', [{label:'OK'}]); } }); });
  ch.push({label:'Back', fn:() => mossDlg(who)}); npcSay(who, 'Which trial will you face?', ch);
}
function mossShop(who){
  const P = G.P, cl = denCleared(P), seals = itemCount(P, 'den_seal'), ch = [];
  DEN_SHOP.forEach(([id, cost, need]) => ch.push({label:ITEMS[id].name + ' - ' + cost + ' seals' + (cl < need ? ' (clear Tier ' + need + ')' : ''), fn:() => {
    if(cl < need) npcSay(who, 'Clear Tier ' + need + ' first.', [{label:'Back', fn:() => mossShop(who)}]);
    else if(itemCount(P, 'den_seal') < cost) npcSay(who, 'You need ' + cost + ' Warden Seals.', [{label:'Back', fn:() => mossShop(who)}]);
    else if(!canAdd(P, id, 1)) npcSay(who, 'Make room in your equipment inventory first.', [{label:'Back', fn:() => mossShop(who)}]);
    else { removeItem(P, 'den_seal', cost); addItem(P, id, 1); sfx('buy'); npcSay(who, 'Wear it well.', [{label:'More', fn:() => mossShop(who)}, {label:'Done'}]); } } }));
  ch.push({label:'Back', fn:() => mossDlg(who)});
  npcSay(who, 'Seals: ' + seals + '. Each ring is stronger than any gear found in the wild. Mythic rings need the hardest trial.', ch);
}
const NPC_CHAT = {
  ona:["The deeper you go, the quieter it gets. Then it gets loud."],
  moss:["The Elder's roots grow deeper each time he falls. Be ready.","Seals are only given to those who finish the fight."],
  fern:["I've watched Lanternwood grow for eighty years. The lanterns have never once gone out.","The road east leads through the meadow, the grove, and the Crystal Hollow. Mind the Elder Stump at the very end."],
  pim:["Potions are cheap, adventure is not! Keep a few Red Potions in your pocket. Press 1 to drink one.","Scrolls can make your gear stronger, but they only work if you have upgrade slots left.","I buy what you don't need, too. Shell collections are all the rage."],
  rowan:["A hero is not made by a weapon, but by what they choose to protect.","At Lv 10 you may choose a path. At Lv 20 and again at Lv 40 you can rank up and unlock stronger skills."],
  wren:["Shh. The grove listens. Stay on the high ledges when the boars are charging.","See those glowing mushrooms? They mark old fairy paths."],
  gus:["Crystals grow where lightning once struck deep underground. Beautiful, but the Pebblins are touchy about them.","If you ever see an Embersprite, aim carefully. They're fast, and they spit fire."]
};
function openNpc(id){
  const def = NPCS[id], who = {def, id}, P = G.P, opts = [];
  if(id === 'moss') return mossDlg(who);
  if(id === 'ona') return onaDlg(who);
  const qs = Object.keys(QUESTS).filter(q => QUESTS[q].npc === id);
  qs.filter(q => qState(q) === 'ready').forEach(q => opts.push({label:'[Complete] ' + QUESTS[q].name, fn:() => questDlg(who, q)}));
  qs.filter(q => qState(q) === 'avail').forEach(q => opts.push({label:'[Quest] ' + QUESTS[q].name + '  (Lv ' + QUESTS[q].lv + ')', fn:() => questDlg(who, q)}));
  qs.filter(q => qState(q) === 'active').forEach(q => opts.push({label:'[In progress] ' + QUESTS[q].name, fn:() => questDlg(who, q)}));
  if(id === 'pim') opts.push({label:'Open shop', fn:() => openWin('shop')});
  if(id === 'rowan' && P.job === 'beginner'){ if(P.lv >= 10) opts.unshift({label:'[Job] Choose my path', fn:() => jobDlg(who)}); else opts.push({label:'About jobs', fn:() => npcSay(who, "Come back at Lv 10, and I'll show you the four paths: Warrior, Mage, Archer and Thief. Train in Mossy Meadow until then.", [{label:'OK'}])}); }
  opts.push({label:'Chat', fn:() => { const l = NPC_CHAT[id]; npcSay(who, l[Math.floor(Math.random()*l.length)], [{label:'Back', fn:() => openNpc(id)}]); }}); opts.push({label:'Goodbye'});
  const greet = {fern:'Ah, ' + P.name + '. What brings you to an old elder?', pim:"Welcome to Pim's General Store!", rowan:'Ready to grow stronger, ' + P.name + '?', wren:'Quiet steps, friend. What do you need?', gus:"Watch your head down here! What can I do for you?"}[id];
  sfx('click'); npcSay(who, greet, opts);
}
function questDlg(who, qid){
  const q = QUESTS[qid], s = qState(qid), back = () => openNpc(who.id);
  const objTxt = '\n\n' + q.obj.map((o,i) => (o.k === 'kill' ? 'Defeat ' + MOBS[o.m].name : 'Collect ' + ITEMS[o.i].name) + ' (' + questProg(qid, i) + '/' + o.n + ')').join('\n');
  const rew = '\nReward: ' + fmt(q.rew.exp) + ' EXP, ' + fmt(q.rew.mesos) + ' mesos' + (q.rew.items ? ', ' + q.rew.items.map(([i,n]) => ITEMS[i].name + (n > 1 ? ' x' + n : '')).join(', ') : '') + (q.rew.rank ? ', RANK UP' : '');
  if(s === 'avail') npcSay(who, q.t.start + objTxt + rew, [{label:'Accept', fn:() => { acceptQuest(qid); }}, {label:'Not now', fn:back}]);
  else if(s === 'active') npcSay(who, q.t.prog + objTxt, [{label:'OK', fn:back}]);
  else if(s === 'ready') npcSay(who, q.t.done + rew, [{label:'Claim reward', fn:() => { if(completeQuest(qid)) npcSay(who, 'Well done, ' + G.P.name + '!', [{label:'Thanks', fn:back}]); else back(); }}]);
}
function jobDlg(who){
  const opts = ['warrior','mage','archer','thief'].map(j => ({label:JOBS[j].name, fn:() => npcSay(who, JOBS[j].name + ': ' + JOBS[j].blurb + '\n\nBecome a ' + JOBS[j].name + '? This choice is permanent.', [{label:'Become a ' + JOBS[j].name, fn:() => { changeJob(j); npcSay(who, 'Rise, ' + JOBS[j].name + '! Take this weapon and some supplies. Open Skills (K) and spend your new skill points.', [{label:'Thank you!'}]); }}, {label:'Back', fn:() => jobDlg(who)}])}));
  opts.push({label:'Not yet', fn:() => openNpc(who.id)});
  npcSay(who, "You've come far. Four paths lie before you. Which calls to you?", opts);
}
function showDeath(){
  const P = G.P; npcSay({name:P.name, title:'Defeated'}, 'You have fallen... Your wounds are tended in Lanternwood Village. (You lost a little EXP.)', [{label:'Return to the village', fn:respawnPlayer}]);
}
function showEnding(){
  const P = G.P, mins = Math.max(1, Math.round(P.playTime/60)), el = document.createElement('div'); el.id = 'endp'; el.className = 'panel';
  el.style.cssText = 'position:absolute;left:50%;top:50%;width:440px;margin:-150px 0 0 -220px;z-index:16;text-align:center';
  el.innerHTML = '<h2 style="font-size:34px;margin:0 0 6px">The Elder Stump Sleeps</h2><div style="font-weight:700;line-height:1.5">Lanternwood will sing of ' + P.name + ' the ' + JOBS[P.job].ranks[P.rank-1] + ' for a thousand years.</div><div class="row" style="margin-top:12px"><span>Level</span><b>' + P.lv + '</b></div><div class="row"><span>Monsters defeated</span><b>' + fmt(P.kills) + '</b></div><div class="row"><span>Play time</span><b>' + mins + ' min</b></div><div class="row"><span>Quests completed</span><b>' + Object.values(P.quests).filter(q => q.done).length + ' / ' + Object.keys(QUESTS).length + '</b></div><button class="tb sm" style="margin-top:14px" id="endok">Keep Exploring</button>';
  $('stage').appendChild(el); sfx('victory'); $('endok').onclick = () => { el.remove(); sfx('click'); };
}
