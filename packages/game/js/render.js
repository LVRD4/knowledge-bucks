// Draws simple 3D shapes with WebGL 2. No libraries.
const {sin,cos,PI,sqrt,abs,hypot}=Math;
export const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
if(!gl){document.getElementById('goal').textContent='This phone or browser cannot show 3D (WebGL 2).';throw Error('no webgl2')}
const FL=10,buf=new Float32Array(130000*FL);let bn=0;
let M=[1,0,0,0,0,1,0,0,0,0,1,0];
export const at=(x,y,z,ry,rx,fn)=>{const o=M,c=cos(ry),s=sin(ry),a=cos(rx),b=sin(rx),L=[c,s*b,s*a,x,0,a,-b,y,-s,c*b,c*a,z];M=[];
  for(let r=0;r<3;r++)for(let k=0;k<4;k++)M.push(o[r*4]*L[k]+o[r*4+1]*L[4+k]+o[r*4+2]*L[8+k]+(k===3?o[r*4+3]:0));fn();M=o};
/** Draws `fn` stretched or squashed around the current spot. */
export const grow=(x,y,z,fn)=>{const o=M;M=o.map((v,i)=>v*[x,y,z,1][i%4]);fn();M=o};
export const P=(x,y,z)=>[M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11]];
const cc={};
export const rgb=h=>cc[h]||(cc[h]=[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2));
let lit=0;export const glow=v=>{lit=v};
const put=(p,n,c)=>{buf[bn++]=p[0];buf[bn++]=p[1];buf[bn++]=p[2];buf[bn++]=n[0];buf[bn++]=n[1];buf[bn++]=n[2];buf[bn++]=c[0];buf[bn++]=c[1];buf[bn++]=c[2];buf[bn++]=lit};
export const tri=(a,b,c,col,o)=>{let u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;
  if(n[0]*(a[0]-o[0])+n[1]*(a[1]-o[1])+n[2]*(a[2]-o[2])<0)l=-l;n=n.map(q=>q/l);put(a,n,col);put(b,n,col);put(c,n,col)};
export const quad=(a,b,c,d,col,o)=>{tri(a,b,c,col,o);tri(a,c,d,col,o)};
export const box=(x,y,z,w,h,d,hex)=>{const c=rgb(hex),o=P(x,y+h/2,z),q=[];for(const j of[0,1])for(const[i,k]of[[-1,-1],[1,-1],[1,1],[-1,1]])q.push(P(x+i*w/2,y+j*h,z+k*d/2));
  quad(q[4],q[5],q[6],q[7],c,o);for(let i=0;i<4;i++)quad(q[i],q[(i+1)%4],q[4+(i+1)%4],q[4+i],c,o)};
export const cyl=(x,y,z,r0,r1,h,hex,n=10)=>{const c=rgb(hex),o=P(x,y+h/2,z),T=P(x,y+h,z);for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=P(x+cos(a)*r0,y,z+sin(a)*r0),B=P(x+cos(b)*r0,y,z+sin(b)*r0),C=P(x+cos(b)*r1,y+h,z+sin(b)*r1),D=P(x+cos(a)*r1,y+h,z+sin(a)*r1);quad(A,B,C,D,c,o);if(r1>.01)tri(T,C,D,c,o)}};
// The corners of a ball of size 1, worked out once for each kind. Plants and people are mostly balls, so this is what keeps a full garden smooth.
const balls={},unit=(lo,m,k)=>balls[lo+'|'+m+'|'+k]??=Array.from({length:(m+1)*(k+1)},(_,q)=>{const t=lo*PI/2+(1-lo)*PI/2*(q%(k+1))/k,f=Math.floor(q/(k+1))/m*2*PI;return[cos(t)*cos(f),sin(t),cos(t)*sin(f)]});
const spots=new Float32Array(6*400);
export const ball=(x,y,z,a,b,d,hex,lo=-1,m=9,k=6)=>{const c=rgb(hex),o=P(x,y,z),u=unit(lo,m,k);
  for(let i=0;i<u.length;i++){const p=u[i][0]*a,q=u[i][1]*b,r=u[i][2]*d,e=M[0]*p+M[1]*q+M[2]*r,f=M[4]*p+M[5]*q+M[6]*r,g=M[8]*p+M[9]*q+M[10]*r,l=sqrt(e*e+f*f+g*g)||1,s=i*6;spots[s]=o[0]+e;spots[s+1]=o[1]+f;spots[s+2]=o[2]+g;spots[s+3]=e/l;spots[s+4]=f/l;spots[s+5]=g/l}
  const v=n=>{for(let s=n*6,e=s+6;s<e;s++)buf[bn++]=spots[s];buf[bn++]=c[0];buf[bn++]=c[1];buf[bn++]=c[2];buf[bn++]=lit};
  for(let i=0;i<m;i++)for(let j=0;j<k;j++){const A=i*(k+1)+j,B=A+k+1;v(A);v(B);v(B+1);v(A);v(B+1);v(A+1)}};
