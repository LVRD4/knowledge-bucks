// The island: where things are, what blocks the way, and how everything looks.
import {at,P,rgb,tri,box,cyl,ball,gable,slab,glow,grow} from './render.js';
import {size} from '../../sim/src/index.ts';
import {content} from '../../content/src/index.ts';
const {sin,abs,PI}=Math;
export const HOME={x:-5,z:-13,w:10,d:8};
export const HOUSES=[{x:-17,c:'#ff7b72',f:'#a83f52',n:'Red house'},{x:-7,c:'#ffd24d',f:'#d9743a',n:'Yellow house'},{x:7,c:'#6db5ff',f:'#3a5fa8',n:'Blue house'},{x:17,c:'#c09bff',f:'#6b4bb0',n:'Purple house'}];
export const SPOTS={home:{n:'Home',x:0,z:-3.4,ly:3.4,lz:-9},depot:{n:'Parcel depot',x:15,z:-3.6,ly:6.4,lz:-9},store:{n:'Furniture store',x:-15,z:-3.6,ly:6.4,lz:-9},garden:{n:'Garden',x:-7.6,z:-4.4,ly:2.2,lz:-9},pier:{n:'Fishing pier',x:30,z:8,ly:2.6,lz:8},stand:{n:'Market stand',x:7.7,z:-3.3,ly:3.9,lz:-5.4},bank:{n:'Bank',x:-13,z:25.8,ly:6.6,lz:21},invest:{n:'Investment office',x:13,z:25.2,ly:7,lz:21}};
export const doorOf=i=>({x:HOUSES[i].x,z:11});
const TREES=[[-23,-5],[-22,3],[-12,3.6],[12,3.8],[22,4],[23,-6],[-8,-14.4],[8,-14.2],[-22,-13],[22,-13],[-12,16.6],[-2.6,16.8],[9,16.8],[20,16],[-21,15.5],[-22,22],[22,22],[-6,18.6],[6,18.6],[-5.5,28.4],[7,28.4],[16,27.9],[-15,28],[8.3,-10.4],[3,5.5],[-2.6,8.6]];
export const solids=[];// x0,z0,x1,z1,height
const solid=(cx,cz,w,d,h)=>solids.push([cx-w/2,cz-d/2,cx+w/2,cz+d/2,h]);
solid(-13,21.4,10,6.8,5);solid(13,21,9,6,6);solid(0,21,7.4,5.4,3);solid(7.7,-5.4,3.6,1.5,0);solid(15,-9,10,7,5);solid(-15,-9,10,7,5);HOUSES.forEach(h=>solid(h.x,7,6,5,4.5));TREES.forEach(t=>solid(t[0],t[1],.7,.7,0));
solid(12,-4.5,2.2,1.2,0);solid(0,-13.1,10.4,.2,1);solid(-5.1,-9,.2,8,1);solid(5.1,-9,.2,8,1);solid(-3.1,-4.9,4.2,.2,1);solid(3.1,-4.9,4.2,.2,1);
const onPier=(x,z)=>x>22&&x<31.6&&abs(z-8)<1.15;
const onLand=(x,z)=>onPier(x,z)||((abs(x)/25)**4+(abs(z-6.5)/23.5)**4)<.93;
export const hits=(x,z,r,placed)=>{if(!onLand(x,z))return true;
  for(const s of solids)if(x>s[0]-r&&x<s[2]+r&&z>s[1]-r&&z<s[3]+r)return true;
  for(const p of placed){if(content.items[p.item].flat)continue;const[w,d]=size(p,content),a=HOME.x+p.x,b=HOME.z+p.z;if(x>a+.12-r&&x<a+w-.12+r&&z>b+.12-r&&z<b+d-.12+r)return true}
  return false};


