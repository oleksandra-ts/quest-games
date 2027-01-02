/* Движение и звук в игре. render() запоминает, как всё было, рисует заново и оживляет только то, что изменилось.
   Содержания игры здесь нет. Всё, что нужно от игры, приходит в g: g.st, g.G, g.LOCS, g.CLUES, g.skTip всегда свежие. */
import {tr} from './lang.js?v=20270102-1';
import {sound} from './sound.js?v=20261228-7';
export function motion(g){
const {$,ic,P,TABS,ORDER,reduce,renderBase,burst,fly,ownPage}=g;
const OUT='cubic-bezier(.23,1,.32,1)',IO='cubic-bezier(.77,0,.175,1)';
let last=null,mapSeen=null,revQ=[],revRun=null,rollRun=0;
const an=(el,kf,o)=>{if(!el)return null;const {duration=220,delay=0,...r}=o||{};return el.animate(kf,{duration:duration,delay:delay,easing:OUT,fill:'backwards',...r})};
const snd=(k,at=0)=>sound.play(k,at);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const snap=()=>({gm:!!g.st.gm,hero:g.st.hero,cand:g.st.cand,tab:g.st.tab,at:g.G.at,cl:[...g.G.cl],sk:g.skTip,open:g.st.hero?P().open:null,sc:g.st.g?.sc,
 fl:Object.fromEntries(ORDER.map(k=>[k,g.G.h[k].fl])),used:Object.fromEntries(ORDER.map(k=>[k,g.G.h[k].used])),gift:g.st.hero?g.G.h[g.st.hero].gift:'',f:JSON.stringify(g.st.g?.f||{})});
const tabBtn=t=>[...document.querySelectorAll('.tabs [data-tab="'+t+'"],.side [data-tab="'+t+'"]')].find(e=>e.offsetParent);
const pop=(el,o)=>an(el,[{opacity:0,scale:.7},{scale:1.08,opacity:1,offset:.6},{opacity:1,scale:1}],{duration:380,...o});
const nudge=t=>an(tabBtn(t),[{scale:1},{scale:1.1,offset:.35},{scale:1}],{duration:420});
const spark=(el,n=22)=>{const r=el.getBoundingClientRect();burstAt((r.left+r.width/2)/innerWidth,(r.top+r.height/2)/innerHeight,n)};
function burstAt(x,y,n){if(reduce)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,s=Math.random()*.0055+.0015;fly({x,y,vx:Math.cos(a)*s*Math.min(1,innerHeight/innerWidth),vy:Math.sin(a)*s*Math.min(1,innerWidth/innerHeight),life:1,r:Math.random()*1.8+.8})}}
const ghost=(css,html='')=>{const d=document.createElement('div');d.className='mx';d.style.cssText=css;d.innerHTML=html;document.body.append(d);return d};

/* снежинка раскалывается на осколки */
function shatter(el){
 if(reduce||!el)return;const r=el.getBoundingClientRect();if(!r.width)return;const c=el.cloneNode(true);c.classList.remove('off');
 const P5=[[0,0,50,0,46,48,0,42],[50,0,100,0,100,46,46,48],[0,42,46,48,38,100,0,100],[46,48,100,46,100,72,42,78],[42,78,100,72,100,100,38,100]];
 P5.forEach((p,i)=>{const pts=[];for(let k=0;k<8;k+=2)pts.push(p[k]+'% '+p[k+1]+'%');
  const d=ghost(`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;color:#8fe0ff;clip-path:polygon(${pts.join(',')})`);const k=c.cloneNode(true);k.style.cssText='width:100%;height:100%;opacity:1';d.append(k);
  const sx=((p[0]+p[2]+p[4]+p[6])/4-50)/50,w=r.width;
  d.animate([{translate:'0 0',rotate:'0deg',opacity:1},{translate:`${sx*w*.35}px ${-w*.12}px`,rotate:sx*14+'deg',opacity:1,offset:.25,easing:'cubic-bezier(.55,.06,.68,.19)'},{translate:`${sx*w*.9}px ${w*(1.5+i%3*.3)}px`,rotate:sx*90+'deg',opacity:0}],{duration:720,easing:OUT,fill:'forwards'}).finished.then(()=>d.remove(),()=>d.remove())});
 an(el,[{translate:'0'},{translate:'-4px'},{translate:'3px'},{translate:'0'}],{duration:260});
}
function flakeBack(el){if(!el)return;pop(el,{duration:460});if(reduce||!el.classList.contains('flk'))return;const r=el.getBoundingClientRect(),R=getComputedStyle(el).borderRadius;
 const d=ghost(`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${R};border:2px solid #bff0ff`);
 d.animate([{scale:.9,opacity:.9},{scale:1.9,opacity:0}],{duration:560,easing:OUT,fill:'forwards'}).finished.then(()=>d.remove(),()=>d.remove())}
