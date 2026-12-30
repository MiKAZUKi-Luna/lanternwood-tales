// Exports every generated asset of Lanternwood Tales (sprites, icons, backgrounds, audio, data) by running the real game code in headless Chromium.
// usage: node export_assets.mjs <out-dir>     (needs puppeteer-core + @sparticuz/chromium, and ffmpeg for BGM encoding)
import {open, sleep} from './lib.mjs';
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const OUT = path.resolve(process.argv[2] || './assets');
const mk = d => { fs.mkdirSync(path.join(OUT, d), {recursive:true}); return path.join(OUT, d); };
const save = (dir, name, b64) => fs.writeFileSync(path.join(mk(dir), name), Buffer.from(b64, 'base64'));
const {browser, page, logs} = await open();
await sleep(2200);
await page.evaluate(() => {
  window.__b64 = c => c.toDataURL('image/png').split(',')[1];
  window.__cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  window.__sheet = (rows, cw, ch, draw) => { // rows: [{name, frames:n}]
    const cols = Math.max(...rows.map(r => r.frames)), c = __cv(cols*cw, rows.length*ch), g = c.getContext('2d'), index = {};
    rows.forEach((r, ri) => { index[r.name] = {row:ri, frames:r.frames}; for(let i = 0; i < r.frames; i++){ g.save(); g.translate(i*cw, ri*ch); g.beginPath(); g.rect(0, 0, cw, ch); g.clip(); draw(g, r, i); g.restore(); } });
    return {c, index};
  };
});

/* ---------- characters ---------- */
const chars = await page.evaluate(() => {
  const out = {}, CW = 270, CH = 230, OX = 100, look = {hair:'#7b4a2a', hs:'spiky', skin:'#f7cfa6', top:'#e7694f', bottom:'#3a3f58', shoes:'#6a4a3a'};
  const A = ['swing','smash','spin','stab','cast','shoot','throw','dash','plain'];
  const rows = [{name:'stand', frames:4}, {name:'walk', frames:6}, {name:'jump', frames:1}, {name:'crouch', frames:1}, {name:'climb', frames:4}, {name:'hurt', frames:1}].concat(A.map(a => ({name:'attack_' + a, frames:5})));
  for(const job of ['beginner','warrior','mage','archer','thief']){
    const wt = JOBS[job].wt;
    for(const variant of ['novice','veteran']){
      const vet = variant === 'veteran', wcol = (vet && ITEMS[wt + '_3'] ? ITEMS[wt + '_3'] : ITEMS[wt + '_0']).icon.c;
      const hat = vet ? ITEMS.hat_3.icon.c : null, topc = vet ? mixc(ITEMS.arm_3.icon.c, look.top, .35) : null;
      const {c, index} = __sheet(rows, CW, CH, (g, r, i) => {
        g.translate(OX, CH - 26); g.scale(2, 2);
        const o = {t:0, pose:'stand', wt, wcol, look, hat, topc, extra:vet ? 'armor' : null};
        if(r.name === 'stand') o.t = i*.5; else if(r.name === 'walk'){ o.pose = 'walk'; o.t = i*.1; } else if(r.name === 'jump') o.pose = 'jump'; else if(r.name === 'crouch') o.pose = 'crouch';
        else if(r.name === 'climb'){ o.pose = 'climb'; o.back = true; o.t = i*.12; } else if(r.name === 'hurt') o.pose = 'hurt';
        else { o.pose = 'attack'; o.anim = r.name.slice(7); o.ph = i/4; }
        FL = 0; drawChar(g, o);
      });
      out[job + '_' + variant] = {png:__b64(c), index:Object.assign({cell:[CW, CH], origin:[OX, CH - 26], scale:2}, {rows:index})};
    }
  }
  // NPCs + portraits
  const npcs = {};
  for(const id of Object.keys(NPCS)){
    const d = NPCS[id], lk = {hair:d.look.hair, hs:d.look.hs, skin:d.look.skin, top:d.look.top, bottom:d.look.bottom, shoes:'#6a4a3a'}, wtn = {fern:'staff', rowan:'sword', wren:'bow', gus:'stick'}[id] || null;
    const c = __cv(440, 460), g = c.getContext('2d'); g.translate(220, 410); g.scale(4, 4); FL = 0;
    drawChar(g, {t:0, pose:'stand', look:lk, extra:d.extra, wt:wtn, wcol:wtn === 'staff' ? '#ffd86a' : '#b5c0cc', capeCol:'#c2394a', face:'happy'});
    npcs[id] = __b64(c);
  }
  out._npcs = npcs; return out;
});
for(const k of Object.keys(chars)){ if(k === '_npcs'){ for(const id in chars._npcs) save('characters/npcs', id + '.png', chars._npcs[id]); continue; } save('characters', k + '_sheet.png', chars[k].png); fs.writeFileSync(path.join(OUT, 'characters', k + '_sheet.json'), JSON.stringify(chars[k].index, null, 1)); }