/* ---------- Art ---------- */
const tree=(x,z,i)=>at(x,0,z,i*1.7,0,()=>{const g=['#4fae58','#64bf5a','#3f9e68'][i%3],h=1.5+i%3*.25;cyl(0,0,0,.24,.17,h,'#8a5a3c',7);if(i%4===1){cyl(0,h-.4,0,1.35,.5,1.5,g,8);cyl(0,h+.8,0,1,.02,1.7,'#57b765',8)}else{ball(0,h+.8,0,1.35,1.2,1.3,g);ball(.8,h+.4,.4,.8,.7,.8,'#72c964')}});
const win=(x,y,z,w=1,h=1)=>{box(x,y-.08,z,w+.2,h+.16,.08,'#ffffff');glow(.25);box(x,y,z+.05,w,h,.06,'#8fd9f2');glow(0);box(x,y,z+.07,.06,h,.06,'#ffffff')};
const shop=(x,wall,trim,dark)=>at(x,0,-9,0,0,()=>{box(0,0,0,10,4,7,wall);box(0,4,0,10.4,.5,7.4,trim);box(0,4.5,-1,5,.7,3,dark);box(0,0,3.52,2.2,2.7,.1,dark);win(-3.3,.9,3.52,2.1,1.6);win(3.3,.9,3.52,2.1,1.6);for(let i=0;i<10;i++)at(-4.5+i,3.05,3.5,0,.42,()=>box(0,0,.75,1,.12,1.5,i%2?'#ffffff':trim))});
export const buildWorld=()=>{
  glow(.35);box(0,-1.6,0,400,.4,400,'#36b7cc');slab(3.4,-1.2,-1.12,'#64cfdc');slab(2.1,-1.12,-1.04,'#b6eef0');glow(0);
  slab(1.3,-1.1,-.35,'#f4dba0');slab(.1,-.5,0,'#86d16f');
  for(const[x,z,w,d]of[[0,0,46,3.4],[0,13.4,42,3.4],[0,6.7,3.4,10.4],[0,26.6,41.2,2.6],[-19.4,20.2,2.4,10.2],[19.4,20.2,2.4,10.2]]){box(x,-.2,z,w,.25,d,'#8f93ad')}
  for(let x=-21;x<22;x+=3)if(abs(x)>2){box(x,-.1,0,1.3,.17,.14,'#ffffff');if(abs(x)<20)box(x,-.1,13.4,1.3,.17,.14,'#ffffff')}
  for(const x of[-15,0,15])box(x,-.2,-3.4,2.4,.24,3.6,'#f3d9ac');HOUSES.forEach(h=>box(h.x,-.2,10.8,1.7,.24,2.6,'#f3d9ac'));
  shop(15,'#ffb25e','#f0662f','#7d3a2a');shop(-15,'#f7a8c4','#c9417c','#6b2450');
  at(15,0,-9,0,0,()=>{box(-3.4,0,4.6,1,.9,1,'#d59a5b');box(-2.5,0,4.5,.7,.6,.7,'#c98a4a');box(-3.3,.9,4.6,.7,.6,.7,'#e0ab6e')});
  at(-15,5.2,-9.6,0,0,()=>{box(0,0,0,2.6,.5,1,'#ffffff');box(0,.5,-.4,2.6,.7,.3,'#ffffff');box(-1.3,.2,0,.3,.7,1,'#ffffff');box(1.3,.2,0,.3,.7,1,'#ffffff')});
  at(15,5.2,-9.6,0,0,()=>{box(0,0,0,1.7,1.5,1.7,'#e0ab6e');box(0,.02,0,.4,1.52,1.74,'#fff2d8')});
  HOUSES.forEach((h,i)=>at(h.x,0,7,0,0,()=>{box(0,0,0,6,2.9,5,h.c);gable(0,2.9,0,6.8,2,5.8,h.f);box(1.8,3.4,-1,.7,1.7,.7,'#e8e0d8');box(0,0,2.52,1.2,2,.1,h.f);ball(.4,1,2.6,.08,.08,.08,'#ffe9a8');win(-1.9,1,2.52,1.1,1.1);win(1.9,1,2.52,1.1,1.1);for(const s of[-2,2])for(let k=0;k<3;k++)ball(s-.5+k*.5,.25,3,.33,.3,.3,k%2?'#ff8fa8':'#4fae58',-1,7,4)}));
  // Fishing pier
  for(let i=0;i<19;i++)box(22.6+i*.52,-.12,8,.47,.17,2.6,i%2?'#c98f58':'#bb8049');for(let i=0;i<4;i++)for(const s of[-1.25,1.25]){cyl(25.2+i*2.2,-1.5,8+s,.13,.13,2.1,'#7f4d2c',7);ball(25.2+i*2.2,.62,8+s,.17,.12,.17,'#ffffff',-1,7,4)}
  box(29.4,.05,7.1,.5,.45,.5,'#58a6e8');box(29.4,.45,7.1,.42,.08,.42,'#2d6f94');
  // Garden path and fence, market stand
  box(-7.6,-.2,-9,4.4,.23,8.2,'#a9dd84');for(const[x,z,w,d]of[[-7.6,-13.1,4.6,.1],[-9.9,-9,.1,8.2]]){box(x,.55,z,w,.1,d,'#ffffff');box(x,.25,z,w,.1,d,'#ffffff')}for(let i=0;i<5;i++){box(-9.9,0,-13.1+i*2.05,.16,.8,.16,'#ffffff')}for(const x of[-8.4,-6.9,-5.4])box(x,0,-13.1,.16,.8,.16,'#ffffff');
  box(7.7,-.2,-3.5,4,.24,2.4,'#f3d9ac');at(7.7,0,-5.4,0,0,()=>{box(0,0,0,3.4,.9,1.2,'#b9794a');box(0,.9,0,3.6,.1,1.4,'#d59a5b');for(const x of[-1.65,1.65])box(x,0,-.55,.12,2.7,.12,'#a4683d');for(const x of[-1.65,1.65])box(x,.9,.55,.1,1.5,.1,'#a4683d');for(let i=0;i<7;i++)at(-1.62+i*.54,2.55,0,0,.2,()=>box(0,0,0,.54,.1,1.9,i%2?'#ffffff':'#4fae58'))});
  // Bank: pale stone with columns
  at(-13,0,21,0,0,()=>{box(0,0,0,10,4,6,'#e9eef2');box(0,4,0,10.6,.5,6.8,'#2f6f8f');gable(0,4.5,1.4,7,1.4,4,'#3d8fb3');for(const x of[-3.6,-2.1,2.1,3.6])cyl(x,0,3.45,.3,.26,4,'#ffffff',10);box(0,0,3.02,1.8,2.7,.1,'#2f6f8f');box(0,0,3.9,8.6,.18,1.6,'#d3dde3');glow(.5);cyl(0,4.75,3.42,.001,.001,.01,'#ffd24d');at(0,5.05,3.45,0,PI/2,()=>cyl(0,0,0,.42,.42,.08,'#ffd24d',16));glow(0);win(-4.4,1.2,3.02,.8,1.4);win(4.4,1.2,3.02,.8,1.4)});
  // Investment office: glass front with a rising and falling bar sign
  at(13,0,21,0,0,()=>{box(0,0,0,9,5,6,'#5a56b8');box(0,5,0,9.4,.4,6.4,'#3c398c');glow(.25);box(-2.6,.5,3.02,2.9,3.8,.08,'#9fdcf5');box(2.6,.5,3.02,2.9,3.8,.08,'#9fdcf5');glow(0);for(const s of[-2.6,2.6]){box(s,.5,3.05,.08,3.8,.08,'#ffffff');box(s,2.3,3.05,2.9,.08,.08,'#ffffff')}box(0,0,3.02,1.5,2.7,.1,'#3c398c');glow(.5);[[-1.2,.7],[-.6,1.2],[0,.9],[.6,1.6],[1.2,1.3]].forEach(([x,h],i)=>box(x,5.4,2.4,.4,h,.4,i===2||i===4?'#ff8f7a':'#7fe0a6'));glow(0)});
  box(-13,-.2,24.8,2.4,.24,2.4,'#f3d9ac');box(13,-.2,24.8,2.4,.24,2.4,'#f3d9ac');
  // Home, open at the top so both views can see in
  box(0,-.2,-9,10.4,.25,8.4,'#e2ad74');for(let i=0;i<10;i++)for(let j=0;j<8;j++)if((i+j)%2)box(-4.5+i,-.1,-12.5+j,1,.16,1,'#d99f63');
  const wl='#fff4e4',tp='#3d8f8a',wall=(x,z,w,d)=>{box(x,0,z,w,1,d,wl);box(x,1,z,w+.08,.12,d+.08,tp)};
  wall(0,-13.1,10.4,.2);wall(-5.1,-9,.2,8);wall(5.1,-9,.2,8);wall(-3.1,-4.9,4.2,.2);wall(3.1,-4.9,4.2,.2);
  TREES.forEach((t,i)=>tree(t[0],t[1],i));
  for(const[x,z]of[[-10,-2.3],[10,-2.3],[-12,11.2],[12,11.2]]){cyl(x,0,z,.09,.07,3,'#3b4a5c',6);glow(.8);ball(x,3.1,z,.28,.28,.28,'#fff0b0',-1,7,5);glow(0)}
  at(35,-1.1,21,.5,0,()=>{ball(0,.5,0,1.3,-.6,3,'#e2554a',0);box(0,.4,0,.16,5,.16,'#8a5a3c');const c=rgb('#ffffff'),o=P(-1,2,0);tri(P(0,1.1,.2),P(0,5.2,.2),P(0,1.1,2.8),c,o);tri(P(0,1.1,-.2),P(0,4.4,-.2),P(0,1.1,-2),c,o)});
};
export const BEDS=[[-8.75,-6.3],[-6.5,-6.3],[-8.75,-8.9],[-6.5,-8.9],[-8.75,-11.5],[-6.5,-11.5]];
const fruit={
  lettuce:g=>{ball(0,.1,0,.26*g,.2*g,.26*g,'#8edb5e',-.3,8,4);if(g>.8)ball(0,.2,0,.15,.14,.15,'#b9ee8a',-.3,7,4)},
  tomato:g=>{cyl(0,0,0,.03,.02,.8*g,'#5a9a45',5);ball(0,.5*g,0,.22*g,.32*g,.22*g,'#4fae58',-1,7,4);if(g>.8)for(const[x,y,z]of[[.18,.35,.12],[-.16,.55,.14],[.05,.7,.2]])ball(x,y,z,.09,.09,.09,'#ff4f3d',-1,7,4)},
  berry:g=>{ball(0,.08,0,.28*g,.17*g,.28*g,'#3f9e68',-.3,8,4);if(g>.8)for(const[x,z]of[[.18,.16],[-.17,.18],[0,.27]])ball(x,.12,z,.08,.1,.08,'#ff3b5c',-1,7,4)},
  pumpkin:g=>{ball(0,.06,0,.34*g,.1,.34*g,'#4fae58',-.3,8,4);if(g>.8){ball(0,.24,0,.33,.25,.33,'#ff8a2b',-1,10,5);cyl(0,.46,0,.05,.03,.13,'#5a7a35',5)}}};
