'use strict';
(()=>{
 const scene=document.getElementById('scene'),view=document.getElementById('game');
 const quality=clamp(Math.ceil(view.getBoundingClientRect().width*devicePixelRatio/270)*.5,1.25,2);
 scene.width=540*quality;scene.height=960*quality;
 const live=new Batch();
 let surface=buildValley();
 let engine=createRenderer(scene,surface.m,surface.paint);
 scene.addEventListener('webglcontextlost',e=>e.preventDefault());
 scene.addEventListener('webglcontextrestored',()=>{engine=createRenderer(scene,surface.m,surface.paint)});
 const ctx=view.getContext('2d');ctx.scale(2,2);
 const ui=painter(ctx);
 let world=newBattle(),sound=false,dragId=null,clock=0,last=0,remainder=0;
 function loadLevel(level){
  const rebuild=level!==world.level;
  world=newBattle(level);dragId=null;remainder=0;
  if(rebuild){
   surface=buildValley();
   if(engine.replaceField)engine.replaceField(surface.m,surface.paint);
   else engine=createRenderer(scene,surface.m,surface.paint);
  }
  SFX.play('select');last=0;render(world,clock);snapshot(world)
 }
 const deck=(x,y)=>bridge(y)&&abs(x-crossing)<54?6.9:0;
 const glow={spell:[[2.34,1,.25],[2.75,1,.14]],ice:[[2.47,.98,1],[2.85,.99,1]],stone:['#b5713d','#ffd17b'],spark:[[3,.96,.5],[3,.54,.1]],gold:[[3,.77,.12],[2.84,1,.96]],fire:[[3,.3,.05],[3,.8,.15]]};
 function ring(x,y,z,r,col,width=2){
  const n=44,p=circle(n);
  for(let j=0;j<n;j++){
   const a=p[j],b=p[(j+1)%n];
   live.beam(x+r*a[0],y,z+r*a[1],x+r*b[0],y,z+r*b[1],width,width,col);
  }
 }
 function scenery(t,level){
  live.push(gate.x,0,gate.y/SINE,0,-.15);drawKeep(live,t);live.pop();
  for(let i=0;i<35;i++){
   const x=(t*(13+i%5)+i*73.6)%555;
   if(abs(x-crossing)<65)continue;
   const y=river(x)+sin(i*21.427)*bank(x)*.68;
   const size=2.5+sin(i+t*3)*2.25;
   live.ball(x,.6,y/SINE,size*6,.42,1.9,level===3?[3,.85,.21]:[2.66,.95,.88],0,-.15*sin(x*.013));
  }
  if(level===2){
   for(let i=0;i<115;i++){
    const x=(i*133.6+27*sin(i+t*1.5)+580+t*8)%556-8,y=(i*419.2+t*(35+i%21))%1010;
    const r=1.4+1.9*sin(i*5)**2;
    live.ball(x,48+(i%9)*7,y/SINE,r,r,r,[3,1,1])
   }
  }
  if(level===3){
   for(let j=0;j<64;j++){
    const x=(j*181.6+8*sin(j+t*2))%542;
    if(abs(x-crossing)<47)continue;
    const f=(t*.56+j*.344)%1;
    live.ball(x,7+f*f*108,(river(x)+24*sin(j))/SINE,3.5*(1-f),6*(1-f),3,f<.25?[3,.93,.13]:[3,.34,.07])
   }
  }
  for(let j=0;j<32;j++){
   const x=(j*62.6+t*16)%534,y=135+(j*136.3)%742;
   if(inPath(x,y))continue;
   const k=1.9+1.35*sin(t*2+j);
   live.ball(x,19+10*cos(j+t*1.8),y/SINE,k,k,k,level===2?[2.78,.93,1]:level===3?[3,.45,.15]:[3,.97,.54])
  }
 }
 function paintFoe(b,u,t,walk,swing,flash){
  if(u.kind==='guard')drawUnit(live,'guard',t,walk,swing,flash);
  else if(u.boss)drawBoss(live,b.level,t,walk,swing,flash,u.cast?clamp((u.total-u.cast)*2.8):0);
  else drawMonster(live,u.kind,t,walk,swing,flash)
 }
 function sorcery(b,t){
  const hue=[[2.49,1,.15],[2.27,.93,1],[3,.35,.05]][b.level-1];
  if(b.time<1.4){
   const x=b.level===2?107:430,z=676/SINE,sz=1-clamp((b.time-.92)/.48)**2;
   live.push(x,72+(1-sz)*98,z,0,0,0,sz);
   live.cyl(0,-3,0,53,44,6,10,'#30182f');
   live.cyl(0,-.5,0,46,50,2,10,'#6a3650');
   ring(0,1,0,49,hue,2.8);
   for(let j=0;j<11;j++){
    const f=(j*.433+t*.57)%1,a=t+j*TAU/11;
    live.ball(49*sin(a),f*46,49*cos(a),3,7*(1-f),3,hue)
   }
   live.push(0,0,0,0,(x>300?-.38:.38)+sin(t*1.5)*.14,0,1.12);
   drawBoss(live,b.level,t,.04,0,0,.18+.13*sin(t*2)+.5*clamp(b.time));live.pop();live.pop()
  }
  if(b.boss&&b.boss.hp>0&&b.boss.cast){
   const u=b.boss,f=1-u.cast/u.total,z=u.y/SINE;
   ring(u.x,deck(u.x,u.y)+2,z,62-14*f,hue,3);
   for(let i=0;i<19;i++){
    const a=TAU*i/19+t*3,r=59-27*f,h=((i*.344+t)%1)*(37+60*f);
    live.ball(u.x+r*sin(a),h,z+r*cos(a),5,8,5,hue)
   }
  }
  for(const f of b.fires){
   const z=f.y/SINE;
   live.ball(f.x,f.h,z,35,34,34,[3,.23,.01],t*2,t*4);
   for(let j=0;j<9;j++){
    const k=j/9;
    live.ball(f.x+sin(16*t+j)*9,f.h+cos(17*t+j)*10,z+42*k,21-12*k,22-16*k,24-14*k,j%2?[3,.79,.06]:[3,.46,.02])
   }
  }
 }
 function render(b,t){
  const dx=(Math.random()-.5)*b.shake*1.6,dy=(Math.random()-.5)*b.shake*1.6;
  const idle=b.mode==='idle';
  live.clear();scenery(t,b.level);sorcery(b,t);
  for(const p of b.towers){
   if(p.lv){
    const u=clamp(p.age/.32);
    live.push(p.x,0,p.y/SINE,0,0,0,.02+.98*(1-(1-u)**3)+.16*sin(PI*u));
    drawTower(live,p.type,p.lv,p.angle,p.kick,t);
    if(p.ice>0)for(let j=0;j<10;j++){
     const a=j*TAU/10,h=44+23*sin(j*4.7)**2;
     live.cyl(sin(a)*27,h*.46,cos(a)*27,0,12,h,5,j%2?'#91eaff':'#46baf6',0,a,-.15)
    }
    live.pop()
   }
  }
  for(const u of b.enemies){
   if(u.y>1017)continue;
   const roll=u.stun>.3?.15*sin(t*18):0;
   live.push(u.x,deck(u.x,u.y),u.y/SINE,0,u.angle,roll);
   paintFoe(b,u,t+u.id*.13,idle?.17:u.run,u.swing?1-u.swing/.36:0,u.flash/.15);
   live.pop()
  }
  if(b.dropAt){
   const u=clamp(1-(b.dropAt-b.time)/.84);
   for(let lane=-1;lane<=1;lane++)for(let i=0;i<3;i++){
    const p=follow(finish-181-39*i,lane*26),k=clamp(u*1.19-(lane+1)*.07);
    if(!k)continue;
    const y=lerp(425+i*13,p.y,k);
    live.push(p.x+(1-k)*217*region.side,87*(1-k)+sin(PI*k)*68,y/SINE,-.55*sin(PI*k),lerp(-1.6*region.side,p.angle,k));
    drawMonster(live,({h:'troll',r:'runner',g:'goblin'})[ambushGroup(b,i)[lane+1]],t+i,.8,0,0);
    live.pop()
   }
  }
  for(const g of b.guards)if(g.hp>0){
   live.push(g.x,0,g.y/SINE,0,g.angle);
   drawUnit(live,'guard',t+g.lane*.38,idle?.16:g.run,g.swing?1-g.swing/.34:0,g.flash/.17);live.pop();
  }
  const h=b.hero,r=deck(h.x,h.y);
  ring(h.x,r+1,h.y/SINE,31+sin(t*4),h.cd?[2.27,.79,1]:[3,.84,.18],2.7);
  ring(h.x,r+1,h.y/SINE,28,[2.77,1,1],1.1);
  if(h.jump){
   const a=h.jump;
   for(let i=0;i<14;i++){
    const f=(a.t/a.dur)-i*.028;
    if(f<=0)break;
    const s=(1-i/15)*8;
    const x=lerp(a.start.x,a.end.x,f),y=lerp(a.start.y,a.end.y,f);
    live.ball(x+sin(i*2)*5,4*f*(1-f)*95+22+cos(i*1.45)*6,y/SINE,s,s,s,i%3?[2.53,.92,1]:[3,.85,.23])
   }
  }
  const spin=h.jump?TAU*h.jump.t/h.jump.dur:0;
  live.push(h.x,h.h+r,h.y/SINE,0,h.angle+spin,h.jump?-.16:0,1.16);
  drawUnit(live,'hero',t,h.jump?.68:h.run,h.swing?1-h.swing/.35:0,0);live.pop();
  for(const f of b.fx)if(f.kind==='fall'){
   const u=f.unit,v=f.t/f.dur;
   live.push(u.x,deck(u.x,u.y)+sin(PI*v)*13,u.y/SINE,-v*1.45,u.angle+v*2,0,1-v*v);
   paintFoe(b,u,t,0,0,.6*(1-v));live.pop()
  }
  let index=0;
  for(const f of b.ash){
   const s=f.size*(1-(f.t/f.dur)**2);
   live.box(f.x,f.h+deck(f.x,f.y),f.y/SINE,s*.68,s,s*.5,glow[f.type][index++%2],t*7,f.spin,t*8)
  }
  engine.render(live,dx,dy);
  ui(b,t,sound,dx,dy);
 }
 function snapshot(b){
  const h=b.hero,p=targetPack(b);
  view.dataset.state=JSON.stringify({renderer:engine.name,mode:b.mode,inputs:b.inputs,auto:b.auto,sound,
    level:b.level,sites:b.towers.map(p=>[p.x,p.y]),bossName:region.boss,cast:b.boss?.cast||0,casts:b.casts,breaks:b.breaks,
    frozen:b.towers.findIndex(p=>p.ice>0),thaws:b.thaws,meteors:b.fires.length,
    wave:b.wave,hp:b.life,gold:b.gold,kills:b.kills,slams:b.slams,combo:b.combo,progress:Math.round(b.time*100),time:+b.time.toFixed(2),
    hero:[~~h.x,~~h.y],cd:+h.cd.toFixed(2),enemies:b.enemies.length,aim:p&&[~~p.x,~~p.y],
    boss:b.boss?max(0,b.boss.hp):null,towers:b.towers.map(p=>p.lv),prices:b.towers.map(levelCost)})
 }
 function act(x,y){
  const b=world;
  b.inputs++;
  if(dist({x,y},{x:488,y:51})<39){
   SFX.enable(sound=!sound);if(sound)SFX.play('coin');return
  }
  if(b.mode==='win'||b.mode==='lose'){
   if(b.end>.23&&abs(x-270)<153&&abs(y-562)<51)
    loadLevel(b.mode==='lose'?b.level:b.level%3+1);
   else if(b.mode==='win'&&b.end>.23&&abs(x-270)<109&&abs(y-650)<29)loadLevel(b.level)
   return
  }
  if(b.mode==='idle'&&y<89&&x>=140&&x<=406){
   loadLevel((b.level+(x<222?1:0))%3+1);return
  }
  for(const p of b.towers)if(abs(x-p.x)<47&&y-p.y>-(p.lv?64:43)&&y-p.y<44){
   buy(b,p);return
  }
  if(b.mode==='idle'&&b.level<3&&abs(x-pads[0].x)<97&&y>=pads[0].y-67&&y<=pads[0].y-32){buy(b,b.towers[0]);return}
  const smart=hypot(x-456,y-867)<71;
  command(b,x,y,smart);
  return !smart
 }
 const point=e=>{
  const r=view.getBoundingClientRect();return [(e.clientX-r.left)*540/r.width,(e.clientY-r.top)*960/r.height]
 };
 let lastDrag;
 view.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false||e.button!==0)return;
  e.preventDefault();lastDrag=point(e);
  if(act(...lastDrag)){dragId=e.pointerId;view.setPointerCapture(e.pointerId)}
  snapshot(world)
 });
 view.addEventListener('pointermove',e=>{
  if(e.pointerId!==dragId||world.mode!=='play')return;
  const [x,y]=point(e);
  if(hypot(lastDrag[0]-x,lastDrag[1]-y)<10)return;
  command(world,x,y,false,true);lastDrag=[x,y]
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(key,e=>{if(e.pointerId===dragId)dragId=null});
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const p=world.towers[Number(e.key)-1];
  if(world.mode==='idle'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))act(e.key==='ArrowLeft'?168:374,53);
  else if(p)act(p.x,p.y);
  else if(e.code==='Space'||e.code==='Enter')world.end?act(270,562):act(456,867);
  else if(e.code==='KeyM')act(488,51);
  else return;
  e.preventDefault()
 });
 function frame(now){
  let dt=last?clamp((now-last)/1000,0,.125):0;
  if(world.mode==='idle'&&last&&dt<.032){requestAnimationFrame(frame);return}
  last=now;clock+=dt;remainder+=dt;
  while(remainder>=1/60){tickBattle(world,1/60);remainder-=1/60}
  render(world,clock);snapshot(world);requestAnimationFrame(frame);
 }
 document.addEventListener('visibilitychange',()=>{last=0;remainder=0});
 frame(performance.now());
 let stage=0;
 window.playableDemo?.({
  start(){world.auto=true;startBattle(world);buy(world,world.towers[0]);snapshot(world)},
  step(seconds){
   if(!world.auto||world.mode!=='play')return;
   const b=world,p=b.towers[0],gun=b.towers[1];
   if(stage===0&&seconds>.93){command(b,0,0,true);stage++}
   if(stage===1&&seconds>2.72&&b.gold>=levelCost(gun)){buy(b,gun);stage++}
   if(stage===2&&seconds>4.9&&b.hero.cd<=0&&targetPack(b)){command(b,0,0,true);stage++}
   if(stage===3&&seconds>5.82&&b.gold>=levelCost(p)){buy(b,p);stage++}
   if(seconds>7.55&&stage<5){command(b,170,580,false,true);stage=5}
  },
  takeover(){world.auto=false;stage=6;snapshot(world)}
 });
})();
