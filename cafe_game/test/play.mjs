// 실제 크롬으로 게임을 처음부터 플레이해 보는 테스트. 서버를 켠 상태에서: npm test
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const OUT = process.env.SHOTS || 'test/shots';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const shot = (n) => page.screenshot({ path: `${OUT}/${n}.png` });
const ev = (f, a) => page.evaluate(f, a);
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'FAIL'} ${m}`); if (!c) process.exitCode = 1; };
const mode = () => ev(() => __cafe.mode);

await page.goto('http://localhost:5173/');
await page.waitForFunction(() => window.__cafe); await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400); await shot('01-title');

await page.click('[data-a="dress"]'); await page.waitForTimeout(300); await shot('02-dress');
await page.click('[data-k="hair"][data-v="buns"]'); await page.click('[data-tab="옷"]'); await page.click('[data-k="outfit"][data-v="hoodie"]'); await shot('03-outfit');
await page.click('[data-tab="장식"]'); await page.click('[data-k="acc"][data-v="bunny"]'); await page.waitForTimeout(250); await shot('04-acc');
await page.click('[data-tab="이름"]'); await page.fill('[data-n="name"]', '<b>별</b>');
ok((await page.textContent('.preview b')).includes('<b>별'), '이름에 태그를 넣어도 글자로만 보임');
await page.click('[data-a="ok"]'); ok(await mode() === 'cafe', '카페 시작');

async function cook(label) {
  const info = await ev(() => ({ ing: __cafe.K.r.ing, cook: __cafe.K.r.cook, want: __cafe.K.want, id: __cafe.K.id }));
  await page.waitForTimeout(250); await shot(`${label}-1-ing`);
  for (const i of info.ing) await page.click(`[data-ing="${i}"]`);
  await page.waitForFunction(() => __cafe.K?.step === 1); await page.waitForTimeout(250);
  if (info.cook === 'bake') {
    await shot(`${label}-2-bake`);
    await ev(() => new Promise((r) => { const f = () => (Math.abs(__cafe.K.value() - __cafe.K.target01) < 0.02 ? (__cafe.K.act(), r()) : requestAnimationFrame(f)); setTimeout(f, 400); }));
  } else if (info.cook === 'pour') {
    const b = await page.locator('[data-do]').boundingBox(); await page.mouse.move(b.x + 40, b.y + 20); await page.mouse.down();
    await page.waitForFunction(() => __cafe.K.value() >= __cafe.K.target01 - 0.01, null, { polling: 'raf' }); await shot(`${label}-2-pour`); await page.mouse.up();
  } else {
    const b = await page.locator('.mixbowl').boundingBox();
    for (let i = 0; i < 260 && !(await ev(() => __cafe.K.cooked)); i++) { await page.mouse.move(b.x + b.width / 2 + Math.cos(i / 2) * 90, b.y + 90 + Math.sin(i / 2) * 40); if (i === 20) await shot(`${label}-2-mix`); }
  }
  await page.waitForFunction(() => __cafe.K?.step === 2); await page.waitForTimeout(250);
  const c = await page.locator('.canvas').boundingBox();
  for (let i = 0; i < info.want.n; i++) await page.mouse.click(c.x + c.width * (0.4 + i * 0.1), c.y + c.height * 0.4);
  await page.locator('.tops button').nth(2).click(); for (let i = 0; i < 3; i++) await page.click('[data-a="auto"]');
  await shot(`${label}-3-deco`); await page.click('[data-a="done"]'); await page.waitForTimeout(500); await shot(`${label}-4-result`);
  await page.waitForFunction(() => __cafe.mode === 'cafe');
  return info;
}
const waitOrder = () => page.waitForFunction(() => __cafe.customers.some((c) => c.state === 'order'), null, { timeout: 30000 });

const before = await ev(() => __cafe.G.money);
for (let n = 1; n <= 2; n++) {
  await waitOrder(); await page.waitForTimeout(300); if (n === 1) await shot('05-order');
  await page.locator('.customer:not(.walking) .bubble').first().click(); const inf = await cook(`1${n}`);
  ok(await ev(() => __cafe.tray.length) === 1, `디저트 완성: ${inf.id} (${inf.cook})`);
  await page.locator('.ready .bubble').first().click({ force: true }); await page.waitForFunction(() => __cafe.customers.some((c) => c.state === 'eat')); await page.waitForTimeout(900); await shot(`1${n}-5-eat`); if (n === 1) for (let i = 0; i < 4; i++) { await page.waitForTimeout(170); await shot(`60-eat-${i}`); }
  await page.waitForSelector('.pay', { timeout: 15000 }); if (n === 1) await shot('06-pay'); await page.locator('.pay').first().click({ force: true });
}
const after = await ev(() => __cafe.G.money); ok(after > before, `돈을 벌었음: ${before} → ${after}`);

// 고양이: 첫 방문은 간식, 두 번째 방문은 목욕
await ev(() => { if (!__cafe.cat) __cafe.spawnCat(); });
await page.waitForFunction(() => __cafe.cat?.state === 'treat', null, { timeout: 20000 }); await page.waitForTimeout(300); await shot('20-cat');
await page.locator('.cat .bubble').click({ force: true }); await cook('21');
await page.locator('.cat .bubble').click({ force: true }); await page.waitForFunction(() => __cafe.cat.state === 'eat'); await page.waitForTimeout(500); await shot('22-cat-eat');
await page.waitForFunction(() => ['happy', 'bath'].includes(__cafe.cat.state)); ok(await ev(() => __cafe.G.love) >= 1, '고양이와 친해짐');
if (await ev(() => __cafe.cat.state) !== 'bath') { await ev(() => { __cafe.cat.state = 'in'; }); await page.waitForTimeout(100); await ev(() => { __cafe.cat.el.remove(); __cafe.G.catVisits = 1; __cafe.spawnCat(); }); await page.waitForFunction(() => __cafe.cat.state === 'bath', null, { timeout: 20000 }); }
await page.waitForTimeout(300); await shot('23-cat-dirty'); await page.locator('.cat .bubble').click({ force: true }); await page.waitForTimeout(300); await shot('24-bath');
const bb = await page.locator('.bcat').boundingBox();
for (let ph = 0; ph < 3; ph++) {
  for (let y = 0.15; y < 0.95; y += 0.07) for (let x = 0.15; x < 0.95; x += 0.06) { await page.mouse.move(bb.x + bb.width * x, bb.y + bb.height * y); if (Math.abs(y - 0.5) < 0.01 && Math.abs(x - 0.51) < 0.01) await shot(`25-bath-${ph}`); }
  await page.waitForTimeout(800);
}
await page.waitForTimeout(400); await shot('26-clean'); await page.waitForFunction(() => __cafe.mode === 'cafe'); ok(!(await ev(() => __cafe.cat.dirty)), '목욕하면 깨끗해짐');

// 영업 중 업그레이드
await ev(() => { __cafe.G.money = 20000000; });
await page.click('[data-go="shop"]'); await page.waitForTimeout(250); await shot('30-shop');
for (const tab of ['가구', '꾸미기', '메뉴', '주방', '고양이']) {
  await page.click(`[data-tab="${tab}"]`); await page.waitForTimeout(80); if (tab === '꾸미기' || tab === '메뉴') await shot(`31-shop-${tab === '메뉴' ? 'menu' : 'deco'}`);
  if (tab === '메뉴') { await page.click('[data-kind="cake"]'); ok(await page.locator('.cards article').count() === 9, '메뉴를 종류별로 골라 보기'); await shot('31-shop-cake'); await page.click('[data-kind="all"]'); }
  while (await page.locator('[data-buy]').count()) await page.locator('[data-buy]').first().click();
}
ok(await ev(() => document.querySelectorAll('#hud .stars svg').length) === 5 && await ev(() => __cafe.G.allDone), '모두 업그레이드 → 별 5개');
await page.click('[data-a="close"]'); await page.waitForTimeout(400); ok(await ev(() => __cafe.seats.length) === 8, '테이블 8개로 늘어남'); await shot('32-upgraded');
await ev(() => { while (__cafe.spawnCustomer()); __cafe.skip(6); }); await page.waitForTimeout(1800); await shot('33-busy'); ok(await ev(() => new Set(__cafe.customers.map((c) => c.order?.id)).size) >= 7, '손님마다 다른 메뉴를 주문');

ok(await ev(() => document.querySelector('#stage').scrollLeft) === 0, '화면이 밀리지 않음');
// 하루 끝
await ev(() => __cafe.skip(330)); await page.waitForTimeout(500);
if (await mode() !== 'summary') { await ev(() => { const c = __cafe.cat; if (c) c.state = 'happy', c.timer = 0; }); await ev(() => __cafe.skip(30)); }
ok(await mode() === 'summary', '하루 정산 화면'); await page.waitForTimeout(400); await shot('40-summary');
await page.reload(); await page.waitForFunction(() => window.__cafe); ok(await ev(() => __cafe.G.day) === 2, '새로고침해도 저장됨 (2일째)'); await page.click('[data-a="go"]'); ok(await mode() === 'cafe', '이어하기');
await page.setViewportSize({ width: 820, height: 1100 }); await page.waitForTimeout(300); await shot('50-portrait');
ok(!errors.length, `콘솔 오류 없음 ${errors.join(' | ')}`);
await browser.close();
