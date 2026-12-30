import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'fs';
export const LW = '/tmp/claude-0/-home-claude/0c24c640-92e9-5acf-b657-a7f1aafd8054/scratchpad/lw';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function open(w = 1024, h = 576, touch = false){
  const exe = await chromium.executablePath();
  const browser = await puppeteer.launch({executablePath: exe, headless: 'shell', args: [...chromium.args.filter(a => a !== '--single-process' && a !== '--no-zygote' && a !== '--in-process-gpu'), '--no-sandbox', '--disable-accelerated-2d-canvas', '--disable-gpu-compositing', '--autoplay-policy=no-user-gesture-required'], defaultViewport: {width:w, height:h, hasTouch: touch, isMobile: touch}});
  const page = await browser.newPage(); const logs = [];
  page.on('console', m => { const t = m.text(); logs.push(m.type() + ': ' + t.slice(0, 300)); });
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message + ' ' + (e.stack||'').split('\n').slice(0,3).join(' | ')));
  await page.setRequestInterception(true);
  page.on('request', req => { const u = req.url(); if(u.startsWith('http')) req.abort(); else req.continue(); });
  await page.goto('file://' + LW + '/lanternwood-tales.html', {waitUntil:'domcontentloaded'});
  return {browser, page, logs};
}
export const shot = async (page, name) => { await page.screenshot({path: LW + '/s_' + name + '.png'}); console.log('shot', name); };
export const ev = (page, fn, ...a) => page.evaluate(fn, ...a);
export async function snap(page, name){
  await page.evaluate(() => { if(!window.__raf){ window.__raf = window.requestAnimationFrame.bind(window); } window.requestAnimationFrame = () => 0; });
  await sleep(120);
  const r = await Promise.race([page.screenshot({path: LW + '/s_' + name + '.png'}).then(() => 'ok'), sleep(12000).then(() => 'TIMEOUT')]);
  await page.evaluate(() => { window.requestAnimationFrame = window.__raf; window.__raf(frame); });
  console.log('snap', name, r); return r;
}
