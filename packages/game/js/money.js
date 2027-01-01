// Shows money moving: a label says what happened, coins fly between you and the money bar, and its numbers count.
// This is only a picture of what the rules already did. It never changes money.
import {play} from './sound.js';
const $=i=>document.getElementById(i),{abs,round,min,max,sin,cos}=Math;
const SPOT={cash:'mcash',bills:'mbills',goal:'mgoal',safety:'msafe'},POTS=Object.keys(SPOT);
export const usd=n=>(n<0?'−$':'$')+abs(n).toLocaleString('en-US'),signed=n=>(n>0?'+':'−')+usd(abs(n));
export const amountOf=e=>Object.values(e.moves||{}).reduce((a,n)=>a+n,0);

// How long everything takes, in milliseconds. Change the feel here.
const TIME={in:2000,out:2600,move:1800,owe:3400,count:700,between:1400,busy:600,end:2800,row:700,allRows:7000,party:3200};
/** How long until money coming in reaches the bar. Messages about it can wait for that. */
export const LANDS=TIME.in*.9;

// Money that has moved in the game but has not reached the bar on screen yet.
const waiting={cash:0,bills:0,goal:0,safety:0},queue=[];
// `counting` is how many changes are still on their way. The bar is settled only when it reaches 0.
let calm=false,paint=()=>{},from=()=>null,above=()=>null,label=null,turn=0,busy=0,timer=0,counting=0;
export const setupMoney=o=>{calm=o.calm;paint=o.paint;from=o.from;above=o.above};
/** What the bar should read for a pot right now. */
export const shown=(pot,real)=>round(real-waiting[pot]);
/** Keeps the bar at its old numbers until each change is landed. */
export const hold=e=>{for(const p in e.moves)waiting[p]+=e.moves[p]};
/** Drops anything still playing and shows the real numbers. */
export const clearMoney=()=>{turn++;queue.length=0;busy=0;counting=0;clearTimeout(timer);for(const p of POTS)waiting[p]=0;$('fx').replaceChildren();$('top').classList.remove('lift');paint()};

/** A jar hops when money lands in it, and dips a little when money leaves. */
const react=e=>{if(!calm)for(const p in e.moves)$(SPOT[p]).parentElement.animate(e.moves[p]>0?[{transform:'none'},{offset:.3,transform:'translateY(-3px) scale(1.17)'},{offset:.6,transform:'translateY(1px) scale(.96)'},{transform:'none'}]:[{transform:'none'},{transform:'scale(.93)'},{transform:'none'}],{duration:e.moves[p]>0?520:320,easing:'ease-out'})};
/** Counts the bar from the old number to the new one, after `delay`. However slow the phone is, each change is counted once. */
export const land=(e,delay=0,sound)=>{const mine=turn;let done=0,t0=0;counting++;
  const step=now=>{if(mine!==turn)return;const k=calm?1:min(1,max(0,(now-t0)/TIME.count));for(const p in e.moves)waiting[p]-=e.moves[p]*(k-done);done=k;if(k===1)counting--;paint();if(k<1)requestAnimationFrame(step)};
  const start=()=>{if(mine!==turn)return;t0=performance.now();react(e);if(sound)play(sound);if(calm)step(t0);else requestAnimationFrame(step)};
  if(delay&&!calm)setTimeout(start,delay);else start()};

