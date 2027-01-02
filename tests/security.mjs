/* Попытки обойти пароли на выдуманной игре. Запуск: node tests/security.mjs */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {rpc as raw, pool} from './dev-server.mjs';

/* проверка стирает все игры в базе, поэтому работает только с местной */
assert.match(process.env.PGHOST || '', /^(\/|localhost$|127\.0\.0\.1$)/, 'Укажи PGHOST местной базы');
let ip = '1.1.1.1';
const rpc = (fn, args) => raw(fn, args, {'cf-connecting-ip': ip});
const ok = async (fn, args) => { const [c, d] = await rpc(fn, args); assert.equal(c, 200, fn + ': ' + JSON.stringify(d)); return d };
const no = async (fn, args, msg) => { const [c, d] = await rpc(fn, args); assert.notEqual(c, 200, fn + ' должна отказать'); if (msg) assert.match(d.message, msg) };
const test = async (name, f) => { await f(); console.log('✓', name) };

await pool.query("delete from quest.forms; delete from quest.games; delete from quest.attempts; delete from quest.author");
const {rows: [{k: p_key}]} = await pool.query('select quest.first_author_key() k');
const pack = s => ({
  p_player: {title: 'Игра ' + s, map: 'map', heroes: [{id: 'x', name: 'Икс', rr: 3}, {id: 'y', name: 'Игрек'}]},
  p_host: {locs: ['ОДИН', 'ДВА', 'ТРИ'].map((n, i) => ({x: i, y: i, ch: 'Глава', nm: s + '-МЕСТО-' + n, d: s + '-ОПИСАНИЕ-' + n, ...(i === 2 && {lk: 'ТУМАН'}), spots: [{nm: s + '-ВНУТРИ-' + n}]})),
    clues: [['111', 'А'], ['222', 'Б']].map(([code, t]) => ({code, t: s + '-УЛИКА-' + t, x: 'СЕКРЕТ', when: 'СЕКРЕТ'})),
    gifts: {g1: ['', s + '-ПОДАРОК-1'], g2: ['', s + '-ПОДАРОК-2']}, foes: [{k: 'w', nm: s + '-Враг1', need: 3, note: 'СЕКРЕТ'}, {k: 't', nm: s + '-ВРАГ2', need: 4, needOut: 3, note: 'СЕКРЕТ'}], scenes: [{nm: s + '-РАЗГАДКА'}]}});
const save = (p_game, p_player_pw, p_host_pw, p = pack(p_game.toUpperCase())) => ok('quest_author_save', {p_key, p_game, p_player_pw, p_host_pw, ...p});
await save('one', 'Ёжик под сосной 11', 'барсук-на-луне-22'); await save('two', 'пингвин-в-шарфе-33', 'жираф-в-лифте-44');
const px = Buffer.from('картинка').toString('base64');
for (const g of ['one', 'two']) await ok('quest_author_file', {p_key, p_game: g, p_name: g + '-pic', p_mime: 'image/png', p_data: px});
const login = (p_game, p_password) => ok('quest_login', {p_game, p_password});
const P1 = (await login('one', 'ежик-под-сосной-11')).token, H1 = (await login('one', 'барсук на луне 22')).token, H2 = (await login('two', 'жираф-в-лифте-44')).token;

await test('до пароля видны только название и приветствие', async () => {
  assert.deepEqual(await ok('quest_hello', {p_game: 'one'}), {title: 'Игра ONE', text: null, lang: null}); assert.equal(await ok('quest_hello', {p_game: 'нет'}), null) });
await test('роль определяется паролем, регистр и «ё» не важны', async () => {
  assert.equal((await login('one', ' ЁЖИК Под сосной-11')).role, 'player'); assert.equal((await login('one', 'Барсук на луне 22')).role, 'host') });
await test('пароль одной игры не подходит к другой', async () => {
  for (const [g, p] of [['two', 'ежик-под-сосной-11'], ['two', 'барсук-на-луне-22'], ['one', 'жираф-в-лифте-44'], ['нет', 'барсук-на-луне-22'], ['one', ''], ['one', null]]) assert.deepEqual(await login(g, p), {ok: false, error: 'bad'}) });
