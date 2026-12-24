/* Загрузка игр автором: ключ автора проверяет база */
import {connect} from './api.js';
const $ = id => document.getElementById(id);
const ERR = {bad_author_key: 'Ключ автора не подошёл', bad_game_id: 'Имя для ссылки: от 2 знаков, только латинские буквы, цифры и дефис', need_passwords: 'Для новой игры нужны оба пароля', need_pack: 'Игры с таким именем ещё нет: выбери файл игры', short_password: 'Пароль слишком короткий, нужно хотя бы 8 знаков', same_password: 'Пароли игроков и ведущего должны быть разными', bad_pack: 'Это не похоже на файл игры', latin_password: 'Пароли только на английском: латинские буквы, цифры и дефис', net: 'Нет связи с Supabase. Проверь интернет и адрес в config.js'};
const text = e => ERR[e.code] || (/schema cache|quest_/.test(e.message) ? 'База ещё не настроена: сначала запусти установку в Supabase' : 'Не получилось: ' + e.message);
const say = (id, t, ok) => { $(id).textContent = t; $(id).className = 'msg ' + (ok === true ? 'ok' : ok === false ? 'fa' : '') };
let db, pack = null;

try { db = connect(window.QUEST) } catch (e) {
  $('stop').hidden = false; $('form').hidden = true;
  $('stop').textContent = e.message === 'secret_key' ? 'В config.js вставлен секретный ключ. Он уже виден всем: в Supabase удали его и создай новый, а в config.js вставь Publishable key.' : 'Сначала впиши в config.js адрес и публичный ключ Supabase.';
}

const WORDS = 'amber apple arrow autumn badge bagel banjo basil beach beaver berry birch biscuit blanket bloom bottle breeze bridge brook bubble bucket button cabin cactus camel candle canoe carrot castle cedar cello cherry circus cloud clover cocoa comet cookie copper coral cotton cricket crystal cupcake daisy dolphin domino donkey drum eagle echo ember falcon feather fern fiddle firefly flute forest fossil fountain fox galaxy garden ginger glacier globe guitar hammer harbor hazel hedgehog helmet honey igloo island ivory jacket jasmine jelly jungle kayak kettle kitten koala ladder lagoon lantern lemon lighthouse lilac lizard llama magnet mango maple marble meadow melon mirror mitten monkey muffin nectar noodle nutmeg oasis ocean olive orbit orchid otter owl paddle panda paper parrot peach pebble pencil penguin pepper piano pickle pillow planet pocket pony popcorn potato puddle pumpkin puzzle quilt rabbit raccoon radio rainbow raven ribbon river robin rocket saddle sailor scarf seashell shadow silver sketch snail sparrow spoon squirrel sunset swan teapot thunder tiger toffee tulip tunnel turtle umbrella valley vanilla velvet violet waffle walnut whale whistle willow window yogurt zebra'.split(' ');
const rnd = n => { const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n };
const invent = () => [WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], WORDS[rnd(WORDS.length)], 10 + rnd(90)].join('-');
document.querySelectorAll('[data-gen]').forEach(b => b.addEventListener('click', () => { $(b.dataset.gen).value = invent() }));

async function list() {
  const games = await db.rpc('quest_author_list', {p_key: $('key').value.trim()});
  $('games').replaceChildren(...games.map(g => {
    const row = document.createElement('div'), t = document.createElement('span'), s = document.createElement('small'), pick = document.createElement('button'), del = document.createElement('button');
    row.className = 'gline'; t.textContent = g.title || g.id; s.textContent = g.id + ' · обновлена ' + new Date(g.updated).toLocaleString('ru'); t.append(s);
    pick.type = del.type = 'button'; pick.className = del.className = 'btn ghost'; pick.textContent = 'Выбрать'; del.textContent = 'Удалить';
    pick.onclick = () => { $('gid').value = g.id; $('gid').focus() };
    del.onclick = async () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Точно удалить?'; setTimeout(() => { delete del.dataset.sure; del.textContent = 'Удалить' }, 4000); return }
      try { await db.rpc('quest_author_delete', {p_key: $('key').value.trim(), p_game: g.id}); await list() } catch (e) { say('mKey', text(e), false) }
    };
    row.append(t, pick, del); return row;
  }));
  return games.length;
}
$('check').addEventListener('click', async () => {
  say('mKey', 'Проверяю…');
  try { const n = await list(); say('mKey', n ? 'Ключ подошёл. Загруженные игры:' : 'Ключ подошёл. Игр пока нет.', true) } catch (e) { say('mKey', text(e), false) }
});
$('file').addEventListener('change', async () => {
  pack = null; const f = $('file').files[0]; if (!f) { say('mFile', ''); return }
  try {
    const p = JSON.parse(await f.text());
    if (p.format !== 'quest-pack-1' || !p.player?.heroes || !p.host?.scenes || !Array.isArray(p.files)) throw 0;
    pack = p; $('wel').value = p.player.welcome || ''; if (!$('gid').value) $('gid').value = p.id || '';
    say('mFile', `${p.player.title}: героев ${p.player.heroes.length}, картинок ${p.files.length}`, true);
  } catch { say('mFile', ERR.bad_pack, false) }
});
$('form').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('go').disabled) return;
  const p_key = $('key').value.trim(), p_game = $('gid').value.trim().toLowerCase(), pp = $('pp').value.trim(), hp = $('hp').value.trim();
  if ($('file').files[0] && !pack) { say('mGo', ERR.bad_pack, false); return }
  if (!pack && !pp && !hp) { say('mGo', 'Выбери файл игры или впиши новый пароль', false); return }
  if (![pp, hp].every(p => /^[\x20-\x7e]*$/.test(p))) { say('mGo', ERR.latin_password, false); return }
  if (pack) pack.player.welcome = $('wel').value.trim();
  $('go').disabled = true; $('done').hidden = true;
  try {
    say('mGo', 'Сохраняю…');
    await db.rpc('quest_author_save', {p_key, p_game, p_player_pw: pp, p_host_pw: hp, p_player: pack?.player ?? null, p_host: pack?.host ?? null}, 30000);
    for (const [i, f] of (pack?.files || []).entries()) {
      say('mGo', `Загружаю картинки: ${i + 1} из ${pack.files.length}`);
      await db.rpc('quest_author_file', {p_key, p_game, p_name: f.name, p_mime: f.mime, p_data: f.data}, 120000);
    }
    const url = new URL('./?g=' + p_game, location.href).href;
    $('card').value = [url, 'Пароль игроков: ' + (pp || 'прежний'), 'Пароль ведущего: ' + (hp || 'прежний')].join('\n');
    $('open').href = url; $('done').hidden = false; say('mGo', 'Игра загружена', true); $('done').scrollIntoView({behavior: 'smooth'});
    list().catch(() => {});
  } catch (err) { say('mGo', text(err), false) } finally { $('go').disabled = false }
});
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('card').value) } catch { $('card').select(); document.execCommand('copy') } $('copy').textContent = 'Скопировано' });