/** Where each plant in a bed stands. */
export const plantSpots=(i,bed)=>{const[x,z]=BEDS[i],big=bed.crop==='pumpkin',out=[];for(const dx of big?[-.4,.4]:[-.5,0,.5])for(const dz of big?[-.5,.5]:[-.65,0,.65])if(!(bed.hurt&&(dx>0||(!big&&dx===0&&dz>0))))out.push([x+dx,.18,z+dz,dx*3]);return out};
export const drawCrop=id=>fruit[id](1);
/** `pop` is how far the plants have come up, 0 to 1. `sway` is the time in seconds, or 0 to keep them still. */
export const drawBed=(i,bed,months,{pop=1,sway=0,y=0,squash=1}={})=>{const[x,z]=BEDS[i];at(0,y,0,0,0,()=>grow(1,squash,1,()=>{box(x,-.05,z,1.9,.2,2.2,'#a4683d');box(x,.02,z,1.7,.16,2,'#6b4327')}));if(!bed||pop<=0)return;
  const g=bed.left?.35+.4*(1-bed.left/months):1,size=bed.left?.05:.13;plantSpots(i,bed).forEach(([px,py,pz,turn],k)=>at(px,py,pz,turn,sway?sin(sway*(bed.left?1.8:4)+k*1.3)*size:0,()=>grow(pop,pop,pop,()=>fruit[bed.crop](g))))};
