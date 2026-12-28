import '@fontsource/jua';
import './style.css';
import * as A from './art.js';
import { RECIPES, CAT_RECIPES, KINDS, RECIPE_MAX, recipeUpCost, recipePrice, UPGRADES, DAY_SECONDS, PATIENCE, SEATS, SEAT_SCALE, GREET, REACT, won } from './data.js';
import { initSound, setMuted, sfx } from './sound.js';
import * as M from './motion.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// 받침에 맞는 조사 붙이기: josa('두부', '이', '가') → 두부가
const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
const ALL = { ...RECIPES, ...CAT_RECIPES };

/* ───────── 저장 ───────── */
const KEY = 'monggeul-cafe-v1';
const fresh = () => ({
  started: false, name: '모아', catName: '두부', cafeName: '몽글냥 카페', muted: false,
  look: { skin: '#ffe3d1', hair: 'twin', hairColor: '#8a5236', eyes: 'round', outfit: 'dress', color: '#63c7a5', apron: 'heart', acc: 'berry', accColor: '#ff6f91' },
  catAcc: 'none', love: 0, catVisits: 0, money: 5000, day: 1, served: 0, allDone: false,
  up: Object.fromEntries(Object.keys(UPGRADES).map((k) => [k, 0])),
  rec: Object.fromEntries(Object.keys(RECIPES).map((id) => [id, 1])), allMenu: true, // 모든 메뉴를 처음부터 팜
  run: null, // 영업 도중에 저장한 하루 (snapshot 참고)
});
function load() {
  const f = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    // 예전에는 메뉴를 사서 배웠으므로, 그때 쓴 돈을 한 번 돌려줌
    if (s && !s.allMenu) { for (const id in s.rec) s.money += RECIPES[id]?.cost ?? 0; s.allMenu = true; }
    if (s) return { ...f, ...s, look: { ...f.look, ...s.look }, up: { ...f.up, ...s.up }, rec: { ...f.rec, ...s.rec } };
  } catch { /* 저장이 깨졌으면 새로 시작 */ }
  return f;
}
let G = load();
const TAB = Math.random().toString(36).slice(2);
let stale = false; // 다른 탭에서 게임을 이어서 하면 이 탭은 더 이상 저장하지 않음
function save() {
  if (stale) return false;
  G.run = snapshot(); G.tab = TAB; // 탭 표시가 있어야 내용이 같아도 다른 탭이 바로 알아챔
  try { localStorage.setItem(KEY, JSON.stringify(G)); return true; } catch { return false; /* 저장 불가 환경 */ }
}
// 영업 중인 하루를 그대로 담습니다. 먹고 있던 손님은 테이블 위의 돈으로 바꿔 둡니다
function snapshot() {
  if (!day) return G.run ?? null;
  if (day.over) return null;
  const carried = (who) => [player.current, ...player.queue].find((j) => j?.target === who)?.it ?? null;
  const pays = seats.filter((s) => s.pay).map((s) => [s.i, s.pay]), guests = [];
  for (const c of customers) {
    if (c.state === 'eat' || c.state === 'bye') pays.push([c.seat.i, c.pay]);
    else if (c.state !== 'out') guests.push({ look: c.look, seat: c.seat.i, left: c.left, order: c.order ?? null, it: carried(c) });
  }
  const cat = catE && catE.state !== 'out' ? { dirty: catE.dirty, fed: catE.fed, petted: catE.petted, order: catE.order ?? null, timer: catE.state === 'happy' ? catE.timer : null, it: catE.item ?? carried(catE) } : null;
  return { day: { ...day }, tray: K?.it ? [...tray, K.it] : [...tray], pays, guests, cat, catTimer, spawnTimer };
}

/* ───────── 화면 크기 ───────── */
const stage = $('#stage'), scene = $('#scene'), overlay = $('#overlay'), fx = $('#fx');
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(${(innerWidth - 1280 * s) / 2}px, ${(innerHeight - 720 * s) / 2}px) scale(${s})`;
}
addEventListener('resize', fit); fit();

/* ───────── 실행 상태 ───────── */
let mode = 'title'; // title | dress | cafe | kitchen | bath | shop | summary
let day = null, seats = [], customers = [], tray = [], player = null, catE = null, catTimer = 10, spawnTimer = 1.5, K = null, B = null, saveT = 10;
const SPEED = { cafe: 1, kitchen: 0.35, bath: 0.35 };

/* ───────── 움직이는 친구들 ───────── */
function entity(cls, x, y, html) {
  const el = document.createElement('div');
  el.className = `ent ${cls}`; el.innerHTML = html; scene.append(el); el.style.setProperty('--d', `${-rnd(0, 5).toFixed(2)}s`);
  const e = { el, x, y, path: null, speed: 190 };
  place(e); return e;
}
function place(e) { e.el.style.transform = `translate(${e.x}px,${e.y}px) scale(${e.k ?? 1})`; e.el.style.zIndex = Math.round(e.z ?? e.y); }
function walk(e, x, y, done) { e.path = { x, y, done }; e.el.classList.add('walking'); e.el.classList.toggle('flip', x < e.x); e.el.style.setProperty('--lean', `${clamp((x - e.x) / 60, -5, 5)}deg`); }
function stepEntity(e, dt) {
  if (!e.path) return;
  const dx = e.path.x - e.x, dy = e.path.y - e.y, d = Math.hypot(dx, dy), m = e.speed * dt;
  if (d <= m) { e.x = e.path.x; e.y = e.path.y; const f = e.path.done; e.path = null; e.el.classList.remove('walking'); place(e); f?.(); } else { e.x += (dx / d) * m; e.y += (dy / d) * m; place(e); e.puff = (e.puff || 0) + m; if (e.puff > 58) { e.puff = 0; M.dust(scene, e.x, e.y); } }
}
function enter(e) { e.el.classList.add('arriving'); setTimeout(() => e.el.classList.remove('arriving'), 450); openDoor(); }
function exit(e) { e.el.classList.add('leaving'); openDoor(); setTimeout(() => e.el.remove(), 280); }
let doorT;
function openDoor() { const d = $('.door', scene); if (!d) return; d.classList.add('open'); M.replay($('.dbell', d), 'ring'); clearTimeout(doorT); doorT = setTimeout(() => d.classList.remove('open'), 850); }

/* ───────── 카페 배경 ───────── */
const HOME = [1100, 478], DOOR = [110, 452], CATSPOT = [150, 676];
function buildScene() {
  stage.dataset.wall = G.up.wall; stage.dataset.floor = G.up.floor;
  scene.innerHTML = ''; seats = [];
  const at = (cls, x, y, z, w, html) => { const d = document.createElement('div'); d.className = `prop ${cls}`; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;z-index:${z}`; d.innerHTML = html; scene.append(d); return d; };
  at('door', 38, 174, 1, 146, A.door());
  at('window', 236, 106, 1, 280, A.windowArt());
  const ids = Object.keys(G.rec), turn = (G.day * 7) % ids.length; // 날마다 다른 디저트를 진열
  const showcase = [...ids.slice(turn), ...ids.slice(0, turn)], row = (list) => list.map((id) => A.dessert(id)).join('');
  at('shelf', 958, 150, 1, 286, `<div class="shelf-items">${row(showcase.slice(9, 14))}</div><div class="shelf-board"></div>`);
  if (G.up.decor >= 1) { at('plant', 866, 340, 480, 76, A.plant()); at('plant', 642, 322, 440, 66, A.plant()); }
  if (G.up.decor >= 2) at('garland', 0, 82, 2, 1280, A.garland());
  if (G.up.decor >= 3) at('neon', 600, 150, 1, 190, A.neon());
  if (G.up.tower) at('tower', 186, 270, 478, 100, A.catTower());
  at('cushion', CATSPOT[0] - 88, CATSPOT[1] - 36, CATSPOT[1] - 2, 176, A.cushion(G.up.cushion));
  at('counter', 912, 420, 612, 376, `${A.counter()}<div class="case top">${row(showcase.slice(0, 6))}</div><div class="case low">${row([...showcase.slice(6, 9), ...catMenu().slice(-3)])}</div>`);
  SEATS.slice(0, 5 + G.up.seats).forEach(([x, y], i) => {
    const small = (el, ox, oy) => { el.style.scale = SEAT_SCALE; el.style.transformOrigin = `${ox}px ${oy}px`; return el; };
    small(at('chair', x - 62, y - 176, y - 20, 124, A.chair(G.up.chair)), 62, 176);
    const t = small(at('table', x - 86, y - 112, y, 172, `${A.table(G.up.table)}<div class="tabletop"></div>`), 86, 112);
    seats.push({ i, x, y, top: $('.tabletop', t), customer: null, pay: 0 });
  });
  player = entity('player', ...HOME, `<div class="body"></div><div class="carry"></div>`);
  player.speed = 520; player.queue = []; player.busy = false;
  drawPlayer();
}
const catMenu = () => Object.keys(CAT_RECIPES).filter((id) => CAT_RECIPES[id].love <= G.love);
function drawPlayer(mood = 'normal') {
  if (!player) return;
  $('.body', player.el).innerHTML = A.person(G.look, mood, $('.carry', player.el).innerHTML ? 'carry' : '');
}

