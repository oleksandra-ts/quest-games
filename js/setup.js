/* Страница автора: список игр, анкеты, файлы и пароли. Ключ автора проверяет база */
import {connect} from './api.js?v=20261227-1';
import {build, readReply, isRussian, gameNames} from './prompts.js?v=20270102-1';
import {heroName, gameTitle} from './names.js?v=20261228-1';
import {COLORS, UI, fresh as blank, tidy, fromText, toText, forArt, isEmpty, contacts, gist, drawStep, drawClient, shrink} from './brief.js?v=20270102-1';
const $ = id => document.getElementById(id);
const ERR = {brief_changed: 'Клиент только что прислал ответы. Вернись к списку и открой игру ещё раз, чтобы их не затереть', bad_author_key: 'Ключ автора не подошёл', bad_game_id: 'Имя для ссылки: от 2 знаков, только латинские буквы, цифры и дефис', need_passwords: 'Для новой игры нужны оба пароля', need_pack: 'Игры с таким именем ещё нет: выбери файл игры', short_password: 'Пароль слишком короткий, нужно хотя бы 8 знаков', same_password: 'Пароли игроков и ведущего должны быть разными', bad_pack: 'Это не похоже на файл игры', too_long: 'Слишком длинное название или анкета', latin_password: 'Пароли только на английском: латинские буквы, цифры и дефис', id_taken: 'Игра с таким именем для ссылки уже есть', live_game: 'Игра уже загружена, имя для ссылки не поменять', net: 'Нет связи с Supabase. Проверь интернет и адрес в config.js'};
const text = e => ERR[e.code] || (/schema cache|quest_/.test(e.message) ? games.length ? 'База старой версии: выполни в Supabase новый текст установки' : 'База ещё не настроена: сначала запусти установку в Supabase' : 'Не получилось: ' + e.message);
const say = (id, t, ok) => { $(id).textContent = t; $(id).className = 'msg ' + (ok === true ? 'ok' : ok === false ? 'fa' : '') };
let db, pack = null, games = [], cur = null, dirty = false, tab = 'main', added = [], removed = [], seen = false, only = 'all', view = 'tiles';
try { if (localStorage.getItem('quest-view') === 'table') view = 'table' } catch {}
const author = (fn, args, ms) => db.rpc('quest_author_' + fn, {p_key: $('key').value.trim(), ...args}, ms);

try { db = connect(window.QUEST) } catch (e) {
  $('stop').hidden = false; $('auth').hidden = true;
  $('stop').textContent = e.message === 'secret_key' ? 'В config.js вставлен секретный ключ. Он уже виден всем: в Supabase удали его и создай новый, а в config.js вставь Publishable key.' : 'Сначала впиши в config.js адрес и публичный ключ Supabase.';
}

