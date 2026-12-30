/* ================= MAIN: input, resize, game loop, init ================= */
let _auOn = false;
function unlockAudio(){
  if(!AU.ctx && !auInit()) return;
  auResume();
  if(!_auOn){ _auOn = true; const n = AU.trackName; if(n){ AU.trackName = null; playMusic(n); } }
}
function resize(){
  const w = window.innerWidth, h = window.innerHeight, s = Math.min(w/VW, h/VH); G.scale = s;
  $('stage').style.transform = 'translate(' + ((w - VW*s)/2) + 'px,' + ((h - VH*s)/2) + 'px) scale(' + s + ')';
  const dpr = Math.min(window.devicePixelRatio || 1, 2), bw = Math.min(2048, Math.round(VW*s*dpr)), bh = Math.round(bw*VH/VW), cv = $('cv');
  if(cv.width !== bw || cv.height !== bh){ cv.width = bw; cv.height = bh; }
}

/* ---------- keyboard ---------- */
const GAMEKEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyZ','Escape','Digit1','Digit2'].concat(QKEYS, ['KeyI','KeyE','KeyT','KeyK','KeyQ','KeyM']));
const WINKEYS = {KeyI:'inv', KeyE:'equip', KeyT:'stat', KeyK:'skill', KeyQ:'quest', KeyM:'map'};
function isTyping(e){ const t = e.target; return t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'range')); }
window.addEventListener('keydown', e => {
  if(isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  unlockAudio(); const c = e.code;
  if(DLG.on){ if(dlgKey(c)) e.preventDefault(); return; }
  if(G.mode !== 'play' || !G.P) return;
  if(GAMEKEYS.has(c)) e.preventDefault();
  if(!e.repeat){ if(!G.keys[c]) G.edge[c] = true; }
  G.keys[c] = true; if(e.repeat) return;
  const P = G.P;
  if(c === 'Escape'){
    if(UIS.skillSel){ UIS.skillSel = null; refreshWins(); return; }
    if(UIS.scroll){ UIS.scroll = null; refreshWins(); sfx('close'); return; }
    const names = Object.keys(UIS.wins); if(names.length){ closeWin(names[names.length-1]); return; }
    if(!P.dead) toggleWin('menu'); return;
  }
  if(P.dead || G.transition) return;
  if(WINKEYS[c]){ toggleWin(WINKEYS[c]); return; }
  if(c === 'KeyZ') basicAttack();
  else if(c === 'Digit1') quickPotion('hp'); else if(c === 'Digit2') quickPotion('mp');
  else { const qi = QKEYS.indexOf(c); if(qi >= 0) useSlot(qi); }
});
window.addEventListener('keyup', e => { G.keys[e.code] = false; });
window.addEventListener('blur', () => { G.keys = {}; });
document.addEventListener('pointerdown', unlockAudio);
document.addEventListener('mouseup', e => { if(e.target && e.target.tagName === 'BUTTON') e.target.blur(); });
document.addEventListener('contextmenu', e => { if(!isTyping(e)) e.preventDefault(); });

/* ---------- window refresh when data changes ---------- */
const _sig = {};
function winSig(n, P){
  const inv = () => ['equip','use','etc'].map(t => P.inv[t].map(e => e.id + (e.qty || '') + (e.ups || '')).join(',')).join('/');
  if(n === 'inv') return P.mesos + inv() + Object.keys(P.eq).join();
  if(n === 'equip') return inv() + Object.keys(P.eq).map(k => P.eq[k].id + P.eq[k].ups).join();
  if(n === 'stat') return [P.exp, P.lv, P.apLeft, Math.ceil(P.st.crit*100), P.maxHp, P.maxMp, G.autoAP].join();
  if(n === 'quest') return P.kills + '|' + inv() + JSON.stringify(P.quests);
  if(n === 'shop') return P.mesos + inv();
  if(n === 'skill') return JSON.stringify(P.sps) + '|' + P.lv + UIS.skTab + UIS.confirm + JSON.stringify(P.skills);
  return null;
}
function refreshChanged(){
  const P = G.P; Object.keys(UIS.wins).forEach(n => { const s = winSig(n, P); if(s != null && _sig[n] !== s){ _sig[n] = s; renderWin(n); } });
}

/* ---------- loop ---------- */
let _last = 0, _acc = {hud:0, mm:0, chat:0, win:0, buff:0}, _errs = 0;
function stepGame(dt){
  const P = G.P;
  G.uiBlock = DLG.on || !!UIS.wins.shop || G.mode !== 'play' || !!G.transition;
  if(canAct() && held('KeyZ')) basicAttack();
  updatePlayer(dt); updateMobs(dt); updateHazards(dt); updateDrops(dt); updateProjs(dt); updateFx(dt); updateSched(); updateBuffs(dt); if(DEV.inf && !P.dead){ P.hp = P.maxHp; P.mp = P.maxMp; } scanNear(); camUpdate(dt);
  if(P.hp <= 0 && !P.dead) killPlayer();
  G.saveT += dt; if(G.saveT > 30){ G.saveT = 0; if(!P.dead && !G.transition) saveGame(); }
  _acc.hud += dt; if(_acc.hud > .08){ _acc.hud = 0; updateHud(.08); }
  _acc.mm += dt; if(_acc.mm > .1){ _acc.mm = 0; drawMinimap(); }
  _acc.buff += dt; if(_acc.buff > .2){ _acc.buff = 0; updateBuffsUi(); updateQuestTrack(); }
  _acc.chat += dt; if(_acc.chat > .4){ _acc.chat = 0; chatFade(); }
  _acc.win += dt; if(_acc.win > .3){ _acc.win = 0; if(Object.keys(UIS.wins).length) refreshChanged(); }
}
function titleCam(dt){
  const M = G.map; G.cam.x = clamp(M.W/2 + Math.sin(G.t*.07)*(M.W/2 - VW/2 - 40), 0, M.W - VW); G.cam.y = Math.max(0, M.H - VH);
}
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(.05, Math.max(0, (now - _last)/1000)); _last = now; G.t += dt; G.dt = dt;
  try{
    if(G.P && G.mode === 'play'){ if(G.hold > 0) G.hold -= dt; else stepGame(dt); }
    else if(G.map){ titleCam(dt); if(CR.preview) drawCreatePreview(); }
    if(G.shake > 0) G.shake = Math.max(0, G.shake - 38*dt);
    if(G.flash > 0){ G.flash = Math.max(0, G.flash - dt*1.8); }
    const fl = $('flash'), fo = G.flash > 0 ? Math.min(.8, G.flash).toFixed(2) : '0'; if(fl.dataset.o !== fo){ fl.dataset.o = fo; fl.style.opacity = fo; }
    const cv = $('cv'), g = cv.getContext('2d'); g.setTransform(cv.width/VW, 0, 0, cv.height/VH, 0, 0);
    if(G.map) renderWorld(g, G.t);
  }catch(err){ if(_errs++ < 5) console.error('frame error', err); }
  G.edge = {};
}

