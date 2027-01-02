// Каждая русская надпись оболочки есть в js/lang.js с обоими переводами: node tests/lang.mjs
import fs from 'node:fs'; import assert from 'node:assert/strict';
import {keys, tr, setLang} from '../js/lang.js'; import {decline} from '../js/hero-names.js';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), cyr = /[А-Яа-яЁё]/, known = new Set(keys()), need = new Set();
for (const f of ['game', 'battle', 'motion']) {
  const s = read(`js/${f}.js`); for (const m of s.matchAll(/\btr\('([^']*)'\)/g)) need.add(m[1].trim());
  const rest = s.replace(/\btr\('[^']*'\)/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;])\/\/.*$/gm, '').replace('буква|літера', '');
  assert.ok(!cyr.test(rest), f + ': надпись без tr(): ' + rest.match(/.{0,40}[А-Яа-яЁё].{0,40}/)?.[0]);
}
const html = read('index.html').replace(/<!--[\s\S]*?-->/g, '');
for (const m of html.matchAll(/>([^<]*[А-Яа-яЁё][^<]*)</g)) need.add(m[1].trim());
for (const m of html.matchAll(/="([^"]*[А-Яа-яЁё][^"]*)"/g)) need.add(m[1].trim());
const own = /config\.js|ещё не подключена|ссылка на игру|личной ссылке/;   // до ответа базы язык неизвестен
for (const m of read('js/main.js').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'([^'\n]*[А-Яа-яЁё][^'\n]*)'/g)) if (!own.test(m[1])) need.add(m[1].trim());
const missing = [...need].filter(k => !known.has(k)), extra = [...known].filter(k => !need.has(k));
assert.deepEqual(missing, [], 'нет перевода'); assert.deepEqual(extra, [], 'лишние строки');
globalThis.NodeFilter = {}; globalThis.document = {documentElement: {}, createTreeWalker: () => ({nextNode: () => null}), querySelectorAll: () => []};
for (const l of ['uk', 'en']) { setLang(l); for (const k of known) { const x = tr(' ' + k + ' '); assert.ok(x.trim(), k); assert.ok(l === 'uk' ? !/[ыэъё]/i.test(x) : !cyr.test(x), l + ': ' + x) } }
const all = (n, s) => ['g', 'd', 'a', 'i', 'p'].map(c => decline(n, s, c, 'uk')).join(' ');
for (const [n, s, want] of [['Данка', 'f', 'Данки Данці Данку Данкою Данці'], ['Марія', 'f', 'Марії Марії Марію Марією Марії'], ['Оля', 'f', 'Олі Олі Олю Олею Олі'], ['Маша', 'f', 'Маші Маші Машу Машею Маші'],
  ['Остап', 'm', 'Остапа Остапу Остапа Остапом Остапові'], ['Матвій', 'm', 'Матвія Матвію Матвія Матвієм Матвієві'], ['Дмитро', 'm', 'Дмитра Дмитру Дмитра Дмитром Дмитрові'], ['Ігор', 'm', 'Ігоря Ігорю Ігоря Ігорем Ігореві'], ['Ізабель', 'f', 'Ізабель Ізабель Ізабель Ізабель Ізабель']]) assert.equal(all(n, s), want);
assert.equal(decline('Mila', 'f', 'g', 'en'), 'Mila'); assert.equal(decline('Мила', 'f', 'g'), 'Милы');
console.log('Переводы на месте:', known.size);
