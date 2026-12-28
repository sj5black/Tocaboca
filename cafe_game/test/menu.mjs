// 모든 메뉴와 재료 그림을 한 장에 모아 확인합니다: node test/menu.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
mkdirSync('test/shots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:5173/'); await page.waitForFunction(() => window.__cafe);
const info = await page.evaluate(async () => {
  const A = await import('/src/art.js'), D = await import('/src/data.js'), bad = [];
  const all = { ...D.RECIPES, ...D.CAT_RECIPES };
  for (const [id, r] of Object.entries(all)) {
    for (const i of r.ing) if (!A.ING_NAMES[i]) bad.push(`${id}: 재료 ${i} 없음`);
    if (new Set(r.ing).size !== 3) bad.push(`${id}: 재료가 3개가 아님`);
    if (r.cook !== 'bake' && !r.liquid) bad.push(`${id}: liquid 없음`);
  }
  const tops = (id, r) => { const [x, y, rx, ry] = r.area, T = id in D.RECIPES ? ['strawberry', 'blueberry', 'mint'] : ['fish', 'catnip', 'cheese']; return T.map((t, i) => ({ t, x: x + (i - 1) * rx * 0.75, y: y + (i % 2 ? -0.4 : 0.4) * ry, r: 0 })); };
  document.body.innerHTML = `<div id="sheet" style="background:#fffaf5;width:1400px;display:grid;grid-template-columns:repeat(11,1fr);gap:6px;padding:8px;font-size:14px;text-align:center">${Object.entries(all).map(([id, r]) => `<div>${A.dessert(id, [], { plate: true })}${r.name}</div>`).join('')}</div><div id="sheet2" style="background:#fffaf5;width:1400px;display:grid;grid-template-columns:repeat(11,1fr);gap:6px;padding:8px;font-size:14px;text-align:center">${Object.entries(all).map(([id, r]) => `<div>${A.dessert(id, tops(id, r), { plate: true })}</div>`).join('')}</div><div id="ings" style="background:#fffaf5;width:1400px;display:grid;grid-template-columns:repeat(14,1fr);gap:8px;padding:8px;font-size:14px;text-align:center">${Object.keys(A.ING_NAMES).map((i) => `<div>${A.ingIcon(i)}${A.ING_NAMES[i]}</div>`).join('')}</div>`;
  document.documentElement.style.cssText = document.body.style.cssText = 'height:auto;overflow:visible';
  return { human: Object.keys(D.RECIPES).length, cat: Object.keys(D.CAT_RECIPES).length, ings: Object.keys(A.ING_NAMES).length, bad };
});
await page.waitForTimeout(400);
for (const id of ['sheet', 'sheet2', 'ings']) await page.locator(`#${id}`).screenshot({ path: `test/shots/menu-${id}.png` });
console.log(JSON.stringify(info), 'errors', errors.join(' | ') || 0); process.exitCode = info.bad.length || errors.length ? 1 : 0;
await browser.close();