/* ───────── 위쪽 간판(HUD) ───────── */
function totals() {
  let have = 0, all = 0;
  for (const [k, u] of Object.entries(UPGRADES)) { have += G.up[k]; all += u.cost.length; }
  for (const id of Object.keys(RECIPES)) { have += (G.rec[id] || 0); all += RECIPE_MAX; }
  const base = Object.keys(RECIPES).length; return { have: have - base, all: all - base };
}
// 별은 메뉴를 전부 올리지 않아도 받을 수 있게 메뉴 점수를 24점까지만 셉니다
const RANK_MENU = 24;
function rank() {
  let up = 0, all = RANK_MENU, menu = 0;
  for (const [k, u] of Object.entries(UPGRADES)) { up += G.up[k]; all += u.cost.length; }
  for (const id of Object.keys(RECIPES)) menu += G.rec[id] - 1;
  const have = up + Math.min(RANK_MENU, menu); return have >= all ? 5 : 1 + Math.min(3, Math.floor((have / all) * 4.6));
}
function drawHud() {
  const r = rank();
  $('#hud').innerHTML = `
    <div class="sign"><b class="${G.cafeName.length > 7 ? 'long' : ''}">${esc(G.cafeName)}</b><span class="stars" aria-label="카페 등급 ${r}">${[1, 2, 3, 4, 5].map((i) => A.icon(i <= r ? 'star' : 'staroff')).join('')}</span></div>
    <div class="pill day">${A.icon('clock')}<span>${G.day}일째</span><i class="bar"><i id="clockbar"></i></i></div>
    <div class="pill love">${A.icon('paw')}<span>${esc(G.catName)} ${G.love}</span></div>
    <div class="pill money">${A.icon('coin')}<span id="money">${won(shown)}</span></div>
    ${mode === 'title' ? '' : `<nav><button data-go="dress">${A.icon('dress')}꾸미기</button><button data-go="shop">${A.icon('shop')}상점</button><button data-go="mute" aria-label="${G.muted ? '소리 켜기' : '소리 끄기'}">${A.icon(G.muted ? 'mute' : 'sound')}</button><button data-go="exit" aria-label="저장하고 나가기">${A.icon('exit')}나가기</button></nav>`}`;
  drawClock();
}
let shown = G.money, lit = -1;
function countMoney(dt) {
  if (shown === G.money) return; const gap = G.money - shown, step = Math.max(100, Math.abs(gap) * Math.min(1, dt * 7));
  shown = Math.abs(gap) <= step || M.calm ? G.money : Math.round((shown + Math.sign(gap) * step) / 10) * 10; const m = $('#money'); if (m) m.textContent = won(shown);
}
// 하루가 흐르면서 해가 움직이고 노을이 집니다
const SKY = [[0, [255, 214, 190]], [0.05, [250, 226, 226]], [0.1, [174, 226, 247]], [0.6, [174, 226, 247]], [0.82, [255, 180, 143]], [1, [122, 112, 190]]];
function daylight(p) {
  if (Math.abs(p - lit) < 0.004) return; lit = p; const sky = $('.sky', scene); if (!sky) return;
  $$('.sky', scene).forEach((k) => k.setAttribute('fill', M.mix(SKY, p))); $('.sun', scene).setAttribute('transform', `translate(${30 + 220 * p} ${152 - Math.sin(Math.PI * p) * 104})`);
  $('.wstars', scene).setAttribute('opacity', clamp((p - 0.85) / 0.15, 0, 1)); $('#tint').style.opacity = clamp((p - 0.6) / 0.4, 0, 1) * 0.3;
}
function drawClock() { daylight(day ? clamp(1 - day.left / DAY_SECONDS, 0, 1) : 0.3); const b = $('#clockbar'); if (b) b.style.width = `${day ? clamp((day.left / DAY_SECONDS) * 100, 0, 100) : 100}%`; }
$('#hud').addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]')?.dataset.go; if (!go) return;
  if (go === 'mute') { G.muted = !G.muted; setMuted(G.muted); save(); drawHud(); return; }
  if (mode !== 'cafe') return;
  sfx.tap(); ({ shop: openShop, dress: openDress, exit: openExit })[go]('cafe');
});
function earn(n, x, y, quiet) {
  G.money += n; if (day) day.earned += n; save();
  if (quiet) return;
  const to = M.center($('.money .ico')), k = clamp(Math.round(n / 900), 3, 9);
  for (let i = 0; i < k; i++) M.fly(A.icon('coin'), [x + rnd(-34, 34), y + rnd(0, 30)], to, { ms: 620, delay: i * 70, arc: rnd(30, 110), size: 34, end: 0.8, spin: 360 }, () => { M.replay($('.pill.money'), 'bump'); if (i % 2 === 0) sfx.coin(); });
  float(`+${won(n)}`, x, y - 20, 'gold');
}
function float(text, x, y, cls = '') {
  const d = document.createElement('div'); d.className = `float ${cls}`; d.textContent = text; d.style.left = `${x}px`; d.style.top = `${y}px`;
  fx.append(d); setTimeout(() => d.remove(), 1500);
}
function burst(x, y, kind = 'heart', n = 7) {
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'bit'; d.innerHTML = A.icon(kind);
    d.style.cssText = `left:${x}px;top:${y}px;--dx:${rnd(-80, 80)}px;--dy:${rnd(-120, -40)}px;animation-delay:${i * 0.05}s`;
    fx.append(d); setTimeout(() => d.remove(), 1500);
  }
}
let toastT;
function toast(t) { const d = $('#toast'); d.textContent = t; d.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => d.classList.remove('on'), 2200); }

/* ───────── 쟁반 ───────── */
function drawTray() {
  $('#tray').innerHTML = `<b>쟁반</b>` + [0, 1, 2].map((i) => tray[i]
    ? `<button class="slot full" data-i="${i}" aria-label="${ALL[tray[i].id].name}, 눌러서 먹기">${A.dessert(tray[i].id, tray[i].tops)}</button>` : `<span class="slot"></span>`).join('');
  customers.forEach(markReady); if (catE) markReady(catE);
}
$('#tray').addEventListener('click', (e) => {
  const b = e.target.closest('.full'); if (!b || mode !== 'cafe') return;
  const it = tray[+b.dataset.i];
  if (customers.some((c) => c.state === 'order' && c.order.id === it.id) || (catE?.state === 'treat' && catE.order.id === it.id)) { toast('이 디저트를 기다리는 친구를 눌러서 전해 주세요'); return; }
  if (it.cat) { toast(`${G.catName}의 간식이에요. 다음에 오면 주세요`); if (tray.length < 3) return; }
  tray.splice(+b.dataset.i, 1); drawTray(); float('냠냠!', 1100, 250); drawPlayer('eat'); setTimeout(() => drawPlayer(), 1500);
});
function setMood(e, mood, look) { $('.body', e.el).innerHTML = A.person(look, mood); }
const trayIndex = (o) => tray.findIndex((t) => t.id === o.id);
function markReady(c) { c.el.classList.toggle('ready', !!c.order && ['order', 'treat'].includes(c.state) && trayIndex(c.order) >= 0); }

