/* Страница автора: список игр, анкеты, файлы и пароли. Ключ автора проверяет база */
import {connect} from './api.js?v=20261224-3';
import {build, readReply, isRussian} from './prompts.js?v=20261224-3';
const $ = id => document.getElementById(id);
const ERR = {bad_author_key: 'Ключ автора не подошёл', bad_game_id: 'Имя для ссылки: от 2 знаков, только латинские буквы, цифры и дефис', need_passwords: 'Для новой игры нужны оба пароля', need_pack: 'Игры с таким именем ещё нет: выбери файл игры', short_password: 'Пароль слишком короткий, нужно хотя бы 8 знаков', same_password: 'Пароли игроков и ведущего должны быть разными', bad_pack: 'Это не похоже на файл игры', too_long: 'Слишком длинное название или анкета', latin_password: 'Пароли только на английском: латинские буквы, цифры и дефис', net: 'Нет связи с Supabase. Проверь интернет и адрес в config.js'};
const text = e => ERR[e.code] || (/schema cache|quest_/.test(e.message) ? 'База ещё не настроена: сначала запусти установку в Supabase' : 'Не получилось: ' + e.message);
const say = (id, t, ok) => { $(id).textContent = t; $(id).className = 'msg ' + (ok === true ? 'ok' : ok === false ? 'fa' : '') };
let db, pack = null, games = [], cur = null, dirty = false, added = [], removed = [], seen = false, only = 'all';
const author = (fn, args, ms) => db.rpc('quest_author_' + fn, {p_key: $('key').value.trim(), ...args}, ms);

try { db = connect(window.QUEST) } catch (e) {
  $('stop').hidden = false; $('auth').hidden = true;
  $('stop').textContent = e.message === 'secret_key' ? 'В config.js вставлен секретный ключ. Он уже виден всем: в Supabase удали его и создай новый, а в config.js вставь Publishable key.' : 'Сначала впиши в config.js адрес и публичный ключ Supabase.';
}

const WORDS = 'amber apple arrow autumn badge bagel banjo basil beach beaver berry birch biscuit blanket bloom bottle breeze bridge brook bubble bucket button cabin cactus camel candle canoe carrot castle cedar cello cherry circus cloud clover cocoa comet cookie copper coral cotton cricket crystal cupcake daisy dolphin domino donkey drum eagle echo ember falcon feather fern fiddle firefly flute forest fossil fountain fox galaxy garden ginger glacier globe guitar hammer harbor hazel hedgehog helmet honey igloo island ivory jacket jasmine jelly jungle kayak kettle kitten koala ladder lagoon lantern lemon lighthouse lilac lizard llama magnet mango maple marble meadow melon mirror mitten monkey muffin nectar noodle nutmeg oasis ocean olive orbit orchid otter owl paddle panda paper parrot peach pebble pencil penguin pepper piano pickle pillow planet pocket pony popcorn potato puddle pumpkin puzzle quilt rabbit raccoon radio rainbow raven ribbon river robin rocket saddle sailor scarf seashell shadow silver sketch snail sparrow spoon squirrel sunset swan teapot thunder tiger toffee tulip tunnel turtle umbrella valley vanilla velvet violet waffle walnut whale whistle willow window yogurt zebra'.split(' ');
const rnd = n => { const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n };
const invent = () => [WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], 10 + rnd(90)].join('-');
document.querySelectorAll('[data-gen]').forEach(b => b.addEventListener('click', () => { $(b.dataset.gen).value = invent(); dirty = true; say('mGo', '') }));