await test('таблицы и внутренние функции закрыты от публичного ключа', async () => {
  const c = await pool.connect();
  for (const q of ['select * from quest.games', 'select * from quest.sessions', 'select * from quest.files', 'select * from quest.author', 'select * from quest.forms', 'select * from quest.photos', 'select * from quest.kit', 'delete from quest.attempts', "select quest.first_author_key()", "select quest.fresh_state('{}')", "select quest.session('x')"]) {
    await c.query('begin'); await c.query('set local role anon'); await assert.rejects(c.query(q), {code: '42501'}, q); await c.query('rollback') }
  c.release() });
await test('игрок не получает разгадку, коды, закрытые места, улики и чужие подарки', async () => {
  const d = await ok('quest_load', {p_token: P1}), s = JSON.stringify(d);
  assert.equal(d.role, 'player'); assert.ok(!('host' in d));
  for (const w of ['РАЗГАДКА', 'УЛИКА', 'ПОДАРОК', 'ОПИСАНИЕ-ДВА', 'ВНУТРИ-ДВА', 'МЕСТО-ТРИ', '111', '222', 'when']) assert.ok(!s.includes(w), w);
  for (const w of ['ОПИСАНИЕ-ОДИН', 'МЕСТО-ДВА', 'ТУМАН']) assert.ok(s.includes(w), w); assert.ok(!JSON.stringify(await ok('quest_state', {p_token: P1, p_ver: 0})).includes('ОПИСАНИЕ-ДВА')) });
await test('игрок не может управлять игрой', async () => {
  await no('quest_host_set', {p_token: P1, p_patch: {loc: {at: 2, max: 2}}}, /host_only/);
  const d = await ok('quest_player_set', {p_token: P1, p_hero: 'x', p_patch: {rr: 9, fl: 5, gift: 'g1', used: true, evil: 1}});
  assert.deepEqual(d.state.h.x, {fl: 3, rr: 3, used: true, gift: ''});
  assert.equal((await ok('quest_player_set', {p_token: P1, p_hero: 'x', p_patch: {rr: 2}})).state.h.x.rr, 2);
  assert.equal((await ok('quest_player_set', {p_token: P1, p_hero: 'x', p_patch: {rr: 3}})).state.h.x.rr, 2);
  await no('quest_player_set', {p_token: P1, p_hero: 'zzz', p_patch: {}}, /bad_hero/) });
await test('ведущий открывает места, улики и подарок, игрок видит только их', async () => {
  await ok('quest_host_set', {p_token: H1, p_patch: {loc: {at: 1, max: 1}, cl: [1, 1, 99, 'x'], h: {x: {gift: 'g2', fl: 77}, zzz: {fl: 1}}}});
  const d = await ok('quest_load', {p_token: P1}), s = JSON.stringify(d);
  assert.deepEqual(d.state.cl, [1]); assert.equal(d.state.h.x.fl, 3); assert.ok(!('zzz' in d.state.h));
  for (const w of ['ОПИСАНИЕ-ДВА', 'ВНУТРИ-ДВА', 'УЛИКА-Б', 'ПОДАРОК-2']) assert.ok(s.includes(w), w);
  for (const w of ['МЕСТО-ТРИ', 'УЛИКА-А', 'ПОДАРОК-1', '222']) assert.ok(!s.includes(w), w) });
await test('ведущий отмечает места, лишнее отбрасывается, игрок отметить не может', async () => {
  await ok('quest_host_set', {p_token: H1, p_patch: {seen: ['1-0', '1-0', '1-3', '<b>', 5, {a: 1}, '1-2-3']}});
  assert.deepEqual((await ok('quest_load', {p_token: P1})).state.seen.sort(), ['1-0', '1-3']);
  await no('quest_host_set', {p_token: P1, p_patch: {seen: []}}, /host_only/);
  await ok('quest_host_set', {p_token: H1, p_patch: {seen: []}}) });
