/* Вход по паролю и запуск игры. Какая игра — в адресе: ?g=имя-ссылки */
import {connect} from './api.js';
import {tr, setLang} from './lang.js?v=20270102-1';
import {startGame} from './game.js?v=20270102-1';

const $ = id => document.getElementById(id);
const gameId = (new URLSearchParams(location.search).get('g') || '').toLowerCase();
/* автор открывает игру на проверку в двух вкладках: игроком и ведущим, у каждой свой вход */
const as = new URLSearchParams(location.search).get('as');
const KEY = 'quest-token-' + gameId + (as ? ':' + as : '');
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } };
const write = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch {} };
const MSG = {bad: 'Пароль не подошёл, попробуй ещё', closed: 'Эта игра сейчас закрыта. Спроси того, кто прислал ссылку', wait: 'Слишком много попыток. Подожди 10 минут', net: 'Нет связи. Проверь интернет и попробуй ещё раз'};
const HELLO = {title: 'Приключение ждёт', text: 'Устраивайтесь поудобнее. Сейчас вы войдёте в сказку, где всё решают герои.'};
/* язык игры известен после первого ответа базы; помним его, чтобы и загрузка была на нём */
const LKEY = 'quest-lang-' + gameId;
function speak(lang) { setLang(lang); try { localStorage.setItem(LKEY, lang || 'ru') } catch {} }
let db, forHost = false;

function note(title, text) { $('lTtl').textContent = tr(title); $('lTxt').textContent = tr(text); $('login').hidden = false }
function closed(title, text) { note(title, text); for (const id of ['lPw', 'lGo', 'lMsg']) $(id).hidden = true }
function ask(host) {
  forHost = host;
  host ? note('Пульт ведущего', 'Введи пароль ведущего') : note('Вход в игру', 'Введи пароль от своей игры');
  if (!host) { $('hello').classList.add('bg'); $('hello').hidden = false }
  $('login').classList.toggle('over', host); $('lBack').hidden = false; $('lMsg').textContent = ''; $('lPw').value = ''; $('lPw').focus();
}
const say = (text, bad) => { $('lMsg').textContent = tr(text); $('lMsg').className = 'msg' + (bad ? ' fa' : '') };

$('lBack').addEventListener('click', () => { $('login').hidden = true; $('hello').classList.remove('bg') });
$('wGo').addEventListener('click', () => ask(false));
/* первый экран: название и приветствие видны до пароля */
async function hello() {
  let h = null;
  try { h = await db.rpc('quest_hello', {p_game: gameId}, 5000) } catch {}
  if (h?.lang) speak(h.lang);
  $('wTtl').textContent = h?.title || tr(HELLO.title); $('wTxt').textContent = h?.text || tr(HELLO.text);
  $('login').hidden = true; $('hello').classList.remove('bg'); $('hello').hidden = false;
}
$('lForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p_password = $('lPw').value;
  if (!p_password.trim() || $('lGo').disabled) return;
  if (/[а-яёіїєґ]/i.test(p_password)) { say('Пароль на английском. Переключи клавиатуру', true); return }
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
  speak(pack.player.lang);
  const names = [...new Set([pack.player.map, ...pack.player.heroes.map(h => h.art)])];
  const files = Object.fromEntries(await Promise.all(names.map(async n => [n, await api.file(n)])));
  $('login').hidden = $('hello').hidden = true;
  startGame({pack, files, gameId, api, askHost: () => { ask(true); if (as) { say('Это проверка. Пульт открыт в соседней вкладке: отметь ведущего там', true); $('lPw').hidden = $('lGo').hidden = true } }, onLogout: () => { write(null); location.reload() }});
}

(async () => {
  { let l = null; try { l = localStorage.getItem(LKEY) } catch {} if (l) setLang(l) }
  try { db = connect(window.QUEST) } catch (e) {
    closed('Игра ещё не подключена', e.message === 'secret_key' ? 'В config.js вставлен секретный ключ. Замени его в Supabase на новый и вставь Publishable key.' : 'Осталось вписать адрес и публичный ключ Supabase в config.js.'); return;
  }
  if (!gameId) { closed('Нужна ссылка на игру', 'Открой игру по личной ссылке, которую тебе прислали.'); return }
  const token = read();
  if (!token) { await hello(); return }
  note('Вход в игру', ''); $('lPw').hidden = $('lGo').hidden = $('lBack').hidden = true;
  for (let wait = 1500; ; wait = Math.min(wait * 1.5, 8000)) {
    try { await play(token); $('lPw').hidden = $('lGo').hidden = false; return } catch (e) {
      if (e.code !== 'net') { if (e.code === 'no_session') write(null); else console.error(e); $('lPw').hidden = $('lGo').hidden = false; await hello(); return }
      say('Нет связи, пробую ещё раз…', true); await new Promise(r => setTimeout(r, wait));
    }
  }
})();