function flakeMoves(a,b){
 if(!$('battle').hidden){const f=$('battle').querySelectorAll('.ovl.R .flk');for(let k=Math.min(a,b);k<Math.max(a,b);k++)b<a?shatter(f[k]):flakeBack(f[k]);return}   /* во время битвы снежинки видны на её экране */
 const mini=[...$('mini').children],big=g.st.tab==='hero'?[...document.querySelectorAll('.ovl.R .flk')]:[];
 if(b<a)for(let k=b;k<a;k++){shatter(big[k]);shatter(mini[k])}
 else for(let k=a;k<b;k++){flakeBack(big[k]);flakeBack(mini[k])}
}
/* рваный край льда: многоугольник с неровными лучами, растёт из точки */
const jag=(x,y,u)=>{const k=Array.from({length:26},(_,i)=>i%2?.62+Math.random()*.2:.9+Math.random()*.25);return n=>`polygon(${k.map((f,i)=>{const a=i/26*6.2832;return `calc(${x} + ${(Math.cos(a)*n*f).toFixed(1)}${u}) calc(${y} + ${(Math.sin(a)*n*f).toFixed(1)}${u})`}).join(',')})`};
/* лёд расходится от последней потерянной снежинки */
function freeze(){
 const i=$('ice');if(reduce)return;const e=($('battle').hidden?g.st.tab==='hero'&&document.querySelector('.ovl.R .flk'):document.querySelector('#battle .ovl.R .flk'))||$('mini'),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 const at=jag(x+'px',y+'px','px');
 an(i,[{clipPath:at(0)},{clipPath:at(R*.3),offset:.22},{clipPath:at(R*.34),offset:.4},{clipPath:at(R*.72),offset:.62},{clipPath:at(R*.76),offset:.74},{clipPath:at(R*1.7)}],{duration:1150,delay:160});
 const f=ghost('inset:0;background:#e6f8ff;opacity:0');f.animate([{opacity:0},{opacity:.28,offset:.2},{opacity:0}],{duration:420,delay:160,easing:'ease'}).finished.then(()=>f.remove(),()=>f.remove());
 an($('app'),[{translate:'0'},{translate:'-5px 2px'},{translate:'4px -2px'},{translate:'-2px 1px'},{translate:'0'}],{duration:300,delay:160,easing:'linear'});
}
/* лёд раскалывается и осыпается */
function thaw(){
 const i=$('ice');if(reduce)return;i.animate([{opacity:0,visibility:'hidden'},{opacity:0,visibility:'hidden'}],{duration:350});
 const W=innerWidth,Hh=innerHeight,land=W>=Hh,C=land?5:3,Rr=land?3:5,V=[],hero=g.st.tab==='hero'||!$('battle').hidden;
 for(let y=0;y<=Rr;y++)for(let x=0;x<=C;x++)V.push([(x+(x%C?Math.random()*.6-.3:0))*W/C,(y+(y%Rr?Math.random()*.6-.3:0))*Hh/Rr]);
 const fr=document.createDocumentFragment(),all=[];
 for(let y=0;y<Rr;y++)for(let x=0;x<C;x++){const k=y*(C+1)+x,q=[V[k],V[k+1],V[k+C+2],V[k+C+1]],l=Math.min(...q.map(p=>p[0])),t=Math.min(...q.map(p=>p[1])),w=Math.max(...q.map(p=>p[0]))-l,h=Math.max(...q.map(p=>p[1]))-t;
  const d=document.createElement('div');d.className='mx';d.style.cssText=`left:${l}px;top:${t}px;width:${w}px;height:${h}px;clip-path:polygon(${q.map(p=>`${p[0]-l}px ${p[1]-t}px`).join(',')});background:url(img/ice-${land?'l':'p'}-1.webp) ${-l}px ${-t}px/${W}px ${Hh}px`;
  fr.append(d);const side=(l+w/2)/W-.5,del=(1-Math.abs(side)*1.4)*60+Math.random()*110;
  all.push([d,[{translate:'0 0',rotate:'0deg',opacity:hero?.72:.4},{translate:`${side*26}px 6px`,rotate:side*5+'deg',opacity:hero?.72:.4,offset:.2},{translate:`${side*150}px ${Hh*.55}px`,rotate:side*46+'deg',opacity:0}],{duration:900,delay:del,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'both'}])}
 document.body.append(fr);for(const [d,k,o] of all)d.animate(k,o).finished.then(()=>d.remove(),()=>d.remove());
}
/* кубик: летит, мелькает гранями, падает; ответ появляется только после падения */
async function rollDie(kind,d=$('die'),out=$('out')){
 const id=++rollRun,p=P(),fin=p.last,res=out.firstElementChild.className.split(' ')[1];
 d.getAnimations().forEach(a=>a.cancel());out.getAnimations({subtree:true}).forEach(a=>a.cancel());
 const ring={ok:'win',pa:'half',fa:'miss'}[res];
 if(reduce){snd(ring);return}
 out.style.opacity=0;
 if(kind==='own'){snd('tap');an(d,[{scale:.9},{scale:1.06,offset:.5},{scale:1}],{duration:240});await wait(120)}
 else{snd('dice');
  an(d,[{translate:'0 0',rotate:'0deg',scale:'1 1',easing:'cubic-bezier(.2,.7,.4,1)'},{translate:'0 -46px',rotate:'400deg',scale:'1.06 1.06',offset:.45,easing:'cubic-bezier(.6,0,.9,.5)'},{translate:'0 0',rotate:'720deg',scale:'1.1 .88',offset:.76,easing:OUT},{translate:'0 -9px',rotate:'720deg',scale:'.98 1.03',offset:.88,easing:'ease-in-out'},{translate:'0 0',rotate:'720deg',scale:'1 1'}],{duration:880,easing:'linear'});
  let n=fin;for(const ms of [70,80,95,115,140]){do n=1+Math.floor(Math.random()*6);while(String(n)===d.textContent);d.textContent=n;await wait(ms);if(id!==rollRun)return}
  d.textContent=fin;await wait(170);
 }
 if(id!==rollRun)return;d.textContent=fin;out.style.opacity='';snd(ring);
 const [t,m]=out.children;an(t,[{opacity:0,translate:'0 10px',scale:.94},{opacity:1,translate:'0',scale:1}],{duration:320});an(m,[{opacity:0},{opacity:1}],{duration:260,delay:90});
 if(res==='ok')spark(d,34);else if(res==='fa')an(d,[{translate:'0'},{translate:'-5px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],{duration:280});
}
/* команда идёт по карте */
function travel(a,b){
 const box=document.querySelector('.mapi');if(!box)return;const pin=box.querySelector('.pin.here'),A=g.LOCS[a],B=g.LOCS[b];
 if(reduce||!A||!B)return;const w=box.clientWidth,h=box.clientHeight,x=l=>l.x/100*w,y=l=>l.y/100*h,arc=Math.min(h*.16,60),D=1000;
 const pts=Array.from({length:13},(_,i)=>{const t=i/12;return {translate:`${x(A)+(x(B)-x(A))*t}px ${y(A)+(y(B)-y(A))*t-Math.sin(Math.PI*t)*arc}px`}});
 for(let i=5;i>=0;i--){const s=document.createElement('span');s.className='trv';if(i)s.classList.add('dot');else s.innerHTML='<svg viewBox="0 0 24 24" fill="#fffbea"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"/></svg>';box.append(s);
  const k=1-i*.14;an(s,[{scale:k,opacity:0},{scale:k,opacity:i?.95-i*.13:1,offset:.12},{scale:k,opacity:i?.95-i*.13:1,offset:.86},{scale:k*.6,opacity:0}],{duration:D,delay:i*38,easing:'linear',fill:'both'});
  an(s,pts,{duration:D,delay:i*38,easing:IO,fill:'both'}).finished.then(()=>s.remove(),()=>s.remove())}
 pop(pin.querySelector('.pc'),{delay:D*.86,duration:460});const l=pin.querySelector('.pl');an(l,[{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0'}],{delay:D*.98,duration:260});
 setTimeout(()=>pin.isConnected&&spark(pin,20),D*.9);
}
/* новая улика: ледяная карточка трескается и переворачивается. Улика с частью находки сначала читается,
   а сама часть встаёт на свою страничку, когда карточку закроют (covered в game.js) */
function reveal(i){
 if(revRun){if(!revQ.includes(i)&&revRun.i!==i)revQ.push(i);return}
 const c=g.CLUES[i],m=$('rev'),no=String(i+1).padStart(2,'0'),back=document.activeElement;
 m.innerHTML=`<div class="rv"><div class="rvf rvb glass" aria-hidden="true"><div class="big">${ic('flake')}<span>${tr('Улика')} ${no}</span></div><i class="ice"></i></div><div class="rvf rvt glass"><small>${tr('Новая улика ·')} ${no}</small><h3 id="revT">${c.t}</h3><p>${c.x}</p><button class="btn" id="revOk">${ownPage(i)?tr('Показать часть'):tr('Понятно')}</button></div></div>`;
 m.hidden=false;const ck=jag('50%','44%','%'),rv=m.firstElementChild,run=revRun={i,back,an:[],done:false};
 const ding=run.ding=()=>{if(!run.rang){run.rang=true;snd('magic')}};
 rv.style.transform='rotateY(180deg)';$('revOk').focus({preventScroll:true});
 if(reduce){rv.style.transform='none';m.querySelector('.rvb').remove();m.querySelector('.rvt').style.transform='none';run.done=true;ding();return}
 snd('crack',.62);
 run.an=[an(rv,[{transform:'translateY(70px) rotateY(0) rotateZ(-5deg) scale(.9)'},{transform:'none'}],{duration:560,fill:'both'}),
  an(m.querySelector('.ice'),[{clipPath:ck(0)},{clipPath:ck(26),offset:.25},{clipPath:ck(31),offset:.5},{clipPath:ck(135)}],{duration:420,delay:620,fill:'both'}),
  an(m.querySelector('.rvb'),[{translate:'0'},{translate:'-4px 1px'},{translate:'3px -1px'},{translate:'0'}],{duration:240,delay:650,easing:'linear'}),
  an(rv,[{transform:'rotateY(0) scale(1)'},{transform:'rotateY(90deg) scale(1.05)',offset:.5},{transform:'rotateY(180deg) scale(1)'}],{duration:760,delay:1040,easing:IO,fill:'forwards'})];
 setTimeout(()=>{if(revRun===run&&!run.done){ding();spark(rv,40)}},1400);run.an.at(-1).finished.then(()=>{run.done=true},()=>{});
}
function revTap(e){const run=revRun;if(!run||run.closing)return;
 if(!run.done&&!e.key){run.done=true;run.an.forEach(a=>a.finish());run.ding();return}   /* касание досматривает до конца */
 if(e.key||e.target===$('rev')||e.target.closest('#revOk'))revClose()}
async function revClose(){const run=revRun,m=$('rev'),rv=m.firstElementChild,tab=ownPage(run.i)?'relic':'clues',t=tabBtn(tab);run.closing=true;snd('pocket');
 if(!reduce&&rv){const r=rv.getBoundingClientRect(),q=t?.getBoundingClientRect(),dx=q?q.left+q.width/2-r.left-r.width/2:0,dy=q?q.top+q.height/2-r.top-r.height/2:40;
  m.animate([{backgroundColor:'#020611b0'},{backgroundColor:'#02061100'}],{duration:320,fill:'forwards'});
  await Promise.all([an(rv,[{translate:'0 0',scale:1},{translate:`${dx}px ${dy}px`,scale:.12}],{duration:380,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'}).finished,an(rv,[{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:380,easing:'linear',fill:'forwards'}).finished]).catch(()=>{})}
 m.getAnimations().forEach(a=>a.cancel());m.hidden=true;m.innerHTML='';revRun=null;nudge(tab);run.back?.isConnected&&run.back.focus({preventScroll:true});
 if(revQ.length)reveal(revQ.shift())}
$('rev').addEventListener('click',revTap);
addEventListener('keydown',e=>{if(!revRun)return;if(e.key==='Escape')revTap(e);if(e.key==='Tab'){e.preventDefault();$('revOk')?.focus()}});

/* линия под вкладкой переезжает к новой вкладке */
function moveMark(from,to){const a=tabBtn(from),b=tabBtn(to);if(!a||!b||reduce)return;const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
 b.animate([{translate:`${x.left-y.left}px ${x.top-y.top}px`},{translate:'0 0'}],{duration:260,easing:IO,pseudoElement:'::after'})}
function swapBg(old,dir){const n=$('bgArt').querySelector('img');if(!old||!n||reduce)return;old.style.transition='none';$('bgArt').prepend(old);
 old.animate([{opacity:1,translate:'0'},{opacity:0,translate:`${-dir*22}px`}],{duration:320,easing:OUT,fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove());
 an(n,[{opacity:0,translate:`${dir*34}px`},{opacity:1,translate:'0'}],{duration:420})}

function render(){
 const a=last,old=$('bgArt').querySelector('img');renderBase();const b=last=snap();
 if(!a){mapSeen=g.G.at;return}
 if(b.gm){gmMoves(a,b);return}
 if(!b.hero){if(!a.gm&&!a.hero&&a.cand!==b.cand){const n=ORDER.length,d=(ORDER.indexOf(b.cand)-ORDER.indexOf(a.cand)+n)%n===1?1:-1;swapBg(old,d);if(!reduce)an($('pInfo').firstElementChild,[{opacity:0,translate:d*14+'px'},{opacity:1,translate:'0'}],{duration:260})}return}
 if(a.gm){mapSeen=g.G.at;return}
 if(!a.hero){enter();mapSeen=g.G.at;return}
 if(a.hero!==b.hero)return;
 if(a.tab!==b.tab){const o=TABS.map(t=>t[0]),d=o.indexOf(b.tab)>o.indexOf(a.tab)?1:-1;moveMark(a.tab,b.tab);
  an($('v-'+b.tab),reduce?[{opacity:0},{opacity:1}]:[{opacity:0,translate:d*16+'px'},{opacity:1,translate:'0'}],{duration:200})}
 const f0=a.fl[b.hero],f1=b.fl[b.hero];if(f0!==f1){snd(!f1?'freeze':!f0?'thaw':f1<f0?'lose':'gain');flakeMoves(f0,f1);if(!f1)freeze();else if(!f0)thaw();
  if(!f0||!f1)an(document.querySelector('.frz'),[{opacity:0,scale:.96},{opacity:1,scale:1}],{duration:300,delay:120})}
 if(b.at!==a.at&&b.tab!=='map'){nudge('map');snd('magic')}
 if(b.tab==='map'&&mapSeen!==g.G.at){const from=mapSeen;mapSeen=g.G.at;if(document.querySelector('.mapi.near')){snd('magic');burst()}else{snd('travel');travel(from,g.G.at)}}
 if(b.sk!==a.sk&&b.sk!=null&&b.tab==='hero')an(document.querySelector('.tipc'),reduce?[{opacity:0},{opacity:1}]:[{opacity:0,scale:.95,transformOrigin:'0 50%'},{opacity:1,scale:1,transformOrigin:'0 50%'}],{duration:170});
 if(b.used[b.hero]&&!a.used[b.hero])pop(document.querySelector('.usedsm'),{duration:260});
 if(b.gift&&b.gift!==a.gift){snd('gift');const s=document.querySelector('.ski.new .skt');if(s){pop(s,{duration:520});if(s.offsetParent)spark(s,26)}else nudge('hero')}
 if(b.open!==a.open&&b.open!=null&&b.tab==='clues'){const c=document.querySelectorAll('.cr')[b.open]?.querySelector('p');an(c,reduce?[{opacity:0},{opacity:1}]:[{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0'}],{duration:220})}
 for(const i of b.cl)if(!a.cl.includes(i))reveal(i);
}
/* вход в игру за героя: редкий момент, поэтому можно чуть длиннее */
function enter(){snd('magic');if(reduce)return;const h=g.st.tab==='hero';if(!h){an($('v-'+g.st.tab),[{opacity:0},{opacity:1}],{duration:300});return}
 an($('hPan'),[{opacity:0,translate:'0 28px'},{opacity:1,translate:'0'}],{duration:560});
 an(document.querySelector('.ovl.L'),[{opacity:0,translate:'-22px'},{opacity:1,translate:'0'}],{duration:460,delay:110});
 an(document.querySelector('.ovl.R'),[{opacity:0,translate:'22px'},{opacity:1,translate:'0'}],{duration:460,delay:180})}
/* пульт: только короткие отклики, ведущему некогда ждать */
function gmMoves(a,b){
 if(!a.gm||a.sc!==b.sc){an($('gScene'),reduce?[{opacity:0},{opacity:1}]:[{opacity:0,translate:'0 8px'},{opacity:1,translate:'0'}],{duration:200});return}
 if(reduce)return;
 for(const k of ORDER)if(a.fl[k]!==b.fl[k])document.querySelectorAll(`[data-gpm="${k}:1"]`).forEach(e=>an(e.closest('.fbt')?.querySelector('.n')||e.closest('.fls')?.querySelectorAll('.flk')[Math.min(a.fl[k],b.fl[k])],[{scale:.8},{scale:1.12,offset:.5},{scale:1}],{duration:240}));
 if(a.f!==b.f){document.querySelectorAll('.pips').forEach(e=>an([...e.querySelectorAll('.pip.on')].at(-1),[{scale:.7},{scale:1.2,offset:.5},{scale:1}],{duration:260}));document.querySelectorAll('.fgt .here2').forEach(e=>pop(e))}
 for(const i of b.cl)if(!a.cl.includes(i))document.querySelectorAll(`[data-gclue="${i}"]`).forEach(e=>an(e,[{scale:.97},{scale:1}],{duration:200}));
}
return {render,rollDie};
}
