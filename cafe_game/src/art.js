// 게임의 모든 그림. 전부 코드로 그린 SVG라서 이미지 파일이 없습니다.
export const INK = '#5b3350';

const svg = (w, h, body, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/* ───────────── 캐릭터 ───────────── */
export const LOOK = {
  skin: ['#ffe3d1', '#fbd0b0', '#e8b08a', '#c58660', '#8f5a3f'],
  hairColor: ['#4a2f3a', '#8a5236', '#e8a44f', '#f6d98b', '#f78fa7', '#b79be8', '#7cc5e6', '#e25b4b'],
  color: ['#ff6f91', '#ffc94d', '#63c7a5', '#6fb7ee', '#a98be6', '#ff9a5c', '#fff6ee', '#5f5a86'],
  hair: [['bob', '단발'], ['twin', '양갈래'], ['long', '긴 머리'], ['buns', '당고'], ['short', '짧은 머리'], ['curly', '뽀글이'], ['pony', '포니테일']],
  eyes: [['round', '동글'], ['smile', '눈웃음'], ['sparkle', '반짝'], ['sleepy', '나른']],
  outfit: [['dress', '원피스'], ['overall', '멜빵바지'], ['hoodie', '후드티'], ['stripe', '줄무늬']],
  apron: [['heart', '하트'], ['dots', '물방울'], ['frill', '프릴'], ['cat', '고양이'], ['none', '없음']],
  acc: [['none', '없음'], ['berry', '딸기 핀'], ['beret', '베레모'], ['ribbon', '리본'], ['chef', '요리사 모자'], ['bunny', '토끼 귀'], ['flower', '꽃 화관'], ['glasses', '동글 안경']],
};

function hairBack(style, c) {
  const f = `fill="${c}" ${S}`;
  switch (style) {
    case 'bob': return `<path d="M32 96C26 40 62 22 100 22s74 18 68 74c2 20 4 36-4 48-18 10-110 10-128 0-8-12-6-28-4-48Z" ${f}/>`;
    case 'twin': return `<g class="sway l"><path d="M40 74C10 70-2 104 10 142c4 14 18 18 24 6 8-18 4-34 16-46Z" ${f}/></g><g class="sway r"><path d="M160 74c30-4 42 30 30 68-4 14-18 18-24 6-8-18-4-34-16-46Z" ${f}/></g>`;
    case 'long': return `<g class="sway long"><path d="M32 96C26 40 62 22 100 22s74 18 68 74c0 40 14 74 6 108-14 12-134 12-148 0-8-34 6-68 6-108Z" ${f}/></g>`;
    case 'buns': return `<circle cx="50" cy="34" r="24" ${f}/><circle cx="150" cy="34" r="24" ${f}/><path d="M40 38q8-12 20-6M140 32q12-6 20 6" fill="none" ${S2} opacity=".5"/>`;
    case 'curly': return [[38, 70], [28, 98], [36, 126], [162, 70], [172, 98], [164, 126], [60, 40], [100, 28], [140, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" ${f}/>`).join('');
    case 'pony': return `<g class="sway pony"><path d="M140 44c40-18 62 20 48 62-6 20-12 34-28 42 4-20-2-32-6-48Z" ${f}/></g>`;
    default: return `<path d="M36 90C32 40 62 24 100 24s68 16 64 66l-6 24H42Z" ${f}/>`;
  }
}
function hairFront(style, c) {
  const f = `fill="${c}" ${S}`;
  const shine = `<path d="M62 46q16-11 36-11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".38"/>`;
  if (style === 'curly') return [[52, 62], [74, 48], [100, 43], [126, 48], [148, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="19" ${f}/>`).join('') + `<path d="M50 60q24-22 50-22t50 22q-24 12-50 8t-50-8Z" fill="${c}"/>` + shine;
  if (style === 'short') return `<path d="M36 96C28 45 62 24 102 25s70 23 62 73l-10-20-13 9-13-19-15 15-16-15-16 16-15-14-14 16Z" ${f}/>` + shine;
  if (style === 'long' || style === 'pony') return `<path d="M35 104C28 45 65 26 100 26s72 19 65 78c-5-20-17-36-39-46-18 20-56 26-78 24-6 6-10 12-13 22Z" ${f}/>` + shine;
  return `<path d="M35 104C28 45 65 26 100 26s72 19 65 78c-4-12-9-20-15-26-10 6-22 6-30 0-8 7-24 7-32 0-10 7-26 7-36-1-8 7-13 15-17 27Z" ${f}/>` + shine;
}
function eyesOf(kind, mood) {
  const ink = INK;
  if (mood === 'eat' || mood === 'love') kind = 'smile';
  if (kind === 'smile') return `<path d="M66 105q9-11 18 0M116 105q9-11 18 0" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
  const e = (x) => {
    if (kind === 'sparkle') return `<ellipse cx="${x}" cy="102" rx="9" ry="12" fill="${ink}"/><path d="M${x} 94l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" fill="#fff"/>`;
    if (kind === 'sleepy') return `<path d="M${x - 10} 100q10 11 20 0M${x + (x < 100 ? -10 : 10)} 101l${x < 100 ? -4 : 4} 4" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;
    return `<ellipse cx="${x}" cy="102" rx="7.5" ry="10.5" fill="${ink}"/><circle cx="${x + 2.5}" cy="98" r="3.2" fill="#fff"/><circle cx="${x - 2}" cy="107" r="1.6" fill="#fff"/>`;
  };
  return `<g class="look"><g class="blink">${e(75)}${e(125)}</g></g>` + (mood === 'sad' ? `<path d="M64 88l14-5M136 88l-14-5" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>` : '');
}
function mouthOf(mood) {
  if (mood === 'eat') return `<ellipse cx="100" cy="122" rx="8" ry="7" fill="#c9405f" ${S3}/>`;
  if (mood === 'love') return `<path d="M88 116q12 20 24 0Z" fill="#e0506e" ${S3}/>`;
  if (mood === 'sad') return `<path d="M91 124q9-8 18 0" fill="none" ${S3}/>`;
  return `<path d="M91 117q9 9 18 0" fill="none" ${S3}/>`;
}
function accOf(a, c) {
  switch (a) {
    case 'berry': return `<g transform="translate(144 62) rotate(18)"><path d="M-13-6q13-9 26 0 1 17-13 25-14-8-13-25Z" fill="#ff4f6d" ${S3}/><path d="M-12-7l7 5 5-6 5 6 7-5-5-6H-7Z" fill="#5cbf7e" ${S2}/><path d="M-5 4v2M4 3v2M0 11v2" stroke="#fff3b0" stroke-width="2.4" stroke-linecap="round"/></g>`;
    case 'beret': return `<path d="M38 48c-6-30 36-44 74-38 36 4 58 24 46 42-30-10-84-14-120-4Z" fill="${c}" ${S}/><path d="M104 9l3-9" ${S}/>`;
    case 'ribbon': return `<g transform="translate(100 26)"><path d="M0 0c-14-20-42-20-42-2s28 22 42 4Z" fill="${c}" ${S}/><path d="M0 0c14-20 42-20 42-2S14 20 0 2Z" fill="${c}" ${S}/><circle r="9" cy="1" fill="${shade(c, -0.12)}" ${S}/></g>`;
    case 'chef': return `<path d="M56 44C28 40 30 4 60 8c6-22 74-22 80 0 30-4 32 32 4 36l-2 14q-42-12-84 0Z" fill="#fffdfa" ${S}/><path d="M80 22v14M120 22v14" ${S2} opacity=".35"/>`;
    case 'bunny': return `<g class="bunear l"><path d="M62 36C40-14 62-26 72-12c10 14 10 28 10 42Z" fill="#fffdfa" ${S}/><path d="M67 20c-9-24-2-30 2-24s5 14 6 22Z" fill="#ffb3c4"/></g><g class="bunear r"><path d="M138 36c22-50 0-62-10-48-10 14-10 28-10 42Z" fill="#fffdfa" ${S}/><path d="M133 20c9-24 2-30-2-24s-5 14-6 22Z" fill="#ffb3c4"/></g><path d="M40 60q60-50 120 0" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
    case 'flower': return [[48, 58, '#ff8fab'], [72, 42, '#ffd45e'], [100, 36, '#fff'], [128, 42, '#b79be8'], [152, 58, '#ff8fab']].map(([x, y, k]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-7" r="6.5" fill="${k}" stroke="${INK}" stroke-width="2" transform="rotate(${r})"/>`).join('')}<circle r="5" fill="#ffb743"/></g>`).join('');
    case 'glasses': return `<g fill="#ffffff44" ${S}><circle cx="75" cy="103" r="17"/><circle cx="125" cy="103" r="17"/><path d="M92 101q8-5 16 0" fill="none"/></g>`;
    default: return '';
  }
}
// pose: '' | 'carry'(접시 들기). 먹을 때와 들 때는 팔이 몸 앞으로 나옵니다
export function person(o, mood = 'normal', pose = '') {
  const c = o.color, sk = o.skin, dk = shade(c, -0.18);
  const sleeve = o.outfit === 'overall' ? '#fff6ee' : c;
  const pants = o.outfit === 'stripe' ? '#6d7fc0' : o.outfit === 'hoodie' ? '#7a6a8f' : c;
  let body = '';
  const leg = (cls, x, foot) => `<g class="p-leg ${cls}"><path d="M${x} 222v34" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${x} 222v34" stroke="${o.outfit === 'dress' ? sk : pants}" stroke-width="14" stroke-linecap="round"/><path d="${foot}" fill="#fffaf5" ${S}/></g>`;
  const legs = leg('l', 86, 'M72 266q0-13 14-13t12 13Z') + leg('r', 114, 'M102 266q-2-13 12-13t14 13Z');
  if (o.outfit === 'dress') body = `<path d="M76 148q24-8 48 0l24 80q-48 17-96 0Z" fill="${c}" ${S}/><path d="M55 218q45 15 90 0" fill="none" stroke="#fff" stroke-width="4" opacity=".75"/><path d="M78 150q22 22 44 0l-3-6H81Z" fill="#fffaf5" ${S3}/>`;
  if (o.outfit === 'overall') body = `<path d="M74 150q26-9 52 0l8 80q-34 9-68 0Z" fill="#fff6ee" ${S}/><path d="M80 178h40l16 52q-36 10-72 0Z" fill="${c}" ${S}/><path d="M83 180l-3-30M117 180l3-30" stroke="${c}" stroke-width="8"/><circle cx="85" cy="182" r="4" fill="#ffd45e" ${S2}/><circle cx="115" cy="182" r="4" fill="#ffd45e" ${S2}/>`;
  if (o.outfit === 'hoodie') body = `<path d="M70 152q30-10 60 0l10 72q-40 14-80 0Z" fill="${c}" ${S}/><path d="M70 152q30 26 60 0-4-12-30-12t-30 12Z" fill="${dk}" ${S3}/><path d="M80 200h40l6 18H74Z" fill="${dk}" ${S3}/><path d="M91 166v14M109 166v14" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`;
  if (o.outfit === 'stripe') body = `<path d="M72 150q28-9 56 0l8 72q-36 12-72 0Z" fill="#fffaf5" ${S}/><path d="M72 170q28 7 56 0M70 188q30 8 60 0M67 206q33 9 66 0" fill="none" stroke="${c}" stroke-width="8"/><path d="M72 150q28-9 56 0l8 72q-36 12-72 0Z" fill="none" ${S}/>`;
  const arm = (cls, d, hx, hy, held = '') => `<g class="p-arm ${cls}"><path d="${d}" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${sleeve}" stroke-width="16" stroke-linecap="round"/>${held}<circle cx="${hx}" cy="${hy}" r="10" fill="${sk}" ${S}/></g>`;
  const spoon = `<path d="M150 207L126 210" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M150 207L126 210" stroke="#e6eef5" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="119" cy="211" rx="9" ry="6.5" fill="#e6eef5" ${S3}/>`;
  const armL = arm('l', 'M72 162Q52 180 54 202', 54, 208), armR = arm('r', 'M128 162Q148 180 146 202', 146, 208, mood === 'eat' ? spoon : '');
  const front = mood === 'eat' || pose === 'carry';
  let ap = '';
  if (o.apron && o.apron !== 'none') {
    const white = '#fffaf5';
    const deco = { heart: `<path d="M100 214c-18-10-14-26-4-24 3 0 4 4 4 4s1-4 4-4c10-2 14 14-4 24Z" fill="#ff5d7d"/>`, dots: [[84, 178], [112, 174], [78, 200], [100, 192], [122, 200], [90, 218], [114, 216]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#ff8fab"/>`).join(''), frill: `<path d="M67 224q8 10 16 1 8 10 17 2 9 8 17-2 8 9 16-1" fill="none" stroke="#ff8fab" stroke-width="5" stroke-linecap="round"/><path d="M92 176h16" stroke="#ff8fab" stroke-width="5" stroke-linecap="round"/>`, cat: `<path d="M86 212c-3-12-2-20 0-24l8 5h12l8-5c2 4 3 12 0 24q-14 8-28 0Z" fill="#fff" ${S2}/><circle cx="94" cy="203" r="2" fill="${INK}"/><circle cx="106" cy="203" r="2" fill="${INK}"/><path d="M98 207h4l-2 2Z" fill="#ff8fab"/>` }[o.apron];
    ap = `<path d="M84 164h32l3 18 14 6 3 36q-36 11-72 0l3-36 14-6Z" fill="${white}" ${S3}/>${deco || ''}`;
  }
  return svg(200, 280, `<g transform="translate(0 6)">
    <g class="p-head">${hairBack(o.hair, o.hairColor)}</g>${legs}
    <g class="p-torso">${front ? (pose === 'carry' ? '' : armL) : armL + armR}${body}${ap}<path d="M90 140h20v12q-10 6-20 0Z" fill="${shade(sk, -0.1)}"/></g>
    <g class="p-head"><circle cx="38" cy="104" r="11" fill="${sk}" ${S}/><circle cx="162" cy="104" r="11" fill="${sk}" ${S}/>
    <path d="M38 92c0-42 26-60 62-60s62 18 62 60-26 56-62 56-62-14-62-56Z" fill="${sk}" ${S}/>
    <g class="p-cheek"><ellipse cx="59" cy="119" rx="10" ry="6" fill="#ff8f9f" opacity=".55"/><ellipse cx="141" cy="119" rx="10" ry="6" fill="#ff8f9f" opacity=".55"/></g>
    ${eyesOf(o.eyes, mood)}<g class="p-mouth">${mouthOf(mood)}</g>
    ${hairFront(o.hair, o.hairColor)}${accOf(o.acc, o.accColor || '#ff6f91')}</g>
    ${front ? `<g class="p-torso">${pose === 'carry' ? armL : ''}${armR}</g>` : ''}</g>`, `char mood-${mood} ${pose ? `pose-${pose}` : ''}`);
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function randomLook() {
  return { skin: pick(LOOK.skin), hair: pick(LOOK.hair)[0], hairColor: pick(LOOK.hairColor), eyes: pick(LOOK.eyes)[0], outfit: pick(LOOK.outfit)[0], color: pick(LOOK.color), apron: 'none', acc: Math.random() < 0.5 ? 'none' : pick(LOOK.acc.filter((a) => a[0] !== 'chef'))[0], accColor: pick(LOOK.color) };
}

/* ───────────── 흰 고양이 (양쪽 눈 색이 달라요) ───────────── */
export const CAT_ACC = [['none', '없음', 0], ['bell', '방울 목걸이', 2], ['bow', '나비넥타이', 4], ['scarf', '하늘 목도리', 6], ['crown', '꼬마 왕관', 9]];
export const CAT_DIRT = [[66, 60, 13], [136, 72, 11], [80, 128, 14], [124, 142, 13], [98, 158, 10], [166, 112, 10], [58, 152, 9]];
export const CAT_SPOTS = [[54, 44], [146, 44], [72, 62], [100, 52], [128, 62], [56, 88], [144, 88], [100, 92], [76, 122], [100, 122], [124, 122], [70, 148], [100, 148], [132, 148], [164, 130], [172, 100]];
const blob = (x, y, r) => `<path d="M${x - r} ${y}q0-${r} ${r * 0.8}-${r * 0.8}t${r} ${r * 0.5}-${r * 0.3} ${r}-${r} ${r * 0.2}-${r * 0.5}-${r * 0.9}Z" fill="#a8835f" opacity=".85"/>`;
const FUR = '#fffdfb';
function catHead(mood, acc, dirty) {
  const eye = (x, col) => `<ellipse cx="${x}" cy="78" rx="10" ry="11" fill="${col}" ${S3}/><g class="look"><ellipse cx="${x}" cy="79" rx="4.5" ry="8" fill="${INK}"/><circle cx="${x + 3}" cy="74" r="3" fill="#fff"/></g>`;
  const open = `<g class="blink cateye">${eye(76, '#8fd0f2')}${eye(124, '#ffcf57')}</g>`;
  const eyes = mood === 'happy' ? `<path d="M67 80q9-11 18 0M115 80q9-11 18 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>` : open + (mood === 'sad' ? `<path d="M62 64l16-4M138 64l-16-4" ${S3}/>` : '');
  const mouth = mood === 'happy' ? `<path d="M90 95q5 7 10 0 5 7 10 0" fill="none" ${S3}/><path d="M95 100q5 11 10 0Z" fill="#ff8fa3" ${S2}/>` : mood === 'sad' ? `<path d="M92 101q8-7 16 0" fill="none" ${S3}/>` : `<path d="M90 95q5 7 10 0 5 7 10 0" fill="none" ${S3}/>`;
  return `<g class="c-ear l"><path d="M48 64L44 16q2-6 8-2l30 22Z" fill="${FUR}" ${S}/><path d="M55 46l-2-20 16 13Z" fill="#ffb3c4"/></g><g class="c-ear r"><path d="M152 64l4-48q-2-6-8-2l-30 22Z" fill="${FUR}" ${S}/><path d="M145 46l2-20-16 13Z" fill="#ffb3c4"/></g>
    <path d="M100 32c34 0 56 18 56 44l10 10-10 4 4 10-14 0c-10 12-26 16-46 16s-36-4-46-16l-14 0 4-10-10-4 10-10c0-26 22-44 56-44Z" fill="${FUR}" ${S}/>
    ${dirty ? catDirt([0, 1]) : ''}
    <ellipse cx="62" cy="95" rx="9" ry="5" fill="#ff9fb0" opacity=".6"/><ellipse cx="138" cy="95" rx="9" ry="5" fill="#ff9fb0" opacity=".6"/>
    ${eyes}<path d="M95 89h10l-5 6Z" fill="#ff8fa3" ${S2}/><g class="c-mouth">${mouth}</g>
    <path d="M50 86l-20-4M50 94l-20 4M150 86l20-4M150 94l20 4" ${S2} opacity=".55"/>
    ${acc === 'crown' ? `<path d="M78 38l-3-27 14 12L100 4l11 19 14-12-3 27q-22-7-44 0Z" fill="#ffd45e" ${S3}/><circle cx="100" cy="28" r="4" fill="#ff5d7d"/>` : ''}`;
}
const catDirt = (ids) => ids.map((i) => `<g class="dirt" data-i="${i}">${blob(...CAT_DIRT[i])}</g>`).join('');
const catNeck = (acc) => ({ bell: `<path d="M66 113q34 17 68 0" fill="none" stroke="#ff5d7d" stroke-width="8" stroke-linecap="round"/><g class="c-bell"><circle cx="100" cy="127" r="9" fill="#ffd45e" ${S3}/><path d="M94 127h12M100 129v4" ${S2}/></g>`, bow: `<g transform="translate(100 120)"><path d="M0 0l-24-13v26ZM0 0l24-13v26Z" fill="#a98be6" ${S3}/><circle r="6" fill="#8a6bd0" ${S3}/></g>`, scarf: `<path d="M60 108q40 20 80 0l3 13q-43 20-86 0Z" fill="#7cc5e6" ${S3}/><path d="M118 124l20-4 6 32-16 4Z" fill="#7cc5e6" ${S3}/>` }[acc] || '');
export function cat({ mood = 'normal', acc = 'none', dirty = false, pose = 'sit' } = {}) {
  if (pose === 'walk') {
    const leg = (cls, x, far) => `<g class="c-leg ${cls}" style="transform-origin:${x}px 140px"><path d="M${x} 140v34" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M${x} 140v34" stroke="${far ? '#eadfe6' : FUR}" stroke-width="17" stroke-linecap="round"/></g>`;
    const tail = 'M42 124C14 116 12 84 24 62';
    return svg(200, 190, `<g class="c-wtail"><path d="${tail}" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${FUR}" stroke-width="17" stroke-linecap="round"/></g>
      ${leg('b', 66, true)}${leg('a', 130, true)}<path d="M30 126q0-30 40-30h40q40 0 40 30t-40 28H66q-36 0-36-28Z" fill="${FUR}" ${S}/>${dirty ? blob(62, 120, 13) + blob(104, 134, 12) : ''}${leg('a', 50)}${leg('b', 114)}
      <g transform="translate(70 12) scale(.74)"><g class="c-head">${catHead(mood, acc, dirty)}</g>${catNeck(acc)}</g>`, 'kitty walkcat');
  }
  const tail = 'M150 158c44 2 42-30 28-46-10-12-4-26 8-24';
  return svg(200, 190, `
    <path class="c-tail" d="${tail}" fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="round"/>
    <path class="c-tail" d="${tail}" fill="none" stroke="${FUR}" stroke-width="19" stroke-linecap="round"/>
    <g class="c-body"><path d="M56 170c-10-34 10-66 44-66s58 30 50 66q-4 12-50 12t-44-12Z" fill="${FUR}" ${S}/></g>
    <path d="M84 180v-16M116 180v-16" ${S3}/><g class="c-paw l"><path d="M70 182q0-14 14-14t14 14Z" fill="${FUR}" ${S3}/></g><g class="c-paw r"><path d="M102 182q0-14 14-14t14 14Z" fill="${FUR}" ${S3}/></g>
    ${dirty ? catDirt([2, 3, 4, 5, 6]) : ''}
    <g class="c-head">${catHead(mood, acc, dirty)}</g>${catNeck(acc)}`, `kitty mood-${mood}`);
}

/* ───────────── 토핑 (중심 0,0) ───────────── */
const TOP = {
  strawberry: ['딸기', `<path d="M-11-5q11-8 22 0 1 14-11 21-12-7-11-21Z" fill="#ff4f6d" ${S2}/><path d="M-10-6l6 4 4-5 4 5 6-4-4-5H-6Z" fill="#5cbf7e" ${S2}/><path d="M-4 3v2M4 3v2M0 9v2" stroke="#fff3b0" stroke-width="2" stroke-linecap="round"/>`],
  cherry: ['체리', `<path d="M0 0Q2-12 11-15" fill="none" stroke="#5a8f53" stroke-width="3" stroke-linecap="round"/><circle r="9.5" cy="5" fill="#e0304f" ${S2}/><circle cx="-3" cy="2" r="2.6" fill="#fff" opacity=".8"/>`],
  blueberry: ['블루베리', `<circle r="8.5" fill="#6a74d6" ${S2}/><path d="M-4-3l4 2 4-2-1 4H-3Z" fill="#434a9c"/>`],
  mint: ['민트 잎', `<path d="M0 6C-16 6-17-8-14-10-4-10 0-2 0 6ZM0 6C16 6 17-8 14-10 4-10 0-2 0 6Z" fill="#6fd09a" ${S2}/>`],
  star: ['별사탕', `<path d="M0-12l3.6 7.6 8.4 1-6.2 5.6L7.4 11 0 6.8-7.4 11l1.6-8.8L-12-3.4l8.4-1Z" fill="#ffd45e" ${S2}/>`],
  choco: ['초콜릿', `<rect x="-9" y="-9" width="18" height="18" rx="3" fill="#7d4a38" ${S2}/><path d="M0-8V8M-8 0H8" stroke="#5f3528" stroke-width="2"/><path d="M-6-5h3" stroke="#c99a80" stroke-width="2" stroke-linecap="round"/>`],
  heart: ['하트 젤리', `<path d="M0 10C-18-1-12-13-5-11-1-10 0-5 0-5s1-5 5-6c7-2 13 10-5 21Z" fill="#ff8fb5" ${S2}/><circle cx="-5" cy="-5" r="2" fill="#fff"/>`],
  cream: ['생크림', `<path d="M-13 9q-3-9 5-10-2-7 4-7 0-6 6-7 1 5 4 7 6 1 4 7 8 2 4 10-13 5-27 0Z" fill="#fffdf6" ${S2}/>`],
  fish: ['생선 과자', `<path d="M-12 0Q-3-10 7-1L14-7V7L7 1Q-3 10-12 0Z" fill="#e9a660" ${S2}/><circle cx="-6" cy="-1" r="1.6" fill="${INK}"/>`],
  shrimp: ['새우', `<path d="M9-8C-6-13-13 0-6 8c4 4 9 3 10 0-7 0-8-7 0-8 5 0 8-3 5-8Z" fill="#ff9c82" ${S2}/><path d="M-4-5l3 4M-8 2l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`],
  catnip: ['캣닢', `<path d="M0 12V-2" stroke="#4f9e63" stroke-width="3" stroke-linecap="round"/><path d="M0-12q8 5 0 12-8-7 0-12ZM0 6Q-13 6-12-4-2-4 0 6ZM0 6Q13 6 12-4 2-4 0 6Z" fill="#8fd672" ${S2}/>`],
  cheese: ['고양이 치즈', `<path d="M-12 8L-10-1 9-9q4 4 3 17Z" fill="#ffd45e" ${S2}/><circle cx="-2" cy="4" r="2.4" fill="#e8ac34"/><circle cx="6" cy="0" r="2" fill="#e8ac34"/>`],
};
export const TOP_NAMES = Object.fromEntries(Object.entries(TOP).map(([k, v]) => [k, v[0]]));
export const HUMAN_TOPS = ['strawberry', 'cherry', 'blueberry', 'mint', 'star', 'choco', 'heart', 'cream'];
export const CAT_TOPS = ['fish', 'shrimp', 'catnip', 'cheese'];
export const topIcon = (t) => svg(40, 40, `<g transform="translate(20 20) scale(1.2)">${TOP[t][1]}</g>`);

/* ───────────── 디저트 (120×120) ───────────── */
const glass = (liquid, extra = '', level = 1) => {
  const y = 106 - 66 * level;
  return `<defs><clipPath id="gl"><path d="M34 28h52l-7 80q-19 5-38 0Z"/></clipPath></defs>
  <path d="M34 28h52l-7 80q-19 5-38 0Z" fill="#f3fbff"/>
  <g clip-path="url(#gl)"><rect class="liquid" x="28" y="${y}" width="64" height="${112 - y}" fill="${liquid}"/><g class="surf" transform="translate(0 ${y})"><g class="wave"><path d="M-8 2q8-7 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0v6H-8Z" fill="${liquid}"/><path d="M-8 2q8-7 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#fff" stroke-width="3" opacity=".65"/></g></g>${extra}</g>
  <path d="M34 28h52l-7 80q-19 5-38 0Z" fill="none" ${S3}/><path d="M42 40l4 52" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`;
};
const bubbles = `<g class="fizz" fill="#fff" opacity=".7"><circle cx="54" cy="88" r="3"/><circle cx="66" cy="74" r="2.4"/><circle cx="60" cy="98" r="2"/><circle cx="72" cy="92" r="3"/></g>`;
const ice = `<g fill="#fff" opacity=".55" stroke="#fff" stroke-width="2"><rect x="46" y="46" width="14" height="14" rx="3" transform="rotate(-12 53 53)"/><rect x="63" y="51" width="14" height="14" rx="3" transform="rotate(15 70 58)"/></g>`;
const straw = (c) => `<path d="M66 60L78 10l10-3" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 60L78 10l10-3" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const DRAW = {
  cupcake: () => `<path d="M32 68h56l-8 40q-20 5-40 0Z" fill="#ff8fab" ${S3}/><path d="M44 70l4 38M60 70v40M76 70l-4 38" stroke="#fff" stroke-width="4" opacity=".75"/><ellipse cx="60" cy="66" rx="35" ry="14" fill="#ffe4ea" ${S3}/><ellipse cx="60" cy="51" rx="27" ry="13" fill="#ffeef2" ${S3}/><ellipse cx="60" cy="37" rx="18" ry="11" fill="#fff6f8" ${S3}/><path d="M50 29q6-16 14-14-2 8 6 14-10 6-20 0Z" fill="#fff6f8" ${S3}/>`,
  lemonade: (l) => (l == null ? straw('#ff8fab') : '') + glass('#ffe15c', (l == null ? ice : '') + bubbles, l ?? 0.92) + (l == null ? `<circle cx="36" cy="32" r="14" fill="#ffd93b" ${S3}/><circle cx="36" cy="32" r="9.5" fill="#fff3a8"/><path d="M36 23v18M28 27l16 10M44 27l-16 10" stroke="#ffd93b" stroke-width="2"/>` : ''),
  cookie: () => `<path d="M60 22c12-3 20 4 26 9 9 6 14 16 12 28 1 12-5 22-14 28-9 8-20 11-31 8-12-1-21-8-26-18-6-10-6-22-1-32 5-12 18-22 34-23Z" fill="#e6ad6b" ${S3}/><path d="M32 50q8-18 26-20" fill="none" stroke="#ffd7a0" stroke-width="6" stroke-linecap="round"/><g fill="#6f4032"><circle cx="46" cy="50" r="5"/><circle cx="74" cy="44" r="6"/><circle cx="82" cy="68" r="5"/><circle cx="58" cy="72" r="6"/><circle cx="40" cy="72" r="4"/><circle cx="68" cy="86" r="4.5"/></g>`,
  pudding: () => `<path d="M36 48q24-9 48 0l12 48q-36 15-72 0Z" fill="#ffdc7a" ${S3}/><path d="M36 48q24-9 48 0l3 13q-5 8-10 1-5 10-11 1-6 8-12-1-6 10-11 0-6 6-10-1Z" fill="#b5652f" ${S3}/><ellipse cx="60" cy="48" rx="20" ry="5" fill="#d58a4c"/><path d="M52 84q8 7 16 0" fill="none" ${S2}/><circle cx="46" cy="80" r="2.8" fill="${INK}"/><circle cx="74" cy="80" r="2.8" fill="${INK}"/>`,
  grapeade: (l) => (l == null ? straw('#a98be6') : '') + glass('#aee36f', (l == null ? ice : '') + bubbles, l ?? 0.92) + (l == null ? `<g fill="#c8ee8c" ${S2}><circle cx="30" cy="34" r="8"/><circle cx="42" cy="30" r="8"/><circle cx="36" cy="21" r="8"/></g>` : ''),
  macaron: () => `<path d="M22 84h76q2 20-38 20T22 84Z" fill="#ff9dba" ${S3}/><path d="M22 76q-4 10 6 12h64q10-2 6-12Z" fill="#fff5dc" ${S3}/><path d="M20 74q-2-40 40-40t40 40q-6 6-12 1-7 6-14 0-7 6-14 0-7 6-14 0-7 6-14 0-6 5-12-1Z" fill="#ff9dba" ${S3}/><path d="M34 58q6-14 20-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/>`,
  parfait: () => `<defs><clipPath id="pf"><path d="M36 48h48l-9 52H45Z"/></clipPath></defs><circle cx="46" cy="38" r="17" fill="#ffb9cc" ${S3}/><circle cx="74" cy="38" r="17" fill="#fff8ea" ${S3}/><circle cx="60" cy="27" r="17" fill="#ffd9e3" ${S3}/><g clip-path="url(#pf)"><rect x="30" y="46" width="60" height="14" fill="#fff8ea"/><rect x="30" y="60" width="60" height="14" fill="#ff6f8e"/><rect x="30" y="74" width="60" height="12" fill="#fff8ea"/><rect x="30" y="86" width="60" height="16" fill="#e6b277"/></g><path d="M36 48h48l-9 52H45Z" fill="none" ${S3}/><path d="M54 100h12v6h10v5H44v-5h10Z" fill="#e9f7ff" ${S3}/>`,
  cake: () => `<path d="M20 48v48q40 20 80 0V48Z" fill="#fbdca6" ${S3}/><path d="M20 68q40 18 80 0v9q-40 18-80 0Z" fill="#ff8fab"/><path d="M20 48q0 14 5 16t8-5q4 14 10 14t7-8q5 12 11 12t9-11q5 8 10 5t7-9q5 6 9 2t4-16Z" fill="#fffdf6" ${S3}/><ellipse cx="60" cy="48" rx="40" ry="15" fill="#fffdf6" ${S3}/>`,
  cloud: (l) => (l == null ? straw('#ffd45e') : '') + glass('#7fd0f5', (l == null ? `<path d="M28 80q16-10 32 0t32 0v34H28Z" fill="#5fb3ea" opacity=".6"/>` : '') + bubbles, l ?? 0.92) + (l == null ? `<path d="M34 42q-16 0-14-13 2-10 14-9 4-13 18-12 10-8 20 1 14-2 15 10 13 2 11 13-2 10-14 10Z" fill="#fff" ${S3}/><path d="M38 32q4 4 8 0" fill="none" ${S2}/>` : ''),
  tunajelly: () => `<path d="M14 70Q38 34 78 60L104 40q4 26 0 52L78 76Q38 104 14 70Z" fill="#8fd3e8" ${S3}/><path d="M28 64q18-16 36-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cx="32" cy="72" r="4" fill="${INK}"/><path d="M48 60q8 12 0 22" fill="none" ${S2} opacity=".5"/><ellipse cx="66" cy="70" rx="5" ry="3" fill="#f0a48a"/><ellipse cx="58" cy="78" rx="4" ry="2.6" fill="#f0a48a"/>`,
  chickencup: () => `<path d="M32 66h56l-8 42q-20 5-40 0Z" fill="#7cc5e6" ${S3}/><g fill="#fff" opacity=".85"><circle cx="50" cy="90" r="4"/><circle cx="66" cy="96" r="4"/><circle cx="74" cy="80" r="4"/></g><path d="M26 66q-2-14 12-16 2-16 22-16t22 16q14 2 12 16-34 12-68 0Z" fill="#f6cf95" ${S3}/><path d="M42 50L38 32l14 8M78 50l4-18-14 8" fill="#f6cf95" ${S3}/>`,
  salmonpaw: () => `<path d="M60 56c24 0 38 16 34 34-4 16-64 16-68 0-4-18 10-34 34-34Z" fill="#ffa88f" ${S3}/><g fill="#ffa88f" ${S3}><circle cx="28" cy="52" r="11"/><circle cx="48" cy="38" r="12"/><circle cx="72" cy="38" r="12"/><circle cx="92" cy="52" r="11"/></g><path d="M60 66c12 0 19 8 17 17-2 8-32 8-34 0-2-9 5-17 17-17Z" fill="#ffd6c8"/><path d="M36 74q4-8 10-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
};
/* ── 추가 메뉴: 비슷한 모양끼리 틀을 나눠 씁니다 ── */
const topAt = (t, x, y, k = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${TOP[t][1]}</g>`;
// 유리잔 음료. l이 있으면 따르는 중이라 장식을 뺍니다
const cup = (l, liquid, { inside = '', over = '', tube = '', fizz = false } = {}) => (l == null && tube ? straw(tube) : '') + glass(liquid, (l == null ? inside : '') + (fizz || l != null ? bubbles : ''), l ?? 0.92) + (l == null ? over : '');
const whip = (c = '#fffdf6') => `<path d="M31 38q-5-12 9-15 2-12 20-13t20 13q14 3 9 15-29 10-58 0Z" fill="${c}" ${S3}/><path d="M44 26q8-6 15-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
const milkTop = '<path d="M28 40h64v18q-8 8-16 2t-16 2-16-2-16 0Z" fill="#fffaf2"/>';
const mug = (l, color, drink, pourColor, top = '') => l != null ? cup(l, pourColor) : `<path d="M86 60q21-5 21 12t-27 19" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M86 60q21-5 21 12t-27 19" fill="none" stroke="${color}" stroke-width="6.5" stroke-linecap="round"/><path d="M24 46h68l-6 54q-28 12-56 0Z" fill="${color}" ${S3}/><path d="M33 64l3 24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cx="50" cy="80" r="2.6" fill="${INK}"/><circle cx="68" cy="80" r="2.6" fill="${INK}"/><path d="M55 85q4 4 8 0" fill="none" ${S2}/><ellipse cx="58" cy="46" rx="34" ry="13" fill="#fffdfa" ${S3}/><ellipse cx="58" cy="47" rx="28" ry="9" fill="${drink}"/>${top}`;
// 조각 케이크
const slice = (sponge, cream, top, extra = '') => `<path d="M13 60L62 37Q98 38 107 60Z" fill="${top}" ${S3}/><path d="M13 60h94v36q0 5-5 5H18q-5 0-5-5Z" fill="${sponge}"/><path d="M14 76h92v9H14Z" fill="${cream}"/>${extra}<path d="M13 60h94v5q-5 8-11 1-5 9-12 0-6 7-12 0-6 10-12 0-6 7-12 0-6 9-12 0-6 7-12 0-6 8-11-1Z" fill="${top}"/><path d="M13 60h94v36q0 5-5 5H18q-5 0-5-5Z" fill="none" ${S3}/><path d="M34 55l26-12" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
const mac = (shell, cream, x = 0, y = 0, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M22 84h76q2 20-38 20T22 84Z" fill="${shell}" ${S3}/><path d="M22 76q-4 10 6 12h64q10-2 6-12Z" fill="${cream}" ${S3}/><path d="M20 74q-2-40 40-40t40 40q-6 6-12 1-7 6-14 0-7 6-14 0-7 6-14 0-7 6-14 0-6 5-12-1Z" fill="${shell}" ${S3}/><path d="M34 58q6-14 20-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/></g>`;
const crumbs = (pts, c, r = 2) => `<g fill="${c}">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
Object.assign(DRAW, {
  // 음료
  strawlatte: (l) => cup(l, '#ffc9d6', { tube: '#fff', inside: `<path d="M28 82q10-8 20-2t20-2 28 2v34H28Z" fill="#ff5d7d"/><path d="M45 84q5-14-1-28M71 82q-7-12 1-26" stroke="#ff8fab" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>${milkTop}${crumbs([[46, 92], [60, 97], [72, 90], [54, 104]], '#ffd0da')}`, over: topAt('strawberry', 36, 28, 1.25, -14) }),
  latte: (l) => mug(l, '#8fdcc0', '#c48a5c', '#c99468', '<path d="M58 54c-15-6-11-13-4-12 3 0 4 3 4 3s1-3 4-3c7-1 11 6-4 12Z" fill="#fff6e6"/>'),
  peachtea: (l) => cup(l, '#ffb877', { tube: '#ff8fab', inside: ice, over: `<path d="M18 36Q22 14 46 20q-2 22-28 16Z" fill="#ffc7a8" ${S3}/><path d="M22 33q6-11 19-10" fill="none" stroke="#ff8f7a" stroke-width="4" stroke-linecap="round"/>` }),
  icechoco: (l) => cup(l, '#a06a52', { tube: '#ffd45e', inside: '<path d="M44 44q6 18-2 34M72 46q-6 20 2 36" stroke="#6b4031" stroke-width="6" fill="none" stroke-linecap="round"/>', over: whip() + '<path d="M40 30q7 6 13-2t14 2 14-2" fill="none" stroke="#6b4031" stroke-width="4" stroke-linecap="round"/>' }),
  matcha: (l) => cup(l, '#a3cf78', { tube: '#fff6e6', inside: `<path d="M28 78q16-9 32 0t32 0v36H28Z" fill="#fffaf2"/><path d="M48 66q6 12-2 24M70 66q-5 12 2 22" stroke="#cfe6b4" stroke-width="6" fill="none" stroke-linecap="round"/>`, over: topAt('mint', 36, 28, 1.2, -10) }),
  hotchoco: (l) => mug(l, '#ff9dba', '#7d4a38', '#8a5440', `<g fill="#fff" ${S2}><rect x="38" y="34" width="15" height="13" rx="5" transform="rotate(-10 45 40)"/><rect x="62" y="35" width="15" height="13" rx="5" transform="rotate(12 69 41)"/><rect x="50" y="41" width="15" height="12" rx="5"/></g>`),
  bubbletea: (l) => cup(l, '#dcae80', { tube: '#b79be8', inside: `${crumbs([[46, 103], [55, 105], [64, 105], [73, 103], [50, 96], [60, 97], [69, 96], [55, 89], [65, 88], [75, 92], [46, 88]], '#4c2c36', 4.6)}<path d="M28 42h64v10q-16 7-32 0t-32 0Z" fill="#f4dcc0"/>`, over: `<path d="M30 28h60v7H30Z" fill="#fff" ${S3}/>` }),
  mango: (l) => cup(l, '#ffc037', { tube: '#63c7a5', over: whip('#fff3c4') + `<g fill="#ffa726" ${S2}><rect x="42" y="14" width="13" height="13" rx="3" transform="rotate(-14 48 20)"/><rect x="61" y="12" width="13" height="13" rx="3" transform="rotate(12 67 18)"/><rect x="52" y="22" width="13" height="13" rx="3"/></g>` }),
  melonsoda: (l) => cup(l, '#78dc98', { tube: '#ff8fab', fizz: true, inside: ice, over: `<circle cx="56" cy="30" r="20" fill="#fffbe9" ${S3}/><path d="M34 34q6 9 12 3 5 8 11 1 6 7 11 0 5 4 9-3" fill="#fffbe9" ${S3}/><path d="M44 24q4-8 11-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${topAt('cherry', 60, 7, 0.95)}` }),
  // 케이크
  strawcake: () => slice('#fbdca6', '#fffdf6', '#fffdf6', `<g fill="#ff5d7d">${[24, 44, 64, 84].map((x) => `<path d="M${x} 77h14l-7 8Z"/>`).join('')}</g><path d="M14 90h92" stroke="#efc585" stroke-width="3"/>`),
  cheesecake: () => slice('#ffe9a6', '#ffe9a6', '#ffcf57', `<path d="M14 88h92v13H14Z" fill="#c98f4e"/>${crumbs([[26, 95], [42, 93], [58, 96], [74, 93], [92, 95]], '#a56f35')}`),
  rollcake: () => `<path d="M40 38h42q26 5 26 32T82 102H40Z" fill="#f3bd78" ${S3}/><path d="M54 39q18 8 18 31T54 101" fill="none" stroke="#dc9c52" stroke-width="3" opacity=".7"/><circle cx="42" cy="70" r="32" fill="#f7cf93" ${S3}/><path d="M42 72c4-8 14-4 13 5-2 11-18 12-25 2-7-12 2-26 16-26 17 0 25 16 19 30" fill="none" stroke="#fffdf6" stroke-width="8" stroke-linecap="round"/><circle cx="43" cy="75" r="5" fill="#ff5d7d"/>`,
  carrotcake: () => slice('#d58a4a', '#fffdf6', '#fffdf6', `${crumbs([[24, 72], [50, 71], [78, 72], [96, 71], [34, 93], [62, 92], [88, 94]], '#ff9a3c', 2.6)}<g transform="translate(82 50) rotate(38)"><path d="M-5-8q5-4 10 0L0 12Z" fill="#ff8f3c" ${S2}/><path d="M-5-9q1-8 5-4 4-4 5 4Z" fill="#5cbf7e" ${S2}/></g>`),
  tiramisu: () => slice('#e5bd8c', '#fff4dc', '#7a4a35', `<path d="M14 62h92v9H14Z" fill="#fff4dc"/><path d="M14 90h92v11H14Z" fill="#b27b4f"/>`),
  redvelvet: () => slice('#cf3a54', '#fffdf6', '#fffdf6', `<path d="M14 91h92v3H14Z" fill="#a82740"/>${crumbs([[46, 50], [64, 46], [78, 53], [56, 55], [90, 55]], '#cf3a54', 2.4)}`),
  chococake: () => `<path d="M20 48v48q40 20 80 0V48Z" fill="#96604a" ${S3}/><path d="M20 70q40 18 80 0v9q-40 18-80 0Z" fill="#fff0da"/><path d="M20 48q0 14 5 16t8-5q4 14 10 14t7-8q5 12 11 12t9-11q5 8 10 5t7-9q5 6 9 2t4-16Z" fill="#5e3527" ${S3}/><ellipse cx="60" cy="48" rx="40" ry="15" fill="#744433" ${S3}/><path d="M32 45q8-7 22-8" fill="none" stroke="#b98571" stroke-width="4" stroke-linecap="round"/>`,
  // 마카롱과 쿠키
  bearcookie: () => `<g fill="#dca063" ${S3}><circle cx="34" cy="34" r="15"/><circle cx="86" cy="34" r="15"/></g><circle cx="34" cy="34" r="7" fill="#ffc9a3"/><circle cx="86" cy="34" r="7" fill="#ffc9a3"/><path d="M60 26c27 0 42 16 42 38S84 102 60 102 18 86 18 64s15-38 42-38Z" fill="#e6ad6b" ${S3}/><ellipse cx="60" cy="76" rx="17" ry="13" fill="#ffdfb8"/><ellipse cx="60" cy="70" rx="6" ry="4.500" fill="${INK}"/><path d="M60 74v5M52 80q8 7 16 0" fill="none" ${S2}/><circle cx="42" cy="62" r="4" fill="${INK}"/><circle cx="78" cy="62" r="4" fill="${INK}"/><ellipse cx="34" cy="74" rx="6" ry="4" fill="#ff8f9f" opacity=".7"/><ellipse cx="86" cy="74" rx="6" ry="4" fill="#ff8f9f" opacity=".7"/>`,
  chocomacaron: () => mac('#97604a', '#ffe9cf'),
  mintmacaron: () => mac('#97e0c3', '#7d4a38'),
  macarontower: () => mac('#b79be8', '#fffdf6', -4, 45, 0.58) + mac('#ffd45e', '#fffdf6', 54, 45, 0.58) + mac('#97e0c3', '#fffdf6', 25, 18, 0.58) + mac('#ff9dba', '#fffdf6', 28, -8, 0.54),
  // 빵과 구움과자
  saltbread: () => `<path d="M10 78Q12 54 36 50q24-12 48 0 24 4 26 28 0 14-18 16-32 8-64 0-18-2-18-16Z" fill="#efb35f" ${S3}/><path d="M34 51q8 18 2 44M60 45q6 24 0 53M86 51q-8 18-2 44" fill="none" stroke="#c9853a" stroke-width="4" stroke-linecap="round"/><path d="M22 66q4-8 11-10M44 56q5-4 11-4" fill="none" stroke="#ffdca0" stroke-width="5" stroke-linecap="round"/><g fill="#fff" stroke="${INK}" stroke-width="1.200">${[[44, 64], [54, 60], [66, 62], [76, 60], [50, 72], [70, 72]].map(([x, y]) => `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" rx="1" transform="rotate(20 ${x} ${y})"/>`).join('')}</g>`,
  donut: () => `<circle cx="60" cy="63" r="41" fill="#e6ad6b" ${S3}/><path d="M60 24c24 0 38 16 38 36 0 8-5 10-9 6-3 9-10 10-13 4-3 10-13 12-17 4-5 9-14 6-16-2-5 5-11 2-12-5-5 3-9-1-9-7 0-20 14-36 38-36Z" fill="#ff9dba" ${S3}/><ellipse cx="60" cy="60" rx="13" ry="11" fill="#fffaf5" ${S3}/><path d="M34 46q6-11 17-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><g stroke-width="4" stroke-linecap="round"><path d="M72 36l5 3M34 60l1-5" stroke="#ffd45e"/><path d="M86 54l-1 5M60 33l5-1" stroke="#7fd0f5"/><path d="M80 66l3-4M44 66l4 2" stroke="#8fdcc0"/></g>`,
  croissant: () => `<path d="M8 88Q6 58 30 46 60 28 90 46q24 12 22 42-3 12-16 6-6-16-18-19-18-5-36 0-12 3-18 19-13 6-16-6Z" fill="#eeb05a" ${S3}/><path d="M28 48q10 12 10 30M47 40q7 16 4 34M73 40q-7 16-4 34M92 48q-10 12-10 30" fill="none" stroke="#b9762f" stroke-width="3.500" stroke-linecap="round"/><path d="M19 64q3-7 8-10M40 49q3-3 6-4M58 44h7M79 48l5 3" fill="none" stroke="#ffe0a6" stroke-width="5" stroke-linecap="round"/>`,
  eggtart: () => `<path d="M16 62h88l-11 36q-33 12-66 0Z" fill="#e2a252" ${S3}/><path d="M30 68l7 32M46 70l4 34M60 70v35M74 70l-4 34M90 68l-7 32" stroke="#b9762f" stroke-width="3" stroke-linecap="round"/><ellipse cx="60" cy="60" rx="46" ry="18" fill="#efbb6c" ${S3}/><ellipse cx="60" cy="59" rx="36" ry="12" fill="#ffd84f"/><g fill="#c9772e" opacity=".75"><ellipse cx="48" cy="57" rx="7" ry="3.500"/><ellipse cx="72" cy="62" rx="8" ry="3.500"/><ellipse cx="66" cy="53" rx="4" ry="2"/></g>`,
  waffle: () => `<rect x="17" y="24" width="86" height="78" rx="20" fill="#f1b961" ${S3}/><path d="M38 27v72M60 25v76M82 27v72M19 44h82M18 63h84M19 82h82" stroke="#c98532" stroke-width="6" stroke-linecap="round"/><path d="M38 40q10-12 22-6 14-8 24 4 8 10-2 16 2 14-9 12-4 12-12 2-12 6-13-8-16-4-10-20Z" fill="#a8562a" opacity=".85"/><rect x="50" y="38" width="19" height="15" rx="4" fill="#ffe88f" ${S2} transform="rotate(-8 60 45)"/>`,
  creampuff: () => `<path d="M20 76q0 26 40 26t40-26Z" fill="#e3a353" ${S3}/><path d="M16 72q-4 14 10 12 6 8 16 2 8 8 18 1 10 7 18-1 10 6 16-2 14 2 10-12Z" fill="#fffdf6" ${S3}/><path d="M18 70q-4-16 12-20 2-18 24-16 18-8 28 8 18 2 18 18 4 6 2 10-42 12-84 0Z" fill="#f0b863" ${S3}/><path d="M34 54q4-10 14-11" fill="none" stroke="#ffe0a6" stroke-width="5" stroke-linecap="round"/>${crumbs([[58, 46], [70, 52], [80, 60], [50, 60], [66, 62], [40, 62]], '#fff', 2.600)}`,
  pancake: () => `<g fill="#f0ba6b" ${S3}><ellipse cx="60" cy="92" rx="46" ry="13"/><ellipse cx="60" cy="77" rx="45" ry="13"/><ellipse cx="60" cy="62" rx="44" ry="13"/></g><path d="M18 60q2-18 42-18t42 18q0 4-4 5-2 18-8 18t-6-15q-4 2-8 2 0 20-7 20t-6-19q-20 1-28-3-2 12-8 12t-5-15q-4-2-4-5Z" fill="#b0622c" ${S3}/><ellipse cx="60" cy="54" rx="32" ry="8" fill="#c97a3c"/><path d="M48 44l14-5 14 6v8l-14 6-14-7Z" fill="#ffe88f" ${S3}/><path d="M48 44l14 6 14-5M62 50v8" fill="none" ${S2}/>`,
  // 시원한 디저트
  softcone: () => `<path d="M36 62h48L62 112q-2 3-4 0Z" fill="#e9ab5c" ${S3}/><path d="M46 64l22 34M60 64l12 18M74 64L52 98M60 64L48 82" stroke="#b9762f" stroke-width="2.600"/><path d="M28 60q-4-13 10-15-3-13 12-14-1-14 14-23 1 10 4 12 10 3 5 13 13 2 10 13 14 2 9 14-32 10-64 0Z" fill="#fffaf0" ${S3}/><path d="M38 45q18 8 42 0M50 31q11 6 23 1" fill="none" ${S2} opacity=".4"/><path d="M36 55q6 3 12 4" stroke="#ffe3c8" stroke-width="4" stroke-linecap="round"/>`,
  bingsu: () => `<path d="M16 64Q20 34 42 32q18-16 36 0 22 2 26 32Z" fill="#f2fbff" ${S3}/><path d="M28 52l6-5M42 40l6-4M86 46l5 5M70 34l5 3M34 60l5-4M84 60l4-3" stroke="#bfe2f5" stroke-width="4" stroke-linecap="round"/><path d="M38 40q8-16 22-14t22 14q4 12-8 11-4 8-13 3-9 6-14-3-11 1-9-11Z" fill="#8e3b46" ${S3}/>${crumbs([[50, 38], [60, 34], [70, 39], [56, 45], [67, 47]], '#b5606c', 3)}<path d="M8 64h104q-4 38-32 42H40Q12 102 8 64Z" fill="#8fd3e8" ${S3}/><path d="M20 74q4 16 16 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><g fill="#fffdfa" ${S2}><rect x="25" y="50" width="14" height="12" rx="4" transform="rotate(-12 32 56)"/><rect x="80" y="50" width="14" height="12" rx="4" transform="rotate(12 87 56)"/></g>`,
  // 고양이 간식
  catmilkice: () => `<path d="M22 60q2-30 38-30t38 30Z" fill="#fffdf8" ${S3}/><path d="M34 40L30 20l16 11M86 40l4-20-16 11" fill="#fffdf8" ${S3}/><circle cx="48" cy="46" r="3" fill="${INK}"/><circle cx="72" cy="46" r="3" fill="${INK}"/><path d="M56 51q4 4 8 0" fill="none" ${S2}/><path d="M12 60h96q-4 40-30 44H42Q16 100 12 60Z" fill="#b79be8" ${S3}/><g fill="#fff" opacity=".85"><ellipse cx="60" cy="87" rx="9" ry="7"/><circle cx="48" cy="78" r="4"/><circle cx="56" cy="74" r="4"/><circle cx="65" cy="74" r="4"/><circle cx="73" cy="78" r="4"/></g>`,
  shrimptart: () => `<path d="M16 64h88l-11 34q-33 12-66 0Z" fill="#f0b76a" ${S3}/><ellipse cx="60" cy="62" rx="46" ry="17" fill="#ffd79c" ${S3}/><ellipse cx="60" cy="61" rx="35" ry="11" fill="#fff3da"/>${topAt('shrimp', 46, 52, 1.5)}${topAt('shrimp', 76, 54, 1.5, 24)}`,
  tunacake: () => `<path d="M18 52v44q42 18 84 0V52Z" fill="#f4c9ae" ${S3}/><path d="M18 70q42 18 84 0v9q-42 18-84 0Z" fill="#fffaf2"/><ellipse cx="60" cy="52" rx="42" ry="15" fill="#fffaf2" ${S3}/>${topAt('fish', 60, 92, 1.500)}`,
});
let uid = 0;
export function dessert(id, tops = [], { plate = false, level = null, drop = false, cls = '' } = {}) {
  const k = `u${++uid}`;
  const b = DRAW[id](level).replace(/id="(gl|pf)"/g, `id="$1${k}"`).replace(/url\(#(gl|pf)\)/g, `url(#$1${k})`);
  return svg(120, 124, `${plate ? `<ellipse cx="60" cy="108" rx="54" ry="12" fill="#fffdfa" ${S3}/><ellipse cx="60" cy="106" rx="38" ry="7" fill="#f3e3ea"/>` : ''}<g class="jig">${b}${tops.map((t, i) => `<g transform="translate(${t.x} ${t.y}) rotate(${t.r || 0}) scale(.86)"><g class="${drop && i === tops.length - 1 ? 'newtop' : ''}">${TOP[t.t][1]}</g></g>`).join('')}</g>`, cls);
}

/* ───────────── 재료 (60×60) ───────────── */
const bag = (c, sym) => `<path d="M14 18q16-6 32 0l4 34q-20 6-40 0Z" fill="${c}" ${S3}/><path d="M14 18l2-8h28l2 8q-16 5-32 0Z" fill="${c}" ${S3}/>${sym}`;
const ING = {
  flour: ['밀가루', bag('#f7e7cf', `<path d="M30 46V28M30 34l-7-5M30 34l7-5M30 41l-7-5M30 41l7-5" stroke="#c98f3d" stroke-width="3.4" stroke-linecap="round"/>`)],
  almond: ['아몬드 가루', bag('#ffd2dc', `<path d="M30 26q12 10 0 22-12-12 0-22Z" fill="#b8763f" ${S2}/>`)],
  egg: ['달걀', `<path d="M30 8c12 0 19 18 19 28S41 54 30 54 11 46 11 36 18 8 30 8Z" fill="#ffeedd" ${S3}/><path d="M20 30q2-9 7-12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`],
  milk: ['우유', `<path d="M16 22l6-12h16l6 12v32H16Z" fill="#fff" ${S3}/><path d="M16 22h28M22 10h16" ${S3}/><rect x="17.5" y="32" width="25" height="13" fill="#7cc5e6"/><path d="M30 33q6 6 0 10-6-4 0-10Z" fill="#fff"/>`],
  butter: ['버터', `<path d="M8 30l10-12h34l-6 12v16H8Z" fill="#ffe07a" ${S3}/><path d="M8 30h38v16M46 30l6-12v15l-6 13" fill="none" ${S3}/><path d="M22 30v16" ${S2} opacity=".4"/>`],
  strawberry: ['딸기', `<g transform="translate(30 25) scale(1.75)">${TOP.strawberry[1]}</g>`],
  blueberry: ['블루베리', `<g transform="translate(22 36) scale(1.4)">${TOP.blueberry[1]}</g><g transform="translate(40 34) scale(1.4)">${TOP.blueberry[1]}</g><g transform="translate(31 21) scale(1.4)">${TOP.blueberry[1]}</g>`],
  lemon: ['레몬', `<path d="M7 34q2-5 6-7c5-13 25-17 34-6 4 1 6 3 7 6-1 4-3 6-6 7-5 14-25 16-34 6-4 0-6-2-7-6Z" fill="#ffe14a" ${S3}/><path d="M20 27q6-7 14-6" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none"/>`],
  soda: ['탄산수', `<path d="M24 6h12v10q9 5 9 14v24H15V30q0-9 9-14Z" fill="#bfeaf7" ${S3}/><rect x="16.5" y="32" width="27" height="12" fill="#fff"/><circle cx="24" cy="38" r="2.6" fill="#4fb4da"/><circle cx="31" cy="36" r="2" fill="#4fb4da"/><circle cx="36" cy="40" r="2.6" fill="#4fb4da"/><path d="M23 6h14" stroke="#ff6f91" stroke-width="6" stroke-linecap="round"/>`],
  ice: ['얼음', `<g fill="#d8f3fd" ${S3}><rect x="8" y="28" width="22" height="22" rx="5"/><rect x="31" y="30" width="20" height="20" rx="5"/><rect x="20" y="9" width="21" height="21" rx="5"/></g><path d="M25 15h6M13 34h6M36 36h5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
  grape: ['청포도', `<path d="M30 14V6q7-3 12 2" fill="none" stroke="#7c9a4d" stroke-width="4" stroke-linecap="round"/><g fill="#b4e374" ${S2}><circle cx="20" cy="21" r="8"/><circle cx="40" cy="21" r="8"/><circle cx="30" cy="20" r="8"/><circle cx="24" cy="34" r="8"/><circle cx="36" cy="34" r="8"/><circle cx="30" cy="47" r="8"/></g>`],
  choco: ['초콜릿', `<rect x="12" y="8" width="36" height="46" rx="5" fill="#7d4a38" ${S3}/><path d="M30 9v28M13 22h34" stroke="#5a3023" stroke-width="3"/><path d="M10 34h40v18q-20 6-40 0Z" fill="#ff8fab" ${S3}/>`],
  cream: ['생크림', `<g transform="translate(30 30) scale(1.75)">${TOP.cream[1]}</g>`],
  sugar: ['설탕', `<g fill="#fff" ${S3}><rect x="8" y="30" width="21" height="21" rx="3"/><rect x="31" y="30" width="21" height="21" rx="3"/><rect x="19" y="9" width="21" height="21" rx="3"/></g>`],
  cotton: ['솜사탕', `<path d="M30 36v20" stroke="#e0b184" stroke-width="5" stroke-linecap="round"/><path d="M18 40Q4 38 9 26q-2-10 9-12 6-11 17-6 12 0 12 11 9 8 1 17-6 8-14 4-8 5-16 0Z" fill="#ffc4dc" ${S3}/>`],
  tuna: ['참치', `<path d="M8 22v22q22 13 44 0V22Z" fill="#7cc5e6" ${S3}/><ellipse cx="30" cy="22" rx="22" ry="9" fill="#e7eff3" ${S3}/><path d="M18 40q8-9 18-2l6-5v11l-6-4q-9 7-18 0Z" fill="#fff"/>`],
  chicken: ['닭가슴살', `<path d="M14 18C22 4 46 10 50 28c2 14-12 24-26 20C10 44 6 30 14 18Z" fill="#ffd9c4" ${S3}/><path d="M20 24q8-8 18-3M20 34q10-4 22 2" stroke="#f3b395" stroke-width="3.4" stroke-linecap="round" fill="none"/>`],
  salmon: ['연어', `<path d="M8 40Q12 14 44 12q10 2 8 12Q46 44 18 50q-9 0-10-10Z" fill="#ff9478" ${S3}/><path d="M20 42q2-16 18-24M30 42q2-10 14-18" stroke="#ffd3c5" stroke-width="3.6" stroke-linecap="round" fill="none"/>`],
  coffee: ['커피 원두', `<g ${S3} fill="#8a5440"><ellipse cx="22" cy="36" rx="13" ry="17" transform="rotate(-24 22 36)"/><ellipse cx="41" cy="27" rx="12" ry="16" transform="rotate(22 41 27)"/></g><path d="M16 23q10 12 10 26M46 14q-9 12-10 26" fill="none" stroke="#5a3023" stroke-width="3.500" stroke-linecap="round"/>`],
  matcha: ['말차 가루', `<path d="M8 30h44q-2 24-22 24T8 30Z" fill="#fffaf5" ${S3}/><path d="M11 30Q18 8 30 12t19 18Z" fill="#9aca6c" ${S3}/><path d="M22 22q4-5 8-5" stroke="#d3eab4" stroke-width="4" stroke-linecap="round"/>`],
  tea: ['홍차', `<path d="M30 8q14 2 14 16" fill="none" ${S3}/><rect x="10" y="22" width="30" height="32" rx="6" fill="#fff3da" ${S3}/><path d="M16 38h18v10H16Z" fill="#b5683a"/><rect x="36" y="22" width="16" height="13" rx="3" fill="#ff9dba" ${S3}/>`],
  peach: ['복숭아', `<path d="M30 16c16-9 25 4 22 18-2 12-12 20-22 20S10 46 8 34C5 20 14 7 30 16Z" fill="#ffb59c" ${S3}/><path d="M30 17q-7 14 1 28" fill="none" stroke="#f0836f" stroke-width="3.500" stroke-linecap="round"/><path d="M30 16q2-12 16-11-2 12-16 11Z" fill="#6fd09a" ${S2}/>`],
  pearl: ['타피오카 펄', `<g fill="#4c2c36" ${S2}><circle cx="18" cy="42" r="9"/><circle cx="34" cy="45" r="9"/><circle cx="46" cy="34" r="9"/><circle cx="27" cy="27" r="9"/><circle cx="41" cy="17" r="9"/></g><g fill="#a37a88"><circle cx="15" cy="39" r="2.500"/><circle cx="31" cy="42" r="2.500"/><circle cx="43" cy="31" r="2.500"/><circle cx="24" cy="24" r="2.500"/><circle cx="38" cy="14" r="2.500"/></g>`],
  mango: ['망고', `<path d="M14 18C28 2 54 14 52 34 50 52 24 58 12 44 4 34 8 24 14 18Z" fill="#ffb52e" ${S3}/><path d="M14 18Q28 8 40 14" fill="none" stroke="#ff7f5c" stroke-width="5" stroke-linecap="round"/><path d="M14 18l-5-8" ${S3}/><path d="M18 30q4-7 10-8" stroke="#ffe29a" stroke-width="5" stroke-linecap="round" fill="none"/>`],
  melon: ['멜론', `<circle cx="30" cy="34" r="21" fill="#a9dd86" ${S3}/><path d="M14 22q16 10 32 0M10 36q20 10 40 0M22 14q-6 20 0 40M38 14q6 20 0 40" fill="none" stroke="#e4f6d2" stroke-width="3"/><path d="M30 13V6h8" fill="none" ${S3}/>`],
  marsh: ['마시멜로', `<g fill="#fff" ${S3}><rect x="7" y="28" width="24" height="22" rx="8"/><rect x="31" y="30" width="22" height="20" rx="8" fill="#ffd3de"/><rect x="18" y="8" width="24" height="22" rx="8"/></g>`],
  cheese: ['크림치즈', `<path d="M6 40L40 12q14 4 14 28v10H6Z" fill="#ffe28a" ${S3}/><path d="M6 40h48" ${S3}/><circle cx="20" cy="46" r="3" fill="#eebc4a"/><circle cx="38" cy="31" r="4" fill="#eebc4a"/><circle cx="42" cy="46" r="2.500" fill="#eebc4a"/>`],
  carrot: ['당근', `<g transform="rotate(34 30 30)"><path d="M21 20q9-7 18 0L31 56q-1 2-2 0Z" fill="#ff8f3c" ${S3}/><path d="M24 30h7M28 40h6" stroke="#d96a1e" stroke-width="3" stroke-linecap="round"/><path d="M22 18Q18 4 27 8q3-8 6 0 9-4 5 10Z" fill="#5cbf7e" ${S3}/></g>`],
  syrup: ['메이플 시럽', `<path d="M24 6h12v9q10 5 10 15v24H14V30q0-10 10-15Z" fill="#b5652f" ${S3}/><path d="M23 6h14" stroke="#ffd45e" stroke-width="7" stroke-linecap="round"/><path d="M30 28l3 5 6-1-2 6 4 4-7 1-4 5-4-5-7-1 4-4-2-6 6 1Z" fill="#ffd45e"/>`],
  salt: ['소금', `<path d="M18 20h24l4 34H14Z" fill="#eaf6fc" ${S3}/><path d="M18 20q0-12 12-12t12 12Z" fill="#9fb4c8" ${S3}/><g fill="${INK}"><circle cx="25" cy="15" r="1.600"/><circle cx="31" cy="13" r="1.600"/><circle cx="36" cy="16" r="1.600"/></g><path d="M16 40h28l1.500 13h-31Z" fill="#fff"/>`],
  redbean: ['팥', `<path d="M8 32h44q-2 22-22 22T8 32Z" fill="#8fdcc0" ${S3}/><g fill="#9c3f4c" ${S2}><ellipse cx="19" cy="28" rx="8" ry="6"/><ellipse cx="33" cy="29" rx="8" ry="6"/><ellipse cx="44" cy="27" rx="7" ry="6"/><ellipse cx="26" cy="19" rx="8" ry="6"/><ellipse cx="38" cy="18" rx="7" ry="6"/></g>`],
  mint: ['민트', `<g transform="translate(30 34) scale(1.700)">${TOP.mint[1]}</g>`],
  catmilk: ['고양이 우유', `<path d="M16 22l6-12h16l6 12v32H16Z" fill="#e8dcfb" ${S3}/><path d="M16 22h28" ${S3}/><path d="M22 46V33l5 4h6l5-4v13q-8 5-16 0Z" fill="#fff" ${S2}/><circle cx="27" cy="42" r="1.500" fill="${INK}"/><circle cx="33" cy="42" r="1.500" fill="${INK}"/>`],
  shrimp: ['새우', `<g transform="translate(30 32) scale(2)">${TOP.shrimp[1]}</g>`],
  pumpkin: ['단호박', `<path d="M30 16V8" stroke="#5a8f53" stroke-width="6" stroke-linecap="round"/><ellipse cx="18" cy="34" rx="12" ry="17" fill="#ffb14e" ${S3}/><ellipse cx="42" cy="34" rx="12" ry="17" fill="#ffb14e" ${S3}/><ellipse cx="30" cy="34" rx="11" ry="19" fill="#ffc46e" ${S3}/>`],
};
export const ING_NAMES = Object.fromEntries(Object.entries(ING).map(([k, v]) => [k, v[0]]));
export const ingIcon = (i) => svg(60, 60, ING[i][1]);

/* ───────────── 가구 ───────────── */
export function table(lv) {
  const t = [
    `<path d="M74 34l-12 74M106 34l12 74" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M74 34l-12 74M106 34l12 74" stroke="#d79a63" stroke-width="8" stroke-linecap="round"/><ellipse cx="90" cy="28" rx="84" ry="21" fill="#eeb679" ${S}/><path d="M36 26q22-9 46-9M96 38q24 0 40-7" stroke="#d79a63" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<path d="M90 40v66M60 108h60" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M90 40v66M60 108h60" stroke="#fff6ee" stroke-width="9" stroke-linecap="round"/><path d="M6 28q0 34 10 40 10-2 14 8 10-6 18 5 10-6 20 4 10-8 22 2 12-10 22-2 10-10 20-4 8-11 18-5 4-10 14-8 10-6 10-40Z" fill="#ff8fab" ${S}/><ellipse cx="90" cy="28" rx="84" ry="21" fill="#ffb3c6" ${S}/><g fill="#fff">${[[40, 54], [78, 60], [116, 59], [148, 50]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 7C-11-1-7-8-3-7 0-6 0-3 0-3s0-3 3-4c4-1 8 6-3 14Z"/>`).join('')}</g>`,
    `<path d="M90 40v62" stroke="${INK}" stroke-width="18"/><path d="M90 40v62" stroke="#ffcf57" stroke-width="10"/><ellipse cx="90" cy="106" rx="36" ry="8" fill="#ffcf57" ${S}/><path d="M6 28q0 14 6 18 78 22 156 0 6-4 6-18Z" fill="#cfd8ea" ${S}/><ellipse cx="90" cy="28" rx="84" ry="21" fill="#f5f8ff" ${S}/><path d="M34 26q18-10 30 0t34-4M100 40q20-8 46-10" stroke="#bcc8e0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<path d="M90 50v54" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M90 50v54" stroke="#ffe08a" stroke-width="15" stroke-linecap="round"/><path d="M50 110q0-16 18-14 8-12 22-12t22 12q18-2 18 14Z" fill="#fff" ${S}/><path d="M10 40Q0 60 22 60q10 14 28 4 16 14 36 3 20 12 38-2 18 8 28-5 22 0 18-20Z" fill="#cdeafa" ${S}/><ellipse cx="90" cy="30" rx="84" ry="22" fill="#fff" ${S}/><g fill="#ffd45e">${[[28, 30], [152, 32], [90, 16]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.55)" d="M0-12l3.6 7.6 8.4 1-6.2 5.6L7.4 11 0 6.8-7.4 11l1.6-8.8L-12-3.4l8.4-1Z"/>`).join('')}</g>`,
  ];
  return svg(180, 116, t[lv]);
}
export function chair(lv) {
  const c = [
    `<path d="M22 150V24M108 150V24" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M22 150V24M108 150V24" stroke="#d79a63" stroke-width="8" stroke-linecap="round"/><path d="M22 34h86v20H22ZM22 66h86v18H22Z" fill="#eeb679" ${S}/><rect x="14" y="104" width="102" height="18" rx="8" fill="#eeb679" ${S}/>`,
    `<path d="M26 150v-30M104 150v-30" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M26 150v-30M104 150v-30" stroke="#fff6ee" stroke-width="7" stroke-linecap="round"/><path d="M65 112C-18 70 4 4 42 12c18 4 23 22 23 22s5-18 23-22c38-8 60 58-23 100Z" fill="#ff8fab" ${S}/><rect x="12" y="102" width="106" height="24" rx="12" fill="#ffb3c6" ${S}/>`,
    `<path d="M28 152v-22M102 152v-22" stroke="#ffcf57" stroke-width="11" stroke-linecap="round"/><path d="M12 112V50Q12 8 65 8t53 42v62Z" fill="#8f8ad8" ${S}/><g fill="#ffd45e"><circle cx="42" cy="40" r="4.5"/><circle cx="88" cy="40" r="4.5"/><circle cx="65" cy="60" r="4.5"/><circle cx="42" cy="80" r="4.5"/><circle cx="88" cy="80" r="4.5"/></g><rect x="6" y="100" width="118" height="30" rx="15" fill="#a9a4ea" ${S}/>`,
    `<path d="M28 152v-20M102 152v-20" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M28 152v-20M102 152v-20" stroke="#ffe08a" stroke-width="8" stroke-linecap="round"/><path d="M20 110Q-4 92 14 70 4 44 32 38 40 6 68 12q30-6 34 26 26 8 14 34 18 22-8 38Z" fill="#fff" ${S}/><path d="M36 52q6-16 20-18" stroke="#cdeafa" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="8" y="102" width="114" height="28" rx="14" fill="#cdeafa" ${S}/>`,
  ];
  return svg(130, 160, c[lv]);
}
export function cushion(lv) {
  return svg(180, 60, [
    `<ellipse cx="90" cy="36" rx="76" ry="17" fill="#e9c9a3" ${S}/><path d="M34 34q56 16 112 0" fill="none" stroke="#c99f70" stroke-width="3" stroke-dasharray="7 7"/>`,
    `<ellipse cx="90" cy="34" rx="82" ry="22" fill="#ffd45e" ${S}/><ellipse cx="90" cy="28" rx="58" ry="12" fill="#ffe79e"/>`,
    `<path d="M8 32q0-18 82-18t82 18q0 24-82 24T8 32Z" fill="#b79be8" ${S}/><ellipse cx="90" cy="26" rx="62" ry="12" fill="#e6dbfb" ${S3}/>`,
    `<path d="M10 34q-6-18 20-18 10-12 30-8 30-8 60 0 22-4 32 8 24 2 18 18 2 20-80 20T10 34Z" fill="#ffb3c6" ${S}/><ellipse cx="90" cy="28" rx="60" ry="12" fill="#fff" ${S3}/>`][lv]);
}
export const catTower = () => svg(120, 250, `<path d="M36 236V70M84 236V130" stroke="${INK}" stroke-width="22"/><path d="M36 236V70M84 236V130" stroke="#f2d4ad" stroke-width="14"/><path d="M30 90h12M30 112h12M30 134h12M30 156h12M78 150h12M78 172h12" stroke="#cfa676" stroke-width="3.4"/><rect x="6" y="228" width="108" height="18" rx="9" fill="#63c7a5" ${S}/><rect x="4" y="54" width="66" height="18" rx="9" fill="#63c7a5" ${S}/><rect x="50" y="116" width="66" height="18" rx="9" fill="#63c7a5" ${S}/><path d="M104 134v34" ${S2}/><circle cx="104" cy="176" r="9" fill="#ff6f91" ${S3}/><path d="M12 54Q10 22 37 22t25 32Z" fill="#8fdcc0" ${S}/><circle cx="37" cy="44" r="9" fill="${INK}"/>`);
export const door = () => `<div class="doorway">${svg(150, 280, `<path d="M8 276V70Q8 8 75 8t67 62v206Z" fill="#ff8fab" ${S}/><path class="sky" d="M26 264V74q0-48 49-48t49 48v190Z" fill="#aee2f7" ${S3}/><path d="M28 190q24-18 47-6t47-4v82H28Z" fill="#8fd6a4"/><path d="M60 262q4-40 12-72h10q8 34 14 72Z" fill="#f6dfb6"/>`)}</div><div class="leaf">${svg(150, 280, `<path d="M26 264V74q0-48 49-48t49 48v190Z" fill="#ffd3de" ${S3}/><path d="M42 150V78q0-34 33-34t33 34v72Z" fill="#c9eefb" ${S3}/><path d="M75 44v106M42 100h66" ${S3}/><path d="M52 92l14-18M84 136l14-18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="112" cy="180" r="7" fill="#ffd45e" ${S3}/><g transform="translate(75 206)"><rect x="-32" y="-20" width="64" height="38" rx="10" fill="#fffaf5" ${S3}/><text y="6" text-anchor="middle" font-size="20" fill="${INK}" font-family="Jua">OPEN</text></g>`)}</div><div class="dbell">${svg(40, 50, `<path d="M20 0v12" ${S3}/><path d="M8 34q2-6 2-12 2-10 10-10t10 10q0 6 2 12Z" fill="#ffd45e" ${S3}/><circle cx="20" cy="38" r="4" fill="#ffb743" ${S2}/>`)}</div>`;
export const windowArt = () => svg(280, 190, `<defs><clipPath id="win"><rect x="20" y="20" width="240" height="144" rx="12"/></clipPath></defs><rect x="6" y="6" width="268" height="172" rx="22" fill="#fffaf5" ${S}/>
  <g clip-path="url(#win)"><rect class="sky" x="20" y="20" width="240" height="144" fill="#aee2f7"/><g class="wstars" fill="#fff6c9" opacity="0"><circle cx="50" cy="44" r="2"/><circle cx="90" cy="64" r="1.6"/><circle cx="120" cy="36" r="2"/><circle cx="170" cy="54" r="1.6"/><circle cx="206" cy="38" r="2"/><circle cx="238" cy="70" r="1.6"/></g>
  <g class="sun" transform="translate(60 110)"><g class="rays" stroke="#ffe07a" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0-27v-6" transform="rotate(${a})"/>`).join('')}</g><circle r="20" fill="#ffe07a"/></g>
  <path class="cloud1" d="M-56 68q-12 0-10-11 2-8 12-7 4-12 17-9 11-4 15 7 13 0 12 11-1 9-11 9Z" fill="#fff"/><path class="cloud2" transform="" d="M-40 100q-9 0-8-8 2-6 9-5 3-9 13-7 8-3 11 5 10 0 9 8-1 7-8 7Z" fill="#fff" opacity=".85"/>
  <g class="birds" fill="none" ${S2}><path class="wing" d="M0 0q5-7 10 0 5-7 10 0"/><path class="wing" d="M26 12q4-6 8 0 4-6 8 0"/></g>
  <path d="M10 150q50-40 94-12 34-34 76-4 38-18 90 6v40H10Z" fill="#8fd6a4"/><path d="M10 160q70-20 130-4t130-6v30H10Z" fill="#79c792"/></g>
  <path d="M140 20v144M20 92h240" stroke="#fffaf5" stroke-width="8"/><rect x="20" y="20" width="240" height="144" rx="12" fill="none" ${S3}/><path d="M0 176h280" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M4 176h272" stroke="#ffc94d" stroke-width="10" stroke-linecap="round"/>`);
export const plant = () => svg(90, 150, `<g class="leafy l"><path d="M45 96C20 90 2 60 12 40c22 4 34 28 33 56Z" fill="#7ccf8e" ${S}/></g><g class="leafy r"><path d="M45 96c25-6 43-36 33-56-22 4-34 28-33 56Z" fill="#7ccf8e" ${S}/></g><g class="leafy m"><path d="M45 96C30 70 30 30 45 10c15 20 15 60 0 86Z" fill="#8bdb9c" ${S}/><path d="M45 92V30" ${S2} opacity=".4"/></g><path d="M18 96h54l-8 46q-19 6-38 0Z" fill="#ff9a5c" ${S}/><path d="M22 112q23 8 46 0" stroke="#fff" stroke-width="5" fill="none"/>`);
export const garland = () => svg(1280, 90, `<path d="M0 8q160 90 320 4 160 86 320 0 160 86 320 0 160 86 320-4" fill="none" ${S3}/>${Array.from({ length: 20 }, (_, i) => { const x = 32 + i * 64, u = (x % 320) / 320; const y = 10 + 4 * 43 * u * (1 - u); return `<g class="bulb" style="animation-delay:${(i % 5) * 0.35}s"><circle cx="${x}" cy="${y + 13}" r="11" fill="${['#ffd45e', '#ff8fab', '#7fd0f5', '#8fdcc0'][i % 4]}" ${S3}/></g>`; }).join('')}`);
export const neon = () => svg(210, 120, `<rect x="5" y="5" width="200" height="110" rx="26" fill="#5f4a86" ${S}/><path d="M62 88C20 60 34 28 52 34c8 3 10 12 10 12s2-9 10-12c18-6 32 26-10 54Z" fill="none" stroke="#ff9dba" stroke-width="7" stroke-linejoin="round" class="glow"/><path d="M112 84V44l14 12h22l14-12v40q-25 16-50 0Z" fill="none" stroke="#ffe58a" stroke-width="7" stroke-linejoin="round" class="glow"/><circle cx="128" cy="71" r="4" fill="#ffe58a"/><circle cx="146" cy="71" r="4" fill="#ffe58a"/>`);
export const counter = () => svg(360, 190, `<path d="M14 40h332v140H14Z" fill="#ff9dba" ${S}/>${Array.from({ length: 6 }, (_, i) => `<path d="M${42 + i * 55} 42v136" stroke="#ffc3d3" stroke-width="22"/>`).join('')}<path d="M14 40h332v140H14Z" fill="none" ${S}/><rect x="34" y="66" width="292" height="84" rx="14" fill="#eafaff" ${S}/><path d="M34 108h292" ${S3}/><path d="M50 78l-6 16M308 120l-8 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="3" y="18" width="354" height="28" rx="14" fill="#fff6ee" ${S}/>`);
export const bowl = (fill) => svg(260, 170, `<ellipse cx="130" cy="48" rx="118" ry="34" fill="#dff3fb" ${S}/><ellipse cx="130" cy="54" rx="100" ry="24" fill="${fill || '#c6e6f3'}"/>${fill ? '<g transform="translate(130 54) scale(1 .235)"><g class="swirl"><path d="M0 0c12-10 30 4 22 24S-20 46-38 24-34-44 0-52s72 20 66 64-60 62-92 48" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".6"/></g></g>' : ''}<path d="M12 48q4 108 118 108T248 48q-8 34-118 34T12 48Z" fill="#8fd3e8" ${S}/><path d="M34 88q10 40 46 52" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>`);
export const whisk = () => svg(80, 190, `<path d="M40 100C0 130 12 184 40 184s40-54 0-84ZM40 100c-16 30-12 84 0 84s16-54 0-84Z" fill="none" ${S}/><path d="M40 12v84" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M40 12v84" stroke="#ff8fab" stroke-width="12" stroke-linecap="round"/>`);

/* ───────────── 화면 아이콘 ───────────── */
const UI = {
  coin: `<circle cx="20" cy="20" r="15" fill="#ffd45e" ${S3}/><path d="M13 15l3.500 11L20 17l3.500 9L27 15M11 20h18" fill="none" stroke="#b5762a" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>`,
  shop: `<path d="M7 16h26v18H7Z" fill="#fffaf5" ${S3}/><path d="M5 8h30l2 9q-4 5-8.500 0-4 5-8.500 0-4.500 5-8.500 0-4.500 5-8.500 0Z" fill="#ff6f91" ${S3}/><rect x="16" y="23" width="8" height="11" fill="#ffd45e" ${S2}/>`,
  dress: `<path d="M20 15q0-3 3-4 3-2 1-5-3-3-7 0M20 15L5 27q-2 5 3 5h24q5 0 3-5Z" fill="none" ${S3}/>`,
  sound: `<path d="M6 15h7l9-8v26l-9-8H6Z" fill="#ffd45e" ${S3}/><path d="M28 14q4 6 0 12M32 10q7 10 0 20" fill="none" ${S3}/>`,
  mute: `<path d="M6 15h7l9-8v26l-9-8H6Z" fill="#d9cfd6" ${S3}/><path d="M28 15l8 10M36 15l-8 10" ${S3}/>`,
  heart: `<path d="M20 34C-4 19 5 4 14 6c5 1 6 7 6 7s1-6 6-7c9-2 18 13-6 28Z" fill="#ff5d7d" ${S3}/>`,
  star: `<path d="M20 4l5 10.500 11.500 1.500-8.500 8 2 11.500L20 30l-10 5.500 2-11.500-8.500-8L15 14.500Z" fill="#ffd45e" ${S3}/>`,
  staroff: `<path d="M20 4l5 10.500 11.500 1.500-8.500 8 2 11.500L20 30l-10 5.500 2-11.500-8.500-8L15 14.500Z" fill="#eadfe5" stroke="#cbb9c5" stroke-width="3" stroke-linejoin="round"/>`,
  paw: `<g fill="#ff9dba" ${S2}><ellipse cx="20" cy="26" rx="9" ry="8"/><circle cx="8" cy="18" r="4.500"/><circle cx="15" cy="10" r="4.500"/><circle cx="25" cy="10" r="4.500"/><circle cx="32" cy="18" r="4.500"/></g>`,
  clock: `<circle cx="20" cy="21" r="14" fill="#fffaf5" ${S3}/><path d="M20 13v8l6 4" fill="none" ${S3}/>`,
  bath: `<path d="M5 19h30q0 13-9 13H14Q5 32 5 19Z" fill="#8fd3e8" ${S3}/><path d="M11 32l-2 4M29 32l2 4" ${S3}/><g fill="#fff" ${S2}><circle cx="14" cy="14" r="5"/><circle cx="23" cy="11" r="6"/><circle cx="30" cy="16" r="4"/></g>`,
  check: `<path d="M8 21l8 8L32 11" fill="none" stroke="#3fae7f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  close: `<path d="M10 10l20 20M30 10L10 30" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  exit: `<path d="M6 6h18v28H6Z" fill="#ffd3de" ${S3}/><circle cx="18" cy="21" r="2" fill="${INK}"/><path d="M22 20h14M30 13l7 7-7 7" fill="none" ${S3}/>`,
  home: `<path d="M5 20L20 7l15 13M10 18v16h20V18" fill="#fffaf5" ${S3}/><path d="M17 34V24h6v10" ${S3} fill="#ff8fab"/>`,
};
export const icon = (n) => svg(40, 40, UI[n], 'ico');
export const sponge = () => svg(110, 90, `<rect x="8" y="26" width="94" height="52" rx="18" fill="#ffd45e" ${S}/><g fill="#e8ac34"><circle cx="32" cy="46" r="5"/><circle cx="56" cy="58" r="6"/><circle cx="80" cy="44" r="5"/></g><g fill="#fff" ${S3}><circle cx="30" cy="22" r="12"/><circle cx="54" cy="16" r="14"/><circle cx="78" cy="22" r="11"/></g>`);
export const shower = () => svg(110, 130, `<path d="M84 8q-34 2-34 36" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M84 8q-34 2-34 36" fill="none" stroke="#fffaf5" stroke-width="11" stroke-linecap="round"/><path d="M18 64q4-24 32-24t32 24Z" fill="#8fd3e8" ${S}/><g stroke="#5fb3ea" stroke-width="5" stroke-linecap="round" class="spray"><path d="M28 76l-6 18M42 78l-2 22M58 78l2 22M72 76l6 18"/></g>`);
export const towel = () => svg(110, 100, `<path d="M10 18q45-16 90 0l-6 66q-39 14-78 0Z" fill="#ffb3c6" ${S}/><path d="M13 34q42-14 84 0M16 70q39 13 78 0" stroke="#fff" stroke-width="7" fill="none"/>`);
export const oven = () => svg(420, 320, `<rect x="10" y="10" width="400" height="296" rx="34" fill="#8fdcc0" ${S}/><rect x="10" y="10" width="400" height="66" rx="30" fill="#bff0de" ${S}/><circle cx="60" cy="43" r="15" fill="#ffd45e" ${S}/><circle cx="106" cy="43" r="15" fill="#ff8fab" ${S}/><path d="M60 43v-9M106 43l7-6" ${S3}/><rect x="300" y="28" width="80" height="30" rx="10" fill="#5b3350"/><rect x="50" y="98" width="320" height="178" rx="24" fill="#6b3b3f" ${S}/><rect class="ovenglow" x="66" y="114" width="288" height="146" rx="14" fill="#ffb35c"/><path d="M66 240h288" ${S}/>`);