await test('противника игрок видит только во время битвы с ним', async () => {
  const see = async () => JSON.stringify([await ok('quest_load', {p_token: P1}), await ok('quest_state', {p_token: P1, p_ver: 0})]), pic = (p_token, p_name) => ok('quest_file', {p_token, p_name});
  await ok('quest_author_file', {p_key, p_game: 'one', p_name: 'foe-t', p_mime: 'image/png', p_data: px});
  await ok('quest_author_form', {p_key, p_game: 'one', p_title: 'a', p_answers: 'b'}); await ok('quest_author_photo_set', {p_key, p_game: 'one', p_name: 'art/side:one-враг1', p_data: px});
  assert.deepEqual((await ok('quest_load', {p_token: H1})).pics, ['w', 't']);
  assert.ok(!/Враг1|ВРАГ2/.test(await see())); for (const n of ['foe:t', 'foe-t', 'foe:w', 'foe:']) assert.equal(await pic(P1, n), null, n);
  await no('quest_host_set', {p_token: P1, p_patch: {fight: {k: 't', h: 1, r: 1}}}, /host_only/);
  await ok('quest_host_set', {p_token: H1, p_patch: {fight: {k: 'w', h: 2, r: 99999, evil: 1}}});
  const d = await ok('quest_state', {p_token: P1, p_ver: 0}); assert.deepEqual(d.state.fight, {k: 'w', h: 2, r: 1}); assert.deepEqual(d.foe, {nm: 'ONE-Враг1', need: 3, needOut: null, pic: true});
  assert.ok(!/ВРАГ2|СЕКРЕТ/.test(JSON.stringify(d.foe) + (await see()).match(/ВРАГ2/))); assert.ok(await pic(P1, 'foe:w')); assert.equal(await pic(P1, 'foe:t'), null); assert.equal(await pic(P1, 'foe-t'), null); assert.equal(await pic(P1, 'art/side:one-враг1'), null);
  assert.ok(await pic(H1, 'foe:t')); assert.equal(await pic(H2, 'foe:t'), null);
  await ok('quest_host_set', {p_token: H1, p_patch: {fight: {k: 'нет', h: 1, r: 1}}}); assert.ok(!('fight' in (await ok('quest_state', {p_token: P1, p_ver: 0})).state));
  await ok('quest_host_set', {p_token: H1, p_patch: {fight: {k: 't', h: 1, r: 1}}}); await ok('quest_host_set', {p_token: H1, p_patch: {cl: [1]}}); assert.equal((await ok('quest_state', {p_token: P1, p_ver: 0})).state.fight.k, 't');
  await ok('quest_host_set', {p_token: H1, p_patch: {fight: null}}); assert.equal(await pic(P1, 'foe:t'), null); assert.ok(!/ВРАГ2/.test(await see())); await pool.query("delete from quest.forms") });
await test('вход в одну игру не даёт ни данных, ни картинок другой', async () => {
  assert.ok(!JSON.stringify(await ok('quest_load', {p_token: H1})).includes('TWO')); assert.equal(await ok('quest_file', {p_token: H1, p_name: 'two-pic'}), null);
  assert.equal(Buffer.from((await ok('quest_file', {p_token: P1, p_name: 'one-pic'})).data, 'base64').toString(), 'картинка');
  await ok('quest_host_set', {p_token: H1, p_patch: {h: {x: {fl: 0}}}}); assert.equal((await ok('quest_state', {p_token: H2, p_ver: 0})).state.h.x.fl, 3) });
await test('поддельный, пустой и просроченный вход не работают', async () => {
  for (const t of ['', null, 'x', crypto.randomBytes(32).toString('hex'), "' or 1=1 --"]) for (const f of ['quest_load', 'quest_state']) await no(f, {p_token: t}, /no_session/);
  const t = (await login('two', 'пингвин в шарфе 33')).token; await pool.query("update quest.sessions set expires_at=now()-interval '1 second' where token_hash=sha256($1)", [Buffer.from(t)]); await no('quest_load', {p_token: t}, /no_session/) });
