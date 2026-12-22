'use strict';
const prices={bow:[12,22,34],gun:[18,26,38]};
const span=3.8,levelCost=p=>prices[p.type][p.lv]||0;
const reach=p=>p.type==='gun'?225+8*p.lv:(p.id===2?265:204)+10*p.lv;
const dist=(p,q)=>hypot(p.x-q.x,p.y-q.y);
const heading=(p,q)=>Math.atan2(q.x-p.x,(q.y-p.y)/SINE);
function rotateTo(p,a,k){
 const d=a-p.angle;
 p.angle+=Math.atan2(sin(d),cos(d))*clamp(k)
}
function newBattle(level=1){
 setMap(level);
 const [x,y]=region.hero;
 const b={mode:'idle',auto:false,level,gold:[0,18,20,24][level],casts:0,breaks:0,fires:[],thaws:0,life:12,time:0,inputs:0,wave:1,kills:0,slams:0,work:0,combo:0,end:0,warn:0,shake:0,coins:0,
  enemies:[],guards:[],queue:[],bolts:[],fx:[],ash:[],toast:null,serial:0,flanks:[[12.4,25.4],[11.4,24.5],[10.6,22.5,33.2]][level-1].slice(),dropAt:0,
  towers:pads.map((p,id)=>({...p,id,lv:0,angle:0,cool:0,kick:0,age:0,ice:0})),
  hero:{x,y,angle:.32*region.side,cd:0,h:0,swing:0,step:0,run:0,cool:0,jump:null,goal:null,anchor:{x,y}}
 };
 for(let row=0;row<2;row++)for(let lane=-1;lane<=1;lane++){
  const d=finish-98+row*34,a=follow(d,lane*24);
  b.guards.push({...a,angle:a.angle+PI,home:d,d,lane,row,hp:33,cool:.25,swing:0,run:0,flash:0,wait:0});
 }
 for(const [start,n] of [[level===3?963:791,4],[510,4],[253,3],[138,1]])for(let i=0;i<n;i++){
  const group=level===1?(i===2&&start===510?'ghg':'ggg'):level===2?['grg','ggg','ghg','ggg'][i]:['ghg','rgr','ghg','grg'][i];
  spawnRow(b,start-i*37,group,1)
 }
 for(const when of [1.54,2.19,2.84])b.queue.push({time:when,group:'ggg',wave:1});
 const ranks=[['ghg','ggg','hgh','ggg','ggg','hhh','ggg','hgh','ggg','ggg','hhh','ggg','ggg','ghg'],
 ['hhh','ggg','ggg','ghg','hhh','ggg','hgh','ggg','hhh','ggg','ggg','hhh','hgh','ggg','ggg','hhh','ggg']];
 if(level>1){
  ranks[0].splice(4,2,'rgr','grg');
  ranks[1].splice(6,3,'rhr','rrr','ghg');
  if(level===3){ranks[1].push('rhr','hhh');ranks[0].push('grg','hrh')}
 }
 ranks.forEach((rows,i)=>rows.forEach((group,j)=>b.queue.push({time:(i?20.4:7.1)+j*(i?.51:.54),group,wave:i+2})));
 b.queue.push({time:level===3?31.6:30.1,group:' b ',wave:3});
 return b;
}
function spawnRow(b,d,group,wave){
 const level=b.level;
 for(let lane=-1;lane<=1;lane++){
  const who=group[lane+1];if(who===' ')continue;
  const boss=who==='b',big=who==='h',swift=who==='r';
  const kind=boss?'boss':big?'troll':swift?'runner':'goblin';
  const hp=boss?[0,1420,1720,2310][level]:big?[0,36,82,145][wave]+(level-1)*9:
   swift?[0,14,23,37][wave]:[0,16,32,54][wave]+(wave>1?(level-1)*3:0);
  const speed=boss?[0,64,60,67][level]:[0,59,79,86][wave]*(swift?1.52:big?.91:1)*(1+.05*(level-1));
  const lateral=lane*(big?28:26);
  const u={...follow(d,lateral),who,kind,id:b.serial++,d,lane,lateral,hp,max:hp,speed,cool:.23,stun:0,flash:0,swing:0,run:0,boss,big};
  if(boss){
   b.boss=u;u.angle=region.side*.18;u.face=.87;u.cast=0;u.next=1.56;u.total=1.84;
  }
  b.enemies.push(u)
 }
}
function ambushGroup(b,i){
 if(i===1||b.wave===3&&i===2)return 'ghg';
 return b.level===1?'ggg':b.level===3&&b.wave===3?'rgr':'grg'
}
function hurtCastle(b,hp){
 b.life=max(0,b.life-hp);b.warn=.46;b.shake=5.8;SFX.play('hurt')
}
function shatter(b,p){
 p.ice=0;b.thaws++;SFX.play('break');burst(b,p,'ice',12);effect(b,'thaw',p,.4)
}
function castSpell(b,u){
 b.casts++;u.next=3.65;u.swing=.36;b.shake=4;
 if(b.level===1){
  SFX.play('summon');
  for(const delta of [138,96]){
   const d=min(finish-50,u.d+delta);
   spawnRow(b,d,'ggg',2);
   effect(b,'summon',follow(d),.58);burst(b,follow(d),'spell',10)
  }
  b.enemies.sort((a,c)=>c.d-a.d)
 }else if(b.level===2){
  SFX.play('frost');
  const towers=b.towers.filter(p=>p.lv>0&&!p.ice).sort((p,q)=>q.lv-p.lv||dist(u,p)-dist(u,q));
  if(towers.length){
   const p=towers[0];p.ice=4.2;burst(b,p,'ice',15);effect(b,'frost',p,.66);
   effect(b,'beam',u,.39,{tx:p.x,ty:p.y-18})
  }
 }else{
  SFX.play('magma');
  b.fires.push({x:u.x,y:u.y,h:68,x0:u.x,y0:u.y,t:0})
 }
}
function magic(b,dt){
 const u=b.boss;
 if(u&&u.hp>0){
  if(u.face>0)u.face=max(0,u.face-dt);
  else if(u.cast>0){
   u.cast=max(0,u.cast-dt);
   if(!u.cast)castSpell(b,u)
  }else if(!u.stun&&(u.next-=dt)<=0){
   u.cast=u.total;
   SFX.play('boss')
  }
 }
 for(let i=b.fires.length-1;i>=0;i--){
  const ball=b.fires[i],a=clamp((ball.t+=dt)/1.16);
  ball.x=lerp(ball.x0,gate.x,a)+sin(a*PI)*80;
  ball.y=lerp(ball.y0,gate.y+14,a);
  ball.h=lerp(68,36,a)+sin(a*PI)*136;
  if(a>=1){
   hurtCastle(b,3);burst(b,ball,'fire',26);effect(b,'blast',ball,.63);
   effect(b,'need',ball,.85,{text:'-3 HP'});b.fires.splice(i,1);
  }
 }
}
function effect(b,kind,p,dur,opts={}){
 b.fx.push({kind,x:p.x,y:p.y,t:0,dur,...opts})
}
function burst(b,p,type,n=9){
 for(let j=0;j<n;j++){
  const a=Math.random()*TAU,r=25+Math.random()*91;
  b.ash.push({type,x:p.x,y:p.y,h:type==='stone'?4:15,dx:r*cos(a),dy:r*sin(a)*.76,v:58+Math.random()*106,t:0,dur:.31+Math.random()*.26,size:3+Math.random()*5,spin:a});
 }
}
function announce(b,text,dur=1.8,hot=false){
 b.toast={text,dur,t:0,hot}
}
function startBattle(b){
 if(b.mode==='idle'){b.mode='play';SFX.play('wave')}
}
function hit(b,u,amount,stun=0){
 if(u.hp<=0)return;
 u.flash=.15;u.hp-=amount;
 if(!u.boss||stun>.2)u.stun=max(u.stun,u.boss?stun*.42:stun);
 if(u.hp<=0){
  const reward=u.boss?12:1;
  b.kills++;b.gold+=reward;b.coins=.31;
  effect(b,'coin',u,.63,{delay:(u.id%3)*.045});
  effect(b,'fall',u,.28,{unit:{...u}});
  burst(b,u,'spark',u.boss?24:4);
  SFX.play('coin');
 }else{
  effect(b,'flash',u,.17);SFX.play('hit')
 }
}
function buy(b,p){
 if(p.ice>0){shatter(b,p);return}
 if(p.lv===3){p.age=.48;announce(b,'Fully upgraded',1);return}
 const cost=levelCost(p);
 if(b.gold<cost){
  effect(b,'need',p,.74,{text:'Need '+(cost-b.gold)+' gold'});SFX.play('deny');return
 }
 startBattle(b);
 b.work++;b.gold-=cost;p.lv++;p.kick=0;p.age=0;p.cool=.11;

 effect(b,'build',p,.73,{r:reach(p)});
 burst(b,p,'stone',11);SFX.play(p.lv===1?'build':'upgrade');
}
function targetPack(b){
 let best=0,who=null;
 for(const u of b.enemies){
  if(u.hp<=0||(!u.boss&&u.y>898))continue;
  if(u.boss&&u.cast)return u;
  let score=(u.boss?13:0)+(u.d/finish)**4*8;
  for(const other of b.enemies)if(other.hp>0&&other.y<951&&dist(other,u)<81)score+=other.big?1.45:1;
  if(score>best){who=u;best=score}
 }
 return who
}
function destination(p){
 let f=Infinity,out;
 for(let i=202;i<=finish-12;i+=3){
  const u=track[i],d=(p.x-u.x)**2+(p.y-u.y)**2;
  if(d<f){f=d;out=i}
 }
 const a=track[out],r=min(1,34/(Math.sqrt(f)||1));
 let x=lerp(a.x,p.x,r),y=lerp(a.y,p.y,r);
 if(bridge(y))x=clamp(x,crossing-25,crossing+25);
 return {x,y}
}
// Leave enough space to see the enemy wind up, even on the narrow bridge.
function duelSpot(u){
 const p=follow(max(202,u.d-55),region.side*14);
 if(u.y>789&&abs(p.x-u.x)<32)p.x=u.x+(u.x>270?-46:46);
 if(bridge(p.y))p.x=clamp(p.x,crossing-34,crossing+34);
 return p
}
function command(b,x,y,smart=false,drag=false){
 const h=b.hero;

 let u=smart?targetPack(b):null;
 if(!smart&&!drag){
  let nearest=53;
  for(const v of b.enemies)if(v.hp>0){
   const d=hypot(v.x-x,v.y-y-(v.boss?22:9));
   if(d<nearest){nearest=d;u=v}
  }
 }
 if(smart&&!u){announce(b,'No targets in range',1);return}
 const aim=u?.boss?duelSpot(u):u?follow(clamp(u.d+(u.stun>0||u.cast?0:18),224,finish-4),u.lane*16):destination({x,y});
 startBattle(b);
 if(h.jump){
  h.jump.next=aim;
  if(!drag)effect(b,'move',aim,.46);
  return
 }
 if(h.cd<=0&&!drag){
  const dur=.26+min(dist(h,aim)/2100,.19);
  h.cd=span;h.swing=h.cool=0;h.jump={start:{x:h.x,y:h.y},end:aim,dur,t:0};
  h.goal=null;h.angle=heading(h,aim);h.run=0;
  b.slams++;SFX.play('leap');
  effect(b,'target',aim,dur);
 }else{
  h.goal=h.anchor=aim;
  if(!drag)effect(b,'move',aim,.46);
 }
}
function updateHero(b,dt){
 const h=b.hero;
 h.cd=max(0,h.cd-dt);h.cool=max(0,h.cool-dt);h.swing=max(0,h.swing-dt);
 if(h.jump){
  const j=h.jump,u=clamp((j.t+=dt)/j.dur);
  h.x=lerp(j.start.x,j.end.x,u);h.y=lerp(j.start.y,j.end.y,u);h.h=4*u*(1-u)*95;
  if(u<1)return;
  h.jump=null;h.anchor=j.end;h.h=0;h.angle=0;h.swing=.22;h.cool=.31;
  let count=0;
  for(const v of b.enemies)if(v.hp>0&&dist(h,v)<=102){
   const interrupt=v.boss&&v.cast>0;
   if(interrupt){
    v.cast=0;v.next=3.55;v.stun=1.1;b.breaks++;
    effect(b,'break',v,.86);burst(b,v,'ice',17);SFX.play('break')
   }
   hit(b,v,v.boss?(interrupt?296:165):67,.86);if(v.hp<=0)count++
  }
  effect(b,'slam',h,.54);burst(b,h,'gold',21);b.combo=max(b.combo,count);b.shake=6.7;
  if(j.next)h.goal=h.anchor=j.next;
  if(count>=3)effect(b,'combo',h,1.04,{text:count+' KO!'});
  SFX.play('slam');return
 }
 let target=null,near=116;
 if(!h.goal)for(const v of b.enemies){
  const r=dist(v,h);
  if(v.hp>0&&v.y<=926&&r<near&&dist(h.anchor,v)<124){target=v;near=r}
 }
 let dest=h.goal||target||h.anchor;
 // Walk across the planks while the leap is recharging.
 if(h.y<629&&dest.y>777)dest={x:crossing,y:646};
 else if(h.y>777&&dest.y<629)dest={x:crossing,y:760};
 if(h.y>=629&&h.y<=777&&abs(dest.x-crossing)>42)dest={x:crossing,y:dest.y>=695?781:624};
 if(target&&near<60)dest=target;
 const duel=target?.boss&&near<99;
 if(duel)dest=duelSpot(target);
 const d=dist(h,dest),stop=dest===target?32:2;
 if(target||d>stop)rotateTo(h,heading(h,duel?target:dest),dt*14);
 if(d>stop){
  const a=min(1,(h.goal?303:174)*dt/d);
  h.x=lerp(h.x,dest.x,a);h.y=lerp(h.y,dest.y,a);
  h.run=1;
 }else{
  h.goal=null;h.run=0
 }
 if(target&&near<(duel?77:55)&&h.cool<=0){
  h.swing=.35;h.cool=.57;h.angle=heading(h,target);
  effect(b,'slash',h,.27,{angle:h.angle});
  SFX.play('slash');
  for(const v of b.enemies)if(v.hp>0&&dist(v,target)<43)hit(b,v,17,.07)
 }
}
function weapons(b,dt){
 for(const p of b.towers)if(p.lv){
  if(p.ice>0){
   p.ice=max(0,p.ice-dt);
   if(!p.ice)burst(b,p,'ice',7);
   continue
  }
  p.age+=dt;p.cool-=dt;p.kick=max(0,p.kick-dt*5.4);
  const gun=p.type==='gun',r=reach(p);
  let target,best=-1;
  for(const u of b.enemies)if(u.hp>0&&dist(u,p)<r){
   let points=u.d;
   if(gun){
    points=u.d*.006+(u.boss?9:0);
    for(const v of b.enemies)if(v.hp>0&&dist(u,v)<56)points++;
   }
   if(points>best){target=u;best=points}
  }
  if(!target)continue;
  const a=heading(p,target);rotateTo(p,a,dt*17);
  if(p.cool>0)continue;
  p.angle=a;p.cool=gun?[0,1.27,1.16,1.06][p.lv]:[0,.44,.38,.34][p.lv];p.kick=1;
  SFX.play(p.type);
  const n=gun?(p.lv===3?2:1):p.lv;
  const other=b.enemies.filter(v=>v.hp>0&&v!==target&&dist(v,p)<r).sort((v,w)=>w.d-v.d);
  for(let i=0;i<n;i++){
   const who=i===0?target:other[i-1]||target;
   const dx=(i-(n-1)*.5)*(gun?19:9);
   const start={x:p.x+sin(a)*29+dx*cos(a),y:p.y+(cos(a)*29-dx*sin(a))*SINE};
   const y0=42+9*p.lv+(gun?1:4),dur=gun?.38:dist(p,who)*.0008+.071;
   b.bolts.push({start,y0,who,dur,t:0,gun,power:gun?[0,16,21,23][p.lv]:[0,16,16,18][p.lv],x:start.x,y:start.y,h:y0});
   effect(b,'muzzle',start,.15,{h:y0,gun});
  }
 }
 for(let j=b.bolts.length-1;j>=0;j--){
  const k=b.bolts[j],u=k.who,s=clamp((k.t+=dt)/k.dur);
  k.x=lerp(k.start.x,u.x,s);k.y=lerp(k.start.y,u.y,s);
  k.h=lerp(k.y0,13,s)+(k.gun?244:43)*s*(1-s);
  if(s<1)continue;
  if(k.gun){
   effect(b,'blast',k,.42);burst(b,k,'fire',9);SFX.play('blast');
   for(const v of b.enemies)if(v.hp>0&&dist(k,v)<62)hit(b,v,k.power,.14)
  }else hit(b,u,k.power);
  b.bolts.splice(j,1);
 }
}
function troops(b,dt){
 const fronts=[Infinity,Infinity,Infinity];
 for(const u of b.enemies){
  if(u.hp<=0)continue;
  u.stun=max(0,u.stun-dt);u.swing=max(0,u.swing-dt);u.cool-=dt;u.flash=max(0,u.flash-dt);
  const lane=u.lane,idx=1+lane;
  const guard=b.guards.find(g=>g.hp>0&&g.lane===lane&&abs(g.d-u.d)<33);
  const stop=fronts[idx]-(u.boss?56:u.big?33:29);
  u.run=0;
  if(u.cast||u.face)rotateTo(u,0,dt*7);
  else if(!u.stun){
   if(guard){
    if(u.cool<=0){
     u.cool=.74;u.swing=.36;guard.flash=.17;guard.hp-=u.boss?55:u.big?17:10;
     effect(b,'flash',guard,.16);SFX.play('hit');
     if(guard.hp<=0){guard.wait=5.8;effect(b,'fall',guard,.35,{unit:{...guard,kind:'guard'}})}
    }
   }else if(u.d<stop){
    u.d=min(stop,u.d+u.speed*dt);u.run=1;
    const a=follow(u.d,u.lateral);
    u.x=a.x;u.y=a.y;rotateTo(u,a.angle,dt*13)
   }
  }
  fronts[idx]=u.d;
  if(u.d>=finish){
   hurtCastle(b,u.boss?12:u.big?3:1);u.hp=0;effect(b,'blast',u,.4);burst(b,u,'stone',11);
  }
 }
 for(const g of b.guards){
  if(g.hp<=0){
   if((g.wait-=dt)>0)continue;
   g.d=finish+10;g.hp=33;g.cool=.14;
  }
  g.flash=max(0,g.flash-dt);g.swing=max(0,g.swing-dt);g.cool-=dt;
  const u=b.enemies.find(v=>v.hp>0&&v.lane===g.lane&&v.d>finish-253);
  const front=b.guards[g.lane+1],rank=(g.row&&front.hp>0)?31:0;
  const goal=u?clamp(u.d+26+rank,finish-202+rank,g.home):g.home;
  g.run=0;
  if(abs(goal-g.d)>2){g.d+=clamp(goal-g.d,-94*dt,94*dt);g.run=1}
  const q=follow(g.d,g.lane*24);
  g.x=q.x;g.y=q.y;g.angle=q.angle+PI;
  if(u&&abs(g.d-u.d)<43){
   g.angle=heading(g,u);
   if(g.cool<=0){g.cool=.73;g.swing=.34;hit(b,u,6)}
  }
 }
}
function tickBattle(b,dt){
 b.shake=max(0,b.shake-dt*24);b.warn=max(0,b.warn-dt);b.coins=max(0,b.coins-dt);
 for(let i=b.fx.length-1;i>=0;i--){
  const f=b.fx[i];if((f.t+=dt)>=f.dur+(f.delay||0))b.fx.splice(i,1)
 }
 for(let i=b.ash.length-1;i>=0;i--){
  const f=b.ash[i];f.t+=dt;
  f.x+=dt*f.dx;f.y+=dt*f.dy;f.h=max(0,f.h+dt*f.v);f.v-=dt*580;
  if(f.t>=f.dur)b.ash.splice(i,1)
 }
 if(b.toast&&(b.toast.t+=dt)>b.toast.dur)b.toast=null;
 if(b.mode!=='play'){if(b.mode!=='idle')b.end+=dt;return}
 b.time+=dt;
 while(b.queue.length&&b.queue[0].time<=b.time){
  const row=b.queue.shift();
  if(row.wave!==b.wave){
   b.wave=row.wave;announce(b,b.wave===2?(b.level===1?'Wave 2   •   Trolls':'Wave 2   •   Raiders'):'Final wave',2);
   SFX.play('wave')
  }
  spawnRow(b,row.group===' b '?245:80,row.group,row.wave);
  if(b.boss){
   b.enemies.sort((a,c)=>c.d-a.d);
   announce(b,region.boss+' attacks!',1.86,true);SFX.play('boss');
   effect(b,'raid',b.boss,.75);burst(b,b.boss,'fire',18)
  }
 }
 if(b.flanks.length&&b.time>=b.flanks[0]){
  b.flanks.shift();b.dropAt=b.time+1.36;announce(b,region.side===1?'Ambush on the right!':'Ambush on the left!',1.32,true);
  effect(b,'raid',follow(finish-210),1.36);
  SFX.play('wave')
 }
 if(b.dropAt&&b.time>=b.dropAt){
  b.dropAt=0;
  const start=b.enemies.length;
  for(let i=0;i<3;i++)spawnRow(b,finish-181-39*i,ambushGroup(b,i),b.wave);
  for(let j=start;j<b.enemies.length;j++){
   const u=b.enemies[j];
   effect(b,'blast',u,.26);burst(b,u,'stone',4);
   u.stun=.28;
  }
  b.enemies.sort((a,c)=>c.d-a.d);b.shake=4;SFX.play('blast')
 }
 updateHero(b,dt);weapons(b,dt);magic(b,dt);troops(b,dt);
 b.enemies=b.enemies.filter(v=>v.hp>0);
 if(!b.life||(!b.queue.length&&!b.enemies.length&&!b.fires.length&&!b.dropAt&&!b.flanks.length)){
  b.mode=b.life?'win':'lose';b.end=0;b.toast=null;
  SFX.play(b.mode);b.bolts.length=0;
  if(b.mode==='win')burst(b,b.hero,'gold',36);else burst(b,gate,'fire',38)
 }
}
