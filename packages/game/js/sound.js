// Short sounds made in code, so there are no audio files to load.
let ctx,on=true;
const TUNES={coin:[[880,0,.07],[1320,.07,.14]],place:[[330,0,.06],[440,.05,.08]],card:[[520,0,.09],[660,.09,.09],[520,.18,.14]],win:[[523,0,.1],[659,.1,.1],[784,.2,.1],[1047,.3,.3]],month:[[392,0,.12],[523,.12,.2]],tick:[[620,0,.05]],no:[[220,0,.12]]};
export const setSound=v=>{on=v};
export const play=name=>{if(!on)return;try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();for(const[f,at,len]of TUNES[name]){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+len)}}catch{}};