await test('без ключа автора нельзя загрузить, посмотреть и удалить', async () => {
  for (const k of ['', null, 'x', P1, H1]) { await no('quest_author_form', {p_key: k, p_game: 'one', p_title: 'a', p_answers: 'b'}, /bad_author_key/); await no('quest_author_close', {p_key: k, p_game: 'one', p_closed: true}, /bad_author_key/); await no('quest_author_art', {p_key: k, p_game: 'one'}, /bad_author_key/); await no('quest_author_photo', {p_key: k, p_game: 'one', p_name: 'a'}, /bad_author_key/); await no('quest_author_photo_set', {p_key: k, p_game: 'one', p_name: 'a', p_data: null}, /bad_author_key/); await no('quest_author_list', {p_key: k}, /bad_author_key/); await no('quest_author_delete', {p_key: k, p_game: 'one'}, /bad_author_key/); await no('quest_author_save', {p_key: k, p_game: 'one', p_player_pw: 'aaaaaaaaa', p_host_pw: 'bbbbbbbbb', ...pack('Z')}, /bad_author_key/); await no('quest_author_file', {p_key: k, p_game: 'one', p_name: 'a', p_mime: 'image/png', p_data: px}, /bad_author_key/) } });
await test('пароли видит только автор, в базе они зашифрованы его ключом', async () => {
  const g = (await ok('quest_author_list', {p_key})).find(g => g.id === 'one'); assert.deepEqual([g.pp, g.hp], ['Ёжик под сосной 11', 'барсук-на-луне-22']);
  const {rows} = await pool.query('select g::text t, encode(player_box, \'escape\') a, encode(host_box, \'escape\') b from quest.games g'); for (const w of ['сосной', 'барсук', p_key]) assert.ok(!JSON.stringify(rows).includes(w), w);
  for (const p_token of [P1, H1]) assert.ok(!/_box|сосной|барсук/.test(JSON.stringify(await ok('quest_load', {p_token}))));
  assert.equal((await pool.query("select quest.unbox(player_box, 'другой ключ') v from quest.games limit 1")).rows[0].v, null) });
await test('анкету и фото видит только автор, черновик не открывается как игра', async () => {
  for (const p_game of ['one', 'draft']) { await ok('quest_author_form', {p_key, p_game, p_title: 'Имя', p_answers: 'АНКЕТА'}); await ok('quest_author_photo_set', {p_key, p_game, p_name: 'фото', p_data: px}) }
  const l = await ok('quest_author_list', {p_key}); assert.deepEqual(l.map(g => [g.id, g.live, g.photos.length]).sort(), [['draft', false, 1], ['one', true, 1], ['two', true, 0]]);
  for (const p_token of [P1, H1]) { assert.ok(!JSON.stringify(await ok('quest_load', {p_token})).includes('АНКЕТА')); assert.equal(await ok('quest_file', {p_token, p_name: 'фото'}), null) }
  await ok('quest_author_form', {p_key, p_game: 'one', p_title: 'Имя', p_answers: 'АНКЕТА', p_welcome: ' Привет '}); assert.deepEqual(await ok('quest_hello', {p_game: 'one'}), {title: 'Игра ONE', text: 'Привет', lang: null});
  /* имена героев из анкеты попадают в игру, и только в свою */
  await ok('quest_author_form', {p_key, p_game: 'one', p_title: 'Имя', p_answers: 'АНКЕТА', p_art: {names: {a: ['Новое', 'Имя']}}});
  assert.deepEqual((await pool.query("select id from quest.games where player->'names' is not null")).rows, [{id: 'one'}]);
  assert.equal(await ok('quest_hello', {p_game: 'draft'}), null); assert.equal((await login('draft', '')).ok, false);
  await ok('quest_author_delete', {p_key, p_game: 'draft'}); assert.equal((await ok('quest_author_list', {p_key})).length, 2); assert.equal((await pool.query("select count(*)::int n from quest.photos where game='draft'")).rows[0].n, 0) });
