/* ================= AUDIO: synthesized SFX + generative chiptune-ish BGM (WebAudio) ================= */
const AU = {ctx:null, master:null, sfxBus:null, musBus:null, noise:null, vol:{sfx:.8, mus:.5}, muted:false, track:null, trackName:null, timer:null, step:0, next:0, last:{}};
function auInit(){
  if(AU.ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return false;
  try{
    const c = AU.ctx = new AC();
    AU.master = c.createGain(); AU.master.gain.value = .9;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    AU.sfxBus = c.createGain(); AU.musBus = c.createGain();
    AU.sfxBus.connect(AU.master); AU.musBus.connect(AU.master); AU.master.connect(comp); comp.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; AU.noise = n;
    auApplyVol();
    document.addEventListener('visibilitychange', () => { if(document.hidden) c.suspend(); else if(!AU.muted) c.resume(); });
  }catch(e){ AU.ctx = null; return false; }
  return true;
}
function auApplyVol(){ if(!AU.ctx) return; const m = AU.muted ? 0 : 1; AU.sfxBus.gain.value = AU.vol.sfx*m; AU.musBus.gain.value = AU.vol.mus*m*.8; }
function auResume(){ if(AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume(); }
const mtof = m => 440*Math.pow(2,(m-69)/12);

function tone(f, dur, o){
  if(!AU.ctx) return; o = o || {};
  const c = AU.ctx, t0 = c.currentTime + (o.delay || 0) + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
  osc.type = o.type || 'square'; osc.frequency.setValueAtTime(f, t0);
  if(o.glide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.glide), t0 + dur);
  if(o.detune) osc.detune.value = o.detune;
  const v = o.vol == null ? .15 : o.vol, a = o.a == null ? .004 : o.a;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + a);
  if(o.sustain){ g.gain.setValueAtTime(v, t0 + dur - (o.rel || .06)); }
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + (o.rel || .02));
  let out = osc;
  if(o.lp){ const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; osc.connect(f2); out = f2; }
  if(o.vib){ const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vibRate || 5.5; lg.gain.value = o.vib; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + .1); }
  out.connect(g); g.connect(o.bus === 'mus' ? AU.musBus : AU.sfxBus);
  osc.start(t0); osc.stop(t0 + dur + (o.rel || .02) + .05);
}
function noiseHit(dur, o){
  if(!AU.ctx) return; o = o || {};
  const c = AU.ctx, t0 = c.currentTime + (o.delay || 0) + (o.at || 0), src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = AU.noise; src.loop = true; f.type = o.type || 'lowpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.fc || 1000, t0);
  if(o.fc2) f.frequency.exponentialRampToValueAtTime(o.fc2, t0 + dur);
  const v = o.vol == null ? .12 : o.vol; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (o.a || .004)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(o.bus === 'mus' ? AU.musBus : AU.sfxBus); src.start(t0, Math.random()*.5); src.stop(t0 + dur + .05);
}
const NOTE = {C5:523.25, D5:587.33, E5:659.25, G5:783.99, A5:880, B5:987.77, C6:1046.5, E6:1318.5, G6:1568};
function arp(list, step, o){ list.forEach((f,i) => tone(f, step*1.6, Object.assign({at:i*step}, o))); }

