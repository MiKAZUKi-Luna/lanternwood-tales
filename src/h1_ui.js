/* ================= UI 1: HUD, chat, banners, minimap, tooltips, window framework ================= */
const $ = id => document.getElementById(id);
const UIS = {skTab:'b', qtMode:'full', scroll:null, wins:{}, skillSel:null, invTab:'equip', sel:null, mmMin:false, confirm:null, pos:{}};
const QKEYS = ['KeyX','KeyC','KeyV','KeyB','KeyA','KeyS','KeyD','KeyF'], QLAB = ['X','C','V','B','A','S','D','F'];
const stageScale = () => G.scale || 1;

function logMsg(text, col){
  const c = $('chat'); if(!c) return;
  const d = document.createElement('div'); d.textContent = text; d.style.color = col || '#ffffff'; d.dataset.t = performance.now();
  c.appendChild(d); while(c.children.length > 7) c.removeChild(c.firstChild);
}
function chatFade(){ const now = performance.now(); [...$('chat').children].forEach(d => { const a = (now - d.dataset.t)/1000; d.style.opacity = a > 11 ? 0 : a > 8 ? 1 - (a - 8)/3 : 1; }); }
function showBanner(a, b, cls){ const el = $('banner'); el.className = ''; void el.offsetWidth; el.firstChild.textContent = a; el.lastChild.textContent = b || ''; el.className = 'on ' + (cls || ''); }
function setHint(t){ const h = $('hint'); if(t){ if(h.textContent !== t) h.textContent = t; h.hidden = false; } else h.hidden = true; }

/* ---------- quick slots ---------- */
function buildQuick(){
  const q = $('qs'); q.innerHTML = '';
  for(let i = 0; i < 8; i++){ const d = document.createElement('div'); d.className = 'qs'; d.dataset.i = i; d.innerHTML = '<b>' + QLAB[i] + '</b><div class="cd" style="--s:0"></div><em></em>'; q.appendChild(d); }
  q.onclick = e => { const s = e.target.closest('.qs'); if(!s) return; const i = +s.dataset.i; if(UIS.skillSel){ bindSlot(i, UIS.skillSel); } else if(G.mode === 'play') useSlot(i); };
  q.oncontextmenu = e => { e.preventDefault(); const s = e.target.closest('.qs'); if(s){ G.P.slots[+s.dataset.i] = null; refreshQuick(); sfx('click'); } };
  q.onmouseover = e => { const s = e.target.closest('.qs'); if(s && G.P && G.P.slots[+s.dataset.i]) showTip(tipSkill(G.P.slots[+s.dataset.i]), e); };
  q.onmouseout = hideTip;
  q.ondragstart = e => { const s = e.target.closest('.qs'); if(!s || !G.P.slots[+s.dataset.i]){ e.preventDefault(); return; } e.dataTransfer.setData('text/plain', 'slot:' + s.dataset.i); e.dataTransfer.effectAllowed = 'move'; hideTip(); };
  q.ondragover = e => { if(e.target.closest('.qs')){ e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } };
  q.ondrop = e => { const s = e.target.closest('.qs'); if(!s) return; e.preventDefault(); const i = +s.dataset.i, d = (e.dataTransfer.getData('text/plain') || '').split(':'), P = G.P;
    if(d[0] === 'skill' && SK[d[1]]) bindSlot(i, d[1]); else if(d[0] === 'slot'){ const j = +d[1]; if(j !== i){ const t = P.slots[i]; P.slots[i] = P.slots[j]; P.slots[j] = t; refreshQuick(); sfx('click'); } } };
  q.ondragend = e => { if(e.dataTransfer.dropEffect === 'none'){ const s = e.target.closest('.qs'); if(s && G.P.slots[+s.dataset.i]){ G.P.slots[+s.dataset.i] = null; refreshQuick(); sfx('close'); } } };
}
function bindSlot(i, id){ const P = G.P; if(!(P.skills[id] > 0)){ logMsg('Learn this skill first.', '#ff9a9a'); sfx('error'); UIS.skillSel = null; refreshQuick(); refreshWins(); return; } P.slots.forEach((s, k) => { if(s === id) P.slots[k] = null; }); P.slots[i] = id; UIS.skillSel = null; refreshQuick(); refreshWins(); sfx('click'); }
const SKI = {};
function skillIcon(id){ if(!SKI[id]) SKI[id] = skillIconCanvas(SK[id].glyph, SK[id].col, 36); return SKI[id]; }
function cloneCanvas(c, cls){ const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); return n; }
function refreshQuick(){
  const P = G.P; if(!P) return;
  [...$('qs').children].forEach((el, i) => { const old = el.querySelector('canvas'); if(old) old.remove(); const id = P.slots[i]; el.draggable = !!id; if(id){ const c = cloneCanvas(skillIcon(id)); el.insertBefore(c, el.firstChild); } el.classList.toggle('sel', !!UIS.skillSel); });
}