const el = (tag, cls, text, on) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (on) { e.type = 'button'; e.addEventListener('click', on) } return e };
const icon = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + name); s.setAttribute('aria-hidden', 'true'); s.append(u); return s };
/* кнопка со значком; без подписи остаётся круглой, подпись уходит в aria-label */
function button(cls, name, label, on, bare) { const b = el('button', 'btn ' + cls, '', on); b.append(icon(name)); if (bare) b.setAttribute('aria-label', b.title = label); else b.append(el('span', '', label)); return b }
async function copy(btn, value) {
  try { await navigator.clipboard.writeText(value) } catch { const t = document.createElement('textarea'); t.value = value; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); btn.focus() }
  const use = btn.querySelector('use'), t = btn.querySelector('span'); btn.was ??= t?.textContent;
  use.setAttribute('href', '#i-check'); if (t) t.textContent = 'Скопировано';
  clearTimeout(btn.timer); btn.timer = setTimeout(() => { use.setAttribute('href', '#i-copy'); if (t) t.textContent = btn.was }, 1800);
}
const link = id => new URL('./?g=' + id, location.href).href;

const row = (name, body, ...acts) => { const r = el('div', 'row', ''), a = el('div', 'acts', ''); a.append(...acts); r.append(el('dt', '', name), body, a); return r };
const secret = (name, value, empty) => row(name, el('dd', value ? seen ? '' : 'dots' : 'none', value ? seen ? value : '••••••••' : empty), ...(value ? [button('ico', 'copy', 'Скопировать: ' + name.toLowerCase(), e => copy(e.currentTarget, value), true)] : []));
function card(g) {
  const box = el('section', 'card game', ''), url = link(g.id), acts = el('div', 'acts', ''), top = el('div', 'top', ''), head = el('div', '', ''), chip = el('span', 'chip' + (g.closed ? ' shut' : g.live ? ' live' : ''), '');
  const n = g.photos?.length, form = g.answers || n ? 'Анкета есть' + (n ? `, фото: ${n}` : '') : 'Анкеты нет';
  chip.append(icon(g.closed ? 'lock' : g.live ? 'check' : 'pen'), g.closed ? 'Доступ закрыт' : g.live ? 'Можно играть' : 'Черновик');
  head.append(el('h2', '', g.title), el('small', '', form + ' · ' + new Date(g.updated).toLocaleDateString('ru', {day: 'numeric', month: 'long', year: 'numeric'}))); top.append(head, chip); box.append(top);
  if (g.live) {
    const a = el('a', '', url.replace(/^https?:\/\//, '')), dd = el('dd', '', ''), rows = el('dl', 'rows', ''), none = 'pp' in g ? 'Ещё не сохранён. Впиши его через «Изменить»' : 'Сначала обнови базу в Supabase';
    a.href = url; a.target = '_blank'; a.rel = 'noopener'; dd.append(a);
    rows.append(row('Ссылка', dd, button('ico', 'copy', 'Скопировать ссылку', e => copy(e.currentTarget, url), true)), secret('Пароль игроков', g.pp, none), secret('Пароль ведущего', g.hp, none)); box.append(rows);
    if (g.pp && !g.closed) acts.append(button('dark', 'copy', 'Скопировать для игроков', e => copy(e.currentTarget, `${g.title}\n${url}\nПароль: ${g.pp}`)));
  } else box.append(el('p', '', 'Когда игра будет собрана, добавь её файл и пароли.'));
  /* первое нажатие раскрывает вопрос, второе удаляет */
  const calm = () => { del.className = 'btn ico'; del.querySelector('span')?.remove(); del.setAttribute('aria-label', 'Удалить') };
  const del = button('ico', 'bin', 'Удалить', async () => {
    if (!del.querySelector('span')) { del.className = 'btn bad'; del.removeAttribute('aria-label'); del.append(el('span', '', 'Удалить вместе с анкетой?')); setTimeout(calm, 4000); return }
    try { await author('delete', {p_game: g.id}); await list() } catch (e) { say('mList', text(e), false) }
  }, true);
  acts.append(button('', 'pen', 'Изменить', () => edit(g)), del); box.append(acts);
  return box;
}
/* сводка сверху работает как отбор */
const KINDS = [['all', 'Все игры', 'die', () => true], ['live', 'Можно играть', 'check', g => g.live && !g.closed], ['draft', 'Черновики', 'pen', g => !g.live]];
function draw() {
  $('stats').replaceChildren(...KINDS.map(([id, name, pic, is]) => {
    const b = el('button', 'stat', '', () => { only = id; draw(); $('stats').querySelector('[aria-pressed=true]').focus() }), i = el('i', '', '');
    i.append(icon(pic)); b.setAttribute('aria-pressed', only === id); b.append(i, el('span', '', name), el('b', '', games.filter(is).length)); return b;
  }));
  const q = $('q').value.trim().toLowerCase(), is = KINDS.find(k => k[0] === only)[3];
  const found = games.filter(g => is(g) && (!q || [g.title, g.id, g.answers].join('\n').toLowerCase().includes(q)));
  $('games').replaceChildren(...found.length ? found.map(card) : [el('p', 'empty', games.length ? 'Здесь ничего нет. Выбери «Все игры» или измени поиск.' : 'Игр пока нет. Нажми «Новая игра», чтобы сохранить первую анкету.')]);
}
async function list() { games = await author('list'); say('mList', ''); draw() }
$('q').addEventListener('input', draw);
const show = id => { for (const x of ['auth', 'list', 'form']) $(x).hidden = x !== id; scrollTo(0, 0) };
/* пароли скрыты, чтобы не попали на снимок экрана; копировать можно и так */
$('eye').addEventListener('click', () => { seen = !seen; $('eye').querySelector('span').textContent = seen ? 'Скрыть пароли' : 'Показать пароли'; $('eye').setAttribute('aria-pressed', seen); draw() });
$('auth').addEventListener('submit', async e => {
  e.preventDefault(); say('mKey', 'Проверяю…');
  try { await list(); say('mKey', ''); show('list') } catch (e) { say('mKey', text(e), false) }
});

/* ---------- одна игра ---------- */
function parts() {
  $('formT').textContent = cur ? cur.title : 'Новая игра';
  $('gid').readOnly = !!cur; $('gidP').hidden = !!cur;
  $('fileP').textContent = cur?.live ? 'Игра уже загружена. Файл нужен, только чтобы её обновить.' : 'Когда игра собрана, выбери её файл. До этого можно сохранить черновик с анкетой.';
  $('gate').hidden = !cur?.live;
  if (cur?.live) { $('gateT').textContent = cur.closed ? 'Доступ закрыт' : 'Игра открыта по паролю'; $('gateP').textContent = cur.closed ? 'Ссылка и пароли никого не пускают.' : 'После праздника закрой доступ: все устройства выйдут, и старая ссылка перестанет работать.'; $('gateGo').textContent = cur.closed ? 'Открыть снова' : 'Закрыть доступ' }
  $('welBox').hidden = !pack && !cur?.live; $('pws').hidden = !(pack || cur?.live); $('nav').lastElementChild.hidden = $('pws').hidden;
  $('pwP').textContent = 'На английском, не короче 8 знаков. Большие и маленькие буквы не различаются.' + (cur?.live ? ' Пустое поле оставит прежний пароль.' : '');
}
function thumb(name, src) {
  const fig = el('figure', '', ''), a = document.createElement('a'), img = new Image(), x = el('button', 'x', '×', () => {
    if (added.some(p => p.name === name)) added = added.filter(p => p.name !== name); else removed.push(name);
    dirty = true; fig.remove();
  });
  x.setAttribute('aria-label', 'Убрать фото'); img.alt = 'Фото из анкеты'; a.append(img); fig.append(a, x); $('phs').append(fig);
  const set = s => { img.src = a.href = s; a.download = name }; if (src) set(src); return set;
}
function edit(g) {
  cur = g; pack = null; added = []; removed = [];
  $('form').reset(); $('ttl').value = g?.title || ''; $('gid').value = g?.id || ''; $('ans').value = g?.answers || ''; $('wel').value = g?.welcome || ''; $('phs').replaceChildren();
  delete $('gid').dataset.own; for (const m of ['mFile', 'mPh', 'mGo']) say(m, '');
  say('mReply', ''); say('mGate', ''); say('mTr', ''); made = null; own = structuredClone(g?.art || {}); src = null; $('artBox').hidden = true; loadArt(g);
  parts(); dirty = false; if (!history.state?.game) history.pushState({game: 1}, ''); show('form'); $('formT').focus({preventScroll: true}); mark();
  for (const name of g?.photos || []) {
    const set = thumb(name);
    author('photo', {p_game: g.id, p_name: name}, 30000).then(f => f && set(`data:${f.mime};base64,${f.data.replace(/\s/g, '')}`)).catch(() => say('mPh', 'Не все фото загрузились. Открой игру ещё раз.', false));
  }
}
$('new').addEventListener('click', () => edit(null));
/* меню разделов: прокрутка без записи в историю, чтобы «Назад» вёл к списку */
const tabs = [...$('nav').children], target = a => $(a.hash.slice(1));
$('nav').addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); target(a).scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}) } });
function mark() {
  if ($('form').hidden) return;
  const on = tabs.filter(a => !a.hidden), end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0;
  const now = end ? on.at(-1) : on.findLast(a => target(a).getBoundingClientRect().top < 160) || on[0];
  for (const a of tabs) a === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}