/* ───────── 손님 ───────── */
function newOrder(ids, tops) { return { id: pick(ids), want: { t: pick(tops), n: 1 + Math.floor(Math.random() * 3) } }; }
const orderBubble = (o) => `<button class="bubble" aria-label="${ALL[o.id].name}, ${A.TOP_NAMES[o.want.t]} ${o.want.n}개 주문"><span class="dish">${A.dessert(o.id)}</span><span class="want">${A.topIcon(o.want.t)}×${o.want.n}</span><i class="pat"><i></i></i></button>`;
function spawnCustomer() {
  const seat = pick(seats.filter((s) => !s.customer && !s.pay)); if (!seat) return false;
  const c = addGuest(A.randomLook(), seat); sfx.bell(); bringIn(c);
  return true;
}
function addGuest(look, seat) {
  const c = entity('customer', ...DOOR, `<div class="body">${A.person(look)}</div><div class="talk"></div>`);
  Object.assign(c, { look, seat, state: 'in', speed: rnd(170, 220), max: PATIENCE * (1 + 0.18 * G.up.chair), k: SEAT_SCALE }); place(c);
  c.left = c.max; seat.customer = c; customers.push(c);
  c.el.addEventListener('click', () => clickCustomer(c));
  return c;
}
// 모든 메뉴를 섞어 한 번씩 돌아가며 주문해서 같은 메뉴가 몰리지 않음
let bag = [];
function humanOrder() { if (!bag.length) bag = shuffle(Object.keys(RECIPES)); return newOrder([bag.pop()], A.HUMAN_TOPS); }
function sitDown(c, order) {
  const { seat } = c; c.x = seat.x; c.z = seat.y - 10; c.y = seat.y - 46 * SEAT_SCALE; place(c); c.state = 'order'; c.order = order; c.el.classList.add('seated');
  c.el.insertAdjacentHTML('beforeend', orderBubble(order)); markReady(c);
}
function bringIn(c) {
  enter(c); walk(c, c.seat.x, c.seat.y + 8, () => {
    sitDown(c, humanOrder()); say(c, pick(GREET)); M.act(c.el, 'do-wave', 1500); if (!player.busy) M.act(player.el, 'do-wave', 1500);
  });
}
function say(e, t) { const d = $('.talk', e.el); if (!d) return; d.textContent = t; d.classList.add('on'); e.el.classList.add('talking'); clearTimeout(e.talkT); e.talkT = setTimeout(() => { d.classList.remove('on'); e.el.classList.remove('talking'); }, 1900); }
function clickCustomer(c) {
  if (mode !== 'cafe' || c.state !== 'order') return;
  const i = trayIndex(c.order);
  if (i >= 0) { serve(c, i); return; }
  if (tray.length >= 3) { toast('쟁반이 가득 찼어요. 쟁반의 디저트를 눌러 비워 주세요'); return; }
  sfx.tap(); openKitchen(c, false);
}
export function taste(it, want) {
  const n = it.tops.filter((t) => t.t === want.t).length;
  return Math.round(clamp(it.a + it.b + 20 * Math.min(1, n / want.n) + 10 * Math.min(1, it.tops.length / 4), 0, 100));
}
function serve(target, i) { send(target, tray.splice(i, 1)[0]); sfx.tap(); }
function send(target, it) {
  target.state = 'coming'; target.el.classList.remove('ready');
  $('.bubble', target.el)?.classList.add('wait'); drawTray();
  player.queue.push({ it, target }); runPlayer();
}
function runPlayer() {
  if (player.busy || !player.queue.length) return;
  player.busy = true;
  const { it, target } = player.current = player.queue.shift(), isCat = target === catE, me = player;
  $('.carry', player.el).innerHTML = A.dessert(it.id, it.tops, { plate: true }); drawPlayer();
  const [x, y] = isCat ? [CATSPOT[0] + 172, CATSPOT[1] + 6] : [target.seat.x + 96, target.seat.y - 6];
  walk(player, x, y, () => {
    $('.carry', player.el).innerHTML = ''; drawPlayer(); M.act(player.el, 'do-cheer', 900); player.current = null;
    isCat ? feedCat(it) : eat(target, it);
    setTimeout(() => { if (player !== me) return; player.busy = false; if (player.queue.length) runPlayer(); else walk(player, ...HOME); }, 650);
  });
}
function eat(c, it) {
  const score = taste(it, c.order.want);
  c.state = 'eat'; c.timer = 3.6; c.bite = 0.8; c.treat = it.id; $('.bubble', c.el)?.remove();
  c.seat.top.innerHTML = `<div class="served">${A.dessert(it.id, it.tops, { plate: true })}</div>`;
  setMood(c, 'eat', c.look); c.el.classList.add('eating');
  const catBonus = catE?.state === 'happy' ? 1.15 : 1;
  const speedBonus = 1 + 0.1 * (c.left / c.max);
  c.pay = Math.max(500, Math.round((recipePrice(it.id, G.rec[it.id] || 1) * (0.35 + (score / 100) * 0.95) * (1 + 0.12 * G.up.table) * (1 + 0.05 * G.up.decor) * catBonus * speedBonus) / 100) * 100);
  c.score = score; day.served++; day.score += score; G.served++;
}
function finishEating(c) {
  const line = REACT.find((r) => c.score >= r[0])[1], s = c.seat;
  setMood(c, c.score >= 72 ? 'love' : 'normal', c.look); c.el.classList.remove('eating'); say(c, line); if (c.score >= 50) M.act(c.el, 'do-cheer', 1000); if (c.score >= 90) M.confetti(s.x, s.y - 133, 22, 0.7);
  float(`맛 ${c.score}점`, s.x, s.y - 211); if (c.score >= 50) burst(s.x, s.y - 148, 'heart', c.score >= 90 ? 12 : 6);
  c.score >= 90 ? sfx.great() : sfx.good();
  c.state = 'bye'; c.timer = 1.6;
}
function leave(c, paid) {
  c.state = 'out'; c.z = null; c.y = c.seat.y + 8; c.el.classList.remove('seated', 'ready', 'hurry'); $('.bubble', c.el)?.remove();
  const s = c.seat; s.customer = null;
  if (paid) {
    putCoins(s, c.pay);
  }
  walk(c, ...DOOR, () => { exit(c); customers = customers.filter((k) => k !== c); });
}
function putCoins(s, pay) {
  s.pay = pay;
  s.top.innerHTML = `<button class="pay" aria-label="${won(pay)} 받고 접시 치우기"><span class="plate"></span>${A.icon('coin')}${A.icon('coin')}<b>${won(pay)}</b></button>`;
  $('.pay', s.top).addEventListener('click', () => { if (mode === 'cafe') collect(s); });
}
function collect(s, quiet) { if (!s.pay) return; const pay = s.pay; s.pay = 0; s.top.innerHTML = ''; earn(pay, s.x, s.y - 101, quiet); if (!quiet) M.spray(s.x, s.y - 72, { n: 7, colors: ['#fff', '#ffe79e'], up: 50 }); }

/* ───────── 흰 고양이 ───────── */
function spawnCat() {
  G.catVisits++; const dirty = G.catVisits % 2 === 0;
  addCat({ dirty, petted: false, fed: false }); sfx.meow(); enter(catE);
  walk(catE, ...CATSPOT, () => { catSit(); catNext(); });
  drawCat(dirty ? 'sad' : 'normal'); save();
}
function addCat(s) {
  catE = entity('cat', ...DOOR, `<div class="body"></div><div class="talk"></div>`);
  Object.assign(catE, { state: 'in', speed: 150, item: null, ...s });
  catE.el.addEventListener('click', clickCat);
}
function catSit() { catE.x = CATSPOT[0]; catE.y = CATSPOT[1] - 4; catE.z = CATSPOT[1] + 2; place(catE); }
function drawCat(mood) { if (catE) $('.body', catE.el).innerHTML = A.cat({ mood, acc: G.catAcc, dirty: catE.dirty, pose: catE.path ? 'walk' : 'sit' }); }
function catNext(order) {
  $('.bubble', catE.el)?.remove(); catE.order = null;
  if (catE.dirty) {
    catE.state = 'bath'; drawCat('sad'); say(catE, '야옹… 꼬질꼬질');
    catE.el.insertAdjacentHTML('beforeend', `<button class="bubble" aria-label="고양이 씻기기"><span class="dish">${A.icon('bath')}</span><span class="want">씻겨줘</span></button>`);
  } else if (!catE.fed) {
    catE.state = 'treat'; drawCat('normal'); say(catE, '야옹! 간식 줘');
    catE.order = order ?? newOrder(catMenu(), A.CAT_TOPS);
    catE.el.insertAdjacentHTML('beforeend', orderBubble(catE.order)); markReady(catE);
  } else { catE.state = 'happy'; catE.timer = 16; catE.nap = false; drawCat('happy'); say(catE, '골골골…'); }
}
function addLove(n) {
  const before = G.love; G.love += n; save(); drawHud();
  const got = A.CAT_ACC.find((a) => a[2] > before && a[2] <= G.love);
  if (got) setTimeout(() => toast(`${G.catName}에게 ${josa(got[1], '을', '를')} 줄 수 있어요! 꾸미기에서 골라 보세요`), 900);
  const treat = Object.values(CAT_RECIPES).find((r) => r.love > before && r.love <= G.love);
  if (treat) setTimeout(() => toast(`${josa(G.catName, '이', '가')} 이제 ${treat.name}도 먹고 싶대요!`), got ? 3300 : 900);
}
function clickCat() {
  if (mode !== 'cafe' || !catE) return;
  if (catE.state === 'bath') { sfx.tap(); openBath(); return; }
  if (catE.state === 'treat') {
    const i = trayIndex(catE.order);
    if (i >= 0) serve(catE, i); else if (tray.length >= 3) toast('쟁반이 가득 찼어요. 쟁반의 디저트를 눌러 비워 주세요'); else { sfx.tap(); openKitchen(catE, true); }
    return;
  }
  if (catE.state === 'happy') {
    wakeCat(); M.act(catE.el, 'do-pet', 900); sfx.purr(); burst(catE.x, catE.y - 100, 'heart', 4); say(catE, pick(['골골골…', '야옹~', '더 쓰다듬어 줘']));
    if (!catE.petted) { catE.petted = true; addLove(1); }
  }
}
function wakeCat() { catE.el.classList.remove('asleep'); $('.zzz', catE.el)?.remove(); }
function feedCat(it) {
  if (!catE) return;
  const score = taste(it, catE.order.want);
  catE.state = 'eat'; catE.timer = 3; catE.score = score; catE.item = it; $('.bubble', catE.el)?.remove(); drawCat('happy'); catE.el.classList.add('eating');
  catE.el.insertAdjacentHTML('beforeend', `<div class="catdish">${A.dessert(it.id, it.tops, { plate: true })}</div>`);
}
function catAte() {
  $('.catdish', catE.el)?.remove(); catE.el.classList.remove('eating'); catE.fed = true; const it = catE.item; catE.item = null; // 선물을 두 번 받지 않게 먼저 비움
  const gift = Math.round((CAT_RECIPES[it.id].price * (0.5 + catE.score / 100) * (G.up.tower ? 1.5 : 1)) / 100) * 100;
  earn(gift, catE.x, catE.y - 150); burst(catE.x, catE.y - 90, 'paw', 6); sfx.meow(); day.cat++;
  addLove(catE.score >= 85 ? 2 : 1);
  if (Math.random() < 0.4) { catE.dirty = true; toast(`${josa(G.catName, '이', '가')} 먹다가 잔뜩 묻혔어요!`); }
  catNext(); save();
}
function catLeave() {
  if (!catE || catE.state === 'out') return;
  catE.state = 'out'; catE.z = null; $('.bubble', catE.el)?.remove(); wakeCat(); say(catE, '또 올게, 야옹');
  const me = catE; walk(me, ...DOOR, () => { exit(me); if (catE === me) catE = null; });
  drawCat(me.dirty ? 'sad' : 'normal');
  catTimer = rnd(22, 32) * (1 - 0.15 * G.up.cushion);
}

