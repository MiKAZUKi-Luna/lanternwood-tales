/* ================= UI 3: settings, save/load, map travel, title, character creation, HUD build, touch ================= */
function saveSettings(){
  try{ localStorage.setItem('lw_set', JSON.stringify({sfx:AU.vol.sfx, mus:AU.vol.mus, muted:AU.muted, autoAP:G.autoAP, mmMin:UIS.mmMin, qt:UIS.qtMode, fx:FXQ.q})); }catch(e){}
}
function loadSettings(){
  try{
    const s = JSON.parse(localStorage.getItem('lw_set') || 'null'); if(!s) return;
    if(typeof s.sfx === 'number') AU.vol.sfx = clamp(s.sfx, 0, 1); if(typeof s.mus === 'number') AU.vol.mus = clamp(s.mus, 0, 1);
    AU.muted = !!s.muted; if(typeof s.autoAP === 'boolean') G.autoAP = s.autoAP; UIS.mmMin = !!s.mmMin; if(QT_MODES.includes(s.qt)) UIS.qtMode = s.qt; if(s.fx === 'low' || s.fx === 'high'){ FXQ.q = s.fx; FXQ.auto = false; }
  }catch(e){}
}
function hasSave(){ try{ return !!localStorage.getItem('lw_save'); }catch(e){ return false; } }
function saveGame(){
  const P = G.P; if(!P || G.mode !== 'play') return false;
  const d = {v:1, name:P.name, look:P.look, job:P.job, rank:P.rank, lv:P.lv, exp:P.exp, ap:P.ap, apLeft:P.apLeft, sps:P.sps, cheat:!!P.cheat, spv:P.spv, skills:P.skills, slots:P.slots, inv:P.inv, eq:P.eq, mesos:P.mesos, quests:Object.fromEntries(Object.entries(P.quests).map(([k, v]) => [k, v.done ? {done:true, prog:[]} : v])), pins:P.pins || {},
    hp:P.dead ? Math.ceil(P.maxHp*.5) : P.hp, mp:P.mp, kills:P.kills, playTime:P.playTime, ending:P.ending, denClear:P.denClear, denTier:P.denTier, mapId:G.mapId === 'bossden' ? 'hollow' : G.mapId.indexOf('dp_') === 0 ? 'village' : G.mapId, delve:P.delve};
  try{ localStorage.setItem('lw_save', JSON.stringify(d)); return true; }catch(e){ return false; }
}
function loadGame(){
  let d; try{ d = JSON.parse(localStorage.getItem('lw_save') || 'null'); }catch(e){ d = null; }
  if(!d || !d.name || !JOBS[d.job]) return null;
  const P = newPlayer(d.name, d.look);
  P.inv = {equip:[], use:[], etc:[]}; // wipe starter kit, then restore
  ['job','rank','lv','exp','apLeft','mesos','kills','playTime','ending','denClear','denTier'].forEach(k => { if(d[k] != null) P[k] = d[k]; });
  P.ap = Object.assign({str:4, dex:4, int:4, luk:4}, d.ap); P.skills = d.skills || {}; P.sps = d.sps ? Object.assign({b:0,j1:0,j2:0,j3:0}, d.sps) : {b:(d.rank||1)<2 && d.job==='beginner' ? (d.sp||0) : 0, j1:d.job!=='beginner' && (d.rank||1)<2 ? (d.sp||0) : 0, j2:(d.rank||1)>=2 ? (d.sp||0) : 0}; P.slots = (d.slots || []).concat(Array(8).fill(null)).slice(0, 8);
  ['equip','use','etc'].forEach(t => { P.inv[t] = ((d.inv || {})[t] || []).filter(e => e && ITEMS[e.id]); });
  P.eq = {}; Object.keys(d.eq || {}).forEach(sl => { const e = d.eq[sl]; if(e && ITEMS[e.id]) P.eq[sl] = e; });
  P.quests = d.quests || {}; P.pins = d.pins || {}; P.delve = d.delve || {tokens:0, best:0, ms:{}}; P.cheat = !!d.cheat;
  P.spv = d.spv || 1; if(P.spv < 2){ if(P.job !== 'beginner'){ if(P.rank >= 2) P.sps.j2 += Math.max(0, Math.min(P.lv, 40) - 20); if(P.rank >= 3) P.sps.j3 += Math.max(0, P.lv - 40); } P.spv = 2; }
  P.slots = P.slots.map(s => s && SK[s] ? s : null);
  P.buffs = {}; recalc(P); P.hp = clamp(d.hp != null ? d.hp : P.maxHp, 1, P.maxHp); P.mp = clamp(d.mp != null ? d.mp : P.maxMp, 0, P.maxMp);
  return {P, mapId: MAPS[d.mapId] ? d.mapId : 'village'};
}

