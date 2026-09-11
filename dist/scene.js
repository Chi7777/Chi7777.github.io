'use strict';
(() => {
const room=document.querySelector('#room'), canvas=document.querySelector('#scene'), still=document.querySelector('#still');
const fx=document.querySelector('#sparkles'), ctx=fx.getContext('2d');
const hint=document.querySelector('#hint'), pauseButton=document.querySelector('#pause'), status=document.querySelector('#status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches, pan=.45, view={w:1,h:1,scale:1,ox:0,oy:0}, time=0,last=0,frame=0,down=null,dragging=false;
let catBoost=0,moonBoost=0,gust=0,particles=[],ripples=[];
const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});
let program,texture,locations={},ready=false;
const vertex=`attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const fragment=`precision highp float;
varying vec2 uv;uniform sampler2D art;uniform vec2 screen;uniform vec2 offset;uniform float scale;uniform float clock;uniform float motion;uniform float cats;uniform float moon;uniform float wind;uniform vec4 rings[6];
float ell(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return pow(max(0.,1.-dot(d,d)),2.);}
void main(){
vec2 p=(vec2(uv.x,1.-uv.y)*screen-offset)/scale;
vec2 q=p;float t=clock;
float l=ell(p,vec2(782.,60.),vec2(158.,170.));float r=ell(p,vec2(1420.,60.),vec2(200.,220.));
q.x-=motion*((l*4.4*sin(t*.85)+r*5.*sin(t*.85+.5))*(1.+wind));
q.y-=motion*(l*1.6*sin(t*.85+.8)+r*1.4*sin(t*.85+1.1));
float lake=smoothstep(815.,845.,p.x)*(1.-smoothstep(1410.,1470.,p.x))*smoothstep(455.,474.,p.y)*(1.-smoothstep(529.,550.,p.y));
q.x-=lake*motion*(2.6*sin((p.y-455.)/11.-t*1.4)+1.2*sin((p.y-455.)/6.+t*.7));
q.y-=lake*motion*.96*sin(p.x/39.-t*1.4);
float orange=ell(p,vec2(115.,527.),vec2(75.,110.));float calico=ell(p,vec2(493.,788.),vec2(105.,36.));
q.x-=orange*(8.+cats*15.)*sin(t*1.05)*motion+calico*1.8*sin(t+.5)*motion;
q.y-=orange*1.3*(cos(t*1.05)-1.)*motion+calico*(1.4+cats*5.)*sin(t)*motion;
q=floor(q/2.)*2.+1.;vec3 color=texture2D(art,q/vec2(1536.,1024.)).rgb;
for(int i=0;i<6;i++){vec4 ring=rings[i];float age=clock-ring.z;vec2 d=(p-ring.xy)/vec2(1.,.27);float dist=length(d);float radius=age*65.;float line=1.-smoothstep(1.,4.,abs(dist-radius));float echo=1.-smoothstep(1.,3.,abs(dist-radius*.64));float fade=max(0.,1.-age/2.6)*step(0.,age)*ring.w;color+=vec3(.25,.29,.22)*(line+echo*.4)*fade*lake;}
float glow=ell(p,vec2(1111.,180.),vec2(193.,182.));color+=vec3(.2,.16,.07)*glow*moon;
gl_FragColor=vec4(color,1.);
}`;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function setup(){if(!gl)return;try{
program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
for(const name of ['screen','offset','scale','clock','motion','cats','moon','wind','rings[0]'])locations[name]=gl.getUniformLocation(program,name);
texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,still);ready=true;
}catch(e){console.warn('Animation unavailable; showing original artwork.',e);canvas.hidden=true;status.textContent='目前顯示靜態畫面，仍可拖曳漫遊。';}}
function resize(){view.w=innerWidth;view.h=innerHeight;view.scale=Math.max(view.w/1536,view.h/1024);view.ox=(view.w-1536*view.scale)*pan;view.oy=(view.h-1024*view.scale)*.5;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(view.w*dpr);canvas.height=Math.round(view.h*dpr);fx.width=Math.round(view.w/2);fx.height=Math.round(view.h/2);if(gl)gl.viewport(0,0,canvas.width,canvas.height);fallback();render();}
function fallback(){still.style.objectPosition=`${pan*100}% 50%`;}
function render(){if(ready){gl.useProgram(program);gl.uniform2f(locations.screen,view.w,view.h);gl.uniform2f(locations.offset,view.ox,view.oy);gl.uniform1f(locations.scale,view.scale);gl.uniform1f(locations.clock,time);gl.uniform1f(locations.motion,reduced.matches?0:1);gl.uniform1f(locations.cats,catBoost);gl.uniform1f(locations.moon,moonBoost);gl.uniform1f(locations.wind,gust);const rings=new Float32Array(24);ripples.slice(-6).forEach((r,i)=>rings.set([r.x,r.y,r.t,1],i*4));gl.uniform4fv(locations['rings[0]'],rings);gl.drawArrays(gl.TRIANGLES,0,6);}ctx.clearRect(0,0,fx.width,fx.height);for(const p of particles){const age=time-p.t;if(age<0||age>1.3)continue;ctx.globalAlpha=(1-age/1.3)*.85;ctx.fillStyle=p.color;const px=(p.x*view.scale+view.ox+p.vx*age)/2,py=(p.y*view.scale+view.oy-24*age+p.vy*age)/2;ctx.fillRect(Math.round(px),Math.round(py),p.size,p.size);}ctx.globalAlpha=1;}
function tick(now){frame=0;if(document.hidden||paused)return;const dt=Math.min((now-(last||now))/1000,.05);last=now;time+=dt;catBoost=Math.max(0,catBoost-dt*.4);moonBoost=Math.max(0,moonBoost-dt*.45);gust=Math.max(0,gust-dt*.5);particles=particles.filter(p=>time-p.t<1.3);ripples=ripples.filter(r=>time-r.t<2.6);render();frame=requestAnimationFrame(tick);}
function start(){last=0;if(!frame&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);}
function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
function updatePause(){pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.setAttribute('aria-label',paused?'播放動畫':'暫停動畫');pauseButton.title=paused?'播放動畫':'暫停動畫';document.querySelector('#pause-icon').setAttribute('d',paused?'M8 5l11 7-11 7Z':'M8 5v14');if(paused)stop();else start();}
function setPan(next){pan=Math.min(1,Math.max(0,next));view.ox=(view.w-1536*view.scale)*pan;fallback();render();}
function point(e){return{x:(e.clientX-view.ox)/view.scale,y:(e.clientY-view.oy)/view.scale};}
function activate(e){const p=point(e);if(paused){status.textContent='動畫已暫停，按播放即可繼續互動。';return;}if(p.x>810&&p.y>450&&p.y<559){ripples.push({...p,t:time});status.textContent='湖面泛起漣漪。';}else if(p.x<670&&p.y>450&&p.y<850){catBoost=1;status.textContent='貓咪輕輕擺動尾巴。';}else if(p.x>934&&p.x<1290&&p.y<347){moonBoost=1;status.textContent='月光輕輕閃耀。';}else{gust=1;status.textContent='一陣晚風拂過花枝。';}if(!reduced.matches)for(let i=0;i<9;i++)particles.push({...p,t:time,vx:(Math.random()-.5)*65,vy:(Math.random()-.5)*24,size:1+Math.floor(Math.random()*2),color:p.y>600?'#ffd7ac':'#fff3bc'});render();}
room.addEventListener('pointerdown',e=>{if(e.button!==0)return;room.setPointerCapture(e.pointerId);down={id:e.pointerId,x:e.clientX,y:e.clientY,pan};dragging=false;hint.classList.add('hidden');});
room.addEventListener('pointermove',e=>{if(!down||down.id!==e.pointerId)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>7){dragging=true;room.classList.add('dragging');}if(dragging){const overflow=1536*view.scale-view.w;if(overflow>1)setPan(down.pan-dx/overflow);}});
room.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;if(!dragging)activate(e);down=null;room.classList.remove('dragging');});
function cancel(){down=null;room.classList.remove('dragging');}room.addEventListener('pointercancel',cancel);room.addEventListener('lostpointercapture',cancel);
room.addEventListener('keydown',e=>{if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();setPan(pan+(e.code==='ArrowLeft'?-.08:.08));}if(e.code==='Space'){e.preventDefault();paused=!paused;updatePause();}if(e.code==='Enter'){activate({clientX:1120*view.scale+view.ox,clientY:500*view.scale+view.oy});}});
pauseButton.addEventListener('click',()=>{paused=!paused;updatePause();});document.querySelector('#home').addEventListener('click',()=>{setPan(.45);status.textContent='已回到窗邊。';});
addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});reduced.addEventListener('change',()=>{paused=reduced.matches;updatePause();render();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;canvas.hidden=true;});canvas.addEventListener('webglcontextrestored',()=>{setup();canvas.hidden=false;resize();});
function init(){setup();resize();updatePause();setTimeout(()=>hint.classList.add('hidden'),6500);}if(still.complete&&still.naturalWidth)init();else still.addEventListener('load',init,{once:true});still.addEventListener('error',()=>{status.classList.remove('sr-only');status.textContent='圖片無法載入，請重新整理頁面。';});
})();