/* ───────── 하루 흐름 ───────── */
function startDay(run) {
  customers = []; tray = []; catE = null; catTimer = G.day === 1 ? 24 : rnd(10, 18); spawnTimer = 1.2; saveT = 10;
  day = { left: DAY_SECONDS, earned: 0, served: 0, score: 0, lost: 0, cat: 0 };
  closeOverlay(); lit = -1; mode = 'cafe'; buildScene(); if (run) restore(run); drawHud(); drawTray(); save(); M.curtain(); setTimeout(() => M.act(player.el, 'do-cheer', 1000), 600); toast(run ? `${G.day}일째, 저장한 곳부터 이어서 해요!` : `${G.day}일째, 카페 문을 열었어요!`); sfx.bell();
}
function restore(run) {
  Object.assign(day, run.day); catTimer = run.catTimer; spawnTimer = run.spawnTimer; tray = run.tray.filter((t) => ALL[t.id]);
  run.pays.forEach(([i, pay]) => { if (seats[i]) putCoins(seats[i], pay); });
  for (const g of run.guests) {
    const seat = seats[g.seat]; if (!seat || seat.customer || seat.pay) continue;
    const c = addGuest(g.look, seat);
    if (!ALL[g.order?.id]) { bringIn(c); continue; }
    sitDown(c, g.order); c.left = g.left; if (g.it) send(c, g.it);
  }
  if (!run.cat) return;
  const { order, timer, it, ...s } = run.cat;
  addCat(s); catSit(); catNext(ALL[order?.id] ? order : null);
  if (timer) catE.timer = timer; if (it && catE.state === 'treat') send(catE, it);
}
function tickCafe(dt) {
  day.left -= dt; drawClock(); if ((saveT -= dt) <= 0) { saveT = 10; save(); }
  spawnTimer -= dt;
  if (day.left > 0 && spawnTimer <= 0) spawnTimer = spawnCustomer() ? rnd(8, 13) / (1.4 + 0.08 * (G.up.wall + G.up.floor) + 0.1 * G.up.seats) : 1.5;
  for (const c of [...customers]) {
    stepEntity(c, dt);
    if (c.state === 'order') {
      c.left -= dt; const p = clamp(c.left / c.max, 0, 1), bar = $('.pat i', c.el);
      if (bar) { bar.style.width = `${p * 100}%`; bar.dataset.low = p < 0.35; }
      if (p < 0.3 && !c.sad) { c.sad = true; c.el.classList.add('hurry'); setMood(c, 'sad', c.look); }
      if (p <= 0) { say(c, '다음에 다시 올게요'); day.lost++; sfx.bad(); leave(c, false); }
    } else if (c.state === 'eat') { if ((c.bite -= dt) <= 0) { c.bite = 0.9; M.spray(c.seat.x, c.seat.y - 100, { n: 5, colors: ['#f0c48a', '#ffb3c6', '#fff'], size: [4, 8], up: 34, side: 40, fall: 34 }); } if ((c.timer -= dt) <= 0) finishEating(c); }
    else if (c.state === 'bye' && (c.timer -= dt) <= 0) leave(c, true);
  }
  stepEntity(player, dt);
  if (catE) {
    stepEntity(catE, dt); // 문밖으로 나가면 여기서 catE가 사라질 수 있음
    if (!catE) { /* 방금 나감 */ } else if (catE.state === 'eat' && (catE.timer -= dt) <= 0) catAte();
    else if (catE.state === 'eat') { if ((catE.bite = (catE.bite ?? 0.4) - dt) <= 0) { catE.bite = 0.55; M.spray(catE.x + 66, catE.y - 34, { n: 4, colors: ['#f6cf95', '#fff'], size: [4, 7], up: 26, side: 26, fall: 24 }); } } else if (catE.state === 'happy') { if (!catE.nap && catE.timer < 10) { catE.nap = true; catE.el.classList.add('asleep'); catE.el.insertAdjacentHTML('beforeend', '<div class="zzz"><i>z</i><i>z</i><i>Z</i></div>'); } if ((catE.timer -= dt) <= 0) catLeave(); }
  } else if (day.left > 12 && (catTimer -= dt) <= 0) spawnCat();
  if (day.left <= 0) {
    if (!day.closing) { day.closing = true; toast('문 닫을 시간이에요. 남은 손님만 챙겨요'); }
    const catBusy = catE && ['bath', 'treat', 'coming', 'eat'].includes(catE.state);
    if (!customers.length && !player.busy && mode === 'cafe') { if (catE && !catBusy) catLeave(); if (!catBusy) endDay(); else if (day.left < -25 && ['bath', 'treat'].includes(catE.state)) catLeave(); }
  }
  hint();
}
function hint() {
  let t = '';
  if (mode === 'cafe') {
    const ready = customers.find((c) => c.state === 'order' && trayIndex(c.order) >= 0);
    if (ready || (catE?.state === 'treat' && trayIndex(catE.order) >= 0)) t = '디저트가 준비됐어요. 반짝이는 친구를 눌러 전해 주세요';
    else if (seats.some((s) => s.pay)) t = '테이블의 동전을 눌러 돈을 받고 접시를 치워요';
    else if (catE?.state === 'bath') t = `${josa(G.catName, '이', '가')} 꼬질꼬질해요. 눌러서 씻겨 주세요`;
    else if (catE?.state === 'treat') t = `${josa(G.catName, '이', '가')} 간식을 기다려요. 눌러서 만들어 주세요`;
    else if (customers.some((c) => c.state === 'order')) t = '주문한 손님을 누르면 디저트를 만들 수 있어요';
    else if (catE?.state === 'happy') t = `깨끗한 ${josa(G.catName, '이', '가')} 있으면 손님이 돈을 15% 더 내요`;
    else t = '손님을 기다리고 있어요';
  }
  const h = $('#hint'); if (h.textContent !== t) { h.textContent = t; h.classList.toggle('on', !!t); }
}
function endDay() {
  day.over = true;
  seats.forEach((s) => { if (s.pay) collect(s, true); });
  mode = 'summary'; hint(); $('#toast').classList.remove('on');
  const avg = day.served ? Math.round(day.score / day.served) : 0; sfx.great();
  panel('summary', `<h2>${G.day}일째 영업 끝!</h2>
    <div class="sumcast"><div>${A.person(G.look, 'love')}</div><div class="c">${A.cat({ mood: 'happy', acc: G.catAcc })}</div></div>
    <dl><div><dt>오늘 번 돈</dt><dd>${won(day.earned)}</dd></div><div><dt>만족한 손님</dt><dd>${day.served}명</dd></div><div><dt>평균 맛 점수</dt><dd>${avg}점</dd></div><div><dt>${esc(G.catName)}와의 사이</dt><dd>${G.love}</dd></div></dl>
    ${day.lost ? `<p class="note">기다리다 간 손님이 ${day.lost}명 있어요. 의자를 바꾸면 더 오래 기다려 줘요.</p>` : `<p class="note">한 명도 그냥 보내지 않았어요. 훌륭해요!</p>`}
    <div class="row"><button class="btn alt" data-a="quit">${A.icon('exit')}저장하고 나가기</button><button class="btn alt" data-a="shop">${A.icon('shop')}상점 가기</button><button class="btn" data-a="next">다음 날 열기</button></div>`);
  G.day++; save(); drawHud(); M.confetti(640, 330, 50, 1.3);
  [400, 1700].forEach((t) => setTimeout(() => M.act($('.sumcast'), 'do-cheer', 1000), t));
  overlay.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'shop') { sfx.tap(); openShop('summary'); } if (a === 'next') startDay(); if (a === 'quit') quit(); };
}

