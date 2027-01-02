/* Промпты для картинок: кого рисовать, берём из анкеты и файла игры, шаблоны приходят из базы под ключом автора */
import {COLORS} from './brief.js?v=20270102-1';
import {parts, rename, fill as named, tagged} from './hero-names.js?v=20270102-1';

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const clean = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

const who = p => {
  if (p.kind === 'Не человек') return 'a friendly non-human creature character';
  const g = p.kind === 'Она' ? 0 : p.kind === 'Он' ? 1 : 2;
  return !p.age ? ['a woman', 'a man', ''][g] : p.age < 13 ? `${p.age}-year-old ${['girl', 'boy', 'child'][g]}` : p.age < 18 ? `${p.age}-year-old teenage ${['girl', 'boy', 'person'][g]}` : `${['woman', 'man', 'person'][g]}, about ${p.age} years old`;
};
const spot = l => { const x = +l.x, y = +l.y, v = y < 34 ? 'upper' : y > 66 ? 'lower' : 'middle', h = x < 34 ? 'left' : x > 66 ? 'right' : 'centre'; return (v === 'middle' && h === 'centre' ? 'centre' : `${v} ${h}`) + ` (about ${Math.round(x)}% from the left, ${Math.round(y)}% from the top)` };

/* Чтобы герои не выходили близнецами: у каждого свой цвет, крой, поза и своя вещь сыщика */
const CUT = ['long tailored coat with a high collar over a fitted waistcoat', 'hooded cape over a layered tunic with a wide sash', 'short cropped jacket with puffed sleeves over a patterned top', 'loose belted shirt with rolled-up sleeves, one shoulder guard and a scarf', 'asymmetric wrap robe with a shoulder cape', 'sleeveless long vest over a thick knitted sweater', 'double-breasted short coat with wide cuffs', 'poncho over a simple travelling outfit'];
const POSE = ['calm upright stance, looking closely at something in the hands', 'open welcoming stance, one hand on the hip', 'playful stance, weight on one leg, head slightly tilted', 'energetic stance, one foot forward, ready to run', 'thoughtful stance, hand at the chin', 'proud stance, chin up, arms folded', 'light turn to the side, looking back over the shoulder', 'leaning forward with curiosity'];
const CLUE = ['a brass magnifying glass', 'a ring of old keys', 'a small notebook covered in sketches', 'a little hand lantern', 'a pocket watch', 'a rolled map', 'a spyglass', 'a pouch of chalk for marking footprints'];

/* Промпт целиком на английском: описание режем на части, русские берём из готовых переводов, недостающие отдаём наверх */
const RU = /[\u0400-\u04ff]/, LABEL = {'обязательно: ': 'must have: ', 'с собой: ': 'carries: '};
export const isRussian = s => RU.test(s);
function english(text, dict, used, need) {
  return text.split('\n').map(line => line.split('; ').map(part => {
    const k = Object.keys(LABEL).find(l => part.startsWith(l)), t = (k ? part.slice(k.length) : part).trim();
    let en = t;
    if (RU.test(t)) { en = Object.hasOwn(dict, t) ? dict[t] : ''; if (en) used[t] = en; else need.add(t) }
    return (k ? LABEL[k] : '') + en;
  }).join('; ')).join('\n');
}

/* кто из участников каким героем играет: сначала по имени, остальные по порядку */
function pairUp(players, heroes) {
  const left = [...heroes || []], same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
  const match = p => { const i = left.findIndex(h => same(h.name, p.hero) || same(h.name, p.name)); return i < 0 ? null : left.splice(i, 1)[0] };
  const pairs = (players || []).map(p => [p, match(p)]);
  if (left.length && left.length === pairs.filter(x => !x[1]).length) for (const x of pairs) x[1] ||= left.shift();
  return {pairs, left};
}
/* имена героев из анкеты для игры: {id: [имя, прозвище]}. old: имена поменяли, а в файле игры для них нет меток */
export function gameNames(A, heroes) {
  const own = pairUp(A?.players, heroes).pairs.filter(([p, h]) => h && p.hero !== p.name).map(([p, h]) => { const [n, k] = parts(p.hero), same = (x, y) => clean(x).toLowerCase() === clean(y).toLowerCase(); return [h.id, [same(n, h.name) ? h.name : n, same(k, h.nick) ? h.nick : k], h] });
  return tagged(heroes) ? {names: Object.fromEntries(own)} : {old: own.some(([, n, h]) => !clean(h.name).toLowerCase().startsWith(n[0].toLowerCase()))};
}
/* тексты игры без меток: имена подставлены, все герои на месте */
function plain(pack, names) {
  if (!pack) return pack;
  const {player, host} = pack, heroes = (player?.heroes || []).map(h => rename(h, names[h.id], player.lang)), H = Object.fromEntries(heroes.map(h => [h.id, h]));
  const text = JSON.stringify({locs: host?.locs, scenes: host?.scenes, foes: host?.foes}).replace(/\[\[[\w*]+:([\s\S]*?)\|[\s\S]*?\]\]/g, '$1');
  return {player: {title: player?.title, map: player?.map, heroes}, host: JSON.parse(named(text, H, player?.lang))};
}

