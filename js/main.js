/* Вход по паролю и запуск игры. Какая игра — в адресе: ?g=имя-ссылки */
import {connect} from './api.js';
import {startGame} from './game.js';

const $ = id => document.getElementById(id);
const gameId = (new URLSearchParams(location.search).get('g') || '').toLowerCase();
const KEY = 'quest-token-' + gameId;
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } };
const write = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch {} };
const MSG = {bad: 'Пароль не подошёл, попробуй ещё', wait: 'Слишком много попыток. Подожди 10 минут', net: 'Нет связи. Проверь интернет и попробуй ещё раз'};
let db, forHost = false;

function note(title, text) { $('lTtl').textContent = title; $('lTxt').textContent = text; $('login').hidden = false }
function closed(title, text) { note(title, text); for (const id of ['lPw', 'lGo', 'lMsg']) $(id).hidden = true }
function ask(host) {
  forHost = host;
  host ? note('Пульт ведущего', 'Введи пароль ведущего') : note('Вход в игру', 'Введи пароль от своей игры');
  $('login').classList.toggle('over', host); $('lBack').hidden = !host; $('lMsg').textContent = ''; $('lPw').value = ''; $('lPw').focus();
}
const say = (text, bad) => { $('lMsg').textContent = text; $('lMsg').className = 'msg' + (bad ? ' fa' : '') };

$('lBack').addEventListener('click', () => { $('login').hidden = true });
$('lForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p_password = $('lPw').value;
  if (!p_password.trim() || $('lGo').disabled) return;
  $('lGo').disabled = true; say('Проверяю…');
  try {
    const r = await db.rpc('quest_login', {p_game: gameId, p_password}, 15000);
    if (!r.ok) say(MSG[r.error], true);
    else if (forHost && r.role !== 'host') say('Это пароль игроков. Нужен пароль ведущего', true);
    else {
      write(r.token);
      if (r.role === 'host') history.replaceState(null, '', '#gm');
      if (forHost) { location.reload(); return }
      await play(r.token);
    }
  } catch (err) { say(MSG[err.code] || MSG.net, true); if (!MSG[err.code]) console.error(err) }
  finally { $('lGo').disabled = false }
});
$('logout').addEventListener('click', () => { write(null); location.replace(location.pathname + location.search) });

async function play(token) {
  const api = db.forToken(token);
  say('Загружаю игру…');
  const pack = await api.load();
  const names = [...new Set([pack.player.map, ...pack.player.heroes.map(h => h.art)])];
  const files = Object.fromEntries(await Promise.all(names.map(async n => [n, await api.file(n)])));
  $('login').hidden = true;
  startGame({pack, files, gameId, api, askHost: () => ask(true), onLogout: () => { write(null); location.reload() }});
}

(async () => {
  try { db = connect(window.QUEST) } catch (e) {
    closed('Игра ещё не подключена', e.message === 'secret_key' ? 'В config.js вставлен секретный ключ. Замени его в Supabase на новый и вставь Publishable key.' : 'Осталось вписать адрес и публичный ключ Supabase в config.js.'); return;
  }
  if (!gameId) { closed('Нужна ссылка на игру', 'Открой игру по личной ссылке, которую тебе прислали.'); return }
  const token = read();
  if (!token) { ask(false); return }
  note('Вход в игру', ''); $('lPw').hidden = $('lGo').hidden = true;
  for (let wait = 1500; ; wait = Math.min(wait * 1.5, 8000)) {
    try { await play(token); $('lPw').hidden = $('lGo').hidden = false; return } catch (e) {
      if (e.code !== 'net') { if (e.code === 'no_session') write(null); else console.error(e); $('lPw').hidden = $('lGo').hidden = false; ask(false); return }
      say('Нет связи, пробую ещё раз…', true); await new Promise(r => setTimeout(r, wait));
    }
  }
})();