const add=(cls,text='')=>{const el=document.createElement('div');el.className=cls;el.textContent=text;$('fx').append(el);return el};
const middle=pot=>{const r=$(SPOT[pot]).parentElement.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const place=([x,y],s=1)=>`translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
/** The label pops up at `rest` and stays long enough to read. Then it flies to `to`, or fades. */
const chip=(text,kind,rest,to)=>{const el=add('chip '+kind,text),half=el.offsetWidth/2+6,ms=TIME[kind],at=(p,s)=>place([max(half,min(innerWidth-half,p[0])),p[1]],s);
  if(calm){el.style.transform=at(rest);setTimeout(()=>el.remove(),ms);return el}
  el.animate([{offset:0,transform:at([rest[0],rest[1]+18],.7),opacity:0,easing:'ease-out'},{offset:.12,transform:at(rest),opacity:1},{offset:to?.6:.85,transform:at(rest),opacity:1,easing:'ease-in'},{offset:1,transform:at(to||rest,to?.55:1),opacity:to?.3:0}],{duration:ms,fill:'both'}).onfinish=()=>el.remove();return el};
// More money, more coins.
const count=n=>max(3,min(12,round(abs(n)/40)));
/** Coins burst out of `a`, hang for a moment, then all fly to `b`. */
const send=(a,b,n,ms,spread)=>{if(!calm)for(let i=0;i<n;i++){const el=add('bit'),t=i*2.4,r=spread*(.55+i%3*.3),mid=[a[0]+cos(t)*r,a[1]+sin(t)*r*.8];
  el.animate([{offset:0,transform:place(a,.3),opacity:0,easing:'ease-out'},{offset:.22,transform:place(mid),opacity:1},{offset:.5,transform:place([mid[0],mid[1]-5]),opacity:1,easing:'ease-in'},{offset:1,transform:place(b,.7),opacity:.9}],{duration:ms-220,delay:i*220/n,fill:'both'}).onfinish=()=>el.remove()}};
/** Coins fall out of a jar and are gone. */
const drop=(a,n)=>{if(!calm)for(let i=0;i<n;i++){const el=add('bit'),x=(i%2?1:-1)*(5+i%4*7);
  el.animate([{offset:0,transform:place(a,.6),opacity:0},{offset:.15,transform:place([a[0]+x*.4,a[1]-7]),opacity:1,easing:'ease-in'},{offset:1,transform:place([a[0]+x,a[1]+80],.8),opacity:0}],{duration:850,delay:i*60,fill:'both'}).onfinish=()=>el.remove()}};

const playOne=e=>{const low=$('top').getBoundingClientRect().bottom,open=!$('veil').hidden&&!$('veil').classList.contains('away'),mid=innerWidth/2,me=from()||[mid,innerHeight*.55];
  // With a sheet open, the label sits in the gap under it, so it never covers what you are reading.
  const under=[mid,min(innerHeight-24,($('sheet').getBoundingClientRect().bottom+innerHeight)/2)],rest=open?under:[mid,low+110];
  if(open)label?.remove();
  if(e.type==='borrowed'){label=chip(`You owe ${usd(e.amount)}. ${e.why}`,'owe',rest);play('owe');return}
  const pots=Object.entries(e.moves).sort((a,b)=>abs(b[1])-abs(a[1]));
  if(e.type==='moved'){const a=pots.find(([,n])=>n<0),b=pots.find(([,n])=>n>0);label=chip(`${usd(b[1])} ${e.why}`,'move',rest);play('slide');send(middle(a[0]),middle(b[0]),count(b[1]),TIME.move*.7,16);land(e,TIME.move*.7);return}
  const text=`${signed(e.amount)} ${e.why}`;
  if(e.amount>0){const head=[me[0],max(low+(calm?110:30),(above()?.[1]??me[1]-70)-20)];label=chip(text,'in',open?rest:head,open?null:middle(pots[0][0]));for(const[p,n]of pots)send(open?under:me,middle(p),count(n),LANDS,open?30:52);land(e,LANDS,'coin');return}
  label=chip(text,'out',rest);play('spend');for(const[p,n]of pots)drop(middle(p),count(n));land(e)};

/** Paper confetti over the whole screen, for reaching a goal. */
export const celebrate=()=>{if(calm)return;const colors=['#ffd24d','#e23d3a','#36b7cc','#64bf5a','#9d74e8','#ff7f50'];
  for(let i=0;i<70;i++){const el=add('bit paper'),x=(i*61.8)%100/100*innerWidth,side=sin(i*1.7)*46,turns=(i%2?1:-1)*(280+i%5*110);el.style.background=colors[i%6];
    el.animate([{transform:`translate(${x}px,-24px) rotate(0)`,opacity:1},{offset:.8,opacity:1},{transform:`translate(${x+side}px,${innerHeight*(.75+i%4*.1)}px) rotate(${turns}deg)`,opacity:0}],{duration:TIME.party*(.6+i%5*.1),delay:i%14*55,easing:'cubic-bezier(.25,.5,.6,1)',fill:'both'}).onfinish=()=>el.remove()}};

const next=()=>{const e=queue.shift();if(!e){if(counting){timer=setTimeout(next,300);return}busy=0;for(const p of POTS)waiting[p]=0;$('top').classList.remove('lift');paint();return}
  playOne(e);// Many changes in a row go faster, so the bar does not fall far behind.
  timer=setTimeout(next,queue.length>2?TIME.busy:queue.length?TIME.between:TIME.end)};
/** Takes the label away early, when something is about to open on top of it. */
export const dropLabel=()=>{label?.remove();label=null};
/** Plays what a command did to the player's money, one change after another. `wait` is in milliseconds. */
export const showMoney=(events,wait=0)=>{const list=events.filter(e=>e.type==='money'||e.type==='moved'||e.type==='borrowed');if(!list.length)return;
  for(const e of list){hold(e);queue.push(e)}
  $('top').classList.add('lift');// The sheet on screen is often redrawn right after this, so look at it once that is done.
  if(!busy){busy=1;timer=setTimeout(next,calm?0:wait)}};

/** The end of the month, one change at a time: `rows` light up in order while the bar counts. Returns a way to finish at once. */
export const playRows=(rows,events,{tick,done})=>{const mine=turn,gap=min(TIME.row,TIME.allRows/rows.length);let i=0,over=false,t=0;$('top').classList.add('lift');
  const show=()=>{const e=events[i];rows[i].classList.add('on');rows[i].scrollIntoView({block:'nearest'});i++;if(e){land(e);tick(e)}};
  const end=()=>{if(over)return;over=true;clearTimeout(t);while(i<rows.length){const e=events[i];rows[i].classList.add('on');if(e)for(const p in e.moves)waiting[p]-=e.moves[p];i++}rows.at(-1).scrollIntoView({block:'nearest'});paint();done()};
  const go=()=>{if(mine!==turn||over)return;if(i>=rows.length)return end();show();t=setTimeout(go,gap)};
  if(calm)end();else go();return end};
