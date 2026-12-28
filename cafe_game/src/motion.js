// 움직임 도구: 날아가는 물건, 입자, 색종이, 눈동자 따라가기
const stage = document.querySelector('#stage'), fx = document.querySelector('#fx');
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

// 화면 좌표 → 1280×720 무대 좌표
export function toStage(cx, cy) { const r = stage.getBoundingClientRect(), s = r.width / 1280; return [(cx - r.left) / s, (cy - r.top) / s]; }
export function center(el, fy = 0.5) { const r = el.getBoundingClientRect(); return toStage(r.left + r.width / 2, r.top + r.height * fy); }

function temp(cls, html, ms, parent = fx) {
  const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.append(d);
  setTimeout(() => d.remove(), ms); return d;
}
// 포물선을 그리며 날아갔다가 도착하면 done 실행
export function fly(html, [x0, y0], [x1, y1], { ms = 450, arc = 120, size = 64, end = 1, spin = 0, delay = 0 } = {}, done) {
  if (calm) { done?.(); return; }
  const d = temp('flyer', html, ms + delay + 30); d.style.width = `${size}px`;
  const frames = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - arc * 4 * t * (1 - t);
    return { transform: `translate(${x - size / 2}px,${y - size / 2}px) rotate(${spin * t}deg) scale(${1 + (end - 1) * t})` };
  });
  d.animate(frames, { duration: ms, delay, fill: 'both', easing: 'cubic-bezier(.45,.05,.7,.95)' });
  if (done) setTimeout(done, ms + delay);
}
// 작은 알갱이가 튀었다가 떨어짐 (물방울, 부스러기, 거품)
export function spray(x, y, { n = 6, colors = ['#fff'], size = [6, 12], up = 70, side = 60, fall = 60, ms = 600, ring = false } = {}) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const s = rnd(...size), d = temp(`drop${ring ? ' ring' : ''}`, '', ms + 60), dx = rnd(-side, side), dy = -rnd(up * 0.4, up);
    d.style.cssText = `width:${s}px;height:${s}px;background:${colors[i % colors.length]}`;
    d.animate([{ transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, easing: 'ease-out' }, { transform: `translate(${x + dx * 0.6}px,${y + dy}px) scale(1)`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${x + dx}px,${y + fall}px) scale(.5)`, opacity: 0 }], { duration: ms * rnd(0.8, 1), fill: 'both' });
  }
}
// 김이 모락모락
export function steam(x, y, n = 1) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const s = rnd(22, 44), d = temp('puff', '', 1300), dx = rnd(-30, 30); d.style.cssText = `width:${s}px;height:${s}px`;
    d.animate([{ transform: `translate(${x + dx * 0.4}px,${y}px) scale(.4)`, opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { transform: `translate(${x + dx}px,${y - rnd(60, 110)}px) scale(1.5)`, opacity: 0 }], { duration: rnd(800, 1200), delay: i * 50, fill: 'both', easing: 'ease-out' });
  }
}
const PARTY = ['#ff6f91', '#ffd45e', '#8fdcc0', '#7fd0f5', '#b79be8', '#ff9a5c'];
export function confetti(x, y, n = 36, power = 1) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const d = temp('confetti', '', 2100), a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(120, 320) * power, dx = Math.cos(a) * v, dy = Math.sin(a) * v, r = rnd(-720, 720);
    d.style.cssText = `width:${rnd(8, 14)}px;height:${rnd(10, 18)}px;background:${PARTY[i % 6]};border-radius:${i % 3 ? 3 : 20}px`;
    d.animate([{ transform: `translate(${x}px,${y}px) rotate(0) scale(.3)`, opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${x + dx}px,${y + dy}px) rotate(${r * 0.5}deg) rotateX(180deg)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.4,0,.8,.7)' }, { transform: `translate(${x + dx * 1.25}px,${y + dy + 380}px) rotate(${r}deg) rotateX(720deg)`, opacity: 0 }], { duration: rnd(1500, 2000), fill: 'both' });
  }
}
export function dust(scene, x, y) {
  if (calm) return;
  const d = temp('dust', '', 460, scene); d.style.left = `${x + rnd(-14, 14)}px`; d.style.top = `${y}px`; d.style.zIndex = Math.round(y - 1);
}
// 한 번만 하는 동작 (손 흔들기, 만세 등). 인형 svg에 클래스를 붙였다 뗍니다
export function act(root, name, ms) {
  const el = root?.querySelector?.('.char, .kitty'); if (!el) return;
  el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name);
  setTimeout(() => el.classList.remove(name), ms);
}
export function replay(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
// 눈동자가 마우스를 따라감
export function lookAt(el, px, py, x, y, max = 3.2) {
  const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * max;
  el.style.setProperty('--ex', `${((dx / d) * k).toFixed(1)}px`); el.style.setProperty('--ey', `${((dy / d) * k).toFixed(1)}px`);
}
// 하늘색 섞기
export function mix(stops, p) {
  let i = 0; while (i < stops.length - 2 && p > stops[i + 1][0]) i++;
  const [a, ca] = stops[i], [b, cb] = stops[i + 1], t = Math.max(0, Math.min(1, (p - a) / (b - a)));
  return `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(',')})`;
}
export function curtain() {
  if (calm) return;
  const d = temp('curtain', '<i></i><i></i>', 1150, stage); return d;
}
