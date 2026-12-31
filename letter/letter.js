// 편지 그리기: 만드는 페이지(index.html)와 받는 페이지(to/)가 같이 씀
const GREEN = '#147d69', RED = '#e6552d', W = 1240, H = 1754;
const $ = id => document.getElementById(id);
let form = { name: '', age: '' };            // 편지 내용 (BASE의 줄들도 여기에)
let photo = null, scene = [];
let mode = 'talk', PW = 1240, PH = 1550;      // 완성 크기: 카톡 4:5, 인쇄 A4
const bg = { talk: 'yellow', a4: 'white' };   // 용도마다 고른 배경

/* ---------- 획 → 경로 ---------- */
let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
const f = n => n.toFixed(1);
const line = pts => pts.map((p, i) => {
  if (!i) return `M${f(p[0])} ${f(p[1])}`;
  const a = pts[i - 1], dx = p[0] - a[0], dy = p[1] - a[1], k = rnd() * .05;   // 살짝 휜 선
  return `C${f(a[0] + dx / 3 - dy * k)} ${f(a[1] + dy / 3 + dx * k)} ${f(a[0] + dx * 2 / 3 - dy * k)} ${f(a[1] + dy * 2 / 3 + dx * k)} ${f(p[0])} ${f(p[1])}`;
}).join('');
const curve = (p, closed) => {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
};
function strokes(str, x0, y0, x1, y1) {
  const sx = (x1 - x0) / 100, sy = (y1 - y0) / 100;
  const P = (x, y) => [x0 + x * sx + rnd() * 3, y0 + y * sy + rnd() * 3];
  return str.split(';').map(s => {
    if (s[0] === 'o') {
      const [, cx, cy, rx, ry] = s.split(' ').map(Number);
      return curve([0, 1, 2, 3, 4, 5].map(i => { const t = i * Math.PI / 3 - 1.8; return P(cx + rx * Math.cos(t), cy + ry * Math.sin(t)); }), true);
    }
    const smooth = s[0] === '~', pts = s.replace('~', '').split(' ').map(q => P(...q.split(',').map(Number)));
    return smooth ? curve(pts) : line(pts);
  }).join('');
}
const pick = list => list[Math.floor((rnd() + .5) * list.length) % list.length];
function jamo(j, x0, y0, x1, y1, tail) {      // 친구가 쓴 획이 있으면 그걸로, 없으면 비슷하게 그린 획으로
  const two = !JAMO[j] && PAIR[j] || (j.length > 1 && j);
  if (two) {
    const w = (x1 - x0) * .45;
    return jamo(two[0], x0, y0 + 2, x0 + w, y1, tail) + jamo(two[1], x1 - w, y0 - 2, x1, y1, tail);
  }
  if (j === 'ㅇ' && !tail) x1 -= 7;            // 모음에 붙어 '마'처럼 보이지 않게
  const own = tail && LETTER.jamo[j + '받침'] || LETTER.jamo[j];
  return strokes(own ? pick(own) : JAMO[j], x0, y0, x1, y1);
}
function hangul(code) {
  const c = CHO[code / 588 | 0], v = JUNG[(code % 588) / 28 | 0], e = JONG[code % 28];
  const wide = 'ㅗㅛㅜㅠㅡ'.includes(v), mix = MIX[v], r = n => rnd() * n;
  const low = e === 'ㄴ' ? 26 : 38;           // 받침 ㄴ은 납작하게
  // ㅚ·ㅟ·ㅢ의 ㅣ는 곧게 (넓은 칸에 맞추면 많이 기울어짐)
  const side = (x0, x1, y1) => mix[1] === 'ㅣ' ? strokes('~46,0 52,34 48,68 54,100', x0 + 10, r(8), x0 + 17, y1) : jamo(mix[1], x0, r(8), x1, y1);
  let d;
  if (v === 'ㅛ') d = e ? jamo(c, 26 + r(6), 0, 76 + r(6), 28) + jamo(v, 2, 38, 98, 70) + jamo(e, 26 + r(12), 82, 78 + r(12), 82 + low, 1)
                       : jamo(c, 24 + r(6), 0, 76 + r(6), 40) + jamo(v, 2, 54, 98, 104);
  else if (wide) d = e ? jamo(c, 24 + r(8), 0, 78 + r(8), 34) + jamo(v, 2, 42, 98, 66) + jamo(e, 26 + r(12), 78, 78 + r(12), 78 + low, 1)
                  : jamo(c, 20 + r(8), 0, 80 + r(8), 47) + jamo(v, 2, 56, 98, 100);
  else if (mix) d = e ? jamo(c, 8, 2 + r(6), 56, 33) + jamo(mix[0], 0, 41, 64, 63) + side(74, 104, 70) + jamo(e, 30 + r(10), 80, 88 + r(10), 80 + low, 1)
                      : jamo(c, 6, 5 + r(8), 56, 46) + jamo(mix[0], 0, 55, 64, 88) + side(76, 106, 104);
  else {
    const i = v === 'ㅣ', g = (PAIR[c] ? 20 : 0) + ('ㅓㅕㅔㅖ'.includes(v) ? 8 : 0);     // 쌍자음과 왼쪽으로 뻗는 모음은 자리를 넓게
    const cw = PAIR[c] ? 20 : 0;                   // 서·저가 시·지처럼 붙어 보이지 않게 자음은 그대로
    const L = (i ? 66 : 57) + g, R = (i ? 76 : 'ㅐㅒㅔㅖ'.includes(v) ? 104 : 95) + g;
    d = e ? jamo(c, 2, 8 + r(10), 46 + cw, 54 + r(6)) + jamo(v, L, r(8), R, 68) + jamo(e, 28 + g / 2 + r(14), 76, 82 + g / 2 + r(14), 76 + low, 1)
          : jamo(c, 0, 17 + r(14), 47 + cw, 80 + r(12)) + jamo(v, L, r(10), R, 102 + r(8));
    if (g) return { d, w: (i ? (e ? 88 : 78) : 'ㅐㅒㅔㅖ'.includes(v) ? 106 : 98) + g };
  }
  return { d, w: v === 'ㅣ' ? (e ? 88 : 78) : mix ? 108 : 'ㅐㅒㅔㅖ'.includes(v) ? 106 : 98 };
}

