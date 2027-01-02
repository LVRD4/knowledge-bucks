// Connects the money rules (engine/) to the island on screen.
// Money is only ever changed by do_(), which calls apply() from the rules.
import {apply,cardLimit,cardRoom,choicesNow,loanOffer,loanPayoff,onlyMinimum,bankMonth,billLines,billsDue,comingUp,invested,isOpen,lineAmount,monthMoney,price,RULES,worth,canSpendOn,fits,goalCost,goalMissing,has,loadSave,newGame,sellPrice,size,skillStatus,SKILLS} from '../../sim/src/index.ts';
import {aMonth,coming,content,firstPay,grownups,looks,minis,people,skills,survey} from '../../content/src/index.ts';
import {at,box,ball,cyl,cv,draw,glow,grow,LIVE,look,mesh,mul,STILL,upload} from './render.js';
import {buildWorld,BEDS,doorOf,drawBed,drawBoot,drawCart,drawCrop,drawDoor,drawFish,drawRod,drawStock,drawTown,furn,parcelBox,plantSpots,hits as blocked,HOME,HOUSES,person,solids,SPOTS} from './island.js';

import {play,setSound} from './sound.js';
import {amountOf,celebrate,clearMoney,dropLabel,hold as holdMoney,LANDS,playRows,setupMoney,showMoney,shown,signed,usd} from './money.js';
import {checkout,fishing,sort} from './games.js';
import {payday} from './jars.js';
import {miniAt,openMini,starsOf} from './arcade.js';
import {pretendMonth} from './month.js';
import {askSurvey,savedAnswers,showAnswers} from './survey.js';
import {grownupsPage} from './grownups.js';
import {clock,drawLife,dust,fall,hearts as heartsAt,move,pose,puff,soil,splash,spring,stepLife,toss} from './life.js';

const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {sin,cos,abs,min,max,hypot,PI,floor,round,atan2,tan,exp,log}=Math,clamp=(v,a,b)=>max(a,min(b,v));
const low=s=>s.toLowerCase(),s_=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const ITEMS=content.items,itemName=k=>/'s /.test(ITEMS[k].name)?ITEMS[k].name:low(ITEMS[k].name),GOALS=content.goals;

/* ---------- State and saving ---------- */
// G is the money game (the rules own it). U is only about the screen: where you stand, how you look.
const freshU=()=>({look:-1,x:0,z:-3.2,a:PI,view:'walk',parcel:-1,next:2,sound:true,told:{},prices:{},best:{},mini:{},slow:false});
let G=newGame(Date.now()%1e9|0,'gaming',content),U=freshU(),monthStart=null,hold=null;
const pack=()=>({g:G,u:U,m:monthStart});
const unpack=o=>{const g=loadSave(o?.g,content);if(!g)return false;G=g;U={...freshU(),...o.u};monthStart=loadSave(o.m,content);return true};
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
const save=()=>{try{localStorage.setItem('kb-game',JSON.stringify(pack()))}catch{}};
if(!unpack(read('kb-game'))){const old=loadSave(read('kb-proto'),content);if(old)G=old}
if(!monthStart)monthStart=structuredClone(G);
setSound(U.sound);
// `quiet` skips the flying chips, for sliders and for the end of the month, which has its own.
const do_=(cmd,quiet)=>{const r=apply(G,cmd,content);if(!r.ok){say(r.error);play('no');return null}G=r.state;if(!quiet)showMoney(r.events);for(const e of r.events){if(e.type==='goalReached')later(()=>goalSheet(e.goal));if(e.type==='fishPrize'){play('win');later(()=>sheet(`<h2>Your fish book is full</h2><p>You caught all six kinds. The harbor gives you the <b>${low(ITEMS[e.item].name)}</b>. Place it in god view.</p><div class="end"><button class="hot" data-x>Thank you</button></div>`))}if(e.type==='friendGift'){play('win');later(()=>giftSheet(e.who,e.item))}}save();ui();return r.events};

/* ---------- Views, movement, walking routes ---------- */
const still=mesh(),live=mesh();buildWorld();upload(still,STILL);
const NPC=[{id:'dez',z:1.2,x:-18,d:1,v:1.5,c:{skin:'#f0c39c',hair:'#c9602f',top:'#3aa99a',leg:'#5a4632',shoe:'#333a4a',puff:1}},{id:'theo',z:14.5,x:12,d:-1,v:1.2,c:{skin:'#c98a5e',hair:'#1e1a24',top:'#ffd24d',leg:'#6b4bb0',shoe:'#ffffff'}},{id:'park',z:-1.2,x:9,d:-1,v:.9,c:{skin:'#e8bd95',hair:'#c9ccd6',top:'#7a5ad6',leg:'#33415c',shoe:'#c98a4a'}}];
let blend=U.view==='god'?1:0,yaw=U.a+PI,pitch=.34,zoom=1,pan={x:0,z:-3},path=[],phase=0,moving=false,CAM=null,W=1,H=1,time=0;
const keys={},stick={x:0,y:0},hits=(x,z,r)=>blocked(x,z,r,G.placed);
const homeView=()=>{pan={x:0,z:-8};zoom=innerWidth<innerHeight?.55:.45};
const setView=v=>{if(v==='walk'&&hold)stow();U.view=v;if(v==='god'){pan={x:U.x*.7,z:U.z*.6};zoom=1}else{path=[];yaw=U.a+PI;pitch=.34}ui();save()};
const route=(tx,tz)=>{const X0=-26,Z0=-19,w=59,h=51,id=(x,z)=>floor(z-Z0)*w+floor(x-X0),free=i=>!hits(X0+i%w+.5,Z0+floor(i/w)+.5,.32);
  const start=id(U.x,U.z),goal=id(tx,tz),from=new Int32Array(w*h).fill(-1),q=[start];from[start]=start;let best=start,bd=1e9;
  for(let k=0;k<q.length;k++){const c=q[k],cx=c%w,cz=floor(c/w),d=hypot(X0+cx+.5-tx,Z0+cz+.5-tz);if(d<bd){bd=d;best=c}if(c===goal)break;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=c+a+b*w;if(cx+a<0||cx+a>=w||cz+b<0||cz+b>=h||from[n]>=0||!free(n)||(a&&b&&(!free(c+a)||!free(c+b*w))))continue;from[n]=c;q.push(n)}}
  path=[];for(let c=best;c!==start;c=from[c])path.unshift({x:X0+c%w+.5,z:Z0+floor(c/w)+.5})};
const step=(dx,dz)=>{const r=.34;if(!hits(U.x+dx,U.z,r))U.x+=dx;if(!hits(U.x,U.z+dz,r))U.z+=dz};
const unstick=()=>{if(hits(U.x,U.z,.3)){U.x=0;U.z=-3.2;path=[]}};unstick();
const camera=()=>{const asp=W/H,ease=blend*blend*(3-2*blend),mix=(a,b)=>a+(b-a)*ease,fg=.6,gd=(asp<1?30:46)/2/(tan(fg/2)*asp)*zoom;let wd=6.2;
  if(ease<.5)for(let d=1;d<=6.2;d+=.3){const x=U.x+sin(yaw)*cos(pitch)*d,y=1.35+sin(pitch)*d,z=U.z+cos(yaw)*cos(pitch)*d;if(solids.some(s=>s[4]>y&&x>s[0]-.3&&x<s[2]+.3&&z>s[1]-.3&&z<s[3]+.3)){wd=max(1.6,d-.4);break}}
  const s=closeUp.at,k=s?closeUp.k*(1-ease):0,to=(v,w)=>k?v+(w-v)*k:v,y0=atan2(sin(yaw),cos(yaw)),turn=s?atan2(sin(s.yaw-y0),cos(s.yaw-y0))*k:0;
  const t=[mix(to(U.x,s?.x),pan.x),mix(to(1.35,s?.y),0),mix(to(U.z,s?.z),pan.z)],a=mix(y0+turn,0),p=mix(to(pitch,s?.pitch),1),d=exp(mix(log(to(wd,s?.far)),log(gd))),f=mix(1.02,fg);
  const e=[t[0]+sin(a)*cos(p)*d,max(.3,t[1]+sin(p)*d),t[2]+cos(a)*cos(p)*d],L=look(e,t),T=1/tan(f/2),n=.3,F=420;
  CAM={e,L,T,asp,m:mul([T/asp,0,0,0,0,T,0,0,(s?.left||0)*k,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],L.m)}};

/* ---------- Scenes: short moments the player watches ---------- */
// The rules have already run when a scene starts, so skipping one or closing the game loses nothing.
// `closeUp.at` is a camera spot and `closeUp.k` is how far the camera has moved there. `aside` is how far you are drawn from where you stand.
const closeUp={at:null,on:false,k:0},aside={x:0,z:0,a:0};
let show=null,talking=null;
const endScene=()=>{const s=show;if(!s)return;clearTimeout(s.timer);show=null;closeUp.on=!!talking;$('skip').hidden=true;$('veil').classList.remove('away');s.done?.();ui()};
/** Plays for `secs`. `stand` is where to draw you, `cam` is where to look from, `rod` puts a fishing rod in your hand. A tap skips to `done`. */
const scene=({secs,cam,stand,rod,done})=>{if(calm){done?.();return}endScene();show={stand,rod,t0:clock(),done,timer:setTimeout(endScene,secs*1000)};path=[];if(cam){closeUp.at=cam;closeUp.on=true}$('skip').hidden=false;$('veil').classList.add('away');ui()};
$('skip').onclick=endScene;
const meAt=()=>[U.x+aside.x,U.z+aside.z],hands=()=>{const[x,z]=meAt(),a=U.a+aside.a;return[x+sin(a)*.55,1.2,z+cos(a)*.55]};
const project=(x,y,z)=>{const m=CAM.m,w=m[3]*x+m[7]*y+m[11]*z+m[15];return w<.2?null:[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*W/2+W/2,H/2-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*H/2]};
const ground=(sx,sy,y=0)=>{const{L,T,asp,e}=CAM,a=(sx/W*2-1)*asp/T,b=(1-sy/H*2)/T,d=[0,1,2].map(i=>L.x[i]*a+L.y[i]*b-L.f[i]);if(d[1]>-.01)return null;const k=(y-e[1])/d[1];return{x:e[0]+d[0]*k,z:e[2]+d[2]*k}};

/* ---------- Furniture: `hold` is an item you own that is not placed yet ---------- */
const canPut=()=>fits(G,content,hold);
const take=(item,from)=>{hold=from||{item,x:4,z:3,r:0};if(!from)search:for(let z=0;z<8;z++)for(let x=0;x<10;x++)if(fits(G,content,{item,x,z,r:0})){hold={item,x,z,r:0};break search}
  if(U.view!=='god')setView('god');homeView();path=[];ui()};
const stow=()=>{hold=null;ui()};
const moveHold=g=>{const[w,d]=size(hold,content);hold.x=clamp(round(g.x-HOME.x-w/2),0,HOME.w-w);hold.z=clamp(round(g.z-HOME.z-d/2),0,HOME.d-d);ui()};