export const gable=(x,y,z,w,h,d,hex)=>{const c=rgb(hex),o=P(x,y+h*.3,z),a=P(x-w/2,y,z-d/2),b=P(x+w/2,y,z-d/2),e=P(x+w/2,y,z+d/2),f=P(x-w/2,y,z+d/2),g=P(x-w/2,y+h,z),i=P(x+w/2,y+h,z);quad(a,b,i,g,c,o);quad(f,e,i,g,c,o);tri(a,f,g,c,o);tri(b,e,i,c,o)};
export const slab=(k,y0,y1,hex)=>{const c=rgb(hex),o=P(0,(y0+y1)/2,6.5),n=72,r=[];for(let i=0;i<n;i++){const t=i/n*2*PI,C=cos(t),Q=sin(t);r.push([Math.sign(C)*sqrt(abs(C))*(25+k),6.5+Math.sign(Q)*sqrt(abs(Q))*(23.5+k)])}
  for(let i=0;i<n;i++){const a=r[i],b=r[(i+1)%n];tri(P(0,y1,6.5),P(a[0],y1,a[1]),P(b[0],y1,b[1]),c,o);quad(P(a[0],y0,a[1]),P(b[0],y0,b[1]),P(b[0],y1,b[1]),P(a[0],y1,a[1]),c,o)}};

const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  ['p','n','c'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);return p};
const main=prog(`in vec3 p;in vec3 n;in vec4 c;uniform mat4 V,L;out vec3 N,C,W;out vec4 S;out float G;void main(){N=n;C=c.rgb;G=c.a;W=p;S=L*vec4(p+n*.05,1.);gl_Position=V*vec4(p,1.);}`,
`in vec3 N,C,W;in vec4 S;in float G;uniform sampler2DShadow D;uniform vec3 K;out vec4 o;void main(){vec3 n=normalize(N),q=S.xyz*.5+.5;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(D,vec3(q.xy+vec2(i,j)/2048.,q.z-.0015));s/=9.;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99)s=1.;
float d=max(dot(n,K),0.)*s;vec3 a=mix(vec3(.30,.30,.36),vec3(.46,.56,.70),n.y*.5+.5);vec3 c=C*(a+vec3(1.02,.93,.76)*d);c=mix(c,C*1.25,G);o=vec4(pow(c,vec3(.4545)),1.);}`);
const shad=prog('in vec3 p;uniform mat4 L;void main(){gl_Position=L*vec4(p,1.);}','void main(){}');
const U=(p,n)=>gl.getUniformLocation(p,n),uV=U(main,'V'),uL=U(main,'L'),uK=U(main,'K'),sL=U(shad,'L');
export const mesh=()=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);[[3,0],[3,12],[4,24]].forEach(([k,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,FL*4,o)});return{a,b,n:0}};
export const upload=(m,u)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,bn),u);m.n=bn/FL;bn=0};
const tex=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.enable(gl.DEPTH_TEST);
export const mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o};
export const look=(e,t)=>{let f=[e[0]-t[0],e[1]-t[1],e[2]-t[2]],l=hypot(...f);f=f.map(q=>q/l);let x=[f[2],0,-f[0]],m=hypot(...x)||1;x=x.map(q=>q/m);const y=[f[1]*x[2]-f[2]*x[1],f[2]*x[0]-f[0]*x[2],f[0]*x[1]-f[1]*x[0]],d=v=>-(v[0]*e[0]+v[1]*e[1]+v[2]*e[2]);
  return{m:[x[0],y[0],f[0],0,x[1],y[1],f[1],0,x[2],y[2],f[2],0,d(x),d(y),d(f),1],x,y,f}};
const K=(k=>k.map(q=>q/hypot(...k)))([-.55,1,.62]);
const LM=mul([1/36,0,0,0,0,1/36,0,0,0,0,-1/80,0,0,0,-.6,1],look([K[0]*50,K[1]*50,K[2]*50+6.5],[0,0,6.5]).m);

export const STILL=gl.STATIC_DRAW,LIVE=gl.DYNAMIC_DRAW;
/** Draws the meshes twice: once from the sun for shadows, once for the screen. */
export const draw=(meshes,view,w,h)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shad);gl.uniformMatrix4fv(sL,false,LM);for(const m of meshes){gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.66,.9,.95,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(main);gl.uniformMatrix4fv(uV,false,view);gl.uniformMatrix4fv(uL,false,LM);gl.uniform3fv(uK,K);for(const m of meshes){gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)}};