/* ---------- 글자 줄 만들기 ---------- */
let skipped = false;
const HEART = LETTER.stickers.heart[0][1], FACE = LETTER.stickers.face;
const WHOLE = { ...LETTER.phrases, '♡': { ...HEART, top: 1170 }, '>ㅇ<': { top: 1350, b: [961, 1347, 1068, 1469] } };
const KEYS = Object.keys(WHOLE).sort((a, b) => b.length - a.length);
const clean = t => t.replace(/[♥❤💚💛🧡💕💖💗]/gu, '♡').replace(/\uFE0F/g, '').replace(/>[ㅇoO]</g, '>ㅇ<').replace(/[’‘]/g, "'").replace(/…/g, '...').trim();
function word(text, x, y, color, tiny) {            // y = 글자 윗선
  const items = [], start = x; let i = 0;
  text = clean(text);
  while (text) {
    i++;
    const key = !tiny && KEYS.find(k => text.startsWith(k));
    if (key) {                                // 편지에 있던 낱말·그림은 통째로 원래 글씨
      const g = WHOLE[key], k = Math.min(1, 145 / (g.b[3] - g.b[1])), m = [k, 0, 0, k, x - g.b[0] * k, y - g.top * k];
      if (key === '>ㅇ<') for (const [c, p] of FACE) items.push({ d: p.d, color: c === 'red' ? RED : GREEN, m });
      else items.push({ d: g.d, color: key === '♡' ? RED : key === '🍀' ? GREEN : color, m });
      x += (g.b[2] - g.b[0]) * k + 18; text = text.slice(key.length); continue;
    }
    const ch = [...text][0]; text = text.slice(ch.length);
    if (ch === ' ') { x += 40; continue; }
    seed = ch.codePointAt(0) * 131 + i * 977 + Math.round(y) * 13; rnd(); rnd();
    const wob = rnd() * 15, g = LETTER.glyphs[ch], code = ch.charCodeAt(0) - 0xAC00;
    if (g && !tiny) {                         // 한 글자도 있으면 원래 글씨 그대로
      const [a, b, c, e] = g.b, h = e - b, k = Math.min(1.12, /\d/.test(ch) ? 90 / h : 108 / h);
      items.push({ d: g.d, color, m: [k, 0, 0, k, x - a * k, y + 4 + wob - b * k] });
      x += (c - a) * k + 16; continue;
    }
    let o, k = .9 + rnd() * .1, dy = 4;
    if (code >= 0 && code < 11172) o = hangul(code);
    else if (LETTER.latin[ch]) { const [w, s] = LETTER.latin[ch]; o = { d: strokes(pick(s), 0, 0, 100, 100), w }; }
    else if (LATIN[ch]) { const [w, s] = LATIN[ch]; o = { d: strokes(s, 0, 0, 100, 100), w }; }
    else if (JAMO[ch] || PAIR[ch]) { o = { d: jamo(ch, 0, 0, 100, 100), w: 100 }; k = .55; dy = 34; }   // ㅋㅋ, ㅠㅠ
    else { skipped = true; continue; }
    const t = (rnd() - .12) * .13, c = Math.cos(t), s = Math.sin(t);   // 삐뚤빼뚤 기울기
    items.push({ d: o.d, color, pen: (color === RED ? 11 : 12.5) / k, m: [k * c, k * s, -k * s, k * c, x + 6, y + dy + wob - s * 40] });
    x += o.w * k + 20;
  }
  return { items, end: x - 16, w: Math.max(0, x - 16 - start) };
}
const mul = (a, b) => [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];
const put = (items, m) => items.map(o => ({ ...o, m: mul(m, o.m || [1,0,0,1,0,0]) }));
function bold(items, k) {                      // 줄을 줄여도 선 굵기는 다른 줄과 같게
  const f = Math.min(1 / k, 1.45);
  return f <= 1 ? items : items.map(o => o.thin || o.img ? o : o.pen ? { ...o, pen: o.pen * f } : { ...o, fat: 12.5 * (f - 1) / (o.m ? Math.hypot(o.m[0], o.m[1]) : 1) });
}
function fit(items, right, x0, y0) {          // 줄이 길면 왼쪽 기준으로 줄이기
  const k = Math.min(1, (1150 - x0) / (right - x0));
  return put(bold(items, k), [k, 0, 0, k, x0 * (1 - k), y0 * (1 - k)]);
}

