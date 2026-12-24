/* Страница автора: список игр, анкеты, файлы и пароли. Ключ автора проверяет база */
import {connect} from './api.js';
const $ = id => document.getElementById(id);
const ERR = {bad_author_key: 'Ключ автора не подошёл', bad_game_id: 'Имя для ссылки: от 2 знаков, только латинские буквы, цифры и дефис', need_passwords: 'Для новой игры нужны оба пароля', need_pack: 'Игры с таким именем ещё нет: выбери файл игры', short_password: 'Пароль слишком короткий, нужно хотя бы 8 знаков', same_password: 'Пароли игроков и ведущего должны быть разными', bad_pack: 'Это не похоже на файл игры', too_long: 'Слишком длинное название или анкета', latin_password: 'Пароли только на английском: латинские буквы, цифры и дефис', net: 'Нет связи с Supabase. Проверь интернет и адрес в config.js'};
const text = e => ERR[e.code] || (/schema cache|quest_/.test(e.message) ? 'База ещё не настроена: сначала запусти установку в Supabase' : 'Не получилось: ' + e.message);
const say = (id, t, ok) => { $(id).textContent = t; $(id).className = 'msg ' + (ok === true ? 'ok' : ok === false ? 'fa' : '') };
let db, pack = null, games = [], cur = null, dirty = false, added = [], removed = [], seen = false;
const author = (fn, args, ms) => db.rpc('quest_author_' + fn, {p_key: $('key').value.trim(), ...args}, ms);

try { db = connect(window.QUEST) } catch (e) {
  $('stop').hidden = false; $('auth').hidden = true;
  $('stop').textContent = e.message === 'secret_key' ? 'В config.js вставлен секретный ключ. Он уже виден всем: в Supabase удали его и создай новый, а в config.js вставь Publishable key.' : 'Сначала впиши в config.js адрес и публичный ключ Supabase.';
}

const WORDS = 'amber apple arrow autumn badge bagel banjo basil beach beaver berry birch biscuit blanket bloom bottle breeze bridge brook bubble bucket button cabin cactus camel candle canoe carrot castle cedar cello cherry circus cloud clover cocoa comet cookie copper coral cotton cricket crystal cupcake daisy dolphin domino donkey drum eagle echo ember falcon feather fern fiddle firefly flute forest fossil fountain fox galaxy garden ginger glacier globe guitar hammer harbor hazel hedgehog helmet honey igloo island ivory jacket jasmine jelly jungle kayak kettle kitten koala ladder lagoon lantern lemon lighthouse lilac lizard llama magnet mango maple marble meadow melon mirror mitten monkey muffin nectar noodle nutmeg oasis ocean olive orbit orchid otter owl paddle panda paper parrot peach pebble pencil penguin pepper piano pickle pillow planet pocket pony popcorn potato puddle pumpkin puzzle quilt rabbit raccoon radio rainbow raven ribbon river robin rocket saddle sailor scarf seashell shadow silver sketch snail sparrow spoon squirrel sunset swan teapot thunder tiger toffee tulip tunnel turtle umbrella valley vanilla velvet violet waffle walnut whale whistle willow window yogurt zebra'.split(' ');
const rnd = n => { const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n };
const invent = () => [WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], 10 + rnd(90)].join('-');
document.querySelectorAll('[data-gen]').forEach(b => b.addEventListener('click', () => { $(b.dataset.gen).value = invent(); dirty = true }));

const el = (tag, cls, text, on) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (on) { e.type = 'button'; e.addEventListener('click', on) } return e };
async function copy(btn, value) {
  try { await navigator.clipboard.writeText(value) } catch { const t = document.createElement('textarea'); t.value = value; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); btn.focus() }
  const was = btn.dataset.t ??= btn.textContent; btn.textContent = 'Скопировано'; clearTimeout(btn.timer); btn.timer = setTimeout(() => { btn.textContent = was }, 1800);
}
const link = id => new URL('./?g=' + id, location.href).href;

