/* Анкета для клиента: brief.html?l=язык#личная-ссылка. Без личной ссылки это пустой образец, ответы можно скопировать текстом */
import {connect} from './api.js?v=20261225-2';
import {LANGS, UI, tr, fresh, tidy, missing, toText, drawStep, shrink, h} from './brief.js?v=20261225-2';
const $ = id => document.getElementById(id), link = location.hash.slice(1), KEY = 'quest-brief-' + (link.slice(0, 10) || 'blank');
const T = {
  back: ['Назад', 'Back', 'Назад'], next: ['Дальше', 'Next', 'Далі'], send: ['Отправить', 'Send', 'Надіслати'], done: ['Получить ответы', 'Get my answers', 'Отримати відповіді'],
  need: ['Заполните отмеченные поля', 'Please fill in the marked fields', 'Заповніть позначені поля'], sending: ['Отправляю…', 'Sending…', 'Надсилаю…'], pic: ['Отправляю фото', 'Sending photo', 'Надсилаю фото'],
  net: ['Не получилось отправить. Проверьте интернет и нажмите ещё раз: ответы на месте.', 'Could not send. Check your connection and press again: your answers are safe.', 'Не вдалося надіслати. Перевірте інтернет і натисніть ще раз: відповіді на місці.'],
  ok: ['Спасибо, ответы отправлены', 'Thank you, your answers have been sent', 'Дякуємо, відповіді надіслано'], okp: ['Автор игры свяжется с вами, если понадобится что-то уточнить.', 'The author will contact you if anything needs clarifying.', 'Автор гри звʼяжеться з вами, якщо потрібно буде щось уточнити.'],
  sent: ['Ответы уже отправлены', 'Your answers have already been sent', 'Відповіді вже надіслано'], sentp: ['Если нужно что-то поправить, напишите автору игры: он откроет анкету снова.', 'To change something, write to the author: they can open the questionnaire again.', 'Якщо потрібно щось виправити, напишіть автору гри: він відкриє анкету знову.'],
  bad: ['Ссылка не работает', 'This link does not work', 'Посилання не працює'], badp: ['Возможно, она скопирована не целиком. Попросите автора игры прислать её ещё раз.', 'It may be incomplete. Ask the author to send it again.', 'Можливо, його скопійовано не повністю. Попросіть автора гри надіслати його ще раз.'],
  photo: ['Фотографии', 'Photos', 'Фотографії'], ph1: ['Если герой должен быть похож: лицо крупно при дневном свете и ещё одно фото в полный рост.', 'If the hero should look alike: a close-up of the face in daylight and one full-length photo.', 'Якщо герой має бути схожий: обличчя крупно при денному світлі та ще одне фото на повний зріст.'], ph2: ['Питомцы, любимые места, памятные вещи: всё, что может появиться в игре.', 'Pets, favourite places, keepsakes: anything that could appear in the game.', 'Улюбленці, улюблені місця, памʼятні речі: усе, що може зʼявитися у грі.'],
  keep: ['Фото не сохраняются при перезагрузке страницы, добавляйте их перед отправкой.', 'Photos are lost if you reload the page, so add them just before sending.', 'Фото не зберігаються після перезавантаження сторінки, додавайте їх перед надсиланням.'], addp: ['Добавить фото', 'Add photos', 'Додати фото'], rm: ['Убрать фото', 'Remove photo', 'Прибрати фото'], badf: ['Не получилось открыть, подойдут JPG и PNG:', 'Could not open, please use JPG or PNG:', 'Не вдалося відкрити, підійдуть JPG та PNG:'], max: ['Можно добавить до 30 фото.', 'You can add up to 30 photos.', 'Можна додати до 30 фото.'],
  agree: ['Люди на фото согласны, а для детей есть согласие родителей.', 'The people in the photos agree, and parents agree for children.', 'Люди на фото згодні, а для дітей є згода батьків.'], del: ['Прошу удалить фото после игры.', 'Please delete the photos after the game.', 'Прошу видалити фото після гри.'],
  use: ['Ответы и фото увидит только автор игры. По фотографиям рисуют портреты героев, для этого может использоваться сервис с искусственным интеллектом.', 'Only the author of the game will see your answers and photos. Hero portraits are drawn from the photos, possibly with an AI service.', 'Відповіді та фото побачить лише автор гри. За фотографіями малюють портрети героїв, для цього може використовуватися сервіс зі штучним інтелектом.'],
  copy: ['Скопируйте ответы и отправьте автору игры. Фото приложите к сообщению.', 'Copy your answers and send them to the author. Attach the photos to the message.', 'Скопіюйте відповіді та надішліть автору гри. Фото додайте до повідомлення.'], cp: ['Скопировать ответы', 'Copy answers', 'Скопіювати відповіді'], cpd: ['Скопировано', 'Copied', 'Скопійовано'],
};
let b = fresh(), pos = {step: 0, cur: 0}, miss = false, pics = [], db = null, busy = false, over = '';
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { b = tidy(d.b); pos.step = Math.min(4, Math.max(0, d.step | 0)) } } catch {}
const want = new URLSearchParams(location.search).get('l'); if (LANGS.some(l => l[0] === want)) b.lang = want;
const i = () => LANGS.findIndex(l => l[0] === b.lang), t = k => T[k][i()];
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({b, step: pos.step})) } catch {} };
const say = (s, cls = '') => { $('msg').textContent = s; $('msg').className = 'msg ' + cls };