await test('по ссылке на анкету можно только отправить ответы, один раз и в свою игру', async () => {
  for (const p_game of ['fa', 'fb']) await ok('quest_author_form', {p_key, p_game, p_title: 'СЕКРЕТНОЕ-ИМЯ', p_answers: 'АНКЕТА', p_brief: {old: p_game}});
  const l1 = (await ok('quest_author_link', {p_key, p_game: 'fa', p_on: true})).link; await ok('quest_author_link', {p_key, p_game: 'fb', p_on: true}); assert.match(l1, /^[0-9a-f]{40}$/);
  const mine = async id => (await ok('quest_author_list', {p_key})).find(g => g.id === id), jpg = Buffer.from([255, 216, 255, 224, 1]).toString('base64');
  assert.ok(!(await pool.query('select f::text t from quest.forms f')).rows.some(r => r.t.includes(l1))); assert.equal((await mine('fa')).link, l1);
  assert.deepEqual(await ok('quest_brief_open', {p_link: l1}), {ok: true});
  for (const p_link of ['', null, 'x', l1.slice(1), P1, "' or 1=1 --"]) { await no('quest_brief_open', {p_link}, /no_link/); await no('quest_brief_send', {p_link, p_brief: {}}, /no_link/); await no('quest_brief_photo', {p_link, p_name: 'a', p_data: jpg}, /no_link/) }
  await no('quest_brief_photo', {p_link: l1, p_name: 'a', p_data: Buffer.from('<svg onload=1>').toString('base64')}, /bad_file/); await no('quest_brief_photo', {p_link: l1, p_name: 'a', p_data: 'A'.repeat(3000004)}, /too_long/);
  for (let i = 0; i < 40; i++) await ok('quest_brief_photo', {p_link: l1, p_name: 'p' + i, p_data: jpg}); await no('quest_brief_photo', {p_link: l1, p_name: 'лишнее', p_data: jpg}, /too_many/);
  await no('quest_brief_send', {p_link: l1, p_brief: [1]}, /bad_brief/); await no('quest_brief_send', {p_link: l1, p_brief: {a: 'x'.repeat(200001)}}, /too_long/);
  await ok('quest_brief_send', {p_link: l1, p_brief: {new: 1}}); await no('quest_brief_send', {p_link: l1, p_brief: {evil: 1}}, /already_sent/); await no('quest_brief_photo', {p_link: l1, p_name: 'p1', p_data: jpg}, /already_sent/);
  const a = await mine('fa'); assert.deepEqual([a.brief, a.title, (await mine('fb')).brief], [{new: 1}, 'СЕКРЕТНОЕ-ИМЯ', {old: 'fb'}]);
  const form = p_sent => ({p_key, p_game: 'fa', p_title: 'a', p_answers: 'b', p_brief: {mine: 1}, p_sent}); await no('quest_author_form', form(null), /brief_changed/); await ok('quest_author_form', form(a.sent));
  await ok('quest_author_link', {p_key, p_game: 'fa', p_on: false}); await no('quest_brief_open', {p_link: l1}, /no_link/);
  for (const k of ['', null, l1, P1]) { await no('quest_author_link', {p_key: k, p_game: 'fa', p_on: true}, /bad_author_key/); await no('quest_author_open', {p_key: k, p_game: 'one', p_role: 'host'}, /bad_author_key/) }
  for (const p_game of ['fa', 'fb']) await ok('quest_author_delete', {p_key, p_game}) });
await test('проверка игры идёт в отдельной копии и не меняет настоящую', async () => {
  const before = (await pool.query("select state, ver from quest.games where id = 'one'")).rows, h = await ok('quest_author_open', {p_key, p_game: 'one', p_role: 'host'}), p = await ok('quest_author_open', {p_key, p_game: 'one', p_role: 'player'});
  assert.equal(h.id, p.id); await ok('quest_host_set', {p_token: h.token, p_patch: {loc: {at: 2, max: 2}, h: {x: {fl: 0}}}}); assert.equal((await ok('quest_state', {p_token: p.token, p_ver: 0})).state.at, 2);
  assert.ok(!('host' in await ok('quest_load', {p_token: p.token}))); await no('quest_host_set', {p_token: p.token, p_patch: {}}, /host_only/); assert.ok(await ok('quest_file', {p_token: p.token, p_name: 'one-pic'}));
  assert.deepEqual((await pool.query("select state, ver from quest.games where id = 'one'")).rows, before); assert.ok(!(await ok('quest_author_list', {p_key})).some(g => g.id === h.id)); assert.equal((await login(h.id, 'барсук-на-луне-22')).ok, false);
  await no('quest_author_open', {p_key, p_game: h.id, p_role: 'host'}, /need_pack/); await no('quest_author_open', {p_key, p_game: 'one', p_role: 'evil'}, /bad_role/);
  await pool.query('delete from quest.sessions where game = $1', [h.id]); const again = await ok('quest_author_open', {p_key, p_game: 'one', p_role: 'player'}); assert.notEqual(again.id, h.id); assert.equal((await ok('quest_state', {p_token: again.token, p_ver: 0})).state.at, 0); assert.equal((await pool.query('select count(*)::int n from quest.games where test_of is not null')).rows[0].n, 1) });