/* ---------- monsters ---------- */
const mobs = await page.evaluate(() => {
  const out = {};
  for(const id of Object.keys(MOBS)){
    const d = MOBS[id], CW = Math.round(Math.max(d.w*1.9, 130)), CH = Math.round(Math.max(d.h*(d.kind === 'flyer' ? 2.6 : 2.1), 130)), ox = CW/2, oy = d.kind === 'flyer' ? CH*.6 : CH*.82;
    const rows = [{name:'idle', frames:4}, {name:'move', frames:4}, {name:'hurt', frames:1}];
    if(d.kind === 'boss') rows.push({name:'arms_up', frames:1}, {name:'charge', frames:2}, {name:'rage', frames:2});
    const {c, index} = __sheet(rows, CW, CH, (g, r, i) => {
      g.translate(ox, oy); FL = 0; const o = {t:i*.4, anim:'idle', flash:0, dir:1, air:false, charging:false, armUp:0, rage:false, hitT:0};
      if(r.name === 'move'){ o.anim = 'move'; o.t = i*.15; } if(r.name === 'hurt'){ o.flash = .8; o.hitT = .1; } if(r.name === 'arms_up') o.armUp = 1; if(r.name === 'charge'){ o.charging = true; o.t = i*.1; } if(r.name === 'rage'){ o.rage = true; o.t = i*.3; }
      paintMob(g, id, o);
    });
    out[id] = {png:__b64(c), meta:{cell:[CW, CH], origin:[ox, oy], rows:index, name:d.name, level:d.lv, kind:d.kind}};
  }
  return out;
});
for(const id in mobs){ save('monsters', id + '_sheet.png', mobs[id].png); fs.writeFileSync(path.join(OUT, 'monsters', id + '_sheet.json'), JSON.stringify(mobs[id].meta, null, 1)); }

/* ---------- icons ---------- */
const icons = await page.evaluate(() => {
  const items = {}, skills = {}, S = 96;
  for(const id of Object.keys(ITEMS)) items[id] = __b64(itemIconCanvas(ITEMS[id].icon, S/2));
  for(const id of Object.keys(SK)) skills[id] = __b64(skillIconCanvas(SK[id].glyph, SK[id].col, S/2));
  const atlas = (obj, fn) => { const ids = Object.keys(obj), cols = 10, rows = Math.ceil(ids.length/cols), c = __cv(cols*S, rows*S), g = c.getContext('2d'); ids.forEach((id, i) => g.drawImage(fn(id), (i%cols)*S, Math.floor(i/cols)*S, S, S)); return {png:__b64(c), ids}; };
  return {items, skills, itemAtlas:atlas(ITEMS, id => itemIconCanvas(ITEMS[id].icon, S/2)), skillAtlas:atlas(SK, id => skillIconCanvas(SK[id].glyph, SK[id].col, S/2))};
});
for(const id in icons.items) save('items', id + '.png', icons.items[id]);
for(const id in icons.skills) save('skills', id + '.png', icons.skills[id]);
save('items', '_atlas.png', icons.itemAtlas.png); fs.writeFileSync(path.join(OUT, 'items', '_atlas.json'), JSON.stringify({cell:96, cols:10, order:icons.itemAtlas.ids}));
save('skills', '_atlas.png', icons.skillAtlas.png); fs.writeFileSync(path.join(OUT, 'skills', '_atlas.json'), JSON.stringify({cell:96, cols:10, order:icons.skillAtlas.ids}));

/* ---------- world: backgrounds, layers, tiles, decor, map views ---------- */
const world = await page.evaluate(() => {
  const out = {bg:{}, layers:{}, tiles:{}, decor:{}, views:{}};
  G.P = null; G.t = 1;
  for(const id of Object.keys(MAPS)){
    buildMap(id); const M = G.map, camY = Math.max(0, M.H - VH);
    G.cam.x = 0; G.cam.y = camY; let c = __cv(VW, VH), g = c.getContext('2d'); drawBackdrop(g, 1); out.bg[M.theme + '_' + id] = __b64(c);
    G.bg.forEach((l, i) => { out.layers[id + '_layer' + i + (l.top ? '_top' : '')] = __b64(l.c); });
    const xs = [0, Math.round((M.W - VW)/2), M.W - VW];
    const seen = new Set(); xs.forEach((x, i) => { if(seen.has(x)) return; seen.add(x); G.cam.x = x; G.cam.y = camY; const cc = __cv(VW, VH), gg = cc.getContext('2d'); renderWorld(gg, 1); out.views[id + '_view' + (i+1)] = __b64(cc); });
  }
  for(const key of Object.keys(THEMES)){
    const c = __cv(660, 330), g = c.getContext('2d'); g.fillStyle = '#7fb8e8'; g.fillRect(0, 0, 660, 330);
    drawPlatform(g, {x1:20, x2:300, y:50, type:'l'}, key, 0, 660); drawPlatform(g, {x1:330, x2:640, y:50, type:'g'}, key, 0, 660); out.tiles[key] = __b64(c);
  }
  for(const k of Object.keys(DECOR)){
    const big = (k === 'house' || k === 'fountain'), W = big ? 420 : 220, H = big ? 360 : 260, c = __cv(W, H), g = c.getContext('2d'); g.translate(W/2, H - 24); drawDecor(g, k, 1, 30, 1); out.decor[k] = __b64(c);
  }
  return out;
});
for(const k in world.bg) save('backgrounds', k + '.png', world.bg[k]);
for(const k in world.layers) save('backgrounds/layers', k + '.png', world.layers[k]);
for(const k in world.tiles) save('tiles', 'platform_' + k + '.png', world.tiles[k]);
for(const k in world.decor) save('decor', k + '.png', world.decor[k]);
for(const k in world.views) save('maps', k + '.png', world.views[k]);

