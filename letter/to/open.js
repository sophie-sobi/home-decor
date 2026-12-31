{
const got = unpackLetter(location.hash.slice(1));
if (!got) { $('cover').hidden = true; $('lost').hidden = false; }
else {
  form = got.form; bg.talk = got.back; mode = 'talk';
  paint($('paper')); paint($('mini'));
  $('paper').setAttribute('aria-label', [form.name, form.t2, form.t3, form.t4, form.age + form.t5, form.t6, form.t7].join(' '));
  const name = form.name.trim(), w = word(name ? 'to. ' + name : '♡', 10, 14, GREEN);
  $('to').innerHTML = svgOf(w.items, 0, 0, Math.max(w.end + 12, 200), 150);
}
const back = got && got.back !== 'white' ? got.back : 'yellow';
$('back').innerHTML = svgOf(backdrop(back, 1240, 1754), 0, 0, 1240, 1754);
const t = word('편지가 도착했어요', 10, 14, GREEN);
$('title').insertAdjacentHTML('beforeend', svgOf(t.items, 0, 0, t.end + 12, 145));
stickers();
let busy = false;
$('env').onclick = () => {
  if (busy) return; busy = true;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.body.classList.add('open');
  setTimeout(() => { $('flapfront').style.visibility = 'hidden'; }, calm ? 0 : 250);
  setTimeout(() => { document.body.classList.add('done'); scrollTo(0, 0); $('png').focus({ preventScroll: true }); hearts(); }, calm ? 0 : 1500);
};
$('png').onclick = () => save('png');
$('close').onclick = () => $('dlg').close();
addEventListener('hashchange', () => location.reload());
}