/** Crates of whatever is in stock, on the market stand. */
export const drawStock=ids=>ids.forEach((id,i)=>at(7.7-1.2+i*.8,1,-5.2,0,0,()=>{box(0,0,0,.7,.22,.8,'#d59a5b');const c={lettuce:'#8edb5e',tomato:'#ff4f3d',berry:'#ff3b5c',pumpkin:'#ff8a2b'}[id];for(const x of[-.18,.18])for(const z of[-.2,.2])ball(x,.26,z,.18,.16,.18,c,-1,7,4)}));
/** The town plot. Taxes pay for what gets built here. */
export const drawTown=what=>at(0,0,21,0,0,()=>{
  if(what==='library'){box(0,0,0,7,3.4,5,'#f1c27a');box(0,3.4,0,7.5,.4,5.5,'#b5563c');box(0,0,2.52,1.4,2.3,.1,'#8a3f2c');for(const x of[-2.2,2.2])win(x,1,2.52,1.5,1.5);[['#ff6f61',.5],['#58a6e8',.4],['#ffd24d',.45]].forEach(([c,h],i)=>box(0,3.8+i*.46,0,2.6-i*.3,.42,1.6,c))}
  else if(what==='clinic'){box(0,0,0,7,3.4,5,'#ffffff');box(0,3.4,0,7.4,.4,5.4,'#36a18b');box(0,0,2.52,1.6,2.3,.1,'#36a18b');for(const x of[-2.3,2.3])win(x,1,2.52,1.4,1.4);glow(.4);box(0,4,1.8,.5,1.5,.3,'#ff5a4e');box(0,4.5,1.8,1.5,.5,.3,'#ff5a4e');glow(0)}
  else if(what==='park'){box(0,-.2,0,7.2,.25,5.2,'#f4dba0');for(const x of[-3,-.8])for(const z of[-1.2,1.2])at(x,0,z,0,z>0?-.35:.35,()=>cyl(0,0,0,.08,.08,2.6,'#ff5a4e',6));box(-1.9,2.35,0,2.5,.12,.12,'#ff5a4e');for(const x of[-2.4,-1.4]){box(x-.2,.7,0,.04,1.65,.04,'#46536c');box(x+.2,.7,0,.04,1.65,.04,'#46536c');box(x,.65,0,.5,.07,.3,'#ffd24d')}box(1.4,0,-1.6,1,1.7,1,'#58a6e8');at(1.4,1.62,-1,0,.62,()=>box(0,0,1.3,.8,.08,2.8,'#ffd24d'));ball(2.9,.35,1.7,.35,.35,.35,'#ff6f9f')}
  else{box(0,-.2,0,7.2,.25,5.2,'#c79b6b');for(const x of[-3.4,-1.7,1.7,3.4])box(x,0,2.6,.14,.8,.14,'#ffffff');for(const s of[-2.55,2.55])box(s,.5,2.6,1.8,.12,.08,'#ffffff');box(0,0,1.6,.14,1.2,.14,'#8a5a3c');box(0,1.1,1.6,2.4,1,.12,'#fff4e4')}});
