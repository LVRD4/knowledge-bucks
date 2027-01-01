// The first pay: your money is a pile of notes, and you decide which jar each one goes in.
// This screen only asks. `move` runs the command, so a note has really moved the moment it lands, and closing the game loses nothing.
const {min,hypot,floor}=Math,JARS=['bills','goal','safety'];

/** A neighbor's face next to a speech bubble. Put the words in `.bubble`. */
export const says=face=>`<div class="says"><span class="face" style="background:${face.skin};--h:${face.hair}" aria-hidden="true"></span><p class="bubble" role="status"></p></div>`;

/** Notes that add up to `n`. One hundred is split, so there is always something smaller to save. */
const split=n=>{const list=Array(floor(n/100)).fill(100),rest=n%100;if(list.length)list.splice(-1,1,50,50);if(rest>=50)list.push(50);if(rest%50)list.push(rest%50);return list};

/** `now()` gives {cash, jars, due, cost}. `move(jar, n)` moves money into a jar, or out of it when n is below 0, and says if it worked. */
export const payday=(el,{now,move,words,face,usd,play,calm,done})=>{
  const moves=[];let picked=null,held=null;
  el.innerHTML=`<div><p class="who">${words.who}</p><h2>${words.title}</h2>${says(face)}
  <p class="big"><span>${words.pile}</span><b></b></p><div class="pile"></div></div>
  <div><div class="jars">${JARS.map(id=>`<button data-jar="${id}"><span class="glass"><u></u><b></b></span>${words.jars[id]}<small></small></button>`).join('')}</div>
  <div class="end"><button data-back>${words.back}</button><button class="hot" data-done>${words.done}</button></div></div>`;
  const q=s=>el.querySelector(s),pile=q('.pile'),jarOf=id=>q(`[data-jar=${id}]`),back=q('[data-back]');
  const pick=b=>{picked=b;for(const x of pile.children)x.setAttribute('aria-pressed',x===b)};
  const add=n=>{const b=document.createElement('button');b.className='note'+(n<50?' small':'');b.textContent=usd(n);b.dataset.n=n;pile.append(b);return b};
  const paint=text=>{const s=now(),{bills,goal,safety}=s.jars;q('.big b').textContent=usd(s.cash);q('.bubble').textContent=text;back.disabled=!moves.length;
    // There is no "enough" for surprises, so the safety jar only gets closer to the top.
    const level={bills:s.due?bills/s.due:1,goal:s.cost?goal/s.cost:1,safety:safety/(safety+200)},under={bills:words.of(usd(s.due)),goal:words.of(usd(s.cost)),safety:words.any};
    for(const id of JARS){const b=jarOf(id);b.querySelector('u').style.height=min(100,level[id]*100)+'%';b.querySelector('b').textContent=usd(s.jars[id]);b.querySelector('small').textContent=under[id]}};

  /** A copy of the note falls into the jar, because the real one is already gone. */
  const fly=(r,n,id)=>{if(calm)return;const g=jarOf(id).querySelector('.glass'),j=g.getBoundingClientRect(),x=j.left+j.width/2,c=document.createElement('div'),at=(x,y,s)=>`translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
    c.className='note fly';c.textContent=usd(n);document.getElementById('fx').append(c);
    c.animate([{transform:at(r.left+r.width/2,r.top+r.height/2,1)},{offset:.55,transform:at(x,j.top-4,.8)},{transform:at(x,j.bottom-24,.6),opacity:.2}],{duration:380,easing:'ease-in-out',fill:'both'}).onfinish=()=>c.remove();
    g.animate([{transform:'none'},{offset:.4,transform:'translateY(3px) scale(1.06,.94)'},{offset:.7,transform:'translateY(-3px) scale(.97,1.04)'},{transform:'none'}],{duration:360,delay:260})};
  const drop=(b,id)=>{if(!b)return;const n=+b.dataset.n,r=b.getBoundingClientRect(),had=document.activeElement===b;if(!move(id,n))return;
    moves.push([id,n]);b.remove();fly(r,n,id);play('coin');pick(pile.firstElementChild);paint(words.about[id](now()));if(had)(picked||q('[data-done]')).focus()};
  const undo=()=>{const m=moves.at(-1);if(!m||!move(m[0],-m[1]))return;moves.pop();play('slide');pick(add(m[1]));paint(words.start)};

  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.jar)drop(picked,b.dataset.jar);else if(b.classList.contains('note'))pick(b);else if('back'in b.dataset)undo();else if('done'in b.dataset)done()};

  // Dragging. A short press is a tap, which the click above takes care of.
  const over=(x,y)=>JARS.find(id=>{const r=jarOf(id).getBoundingClientRect();return x>r.left-4&&x<r.right+4&&y>r.top-12&&y<r.bottom+6}),light=id=>{for(const k of JARS)jarOf(k).classList.toggle('open',k===id)};
  pile.onpointerdown=e=>{const b=e.target.closest('.note');if(!b||held)return;held={b,x:e.clientX,y:e.clientY,id:e.pointerId,on:false};b.setPointerCapture(e.pointerId);pick(b)};
  pile.onpointermove=e=>{if(held?.id!==e.pointerId)return;const dx=e.clientX-held.x,dy=e.clientY-held.y;if(!held.on&&hypot(dx,dy)<8)return;held.on=true;held.b.classList.add('held');held.b.style.transform=`translate(${dx}px,${dy}px) scale(1.12)`;light(over(e.clientX,e.clientY))};
  pile.onpointerup=pile.onpointercancel=e=>{if(held?.id!==e.pointerId)return;const{b,on}=held,id=on&&e.type==='pointerup'&&over(e.clientX,e.clientY);held=null;light();if(id)drop(b,id);b.classList.remove('held');b.style.transform=''};

  for(const n of split(now().cash))add(n);
  pick(pile.firstElementChild);paint(words.start)};
