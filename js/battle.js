/* Экран битвы у игроков, поверх всех окон. Вверху противник и счёт, внизу всё своё:
   портрет, отвага, характеристики, умения, сила и кубик. Счёт ведёт пульт ведущего:
   fight = {k, h: успехи, r: круг}, foe = {nm, need, pic} */
import {tr} from './lang.js?v=20270102-1';
const pips = (f, need, star) => `<div class="fpips" role="img" aria-label="${tr('Успехи:')} ${f.h} ${tr('из')} ${need}">${Array.from({length: need}, (_, i) => `<i class="${i < f.h ? 'on' : ''}">${star}</i>`).join('')}</div>`;

/* me: свой герой, его бросок и готовые блоки его страницы (skills, flakes, power); img: картинка противника, '' если её нет */
export function battle({fight, foe, img, team, me, stats, icons, words}) {
  const {need} = foe, won = !!need && fight.h >= need, word = won ? tr('Битва окончена') : `${need ? tr('Битва') : tr('Встреча')} ${tr('· круг')} ${fight.r}`;
  const head = `<div class="btop"><div class="fteam" role="group" aria-label="${words.toks}">${team.map(h => `<div class="${h.fl ? '' : 'ice'}" style="--hc:${h.acc}" title="${h.name}"><span class="ava"><img src="${h.art}" alt=""></span><b>${h.name}</b><span class="n">${h.fl}${icons.flake}</span></div>`).join('')}</div><button class="fmin" data-bmin>${won ? tr('Дальше') : tr('Свернуть')}</button></div>`;
  const art = `<div class="bart"><div class="fcard">${img ? `<img src="${img}" alt="${foe.nm}">` : `<div class="femb" aria-hidden="true">${icons.foe}</div>`}</div>
   <div class="fname"><small>${word}</small><h2 id="bTtl" tabindex="-1">${foe.nm}</h2>${need ? pips(fight, need, icons.star) : ''}${won ? `<p class="fwin" role="status">${tr('Победа!')}</p>` : ''}</div></div>`;
  const pan = won ? '' : `<section class="hpan glass orn bpan" aria-label="${me.name}">
   <div class="bpic" aria-hidden="true"><img src="${me.art}" alt=""></div>
   <div class="bme"><div class="bnm"><span class="ava" aria-hidden="true"><img src="${me.art}" alt=""></span><h3>${me.name}</h3>${me.flakes}</div>${me.fl ? '' : `<div class="frz" role="status">${icons.flake}<div><b>${me.frozen}</b><small>${words.thaw}</small></div></div>`}
    <div class="sbars" role="group" aria-label="${tr('Чем действуешь')}">${stats.map((s, i) => `<button class="sb" data-st="${i}" aria-pressed="${me.stat === i}"><span class="gem">${s.icon}</span><div><div class="sl"><span>${s.name}</span><b>+${me.s[i]}</b></div><i style="--w:${me.s[i] / 3 * 100}%"></i></div></button>`).join('')}</div>${me.skills}</div>
   <div class="bdo">${me.power}<div class="fbh" id="fbh">${tr('Что прибавить? Отметь перед броском')}</div><div class="fbo" role="group" aria-labelledby="fbh">${me.bonuses.map(([k, n, v, how]) => `<button data-bon="${k}" aria-pressed="${me.bon.includes(k)}"><span>${n} <b>${v}</b></span><em>${how}</em></button>`).join('')}</div>
    <div class="fro"><div class="die" id="bDie">${me.last || '?'}</div><div class="fout" id="bOut" role="status">${me.out ? `<b class="t ${me.out.c}">${me.out.t} — ${me.out.txt}</b><small>${me.out.how}</small>` : `<small>${tr('Выбери, чем действуешь, и брось кубик')}</small>`}</div>
     <div class="fgo"><button class="btn" data-bthrow>${tr('Бросить')}</button>${me.rr && me.last ? `<button class="btn ghost" data-reroll>${tr('Ещё раз ·')} ${me.rr}</button>` : ''}</div></div></div></section>`;
  return `<div class="bwrap${won ? ' won' : ''}${need ? '' : ' calm'}">${img ? `<img class="bbg" src="${img}" alt="">` : ''}${head}${art}${pan}</div>`;
}
/* свёрнутая битва: полоска со счётом, по касанию экран открывается снова */
export const strip = ({fight, foe, img, icons}) => `<button data-bopen aria-label="${tr('Вернуться к битве:')} ${foe.nm}"><span class="ava">${img ? `<img src="${img}" alt="">` : icons.foe}</span><b>${foe.nm}</b>${foe.need ? pips(fight, foe.need, icons.star) : `<small>${tr('Круг')} ${fight.r}</small>`}</button>`;
