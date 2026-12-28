// 동작을 연속 촬영해 필름으로 저장하고 프레임 속도를 잽니다: node test/motion.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const OUT = 'test/shots'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const sheet = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const ev = (f, a) => page.evaluate(f, a);
async function film(name, clip, n, gap, cols = 6) {
  const shots = []; for (let i = 0; i < n; i++) { shots.push((await page.screenshot({ clip, type: 'jpeg', quality: 80 })).toString('base64')); if (gap) await page.waitForTimeout(gap); }
  const w = Math.floor(1280 / cols); await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;align-items:flex-start">${shots.map((s) => `<img style="width:${w}px" src="data:image/jpeg;base64,${s}">`).join('')}`); await sheet.waitForTimeout(150); await sheet.screenshot({ path: `${OUT}/film-${name}.png`, fullPage: true });
}
const at = (x, y, w, h) => ({ x: Math.max(0, x), y: Math.max(0, y), width: w, height: h });
await page.addInitScript(() => { if (!localStorage.getItem('monggeul-cafe-v1')) localStorage.setItem('monggeul-cafe-v1', JSON.stringify({ started: true, day: 2, catVisits: 0, look: { hair: 'twin', acc: 'bunny' } })); });
await page.goto('http://localhost:5173/'); await page.waitForFunction(() => window.__cafe); await page.waitForTimeout(600);
await film('title', at(140, 110, 520, 560), 6, 90);
await page.click('[data-a="go"]'); await film('curtain', at(0, 0, 1280, 720), 6, 60, 3);
await page.waitForFunction(() => __cafe.customers.length > 0); await film('enter', at(0, 160, 520, 400), 12, 30, 4);
await page.waitForFunction(() => __cafe.customers.some((c) => c.state === 'order')); const s1 = await ev(() => { const c = __cafe.customers.find((k) => k.state === 'order'); return [c.seat.x, c.seat.y]; });
await film('wave', at(s1[0] - 130, s1[1] - 360, 280, 370), 8, 40, 8);
// 손님에게 바로 디저트를 건네 봄
await ev(() => { const c = __cafe.customers.find((k) => k.state === 'order'); __cafe.tray.push({ id: c.order.id, cat: false, a: 30, b: 40, tops: [0, 1, 2, 3].map((i) => ({ t: c.order.want.t, x: 48 + i * 7, y: 44, r: 0 })) }); });
await page.locator('.customer:not(.walking) .bubble').first().click({ force: true }); await page.waitForTimeout(60); await film('carry', at(560, 200, 700, 400), 6, 20, 3);
await page.waitForFunction(() => __cafe.customers.some((k) => k.state === 'eat')); await film('serve', at(s1[0] - 120, s1[1] - 290, 360, 320), 5, 40, 5); await film('eat', at(s1[0] - 120, s1[1] - 290, 260, 310), 16, 60, 8);
await page.waitForFunction(() => __cafe.customers.some((k) => k.state === 'bye')); await film('cheer', at(s1[0] - 140, s1[1] - 320, 300, 340), 8, 50, 8);
await page.waitForSelector('.pay'); await page.locator('.pay').first().click({ force: true }); await film('coins', at(0, 0, 1280, 720), 6, 30, 3);
await ev(() => { if (!__cafe.cat) __cafe.spawnCat(); }); await page.waitForTimeout(300); await film('catwalk', at(0, 420, 320, 300), 6, 50, 6);
await page.waitForFunction(() => __cafe.cat?.state === 'treat'); await page.waitForTimeout(500); await film('catsit', at(40, 420, 260, 290), 8, 250, 8);
await ev(() => { const c = __cafe.cat; __cafe.tray.length = 0; __cafe.tray.push({ id: c.order.id, cat: true, a: 30, b: 40, tops: [] }); }); await page.locator('.cat .bubble').click({ force: true }); await page.waitForFunction(() => __cafe.cat.state === 'eat'); await film('cateat', at(40, 440, 320, 280), 8, 120, 8);
await page.waitForFunction(() => __cafe.cat.state !== 'eat'); await ev(() => { __cafe.cat.dirty = false; __cafe.cat.state = 'happy'; __cafe.cat.timer = 9; document.querySelector('.cat .bubble')?.remove(); }); await page.waitForTimeout(1500); await film('sleep', at(40, 440, 320, 280), 6, 300, 6);
// 손님이 꽉 찬 풀업 카페에서 프레임 속도
await ev(() => { const s = JSON.parse(localStorage.getItem('monggeul-cafe-v1')); const g = __cafe.G; for (const k in g.up) g.up[k] = { tower: 1, tub: 2 }[k] ?? 3; for (const r of ['pudding', 'grapeade', 'macaron', 'parfait', 'cloud', 'cake']) g.rec[r] = 1; localStorage.setItem('monggeul-cafe-v1', JSON.stringify(g)); });
await page.reload(); await page.waitForFunction(() => window.__cafe); await page.click('[data-a="go"]'); await ev(() => { __cafe.skip(34); if (!__cafe.cat) __cafe.spawnCat(); }); await page.waitForTimeout(1500);
const fps = await ev(() => new Promise((r) => { const d = []; let p = performance.now(); const f = (t) => { d.push(t - p); p = t; d.length < 240 ? requestAnimationFrame(f) : r({ customers: __cafe.customers.length, avg: +(1000 / (d.slice(5).reduce((a, b) => a + b) / (d.length - 5))).toFixed(1), worst: +Math.max(...d.slice(5)).toFixed(1) }); }; requestAnimationFrame(f); }));
console.log('FPS', JSON.stringify(fps)); await page.screenshot({ path: `${OUT}/full-day.png` });
await ev(() => __cafe.skip(100)); await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/full-evening.png` });
console.log('errors', errors.length, errors.join(' | ')); await browser.close();