const BASE = { y1: '2027', y2: '2026', call: '', t2: '올해 수고 많았어', t3: '우리 항상 건강하고,', t4: '행복하쟈 🍀', t5: '에도 천년만년', t6: '♡Forever♡', t7: '완조니 알라뷰 >ㅇ<' };
const val = id => form[id].trim(), kept = id => val(id) === BASE[id];
const at = (p, color, dx = 0) => ({ d: p.d, color, m: [1, 0, 0, 1, dx, 0] });
function whole(id, y, color) {                // 한 줄 전체: 안 바꿨으면 원본, 바꿨으면 새로 쓰기
  const L = LETTER.lines, o = L[id.replace('t', 'l')];
  if (kept(id)) return id === 't7' ? [at(o, GREEN), at(L.blush, RED)] : [at(o, color)];
  const w = word(val(id), 0, y, color), k = Math.min(1, 1040 / (w.w || 1)), mid = (o.b[0] + o.b[2]) / 2;
  const x = Math.max(105, Math.min(mid - w.w * k / 2, 1145 - w.w * k));
  return put(bold(w.items, k), [k, 0, 0, k, x, (y + 50) * (1 - k)]);
}
function build() {
  const O = LETTER.original, L = LETTER.lines, name = form.name.trim(), age = form.age.trim().replace(/^(\d{1,3})$/, '$1살');   // 숫자만 쓰면 '살' 붙이기
  skipped = false;
  // 1줄: to. 2027 이름
  let s = [at(L.to, GREEN)], x = 687;
  if (kept('y1')) s.push(at(L.year, GREEN));
  else { const w = word(val('y1'), 366, 110, GREEN); s.push(...w.items); x = val('y1') ? Math.max(560, w.end + 60) : 390; }
  if (name === '소희') s.push(at(O.name1, GREEN, x - 687));
  else { const w = word(name, x, 128, GREEN); s.push(...fit(w.items, w.end, x, 180)); }
  // 2줄: 이름아/야 (2026) 올해 수고 많았어
  let row = [], end = O.name2.b[2], shift = 0;
  if (name === '소희') row.push(at(O.name2, GREEN));
  else if (name) { const w = word(name, 105, 366, GREEN); row.push(...w.items); end = w.end; }
  const last = name.charCodeAt(name.length - 1) - 0xAC00, call = val('call') || (/^우리$|..네$|(님|쌤|엄마|아빠|할머니|할아버지|할미|할비|이모|고모|삼촌|이모부|고모부|숙모|선배|교수|사장|대표|부장|차장|과장|대리|팀장|모두|모두들|다들|여러분|분들|가족|식구들|부부|팀|에게|께)$/.test(name) ? ',' : last >= 0 && last < 11172 && last % 28 ? '아' : '야');
  if (call === '야') { const dx = end - O.name2.b[2]; row.push(at(O.call, GREEN, dx)); end = O.call.b[2] + dx; }
  else { const w = word(call, end + 14, 366, GREEN); row.push(...w.items); end = w.end; }
  shift = end - O.call.b[2] + 4;
  if (val('y2')) {
    row.push(at(L.caret, GREEN, shift));
    if (kept('y2')) row.push({ ...at(L.small, GREEN, shift), thin: 1 });
    else { const k = .42, w = word(val('y2'), 0, 0, GREEN, true); row.push(...put(w.items.map(o => ({ ...o, pen: o.pen * 1.75 })), [k, 0, 0, k, 466 + shift, 294])); }
  } else shift -= 40;
  if (kept('t2')) { row.push(at(L.l2, GREEN, shift)); end = L.l2.b[2] + shift; }
  else { const w = word(val('t2'), 540 + shift, 372, GREEN); row.push(...w.items); end = Math.max(w.end, 480 + shift); }
  if (shift < 0) { row = put(row, [1, 0, 0, 1, -shift / 2, 0]); end -= shift / 2; }
  s.push(...fit(row, end, 105, 420));
  s.push(...whole('t3', 582, GREEN), ...whole('t4', 780, GREEN));
  // 5줄: 나이 + 에도 천년만년
  if (age === '30대') { row = [at(O.age, RED)]; shift = 0; }
  else if (!age) { row = []; shift = -260; }
  else { const w = word(age, 132, 1022, RED); row = w.items; shift = Math.max(w.end - O.age.b[2], -90); }
  if (kept('t5')) { row.push(at(L.l5, GREEN, shift)); end = L.l5.b[2] + shift; }
  else { const w = word(val('t5'), 408 + shift, 1022, GREEN); row.push(...w.items); end = w.end; }
  if (shift < 0) { row = put(row, [1, 0, 0, 1, -shift / 2, 0]); end -= shift / 2; }
  s.push(...fit(row, end, 120, 1070));
  s.push(...whole('t6', 1182, RED), ...whole('t7', 1376, GREEN));
  // 사진이 있으면 글씨를 위로 모으고 아래에 붙이기 (사진을 배경으로 쓸 때는 빼고)
  const back = bg[mode], attach = photo && back !== 'photo';
  if (attach) {
    s = put(s, [.72, 0, 0, .72, 172, -5]);
    const k = Math.min(860 / photo.w, 540 / photo.h), w = photo.w * k, h = photo.h * k, x = (W - w) / 2, y = 1130 + (540 - h) / 2;
    s.push({ img: photo, x, y, w, h });
    seed = 77;
    s.push({ d: line([[x - 6, y - 4], [x + w + 5, y - 7], [x + w + 7, y + h + 5], [x - 4, y + h + 7], [x - 6, y - 4]]), color: RED, pen: 12 });
  }
  // 편지지를 배경 위에 올리기
  [PW, PH] = mode === 'talk' ? [1240, 1550] : [W, H];
  const ph = attach || mode === 'a4' ? H : 1590;  // 카톡용은 아래 빈 곳을 잘라냄
  if (back === 'white') {
    const k = Math.min(1, PH / ph);
    scene = [{ d: rect(0, 0, PW, PH), color: '#ffffff' }, ...put(s, [k, 0, 0, k, (PW - W * k) / 2, (PH - ph * k) / 2])];
    return;
  }
  const k = Math.min((PW - 150) / W, (PH - 150) / ph), t = -.014, c = Math.cos(t) * k, q = Math.sin(t) * k;
  const m = [c, q, -q, c, PW / 2 - c * W / 2 + q * ph / 2, PH / 2 - q * W / 2 - c * ph / 2];
  const st = (name, x, y, z, turn) => {           // 모서리 스티커
    const parts = LETTER.stickers[name], B = parts.map(p => p[1].b), lo = n => Math.min(...B.map(b => b[n])), hi = n => Math.max(...B.map(b => b[n]));
    const cx = (lo(0) + hi(2)) / 2, cy = (lo(1) + hi(3)) / 2, C = Math.cos(turn) * z, S = Math.sin(turn) * z;
    return [{ d: circle(x + 5, y + 8, 82), color: BG[back].shade }, { d: circle(x, y, 82), color: '#ffffff' },
      ...parts.map(([col, p]) => ({ d: p.d, color: col === 'red' ? RED : GREEN, m: [C, S, -S, C, x - C * cx + S * cy, y - S * cx - C * cy] }))];
  };
  scene = [...backdrop(back, PW, PH), ...put([
    { d: rect(16, 20, W, ph), color: BG[back].shade }, { d: rect(0, 0, W, ph), color: '#ffffff' }, ...s,
    ...[0, 1, 2, 3, 4].flatMap(i => [{ d: rect(W / 2 - 125 + i * 50, -34, 25, 68), color: (BG[back].tape || ['#8fd3bb'])[0] }, { d: rect(W / 2 - 100 + i * 50, -34, 25, 68), color: (BG[back].tape || [0, '#b9e6d5'])[1] }]),
    ...st('clover', W - 34, 26, .95, .15), ...st('face', 40, ph - 30, 1.05, -.12)], m)];
}

