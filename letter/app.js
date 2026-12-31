{
const nm = $('name'), ag = $('age');

function draw() {
  form = { name: nm.value, age: ag.value };
  for (const k in BASE) form[k] = $(k).value;
  paint($('paper'));
  document.body.classList.toggle('plain', bg[mode] === 'white');
  $('msg').textContent = skipped ? '한글, 영어, 숫자와 ♡ 🍀 >ㅇ< 만 손글씨로 쓸 수 있어요.' : '';
  $('agey').textContent = (form.y1.trim() || '2027') + '년';   // 여러 명에게 보낼 때: 2027년에도 천년만년
  for (const b of $('ages').children) b.setAttribute('aria-pressed', b.textContent === ag.value.trim());
  $('ageown').setAttribute('aria-pressed', ![...$('ages').children].some(b => b.textContent === ag.value.trim()));
  $('unphoto').hidden = !photo;
  $('pick').textContent = photo ? '다른 사진으로' : '사진 붙이기';
  for (const b of $('modes').children) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  for (const b of $('bgs').children) b.setAttribute('aria-pressed', b.dataset.bg === bg[mode]);
  $('pdf').hidden = mode !== 'a4'; $('link').hidden = mode === 'a4';
  try { sessionStorage.setItem('letter-v2', JSON.stringify([nm.value, ag.value, Object.fromEntries(Object.keys(BASE).map(k => [k, $(k).value])), { mode, bg }])); } catch {}
}

{
  const a = word('마음 전하는', 10, 12, GREEN), b = word('왼손 편지', 10, 150, RED);
  const face = LETTER.stickers.heart[0][1], k = 1.05;
  $('title').insertAdjacentHTML('beforeend', svgOf([...a.items, ...b.items, { d: face.d, color: RED, m: [k, 0, 0, k, b.end + 34 - face.b[0] * k, 156 - face.b[1] * k] }], 0, 0, Math.max(a.end, b.end + 34 + (face.b[2] - face.b[0]) * k) + 14, 275));
}
stickers();

/* ---------- 입력 ---------- */
let field = null;
nm.oninput = ag.oninput = draw;
for (const k in BASE) { $(k).value = BASE[k]; $(k).oninput = draw; $(k).onfocus = () => { if (k[0] === 't') field = $(k); }; }
$('reset').onclick = () => { for (const k in BASE) $(k).value = BASE[k]; draw(); };
$('marks').onclick = e => {                   // 그림 넣기: 마지막으로 고르던 줄에
  if (!e.target.dataset.m) return;
  const f = field || $('t4'), p = f.selectionStart ?? f.value.length, m = e.target.dataset.m;
  f.value = (f.value.slice(0, p) + m + f.value.slice(f.selectionEnd ?? p)).slice(0, 22); f.focus(); f.setSelectionRange(p + m.length, p + m.length); draw();
};
$('ages').onclick = e => {
  if (e.target.id === 'ageown') { ag.value = ''; draw(); ag.focus(); return; }   // 직접 쓰기: 칸을 비우고 바로 입력
  if (e.target.tagName === 'BUTTON') { ag.value = e.target.textContent; draw(); } };
$('modes').onclick = e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.mode; draw(); } };
$('bgs').innerHTML = Object.keys(BG).map(id => `<button type="button" data-bg="${id}"><i>${id === 'photo' ? '<b>+</b>' : svgOf(backdrop(id, 372, 372), 0, 0, 372, 372)}</i>${BG[id].name}</button>`).join('');
let wantBack = false;                         // '내 사진' 배경은 사진이 없으면 먼저 고르게
$('bgs').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.bg === 'photo' && !photo) { wantBack = true; $('photo').click(); return; }
  bg[mode] = b.dataset.bg; draw();
};
$('photo').onchange = e => {
  const file = e.target.files[0]; if (!file) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    photo = { canvas: c, url: c.toDataURL('image/jpeg', .92), w: c.width, h: c.height };
    if (wantBack) bg[mode] = 'photo'; wantBack = false;
    URL.revokeObjectURL(url); draw();
  };
  img.onerror = () => { $('msg').textContent = '이 사진은 열 수 없어요. JPG나 PNG로 골라 주세요.'; };
  img.src = url; e.target.value = '';
};
$('unphoto').onclick = () => { photo = null; for (const k in bg) if (bg[k] === 'photo') bg[k] = k === 'a4' ? 'white' : 'yellow'; draw(); };
document.querySelector('.pick').addEventListener('click', e => { if (e.isTrusted) wantBack = false; });
$('pdf').onclick = () => save('pdf');
$('png').onclick = () => save('png');
$('close').onclick = () => $('dlg').close();

/* ---------- 봉투에 담아 링크로 보내기 ---------- */
$('link').onclick = () => {
  const url = new URL('to/', location.href.split(/[?#]/)[0]).href + '#' + packLetter();
  $('url').value = url; $('peek').href = url;
  $('who').textContent = form.name.trim() ? `'${form.name.trim()}'에게 보낼 편지예요` : '편지를 봉투에 담았어요';
  const back = photo && bg.talk === 'photo';
  $('photowhy').textContent = back ? '친구가 받는 봉투에는 사진 배경이 안 들어가고 노랑 체크로 바뀌어요. 사진까지 보내려면 이미지로 저장해서 카톡으로 보내주세요.' : '친구가 받는 봉투에는 글과 배경만 들어가요. 사진까지 보내려면 이미지로 저장해서 카톡으로 보내주세요.';
  $('what').textContent = (photo ? '사진만 빼고 그대로 가요.' : '지금 보이는 편지가 그대로 가요.') + ' 친구가 봉투를 누르면 펼쳐져요.';
  $('photostep').hidden = !photo; $('linkstep').hidden = !!photo;
  $('share').hidden = !navigator.share; $('copied').textContent = '';
  $('linkdlg').showModal();
};
$('share').onclick = async () => {
  try { await navigator.share({ text: '편지가 도착했어요 💌', url: $('url').value }); }
  catch (e) { if (e?.name !== 'AbortError') $('copied').textContent = '여기서는 바로 못 보내요. 링크를 복사해 주세요.'; }
};
$('copy').onclick = async () => {
  let ok = false;
  try { await navigator.clipboard.writeText($('url').value); ok = true; }
  catch { $('url').focus(); $('url').select(); try { ok = document.execCommand('copy'); } catch {} }
  $('copied').textContent = ok ? '복사했어요! 카톡에 붙여넣어 주세요.' : '위 링크를 길게 눌러 복사해 주세요.';
};
for (const b of document.querySelectorAll('.linkclose')) b.onclick = () => $('linkdlg').close();
$('nophoto').onclick = () => { $('photostep').hidden = true; $('linkstep').hidden = false; $('share').hidden ? $('copy').focus() : $('share').focus(); };
$('photosave').onclick = () => { $('linkdlg').close(); save('png'); };
try {
  const v = JSON.parse(sessionStorage.getItem('letter-v2'));   // 새로고침에만 남고, 새로 들어오면 소피부터
  if (v) { [nm.value, ag.value] = v; for (const k in v[2]) if (k in BASE) $(k).value = v[2][k]; $('more').open = Object.keys(BASE).some(k => $(k).value.trim() !== BASE[k]);
    if (v[3]) { if (v[3].mode === 'a4') mode = 'a4'; for (const k in bg) if (BG[v[3].bg?.[k]] && v[3].bg[k] !== 'photo') bg[k] = v[3].bg[k]; } } } catch {}
draw();
}
