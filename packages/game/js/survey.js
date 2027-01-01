// Questions for children who test the game with a grown-up beside them.
// Answers stay in this browser until someone deletes them. They never touch the save, the money or the network.
// They have their own place in storage, so "Start over" between two players does not lose the first one's answers.
import {survey as words} from '../../content/src/index.ts';
import {says} from './jars.js';

const KEY='kb-playtest',MOST=300;
/** One entry for each player: {month, answers}. An answer is the id of a choice, or what was typed. */
export const savedAnswers=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(p=>p?.answers):[]}catch{return[]}};
const keep=list=>{try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}};

export const questionsFor=month=>words.questions.filter(q=>month>=(q.from||1));
/** The answer in words, or nothing if it was skipped. */
const answerOf=(q,answers)=>{const a=answers[q.id];return q.choices?q.choices.find(c=>c.id===a)?.label:typeof a==='string'?a.trim().replace(/\s+/g,' '):undefined};
/** For a grown-up's notes. Only here do the questions that check an idea say if the answer was right. */
export const answersAsText=list=>list.map((p,i)=>[words.player(i+1,p.month),...questionsFor(p.month).map(q=>{const a=answerOf(q,p.answers);
  return`${q.ask}\n  ${!a?words.none:q.choices?a+(q.right?` (${p.answers[q.id]===q.right?words.right:words.wrong})`:''):`"${a}"`}`})].join('\n')).join('\n\n');

/** Asks one question at a time. `see` opens the answers, and `done` closes the screen. */
export const askSurvey=(el,{month,face,play,see,done})=>{
  const list=questionsFor(month),answers={};let at=-1,slot=-1;
  // Keeps every answer the moment it is given. A player who skips everything leaves nothing behind.
  const put=(id,v)=>{if(v)answers[id]=v;else delete answers[id];const all=savedAnswers();if(slot<0){if(!v)return;slot=all.length}all[slot]={month,answers};keep(all)};
  const end=(a,b)=>`<div class="end"><button data-a>${a}</button><button class="hot" data-b>${b}</button></div>`;
  const on=(a,b)=>{el.querySelector('[data-a]').onclick=a;el.querySelector('[data-b]').onclick=b};
  const go=n=>{at=n;play('tick');paint()};
  const paint=()=>{
    if(at<0){el.innerHTML=`<p class="who">${words.who}</p><h2>${words.title}</h2>${says(face)}<p>${words.about}</p>${end(words.notNow,words.start)}`;el.querySelector('.bubble').textContent=words.hello;on(done,()=>go(0))}
    else if(at===list.length){el.innerHTML=`<h2>${words.thanks}</h2><p>${words.after}</p>${end(words.see,words.done)}`;on(see,done)}
    else{const q=list[at];
      el.innerHTML=`<p class="who">${words.count(at+1,list.length)}</p><h2 id="ask">${q.ask}</h2>${q.choices?`<div class="pick" role="group" aria-labelledby="ask">${q.choices.map(c=>`<button data-c="${c.id}">${c.label}</button>`).join('')}</div>`
        :`<textarea aria-labelledby="ask" maxlength="${MOST}" placeholder="${words.typeHere}" autocomplete="off"></textarea><p class="tip">${words.private}</p>`}${end(words.back,'')}`;
      const next=el.querySelector('[data-b]'),picks=[...el.querySelectorAll('[data-c]')],show=()=>{next.textContent=answers[q.id]?words.next:words.skip;for(const b of picks)b.setAttribute('aria-pressed',b.dataset.c===answers[q.id])};
      // A second tap takes the answer back.
      for(const b of picks)b.onclick=()=>{put(q.id,answers[q.id]===b.dataset.c?'':b.dataset.c);play('tick');show()};
      const box=el.querySelector('textarea');if(box){box.value=answers[q.id]||'';box.oninput=()=>{put(q.id,box.value.trim()?box.value:'');show()}}
      on(()=>go(at-1),()=>go(at+1));show()}
    const sheet=el.parentElement;sheet.scrollTop=0;sheet.focus()};
  paint()};

/** Every player's answers, to read, copy or delete. */
export const showAnswers=(el,{say,done})=>{const all=savedAnswers(),add=(to,tag,text,cls='')=>{const x=document.createElement(tag);x.textContent=text;x.className=cls;to.append(x);return x};
  el.innerHTML=`<h2>${words.results}</h2><p>${words.kept}</p><div class="end"><button data-clear>${words.clear}</button><button data-copy>${words.copy}</button><button class="hot" data-close>${words.close}</button></div>`;
  // Typed words go in as text, never as HTML.
  for(const[i,p]of all.entries()){add(el,'h3',words.player(i+1,p.month));const dl=add(el,'dl','');for(const q of questionsFor(p.month)){const a=answerOf(q,p.answers);add(dl,'dt',q.ask);add(dl,'dd',a||words.none,a?'':'none')}}
  const on=(k,f)=>{el.querySelector(`[data-${k}]`).onclick=f};
  on('close',done);
  on('copy',async()=>{try{await navigator.clipboard.writeText(answersAsText(all));say(words.copied)}catch{say(words.noCopy)}});
  on('clear',()=>{el.innerHTML=`<h2>${words.clearTitle}</h2><p>${words.clearAbout}</p><div class="end"><button data-keep>${words.keep}</button><button class="hot" data-yes>${words.clear}</button></div>`;
    on('keep',()=>showAnswers(el,{say,done}));on('yes',()=>{try{localStorage.removeItem(KEY)}catch{}done()})})};
