// Shows money moving: chips fly in and out of the money bar while its numbers count up or down.
// This is only a picture of what the rules already did. It never changes money.
const $=i=>document.getElementById(i),{abs,round,min,max}=Math;
const SPOT={cash:'mcash',bills:'mbills',goal:'mgoal',safety:'msafe'},POTS=Object.keys(SPOT);
export const usd=n=>(n<0?'−$':'$')+abs(n).toLocaleString('en-US'),signed=n=>(n>0?'+':'−')+usd(abs(n));
export const amountOf=e=>Object.values(e.moves||{}).reduce((a,n)=>a+n,0);

// Money that has moved in the game but has not reached the bar on screen yet.
const waiting={cash:0,bills:0,goal:0,safety:0},queue=[];
// `counting` is how many changes are still on their way. The bar is settled only when it reaches 0.
let calm=false,paint=()=>{},turn=0,busy=0,timer=0,counting=0;
export const setupMoney=o=>{calm=o.calm;paint=o.paint};
/** What the bar should read for a pot right now. */
export const shown=(pot,real)=>round(real-waiting[pot]);
/** Keeps the bar at its old numbers until each change is landed. */
export const hold=e=>{for(const p in e.moves)waiting[p]+=e.moves[p]};
/** Drops anything still playing and shows the real numbers. */
export const clearMoney=()=>{turn++;queue.length=0;busy=0;counting=0;clearTimeout(timer);for(const p of POTS)waiting[p]=0;$('fx').replaceChildren();$('top').classList.remove('lift');paint()};

/** Counts the bar from the old number to the new one, after `delay`. However slow the phone is, each change is counted once. */
export const land=(e,delay=0)=>{const mine=turn;let done=0,t0=0;counting++;
  const step=now=>{if(mine!==turn)return;const k=calm?1:min(1,max(0,(now-t0)/380));for(const p in e.moves)waiting[p]-=e.moves[p]*(k-done);done=k;if(k===1)counting--;paint();if(k<1)requestAnimationFrame(step)};
  const start=()=>{t0=performance.now();if(calm)step(t0);else requestAnimationFrame(step)};
  if(delay&&!calm)setTimeout(start,delay);else start()};

const chip=(text,kind)=>{const el=document.createElement('div');el.className='chip '+kind;el.textContent=text;$('fx').append(el);return el};
const middle=pot=>{const r=$(SPOT[pot]).parentElement.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
/** Moves a chip along points on the screen, keeping all of it in view. */
const fly=(el,points,ms,fade)=>{const half=el.offsetWidth/2+6,at=([x,y],s=1)=>`translate(${max(half,min(innerWidth-half,x))}px,${y}px) translate(-50%,-50%) scale(${s})`;
  if(calm){el.style.transform=at(points.at(-1)[1]>points[0][1]?points.at(-1):points[0]);setTimeout(()=>el.remove(),1500);return}
  const last=points.length-1,a=el.animate(points.map((p,i)=>({transform:at(p,fade==='in'&&i===last?.55:1),opacity:i===0&&fade==='in'?0:i===last?(fade==='in'?.3:0):1})),{duration:ms,easing:'cubic-bezier(.3,.7,.4,1)',fill:'both'});
  a.onfinish=()=>el.remove()};

const playOne=e=>{const low=$('top').getBoundingClientRect().bottom;
  if(e.type==='borrowed'){const el=chip(`You owe ${usd(e.amount)}. ${e.why}`,'owe'),x=innerWidth/2;fly(el,[[x,low+90],[x,low+70],[x,low+70],[x,low+50]],1700);return}
  const pots=Object.entries(e.moves).sort((a,b)=>abs(b[1])-abs(a[1]));
  if(e.type==='moved'){const from=pots.find(([,n])=>n<0),to=pots.find(([,n])=>n>0);if(from&&to){const a=middle(from[0]),b=middle(to[0]);fly(chip(usd(to[1]),'move'),[a,[(a[0]+b[0])/2,a[1]+44],b],800,'in')}land(e,420);return}
  // The biggest part carries the name. If another jar helped pay, it sends a chip with only its amount.
  pots.forEach(([p,n],i)=>{const c=middle(p),el=chip(i?signed(n):`${signed(n)} ${e.why}`,n>0?'in':'out');
    if(n>0)fly(el,[[c[0],low+190],[c[0],low+150],c],850,'in');else fly(el,[c,[c[0],low+34+i*36],[c[0],low+44+i*36],[c[0],low+76+i*36]],1300)});
  land(e,pots[0][1]<0?0:560)};

const next=()=>{const e=queue.shift();if(!e){if(counting){timer=setTimeout(next,300);return}busy=0;for(const p of POTS)waiting[p]=0;$('top').classList.remove('lift');paint();return}
  playOne(e);timer=setTimeout(next,queue.length?700:1500)};
/** Plays what a command did to the player's money, one change after another. */
export const showMoney=events=>{const list=events.filter(e=>e.type==='money'||e.type==='moved'||e.type==='borrowed');if(!list.length)return;
  for(const e of list){hold(e);queue.push(e)}
  $('top').classList.add('lift');if(!busy){busy=1;next()}};

/** The end of the month, one change at a time: `rows` light up in order while the bar counts. Returns a way to finish at once. */
export const playRows=(rows,events,{tick,done})=>{const mine=turn,gap=min(420,4200/rows.length);let i=0,over=false,t=0;$('top').classList.add('lift');
  const show=()=>{const e=events[i];rows[i].classList.add('on');rows[i].scrollIntoView({block:'nearest'});i++;if(e){land(e);tick(e)}};
  const end=()=>{if(over)return;over=true;clearTimeout(t);while(i<rows.length){const e=events[i];rows[i].classList.add('on');if(e)for(const p in e.moves)waiting[p]-=e.moves[p];i++}rows.at(-1).scrollIntoView({block:'nearest'});paint();done()};
  const go=()=>{if(mine!==turn||over)return;if(i>=rows.length)return end();show();t=setTimeout(go,gap)};
  if(calm)end();else go();return end};
