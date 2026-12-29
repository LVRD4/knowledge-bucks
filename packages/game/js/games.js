// The mini games. Each one draws inside a box, and calls done(score) with 0 to 100 when it ends.
// They never touch money: the rules decide what a score is worth.
const pickOne=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=n=>n>0&&n<100?n+'¢':n%100?'$'+(n/100).toFixed(2):'$'+n/100;

/* ---------- Checkout: count out the right change ---------- */
const MONEY=[2000,1000,500,100,25,10,5,1],GOODS=[['Lamp shade',[8,14]],['Cushion',[6,12]],['Paint',[7,13]],['Mug',[2,5]],['Poster',[3,6]],['Candle',[2,4]],['Blanket',[11,16]],['Picture frame',[4,9]]],WHO=['Rosa','Mr. Bell','Kiki','Omar','Aunt Jo','Sam','Lin'];
export const makeSale=round=>{const n=round<2?1:2,items=shuffle([...GOODS]).slice(0,n).map(([name,[a,b]])=>[name,(a+Math.floor(Math.random()*(b-a+1)))*100+(round<2?0:round<4?pickOne([25,50,75]):pickOne([5,10,35,45,60,85,90,99]))]),total=items.reduce((a,i)=>a+i[1],0);
  const paid=pickOne([500,1000,2000,3000,4000,5000].filter(p=>p>total).slice(0,2));return{items,total,paid,change:paid-total}};
/** Counting up from the price is how cashiers do it. */
export const countUp=(total,paid)=>{const next=Math.ceil(total/100)*100,parts=[];if(next>total)parts.push(`${next-total}¢ gets you to ${esc(next)}`);if(paid>next)parts.push(`${esc(paid-next)} more gets you to ${esc(paid)}`);return`Count up from ${esc(total)}: ${parts.join(', then ')}.`};
export const checkout=(el,{play,done})=>{const rounds=5,names=shuffle([...WHO]);let r=0,right=0,sale,given,tries;
  const next=()=>{sale=makeSale(r);given=[];tries=0;draw()};
  const draw=(msg='',bad)=>{const sum=given.reduce((a,b)=>a+b,0);el.innerHTML=`<p class="who">Customer ${r+1} of ${rounds}</p><h2>${names[r]} pays with ${esc(sale.paid)}</h2><div class="till">${sale.items.map(i=>`<div><span>${i[0]}</span><b>${esc(i[1])}</b></div>`).join('')}<div class="sum"><span>Total</span><b>${esc(sale.total)}</b></div></div><p class="msg ${bad?'bad':''}" role="status">${msg||'How much change does the customer get back?'}</p><div class="hand"><span>In your hand</span><b>${esc(sum)}</b></div><div class="cash">${MONEY.map(m=>`<button data-m="${m}" class="${m<100?'coin':'bill'}">${m<100?m+'¢':'$'+m/100}</button>`).join('')}</div><div class="end"><button data-u ${given.length?'':'disabled'}>Take back</button><button class="hot" data-g ${given.length?'':'disabled'}>Give change</button></div>`;
    el.querySelector('.cash').onclick=e=>{const b=e.target.closest('button');if(b&&given.length<40){given.push(+b.dataset.m);play('tick');const m=el.querySelector('.msg');draw(m.classList.contains('bad')?m.textContent:'',m.classList.contains('bad'));el.querySelector(`[data-m="${b.dataset.m}"]`).focus()}};
    el.querySelector('[data-u]').onclick=()=>{given.pop();draw(msg,bad)};
    el.querySelector('[data-g]').onclick=()=>{const off=given.reduce((a,b)=>a+b,0)-sale.change;tries++;
      if(!off){if(tries===1)right++;play('coin');el.innerHTML=`<p class="who">Customer ${r+1} of ${rounds}</p><h2>${tries===1?'Exactly right':'That is right'}</h2><p>${esc(sale.paid)} minus ${esc(sale.total)} is ${esc(sale.change)}. “Thank you!” says ${names[r]}.</p><div class="end"><button class="hot">${r+1<rounds?'Next customer':'Finish shift'}</button></div>`;const b=el.querySelector('button');b.focus();b.onclick=()=>{r++;r<rounds?next():done(Math.round(right/rounds*100),`${right} of ${rounds} right on the first try`)}}
      else{play('no');given=[];draw(`That was ${esc(Math.abs(off))} too ${off>0?'much':'little'}. ${countUp(sale.total,sale.paid)}`,true)}}};
  next()};