/* ---------- картинки ---------- */
let own = {}, src = null, made = null;
async function loadArt(g) {
  const mine = own;
  try { const d = await author('art', {p_game: g?.id || ''}, 20000); if (mine !== own) return; src = d } catch { if (mine === own) $('artP').textContent = 'Промпты пока недоступны: обнови базу в Supabase.'; return }
  if (!src.kit) { $('artP').textContent = 'В базе ещё нет шаблонов промптов: запусти личный текст установки из проекта.'; return }
  $('artP').textContent = 'Промпты для Magnific собираются из анкеты и файла игры, всегда на английском. Описания можно писать на русском.';
  $('world').replaceChildren(...src.kit.worlds.map(w => new Option(w.name, w.id))); arts(); $('artBox').hidden = false; mark();
}
const remake = () => { made = build(src.kit, own, $('ans').value, pack || src.pack); trBox(); return made };
const shown = it => it.prompt || (it.need.length ? 'Промпт появится здесь после перевода описания на английский.' : 'Сначала добавь описание.');
const fresh = () => { for (const p of $('arts').querySelectorAll('pre')) p.textContent = shown(made.items.find(x => x.key === p.dataset.key)) };

/* Перевод делает сам браузер (Chrome и Edge) на этом устройстве: тексты игры никуда не отправляются */
const canTranslate = 'Translator' in window, PAIR = {sourceLanguage: 'ru', targetLanguage: 'en'};
let engine = null, working = null, later = 0;
function trBox() {
  const n = made.items.filter(i => i.need.length).length; $('tr').hidden = !n;
  if (!n || working) return;
  $('trT').textContent = canTranslate ? `Ждут перевода на английский: ${n}` : 'Этот браузер не умеет переводить. Открой страницу в Chrome на компьютере или сделай описания через Claude, это ниже.';
  $('trGo').hidden = !canTranslate;
}
function translate() { return working ??= run().finally(() => { working = null; trBox() }) }
async function run() {
  const mine = own; $('trGo').disabled = true; say('mTr', '');
  try {
    $('trT').textContent = 'Перевожу на английский…';
    engine ??= await Translator.create({...PAIR, monitor: m => m.addEventListener('downloadprogress', e => { $('trT').textContent = `Браузер один раз скачивает переводчик: ${Math.round(e.loaded * 100)}%` })});
    for (const t of made.need) {
      const en = (await engine.translate(t)).trim(); if (mine !== own) return false;
      if (en && !isRussian(en)) (own.en ??= {})[t] = en;
    }
    remake(); fresh();
    if (made.need.length) say('mTr', 'Не всё перевелось. Поправь описание или впиши его на английском.', false);
    return !made.need.length;
  } catch { engine = null; say('mTr', 'Перевести не получилось. Нажми ещё раз или сделай описания через Claude, это ниже.', false); return false } finally { $('trGo').disabled = false }
}
/* сами переводим, только если переводчик уже скачан: скачивание браузер разрешает лишь по нажатию */
function soon(ms) {
  clearTimeout(later); if (!canTranslate) return;
  later = setTimeout(async () => { try { if (made?.need.length && (engine || await Translator.availability(PAIR) === 'available')) await translate() } catch { /* останется кнопка */ } }, ms);
}
async function copyPrompt(btn, items, value) {
  if (items().some(i => i.need.length)) {
    if (!canTranslate) { $('tr').scrollIntoView({block: 'center'}); return }
    if (!await translate()) { $('tr').scrollIntoView({block: 'center'}); return }
    if (!navigator.userActivation?.isActive) { say('mTr', ''); const t = btn.querySelector('span'); btn.was ??= t.textContent; t.textContent = 'Готово, нажми ещё раз'; return }
  }
  if (value()) copy(btn, value());
}
$('trGo').addEventListener('click', translate);
const touched = () => { dirty = true; say('mGo', '') };
function arts() {
  if (!src?.kit) return;
  const open = new Set([...$('arts').querySelectorAll('pre')].map(p => p.dataset.key));
  remake(); $('world').value = made.world; $('extra').value = made.extra;
  $('arts').replaceChildren(...made.items.map(it => {
    const box = el('article', 'art ' + it.kind, ''), top = el('div', 'top', ''), head = el('div', '', ''), ta = document.createElement('textarea'), acts = el('div', 'acts', '');
    const now = () => made.items.find(x => x.key === it.key);
    head.append(el('h3', '', it.title), el('small', '', it.sub)); top.append(head);
    ta.rows = it.kind === 'map' ? 7 : 5; ta.maxLength = 3000; ta.value = it.desc; ta.placeholder = 'Внешность, одежда, предмет, поза'; ta.setAttribute('aria-label', 'Описание: ' + it.title);
    const pre = el('pre', '', shown(it)); pre.dataset.key = it.key;
    const back = button('ico', 'back', 'Вернуть исходное описание', () => { delete own.desc[it.key]; touched(); arts() }, true); back.hidden = !it.own || it.added; top.append(back, el('span', 'tag', it.ratio));
    ta.addEventListener('input', () => { (own.desc ??= {})[it.key] = ta.value; back.hidden = !!it.added; remake(); pre.textContent = shown(now()); soon(900) });
    box.append(top, ta);
    if (it.kind === 'hero') {
      const l = el('label', 'photo', ''), c = document.createElement('input'); c.type = 'checkbox'; c.checked = it.photo;
      c.addEventListener('change', () => { (own.photo ??= {})[it.key] = c.checked; remake(); pre.textContent = shown(now()) }); l.append(c, 'Похож на человека, приложу фото'); box.append(l);
    }
    const eye = button('ico', 'eye', 'Показать промпт', () => { pre.isConnected ? pre.remove() : box.append(pre) }, true);
    acts.append(button('sm', 'copy', 'Скопировать', e => copyPrompt(e.currentTarget, () => [now()], () => now().prompt)), eye);
    if (it.kind !== 'map') acts.append(button('ico', 'bin', 'Убрать: ' + it.title, () => {
      if (it.added) own.add = own.add.filter(x => x.key !== it.key); else (own.hide ??= []).push(it.key);
      if (own.desc) delete own.desc[it.key]; touched(); arts();
    }, true));
    box.append(acts); if (open.has(it.key)) box.append(pre); return box;
  }));
  soon(0);
  if (own.hide?.length) $('arts').append(button('sm', 'back', `Вернуть убранных: ${own.hide.length}`, () => { delete own.hide; touched(); arts() }));
}
$('ans').addEventListener('change', arts);
$('world').addEventListener('change', () => { own.world = $('world').value; own.extra ??= ''; arts() });
$('extra').addEventListener('input', () => { own.extra = $('extra').value; remake(); fresh(); soon(900) });
$('artAll').addEventListener('click', () => made && copyPrompt($('artAll'), () => made.items, () => made.items.filter(i => i.prompt).map((i, n) => `${n + 1}. ${{map: 'Map', hero: 'Hero', vil: 'Villain', side: 'Character'}[i.kind]} (${i.ratio})\n${i.prompt}`).join('\n\n———\n\n')));
$('askCopy').addEventListener('click', () => copy($('askCopy'), made.ask));
$('replyGo').addEventListener('click', () => {
  const d = readReply($('reply').value, made.items);
  if (!d) { say('mReply', 'Не вижу описаний. Скопируй ответ Claude целиком, вместе с фигурными скобками.', false); return }
  own.desc = {...own.desc, ...d}; $('reply').value = ''; touched(); arts(); say('mReply', `Обновлено описаний: ${Object.keys(d).length} из ${made.items.length}`, true);
});
$('whoGo').addEventListener('click', () => {
  const t = $('who').value.trim(); if (!t) { $('who').focus(); return }
  (own.add ??= []).push({key: 'add:' + Date.now(), title: t}); $('who').value = ''; touched(); arts(); $('arts').querySelector('.art:last-of-type textarea')?.focus();
});
$('who').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('whoGo').click() } });