/* ---------- HUD ---------- */
let _hud = {};
function setBar(id, val, max, txt){
  const el = $(id), k = id + val + '/' + max; if(_hud[id] === k) return; _hud[id] = k;
  el.firstChild.style.width = clamp(val/max*100, 0, 100) + '%'; el.lastChild.textContent = txt;
}
function updateHud(dt){
  const P = G.P; if(!P) return;
  setBar('ghp', P.hp, P.maxHp, 'HP  ' + Math.ceil(P.hp) + ' / ' + P.maxHp); setBar('gmp', P.mp, P.maxMp, 'MP  ' + Math.ceil(P.mp) + ' / ' + P.maxMp);
  const need = expNeed(P.lv); setBar('gxp', P.lv >= LV_CAP ? 1 : P.exp, P.lv >= LV_CAP ? 1 : need, P.lv >= LV_CAP ? 'MAX LEVEL' : 'EXP  ' + P.exp + ' / ' + need + '  (' + (P.exp/need*100).toFixed(1) + '%)');
  if(_hud.lv !== P.lv){ _hud.lv = P.lv; $('lv').textContent = P.lv; } const jn = JOBS[P.job].ranks[P.rank-1]; if(_hud.jb !== jn){ _hud.jb = jn; $('jb').textContent = jn; } if(_hud.nm !== P.name){ _hud.nm = P.name; $('nm').textContent = P.name; }
  if(G.mpFlash > 0){ G.mpFlash -= dt; $('gmp').classList.add('mpf'); } else $('gmp').classList.remove('mpf');
  // cooldown overlays
  [...$('qs').children].forEach((el, i) => { const id = P.slots[i], cd = id ? Math.max(0, P.cd[id] || 0) : 0, tot = id && SK[id].cd ? SK[id].cd : 1, ov = el.querySelector('.cd'), em = el.querySelector('em'); if(ov){ const s = cd > 0 ? clamp(cd/tot, 0, 1) : 0, sv = s.toFixed(3); if(ov.dataset.s !== sv){ ov.dataset.s = sv; ov.style.setProperty('--s', sv); } }
    if(em){ const tx = cd > .05 && tot >= 1.5 ? (cd >= 10 ? String(Math.ceil(cd)) : cd.toFixed(1)) : ''; if(em.textContent !== tx) em.textContent = tx; }
    if(el._cdp > 0 && cd <= 0){ el.classList.remove('rdy'); void el.offsetWidth; el.classList.add('rdy'); } el._cdp = cd;
    const lo = !!(id && SK[id] && SK[id].cost && P.mp < SK[id].cost(Math.max(1, skillLevel(id)))); if(el._lo !== lo){ el._lo = lo; el.classList.toggle('lo', lo); } });
  // menu dots
  const dot = (b, on) => { const el = $('mb').querySelector('[data-w="' + b + '"]'); if(el) el.classList.toggle('dot', on); };
  dot('stat', P.apLeft > 0); dot('skill', Object.values(SK).some(s => learnable(P, s) && P.sps[spKey(s)] > 0 && (P.skills[s.id] || 0) < s.max));
  // boss bar
  const bb = $('boss'); if(G.boss && G.boss.dying <= 0){ bb.hidden = false; if(!bb.firstChild.textContent) bb.firstChild.textContent = 'Elder Stumpgrom' + (G.boss.def.tier ? ' [' + G.boss.def.tierName + ']' : '') + '  Lv.30'; bb.querySelector('i').style.width = (G.boss.hp/G.boss.maxHp*100) + '%'; } else { bb.hidden = true; }
  // hint
  if(G.mode === 'play'){ if(G.near && G.near.portal) setHint('↑  Enter portal: ' + G.near.portal.label); else if(G.near && G.near.npc) setHint('↑  Talk to ' + G.near.npc.def.name); else if(UIS.scroll) setHint('Scroll mode: click an equipment item  (Esc to cancel)'); else setHint(null); } else setHint(null);
}
const QT_MODES = ['full', 'pin', 'closed'], QT_LAB = {full:'All', pin:'Pinned', closed:'Hidden'};
function updateQuestTrack(){
  const P = G.P, el = $('qt'); if(!P) return; P.pins = P.pins || {}; const mode = UIS.qtMode || 'full';
  const act = Object.keys(QUESTS).filter(id => { const s = qState(id); return s === 'active' || s === 'ready'; });
  const shown = mode === 'closed' ? [] : (mode === 'pin' ? act.filter(id => P.pins[id]) : act).slice(0, 5);
  let body = shown.map(id => { const q = QUESTS[id], rd = qState(id) === 'ready';
    const lines = rd ? 'Ready! Return to ' + NPCS[q.npc].name : q.obj.map((o, i) => (o.k === 'kill' ? MOBS[o.m].name : ITEMS[o.i].name) + '  ' + questProg(id, i) + '/' + o.n).join('<br>');
    return '<div class="q' + (rd ? ' ok' : '') + '"><b>' + q.name + '</b><i>' + lines + '</i></div>'; }).join('');
  if(mode === 'pin' && !shown.length) body = '<div class="none">' + (act.length ? 'No pinned quests. Pin one in the Quest window (Q).' : 'No active quests.') + '</div>';
  if(mode === 'full' && !shown.length) body = '<div class="none">No active quests.</div>';
  const key = mode + body + $('mm').offsetHeight; if(_hud.qt === key) return; _hud.qt = key;
  el.innerHTML = '<h5><span>Quests</span><button data-a="qtmode" title="Change display: All / Pinned / Hidden">' + QT_LAB[mode] + ' &#9662;</button></h5>' + body; el.style.top = ($('mm').offsetHeight + 18) + 'px';
}
function updateBuffsUi(){
  const P = G.P, box = $('buffs'); const ids = Object.keys(P.buffs); const key = ids.map(i => i + Math.ceil(P.buffs[i].t)).join(',');
  if(_hud.buffs === key) return; _hud.buffs = key; box.innerHTML = '';
  ids.forEach(id => { const d = document.createElement('div'); d.className = 'bf'; d.appendChild(cloneCanvas(skillIcon(id))); const b = document.createElement('b'); b.textContent = Math.ceil(P.buffs[id].t) + 's'; d.appendChild(b); d.title = SK[id].name; box.appendChild(d); });
}
function drawMinimap(){
  const P = G.P, M = G.map, c = $('mmc'), g = c.getContext('2d'); $('mmname').textContent = M.name; if(UIS.mmMin) return;
  g.clearRect(0, 0, 190, 64); const s = Math.min(186/M.W, 58/M.H), ox = (190 - M.W*s)/2, oy = (64 - M.H*s)/2;
  g.fillStyle = 'rgba(70,40,90,.5)'; g.fillRect(ox, oy, M.W*s, M.H*s);
  g.lineWidth = 2; g.strokeStyle = '#d8b068'; G.plats.forEach(p => { g.beginPath(); g.moveTo(ox + p.x1*s, oy + p.y*s); g.lineTo(ox + p.x2*s, oy + p.y*s); g.stroke(); });
  g.strokeStyle = '#9a7a48'; g.lineWidth = 1; G.ropes.forEach(r => { g.beginPath(); g.moveTo(ox + r.x*s, oy + r.y1*s); g.lineTo(ox + r.x*s, oy + r.y2*s); g.stroke(); });
  G.portals.forEach(p => { if(p.to){ g.fillStyle = '#7ae0ff'; g.fillRect(ox + p.x*s - 2, oy + p.y*s - 6, 4, 6); } });
  G.npcs.forEach(n => { g.fillStyle = '#7aff8a'; g.beginPath(); g.arc(ox + n.x*s, oy + n.y*s - 3, 2.2, 0, TAU); g.fill(); });
  G.mobs.forEach(m => { if(m.dying > 0) return; g.fillStyle = m.def.kind === 'boss' ? '#ff4aff' : '#ff5a5a'; g.beginPath(); g.arc(ox + m.x*s, oy + (m.flyer ? m.y : m.y - 6)*s, m.def.kind === 'boss' ? 3.4 : 1.8, 0, TAU); g.fill(); });
  g.fillStyle = '#ffe24a'; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(ox + P.x*s, oy + (P.y - 8)*s, 3, 0, TAU); g.fill(); g.stroke();
}