/* ---------- 배경 ---------- */
const rect = (x, y, w, h) => `M${f(x)} ${f(y)}L${f(x + w)} ${f(y)}L${f(x + w)} ${f(y + h)}L${f(x)} ${f(y + h)}Z`;
const circle = (x, y, r) => { const k = r * .5523; return `M${f(x - r)} ${f(y)}C${f(x - r)} ${f(y - k)} ${f(x - k)} ${f(y - r)} ${f(x)} ${f(y - r)}C${f(x + k)} ${f(y - r)} ${f(x + r)} ${f(y - k)} ${f(x + r)} ${f(y)}C${f(x + r)} ${f(y + k)} ${f(x + k)} ${f(y + r)} ${f(x)} ${f(y + r)}C${f(x - k)} ${f(y + r)} ${f(x - r)} ${f(y + k)} ${f(x - r)} ${f(y)}Z`; };
const star = (x, y, r) => `M${f(x)} ${f(y - r)}C${f(x + r * .12)} ${f(y - r * .3)} ${f(x + r * .3)} ${f(y - r * .12)} ${f(x + r)} ${f(y)}C${f(x + r * .3)} ${f(y + r * .12)} ${f(x + r * .12)} ${f(y + r * .3)} ${f(x)} ${f(y + r)}C${f(x - r * .12)} ${f(y + r * .3)} ${f(x - r * .3)} ${f(y + r * .12)} ${f(x - r)} ${f(y)}C${f(x - r * .3)} ${f(y - r * .12)} ${f(x - r * .12)} ${f(y - r * .3)} ${f(x)} ${f(y - r)}Z`;
const BG = {
  yellow: { name: '노랑 체크', check: ['#fffbe6', '#fff0b3', '#ffe288'], shade: '#d9bd62' },
  sky: { name: '하늘 체크', check: ['#f3faff', '#cfe8fa', '#a9d5f3'], shade: '#7fb0d1' },
  heart: { name: '하트', base: '#ffe4db', mark: 'heart', ink: '#f79c80', shade: '#dfae9d' },
  clover: { name: '클로버', base: '#dcf3e6', mark: 'clover', ink: '#6dbd9f', shade: '#9ecab4', tape: ['#ffa98c', '#ffd0be'] },
  night: { name: '연말 밤', base: '#123f4a', shade: '#0a2830' },
  photo: { name: '내 사진', shade: '#3b3b3b' },
  white: { name: '흰색', shade: '#dddddd' }
};
let cover = null;
function backdrop(id, w, h) {
  const b = BG[id], out = [];
  if (id === 'photo') {                         // 사진을 화면 비율에 맞춰 가운데로 자르기
    if (!cover || cover.of !== photo || cover.h !== h) {
      const c = document.createElement('canvas'), k = Math.max(w / photo.w, h / photo.h); c.width = w; c.height = h;
      c.getContext('2d').drawImage(photo.canvas, (w - photo.w * k) / 2, (h - photo.h * k) / 2, photo.w * k, photo.h * k);
      cover = { of: photo, canvas: c, url: c.toDataURL('image/jpeg', .9), w, h };
    }
    return [{ img: cover, x: 0, y: 0, w, h }];
  }
  if (b.check) {
    const s = 62; let v = '', z = '', x2 = '';
    for (let x = 0; x < w; x += s * 2) v += rect(x, 0, Math.min(s, w - x), h);
    for (let y = 0; y < h; y += s * 2) z += rect(0, y, w, Math.min(s, h - y));
    for (let x = 0; x < w; x += s * 2) for (let y = 0; y < h; y += s * 2) x2 += rect(x, y, Math.min(s, w - x), Math.min(s, h - y));
    return [{ d: rect(0, 0, w, h), color: b.check[0] }, { d: v, color: b.check[1] }, { d: z, color: b.check[1] }, { d: x2, color: b.check[2] }];
  }
  out.push({ d: rect(0, 0, w, h), color: b.base || '#ffffff' });
  seed = 4242;
  if (b.mark) {                                 // 친구가 그린 하트·클로버를 뿌리기
    const p = LETTER.stickers[b.mark][0][1], cx = (p.b[0] + p.b[2]) / 2, cy = (p.b[1] + p.b[3]) / 2;
    for (let y = 40, n = 0; y < h + 40; y += 118, n++) for (let x = n % 2 ? 98 : 30; x < w + 60; x += 137) {
      const t = rnd() * .9, k = .62 + rnd() * .16, C = Math.cos(t) * k, S = Math.sin(t) * k;
      out.push({ d: p.d, color: b.ink, m: [C, S, -S, C, x - C * cx + S * cy, y - S * cx - C * cy] });
    }
  }
  if (id === 'night') {
    let snow = '', st = '';
    for (let y = 34, n = 0; y < h; y += 74, n++) for (let x = n % 2 ? 70 : 24; x < w; x += 92) {
      const px = x + rnd() * 34, py = y + rnd() * 34;
      if (rnd() > .22) st += star(px, py, 20 + rnd() * 16); else snow += circle(px, py, 6 + rnd() * 5);
    }
    out.push({ d: snow, color: '#e8f4f2' }, { d: st, color: '#ffd96a' });
  }
  return out;
}