/* A — ответы анкеты (forArt из brief.js), own — правки автора: {worlds: [id], extra, desc: {ключ: текст}, en: {по-русски: перевод}, photo: {ключ: да/нет}, add: [{key, title}], hide: [ключ]} */
export function build(kit, own, A, pack) {
  const {pairs, left} = pairUp(A?.players, pack?.player?.heroes);
  pack = plain(pack, gameNames(A, pack?.player?.heroes).names || {});
  const full = h => clean([h.name, h.nick].filter(Boolean).join(' '));
  const now = h => h && pack.player.heroes.find(x => x.id === h.id);
  pairs.forEach(x => { x[1] = now(x[1]) }); left.forEach((h, i) => { left[i] = now(h) });
  const desc = own.desc || {}, ready = kit.ready?.[pack?.player?.title] || {}, dict = own.en || {}, en = {}, items = [];
  const byName = n => kit.worlds.find(w => w.name === n), picked = (A?.worlds || []).map(byName).filter(Boolean);
  const mine = (own.worlds || [own.world]).map(id => kit.worlds.find(w => w.id === id)).filter(Boolean), chosen = mine.length ? mine : picked.length ? picked : [kit.worlds[0]];
  /* первый мир основной, остальные добавляют элементы. Детектив среди добавленных задаёт настроение, а не место */
  const isMood = w => w.id === 'detective' && w !== chosen[0], places = chosen.filter(w => !isMood(w)), base = places[0], more = places.slice(1), mood = chosen.some(isMood);
  const mix = {...base, world: base.world + more.map(w => ', with elements of ' + w.world).join('') + (mood ? ', with the mood of a cosy detective mystery' : ''),
    mat: base.mat + more.map(w => ', with touches of ' + w.mat).join('') + (mood ? ', with small detective details like a magnifying glass or a notebook' : ''),
    /* на карте каждое третье место из добавленных миров, остальные из основного */
    locs: base.locs.map((l, i) => more.length && i % 3 === 2 && more[(i - 2) / 3 % more.length].locs[i] || l)};
  const extra = own.extra ?? [mine.length ? '' : ready.extra || A?.own, clean(A?.with)].filter(Boolean).join('; ');
  const extraNeed = new Set(), extraEn = english(extra, dict, en, extraNeed);
  const look = mine.length ? mix : {...mix, ...ready.world}, W = {...look, world: look.world + (extraEn ? ', ' + extraEn : '')}, soft = !A || A.players.some(p => p.age && p.age < 12);
  const push = (kind, key, name, sub, text, more = {}) => { if (!(own.hide || []).includes(key)) items.push({kind, key, title: name, sub, desc: desc[key] ?? ready[more.id || key] ?? text, own: key in desc, ...more}) };

  const locs = pack?.host?.locs || [];
  const spots = locs.length ? locs.map(spot) : kit.spots;
  push('map', 'map', 'Карта мира', locs.length ? 'Места из игры, по одному в строке' : 'Места выбранного мира, по одному в строке', (locs.length ? locs.map(l => clean(l.nm) + '. ' + clean(l.d)) : mix.locs.map(l => l[1])).join('\n'), {ratio: '3:2', file: pack ? pack.player?.map || 'map' : ''});

  /* цвет из анкеты; кому не выбрали, тому первый свободный */
  const free = COLORS.filter(c => !pairs.some(([p]) => p.color === c[0]));
  const hues = pairs.map(([p, h]) => COLORS.find(c => c[0] === p.color) || (h?.acc ? null : free.shift() || COLORS[0]));
  /* главным бывает материал, а застёжки и мелочи только добавкой */
  const fabrics = base.mat.split(/, | and /), cloth = fabrics.filter(f => !/clasp|button|rope|pipe|seam|bandana|goggle|watch|wreath|pearl|emblem|glove/.test(f)), sew = i => { const n = fabrics.indexOf(cloth[i % cloth.length] ?? fabrics[0]); return [`mostly ${fabrics[n]}`, fabrics.length > 1 && `a little ${fabrics.filter((_, j) => j !== n).join(' and ')}`, ...more.map(w => 'touches of ' + w.mat), mood && `one detective item: ${CLUE[i % CLUE.length]}`].filter(Boolean).join(', ') };
  /* готовое описание уже говорит, во что герой одет: ему меняем только цвет */
  const dress = (key, i, h) => { const c = hues[i], told = key in desc || !!ready['hero:' + h?.id]; if (!c) return {}; return {hue: c[0], color: c[4], costume: `the whole costume is clearly ${c[4]}, this is the hero's signature colour, neutral leather and metal only as small details; ${told ? '' : CUT[i % CUT.length] + '; '}${told ? look.mat : sew(i)}`, pose: told ? '' : POSE[i % POSE.length]} };
  const hero = (key, name, sub, text, i, h, p) => push('hero', key, name, sub, text, {id: h && 'hero:' + h.id, file: h?.art || '', ratio: '2:3', color: h?.acc ? [h.acc, h.acc2].filter(Boolean).join(' and ') : kit.colors[i % kit.colors.length],
    young: !p?.age || p.age < 18, ...(p ? {pid: p.id, ...dress(key, i, h)} : {}), photo: own.photo?.[key] ?? !!(p && p.like !== 'Полностью придуманный'), near: p?.like === 'Немного похож'});
  pairs.forEach(([p, h], i) => hero('hero:' + p.name.toLowerCase(), h ? full(h) : p.hero, [h?.title || cap(p.role), p.name].filter(Boolean).join(' · '),
    [who(p), clean(h?.title || p.role), p.look && 'обязательно: ' + p.look, p.item && 'с собой: ' + p.item, p.traits].filter(Boolean).join('; '), i, h, p));
  left.forEach((h, i) => hero('hero:' + h.id, full(h), clean(h.title), [clean(h.title), ...(h.skills || []).map(s => clean(s[1]))].filter(Boolean).join('; '), pairs.length + i, h));

  if (A?.villain) push('vil', 'villain', 'Злодей', 'Кто мешает героям', clean(A.villain), {ratio: '2:3'});
  const seen = new Set(), side = (name, text) => { name = clean(name); const k = name.toLowerCase(); if (!name || name === 'Вы' || name.includes('{') || seen.has(k)) return; seen.add(k); push('side', 'side:' + k, name, 'Из истории', [name, clean(text)].filter(Boolean).join('. '), {ratio: '2:3'}) };
  for (const sc of pack?.host?.scenes || []) for (const b of sc.beats || []) { if (b?.who) side(b.who, b.v); if (Array.isArray(b?.o)) for (const o of b.o) if (o?.who) side(o.who, o.v) }
  for (const f of pack?.host?.foes || []) side(f.nm, '');
  if (A?.npc) push('side', 'npc', 'Кого ещё встретить', 'Из анкеты', clean(A.npc), {ratio: '2:3'});
  for (const x of own.add || []) push('side', x.key, x.title, 'Добавлено вручную', '', {ratio: '2:3', added: true});

  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? '').split('\n').filter(l => l.trim()).join('\n');
  const taboo = Object.entries(kit.taboo).filter(([k]) => A?.taboo.includes(k)).map(x => x[1]);
  for (const it of items) {
    const avoid = [kit.avoid.base, it.kind === 'map' ? kit.avoid.map : kit.avoid.char, ...taboo, soft ? kit.avoid.soft : ''].filter(Boolean).join(', '), need = new Set(extraNeed), full = english(it.desc, dict, en, need), text = full.trim().replace(/\.$/, '');
    const o = {...W, avoid, kind: soft ? kit.kind : '', young: it.young ? kit.young : '', color: it.color, face: it.photo ? kit.face[it.near ? 'some' : 'same'] : '',
      desc: it.kind === 'map' ? full.split('\n').filter(l => l.trim()).map((l, i) => `${i + 1}. ${cap(spots[i] || 'elsewhere')}: ${l.trim().replace(/\.$/, '')}.`).join('\n') : text};
    if (it.costume) Object.assign(o, {mat: it.costume, color: `${it.color} in several shades`, light: `${W.light}, soft ${it.color} glow around the character`, pal: `${it.color} for the character, ${W.pal} only for the background`, desc: [text, it.pose].filter(Boolean).join('; ')});
    o.body = fill(kit.body, o); o.style = fill(kit.style, o);
    it.need = it.desc.trim() ? [...need] : []; it.text = it.need.length ? it.desc : full; it.prompt = text && !it.need.length ? fill(kit.tpl[it.kind], o) : '';
  }
  const ask = kit.ask + JSON.stringify({world: W.world, like: A?.like || '', mood: A?.mood || '', story: A?.goal || '', villain: A?.villain || '', items: items.map(i => ({key: i.key, name: i.title, about: i.sub, color: i.costume ? i.color : undefined, draft: i.desc}))}, null, 1);
  return {items, en, need: [...new Set(items.flatMap(i => i.need))], ask, worlds: chosen.map(w => w.id), extra: extraNeed.size ? extra : extraEn, known: !!A || !!pack};
}

/* Ответ Claude: берём только известные ключи и только текст */
export function readReply(text, items) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}'); let d;
  try { d = JSON.parse(text.slice(a, b + 1)) } catch { return null }
  const out = {};
  for (const {key} of items) { const v = Array.isArray(d[key]) ? d[key].join('\n') : d[key]; if (typeof v === 'string' && v.trim()) out[key] = v.trim().slice(0, 3000) }
  return Object.keys(out).length ? out : null;
}