/* ---------- Sheets ---------- */
let tt,back,after=null;
function say(m){$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),3400)}
const sheetUp=()=>!$('veil').hidden;
// `low` sits at the bottom, so the people talking can be seen above it.
const sheet=(html,on={},must,low)=>{if(!sheetUp())back=document.activeElement;$('veil').classList.toggle('low',!!low);if(!low){talking=null;if(!show)closeUp.on=false}const el=$('sheet');el.innerHTML=html;el.dataset.must=must?1:'';el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('x'in b.dataset)return shut();on[b.dataset.do]?.(b.dataset.v,b)};$('veil').hidden=false;el.scrollTop=0;el.focus()};
function shut(){$('veil').hidden=true;talking=null;if(!show)closeUp.on=false;back?.focus?.();const f=after;after=null;ui();save();f?.()}
function later(f){if(sheetUp()){const g=after;after=g?()=>{g();later(f)}:f}else f()}
const row=(a,b,small)=>`<div class="row"><div>${a}${small?`<small>${small}</small>`:''}</div>${b}</div>`;

const parkFace=()=>NPC.find(n=>n.id==='park').c;
const welcome=()=>{let pick=max(0,U.look);const show=()=>sheet(`<h2>Who are you?</h2><div class="looks">${looks.map((l,i)=>`<button data-do="p" data-v="${i}" aria-pressed="${i===pick}"><span class="face" style="background:${l.skin};--h:${l.hair}"></span><span class="shirt" style="background:${l.top}"></span>${l.name}</button>`).join('')}</div><div class="end"><button class="hot" data-do="ok">This is me</button></div>`,{p:v=>{pick=+v;U.look=pick;show()},ok:()=>{U.look=pick;goalPick(true)}},true);show()};
const goalPick=first=>{const open=Object.entries(GOALS).filter(([id])=>!G.goalsDone.includes(id));if(!open.length){sheet('<h2>Every room is finished</h2><p>You reached all the goals. Keep decorating, or start a new game from the notebook.</p><div class="end"><button class="hot" data-x>Keep playing</button></div>');return}
  sheet(`<h2>What do you want to build?</h2><p>${first?'This empty room is yours. Pick what to save for first.':'Pick your next goal.'}</p><div class="pick">${open.map(([id,g])=>{const need=g.items.filter(i=>!has(G,i));return`<button data-do="g" data-v="${id}">${g.name}, ${usd(need.reduce((a,i)=>a+ITEMS[i].price,0))}<small>${need.map(i=>ITEMS[i].name).join(', ')||'You own all of it already'}</small></button>`}).join('')}</div>`,{g:v=>{do_({type:'setGoal',goal:v});shut();if(first&&G.month===1&&G.shiftsLeft===4)later(intro)}},first)};
/** A pretend month, with the usual pay and the usual bills. */
const intro=()=>{sheet('<div class="pay"></div>');pretendMonth($('sheet').firstChild,{words:aMonth(low(GOALS[G.goal].name)),face:parkFace(),pay:round(RULES.pay.reduce((a,n)=>a+n,0)/RULES.pay.length),shifts:RULES.shifts,bills:content.bills,usd,play,done:shut})};
/** Questions for children testing the game. Every answer is kept as it is given, so this can close at any time. */
const surveySheet=()=>{sheet('<div class="ask"></div>',{},true);askSurvey($('sheet').firstChild,{month:G.month,face:parkFace(),play,see:answerSheet,done:shut})};
const answerSheet=()=>{sheet('<div class="ask"></div>');showAnswers($('sheet').firstChild,{say,done:shut})};
/** How the money skills are going. It only reads the save. */
const grownupSheet=()=>sheet(grownupsPage(G));
/** The furniture of a goal that is still packed away. */
const packed=id=>GOALS[id].items.filter(i=>G.owned.includes(i)&&!G.placed.some(p=>p.item===i));
/** Where the new furniture could go, around what is already in the room. Only for the picture: nothing is placed. */
const arrange=items=>{const all=[...G.placed];for(const item of[...items].sort((a,b)=>!!ITEMS[b].flat-!!ITEMS[a].flat)){let best=null,low=1e9;
  for(let z=0;z<HOME.d;z++)for(let x=0;x<HOME.w;x++){const p={item,x,z,r:0},{w,d,flat}=ITEMS[item],behind=!flat&&all.some(q=>!ITEMS[q.item].flat&&q.x<x+w&&x<q.x+size(q,content)[0]),score=abs(x+w/2-HOME.w/2)+(flat?abs(z+d/2-HOME.d/2):abs(z+d/2-2.5))+(behind?4:0);if(score<low&&fits({...G,placed:all},content,p)){low=score;best=p}}if(best)all.push(best)}return all};
const goalSheet=id=>{const n=GOALS[id].name,left=packed(id),pic=roomPicture(arrange(left));play('goal');
  sheet(`<h2>${n} complete!</h2><p>You got there in month ${G.month}. ${left.length?'Here is how it could look. Now put it together your way.':'Here is your finished room.'}</p>${pic?`<img class="room" src="${pic}" alt="Your room with the ${low(n)} in it">`:''}<div class="end">${left.length?'<button class="hot" data-do="put">Place it now</button>':'<button data-x>Keep playing</button>'}<button class="${left.length?'':'hot'}" data-do="n">Next goal</button></div>`,{put:()=>{shut();if(!sheetUp())take(left[0])},n:()=>goalPick()});celebrate()};

