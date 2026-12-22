(()=>{
const h=ctx,m=new Batch(),snd=PierSound,cam=camera(0,0,13.6,.057,.91,493),ink='#38223b',cream='#fff1cb';
const gun=viewFor(pierFloor(1)),price=[30,50];
let s,chef,auto=false,active=false,deck,hold,keys={},waiter;
function actor(x,z){return {x,z,yaw:0,step:0,kind:-1,load:0,target:null,route:-1,cool:0,bob:0,angle:0,moving:false}}
function reset(level){
 const max=[[13,11],[19,16],[24,20]][level-1];
 s={level,max,served:[0,0],stock:[4,4],bake:[0,0],line:[0,0],coins:0,guests:[],effects:[],tickets:[],flights:[],burst:0,power:0,used:[false,false],flash:[0,0],timer:[47,46,44][level-1],combo:0,best:0,since:100,mode:'idle',t:0,ending:0,elapsed:0,inputs:0,dash:false,hire:false,note:'',noteTime:0,progress:0,bonus:0};
 keys={};auto=false;hold=null;chef=actor(0,-.22);waiter=null;
 deck=pierDecor(level);gun.replace(pierFloor(level));
 for(let i=0;i<2;i++)for(let j=0;j<4;j++)guest(i,j,0);
}
function remaining(k){return s.max[k]-s.served[k]}
function guest(k,idx,extra){s.guests.push({lane:k,idx,k:(idx*3+k*7+s.level*4+1)%17,z:5.73+idx*1.52+extra,x:(2*k-1)*2.85,dir:Math.PI,exit:0,stride:0})}
function pop(x,y,txt,col,duration=.9){s.effects.push({x,y,txt,col,duration,age:0})}
function notice(txt){s.note=txt;s.noteTime=1.32}
function first(){if(s.mode==='idle')s.mode='play'}
function finish(win){s.mode=win?'win':'lose';s.ending=0;hold=null;snd.play(s.mode)}
function extras(){return s.level>1&&s.dash&&s.hire}
function upgrade(j){
 if(j?s.hire:s.dash){
  if(!extras()||s.used[j])return;
  const fee=j?100:80;
  if(s.coins<fee){notice('Earn $'+(fee-s.coins)+' more');snd.play('tap');return}
  s.coins-=fee;s.used[j]=true;
  if(j){s.timer+=6;notice('+6 SECONDS!')}else{s.power=5;notice('FRENZY! Fast service!')}
  s.burst=.44;snd.play('hire');return
 }
 if(s.coins<price[j]){notice('Earn $'+(price[j]-s.coins)+' more');snd.play('tap');return}
 s.coins-=price[j];
 if(j){s.hire=true;waiter=actor(0,2.28);notice('HELPER HIRED!')}
 else{s.dash=true;notice('FASTER + BIGGER STACK!')}
 snd.play('hire');s.burst=.44
}
function tally(k,a){
 if(!remaining(k))return;
 const [x,y]=cam.project(SLOTS[k][0],1.4,3.5);
 s.served[k]++;s.progress++;s.line[k]++;s.flash[k]=.35;
 s.combo=s.since<3.55?s.combo+1:1;s.since=0;s.best=Math.max(s.best,s.combo);
 const tip=s.combo%4===0;
 s.coins+=tip?20:10;
 snd.play('sell',s.combo);if(tip)snd.play('tip');
 if(tip&&remaining(k)){s.bonus=.78;pop(x,y-161,'$20 TIP!','#ffed66',.75)}
 s.tickets.push({from:[x,y],age:0,tip});
 const g=s.guests.find(g=>g.lane===k&&g.idx===s.line[k]-1);
 if(g)g.exit=.0001;
 if(remaining(k)>=4)guest(k,s.line[k]+3,1.18);
 a.load--;a.bob=.2;a.cool=s.power>0?.235:.38;
 if(!a.load||!remaining(k)){a.load=0;a.kind=-1}
 if(!remaining(k))pop(x,y-142,'ALL SET!','#aaffb6');
 if(!remaining(0)&&!remaining(1)){s.ending=.72;s.done=true}
}
const capacity=a=>a===chef?(s.dash?6:4):2;
function walkTo(a,idx){
 a.route=idx;a.target=SLOTS[idx].slice();
 if(a===waiter)a.target[0]+=(idx%2?1:-1)*1.21;
}
function request(i,a=chef){
 const k=i%2;
 if(remaining(k)===0){if(a===chef)notice('Other line needs you!');return}
 if(a.load&&k!==a.kind){
  if(a===chef)notice('Serve your '+(a.kind?'drinks':'pizza')+' first');
  walkTo(a,2+a.kind);a.after=i;return
 }
 if(i>=2&&!a.load){a.after=i;walkTo(a,k)}
 else{a.after=null;walkTo(a,i)}
}
function handle(a,i){
 const k=i%2;
 if(!remaining(k)){a.after=null;a.target=null;a.route=-1;return}
 if(a.cool>0)return;
 if(i<2){
   if(a.load&&k!==a.kind)return;
   const other=a===chef?waiter:chef;
   let room=Math.max(0,remaining(k)-(other&&other.kind===k?other.load:0));
   const cap=Math.min(capacity(a),room);
   if(a.load<cap&&s.stock[k]){
    s.stock[k]--;a.load++;a.kind=k;a.cool=s.power>0?.085:.137;a.bob=.23;
    snd.play(k?'pour':'pick',a.load);
    const [x,y]=cam.project(a.x,1.6,a.z);s.flights.push({age:0,x,y,k});
   }
   if(a.load>=cap||(a.load&&s.stock[k]===0)){
     a.target=null;a.route=-1;
     const to=a.after;a.after=null;
     if(to!=null&&a.load)walkTo(a,to);
   }
 }else{
  if(a.load&&a.kind===k)tally(k,a);
  if(!a.load){
   a.target=null;a.route=-1;
   if(a.after!=null){const dest=a.after;a.after=null;request(dest,a)}
  }
 }
}
function slide(a,dt){
 a.cool-=dt;a.bob=Math.max(0,a.bob-dt);
 let vx=0,vz=0;
 if(a.target){
  vx=a.target[0]-a.x;vz=a.target[1]-a.z
 }
 const dist=Math.hypot(vx,vz),speed=(a===chef?(s.dash?8.9:6.05):3.46)*dt*(s.power>0?1.4:1);
 a.moving=dist>.055;
 if(a.moving){
  a.x+=vx*Math.min(1,speed/dist);a.z+=vz*Math.min(1,speed/dist);a.step+=Math.min(dist,speed)*3.9;
  a.angle=Math.atan2(vx,vz)
 }else{
  a.step=0;a.angle=0;
  if(a.route!==-1)handle(a,a.route);
  else if(a===chef){
   for(let i=0;i<4;i++){const [x,z]=SLOTS[i];if(Math.hypot(a.x-x,a.z-z)<1.14&&remaining(i%2)){handle(a,i);break}}
  }
 }
 a.yaw+=Math.atan2(Math.sin(a.angle-a.yaw),Math.cos(a.angle-a.yaw))*Math.min(1,dt*16)
}
function manageHelper(){
 const a=waiter;if(!a)return;
 if(a.route>=0&&remaining(a.route%2)>0)return;
 if(a.kind>=0&&!remaining(a.kind)){a.load=0;a.kind=-1}
 if(a.load){walkTo(a,a.kind+2);return}
 const k=chef.kind>=0?1-chef.kind:chef.route>=0?1-chef.route%2:(remaining(1)>0?1:0);
 let idx=remaining(k)?k:1-k;
 if(remaining(idx)>(chef.kind===idx?chef.load:0))request(idx+2,a)
}
function tick(dt){
 s.t+=dt;snd.update(dt,s.mode==='play');
 if(s.mode==='idle')return;
 if(s.mode!=='play'){s.ending+=dt;return}
 s.elapsed+=dt;s.since+=dt;
 s.noteTime-=dt;s.bonus-=dt;s.power=Math.max(0,s.power-dt);s.burst-=dt;
 for(let j=0;j<2;j++){
  s.flash[j]=Math.max(0,s.flash[j]-dt);
  if(s.stock[j]<(s.dash?6:4)){
   s.bake[j]+=dt;
   if(s.bake[j]>(s.power>0?.21:s.dash?.5:.83)){s.stock[j]++;s.bake[j]=0;if(s.stock[j]===1)snd.play('ready')}
  }else s.bake[j]=0;
 }
 if(!s.done){
  s.timer-=dt;
  if(s.timer<=0){s.timer=0;finish(false);return}
  if(s.timer<5&&Math.ceil(s.timer+dt)>Math.ceil(s.timer))snd.play('warn');
  const vx=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0),vz=+(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0);
  if(vx||vz)freeMove(chef.x+vx*.35,chef.z+vz*.35);
  slide(chef,dt);
  if(waiter){manageHelper();slide(waiter,dt)}
 }else{if((s.ending-=dt)<=0)finish(true)}
 for(const g of s.guests){
  if(g.exit){
    g.exit+=dt;
    if(g.exit<.205)continue;
    g.dir-=clamp(g.dir-.77*(g.lane?1:-1),-dt*12,dt*12);g.x+=(g.lane?1:-1)*dt*3.35;g.z+=dt*1.65;g.stride+=dt*11;
  }else{
   const z=5.73+(g.idx-s.line[g.lane])*1.52;
   if(g.z>z){g.z=Math.max(z,g.z-5.1*dt);g.stride+=dt*13}else g.stride=0
  }
 }
 s.guests=s.guests.filter(g=>g.exit<.81);
 for(const arr of [s.effects,s.tickets,s.flights])for(const o of arr)o.age+=dt;
 s.effects=s.effects.filter(o=>o.age<o.duration);s.tickets=s.tickets.filter(o=>o.age<.59);s.flights=s.flights.filter(o=>o.age<.23)
}
function helperPlan(){
 if(!s.dash&&s.coins>=30)upgrade(0);
 
 if(chef.route>=0||chef.moving||s.done)return;
 if(chef.load){request(2+chef.kind);return}
 const k=s.progress<4?0:s.progress<8?1:remaining(0)>=remaining(1)?0:1;
 request(k)
}
function carry(k,n){
 if(n<=0)return;
 if(!k){
  for(let i=0;i<n;i++)PierFood(m,'pizza',i),m.push(0,.237,0);
  for(let i=0;i<n;i++)m.pop()
 }else{
  for(let i=0;i<n-1;i++){
   m.bevel(0,.152+i*.33,0,1.08,.31,.81,.09,i%2?'#077a85':'#32c3b7');
   m.bevel(0,.306+i*.33,0,1.11,.062,.85,.09,'#fff2c3');
   m.box(0,.157+i*.33,.407,.61,.148,.027,'#ffc134')
  }
  m.push(0,(n-1)*.33,0);PierFood(m,'juice',0);m.pop()
 }
}
function person(a,role){
 const side=(a.kind===1?-1:1)*(a===waiter?-1:1),sway=Math.sin(a.step),bounce=Math.abs(sway)*.092+.017*Math.sin(s.t*3.3);
 m.push(a.x,.088+bounce,a.z,0,a.yaw,0,role==='chef'?1.1:.95);
 PierPerson(m,role,1,a.step,a.load?'carry':'empty',s.t,side);
 if(a.load){
  m.push(1.07*side,1.061+a.bob*.25,.389,.038*sway,0,.047*sway);
  m.cyl(0,-.032,0,.646,.617,.082,12,'#9b4b30');carry(a.kind,a.load);m.pop()
 }
 m.pop()
}
function compose(){
 m.clear();m.stamp(deck);
 pierBoat(m,s.t,3*Math.sin(s.t*.265)+1,-13,.91);
 for(let j=0;j<2;j++){
  const side=j?1:-1,x=side*2.85;
  m.push(x,.03,-6.09);PierStation(m,FOODS[j],s.level,s.t);
  m.push(0,1.01,1);carry(j,s.stock[j]);m.pop();m.pop();
  m.push(x,.06,3.52);PierStation(m,'till',s.level,s.t);m.pop();
  if(s.flash[j]>0){
   m.push(x,1.09+Math.sin(s.flash[j]*9)*.44,3.38+(1-s.flash[j]/.35)*1.59,0,.18);carry(j,1);m.pop()
  }
 }
 for(const g of s.guests){
  m.push(g.x,.062+Math.abs(Math.sin(g.stride))*.05,g.z,0,g.dir);
  PierPerson(m,'guest',g.k,g.stride,g.exit?(g.exit<.28?'cheer':'carry'):'wait',s.t+g.k);
  if(g.exit>=.28){m.push(0,1.04,.89,0,0,0,.85);carry(g.lane,1);m.pop()}
  m.pop()
 }
 for(let side of [-1,1]){
  m.push(side*4.97,.1,8.21,0,Math.PI+side*.47);PierPerson(m,'guest',side+7,0,'eat',s.t);m.pop();
  m.push(side*5,1.08,6.97,0,.24,0,.67);carry(side>0?1:0,1);m.pop()
 }
 const k=nextTask();
 if(k>=0){
  const [x,z]=SLOTS[k];
  m.ring(x,.122,z,1.2+.09*Math.sin(s.t*4),1.12+.09*Math.sin(s.t*4),0,40,glow('#fff4a9'));
  for(let i=0;i<3;i++)m.ring(x,.129,z,1.18,1.06,0,8,glow('#ffbe1f'),s.t*2+2.095*i,.68)
 }
 if(waiter)person(waiter,'helper');
 if(s.power>0){
  for(let i=0;i<4;i++)m.ring(chef.x,.12,chef.z,1.06,.83,0,15,glow('#ff7b12'),s.t*7+i*1.571,.97)
 }
 m.ring(chef.x,.11,chef.z,.782,.69,0,33,glow(s.power>0?'#fff538':'#fffffd'));person(chef,'chef');
 gun.render(m,cam,s.t)
}
function nextTask(){
 if(s.done)return -1;
 if(chef.route>=0)return chef.route;
 if(chef.load)return 2+chef.kind;
 if(waiter&&waiter.kind>=0&&remaining(waiter.kind)<=waiter.load){
  const k=1-waiter.kind;return remaining(k)?k:-1;
 }
 if(!remaining(0))return 1;
 if(!remaining(1))return 0;
 return s.served[0]/s.max[0]<=s.served[1]/s.max[1]?0:1
}
function icon(k,x,y,scl=1){
 h.save();h.translate(x,y);h.scale(scl,scl);h.rotate(k?.16:-.2);
 if(k){
  shape([4,-11,6,-22,12,-26],null,ink,6);shape([4,-11,6,-22,12,-26],null,'#f95249',3);
  shape([-14,-12,14,-12,10,19,-10,19],grad(-11,29,'#ffda38','#ff801c'),ink,2.7);
  rect(-16,-15,32,6,2,'#fffceb',ink,2);
  dot(0,2,7,'#ff9d22','#fff4b0',2);shape([-1,-4,3,-8,9,-7,7,-4],'#64b240')
 }else{
  dot(0,0,19,'#ff9233',ink,2.6);dot(0,0,15,'#ffda45','#ffe293',1.6);
  for(let i=0;i<5;i++)dot(10*Math.sin(i*TAU/5),10*Math.cos(i*TAU/5),3.8,'#da3932');
  dot(0,0,3,'#d83331');shape([2,4,7,1,6,7],'#71a831')
 }
 h.restore()
}
function coin(x,y,sc){
 h.save();h.translate(x,y);h.scale(sc,sc);dot(0,1,16,'#fb8907','#7b3d28',2.2);dot(0,-1,14,'#ffc625','#fff294',2);label('$',0,-1,21,'#a65615');h.restore()
}
function upButton(j){
 const more=extras(),fee=more?(j?100:80):price[j],x=j?392:148,y=889,bought=more?s.used[j]:j?s.hire:s.dash,can=s.coins>=fee,c=j?'#007f80':'#bd4132';
 const bounce=can&&!bought?2.5*Math.sin(5*s.t):0;
 h.save();h.translate(x,y+bounce);
 badge(-110,-37,220,74,24,bought?'#263542':grad(-37,70,...(j?['#1cc9b4','#009190']:['#ff8250','#e34832'])),'#fff5cc',3.5);
 if(more){
   if(j){
    dot(-74,0,20,'#fff8db',ink,3);shape([-74,-12,-74,0,-65,5],null,ink,4);
    dot(-59,10,10,'#00b999',ink,2);shape([-65,10,-53,10],null,'white',3);shape([-59,4,-59,16],null,'white',3)
   }else shape([-78,-23,-55,-23,-70,-4,-54,-4,-87,24,-79,5,-94,5],'#ffe339',ink,3)
 }else if(!j){
  h.save();h.translate(-69,-3);h.rotate(-.25);
  for(let i=0;i<3;i++)shape([-29+3*i,-10+8*i,-10,-10+8*i],null,'#ffef77',3);
  shape([-12,-21,6,-21,8,-6,23,3,23,14,-17,14,-17,-3],cream,ink,3);
  shape([-15,5,-9,4,7,1,19,6,22,12,-16,12],'#faac27',ink,2);
  shape([0,-9,9,-10],null,'#ff5032',3);shape([1,-3,11,-4],null,'#ff5032',3);h.restore()
 }else{
  dot(-74,-2,19,'#f5bb80',ink,3);rect(-90,10,32,12,6,'#f6ffff',ink,2);
  rect(-94,-22,39,18,9,'#43ebe0',ink,2.5);rect(-91,-11,41,6,3,'#2fb5c2',ink,2);
  for(let x of [-79,-67])dot(x,0,2.3,ink);
  h.beginPath();h.arc(-73,2,5,.3,2.84);paint(null,ink,1.8)
 }
 label(more?(j?'Extra time':'Frenzy'):j?'Hire helper':'Rush boots',19,-13,24,'white',c,3);
 if(bought)label(more?(j?'+6 sec':s.power>0?Math.ceil(s.power)+' sec':'Used'):'Active',16,14,21,'#a5fc9d');
 else{coin(-6,15,.68);label(fee,24,15,23,can?'#fffba6':'#fff',c,3)}
 if(can&&!bought){sparkle(92,-28,8+2*Math.sin(s.t*5));sparkle(-101,12,6,'#fff99e')}
 h.restore()
}
function hud(){
 const t=s.t,idle=s.mode==='idle';
 h.clearRect(0,0,540,960);
 h.fillStyle=grad(0,121,'#05416fb9','#05537a00');h.fillRect(0,0,540,121);
 const dark='#222c46';
 badge(16,21,91,55,20,grad(21,55,'#ff774a','#dc302d'),'#fff5cf');label('DAY '+s.level,61,49,22,'#fff','#992c26',2);
 for(let k of [0,1]){
   let x=k?232:116;
   badge(x,21,109,55,20,remaining(k)?dark:'#288657','#fffcdf');
   icon(k,x+25,49,.84);label(s.served[k]+'/'+s.max[k],x+73,48,21)
 }
 badge(350,21,99,55,20,s.timer<8?'#c43036':dark,'#fff5da');dot(371,48,11,'#fff5da');shape([371,41,371,48,376,51],null,ink,2.4);label(Math.ceil(s.timer)+'s',414,48,23);
 speaker(493,48,active,dark);
 if(idle){
  h.save();h.translate(270,132+Math.sin(t*2)*1.9);h.rotate(-.04);
  for(const [txt,x,f]of [['Pepper',-48,['#fffcdf','#ffb940']],['Pier',91,['#fbffff','#81ffed']]]){
   label(txt,x,6,56,'#c03628',ink,11);label(txt,x,0,56,grad(-25,47,...f),ink,8)
  }
  sparkle(-154,-9,10,'#fff2ae');sparkle(148,12,8,'#fff9e5');h.restore()
 }else{
  badge(205,94,130,49,25,'#203050','#fff5da');coin(232,118,.99);label(s.coins,289,118,27,'#ffec79');
  if(s.combo>=3&&s.since<2.4)label('x'+s.combo,388,118,29,'#ffed53',ink,4.5)
 }
 for(let k=0;k<2;k++){
  const x=k?456:78,y=k?552:539;
  if(!remaining(k)){
   dot(x,y,22,'#19ac71','white',3);shape([x-11,y,x-2,y+9,x+10,y-10],null,'white',5)
  }else{
   h.save();h.translate(x,y+Math.sin(t*3+k)*2);
   shape([0,18,0,38,k?-18:18,22],cream,ink,2.6);rect(-24,-24,48,48,17,cream,ink,2.6);icon(k,0,0,.8);
   h.restore()
  }
 }
 const idx=nextTask();
 if(idx>=0){
  const [x,z]=SLOTS[idx],pos=cam.project(x,.1,z);
  if(idle||(chef.route<0&&!chef.moving&&(s.elapsed<3.2||s.since>3.8))){
   const u=pos[0],v=pos[1]+Math.sin(t*5)*6;
   shape([u-17,v-38,u+17,v-38,u,v-13],'#ffe336','#6c3829',3.2);
   hand(u+26,v+4-Math.cos(t*5)*4,t,.85)
  }
 }
 if(chef.load){
   const [x,y]=cam.project(chef.x,3.59,chef.z);
   rect(x-31,y-17,62,32,14,dark,'#fff9e7',2);icon(chef.kind,x-14,y,.57);label(chef.load,x+12,y,21)
 }
 for(const f of s.flights){
  const p=f.age/.23;
  sparkle(f.x+(f.k?-42:42)+p*9,f.y-p*23,8*Math.sin(p*Math.PI),'#fff490')
 }
 if(s.burst>0){
  const p=1-s.burst/.44;
  const [x,y]=cam.project(chef.x,1,chef.z);
  for(let j=0;j<8;j++){
   const a=j*TAU/8,r=28+46*p;
   sparkle(x+r*Math.sin(a),y+r*Math.cos(a),10*Math.sin(p*Math.PI),j%2?'#ffd933':'#ffffff')
  }
 }
 for(const o of s.tickets){
  const p=o.age/.59;
  coin(mix(o.from[0],231,p),mix(o.from[1],118,p)-94*Math.sin(p*Math.PI),1.04+Math.sin(p*TAU)*.19)
 }
 for(const e of s.effects){
  const p=e.age/e.duration;h.globalAlpha=clamp((1-p)*3,0,1);label(e.txt,e.x,e.y-54*p,26,e.col,ink,5)
 }
 h.globalAlpha=1;
 const call=s.noteTime>0?s.note:idle?'Tap the pizza oven!':s.done?'All orders served!':
 chef.route>=2?'Serving customers...':chef.route>=0?'Picking up...':chef.moving?'':idx<0?'Helper serving the last order!':
 chef.load?'Tap the '+(chef.kind?'juice':'pizza')+' counter!':(idx===0?'Pick up pizza':'Pick up drinks');
 h.fillStyle=grad(747,213,'#15153000','#16203d99','#0b2132cc');h.fillRect(0,747,540,213);
 if(call){
  const text=call;
  h.font='700 26px Pop, sans-serif';const w=Math.max(253,h.measureText(text).width+56);
  badge(270-w/2,777,w,51,26,ink,'#ffe591',3);label(text,270,803,26,'#fff6d4')
 }
 upButton(0);upButton(1);
 if(s.mode==='win'||s.mode==='lose'){
  const ok=s.mode==='win';
  result(ok,ok?'Great shift!':'Time up!',s.progress+' served  /  Best streak '+s.best,ok?s.level===3?'Play again':'Next day':'Try again',s.ending)
 }
}
function snapshot(){
 game.dataset.state=JSON.stringify({mode:s.mode,level:s.level,progress:s.progress,sound:active,auto,inputs:s.inputs,renderer:gun.name,
 max:s.max,served:s.served,coins:s.coins,dash:s.dash,hire:s.hire,power:s.power,used:s.used,combo:s.combo,timer:+s.timer.toFixed(1),time:+s.elapsed.toFixed(2),
 target:chef.route,kind:chef.kind,load:chef.load,moving:chef.moving,stock:s.stock,to:chef.target,helper:waiter?[waiter.kind,waiter.load,waiter.route]:null,done:!!s.done});
}
function toggle(){active=!!snd.set(!active);if(active)snd.play('tap');snapshot()}
function freeMove(x,z){
 chef.target=[clamp(x,-4.9,4.9),clamp(z,-3.36,2.09)];chef.route=-1;chef.after=null
}
function target(x,y){
 if(y>840||y<145)return -1;
 if(y>453&&y<776)return x<243?2:x>297?3:-1;
 if(y>=145&&y<=453)return x<235?0:x>305?1:-1;
 return -1
}
function order(x,y){
 if(x>450&&y<92){toggle();return}
 if(s.mode==='win'||s.mode==='lose'){
  if(s.ending>.22&&Math.abs(x-270)<178&&Math.abs(y-555)<59)reset(s.mode==='win'?s.level%3+1:s.level);
  return
 }
 if(s.done)return;
 if(s.mode==='idle'&&x<115&&y<93){reset(s.level%3+1);snd.play('tap');return}
 if(y>839&&y<947){upgrade(x>270?1:0);return}
 if(y<94)return;
 first();s.inputs++;snd.play('tap');s.noteTime=0;
 hold={x,y,last:null};
 const idx=target(x,y);
 if(idx>=0)request(idx);
 else if(y>765&&y<840){const t=nextTask();if(t>=0)request(t)}
 else freeMove(...cam.world(x,y));
 snapshot()
}
events(order,(x,y)=>{
 if(!hold||Math.hypot(x-hold.x,y-hold.y)<8)return;
 hold.drag=true;hold.ex=x;hold.ey=y;
 const [xx,zz]=cam.world(x,y),id=target(x,y);
 if(id>=0&&((id<2&&y<360)||(id>=2&&y>564))){
   if(hold.last!==id){request(id);hold.last=id}
 }else{freeMove(xx,zz);hold.last=-1}
},cancel=>{
 if(cancel&&hold){chef.target=null;chef.route=-1;chef.after=null}
 else if(hold&&hold.drag&&hold.last<0){
  const idx=target(hold.ex,hold.ey);
  if(idx>=0&&Math.abs(hold.ey-(idx<2?400:542))<64)request(idx)
 }
 hold=null
},(k,down)=>{
 if(!down){keys[k]=false;return}
 if(k==='m')return toggle();
 if(k===' '||k==='enter'){if(s.mode==='win'||s.mode==='lose')order(270,553);else order(270,800);hold=null;return}
 if(/^[1-4]$/.test(k)){const p=SLOTS[+k-1];order(...cam.project(p[0],0,p[1]));hold=null;return}
 if(!['arrowup','arrowdown','arrowleft','arrowright','w','s','d','a'].includes(k))return;
 keys[k]=true;first();s.inputs++
});
window.addEventListener('blur',()=>{keys={}});
reset(1);
loop(tick,()=>{compose();hud();snapshot()});
if(window.playableDemo)window.playableDemo({
 start(){auto=true;first();helperPlan()},
 step(){if(s.mode==='play')helperPlan()},
 takeover(){auto=false;chef.route=-1;chef.target=null;chef.after=null;hold=null;keys={};s.timer=Math.max(33,s.timer)}
})
})();