const WORDS = 'amber apple arrow autumn badge bagel banjo basil beach beaver berry birch biscuit blanket bloom bottle breeze bridge brook bubble bucket button cabin cactus camel candle canoe carrot castle cedar cello cherry circus cloud clover cocoa comet cookie copper coral cotton cricket crystal cupcake daisy dolphin domino donkey drum eagle echo ember falcon feather fern fiddle firefly flute forest fossil fountain fox galaxy garden ginger glacier globe guitar hammer harbor hazel hedgehog helmet honey igloo island ivory jacket jasmine jelly jungle kayak kettle kitten koala ladder lagoon lantern lemon lighthouse lilac lizard llama magnet mango maple marble meadow melon mirror mitten monkey muffin nectar noodle nutmeg oasis ocean olive orbit orchid otter owl paddle panda paper parrot peach pebble pencil penguin pepper piano pickle pillow planet pocket pony popcorn potato puddle pumpkin puzzle quilt rabbit raccoon radio rainbow raven ribbon river robin rocket saddle sailor scarf seashell shadow silver sketch snail sparrow spoon squirrel sunset swan teapot thunder tiger toffee tulip tunnel turtle umbrella valley vanilla velvet violet waffle walnut whale whistle willow window yogurt zebra'.split(' ');
const rnd = n => { const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n };
const invent = () => [WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], 10 + rnd(90)].join('-');
document.querySelectorAll('[data-gen]').forEach(b => b.addEventListener('click', () => { $(b.dataset.gen).value = invent(); soil(true); say('mGo', '') }));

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
const link = id => new URL('./?g=' + id, location.href).href, day = d => new Date(d).toLocaleDateString('ru', {day: 'numeric', month: 'long', year: 'numeric'}), when = d => new Date(d).toLocaleString('ru', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'});
const briefOf = g => g?.brief ? tidy(g.brief) : g?.answers ? fromText(g.answers) || {...blank(), rest: g.answers} : blank();

const row = (name, body, ...acts) => { const r = el('div', 'row', ''), a = el('div', 'acts', ''); a.append(...acts); r.append(el('dt', '', name), body, a); return r };
const secret = (name, value, empty) => row(name, el('dd', value ? seen ? '' : 'dots' : 'none', value ? seen ? value : '••••••••' : empty), ...(value ? [button('ico', 'copy', 'Скопировать: ' + name.toLowerCase(), e => copy(e.currentTarget, value), true)] : []));
/* состояние игры одним словом: от него зависит, что делать дальше. «В работе» и «Сыграна» отмечает автор, остальное видно по самой игре.
   Загруженная игра тоже сначала «В работе»: готова ли она, решает автор кнопкой «Можно играть». На вход игроков отметка не влияет.
   Новые ответы клиента важнее отметки «В работе», иначе их можно не заметить */
const isDone = g => !!g.live && !!g.art?.card?.done, isWork = g => !!g.art?.card?.work && !isDone(g) && !(!g.live && g.sent && Date.parse(g.sent) > Date.parse(g.art.card.work));
function status(g) {
  const [cls, pic, t] = isDone(g) ? ['done', 'star', 'Сыграна'] : g.closed ? ['shut', 'lock', 'Доступ закрыт'] : isWork(g) ? ['work', 'pen', 'В работе'] : g.live ? ['live', 'check', 'Можно играть'] : g.sent ? ['sent', 'text', 'Ответы пришли'] : g.link ? ['', 'text', 'Ждём ответы'] : ['', 'pen', 'Черновик'];
  const chip = el('span', 'chip ' + cls, ''); chip.append(icon(pic), t); return chip;
}
/* уведомление поверх страницы: видно, где бы ни нажали кнопку */
function toast(title, body) {
  const t = $('toast'); clearTimeout(t.timer);
  t.replaceChildren(icon('check'), el('p', '', ''), button('ico', 'x', 'Закрыть уведомление', () => { t.hidden = true }, true));
  t.querySelector('p').append(el('b', '', title), body); t.hidden = false; t.timer = setTimeout(() => { t.hidden = true }, 12000);
}
/* игра с начала: ход стирается, открытые телефоны и пульт переходят к началу сами */
async function restart(g, title) {
  const d = await author('reset', {p_game: g.id}); Object.assign(g, {run: d.run, step: 1, found: 0});
  if (g === cur) access(); toast(title, 'Игра сброшена к началу. Картинки, пароли и анкета на месте.');
}
/* отметка автора сохраняется сразу и не трогает несохранённые правки на странице */
function stage() {
  $('stage').hidden = !cur?.id; if (!cur?.id) return;
  const now = () => new Date().toISOString(), press = (label, make, anew) => el('button', 'btn sm', label, async e => {
    const g = cur, set = make(), mark = a => ({...a, card: {...a?.card, ...set}}); for (const b of $('stage').querySelectorAll('button')) b.disabled = true; say('mStage', '');
    try { if (anew) await restart(g, `«${g.name}»: можно играть`); await author('form', {p_game: g.id, p_title: g.title, p_answers: g.answers || '', p_welcome: null, p_art: mark(g.art), p_brief: null, p_sent: null}); g.art = mark(g.art); if (g === cur) own = mark(own); draw() } catch (e) { say('mStage', text(e), false) }
    if (g === cur) { stage(); $('stage').querySelector('button')?.focus({preventScroll: true}) }
  });
  const back = press('Вернуть в работу', () => ({work: now(), done: ''})), ready = press('Можно играть', () => ({work: '', done: ''}), true); ready.prepend(icon('check'));
  $('stage').replaceChildren(status(cur), ...isDone(cur) ? [press('Вернуть в игру', () => ({done: ''}), true)]
    : cur.live ? isWork(cur) ? [ready] : [back, press('Отметить сыгранной', () => ({done: now()}))]
    : [isWork(cur) ? press('Снять «В работе»', () => ({work: ''})) : press('Взять в работу', () => ({work: now()}))]);
}
/* анкета без названия: имя для ссылки временное, в нём спрятано время создания */
const AUTO = /^new-([a-z0-9]{8})-[a-z0-9]{4}$/, isAuto = id => AUTO.test(id || '');
const newId = () => `new-${Date.now().toString(36)}-${(36 ** 3 + rnd(35 * 36 ** 3)).toString(36)}`;
const nameOf = g => g.title || (g.b.client.name?.trim() ? 'Новая игра: ' + g.b.client.name.trim() : isAuto(g.id) ? 'Новая игра от ' + when(parseInt(AUTO.exec(g.id)[1], 36)) : g.id);
const clientName = g => g.b.client.name || contacts(g.b.client)[0]?.[2] || '', client = (tag, g) => el(tag, 'who' + (clientName(g) ? '' : ' none'), clientName(g) || (g.link && !g.sent ? 'Клиент впишет себя сам' : 'Клиент не указан'));
const enter = g => { const b = button('sm', 'next', 'Открыть', () => edit(g)); b.setAttribute('aria-label', 'Открыть: ' + g.name); return b };
/* вписанное вручную важнее анкеты */
const facts = (b, art) => { const f = gist(b); for (const k in f) f[k] = art?.card?.[k] || f[k]; return f };
const players = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'игрок' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? 'игрока' : 'игроков');
const about = (tag, g) => { const e = el(tag, 'about' + (g.f.about ? '' : ' none'), g.f.about || 'Описания пока нет'); e.title = g.f.about; return e };
/* сколько раз сыграли: у готовой игры, если база уже умеет считать */
const played = g => !g.live || !('plays' in g) ? '' : g.plays ? 'Сыграли ' + times(g.plays) : isDone(g) ? '' : 'Ещё не играли';
function card(g) {
  const box = el('section', 'card game', ''), h = el('h2', '', g.name), foot = el('div', 'foot', ''), meta = el('div', 'meta', ''); h.title = g.name;
  for (const [pic, t] of [['star', g.f.style], ['team', g.f.count && players(g.f.count)], ['again', played(g)]]) if (t) { const s = el('span', '', ''), b = el('span', '', t); b.title = t; s.append(icon(pic), b); meta.append(s) }
  foot.append(client('p', g), enter(g)); box.append(status(g), h, about('p', g), meta, foot); return box;
}
function table(found) {
  const t = el('table', 'card', ''), head = t.createTHead().insertRow(), body = t.createTBody();
  for (const n of ['Игра', 'Стиль', 'Игроки', 'Клиент', 'Статус']) { const th = el('th', '', n); th.scope = 'col'; head.append(th) } head.append(el('td', '', ''));
  for (const g of found) { const tr = body.insertRow(), name = el('th', '', g.name), style = el('td', 'style', g.f.style), count = el('td', 'count', ''), st = el('td', '', ''), go = el('td', '', ''); tr.className = 'game'; name.scope = 'row'; count.append(el('span', '', String(g.f.count)), el('span', 'word', g.f.count ? players(g.f.count).replace(/^\d+/, '') : '')); if (g.f.about) name.append(about('p', g)); st.className = 'st'; st.append(status(g)); if (played(g)) st.append(el('small', '', played(g))); go.append(enter(g)); tr.append(name, style, count, client('td', g), st, go) }
  return t;
}
const times = n => n + (n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? ' раза' : ' раз');
/* Всё для игры и проверки: ссылка, пароли, вход без паролей */
function access() {
  const g = cur; $('s-play').hidden = !g?.live; if (!g?.live) return;
  const url = link(g.id), a = el('a', '', url.replace(/^https?:\/\//, '')), dd = el('dd', '', ''), none = 'pp' in g ? 'Ещё не сохранён. Впиши его ниже, в «Сменить пароли»' : 'Сначала обнови базу в Supabase';
  a.href = url; a.target = '_blank'; a.rel = 'noopener'; dd.append(a);
  const go = row('Проверить игру', el('dd', 'sub', 'Откроется копия, ход игры не изменится'), ...[['host', 'Ведущим'], ['player', 'Игроком']].map(([r, t]) => el('button', 'btn sm', t, e => check(e.currentTarget, g, r)))); go.classList.add('try');
  $('play').replaceChildren(row('Ссылка', dd, button('ico', 'copy', 'Скопировать ссылку', e => copy(e.currentTarget, url), true)), secret('Пароль игроков', g.pp, none), secret('Пароль ведущего', g.hp, none), go, ...'plays' in g ? [row('Сыграли', el('dd', 'sub', g.plays ? `${times(g.plays)}, последний ${day(g.played)}` : 'Пока ни разу'))] : [], ...'step' in g ? [row('Ход игры', el('dd', 'sub', `Открыто мест: ${g.step}, найдено улик: ${g.found}${g.run ? `. Сброс: ${when(g.run)}` : ''}`), wipe(g))] : []);
  $('give').hidden = !g.pp || g.closed;
}
/* первое нажатие переспрашивает: идущую игру сброс прервёт */
function wipe(g) {
  const b = el('button', 'btn sm', 'Сбросить игру', async () => {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('bad'); b.textContent = 'Точно сбросить?'; setTimeout(() => { delete b.dataset.sure; b.classList.remove('bad'); b.textContent = 'Сбросить игру' }, 4000); return }
    b.disabled = true; say('mPlay', '');
    try { await restart(g, `«${g.name}»`); $('play').querySelector('.row:last-child .btn')?.focus({preventScroll: true}) } catch (e) { say('mPlay', text(e), false) } finally { b.disabled = false }
  }); return b;
}
$('give').addEventListener('click', () => copy($('give'), `${cur.title}\n${link(cur.id)}\n${gameLang() === 'en' ? 'Password' : 'Пароль'}: ${cur.pp}`));
/* первое нажатие раскрывает вопрос, второе удаляет */
const calm = () => { delete $('del').dataset.sure; $('del').className = 'btn sm'; $('del').querySelector('span').textContent = 'Удалить игру' };
$('del').addEventListener('click', async () => {
  if (!$('del').dataset.sure) { $('del').dataset.sure = 1; $('del').className = 'btn sm bad'; $('del').querySelector('span').textContent = 'Точно удалить вместе с анкетой?'; setTimeout(calm, 4000); return }
  const t = cur.name; $('del').disabled = true;
  try { await author('delete', {p_game: cur.id}); soil(false); await list(); show('list'); history.back(); say('mList', `«${t}»: удалено`, true) } catch (e) { say('mDel', text(e), false) } finally { $('del').disabled = false; calm() }
});
/* контакт сразу открывает письмо, звонок или чат */
function way(k, name, v) {
  const d = v.replace(/\D/g, ''), full = v.trim().startsWith('+') || d.length > 10, nick = v.replace(/^(https?:\/\/)?t\.me\//i, '').replace(/^@/, '');
  const url = k === 'email' ? 'mailto:' + v : k === 'phone' ? 'tel:' + (full ? '+' : '') + d : k === 'viber' ? full && d ? 'viber://chat?number=%2B' + d : '' : /^\w{4,}$/.test(nick) && /[a-z]/i.test(nick) ? 'https://t.me/' + nick : full && d ? 'https://t.me/+' + d : '';
  const e = el(url ? 'a' : 'span', '', name + ': ' + v); if (url) { e.href = url; if (k === 'telegram') { e.target = '_blank'; e.rel = 'noopener' } } return e;
}
/* Открыть игру без паролей. Вкладку открываем до запроса, иначе браузер посчитает её рекламой */
async function check(btn, g, p_role) {
  const w = window.open('about:blank'); btn.disabled = true; say('mPlay', '');
  try {
    const d = await author('open', {p_game: g.id, p_role}, 30000);
    for (const k of Object.keys(localStorage)) if (k.startsWith('quest-token-test-') && !k.includes(d.id)) localStorage.removeItem(k);
    localStorage.setItem(`quest-token-${d.id}:${p_role}`, d.token);
    const url = link(d.id) + '&as=' + p_role + (p_role === 'host' ? '#gm' : ''); w ? w.location.replace(url) : location.assign(url);
  } catch (e) { w?.close(); say('mPlay', text(e), false) } finally { btn.disabled = false }
}

/* Один клиент у нескольких игр: совпал любой контакт, а если контактов нет, имя */
const keysOf = c => { const k = contacts(c).map(([k, , v]) => { const d = v.replace(/\D/g, ''); return k === 'email' ? v.toLowerCase() : k === 'telegram' && /[a-z]/i.test(v) ? '@' + v.toLowerCase().replace(/^(https?:\/\/)?t\.me\//, '').replace(/^@/, '') : 'n' + d.slice(-9) }); return k.length ? k : c.name ? ['имя ' + c.name.trim().toLowerCase()] : [] };
function people() {
  let all = [];
  for (const g of games) {
    const keys = keysOf(g.b.client); if (!keys.length) continue;
    const same = all.filter(p => keys.some(k => p.keys.has(k))), p = {client: g.b.client, keys: new Set(keys), ids: new Set([g.id])};
    for (const s of same) { s.keys.forEach(k => p.keys.add(k)); s.ids.forEach(i => p.ids.add(i)) }
    all = [...all.filter(x => !same.includes(x)), p];
  }
  return all.sort((a, b) => (a.client.name || '').localeCompare(b.client.name || '', 'ru'));
}
/* сводка сверху работает как отбор */
const KINDS = [['all', 'Все игры', 'die', () => true], ['live', 'Можно играть', 'check', g => g.live && !g.closed && !isDone(g) && !isWork(g)], ['draft', 'Готовятся', 'pen', g => !g.live || isWork(g)], ['done', 'Сыграны', 'star', isDone]];
function draw() {
  $('stats').replaceChildren(...KINDS.map(([id, name, pic, is]) => {
    const b = el('button', 'stat', '', () => { only = id; draw(); $('stats').querySelector('[aria-pressed=true]').focus() }), i = el('i', '', '');
    i.append(icon(pic)); b.setAttribute('aria-pressed', only === id); b.append(i, el('span', '', name), el('b', '', games.filter(is).length)); return b;
  }));
  const q = $('q').value.trim().toLowerCase(), is = KINDS.find(k => k[0] === only)[3];
  const ps = people(), was = $('byCl').value, num = q.replace(/\D/g, ''), tel = num.length > 2 && /^[\d\s()+-]+$/.test(q);
  $('byCl').hidden = !ps.length; $('byCl').replaceChildren(new Option('Все клиенты', ''), ...ps.map(p => new Option((p.client.name || contacts(p.client)[0][2]) + (p.ids.size > 1 ? ` · игр: ${p.ids.size}` : ''), [...p.ids].sort()[0])), ...(ps.length && games.some(g => !keysOf(g.b.client).length) ? [new Option('Без клиента', '-')] : []));
  $('byCl').value = was; if ($('byCl').selectedIndex < 0) $('byCl').value = '';
  const cl = $('byCl').value, ids = cl === '-' ? null : ps.find(p => p.ids.has(cl))?.ids;
  /* телефон ищем по цифрам: «067 123» найдёт «+380 (67) 123…» */
  const core = s => s.replace(/\D/g, '').replace(/^(380|0)(?=\d{2})/, ''), digits = g => contacts(g.b.client).some(c => core(c[2]).includes(core(num)));
  const found = games.filter(g => is(g) && (!cl || (ids ? ids.has(g.id) : !keysOf(g.b.client).length)) && (!q || g.find.includes(q) || tel && digits(g)));
  $('games').className = view === 'table' && found.length ? '' : 'games';
  for (const b of $('view').children) b.setAttribute('aria-pressed', b.dataset.view === view);
  $('games').replaceChildren(...found.length ? view === 'table' ? [table(found)] : found.map(card) : [none()]);
}
function none() {
  const box = el('div', 'empty', ''); box.append(el('p', '', games.length ? 'По этому отбору игр нет' : 'Игр пока нет. Создай новую игру и отправь клиенту ссылку на анкету: игра соберётся из его ответов.'));
  box.append(games.length ? button('', 'back', 'Показать все игры', () => { only = 'all'; $('q').value = $('byCl').value = ''; draw(); $('q').focus() }) : button('', 'plus', 'Новая игра', create)); return box;
}
async function list() {
  games = await author('list'); say('mList', '');
  for (const g of games) { if (!g.live && g.title === g.id) g.title = ''; g.b = briefOf(g); g.name = nameOf(g); g.f = facts(g.b, g.art); g.find = [g.name, g.id, g.f.style, g.f.about, g.b.client.name, ...contacts(g.b.client).map(c => c[2]), toText(g.b)].join('\n').toLowerCase() }
  draw();
}
$('byCl').addEventListener('change', draw);
/* плитка или таблица: выбор помнит этот браузер */
for (const b of $('view').children) b.addEventListener('click', () => { view = b.dataset.view; try { localStorage.setItem('quest-view', view) } catch {} draw() });
$('q').addEventListener('input', draw);
/* кнопка «Сохранить» появляется, когда есть что сохранять */
function soil(v) { dirty = v; $('save').hidden = !v; $('save').classList.toggle('dirty', v) }
const show = id => { for (const x of ['auth', 'list', 'form']) $(x).hidden = x !== id; scrollTo(0, 0) };
/* пароли скрыты, чтобы не попали на снимок экрана; копировать можно и так */
$('eye').addEventListener('click', () => { seen = !seen; $('eye').querySelector('span').textContent = seen ? 'Скрыть пароли' : 'Показать пароли'; $('eye').setAttribute('aria-pressed', seen); access() });
$('auth').addEventListener('submit', async e => {
  e.preventDefault(); say('mKey', 'Проверяю…');
  try { await list(); say('mKey', ''); show('list') } catch (e) { say('mKey', text(e), false) }
});

/* ---------- одна игра ---------- */
function parts() {
  $('formT').textContent = cur.name;
  access(); stage(); $('s-del').hidden = false; $('pwT').textContent = cur?.live ? 'Сменить пароли' : 'Пароли';
  $('gid').readOnly = cur.live; $('gidP').hidden = cur.live; $('ttl').placeholder = cur.live ? '' : 'Можно придумать потом';
  $('fileP').textContent = cur?.live ? 'Игра уже загружена. Файл нужен, только чтобы её обновить.' : 'Когда игра собрана, выбери её файл.';
  $('gate').hidden = !cur?.live;
  if (cur?.live) { $('gateT').textContent = cur.closed ? 'Доступ закрыт' : 'Игра открыта по паролю'; $('gateP').textContent = cur.closed ? 'Ссылка и пароли никого не пускают.' : 'После праздника закрой доступ: все устройства выйдут, и старая ссылка перестанет работать.'; $('gateGo').textContent = cur.closed ? 'Открыть снова' : 'Закрыть доступ' }
  $('welBox').hidden = !pack && !cur?.live; $('pws').hidden = !(pack || cur?.live);
  $('pwP').textContent = 'На английском, не короче 8 знаков. Большие и маленькие буквы не различаются.' + (cur?.live ? ' Пустое поле оставит прежний пароль.' : '');
}
function thumb(name, src) {
  const fig = el('figure', '', ''), a = document.createElement('a'), img = new Image(), x = el('button', 'x', '×', () => {
    if (added.some(p => p.name === name)) added = added.filter(p => p.name !== name); else removed.push(name);
    soil(true); fig.remove();
  });
  const cap = name.replace(/^\d+-\d+-/, '').replace(/\.jpg$/, ''); if (cap) fig.append(el('figcaption', '', cap));
  x.setAttribute('aria-label', 'Убрать фото: ' + cap); img.alt = 'Фото из анкеты'; a.append(img); fig.prepend(a, x); $('phs').append(fig);
  const set = s => { img.src = a.href = s; a.download = name }; if (src) set(src); return set;
}
function edit(g) {
  cur = g; pack = null; added = []; removed = [];
  $('form').reset(); ttlIdea.wipe(); $('ttl').value = g?.title || ''; $('gid').value = isAuto(g.id) ? '' : g.id; brief = briefOf(g); pos = {step: 0, cur: 0}; $('wel').value = g?.welcome || ''; $('phs').replaceChildren();
  delete $('gid').dataset.own; for (const m of ['mFile', 'mPh', 'mGo']) say(m, '');
  say('mReply', ''); say('mGate', ''); say('mTr', ''); say('mPlay', ''); say('mDel', ''); say('mStage', ''); calm(); made = null; own = again(structuredClone(g?.art || {})); pics = {}; src = null; $('artBox').hidden = true; loadArt(g);
  say('mLnk', ''); say('mAns', ''); form(); parts(); soil(false); if (!history.state?.game) history.pushState({game: 1}, ''); show('form'); $('formT').focus({preventScroll: true}); goTab('main');
  for (const name of (g?.photos || []).filter(n => n.startsWith(ART))) author('photo', {p_game: g.id, p_name: name}, 30000).then(f => { if (f && cur?.id === g.id) { pics[name.slice(ART.length)] ??= `data:${f.mime};base64,${f.data.replace(/\s/g, '')}`; const it = made?.items.find(i => ART + i.key === name), box = it && $('arts').querySelector(`[data-pic="${CSS.escape(it.key)}"]`); if (box) box.replaceWith(slot(it)) } }).catch(() => {});
  for (const name of (g?.photos || []).filter(n => !n.startsWith(ART))) {
    const set = thumb(name);
    author('photo', {p_game: g.id, p_name: name}, 30000).then(f => f && set(`data:${f.mime};base64,${f.data.replace(/\s/g, '')}`)).catch(() => say('mPh', 'Не все фото загрузились. Открой игру ещё раз.', false));
  }
}
/* Игра начинается с анкеты: черновик и ссылка для клиента создаются сразу, имя, контакты и всё остальное придёт с ответами */
async function create() {
  const p_game = newId(); $('new').disabled = true; say('mList', 'Создаю ссылку…');
  try {
    await author('form', {p_game, p_title: '', p_answers: '', p_welcome: null, p_art: {}, p_brief: blank(), p_sent: null}); await author('link', {p_game, p_on: true});
    await list(); edit(games.find(g => g.id === p_game)); goTab('form'); say('mLnk', 'Ссылка готова. Скопируй её и отправь клиенту', true); $('lnkGo').focus({preventScroll: true});
  } catch (e) { say('mList', text(e), false) } finally { $('new').disabled = false }
}
$('new').addEventListener('click', create);

/* ---------- клиент и анкета ---------- */
let brief = blank(), pos = {step: 0, cur: 0}, redo = 0;
const answered = () => { touched(); hints(); clearTimeout(redo); redo = setTimeout(arts, 500) };
/* поля карточки: пока пусто, подсказка показывает, что возьмётся из анкеты */
const CARD = {style: 'cStyle', count: 'cCount', about: 'cAbout'};
const hints = () => { const f = gist(brief); for (const k in CARD) { $(CARD[k]).value = own.card?.[k] || ''; $(CARD[k]).placeholder = f[k] ? 'Из анкеты: ' + f[k] : '' } };
for (const k in CARD) $(CARD[k]).addEventListener('input', () => { const v = $(CARD[k]).value.trim(); own.card = {...own.card, [k]: k === 'count' ? +v || '' : v}; touched() });
const ways = () => $('ways').replaceChildren(...contacts(brief.client).map(([k, name, v]) => way(k, name, v)));
/* раздел короче прежнего: держим высоту страницы, чтобы вкладки не уезжали из-под курсора */
const hold = () => { const p = $('parts'); p.style.minHeight = Math.max(0, innerHeight - p.getBoundingClientRect().top - 48) + 'px' };
function form() {
  const all = people();
  $('cliAll').replaceChildren(...all.map(p => p.client.name).filter(Boolean).map(n => new Option(n)));
  /* выбрали знакомого клиента: контакты подставятся сами */
  drawClient($('cli'), brief, {lang: 'ru', list: 'cliAll', changed: () => { touched(); ways() }, named: name => { const p = all.find(p => p.client.name === name); if (p && !contacts(brief.client).length) { brief.client = {...p.client}; form(); touched() } }});
  ways();
  tongues();
  $('steps').replaceChildren(...UI.steps.map((s, n) => { const b = el('button', 'pick', s[0], () => { hold(); pos.step = n; pos.all = false; form(); $('steps').children[n].focus({preventScroll: true}) }); b.setAttribute('aria-pressed', pos.step === n); return b }));
  drawStep($('brief'), brief, pos, {lang: 'ru', changed: answered, noClient: true, read: () => icon('pen'), idea: (e, p, back) => suggest(e, () => heroName({...brief, lang: gameLang()}, p), back)});
  hints();
  $('restBox').hidden = !brief.rest; $('rest').value = brief.rest; $('rest').readOnly = true; $('phP').hidden = !brief.del; $('blank').href = 'brief.html?l=' + brief.lang; linkBox();
}
$('restGo').addEventListener('click', () => { $('rest').readOnly = false; $('rest').focus() });
$('rest').addEventListener('input', () => { brief.rest = $('rest').value });
/* админка всегда на русском; язык анкеты для клиента и язык игры выбирает автор. Игра по умолчанию на языке анкеты */
const TONGUE = {ru: ['Русский', 'русском'], en: ['Английский', 'английском'], uk: ['Украинский', 'украинском']};
const gameLang = () => own.lang || brief.lang;
function tongues() {
  const pick = (id, now, label, on) => $(id).replaceChildren(...Object.keys(TONGUE).map(l => { const b = el('button', 'pick', label(l), async () => { await on(l); tongues(); linkBox(); $(id).querySelector('[aria-pressed=true]').focus({preventScroll: true}) }); b.setAttribute('aria-label', TONGUE[l][0]); b.setAttribute('aria-pressed', now === l); return b }));
  pick('langs', brief.lang, l => ({ru: 'Рус', en: 'Eng', uk: 'Укр'}[l]), askIn);
  pick('gLang', gameLang(), l => TONGUE[l][0], l => { if (l === brief.lang) delete own.lang; else own.lang = l; touched() });
  $('gLangP').textContent = (own.lang ? `Анкета на ${TONGUE[brief.lang][1]}, а игра будет на ${TONGUE[own.lang][1]}.` : 'Как в анкете.') + (cur.live ? ' Загруженная игра сама не переведётся, для другого языка нужен новый файл.' : '');
}
/* язык анкеты сохраняется сразу и не трогает несохранённые правки */
async function askIn(l) {
  const g = cur, was = brief.lang; brief.lang = l;
  try { const p_brief = {...(g.brief || g.b), lang: l}; await author('form', {p_game: g.id, p_title: g.title, p_answers: g.answers || '', p_welcome: null, p_art: g.art, p_brief, p_sent: g.sent ?? null}); g.brief = p_brief; g.b.lang = l } catch (e) { if (g === cur) { brief.lang = was; say('mLnk', text(e), false) } }
}
const briefLink = () => new URL(`brief.html?l=${brief.lang}#${cur.link}`, location.href).href;
function linkBox() {
  const [t, p, go] = cur.sent ? ['Ответы пришли ' + day(cur.sent), 'Клиент отвечал на ' + TONGUE[brief.lang][1] + '. Ссылка больше не работает. Если открыть её снова, новые ответы клиента заменят всё, что сейчас в анкете.', 'Открыть снова'] : cur.link ? ['Ждём ответы клиента', 'Клиент сам впишет имя, контакты, участников и историю, и ответы появятся здесь. Анкета откроется на ' + TONGUE[brief.lang][1] + ', поменять язык клиент не сможет.', 'Скопировать ссылку'] : ['Ссылка для клиента', 'Клиент заполнит анкету сам, на ' + TONGUE[brief.lang][1] + '. Увидеть чужие ответы по ссылке нельзя.', 'Создать ссылку'];
  $('lnkT').textContent = t; $('lnkP').textContent = p; $('lnkGo').hidden = !go; $('lnkGo').classList.toggle('dark', !cur?.sent); $('lnkGo').querySelector('span').textContent = go; delete $('lnkGo').was; $('lnkGo').querySelector('svg').style.display = cur?.link && !cur.sent ? '' : 'none'; $('lnkOff').hidden = !cur?.link || !!cur.sent; $('langBox').hidden = !!cur.sent;
}
async function setLink(p_on) {
  const g = cur; $('lnkGo').disabled = $('lnkOff').disabled = true; say('mLnk', '');
  try { const d = await author('link', {p_game: g.id, p_on}); g.link = d.link; if (p_on) g.sent = null; if (g === cur) { linkBox(); say('mLnk', p_on ? 'Ссылка готова, её можно скопировать' : 'Ссылка закрыта', true) } } catch (e) { say('mLnk', text(e), false) } finally { $('lnkGo').disabled = $('lnkOff').disabled = false }
}
$('lnkGo').addEventListener('click', () => cur.link && !cur.sent ? copy($('lnkGo'), briefLink()) : setLink(true));
$('lnkOff').addEventListener('click', () => setLink(false));
$('ansGo').addEventListener('click', () => {
  const b = fromText($('ans').value);
  if (!b) { say('mAns', 'Не вижу ответов опросника. Скопируй текст целиком, вместе с заголовками.', false); return }
  brief = {...b, lang: brief.lang, client: {...brief.client, ...b.client}}; pos = {step: 0, cur: 0}; $('ans').value = ''; form(); answered(); say('mAns', `Готово, участников: ${b.players.length}` + (b.rest ? '. Остаток лежит в поле «Что не попало в поля анкеты».' : ''), true);
});
/* разделы страницы: виден один, выбор не пишется в историю, чтобы «Назад» вёл к списку */
function goTab(to) {
  tab = to; $('parts').dataset.on = to; $('parts').style.minHeight = '';
  for (const b of $('nav').children) b.dataset.to === to ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
}
$('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { goTab(b.dataset.to); if ($('parts').getBoundingClientRect().top < 0) $('parts').scrollIntoView() } });
/* ошибка в другом разделе: открываем его и ставим курсор в нужное поле */
const lead = id => { goTab($(id).closest('[data-tab]').dataset.tab); $(id).focus({preventScroll: true}); $(id).scrollIntoView({block: 'center'}) };
/* ---------- картинки ---------- */
let own = {}, src = null, made = null;
async function loadArt(g) {
  const mine = own;
  try { const d = await author('art', {p_game: g?.id || ''}, 20000); if (mine !== own) return; src = d } catch { if (mine === own) $('artP').textContent = 'Промпты пока недоступны: обнови базу в Supabase.'; return }
  if (!src.kit) { $('artP').textContent = 'В базе ещё нет шаблонов промптов: запусти личный текст установки из проекта.'; return }
  $('artP').textContent = 'Промпты для Magnific собираются из анкеты и файла игры, всегда на английском. Описания можно писать на русском.';
  arts(); $('artBox').hidden = false;
}
const remake = () => { made = build(src.kit, own, forArt(brief), pack || src.pack); trBox(); return made };
const shown = it => it.prompt || (it.need.length ? 'Промпт появится здесь после перевода описания на английский.' : 'Сначала добавь описание.');
/* после перевода в поле стоит английский текст; поле, в котором сейчас пишут, не трогаем */
const fresh = () => { if (document.activeElement !== $('extra')) $('extra').value = made.extra; for (const t of $('arts').querySelectorAll('textarea')) if (t !== document.activeElement) t.value = made.items.find(x => x.key === t.dataset.key).text; for (const p of $('arts').querySelectorAll('pre')) p.textContent = shown(made.items.find(x => x.key === p.dataset.key)) };

/* Перевод делает сам браузер (Chrome и Edge) на этом устройстве: тексты игры никуда не отправляются */
const canTranslate = 'Translator' in window, pair = sourceLanguage => ({sourceLanguage, targetLanguage: 'en'});
/* клиент мог ответить по-украински, а автор дописать по-русски */
const langOf = t => /[іїєґ]/i.test(t) ? 'uk' : /[ыэъё]/i.test(t) ? 'ru' : brief.lang === 'uk' ? 'uk' : 'ru';
let engines = {}, working = null, later = 0;
function trBox() {
  const n = made.items.filter(i => i.need.length).length; $('tr').hidden = !n;
  if (!n || working) return;
  $('trT').textContent = canTranslate ? `Ждут перевода на английский: ${n}` : 'Этот браузер не умеет переводить. Открой страницу в Chrome на компьютере или сделай описания через Claude, это ниже.';
  $('trGo').hidden = !canTranslate;
}
function translate() { return working ??= run().finally(() => { working = null; trBox() }) }
/* «Трактирщица-сыщица» переводится как трактир, а «трактирщица и сыщица» верно */
const TWO = /^\p{L}{4,}-\p{L}{4,}$/u, whole = t => TWO.test(t) ? t.toLowerCase().replace('-', langOf(t) === 'uk' ? ' та ' : ' и ') : t;
/* такие переводы, сделанные раньше, просим заново */
const again = a => { if (a.en && !a.two) { for (const t of Object.keys(a.en)) if (TWO.test(t)) delete a.en[t] } a.two = true; return a };
async function run() {
  const mine = own; $('trGo').disabled = true; say('mTr', '');
  try {
    $('trT').textContent = 'Перевожу на английский…';
    for (const l of new Set(made.need.map(langOf))) engines[l] ??= await Translator.create({...pair(l), monitor: m => m.addEventListener('downloadprogress', e => { $('trT').textContent = `Браузер один раз скачивает переводчик: ${Math.round(e.loaded * 100)}%` })});
    for (const t of made.need) {
      let en = (await engines[langOf(t)].translate(whole(t))).trim();
      /* слово с большой буквы переводчик принимает за имя и оставляет как есть */
      if (isRussian(en)) en = (await engines[langOf(t)].translate(t.toLowerCase().replaceAll('-', ' '))).trim();
      if (mine !== own) return false;
      if (en && !isRussian(en)) (own.en ??= {})[t] = en;
    }
    remake(); fresh();
    if (made.need.length) say('mTr', 'Не всё перевелось. Поправь описание или впиши его на английском.', false);
    return !made.need.length;
  } catch { engines = {}; say('mTr', 'Перевести не получилось. Нажми ещё раз или сделай описания через Claude, это ниже.', false); return false } finally { $('trGo').disabled = false }
}
/* сами переводим, только если переводчик уже скачан: скачивание браузер разрешает лишь по нажатию */
function soon(ms) {
  clearTimeout(later); if (!canTranslate) return;
  later = setTimeout(async () => { try { if (made?.need.length && (await Promise.all([...new Set(made.need.map(langOf))].map(async l => engines[l] || await Translator.availability(pair(l)) === 'available'))).every(Boolean)) await translate() } catch { /* останется кнопка */ } }, ms);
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
const touched = () => { soil(true); say('mGo', '') };
function arts() {
  if (!src?.kit) return;
  const open = new Set([...$('arts').querySelectorAll('pre')].map(p => p.dataset.key));
  remake(); worlds(); $('extra').value = made.extra;
  $('arts').replaceChildren(...made.items.map(it => {
    const box = el('article', 'art ' + it.kind, ''), top = el('div', 'top', ''), head = el('div', '', ''), ta = document.createElement('textarea'), acts = el('div', 'acts', '');
    const now = () => made.items.find(x => x.key === it.key);
    head.append(el('h3', '', it.title), el('small', '', it.sub)); top.append(head);
    ta.rows = it.kind === 'map' ? 7 : 5; ta.maxLength = 3000; ta.value = it.text; ta.dataset.key = it.key; ta.placeholder = 'Внешность, одежда, предмет, поза'; ta.setAttribute('aria-label', 'Описание: ' + it.title);
    const pre = el('pre', '', shown(it)); pre.dataset.key = it.key;
    const back = button('ico', 'back', 'Вернуть исходное описание', () => { delete own.desc[it.key]; touched(); arts() }, true); back.hidden = !it.own || it.added; top.append(back, el('span', 'tag', it.ratio));
    ta.addEventListener('input', () => { (own.desc ??= {})[it.key] = ta.value; back.hidden = !!it.added; remake(); pre.textContent = shown(now()); soon(900) });
    ta.addEventListener('blur', () => { ta.value = now().text });
    box.append(top, ta);
    if (it.kind === 'hero') {
      const l = el('label', 'photo', ''), c = document.createElement('input'); c.type = 'checkbox'; c.checked = it.photo;
      c.addEventListener('change', () => { (own.photo ??= {})[it.key] = c.checked; remake(); pre.textContent = shown(now()) }); l.append(c, 'Похож на человека, приложу фото'); box.append(l);
    }
    if (it.pid) {
      const row = el('div', 'hues', ''); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Цвет героя: ' + it.title);
      row.append(...COLORS.map((c, n) => {
        const b = el('button', 'hue', '', () => { const p = brief.players.find(x => x.id === it.pid); if (!p) return; p.hero.color = c[0]; form(); touched(); arts(); $('arts').querySelector(`[data-hues="${CSS.escape(it.key)}"]`)?.children[n].focus({preventScroll: true}) });
        b.style.setProperty('--hue', c[3]); b.title = c[0]; b.setAttribute('aria-label', c[0]); b.setAttribute('aria-pressed', it.hue === c[0]); return b;
      })); row.dataset.hues = it.key; box.append(row);
    }
    const eye = button('ico', 'eye', 'Показать промпт', () => { if (pre.isConnected) { pre.remove(); return } pre.textContent = shown(now()); box.append(pre) }, true);
    acts.append(button('sm', 'copy', 'Скопировать', e => copyPrompt(e.currentTarget, () => [now()], () => now().prompt)), eye);
    if (it.kind !== 'map') acts.append(button('ico', 'bin', 'Убрать: ' + it.title, () => {
      if (it.added) own.add = own.add.filter(x => x.key !== it.key); else (own.hide ??= []).push(it.key);
      if (own.desc) delete own.desc[it.key]; touched(); arts();
    }, true));
    box.append(slot(it), acts); if (open.has(it.key)) box.append(pre); return box;
  }));
  soon(0);
  if (own.hide?.length) $('arts').append(button('sm', 'back', `Вернуть убранных: ${own.hide.length}`, () => { delete own.hide; touched(); arts() }));
}
/* Готовая картинка: хранится рядом с фото анкеты под именем art/…, а у загруженной игры сразу попадает и в саму игру */
const ART = 'art/';
let pics = {};
const inGame = (g, file, src) => author('file', {p_game: g.id, p_name: file, p_mime: 'image/jpeg', p_data: src.split(',')[1]}, 120000);
function slot(it) {
  const box = el('div', 'slot', ''); box.dataset.pic = it.key;
  const pic = pics[it.key], pick = document.createElement('input'), l = el('label', 'btn sm file', ''), t = el('span', '', pic ? 'Заменить картинку' : 'Загрузить картинку'), msg = el('div', 'msg', '');
  pick.type = 'file'; pick.accept = 'image/*'; pick.setAttribute('aria-label', t.textContent + ': ' + it.title); l.append(icon('box'), t, pick); msg.setAttribute('role', 'status');
  if (pic) { const a = document.createElement('a'), img = new Image(); a.href = img.src = pic; a.download = it.title + '.jpg'; a.title = 'Скачать'; img.alt = it.title; a.append(img); box.append(a) }
  /* картинка сохраняется сразу, кнопка «Сохранить» для неё не нужна */
  pick.addEventListener('input', e => e.stopPropagation());
  pick.addEventListener('change', async e => {
    e.stopPropagation(); const g = cur, f = pick.files[0], tell = (x, ok) => { msg.className = 'msg ' + (ok ? 'ok' : 'fa'); msg.textContent = x }; if (!f) return;
    if (!g) { tell('Сначала сохрани игру', false); pick.value = ''; return }
    pick.disabled = true; msg.className = 'msg'; msg.textContent = 'Загружаю…';
    try {
      let src; try { src = await shrink(f) } catch { throw Object.assign(new Error(), {pic: 1}) }
      const name = ART + it.key; await author('photo_set', {p_game: g.id, p_name: name, p_data: src.split(',')[1]}, 120000);
      if (g.live && it.file) await inGame(g, it.file, src);
      (g.photos ??= []).includes(name) || g.photos.push(name); if (g !== cur) return;
      pics[it.key] = src; const now = slot(it); box.replaceWith(now); now.lastElementChild.className = 'msg ok'; now.lastElementChild.textContent = g.live && it.file ? 'Сохранено, уже в игре' : 'Сохранено';
    } catch (e) { tell(e.pic ? 'Не получилось открыть картинку. Подойдут JPG, PNG и WebP.' : text(e), false); pick.disabled = false; pick.value = '' }
  });
  box.append(l, msg); return box;
}
/* каких картинок не хватает файлу игры */
const hasPic = key => !!cur?.photos?.includes(ART + key);
const lacking = () => remake().items.filter(i => i.file && !hasPic(i.key) && !pack.files.some(f => f.name === i.file)).map(i => i.title);
/* основной мир и до двух миров, из которых берём элементы. Пока автор ничего не менял, выбор берётся из анкеты */
function worlds() {
  const [main, ...also] = made.worlds, row = (box, list, on, next) => box.replaceChildren(...list.map((w, n) => {
    const b = el('button', 'pick', w.name, () => { own.worlds = next(w.id); delete own.world; touched(); arts(); box.children[n]?.focus({preventScroll: true}) });
    b.setAttribute('aria-pressed', on(w.id)); return b;
  }));
  row($('world'), src.kit.worlds, id => id === main, id => [id, ...also.filter(x => x !== id)]);
  row($('worldX'), src.kit.worlds.filter(w => w.id !== main), id => also.includes(id), id => [main, ...(also.includes(id) ? also.filter(x => x !== id) : [...also, id].slice(-2))]);
}
/* свёрнутая памятка остаётся свёрнутой */
try { $('artRules').open = localStorage.getItem('quest-rules') !== '0' } catch {}
$('artRules').addEventListener('toggle', () => { try { localStorage.setItem('quest-rules', $('artRules').open ? '1' : '0') } catch {} });
$('extra').addEventListener('blur', () => { if (made) $('extra').value = made.extra });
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
const leave = () => { soil(false); $('key').value = ''; location.reload() };
$('out').addEventListener('click', leave);
/* полчаса без действий, и страница запирается; несохранённые правки не трогаем */
let last = Date.now(); for (const t of ['pointerdown', 'keydown', 'scroll']) addEventListener(t, () => { last = Date.now() }, {passive: true, capture: true});
setInterval(() => { if ($('auth').hidden && !dirty && !$('go').disabled && Date.now() - last > 18e5) leave() }, 30000);

/* «К списку» и кнопка «Назад» в браузере работают одинаково; с несохранёнными правками нужно второе нажатие */
const unsure = () => { delete $('back').dataset.sure; $('back').querySelector('span').textContent = 'К списку игр' };
$('back').addEventListener('click', () => history.back());
addEventListener('popstate', () => {
  if ($('form').hidden) return;
  if ($('go').disabled || dirty && !$('back').dataset.sure) {
    history.pushState({game: 1}, ''); if ($('go').disabled) return;
    $('back').dataset.sure = 1; $('back').querySelector('span').textContent = 'Выйти без сохранения?'; setTimeout(unsure, 4000); return;
  }
  unsure(); soil(false); show('list'); list().catch(e => say('mList', text(e), false));
});
addEventListener('beforeunload', e => { if (dirty) e.preventDefault() });
$('form').addEventListener('input', () => { soil(true); say('mGo', '') });

const ABC = {а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', ё: 'e', є: 'ye', ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y', э: 'e', ю: 'yu', я: 'ya', ъ: '', ь: ''};
const slug = s => [...s.toLowerCase()].map(c => ABC[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');
/* имя для ссылки занято: добавляем номер */
const free = s => { let t = s; for (let n = 2; t && games.some(g => g !== cur && g.id === t); n++) t = s.slice(0, 37) + '-' + n; return t };
/* «Предложить» подставляет имя или название, «Вернуть» возвращает то, что было вписано руками */
function suggest(e, make, back) {
  let was = null; const put = v => { e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})) };
  const undo = el('button', 'btn sm', 'Вернуть', () => { put(was); was = null; undo.hidden = true; e.focus() }), go = el('button', 'btn sm', '', () => { if (back && was === null && e.value.trim()) { was = e.value; undo.hidden = false } put(make()) });
  undo.type = go.type = 'button'; undo.hidden = true; go.append(icon('star'), 'Предложить'); e.addEventListener('input', x => { if (x.isTrusted) { was = null; undo.hidden = true } });
  const box = el('div', 'idea'); e.replaceWith(box); box.append(e, go, undo); box.wipe = () => { was = null; undo.hidden = true }; return box;
}
const ttlIdea = suggest($('ttl'), () => gameTitle({...brief, lang: gameLang()}, $('ttl').value), true);
$('ttl').addEventListener('input', () => { if (isAuto(cur.id) && !$('gid').dataset.own) $('gid').value = free(slug($('ttl').value)) });
$('gid').addEventListener('input', () => { $('gid').dataset.own = 1 });
$('ansCopy').addEventListener('click', () => copy($('ansCopy'), toText(brief, TONGUE[gameLang()][0])));

$('ph').addEventListener('change', async () => {
  const bad = []; say('mPh', 'Готовлю фото…');
  for (const f of $('ph').files) {
    try { const src = await shrink(f), name = `${Date.now()}-${rnd(1e6)}-${f.name.replace(/\.[^.]*$/, '').slice(0, 80)}.jpg`; added.push({name, src}); thumb(name, src); soil(true) } catch { bad.push(f.name) }
  }
  $('ph').value = ''; say('mPh', bad.length ? 'Браузер не смог прочитать: ' + bad.join(', ') + '. Сохрани фото в JPG' : '', bad.length ? false : undefined);
});
$('file').addEventListener('change', async () => {
  pack = null; const f = $('file').files[0]; if (!f) { say('mFile', ''); parts(); return }
  try {
    const p = JSON.parse(await f.text());
    if (p.format !== 'quest-pack-1' || !p.player?.heroes || !p.host?.scenes || !Array.isArray(p.files)) throw 0;
    pack = p; if (!cur?.live) $('wel').value = p.player.welcome || ''; if (!$('ttl').value) $('ttl').value = p.player.title || ''; if (isAuto(cur.id) && !$('gid').dataset.own && p.id) $('gid').value = free(p.id);
    say('mFile', `${p.player.title}: героев ${p.player.heroes.length}, картинок ${p.files.length}`, true);
    const l = TONGUE[p.player.lang] ? p.player.lang : 'ru'; if (l !== gameLang()) say('mFile', `Этот файл на ${TONGUE[l][1]}, а язык игры выбран ${TONGUE[gameLang()][0].toLowerCase()}. Проверь, тот ли это файл.`, false);
    const no = src?.kit ? lacking() : []; if (no.length && !cur?.live) say('mFile', `Файл подходит, но не хватает картинок: ${no.join(', ')}. Загрузи их в разделе «Картинки».`, false);
  } catch { say('mFile', ERR.bad_pack, false) }
  parts(); arts();
});
let bye = 0;
const flat = n => Object.entries(n || {}).map(x => x.join()).sort().join(';'), sameNames = (a, b) => flat(a) === flat(b);
$('form').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('go').disabled) return;
  const draft = !cur.live && !pack, p_game = $('gid').value.trim().toLowerCase() || (draft && isAuto(cur.id) ? cur.id : ''), p_title = $('ttl').value.trim(), pwOn = !$('pws').hidden, pp = pwOn ? $('pp').value.trim() : '', hp = pwOn ? $('hp').value.trim() : '';
  const bad = [
    [!p_title && !draft, 'Впиши название игры', 'ttl'],
    [!/^[a-z0-9][a-z0-9-]{1,39}$/.test(p_game), 'Имя для ссылки: от 2 знаков, только латиница, цифры и дефис', 'gid'],
    [games.some(g => g !== cur && g.id === p_game), 'Игра с таким именем для ссылки уже есть', 'gid'],
    [!$('cCount').checkValidity(), 'Игроков может быть от 1 до 99', 'cCount'],
    [$('file').files[0] && !pack, ERR.bad_pack, 'file'],
    [![pp, hp].every(p => /^[\x20-\x7e]*$/.test(p)), ERR.latin_password, 'pp'],
    [pack && !cur?.live && !(pp && hp), ERR.need_passwords, pp ? 'hp' : 'pp'],
    [[pp, hp].some(p => p && p.length < 8), ERR.short_password, pp && pp.length < 8 ? 'pp' : 'hp'],
  ].find(x => x[0]);
  if (bad) { say('mGo', bad[1], false); $('save').hidden = false; lead(bad[2]); return }
  if (pack) pack.player.welcome = $('wel').value.trim();
  $('go').disabled = true;
  try {
    say('mGo', 'Сохраняю…');
    if (made && src?.kit) own.en = remake().en;
    /* имена героев из анкеты уходят в игру вместе с сохранением */
    const heroes = (pack || src?.pack)?.player?.heroes, hn = heroes ? gameNames(forArt(brief), heroes) : {};
    if (hn.names) { own.names = hn.names; if (pack) pack.player.names = hn.names }
    if (pack && !cur?.live) own.card = {...own.card, work: new Date().toISOString()};
    if (p_game !== cur.id) { await author('rename', {p_game: cur.id, p_new: p_game}); cur.id = p_game }
    await author('form', {p_game, p_title, p_answers: toText(brief, TONGUE[gameLang()][0]), p_welcome: cur?.live ? $('wel').value.trim() : null, p_art: own, p_brief: brief, p_sent: cur?.sent ?? null});
    while (removed.length) { await author('photo_set', {p_game, p_name: removed[0], p_data: null}); removed.shift() }
    while (added.length) { say('mGo', `Сохраняю фото, осталось: ${added.length}`); await author('photo_set', {p_game, p_name: added[0].name, p_data: added[0].src.split(',')[1]}, 120000); added.shift() }
    if (pack || pp || hp) await author('save', {p_game, p_player_pw: pp, p_host_pw: hp, p_player: pack?.player ?? null, p_host: pack?.host ?? null}, 30000);
    for (const [i, f] of (pack?.files || []).entries()) {
      say('mGo', `Загружаю картинки: ${i + 1} из ${pack.files.length}`);
      await author('file', {p_game, p_name: f.name, p_mime: f.mime, p_data: f.data}, 120000);
    }
    /* картинки из админки важнее тех, что лежат в файле игры */
    if (pack && src?.kit) for (const it of remake().items) if (it.file && hasPic(it.key)) {
      say('mGo', 'Добавляю картинку: ' + it.title);
      await inGame(cur, it.file, pics[it.key] || `x,${(await author('photo', {p_game, p_name: ART + it.key}, 60000)).data.replace(/\s/g, '')}`);
    }
    await list(); const was = pack;
    /* остаёмся на странице: можно сразу продолжить */
    cur = games.find(g => g.id === p_game); own = structuredClone(cur.art || {}); pack = null; for (const id of ['file', 'pp', 'hp']) $(id).value = ''; say('mFile', '');
    parts(); linkBox(); soil(false); $('save').hidden = false; say('mGo', 'Сохранено', true); clearTimeout(bye); bye = setTimeout(() => { if (!dirty) { say('mGo', ''); $('save').hidden = true } }, 4000);
    if (was) loadArt(cur);
    else if (cur?.live && (hn.old || hn.names && !sameNames(src?.pack?.player?.names, hn.names))) {
      if (hn.names) await loadArt(cur);
      const no = hn.old ? 'Сохранено, но в игре остались прежние имена героев: загрузи новый файл игры' : sameNames(src?.pack?.player?.names, hn.names) ? '' : 'Анкета сохранена, но новые имена не дошли до игры: обнови базу в Supabase или загрузи файл игры ещё раз';
      if (no) { clearTimeout(bye); say('mGo', no, false) } else say('mGo', 'Сохранено, имена в игре обновлены', true);
    }
  } catch (err) { say('mGo', text(err), false) } finally { $('go').disabled = false }
});
