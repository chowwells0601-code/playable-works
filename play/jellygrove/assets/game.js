(async()=>{
 'use strict';
 const canvas=document.getElementById('game'),back=document.getElementById('base'),pieces=document.getElementById('jellies');
 const D=Math.min(2,Math.max(1,Math.ceil(window.devicePixelRatio||1)));
 for(const element of [canvas,pieces,back]){element.width=540*D;element.height=960*D}
 function picture(src){
  return new Promise((resolve,reject)=>{
   const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Missing artwork'));i.src=src
  })
 }
 const [pets,magic]=await Promise.all([picture(window.GroveAtlas),picture('assets/magic.webp'),document.fonts&&document.fonts.load('700 26px Fredoka')]);
 const glass=makeGlass(pieces,pets,D),artist=jellyArt(canvas,back,glass,{pets,magic},D);
 document.getElementById('loading').remove();
 const {Garden,adjacent,fx,col,row}=JellyLogic;
 const sound=JellySound;
 let garden,queue,frame,phase,waiting,grab,wish,placement,quiet,noteT,demo,runs=0,prev=0;
 const ui={clock:0,sound:false,auto:false,inputs:0};
 function resetCombo(){
  ui.combo=0;ui.comboAge=0;ui.turnAward=0
 }
 function load(level){
  garden=new Garden(level);runs++;
  queue=[];frame=null;phase=0;waiting=0;grab=wish=placement=null;quiet=0;noteT=0;demo=0;
  Object.assign(ui,{mode:'idle',s:garden.snapshot(),level,tool:-1,aim:-1,aiming:false,sel:-1,drag:null,end:null,elapsed:0,auto:false,notice:'',busy:false,pending:-1,turns:0,chain:0});
  resetCombo();artist.clean();update()
 }
 function update(){
  const opt=garden.choices[0];
  ui.best=opt?[opt.a,opt.b]:[-1,-1];
  ui.f=frame;ui.busy=!!(frame||waiting>0);ui.p=frame?Math.min(1,phase/frame.time):0;
  ui.pending=wish?wish.a:-1;
  ui.quiet=quiet;
  ui.comboVisible=ui.combo>1&&ui.comboAge<1.13&&!ui.end&&ui.tool<0;
  const delay=!ui.turns ? .25 : ui.best[0]===ui.best[1] ? .78 : 3.6;
  const ready=!ui.busy&&!ui.end&&ui.tool<0&&ui.sel<0;
  // Give the player stretches of uninterrupted time after each suggestion.
  const guide=quiet-delay;
  ui.hint=ready&&(ui.auto||(guide>=0&&guide%8.4<(!ui.turns?3.7:2.25)));
  canvas.dataset.state=JSON.stringify({
   renderer:glass.name,mode:ui.mode,level:ui.level,run:runs,auto:ui.auto,inputs:ui.inputs,sound:ui.sound,turns:ui.turns,best:ui.best,busy:ui.busy,
   progress:ui.s.progress,score:ui.s.score,moves:ui.s.moves,goals:ui.s.goals,tools:ui.s.tools,tool:ui.tool,aim:ui.aim,aiming:ui.aiming,cells:ui.s.cells,ice:ui.s.ice,selected:ui.sel,
   phase:frame?frame.type:ui.end||'ready',chain:ui.chain,combo:ui.combo,comboVisible:ui.comboVisible,turnAward:ui.turnAward,pending:ui.pending,notice:ui.notice,
   worst:garden.choices.length?[garden.choices[garden.choices.length-1].a,garden.choices[garden.choices.length-1].b]:[-1,-1]
  })
 }
 function inform(msg,d=1.2){ui.notice=msg;noteT=d}
 function advance(){
  frame=queue.shift()||null;phase=0;
  if(!frame){
   ui.s=garden.snapshot();
   if(garden.won||garden.moves<=0){waiting=.54;wish=null;ui.sel=-1}
   else if(wish){const w=wish;wish=null;act(w.a,w.b,w.tool)}
   else quiet=0;
   return
  }
  ui.s=frame.before;
  if(frame.type==='bad'){sound.play('invalid');inform('Match 3 in a row',.94)}
  else if(frame.type==='tool')sound.play(frame.tool===2?'rocket':'swap');
  else if(frame.type==='swap')sound.play('swap');
  else if(frame.type==='mix'){sound.play('shuffle');inform('Reshuffled!',1.18)}
  else if(frame.type==='pop'){
   artist.burst(frame);
   ui.combo=frame.depth;ui.comboAge=0;
   ui.turnAward+=frame.after.score-frame.before.score;
   ui.chain=Math.max(ui.chain,frame.depth);
   const specials=frame.blasts.map(b=>b.t);
   if(specials.length)sound.play(specials.includes(4)?'rainbow':specials.includes(3)||specials.includes(5)?'bomb':'stripe');
   else if(frame.clear.length===1)sound.play('hammer');
   else sound.play('pop',frame.depth,frame.clear.length);
   if(frame.cracked.length)sound.play('ice');
   if(frame.birth.length){sound.play('create');inform('Tap a glowing jelly!',1.15)}
   if(frame.depth>1)sound.play('combo',frame.depth)
  }
 }
 function act(a,b,tool=-1){
  if(ui.end||waiting>0)return;
  clearTool();
  if(frame){
   wish={a,b,tool};ui.sel=-1;ui.drag=null;ui.tool=-1;return
  }
  quiet=0;ui.tool=-1;ui.sel=-1;ui.drag=null;ui.notice='';
  const actions=garden.turn(a,b,tool);
  if(!actions.length){if(a>=0)ui.sel=a;return}
  resetCombo();
  queue=actions;ui.turns=garden.turns;ui.mode='play';advance();
  if(tool===0||tool===2)inform(tool===0?'Jelly smashed!':'Cross blast!',.92)
 }
 function frameTick(dt){
  if(ui.combo)ui.comboAge+=dt;
  if(ui.end)ui.elapsed+=dt;
  else if(waiting>0){
   waiting=Math.max(0,waiting-dt);
   if(!waiting){
    ui.mode=ui.end=garden.won?'win':'lose';ui.elapsed=0;ui.notice='';ui.sel=-1;
    sound.play(ui.end);
    if(garden.won)artist.celebrate()
   }
  }else if(frame){
   phase+=dt;
   if(frame.type==='pop'&&phase>frame.time*.49)ui.s={...frame.before,goals:frame.after.goals,score:frame.after.score,progress:frame.after.progress};
   if(frame.type==='fall'&&!frame.landed&&phase>.77*frame.time){sound.play('land');frame.landed=true}
   if(phase>=frame.time)advance()
  }else quiet+=dt;
  if(noteT>0&&(noteT-=dt)<=0)ui.notice='';
  ui.clock+=dt;update();artist.paint(ui,dt)
 }
 function cycle(now){
  const delta=prev?(now-prev)*.001:0;
  const fast=frame||grab||placement||waiting||ui.comboVisible||(ui.elapsed<1.5&&ui.end);
  if(!prev||delta>(fast ? .014 : .031)){
   prev=now;frameTick(Math.min(.075,delta))
  }
  requestAnimationFrame(cycle)
 }
 function point(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*540/r.width,(e.clientY-r.top)*960/r.height]
 }
 function index(x,y){return x<32||x>=508||y<242||y>=718?-1:Math.floor((y-242)/68)*7+Math.floor((x-32)/68)}
 function clearTool(){
  ui.tool=-1;ui.aim=-1;ui.aiming=false;placement=null
 }
 function cancelTool(){
  const prior=ui.tool;clearTool();ui.notice='';ui.sel=-1;quiet=0;
  if(prior>=0)sound.play('tap')
 }
 function chooseTool(t,id){
  if(frame||waiting||ui.end)return;
  if(!garden.tools[t]){sound.play('invalid');if(ui.tool<0)inform('Already used');return}
  ui.mode='play';ui.sel=-1;quiet=0;ui.notice='';
  if(ui.tool===t){if(t===1)act(-1,-1,1);else cancelTool();return}
  clearTool();resetCombo();ui.tool=t;ui.armedAt=ui.clock;ui.aim=t===1?-1:24;
  if(id!=null&&t!==1)placement={id,fromButton:true};
  sound.play('tap')
 }
 function onDown(x,y,id){
  ui.inputs++;quiet=0;
  if(Math.hypot(x-491,y-60)<43){
   ui.sound=sound.enable(!ui.sound);if(ui.sound)sound.play('select');return
  }
  if(ui.end){
   if(ui.elapsed>.24&&Math.abs(x-270)<165){
    if(Math.abs(y-573)<40){sound.play('tap');load(ui.end==='win'?ui.level%3+1:ui.level)}
    else if(ui.end==='win'&&Math.abs(y-633)<21)load(ui.level)
   }
   return
  }
  if(Math.hypot(x-49,y-60)<44){
   if(!ui.turns&&!frame&&!ui.auto){sound.play('tap');load(ui.level%3+1)}
   else inform('Level '+ui.level+' of 3');
   return
  }
  if(waiting)return;
  for(let t=0;t<3;t++)if(Math.abs(x-144-t*126)<56&&y>=801&&y<946){chooseTool(t,id);return}
  const i=index(x,y);
  if(ui.tool>=0){
   if(ui.tool===1&&((x>=44&&x<=440&&y>=739&&y<800)||Math.hypot(x-270,y-480)<62)){act(-1,-1,1);return}
   if(i<0){cancelTool();return}
   if(ui.tool===1){ui.armedAt=ui.clock;return}
   ui.aim=i;ui.aiming=true;placement={id,fromButton:false};return
  }
  if(i<0){ui.sel=-1;return}
  ui.mode='play';ui.notice='';
  if(ui.sel!==-1&&adjacent(ui.sel,i)){act(ui.sel,i);return}
  grab={i,id,x,y,dx:0,dy:0,old:ui.sel};
  if(fx(ui.s.cells[i])>0)grab.special=true;
  ui.sel=i;ui.drag=grab;wish=null;sound.play('select',1+Math.max(0,ui.s.cells[i]%10))
 }
 function onMove(x,y,id){
  if(ui.tool===0||ui.tool===2){
   const i=index(x,y);
   if(placement&&placement.id===id){
    if(i>=0)placement.fromButton=false;
    if(!placement.fromButton){ui.aim=i;ui.aiming=true}
   }else if(i>=0)ui.aim=i;
   return
  }
  if(!grab||grab.id!==id)return;
  const a=grab.i,dx=x-grab.x,dy=y-grab.y,h=Math.abs(dx)>Math.abs(dy);
  grab.dx=h?dx*.8:0;grab.dy=h?0:dy*.8;
  if(Math.max(Math.abs(dx),Math.abs(dy))<17)return;
  const b=a+(h?Math.sign(dx):7*Math.sign(dy));
  if(!adjacent(a,b)){grab.dx*=.14;grab.dy*=.14;return}
  grab=null;ui.drag=null;act(a,b)
 }
 function onUp(e){
  if(placement&&placement.id===e.pointerId){
   const target=index(...point(e));
   if(target>=0)act(target,target,ui.tool);
   else if(!placement.fromButton)cancelTool();
   placement=null;ui.aiming=false;update();return
  }
  if(grab&&grab.id===e.pointerId){
   onMove(...point(e),e.pointerId);
   if(grab){
    if(grab.special)act(grab.i,grab.i);
    else if(grab.old===grab.i)ui.sel=-1;
    grab=null;ui.drag=null
   }
  }
  update()
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button!==0)return;
  e.preventDefault();
  try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  onDown(...point(e),e.pointerId);update()
 });
 canvas.addEventListener('pointermove',e=>{if(grab||ui.tool>=0)onMove(...point(e),e.pointerId)});
 canvas.addEventListener('pointerup',onUp);
 function abortHold(){grab=null;ui.drag=null;if(placement)clearTool();update()}
 canvas.addEventListener('pointercancel',abortHold);
 window.addEventListener('blur',abortHold);
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
  if(ui.end&&(e.code==='Space'||e.code==='Enter'))onDown(270,570,-2);
  else if(e.key.toLowerCase()==='m')onDown(491,60,-2);
  else if(!ui.end&&!ui.busy){
   ui.inputs++;ui.mode='play';
   if(e.key==='Escape')cancelTool();
   else if(/^[123]$/.test(e.key))chooseTool(Number(e.key)-1);
   else if(ui.tool>=0){
    if(e.key in offsets&&ui.aim>=0&&adjacent(ui.aim,ui.aim+offsets[e.key]))ui.aim+=offsets[e.key];
    else if(e.code==='Space'||e.code==='Enter')act(ui.aim,ui.aim,ui.tool)
   }else if(e.key in offsets){
    if(ui.sel<0)ui.sel=ui.best[0];
    else if(adjacent(ui.sel,ui.sel+offsets[e.key]))act(ui.sel,ui.sel+offsets[e.key])
   }else if(e.code==='Space'||e.code==='Enter')act(...ui.best);
  }
  update()
 });
 document.addEventListener('visibilitychange',()=>{prev=0});
 load(1);cycle(performance.now());
 if(window.playableDemo)window.playableDemo({
  start(){ui.mode='play';ui.auto=true;demo=0;ui.sound=false;update()},
  step(sec){
   if(!ui.auto||ui.busy||demo>=5)return;
   const at=[.38,2.79,4.49,6.18,7.81];
   if(sec>=at[demo]){
    act(...ui.best);demo++;update()
   }
  },
  takeover(){ui.auto=false;quiet=0;ui.sel=-1;ui.drag=grab=wish=null;update()}
 })
})().catch(err=>{const el=document.getElementById('loading');if(el)el.textContent='Unable to load. Please reopen the game.';console.error(err)});

