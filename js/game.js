/* Общий движок игр. Имён, сюжета, улик и картинок здесь нет: они приходят из базы после пароля. */
import {sound} from './sound.js?v=20261228-7';
import {motion} from './motion.js?v=20270102-1';
import {rename,fill} from './hero-names.js?v=20270102-1';
import {tr,now} from './lang.js?v=20270102-1';
import {battle,strip} from './battle.js?v=20270102-1';
export function startGame({pack,files,gameId,api,askHost,onLogout}){
const WORDS={gm:tr('Ведущий'),panel:tr('Пульт ведущего'),link:tr('Связь с ведущим'),advice:tr('Советы ведущему'),tok:tr('Снежинка'),toks:tr('Снежинки'),frozen:tr('Герой заморожен'),thaw:tr('Попроси друга разморозить тебя')};
const S=(p,f='none',w=2)=>`<svg viewBox="0 0 24 24" fill="${f}" stroke="${f==='none'?'currentColor':'none'}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
 flake:S('<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>'),
 star:S('<polygon points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,16.5 5.5,21 7.5,13.5 2,9 9,9"/>','currentColor'),
 foe:S('<path d="M4 4l12 12M20 4L8 16M4 4h4M4 4v4M20 4h-4M20 4v4M13 19l6-6M5 13l6 6M16 16l4 4M8 16l-4 4"/>'),
 lock:S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
 hero:S('<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>'),
 map:S('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
 dice:S('<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>'),
 glass:S('<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>'),
 psw:S('<path d="M4 20l6-6M14 4l6 6-8 8-6-6z"/>','currentColor'),
 bolt:S('<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>','currentColor'),
 bulb:S('<path d="M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2zM9 20h6v2H9z"/>','currentColor')

};
const ic=k=>IC[k]||(String(k).startsWith('<svg')?k:IC.star);
/* Содержание игры приходит из базы после пароля: PL видят все, HOST только ведущий */
const PL=pack.player,HOST=pack.host||null,W={...WORDS,...PL.words,gm:WORDS.gm,panel:WORDS.panel,link:WORDS.link};
Object.assign(IC,PL.icons);
/* имена, которые автор поменял в анкете, лежат в PL.names */
const H=Object.fromEntries(PL.heroes.map(h=>[h.id,rename(h,PL.names?.[h.id],now())])),ORDER=PL.heroes.map(h=>h.id);
/* полное имя: прозвище того же вида, что и имя, чтобы не сливалось с родом занятий */
const whole=h=>h.nick?`${h.name} <span>${h.nick}</span>`:h.name;
const STATS=PL.stats||[tr('Сила'),tr('Ловкость'),tr('Смекалка')],SIC=['psw','bolt','bulb'];
/* Герой ведущего (в игре включено PL.hostHero): он выбывает, и тексты меняются.
   Метка [[id:пока герой в игре|если он выбыл]], id * значит любой герой. */
let out=null;
const tok=s=>fill(s.includes('[[')?s.replace(/\[\[([\w*]+):([\s\S]*?)\|([\s\S]*?)\]\]/g,(_,id,a,b)=>(id==='*'?out:id===out)?b:a).replace(/<li><\/li>|<p><\/p>/g,''):s,H,now());
const cook=x=>typeof x==='string'?tok(x):Array.isArray(x)?x.map(cook).filter((v,i)=>v!==''||x[i]===''):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,cook(v)])):x;
/* битву игрок получает, только пока её показывает ведущий */
function foeOf(d){return d.foe&&d.state.fight?[{...d.foe,k:d.state.fight.k}]:[]}
const SRC=HOST?{locs:HOST.locs,clues:HOST.clues,gifts:HOST.gifts||{},scenes:HOST.scenes,foes:HOST.foes,hints:HOST.hints||{},rules:HOST.rules}:{locs:pack.locs,clues:pack.clues,gifts:pack.gifts,scenes:[],foes:foeOf(pack),hints:{},rules:[]};
let LOCS,CLUES,GIFTS,SC,FOES,HINT,RULES;
const TABS=[['hero',tr('Герой'),'Hero','hero'],['map',tr('Путь'),'Map','map'],['roll',tr('Бросок'),'Dice','dice'],['clues',tr('Улики'),'Clues','glass'],...(PL.relic?[['relic',PL.relic.tab,PL.relic.en,'relic']]:[])];

const KEY='quest-player-'+gameId;
const fresh=()=>({hero:null,cand:ORDER[Math.min(1,ORDER.length-1)],tab:'hero',p:{}});
let st=fresh(),code='';
const P=()=>{const id=st.hero;st.p[id]??={stat:1,bon:[],view:null,last:null,open:null};return st.p[id]};
/* общее состояние игры: его меняет ведущий, видят все устройства */
const freshG=()=>({at:0,max:0,cl:[],h:Object.fromEntries(ORDER.map(id=>[id,{fl:3,used:false,rr:H[id].rr||0,gift:''}]))});
let G=structuredClone(pack.state),online=true;
/* Отметка «ведущий» хранится в числе перебросов героя: столько в игре не бывает, а база принимает его только от ведущего */
const HOSTING=9;
function sync(){out=PL.hostHero?ORDER.find(id=>G.h[id].rr===HOSTING)||null:null;
 const x=PL.hostHero||PL.heroes[0].sex?cook(SRC):SRC;LOCS=x.locs;CLUES=x.clues;GIFTS=x.gifts;SC=x.scenes;HINT=x.hints;RULES=x.rules;FOES=out?x.foes.map(f=>({...f,need:f.needOut||f.need})):x.foes}
const team=()=>ORDER.filter(id=>id!==out);
/* Места внутри главы (locs[i].spots: nm, sh коротко, ic, x, y в процентах карты). G.seen: где уже были, «глава-место» */
const spots=l=>LOCS[l]?.spots||[];
// подпись точки: у края карты прижата внутрь, над значком, если сразу под ним другая точка
const side=l=>(l.x<27?' le':l.x>73?' ri':'')+(LOCS.some(o=>o.y>l.y&&o.y-l.y<18&&Math.abs(o.x-l.x)<16)?' up':'');
// длинное название на телефоне переносится на пробеле ближе к середине
const two=s=>{const m=s.length/2,k=[...s.matchAll(/ /g)].map(x=>x.index).sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0];return k&&s.length>9?s.slice(0,k)+' <br>'+s.slice(k+1):s};
// туман на карте: лежит, пока не открыто место till, потом рассеивается у всех на глазах
const FOG=PL.fog||[];let fogWas=null;
function fogs(z){const max=G.max,was=fogWas;fogWas=max;
 return FOG.map(f=>{const off=max>=f.till;if(off&&(was===null||was>=f.till))return '';
  const k=z?100/z.w:1;return `<span class="fog${off?' off':''}" style="left:${(f.x-(z?z.x:0))*k}%;top:${(f.y-(z?z.y:0))*k}%;width:${f.w*k}%;opacity:${f.o||1}"><i></i><i></i></span>`}).join('')}
const seen=(l,j)=>(G.seen||[]).includes(l+'-'+j);
const seenN=l=>spots(l).filter((_,j)=>seen(l,j)).length;
function setSeen(l,j,on){if(!spots(l)[j]||seen(l,j)===on)return;const k=l+'-'+j;G.seen=on?[...G.seen||[],k]:G.seen.filter(x=>x!==k);link.host({seen:G.seen})}
/* кусок карты, куда помещаются все места главы */
function area(l){const s=spots(l),r=k=>{const v=s.map(p=>p[k]);return [Math.min(...v),Math.max(...v)]},[x0,x1]=r('x'),[y0,y1]=r('y'),w=Math.min(100,Math.max(34,x1-x0+14,y1-y0+18)),c=(a,b)=>Math.max(0,Math.min(100-w,(a+b-w)/2));return {x:c(x0,x1),y:c(y0,y1),w}}
const giftHero=()=>HOST.giftHero===out?team()[0]:HOST.giftHero;
/* id: чей герой у ведущего, null: ведёт не герой */
function setOut(id){if(id===out)return;
 const h={};if(out)h[out]={rr:H[out].rr||0};if(id)h[id]={rr:HOSTING,fl:3,used:false,gift:''};
 for(const k in h)Object.assign(G.h[k],h[k]);link.host({h});sync()}
sync();
const num=(x,d,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi?x:d;
/* свои изменения видны сразу, на сервер уходят по порядку */
const link=api.link(pack.ver,{host:!!HOST,
 onState(d){if(d.state.run&&d.state.run!==st.run){location.reload();return}const mine=G.seen,old=G;G=structuredClone(d.state);if(HOST&&!G.seen)G.seen=mine;if(!HOST){SRC.locs=d.locs;SRC.clues=d.clues;SRC.gifts=d.gifts;SRC.foes=foeOf(d)}else if(old.fight&&!G.fight&&d.fights!==true)G.fight=old.fight;sync();news(old);render()},
 onOnline(v){if(online!==v){online=v;netLabel()}},onLogout});
function setLoc(at,reset){gSel=null;if(G.fight&&at!==G.at)setFight(null);G.at=at;G.max=reset?at:Math.max(G.max,at);link.host({loc:{at:G.at,max:G.max}})}
function setHero(id,patch){Object.assign(G.h[id],patch);st.gm?link.host({h:{[id]:patch}}):link.player(id,patch)}
function setClues(cl){G.cl=cl;link.host({cl})}
/* Находка по частям (PL.relic): части открываются вместе с уликами, целой её делает ведущий.
   Отметка «собрано» лежит среди отметок карты под главой, которой не бывает. st.relic: что этот телефон уже показал */
const RL=PL.relic||null,MADE='99-0';
const made=()=>(G.seen||[]).includes(MADE);
const parts=()=>RL.parts.map((p,i)=>i).filter(i=>G.cl.includes(RL.parts[i].c));
function setMade(on){if(on){const cl=[...new Set([...G.cl,...RL.parts.map(p=>p.c)])];if(cl.length>G.cl.length)setClues(cl)}
 G.seen=[...(G.seen||[]).filter(x=>x!==MADE),...(on?[MADE]:[])];link.host({seen:G.seen})}
const shown=()=>({p:parts(),m:made()});
/* Битва: G.fight={k: противник, h: успехи, r: круг}, пока ведущий показывает её игрокам */
const PICS={},HAS=new Set(pack.pics||[]);
const foe=()=>G.fight&&FOES.find(f=>f.k===G.fight.k);
function setFight(k){const x=k&&fst(k);G.fight=x?{k,h:x.h,r:x.r}:null;link.host({fight:G.fight})}
const hasPic=()=>HOST?HAS.has(G.fight.k):!!foe().pic;
function foePic(){const k=G.fight?.k;if(!foe()||!hasPic())return '';
 if(PICS[k]===undefined){PICS[k]='';api.file('foe:'+k).then(u=>{PICS[k]=u;if(G.fight?.k===k)render()}).catch(()=>{setTimeout(()=>{delete PICS[k];if(G.fight?.k===k)render()},4000)})}
 return PICS[k]}
/* итог броска: сумма, оценка и как она получилась */
function outcome(p,h){const b=(p.bon.includes('h')?1:0)+(p.bon.includes('u')?1:0)+(p.bon.includes('d')?2:0),t=p.last+h.s[p.stat]+b;
 const [c,txt]=t>=6?['ok',tr('Получилось!')]:t>=4?['pa',tr('Получилось, но с подвохом')]:['fa',tr('Не вышло… история поворачивает')];
 return {t,c,txt,how:`${p.last} ${tr('на кубике +')} ${h.s[p.stat]} (${STATS[p.stat]})${b?' + '+b+tr(' бонус'):''}`}}
/* бонусы: игрок отмечает их сам; умение у каждого героя своё */
const BON=h=>[['h',tr('Друг помогает'),'+1',tr('и сказал, как')],['u',h.bonus,'+1',tr('умение героя')],['d',tr('Мой рисунок'),'+2',tr('на бумаге')]];
/* экран битвы лежит поверх всего; st.bmin: игрок свернул его в полоску */
let hurt=0,bHtml='';
function renderBattle(){
 const f=!st.gm&&st.hero&&foe(),x=G.fight,on=!!f&&!st.bmin,box=$('battle'),was=!box.hidden,img=f?foePic():'';
 box.hidden=!on;document.body.classList.toggle('fighting',on);$('app').inert=on;$('bStrip').hidden=!f||on;
 if(!f){bHtml='';box.innerHTML=$('bStrip').innerHTML='';return}
 if(!on){$('bStrip').innerHTML=strip({fight:x,foe:f,img,icons:IC});return}
 const h=H[st.hero],p=P(),sh=H_(),html=battle({fight:x,foe:f,img,icons:IC,words:W,stats:STATS.map((name,i)=>({name,icon:ic(SIC[i])})),
  team:team().filter(id=>id!==st.hero).map(id=>({name:H[id].name,acc:H[id].acc,art:art(id),fl:G.h[id].fl})),
  me:{name:h.name,acc:h.acc,acc2:h.acc2,art:art(st.hero),s:h.s,fl:sh.fl,frozen:froz(st.hero),stat:p.stat,bon:p.bon,bonuses:BON(h),last:p.last,out:p.last?outcome(p,h):null,rr:h.rr?sh.rr:0,skills:skills(),flakes:courage(),power:power()}});
 if(html!==bHtml){const at=document.activeElement,key=at&&box.contains(at)?Object.entries(at.dataset)[0]:null,pan=box.scrollTop;
  bHtml=box.innerHTML=html;bHtml=html;box.scrollTop=pan;placeTip();
  if(key)[...box.querySelectorAll('button')].find(b=>b.dataset[key[0]]===key[1])?.focus({preventScroll:true})}
 if(!was){box.scrollTop=0;$('bTtl').focus({preventScroll:true})}}
function bThrow(){P().last=1+Math.floor(Math.random()*6);render();mo.rollDie(true,$('bDie'),$('bOut'))}
/* битва началась или выиграна: открываем её у всех; новый успех отмечаем вспышкой */
function fightNews(old){const x=G.fight,was=old?.fight,f=foe();
 if(!f)return;
 if(old&&(!was||was.k!==x.k)){st.bmin=false;sound.play('battle');return}
 if(was&&x.h>was.h){const win=f.need&&x.h>=f.need;if(win)st.bmin=false;sound.play('hit');if(win)sound.play('win',.5);
  clearTimeout(hurt);setTimeout(()=>{const b=$('battle');b.querySelector(`.fpips i:nth-child(${x.h})`)?.classList.add('pop');b.classList.remove('hurt');void b.offsetWidth;b.classList.add('hurt');burst(.5,.3);if(win){burst(.3,.25);burst(.7,.25)}},60);hurt=setTimeout(()=>$('battle').classList.remove('hurt'),800)}}
/* найденная часть открывает у игроков свою страничку. Остальные перемены оживляет и озвучивает motion.js */
function news(old){
 if(st.gm||!st.hero)return;
 fightNews(old);
 if(RL){st.relic??={p:[],m:false};const have=parts();st.relic.p=st.relic.p.filter(i=>have.includes(i));if(!made())st.relic.m=false;
  if(have.length>st.relic.p.length||made()&&!st.relic.m){if(st.tab!=='relic')scrollTo({top:0});st.tab='relic';$('kp').hidden=true}}}
const H_=()=>G.h[st.hero];
const $=i=>document.getElementById(i);
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
const art=k=>files[H[k].art],MAP=files[PL.map];
function theme(k){const r=document.documentElement.style;r.setProperty('--acc',H[k].acc);r.setProperty('--acc2',H[k].acc2)}
let bgKey=null;
function setBgUrl(u){if(bgKey===u)return;bgKey=u;$('bgArt').innerHTML=`<img src="${u}" alt="">`;$('bgBlur').style.backgroundImage=`url(${u})`}
function setBg(k){setBgUrl(art(k))}
const bars=h=>h.s.map((v,i)=>`<div class="bar"><span class="gem">${ic(SIC[i])}</span><span>${STATS[i]}</span><b>${v}</b><i style="--w:${v/3*100}%"></i></div>`).join('');
const flakes=p=>[0,1,2,3,4].slice(0,Math.max(3,p.fl)).map(k=>`<span class="flk${k<p.fl?'':' off'}" role="img" aria-label="${W.tok} ${k+1}${k<p.fl?'':tr(' потеряна')}">${ic('flake')}</span>`).join('');
const gflakes=(id,n)=>[0,1,2,3,4].slice(0,Math.max(3,n)).map(k=>`<button class="flk${k<n?'':' off'}" data-gfl="${id}:${k}" aria-label="${H[id].name}: ${W.tok.toLowerCase()} ${k+1}">${ic('flake')}</button>`).join('');

function renderPick(){
 const k=st.cand,h=H[k];theme(k);setBg(k);
 const lead=!!PL.hostHero&&st.lead===true,gone=k===out;
 $('avs').innerHTML=ORDER.map(x=>`<button class="av${x===out?' gone':''}" aria-pressed="${x===k}" data-cand="${x}" aria-label="${H[x].name}${x===out?tr(', ведёт игру'):''}"><img src="${art(x)}" alt=""></button>`).join('');
 $('pInfo').innerHTML=`<div class="sp"><div><div class="nm">${whole(h)}</div><div class="tt">${h.title}</div>${G.h[k].fl?'':`<span class="frzt">❄ ${froz(k)}</span>`}<div class="abil"><div class="rune">${IC[h.ab[2]]}</div><div><b>${h.ab[0]}</b><small>${h.ab[1]}</small></div></div></div><div class="pbars">${bars(h)}</div><div class="sbars psb">${h.s.map((v,i)=>`<div class="sb"><span class="gem">${ic(SIC[i])}</span><div><div class="sl"><span>${STATS[i]}</span><b>${v}</b></div><i style="--w:${v/3*100}%"></i></div></div>`).join('')}</div></div>${gone?`<p class="leadn" role="status"><b>${h.name} ${tr('не участвует:')}</b> ${tr('этот человек сегодня ведёт игру')}</p>${HOST?`<button class="btn" data-back>${tr('Вернуть в историю')}</button>`:''}`
  :`${PL.hostHero?`<button class="lead" role="switch" aria-checked="${lead}" data-lead><i aria-hidden="true"></i><span><b>${tr('Я ведущий')}</b><small>${lead?`${h.name} ${tr('выйдет из истории')}`:tr('Отметь, если ведёшь игру')}</small></span></button>`:''}<button class="btn" data-pick="${k}">${lead?tr('Вести игру'):`${tr('Играть за')} ${h.acuse||h.name}`}</button>`}`;
}

let skTip=null;
function extras(){const x=[];const g=GIFTS[H_().gift];if(g)x.push([g[0],g[1]+': '+g[2],g[1].split(' ')[0],PL.giftLabel||tr('Подарок')]);return x}
/* подсказка встаёт справа от выбранного умения, по центру его иконки */
function placeTip(){for(const t of document.querySelectorAll('.tipc')){const i=t.parentElement.querySelector('.ski[aria-pressed=true] .skt');if(i?.offsetParent)t.style.top=i.getBoundingClientRect().top-t.parentElement.getBoundingClientRect().top+i.offsetHeight/2+'px'}}
addEventListener('resize',placeTip);
/* блоки страницы героя, они же на экране битвы */
function skills(){const all=[...H[st.hero].skills,...extras()];return `<div class="ovl L"><div class="lbl">${tr('Умения')}</div>${all.map((x,i)=>`<button class="ski${x[3]?' new':''}" data-sk="${i}" aria-pressed="${skTip===i}"><span class="flk skt">${ic(x[0])}</span><small>${x[2]}</small></button>`).join('')}${skTip!=null&&all[skTip]?`<div class="tipc glass">${all[skTip][3]?`<b style="color:var(--gold)">${all[skTip][3]}.</b> `:''}${all[skTip][1]}</div>`:''}</div>`}
const courage=()=>`<div class="ovl R"><div class="lbl">${tr('Отвага')}</div>${flakes(H_())}</div>`;
function power(){const h=H[st.hero],p=H_();return `<div class="pw"><div class="rune">${IC[h.ab[2]]}</div><div><b>${h.ab[0]} <em>· ${p.used?tr('использована'):tr('1 раз за игру')}</em></b><small>${h.ab[1]}</small></div><button class="usedsm" data-used${p.used?" disabled":""} aria-pressed="${p.used}" aria-label="${p.used?tr('Сила использована'):tr('Отметить, что сила использована')}" title="${p.used?tr('Сила использована'):tr('Отметить, когда используешь')}">${p.used?'✓':''}</button></div>`}
function renderHero(){
 const h=H[st.hero],p=H_();
 $('hOvl').innerHTML=skills()+courage();placeTip();
 $('hPan').innerHTML=`${p.fl===0?`<div class="frz" role="status">${ic('flake')}<div><b>${froz(st.hero)}</b><small>${W.thaw}</small></div></div>`:''}<div class="hrow"><div class="nm">${whole(h)}</div><div class="tt">${h.title}</div></div>
 <div class="sbars">${h.s.map((v,i)=>`<div class="sb"><span class="gem">${ic(SIC[i])}</span><div><div class="sl"><span>${STATS[i]}</span><b>${v}</b></div><i style="--w:${v/3*100}%"></i></div></div>`).join('')}</div>
 ${power()}`;
}
let mapKey=null;
function renderMap(){
 const lp=P(),p=G;const v=lp.view??p.at;const L=LOCS[v];const locked=v>p.max;
 const near=!locked&&spots(v).length>0,zoom=near&&!lp.full,z=zoom?area(v):null;
 const pins=zoom?spots(v).map((s,j)=>{const ok=seen(v,j);return `<span class="pin spot${ok?' seen':''}" style="left:${(s.x-z.x)/z.w*100}%;top:${(s.y-z.y)/z.w*100}%"><span class="pc">${ic(s.ic)}</span><span class="pl">${s.sh||s.nm}</span></span>`}).join(''):LOCS.map((l,i)=>{const lk=i>p.max,here=i===p.at,sel=i===v;return `<button class="pin${side(l)}${lk?' lk':''}${here?' here':''}${sel?' sel':''}" style="left:${l.x}%;top:${l.y}%" data-view="${i}" aria-label="${(l.nm||'')+(lk?tr(' Закрыто'):'')}"><span class="pc">${lk?ic('lock'):ic(l.ic)}</span>${l.nm?`<span class="pl">${here?`<i>${tr('Вы здесь ·')} </i>`:''}${two(l.nm)}</span>`:''}</button>`}).join('');
 const key=zoom?v:-1,move=mapKey!==null&&mapKey!==key;mapKey=key;
 $('map').innerHTML=`<div class="mapc glass"><div class="mapi${zoom?' near':''}${move?' move':''}"><img src="${MAP}" alt="${tr('Карта')}"${z?` style="transform:scale(${100/z.w}) translate(${-z.x}%,${-z.y}%)"`:''}>${fogs(z)}${pins}</div>${near?`<button class="mapz" data-full>${zoom?tr('Вся карта'):tr('Места рядом')}</button>`:''}</div>
 <div class="chap">${LOCS.map((l,i)=>`<button class="${i===v?'cur':''}${i>p.max?' lk':''}" data-view="${i}"><b><span>${l.ch}</span>${i>p.max?IC.lock.replace('<svg','<svg width="14" height="14"'):''}</b><small>${l.nm||tr('Ещё не открыто')}</small></button>`).join('')}</div>
 <div class="locp glass"><h3>${L.nm||'???'}</h3><p>${locked?tr('Вы сюда ещё не дошли. ')+W.gm+tr(' откроет это место, когда придёт время.'):L.d}</p>${near?`<div class="spl"><h4>${tr('Куда можно пойти')}<small>${tr('были в')} ${seenN(v)} ${tr('из')} ${spots(v).length}</small></h4><ul>${spots(v).map((s,j)=>{const ok=seen(v,j);return `<li class="${ok?'seen':''}"><span class="pc">${ic(s.ic)}</span><b>${s.nm}</b><small>${ok?tr('✓ Уже были'):tr('Ещё не были')}</small></li>`}).join('')}</ul></div>`:''}${locked||v===p.at?'':`<p class="hint" style="margin:0">${tr('Когда команда придёт сюда, место отметит')} `+W.gm.toLowerCase()+'.</p>'}</div>`;
}
function renderRoll(){
 const h=H[st.hero],p=P(),sh=H_();
 $('rStat').innerHTML=STATS.map((n,i)=>`<button aria-pressed="${p.stat===i}" data-st="${i}"><span>${n}</span><small>+${h.s[i]}</small></button>`).join('');
 $('rBon').innerHTML=BON(h).map(b=>`<button aria-pressed="${p.bon.includes(b[0])}" data-bon="${b[0]}"><span>${b[1]}<em>${b[3]}</em></span><small>${b[2]}</small></button>`).join('');
 $('own').innerHTML=[1,2,3,4,5,6].map(n=>`<button data-own="${n}">${n}</button>`).join('');
 $('rr').innerHTML=h.rr?`<span class="lbl">${h.rrName||tr('Можно перебросить')}</span>${Array.from({length:h.rr},(_,k)=>k).map(k=>`<i class="${k<sh.rr?'on':''}">${ic('star')}</i>`).join('')}${sh.rr>0&&p.last?`<button class="btn ghost" data-reroll style="min-height:42px;font-size:15px">${tr('Перебросить')}</button>`:''}`:'';
 showOut(false);
}
function showOut(anim){
 const p=P(),h=H[st.hero];
 if(!p.last){$('die').textContent='?';$('out').innerHTML=`<div class="m">${tr('Выбери, чем действуешь, и брось кубик')}</div>`;return}
 const {t,c,txt,how}=outcome(p,h);
 $('die').textContent=p.last;
 $('out').innerHTML=`<div class="t ${c}">${t} — ${txt}</div><div class="m">${how}</div>`;
 if(anim)mo.rollDie(anim);
}
function renderClues(){
 const p=P();
 $('clues').innerHTML=CLUES.map((c,i)=>{const g=G.cl.includes(i),o=p.open===i;return `<div class="cr${g?' got':''}"><span class="no">${String(i+1).padStart(2,'0')}</span><div>${g?`<b>${c.t}</b>${o?`<p>${c.x}</p>`:''}`:`<span class="lk">${ic('lock')}${tr('Улика ещё не найдена')}</span>`}</div>${g?`<button class="pill" data-open="${i}">${o?tr('Скрыть'):tr('Читать')}</button>`:'<span></span>'}</div>`}).join('');
}
let relT=[];const coming=new Set();
const later=(f,ms)=>relT.push(setTimeout(f,ms));
/* волшебство ждёт, пока открыта карточка улики или битва: под ними его не увидят */
const covered=()=>!$('rev').hidden||!$('battle').hidden;
const seenBy=(f,ms)=>later(function go(){covered()?later(go,150):f()},ms);
function renderRelic(){
 const box=$('relic'),have=parts(),done=made();
 if(!box.firstChild)box.innerHTML=`<div class="rel glass orn"><div class="rst"><i class="aura"></i><i class="wave"></i><i class="wave"></i><i class="wave"></i><button class="rbt" data-ring aria-label="${RL.nm}">${RL.svg}</button></div><p class="rtx" role="status"></p></div><ul class="rls glass"></ul>`;
 const rel=box.querySelector('.rel'),el=i=>rel.querySelector(`.rp[data-i="${i}"]`);
 st.relic??=shown();
 const add=have.filter(i=>!st.relic.p.includes(i)),join=done&&!st.relic.m;
 RL.parts.forEach((p,i)=>{if(!have.includes(i))el(i).classList.remove('got','new');else if(!add.includes(i)&&!coming.has(i))el(i).classList.add('got')});
 if(!done)rel.classList.remove('made','dzin');else if(!join&&!relT.length)rel.classList.add('made');
 st.relic=shown();
 add.forEach(i=>coming.add(i));
 add.forEach((i,n)=>seenBy(()=>{coming.delete(i);if(!parts().includes(i))return;const e=el(i);e.classList.add('got','new');sound.play('magic');const b=e.getBoundingClientRect();
  for(const ms of [350,700,1050])later(()=>burst((b.left+b.width/2)/innerWidth,(b.top+b.height/2)/innerHeight),ms);later(()=>e.classList.remove('new'),2600)},450+n*1500));
 if(join){const t=add.length?add.length*1500+1600:700;seenBy(()=>{if(made()){rel.classList.add('made','making');sound.play('magic')}
  later(()=>{if(made()){burst(.5,.35);burst(.5,.35);ring()}},1700);later(()=>{rel.classList.remove('making');relT=[];if(st.tab==='relic'&&!st.gm)render()},4800)},t)}
 else if(add.length)later(()=>{relT=[]},add.length*1500+3300);
 rel.querySelector('.rbt').disabled=!done;
 rel.querySelector('.rtx').innerHTML=done?RL.txt[2]:have.length===RL.parts.length?RL.txt[1]:`${RL.txt[0]} <b>${have.length}&nbsp;${tr('из')}&nbsp;${RL.parts.length}</b>`;
 box.querySelector('.rls').innerHTML=RL.parts.map((p,i)=>{const g=have.includes(i),l=g&&CLUES[p.c]?.x?.match(/(?:буква|літера|letter) <b>(.)<\/b>/i)?.[1];return `<li class="${g?'got':''}"><span class="rl">${l||(g?'✓':ic('lock'))}</span><b>${p.nm}</b>${g?`<button class="pill" data-part="${p.c}">${tr('Читать')}</button>`:`<small>${tr('Ещё не нашли')}</small>`}</li>`}).join('');
}
function ring(){const r=document.querySelector('.rel');if(!r)return;r.classList.remove('dzin');void r.offsetWidth;r.classList.add('dzin');sound.play('bell')}
const sndIc=()=>S('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>'+(sound.on?'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>':'<path d="M17 9.5l5 5M22 9.5l-5 5"/>'));
function sndBtn(){const b=$('snd');b.innerHTML=sndIc();b.setAttribute('aria-pressed',sound.on);b.setAttribute('aria-label',sound.on?tr('Выключить звук'):tr('Включить звук'))}
function renderKp(){
 $('code').innerHTML=[0,1,2].map(i=>`<span>${code[i]??''}</span>`).join('');
 $('keys').innerHTML=[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>`<button data-key="${k}" aria-label="${k==='⌫'?tr('Стереть'):k==='✓'?tr('Проверить'):k}">${k}</button>`).join('');
}

function netLabel(){const t=online===true?['on','● '+W.link]:online===false?['off',tr('Нет связи — только это устройство')]:['',tr('Подключение…')];for(const id of ['net','net2']){const el=$(id);el.className='net '+t[0];el.textContent=t[1];el.title=t[1]}}
/* рисует и показывает, что изменилось */
let mo=null;
function render(){mo?mo.render():renderBase()}
function renderBase(){renderPage();renderBattle();save()}
function renderPage(){
 /* команда перешла: карта у игрока показывает новое место, даже если он рассматривал другое */
 if(st.at!==G.at){st.at=G.at;for(const p of Object.values(st.p)){p.view=null;p.full=false}}
 netLabel();document.body.classList.toggle('frozen',!st.gm&&G.h[st.hero||st.cand].fl===0);
 if(!st.gm&&out&&st.hero===out){st.cand=out;st.hero=null;setHash()}
 $('gmv').hidden=!st.gm;
 if(st.gm){document.body.dataset.view='gm';$('pick').hidden=true;$('app').hidden=true;
  const r=document.documentElement.style;r.setProperty('--acc','#4fd0ff');r.setProperty('--acc2','#8b7bff');setBgUrl(MAP);renderGm();save();return}
 const on=!!st.hero;
 document.body.dataset.view=on?st.tab:'pick';
 $('pick').hidden=on;$('app').hidden=!on;
 if(!on){renderPick();save();return}
 const h=H[st.hero],p=H_();theme(st.hero);setBg(st.hero);
 $('bAva').innerHTML=`<img src="${art(st.hero)}" alt="">`;$('bName').textContent=h.name;$('bTitle').textContent=h.nick||h.title;$('bTitle').className=h.nick?'nk':'';
 $('mini').innerHTML=[0,1,2].map(k=>`<i class="${k<p.fl?'':'off'}">${ic('flake')}</i>`).join('');
 const nav=TABS.map(t=>`<button data-tab="${t[0]}" aria-current="${st.tab===t[0]}">`);
 $('side').innerHTML=TABS.map((t,i)=>nav[i]+`<small>${now()==='en'?'0'+(i+1):t[2]}</small><b>${t[1]}</b></button>`).join('');
 sndBtn();$('tabs').style.setProperty('--n',TABS.length);$('tabs').innerHTML=TABS.map((t,i)=>nav[i]+`${IC[t[3]]}${t[1]}</button>`).join('');
 for(const t of TABS)$('v-'+t[0]).classList.toggle('on',st.tab===t[0]);
 ({hero:renderHero,map:renderMap,roll:renderRoll,clues:renderClues,relic:renderRelic})[st.tab]();
 save();
}
const LAB={gm:tr('Для вас'),read:tr('Читайте вслух'),say:tr('Реплика персонажа'),ask:tr('Спросите игроков'),roll:tr('Бросок'),places:tr('Места на выбор'),fight:tr('Бой')};
let gSel=null,gArmed=false;
const gst=()=>{st.g??={sc:0,done:{},foe:FOES[0].k};const g=st.g;if(!g.f||typeof g.f!=='object')g.f=g.hits?{[g.foe]:{h:g.hits,r:1}}:{};return g};
/* счёт боя: h — успехи, r — номер круга */
const fst=k=>{const f=gst().f,x=f[k]&&typeof f[k]==='object'?f[k]:{};return f[k]={h:num(x.h,0,0,9),r:num(x.r,1,1,99)}};
const froz=id=>H[id].frozen||W.frozen;
/* табло отваги у броска нужно, только если в его итогах про неё сказано */
const risky=r=>!!r&&[r.ok,r.pa,r.fa].join().toLowerCase().includes(now()==='en'?W.tok.toLowerCase().replace(/y$/,''):W.tok.toLowerCase().slice(0,-2));
function flakeBar(note,all){return `<div class="act"><div class="ah">${W.toks} ${tr('отваги')}</div>${note?`<div class="an">${note}</div>`:''}<div class="fbg">${team().map(id=>{const h=H[id],n=G.h[id].fl;return `<div class="fbt${n?'':' ice'}" style="--hc:${h.acc}"><div class="tp"><span class="ava"><img src="${art(id)}" alt=""></span><span class="n">${ic('flake')}${n}</span></div><span class="nmx">${h.name}</span>${n?'':`<span class="st">${froz(id)}</span>`}<div class="bb"><button class="btn ghost pm" data-gpm="${id}:-1" aria-label="${h.name}${tr(': минус')} ${W.tok.toLowerCase()}"${n?'':' disabled'}>−</button><button class="btn ghost pm" data-gpm="${id}:1" aria-label="${h.name}${tr(': плюс')} ${W.tok.toLowerCase()}"${n<5?'':' disabled'}>+</button></div></div>`}).join('')}</div>${all?'<div class="grow"><button class="btn" data-gall>+1 '+W.tok.toLowerCase()+` ${tr('всем')}</button></div>`:''}</div>`}
function powBar(ids){return `<div class="act"><div class="ah">${tr('Особые силы · отметьте, если использована')}</div><div class="acts" style="margin:0">${ids.map(id=>{const u=G.h[id].used;return `<button class="chip${u?' on':''}" data-gused="${id}" aria-pressed="${u}">${u?'✓ ':''}${H[id].name}: ${H[id].ab[0]}</button>`}).join('')}</div></div>`}
function fightBox(k){const f=FOES.find(x=>x.k===k),x=fst(k);const on=G.fight?.k===k,win=f.need&&x.h>=f.need;return `<div class="fgt"><div class="rw fshow"><button class="btn${on&&!win?' ghost':''}" data-gshow="${k}" aria-pressed="${on}">${on?win?tr('Закончить битву'):tr('Убрать битву у игроков'):tr('Показать битву игрокам')}</button><p>${on?tr('✓ Игроки видят противника и счёт.'):tr('У игроков откроется экран битвы.')}${HAS.has(k)?'':tr(' Картинки нет, вместо неё будет значок.')}</p></div><div class="rw"><b>${tr('Круг')} ${x.r}</b><button class="btn ghost pm" data-ground="${k}:-1" aria-label="${tr('Предыдущий круг')}"${x.r>1?'':' disabled'}>−</button><button class="btn ghost" data-ground="${k}:1">${tr('Следующий')}</button></div>${f.need?`<div class="rw"><b>${tr('Успехи')}</b><div class="pips" role="img" aria-label="${x.h} ${tr('из')} ${f.need}">${Array.from({length:f.need},(_,i)=>`<span class="pip${i<x.h?' on':''}"></span>`).join('')}</div></div><div class="rw"><button class="btn ghost pm" data-ghit="${k}:-1" aria-label="${tr('Убрать успех')}"${x.h?'':' disabled'}>−</button>${x.h>=f.need?`<span class="here2">${tr('★ Победа!')}</span>`:`<button class="btn" data-ghit="${k}:1">${tr('+ успех')}</button>`}</div>`:''}</div>`}
/* бросок в бою: общие слова для всех игр, свои подвохи игра кладёт в fr: {pa, fa} */
function fightRules(b){return FOES.find(f=>f.k===b.foe).need?rollBox({s:tr('по очереди'),who:tr('Игрок говорит, что делает, и бросает кубик, в телефоне или обычный. Складываем: кубик + характеристика + бонусы.'),
 ok:tr('Успех. Нажмите «+ успех» ниже.'),pa:tr('Тоже успех, но с маленькой неприятностью: поскользнулся, потерял шапку, застрял. Снежинку не снимайте.'),fa:tr('Успеха нет, противник отвечает. Чаще всего это минус снежинка.'),...b.fr}):''}
function rollBox(r){return `<div class="roll"><div class="rh">${tr('Бросок:')} ${r.s}</div>${r.who?`<div class="tip">${r.who}</div>`:''}<div class="o"><span class="ok">6+</span><div>${r.ok}</div><span class="pa">4–5</span><div>${r.pa}</div><span class="fa">≤3</span><div>${r.fa}</div></div></div>`}
/* советы ведущему: say — сказать вслух, ask — спросить, do — что могут герои, mute — если молчат, fail — если не вышло, note — важно */
const HT={say:tr('Скажите вслух'),ask:tr('Спросите'),do:tr('Что могут сделать герои'),mute:tr('Если молчат'),fail:tr('Если не получилось'),note:tr('Важно')};
let hBack=null;
function hq(k){const x=HINT[k];return x?`<button class="hq" data-hint="${k}" aria-haspopup="dialog" aria-label="${tr('Советы:')} ${x.t}">?</button>`:''}
function openHint(k,from){const x=HINT[k];hBack=from;
 $('hTtl').textContent=x.t;
 $('hBody').innerHTML=x.b.map(([t,v,l])=>t==='h'?`<section><h4>${v}</h4>${l.length>1?`<ul class="ask">${l.map(i=>`<li>${i}</li>`).join('')}</ul>`:`<p>${l[0]}</p>`}</section>`
  :t==='list'?`<ol class="ask">${v.map(i=>`<li>${i}</li>`).join('')}</ol>`
  :t==='do'?`<section><h4>${HT.do}</h4><div class="hdo">${v.filter(([id])=>id!==out).map(([id,s])=>`<div style="--hc:${H[id].acc}"><span class="ava"><img src="${art(id)}" alt=""></span><p><b>${H[id].name}:</b> ${s}</p></div>`).join('')}</div></section>`
  :`<section class="h-${t}"><h4>${HT[t]}</h4>${t==='say'?`<div class="read">${v}</div>`:t==='ask'?`<p class="hask">«${v}»</p>`:`<p>${v}</p>`}</section>`).join('');
 $('hint').hidden=false;$('hBody').scrollTop=0;document.documentElement.style.overflow='hidden';$('hClose').focus({preventScroll:true})}
function closeHint(){if($('hint').hidden)return;$('hint').hidden=true;document.documentElement.style.overflow='';hBack?.focus({preventScroll:true});hBack=null}
$('hint').addEventListener('click',e=>{if(e.target===$('hint')||e.target.closest('#hClose,#hOk'))closeHint()});
$('hint').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const a=$('hClose'),b=$('hOk');if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}});
function clueBtn(c){const i=c-1,g=G.cl.includes(i);return `<button class="btn ghost${g?' got':''}" data-gclue="${i}">${g?`${tr('Улика')} ${c} ${tr('открыта у всех ✓')}`:`${tr('Открыть улику')} ${c} ${tr('всем · код')} ${CLUES[i].code}`}</button>${g?'':`<p class="when"><b>${tr('Когда открывать:')}</b> ${CLUES[i].when}</p>`}`}
function beat(b,i,sid,cur){
 const id=sid+'-'+i,dn=!!gst().done[id];
 let h=`<article class="glass beat${dn?' done':''}${cur?' cur':''}" id="b-${id}"><div class="lab"><span class="n">${i+1}</span>${LAB[b.k]}${hq(id)}</div><h3>${b.h}</h3>`;
 if(b.k==='read')h+=`<div class="read">${b.x}</div>`;
 else if(b.k==='say')h+=`<div class="say"><span class="who">${b.who}</span> <span class="v">${b.v}</span><q>${b.q}</q></div>${b.x||''}`;
 else h+=b.x||'';
 if(b.k==='ask')h+=`<ul class="ask">${b.o.map(o=>`<li>${o}</li>`).join('')}</ul>`;
 if(b.k==='fight')h+=fightRules(b);else if(b.r)h+=rollBox(b.r);
 if(b.k==='fight')h+=`<div class="act"><div class="ah">${tr('Счёт боя:')} ${FOES.find(f=>f.k===b.foe).nm}</div>${fightBox(b.foe)}</div>`;
 if(b.fl||b.k==='fight'||risky(b.r))h+=flakeBar(b.fl,b.all);
 if(b.k==='fight')h+=powBar(team());else if(b.pw)h+=powBar(b.pw);
 const pl=SC.find(s=>s.id===sid).locs?.[0];
 if(b.k==='places')h+=b.o.map((p,j)=>`<div class="place"${spots(pl)[j]?` data-spot="${pl}:${j}"`:''}><h4>${p.p}${hq(id+'/'+j)}</h4>${p.x}${p.r?rollBox(p.r):''}${p.fl||risky(p.r)?flakeBar(p.fl):''}${p.c?`<div class="acts">${clueBtn(p.c)}</div>`:''}${p.gift?giftBar():''}${spots(pl)[j]?`<div class="acts">${seenBtn(pl,j)}</div>`:''}</div>`).join('');
 let acts='';
 if(b.made&&RL)acts+=`<button class="btn${made()?' ghost got':''}" data-gmade aria-pressed="${made()}">${made()?'✓ '+RL.host[1]:RL.host[0]}</button>`;
 if(b.c)acts+=clueBtn(b.c);
 acts+=`<button class="btn${dn?' ghost':''}" data-gdone="${id}">${dn?tr('Вернуть шаг'):tr('Готово, дальше')}</button>`;
 return h+`<div class="acts">${acts}</div></article>`;
}
/* отметка видна на карте у всех игроков */
function seenBtn(l,j,name){const on=seen(l,j);return `<button class="chip${on?' on':''}" data-gseen="${l}:${j}" aria-pressed="${on}">${on?'✓ ':''}${name||(on?tr('Были здесь, отмечено на карте'):tr('Отметить на карте: были здесь'))}</button>`}
function giftBar(){const cur=G.h[giftHero()].gift;return `<div class="acts">${(HOST.giftOrder||Object.keys(GIFTS)).map(k=>[k,GIFTS[k]]).map(([k,v])=>`<button class="btn${cur===k?'':' ghost'}" data-ggift="${k}">${cur===k?'✓ ':''}${v[1]}</button>`).join('')}</div>`}
function renderGm(){
 const g=gst(),sc=SC[g.sc];
 const fz=team().filter(id=>!G.h[id].fl).length;$('gCnt').hidden=!fz;$('gCnt').textContent='❄ '+fz;$('gCnt').setAttribute('aria-label',tr('Заморожено героев: ')+fz);
 $('gSteps').innerHTML=SC.map((x,i)=>{const f=x.beats.every((b,j)=>g.done[x.id+'-'+j]);return `<button class="${f?'fin':''}" aria-current="${i===g.sc}" data-gstep="${i}">${x.nm}</button>`}).join('');
 const curI=sc.beats.findIndex((b,i)=>!g.done[sc.id+'-'+i]);
 const locs=sc.locs||[];
 const locRow=locs.length?`<div class="locrow">${locs.map(l=>l===G.at?`<span class="here2">${tr('★ Команда здесь:')} ${LOCS[l].nm}</span>`:`<button class="btn" data-gmoveto="${l}">${tr('Команда пришла:')} ${LOCS[l].nm}</button>`).join('')}</div>`:'';
 $('gScene').innerHTML=`<div class="sch"><h2>${sc.nm}</h2><p class="meta">${tr('Примерно')} ${sc.time}</p></div><div class="goal"><b>${tr('Цель сцены:')}</b> ${sc.goal}</div>${locRow}${sc.beats.map((b,i)=>beat(b,i,sc.id,i===curI)).join('')}
  <div class="nextsc">${g.sc>0?`<button class="btn ghost" data-gstep="${g.sc-1}">← ${SC[g.sc-1].nm}</button>`:'<span></span>'}${g.sc<SC.length-1?`<button class="btn" data-gstep="${g.sc+1}">${SC[g.sc+1].nm} →</button>`:''}</div>`;
 $('gLoc').innerHTML=`<div class="gloc"><small>${LOCS[G.at].ch}</small><b>${LOCS[G.at].nm}</b></div><div class="grow"><button class="btn ghost pm" data-gmove="-1" aria-label="${tr('Назад')}"${G.at===0?' disabled':''}>←</button><button class="btn ghost pm" data-gmove="1" aria-label="${tr('Дальше')}"${G.at===LOCS.length-1?' disabled':''}>→</button></div>${spots(G.at).length?`<p class="hint">${tr('Где уже были, отметка видна игрокам на карте:')}</p><div class="acts who-at">${spots(G.at).map((s,j)=>seenBtn(G.at,j,s.sh||s.nm)).join('')}</div>`:''}`;
 $('gRules').innerHTML=RULES.map(r=>`<p>${r}</p>`).join('');
 $('gHeroes').innerHTML=(PL.hostHero?`<div class="who"><b>${tr('Кто ведёт игру')}</b><p class="hint">${tr('Герой ведущего выходит из истории, и сценарий меняется.')}</p><div class="acts">${[['',tr('Не герой')],...ORDER.map(id=>[id,H[id].name])].map(([id,n])=>`<button class="chip${(out||'')===id?' on':''}" data-gout="${id}" aria-pressed="${(out||'')===id}">${n}</button>`).join('')}</div></div>`:'')+team().map(id=>{const h=H[id],s2=G.h[id];return `<div class="gh" style="--hc:${h.acc}"><div class="ava"><img src="${art(id)}" alt=""></div><div><b>${h.name}</b>${s2.fl?'':` <span class="frzt">❄ ${froz(id)}</span>`}
  <div class="fls"><button class="btn ghost pm" data-gpm="${id}:-1" aria-label="${tr('Минус')} ${W.tok.toLowerCase()}">−</button>${gflakes(id,s2.fl)}<button class="btn ghost pm" data-gpm="${id}:1" aria-label="${tr('Плюс')} ${W.tok.toLowerCase()}">+</button></div>
  <div class="tg">${h.ab[0]}: <button class="chip${s2.used?' on':''}" data-gused="${id}">${s2.used?tr('использована'):tr('не использована')}</button>${id===giftHero()?`<span style="flex-basis:100%">${PL.giftLabel||tr('Подарок')}: <b style="font:800 14px Nunito,sans-serif">${GIFTS[s2.gift]?.[1]||tr('ещё нет')}</b></span>`:''}${h.rr?` ${tr('Перебросы:')} <button class="btn ghost pm" data-grr="${id}:-1">−</button><b style="font-size:16px">${s2.rr}</b><button class="btn ghost pm" data-grr="${id}:1">+</button>`:''}</div></div></div>`}).join('');
 const fo=FOES.find(f=>f.k===g.foe)||FOES[0];
 $('gFight').innerHTML=`<div class="foes">${FOES.map(f=>`<button class="chip${f.k===fo.k?' on':''}" data-gfoe="${f.k}">${f.nm}</button>`).join('')}</div>
  <div style="margin-top:12px">${fightBox(fo.k)}</div><p class="hint">${fo.note}</p>`;
 $('gClues').innerHTML=CLUES.map((c,i)=>{const gt=G.cl.includes(i);return `<div class="gcl${gt?' got':''}"><span class="no">${i+1}</span><div><b>${c.t}</b><br><small>${tr('Код:')} ${c.code}</small></div><button class="chip${gt?' on':''}" data-gclue="${i}">${gt?tr('Открыта'):tr('Открыть')}</button></div>`}).join('');
 const v=gSel??G.at;
 const pins=LOCS.map((l,i)=>`<button class="pin${side(l)}${i===G.at?' here':''}${i===v?' sel':''}" style="left:${l.x}%;top:${l.y}%" data-gsel="${i}" aria-label="${l.nm}"><span class="pc">${ic(l.ic)}</span>${i===v||i===G.at?`<span class="pl">${two(l.nm)}</span>`:''}</button>`).join('');
 $('gMap').innerHTML=`<div class="gmap"><img src="${MAP}" alt="${tr('Карта')}">${pins}</div>${v!==G.at?`<div class="grow"><button class="btn" data-gmove="sel">${tr('Перенести команду:')} ${LOCS[v].nm}</button></div>`:''}`;
}
function setHash(){const h=st.gm?'gm':st.hero?H[st.hero].key:'';if(location.hash.slice(1)!==h)history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}
function fromHash(){const k=location.hash.slice(1);st.gm=k==='gm'&&!!HOST;const id=ORDER.find(i=>H[i].key===k);if(id)st.hero=id}
const cycle=d=>{st.cand=ORDER[(ORDER.indexOf(st.cand)+d+ORDER.length)%ORDER.length];render()};

document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(t.id==='toGm'){if(!HOST){wish(null);askHost();return}st.gm=true;setHash();render();scrollTo({top:0});return}
 if(t.id==='gFab'){gPanel(true);return}
 if(t.id==='gClose'){gPanel(false);return}
 if(t.id==='gmExit'){gPanel(false);st.gm=false;setHash();render();return}
 if(d.hint){openHint(d.hint,t);return}
 if(d.gsel!==undefined){gSel=+d.gsel;renderGm();return}
 if(d.gout!==undefined){setOut(d.gout||null);render();return}
 if(d.gmade!==undefined){setMade(!made());burst();render();return}
 if(t.id==='snd'){sound.toggle();sndBtn();return}
 if(d.ring!==undefined){if(made()&&!relT.length)ring();return}
 if(d.gseen){const [l,j]=d.gseen.split(':');setSeen(+l,+j,!seen(+l,+j));render();return}
 /* открыли улику или подарок прямо в месте: значит, там побывали */
 const at=t.closest('[data-spot]')?.dataset.spot.split(':');
 if(at&&(d.ggift||d.gclue!==undefined&&!G.cl.includes(+d.gclue)))setSeen(+at[0],+at[1],true);
 if(d.ggift){setHero(giftHero(),{gift:G.h[giftHero()].gift===d.ggift?'':d.ggift});render();return}
 if(d.gstep!==undefined){gst().sc=+d.gstep;render();scrollTo({top:0});return}
 if(d.gdone){const g=gst();g.done[d.gdone]=!g.done[d.gdone];render();if(g.done[d.gdone]){const sc=SC[g.sc],i=sc.beats.findIndex((b,j)=>!g.done[sc.id+'-'+j]);if(i>=0)$('b-'+sc.id+'-'+i)?.scrollIntoView({block:'start',behavior:'smooth'})}return}
 if(d.gshow){gst().foe=d.gshow;setFight(G.fight?.k===d.gshow?null:d.gshow);render();return}
 if(d.gfoe){const g=gst();g.foe=d.gfoe;render();return}
 if(d.ghit){const [k,dl]=d.ghit.split(':'),x=fst(k),need=FOES.find(f=>f.k===k).need;gst().foe=k;x.h=Math.max(0,Math.min(need,x.h+ +dl));if(+dl>0||G.fight?.k===k)setFight(k);if(x.h===need&&+dl>0)burst();render();return}
 if(d.ground){const [k,dl]=d.ground.split(':'),x=fst(k);gst().foe=k;x.r=Math.max(1,x.r+ +dl);if(+dl>0||G.fight?.k===k)setFight(k);render();return}
 if(d.gall!==undefined){for(const id of team())setHero(id,{fl:Math.min(5,G.h[id].fl+1)});burst();render();return}
 if(d.gmoveto!==undefined){setLoc(+d.gmoveto);burst();render();return}
 if(d.gmove!==undefined){const to=d.gmove==='sel'?(gSel??G.at):Math.min(LOCS.length-1,Math.max(0,G.at+ +d.gmove));if(to!==G.at){setLoc(to);burst()}gSel=null;render();return}
 if(d.gfl){const [id,k]=d.gfl.split(':');const n=G.h[id].fl===+k+1?+k:+k+1;setHero(id,{fl:n});render();return}
 if(d.gpm){const [id,dl]=d.gpm.split(':');setHero(id,{fl:Math.min(5,Math.max(0,G.h[id].fl+ +dl))});render();return}
 if(d.gused){setHero(d.gused,{used:!G.h[d.gused].used});render();return}
 if(d.grr){const [id,dl]=d.grr.split(':');setHero(id,{rr:Math.min(H[id].rr,Math.max(0,G.h[id].rr+ +dl))});render();return}
 if(d.gclue!==undefined){const i=+d.gclue;setClues(G.cl.includes(i)?G.cl.filter(x=>x!==i):[...G.cl,i]);render();return}
 if(t.id==='gReset'){if(!gArmed){gArmed=true;t.textContent=tr('Точно? Нажмите ещё раз');setTimeout(()=>{gArmed=false;if(st.gm)render()},3000);return}
  gArmed=false;const keep=out;G=freshG();if(keep)G.h[keep].rr=HOSTING;sync();link.host({loc:{at:0,max:0},h:structuredClone(G.h),cl:[],seen:[],fight:null});gSel=null;st.g=null;gPanel(false);render();scrollTo({top:0});return}
 if(d.cand){st.cand=d.cand;render();return}
 if(d.step){cycle(+d.step);return}
 if(d.lead!==undefined){st.lead=!st.lead;render();document.querySelector('[data-lead]')?.focus({preventScroll:true});return}
 if(d.back!==undefined){setOut(null);render();return}
 if(d.pick&&PL.hostHero&&st.lead===true){
  if(!HOST){wish(d.pick);askHost();return}
  setOut(d.pick);st.lead=false;st.gm=true;setHash();render();scrollTo({top:0});return}
 if(d.pick){st.hero=d.pick;st.tab='hero';if(RL)st.relic=shown();setHash();render();scrollTo({top:0});return}
 if(t.id==='change'){st.cand=st.hero;st.hero=null;setHash();render();return}
 if(d.tab){st.tab=d.tab;render();scrollTo({top:0});return}
 if(t.id==='openKp'){code='';$('msg').textContent='';renderKp();$('kp').hidden=false;return}
 if(t.id==='closeKp'){$('kp').hidden=true;return}
 const p=st.hero&&P();if(!p)return;
 if(d.bmin!==undefined){st.bmin=true;render();$('bStrip').firstChild?.focus({preventScroll:true});return}
 if(d.bopen!==undefined){st.bmin=false;render();return}
 if(d.bthrow!==undefined){skTip=null;bThrow();return}
 if(d.used!==undefined){if(!H_().used)setHero(st.hero,{used:true});render();return} // вернуть силу может только ведущий
 if(d.sk!==undefined){skTip=skTip===+d.sk?null:+d.sk;render();return}
 if(d.full!==undefined){p.full=!p.full;render();return}
 if(d.view!==undefined){p.view=+d.view;p.full=false;render();return}
 if(d.st!==undefined){p.stat=+d.st;render();return}
 if(d.bon){p.bon=p.bon.includes(d.bon)?p.bon.filter(x=>x!==d.bon):[...p.bon,d.bon];render();return}
 if(t.id==='throw'){p.last=1+Math.floor(Math.random()*6);save();renderRoll();showOut(true);return}
 if(d.own){p.last=+d.own;save();renderRoll();showOut('own');return}
 if(d.reroll!==undefined){const sh=H_();if(sh.rr>0){setHero(st.hero,{rr:sh.rr-1});if(t.closest('#battle')){bThrow();return}p.last=1+Math.floor(Math.random()*6);save();renderRoll();showOut(true)}return}
 if(d.part!==undefined){p.open=+d.part;st.tab='clues';render();scrollTo({top:0});return}
 if(d.open!==undefined){p.open=p.open===+d.open?null:+d.open;render();return}
 if(d.key!==undefined){
  const k=d.key,m=$('msg'),had=[...G.cl];
  if(k==='⌫')code=code.slice(0,-1);
  else if(k==='✓'){const v=code;code='';renderKp();m.className='msg';m.textContent=tr('Проверяю…');
   link.code(v).then(r=>{
    if(r.ok){p.open=r.i;m.className='msg ok';m.textContent=tr('Улика ')+(r.i+1)+(had.includes(r.i)?tr(' уже открыта'):tr(' открыта!'));setTimeout(()=>{$('kp').hidden=true;if(!RL?.parts.some(x=>x.c===r.i))st.tab='clues';render()},450)}
    else{m.className='msg fa';m.textContent=r.error==='wait'?tr('Слишком много попыток. Подожди пять минут'):r.error==='net'?tr('Нет связи. Попробуй ещё раз'):tr('Неверный код, попробуй ещё');$('code').classList.remove('shake');void $('code').offsetWidth;$('code').classList.add('shake')}
    save()});return}
  else if(code.length<3)code+=k;
  renderKp();return}
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('battle').hidden){st.bmin=true;render()}});
/* модалка управления игрой на телефоне */
function gPanel(on){if(document.body.classList.contains('gopen')===on)return;document.body.classList.toggle('gopen',on);const s=$('gSide');$('gFab').setAttribute('aria-expanded',on);
 if(on){s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.scrollTop=0;$('gClose').focus({preventScroll:true})}else{s.removeAttribute('role');s.removeAttribute('aria-modal');$('gFab').focus({preventScroll:true})}
 $('gScene').inert=on}
$('gShade').addEventListener('click',()=>gPanel(false));
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('hint').hidden)closeHint();else gPanel(false)}});
matchMedia('(min-width:981px)').addEventListener('change',e=>{if(e.matches)gPanel(false)});
let tx=null;
$('pick').addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
$('pick').addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50)cycle(dx<0?1:-1)});
/* лёд загружаем заранее, чтобы он появился сразу */
{new Image().src=innerWidth>=innerHeight?'img/ice-l-1.webp':'img/ice-p-1.webp'}
addEventListener('hashchange',()=>{fromHash();if(!st.gm)gPanel(false);render()});

/* магия: золотые звёзды + искры цвета героя */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=$('fx'),g=c.getContext('2d');let P2=[],extra=[];
function rs(){c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio}rs();addEventListener('resize',rs);
for(let i=0;i<34;i++)P2.push({k:'star',x:Math.random(),y:Math.random()*.7,r:Math.random()*1.6+.8,t:Math.random()*6.3,s:Math.random()*.03+.01});
for(let i=0;i<46;i++)P2.push({k:'mote',x:Math.random(),y:Math.random(),r:Math.random()*1.8+.6,v:Math.random()*.0009+.0003,w:Math.random()*6.3,t:Math.random()*6.3});
function burst(bx=.5,by=.55){if(reduce)return;for(let i=0;i<40;i++){const a=Math.random()*6.3,s=Math.random()*.006+.002;extra.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,r:Math.random()*2+1})}}
function star4(x,y,r,a,col){g.globalAlpha=a;const gr=g.createRadialGradient(x,y,0,x,y,r*5);gr.addColorStop(0,col);gr.addColorStop(1,'transparent');g.fillStyle=gr;g.beginPath();g.arc(x,y,r*5,0,6.3);g.fill();g.fillStyle='#fff8e0';g.beginPath();g.moveTo(x,y-r*4);g.lineTo(x+r*.6,y);g.lineTo(x,y+r*4);g.lineTo(x-r*.6,y);g.closePath();g.fill();g.beginPath();g.moveTo(x-r*4,y);g.lineTo(x,y+r*.6);g.lineTo(x+r*4,y);g.lineTo(x,y-r*.6);g.closePath();g.fill()}
function frame(){
 const W=c.width,Hh=c.height,dp=devicePixelRatio,cs=getComputedStyle(document.documentElement),acc=cs.getPropertyValue('--acc').trim()||'#4fd0ff',acc2=cs.getPropertyValue('--acc2').trim()||acc;
 g.clearRect(0,0,W,Hh);g.globalCompositeOperation='lighter';
 for(const p of P2){
  if(p.k==='star'){p.t+=p.s;const a=Math.max(0,Math.sin(p.t))*.9;star4(p.x*W,p.y*Hh,p.r*dp,a,'#ffd36e')}
  else{p.y-=p.v;p.w+=.01;p.t+=.05;if(p.y<-.02){p.y=1.02;p.x=Math.random()}const x=(p.x+Math.sin(p.w)*.01)*W,y=p.y*Hh,r=p.r*dp*(1+.4*Math.sin(p.t)),a=.35+.35*Math.sin(p.t);
   const gr=g.createRadialGradient(x,y,0,x,y,r*6);gr.addColorStop(0,p.w%2<1?acc:acc2);gr.addColorStop(1,'transparent');g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.arc(x,y,r*6,0,6.3);g.fill();g.globalAlpha=Math.min(1,a+.3);g.fillStyle='#fff';g.beginPath();g.arc(x,y,r*.5,0,6.3);g.fill()}
 }
 extra=extra.filter(e=>(e.life-=.02)>0);
 for(const e of extra){e.x+=e.vx;e.y+=e.vy;e.vy+=.00008;star4(e.x*W,e.y*Hh,e.r*dp,e.life,'#ffd36e')}
 g.globalAlpha=1;requestAnimationFrame(frame);
}
if(!reduce)requestAnimationFrame(frame);

/* кого отметили ведущим до ввода пароля: после входа страница открывается заново */
const WISH='quest-lead-'+gameId;
function wish(id){try{id?sessionStorage.setItem(WISH,id):sessionStorage.removeItem(WISH)}catch(e){}}
function granted(){if(!HOST||!PL.hostHero)return;let id=null;try{id=sessionStorage.getItem(WISH)}catch(e){}wish(null);if(ORDER.includes(id)){setOut(id);st.lead=false;render()}}

mo=motion({$,ic,P,TABS,ORDER,reduce,renderBase,burst,fly:e=>extra.push(e),ownPage:i=>!!RL?.parts.some(x=>x.c===i),
 get st(){return st},get G(){return G},get LOCS(){return LOCS},get CLUES(){return CLUES},get skTip(){return skTip}});

function clean(){
 if(st.g&&(typeof st.g!=='object'||!Number.isInteger(st.g.sc)||st.g.sc<0||st.g.sc>=SC.length||typeof st.g.done!=='object'))st.g=null;
 if(!ORDER.includes(st.hero))st.hero=null;if(!ORDER.includes(st.cand))st.cand=fresh().cand;if(!TABS.some(t=>t[0]===st.tab))st.tab='hero';
 if(RL&&st.relic&&(!Array.isArray(st.relic.p)||typeof st.relic.m!=='boolean'))delete st.relic;
 for(const k of Object.keys(st.p||{})){const p=st.p[k];if(!ORDER.includes(k)||!p||typeof p!=='object'){delete st.p[k];continue}
  p.view=p.view==null?null:num(p.view,null,0,LOCS.length-1);p.stat=num(p.stat,1,0,2);p.last=p.last==null?null:num(p.last,null,1,6);p.open=p.open==null?null:num(p.open,null,0,CLUES.length-1);
  p.bon=Array.isArray(p.bon)?p.bon.filter(b=>['h','u','d'].includes(b)):[]}
}
const start=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.p)st=Object.assign(fresh(),s)}catch(e){}if(!st.p||typeof st.p!=='object')st.p={};
 /* автор начал игру заново: выбранный герой и отметки ведущего остались от прошлой */
 if(G.run&&st.run!==G.run){st=Object.assign(fresh(),{run:G.run});if(location.hash!=='#gm')history.replaceState(null,'',location.pathname+location.search)}
 clean();fromHash();setHash();news();render()};
if(innerWidth<980)document.querySelectorAll('.gside details').forEach((d,i)=>{if(i!==1)d.open=false});
document.title=PL.title;$('gTitle').textContent=W.panel;$('gSub').textContent=PL.title;$('toGm').textContent=W.panel;$('hWho').textContent=W.advice;$('kpBy').textContent=W.gm+tr(' называет три цифры');
if(HOST){$('gResetNote').innerHTML=HOST.resetNote;}
start();link.start();granted();
}
