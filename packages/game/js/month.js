// "How a month works", as a pretend month you play yourself. It shows real prices but never touches real money.
import {says} from './jars.js';

/** `pay` is what a usual shift pays, and `bills` are {label, amount}. `done` is called at the end, or when it is skipped. */
export const pretendMonth=(el,{words,face,pay,shifts,bills,usd,play,done})=>{
  const due=bills.reduce((a,b)=>a+b.amount,0);let worked=0,step=0;
  el.innerHTML=`<div><p class="who">${words.who}</p><h2>${words.title}</h2>${says(face)}<p class="big"><span>${words.sofar}</span><b class="sofar"></b></p></div>
  <div><div class="lane shifts">${Array.from({length:shifts},(_,i)=>`<button data-shift aria-label="${words.shift(i+1)}"><i class="box" aria-hidden="true"></i></button>`).join('')}</div>
  <div class="lane bills">${bills.map((b,i)=>`<div class="bill" style="--d:${i*.14}s"><span>${b.label}</span><b>${usd(b.amount)}</b></div>`).join('')}</div>
  <div class="yours"><span>${words.yours}</span><b></b></div>
  <div class="end"><button data-skip>${words.skip}</button><button class="hot" data-next></button></div></div>`;
  const q=s=>el.querySelector(s),next=q('[data-next]'),boxes=[...el.querySelectorAll('[data-shift]')];
  // Each step: what the neighbor says, and what the big button does.
  const STEPS=[[words.work,words.workButton],[words.bills(usd(pay*shifts)),words.billsButton],[words.left(usd(pay*shifts-due)),words.nextButton],[words.end,words.endButton]];
  const paint=()=>{q('.bubble').textContent=STEPS[step][0];next.textContent=STEPS[step][1];q('.sofar').textContent=usd(worked*pay-(step>1?due:0));q('.bills').classList.toggle('on',step>0);
    for(const b of el.querySelectorAll('.bill'))b.classList.toggle('paid',step>1);q('.yours').classList.toggle('on',step>1);q('.yours b').textContent=step>1?usd(pay*shifts-due):'';q('[data-skip]').hidden=step===3};
  const work=b=>{if(!b||b.disabled)return;const had=document.activeElement===b;b.disabled=true;b.innerHTML=`<span class="note">${usd(pay)}</span>`;b.setAttribute('aria-label',words.worked(usd(pay)));play('coin');if(++worked===shifts)step=1;if(had)next.focus();paint()};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('shift'in b.dataset)return work(b);if('skip'in b.dataset)return done();
    if(step===0)work(boxes.find(x=>!x.disabled));else if(step===3)done();else{play(step===1?'spend':'tick');step++;paint()}};
  paint()};