/* ---------- tooltips ---------- */
function showTip(html, ev){
  const t = $('tip'); t.innerHTML = html; t.hidden = false; const r = $('stage').getBoundingClientRect(), s = stageScale();
  let x = (ev.clientX - r.left)/s + 14, y = (ev.clientY - r.top)/s + 14; const w = t.offsetWidth, h = t.offsetHeight; if(x + w > VW - 4) x = x - w - 28; if(y + h > VH - 4) y = VH - h - 6; t.style.left = Math.max(2, x) + 'px'; t.style.top = Math.max(2, y) + 'px';
}
function hideTip(){ $('tip').hidden = true; }
function tierCol(it){ return it.icon && it.tab === 'equip' ? lit(it.icon.c, .25) : '#ffffff'; }
function tipItem(entry, equipped){
  const P = G.P, it = ITEMS[entry.id]; let h = '<h4 style="color:' + tierCol(it) + '">' + it.name + (entry.ups ? ' (+' + entry.ups + ')' : '') + '</h4>';
  if(it.tab === 'equip'){
    const sl = {weapon:WT[it.wt].name + ' (' + (it.job ? JOBS[it.job].name : '') + ')', hat:'Cap', armor:'Tunic', shoes:'Boots', ring:'Ring'}[it.slot];
    h += '<div class="d">' + sl + '</div>';
    const bad = equipReq(P, it); h += '<div class="' + (bad ? 'r' : 'g') + '">Req. Lv ' + it.lv + (it.slot === 'weapon' ? '  ·  ' + JOBS[it.job].name : '') + '</div>';
    const cur = !equipped && P.eq[it.slot];
    const stat = (lab, v, b, cv) => { if(!v && !b) return ''; const tot = (v||0) + (b||0); let diff = ''; if(cur != null && !equipped){ const d = tot - cv; if(d) diff = ' <span class="' + (d > 0 ? 'g' : 'r') + '">(' + (d > 0 ? '+' : '') + d + ')</span>'; } return '<div>' + lab + ': ' + tot + (b ? ' <span class="g">(+' + b + ')</span>' : '') + diff + '</div>'; };
    const ci = cur ? ITEMS[cur.id] : null;
    if(it.atk != null){ h += stat(it.slot === 'weapon' && WT[it.wt].mag ? 'MAGIC ATK' : it.slot === 'ring' ? 'ATK / MATK' : 'ATK', it.atk, entry.bonus.atk, ci ? (ci.atk || 0) + cur.bonus.atk : 0); }
    if(it.def != null){ h += stat('DEF', it.def, entry.bonus.def, ci ? (ci.def || 0) + cur.bonus.def : 0); }
    h += '<div class="d">Upgrade slots: ' + entry.slots + ' / 5</div>';
    h += '<div class="d">Sell price: ' + sellPrice(entry) + ' mesos</div>';
  } else { h += '<div class="d">' + (it.desc || '') + '</div><div class="d">Sell price: ' + Math.floor(it.price*.35) + ' mesos</div>'; }
  return h;
}
function tipSkill(id){
  const sk = SK[id], l = G.P.skills[id] || 0, lv = Math.max(1, l); let h = '<h4>' + sk.name + '  <span class="d">Lv ' + l + '/' + sk.max + '</span></h4><div class="d">' + sk.desc + '</div>';
  h += '<div>MP cost: ' + sk.cost(lv) + '</div>';
  if(sk.pct) h += '<div>Damage: ' + sk.pct(lv) + '%' + ((sk.hits || sk.n || sk.ticks) > 1 ? ' x ' + (sk.hits || sk.n || sk.ticks) : '') + (sk.targets > 1 ? ' (up to ' + sk.targets + ' targets)' : '') + '</div>';
  if(sk.dur) h += '<div>Duration: ' + sk.dur(lv) + 's</div>';
  if(sk.def) h += '<div>DEF +' + sk.def(lv) + '</div>'; if(sk.atk) h += '<div>ATK +' + sk.atk(lv) + '</div>'; if(sk.speed && sk.type === 'buff') h += '<div>Speed +' + Math.round(sk.speed(lv)*100) + '%</div>';
  if(sk.jump) h += '<div>Jump +' + Math.round(sk.jump(lv)*100) + '%</div>'; if(sk.crit) h += '<div>Crit rate +' + Math.round(sk.crit(lv)*100) + '%</div>'; if(sk.guard) h += '<div>Absorbs ' + Math.round(sk.guard(lv)*100) + '% damage with MP</div>'; if(sk.heal) h += '<div>Heals ' + Math.round(sk.heal(lv)*100) + '% max HP</div>'; if(sk.regen) h += '<div>Regen +' + sk.regen(lv) + '/s</div>'; if(sk.leech) h += '<div>Lifesteal ' + Math.round(sk.leech(lv)*100) + '% of damage dealt</div>'; if(sk.ambush) h += '<div>Next attack x' + sk.ambush(lv).toFixed(1) + ' damage</div>'; if(sk.stun) h += '<div>Stuns for ' + sk.stun + 's</div>'; if(sk.cd) h += '<div>Cooldown: ' + sk.cd + 's</div>';
  if(sk.ls) h += '<div>Heals ' + Math.round(sk.ls*100) + '% of damage dealt</div>'; if(sk.hpCost) h += '<div>Costs ' + Math.round(sk.hpCost*100) + '% of max HP</div>'; if(sk.thornPct) h += '<div>Reflects ' + sk.thornPct(lv) + '% damage when hit</div>'; if(sk.rage) h += '<div>Up to +' + Math.round(sk.rage(lv)*100) + '% damage at low HP</div>'; if(sk.costCut) h += '<div>MP costs -' + Math.round(sk.costCut(lv)*100) + '%</div>'; if(sk.aspd) h += '<div>Attack speed +' + Math.round(sk.aspd(lv)*100) + '%</div>';
  if(sk.exec) h += '<div>x' + sk.exec.mult + ' vs foes below ' + Math.round(sk.exec.below*100) + '% HP</div>'; if(sk.mug) h += '<div>Steals mesos on hit</div>'; if(sk.splash) h += '<div>Explosion radius: ' + sk.splash + '</div>'; if(sk.type === 'mark' && sk.bonus) h += '<div>Marked foes take +' + Math.round(sk.bonus(lv)*100) + '% damage (up to ' + sk.targets + ' foes)</div>'; if(sk.jumps) h += '<div>Chains to ' + sk.jumps + ' foes</div>';
  if(l < sk.max && l > 0) h += '<div class="g">Next lv: MP ' + sk.cost(l+1) + (sk.pct ? ', dmg ' + sk.pct(l+1) + '%' : '') + '</div>';
  return h;
}