function paint(svg) {
  build();
  const NS = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', `0 0 ${PW} ${PH}`); document.body.style.setProperty('--ar', PW / PH);
  svg.replaceChildren(...scene.map(o => {
    const e = document.createElementNS(NS, o.img ? 'image' : 'path');
    const set = a => { for (const k in a) e.setAttribute(k, a[k]); };
    if (o.img) set({ href: o.img.url, x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: 'none', transform: `matrix(${(o.m || [1,0,0,1,0,0]).join(' ')})` });
    else {
      set({ d: o.d, transform: `matrix(${(o.m || [1,0,0,1,0,0]).join(' ')})` });
      set(o.pen ? { fill: 'none', stroke: o.color, 'stroke-width': o.pen, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } : { fill: o.color, 'fill-rule': 'evenodd', ...(o.fat && { stroke: o.color, 'stroke-width': o.fat, 'stroke-linejoin': 'round' }) });
    }
    return e;
  }));
}

/* ---------- 저장 ---------- */
function toPNG() {
  const c = document.createElement('canvas'), k = mode === 'a4' ? 2 : 1.5; c.width = PW * k; c.height = PH * k;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.lineCap = g.lineJoin = 'round';
  for (const o of scene) {
    g.setTransform(k, 0, 0, k, 0, 0);
    if (o.m) g.transform(...o.m);
    if (o.img) { g.drawImage(o.img.canvas, o.x, o.y, o.w, o.h); continue; }
    const p = new Path2D(o.d);
    if (o.pen) { g.strokeStyle = o.color; g.lineWidth = o.pen; g.stroke(p); } else { g.fillStyle = o.color; g.fill(p, 'evenodd'); if (o.fat) { g.strokeStyle = o.color; g.lineWidth = o.fat; g.stroke(p); } }
  }
  return new Promise(r => c.toBlob(r, 'image/png'));
}
function toPDF() {                            // 글씨는 벡터로 들어가서 크게 뽑아도 선명함
  const k = 595.276 / W, PT = 841.89, pic = scene.find(o => o.img)?.img, n = x => +x.toFixed(4);
  const rgb = h => [1, 3, 5].map(i => n(parseInt(h.substr(i, 2), 16) / 255)).join(' ');
  let s = `${n(k)} 0 0 ${n(-k)} 0 ${PT} cm 1 J 1 j\n`;
  for (const o of scene) {
    s += 'q ';
    if (o.m) s += o.m.map(n).join(' ') + ' cm ';
    if (o.img) { s += `${n(o.w)} 0 0 ${n(-o.h)} ${n(o.x)} ${n(o.y + o.h)} cm /P Do Q\n`; continue; }
    s += o.pen ? `${rgb(o.color)} RG ${n(o.pen)} w ` : `${rgb(o.color)} rg ` + (o.fat ? `${rgb(o.color)} RG ${n(o.fat)} w ` : '');
    s += o.d.replace(/([MLCZ])([^MLCZ]*)/g, (_, c, a) => a.trim() + ' ' + { M: 'm', L: 'l', C: 'c', Z: 'h' }[c] + ' ');
    s += (o.pen ? 'S' : o.fat ? 'B*' : 'f*') + ' Q\n';
  }
  const objs = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.276 ${PT}]/Contents 4 0 R/Resources<<${pic ? '/XObject<</P 5 0 R>>' : ''}>>>>`,
    `<</Length ${s.length}>>\nstream\n${s}\nendstream`];
  if (pic) {
    const j = atob(pic.url.split(',')[1]);
    objs.push(`<</Type/XObject/Subtype/Image/Width ${pic.w}/Height ${pic.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n${j}\nendstream`);
  }
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new Blob([Uint8Array.from(out, c => c.charCodeAt(0))], { type: 'application/pdf' });
}
const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\//i.test(navigator.userAgent);
async function save(kind) {
  hearts();
  const blob = kind === 'pdf' ? toPDF() : await toPNG(), filename = `손편지.${kind}`;
  try {
    if (window.claude?.use) {
      const d = await window.claude.use('downloads');
      if (d) { await d.save({ filename, data: blob }); return; }
    }
    if (inApp) {                              // 카톡·인스타 안에서는 다운로드가 막혀 있음
      if (kind === 'pdf') { $('msg').textContent = 'PDF는 Safari나 Chrome에서 이 페이지를 열어 저장해 주세요.'; return; }
      $('big').src = URL.createObjectURL(blob); $('dlg').showModal(); return;
    }
    const file = new File([blob], filename, { type: blob.type });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch (e) { if (e?.name !== 'AbortError') $('msg').textContent = '저장하지 못했어요. 다시 눌러 주세요.'; }
}

/* ---------- 스티커와 하트 ---------- */
const svgOf = (items, x, y, w, h) => `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">` + items.map(o =>
  `<path d="${o.d}" transform="matrix(${(o.m || [1,0,0,1,0,0]).join(' ')})" ` + (o.pen ? `fill="none" stroke="${o.color}" stroke-width="${o.pen}" stroke-linecap="round" stroke-linejoin="round"/>` : `fill="${o.color}" fill-rule="evenodd"/>`)).join('') + '</svg>';