await test('короткие и одинаковые пароли не принимаются', async () => {
  await no('quest_author_save', {p_key, p_game: 'tri', p_player_pw: 'кот', p_host_pw: 'барсук-на-луне', ...pack('T')}, /short_password/);
  await no('quest_author_save', {p_key, p_game: 'tri', p_player_pw: 'барсук на луне', p_host_pw: 'Барсук-на-луне', ...pack('T')}, /same_password/);
  await no('quest_author_save', {p_key, p_game: 'one', p_player_pw: 'барсук-на-луне-22', p_host_pw: '', p_player: null, p_host: null}, /same_password/) });
await test('новая версия игры сохраняет ход, смена пароля игроков закрывает их старый вход', async () => {
  await ok('quest_author_save', {p_key, p_game: 'one', p_player_pw: '', p_host_pw: '', ...pack('ONE')}); assert.equal((await ok('quest_state', {p_token: P1, p_ver: 0})).state.at, 1);
  await ok('quest_author_save', {p_key, p_game: 'one', p_player_pw: 'выдра-на-самокате-5', p_host_pw: '', p_player: null, p_host: null});
  const g = (await ok('quest_author_list', {p_key})).find(g => g.id === 'one'); assert.deepEqual([g.pp, g.hp], ['выдра-на-самокате-5', 'барсук-на-луне-22']);
  await no('quest_load', {p_token: P1}, /no_session/); await ok('quest_load', {p_token: H1}); assert.equal((await login('one', 'ежик-под-сосной-11')).ok, false); assert.equal((await login('one', 'выдра на самокате 5')).role, 'player') });
await test('закрытая игра никого не пускает, неверный пароль этого не выдаёт', async () => {
  await ok('quest_author_close', {p_key, p_game: 'two', p_closed: true}); await no('quest_load', {p_token: H2}, /no_session/);
  assert.equal((await login('two', 'жираф-в-лифте-44')).error, 'closed'); assert.equal((await login('two', 'не-тот-пароль')).error, 'bad'); assert.equal(await ok('quest_hello', {p_game: 'two'}), null);
  await ok('quest_author_close', {p_key, p_game: 'two', p_closed: false}); assert.equal((await login('two', 'жираф-в-лифте-44')).role, 'host') });
await test('анкета без названия: имя для ссылки меняется вместе с фото, ссылка клиента работает', async () => {
  await ok('quest_author_form', {p_key, p_game: 'new-abcdefgh-1234', p_title: '', p_answers: ''}); const {link} = await ok('quest_author_link', {p_key, p_game: 'new-abcdefgh-1234', p_on: true});
  await ok('quest_author_photo_set', {p_key, p_game: 'new-abcdefgh-1234', p_name: 'a.jpg', p_data: '/9j/AAAA'});
  const re = (p_game, p_new, k = p_key) => ({p_key: k, p_game, p_new});
  await no('quest_author_rename', re('new-abcdefgh-1234', 'fair', H1), /bad_author_key/); await no('quest_author_rename', re('new-abcdefgh-1234', 'one'), /id_taken/); await no('quest_author_rename', re('one', 'fair'), /live_game/); await no('quest_author_rename', re('new-abcdefgh-1234', 'Ярмарка'), /bad_game_id/); await no('quest_author_rename', re('nope', 'fair'), /bad_game_id/);
  await ok('quest_author_rename', re('new-abcdefgh-1234', 'fair')); await ok('quest_brief_open', {p_link: link});
  await ok('quest_brief_send', {p_link: link, p_brief: {client: {name: 'Анна'}}});
  const all = await ok('quest_author_list', {p_key}), g = all.find(g => g.id === 'fair'); assert.deepEqual([g.photos, g.brief.client.name, !!g.sent], [['a.jpg'], 'Анна', true]); assert.ok(!all.some(g => g.id === 'new-abcdefgh-1234')); await ok('quest_author_delete', {p_key, p_game: 'fair'}) });