export const furn={
  bed:()=>{box(0,0,0,1.8,.4,2.8,'#b9794a');box(0,.4,.05,1.7,.3,2.6,'#ffffff');box(0,.45,.5,1.76,.32,1.8,'#58a6e8');box(0,.7,-1,1.2,.18,.5,'#fff4d6');box(0,0,-1.4,1.8,1.1,.14,'#a4683d')},
  desk:()=>{box(0,.72,0,1.86,.09,.86,'#2d3648');for(const x of[-.82,.82])box(x,0,0,.1,.72,.75,'#2d3648');box(0,.95,-.2,1.15,.66,.07,'#18202e');glow(.9);box(0,.99,-.155,1.06,.57,.03,'#58e0d0');box(-.2,1.12,-.13,.3,.3,.02,'#ffd24d');glow(0);box(0,.8,-.2,.12,.2,.1,'#18202e');box(0,.81,.17,.7,.04,.22,'#ff6f61');box(.75,.81,0,.2,.45,.5,'#46536c')},
  bean:()=>{ball(0,.3,0,.46,.34,.46,'#ff7f50');ball(0,.55,-.18,.36,.32,.26,'#ff9468')},
  rug:()=>{box(0,.055,0,2.9,.03,1.9,'#7a5ad6');box(0,.06,0,2.5,.035,1.5,'#ffd8ea');box(0,.065,0,1.6,.04,.8,'#7a5ad6')},
  sofa:()=>{box(0,.1,0,1.9,.35,.85,'#36a18b');box(0,.4,-.3,1.9,.5,.25,'#2d8d79');box(-.85,.1,0,.2,.6,.85,'#2d8d79');box(.85,.1,0,.2,.6,.85,'#2d8d79');box(.4,.45,-.1,.4,.35,.15,'#ffd24d')},
  shelf:()=>{box(0,0,-.15,1.8,1.7,.5,'#b9794a');for(let j=0;j<3;j++){box(0,.12+j*.54,.04,1.64,.42,.2,'#7f4d2c');for(let i=0;i<8;i++)box(-.7+i*.2,.12+j*.54,.08,.15,.28+(i*7+j)%4*.03,.2,['#ff6f61','#ffd24d','#58a6e8','#72c964'][(i+j)%4])}},
  lamp:()=>{cyl(0,0,0,.25,.22,.08,'#3b4a5c');cyl(0,0,0,.04,.04,1.4,'#3b4a5c',6);glow(.7);cyl(0,1.25,0,.36,.22,.42,'#ffe7a0');glow(0)},
  plant:()=>{cyl(0,0,0,.2,.28,.42,'#e2704a');ball(0,.8,0,.34,.45,.34,'#4fae58');ball(.2,.65,.12,.22,.3,.22,'#72c964')}};