const sticker = id => {
  const parts = LETTER.stickers[id], B = parts.map(p => p[1].b), m = (i, fn) => fn(...B.map(q => q[i]));
  const x = m(0, Math.min) - 6, y = m(1, Math.min) - 6;
  return svgOf(parts.map(([c, p]) => ({ d: p.d, color: c === 'red' ? RED : GREEN })), x, y, m(2, Math.max) + 6 - x, m(3, Math.max) + 6 - y);
};
const stickers = () => { for (const e of document.querySelectorAll('[data-sticker]')) e.innerHTML = sticker(e.dataset.sticker); };
function hearts() {                           // 저장할 때 하트 뿅
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 9; i++) {
    const h = document.createElement('i'); h.className = 'pop'; h.innerHTML = sticker('heart');
    h.style.cssText = `left:${8 + i * 10}%;--d:${(i * 37 % 50) / 100}s;--r:${i * 53 % 50 - 25}deg;width:${26 + i * 17 % 22}px`;
    document.body.append(h); setTimeout(() => h.remove(), 2600);
  }
}

/* ---------- 편지 링크: 내용은 주소의 # 뒤에만 담김 (서버로 안 감) ---------- */
function packLetter() {
  const o = { n: form.name.trim(), a: form.age.trim(), b: bg.talk === 'photo' ? 'yellow' : bg.talk };
  for (const k in BASE) if (form[k].trim() !== BASE[k]) o[k] = form[k].trim();
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unpackLetter(code) {
  try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    const s = (v, n, d) => typeof v === 'string' ? v.slice(0, n) : d;
    const out = { name: s(o.n, 8, ''), age: s(o.a, 5, '') };
    for (const k in BASE) out[k] = s(o[k], 22, BASE[k]);
    return { form: out, back: Object.hasOwn(BG, o.b) && o.b !== 'photo' ? o.b : 'yellow' };
  } catch { return null; }
}