function init(){
  const probe = document.createElement('canvas');
  if(!probe.getContext || !probe.getContext('2d')){ const d = document.createElement('div'); d.id = 'nogl'; d.textContent = 'Your browser does not support the canvas element required by this game.'; $('shell').appendChild(d); return; }
  loadSettings(); resize(); window.addEventListener('resize', resize);
  const shell = $('shell'); shell.style.touchAction = 'none';
  if(IS_TOUCH) buildTouch();
  const go = () => { if(go.done) return; go.done = true; _last = performance.now(); showTitle(); requestAnimationFrame(frame); };
  let fonts = Promise.resolve();
  try{ if(document.fonts && document.fonts.load) fonts = Promise.all([document.fonts.load('700 20px Fredoka'), document.fonts.load('500 14px Fredoka'), document.fonts.load('800 12px Nunito'), document.fonts.load('700 14px Nunito')]).catch(() => {}); }catch(e){}
  Promise.race([fonts, new Promise(r => setTimeout(r, 1600))]).then(go, go);
}
document.addEventListener('visibilitychange', () => { if(document.hidden && G.P && G.mode === 'play' && !G.P.dead) saveGame(); });
window.addEventListener('pagehide', () => { if(G.P && G.mode === 'play' && !G.P.dead) saveGame(); });
init();
