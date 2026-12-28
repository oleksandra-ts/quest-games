/* Звуки движения: кубик, лёд, снежинки, путь по карте, подарок. Файлов нет, всё звучит из Web Audio.
   Каждый звук получает контекст, выход и время начала, как в sound.js. */
const rnd = (a, b) => a + Math.random() * (b - a);
const NOTE = k => 783.99 * 2 ** (k / 12);
let hiss = null;
function noise(c) {
  if (hiss?.sampleRate === c.sampleRate) return hiss;
  hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = hiss.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return hiss;
}
/* нота: f может плавно уйти в f2 */
function note(c, out, f, t, len, vol, {pan = 0, f2 = 0, type = 'sine', soft = .005} = {}) {
  const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = type; p.pan.value = pan;
  o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g); g.connect(p); p.connect(out); o.start(t); o.stop(t + len + .05);
}
/* шум через фильтр: щелчок, скрежет или дуновение, смотря какая длина */
function puff(c, out, t, len, vol, f, {f2 = 0, q = 1.5, pan = 0, soft = .002, type = 'bandpass'} = {}) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner();
  s.buffer = noise(c); b.type = type; b.Q.value = q; p.pan.value = pan;
  b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  s.connect(b); b.connect(g); g.connect(p); p.connect(out); s.start(t, Math.random() * .3); s.stop(t + len + .02);
}
const crackle = (c, out, t, len, n, vol) => { for (let i = 0; i < n; i++) puff(c, out, t + len * (i / n) ** 1.4 + rnd(0, .02), rnd(.02, .06), rnd(.4, 1) * vol, rnd(1600, 6500), {q: 5, pan: rnd(-.6, .6)}) };
const tinkle = (c, out, t, len, n, vol) => { for (let i = 0; i < n; i++) note(c, out, rnd(2200, 6200), t + len * (i / n) + rnd(0, .03), rnd(.12, .4), rnd(.4, 1) * vol, {pan: rnd(-.7, .7)}) };

/* кубик стучит по столу, пока летит, и падает в конце (через .67 с) */
export function dice(c, out, t) {
  const hit = (at, v) => { puff(c, out, t + at, .05, .5 * v, rnd(1500, 2300), {q: 2.2, pan: rnd(-.25, .25)}); note(c, out, rnd(300, 360), t + at, .07, .3 * v, {f2: 170, type: 'triangle'}) };
  puff(c, out, t, .6, .07, 500, {f2: 1500, q: .8, soft: .25});
  hit(0, .3); hit(.67, 1); hit(.83, .45); hit(.9, .2);
}
export const tap = (c, out, t) => { puff(c, out, t, .04, .35, 1900, {q: 2}); note(c, out, 320, t, .06, .2, {f2: 180, type: 'triangle'}) };
/* итог броска: удача, успех с подвохом, неудача */
export const win = (c, out, t) => { [0, 4, 7, 12].forEach((k, i) => { note(c, out, NOTE(k), t + i * .085, i === 3 ? 1.3 : .6, .13); note(c, out, NOTE(k + 12), t + i * .085, .5, .035) }); tinkle(c, out, t + .35, .5, 7, .03) };
export const half = (c, out, t) => { note(c, out, NOTE(0), t, .5, .13); note(c, out, NOTE(5), t + .13, .5, .11); note(c, out, NOTE(3), t + .28, .9, .12) };
export const miss = (c, out, t) => { note(c, out, 392, t, .34, .17, {f2: 349, type: 'triangle', soft: .02}); note(c, out, 311, t + .24, .75, .19, {f2: 233, type: 'triangle', soft: .02}) };
/* снежинка раскололась и вернулась */
export const lose = (c, out, t) => { crackle(c, out, t, .1, 6, .5); note(c, out, 2637, t, .3, .1, {f2: 1760}); tinkle(c, out, t + .05, .45, 14, .06); note(c, out, 220, t, .22, .16, {f2: 130}) };
export const gain = (c, out, t) => { note(c, out, NOTE(7), t, .5, .13); note(c, out, NOTE(14), t + .11, 1, .14); note(c, out, NOTE(26), t + .14, .6, .035) };
/* лёд раскололся и осыпался */
export const thaw = (c, out, t) => {
  note(c, out, 130, t, .5, .4, {f2: 55}); puff(c, out, t, .3, .4, 900, {q: .7}); crackle(c, out, t, .35, 16, .6); tinkle(c, out, t + .2, .95, 26, .055);
  [0, 7, 12, 16].forEach((k, i) => note(c, out, NOTE(k), t + .75 + i * .1, 1.3, .085));
};
/* новая улика: лёд на карточке трескается, карточка переворачивается */
export const crack = (c, out, t) => { crackle(c, out, t, .4, 15, .65); note(c, out, 180, t, .16, .25, {f2: 80}); puff(c, out, t + .42, .55, .16, 500, {f2: 2600, q: .9, soft: .3}) };
export const pocket = (c, out, t) => { puff(c, out, t, .3, .09, 2200, {f2: 600, q: 1, soft: .08}); note(c, out, NOTE(12), t + .3, .35, .07) };
/* звезда летит по карте, в конце метка места */
export const travel = (c, out, t) => {
  puff(c, out, t, 1, .1, 500, {f2: 4200, q: 1.2, soft: .55});
  [0, 2, 4, 7, 9, 12, 14, 16].forEach((k, i) => note(c, out, NOTE(k + 12), t + .1 + i * .095, .5, .04, {pan: i / 4 - .9}));
  note(c, out, NOTE(12), t + .9, 1.4, .14); note(c, out, NOTE(19), t + .93, 1.2, .07);
};
/* подарок: два удара молота и искры */
export const gift = (c, out, t) => {
  for (const [at, v] of [[0, .7], [.3, 1]]) { puff(c, out, t + at, .03, .4 * v, 3200, {q: 1});
    for (const [r, vol, len] of [[1, .13, .9], [2.32, .09, .7], [3.87, .06, .5], [5.21, .04, .35]]) note(c, out, 622 * r, t + at, len, vol * v) }
  tinkle(c, out, t + .4, .8, 14, .04); [7, 12, 19].forEach((k, i) => note(c, out, NOTE(k), t + .6 + i * .1, 1, .08));
};