await test('сброс начинает игру заново и не трогает остальное', async () => {
  await no('quest_author_reset', {p_key: H1, p_game: 'one'}, /bad_author_key/); await no('quest_author_reset', {p_key, p_game: 'nope'}, /need_pack/);
  const row = async () => (await pool.query("select player, host, player_hash, host_hash, player_box, plays from quest.games where id = 'one'")).rows[0], kept = await row();
  await pool.query(`update quest.games set state = state || '{"at":1,"max":1,"cl":[0],"seen":["0-1"],"fight":{"k":"x","h":1,"r":1}}' where id = 'one'`);
  const {run} = await ok('quest_author_reset', {p_key, p_game: 'one'}), st = (await ok('quest_state', {p_token: H1, p_ver: 0})).state;
  assert.deepEqual([st.at, st.max, st.cl, st.seen, st.fight, st.run], [0, 0, [], undefined, undefined, run]); assert.deepEqual(await row(), kept);
  assert.equal((await pool.query("select count(*)::int n from quest.games where test_of = 'one'")).rows[0].n, 0);
  assert.equal((await ok('quest_host_set', {p_token: H1, p_patch: {loc: {at: 1, max: 1}}})).state.run, run);
  const g = (await ok('quest_author_list', {p_key})).find(g => g.id === 'one'); assert.deepEqual([g.step, g.found, g.run], [2, 0, run]) });
await test('перебор кодов улик останавливается', async () => {
  const t = (await login('one', 'выдра на самокате 5')).token; let last;
  for (let i = 0; i < 26; i++) last = await ok('quest_code', {p_token: t, p_code: String(900 + i)}); assert.equal(last.error, 'wait');
  await pool.query("delete from quest.attempts where kind='code'"); assert.equal((await ok('quest_code', {p_token: t, p_code: '111'})).i, 0) });
await test('перебор паролей останавливается, даже если слать попытки пачкой', async () => {
  ip = '6.6.6.6'; const r = await Promise.all(Array.from({length: 40}, (_, i) => login('one', 'перебор-' + i)));
  assert.equal(r.filter(x => x.error === 'bad').length, 15); assert.equal((await login('one', 'выдра на самокате 5')).error, 'wait');
  ip = '7.7.7.7'; assert.equal((await login('one', 'выдра на самокате 5')).ok, true) });
await test('сыгранная игра считается один раз, проверка автора не считается', async () => {
  const plays = async () => (await ok('quest_author_list', {p_key})).find(g => g.id === 'two').plays, go = (p_token, at, max = at) => ok('quest_host_set', {p_token, p_patch: {loc: {at, max}}});
  const h = (await login('two', 'жираф-в-лифте-44')).token, copy = (await ok('quest_author_open', {p_key, p_game: 'two', p_role: 'host'})).token;
  await go(h, 0); const was = await plays(); await go(copy, 2); assert.equal(await plays(), was);
  await go(h, 1); assert.equal(await plays(), was); await go(h, 2); await go(h, 1, 2); await go(h, 2); assert.equal(await plays(), was + 1);
  await go(h, 0); await go(h, 2); assert.equal(await plays(), was + 1);
  await pool.query("update quest.games set played_at = now() - interval '1 day' where id = 'two'"); await go(h, 0); await go(h, 2); assert.equal(await plays(), was + 2) });
await pool.end(); console.log('Всё в порядке');
