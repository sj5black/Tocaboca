// 시간을 빨리 돌려 여러 날을 자동으로 플레이하며 멈춤/오류를 찾습니다: node test/soak.mjs [일수] [all: 모든 메뉴를 배운 채로 시작]
import { chromium } from 'playwright-core';
const DAYS = +(process.argv[2] || 8);
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = []; page.on('pageerror', (e) => errors.push(e.stack || e.message));
await page.clock.install(); await page.goto('http://localhost:5173/'); await page.waitForFunction(() => window.__cafe);
await page.evaluate(() => document.querySelector('[data-a="dress"]').click()); await page.evaluate(() => document.querySelector('[data-a="ok"]').click());
if (process.argv[3] === 'all') await page.evaluate(async () => { const { RECIPES } = await import('/src/data.js'); for (const id in RECIPES) __cafe.G.rec[id] ??= 1; __cafe.G.love = 12; __cafe.G.up.seats = 3; });
const cooked = new Set(); let lost = 0, quitMoney = null;
const seen = { resumed: 0, catLeft: 0, baths: 0, kitchens: 0, shop: 0 }; let last = '', stuck = 0, hadCat = false, prevMode = '';
for (let i = 0; i < DAYS * 900 && !errors.length; i++) {
  const s = await page.evaluate((i) => {
    const c = __cafe, q = (x) => document.querySelector(x), all = (x) => [...document.querySelectorAll(x)], hit = (x) => { const e = q(x); if (e) e.click(); return !!e; }, r = Math.random();
    if (c.mode === 'cafe') {
      if (r < 0.02) hit('[data-go="shop"]'); else if (r < 0.04) hit('[data-go="exit"]'); else if (r < 0.05) hit('[data-go="dress"]');
      else if (r < 0.4) hit('.pay');
      else if (r < 0.85) { const b = all('.bubble:not(.wait)'); if (b.length) b[Math.floor(Math.random() * b.length)].click(); } else if (r < 0.87) hit('.slot.full'); else hit('.cat .body');
    } else if (c.mode === 'kitchen' && c.K && !c.K.done) {
      if (r < 0.01) hit('[data-a="close"]');
      else if (c.K.step === 0) { const n = c.K.r.ing.find((g) => !c.K.got.includes(g)); if (r < 0.1) all('[data-ing]')[0].click(); else if (n) q(`[data-ing="${n}"]`).click(); }
      else if (c.K.step === 1) { c.K.act?.(); if (c.K.release && c.K.value() > 0.5) c.K.release(); }
      else if (c.K.tops.length < 4) hit('[data-a="auto"]'); else hit('[data-a="done"]');
    } else if (c.mode === 'bath') { for (let k = 0; k < 4; k++) hit('[data-a="rub"]'); } else if (c.mode === 'shop') { const b = all('[data-buy]:not([data-poor])'); if (b.length && r < 0.7) b[0].click(); else if (r < 0.85) { const t = all('[data-tab]'); t[Math.floor(Math.random() * t.length)].click(); } else hit('[data-a="close"]'); } else if (c.mode === 'dress') { hit('[data-a="dice"]'); hit('[data-a="ok"]'); } else if (c.mode === 'exit') hit(r < 0.2 ? '[data-a="close"]' : '[data-a="quit"]'); else if (c.mode === 'title') hit('[data-a="go"]'); else if (c.mode === 'summary') hit(r < 0.2 ? '[data-a="quit"]' : r < 0.5 ? '[data-a="shop"]' : '[data-a="next"]');
    return { mode: c.mode, day: c.G.day, money: c.G.money, left: c.day?.left, lost: c.day?.lost, served: c.day?.served, cat: !!c.cat, step: c.K?.step, id: c.K?.id, seats: c.seats.length, fx: document.querySelectorAll('#fx > *').length, ents: document.querySelectorAll('.ent').length };
  }, i);
  if (s.id) cooked.add(s.id); if (s.mode === 'summary' && prevMode !== 'summary') console.log(`${s.day - 1}일째 대접 ${s.served} 놓침 ${s.lost} 돈 ${s.money}`); if (s.mode === 'title') quitMoney = s.money; else if (quitMoney !== null) { seen.resumed++; if (s.money < quitMoney) errors.push(`돈이 줄어듦 ${quitMoney} → ${s.money}`); quitMoney = null; }
  if (hadCat && !s.cat && s.mode === 'cafe') seen.catLeft++; hadCat = s.cat;
  if (s.mode !== prevMode) { if (s.mode === 'bath') seen.baths++; if (s.mode === 'kitchen') seen.kitchens++; if (s.mode === 'shop') seen.shop++; } prevMode = s.mode;
  const key = `${s.mode}${s.left}${s.step}${s.money}`; stuck = key === last ? stuck + 1 : 0; last = key;
  if (stuck > 60) { errors.push(`STUCK ${JSON.stringify(s)}`); break; }
  if (s.day > DAYS) { console.log('end', JSON.stringify(s)); break; }
  await page.clock.runFor(450);
}
console.log('seen', JSON.stringify(seen), '만들어 본 메뉴', cooked.size); console.log(errors.length ? `FAIL ${errors[0]}` : 'OK 멈춤 없음'); process.exitCode = errors.length ? 1 : 0;
await browser.close();