/* ───────── 저장하고 나가기 ───────── */
function openExit() {
  mode = 'exit'; hint(); const wait = customers.filter((c) => ['in', 'order', 'coming'].includes(c.state)).length;
  panel('leave', `<h2>저장하고 나갈까요?</h2>
    <div class="sumcast"><div>${A.person(G.look, 'love')}</div><div class="c">${A.cat({ mood: 'happy', acc: G.catAcc })}</div></div>
    <dl><div><dt>${G.day}일째</dt><dd>${day.left > 0 ? `${Math.ceil((day.left / DAY_SECONDS) * 100)}% 남음` : '마감 중'}</dd></div><div><dt>가진 돈</dt><dd>${won(G.money)}</dd></div><div><dt>기다리는 손님</dt><dd>${wait}명</dd></div><div><dt>쟁반의 디저트</dt><dd>${tray.length}개</dd></div></dl>
    <p class="note">손님, 쟁반, 남은 시간까지 그대로 저장돼요. 다음에 여기서부터 이어서 할 수 있어요.</p>
    <div class="row"><button class="btn alt" data-a="close">계속하기</button><button class="btn" data-a="quit">${A.icon('exit')}저장하고 나가기</button></div>`);
  overlay.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'close') { sfx.tap(); closeOverlay(); mode = 'cafe'; } if (a === 'quit') quit(); };
}
function quit() {
  if (!save()) { sfx.bad(); toast('저장하지 못했어요. 브라우저의 저장 공간 설정을 확인해 주세요'); return; }
  sfx.good(); $('#toast').classList.remove('on');
  day = null; K = B = null; customers = []; tray = []; catE = null; lit = -1; openTitle(true);
}
// 창을 그냥 닫거나 다른 창으로 옮겨가도 저장합니다
const autosave = () => { if (day) save(); };
addEventListener('pagehide', autosave);
document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
// 다른 탭에서 게임을 시작하면 이 탭은 멈춰서, 오래된 내용이 새 저장을 덮어쓰지 않게 합니다
addEventListener('storage', (e) => {
  if (e.key !== KEY || stale) return;
  stale = true; mode = 'stale'; K = B = null; hint();
  panel('leave', `<h2>다른 창에서 게임을 하고 있어요</h2><p class="note">저장이 꼬이지 않도록 이 창은 쉬고 있을게요. 이 창은 닫아도 괜찮아요.</p><div class="row"><button class="btn" data-a="here">이 창에서 이어하기</button></div>`);
  overlay.onclick = (ev) => { if (ev.target.closest('[data-a="here"]')) location.reload(); };
});

/* ───────── 창 공통 ───────── */
// 같은 창을 다시 그릴 때는 등장 효과를 생략하고 스크롤 위치를 유지합니다
function panel(cls, html) { const again = !overlay.hidden && overlay.className === cls; overlay.hidden = false; overlay.className = cls; overlay.innerHTML = `<section class="panel${again ? '' : ' enter'}" role="dialog" aria-modal="true">${html}</section>`; overlay.onclick = null; return $('.panel', overlay); }
function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ''; overlay.onclick = null; }
const closeBtn = `<button class="x" data-a="close" aria-label="닫기">${A.icon('close')}</button>`;