/* ---------- map travel ---------- */
function goMap(id, portalId, instant){
  if(G.transition && !instant) return;
  if(G.run && id.indexOf('dp_') !== 0) endRun('exit');
  const fade = $('fade'), P = G.P;
  const doIt = () => {
    buildMap(id); const M = G.map;
    const p = G.portals.find(q => q.id === portalId) || G.portals.find(q => q.id === M.spawn) || G.portals[0];
    P.x = p.x + (p.x < M.W/2 ? 46 : -46); P.y = p.y; P.vx = 0; P.vy = 0; P.climb = null; P.atk = null; P.dash = null; P.dead = false; P.hurtT = 0; P.face = p.x < M.W/2 ? 1 : -1;
    P.plat = platUnder(P.x, P.y - 4) || G.plats[0]; P.y = P.plat.y; P.onGround = true; P.crouch = false;
    G.cam.x = 0; G.cam.y = 0; camUpdate(0, true);
    closeWin('shop'); hideTip(); UIS.scroll = null;
    $('boss').firstChild.textContent = ''; _hud.buffs = null;
    showBanner(M.name, M.range, 'map'); playMusic(M.bgm); G.mode = 'play'; G.transition = false; fade.style.opacity = 0;
    if(!instant) saveGame();
  };
  G.transition = true; G.mode = 'play'; fade.style.opacity = 1;
  if(instant) doIt(); else setTimeout(doIt, 380);
}
function usePortal(p){ if(p && p.depths === 'next'){ depthsPortal(p); return; } if(!p || !p.to) return; sfx('portal'); goMap(p.to, p.toPortal); }

/* ---------- HUD build ---------- */
let _hudBuilt = false;
const MB = [['inv','Inventory'], ['equip','Equip'], ['stat','Stats'], ['skill','Skills'], ['quest','Quests'], ['map','Map'], ['menu','Menu']];
function buildHud(){
  const mb = $('mb'); mb.innerHTML = '';
  MB.forEach(([w, lab]) => { const b = document.createElement('button'); b.dataset.w = w; b.textContent = lab; mb.appendChild(b); });
  const hint = document.createElement('button'); hint.textContent = '?'; hint.dataset.w = 'help'; mb.appendChild(hint);
  buildQuick(); refreshQuick();
  if(!_hudBuilt){
    _hudBuilt = true;
    mb.addEventListener('click', e => { const b = e.target.closest('button'); if(b && G.mode === 'play'){ toggleWin(b.dataset.w); } });
    $('mmtog').addEventListener('click', () => { UIS.mmMin = !UIS.mmMin; $('mm').classList.toggle('min', UIS.mmMin); $('mmtog').innerHTML = UIS.mmMin ? '+' : '&ndash;'; saveSettings(); sfx('click'); });
    wiresInit();
  }
  $('mm').classList.toggle('min', UIS.mmMin); $('mmtog').innerHTML = UIS.mmMin ? '+' : '&ndash;';
  $('chat').innerHTML = ''; _hud = {};
}