/* ---------- доступ к игре и к этой странице ---------- */
$('gateGo').addEventListener('click', async () => {
  $('gateGo').disabled = true;
  try { await author('close', {p_game: cur.id, p_closed: !cur.closed}); cur.closed = !cur.closed; parts(); say('mGate', cur.closed ? 'Доступ закрыт на всех устройствах' : 'Игра снова открыта', true) } catch (e) { say('mGate', text(e), false) } finally { $('gateGo').disabled = false }
});
const leave = () => { dirty = false; $('key').value = ''; location.reload() };
$('out').addEventListener('click', leave);
/* полчаса без действий, и страница запирается; несохранённые правки не трогаем */
let last = Date.now(); for (const t of ['pointerdown', 'keydown', 'scroll']) addEventListener(t, () => { last = Date.now() }, {passive: true, capture: true});
setInterval(() => { if ($('auth').hidden && !dirty && !$('go').disabled && Date.now() - last > 18e5) leave() }, 30000);

addEventListener('scroll', mark, {passive: true}); addEventListener('resize', mark);
/* «К списку» и кнопка «Назад» в браузере работают одинаково; с несохранёнными правками нужно второе нажатие */
const unsure = () => { delete $('back').dataset.sure; $('back').querySelector('span').textContent = 'К списку игр' };
$('back').addEventListener('click', () => history.back());
addEventListener('popstate', () => {
  if ($('form').hidden) return;
  if ($('go').disabled || dirty && !$('back').dataset.sure) {
    history.pushState({game: 1}, ''); if ($('go').disabled) return;
    $('back').dataset.sure = 1; $('back').querySelector('span').textContent = 'Выйти без сохранения?'; setTimeout(unsure, 4000); return;
  }
  unsure(); dirty = false; show('list'); list().catch(e => say('mList', text(e), false));
});
addEventListener('beforeunload', e => { if (dirty) e.preventDefault() });
$('form').addEventListener('input', () => { dirty = true; say('mGo', '') });