/** The electric cart: parked at the depot, or rolling behind you with a parcel. */
export const drawCart=(x,z,a,roll,loaded)=>at(x,.05,z,a,0,()=>{box(0,.32,0,.95,.14,1.25,'#36a18b');for(const s of[-1,1])box(s*.45,.46,0,.06,.26,1.25,'#2d8d79');box(0,.46,-.6,.9,.26,.06,'#2d8d79');
  for(const s of[-1,1])for(const w of[-.42,.42])at(s*.52,.24,w,0,roll,()=>{ball(0,0,0,.09,.24,.24,'#2d3648',-1,9,5);box(s*.06,-.05,0,.06,.1,.3,'#c3d0d8')});
  at(0,.42,.6,0,.5,()=>{box(0,0,0,.07,.9,.07,'#46536c');box(0,.88,0,.5,.07,.07,'#46536c')});glow(.9);box(0,.36,.64,.5,.08,.04,'#ffd24d');glow(0);
  if(loaded){box(0,.46,-.08,.7,.6,.7,'#e0ab6e');box(0,.46,-.08,.16,.61,.72,'#fff2d8')}});
export const parcelBox=()=>{box(0,0,0,.6,.5,.5,'#e0ab6e');box(0,0,0,.13,.51,.52,'#fff2d8')};
/** A person. `p` is how the body is held: see `pose` in life.js. Angles lean forward when positive, and arms rise when negative. */
export const person=(x,z,a,ph,mv,c,parcel,p={})=>{const{hop=0,lean=0,kneel=0,nod=0,turn=0,talk=0,breath=0,blink=false}=p,w=mv?sin(ph)*.7:0;at(x,.05+(mv?abs(sin(ph))*.07:0)+hop-kneel*.24,z,a,0,()=>{
  for(const s of[-1,1])at(s*.15,.55,0,0,s*w*(1-kneel)+kneel*(s>0?-1.1:.9),()=>grow(1,1-kneel*.35,1,()=>{cyl(0,-.5,0,.1,.12,.5,c.leg,7);box(0,-.55,.06,.2,.13,.36,c.shoe)}));
  at(0,.55+breath,0,0,lean+(mv?.07:0),()=>{
    for(const s of[-1,1]){const arm=s<0?p.left:p.right;at(s*.36,.53,0,s<0?p.leftTurn||0:p.rightTurn||0,parcel?-1.35:arm||-s*w*.8,()=>{cyl(0,-.45,0,.075,.09,.45,c.top,7);ball(0,-.5,0,.1,.1,.1,c.skin,-1,7,5)})}
    cyl(0,-.05,0,.29,.24,.66,c.top,10);ball(0,.61,0,.24,.1,.2,c.top);
    at(0,.65,0,turn,nod,()=>{ball(0,.3,0,.33,.34,.32,c.skin);ball(0,.36,-.04,.36,.36,.35,c.hair,.12);if(c.puff)for(const s of[-1,1])ball(s*.3,.6,-.06,.19,.19,.19,c.hair,-1,7,5);
      for(const s of[-1,1])ball(s*.12,.3,.29,.05,blink?.012:.07,.04,'#1c2430',-1,7,5);ball(0,.18-talk*.02,.31,.07-talk*.015,.025+talk*.05,.03,talk>.3?'#7d2430':'#b4493f',-1,7,4)});
    if(parcel)at(0,.4+(mv?abs(sin(ph))*.04:0),.55,0,0,parcelBox);else if(c.bag)box(0,.07,-.3,.4,.5,.2,c.bag)})})};
