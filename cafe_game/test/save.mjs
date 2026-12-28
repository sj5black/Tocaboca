// 저장하고 나가기, 이어하기, 새로고침, 여러 탭을 확인합니다: node test/save.mjs
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const open = async () => { const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.stack)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); await p.goto('http://localhost:5173/'); await p.waitForFunction(() => window.__cafe); return p; };
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'FAIL'} ${m}`); if (!c) process.exitCode = 1; };
const KEY = 'monggeul-cafe-v1';
const stored = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
let page = await open(); const shot = (n) => page.screenshot({ path: `test/shots/${n}.png` });

// 예전 버전에서 저장한 파일(영업 정보 없음)도 그대로 열려야 함
await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ started: true, name: '모아', catName: '두부', cafeName: '가나다라마바사아자차카타', love: 5, catVisits: 2, money: 1234500, day: 12, served: 40, up: { seats: 3, table: 1 }, rec: { cupcake: 2, lemonade: 1, cookie: 1, pudding: 1, cake: 1 } })), KEY);
await page.reload(); await page.waitForFunction(() => window.__cafe); await page.waitForTimeout(600); await shot('70-title-old');
ok((await page.textContent('#overlay')).includes('12일째') && await page.evaluate(() => __cafe.G.money) === 1234500 + 18000 + 120000 && await page.evaluate(() => Object.keys(__cafe.G.rec).length === 38 && __cafe.G.rec.cupcake === 2), '예전 저장 파일이 열리고 메뉴 값이 환불됨');
await page.click('[data-a="go"]'); ok(await page.evaluate(() => __cafe.mode) === 'cafe', '예전 저장에서 이어하기');
await page.waitForTimeout(1200); await shot('71-hud');

// 손님 여러 상태 만들기: 기다림 2, 배달 중 1, 먹는 중 1, 동전 1, 들어오는 중 1(자리가 있으면), 고양이 간식 주문
const item = (id) => ({ id, cat: false, a: 30, b: 40, tops: [] });
await page.evaluate(() => { const c = __cafe; while (c.customers.length < 5) c.spawnCustomer(); c.spawnCat(); c.cat.dirty = false; });
await page.waitForFunction(() => __cafe.customers.every((c) => c.state === 'order') && __cafe.cat.state === 'treat', null, { timeout: 20000 });
await page.evaluate((mk) => { // 한 명은 먹고 동전을 남긴 뒤
  const c = __cafe, put = (o) => c.tray.push({ id: o.id, cat: false, a: 30, b: 40, tops: [{ t: 'mint', x: 60, y: 50, r: 0 }] });
  put(c.customers[0].order); c.customers[0].el.querySelector('.bubble').click();
}, null);
await page.waitForSelector('.pay', { timeout: 20000 });
await page.evaluate(() => { const c = __cafe, put = (o) => c.tray.push({ id: o.id, cat: false, a: 30, b: 40, tops: [{ t: 'mint', x: 60, y: 50, r: 0 }] }), w = c.customers.filter((g) => g.state === 'order'); put(w[0].order); w[0].el.click(); });
await page.waitForFunction(() => __cafe.customers.some((c) => c.state === 'eat'), null, { timeout: 15000 });
await page.evaluate(() => { const c = __cafe, put = (o) => c.tray.push({ id: o.id, cat: false, a: 30, b: 40, tops: [{ t: 'mint', x: 60, y: 50, r: 0 }] }), w = c.customers.filter((g) => g.state === 'order'); put(w[0].order); w[0].el.click(); put({ id: 'cake' }); put({ id: 'pudding' }); });
await page.waitForFunction(() => __cafe.player.current, null, { timeout: 5000 });
const look = () => page.evaluate(() => { const c = __cafe, s = c.snapshot(); return { money: c.G.money, day: c.G.day, run: s, states: c.customers.map((g) => g.state) }; });
await page.click('[data-go="exit"]'); await page.waitForTimeout(700); await shot('72-exit');
const a = await look(); await page.waitForTimeout(500); const a2 = await look();
ok(JSON.stringify(a) === JSON.stringify(a2), '나가기 창이 열려 있으면 시간이 멈춤'); console.log('     상태:', a.states.join(','), '동전', a.run.pays.length, '쟁반', a.run.tray.length);
ok(a.run.pays.length === 2 && a.run.guests.length >= 2 && a.run.guests.some((g) => g.it), '여러 상태의 손님이 저장 대상에 들어감');
await page.click('[data-a="close"]'); ok(await page.evaluate(() => __cafe.mode) === 'cafe', '계속하기');
await page.click('[data-go="exit"]'); const b = await look(); await page.click('[data-a="quit"]'); await page.waitForTimeout(700); await shot('73-title-saved');
ok(await page.evaluate(() => __cafe.mode) === 'title' && (await page.textContent('#overlay')).includes('저장했어요'), '첫 화면으로 나가고 저장 안내가 보임');
const disk = await stored(page); ok(JSON.stringify(disk.run) === JSON.stringify(b.run) && disk.money === b.money, '파일에 저장된 내용이 나가기 직전과 같음');

// 브라우저 탭을 완전히 닫았다가 다시 열기
await page.close(); page = await open(); ok(JSON.stringify((await stored(page)).run) === JSON.stringify(b.run), '첫 화면에서 창을 닫아도 저장이 그대로');
await page.click('[data-a="go"]'); const c = await look(); await page.waitForTimeout(1300); await shot('74-resumed');
const near = (x, y) => Math.abs(x - y) < 0.2;
ok(c.day === b.day && c.money === b.money && near(c.run.day.left, b.run.day.left), '날짜, 돈, 남은 시간이 같음');
ok(JSON.stringify(c.run.tray) === JSON.stringify(b.run.tray) && JSON.stringify(c.run.pays.sort()) === JSON.stringify(b.run.pays.sort()), '쟁반과 테이블의 돈이 같음');
const g = (r) => JSON.stringify(r.guests.map((x) => [x.look, x.seat, x.order, x.it]).sort((x, y) => x[1] - y[1])); ok(g(c.run) === g(b.run) && c.run.guests.every((x) => near(x.left, b.run.guests.find((y) => y.seat === x.seat).left)), '손님의 모습, 자리, 주문, 남은 인내심이 같음');
ok(JSON.stringify(c.run.cat) === JSON.stringify(b.run.cat), '고양이와 주문이 같음');
// 동전을 받으면 정확히 그만큼만 늘어남. 받자마자 새로고침해도 두 번 받지 않음
const sum = c.run.pays.reduce((n, p) => n + p[1], 0), m0 = c.money, i0 = c.run.pays.map((p) => p[0]);
await page.evaluate((ids) => ids.forEach((i) => __cafe.seats[i].top.querySelector('.pay').click()), i0); ok(await page.evaluate(() => __cafe.G.money) === m0 + sum, `저장했던 동전을 받음 +${sum}`);
await page.reload(); await page.waitForFunction(() => window.__cafe); await page.click('[data-a="go"]'); const d = await look();
ok(d.money === m0 + sum && !d.run.pays.some((p) => i0.includes(p[0]) && b.run.pays.some((q) => q[0] === p[0] && q[1] === p[1])), '바로 새로고침해도 돈이 두 번 들어오지 않음');
ok(d.run.day.left <= c.run.day.left && d.run.day.left > c.run.day.left - 6, '저장 버튼 없이 새로고침해도 그 자리에서 이어짐');
await page.waitForFunction(() => __cafe.customers.some((x) => x.state === 'eat') || __cafe.seats.some((s) => s.pay), null, { timeout: 15000 }); ok(true, '배달 중이던 디저트가 손님에게 전해짐');

// 고양이가 먹던 중에 새로고침해도 선물은 한 번만
await page.evaluate(() => { const c = __cafe; c.customers.forEach((x) => (x.left = 60)); if (c.cat.state !== 'treat') return; c.tray.length = 0; c.tray.push({ id: c.cat.order.id, cat: true, a: 30, b: 40, tops: [] }); c.cat.el.click(); });
await page.waitForFunction(() => __cafe.cat?.state === 'eat', null, { timeout: 15000 }); await page.reload(); await page.waitForFunction(() => window.__cafe); await page.click('[data-a="go"]');
ok(await page.evaluate(() => ['coming', 'eat'].includes(__cafe.cat.state)), '먹던 고양이가 다시 간식을 받음'); await page.waitForFunction(() => __cafe.cat.fed, null, { timeout: 15000 });
const fed = await page.evaluate(() => __cafe.G.money); await page.reload(); await page.waitForFunction(() => window.__cafe); await page.click('[data-a="go"]'); ok(await page.evaluate(() => __cafe.G.money) === fed && await page.evaluate(() => __cafe.cat.fed), '선물을 받은 뒤에는 다시 받지 않음');

// 완성 화면에서 닫아도 만든 디저트는 쟁반에
await page.evaluate(() => { __cafe.tray.length = 0; __cafe.customers.forEach((x) => (x.left = 60)); });
await page.waitForFunction(() => __cafe.customers.some((x) => x.state === 'order'), null, { timeout: 30000 }); await page.evaluate(() => __cafe.customers.find((x) => x.state === 'order').el.click());
for (let k = 0; k < 3; k++) await page.evaluate(() => { const n = __cafe.K.r.ing.find((i) => !__cafe.K.got.includes(i)); document.querySelector(`[data-ing="${n}"]`).click(); });
await page.waitForFunction(() => __cafe.K?.step === 1); await page.waitForTimeout(600);
await page.evaluate(async () => { for (let i = 0; i < 400 && !__cafe.K.cooked; i++) { __cafe.K.act(); if (__cafe.K.release && __cafe.K.value() > 0.6) __cafe.K.release(); await new Promise((r) => setTimeout(r, 30)); } });
await page.waitForFunction(() => __cafe.K?.step === 2); await page.click('[data-a="auto"]'); await page.click('[data-a="done"]'); await page.reload(); await page.waitForFunction(() => window.__cafe); await page.click('[data-a="go"]');
ok(await page.evaluate(() => __cafe.tray.length) === 1, '완성 화면에서 창을 닫아도 디저트가 쟁반에 남음');

// 탭 두 개: 나중에 시작한 탭만 저장
const other = await open(); await other.click('[data-a="go"]'); await page.waitForFunction(() => __cafe.mode === 'stale', null, { timeout: 5000, polling: 100 }); await page.waitForTimeout(500); await shot('75-stale');
await other.evaluate(() => { __cafe.G.money = 7777700; }); await other.click('[data-go="exit"]'); await other.click('[data-a="quit"]'); await page.close();
ok((await stored(other)).money === 7777700, '예전 탭을 나중에 닫아도 새 저장을 덮어쓰지 않음'); page = other;

// 하루가 끝난 화면에서 나가기
await page.click('[data-a="go"]'); const day0 = await page.evaluate(() => __cafe.G.day);
for (let k = 0; k < 12 && await page.evaluate(() => __cafe.mode) !== 'summary'; k++) await page.evaluate(() => { const c = __cafe.cat; if (c && c.state !== 'out') { c.state = 'happy'; c.timer = 0; } __cafe.skip(40); });
await page.waitForTimeout(600); await shot('76-summary'); await page.click('[data-a="quit"]'); const e = await stored(page); ok(e.day === day0 + 1 && e.run === null, '하루 정산에서 나가면 다음 날로 저장됨');
await page.click('[data-a="go"]'); ok(await page.evaluate(() => __cafe.day.left) > 149, '다음 날 아침부터 시작'); await page.click('[data-go="exit"]'); await page.click('[data-a="quit"]');
// 저장 실패하면 나가지 않고 알림
await page.click('[data-a="go"]'); await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; }); await page.click('[data-go="exit"]'); await page.click('[data-a="quit"]'); ok(await page.evaluate(() => __cafe.mode) === 'exit' && (await page.textContent('#toast')).includes('저장하지 못했어요'), '저장에 실패하면 나가지 않고 알려 줌');
ok(!errors.length, `콘솔 오류 없음 ${errors.slice(0, 2).join(' | ')}`); await browser.close();