const ABC = {а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', ё: 'e', є: 'ye', ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y', э: 'e', ю: 'yu', я: 'ya', ъ: '', ь: ''};
const slug = s => [...s.toLowerCase()].map(c => ABC[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');
$('ttl').addEventListener('input', () => { if (!cur && !$('gid').dataset.own) $('gid').value = slug($('ttl').value) });
$('gid').addEventListener('input', () => { $('gid').dataset.own = 1 });
$('ansCopy').addEventListener('click', () => copy($('ansCopy'), $('ans').value));

/* фото уменьшаем до 1600 точек: для портретов этого хватает, а база бесплатная */
async function shrink(f) {
  const bmp = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .88);
}
$('ph').addEventListener('change', async () => {
  const bad = []; say('mPh', 'Готовлю фото…');
  for (const f of $('ph').files) {
    try { const src = await shrink(f), name = `${Date.now()}-${rnd(1e6)}-${f.name.replace(/\.[^.]*$/, '').slice(0, 80)}.jpg`; added.push({name, src}); thumb(name, src); dirty = true } catch { bad.push(f.name) }
  }
  $('ph').value = ''; say('mPh', bad.length ? 'Браузер не смог прочитать: ' + bad.join(', ') + '. Сохрани фото в JPG' : '', bad.length ? false : undefined);
});
$('file').addEventListener('change', async () => {
  pack = null; const f = $('file').files[0]; if (!f) { say('mFile', ''); parts(); return }
  try {
    const p = JSON.parse(await f.text());
    if (p.format !== 'quest-pack-1' || !p.player?.heroes || !p.host?.scenes || !Array.isArray(p.files)) throw 0;
    pack = p; if (!cur?.live) $('wel').value = p.player.welcome || ''; if (!$('ttl').value) $('ttl').value = p.player.title || ''; if (!cur && !$('gid').dataset.own && p.id) $('gid').value = p.id;
    say('mFile', `${p.player.title}: героев ${p.player.heroes.length}, картинок ${p.files.length}`, true);
  } catch { say('mFile', ERR.bad_pack, false) }
  parts(); arts(); mark();
});
$('form').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('go').disabled) return;
  const p_game = $('gid').value.trim().toLowerCase(), p_title = $('ttl').value.trim(), pwOn = !$('pws').hidden, pp = pwOn ? $('pp').value.trim() : '', hp = pwOn ? $('hp').value.trim() : '';
  const bad = $('file').files[0] && !pack ? ERR.bad_pack : !cur && games.some(g => g.id === p_game) ? 'Игра с таким именем для ссылки уже есть' : ![pp, hp].every(p => /^[\x20-\x7e]*$/.test(p)) ? ERR.latin_password : pack && !cur?.live && !(pp && hp) ? ERR.need_passwords : [pp, hp].some(p => p && p.length < 8) ? ERR.short_password : '';
  if (bad) { say('mGo', bad, false); return }
  if (pack) pack.player.welcome = $('wel').value.trim();
  $('go').disabled = true;
  try {
    say('mGo', 'Сохраняю…');
    if (made && src?.kit) own.en = remake().en;
    await author('form', {p_game, p_title, p_answers: $('ans').value, p_welcome: cur?.live ? $('wel').value.trim() : null, p_art: own});
    cur ??= {id: p_game, title: p_title, live: false}; $('gid').readOnly = true;
    while (removed.length) { await author('photo_set', {p_game, p_name: removed[0], p_data: null}); removed.shift() }
    while (added.length) { say('mGo', `Сохраняю фото, осталось: ${added.length}`); await author('photo_set', {p_game, p_name: added[0].name, p_data: added[0].src.split(',')[1]}, 120000); added.shift() }
    if (pack || pp || hp) await author('save', {p_game, p_player_pw: pp, p_host_pw: hp, p_player: pack?.player ?? null, p_host: pack?.host ?? null}, 30000);
    for (const [i, f] of (pack?.files || []).entries()) {
      say('mGo', `Загружаю картинки: ${i + 1} из ${pack.files.length}`);
      await author('file', {p_game, p_name: f.name, p_mime: f.mime, p_data: f.data}, 120000);
    }
    dirty = false; await list(); show('list'); history.back(); say('mList', `«${p_title}»: сохранено`, true);
  } catch (err) { say('mGo', text(err), false) } finally { $('go').disabled = false }
});