const line = (name, value, empty) => {
  const row = el('div', 'pwrow', ''); row.append(el('dt', '', name), el('dd', value && seen ? '' : 'none' + (value ? ' dots' : ''), value ? seen ? value : '••••••••' : empty));
  if (value) { const c = el('button', 'btn ghost', 'Скопировать', () => copy(c, value)); c.setAttribute('aria-label', 'Скопировать: ' + name.toLowerCase()); row.append(c) }
  return row;
};
function card(g) {
  const box = el('section', 'glass box game', ''), url = link(g.id), acts = el('div', 'gacts', '');
  const n = g.photos?.length, form = g.answers || n ? 'Анкета есть' + (n ? `, фото: ${n}` : '') : 'Анкеты нет';
  box.append(el('h2', '', g.title), el('p', 'st' + (g.live ? ' live' : ''), g.live ? '✓ Можно играть' : '○ Черновик, файл игры не загружен'));
  if (g.live) {
    const a = el('a', 'glink', url), dl = el('dl', '', ''), none = 'pp' in g ? 'Ещё не сохранён. Впиши его через «Изменить»' : 'Сначала обнови базу в Supabase';
    a.href = url; a.target = '_blank'; a.rel = 'noopener'; dl.append(line('Пароль игроков', g.pp, none), line('Пароль ведущего', g.hp, none)); box.append(a, dl);
    if (g.pp) { const inv = el('button', 'btn', 'Скопировать для игроков', () => copy(inv, `${g.title}\n${url}\nПароль: ${g.pp}`)); acts.append(inv) }
  }
  const del = el('button', 'btn ghost', 'Удалить', async () => {
    if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Удалить вместе с анкетой?'; setTimeout(() => { delete del.dataset.sure; del.textContent = 'Удалить' }, 4000); return }
    try { await author('delete', {p_game: g.id}); await list() } catch (e) { say('mList', text(e), false) }
  });
  acts.append(el('button', 'btn ghost', 'Изменить', () => edit(g)), del);
  box.append(acts, el('small', '', form + '. Обновлена ' + new Date(g.updated).toLocaleString('ru', {dateStyle: 'long', timeStyle: 'short'})));
  return box;
}
async function list() {
  games = await author('list');
  $('games').replaceChildren(...games.map(card)); say('mList', games.length ? '' : 'Игр пока нет.');
}
const show = id => { for (const x of ['auth', 'list', 'form']) $(x).hidden = x !== id; $('wrap').classList.toggle('wide', id === 'list'); $('top').hidden = $('lead').hidden = id === 'form'; scrollTo(0, 0) };
/* пароли скрыты, чтобы не попали на снимок экрана; копировать можно и так */
$('eye').addEventListener('click', () => { seen = !seen; $('eye').textContent = seen ? 'Скрыть пароли' : 'Показать пароли'; $('eye').setAttribute('aria-pressed', seen); $('games').replaceChildren(...games.map(card)) });
$('auth').addEventListener('submit', async e => {
  e.preventDefault(); say('mKey', 'Проверяю…');
  try { await list(); say('mKey', ''); show('list') } catch (e) { say('mKey', text(e), false) }
});

/* ---------- одна игра ---------- */
function parts() {
  $('formT').textContent = cur ? cur.title : 'Новая игра';
  $('gid').readOnly = !!cur; $('gidP').hidden = !!cur;
  $('fileP').textContent = cur?.live ? 'Игра уже загружена. Файл нужен, только чтобы её обновить.' : 'Когда игра собрана, выбери её файл. До этого можно сохранить черновик с анкетой.';
  $('welBox').hidden = !pack && !cur?.live; $('pws').hidden = !(pack || cur?.live);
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
  parts(); dirty = false; if (!history.state?.game) history.pushState({game: 1}, ''); show('form'); $('formT').focus({preventScroll: true});
  for (const name of g?.photos || []) {
    const set = thumb(name);
    author('photo', {p_game: g.id, p_name: name}, 30000).then(f => f && set(`data:${f.mime};base64,${f.data.replace(/\s/g, '')}`)).catch(() => say('mPh', 'Не все фото загрузились. Открой игру ещё раз.', false));
  }
}
$('new').addEventListener('click', () => edit(null));
/* «К списку» и кнопка «Назад» в браузере работают одинаково; с несохранёнными правками нужно второе нажатие */
const unsure = () => { delete $('back').dataset.sure; $('back').textContent = 'К списку игр' };
$('back').addEventListener('click', () => history.back());
addEventListener('popstate', () => {
  if ($('form').hidden) return;
  if ($('go').disabled || dirty && !$('back').dataset.sure) {
    history.pushState({game: 1}, ''); if ($('go').disabled) return;
    $('back').dataset.sure = 1; $('back').textContent = 'Выйти без сохранения?'; setTimeout(unsure, 4000); return;
  }
  unsure(); dirty = false; show('list'); list().catch(e => say('mList', text(e), false));
});
addEventListener('beforeunload', e => { if (dirty) e.preventDefault() });
$('form').addEventListener('input', () => { dirty = true });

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
  parts();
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
    await author('form', {p_game, p_title, p_answers: $('ans').value, p_welcome: cur?.live ? $('wel').value.trim() : null});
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
