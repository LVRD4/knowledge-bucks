// Opens the mini games from arcade/ over the island, and gives them back their stars.
// They never touch money. A round ends with a score and some stars, and nothing else comes out.
import * as debtDrag from '../../../arcade/debt-drag/game.js';
import {levels as debtDragLevels} from '../../../arcade/debt-drag/levels.js';
import * as unitPriceSlice from '../../../arcade/unit-price-slice/game.js';
import {levels as unitPriceSliceLevels} from '../../../arcade/unit-price-slice/levels.js';

const ALL=[{...debtDrag,levels:debtDragLevels},{...unitPriceSlice,levels:unitPriceSliceLevels}];
export const miniAt=place=>ALL.find(m=>m.info.place===place).info;
export const starsOf=id=>ALL.find(m=>m.info.id===id).levels[0].stars.length;

/** Plays one game on the whole screen. `closed` gets {score,stars}, or nothing if no round was finished. */
export const openMini=(id,options,closed)=>{const m=ALL.find(g=>g.info.id===id),el=document.createElement('div');
  el.id='mini';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',m.info.name);
  // Nothing behind the game can be tapped, focused or read out while it is open.
  const behind=[...document.body.children].filter(e=>!e.inert);for(const e of behind)e.inert=true;
  document.body.append(el);el.focus();
  const close=r=>{stop();el.remove();for(const e of behind)e.inert=false;closed(r)};
  const stop=m.start(el,{level:m.levels[0],...options,done:close,leave:()=>close()})};
