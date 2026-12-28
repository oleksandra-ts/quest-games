/* Звуки игры. Файлов нет: всё звучит из Web Audio. Браузер разрешает звук только после первого касания страницы. */
import * as fx from './sound-fx.js?v=20261228-2';
const KEY = 'quest-sound';
let on = true, ctx = null, room = null;
try { on = localStorage.getItem(KEY) !== 'off' } catch {}

/* iPhone по умолчанию глушит звук страниц в беззвучном режиме. Просим играть его как музыку: выключить можно кнопкой в игре */
try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch {}

/* эхо большого зала */
function hall(c) {
  const n = Math.floor(c.sampleRate * 2.4), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2 }
  const v = c.createConvolver(); v.buffer = b; return v;
}
/* общий выход: сухой звук и эхо, на конце ограничитель, чтобы не хрипело */
export function mixer(c) {
  const bus = c.createGain(), wet = c.createGain(), lim = c.createDynamicsCompressor(), h = hall(c);
  lim.threshold.value = -8; lim.ratio.value = 8; wet.gain.value = .42; bus.gain.value = 3;
  bus.connect(lim); bus.connect(h); h.connect(wet); wet.connect(lim); lim.connect(c.destination); return bus;
}
function tone(c, out, f, t, len, vol, pan = 0) {
  const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner();
  o.frequency.value = f; p.pan.value = pan;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g); g.connect(p); p.connect(out); o.start(t); o.stop(t + len + .05);
}
/* волшебство: шорох вверх, россыпь стеклянных нот и мерцание */
export function magic(c, out, t) {
  const n = Math.floor(c.sampleRate * 1.3), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 2.5;
  f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(8500, t + 1.1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.055, t + .55); g.gain.linearRampToValueAtTime(0, t + 1.25);
  s.connect(f); f.connect(g); g.connect(out); s.start(t);
  [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].forEach((k, i) => { const h = 783.99 * 2 ** (k / 12), at = t + .08 + i * .075, pan = Math.sin(i * 1.7) * .6;
    tone(c, out, h, at, 1.1, .1, pan); tone(c, out, h * 3.01, at, .4, .025, pan) });
  for (let i = 0; i < 12; i++) tone(c, out, 783.99 * 2 ** ([24, 26, 28, 31, 33, 36][Math.floor(Math.random() * 6)] / 12), t + .95 + Math.random() * .9, .5, .028, Math.random() * 1.6 - .8);
}
/* хрустальный колокольчик: три удара «дзинь» */
export function bell(c, out, t) {
  for (const [at, v] of [[0, 1], [.42, .62], [.8, .8]])
    for (const [r, vol, len] of [[.5, .05, 2.6], [1, .17, 3.4], [1.003, .1, 3.2], [2.01, .07, 2.2], [2.76, .085, 1.7], [4.07, .035, 1], [5.4, .04, .7], [8.9, .018, .25]])
      tone(c, out, 1567.98 * r, t + at, len, vol * v, (r % 1 - .5) * .5);
}
/* мороз: холодный ветер, треск льда и стеклянные ноты вниз */
export function freeze(c, out, t) {
  const n = Math.floor(c.sampleRate * 1.9), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const wind = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); wind.buffer = b; f.type = 'bandpass'; f.Q.value = 4;
  f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.7);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .35); g.gain.linearRampToValueAtTime(0, t + 1.8);
  wind.connect(f); f.connect(g); g.connect(out); wind.start(t);
  for (let i = 0; i < 26; i++) { // щелчки: сначала редкие, потом лёд схватывается
    const at = t + .25 + 1.05 * Math.sqrt(i / 26) + Math.random() * .04, s = c.createBufferSource(), h = c.createBiquadFilter(), v = c.createGain(), p = c.createStereoPanner();
    s.buffer = b; h.type = 'bandpass'; h.frequency.value = 1800 + Math.random() * 5200; h.Q.value = 6; p.pan.value = Math.random() * 1.4 - .7;
    v.gain.setValueAtTime(.2 + Math.random() * .32, at); v.gain.exponentialRampToValueAtTime(.001, at + .02 + Math.random() * .05);
    s.connect(h); h.connect(v); v.connect(p); p.connect(out); s.start(at, Math.random()); s.stop(at + .09);
  }
  [24, 23, 19, 15, 12, 11, 7, 3, 0].forEach((k, i) => tone(c, out, 783.99 * 2 ** (k / 12), t + .2 + i * .11, 1.3, .06, Math.sin(i * 2) * .5));
  tone(c, out, 98, t + 1.25, 1.4, .3); tone(c, out, 2349.3, t + 1.27, 1.6, .06); tone(c, out, 2489, t + 1.27, 1.4, .05);
}
/* начало битвы: три удара в большой барабан и низкий рог */
function drum(c, out, t, vol) {
  const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .22);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .6); o.connect(g); g.connect(out); o.start(t); o.stop(t + .65);
}
export function battle(c, out, t) {
  [[0, .3], [.28, .22], [.56, .38]].forEach(([at, v]) => drum(c, out, t + at, v));
  for (const [f, at] of [[146.8, .7], [220, .95]]) for (const [r, v] of [[1, .09], [2, .05], [3, .03], [4, .012]]) tone(c, out, f * r, t + at, 1.5, v);
}
/* удачный удар */
export function hit(c, out, t) { drum(c, out, t, .3); [12, 16, 19, 24].forEach((k, i) => tone(c, out, 392 * 2 ** (k / 12), t + .07 + i * .06, .9, .08, i * .2 - .3)) }
const make = {magic, bell, freeze, battle, hit, ...fx};

export const sound = {
  get on() { return on },
  toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch {} if (on) this.play('magic') },
  /* вызывать по касанию */
  wake() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => {}) } catch {} },
  play(kind, wait = 0) {
    if (!on || !ctx) return;
    const asked = Date.now();
    const go = () => { room ??= mixer(ctx); make[kind](ctx, room, ctx.currentTime + .03 + wait) };
    /* не будим страницу ради старого звука: если телефон ещё не разрешил, молчим */
    if (ctx.state === 'running') go(); else ctx.resume().then(() => ctx.state === 'running' && Date.now() - asked < 1500 && go()).catch(() => {});
  }
};
/* после блокировки экрана телефон ставит звук на паузу */
document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') ctx.resume().catch(() => {}) });
for (const e of ['click', 'touchend', 'keydown']) addEventListener(e, () => sound.wake(), {capture: true, passive: true});