/* ───────── 주방 ───────── */
function openKitchen(target, forCat) {
  const id = target.order.id, r = ALL[id];
  K = { id, r, target, forCat, want: target.order.want, step: 0, a: 30, b: 0, tops: [], got: [], done: false };
  K.pool = shuffle([...r.ing, ...shuffle(Object.keys(A.ING_NAMES).filter((i) => !r.ing.includes(i))).slice(0, 3)]);
  mode = 'kitchen'; hint(); renderKitchen();
}
const STEPS = { bake: '굽기', pour: '따르기', mix: '휘젓기' };
function renderKitchen() {
  const names = ['재료 넣기', STEPS[K.r.cook], '예쁘게 꾸미기'];
  const p = panel('kitchen', `${closeBtn}
    <aside><div class="dishbig">${A.dessert(K.id, [], { plate: true })}</div><h2>${K.r.name}</h2>
      <p class="wish">${K.forCat ? esc(G.catName) : '손님'}의 부탁<br>${A.topIcon(K.want.t)}<b>${A.TOP_NAMES[K.want.t]} ${K.want.n}개</b></p>
      <ol>${names.map((n, i) => `<li class="${i < K.step ? 'done' : i === K.step ? 'now' : ''}">${i < K.step ? A.icon('check') : `<i>${i + 1}</i>`}${n}</li>`).join('')}</ol></aside>
    <div class="work"></div>`);
  overlay.onclick = (e) => { if (e.target.closest('[data-a="close"]')) { K = null; closeOverlay(); mode = 'cafe'; } };
  [stepIngredients, { bake: stepBake, pour: stepPour, mix: stepMix }[K.r.cook], stepDecorate][K.step]($('.work', p));
}
function nextStep(delay = 900) { const k = K; setTimeout(() => { if (K !== k) return; K.step++; renderKitchen(); }, delay); }
function stepIngredients(w) {
  w.innerHTML = `<h3>그릇에 이 재료를 넣어 주세요</h3>
    <div class="need">${K.r.ing.map((i) => `<span data-n="${i}">${A.ingIcon(i)}${A.ING_NAMES[i]}</span>`).join('')}</div>
    <div class="bowl">${A.bowl()}<div class="inbowl"></div></div>
    <div class="ings">${K.pool.map((i) => `<button data-ing="${i}">${A.ingIcon(i)}<span>${A.ING_NAMES[i]}</span></button>`).join('')}</div>`;
  $('.ings', w).onclick = (e) => {
    const b = e.target.closest('[data-ing]'); if (!b || b.disabled || K.got.length === 3) return;
    const i = b.dataset.ing;
    if (!K.r.ing.includes(i)) { K.a = Math.max(10, K.a - 7); sfx.bad(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); $('h3', w).textContent = '앗, 그 재료는 아니에요!'; return; }
    K.got.push(i); b.disabled = true; sfx.drop(); $(`[data-n="${i}"]`, w).classList.add('ok');
    const bowl = $('.bowl', w);
    M.fly(A.ingIcon(i), M.center(b, 0.4), M.center(bowl, 0.25), { ms: 430, arc: 150, size: 66, end: 0.9, spin: 360 }, () => {
      if (!bowl.isConnected) return; $('.inbowl', w).insertAdjacentHTML('beforeend', `<i>${A.ingIcon(i)}</i>`); M.replay(bowl, 'plop'); M.spray(...M.center(bowl, 0.2), { n: 8, colors: ['#bfeaf7', '#fff', '#ffe79e'], up: 80 });
    });
    if (K.got.length === 3) { sfx.good(); $('h3', w).textContent = '재료가 다 모였어요!'; nextStep(1150); }
  };
}
function judge(d, tol) { // d: 목표와의 차이, tol: 초록 칸 절반 너비
  const s = d <= tol ? 40 - 5 * (d / tol) : Math.max(12, 32 - (d - tol) * 85);
  return [s, s >= 38 ? '완벽해요!' : s >= 34 ? '아주 좋아요!' : s >= 24 ? '괜찮아요!' : '조금 아쉬워요'];
}
function finishCook(w, s, msg) {
  if (K.cooked) return; K.cooked = true; K.b = s; $('h3', w).textContent = msg; $('h3', w).classList.add('pop');
  s >= 34 ? sfx.great() : s >= 24 ? sfx.good() : sfx.bad(); if (s >= 34) M.confetti(...M.center(w, 0.45), s >= 38 ? 26 : 12, 0.8); nextStep(1150);
}
function stepBake(w) {
  const tol = 0.085 + 0.03 * G.up.oven, c = rnd(0.3, 0.78);
  w.innerHTML = `<h3>바늘이 초록 칸에 올 때 꺼내 주세요</h3><div class="oven baking">${A.oven()}<div class="inoven">${A.dessert(K.id)}</div></div>
    <div class="gauge"><i class="zone" style="left:${(c - tol) * 100}%;width:${tol * 200}%"></i><i class="pin"></i></div><button class="btn big" data-do>꺼내기!</button>`;
  let t = 0, v = 0; const pin = $('.pin', w), food = $('.inoven', w), ov = $('.oven', w);
  K.tick = (dt) => { if (K.cooked) return; t += dt; const p = (t * 0.62) % 2; v = p > 1 ? 2 - p : p; pin.style.left = `${v * 100}%`; food.style.transform = `translateX(-50%) scale(${0.72 + Math.min(0.28, t * 0.07) + Math.sin(t * 7) * 0.015}, ${0.66 + Math.min(0.34, t * 0.085) - Math.sin(t * 7) * 0.02})`; food.style.filter = `saturate(${Math.min(1, 0.45 + t * 0.14)}) brightness(${Math.max(1, 1.22 - t * 0.055)})`; if (Math.random() < dt * 4) { const [x, y] = M.center(ov, 0.02); M.steam(x + rnd(-150, 150), y); } };
  K.target01 = c; K.value = () => v;
  K.act = () => { if (t > 0.25 && !K.cooked) { const [s, m] = judge(Math.abs(v - c), tol); ov.classList.remove('baking'); w.classList.add('out'); M.steam(...M.center(ov, 0.6), 12); finishCook(w, s, m); } };
  $('[data-do]', w).onclick = K.act;
}
function stepPour(w) {
  const tol = 0.035 + 0.015 * G.up.soda, c = rnd(0.55, 0.86), yy = (v) => ((106 - 66 * v) / 124) * 100;
  w.innerHTML = `<h3>꾹 눌러서 초록 선까지 따라 주세요</h3><div class="pour"><div class="stream" style="background:${K.r.liquid}"></div><div class="glass">${A.dessert(K.id, [], { level: 0.001 })}<i class="line" style="top:${yy(c + tol)}%;height:${yy(c - tol) - yy(c + tol)}%"></i></div></div>
    <button class="btn big" data-do>꾹 눌러 따르기</button>`;
  let v = 0, on = false; const liq = $('.liquid', w), hi = liq.nextElementSibling, box = $('.pour', w);
  const stop = () => { if (!on) return; on = false; box.classList.remove('on'); if (v > 0.12 && !K.cooked) { const [s, m] = judge(Math.abs(v - c), tol); if (v >= 1) M.spray(...M.center(box, 0.25), { n: 22, colors: [K.r.liquid, '#fff'], size: [8, 18], up: 130, side: 170, fall: 220, ms: 900 }); finishCook(w, v >= 1 ? 12 : s, v >= 1 ? '앗, 넘쳤어요!' : m); } };
  const go = () => { if (!K.cooked) { on = true; box.classList.add('on'); } };
  K.tick = (dt) => { if (!on || K.cooked) return; v = Math.min(1, v + dt * 0.36); const y = 106 - 66 * v; liq.setAttribute('y', y); liq.setAttribute('height', 112 - y); hi.setAttribute('transform', `translate(0 ${y})`); if (Math.random() < 0.15) sfx.bubble(); if (Math.random() < dt * 16) M.spray(...M.center(hi, 0.4), { n: 2, colors: [K.r.liquid, '#fff'], size: [5, 10], up: 46, side: 34, fall: 8, ms: 420 }); $('.stream', w).style.height = `${128 + (y / 124) * 372 - 112}px`; if (v >= 1) stop(); };
  K.target01 = c; K.value = () => v; K.act = go; K.release = stop;
  const b = $('[data-do]', w); b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); go(); }; b.onpointerup = b.onpointercancel = stop; b.oncontextmenu = (e) => e.preventDefault();
}
function stepMix(w) {
  w.innerHTML = `<h3>그릇 안을 빙글빙글 저어 주세요</h3><div class="mixbowl">${A.bowl(K.r.liquid)}<div class="whisk">${A.whisk()}</div></div><div class="gauge fill"><i></i></div><button class="btn" data-do>톡톡 젓기</button>`;
  let v = 0, t = 0, last = null; const box = $('.mixbowl', w), wh = $('.whisk', w), bar = $('.gauge i', w), sw = $('.swirl', w); let spin = 0;
  const add = (d) => {
    if (K.cooked) return; v = Math.min(1, v + d); spin += d * 2600; sw.setAttribute('transform', `rotate(${spin})`); if (Math.random() < d * 14) M.spray(...M.center(wh, 0.95), { n: 3, colors: [K.r.liquid, '#fff'], up: 60, side: 70, fall: 50 }); bar.style.width = `${v * 100}%`; if (Math.random() < 0.12) sfx.bubble();
    if (v >= 1) { const s = clamp(40 - Math.max(0, t - 9) * 1.2, 24, 40); finishCook(w, s, s >= 36 ? '부드럽게 잘 섞였어요!' : '천천히 잘 섞었어요!'); }
  };
  const at = (e) => { const r = box.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 420, ((e.clientY - r.top) / r.height) * 275]; };
  box.onpointermove = (e) => { const [x, y] = at(e); wh.style.left = `${clamp(x, 70, 350)}px`; wh.style.top = `${clamp(y, 50, 125)}px`; if (last) { wh.style.setProperty('--tilt', `${clamp((x - last[0]) * 1.6, -26, 26)}deg`); } if (last) add(Math.min(60, Math.hypot(x - last[0], y - last[1])) / 2800); last = [x, y]; };
  box.onpointerleave = () => { last = null; };
  let n = 0; K.act = () => { n++; wh.style.left = `${210 + Math.cos(n) * 100}px`; wh.style.top = `${88 + Math.sin(n) * 28}px`; add(0.07); };
  $('[data-do]', w).onclick = K.act; K.tick = (dt) => { t += dt; };
}
function stepDecorate(w) {
  K.tick = K.act = K.release = null;
  const tops = K.forCat ? A.CAT_TOPS : A.HUMAN_TOPS; let sel = K.want.t;
  w.innerHTML = `<h3></h3><div class="canvas"></div><div class="tops">${tops.map((t) => `<button data-t="${t}" aria-pressed="${t === sel}">${A.topIcon(t)}<span>${A.TOP_NAMES[t]}</span></button>`).join('')}</div>
    <div class="row"><button class="btn alt" data-a="undo">하나 빼기</button><button class="btn alt" data-a="auto">톡 올리기</button><button class="btn" data-a="done">완성!</button></div>`;
  const cv = $('.canvas', w), [cx, cy, rx, ry] = K.r.area;
  const draw = (drop) => {
    cv.innerHTML = A.dessert(K.id, K.tops, { plate: true, drop }); if (drop) { cv.firstElementChild.classList.add('squish'); const t = K.tops.at(-1), r = cv.getBoundingClientRect(), p = M.toStage(r.left + (t.x / 120) * r.width, r.top + (t.y / 124) * r.height); setTimeout(() => M.spray(...p, { n: 6, colors: ['#ffd45e', '#fff', '#ffb3c6'], size: [5, 10], up: 60, side: 60, fall: 30 }), 190); } const n = K.tops.filter((t) => t.t === K.want.t).length;
    $('h3', w).textContent = n < K.want.n ? `${josa(A.TOP_NAMES[K.want.t], '을', '를')} ${K.want.n - n}개 더 올려 주세요` : K.tops.length < 4 ? '좋아요! 다른 토핑도 올리면 더 맛있어져요' : '정말 예뻐요!';
  };
  const put = (x, y) => {
    if (K.done) return; if (K.tops.length >= 12) { toast('토핑은 12개까지 올릴 수 있어요'); return; }
    const dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.hypot(dx, dy); if (d > 1) { x = cx + (dx / d) * rx; y = cy + (dy / d) * ry; }
    K.tops.push({ t: sel, x: +x.toFixed(1), y: +y.toFixed(1), r: Math.round(rnd(-18, 18)) }); sfx.drop(); draw(true);
  };
  cv.onpointerdown = (e) => { const r = cv.getBoundingClientRect(); put(((e.clientX - r.left) / r.width) * 120, ((e.clientY - r.top) / r.height) * 124); };
  $('.tops', w).onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; sel = b.dataset.t; sfx.tap(); $$('.tops button', w).forEach((k) => k.setAttribute('aria-pressed', k === b)); };
  $('.row', w).onclick = (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a || K.done) return;
    if (a === 'undo') { K.tops.pop(); sfx.tap(); draw(); }
    if (a === 'auto') { const q = rnd(0, 6.28), d = Math.sqrt(Math.random()) * 0.85; put(cx + Math.cos(q) * rx * d, cy + Math.sin(q) * ry * d); }
    if (a === 'done') finishDessert(w);
  };
  draw();
}
function finishDessert(w) {
  K.done = true; const it = K.it = { id: K.id, cat: K.forCat, a: K.a, b: K.b, tops: K.tops }, s = taste(it, K.want), n = s >= 90 ? 5 : s >= 75 ? 4 : s >= 60 ? 3 : s >= 40 ? 2 : 1;
  w.innerHTML = `<div class="result"><div class="sunburst"></div><div class="canvas shine">${A.dessert(K.id, K.tops, { plate: true })}</div><h3 class="pop">맛 ${s}점</h3><div class="stars">${[1, 2, 3, 4, 5].map((i) => A.icon(i <= n ? 'star' : 'staroff')).join('')}</div></div>`;
  $('.x', overlay)?.remove(); n >= 4 ? sfx.great() : sfx.good(); const k = K, from = M.center($('.canvas', w)); if (n >= 3) M.confetti(...from, n * 12, 1.1);
  setTimeout(() => { if (K !== k) return; K = null; tray.push(it); closeOverlay(); mode = 'cafe'; drawTray(); save(); const slot = $$('.slot', $('#tray'))[tray.length - 1]; slot.classList.add('landing'); M.fly(A.dessert(it.id, it.tops), from, M.center(slot), { ms: 520, arc: 130, size: 130, end: 0.5 }, () => { slot.classList.remove('landing'); M.replay(slot, 'landed'); sfx.drop(); if (!player.busy) M.act(player.el, 'do-cheer', 900); }); }, 1700);
}