/* ---------- title ---------- */
const CR = {name:'', hs:0, hair:0, skin:1, top:0, t:0};
function crLook(){ return {hair:HAIR_COLORS[CR.hair], hs:HAIR_STYLES[CR.hs], skin:SKIN_TONES[CR.skin], top:SHIRT_COLORS[CR.top], bottom:'#3a3f58', shoes:'#6a4a3a'}; }
function resetUi(){
  G.run = null; closeAllWins(); closeDlg(); DLG.on = false; hideTip(); UIS.sel = null; UIS.scroll = null; UIS.skillSel = null; UIS.confirm = null;
  const e = $('endp'); if(e) e.remove();
}
function showTitle(){
  resetUi(); G.P = null; G.mode = 'title'; G.transition = false; $('hud').hidden = true; $('touch').hidden = true; $('fade').style.opacity = 0;
  buildMap('meadow'); G.mobs = []; G.slots = []; G.boss = null; G.drops = []; G.cam.x = 200; G.cam.y = 0; CR.preview = false;
  playMusic('title');
  const t = $('title'); t.hidden = false;
  t.innerHTML = '<h1>Lanternwood Tales</h1><div class="sub">A little side-scrolling adventure</div>' +
    '<button class="tb" id="tb_cont"' + (hasSave() ? '' : ' disabled style="opacity:.45;cursor:default"') + '>Continue</button><button class="tb" id="tb_new">New Game</button><button class="tb" id="tb_help">How to Play</button>' +
    '<div style="margin-top:14px;display:flex;gap:10px;align-items:center;justify-content:center"><button class="tb sm" id="tb_snd">' + (AU.muted ? 'Sound: Off' : 'Sound: On') + '</button></div>' +
    '<div style="position:absolute;bottom:12px;font-weight:700;font-size:12.5px;color:#ffe8b0;text-shadow:0 1px 3px #000;opacity:.85">Arrow keys move · Space jump · Z attack · All art and sound are generated in your browser</div>';
  $('tb_cont').onclick = () => { if(!hasSave()) return; unlockAudio(); sfx('click'); continueGame(); };
  $('tb_new').onclick = () => { unlockAudio(); sfx('click'); showCreate(); };
  $('tb_help').onclick = () => { unlockAudio(); sfx('click'); showHowTo(); };
  $('tb_snd').onclick = () => { unlockAudio(); AU.muted = !AU.muted; auApplyVol(); saveSettings(); $('tb_snd').textContent = AU.muted ? 'Sound: Off' : 'Sound: On'; if(!AU.muted) sfx('click'); };
}
function showHowTo(){
  const t = $('title'); t.innerHTML = '<div class="panel" style="width:480px"><h2>How to Play</h2><div class="helpg">' +
    ['←+→|Move', 'Space|Jump  (↓ + Space drops through a ledge)', '↑|Climb ropes, enter portals, talk to NPCs', 'Z|Basic attack', 'X+C+V+B+A+S+D+F|Skill quick slots', '1+2|HP / MP potion', 'I+E+T+K+Q+M|Windows', 'Esc|Close windows / menu'].map(s => { const [a, d] = s.split('|'); return '<span>' + a.split('+').map(x => '<span class="kbd">' + x + '</span>').join('') + '</span><span>' + d + '</span>'; }).join('') +
    '</div><div style="margin-top:10px;font-weight:700;font-size:13px;line-height:1.45">Defeat monsters for EXP, mesos and loot. Talk to NPCs marked with a glowing bulb to take quests. Reach Lv 10 to choose a job, and Lv 25 to rank up. At the far end of the Crystal Hollow waits the Elder Stump.</div><div style="text-align:center;margin-top:10px"><button class="tb sm" id="tb_back">Back</button></div></div>';
  $('tb_back').onclick = () => { sfx('click'); showTitle(); };
}
function showCreate(){
  const t = $('title'); CR.preview = true;
  const sw = (arr, key) => arr.map((c, i) => '<span class="sw' + (CR[key] === i ? ' on' : '') + '" data-k="' + key + '" data-i="' + i + '" style="background:' + c + '"></span>').join('');
  t.innerHTML = '<div class="panel" style="width:600px;display:flex;gap:20px;align-items:center"><div style="text-align:center"><canvas id="crcv" width="220" height="260" style="width:220px;height:260px;border-radius:12px;border:3px solid #b8924a;background:linear-gradient(#bfe6ff,#f6f0c8)"></canvas></div>' +
    '<div style="flex:1;min-width:0"><h2>Create your hero</h2><div class="row"><span>Name</span><input type="text" id="crname" maxlength="12" placeholder="Hero" value="' + CR.name.replace(/"/g, '') + '"></div>' +
    '<div class="row"><span>Hair style</span><span><button class="mini" id="hsL">&#9664;</button> <b id="hsn" style="display:inline-block;min-width:60px;text-align:center;text-transform:capitalize">' + HAIR_STYLES[CR.hs] + '</b> <button class="mini" id="hsR">&#9654;</button></span></div>' +
    '<div class="row"><span>Hair color</span><span>' + sw(HAIR_COLORS, 'hair') + '</span></div><div class="row"><span>Skin</span><span>' + sw(SKIN_TONES, 'skin') + '</span></div><div class="row"><span>Shirt</span><span>' + sw(SHIRT_COLORS, 'top') + '</span></div>' +
    '<div style="text-align:center;margin-top:12px"><button class="tb sm" id="crgo">Start Adventure</button> <button class="tb sm" id="crback" style="filter:saturate(.6)">Back</button></div></div></div>';
  const upd = () => { $('hsn').textContent = HAIR_STYLES[CR.hs]; t.querySelectorAll('.sw').forEach(s => s.classList.toggle('on', CR[s.dataset.k] === +s.dataset.i)); };
  t.querySelectorAll('.sw').forEach(s => s.onclick = () => { CR[s.dataset.k] = +s.dataset.i; sfx('click'); upd(); });
  $('hsL').onclick = () => { CR.hs = (CR.hs + HAIR_STYLES.length - 1) % HAIR_STYLES.length; sfx('click'); upd(); };
  $('hsR').onclick = () => { CR.hs = (CR.hs + 1) % HAIR_STYLES.length; sfx('click'); upd(); };
  $('crname').oninput = e => { CR.name = e.target.value; };
  $('crname').onkeydown = e => { e.stopPropagation(); if(e.key === 'Enter') $('crgo').click(); };
  $('crgo').onclick = () => { sfx('click'); startNewGame(); };
  $('crback').onclick = () => { sfx('click'); showTitle(); };
}
function drawCreatePreview(){
  const c = $('crcv'); if(!c || !CR.preview) return; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  g.save(); g.translate(110, 232); g.scale(3, 3); const lk = crLook();
  drawChar(g, {t:G.t, pose:'stand', look:lk, wt:'stick', wcol:'#b98a4f', face:'happy'}); g.restore();
}

/* ---------- starting / continuing ---------- */
function enterGame(P, mapId, portal){
  resetUi(); G.P = P; G.autoAP = G.autoAP !== false; G.kills = P.kills || 0; G.shake = 0; G.flash = 0; G.saveT = 0; CR.preview = false;
  $('title').hidden = true; $('title').innerHTML = ''; $('hud').hidden = false; $('boss').hidden = true; buildHud();
  G.mode = 'play'; G.transition = false; goMap(mapId, portal || 'west', true); updateHud(0);
  $('touch').hidden = !IS_TOUCH;
  G.keys = {}; G.edge = {};
}
function startNewGame(){
  const name = (CR.name || '').trim().replace(/[<>&"]/g, '') || 'Hero';
  const P = newPlayer(name, crLook()); enterGame(P, 'village', 'west');
  const fern = {def:NPCS.fern, id:'fern'}; P.x = 330; P.plat = G.plats[0]; P.y = P.plat.y; P.face = 1; camUpdate(0, true);
  setTimeout(() => {
    if(G.P !== P) return;
    npcSay(fern, 'Welcome to Lanternwood, ' + P.name + '! The lanterns here have burned for eighty years. A new face is always a good omen.', [{label:'Nice to meet you', fn:() => {
      npcSay(fern, "Use the arrow keys to walk, Space to jump, and Z to attack. Try them near the east gate, where Mossy Meadow begins. Snails there have been nibbling on my cabbages.", [{label:'I can help!', fn:() => {
        npcSay(fern, "Come talk to me whenever you like, I have errands for brave beginners. Pim sells potions, and Captain Rowan trains heroes who reach Lv 10. Good luck!", [{label:'See you around'}]); }}]); }}]);
  }, 700);
  saveGame();
}
function continueGame(){
  const r = loadGame(); if(!r){ logMsg('Save data could not be read.', '#ff9a9a'); return; }
  enterGame(r.P, r.mapId, 'west'); logMsg('Welcome back, ' + r.P.name + '!', '#ffe08a');
}

/* ---------- touch controls ---------- */
const IS_TOUCH = (() => { try{ return ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && matchMedia('(pointer:coarse)').matches); }catch(e){ return false; } })();
function buildTouch(){
  const t = $('touch'); t.innerHTML = '';
  const mk = (lab, x, y, code, o) => {
    const b = document.createElement('button'); b.textContent = lab; b.style.left = x + 'px'; b.style.top = y + 'px'; if(o && o.s){ b.style.width = b.style.height = o.s + 'px'; b.style.fontSize = '14px'; }
    const down = e => { e.preventDefault(); unlockAudio(); b.setPointerCapture && b.setPointerCapture(e.pointerId);
      if(o && o.slot != null){ if(canAct()) useSlot(o.slot); b.style.background = 'rgba(255,170,60,.6)'; return; }
      b.style.background = 'rgba(255,170,60,.6)'; if(!code) return; if(!G.keys[code]) G.edge[code] = true; G.keys[code] = true; };
    const up = e => { e.preventDefault(); if(code) G.keys[code] = false; b.style.background = ''; };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    t.appendChild(b); return b;
  };
  mk('◀', 10, 450, 'ArrowLeft'); mk('▼', 76, 450, 'ArrowDown'); mk('▶', 142, 450, 'ArrowRight'); mk('▲', 76, 392, 'ArrowUp');
  mk('Jump', 868, 452, 'Space'); mk('Atk', 938, 436, 'KeyZ');
  [0, 1, 2, 3].forEach(i => mk(QLAB[i], 782 + i*54, 388, null, {slot:i, s:46}));
  mk('HP', 10, 340, null, {slot:null, s:40}).addEventListener('pointerdown', () => quickPotion('hp'));
  mk('MP', 56, 340, null, {slot:null, s:40}).addEventListener('pointerdown', () => quickPotion('mp'));
}