/** A house door that opens. `open` goes from 0 to 1. */
export const drawDoor=(i,open)=>{const h=HOUSES[i];box(h.x,.02,9.6,1.12,1.94,.05,'#33242a');at(h.x-.6,0,9.65,-open*1.9,0,()=>{box(.6,0,0,1.2,2,.07,h.f);ball(1,1,.07,.08,.08,.08,'#ffe9a8')})};
export const drawFish=hex=>{ball(0,0,0,.34,.16,.1,hex,-1,8,5);for(const s of[-1,1])ball(-.4,s*.09,0,.12,.09,.04,hex,-1,6,4);ball(.22,.05,.08,.035,.035,.03,'#17324a',-1,5,4)};
export const drawBoot=()=>{box(0,-.1,0,.22,.4,.22,'#5a4632');box(.12,-.2,0,.46,.17,.24,'#5a4632');box(.12,-.24,0,.5,.06,.26,'#2d2320')};
export const drawRod=()=>at(0,0,0,0,.75,()=>{cyl(0,0,0,.03,.012,2.1,'#8a5a3c',5);cyl(0,.1,0,.05,.05,.25,'#2d3648',6)});

Object.assign(furn,{
  keys:()=>{for(const x of[-.75,.75])box(x,0,0,.1,.75,.5,'#2d3648');box(0,.75,0,1.8,.14,.6,'#3b4a66');box(0,.89,.1,1.66,.04,.34,'#ffffff');for(let i=0;i<11;i++)if(i%7!==2&&i%7!==6)box(-.72+i*.145,.92,.02,.07,.04,.18,'#1c2430');glow(.8);box(.6,.89,-.18,.3,.05,.08,'#58e0d0');glow(0)},
  speaker:()=>{box(0,0,0,.7,1.25,.6,'#2d3648');at(0,.4,.3,0,PI/2,()=>cyl(0,0,0,.25,.2,.05,'#ff6f61',14));at(0,.92,.3,0,PI/2,()=>cyl(0,0,0,.15,.12,.05,'#ffd24d',12))},
  tank:()=>{box(0,0,0,1.8,.6,.8,'#7f4d2c');glow(.5);box(0,.6,0,1.7,.75,.7,'#6fd3ee');glow(0);box(0,.6,0,1.74,.1,.74,'#f4dba0');box(0,1.35,0,1.8,.08,.8,'#7f4d2c');for(const[x,y,c]of[[-.4,1,'#ff7f50'],[.3,.85,'#ffd24d'],[.55,1.12,'#ff6f9f']]){ball(x,y,.36,.13,.08,.05,c,-1,7,4);tri(P(x-.1,y,.37),P(x-.24,y+.08,.37),P(x-.24,y-.08,.37),rgb(c),P(x,y,0))}},
  table:()=>{cyl(0,0,0,.4,.3,.1,'#a4683d',12);cyl(0,.1,0,.09,.09,.6,'#a4683d',8);cyl(0,.7,0,.9,.9,.1,'#d59a5b',16);cyl(0,.8,0,.14,.2,.22,'#58a6e8',9);ball(0,1.1,0,.2,.18,.2,'#ff8fa8',-1,7,5)},
  hats:()=>{cyl(0,0,0,.32,.28,.08,'#7f4d2c');cyl(0,0,0,.05,.05,1.6,'#a4683d',6);for(const[y,a,c]of[[.75,0,'#ff5a4e'],[1.1,2.1,'#58a6e8'],[1.4,4.2,'#ffd24d']])at(0,y,0,a,0,()=>{box(0,0,.16,.05,.05,.3,'#a4683d');cyl(0,.02,.3,.26,.26,.04,c,10);ball(0,.05,.3,.16,.17,.16,c,0,8,4)})},
  bench:()=>{for(const x of[-.75,.75]){box(x,0,0,.12,.45,.6,'#46536c');box(x,.4,-.3,.12,.6,.1,'#46536c')}for(const z of[-.2,.02,.24])box(0,.45,z,1.8,.07,.18,'#7ccf6b');for(const y of[.65,.87])box(0,y,-.28,1.8,.15,.06,'#7ccf6b');box(.55,.52,0,.4,.3,.14,'#ff8fa8')},
  clock:()=>{box(0,0,0,.6,.3,.45,'#6b3f24');box(0,.3,0,.46,.95,.36,'#8a5433');box(0,1.2,0,.62,.6,.44,'#6b3f24');at(0,1.5,.23,0,PI/2,()=>cyl(0,0,0,.21,.21,.03,'#fff4e4',14));box(0,1.5,.27,.03,.15,.02,'#17324a');box(.05,1.49,.27,.11,.03,.02,'#17324a');glow(.4);box(0,.45,.19,.26,.6,.02,'#ffe7a0');glow(0);gable(0,1.8,0,.7,.22,.48,'#8a5433')},
  trophy:()=>{box(0,0,0,.7,.5,.6,'#6b3f24');box(0,.5,0,.8,.08,.7,'#8a5433');cyl(0,.58,0,.05,.05,.4,'#8a5433',6);glow(.35);ball(0,1.1,0,.34,.2,.14,'#ffc53d');tri(P(-.28,1.1,0),P(-.6,1.32,0),P(-.6,.88,0),rgb('#ffb01f'),P(0,1.1,-.5));tri(P(-.05,1.26,0),P(.15,1.26,0),P(-.08,1.48,0),rgb('#ffb01f'),P(0,1.1,-.5));ball(.2,1.15,.11,.04,.04,.03,'#17324a',-1,7,4);glow(0)},
  sign:()=>{box(0,0,0,.7,.08,.4,'#2d3648');box(0,.08,0,.08,.5,.08,'#2d3648');box(0,.55,0,.9,.7,.08,'#22304a');glow(1);for(const[x,y,w,h]of[[-.2,.68,.07,.45],[0,.87,.3,.07],[.13,.68,.07,.2],[.13,.94,.07,.2]])box(x,y,.05,w,h,.03,'#ff6fc0');glow(0)}
});
