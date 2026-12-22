(()=>{
const sound=RiftSound,mesh=new Batch(),sizes=[1.83,2.34,2.96,3.74,4.72,5.75,6.73],names=['Lighthouse','Clock Tower','Rocket'];
const colors=['#ffdb49','#45f0ff','#ff6c74','#ffaf38','#99f675'];
let s,gun,active=false,keys={},stick,cam,goal,aim,prevGoal;
function reset(level){
 const town=makeTown(level);
 if(!gun)gun=viewFor(town.terrain);else gun.replace(town.terrain);
 s={level,items:town.items,boss:town.boss,mode:'idle',t:0,elapsed:0,remain:[48,47,42][level-1],count:0,x:0,z:0,xp:0,rank:0,r:sizes[0],w:20.3,combo:0,last:-99,boost:0,pop:0,shake:0,auto:false,inputs:0,ending:0,done:false,
  drops:[],dust:[],float:[],callout:'',pulse:0,blocked:0,free:0,
  gates:[0,17,58,175,422,812,level===3?1590:1240]};
 keys={};stick=goal=aim=null;prevGoal=0;cam=camera(0,0,s.w);
}
reset(1);
function start(){if(s.mode==='idle')s.mode='play'}
function end(win){s.mode=win?'win':'lose';s.ending=0;stick=goal=aim=null;sound.play(s.mode)}
function announce(str){s.callout=str;s.pop=1.18}
function words(x,z,txt,color,lift=1){s.float.push({x,z,txt,color,lift,age:0});if(s.float.length>10)s.float.shift()}
function burst(o,n){
 for(let i=0;i<n;i++){
  const a=Math.random()*TAU,v=(1+Math.random()*3)*o.r**.44;
  s.dust.push({x:o.x,z:o.z,y:.4+Math.random()*o.h*.52,vx:v*Math.sin(a),vz:v*Math.cos(a),vy:v*1.2,life:.26+Math.random()*.31,r:(.08+Math.random()*.18)*Math.max(1,o.r*.54),color:i%3===0?'#fcf8dd':colors[i%5]})
 }
}
function eat(o){
 o.eaten=true;o.cx=s.x;o.cz=s.z;o.drop=o===s.boss?1.15:o.need>=2?.75:.43;
 s.drops.push(o);s.count++;s.xp+=o.score;
 s.combo=s.elapsed-s.last<1.18?s.combo+1:1;s.last=s.elapsed;
 if(o.kind==='time'){s.remain+=2;sound.play('clock');words(o.x,o.z,'+2s','#b4ff66',2.5)}
 else{sound.play('gulp',s.combo);if(o.score>=5||s.combo%3===1)words(o.x,o.z,'+'+o.score,'#ffeb66',o.h*.6)}
 if(o.need>=2){s.shake=.26;sound.play('crash',o.need-1)}
 burst(o,o.need>=2?21:4);
 if(s.combo%13===0&&s.boost<.35){s.boost=1.8;sound.play('rush');s.pulse=.44}
 if(s.rank<s.boss.need&&s.xp>=s.gates[s.rank+1]){
   s.rank++;s.pulse=.46;sound.play('grow',s.rank);s.shake=.24;
   announce(s.rank===s.boss.need?'GO FOR IT!':['','SIZE UP!','EAT SHOPS!','EAT HOTELS!','EAT TOWERS!','MEGA RIFT!'][s.rank])
 }
 if(o===s.boss){s.done=true;s.shake=.6;s.boost=0;announce('GOT IT!')}
}
function plan(){
 const route=[[0,-4],[1.85,-14],[.2,-21],[-8,-20],[-20,-22],[-21,-11],[-21,0],[-12,1],[-7,7],[1,13],[11,10],[19,1]];
 let p=route[prevGoal];
 if(!p||Math.hypot(s.x-p[0],s.z-p[1])<.46)p=route[++prevGoal];
 if(!p){
   let best=1e6;
   for(const o of s.items)if(!o.eaten&&o.need<=s.rank&&o!==s.boss){let v=Math.hypot(s.x-o.x,s.z-o.z)-Math.sqrt(o.score);if(v<best){best=v;p=[o.x,o.z]}}
 }
 aim=p
}
function tick(dt){
 s.t+=dt;sound.update(dt,s.mode==='play');
 if(s.mode==='lose'||s.mode==='win'){s.ending+=dt;return}
 if(s.mode==='idle')return;
 s.elapsed+=dt;s.shake=Math.max(0,s.shake-dt);
 for(const k of ['boost','pop','pulse','blocked'])s[k]=Math.max(0,s[k]-dt);
 const r=s.r=mix(s.r,sizes[s.rank],1-Math.exp(-dt*6)),rush=s.boost>0;
 s.w=mix(s.w,15.36+r*2.7+(r-1.83)*1.76,1-Math.exp(-dt*4));
 let u=0,v=0;
 const dx=Number(!!(keys.arrowright||keys.d))-Number(!!(keys.arrowleft||keys.a)),dy=Number(!!(keys.arrowdown||keys.s))-Number(!!(keys.arrowup||keys.w));
 if(dx||dy){u=cam.c*dx+cam.s*dy;v=cam.c*dy-cam.s*dx}
 else if(stick&&stick.moved){const a=(stick.x-stick.u)/57,b=(stick.y-stick.v)/57;u=a*cam.c+b*cam.s;v=b*cam.c-a*cam.s}
 else if(aim||goal){const p=aim||goal;u=p[0]-s.x;v=p[1]-s.z;const l=Math.hypot(u,v);if(l<.14){u=v=0;goal=null}else if(l<1){u/=l;v/=l}}
 let mag=Math.hypot(u,v);
 if(mag>.003&&!s.done){
  const speed=dt*(7.95+s.rank*.76)*(rush?1.2:1)/Math.max(1,mag);
  s.x=clamp(s.x+u*speed,-46,46);s.z=clamp(s.z+v*speed,-46,46);s.free=0
 }else s.free+=dt;
 if(!s.done){
  s.remain-=dt;
  if(s.remain<=0){s.remain=0;end(false);return}
  if(s.remain<=4&&Math.ceil(s.remain+dt)>Math.ceil(s.remain))sound.play('warn');
  let no=null;
  for(const o of s.items){
   if(o.eaten)continue;
   if(o.patrol){const a=o.patrol;o[a.axis]=a.center+Math.sin(s.elapsed*a.speed)*.55}
   const ux=s.x-o.x,uz=s.z-o.z,d=Math.hypot(ux,uz),big=o.need>=2;
   if(o.need>s.rank){
    if(d<o.r*.68&&(!no||no.r<o.r))no=o;
    continue
   }
   const lip=Math.max(.4,r*.96-(big?.25:.17)*o.r);
   if(d<lip){eat(o);if(s.done)break}
   else if(!big&&d<r*(rush?1.92:1.23)+.22){
     const pull=dt*(rush?10:4)*(1+r/d);o.x+=ux*pull;o.z+=uz*pull;o.patrol=null
   }
  }
  if(no&&s.elapsed>1.3){s.blocked=.55;s.need=no.need+1}
 }
 for(const d of s.drops)d.age+=dt;
 s.drops=s.drops.filter(d=>d.age<d.drop);
 for(const p of s.dust){p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=dt*17}
 s.dust=s.dust.filter(p=>p.life>0&&p.y>-.3);
 for(const p of s.float)p.age+=dt;
 s.float=s.float.filter(p=>p.age<.62);
 if(s.done&&s.boss.age>=s.boss.drop)end(true);
}
function portal(){
 const m=mesh,r=s.r,x=s.x,z=s.z,t=s.t;
 m.push(x,.132,z);
 const rush=s.boost>0;
 for(const [o,i,y,h,c] of [[1.04,.875,0,.04,'#15113b'],[1.02,.936,.039,.01,rush?'#ff6e2a':'#0074ee'],[.982,.877,.068,.018,rush?'#ffcf25':'#25e9ff'],[.907,.868,.063,.045,'#dcfdff'],[.88,.87,.019,.16*r,'#4938c3'],[.87,.8,-.15*r,.34*r,'#261966'],[.81,0,-.48*r,.38*r,'#0c072c']])m.ring(0,y,0,r*o,r*i,h,60,glow(c));
 for(let k=0;k<4;k++){
  m.ring(0,.079,0,r*.965,r*.913,0,12,glow('#f2ffff'),k*TAU/4+t*1.9,.58);
  m.ring(0,-r*.08,0,r*.862,r*.797,.13*r,10,glow(rush?'#ffb64a':'#6553f2'),k*TAU/4-t*3,.74)
 }
 for(let i=0;i<16;i++){
  const p=(t*.72+i*.413)%1,a=i*4+t*3,rho=r*(.83-.58*p);
  m.ball(rho*Math.sin(a),-r*.49*p,rho*Math.cos(a),r*.041,r*.042,r*.041,glow(i%2?'#8a96ff':'#f8feff'))
 }
 m.pop()
}
function drawObject(o){
 const m=mesh,is=o.eaten;
 let x=o.x,z=o.z,y=o.y,rx=0,rz=0,ang=o.angle,scale=o.s,sy=1;
 if(is){
   const p=clamp(o.age/o.drop,0,1),j=p*p*(3-2*p),f=Math.hypot(s.x-o.x,s.z-o.z);
   const a=Math.atan2(s.x-o.x,s.z-o.z);
   const q=(o.need>1?.68:1.78)*Math.sin(p*2.58);rx=q*Math.cos(a);rz=-q*Math.sin(a);
   ang+=p*p*(o.need>=2?.29:1.45);
   x=mix(x,s.x,j);z=mix(z,s.z,j);
   y+=Math.sin(p*Math.PI)*Math.min(.39,f*.08)-p*p*(o.h+o.r+.34);
   scale*=1-.48*p*p
 }else{
   if(o.kind==='time'){y+=.22*Math.sin(s.t*3+o.k);ang=Math.sin(s.t*2)*.65+.32;rx=-.55}
   if(o.h>=2.5&&o.need>s.rank){
    const a=x-s.x,b=z-s.z,dx=cam.c*a-cam.s*b,dz=cam.s*a+cam.c*b;
    if(Math.abs(dx)<o.r+s.r*.8&&dz>-o.r&&dz<o.h+o.r*.8)sy=clamp((dz-o.r*.28)*cam.up/(cam.f*o.h),.78,1);
   }
   o.sy=mix(o.sy,sy,.22);sy=o.sy
 }
 m.push(x,y,z,rx,0,rz,scale);m.push(0,0,0,0,ang);m.stamp(o.mesh,sy,(!is&&o.need>s.rank&&o.h>2.49)?4:0);m.pop();m.pop()
}
function draw(){
 const a=s.shake*(s.w/32),t=s.t;
 cam=camera(s.x+Math.sin(t*129)*a*.22,s.z+Math.cos(t*138)*a*.24,s.w);
 mesh.clear();portal();
 for(const o of s.items){
  if(o.eaten)continue;
  const p=cam.project(o.x,0,o.z),b=(o.r*1.5+1)*cam.px;
  if(p[0]<-b||p[0]>540+b||p[1]<-b||p[1]>960+b+o.h*cam.f*cam.px)continue;
  drawObject(o)
 }
 for(const o of s.drops)drawObject(o);
 for(const p of s.dust){const k=p.r*clamp(p.life*6,0,1);mesh.box(p.x,p.y,p.z,k,k,k,p.color,p.life*6,p.life*5,p.life*8)}
 gun.render(mesh,cam,t,[s.x,s.z,s.r,0]);hud();snapshot()
}
function snapshot(){
 game.dataset.state=JSON.stringify({mode:s.mode,level:s.level,renderer:gun.name,sound:active,auto:s.auto,inputs:s.inputs,progress:s.xp,rank:s.rank+1,need:s.boss.need+1,items:s.count,remain:+s.remain.toFixed(2),x:+s.x.toFixed(2),z:+s.z.toFixed(2),combo:s.combo,boost:s.boost>0,
 to:goal,boss:[s.boss.x,s.boss.z],width:s.w,targets:s.items.filter(o=>!o.eaten&&o.need<=s.rank&&Math.abs(s.x-o.x)<s.w*.6&&Math.abs(s.z-o.z)<s.w).map(o=>[Math.round(o.x*10)*.1,Math.round(o.z*10)*.1,o.score])})
}
function hud(){
 const t=s.t,r=s.r*cam.px,idle=s.mode==='idle',ready=s.rank===s.boss.need,navy='#16203e',c=ctx;
 c.clearRect(0,0,540,960);c.fillStyle=grad(0,170,'#18294399','#18294300');c.fillRect(0,0,540,170);
 const center=cam.project(s.x,.1,s.z);
 if(s.pulse>0){const p=s.pulse/.46;c.globalAlpha=p;c.beginPath();c.ellipse(270,508,r*(2-p),r*cam.up*(2-p),0,0,TAU);paint(null,'#cdffff',2+6*p);c.globalAlpha=1}
 for(const p of s.float){
  const a=p.age/.62,[x,y]=cam.project(p.x,p.lift+.7,p.z);c.globalAlpha=clamp((1-a)*3,0,1);
  label(p.txt,x,y-42*a,25+5*Math.sin(a*Math.PI),p.color,navy,5)
 }
 c.globalAlpha=1;
 if(idle){
  c.save();c.translate(270,198+3*Math.sin(t*2));c.rotate(-.075);
  for(const [str,y,sz,f] of [['POCKET',-17,47,['#fffef4','#c9e7ff']],['RIFT',39,94,['#fff9a2','#ffbc08','#ff8335']]]){
   label(str,0,y+7,sz,'#294792','#152146',13);label(str,0,y,sz,grad(y-sz*.36,sz*.88,...f),'#152146',10)
  }
  for(const x of [-112,112])sparkle(x,13,9+Math.sin(t*3)*2,'#ffeb75');c.restore();
  let phase=t*2.4;
  
  const dx=Math.cos(phase)*60,dy=Math.sin(phase)*26;
  c.beginPath();c.ellipse(270,757,66,29,0,0,TAU);c.setLineDash([6,9]);paint(null,'#ffffffdd',4);c.setLineDash([]);
  dot(270+dx,757+dy,17,'#ffffff5c','white',2);hand(270+dx,757+dy,t,.9);
  badge(103,848,334,62,32,'#111e41ed','#42eaff',3);
  label('DRAG TO SWALLOW',270,879,29,'#fff');
 }else{
  if(!s.done){
   const p=cam.project(s.boss.x,s.boss.h*s.boss.sy+.4,s.boss.z);
   const b=cam.project(s.boss.x,0,s.boss.z);
   const dx=b[0]-270,dy=b[1]-508,theta=Math.atan2(dx,-dy);
   if(ready){
    const inside=p[0]>50&&p[0]<490&&p[1]>136&&p[1]<834;
    const scale=Math.min(198/Math.max(.1,Math.abs(dx)),295/Math.max(.1,Math.abs(dy)));
    c.save();c.translate(inside?p[0]:270+dx*scale,inside?p[1]-19+7*Math.sin(t*5):508+dy*scale);
    c.rotate(inside?Math.PI:theta);shape([0,-21,20,17,0,9,-20,17],'#ffdd29',navy,5);c.restore()
   }
   if(s.pop>0){
    const k=1+.09*Math.sin(Math.min(1,(1.18-s.pop)*4)*Math.PI);
    label(s.callout,270,228,46*k,'#fff376',navy,8)
   }else if(s.blocked>0){
    label('SIZE '+s.need+' NEEDED',270,205,28,'#fff4bc',navy,5)
   }else if(s.boost>0)label('MAGNET RUSH',270,214+Math.sin(t*10)*3,33,'#fff17c',navy,6);
   if(s.elapsed-s.last<1.22&&s.combo>=3)label('x'+s.combo,center[0],center[1]-r*.88-22,32,'#fff79e',navy,6);
   if(s.free>2.4&&!s.auto)label('Drag anywhere',270,849,26,'#fff',navy,5)
  }
  if(stick&&stick.moved){
   dot(stick.u,stick.v,45,'#12234254','#ffffffab',3);const a=Math.atan2(stick.y-stick.v,stick.x-stick.u);
   dot(stick.u+33*Math.cos(a),stick.v+33*Math.sin(a),22,'#fff9','#fff',3)
  }
  c.save();c.translate(78,875);c.rotate(.255);rect(-48,-48,96,96,12,'#142041bd','#fff',2.5);
  for(const o of s.items)if(!o.eaten&&o.need>=2&&o!==s.boss)rect(o.x-2.8,o.z-2.8,5.6,5.6,1.6,o.need<=s.rank?'#5eeffc':'#b2b9d9');
  sparkle(s.boss.x,s.boss.z,9,'#ffdc40');dot(s.x,s.z,5.2,'#18142d','#42ffff',3);c.restore();
 }
 const fill=ready?1:(s.xp-s.gates[s.rank])/(s.gates[s.rank+1]-s.gates[s.rank]);
 badge(22,27,290,53,27,navy);
 rect(107,38,194,31,16,'#39436a');if(fill>0)rect(107,38,Math.max(8,194*fill),31,16,grad(38,31,'#90fffa','#16d6fd','#0081fa'));
 label('SIZE '+(s.rank+1),68,54,23,'#fbffff');label(ready?'MAX':s.xp+' / '+s.gates[s.rank+1],205,54,20,'#fff',navy,3);
 badge(327,27,122,53,26,s.remain<9?'#cd3348':navy);
 dot(354,55,14,'#ffce43');dot(354,55,10,'#fff');shape([354,48,354,55,359,58],null,navy,2.6);
 label(Math.ceil(s.remain)+'s',404,54,27);speaker(493,54,active);
 const desc=ready?'Eat the '+names[s.level-1]+'!':'Reach size '+(s.boss.need+1)+'  •  '+names[s.level-1];
 badge(62,91,416,40,19,'#131e3ce5',null,0);label('LV '+s.level,106,111,20,'#ffdf56');label(desc,303,111,21);
 if(idle){shape([60,105,54,110,60,116],null,'#fff',3);shape([150,105,156,110,150,116],null,'#fff',3)}
 if(s.done&&s.mode==='play')label('GOT IT!',270,220,50,'#ffed5e',navy,8);
 if(s.mode==='win'||s.mode==='lose'){
  let won=s.mode==='win';result(won,won?'City cleared!':'Time up!',s.count+' swallowed   /   '+s.xp+' pts',won?(s.level===3?'Play again':'Next city'):'Try again',s.ending)
 }
}
function toggle(){active=!!sound.set(!active);if(active)sound.play('tap');snapshot()}
events((x,y)=>{
 if(x>452&&y<95){toggle();return}
 if(s.mode==='win'||s.mode==='lose'){if(s.ending>.22&&Math.abs(x-270)<178&&Math.abs(y-555)<58)reset(s.mode==='win'?s.level%3+1:s.level);return}
 if(s.mode==='idle'&&x<174&&y>82&&y<148){reset(x<90?(s.level+1)%3+1:s.level%3+1);sound.play('tap');return}
 start();s.inputs++;s.free=0;goal=cam.world(x,y);stick={x,y,u:x,v:y,moved:false};snapshot()
},(x,y)=>{
 if(!stick)return;
 let a=x-stick.u,b=y-stick.v,len=Math.hypot(a,b);
 if(len>6){stick.moved=true;goal=null}
 if(len>72){stick.u=x-a*72/len;stick.v=y-b*72/len}
 stick.x=x;stick.y=y;
},cancel=>{if(cancel||stick?.moved)goal=null;stick=null},(k,down)=>{
 if(k==='m'&&down)return toggle();
 if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' ','enter'].includes(k))return;
 if(s.mode==='win'||s.mode==='lose'){if(down)reset(s.mode==='win'?s.level%3+1:s.level);return}
 if(down){start();s.inputs++;goal=null}
 keys[k]=down
});
window.addEventListener('blur',()=>{keys={}});
loop(tick,draw);
if(window.playableDemo)window.playableDemo({
 start(){s.auto=true;start();plan()},
 step(){plan()},
 takeover(){s.auto=false;aim=goal=stick=null;keys={};s.remain=Math.max(30,s.remain)}
});
})();
