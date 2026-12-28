/* Экран битвы у игроков, поверх всех окон: противник, счёт, свои характеристики и кубик.
   Счёт ведёт пульт ведущего: fight = {k, h: успехи, r: круг}, foe = {nm, need, pic} */
const pips = (f, need, star) => `<div class="fpips" role="img" aria-label="Успехи: ${f.h} из ${need}">${Array.from({length: need}, (_, i) => `<i class="${i < f.h ? 'on' : ''}">${star}</i>`).join('')}</div>`;

/* me: свой герой, его бросок и умения; img: картинка противника, '' если её нет */
export function battle({fight, foe, img, team, me, stats, icons, words}) {
  const {need} = foe, won = !!need && fight.h >= need, plus = n => '+' + n;
  const roll = won ? '' : `<section class="fme" style="--acc:${me.acc};--acc2:${me.acc2}">
   <h3><span class="ava"><img src="${me.art}" alt=""></span>${me.name}<small>${me.fl ? 'Чем действуешь?' : me.frozen}</small></h3>
   ${me.fl ? '' : `<p class="fice">${icons.flake}${words.thaw}</p>`}
   <div class="fst" role="group" aria-label="Характеристики">${stats.map((s, i) => `<button data-st="${i}" aria-pressed="${me.stat === i}">${s.icon}<b>${plus(me.s[i])}</b><span>${s.name}</span></button>`).join('')}</div>
   <div class="fbo" role="group" aria-label="Бонусы">${me.bonuses.map(([k, n, v]) => `<button data-bon="${k}" aria-pressed="${me.bon.includes(k)}">${n} <b>${v}</b></button>`).join('')}</div>
   <div class="fro"><div class="die" id="bDie">${me.last || '?'}</div><div class="fout" id="bOut" role="status">${me.out ? `<b class="t ${me.out.c}">${me.out.t} — ${me.out.txt}</b><small>${me.out.how}</small>` : '<small>Выбери характеристику и брось кубик</small>'}</div></div>
   <div class="fgo"><button class="btn" data-bthrow>Бросить кубик</button>${me.rr && me.last ? `<button class="btn ghost" data-reroll>Перебросить · ${me.rr}</button>` : ''}</div>
   <details data-bsk${me.open ? ' open' : ''}><summary>Сила и умения</summary>
    <div class="fsk${me.used ? ' off' : ''}">${me.ab.icon}<p><b>${me.ab.name}</b> ${me.ab.text}</p><button data-used aria-pressed="${me.used}">${me.used ? '✓ Использована' : 'Использовать'}</button></div>
    ${me.skills.map(s => `<div class="fsk">${s.icon}<p>${s.text}</p></div>`).join('')}</details></section>`;
  return `<div class="fcard${won ? ' won' : ''}${need || foe.needOut ? '' : ' calm'}${img ? '' : ' nopic'}">${img ? `<img src="${img}" alt="${foe.nm}">` : `<div class="femb" aria-hidden="true">${icons.foe}</div>`}<div class="fname"><small>${won ? 'Битва окончена' : (need ? 'Битва' : 'Встреча') + ' · круг ' + fight.r}</small><h2 id="bTtl" tabindex="-1">${foe.nm}</h2></div></div>
  <button class="fmin" data-bmin>${won ? 'Дальше' : 'Свернуть'}</button>
  <div class="fpan"><section class="fscore${won ? ' won' : ''}">${need ? `${pips(fight, need, icons.star)}<p role="status">${won ? 'Победа!' : `Успехи: <b>${fight.h} из ${need}</b>`}</p>` : ''}
   <div class="fteam" aria-label="${words.toks}">${team.map(h => `<div class="${h.fl ? '' : 'ice'}${h.me ? ' me' : ''}" style="--hc:${h.acc}"><span class="ava"><img src="${h.art}" alt=""></span><div><b>${h.name}</b><span class="n">${icons.flake}${h.fl}</span></div></div>`).join('')}</div></section>${roll}</div>`;
}
/* свёрнутая битва: полоска со счётом, по касанию экран открывается снова */
export const strip = ({fight, foe, img, icons}) => `<button data-bopen aria-label="Вернуться к битве: ${foe.nm}"><span class="ava">${img ? `<img src="${img}" alt="">` : icons.foe}</span><b>${foe.nm}</b>${foe.need ? pips(fight, foe.need, icons.star) : `<small>Круг ${fight.r}</small>`}</button>`;
