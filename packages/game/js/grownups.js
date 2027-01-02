// The page for grown-ups: how each money skill is going, and what to talk about.
// It only reads the save. Nothing here is kept, sent or changed.
import {grownups as words,skills} from '../../content/src/index.ts';
import {skillReport} from '../../sim/src/index.ts';
import {usd} from './money.js';

const line=(a,b)=>`<div class="row"><div>${a}</div><b>${b}</b></div>`;
// What needs a talk comes first. What has not come up yet comes last, as names only.
const ORDER=['talk','practicing','learned','later'];

export const grownupsPage=g=>{const all=skillReport(g),months=g.evidence.filter(e=>e.skill==='budget'),paid=months.filter(e=>e.good).length;
  const skill=x=>`<div class="skill"><b>${skills[x.skill].name}</b><small>${words.went(x.good,x.seen)}</small>${x.missed.length?`<ul>${x.missed.map(m=>`<li>${words.miss(m.month,words.missed(x.skill,m.situation)??m.situation)}</li>`).join('')}</ul>`:''}${x.group==='talk'?`<p>${words.ask} ${skills[x.skill].ask}</p>`:''}</div>`;
  const group=id=>{const list=all.filter(x=>x.group===id);return list.length?`<section data-group="${id}"><h3>${words.groups[id].title}</h3><p class="tip">${words.groups[id].about}</p>${id==='later'?`<p>${list.map(x=>skills[x.skill].name).join(', ')}</p>`:list.map(skill).join('')}</section>`:''};
  return`<div class="grown"><h2>${words.title}</h2><p>${words.about}</p>${line(words.months,g.month-1)}${months.length?line(words.paid,words.paidOf(paid,months.length)):''}${line(words.goals,g.goalsDone.length)}${line(words.safety,usd(g.jars.safety))}${g.owed?line(words.owed,usd(g.owed)):''}
  ${g.evidence.length?ORDER.map(group).join(''):`<p>${words.empty}</p>`}<p class="tip">${words.note}</p><div class="end"><button class="hot" data-x>${words.close}</button></div></div>`};