function photos(p) {
  const key = p?.id || 'story', msg = h('div', {class: 'msg fa', role: 'status'}), grid = h('div', {class: 'phs'}), nameOf = n => (p ? p.name.trim() || tr(b.lang)('person') : tr(b.lang)('steps', 4)) + ' ' + n;
  const paint = () => grid.replaceChildren(...pics.filter(x => x.key === key).map(x => h('figure', {}, h('a', {}, h('img', {src: x.src, alt: x.label})), h('button', {type: 'button', class: 'x', 'aria-label': t('rm'), onclick: () => { pics = pics.filter(y => y !== x); paint() }}, '×'))));
  const file = h('input', {type: 'file', accept: 'image/*', multiple: true, 'aria-label': t('addp'), onchange: async () => {
    const bad = []; msg.textContent = '';
    for (const f of [...file.files]) {
      if (pics.length >= 30) { msg.textContent = t('max'); break }
      try { pics.push({key, src: await shrink(f), id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`, label: nameOf(pics.filter(x => x.key === key).length + 1)}) } catch { bad.push(f.name) }
    }
    file.value = ''; if (bad.length) msg.textContent = t('badf') + ' ' + bad.join(', '); paint();
  }});
  paint(); return h('div', {class: 'q'}, h('div', {class: 'lab'}, t('photo')), h('p', {class: 'hint'}, t(p ? 'ph1' : 'ph2') + ' ' + t('keep')), grid, file, msg);
}
const tick = (key, label) => h('label', {class: 'photo'}, h('input', {type: 'checkbox', checked: !!b[key], onchange: e => { if (e.target.checked) b[key] = true; else delete b[key]; keep() }}), label);
function finish(title, text, ...more) { over = [title, text, ...more]; draw(true) }
function draw(top) {
  const u = tr(b.lang); document.documentElement.lang = b.lang; document.title = $('name').textContent = u('title');
  $('langs').replaceChildren(...LANGS.map(([id, name]) => h('button', {type: 'button', class: 'pick', 'aria-pressed': String(b.lang === id), 'aria-label': name, title: name, disabled: busy, onclick: () => { b.lang = id; keep(); say(''); draw(); $('langs').querySelector('[aria-pressed=true]').focus() }}, {ru: 'Рус', en: 'Eng', uk: 'Укр'}[id])));
  $('steps').hidden = $('next').parentNode.hidden = !!over;
  if (over) { $('ttl').textContent = t(over[0]); $('sub').textContent = t(over[1]); $('brief').replaceChildren(); $('end').replaceChildren(...over.slice(2).map(f => f())) }
  else {
    $('steps').replaceChildren(...UI.steps.map((s, n) => h('button', {type: 'button', class: 'pick', 'aria-pressed': String(pos.step === n), disabled: busy, onclick: () => go(n)}, s[i()])));
    $('ttl').textContent = u('lead', pos.step); $('sub').textContent = u('sub', pos.step);
    drawStep($('brief'), b, pos, {lang: b.lang, miss, changed: () => { say(''); keep() }, extra: photos});
    $('end').replaceChildren(...pos.step === 4 ? [h('div', {class: 'grp'}, h('p', {}, t('use')), tick('consent', t('agree')), tick('del', t('del')))] : []);
    $('prev').textContent = t('back'); $('prev').hidden = !pos.step; $('next').textContent = t(pos.step < 4 ? 'next' : link ? 'send' : 'done'); $('next').disabled = $('prev').disabled = busy;
  }
  if (top) { scrollTo(0, 0); $('ttl').focus({preventScroll: true}) }
}
/* вперёд пускаем, когда заполнено обязательное на пройденных шагах */
function go(n) {
  const m = missing(b); say('');
  if (m && m.step < n) { miss = true; pos.step = m.step; pos.cur = m.cur ?? pos.cur; draw(true); say(t('need'), 'fa'); $('brief').querySelector('[aria-invalid], .fa')?.scrollIntoView({block: 'center'}); return false }
  miss = false; pos.step = Math.min(n, 4); keep(); draw(true); return true;
}
$('prev').addEventListener('click', () => { miss = false; pos.step--; keep(); say(''); draw(true) });
$('next').addEventListener('click', async () => {
  if (pos.step < 4) { go(pos.step + 1); return }
  if (busy || !go(5)) return;
  if (pics.length && !b.consent) { say(t('agree'), 'fa'); $('end').querySelector('input').focus(); return }
  if (!link) {
    finish('done', 'copy', () => { const out = h('textarea', {rows: 14, readonly: true, 'aria-label': t('done')}); out.value = toText(b); const c = h('button', {type: 'button', class: 'btn dark', onclick: async () => { try { await navigator.clipboard.writeText(out.value); c.textContent = t('cpd') } catch { out.select() } }}, t('cp')); return h('div', {class: 'grp'}, out, c, h('button', {type: 'button', class: 'btn', onclick: () => { over = ''; draw(true) }}, t('back'))) }); return;
  }
  busy = true; draw(); say(t('sending'));
  try {
    for (const [n, x] of pics.entries()) { if (x.sent) continue; say(`${t('pic')}: ${n + 1} / ${pics.length}`); await db.rpc('quest_brief_photo', {p_link: link, p_name: `${x.id}-${x.label}.jpg`.replace(/[\\/]/g, ' '), p_data: x.src.split(',')[1]}, 120000); x.sent = true }
    say(t('sending')); await db.rpc('quest_brief_send', {p_link: link, p_brief: b}, 30000);
    busy = false; say(''); finish('ok', 'okp');
  } catch (e) { busy = false; if (e.code === 'already_sent' || e.code === 'no_link') { say(''); e.code === 'no_link' ? finish('bad', 'badp') : finish('sent', 'sentp') } else { draw(); say(t('net'), 'fa') } }
});
addEventListener('beforeunload', e => { if (busy || pics.length && !over) e.preventDefault() });
draw();
if (link) (async () => {
  try { db = connect(window.QUEST); await db.rpc('quest_brief_open', {p_link: link}) } catch (e) { if (e.code === 'already_sent') finish('sent', 'sentp'); else if (e.code !== 'net') finish('bad', 'badp') }
})();
