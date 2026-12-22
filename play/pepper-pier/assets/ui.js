'use strict';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,v)=>a+(b-a)*v;
const scene=document.getElementById('world'),game=document.getElementById('game');
const quality=Math.min(2,Math.max(1,window.devicePixelRatio||1));
for(const a of [game,scene]){a.width=Math.round(540*quality);a.height=Math.round(960*quality)}
const ctx=game.getContext('2d');
ctx.scale(game.width/540,game.height/960);
function viewFor(mesh){
 let surf=document.getElementById('world');
 let gpu;
 function cheap(){
  const next=surf.cloneNode(false);surf.replaceWith(next);surf=next;gpu=fallback(surf,mesh)
 }
 try{gpu=renderer(surf,mesh);surf.addEventListener('webglcontextlost',e=>{e.preventDefault();cheap()},{once:true})}
 catch(e){cheap()}
 return {get name(){return gpu.name},replace(m){mesh=m;gpu.replace(mesh)},render(...args){gpu.render(...args)}}
}
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function paint(fill,edge,w=2){
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(edge){ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=w;ctx.strokeStyle=edge;ctx.stroke()}
}
function rect(x,y,w,h,r,fill,edge,lw){
 r=Math.min(w/2,h/2,r);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();paint(fill,edge,lw)
}
function dot(x,y,r,fill,edge,lw){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);paint(fill,edge,lw)
}
function shape(p,fill,edge,lw=2){
 ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);if(fill)ctx.closePath();paint(fill,edge,lw)
}
function grad(y,h,...stops){
 const g=ctx.createLinearGradient(0,y,0,y+h);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g
}
function label(text,x,y,size,col='#fff',edge='#13213e',width=0,align='center'){
 ctx.font='700 '+size+'px Pop, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';
 if(width){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.strokeText(text,x,y+size*.025)}
 ctx.fillStyle=col;ctx.fillText(text,x,y+size*.025);
}
function badge(x,y,w,h,r,fill,edge='#fff',lw=3){
 rect(x,y+4,w,h,r,'#09183266');rect(x,y,w,h,r,fill,edge,lw)
}
function speaker(x,y,active,bg='#162541'){
 ctx.save();ctx.translate(x,y);badge(-25,-25,50,50,25,bg);shape([-14,-5,-8,-5,0,-12,0,12,-8,5,-14,5],'white');
 if(active){for(const r of [9,15]){ctx.beginPath();ctx.arc(0,0,r,-.77,.77);paint(null,'#fff',3)}}
 else for(const s of [-1,1])shape([6,s*5,15,-s*5],null,'#fff',3);
 ctx.restore()
}
function sparkle(x,y,r,color='#fff'){
 const a=[];for(let k=0;k<8;k++){const q=k%2?r*.31:r;a.push(x+Math.sin(k*TAU/8)*q,y+Math.cos(k*TAU/8)*q)}
 shape(a,color)
}
function hand(x,y,t,s=1){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.39+.07*Math.sin(t*4));
 ctx.beginPath();ctx.moveTo(-7,26);ctx.lineTo(-7,2);ctx.bezierCurveTo(-7,-9,7,-9,7,2);ctx.lineTo(7,19);ctx.bezierCurveTo(10,13,18,13,20,20);
 ctx.bezierCurveTo(24,16,31,17,32,24);ctx.bezierCurveTo(40,21,45,25,44,34);ctx.quadraticCurveTo(44,48,34,61);ctx.lineTo(5,61);ctx.lineTo(-23,35);
 ctx.bezierCurveTo(-30,25,-19,22,-14,26);ctx.lineTo(-7,32);ctx.closePath();paint(grad(20,44,'white','#dceafa'),'#172747',3.5);
 for(const [u,v]of [[7,19],[20,20],[32,24]])shape([u,v,u,v+7],null,'#243255',2.4);
 rect(2,55,36,12,5,'#fff','#172747',3.5);ctx.restore()
}
function point(e){const b=game.getBoundingClientRect();return [(e.clientX-b.left)*540/b.width,(e.clientY-b.top)*960/b.height]}
function events(down,move,up,key){
 let id=null;
 game.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button!==0)return;
  e.preventDefault();id=e.pointerId;try{game.setPointerCapture(id)}catch(_){}
  down(...point(e))
 });
 game.addEventListener('pointermove',e=>{if(id===e.pointerId)move(...point(e))});
 function release(e,canceled){if(id!==null&&(!e||e.pointerId===id)){id=null;up(canceled)}}
 game.addEventListener('pointerup',e=>release(e,false));game.addEventListener('pointercancel',e=>release(e,true));
 window.addEventListener('blur',()=>release(null,true));
 window.addEventListener('keydown',e=>{if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey)key(e.key.toLowerCase(),true)});
 window.addEventListener('keyup',e=>key(e.key.toLowerCase(),false))
}
function loop(tick,draw){
 let prev=0;document.addEventListener('visibilitychange',()=>{prev=0});
 function step(now){
  let dt=prev?clamp((now-prev)/1000,0,.106):0;prev=now;
  if(!document.hidden){while(dt>.01667){tick(.01667);dt-=.01667}tick(dt);draw()}
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function result(win,title,summary,next,tm,color='#1da5fd'){
 ctx.save();ctx.fillStyle='#12152c85';ctx.fillRect(0,0,540,960);ctx.translate(270,469);let s=clamp(tm*5,0,1);ctx.scale(s,s);
 badge(-208,-157,416,313,38,grad(-157,313,'#233862','#131f40'),'#f9fbff',5);
 for(let i=-1;i<2;i++)sparkle(i*58,i===0?-157:-142,i===0?39:20,win?'#ffdc46':'#91bcfa');
 label(title,0,-70,title.length>12?40:49,win?'#ffde52':'#fff','#0b1230',6);
 label(summary,0,-2,25,'#ebfaff');
 rect(-157,53,314,78,34,'#06142d');rect(-157,46,314,78,34,grad(46,78,win?'#a2f458':'#57caff',win?'#3bcd67':color),'white',4);
 label(next,0,84,33,'white',win?'#247843':'#1054ab',5);ctx.restore()
}
