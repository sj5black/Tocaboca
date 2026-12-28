// 효과음과 배경음악을 브라우저에서 바로 합성합니다. 음원 파일이 없습니다.
let ctx, master, music, timer = null, step = 0, muted = false;

export function initSound(isMuted) {
  muted = isMuted;
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
  music = ctx.createGain(); music.gain.value = 0.22; music.connect(master);
  timer = setInterval(tick, 270);
}
export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.03);
}
function note(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0, out = master } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// 오르골 느낌의 잔잔한 4마디 반복
const MELODY = [76, 0, 79, 0, 84, 0, 83, 79, 81, 0, 77, 0, 72, 0, 0, 0, 74, 0, 77, 0, 81, 0, 79, 77, 76, 0, 79, 0, 72, 0, 0, 0];
const BASS = [48, 55, 60, 55, 53, 60, 57, 60, 50, 57, 53, 57, 48, 55, 60, 55];
function tick() {
  if (!ctx || muted || document.hidden) return;
  const m = MELODY[step % 32];
  if (m) note(hz(m), 0.9, { vol: 0.28, out: music });
  if (step % 2 === 0) note(hz(BASS[(step / 2) % 16]), 0.6, { type: 'triangle', vol: 0.2, out: music });
  step++;
}
export const sfx = {
  tap: () => note(660, 0.08, { type: 'triangle', vol: 0.2 }),
  drop: () => note(520, 0.14, { slide: 260, vol: 0.35 }),
  good: () => [72, 76, 79].forEach((n, i) => note(hz(n), 0.22, { at: i * 0.07, vol: 0.26 })),
  great: () => [72, 76, 79, 84, 88].forEach((n, i) => note(hz(n), 0.28, { at: i * 0.07, vol: 0.26 })),
  bad: () => note(240, 0.25, { slide: 150, type: 'triangle', vol: 0.3 }),
  coin: () => { note(988, 0.09, { type: 'square', vol: 0.08 }); note(1319, 0.3, { type: 'square', vol: 0.08, at: 0.08 }); },
  bell: () => { note(1568, 0.5, { vol: 0.16 }); note(1319, 0.6, { vol: 0.14, at: 0.14 }); },
  meow: () => { note(620, 0.16, { slide: 980, type: 'triangle', vol: 0.22 }); note(980, 0.3, { slide: 520, type: 'triangle', vol: 0.22, at: 0.15 }); },
  purr: () => { for (let i = 0; i < 9; i++) note(70, 0.05, { type: 'triangle', vol: 0.3, at: i * 0.06 }); },
  bubble: () => note(500 + Math.random() * 500, 0.07, { slide: 1300, vol: 0.13 }),
  buy: () => [67, 72, 76, 84].forEach((n, i) => note(hz(n), 0.25, { at: i * 0.09, type: 'triangle', vol: 0.26 })),
};