/* ───────── 고양이 목욕 ───────── */
const BATH = [['거품을 구석구석 문질러 주세요', 'sponge', '거품 묻히기'], ['따뜻한 물로 거품을 헹궈 주세요', 'shower', '물 뿌리기'], ['수건으로 뽀송뽀송 말려 주세요', 'towel', '톡톡 닦기']];
function openBath() {
  mode = 'bath'; hint(); B = { phase: 0, left: new Set(A.CAT_SPOTS.keys()) };
  const p = panel('bath', `${closeBtn}<h2></h2><div class="tubwrap"><div class="steam"></div><div class="bcat">${A.cat({ mood: 'sad', dirty: true, acc: 'none' })}<div class="spots"></div></div><div class="tub"></div><div class="tool"></div></div><div class="row"><div class="gauge fill"><i></i></div><button class="btn" data-a="rub"></button></div>`);
  const box = $('.bcat', p), wrap = $('.tubwrap', p), tool = $('.tool', p);
  overlay.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'close') { B = null; closeOverlay(); mode = 'cafe'; } if (a === 'rub') [...B.left].slice(0, 2).forEach(hit); };
  wrap.onpointermove = (e) => {
    if (!B || B.over) return;
    const r = box.getBoundingClientRect(), q = wrap.getBoundingClientRect(), s = 900 / q.width;
    tool.style.left = `${(e.clientX - q.left) * s}px`; tool.style.top = `${(e.clientY - q.top) * s}px`;
    const x = ((e.clientX - r.left) / r.width) * 200, y = ((e.clientY - r.top) / r.height) * 190, R = 17 + 8 * G.up.tub;
    for (const i of [...B.left]) if (Math.hypot(A.CAT_SPOTS[i][0] - x, A.CAT_SPOTS[i][1] - y) < R) hit(i);
  };
  wrap.onpointerdown = wrap.onpointermove;
  const start = () => { $('h2', p).textContent = BATH[B.phase][0]; tool.innerHTML = A[BATH[B.phase][1]](); $('[data-a="rub"]', p).textContent = BATH[B.phase][2]; $('.gauge i', p).style.width = '0%'; };
  function hit(i) {
    if (!B || !B.left.has(i) || B.over) return; B.left.delete(i); const [x, y] = A.CAT_SPOTS[i], sp = $('.spots', p); sfx.bubble(); M.replay(box, 'tickle'); { const r = box.getBoundingClientRect(), at = M.toStage(r.left + (x / 200) * r.width, r.top + (y / 190) * r.height); M.spray(...at, B.phase === 0 ? { n: 5, colors: ['#ffffffcc'], size: [10, 24], up: 110, side: 60, fall: -90, ms: 1000, ring: true } : B.phase === 1 ? { n: 8, colors: ['#7fd0f5', '#bfeaf7'], up: 60, side: 80, fall: 130 } : { n: 4, colors: ['#fff', '#ffd45e'], up: 50 }); }
    if (B.phase === 0) {
      sp.insertAdjacentHTML('beforeend', `<i class="foam" data-i="${i}" style="left:${x / 2}%;top:${y / 1.9}%"><i></i><i></i><i></i></i>`);
      $$('.dirt', box).forEach((d) => { const [dx, dy] = A.CAT_DIRT[+d.dataset.i]; if (Math.hypot(dx - x, dy - y) < 24) d.style.opacity = 0; });
    } else if (B.phase === 1) { $(`.foam[data-i="${i}"]`, sp)?.remove(); sp.insertAdjacentHTML('beforeend', `<i class="wet" data-i="${i}" style="left:${x / 2}%;top:${y / 1.9}%"></i>`); } else $(`.wet[data-i="${i}"]`, sp)?.remove();
    $('.gauge i', p).style.width = `${(1 - B.left.size / A.CAT_SPOTS.length) * 100}%`;
    if (!B.left.size) {
      B.over = true; sfx.good(); if (B.phase === 1) { box.classList.remove('tickle'); M.replay(box, 'shake'); M.spray(...M.center(box, 0.5), { n: 34, colors: ['#7fd0f5', '#bfeaf7', '#fff'], size: [8, 18], up: 170, side: 320, fall: 160, ms: 900 }); } const me = B;
      if (B.phase === 0) $$('.dirt', box).forEach((d) => { d.style.opacity = 0; });
      setTimeout(() => {
        if (B !== me) return; B.over = false;
        if (B.phase < 2) { B.phase++; B.left = new Set(A.CAT_SPOTS.keys()); if (B.phase === 2) box.firstElementChild.outerHTML = A.cat({ mood: 'normal' }); start(); } else {
          B.over = true; box.firstElementChild.outerHTML = A.cat({ mood: 'happy', acc: G.catAcc }); tool.innerHTML = ''; wrap.classList.add('clean'); $('h2', p).textContent = `${josa(G.catName, '이', '가')} 새하얘졌어요!`; sfx.great(); sfx.meow(); M.confetti(640, 300, 40, 1.2); for (let i = 0; i < 6; i++) setTimeout(() => burst(640 + rnd(-190, 190), 300 + rnd(-110, 90), 'star', 2), i * 180);
          setTimeout(() => { if (B !== me) return; B = null; closeOverlay(); mode = 'cafe'; catE.dirty = false; burst(catE.x, catE.y - 90, 'star', 8); addLove(1); catNext(); }, 1700);
        }
      }, 650);
    }
  }
  start();
}

/* ───────── 상점 ───────── */
let shopTab = '가구', shopKind = 'all';
function openShop(from) {
  mode = 'shop'; hint();
  const tabs = ['가구', '꾸미기', '메뉴', '주방', '고양이'];
  const art = (k, lv) => ({ table: () => A.table(lv), chair: () => A.chair(lv), seats: () => A.table(G.up.table), cushion: () => A.cushion(lv), tower: A.catTower, tub: A.sponge, oven: A.oven, soda: A.shower, decor: () => [A.plant, A.plant, A.garland, A.neon][lv](), wall: () => `<i class="swatch wallpat" data-wall="${lv}"></i>`, floor: () => `<i class="swatch floorpat" data-floor="${lv}"></i>` }[k]());
  const card = (pic, name, sub, desc, cost, key) => `<article><div class="pic">${pic}</div><h3>${name}</h3><p class="lv">${sub}</p><p>${desc}</p>${cost == null ? `<button class="btn" disabled>최고예요!</button>` : `<button class="btn" data-buy="${key}" ${G.money < cost ? 'data-poor' : ''}>${A.icon('coin')}${won(cost)}</button>`}</article>`;
  const list = () => shopTab === '메뉴'
    ? Object.entries(RECIPES).filter(([, r]) => shopKind === 'all' || r.kind === shopKind).map(([id, r]) => { const lv = G.rec[id]; return card(A.dessert(id), r.name, `레벨 ${lv} / ${RECIPE_MAX}`, lv < RECIPE_MAX ? `값 ${won(recipePrice(id, lv))} → ${won(recipePrice(id, lv + 1))}` : `값 ${won(recipePrice(id, lv))}`, lv < RECIPE_MAX ? recipeUpCost(id, lv) : null, `r:${id}`); })
    : Object.entries(UPGRADES).filter(([, u]) => u.tab === shopTab).map(([k, u]) => { const lv = G.up[k], nx = Math.min(lv + 1, u.lv.length - 1); return card(art(k, nx), u.name, lv < u.cost.length ? `${u.lv[lv]} → ${u.lv[nx]}` : u.lv[lv], u.desc, u.cost[lv] ?? null, `u:${k}`); });
  const kinds = () => `<div class="kinds">${[['all', '전체'], ...Object.entries(KINDS)].map(([k, n]) => { const n2 = Object.values(RECIPES).filter((r) => k === 'all' || r.kind === k).length; return `<button data-kind="${k}" aria-pressed="${k === shopKind}">${n} <small>${n2}</small></button>`; }).join('')}</div>`;
  const render = (keep) => {
    const top = keep ? $('.cards', overlay)?.scrollTop : 0;
    panel('shop', `${closeBtn}<h2>상점</h2><div class="purse">${A.icon('coin')}${won(G.money)}</div><div class="tabs" role="tablist">${tabs.map((t) => `<button role="tab" aria-selected="${t === shopTab}" data-tab="${t}">${t}</button>`).join('')}</div>${shopTab === '메뉴' ? kinds() : ''}<div class="cards">${list().join('')}</div>`);
    $('.cards', overlay).scrollTop = top;
    overlay.onclick = (e) => {
      const tab = e.target.closest('[data-tab]'), buy = e.target.closest('[data-buy]'), kind = e.target.closest('[data-kind]');
      if (kind) { shopKind = kind.dataset.kind; sfx.tap(); render(); }
      if (tab) { shopTab = tab.dataset.tab; sfx.tap(); render(); }
      if (e.target.closest('[data-a="close"]')) back();
      if (buy) purchase(buy.dataset.buy);
    };
  };
  const purchase = (key) => {
    const [t, k] = key.split(':'), cost = t === 'u' ? UPGRADES[k].cost[G.up[k]] : recipeUpCost(k, G.rec[k]);
    if (G.money < cost) { sfx.bad(); toast(`${won(cost - G.money)}이 더 필요해요`); return; }
    M.confetti(640, 380, 26, 0.9); G.money -= cost; if (t === 'u') G.up[k]++; else G.rec[k]++;
    bought = true; save(); sfx.buy(); drawHud(); render(true); toast(t === 'u' ? `${UPGRADES[k].name} 업그레이드!` : `${josa(RECIPES[k].name, '이', '가')} 더 맛있어졌어요!`);
    const { have, all } = totals(); if (have >= all && !G.allDone) { G.allDone = true; save(); setTimeout(() => toast('모든 업그레이드 완성! 전설의 디저트 카페가 됐어요'), 2400); }
  };
  let bought = false;
  const back = () => {
    sfx.tap(); closeOverlay();
    if (from === 'summary') { startDay(); return; }
    if (bought) { lit = -1; refreshScene(); drawClock(); $$('.prop', scene).forEach((d, i) => { d.style.setProperty('--i', i); d.classList.add('fresh'); setTimeout(() => d.classList.remove('fresh'), 1400); }); M.act(player.el, 'do-cheer', 1000); } mode = 'cafe';
  };
  render();
}
// 영업 중에 산 물건을 손님은 그대로 둔 채 바로 반영
function refreshScene() {
  const olds = seats, keep = [...customers, ...(catE ? [catE] : [])], pl = player; buildScene();
  player.el.remove(); player = pl; scene.append(pl.el); drawPlayer(); keep.forEach((e) => scene.append(e.el));
  seats.forEach((s, i) => { const o = olds[i]; if (!o) return; s.customer = o.customer; s.pay = o.pay; if (s.customer) s.customer.seat = s; while (o.top.firstChild) s.top.append(o.top.firstChild); const b = $('.pay', s.top); if (b) { const n = b.cloneNode(true); b.replaceWith(n); n.addEventListener('click', () => { if (mode === 'cafe') collect(s); }); } });
  customers.forEach((c) => { if (c.state === 'out' || c.state === 'in') return; c.max = PATIENCE * (1 + 0.18 * G.up.chair); });
  drawTray();
}

