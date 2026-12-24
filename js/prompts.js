/* Промпты для картинок: кого рисовать, берём из анкеты и файла игры, шаблоны приходят из базы под ключом автора */
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const clean = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const title = s => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

/* Текст анкеты: заголовки разделов заглавными, дальше строки «вопрос: ответ» */
export function readAnswers(text) {
  const secs = []; let s;
  for (const l of String(text || '').replace(/\r|\u00a0/g, m => m === '\r' ? '' : ' ').split('\n').map(x => x.trim())) {
    if (!l || l === 'ОПРОСНИК ДЛЯ НОВОЙ ИГРЫ') continue;
    if (l === l.toUpperCase() && /\p{L}/u.test(l) && (l.startsWith('ГЕРОЙ: ') || !/[:?]/.test(l))) secs.push(s = {t: l, rows: []}); else s?.rows.push(l);
  }
  const find = t => secs.find(x => x.t === t), at = secs.findIndex(x => x.t === 'МИР');
  if (at < 0) return null;
  const val = (sec, q) => { const r = sec?.rows.find(r => r.startsWith(q) && /^[:\s]/.test(r.slice(q.length) || ' ')); return r ? r.slice(q.length).replace(/^:?\s*/, '') : '' };
  const heroes = secs.filter(x => x.t.startsWith('ГЕРОЙ: ')), end = secs.findIndex((x, i) => i > at && (x.t.startsWith('ГЕРОЙ: ') || x.t === 'КАК ИГРАЕМ' || x.t === 'ИСТОРИЯ')), story = find('ИСТОРИЯ');
  return {
    worlds: val(find('МИР'), 'Мир').split(' + ').filter(Boolean), own: val(find('МИР'), 'Свой вариант мира'), mood: val(find('МИР'), 'Какое настроение у игры?'), taboo: val(find('МИР'), 'Чего в игре быть не должно?'),
    goal: val(story, 'О чём будет история?'), villain: val(story, 'Кто мешает героям?'), npc: val(story, 'Кого ещё встретить в игре?'),
    players: secs.slice(at + 1, end < 0 ? undefined : end).map((p, i) => {
      const h = heroes[i], name = val(h, 'Играет') || title(p.t);
      return {name, age: parseInt(val(p, 'Возраст')) || 0, kind: val(p, 'Герой в игре'), look: val(p, 'Что обязательно сохранить или добавить во внешности?'), like: val(p, 'Насколько герой похож на человека?'),
        hero: h ? title(h.t.slice(7)) : name, role: val(h, 'Кем будет в игре'), item: val(h, 'Предмет или спутник'), traits: val(h, 'Характер')};
    })
  };
}

const who = p => {
  if (p.kind === 'Не человек') return 'a friendly non-human creature character';
  const g = p.kind === 'Она' ? 0 : p.kind === 'Он' ? 1 : 2;
  return !p.age ? ['a woman', 'a man', ''][g] : p.age < 13 ? `${p.age}-year-old ${['girl', 'boy', 'child'][g]}` : p.age < 18 ? `${p.age}-year-old teenage ${['girl', 'boy', 'person'][g]}` : `${['woman', 'man', 'person'][g]}, about ${p.age} years old`;
};
const spot = l => { const x = +l.x, y = +l.y, v = y < 34 ? 'upper' : y > 66 ? 'lower' : 'middle', h = x < 34 ? 'left' : x > 66 ? 'right' : 'centre'; return (v === 'middle' && h === 'centre' ? 'centre' : `${v} ${h}`) + ` (about ${Math.round(x)}% from the left, ${Math.round(y)}% from the top)` };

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

