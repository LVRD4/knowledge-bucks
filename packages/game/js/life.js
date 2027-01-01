// Brings the island to life: how people move their bodies, things that fly from one place to another, and little puffs.
// All of it is only a picture. The rules have already run by the time anything here plays.
import {at,ball,box,cyl,glow,grow} from './render.js';
const {sin,abs,min,max,PI,random}=Math;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/** Real seconds, so a slow phone shows fewer pictures but never a longer wait. */
export const clock=()=>performance.now()/1000;
const smooth=k=>{k=max(0,min(1,k));return k*k*(3-2*k)};

/* ---------- Bodies ---------- */
// `up` rises at the start of a move and falls at its end. `t` is seconds since it began, `k` goes from 0 to 1.
const MOVES={
  wave:(k,t,up)=>({right:-2.7*up,rightTurn:sin(t*13)*.5*up,nod:-.08*up}),
  joy:(k,t,up)=>({hop:abs(sin(k*PI*2))*.3,left:-2.8*up,right:-2.8*up,nod:-.15*up}),
  dig:(k,t,up)=>({kneel:up,lean:.42*up,left:(-1.1-.5*sin(t*14))*up,right:(-1.1+.5*sin(t*14))*up,nod:.25*up}),
  give:(k,t,up)=>({left:-1.5*up,right:-1.5*up,lean:.12*up}),
  lift:(k,t,up)=>({left:-2.75*up,right:-2.75*up,nod:-.2*up,hop:max(0,sin(t*9))*.07*up}),
  talk:(k,t,up)=>({talk:abs(sin(t*10))*up,turn:sin(t*2.3)*.1*up,nod:sin(t*5)*.05*up,right:(-.55+sin(t*4)*.35)*up}),
  sad:(k,t,up)=>({lean:.2*up,nod:.45*up}),
};
const moves={};
/** Makes someone do a move for `secs`, starting after `wait` seconds. `who` is 'me' or a neighbor's id. */
export const move=(who,kind,secs,wait=0)=>{if(!calm)(moves[who]??=[]).push({kind,t0:clock()+wait,secs})};
/** How a body is held right now: breathing and blinking, plus any move that is playing. */
export const pose=(who,seed=0)=>{if(calm)return{};const now=clock(),list=moves[who]=(moves[who]||[]).filter(m=>now<m.t0+m.secs),m=list.findLast(q=>now>=q.t0);
  const idle={breath:sin(now*2.1+seed)*.014,blink:(now+seed*1.7)%3.9<.13};if(!m)return idle;
  const t=now-m.t0,k=t/m.secs;return{...idle,...MOVES[m.kind](k,t,smooth(min(t,m.secs-t)*6))}};

/* ---------- Things that fly from one place to another ---------- */
const flying=[];
/** Throws `draw` from `from` to `to`, `high` above a straight line. It waits at `from` first. `land` runs when it arrives. */
export const toss=({from,to,secs=.55,wait=0,high=1.1,spin=0,size=1,draw,land})=>{if(calm)return land?.();flying.push({from,to,secs,t0:clock()+wait,high,spin,size,draw,land})};

/* ---------- Puffs ---------- */
const bits=[];
/** A small burst of bits at a spot. `up` is how hard they jump and `fall` is how fast they come down. */
export const puff=(x,y,z,n,colors,{shape='dot',size=.09,wide=1.4,up=2,fall=6,secs=.7}={})=>{if(calm)return;for(let i=0;i<n&&bits.length<90;i++){const a=(i+random())/n*2*PI,v=wide*(.4+random()*.6);
  bits.push({x,y,z,vx:sin(a)*v,vz:sin(a+PI/2)*v,vy:up*(.6+random()*.5),fall,left:secs*(.7+random()*.4),all:secs,size:size*(.7+random()*.6),shape,hex:colors[i%colors.length],a})}};
export const hearts=(x,y,z,n)=>puff(x,y,z,n,['#ff5a7a'],{shape:'heart',size:.13,wide:.6,up:1.5,fall:.6,secs:1.3});
export const dust=(x,z,n=6)=>puff(x,.12,z,n,['#efe3c8','#ddd3c0'],{size:.065,wide:1.2,up:.7,fall:1.6,secs:.4});
export const soil=(x,z)=>puff(x,.25,z,7,['#6b4327','#8a5a3c'],{shape:'chip',size:.07,wide:1.1,up:2.4,fall:8,secs:.6});
export const splash=(x,z,n=12)=>puff(x,-.9,z,n,['#ffffff','#9fe6f2'],{size:.12,wide:1.6,up:4.2,fall:10,secs:.8});

export const stepLife=dt=>{for(let i=bits.length;i--;){const b=bits[i];b.left-=dt;if(b.left<=0){bits.splice(i,1);continue}b.vy-=b.fall*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
  const now=clock();for(let i=flying.length;i--;){const f=flying[i];if(now>=f.t0+f.secs){flying.splice(i,1);f.land?.()}}};
export const drawLife=turn=>{const now=clock();
  for(const f of flying){const k=max(0,min(1,(now-f.t0)/f.secs)),a=f.from,b=typeof f.to==='function'?f.to():f.to;at(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+sin(k*PI)*f.high,a[2]+(b[2]-a[2])*k,k*f.spin,0,()=>{const s=1+(f.size-1)*k;grow(s,s,s,f.draw)})}
  for(const b of bits){const s=b.size*min(1,b.left/b.all*2);glow(.35);at(b.x,b.y,b.z,b.shape==='heart'?turn:b.a,0,()=>{
    if(b.shape==='heart'){for(const q of[-1,1])ball(q*s*.5,s*.4,0,s*.6,s*.6,s*.4,b.hex,-1,6,4);cyl(0,-s*.9,0,.001,s*.95,s*1.2,b.hex,6)}
    else if(b.shape==='chip')box(0,0,0,s*1.6,s*.8,s*1.6,b.hex);else ball(0,0,0,s,s,s,b.hex,-1,5,3)});glow(0)}};
/** A springy 0 to 1, for things that pop up. It goes a little past 1 and settles. */
export const spring=t=>calm||t>.6?1:t<=0?0:1+sin(t/.6*PI*2.4)*.35*(1-t/.6)-(1-t/.6)**3;
/** A thing dropping onto the floor: how high it still is, and how squashed it looks. */
export const fall=t=>{if(calm||t>.6||t<0)return{y:0,s:1};if(t<.22)return{y:1.3*(1-(t/.22)**2),s:1};const k=(t-.22)/.38;return{y:0,s:1-sin(k*PI*2)*.22*(1-k)}};
