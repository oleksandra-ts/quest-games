/* Имена героев, которые автор меняет в анкете. Игра хранит их отдельно (player.names: {id: [имя, прозвище]}),
   а в текстах на месте имени стоит метка: {r} именительный падеж, {r:g} родительный, {r:d} дательный,
   {r:a} винительный, {r:i} творительный, {r:p} предложный. Метки есть у игр, где у героев указан sex: 'f' или 'm' */
export const tagged = heroes => !!heroes?.length && heroes.every(h => h.sex === 'f' || h.sex === 'm');

/* «Мила Сухие Носки» → ['Мила', 'Сухие Носки']; обращение остаётся при имени: «Леди Марго Пятая Чашка» */
const CALL = /^(леди|лорд|сэр|сир|мисс|миссис|мистер|мадам|месье|капитан|барон|баронесса|граф|графиня|принц|принцесса|король|королева|доктор|профессор|мастер|дон|донна|дядя|т[её]тя|баба|дед|бабушка|дедушка)$/i;
export function parts(full) {
  const w = String(full || '').replace(/[«»"“”„(),]/g, ' ').replace(/[<>{}[\]|]/g, '').trim().split(/\s+/), n = w.length > 1 && CALL.test(w[0]) ? 2 : 1;
  return [w.slice(0, n).join(' '), w.slice(n).join(' ')];
}

/* окончания: родительный, дательный, винительный, творительный, предложный. Что не склоняется, остаётся как есть */
const CASE = {g: 0, d: 1, a: 2, i: 3, p: 4}, ROOT = {павел: 'Павл', лев: 'Льв', пётр: 'Петр'};
function word(s, sex, k) {
  const put = (cut, ends) => s.slice(0, s.length - cut) + ends.split(' ')[k], low = s.toLowerCase(), hiss = /[жчшщц].?$/.test(low);
  if (!/[а-яё]$/i.test(s)) return s;
  if (/ия$/.test(low)) return put(1, 'и и ю ей и');
  if (/я$/.test(low)) return put(1, 'и е ю ей е');
  if (/а$/.test(low)) return put(1, `${/[гкхжчшщ]а$/.test(low) ? 'и' : 'ы'} е у ${hiss ? 'ей' : 'ой'} е`);
  if (sex !== 'm') return s;
  if (/ший$/.test(low)) return put(2, 'его ему его им ем');
  if (/ый$/.test(low)) return put(2, 'ого ому ого ым ом');
  if (/ий$/.test(low)) return put(1, 'я ю я ем и');
  if (/[йь]$/.test(low)) return put(1, 'я ю я ем е');
  if (/[аеёиоуыэюя]$/.test(low)) return s;
  s = ROOT[low] || s; return put(0, `а у а ${hiss ? 'ем' : 'ом'} е`);
}
export const decline = (name, sex, c) => c in CASE ? name.split(/([\s-]+)/).map((w, i) => i % 2 ? w : word(w, sex, CASE[c])).join('') : name;

/* герой с новым именем: name короткое, для сценария; nick прозвище, вместе с ним это полное имя; title только род занятий.
   В файле игры прозвище может стоять в начале подписи: «Сухие Носки, юнга» */
export function rename(h, now) {
  const [name, nick] = now || [h.name, h.nick], n = name || h.name, role = h.nick && h.title.startsWith(h.nick) ? h.title.slice(h.nick.length).replace(/^,\s*/, '') : h.title;
  return {...h, name: n, nick: nick || '', title: h.nick ? role.charAt(0).toUpperCase() + role.slice(1) : h.title, ...(h.sex ? {acuse: decline(n, h.sex, 'a')} : {})};
}
/* подставляет имена вместо меток */
export const fill = (s, H) => s.includes('{') ? s.replace(/\{(\w+)(?::([gdaip]))?\}/g, (m, id, c) => H[id]?.sex ? decline(H[id].name, H[id].sex, c) : m) : s;