const jarSheet=()=>{const due=billsDue(G,content),cost=goalCost(G,content),J=[['bills','Bills',`${usd(due)} is due when the month ends`],['goal','Goal',cost?`${GOALS[G.goal].name}: ${usd(cost)} to go`:'Goal reached'],['safety','Safety','For repairs and other surprises']],bk=content.banks[G.bank];
  sheet(`<h2>Your money</h2><p class="big"><span>Spending</span><b id="jcash">${usd(G.cash)}</b></p>${J.map(([id,n,t])=>`<div class="jar"><label for="j-${id}"><span>${n}<small>${t}</small></span><b id="o-${id}">${usd(G.jars[id])}</b></label><input type="range" id="j-${id}" min="0" step="10" max="${G.jars[id]+G.cash}" value="${G.jars[id]}"></div>`).join('')}
  ${bk?`<p>Kept at ${bk.name}. Your goal and safety jars are savings and earn ${bk.rate}% a month.</p>`:''}${invested(G)?`<p>Invested: <b>${usd(invested(G))}</b>. This can go up or down.</p>`:''}${G.owed?`<p>You owe ${usd(G.owed)} from a short month. A part of it is added to each month's bills.</p>`:''}${G.card?.balance?`<p>You owe ${usd(G.card.balance)} on your card. You can pay it at the bank.</p>`:''}${row('Money log','<button data-do="log">Look</button>','Everything that came in and went out')}<div class="end"><button data-do="fill" ${G.cash&&G.jars.bills<due?'':'disabled'}>Fill bills first</button><button class="hot" data-x>Done</button></div><h3>This month's bills</h3>${billLines(G,content).map(b=>row(b.label,`<b>${usd(b.amount)}</b>`)).join('')}`,{fill:()=>{do_({type:'fillBills'});jarSheet()},log:()=>logSheet()});
  for(const[id]of J)$('j-'+id).oninput=e=>{do_({type:'setJar',jar:id,amount:+e.target.value},true);$('jcash').textContent=usd(G.cash);for(const[k]of J){$('o-'+k).textContent=usd(G.jars[k]);$('j-'+k).max=G.jars[k]+G.cash;$('j-'+k).value=G.jars[k]}}};

/** The first pay. It comes back after the next shift if the game was closed before the jars were used. */
const paySheet=()=>{if(U.told.jars||!G.cash)return;const words=firstPay(low(GOALS[G.goal].name)),used=()=>{U.told.jars=1};clearMoney();sheet('<div class="pay"></div>',{},true);
  payday($('sheet').firstChild,{words,usd,play,calm,face:parkFace(),now:()=>({cash:G.cash,jars:G.jars,due:billsDue(G,content),cost:goalCost(G,content)}),
    move:(jar,n)=>{used();return!!do_({type:'setJar',jar,amount:G.jars[jar]+n},true)},done:()=>{used();shut();say(words.after)}})};

/* ---------- Money log ---------- */
const POT={cash:'Spending',bills:'Bills',goal:'Goal',safety:'Safety'},both=a=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a.at(-1)}`;
// Which pots a change touched, in words.
const potWords=l=>{if(l.owe)return'You owe this. It is not money you earned.';const pots=s=>both(Object.keys(l.moves).filter(k=>l.moves[k]*s>0).map(k=>POT[k])),from=pots(-1),to=pots(1);return from&&to?`From ${from} to ${to}`:from?`From ${from}`:`To ${to}`};
const logRow=(l,cls='',after)=>{const n=lineAmount({moves:l.moves||{}}),kind=l.owe?'owe':l.kind==='move'?'move':n>0?'in':'out',amount=l.owe?`Owe ${usd(l.owe)}`:kind==='move'?usd(max(...Object.values(l.moves))):signed(n);
  return`<div class="row line ${kind} ${cls}"><div>${l.why}<small>${potWords(l)}</small></div><div><b>${amount}</b>${after&&l.moves.cash?`<small>Spending ${usd(l.cash)}</small>`:''}</div></div>`};
const logSheet=(month=G.month,only='all')=>{const m=monthMoney(G,month),first=G.log[0]?.month??G.month,kept=m.in-m.out,kinds=Object.entries(m.kinds).sort((a,b)=>b[1]-a[1]);
  const list=G.log.filter(l=>l.month===month&&(only==='all'||(only==='in'?lineAmount(l)>0:lineAmount(l)<0))).reverse();
  sheet(`<h2>Money log</h2><div class="turn"><button data-do="go" data-v="${month-1}" aria-label="The month before" ${month>first?'':'disabled'}>‹</button><b>Month ${month}${month===G.month?', so far':''}</b><button data-do="go" data-v="${month+1}" aria-label="The month after" ${month<G.month?'':'disabled'}>›</button></div>
  <div class="sums"><div><small>Came in</small><b>${usd(m.in)}</b></div><div><small>Went out</small><b>${usd(m.out)}</b></div><div><small>${kept<0?'Used up':'Kept'}</small><b>${usd(abs(kept))}</b></div></div>
  <div class="tabs">${[['all','All'],['in','In'],['out','Out']].map(([k,n])=>`<button data-do="only" data-v="${k}" aria-pressed="${k===only}">${n}</button>`).join('')}</div>
  ${list.map(l=>logRow(l,'',true)).join('')||`<p>${only==='all'?'Nothing has happened to your money yet this month.':only==='in'?'No money came in.':'No money went out.'}</p>`}
  ${kinds.length?`<h3>Where did it go?</h3>${kinds.map(([k,n])=>`<div class="row"><div style="flex:1">${content.moneyKinds[k]}${k==='invest'?'<small>Still yours, as shares or bonds. It can go up or down.</small>':''}<span class="bar"><u style="width:${n/m.out*100}%"></u></span></div><b>${usd(n)}</b></div>`).join('')}`:''}
  ${G.past.length&&month===first?`<h3>Older months</h3>${[...G.past].reverse().map(p=>row(`Month ${p.month}`,`<span>${usd(p.in)} in, ${usd(p.out)} out</span>`)).join('')}`:month===first&&first>1&&!G.past.length?'<p><small>The log starts here. Earlier months were played before it existed.</small></p>':''}
  <div class="end"><button data-do="jars">My jars</button><button class="hot" data-x>Done</button></div>`,{go:v=>logSheet(+v,only),only:v=>{const t=$('sheet').scrollTop;logSheet(month,v);$('sheet').scrollTop=t},jars:()=>jarSheet()})};

const shopSheet=()=>{const need=goalMissing(G,content),list=Object.entries(ITEMS).filter(([,i])=>i.sold!==false).sort((a,b)=>need.includes(b[0])-need.includes(a[0]));
  sheet(`<h2>Furniture store</h2><p>Spending ${usd(G.cash)}, goal jar ${usd(G.jars.goal)}. The goal jar pays for goal items.${G.card?` Your card can take ${usd(cardRoom(G))} more.`:''}</p>${G.shiftsLeft?row('Work the checkout',G.month>=RULES.jobs.checkout.opens?`<button data-do="work" ${U.parcel>=0?'disabled':''}>Start</button>`:`<span>Month ${RULES.jobs.checkout.opens}</span>`,`Give the right change. Pays ${range('checkout')}, by how well you do.${best('checkout')}`):''}${list.map(([k,i])=>row(i.name,`<span class="two">${G.card&&cardRoom(G)>=i.price?`<button data-do="c" data-v="${k}" aria-label="Pay for the ${low(i.name)} with your card">Card</button>`:''}<button data-do="b" data-v="${k}" class="${canSpendOn(G,content,k)>=i.price?'hot':''}" ${canSpendOn(G,content,k)>=i.price?'':'disabled'}>${usd(i.price)}</button></span>`,need.includes(k)?'For your goal':has(G,k)?'You have one':'')).join('')}<div class="end"><button data-x>Done</button></div>`,{b:buy,c:cardBuy,work:()=>playJob('checkout')})};
const bought=(k,card)=>{const i=ITEMS[k];if(do_({type:'buyItem',item:k,card})){say(`${i.name} bought. Place it in god view.`);if(!after)shopSheet();else shut()}};
const cardBuy=k=>{const i=ITEMS[k];sheet(`<h2>Pay with your card?</h2><p>You take the ${low(i.name)} home today and owe the bank ${usd(i.price)}. The bill comes next month. Pay all of it then, and it costs nothing extra.</p>${goalMissing(G,content).includes(k)?'<p>This is part of your goal. A goal you borrow for does not count toward the saving skill.</p>':''}<div class="end"><button data-do="n">Not now</button><button class="hot" data-do="y">Use the card</button></div>`,{n:shopSheet,y:()=>bought(k,true)})};
const buy=k=>{const i=ITEMS[k],fromCash=max(0,i.price-(goalMissing(G,content).includes(k)?G.jars.goal:0)),gap=billsDue(G,content)-G.jars.bills-(G.cash-fromCash);
  const go=()=>bought(k);
  if(fromCash&&gap>0&&!G.shiftsLeft)sheet(`<h2>Bill money</h2><p>After buying the ${low(i.name)}, you would be ${usd(gap)} short for this month's bills. Your safety and goal jars would be used first. Anything still missing becomes a payment plan.</p><div class="end"><button data-do="n">Not now</button><button class="hot" data-do="y">Buy anyway</button></div>`,{n:shopSheet,y:go});else go()};

const cardSheet=()=>{const e=content.events[G.event];if(!e)return;play('card');sheet(`<p class="who">${e.speaker}</p><h2>${e.title}</h2><p>${e.text}</p><div class="pick">${choicesNow(G,content).map(c=>`<button data-do="c" data-v="${c.id}">${c.label}</button>`).join('')}</div>`,{c:v=>{const c=e.choices.find(q=>q.id===v);do_({type:'answerEvent',choice:v});sheet(`<p class="who">${e.speaker}</p><h2>${c.label}</h2><p>${c.result}</p><div class="end"><button class="hot" data-x>OK</button></div>`)}},true)};

const endSheet=()=>{const due=billsDue(G,content),left=G.shiftsLeft;sheet(`<h2>End month ${G.month}?</h2><p>${left?`You can still work ${s_(left,'more shift')}.`:'All your shifts are done.'} Bills are ${usd(due)} and your bills jar has ${usd(G.jars.bills)}.${G.jars.bills<due?' The rest comes from spending money, then safety, then goal.':''}</p><div class="end"><button data-x>Keep playing</button><button class="hot" data-do="go">End month</button></div>`,{go:()=>{if(hold)stow();U.parcel=-1;clearMoney();const ev=do_({type:'endMonth'},true);if(!ev)return;monthStart=structuredClone(G);play('month');closeSheet(ev)}})};
// Every change at the end of the month, one after another. A tap shows the rest at once.
const closeSheet=ev=>{const list=ev.filter(e=>e.type==='money'||e.type==='borrowed');if(!list.length)return reportSheet();
  const all=list.reduce((a,e)=>a+amountOf(e),0);let over=false,end=()=>{};list.forEach(holdMoney);ui();
  sheet(`<h2>End of month ${G.report.month}</h2>${list.map(e=>logRow(e.type==='borrowed'?{...e,owe:e.amount}:e,'step')).join('')}<div class="row step sum"><div>All together</div><b>${all?signed(all):usd(0)}</b></div><div class="end"><button class="hot" data-do="go">Skip</button></div>`,{go:()=>{if(over){clearMoney();reportSheet()}else end()}},true);
  end=playRows([...$('sheet').querySelectorAll('.step')],list,{tick:e=>play(amountOf(e)>0?'coin':'tick'),done:()=>{over=true;$('sheet').querySelector('[data-do=go]').textContent='Next'}})};
const NEW={2:'The furniture store needs help at the checkout. The market is open, so you can sell what you grow. The bank is open too, south of the houses. Each one has a mini game to play for fun: Debt Drag at the bank, and Unit Price Slice at the market.',3:'The bank makes loans now, and the depot has an electric cart for sale. Go to the bank to see both, and your trust score.',4:'You are on the payroll now. Tax comes out of each paycheck, and you see it on your pay stub.',5:'The bank sells insurance, and the investment office is open. It sells town bonds and a fund.',6:'You can ask the bank for a credit card. It is easy to use and easy to get wrong, so read how the bill works first.',7:'You can now buy shares in single companies at the investment office.'};
const soonText=x=>x.kind==='goal'?(x.left?coming.goal(itemName(x.item),usd(x.left)):coming.canBuy(itemName(x.item))):x.kind==='opens'?`Month ${x.month}: ${x.what.map(k=>coming.opens[k]).join(' ')}`:x.kind==='crop'?coming.crop(low(content.crops[x.crop].name),x.month):x.kind==='bond'?coming.bond(usd(x.back),x.month):x.kind==='nextGoal'?coming.nextGoal:coming[x.kind](x.month);
const soonCard=()=>{const list=comingUp(G,content);return list.length?`<div class="soon"><h3>${coming.title}</h3><ul>${list.map(x=>`<li>${soonText(x)}</li>`).join('')}</ul></div>`:''};
const reportSheet=()=>{const r=G.report,story=[];
  if(r.short)story.push(`You were ${usd(r.short)} short. Your home and furniture are safe. You will pay it back a little each month.`);
  else if(r.goalUsed)story.push(`Bills were paid, but ${usd(r.goalUsed)} came out of your goal jar.`);
  else if(r.safetyUsed)story.push(`Your safety jar covered ${usd(r.safetyUsed)}. Your goal money stayed untouched.`);
  else story.push('Every bill was paid from money you had ready.');
  story.push(...r.news);
  const talk=r.short?['Dez','That was me last month. You\'ll catch up.']:r.goalUsed?['Mrs. Park','Try putting a little in the safety jar first.']:r.safetyUsed?['Mrs. Park','See? That is what the jar is for.']:G.jars.safety<100?['Mrs. Park','A good month. Is anything set aside for surprises?']:['Dez','How are you so calm about money?'];
  sheet(`<h2>Month ${r.month} is done</h2>${story.map(t=>`<p>${t}</p>`).join('')}${row('Earned',`<b>${usd(r.earned)}</b>`)}${row('Spent at the store',`<b>${usd(r.spent)}</b>`)}${row('Bills',`<b>${usd(r.bills)}</b>`)}${r.taxPaid?row('Tax taken from pay',`<b>${usd(r.taxPaid)}</b>`,'Already left out of what you earned'):''}${r.interest||r.fee?row('Bank interest',`<b>${usd(r.interest)}</b>`,r.fee?`Minus a ${usd(r.fee)} fee`:''):''}${r.cardInterest?row('Card interest',`<b>${usd(r.cardInterest)}</b>`,'Added to what you owe, because the last bill was not paid in full'):''}${isOpen(G,'loan')?row('Trust score',`<b>${G.trust}</b>`,r.trust?`${r.trust>0?'Up':'Down'} ${abs(r.trust)} this month`:'No change this month'):''}${r.bondPay?row('Bond payments',`<b>${usd(r.bondPay)}</b>`):''}${invested(G)?row('Invested now',`<b>${usd(invested(G))}</b>`):''}${row('Left, in all jars',`<b>${usd(r.total)}</b>`)}<p class="who" style="margin-top:12px">${talk[0]}</p><p>“${talk[1]}”</p>${NEW[G.month]?`<h3>New this month</h3><p>${NEW[G.month]}</p>`:''}${soonCard()}${r.month%3===0?'<p>Three months done. This is a good place to take a break.</p>':''}<div class="end"><button class="hot" data-x>Start month ${G.month}</button></div>`)};

const noteSheet=()=>{const next=[...SKILLS].sort((a,b)=>skillStatus(G,a).good-skillStatus(G,b).good)[0];
  sheet(`<h2>Notebook</h2><h3>Money skills</h3>${SKILLS.map(k=>{const q=skillStatus(G,k),n=min(3,q.good);return`<div class="row"><div style="flex:1">${skills[k].name}<small>${skills[k].about}</small><span class="bar"><u style="width:${q.learned?100:n/3*90}%"></u></span></div><span>${q.learned?'Learned':q.seen?`${n} of 3`:'Not yet'}</span></div>`}).join('')}
  <h3>Talk about it at home</h3><p>${skills[next].ask}</p>${G.charges.length?`<h3>Monthly payments</h3>${G.charges.map(x=>row(x.label,x.canCancel?`<button data-do="cancel" data-v="${x.id}">Cancel</button>`:`<b>${usd(x.amount)}</b>`,`${usd(x.amount)} a month${x.startsIn>0?', starts next month':x.months>0?`, ${s_(x.months,'payment')} left`:''}`)).join('')}`:''}
  <h3>Neighbors</h3>${Object.keys(G.friends).map(id=>row(people[id].name,hearts(G.friends[id]),G.friends[id].thanked?'Good friends':'Talk and give presents to become friends')).join('')}${isOpen(G,'loan')?row('Trust score',`<b>${G.trust} of 100</b>`,'Goes up when every bill is paid on time'):''}${row('Everything you have',`<b>${usd(worth(G))}</b>`,'Jars and investments, minus what you owe')}
  ${row('Money log','<button data-do="log">Look</button>','Everything that came in and went out')}
  <h3>Game</h3>${row('Goal',`<button data-do="goal">Change</button>`,GOALS[G.goal].name)}${row('Character',`<button data-do="me">Change</button>`,looks[max(0,U.look)].name)}${row('Sound',`<button data-do="snd">${U.sound?'Turn off':'Turn on'}</button>`)}${row('How a month works','<button data-do="month">Show me</button>','Play a pretend month')}${row(grownups.title,'<button data-do="grown">Open</button>',grownups.row)}${row(survey.title,'<button data-do="ask">Start</button>','A few questions for people testing the game')}${savedAnswers().length?row(survey.results,'<button data-do="answers">Look</button>',s_(savedAnswers().length,'player')):''}${row('Try this month again',`<button data-do="redo">Go back</button>`,`Returns to the start of month ${monthStart.month}`)}${row('New game',`<button data-do="new">Start over</button>`)}<div class="end"><button class="hot" data-x>Close</button></div>`,
  {cancel:v=>{do_({type:'cancelCharge',id:v});noteSheet()},log:()=>logSheet(),month:()=>intro(),grown:()=>grownupSheet(),ask:()=>surveySheet(),answers:()=>answerSheet(),goal:()=>goalPick(),me:()=>{let l=looks;sheet(`<h2>Change character</h2><div class="looks">${l.map((q,i)=>`<button data-do="p" data-v="${i}" aria-pressed="${i===U.look}"><span class="face" style="background:${q.skin};--h:${q.hair}"></span><span class="shirt" style="background:${q.top}"></span>${q.name}</button>`).join('')}</div>`,{p:v=>{U.look=+v;shut()}})},
   snd:()=>{U.sound=!U.sound;setSound(U.sound);noteSheet()},redo:()=>{hold=null;clearMoney();G=structuredClone(monthStart);U.parcel=-1;unstick();shut();say(`Back to the start of month ${G.month}.`)},
   new:()=>sheet('<h2>Start over?</h2><p>This clears your room, money and skills on this device.</p><div class="end"><button data-do="n">Keep my game</button><button class="hot" data-do="y">Start over</button></div>',{n:noteSheet,y:()=>{hold=null;clearMoney();G=newGame(Date.now()%1e9|0,'gaming',content);const snd=U.sound;U={...freshU(),sound:snd};monthStart=structuredClone(G);after=null;setView('walk');welcome()}})})};

$('veil').addEventListener('click',e=>{if(e.target===$('veil')&&!$('sheet').dataset.must)shut()});

/* ---------- Mini games ---------- */
// The island stands still while one is open. `again` draws the screen it was opened from, with the new stars.
let playing=false;
const STAR='<svg viewBox="0 0 24 24"><path d="m12 1.8 3.1 6.7 7.3.9-5.4 5 1.4 7.2L12 18l-6.4 3.6L7 14.4l-5.4-5 7.3-.9z"/></svg>';
const miniCard=place=>{const{id,name}=miniAt(place),b=U.mini[id],n=starsOf(id);
  return`<div class="mini"><div><b>${name}</b><small>${minis[id].about}</small><span class="stars" role="img" aria-label="${b?.stars||0} of ${n} stars">${Array.from({length:n},(_,i)=>`<i class="${i<(b?.stars||0)?'on':''}">${STAR}</i>`).join('')}</span><small>${b?`Best score ${b.score} of 100.`:'Not played yet.'} Free to play, and never uses your money.</small></div><div><button class="hot" data-do="mini" aria-label="Play ${name}">Play</button><button data-do="easy" aria-pressed="${!!U.slow}">${U.slow?'Slower: on':'Slower: off'}</button></div></div>`};
const miniDo=(place,again)=>({easy:()=>{const t=$('sheet').scrollTop;U.slow=!U.slow;again();$('sheet').scrollTop=t},mini:()=>{const{id}=miniAt(place),t=$('sheet').scrollTop;playing=true;for(const k in keys)delete keys[k];path=[];save();
  openMini(id,{look:looks[max(0,U.look)],relaxed:!!U.slow,calm,sound:U.sound,seed:Date.now()%1e9|0},r=>{if(r){const b=U.mini[id];U.mini[id]={score:max(b?.score||0,r.score),stars:max(b?.stars||0,r.stars)}}playing=false;requestAnimationFrame(frame);save();again();$('sheet').scrollTop=t;$('sheet').querySelector('[data-do=mini]').focus({preventScroll:true})})}});

/* ---------- Garden, market and neighbors ---------- */
const CR=content.crops,DOT={lettuce:'#8edb5e',tomato:'#ff4f3d',berry:'#ff3b5c',pumpkin:'#ff8a2b'},dot=k=>`<span class="dot" style="background:${DOT[k]}"></span>`;
const gardenSheet=()=>{const top=isOpenGarden?$('sheet').scrollTop:0;isOpenGarden=true;const g=RULES.garden,stock=Object.entries(G.stock);
  sheet(`<h2>Garden</h2><p>Spending money: <b>${usd(G.cash)}</b>. Seeds cost money now. The crop comes later, and a few crops can get damaged.</p>${G.beds.map((b,i)=>b?row(`${dot(b.crop)}${CR[b.crop].name}`,b.left?`<span>${s_(b.left,'month')} to go</span>`:`<button class="hot" data-do="pick" data-v="${i}">Pick</button>`,b.hurt?'Half was damaged':b.left?'Growing':'Ready'):`<div class="inv"><div>Empty bed</div><div class="seeds">${Object.entries(CR).map(([k,x])=>`<button data-do="plant" data-v="${i},${k}" ${G.cash>=x.seed?'':'disabled'}>${dot(k)}${x.name}<small>${usd(x.seed)}, ${s_(x.months,'month')}</small></button>`).join('')}</div></div>`).join('')}
  ${G.beds.length<g.most?row('Another bed',`<button data-do="bed" ${G.cash>=g.bedCost?'':'disabled'}>${usd(g.bedCost)}</button>`,'More to sell, if you have enough customers'):''}
  <h3>What you grow</h3>${Object.values(CR).map(x=>row(x.name,`<span>${x.yield} for about ${usd(x.fair)} each</span>`,x.risk?`${round(x.risk*100)} in 100 chance of damage each month${x.keeps?'. Keeps for months':''}`:'Very safe')).join('')}
  <h3>In your basket</h3><p>${stock.length?stock.map(([k,q])=>`${q.n} ${low(CR[k].name)}`).join(', '):'Nothing yet.'}</p><div class="end"><button class="hot" data-x>Done</button></div>`,
  {plant:v=>{const[i,k]=v.split(',');if(do_({type:'plant',bed:+i,crop:k}))plantScene(+i)},pick:v=>{const bed=G.beds[v];if(do_({type:'harvest',bed:+v}))pickScene(+v,bed,()=>say(`${G.stock[bed.crop].n} ${low(CR[bed.crop].name)} in your basket.`))},bed:()=>{if(do_({type:'buyBed'}))bedScene()}});$('sheet').scrollTop=top};
// When each bed was planted, and when the newest bed arrived, so they can pop up.
const sprout={},after_=(secs,f)=>calm||setTimeout(f,secs*1000);let newBed=-9;
const byBed=(i,secs,done)=>{const[x,z]=BEDS[i],side=x<-7.6?-1:1;scene({secs,stand:{x:-7.62,z:z+.1,a:side*PI/2},cam:{x:-7.6+side*.5,y:.75,z,yaw:side*.25,pitch:.55,far:5.9},done:()=>{done?.();dropLabel();gardenSheet()}})};
const plantScene=i=>{const[x,z]=BEDS[i];sprout[i]=clock()+.95;move('me','dig',1.05,.15);for(const t of[.4,.7])after_(t,()=>{soil(x,z);play('tick')});after_(.95,()=>{play('place');puff(x,.4,z,8,['#8edb5e','#4fae58'],{size:.07,up:2.2})});move('me','joy',.55,1.2);byBed(i,1.8);if(calm)play('place')};
const pickScene=(i,bed,done)=>{const spots=plantSpots(i,bed);move('me','dig',1.05,.1);spots.forEach(([x,y,z],k)=>toss({from:[x,y,z],to:()=>{const[a,b]=meAt();return[a,1,b]},wait:.3+k*.09,secs:.4,high:.9,spin:4,size:.6,draw:()=>drawCrop(bed.crop),land:()=>k%2||play('tick')}));after_(.4,()=>puff(BEDS[i][0],.4,BEDS[i][1],10,['#64bf5a','#8edb5e'],{shape:'chip',size:.06,up:2.4}));move('me','joy',.6,1.2);byBed(i,1.85,done);if(calm)play('place')};
const bedScene=()=>{const i=G.beds.length-1,[x,z]=BEDS[i];newBed=clock()+.3;after_(.52,()=>{play('place');dust(x-.8,z+.8);dust(x+.8,z+.8);dust(x,z-1)});byBed(i,1.1)};
let isOpenGarden=false,flyers=false;
const standSheet=()=>{const ids=Object.keys(G.stock),st=RULES.stand,p=k=>clamp(U.prices[k]||CR[k].fair,1,CR[k].fair*2);
  if(G.marketDone)return resultSheet();
  if(!ids.length)return sheet(`<h2>Market stand</h2><p>You have nothing to sell yet. Plant seeds in the garden next to your home, then pick them when they are ripe.</p>${miniCard('market')}<div class="end"><button class="hot" data-x>OK</button></div>`,miniDo('market',standSheet));
  sheet(`<h2>Market day</h2><p>Set your prices. Each customer has a top price in mind, and you can't see it. Fair prices bring people back next month.${Object.values(G.friends).some(f=>!f.given)?' Giving a neighbor a present? Do that before you open.':''}</p>${ids.map(k=>{const x=CR[k],s=G.stock[k];return`<div class="jar"><label for="p-${k}"><span>${dot(k)}${x.name}<small>${s.n} to sell. Seeds cost you about ${usd(max(1,round(s.cost/s.n)))} each. Usual price ${usd(x.fair)}.${x.keeps?'':' Goes bad this month.'}</small></span><b id="q-${k}">${usd(p(k))}</b></label><input type="range" id="p-${k}" min="1" max="${x.fair*2}" value="${p(k)}"></div>`}).join('')}
  ${row('Booth',`<b>${usd(st.booth)}</b>`)}${row('Flyers',`<button data-do="fly" aria-pressed="${flyers}">${flyers?'Added, '+usd(st.flyers):'Add, '+usd(st.flyers)}</button>`,`About ${st.flyerCustomers} more customers`)}<p>${G.regulars?`${s_(G.regulars,'regular customer')} will stop by because of your fair prices. `:''}${G.boost?`${G.boost} extra people plan to come.`:''}</p>${miniCard('market')}<div class="end"><button data-x>Not yet</button><button class="hot" data-do="go" ${G.cash>=st.booth+(flyers?st.flyers:0)?'':'disabled'}>Open the stand</button></div>`,
  {...miniDo('market',standSheet),fly:()=>{flyers=!flyers;const t=$('sheet').scrollTop;standSheet();$('sheet').scrollTop=t},go:()=>{const prices=Object.fromEntries(ids.map(k=>[k,p(k)]));if(do_({type:'openStand',prices,flyers})){flyers=false;resultSheet(true)}}});
  for(const k of ids)$('p-'+k).oninput=e=>{U.prices[k]=+e.target.value;$('q-'+k).textContent=usd(+e.target.value)}};
const resultSheet=fresh=>{const m=G.market;if(!m)return sheet(`<h2>Market stand</h2><p>Market day is over for this month.</p>${miniCard('market')}<div class="end"><button class="hot" data-x>OK</button></div>`,miniDo('market',resultSheet));
  const c=w=>m.visits.filter(v=>v.why===w).length,left=Object.entries(G.stock),skin=['#f0c39c','#8d5a3a','#e3b083','#5f3b28','#c98a5e','#f5d3b8'],hair=['#2a1d1a','#c9602f','#5b2f6b','#e6b84a','#1b1718'];
  const why=m.regulars>0?'People liked your prices. More of them will come back.':'Many people left without buying. Fewer will come back.',hint=c('gone')>=3?'You sold out early. You could grow more, or charge a little more.':c('price')>m.visits.length*.45?'A lower price might earn more in total.':left.length?'You had more food than customers. Try a lower price, flyers or fewer beds.':'Your prices and your harvest were a good match.';
  sheet(`<h2>${m.profit>0?`You made ${usd(m.profit)}`:m.profit<0?`You lost ${usd(-m.profit)}`:'You broke even'}</h2><div class="crowd">${m.visits.map((v,i)=>`<span class="v ${v.why}" style="--d:${fresh?i*.09:0}s"><span class="face" style="background:${skin[i*7%6]};--h:${hair[i*3%5]}"></span>${v.why==='bought'?`<em>${dot(v.crop)}${v.n}</em>`:v.why==='price'?'Too much':'Sold out'}</span>`).join('')}</div>${row('Sales',`<b>${usd(m.revenue)}</b>`,'Revenue: all the money that came in')}${row('Seeds for what you sold',`<b>−${usd(m.seeds)}</b>`)}${row('Booth'+(m.flyers?' and flyers':''),`<b>−${usd(m.booth+m.flyers)}</b>`)}${row('Profit',`<b>${usd(m.profit)}</b>`,'What is left after your costs')}<p style="margin-top:12px">${hint} ${why}</p>${left.length?`<p>Left over: ${left.map(([k,q])=>`${q.n} ${low(CR[k].name)}`).join(', ')}. A neighbor might like some.</p>`:''}${miniCard('market')}<div class="end"><button class="hot" data-x>Done</button></div>`,miniDo('market',resultSheet))};
const hearts=f=>`<span class="hearts" role="img" aria-label="Friendship ${min(f.points,RULES.friendAt)} of ${RULES.friendAt}">${Array.from({length:RULES.friendAt},(_,i)=>`<i class="${i<f.points?'on':''}"></i>`).join('')}</span>`;
const talkSheet=(id,after)=>{const p=people[id],n=NPC.find(q=>q.id===id);if(!after){n.i=((n.i??-1)+1)%p.lines.length;do_({type:'talk',who:id});if(sheetUp())return;greet(n)}
  const f=G.friends[id],ids=Object.keys(G.stock),likes=content.friends[id].likes;
  sheet(`<h2>${p.name}</h2>${hearts(f)}<p style="margin-top:8px">“${after||p.lines[n.i]}”</p>${f.given?after?'':'<p>You already gave a present this month.</p>':ids.length?`<h3>Give a present</h3><div class="seeds">${ids.map(k=>`<button data-do="give" data-v="${k}">${dot(k)}${CR[k].name}<small>You have ${G.stock[k].n}</small></button>`).join('')}</div>`:'<p>Grow something in your garden to give as a present.</p>'}<div class="end"><button class="hot" data-x>Bye</button></div>`,
  {give:k=>{const best=k===likes;if(do_({type:'giveCrop',who:id,crop:k})){play('place');present(n,k,best);talkSheet(id,best?`${CR[k].name}! My favorite! You remembered.`:'For me? That is so kind.')}}},false,true);faceTo(n)};
/** Looks at you and a neighbor from the side, with room for the words below them, or beside them on a phone held sideways. */
const faceTo=n=>{talking=n;if(calm)return;const dx=n.x-U.x,dz=n.z-U.z,side=atan2(dz,-dx),x=(n.x+U.x)/2,z=(n.z+U.z)/2,free=a=>!solids.some(s=>{for(let d=1;d<6.2;d+=.5){const px=x+sin(a)*d,pz=z+cos(a)*d;if(px>s[0]-.4&&px<s[2]+.4&&pz>s[1]-.4&&pz<s[3]+.4)return true}return false});
  const near=a=>cos(a-yaw),order=[side,side+PI].sort((a,b)=>near(b)-near(a));const wide=W>H&&H<=560;closeUp.at={x,y:wide?1.35:W<H?.2:.6,z,yaw:order.find(free)??order[0],pitch:.2,far:wide?5.6:W<H?6.3:4.6,left:wide?.5:0};closeUp.on=true;U.a=atan2(dx,dz)};
const greet=n=>{move('me','wave',.9);move(n.id,'wave',.9,.2);move(n.id,'talk',2.6,1.05)};
const present=(n,k,best)=>{move('me','give',.7);toss({from:hands(),to:[n.x-(n.x-U.x)*.35,1.15,n.z-(n.z-U.z)*.35],wait:.15,secs:.55,high:.8,spin:5,draw:()=>drawCrop(k),land:()=>{if(calm)return;heartsAt(n.x,2,n.z,best?7:2);play(best?'win':'tick')}});move(n.id,'give',.8,.3);move(n.id,best?'joy':'talk',best?1.1:1.6,1)};
const giftSheet=(who,item)=>{const n=NPC.find(q=>q.id===who);if(!calm){move(who,'joy',1.1);heartsAt(n.x,2,n.z,8)}sheet(`<h2>A present from ${people[who].name}</h2><p>You are good friends now, so ${people[who].name} gave you something you can't buy: <b>${ITEMS[item].name}</b>.</p><p>Place it in god view.</p><div class="end"><button class="hot" data-x>Thank you</button></div>`,{},false,true);faceTo(n)};

/* ---------- Bank and investment office ---------- */
const bankSheet=()=>{const saved=G.jars.goal+G.jars.safety,ins=RULES.insurance;
  sheet(`<h2>Bank</h2><p>${G.bank?'Your bills jar is a checking account, for money you will use soon. Your goal and safety jars are savings accounts, which earn interest.':'Open an account and your savings earn interest. That is money the bank pays you for keeping yours there. Compare the two before you pick.'}</p><h3>Accounts</h3>${Object.entries(content.banks).map(([id,b])=>{const m=bankMonth(G,content,id);return row(b.name,G.bank===id?'<b>Yours</b>':`<button data-do="open" data-v="${id}" class="${G.bank?'':'hot'}">${G.bank?'Switch':'Open'}</button>`,`${b.about} On your ${usd(saved)} saved now: ${usd(m.interest)} interest, ${usd(m.fee)} fee.`)}).join('')}
  <h3>Insurance</h3>${isOpen(G,'insurance')?`<p>Pay ${usd(ins.cost)} every month. If you crash the cart or a storm hits, you pay ${usd(ins.youPay)} and the insurance pays the rest. Most months nothing happens, and you do not get the ${usd(ins.cost)} back.</p>${row('Accident insurance',`<button data-do="ins">${G.insured?'Stop':'Start'}</button>`,G.insured?'You are covered':'You are not covered')}`:`<p>Opens in month ${RULES.opens.insurance}.</p>`}
  <h3>Borrowing</h3>${isOpen(G,'loan')?row('Loans, cards and trust','<button data-do="credit">Look</button>',`Your trust score is ${G.trust} of 100`):`<p>Opens in month ${RULES.opens.loan}.</p>`}
  ${miniCard('bank')}<p style="margin-top:12px"><small>Interest here is faster than at a real bank, so you can see it grow.</small></p><div class="end"><button class="hot" data-x>Done</button></div>`,{...miniDo('bank',bankSheet),open:v=>{if(do_({type:'openAccount',bank:v})){play('coin');bankSheet()}},ins:()=>{if(do_({type:'setInsurance',on:!G.insured}))bankSheet()},credit:()=>creditSheet()})};
/* ---------- Borrowing ---------- */
const trustWords=t=>{const[a,b,c]=RULES.loan.rates;return t>=a.trust?'Banks trust you. You get their cheapest loans.':t>=b.trust?'Banks will lend to you. A higher score makes loans cheaper.':t>=c.trust?'Banks are careful with you. Loans cost more.':'No bank will lend to you yet.'};
const creditSheet=()=>{const ct=content.cart,C=RULES.card,k=G.card,L=G.loan,hold=G.owed>0,off=loanPayoff(G),m=k?.due?onlyMinimum(k.due):null,bill=k?min(k.due,G.cash):0;
  const cart=L?`<p>The ${low(ct.name)} is yours. You still make ${s_(L.left,'payment')} of ${usd(L.pay)}, and they are part of your bills.</p>${row('Pay it all off now',`<button data-do="off" ${G.cash>=off?'':'disabled'}>${usd(off)}</button>`,`Saves ${usd(L.left*L.pay-off)} of interest`)}`
    :G.cart?`<p>The ${low(ct.name)} is yours, and it is paid for.</p>`
    :`<p>${ct.about} That is ${usd(ct.bonus*RULES.shifts)} more in a month of four deliveries.</p>${row('Pay cash',`<button data-do="cash" class="${G.cash>=ct.price?'hot':''}" ${G.cash>=ct.price?'':'disabled'}>${usd(ct.price)}</button>`,'No interest')}${RULES.loan.terms.map(n=>{const o=loanOffer(G,content,n);return o?row(`${n} payments of ${usd(o.pay)}`,`<button data-do="loan" data-v="${n}" ${hold?'disabled':''}>Borrow</button>`,`${usd(o.total)} in all. ${usd(o.total-ct.price)} of that is interest.`):''}).join('')}`;
  const card=!isOpen(G,'card')?`<p>Opens in month ${RULES.opens.card}.</p>`
    :!k?`<p>A card lets you buy furniture now and pay the bank later. Pay the whole bill each month and it is free. If you don't, the bank adds ${C.rate}% interest every month.</p>${row('Get a card',`<button data-do="open" ${G.trust>=C.trust&&!hold?'':'disabled'}>Get it</button>`,G.trust>=C.trust?`You could owe up to ${usd(cardLimit(G))}`:`You need a trust score of ${C.trust}`)}`
    :`${row('You owe',`<b>${usd(k.balance)}</b>`,`Your limit is ${usd(cardLimit(G))}`)}${k.due?`${row("This month's bill",`<button data-do="bill" class="${bill?'hot':''}" ${bill?'':'disabled'}>Pay ${usd(bill||k.due)}</button>`,k.due>G.cash?`The bill is ${usd(k.due)}. You have ${usd(G.cash)} to spend.`:'Pay it all and there is no interest')}<p>If you only ever make the smallest payment, this takes ${s_(m.months,'month')} and costs ${usd(m.interest)} extra.</p>`:k.balance?`<p>The bill for this comes next month.</p>${row('Pay it now',`<button data-do="all" ${G.cash>=k.balance?'':'disabled'}>${usd(k.balance)}</button>`)}`:'<p>Nothing to pay. Use it at the furniture store.</p>'}`;
  sheet(`<h2>Borrowing</h2>${hold?`<p><b>You owe ${usd(G.owed)} from a short month.</b> The bank won't lend you more until that is paid.</p>`:''}<div class="row" style="border:0"><div style="flex:1">Trust score<small>${trustWords(G.trust)}</small><span class="bar"><u style="width:${G.trust}%"></u></span></div><b>${G.trust}</b></div><p><small>Up when every bill is paid on time, and faster when you also pay a loan or card. Down after a short month, or when you owe more than half of your card's limit.</small></p>
  <h3>${ct.name}</h3>${cart}<h3>Credit card</h3>${card}<div class="end"><button data-do="back">Back to the bank</button><button class="hot" data-x>Done</button></div>`,
  {back:()=>bankSheet(),cash:()=>credit({type:'buyCart'}),off:()=>credit({type:'payLoan'}),open:()=>credit({type:'openCard'}),bill:()=>credit({type:'payCard',amount:bill}),all:()=>credit({type:'payCard',amount:k.balance}),
   loan:v=>{const n=+v,o=loanOffer(G,content,n);sheet(`<h2>Borrow ${usd(ct.price)}?</h2><p>You get the ${low(ct.name)} today. ${usd(o.pay)} joins your bills for the next ${n} months, ${usd(o.total)} in all.</p><p>If a month comes up short, your trust score drops. You keep the cart.</p><div class="end"><button data-do="n">Not now</button><button class="hot" data-do="y">Borrow it</button></div>`,{n:creditSheet,y:()=>credit({type:'buyCart',months:n})})}})};
const credit=c=>{const ev=do_(c);if(ev){if(!ev.length)play('place');creditSheet()}};
const spark=id=>{const n=max(2,(G.prices[id]||Object.values(G.prices)[0]).length),v=Array.from({length:n},(_,i)=>price(G,id,n-1-i)),a=min(...v),b=max(...v),y=q=>22-(b>a?(q-a)/(b-a):.5)*18;return`<svg width="72" height="26" viewBox="0 0 72 26" role="img" aria-label="Price from ${usd(v[0])} to ${usd(v.at(-1))}"><polyline fill="none" stroke="${v.at(-1)<v[0]?'#c23b37':'#2d8d79'}" stroke-width="2.5" stroke-linejoin="round" points="${v.map((q,i)=>`${2+i*68/(n-1)},${y(q).toFixed(1)}`).join(' ')}"/></svg>`};
const investSheet=()=>{const share=(id,n,about)=>{const p=price(G,id),h=G.shares[id],d=p-price(G,id,1);return`<div class="inv"><div class="row" style="border:0"><div>${n}<small>${about}</small></div>${spark(id)}<b>${usd(p)}</b></div><small>${d?`${d>0?'Up':'Down'} ${usd(abs(d))} since last month. `:''}${h?`You own ${h.n}, worth ${usd(h.n*p)}. You paid ${usd(h.paid)}.`:'You own none.'}</small><div class="end"><button data-do="sell" data-v="${id}" ${h?'':'disabled'}>Sell 1</button><button data-do="buy1" data-v="${id}" class="${G.cash>=p?'hot':''}" ${G.cash>=p?'':'disabled'}>Buy 1</button><button data-do="buy5" data-v="${id}" ${G.cash>=p*5?'':'disabled'}>Buy 5</button></div></div>`},top=$('sheet').scrollTop,b=RULES.bond,bn=G.bonds.length;
  sheet(`<h2>Investment office</h2><p>Spending money: <b>${usd(G.cash)}</b>. Invested: <b>${usd(invested(G))}</b>.</p>${G.jars.safety<200?'<p>Your safety jar is under $200. If something breaks, you may have to sell at a bad time.</p>':''}<h3>Town bond</h3><p>You lend the town ${usd(b.price)}. It pays you ${usd(b.pays)} a month for ${b.months} months, then gives the ${usd(b.price)} back. You cannot get the money out early.</p>${row('Bonds you own: '+bn,`<button data-do="bond" class="${G.cash>=b.price&&bn<b.most?'hot':''}" ${G.cash>=b.price&&bn<b.most?'':'disabled'}>Buy, ${usd(b.price)}</button>`,bn?`Paid back in ${G.bonds.map(m=>s_(m,'month')).join(', ')}`:'')}
  <h3>Island fund</h3>${share('fund','Island fund','A small piece of all five companies')}<h3>Single companies</h3>${isOpen(G,'companies')?`<p>A share is a small piece of one company. One company can rise or fall much more than the fund.</p>${Object.entries(content.companies).map(([id,x])=>share(id,x.name,x.about)).join('')}`:`<p>Opens in month ${RULES.opens.companies}.</p>`}<p style="margin-top:12px"><small>These companies are made up. Prices move at random, and past prices do not tell you what comes next.</small></p><div class="end"><button class="hot" data-x>Done</button></div>`,
  {bond:()=>trade({type:'buyBond'}),buy1:v=>trade({type:'buyShares',id:v,n:1}),buy5:v=>trade({type:'buyShares',id:v,n:5}),sell:v=>trade({type:'sellShares',id:v,n:1})});$('sheet').scrollTop=top};
const trade=c=>{if(do_(c))investSheet()};

/* ---------- What you can do where you stand ---------- */
const near=(p,r=2.1)=>hypot(U.x-p.x,U.z-p.z)<r,inHome=()=>U.x>-5&&U.x<5&&U.z>-13&&U.z<-4.6;
// Runs after any shift: shows the pay, then a card or the first lesson about jars.
// The label on the coins already says how much, so the message only adds what is new. `wait` lets the coins land first.
const afterPay=f=>calm?f():setTimeout(f,LANDS+150);
const paid=(ev,wait)=>{if(!ev)return;const stub=ev.find(e=>e.type==='payStub'),text=`${stub?`Tax took ${usd(stub.tax)} of your ${usd(stub.gross)}. `:''}${G.shiftsLeft?`${s_(G.shiftsLeft,'more shift')} this month.`:'That was your last shift this month.'}`,soon=wait&&!calm?wait+LANDS+700:900;if(wait)setTimeout(()=>say(text),calm?0:wait+LANDS+150);else{say(text);move('me','joy',1)}
  if(G.event)setTimeout(()=>later(cardSheet),soon);else if(!U.told.jars)setTimeout(()=>later(paySheet),soon)};
// Someone comes to the door, takes the parcel and waves. `door` is what is happening at which house.
let door=null;
const deliver=()=>{const ev=do_({type:'finishShift',job:'delivery'},true);if(!ev)return;const h=U.parcel,[x]=[HOUSES[h].x],HAND=1150;showMoney(ev,HAND);
  if(!calm){door={h,t0:clock(),has:false};const from=G.cart?[x+.9,.8,11.9]:null;move('me','give',.9,.45);play('card');after_(.7,()=>toss({from:from||hands(),to:[x,1,10.25],secs:.42,high:.7,draw:()=>at(0,-.25,0,0,0,parcelBox),land:()=>{if(door)door.has=true;play('place');puff(x,1.6,10.2,8,['#ffd24d','#ffffff'],{size:.07,up:2})}}));move('door','give',1.2,.6);move('door','wave',.8,1.45);move('me','joy',.8,1.2);
    scene({secs:1.9,stand:{x,z:11.35,a:PI},cam:{x,y:1.15,z:10.5,yaw:.62,pitch:.24,far:4.9}})}
U.next=(U.parcel+[1,2,3][G.shiftsLeft%3])%4;U.parcel=-1;paid(ev,HAND)};
/* ---------- Work and fishing ---------- */
const JOB={sort:{n:'Sort parcels',g:sort},checkout:{n:'Work the checkout',g:checkout}};
const best=k=>U.best[k]===undefined?'':` Your best: ${U.best[k]}%.`,slowRow=()=>calm?'':row('Take my time',`<button data-do="slow" aria-pressed="${!!U.slow}">${U.slow?'On':'Off'}</button>`,'Slower games, same pay');
const range=k=>{const j=RULES.jobs[k],net=n=>usd(n);return`${net(j.base)} to ${net(j.base+j.bonus)}`};
const playJob=k=>{let quit=false;sheet('<div class="game"></div><button data-do="quit" style="margin-top:12px;width:100%">Leave without finishing</button>',{quit:()=>{quit=true;shut()}},true);JOB[k].g($('sheet').firstChild,{play,calm,slow:U.slow,done:(score,text)=>{if(quit)return;const old=U.best[k];U.best[k]=max(old||0,score);const ev=do_({type:'finishShift',job:k,score});if(!ev)return shut();const pay=ev.find(e=>e.type==='money').amount,bonus=RULES.jobs[k].bonus;
  sheet(`<h2>Shift done</h2><p>${text}.${old!==undefined&&score>old?' That is a new best.':''}</p>${row('You take home',`<b>${usd(pay)}</b>`,score>=100?'You earned the full bonus':`Good work can add up to ${usd(bonus)}`)}<div class="end"><button class="hot" data-do="ok">Done</button></div>`,{ok:()=>{shut();paid(ev)}},true)}})};
// The parcel hops from the depot into your arms, or into the cart.
let inHand=0;
const grab=()=>{inHand=clock()+(calm?0:.6);move('me','give',.8);toss({from:[15,1.1,-4.9],to:()=>G.cart?[U.x-sin(U.a)*1.35,.8,U.z-cos(U.a)*1.35]:hands(),secs:.6,high:.75,spin:PI*2,draw:()=>at(0,-.25,0,0,0,parcelBox),land:()=>{play('place');if(!calm)dust(U.x,U.z,5)}})};
const depotSheet=()=>{const extra=G.cart?content.cart.bonus:0;sheet(`<h2>Parcel depot</h2><p>You have ${s_(G.shiftsLeft,'shift')} left this month. Pick the work you like.</p><div class="pick"><button data-do="del">Deliver a parcel<small>Pays ${usd(min(...RULES.pay)+extra)} to ${usd(max(...RULES.pay)+extra)}, by luck of the day. ${G.cart?`Your cart adds ${usd(extra)}.`:'You walk it there.'}</small></button><button data-do="sort">Sort parcels<small>Pays ${range('sort')}, by how well you do.${best('sort')}</small></button></div>${slowRow()}<div class="end"><button data-x>Not now</button></div>`,{del:()=>{U.parcel=U.next;shut();grab();say(`Take it to the ${low(HOUSES[U.next].n)}. God view shows the way.`)},sort:()=>playJob('sort'),slow:()=>{U.slow=!U.slow;depotSheet()}})};
const fishPic=(c,k)=>`<svg width="58" height="30" viewBox="0 0 58 30" aria-hidden="true"><path d="M4 5l14 10L4 25z" fill="${c}"/><ellipse cx="33" cy="15" rx="21" ry="${{carp:12,sunny:13,cat:9}[k]||10}" fill="${c}"/><circle cx="46" cy="12" r="2.4" fill="#17324a"/></svg>`,FC={perch:'#7fae5a',sunny:'#f2a541',carp:'#b98a5a',trout:'#8aa6c9',cat:'#6f7787',koi:'#ffb01f'};
const pierSheet=(msg='')=>{const n=Object.values(G.bucket).reduce((a,b)=>a+b,0),val=Object.entries(G.bucket).reduce((a,[k,q])=>a+q*content.fish[k].value,0);
  sheet(`<h2>Fishing pier</h2>${msg?`<p><b>${msg}</b></p>`:''}<p>${G.bait?`You have bait for ${s_(G.bait,'more cast')} this month.`:'You are out of bait. You get more next month.'} Fishing does not use up a work shift.</p><h3>Fish book</h3><div class="book">${Object.entries(content.fish).filter(([,f])=>!f.junk).map(([k,f])=>G.fishBook[k]?`<div>${fishPic(FC[k],k)}${f.name}<small>${usd(f.value)}, caught ${G.fishBook[k]}</small></div>`:`<div>${fishPic('#c3d0d8',k)}?<small>Not caught yet</small></div>`).join('')}</div>${G.fishPrize?'':'<p>Catch all six for a present you can\'t buy.</p>'}${n?row(`In your bucket: ${n}`,`<button data-do="sell">Sell, ${usd(val)}</button>`):''}${slowRow()}<div class="end"><button data-x>Done</button><button class="hot" data-do="cast" ${G.bait?'':'disabled'}>Cast the line</button></div>`,
  {sell:()=>{if(do_({type:'sellFish'})){pierSheet(`Sold for ${usd(val)}.`)}},slow:()=>{U.slow=!U.slow;pierSheet()},cast:()=>{sheet('<div class="game"></div>',{},true);fishing($('sheet').firstChild,{play,calm,slow:U.slow,done:ok=>{const ev=do_({type:'fish',hooked:ok});if(!ev)return shut();const c=ev.find(e=>e.type==='caught');fishScene(c?.fish,()=>{if(c){const f=content.fish[c.fish];pierSheet(f.junk?'You caught an old boot. Back it goes.':`You caught a ${low(f.name)}${c.first?', a new one for your book':''}!`)}else pierSheet('That one got away.')})}})}})};
let held=null;
const fishScene=(k,done)=>{if(calm)return done();const X=31,draw=k&&(content.fish[k].junk?drawBoot:()=>drawFish(FC[k]||'#8aa6c9'));splash(X+2.2,8,14);play(k?'place':'no');held=null;
  if(draw){toss({from:[X+2.2,-.9,8],to:[X+.1,2.35,8],secs:.6,wait:.1,high:1.5,spin:PI*4,draw,land:()=>{held=draw;play('tick')}});move('me','lift',1.35,.35)}else move('me','sad',1,.2);
  scene({secs:draw?1.9:1.2,stand:{x:X,z:8,a:PI/2},rod:!draw,cam:{x:X+.7,y:1.2,z:8,yaw:.5,pitch:.16,far:5},done:()=>{held=null;done()}})};
const talkTo=()=>NPC.find(n=>hypot(n.x-U.x,n.z-U.z)<1.8);
const action=()=>{if(G.event)return['Answer the card',cardSheet];
  if(U.parcel>=0&&near(doorOf(U.parcel)))return['Deliver',deliver];
  if(U.parcel<0&&G.shiftsLeft>0&&near(SPOTS.depot))return['Work',depotSheet];
  if(near(SPOTS.pier,2.6))return['Fish',()=>pierSheet()];
  if(near(SPOTS.store))return['Shop',shopSheet];
  if(near(SPOTS.garden)||(U.x>-10&&U.x<-5.3&&U.z>-13&&U.z<-4.4))return['Garden',()=>{isOpenGarden=false;gardenSheet()}];
  if(near(SPOTS.stand,1.8))return isOpen(G,'stand')?['Market stand',standSheet]:['Opens in month 2',()=>say('The market opens in month 2. Plant something now so you have food to sell.')];
  if(near(SPOTS.bank))return isOpen(G,'bank')?['Go to the bank',bankSheet]:[`Opens in month ${RULES.opens.bank}`,()=>say(`The bank opens in month ${RULES.opens.bank}.`)];
  if(near(SPOTS.invest))return isOpen(G,'invest')?['Invest',investSheet]:[`Opens in month ${RULES.opens.invest}`,()=>say(`The investment office opens in month ${RULES.opens.invest}.`)];
  const n=talkTo();if(n)return[`Talk to ${people[n.id].name}`,()=>talkSheet(n.id)];
  if(inHome()&&U.view==='walk')return['Decorate',()=>{setView('god');homeView()}];return null};
const goalText=()=>{if(hold)return'Drag the item, turn it, then place it.';if(G.event)return'Someone is waiting for your answer.';if(U.parcel>=0)return`Deliver the parcel to the ${low(HOUSES[U.parcel].n)}.`;
  const miss=goalMissing(G,content),cost=goalCost(G,content),n=GOALS[G.goal].name,due=billsDue(G,content);if(!miss.length)return G.goalsDone.length<Object.keys(GOALS).length?'Goal reached. Pick a new one in your notebook.':'Every goal is done. Keep decorating.';
  if(G.jars.goal>=cost)return`Your goal jar can buy the ${low(n)}. Visit the store.`;if(!G.bank&&isOpen(G,'bank')&&G.month<4&&!G.shiftsLeft)return'The bank is open. Compare the two accounts.';if(G.month===1&&!G.beds.some(b=>b)&&G.shiftsLeft===2)return'Try the garden next to your home. Seeds start at $10.';if(isOpen(G,'stand')&&!G.marketDone&&Object.keys(G.stock).length&&G.shiftsLeft<3)return'You have food to sell. Visit the market stand.';if(G.beds.some(b=>b&&!b.left)&&G.shiftsLeft<3)return'Something in the garden is ready to pick.';if(G.shiftsLeft)return`Saving for: ${low(n)}. Work a shift at the depot.`;if(G.jars.bills<due&&G.cash)return'Sort your pay into jars before the month ends.';return'Ready to end the month.'};

/* ---------- Interface ---------- */
const lab={};for(const[k,n]of[['home','Home'],['depot','Parcel depot'],['store','Furniture store'],['garden','Garden'],['pier','Fishing pier'],['stand','Market stand'],['bank','Bank'],['invest','Investment office'],['drop','Deliver here']]){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{const t=k==='drop'?doorOf(U.parcel):SPOTS[k];route(t.x,t.z)};$('labels').append(b);lab[k]=b}lab.drop.className='go';
const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
// Labels stay between the bars at the top and bottom, wherever the notch pushes them.
let topEdge=150,footEdge=90;
// The numbers in the bar follow the chips, so they can trail the real ones for a moment.
const paintMoney=()=>{const due=billsDue(G,content),cost=goalCost(G,content),bills=shown('bills',G.jars.bills),goal=shown('goal',G.jars.goal),saved=min(goal,G.jars.goal);
  put('mcash',usd(shown('cash',G.cash)));put('mbills',usd(bills));put('mgoal',usd(goal));put('msafe',usd(shown('safety',G.jars.safety)));$('pbills').style.width=min(100,bills/due*100)+'%';$('pgoal').style.width=(cost?min(100,saved/cost*100):100)+'%';const g=$('pgoal').parentElement.classList;g.toggle('near',cost>0&&saved>=cost*.75&&saved<cost);g.toggle('full',cost>0&&saved>=cost)};
setupMoney({calm,paint:paintMoney,from:()=>CAM&&project(meAt()[0],1.3,meAt()[1]),above:()=>CAM&&project(meAt()[0],2.35,meAt()[1])});
function ui(){topEdge=$('top').getBoundingClientRect().bottom+15;if(!$('foot').hidden)footEdge=innerHeight-$('foot').getBoundingClientRect().top+20;
  const god=U.view==='god',due=billsDue(G,content),cost=goalCost(G,content);
  paintMoney();
  $('money').setAttribute('aria-label',`Open money jars. Spending ${usd(G.cash)}. Bills ${usd(G.jars.bills)} of ${usd(due)}. Goal ${usd(G.jars.goal)} of ${usd(cost)}. Safety ${usd(G.jars.safety)}.`);
  put('goal',goalText());put('end',`End month ${G.month}`);$('end').classList.toggle('hot',!G.shiftsLeft&&!G.event);
  $('vwalk').setAttribute('aria-pressed',!god);$('vgod').setAttribute('aria-pressed',god);$('stick').hidden=god;$('zoom').hidden=!god;$('tools').hidden=!hold;$('foot').hidden=!!hold;
  if(hold){$('tput').disabled=!canPut();put('tsell',`Sell ${usd(sellPrice(content,hold.item))}`)}
  const tr=$('tray');tr.hidden=!god||!!hold||!G.owned.length;const html=G.owned.map(k=>`<button data-v="${k}">Place ${itemName(k)}</button>`).join('');if(tr.dataset.h!==html){tr.dataset.h=html;tr.innerHTML=html}
  const a=hold||show?null:action();put('act',a?a[0]:'');$('act').hidden=!a}
$('act').onclick=()=>{const a=action();if(a){a[1]();ui();save()}};
$('money').onclick=()=>G.event?cardSheet():jarSheet();$('end').onclick=()=>G.event?cardSheet():endSheet();$('note').onclick=()=>G.event?cardSheet():noteSheet();$('vwalk').onclick=()=>setView('walk');$('vgod').onclick=()=>setView('god');
$('zin').onclick=()=>zoom=max(.35,zoom*.8);$('zout').onclick=()=>zoom=min(1.7,zoom*1.25);
$('tray').onclick=e=>{const b=e.target.closest('button');if(b)take(b.dataset.v)};
$('tturn').onclick=()=>{hold.r=(hold.r+1)%4;const[w,d]=size(hold,content);hold.x=min(hold.x,HOME.w-w);hold.z=min(hold.z,HOME.d-d);ui()};
$('tput').onclick=()=>{const h=hold;if(!canPut())return;hold=null;if(do_({type:'placeItem',...h})){const[w,d]=size(h,content),x=HOME.x+h.x+w/2,z=HOME.z+h.z+d/2;landed={p:G.placed.at(-1),t0:clock()};after_(.22,()=>{dust(x-w/2,z+d/2);dust(x+w/2,z+d/2);dust(x,z-d/2)})}play('place');unstick();say(`${ITEMS[h.item].name} placed.`)};
$('tsell').onclick=()=>{const h=hold,v=sellPrice(content,h.item);hold=null;do_({type:'sellItem',item:h.item});afterPay(()=>say(`That is half of what the ${low(ITEMS[h.item].name)} cost.`))};
$('tstop').onclick=stow;

const pts=new Map();let tap=null,drag=false,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);tap=pts.size===1?[e.clientX,e.clientY]:null;pinch=0;drag=false;if(hold&&pts.size===1){const g=ground(e.clientX,e.clientY),[w,d]=size(hold,content);drag=!!g&&abs(g.x-HOME.x-hold.x-w/2)<w/2+.8&&abs(g.z-HOME.z-hold.z-d/2)<d/2+.8}});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];if(tap&&hypot(e.clientX-tap[0],e.clientY-tap[1])>8)tap=null;
  if(U.view==='god'){if(pts.size===2){pts.set(e.pointerId,[e.clientX,e.clientY]);const[a,b]=[...pts.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=clamp(zoom*pinch/d,.35,1.7);pinch=d;return}
    if(drag){const g=ground(e.clientX,e.clientY);if(g)moveHold(g)}else if(!tap){const a=ground(...o),b=ground(e.clientX,e.clientY);if(a&&b){pan.x=clamp(pan.x+a.x-b.x,-24,30);pan.z=clamp(pan.z+a.z-b.z,-18,30)}}}
  else if(!tap){yaw-=dx*.007;pitch=clamp(pitch+dy*.005,.08,1.1)}
  if(!tap)pts.set(e.pointerId,[e.clientX,e.clientY])});
const lift=e=>{if(e.type==='pointerup'&&tap&&U.view==='god'){const g=ground(e.clientX,e.clientY,.25);if(g){const gx=g.x-HOME.x,gz=g.z-HOME.z,inside=gx>=0&&gz>=0&&gx<HOME.w&&gz<HOME.d;
    if(hold){if(inside)moveHold(g)}else{let i=-1;if(inside)G.placed.forEach((p,j)=>{const[w,d]=size(p,content);if(gx>=p.x&&gx<p.x+w&&gz>=p.z&&gz<p.z+d&&(i<0||ITEMS[G.placed[i].item].flat))i=j});if(i>=0){const p={...G.placed[i]};if(do_({type:'pickUpItem',index:i}))take(0,p)}else route(g.x,g.z)}}}
  pts.delete(e.pointerId);tap=null;drag=false;pinch=0};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
cv.addEventListener('wheel',e=>{e.preventDefault();if(U.view==='god')zoom=clamp(zoom*exp(e.deltaY*.001),.35,1.7)},{passive:false});
const st=$('stick'),knob=(x,y)=>{stick.x=x;stick.y=y;$('knob').style.transform=`translate(${x*36}px,${y*36}px)`};
const sm=e=>{const r=st.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46,l=max(1,hypot(x,y));knob(x/l,y/l)};
st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);sm(e)});st.addEventListener('pointermove',e=>st.hasPointerCapture(e.pointerId)&&sm(e));for(const t of['pointerup','pointercancel'])st.addEventListener(t,()=>knob(0,0));
addEventListener('keydown',e=>{if(playing)return;if(show){if(!e.repeat){e.preventDefault();endScene()}return}if(sheetUp()){if(e.key==='Escape'&&!$('sheet').dataset.must)shut();
    if(e.key==='Tab'){const f=[...$('sheet').querySelectorAll('button:not(:disabled),input,textarea')],a=document.activeElement;if(f.length&&(e.shiftKey?a===f[0]||a===$('sheet'):a===f.at(-1))){e.preventDefault();f.at(e.shiftKey?-1:0).focus()}}return}
  if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;const k=low(e.key);keys[k]=1;if(k.startsWith('arrow'))e.preventDefault();if(e.repeat)return;if(k==='g')setView(U.view==='god'?'walk':'god');if(k==='e'&&!$('act').hidden)$('act').click()});
addEventListener('keyup',e=>delete keys[low(e.key)]);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});

/* ---------- Every frame ---------- */
const hauling=()=>G.cart&&U.parcel>=0,speed=()=>hauling()?7.4:5.6;
const update=dt=>{time+=dt;const tgt=U.view==='god'?1:0;blend=calm?tgt:blend+clamp(tgt-blend,-dt*1.25,dt*1.25);
  const open=sheetUp()||!!show;let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,iy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+stick.y,l=hypot(ix,iy),vx=0,vz=0;moving=false;
  if(!open&&l>.12){if(U.view==='god'){pan.x=clamp(pan.x+ix*dt*16,-24,30);pan.z=clamp(pan.z+iy*dt*16,-18,30)}else{path=[];const k=speed()*min(1,l)/l;vx=(cos(yaw)*ix+sin(yaw)*iy)*k;vz=(-sin(yaw)*ix+cos(yaw)*iy)*k;yaw-=ix/max(1,l)*dt*.9}}
  if(!vx&&!vz&&path.length&&!open){const t=path[0],dx=t.x-U.x,dz=t.z-U.z,d=hypot(dx,dz);if(d<.15)path.shift();else{const k=min(speed(),d/dt)/d;vx=dx*k;vz=dz*k;if(U.view==='walk'){const w=atan2(-vx,-vz);yaw+=atan2(sin(w-yaw),cos(w-yaw))*min(1,dt*2)}}}
  stepLife(dt);closeUp.k+=((closeUp.on?1:0)-closeUp.k)*min(1,dt*7);if(!closeUp.on&&closeUp.k<.01){closeUp.k=0;closeUp.at=null}
  // Steps you to your place in a scene, and back again after it.
  {const s=show?.stand,k=min(1,dt*11),ta=s?atan2(sin(s.a-U.a),cos(s.a-U.a)):0;aside.x+=((s?s.x-U.x:0)-aside.x)*k;aside.z+=((s?s.z-U.z:0)-aside.z)*k;aside.a+=(ta-aside.a)*k;aside.walk=hypot((s?s.x-U.x:0)-aside.x,(s?s.z-U.z:0)-aside.z)>.12;if(aside.walk)phase+=dt*14}
  if(vx||vz){const before=floor(phase/PI);step(vx*dt,vz*dt);moving=true;const a=atan2(vx,vz);U.a+=atan2(sin(a-U.a),cos(a-U.a))*min(1,dt*12);phase+=dt*11;if(blend<.5&&floor(phase/PI)!==before)dust(U.x-sin(U.a)*.2,U.z-cos(U.a)*.2,2)}
  for(const n of NPC){const gap=hypot(n.x-U.x,n.z-U.z);n.w=gap>1.8&&talking!==n;
    // Neighbors turn smoothly, and wave when you come by.
    const face=n.w?n.d*PI/2:atan2(U.x-n.x,U.z-n.z);n.a=n.a===undefined?face:n.a+atan2(sin(face-n.a),cos(face-n.a))*min(1,dt*8);if(gap<2.6&&!n.met){n.met=true;move(n.id,'wave',1)}if(gap>7)n.met=false;
    if(n.w&&!open)n.x+=n.d*n.v*dt;if(abs(n.x)>19)n.d=-Math.sign(n.x)}};
// The piece that was just put down, so it can drop in with a bounce.
let landed=null;
const drawItem=(p,up=0)=>{const[w,d]=size(p,content),f=landed&&same(landed.p,p)?fall(clock()-landed.t0):null;at(HOME.x+p.x+w/2,.05+up+(f?.y||0),HOME.z+p.z+d/2,p.r*PI/2,0,f?()=>grow(2-f.s,f.s,2-f.s,furn[p.item]):furn[p.item])},same=(a,b)=>a.item===b.item&&a.x===b.x&&a.z===b.z;
const pin=(x,y,z,hex)=>{const b=y+(calm?0:sin(time*3)*.2);glow(.6);cyl(x,b,z,.02,.42,.8,hex,8);ball(x,b+.95,z,.42,.36,.42,hex);glow(0)};
/** A photo of your room from above, with this furniture in it. The next frame draws the normal view again. */
const roomPicture=placed=>{if(!CAM||!W)return'';const was=[blend,pan,zoom];blend=1;pan={x:0,z:HOME.z+HOME.d/2};zoom=W<H?.42:.6;camera();
  placed.forEach(p=>drawItem(p));upload(live,LIVE);draw([still,live],CAM.m,cv.width,cv.height);
  const k=cv.width/W,at=[];for(const x of[HOME.x-.4,HOME.x+HOME.w+.4])for(const z of[HOME.z-.4,HOME.z+HOME.d+.4])for(const y of[0,1.8]){const p=project(x,y,z);if(p)at.push(p)}
  const xs=at.map(p=>p[0]),ys=at.map(p=>p[1]),x=max(0,min(...xs)),y=max(0,min(...ys)),w=min(W,max(...xs))-x,h=min(H,max(...ys))-y,c=document.createElement('canvas');[blend,pan,zoom]=was;camera();
  c.width=640;c.height=round(640*h/w);c.getContext('2d').drawImage(cv,x*k,y*k,w*k,h*k,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.88)};
const render=()=>{const dpr=min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;const w=round(W*dpr),h=round(H*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  camera();const now=clock(),[mx,mz]=meAt(),ma=U.a+aside.a,got=now>=inHand;person(mx,mz,ma,phase,moving||aside.walk,looks[max(0,U.look)],U.parcel>=0&&!G.cart&&got,pose('me'));if(G.cart)hauling()?drawCart(U.x-sin(U.a)*1.35,U.z-cos(U.a)*1.35,U.a,phase,got):drawCart(18.2,-4.6,PI/2,0,false);NPC.forEach((n,i)=>person(n.x,n.z,n.a??0,time*7*n.v+n.x,n.w&&!sheetUp(),n.c,false,pose(n.id,i+2)));
  if(held)at(mx+sin(ma)*.1,2.35,mz+cos(ma)*.1,sin(now*9)*.3,0,held);if(show?.rod)at(mx+sin(ma)*.5,1,mz+cos(ma)*.5,ma,0,drawRod);
  if(door){const t=now-door.t0,out=clamp(min((t-.35)/.3,(2.6-t)/.35),0,1);drawDoor(door.h,clamp(min((t-.2)/.25,(2.95-t)/.3),0,1));if(out>0)person(HOUSES[door.h].x,9.1+out*.75,0,now*14,out<1,looks[(max(0,U.look)+door.h+1)%looks.length],door.has,door.has&&t>1.45?{...pose('door'),right:undefined}:pose('door'));if(t>3)door=null}
  drawLife(atan2(CAM.e[0]-mx,CAM.e[2]-mz));
  drawTown(G.town[0]);BEDS.forEach((_,i)=>{if(i<G.beds.length){const last=i===G.beds.length-1?fall(now-newBed):{y:0,s:1};drawBed(i,G.beds[i],G.beds[i]?CR[G.beds[i].crop].months:1,{pop:sprout[i]?spring(now-sprout[i]):1,sway:calm?0:now,y:now<newBed&&i===G.beds.length-1?-9:last.y,squash:last.s})}});drawStock(Object.keys(G.stock));G.placed.forEach(p=>drawItem(p));
  if(hold){const[a,b]=size(hold,content);glow(.8);box(HOME.x+hold.x+a/2,.07,HOME.z+hold.z+b/2,a,.05,b,canPut()?'#5fe08a':'#ff5a4e');glow(0);drawItem(hold,.15)}
  if(U.parcel>=0){const d=doorOf(U.parcel);pin(d.x,2.9,d.z,'#ff5a4e')}else if(G.shiftsLeft)pin(15,3,-3.6,'#ffd24d');else if(goalCost(G,content)&&G.jars.goal>=goalCost(G,content))pin(-15,3,-3.6,'#ffd24d');
  if(blend>.3&&!hold)pin(U.x,2.3,U.z,'#ffffff');
  if(path.length&&U.view==='god'){glow(.8);path.forEach((p,i)=>i%2||box(p.x,.08,p.z,.35,.04,.35,'#ffffff'));glow(0)}
  upload(live,LIVE);draw([still,live],CAM.m,w,h);
  // `keep` holds a label at the edge of the screen instead of hiding it there.
  const spot=(b,x,y,z,on,keep)=>{const p=on?project(x,y,z):null;if(p&&keep)p[0]=clamp(p[0],61,W-61);const ok=p&&p[0]>60&&p[0]<W-60&&p[1]>topEdge&&p[1]<H-footEdge;b.style.visibility=ok?'visible':'hidden';if(ok)b.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`};
  for(const k in SPOTS){const s=SPOTS[k];spot(lab[k],s.x,s.ly,s.lz,!hold&&!(k==='home'&&(inHome()||(U.view==='god'&&zoom<.7))))}
  const d=U.parcel>=0?doorOf(U.parcel):SPOTS.home;spot(lab.drop,d.x,4.9,d.z,U.parcel>=0&&!hold,U.view==='god')};
let last=0,acc=0,run=true;const frame=t=>{if(!run||playing)return;const dt=min(.05,(t-last)/1000||.016);last=t;update(dt);render();acc+=dt;if(acc>.12){acc=0;ui()}requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.town={update,render,ui,route,setView,get G(){return G},get U(){return U},npc:NPC,stop(){run=false}};
ui();requestAnimationFrame(frame);
if(U.look<0)welcome();else if(G.event)cardSheet();