/* ---------- Sorting: send each parcel down the right chute ---------- */
export const CHUTES=[['red','Red','#ff5a4e','▲'],['yellow','Yellow','#ffc42e','●'],['blue','Blue','#4a94e8','■'],['purple','Purple','#9d74e8','★'],['fix','Damaged','#8b98a5','✚']];
export const sort=(el,{play,done,calm,slow})=>{const total=14,items=shuffle([...Array(total)].map((_,i)=>({c:i%4,broken:i%5===3})));let i=0,right=0,x=0,last=0,wait=0,over=false;const free=calm||slow;
  el.innerHTML=`<p class="who"><span id="sn">1</span> of ${total}</p><h2>Sort the parcels</h2><p>Match the label to the house. Torn boxes go to Damaged, whatever the label says.</p><div class="belt"><div class="parcel"></div><i></i></div><p class="msg" role="status">${free?'No rush. The belt waits for you.':'Tap a chute before the box falls off.'}</p><div class="chutes">${CHUTES.map(([id,n,c,g],k)=>`<button data-k="${k}" style="--c:${c}"><b aria-hidden="true">${g}</b>${n}</button>`).join('')}</div>`;
  const box=el.querySelector('.parcel'),belt=el.querySelector('.belt'),msg=el.querySelector('.msg');
  const show=()=>{const p=items[i];x=0;wait=0;box.className='parcel'+(p.broken?' torn':'');box.innerHTML=`<b style="background:${CHUTES[p.c][2]}">${CHUTES[p.c][3]}</b>`;box.setAttribute('role','img');box.setAttribute('aria-label',`${p.broken?'Torn parcel':'Parcel'} with a ${CHUTES[p.c][1].toLowerCase()} label`);el.querySelector('#sn').textContent=i+1};
  const go=(ok,text)=>{if(over||wait)return;if(ok)right++;play(ok?'tick':'no');msg.textContent=text;msg.classList.toggle('bad',!ok);box.classList.add(ok?'yes':'nope');wait=1;setTimeout(()=>{if(!el.contains(box))return;i++;if(i<total)show();else{over=true;done(Math.round(right/total*100),`${right} of ${total} parcels sorted correctly`)}},ok?260:750)};
  const want=()=>items[i].broken?4:items[i].c;
  el.querySelector('.chutes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w=want();go(+b.dataset.k===w,+b.dataset.k===w?'Good.':items[i].broken?'That box was torn. It goes to Damaged.':`That label was ${CHUTES[w][1].toLowerCase()}.`)};
  const tick=t=>{if(!el.contains(box)||over)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;const end=belt.clientWidth-76;if(!wait){x+=dt*(free?end*1.2:end/(3.6-i*.12));if(free)x=Math.min(x,end/2);if(x>=end){x=end;go(false,'Too late. That one fell off the belt.')}}box.style.transform=`translateX(${x}px)`;requestAnimationFrame(tick)};
  show();requestAnimationFrame(tick)};

/* ---------- Fishing: wait for the bite, then reel it in ---------- */
export const fishing=(el,{play,done,calm,slow})=>{const easy=calm||slow;let phase='wait',t0=0,at=1.6+Math.random()*2.4,hits=0,miss=0,m=0,dir=1,zone=.4,last=0,time=0;const need=3,wide=()=>(easy?.34:.26)-hits*.03;
  el.innerHTML=`<h2>Fishing</h2><div class="water"><div class="shade"></div><div class="float"></div></div><p class="msg" role="status">Watch the float. Tap when it goes under.</p><div class="reel" hidden><i></i><u></u></div><div class="end"><button class="hot">Wait for it</button></div>`;
  const q=s=>el.querySelector(s),f=q('.float'),sh=q('.shade'),btn=q('button'),msg=q('.msg'),bar=q('.reel');
  const end=ok=>{phase='end';setTimeout(()=>el.contains(btn)&&done(ok),ok?350:900)};
  const setZone=()=>{zone=.05+Math.random()*(.9-wide());bar.firstChild.style.cssText=`left:${zone*100}%;width:${wide()*100}%`};
  btn.onclick=()=>{if(phase==='wait'){at=time+1.4+Math.random()*2;msg.textContent='Too early. You scared it a little. Wait for the float to go under.';play('no')}
    else if(phase==='bite'){phase='reel';play('tick');bar.hidden=false;btn.textContent='Reel';msg.textContent='Hooked! Tap Reel when the marker is in the green.';setZone()}
    else if(phase==='reel'){if(m>=zone-.015&&m<=zone+wide()+.015){hits++;play('coin');if(hits>=need)return end(true);msg.textContent=`Nice. ${need-hits} more.`;setZone()}else{miss++;play('no');if(miss>2){msg.textContent='It got away.';return end(false)}msg.textContent=miss===2?'It is pulling hard. One more miss and it gets away.':'Not quite. Try again.'}}};
  const tick=t=>{if(!el.contains(btn)||phase==='end')return;const dt=Math.min(.05,(t-last)/1000||0);last=t;time+=dt;
    if(phase==='wait'){const p=Math.max(0,1-Math.max(0,at-time)/2.2);sh.style.transform=`translate(${-120+p*120}px,${Math.sin(time*2)*3}px)`;f.style.transform=`translateY(${Math.sin(time*2.4)*3}px)`;if(time>=at){phase='bite';t0=time;play('card');btn.textContent='Tap now!';msg.textContent='It is under!'}}
    else if(phase==='bite'){f.style.transform=`translateY(${22+Math.sin(time*26)*3}px)`;if(time-t0>(easy?3:1.1)){msg.textContent='It took the bait and swam off.';play('no');end(false)}}
    else{m+=dir*dt*((easy?.45:.8)+hits*.12);if(m>1){m=1;dir=-1}if(m<0){m=0;dir=1}bar.lastChild.style.left=m*100+'%';f.style.transform=`translate(${Math.sin(time*9)*8}px,16px)`}
    requestAnimationFrame(tick)};
  btn.focus();requestAnimationFrame(tick)};