/* ───────── 꾸미기 ───────── */
let dressTab = '머리';
function openDress(from) {
  mode = 'dress'; hint(); const L = G.look;
  const sw = (k, list) => `<div class="sws">${list.map((c) => `<button class="sw" style="background:${c}" data-k="${k}" data-v="${c}" aria-pressed="${L[k] === c}" aria-label="색 ${c}"></button>`).join('')}</div>`;
  const opt = (k, list) => `<div class="opts">${list.map(([v, n]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${L[k] === v}"><span class="mini ${k}">${A.person({ ...L, acc: k === 'hair' ? 'none' : L.acc, [k]: v })}</span>${n}</button>`).join('')}</div>`;
  const T = {
    머리: () => opt('hair', A.LOOK.hair) + `<h3>머리 색</h3>` + sw('hairColor', A.LOOK.hairColor),
    얼굴: () => opt('eyes', A.LOOK.eyes) + `<h3>피부 색</h3>` + sw('skin', A.LOOK.skin),
    옷: () => opt('outfit', A.LOOK.outfit) + `<h3>옷 색</h3>` + sw('color', A.LOOK.color),
    앞치마: () => opt('apron', A.LOOK.apron),
    장식: () => opt('acc', A.LOOK.acc) + `<h3>장식 색</h3>` + sw('accColor', A.LOOK.color),
    고양이: () => `<div class="opts">${A.CAT_ACC.map(([v, n, need]) => `<button data-cat="${v}" aria-pressed="${G.catAcc === v}" ${G.love < need ? 'disabled' : ''}><span class="mini catmini">${A.cat({ acc: v })}</span>${G.love < need ? `친해지기 ${need}` : n}</button>`).join('')}</div>`,
    이름: () => `<div class="names"><label>내 이름<input data-n="name" maxlength="8" value="${esc(G.name)}"></label><label>고양이 이름<input data-n="catName" maxlength="8" value="${esc(G.catName)}"></label><label>카페 이름<input data-n="cafeName" maxlength="12" value="${esc(G.cafeName)}"></label></div>`,
  };
  const render = () => {
    panel('dress', `<div class="preview"><div class="me">${A.person(L, 'love')}</div><div class="c">${A.cat({ acc: G.catAcc, mood: 'happy' })}</div><b>${esc(G.name)} &amp; ${esc(G.catName)}</b><button class="btn alt" data-a="dice">마음대로 섞기</button></div>
      <div class="closet"><div class="tabs" role="tablist">${Object.keys(T).map((t) => `<button role="tab" data-tab="${t}" aria-selected="${t === dressTab}">${t}</button>`).join('')}</div><div class="box">${T[dressTab]()}</div><button class="btn big" data-a="ok">${from === 'title' ? '카페 열기!' : '다 꾸몄어요'}</button></div>`);
    overlay.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.tab) dressTab = d.tab; else if (d.k) L[d.k] = d.v; else if (d.cat) G.catAcc = d.cat;
      else if (d.a === 'dice') { const r = A.randomLook(); Object.assign(L, r, { apron: pick(A.LOOK.apron.slice(0, 4))[0] }); } else if (d.a === 'ok') { done(); return; }
      sfx.tap(); save(); render(); if (d.cat) M.act($('.preview .c', overlay), 'do-pet', 900); else if (d.k || d.a === 'dice') { M.act($('.preview .me', overlay), 'do-cheer', 900); M.spray(...M.center($('.preview .me', overlay), 0.4), { n: 14, colors: ['#ffd45e', '#fff', '#ff8fab'], up: 150, side: 150, fall: 60, ms: 800 }); }
    };
    $$('[data-n]', overlay).forEach((i) => { i.oninput = () => { G[i.dataset.n] = i.value.trim() || fresh()[i.dataset.n]; $('.preview b', overlay).textContent = `${G.name} & ${G.catName}`; save(); }; });
  };
  const done = () => {
    save(); sfx.good();
    if (from === 'title') { G.started = true; save(); startDay(); return; }
    closeOverlay(); mode = 'cafe'; drawPlayer(); drawHud(); if (catE) drawCat(catE.state === 'bath' ? 'sad' : catE.state === 'happy' ? 'happy' : 'normal');
  };
  render();
}

/* ───────── 첫 화면 ───────── */
function openTitle(saved) {
  mode = 'title'; buildScene(); drawHud(); drawTray();
  panel('title', `<div class="cast"><div class="t1">${A.person(G.look, 'love')}</div><div class="t2">${A.cat({ mood: 'happy', acc: G.catAcc })}</div><div class="t3">${A.dessert('cupcake', [{ t: 'strawberry', x: 60, y: 24 }])}</div><div class="t4">${A.dessert('cloud')}</div><div class="t5">${A.dessert('macaron')}</div></div>
    <h1>몽글냥<br>디저트 카페</h1>${saved ? `<p class="savedmsg">${A.icon('check')}저장했어요! 이제 창을 닫아도 괜찮아요</p>` : '<p>달콤한 디저트를 만들고, 하얀 고양이를 돌보며<br>나만의 카페를 키워 보세요</p>'}
    ${G.started ? `<p class="saveinfo">${G.day}일째 ${G.run ? (G.run.day.left > 0 ? `영업 중, 하루가 ${Math.ceil((G.run.day.left / DAY_SECONDS) * 100)}% 남았어요` : '마감 중') : '아침'}<br>모은 돈 ${won(G.money)}, 메뉴 ${Object.keys(G.rec).length}가지</p>` : ''}
    <div class="row">${G.started ? `<button class="btn big" data-a="go">${G.day}일째 이어하기</button><button class="btn alt" data-a="new">처음부터</button>` : `<button class="btn big" data-a="dress">캐릭터 꾸미러 가기</button>`}</div>`);
  let sure = false; const hello = () => { if (mode === 'title') { M.act($('.t1', overlay), 'do-wave', 1500); setTimeout(hello, 4200); } }; setTimeout(hello, 500);
  overlay.onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; initSound(G.muted); sfx.tap(); const a = b.dataset.a;
    if (a === 'go') resume(); if (a === 'dress') openDress('title');
    if (a === 'new') { if (!sure) { sure = true; b.textContent = '정말 다 지울까요?'; return; } G = fresh(); shown = G.money; save(); dressTab = '머리'; openDress('title'); }
  };
}

function resume() {
  const run = G.run; try { startDay(run); } catch (err) { console.error(err); startDay(); } // 저장된 하루가 깨졌으면 그날 아침부터
}

/* ───────── 키보드 / 반복 ───────── */
addEventListener('keydown', (e) => {
  if (e.target.matches?.('input')) return;
  if (e.code === 'Space' && mode === 'kitchen' && K?.act) { e.preventDefault(); if (!e.repeat) K.act(); }
  if (e.code === 'Escape') $('[data-a="close"]', overlay)?.click();
});
addEventListener('keyup', (e) => { if (e.code === 'Space' && mode === 'kitchen' && K?.act) { e.preventDefault(); K.release?.(); } });
addEventListener('blur', () => K?.release?.());
let eyeT = 0;
addEventListener('pointermove', (e) => {
  const now = performance.now(); if (now - eyeT < 50) return; eyeT = now; const [px, py] = M.toStage(e.clientX, e.clientY);
  if (overlay.hidden) { if (player) M.lookAt(player.el, px, py, player.x, player.y - 150); if (catE) M.lookAt(catE.el, catE.el.classList.contains('flip') && catE.path ? 2 * catE.x - px : px, py, catE.x, catE.y - 80, 4); } else $$('.t2, .preview .c, .bcat', overlay).forEach((d) => M.lookAt(d, px, py, ...M.center(d, 0.4), 4));
});
let prev = performance.now();
function update(dt) {
  if (mode === 'kitchen') K?.tick?.(dt);
  if (SPEED[mode]) tickCafe(dt * SPEED[mode]);
}
function frame(t) { const dt = Math.min(0.05, (t - prev) / 1000); prev = t; requestAnimationFrame(frame); update(dt); countMoney(dt); }
openTitle(); requestAnimationFrame(frame);

if (import.meta.env.DEV) window.__cafe = { get G() { return G; }, get mode() { return mode; }, get K() { return K; }, get day() { return day; }, get customers() { return customers; }, get cat() { return catE; }, get seats() { return seats; }, get tray() { return tray; }, get player() { return player; }, spawnCat, spawnCustomer, snapshot, skip: (s) => { for (let i = 0; i < s * 20; i++) update(0.05); } };