/* ---------- window framework ---------- */
const WINDEFS = {};
function openWin(name){ if(UIS.wins[name]) { focusWin(name); return; } const d = WINDEFS[name]; const el = document.createElement('div'); el.className = 'win'; el.id = 'w_' + name; el.style.width = d.w + 'px';
  const pos = UIS.pos[name] || d.pos; el.style.left = pos[0] + 'px'; el.style.top = pos[1] + 'px';
  el.innerHTML = '<div class="wh"><span>' + d.title + '</span><button data-close="' + name + '">&times;</button></div><div class="wb"></div>';
  $('wins').appendChild(el); UIS.wins[name] = el; sfx('open'); renderWin(name); focusWin(name); wireDrag(el, name); }
function closeWin(name){ const el = UIS.wins[name]; if(!el) return; UIS.pos[name] = [parseFloat(el.style.left), parseFloat(el.style.top)]; el.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); el.removeAttribute('id'); el.classList.add('out'); setTimeout(() => el.remove(), 130); delete UIS.wins[name]; sfx('close'); if(name === 'inv' || name === 'equip') UIS.scroll = null; hideTip(); }
function toggleWin(name){ if(UIS.wins[name]) closeWin(name); else openWin(name); }
let _zTop = 10;
function focusWin(name){ const el = UIS.wins[name]; if(el) el.style.zIndex = ++_zTop; }
function renderWin(name){ const el = UIS.wins[name]; if(!el) return; const body = el.querySelector('.wb'); const st = body.scrollTop; WINDEFS[name].render(body); body.scrollTop = st; }
function refreshWins(){ if(!G.P) return; Object.keys(UIS.wins).forEach(renderWin); refreshQuick(); }
let _soft = 0; function refreshWinsSoft(){ const n = performance.now(); if(n - _soft < 250) return; _soft = n; Object.keys(UIS.wins).forEach(renderWin); }
function closeAllWins(){ Object.keys(UIS.wins).forEach(closeWin); }
function wireDrag(el, name){
  const h = el.querySelector('.wh'); let dx = 0, dy = 0, drag = false;
  h.addEventListener('mousedown', e => { if(e.target.closest('button')) return; drag = true; const r = el.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; focusWin(name); e.preventDefault(); });
  window.addEventListener('mousemove', e => { if(!drag) return; const s = stageScale(), sr = $('stage').getBoundingClientRect(); el.style.left = clamp((e.clientX - sr.left - dx)/s, 0, VW - 60) + 'px'; el.style.top = clamp((e.clientY - sr.top - dy)/s, 0, VH - 40) + 'px'; });
  window.addEventListener('mouseup', () => { drag = false; });
  el.addEventListener('mousedown', () => focusWin(name));
}
function wiresInit(){
  $('qt').addEventListener('click', e => { if(e.target.closest('[data-a=qtmode]')){ UIS.qtMode = QT_MODES[(QT_MODES.indexOf(UIS.qtMode) + 1) % 3]; _hud.qt = null; updateQuestTrack(); sfx('click'); saveSettings(); } });
  $('wins').addEventListener('click', e => {
    const cl = e.target.closest('[data-close]'); if(cl){ closeWin(cl.dataset.close); return; }
    const a = e.target.closest('[data-a]'); if(a){ winAction(a.dataset.a, a.dataset, e); return; }
    const sl = e.target.closest('.slot[data-tab]'); if(sl){ slotClick(sl.dataset.tab, +sl.dataset.i); return; }
    const es = e.target.closest('.slot[data-eq]'); if(es){ eqClick(es.dataset.eq); return; }
    const tb = e.target.closest('[data-a=sktab]'); if(tb){ UIS.skTab = tb.dataset.t; sfx('click'); refreshWins(); return; }
    const sk = e.target.closest('.skr[data-sk]'); if(sk){ UIS.skillSel = UIS.skillSel === sk.dataset.sk ? null : sk.dataset.sk; if(UIS.skillSel){ sfx('click'); logMsg('Click a quick slot to bind ' + SK[UIS.skillSel].name + '.', '#ffe08a'); } refreshWins(); return; }
  });
  $('wins').addEventListener('dragstart', e => { const sk = e.target.closest('.skr[data-sk]'); if(sk && (G.P.skills[sk.dataset.sk] || 0) > 0){ e.dataTransfer.setData('text/plain', 'skill:' + sk.dataset.sk); e.dataTransfer.effectAllowed = 'copy'; hideTip(); } else if(sk) e.preventDefault(); });
  $('wins').addEventListener('dblclick', e => { const sl = e.target.closest('.slot[data-tab]'); if(sl) slotUse(sl.dataset.tab, +sl.dataset.i); });
  $('wins').addEventListener('contextmenu', e => { const sl = e.target.closest('.slot[data-tab]'); if(sl){ e.preventDefault(); slotUse(sl.dataset.tab, +sl.dataset.i); } const es = e.target.closest('.slot[data-eq]'); if(es){ e.preventDefault(); unequip(G.P, es.dataset.eq); refreshWins(); } });
  $('wins').addEventListener('mouseover', e => {
    const sl = e.target.closest('.slot[data-tab]'); if(sl){ const en = G.P.inv[sl.dataset.tab][+sl.dataset.i]; if(en) showTip(tipItem(en, false), e); return; }
    const es = e.target.closest('.slot[data-eq]'); if(es){ const en = G.P.eq[es.dataset.eq]; if(en) showTip(tipItem(en, true), e); return; }
    const sk = e.target.closest('.skr[data-sk]'); if(sk){ showTip(tipSkill(sk.dataset.sk), e); return; }
    const li = e.target.closest('.li[data-tip]'); if(li){ const [k, a, b] = li.dataset.tip.split(':'); const en = k === 'shop' ? (ITEMS[a].tab === 'equip' ? mkEquip(a) : {id:a}) : G.P.inv[a][+b]; if(en) showTip(tipItem(en, false), e); return; }
    hideTip();
  });
  $('wins').addEventListener('mouseleave', hideTip);
}