/* own — правки автора: {world, extra, desc: {ключ: текст}, en: {по-русски: перевод}, photo: {ключ: да/нет}, add: [{key, title}], hide: [ключ]} */
export function build(kit, own, answers, pack) {
  const A = readAnswers(answers), desc = own.desc || {}, ready = kit.ready?.[pack?.player?.title] || {}, dict = own.en || {}, en = {}, items = [];
  const byName = n => kit.worlds.find(w => w.name === n), picked = (A?.worlds || []).map(byName).filter(Boolean);
  const base = kit.worlds.find(w => w.id === own.world) || picked[0] || kit.worlds[0], extra = own.extra ?? (own.world ? '' : ready.extra ? ready.extra : picked[1] ? 'blended with ' + picked[1].world : A?.own || '');
  const extraNeed = new Set(), extraEn = english(extra, dict, en, extraNeed);
  const look = own.world ? base : {...base, ...ready.world}, W = {...look, world: look.world + (extraEn ? ', ' + extraEn : '')}, soft = !A || A.players.some(p => p.age && p.age < 12);
  const push = (kind, key, name, sub, text, more = {}) => { if (!(own.hide || []).includes(key)) items.push({kind, key, title: name, sub, desc: desc[key] ?? ready[more.id || key] ?? text, own: key in desc, ...more}) };

  const locs = pack?.host?.locs || [];
  const spots = locs.length ? locs.map(spot) : kit.spots;
  push('map', 'map', 'Карта мира', locs.length ? 'Места из игры, по одному в строке' : 'Места выбранного мира, по одному в строке', (locs.length ? locs.map(l => clean(l.nm) + '. ' + clean(l.d)) : base.locs.map(l => l[1])).join('\n'), {ratio: '3:2'});

  const left = [...(pack?.player?.heroes || [])], same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
  const match = p => { const i = left.findIndex(h => same(h.name, p.hero) || same(h.name, p.name)); return i < 0 ? null : left.splice(i, 1)[0] };
  const pairs = (A?.players || []).map(p => [p, match(p)]);
  if (left.length && left.length === pairs.filter(x => !x[1]).length) for (const x of pairs) x[1] ||= left.shift();
  const hero = (key, name, sub, text, i, h, p) => push('hero', key, name, sub, text, {id: h && 'hero:' + h.id, ratio: '2:3', color: h?.acc ? [h.acc, h.acc2].filter(Boolean).join(' and ') : kit.colors[i % kit.colors.length],
    young: !p?.age || p.age < 18, photo: own.photo?.[key] ?? !!(p && p.like !== 'Полностью придуманный'), near: p?.like === 'Немного похож'});
  pairs.forEach(([p, h], i) => hero('hero:' + p.name.toLowerCase(), h?.name || p.hero, [h?.title || cap(p.role), p.name].filter(Boolean).join(' · '),
    [who(p), clean(h?.title || p.role), p.look && 'обязательно: ' + p.look, p.item && 'с собой: ' + p.item, p.traits].filter(Boolean).join('; '), i, h, p));
  left.forEach((h, i) => hero('hero:' + h.id, clean(h.name), clean(h.title), [clean(h.title), ...(h.skills || []).map(s => clean(s[1]))].filter(Boolean).join('; '), pairs.length + i, h));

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
    o.body = fill(kit.body, o); o.style = fill(kit.style, o);
    it.need = it.desc.trim() ? [...need] : []; it.prompt = text && !it.need.length ? fill(kit.tpl[it.kind], o) : '';
  }
  const ask = kit.ask + JSON.stringify({world: W.world, mood: A?.mood || '', story: A?.goal || '', villain: A?.villain || '', items: items.map(i => ({key: i.key, name: i.title, about: i.sub, draft: i.desc}))}, null, 1);
  return {items, en, need: [...new Set(items.flatMap(i => i.need))], ask, world: base.id, extra, known: !!A || !!pack};
}

/* Ответ Claude: берём только известные ключи и только текст */
export function readReply(text, items) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}'); let d;
  try { d = JSON.parse(text.slice(a, b + 1)) } catch { return null }
  const out = {};
  for (const {key} of items) { const v = Array.isArray(d[key]) ? d[key].join('\n') : d[key]; if (typeof v === 'string' && v.trim()) out[key] = v.trim().slice(0, 3000) }
  return Object.keys(out).length ? out : null;
}