const SFX = {
  jump:()=>{ tone(300,.13,{type:'square',glide:640,vol:.07}); },
  land:()=>{ noiseHit(.06,{fc:500,vol:.06}); },
  swing:()=>{ noiseHit(.15,{type:'bandpass',fc:1200,fc2:3600,q:1.2,vol:.14}); },
  swingHeavy:()=>{ noiseHit(.22,{type:'bandpass',fc:600,fc2:2400,q:1,vol:.2}); tone(120,.2,{type:'sawtooth',glide:60,vol:.07,lp:600}); },
  shoot:()=>{ tone(980,.1,{type:'sawtooth',glide:260,vol:.07,lp:3000}); noiseHit(.07,{type:'highpass',fc:3000,vol:.06}); },
  throw:()=>{ noiseHit(.1,{type:'bandpass',fc:4200,fc2:1800,q:2,vol:.12}); tone(1300,.07,{type:'triangle',glide:760,vol:.07}); },
  cast:()=>{ tone(520,.18,{type:'sine',glide:1040,vol:.12}); tone(780,.2,{type:'triangle',glide:1560,vol:.06,at:.04}); noiseHit(.2,{type:'highpass',fc:5000,vol:.03}); },
  hit:()=>{ noiseHit(.09,{fc:1800,fc2:500,vol:.16}); tone(230,.09,{type:'square',glide:80,vol:.12}); },
  crit:()=>{ noiseHit(.12,{fc:2400,fc2:500,vol:.2}); tone(260,.12,{type:'square',glide:70,vol:.14}); tone(1175,.14,{type:'triangle',vol:.08}); tone(1760,.2,{type:'triangle',vol:.06,at:.05}); },
  mobDie:()=>{ tone(560,.28,{type:'square',glide:90,vol:.1}); noiseHit(.12,{fc:1200,fc2:300,vol:.1}); tone(840,.12,{type:'triangle',glide:200,vol:.06,at:.03}); },
  hurt:()=>{ tone(460,.22,{type:'sawtooth',glide:130,vol:.12,lp:1800}); noiseHit(.1,{fc:900,vol:.1}); },
  meso:()=>{ tone(988,.06,{type:'square',vol:.07}); tone(1319,.16,{type:'square',vol:.07,at:.05}); },
  pickup:()=>{ tone(880,.1,{type:'triangle',glide:1320,vol:.1}); tone(1760,.12,{type:'sine',vol:.06,at:.07}); },
  drop:()=>{ tone(500,.07,{type:'sine',glide:250,vol:.05}); },
  levelup:()=>{ arp([523,659,784,1047,1319,1568],.075,{type:'triangle',vol:.14}); arp([523,659,784,1047,1319,1568],.075,{type:'square',vol:.04,at:.02}); tone(1047,.9,{type:'sine',vol:.1,at:.5,sustain:true,rel:.5}); tone(1319,.9,{type:'sine',vol:.08,at:.5,rel:.5}); tone(1568,.9,{type:'sine',vol:.07,at:.5,rel:.5}); noiseHit(.8,{type:'highpass',fc:6000,vol:.03,at:.45}); },
  portal:()=>{ noiseHit(.6,{type:'bandpass',fc:300,fc2:2600,q:2,vol:.14}); tone(180,.6,{type:'sine',glide:900,vol:.1}); tone(360,.6,{type:'triangle',glide:1500,vol:.05}); },
  click:()=>{ tone(1250,.04,{type:'square',vol:.05}); },
  open:()=>{ tone(620,.07,{type:'triangle',glide:880,vol:.07}); },
  close:()=>{ tone(880,.07,{type:'triangle',glide:560,vol:.07}); },
  error:()=>{ tone(170,.12,{type:'square',vol:.09}); tone(150,.14,{type:'square',vol:.09,at:.13}); },
  blip:()=>{ tone(720+Math.random()*80,.03,{type:'square',vol:.035}); },
  potion:()=>{ [520,680,860].forEach((f,i) => tone(f,.08,{type:'sine',glide:f*1.5,vol:.09,at:i*.07})); noiseHit(.2,{type:'bandpass',fc:1200,q:3,vol:.03}); },
  buff:()=>{ arp([523,659,784,1047],.06,{type:'triangle',vol:.1}); noiseHit(.3,{type:'highpass',fc:5200,vol:.03,at:.1}); },
  heal:()=>{ arp([784,988,1175,1568],.09,{type:'sine',vol:.12}); },
  equip:()=>{ noiseHit(.06,{type:'bandpass',fc:3200,q:3,vol:.12}); tone(600,.1,{type:'triangle',glide:900,vol:.08}); },
  scrollOk:()=>{ arp([880,1175,1568,1976,2349],.05,{type:'triangle',vol:.1}); noiseHit(.5,{type:'highpass',fc:6500,vol:.04}); },
  scrollFail:()=>{ tone(240,.3,{type:'sawtooth',glide:90,vol:.1,lp:900}); noiseHit(.2,{fc:600,vol:.08}); },
  quest:()=>{ arp([523,659,784,1047],.1,{type:'triangle',vol:.12}); },
  questDone:()=>{ arp([523,659,784,1047,784,1047,1319],.11,{type:'triangle',vol:.13}); arp([262,330,392,523],.11,{type:'square',vol:.04}); },
  buy:()=>{ tone(1319,.06,{type:'square',vol:.07}); tone(1760,.12,{type:'square',vol:.07,at:.06}); },
  die:()=>{ tone(440,.9,{type:'triangle',glide:90,vol:.14}); tone(330,.9,{type:'sine',glide:70,vol:.1,at:.1}); },
  flame:()=>{ noiseHit(.45,{fc:900,fc2:200,vol:.22}); tone(140,.4,{type:'sawtooth',glide:50,vol:.1,lp:500}); noiseHit(.3,{type:'bandpass',fc:2400,q:1,vol:.08}); },
  ice:()=>{ tone(1700,.35,{type:'triangle',glide:700,vol:.1}); noiseHit(.35,{type:'highpass',fc:4800,vol:.1}); tone(2400,.18,{type:'sine',vol:.05,at:.05}); },
  quake:()=>{ tone(90,.5,{type:'sine',glide:36,vol:.3}); noiseHit(.45,{fc:380,fc2:90,vol:.25}); },
  meteor:()=>{ noiseHit(.6,{type:'bandpass',fc:2400,fc2:300,q:1.5,vol:.12}); tone(110,.5,{type:'sine',glide:40,vol:.22,at:.2}); noiseHit(.35,{fc:600,fc2:120,vol:.2,at:.2}); },
  arrowrain:()=>{ for(let i = 0; i < 6; i++) noiseHit(.08,{type:'bandpass',fc:3600,q:2,vol:.05,at:i*.06}); },
  dash:()=>{ noiseHit(.2,{type:'bandpass',fc:800,fc2:3600,q:1,vol:.16}); tone(300,.18,{type:'sawtooth',glide:900,vol:.05,lp:1500}); },
  bossRoar:()=>{ tone(85,1.1,{type:'sawtooth',glide:48,vol:.2,lp:420,vib:6}); tone(120,1.0,{type:'square',glide:60,vol:.07,lp:500}); noiseHit(.9,{fc:500,fc2:150,vol:.16}); },
  bossSlam:()=>{ tone(75,.6,{type:'sine',glide:30,vol:.34}); noiseHit(.5,{fc:300,fc2:70,vol:.3}); },
  spike:()=>{ noiseHit(.22,{type:'bandpass',fc:500,fc2:3000,q:2,vol:.16}); tone(220,.15,{type:'square',glide:600,vol:.06}); },
  summon:()=>{ tone(200,.6,{type:'sine',glide:600,vol:.12}); arp([392,523,659],.12,{type:'triangle',vol:.07,at:.2}); },
  victory:()=>{ arp([523,659,784,1047],.12,{type:'triangle',vol:.14}); arp([784,988,1175,1568],.12,{type:'triangle',vol:.12,at:.5}); tone(1047,1.4,{type:'sine',vol:.12,at:1,rel:.8}); tone(1319,1.4,{type:'sine',vol:.1,at:1,rel:.8}); tone(1568,1.4,{type:'sine',vol:.1,at:1,rel:.8}); },
  ember:()=>{ tone(600,.2,{type:'sawtooth',glide:200,vol:.06,lp:1500}); noiseHit(.15,{fc:1500,fc2:400,vol:.06}); },
  poison:()=>{ tone(300,.12,{type:'sine',glide:200,vol:.05}); }
};
function sfx(name){
  if(!AU.ctx || AU.muted) return;
  const now = performance.now(); if(AU.last[name] && now - AU.last[name] < 28) return; AU.last[name] = now;
  const f = SFX[name]; if(f) try{ f(); }catch(e){}
}