/* ---------- data (items, skills, mobs, maps, quests, npcs, jobs) ---------- */
const data = await page.evaluate(() => {
  const strip = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'function' ? undefined : v));
  const skills = {};
  for(const id of Object.keys(SK)){ const s = SK[id], o = strip(s); o.perLevel = {};
    for(const key of Object.keys(s)) if(typeof s[key] === 'function'){ o.perLevel[key] = []; for(let l = 1; l <= s.max; l++) o.perLevel[key].push(+s[key](l).toFixed(3)); } skills[id] = o; }
  const expTable = []; for(let l = 1; l < LV_CAP; l++) expTable.push({level:l, expToNext:expNeed(l)});
  return {items:strip(ITEMS), skills, jobSkills:strip(JOB_SKILLS), jobs:strip(JOBS), weaponTypes:strip(WT), mobs:strip(MOBS), npcs:strip(NPCS), quests:strip(QUESTS), maps:strip(MAPS), tiers:strip(TIERS), shop:strip(SHOP), exp:expTable, physics:strip(PHYS), levelCap:LV_CAP};
});
for(const k in data){ fs.mkdirSync(path.join(OUT, 'data'), {recursive:true}); fs.writeFileSync(path.join(OUT, 'data', k + '.json'), JSON.stringify(data[k], null, 1)); }

/* ---------- audio ---------- */
await page.evaluate(() => {
  window.__setup = c => { AU.ctx = c; AU.master = c.createGain(); AU.master.gain.value = .9; const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    AU.sfxBus = c.createGain(); AU.musBus = c.createGain(); AU.sfxBus.connect(AU.master); AU.musBus.connect(AU.master); AU.master.connect(comp); comp.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; AU.noise = n; AU.sfxBus.gain.value = AU.vol.sfx; AU.musBus.gain.value = AU.vol.mus*.8; AU.muted = false; };
  window.__wav = (buf, trim) => { const d = buf.getChannelData(0); let end = d.length; if(trim){ while(end > 0 && Math.abs(d[end-1]) < .0008) end--; end = Math.min(d.length, end + 2200); }
    const n = end, out = new DataView(new ArrayBuffer(44 + n*2)), w = (o, s) => { for(let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); out.setUint32(4, 36 + n*2, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate*2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n*2, true);
    for(let i = 0; i < n; i++){ const s = Math.max(-1, Math.min(1, d[i])); out.setInt16(44 + i*2, s < 0 ? s*0x8000 : s*0x7fff, true); }
    let bin = ''; const u = new Uint8Array(out.buffer); for(let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(bin); };
});
const sfxNames = await page.evaluate(() => Object.keys(SFX));
for(const n of sfxNames){
  const b64 = await page.evaluate(async (n) => { const live = AU.ctx, off = new OfflineAudioContext(1, 44100*3, 44100); __setup(off); try{ SFX[n](); }catch(e){} const buf = await off.startRendering(); AU.ctx = live; return __wav(buf, true); }, n);
  save('audio/sfx', n + '.wav', b64);
}
const tracks = await page.evaluate(() => Object.keys(MUSIC));
for(const n of tracks){
  const b64 = await page.evaluate(async (n) => { const live = AU.ctx, tr = MUSIC[n], sp = 60/tr.bpm/4, steps = 128, dur = steps*sp + 2.5, off = new OfflineAudioContext(1, Math.ceil(44100*dur), 44100); __setup(off);
    let t = .05; for(let s = 0; s < steps; s++){ musicStep(tr, s, t, sp); t += sp; } const buf = await off.startRendering(); AU.ctx = live; return __wav(buf, false); }, n);
  const dir = mk('audio/bgm'), wav = path.join(dir, n + '.wav'); fs.writeFileSync(wav, Buffer.from(b64, 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', '4', path.join(dir, n + '.ogg')]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-q:a', '4', path.join(dir, n + '.mp3')]);
  fs.unlinkSync(wav);
}
console.log('exported to', OUT);
console.log(logs.filter(l => !/ERR_FAILED/.test(l)).slice(0, 10).join('\n'));
await browser.close(); process.exit(0);