/* ---------- music ---------- */
const SCALES = {major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], phryg:[0,1,3,5,7,8,10]};
const MUSIC = {
  title:{bpm:88, root:60, scale:'major', chords:[1,5,6,4,1,5,4,5], lead:['5.3.5.A.','2.5.7.B.','3.6.A.C.','4.6.A.FE','5.A.C.E.','B.7.5.7.','A.6.4.6.','7.2.5.B.'], kind:'bell', pad:.07, arp:true, bass:'root', drums:null},
  village:{bpm:104, root:53, scale:'major', chords:[1,4,5,1,6,4,5,1], lead:['5.3.1.3.','4.6.A.6.','5.7.2.7.','3.5.A.5.','6.A.C.A.','A.6.4.6.','7.5.2.5.','1.3.5.3.'], kind:'flute', pad:.06, arp:true, bass:'walk', drums:{k:'x.......x.......', s:'................', h:'..x...x...x...x.', v:.5}},
  meadow:{bpm:124, root:55, scale:'major', chords:[1,5,6,4,1,5,4,5], lead:['3.5.A.5.','2.5.7.5.','3.6.A.6.','4.6.A.6.','A.5.3.5.','7.5.2.5.','6.4.A.6.','5.7.5.2.'], kind:'pluck', pad:.05, arp:true, bass:'pulse', drums:{k:'x.......x...x...', s:'....x.......x...', h:'x.x.x.x.x.x.x.x.', v:.7}},
  grove:{bpm:98, root:57, scale:'minor', chords:[1,6,7,1,1,4,5,1], lead:['3.5.A.5.','6.A.C.A.','7.4.2.4.','3.1.3.5.','5.A.5.3.','4.6.A.6.','5.7.B.7.','A.5.3.1.'], kind:'flute', pad:.07, arp:true, bass:'root', drums:{k:'x.......x.......', s:'................', h:'....x.......x...', v:.35}},
  hollow:{bpm:84, root:50, scale:'minor', chords:[1,1,6,6,4,4,5,5], lead:['5.0.3.0.','1.0.2.3.','A.0.6.0.','3.4.3.0.','4.0.6.0.','6.A.6.0.','5.0.7.0.','7.5.2.0.'], kind:'bell', pad:.09, arp:true, bass:'root', drums:null},
  boss:{bpm:150, root:52, scale:'phryg', chords:[1,2,1,2,6,5,2,1], lead:['5.3.5.A.','6.4.2.4.','5.A.C.A.','B.6.4.6.','6.A.C.A.','5.7.B.7.','2.4.6.B.','A.5.3.5.'], kind:'saw', pad:.06, arp:true, bass:'pulse', drums:{k:'x...x.x.x...x.x.', s:'....x.......x..x', h:'x.x.x.x.x.x.x.xx', v:1}}
};
function degNote(tr, idx, oct){ const sc = SCALES[tr.scale], n = ((idx % 7) + 7) % 7, o = Math.floor(idx/7); return tr.root + sc[n] + 12*(o + (oct || 0)); }
function playMusic(name){
  if(!AU.ctx) { AU.trackName = name; return; }
  if(AU.trackName === name && AU.timer) return;
  stopMusic(); AU.trackName = name; AU.track = MUSIC[name]; if(!AU.track) return;
  AU.step = 0; AU.next = AU.ctx.currentTime + .08;
  AU.timer = setInterval(musicTick, 30);
}
function stopMusic(){ if(AU.timer){ clearInterval(AU.timer); AU.timer = null; } AU.track = null; }
function musicTick(){
  const tr = AU.track; if(!tr || !AU.ctx) return;
  const sp = 60/tr.bpm/4;
  while(AU.next < AU.ctx.currentTime + .18){ musicStep(tr, AU.step, AU.next, sp); AU.next += sp; AU.step++; }
}
function mnote(f, t, dur, kind, vol){
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); let node = o;
  if(kind === 'bell'){ o.type = 'sine'; const o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'sine'; o2.frequency.value = f*3.01; g2.gain.value = .35; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t+dur+.4); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+dur*1.6+.3); }
  else if(kind === 'flute'){ o.type = 'triangle'; const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.2; lg.gain.value = f*.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur+.2); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+.05); g.gain.setValueAtTime(vol*.85,t+dur*.8); g.gain.exponentialRampToValueAtTime(.0001,t+dur+.08); }
  else if(kind === 'pluck'){ o.type = 'square'; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200,t); lp.frequency.exponentialRampToValueAtTime(500,t+.25); o.connect(lp); node = lp; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol*.7,t+.003); g.gain.exponentialRampToValueAtTime(.0001,t+Math.min(dur+.1,.45)); }
  else { o.type = 'sawtooth'; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; o.connect(lp); node = lp; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol*.7,t+.01); g.gain.setValueAtTime(vol*.6,t+dur*.8); g.gain.exponentialRampToValueAtTime(.0001,t+dur+.05); }
  o.frequency.setValueAtTime(f,t); node.connect(g); g.connect(AU.musBus); o.start(t); o.stop(t+dur+.5);
}
function musicStep(tr, step, t, sp){
  const bar = Math.floor(step/16) % 8, s16 = step % 16, ch = tr.chords[bar] - 1;
  const lead = tr.lead[bar];
  // lead (8-char bar = eighth notes; '.' sustains, '0' rests)
  if(s16 % 2 === 0){
    const ch8 = lead[s16/2];
    if(ch8 && ch8 !== '.' && ch8 !== '0'){
      let len = 1; while(lead[s16/2 + len] === '.') len++;
      let idx, oct = 1;
      if(ch8 >= '1' && ch8 <= '7'){ idx = +ch8 - 1; } else if(ch8 >= 'A' && ch8 <= 'G'){ idx = ch8.charCodeAt(0) - 65; oct = 2; } else { idx = ch8.charCodeAt(0) - 97; oct = 0; }
      mnote(mtof(degNote(tr, idx, oct)), t, len*2*sp*.92, tr.kind, tr.kind === 'saw' ? .09 : .13);
    }
  }
  // pad (chord once per bar)
  if(s16 === 0 && tr.pad){
    [0,2,4].forEach(k => { const f = mtof(degNote(tr, ch + k, 0)), o = AU.ctx.createOscillator(), g = AU.ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (k-2)*4;
      g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(tr.pad*.5,t+.35); g.gain.setValueAtTime(tr.pad*.5,t+sp*14); g.gain.linearRampToValueAtTime(.0001,t+sp*16.5); o.connect(g); g.connect(AU.musBus); o.start(t); o.stop(t+sp*17); });
  }
  // arp
  if(tr.arp && (s16 % 2 === 1 || tr.bpm > 120)){
    const pat = [0,2,4,2,0,2,4,7]; const k = pat[(s16 >> (tr.bpm > 120 ? 0 : 1)) % 8];
    if(tr.kind !== 'bell' || s16 % 4 === 3) mnote(mtof(degNote(tr, ch + k, 1) ), t, sp*1.5, 'pluck', tr.kind === 'saw' ? .03 : .035);
  }
  // bass
  const bn = mtof(degNote(tr, ch, -1) );
  if(tr.bass === 'pulse'){ if(s16 % 4 === 0 || s16 % 8 === 6) { const o = AU.ctx.createOscillator(), g = AU.ctx.createGain(); o.type = tr.kind === 'saw' ? 'sawtooth' : 'triangle'; const lp = AU.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; o.frequency.value = bn; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.13,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+sp*3); o.connect(lp); lp.connect(g); g.connect(AU.musBus); o.start(t); o.stop(t+sp*3+.1); } }
  else if(tr.bass === 'walk'){ if(s16 % 4 === 0){ const k = [0,0,4,2][(s16/4)%4]; mnote(mtof(degNote(tr, ch + k, -1)), t, sp*3, 'pluck', .12); } }
  else { if(s16 === 0 || s16 === 8){ const o = AU.ctx.createOscillator(), g = AU.ctx.createGain(); o.type = 'sine'; o.frequency.value = bn; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+sp*7.5); o.connect(g); g.connect(AU.musBus); o.start(t); o.stop(t+sp*8); } }
  // drums
  const d = tr.drums;
  if(d){
    const v = d.v;
    if(d.k[s16] === 'x'){ const o = AU.ctx.createOscillator(), g = AU.ctx.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(42,t+.12); g.gain.setValueAtTime(.3*v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.18); o.connect(g); g.connect(AU.musBus); o.start(t); o.stop(t+.2); }
    if(d.s[s16] === 'x'){ const src = AU.ctx.createBufferSource(), f = AU.ctx.createBiquadFilter(), g = AU.ctx.createGain(); src.buffer = AU.noise; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .8; g.gain.setValueAtTime(.16*v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.13); src.connect(f); f.connect(g); g.connect(AU.musBus); src.start(t,Math.random()*.5); src.stop(t+.15); }
    if(d.h[s16] === 'x'){ const src = AU.ctx.createBufferSource(), f = AU.ctx.createBiquadFilter(), g = AU.ctx.createGain(); src.buffer = AU.noise; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(.06*v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.04); src.connect(f); f.connect(g); g.connect(AU.musBus); src.start(t,Math.random()*.5); src.stop(t+.06); }
  }
}
