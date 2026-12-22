'use strict';
(async()=>{
const canvas=document.getElementById('game'),c=canvas.getContext('2d',{alpha:false});
const sky=new Image();sky.src='assets/fjord.jpg';await sky.decode();
const T=Math.PI*2, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const fmod=(a,n)=>(a%n+n)%n, rand=i=>fmod(Math.sin(i*79.128+3)*21455.332,1);
const W=8.65, GAP=14.8, FIRST=7.4;
// Give the player space to see a whole decision before reaching it. Short
// recovery sections separate the jumps and the harder three-way choices.
const course=[
 [28,'×2'],[26,'×2'],[-36,-22,-10],['JUMP',34],[-40,-36,-44],
 [56,'×2'],[-10,-30,-22],[34,52,38],[-34,-24,-12],[34,'JUMP'],
 [-44,-60,-52],[56,30],[-52,-12,-32],[-32,-40,-10],[48,28,-14],
 [-12,-32,-60],['JUMP',36],[-76,-54,-86],[22,48,32],[-56,-32,-14],
 [-48,-16,-68],[42,-22,28],[-64,-36,-14],[24,50],[-12,-60,-30],
 [30,'JUMP'],[-68,-86,-52],[-60,44,20],[-26,-54,-12],[18,38]
];
const expert=[
 [48,'×2'],[-86,-60,-28],['JUMP',24],[-76,-86,-60],[52,-62,20],
 [-86,-32,-68],[34,'JUMP'],[-76,-86,-60],[-26,-54,-82],[18,-48,52],
 [-68,-26,-82],[-82,-54,-30],[50,22],[-26,-76,-48],[-68,-32,-82],
 [44,24,-36],['JUMP',28],[-86,-60,-76],[50,32,-68],[52,-68,24],
 [-68,-28,-86],[18,52],[-30,-48,-82],[34,'JUMP'],[-68,-48,-86],
 [-54,-62,-22],[28,48,20],[-60,-26,-76],[56,-30,28]
];
const summitPass=[
 [28,56],[-48,-76,-12],[28,'JUMP'],[-52,-86,-68],[52,20,-62],
 [-22,-76,-54],[-60,-12,-44],[20,56],['JUMP',36],[-52,-44,-86],
 [-86,-62,-22],[52,-48,18],[-32,-68,-12],[-26,56,18],[24,'JUMP'],
 [-68,-48,-76],[48,24,-32],[-76,-22,-60],[-12,-48,-86],[24,52],
 ['JUMP',34],[-76,-48,-68],[-86,-62,-22],[20,48,-60],[-12,-54,-86],
 [28,'JUMP'],[-68,-48,-60],[-26,-62,56],[-60,-22,-48],[52,24]
];
const rows=course.concat(expert,summitPass);
const breaks=[0,course.length,course.length+expert.length,rows.length];
const section=i=>i<breaks[1]?0:i<breaks[2]?1:2;
const at=i=>FIRST+(i+section(i)*1.65)*GAP;
let GOAL,finish,roundEnd,extended,runStart,level,stars,hits,air,airFlash,stageTime,checkpoint;
// Row (1-based within its course), lateral centre, travel, then phase.
// The upper objects cross the jump apex. Low objects occupy open ice between gates.
const skies=[
 [[4,-2.08,.58,0],[17,-1.5,1.25,.7],[26,1.65,1.05,2]],
 [[1,0,2.45,.5],[3,-1.7,1.1,1],[7,1.4,1.33,2],[10,.3,2,2.5],
  [13,1.45,1.25,.2,'mine'],[17,-.65,2,.2],[20,-.5,2.2,.3],
  [24,1,1.65,2],[27,-.2,2,2.9,'mine']],
 [[1,.1,2.42,.5,'mine'],[3,1.75,1,1],[3,-1.75,1,1,'mine'],
  [5,-.8,1.92,1.45],[8,0,2.5,2.2,'mine'],[9,-1.25,1.5,1.5],
  [12,1.8,1,.7],[12,-1.8,1,.7,'mine'],[15,1.75,1,3,'mine'],[15,-1.75,1,3],
  [18,.15,2.45,1.3,'mine'],[21,-1.45,1.35,.9],[23,0,2.5,1.5],
  [26,-1.7,1.05,1,'mine'],[26,1.7,1.05,1],[28,-.3,2.1,.5,'mine']]
];
function setRound(n){
 level=n;extended=n>1;roundEnd=breaks[n];
 // Carry the snowball forward. Freeze the new target at the checkpoint
 // so a large previous win can never clear the next course automatically.
 GOAL=n===1?200:n===2?mass*2:mass+200;
 runStart=d;stageTime=age;
 finish=FIRST+(roundEnd+(n-1)*1.65)*GAP;
 stars=hits=0;airFlash=null;
 air=skies[n-1].map(([row,mid,travel,phase,kind='star'],id)=>{
  const gate=breaks[n-1]+row-1,high=rows[gate].includes('JUMP');
  return {id,high,mid,travel,phase,kind,delta:kind==='star'?20:-25,
   distance:at(gate)+(high?12.1:6.55),done:false}
 });
 updateSky(false)
}
function updateSky(collide){
 for(const item of air){
  if(item.done)continue;
  const z=item.z=item.distance-d;
  if(z< -2.5){item.done=true;continue}
  if(z>54)continue;
  const t=clock*(level===1?1.65:level===2?2.08:2.38)+item.phase;
  item.x=item.mid+item.travel*Math.sin(t);
  item.y=(item.high?5.38:1.64)+.15*Math.sin(t*1.85);
  item.spin=t;
  if(!collide||Math.abs(z)>2.4)continue;
  const star=item.kind==='star',r=rollR+(star ? .98 : .67);
  // Test world-space proximity on the same 120 Hz step as the snowball.
  // A player on the ground can go under a high object without collecting it.
  const dy=hopY+rollR-item.y;
  if((x-item.x)**2+dy*dy+z*z>r*r)continue;
  item.done=true;
  mass=Math.max(0,mass+item.delta);
  if(star){stars++;boost=.26;audio.play('star')}
  else{hits++;shock=.13;flash=.13;audio.play('mine')}
  pop=.16;airFlash={t:0,star};
  shatter(item.x,z,star?['#ffce1a','#fff54a','#ff9424','#fff']:['#242643','#f23e44','#ff8b52'],26,item.y);
  if(!mass){finishRun(false);return}
 }
}
const visibleAir=()=>air.filter(item=>!item.done&&item.z<=54);
function preferred(i,m){
 const row=rows[i];if(!row)return -1;
 // A spring protects exactly one row. Compare both lanes after that row.
 const risk=row.includes('JUMP')?Math.max(...rows[i+1]):0;
 let winner=0,high=-Infinity;
 row.forEach((v,j)=>{
  const gain=v==='JUMP'?0:(v==='×2'?m:v)+risk;
  if(gain>high){winner=j;high=gain}
 });
 return winner
}
function danger(v){
 const cost=Math.abs(v);
 const height=1.38+Math.min(28,cost-8)*.043+Math.max(0,cost-36)*.021;
 return {tier:cost<=18?1:cost<=34?2:3,height}
}
function reward(v,i,m){
 if(v==='JUMP'||v<0)return 0;
 const value=k=>k==='×2'?m:k==='JUMP'?0:k;
 const gains=rows[i].map(value).filter(a=>a>0);
 if(gains.length===1)return clamp(Math.round(value(v)/16),1,3);
 const max=Math.max(...gains);
 if(gains.length===3)return 3-gains.filter(a=>a>value(v)).length;
 return value(v)===max?3:value(v)*2>=max?2:1
}
let taken,mode,auto,inputs,mass,x,to,d,index,angle,tilt,speed,groundSpeed,boost,hop,shock,age,clock=0,hitFx,trail,shards,clouds,ended,flash,hopY,rollR,hold,pop,impact,flick,touchScale,finishAge;
// Speed in track units / second. Half the available gain at 92, with a
// positive slope at every playable mass and a finite high-score limit.
function pace(m){
 const value=Math.max(0,m);
 return 7.4+14.6*(value/(92+value))
}
const FLIGHT_SPAN=GAP*1.73, LAUNCH_GAIN=13.6;
function radius(m){return .706+Math.sqrt(Math.min(m,515))*.0304}
// Vertical motion is ballistic. The launch impulse is calibrated to the speed
// at the ramp, so lighter snowballs can clear the same row as heavy ones.
let control,steerV,drift,driftV,vy,gravity,contacts,slope,elastic,squeeze,press,launchV,bank;
function resetFlight(){
 control=x;steerV=drift=driftV=vy=contacts=slope=elastic=squeeze=press=launchV=bank=0;gravity=72
}
function takeOff(){
 hop=d;contacts=0;
 const span=FLIGHT_SPAN/(groundSpeed+LAUNCH_GAIN);
 const peak=4.16+.26*Math.random();
 gravity=8*peak/(span*span);vy=4*peak/span;
 // Retain part of the approach angle. Sample the snow once, never every frame.
 launchV=clamp(.31*steerV,-1.48,1.48);
 slope=(Math.random()-.5)*.182;
 elastic=.414-.050*clamp(mass/420,0,1)+.034*(Math.random()-.5);
 driftV=launchV+.22*(Math.random()-.5);
 bank=clamp(steerV*.047,-.42,.42)
}
function steer(dt){
 const change=(to-control)*(1-Math.exp(-dt*33));
 control+=change;
 steerV=mix(steerV,change/dt,1-Math.exp(-dt*11));
 // A swipe steers in the air too. Braking the old drift makes a reversal immediate.
 const braking=(to-x)*driftV<0&&Math.abs(to-x)>.26;
 const drag=braking?21:hop>=0?2.0:hopY>0?3.7:9.6;
 driftV*=Math.exp(-drag*dt);
 drift=clamp(drift*Math.exp(-(braking?13:hop>=0?.47:hopY>0?1.65:7.4)*dt)+dt*driftV,-.50,.50);
 let xx=control+drift;
 // The snow normal may change the landing point, never the intended gate.
 if(index<roundEnd&&Math.abs(control-to)<.09){
  const n=rows[index].length,i=chosen(to,n),w=W/n;
  xx=clamp(xx,Math.min(to,lane(i,n)-w*.5+.03),Math.max(to,lane(i,n)+w*.5-.03))
 }
 xx=clamp(xx,-2.79,2.79);
 if(Math.abs(xx)>=2.79&&xx*driftV>0)driftV*=-.46;
 drift=xx-control;
 tilt+=(xx-x)*.93/rollR+dt*bank*3.2;
 bank=mix(bank,clamp((steerV+driftV)*.044,-.48,.48),1-Math.exp(-dt*8));
 x=xx
}
function rebound(dt){
 // Damped compression of the mesh is independent of its vertical trajectory.
 press+=dt;
 if(contacts>0)squeeze=Math.pow(.50,contacts-1)*.211*Math.exp(-press*21)*Math.cos(47*press);
 else squeeze=0;
 if(hop<0&&hopY===0&&vy===0)return;
 const nextY=hopY+vy*dt-.5*gravity*dt*dt;
 if(nextY>0){hopY=nextY;vy-=gravity*dt;return}
 const impactV=Math.sqrt(vy*vy+2*gravity*hopY);
 const remaining=clamp(dt-(vy+impactV)/gravity,0,dt);
 const landing=hop>=0;
 contacts++;press=0;
 // Resolve a normal impulse against a slightly tilted patch of snow.
 const restitution=contacts===1?elastic:contacts===2?.34:0;
 const nx=contacts===1?slope:slope*.45;
 const strike=(impactV-nx*driftV)/(1+nx*nx);
 driftV=clamp(driftV*.60+launchV*.62+steerV*.14+(1+restitution)*strike*nx,-3.5,3.5);
 if(landing&&Math.abs(x)>2.36&&x*driftV>0)driftV*=-.80;
 if(landing){
  hop=-1;speed=groundSpeed;shock=.135;audio.play('land');
  // Retain a small side-spin even on a nearly square approach.
  bank=clamp(driftV*.1+launchV*.1,-.5,.5);launchV=0
 }else if(contacts===2){audio.play('bounce');shock=.044}
 const n=landing?15:contacts===2?6:3;
 for(let i=0;i<n;i++){
  powder(x,0,landing?1.07:.60);
  const q=clouds.at(-1);
  q.u=driftV*.5+(i%2?-1:1)*(1.7+Math.random()*4);q.v+=landing?1.9:.38
 }
 squeeze=.211*Math.pow(.50,contacts-1);
 if(contacts>=3){hopY=vy=0;return}
 const outgoing=Math.max(.16*impactV,-impactV+(1+restitution)*strike);
 vy=outgoing-gravity*remaining;hopY=Math.max(0,outgoing*remaining-.5*gravity*remaining*remaining)
}

function reset(n=1,carry=null){
 taken=[];mode='idle';auto=false;inputs=0;mass=carry?.mass??[18,200,400][n-1];
 rollR=radius(mass);speed=0;groundSpeed=pace(mass);
 x=to=angle=tilt=boost=shock=pop=flash=hopY=impact=flick=finishAge=0;
 index=breaks[n-1];age=carry?.age??0;d=n===1?0:at(index)-16.4;
 checkpoint={age,mass};hop=-1;hold=null;hitFx=null;trail=[];shards=[];clouds=[];resetFlight();
 setRound(n)
}
function continueRun(){
 reset(level+1,{mass,age});mode='play';speed=groundSpeed;
 hitFx={label:level===2?'SUNSET PASS':'AURORA RIDGE',t:0,col:'#ffef90'};boost=.16;audio.play('retry')
}
const lane=(i,n)=>W*((i+.5)/n-.5);
const chosen=(xx,n)=>clamp(Math.floor((xx/W+.5)*n),0,n-1);
function drive(v){if(mode==='idle')mode='play';to=clamp(v,-2.72,2.72)}
function tint(val){
 if(val==='JUMP')return ['#b3ffb6','#36e2ad','#119e92','#0d5d72'];
 if(val==='×2')return ['#fffabd','#ffdc48','#ff9f16','#b15412'];
 if(val<0)return val>=-18?['#fff4a7','#ffbf1f','#ed8107','#a64609']:val>=-34?['#ffdf8f','#ff8931','#fa4c0d','#a7320e']:['#ffc4b9','#ff5669','#ec203a','#95233c'];
 return ['#e5ffff','#83efff','#12aff5','#1462ba']
}
function shatter(xx,z,col,count=24,h=1){
 for(let i=0;i<count;i++){
  const a=Math.random()*T,s=4+Math.random()*7.6;
  shards.push({x:xx,z:d+z,y:h+Math.random()*.3,u:s*Math.cos(a),v:3+Math.random()*7,w:s*Math.sin(a)+speed*.38,rot:a,l:.21+Math.random()*.19,size:.045+Math.random()*.125,t:0,col:col[i%col.length]})
 }
}
function powder(xx,z,scale=1){
 clouds.push({x:xx+Math.random()*.62-.31,y:.05,z:d+z,t:0,life:.14+Math.random()*.17,r:(.09+Math.random()*.2)*scale,u:(Math.random()-.5)*1.8,v:Math.random()*1.7})
}
function finishRun(win){
 mode=win?'win':'lose';ended=clock;speed=0;hold=null;audio.roll(0);
 if(!win)shatter(x,0,['#ffffff','#9feaff','#caf6ff'],53);
 audio.play(mode)
}
function trigger(i){
 const row=rows[i],pick=chosen(x,row.length),val=row[pick],col=tint(val);
 if(hop>=0&&hopY>1.6){
  hitFx={label:'CLEARED!',t:0,col:'#adffd6'};audio.play('smash');return
 }
 taken[i]=pick;
 if(val==='JUMP'){
  takeOff();
  for(let i=0;i<9;i++)powder(x,0,1.16);
  audio.play('jump');hitFx={label:'LIFT OFF!',t:0,col:'#abffce'}
 }else if(val==='×2'){
  mass*=2;boost=.40;audio.play('multiply');hitFx={label:'×2',t:0,col:'#ffe258'}
 }else if(val>0){
  mass+=val;audio.play('add');hitFx={label:'+'+val,t:0,col:'#aefffc'}
 }else{
  mass+=val;audio.play('hit');impact=.098;flash=.14;
  hitFx={label:'−'+Math.abs(val),t:0,col:'#ff8782'}
 }
 if(val!=='JUMP')shatter(lane(pick,row.length),at(i)-d,[col[0],col[1],col[2],'#fff'],val<0?32:19,.65);
 if(val!=='JUMP')pop=.22;
 shock=val<0?.135:.06;
 if(mass<=0){mass=0;finishRun(false)}
}
function step(dt){
 clock+=dt;shock=Math.max(0,shock-dt);boost=Math.max(0,boost-dt);
 flash=Math.max(0,flash-dt);impact=Math.max(0,impact-dt);pop=Math.max(0,pop-dt);
 if(hitFx&&(hitFx.t+=dt)>.405)hitFx=null;
 if(airFlash&&(airFlash.t+=dt)>.55)airFlash=null;
 if(mode==='idle')updateSky(false);
 for(const s of shards){
  s.t+=dt;s.x+=s.u*dt;s.y+=s.v*dt;s.z+=s.w*dt;s.v-=34*dt;s.rot+=dt*15
 }
 shards=shards.filter(s=>s.t<s.l&&s.y>-.2);
 for(const f of clouds){f.t+=dt;f.x+=f.u*dt;f.y+=f.v*dt}
 clouds=clouds.filter(f=>f.t<f.life);
 if(mode==='finish'){
  finishAge+=dt;d+=dt*speed;angle+=dt*speed/rollR;
  if(finishAge>.44)finishRun(true);
  return
 }
 if(mode!=='play'||dt<=0)return;
 age+=dt;
 if(hold==='ArrowLeft'||hold==='ArrowRight')drive(to+(hold==='ArrowLeft'?-1:1)*dt*23);
 steer(dt);
 // Short easing absorbs abrupt value changes without turning a loss into a stall.
 groundSpeed=mix(groundSpeed,pace(mass),1-Math.exp(-dt*21));
 speed=groundSpeed*(1-impact*.84)+(hop>=0?LAUNCH_GAIN:0);
 audio.roll(clamp(speed/15.4,.48,1.5));
 d+=dt*speed;angle=fmod(angle+dt*(hop>=0?groundSpeed:speed)/rollR,T);
 rollR=mix(rollR,radius(mass),1-Math.exp(-dt*16));
 rebound(dt);
 updateSky(true);
 if(mode!=='play')return;
 if(hopY<.085){
  flick+=dt;
  if(flick>.018){powder(x,-.22);flick=0}
  if(!trail.length||d-trail.at(-1).d>.12)trail.push({d,x,r:rollR});
  while(trail.length&&d-trail[0].d>6)trail.shift()
 }
 if(index<roundEnd){
  // The raised red bumpers meet the leading surface of the snowball first.
  const which=rows[index],v=which[chosen(x,which.length)];
  const contact=v<0?1.18+.86*rollR:1.17;
  if(d+contact>=at(index)){trigger(index);index++}
 }
 if(d+rollR>=finish&&mode==='play'){
  if(mass>=GOAL){
   mode='finish';audio.play('finish');audio.roll(0);shock=.20;boost=.48;
   for(let i=-3;i<=3;i++)shatter(i,rollR,['#fff5a7','#ffb445','#fb476e','#ffda46','#78ecff'],17,1.3)
  }else finishRun(false)
 }
}
// Fixed central perspective. All chunks, lanes, particles, shadows and markers share this projection.
const H=216,F=729,D=11.55,eye=8.95;
const scale=z=>F/(D+z);
function pt(xx,y,z){const k=scale(z);return [270+xx*k,H+(eye-y)*k]}
function path(pts){
 const p=new Path2D();p.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)p.lineTo(...pts[i]);p.closePath();return p
}
function fill(p,paint,line,w=1){
 if(paint){c.fillStyle=paint;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
const poly=(pts,...args)=>fill(path(pts),...args);
function oval(cx,cy,w,h,...args){
 const p=new Path2D();p.ellipse(cx,cy,Math.max(w,.01),Math.max(h,.01),0,0,T);fill(p,...args)
}
function box(x,y,w,h,r,...args){const p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,...args)}
function gradient(g,colors){colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
const vert=(y,len,...colors)=>gradient(c.createLinearGradient(0,y,0,y+len),colors);
const horizontal=(xx,len,...colors)=>gradient(c.createLinearGradient(xx,0,xx+len,0),colors);
const glow=(u,v,r,...colors)=>gradient(c.createRadialGradient(u,v,0,u,v,r),colors);
function label(str,u,v,size,col='#fff',line='#133663',w=4,font='Arial'){
 c.font='1000 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';
 if(line){c.lineWidth=w;c.strokeStyle=line;c.strokeText(str,u,v+1)}
 c.fillStyle=col;c.fillText(str,u,v)
}
function slab(xx,y,z,w,b,h,colors,rad=.21){
 // A bevel follows the perspective of the top face, including the rounded ends.
 const e=xx-w/2,r=xx+w/2,a=z-b/2,f=z+b/2,k=scale(z);
 const v=pt(xx,y,a)[1],u=pt(xx,y,f)[1],low=pt(xx,y-h,a)[1];
 const edge=(p1,p2,p3,p4)=>{
  const p=new Path2D();let rr=k*rad;
  p.moveTo((p1[0]+p2[0])/2,(p1[1]+p2[1])/2);
  for(const [s,t] of [[p2,p3],[p3,p4],[p4,p1],[p1,p2]])p.arcTo(...s,...t,rr);
  p.closePath();return p
 };
 const a1=pt(e,y,a),a2=pt(r,y,a),a3=pt(r,y,f),a4=pt(e,y,f);
 const b1=pt(e,y-h,a),b2=pt(r,y-h,a);
 const l=Math.min(a1[0],a4[0]),rr=Math.max(a2[0],a3[0]);
 fill(edge(pt(e,y-h,f),pt(r,y-h,f),b2,b1),colors[3]);
 if(xx-w/2>0)poly([a1,a4,pt(e,y-h,f),b1],colors[3]);
 if(xx+w/2<0)poly([a2,a3,pt(r,y-h,f),b2],colors[2]);
 box(a1[0],v-8*k/50,a2[0]-a1[0],low-v+8*k/50,Math.min(k*rad,(low-v)*.55),horizontal(l,rr-l,colors[2],colors[1],colors[2]),colors[3],Math.max(.5,k*.024));
 fill(edge(a4,a3,a2,a1),vert(u,v-u,colors[0],colors[1]),colors[3],Math.max(1,k*.032));
 c.save();c.clip(edge(a4,a3,a2,a1));
 fill(edge(a4,a3,a2,a1),null,'#ffffffb0',k*.13);c.restore()
}
const ice=['#e6faff','#b8e7ff','#7ac7f2','#3882bc'];
function ground(i,z){
 const b=GAP/2,near=z-b/2+.055,far=z+b/2-.055;
 if(near<-8.3||far>74)return;
 const k=scale(z),t=pt(0,0,far)[1],v=pt(0,0,near)[1];
 slab(0,0,z,W,b-.11,.65,i%2?ice:['#f4fdff','#d8f1ff','#8bd8fa','#3c83bb'],.18);
 for(let n of [-1,1]){
  const a=n*(W/2-.54),q=n*(W/2-.19);
  poly([pt(a,0,near+.17),pt(q,0,near+.17),pt(q,0,far-.17),pt(a,0,far-.17)],i%2?'#4ca4e6':'#fff');
  for(let j=0;j<2;j++){
   let zz=near+.3+j*1.85;
   poly([pt(a,0,zz),pt(q,0,zz+.25),pt(q,0,zz+.83),pt(a,0,zz+.58)],i%2?'#c4efff':'#77c7fc')
  }
 }
 for(let j=0;j<15;j++){
  const p=i*73+j,u=rand(p+2)*6.9-3.45,h=mix(near+.38,far-.38,rand(362+p));
  const [sx,sy]=pt(u,0,h),a=(.045+rand(822+p)*.12)*k;
  oval(sx,sy,a,a*.5,j%2?'#83b9e943':'#ffffffa6')
 }
 if(i%2===0&&v<1130){
  for(const q of [-1,1])poly([pt(-.62,0,z+q*.34),pt(0,0,z+.48+q*.34),pt(.62,0,z+q*.34),pt(.62,0,z-.26+q*.34),pt(0,0,z+.2+q*.34),pt(-.62,0,z-.26+q*.34)],'#fff9')
 }
}
function cylinder(xx,z,w,val){
 const {tier,height}=danger(val),palette=tint(val);
 const [u,v]=pt(xx,0,z),k=scale(z),r=w*k*.438,h=height*k,ell=r*clamp(7.6/(D+z),.19,.68);
 oval(u+.12*k,v+.17*k,r*1.12,ell*1.15,'#32477b66');
 oval(u,v,r,ell,'#ae1e39','#932443',k*.035);
 const g=horizontal(u-r,r*2,palette[3],palette[1],palette[2],palette[3]);
 const p=new Path2D();p.moveTo(u-r,v-h);p.lineTo(u-r,v);
 p.ellipse(u,v,r,ell,0,Math.PI,0,true);p.lineTo(u+r,v-h);p.closePath();
 fill(p,g,palette[3],k*.04);
 oval(u,v-h,r*1.03,ell*.88,palette[1],palette[3],k*.054);
 oval(u,v-h,r*.98,ell*.83,'#ffd2c9','#fff',k*.056);
 oval(u,v-h,r*.81,ell*.62,vert(v-h-ell,ell*2,palette[3],palette[1]));
 for(let i=1;i<tier;i++){
  c.beginPath();c.ellipse(u,v-k*i*.25,r*.94,ell*.88,0,0,Math.PI);c.strokeStyle='#fff7de';c.lineWidth=k*.10;c.stroke()
 }
 label('−'+Math.abs(val),u,v-h*.47+ell*.27,k*.86,'#fff',palette[3],k*.12)
}
function pad(xx,z,w,val,i){
 const k=scale(z),colors=tint(val),[u,v]=pt(xx,.15,z);
 const jump=val==='JUMP',hh=jump?.65+.07*Math.sin(clock*8):.27;
 const w2=(w-.25)*.5,near=z-1.93,far=z+1.36;
 poly([pt(xx-w2,0,near),pt(xx+w2,0,near),pt(xx+w2,0,far),pt(xx-w2,0,far)],'#376db64d');
 if(jump)for(let side of [-1,1]){
  const [sx,sy]=pt(xx+side*w*.29,.02,z-1.16);
  for(let j=0;j<4;j++)oval(sx,sy-j*k*.15,k*.21,k*.1,null,'#20668b',k*.073)
 }
 slab(xx,hh,z,w-.14,3.12,hh+(jump?-.33:.14),colors,.27);
 const count=reward(val,i,mass);
 for(let j=0;j<count;j++){
  const [a,b]=pt(xx+(j-(count-1)*.5)*.84,hh+.39,z+1.3),r=scale(z+1.3)*.41;
  oval(a,b+r*.93,r,r*.36,'#17347e44');
  oval(a,b,r,r,glow(a-r*.3,b-r*.32,r*1.28,'white','#e4fbff','#70a7de'),'#669ac9',.9)
 }
 const sy=pt(xx,hh,z)[1]+.12*k;
 c.save();c.translate(u,sy);c.scale(1,clamp(12/(D+z),.64,1));
 const size=(jump?.92:w<3?1.08:1.42)*k;
 label(val>0?'+'+val:val,0,0,size,colors[3],'#fff',k*.12);
 c.restore()
}
function row(i,z){
 const values=rows[i],n=values.length,w=W/n;
 const picked=i<index?taken[i]:-1;
 if(z<-6||z>46)return;
 c.save();c.globalAlpha=clamp((46-z)/11,0,1)*clamp(1+z/3.3,0,1);
 if(i===guideRow()&&i>=index){
  const mid=lane(preferred(i,mass),n);
  for(let offset of [2.3,3.55,4.8]){
   const at=z-offset;
   poly([pt(mid-1,.04,at),pt(mid,.04,at+.74),pt(mid+1,.04,at),pt(mid+1,.04,at-.72),pt(mid,.04,at),pt(mid-1,.04,at-.72)],'#02d783','#056558',2)
  }
 }
 for(let j=0;j<n;j++){
  if(picked===j)continue;
  const xx=lane(j,n),v=values[j];
  if(v<0)cylinder(xx,z,w,v);
  else pad(xx,z,w,v,i);
 }
 c.restore()
}
function wall(z){
 if(z>57||z<-4)return;
 const k=scale(z),[u,v]=pt(0,0,z);
 c.save();c.globalAlpha=clamp((57-z)/12,0,1);
 if(mode!=='finish'&&mode!=='win'){
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   const x=u+(i-3)*k*1.44,y=v-(j+1)*k*.96;
   box(x+1,y+1,k*1.44-2,k*.96-2,k*.095,vert(y,k,'#ff9280','#fc3650','#ba2551'),'#89254a',k*.042)
  }
  box(u-2.1*k,v-2.66*k,k*4.2,k*2.38,.38*k,'#992444','#ffe383',k*.12);
  label(GOAL,u,v-k*1.45,k*(GOAL>999?1.5:1.8),'#fff6a5','#741733',k*.16)
 }
 for(let side of [-1,1]){
  const pole=u+side*4.16*k;
  box(pole-.16*k,v-5.95*k,.32*k,6*k,.12*k,'#244878','#162863',.04*k);
  oval(pole,v-6*k,.23*k,.23*k,'#ffd756','#fff',k*.05)
 }
 for(let i=0;i<18;i++)for(let j=0;j<2;j++)box(u-4.1*k+i*k*.456,v-(5.72-j*.455)*k,k*.46,k*.46,0,(i+j)%2?'#f6ffff':'#262957');
 c.restore()
}
function environment(){
 drawFallbackValley(c,d,clock,sky,pt,W);
 if(!summit)for(let i=0;i<60;i++){
  const z=fmod(rand(i*19+5)*74-d,74)-3;
  const xx=(i%2?-1:1)*(5.85+rand(i+40)*15);
  const [u,v]=pt(xx,-1.4,z),k=scale(z);
  if(u<-120||u>660)continue;
  const r=.65+rand(i*34)*.7;
  oval(u,v+3,k*r,2,'#bcfffe88');
  if(i%4<2){
   const top=[],low=[];
   for(let j=0;j<7;j++){
    const angle=j*T/7,rr=r*(.58+rand(i*77+j)*.5);
    const a=xx+rr*Math.cos(angle),b=z+rr*Math.sin(angle);
    top.push(pt(a,-1.12,b));low.push(pt(a,-1.47,b))
   }
   oval(u,v+k*.25,k*r*.94,k*.25,'#066ea659');
   poly(low,'#52bbec');
   for(let j=3;j<7;j++)poly([top[j],low[j],low[(j+1)%7],top[(j+1)%7]],j%2?'#75cef6':'#9be4fc');
   poly(top,'#e5fcff','#fff',.04*k)
  }
 }
 const shift=d;
 for(let j=0;j<100;j++){
  const z=fmod(rand(j+182)*60-shift,60)-3;
  const [u,v]=pt((j%2?1:-1)*(5+rand(j)*15),-1.7,z);
  if(v>226&&v<966)oval(u,v,scale(z)*rand(j+123)*.38,.6+rand(j+2),'#afffff91')
 }
}
function drawTrail(){
 const snow=trail.filter(t=>t.d>d-4.7);
 if(snow.length>1){
  const edge=(side,width)=>snow.map(t=>pt(t.x+side*t.r*width,0,t.d-d));
  poly([...edge(-1,.59),...edge(1,.59).reverse()],'#67b4dfa1');
  poly([...edge(-1,.49),...edge(1,.49).reverse()],'#ffffffde');
  poly([...edge(-1,.34),...edge(1,.34).reverse()],'#b7e1ff91')
 }
 for(const q of clouds){
  const z=q.z-d;if(z<-6)continue;
  const [u,v]=pt(q.x,q.y,z),r=q.r*scale(z)*(1+q.t);
  c.globalAlpha=1-q.t/q.life;oval(u,v,r,r,'#fff','#d4f6ff',1)
 }
 c.globalAlpha=1
}
function snowball(){
 const [u,v]=pt(x,rollR+hopY,0),[a,b]=pt(x,0,0),r=rollR*scale(0)*(1+pop*.35);
 if(mode==='lose'&&mass<=0)return;
 c.save();c.globalAlpha=.96-hopY*.2;
 oval(a+6,b,r*1.13,r*.41,'#2167ad48');oval(a,b,r*.85,r*.26,'#16447568');c.restore();
 if(boost>0)oval(u,v,r*1.52,r*1.52,glow(u,v,r*1.52,'#ffcf30f4','#fff49396','#ffe25500'));
 c.save();c.translate(u,v+r*squeeze);c.scale(1+squeeze*.47,1-squeeze);
 const shadow=gradient(c.createRadialGradient(-.31*r,-.42*r,.05*r,-.09*r,-.14*r,r*1.16),['#ffffff','#ffffff','#eeffff','#b4ddff','#6594cf']);
 oval(0,0,r,r,shadow,'#4287c4',2.6);
 // Rotate a distribution of snow crystals in 3D, project only its front hemisphere.
 c.rotate(tilt*.085);
 for(let i=0;i<105;i++){
  const xx=rand(i+155)*2-1,ry=Math.sqrt(1-xx*xx),theta=rand(i+339)*T-angle,yy=ry*Math.sin(theta),zz=ry*Math.cos(theta);
  if(zz<=.1)continue;
  const sz=(.018+.069*rand(i+419))*r;
  c.save();c.translate(xx*r*.97,yy*r*.97);c.rotate(Math.atan2(yy,xx));
  oval(0,0,sz*zz,sz,i%3?'#92bedd58':'#fff9');c.restore()
 }
 oval(-r*.33,-r*.58,r*.22,r*.116,'#ffffffc4');
 oval(0,0,r*.965,r*.965,null,vert(-r,2*r,'#fff','#ffffff16','#d8efff80'),r*.046);c.restore();
 if(mode==='play'||mode==='idle'){
  const size=Math.min(52,r*.85)*(1+pop*.5);
  label(mass,u,v+1,size,'#fff',mass>=GOAL?'#087865':'#163c75',Math.max(5,size*.15))
 }
 if(hitFx&&mode==='play'&&!airFlash){
  const t=hitFx.t;
  c.globalAlpha=clamp((.405-t)*9,0,1);
  label(hitFx.label,270,178-t*104,38+Math.sin(t*14)*7,hitFx.col,'#172e62',6);
  c.globalAlpha=1
 }
}
function effects(){
 for(const s of shards){
  const z=s.z-d;if(z<-6.9)continue;
  const [u,v]=summit?summit.projector(s.x,s.y,z):pt(s.x,s.y,z),r=s.size*scale(z);
  c.save();c.translate(u,v);c.rotate(s.rot);c.globalAlpha=Math.min(1,(s.l-s.t)*5);
  poly([[-r,-r*.6],[r*.5,-r],[r,r*.4],[-.22*r,r]],s.col,'#fff9',1);c.restore()
 }
 for(let j=0;j<55;j++){
  const u=fmod(rand(j+73)*540+Math.sin(j+clock)*15,540);
  const v=fmod(rand(j+219)*960+clock*(11+j%16)+d*(j%13),960);
  const r=.64+rand(j)*1.97;oval(u,v,r,r,'#ffffffb5')
 }
 // Streaks radiate from the same vanishing point as the ice. Keep the
 // middle of the screen clear so the next two choices stay readable.
 const wind=clamp((speed-9)/11,0,1);
 const burst=clamp(boost*2.6+hopY*.24,0,1);
 if((mode==='play'||mode==='finish')&&(wind>0||burst>0)){
  c.save();
  for(let i=0;i<34;i++){
   const side=i%2?1:-1,baseY=rand(i+44)*870+120;
   const phase=fmod(d*(.058+.028*rand(i+33))+rand(i+108),1);
   const ray=.63+.54*phase;
   const len=(.035+.12*burst+.08*wind)*(.34+rand(i+18)*.67);
   const reach=side*(312+rand(i+2)*32),slope=baseY-H;
   const xx=270+reach*ray,yy=H+slope*ray;
   const thick=(.55+burst*.85+wind*.47)*phase;
   c.globalAlpha=(.23*wind+.55*burst)*Math.sin(phase*Math.PI);
   poly([[xx-reach*len,yy-slope*len],[xx,yy-thick],[xx,yy+thick]],'#f4ffff')
  }
  c.restore()
 }
 if(flash>0){
  c.globalAlpha=flash*2;c.fillStyle=glow(270,530,484,'#ff304000','#ff304012','#e0194a');c.fillRect(0,0,540,960);c.globalAlpha=1
 }
}
function flyingOver(){return hop>=0&&index>0&&rows[index-1][taken[index-1]]==='JUMP'}
function guideRow(){return index+(flyingOver()?1:0)}
function starIcon(u,v,r){
 const pts=Array.from({length:10},(_,i)=>{
  const t=T*i/10,s=i%2?r*.52:r;return [u+Math.sin(t)*s,v-Math.cos(t)*s]
 });
 poly(pts,vert(v-r,2*r,'#fff99e','#ffdc24','#ff8a06'),'#8c4610',r*.16);
 poly(pts,null,'#fff292',r*.055)
}
function skyArt(){
 for(const a of visibleAir()){
  if(a.z<-.2)continue;
  const [u,v,k]=summit?summit.projector(a.x,a.y,a.z):[...pt(a.x,a.y,a.z),scale(a.z)];
  const star=a.kind==='star';
  c.save();c.translate(u,v);
  c.globalAlpha=clamp((54-a.z)/16,0,1);
  if(!summit){
   c.rotate(.52*a.spin);
   if(star)starIcon(0,0,k);
   else{
    for(let i=0;i<10;i++){
     c.rotate(T/10);poly([[-.22*k,.58*k],[0,1.16*k],[.22*k,.58*k]],'#fb2343','#9e172f',.04*k)
    }
    oval(0,0,.81*k,.81*k,glow(-.3*k,-.35*k,1.2*k,'#7e758a','#321734','#130e26'),'#f92349',.1*k);
    label('×',0,0,k,'#fff','#ac1c3b',.08*k)
   }
  }
  if(star&&a.z>2.1){
   for(let j=0;j<4;j++){
    const t=a.spin*1.25+j*1.57,sz=k*(.078+.063*Math.cos(2*t+a.phase));
    const sx=k*Math.cos(t)*1.15,sy=k*Math.sin(t);
    poly([[sx-1.45*sz,sy],[sx-.28*sz,sy-.28*sz],[sx,sy-1.65*sz],[sx+.28*sz,sy-.28*sz],[sx+1.45*sz,sy],[sx+.28*sz,sy+.28*sz],[sx,sy+1.65*sz],[sx-.28*sz,sy+.28*sz]],'#fffbc0','#ffab20',.65)
   }
  }
  c.restore()
 }
}
function selectButton(side){
 const n=level+side;
 if(n<1||n>3)return;
 const x=270+side*212;
 box(x-48,836,96,66,28,'#10336ae8','#effbff',2.7);
 label('LV '+n,x-side*10,870,20,'#effbff',null);
 c.save();c.translate(x+side*28,869);c.scale(side,1);
 fill(new Path2D('M-4 -9 L4 0 -4 9'),null,'#ffd84e',5);c.restore()
}
function hud(){
 const pct=clamp((d-runStart)/(finish-rollR-runStart),0,1);
 box(25,31,413,63,31,'#163b72bb','#effaff',3);
 label('LV '+level,70,63,22,'#fff',null);
 box(106,50,139,24,12,'#112f61','#8eceff',2);
 box(109,53,14+pct*119,18,9,vert(53,18,'#fff294','#ffbb2f'),null);
 starIcon(273,62,airFlash?.star?18+5*Math.sin(airFlash.t*5.7):17);label(stars,302,64,23,'#fff',null);
 label('GOAL',346,63,15,'#d8f7ff',null);
 label(GOAL,397,64,GOAL>999?24:27,'#fff189','#0b2854',3);
 oval(486,62,30,30,'#163b72c7','#fff',3);
 c.save();c.translate(486,62);
 fill(new Path2D('M-16 -5 H-10 L-1 -13 V13 L-10 5 H-16Z'),'white');
 fill(new Path2D(audio.enabled?'M4 -6 Q11 0 4 6 M10 -12 Q22 0 10 12':'M5 -5 L15 5 M15 -5 L5 5'),null,'white',3.1);c.restore();
 if(mode==='idle'){
  label(['Follow the green arrows','Catch the moving stars','Dodge the spike mines'][level-1],270,144,32,'white','#103571',6);
  const n=Math.sin(clock*4)*7;
  box(118,832,304,75,37,'#103977e8','#e8fcff',3);
  label('Drag to steer',270,871,27,'#fff',null);
  selectButton(-1);selectButton(1);
  for(let side of [-1,1]){
   c.save();c.translate(270+side*(116+n),870);c.scale(side,1);
   fill(new Path2D('M-11 -11 L0 0 -11 11 M4 -11 L15 0 4 11'),null,'#ffe257',6);c.restore()
  }
 }else if(mode==='play'){
  if(airFlash){
   const t=airFlash.t;c.save();c.globalAlpha=clamp((.55-t)*9,0,1);
   const y=181-t*89;
   label(airFlash.star?'STAR  +20':'MINE  −25',270,y,37+5*Math.sin(t*9),airFlash.star?'#ffe25e':'#ff8877','#142752',6);c.restore()
  }
  const values=index<roundEnd?rows[index]:null,upcoming=values?.[chosen(x,values.length)];
  if(upcoming!==undefined){
   const v=flyingOver()?'FLY OVER':upcoming>0?'+'+upcoming:upcoming;
   box(132,846,276,73,30,'#123671e8','#eefbff',2.5);
   label('NEXT',211,870,17,'#ccecff',null);label(v,316,870,v==='FLY OVER'?18:25,v==='FLY OVER'?'#acffdb':upcoming<0?'#ffad96':'#fff18b',null);
   const delta=flyingOver()||upcoming==='JUMP'?0:upcoming==='×2'?mass:upcoming;
   const full=Math.max(GOAL,mass,mass+delta);
   const w=n=>clamp(n/full,0,1)*220;
   box(158,891,224,13,6.5,'#092752');
   if(Math.max(mass,mass+delta)>0)box(160,893,w(Math.max(mass,mass+delta)),9,4.5,delta<0?'#ff613d':'#51ff9b');
   if(Math.min(mass,mass+delta)>0)box(160,893,w(Math.min(mass,mass+delta)),9,4.5,'#b8efff');
   box(158+w(GOAL),888,4,18,2,'#ffde5d')
  }else label(mass>=GOAL?'Smash through!':'Need '+(GOAL-mass)+' more',270,882,32,'#ffec84','#123974',6)
 }
 if(mode==='win'||mode==='lose'){
  const win=mode==='win';
  c.fillStyle='#0c235b85';c.fillRect(0,0,540,960);
  c.save();c.translate(270,478+Math.max(0,1-(clock-ended)*9)**2*40);
  box(-216,-164,432,343,41,'#102659');box(-216,-175,432,343,41,vert(-175,343,'#377ec6','#11407c'),'#d7f6ff',5);
  const more=win&&level<3;
  label(win?(more?'Level '+level+' clear!':'Summit reached!'):mass===0?'Snowed out!':'Too small!',0,more?-120:-104,level===3?39:43,win?'#fff49b':'white','#0c306c',7);
  label(win?mass+'  /  '+GOAL:Math.min(100,Math.floor(pct*100))+'% of the run',0,more?-68:-37,35,'#fff','#0c306c',4);
  label(win?stars+(stars===1?' star':' stars')+'   ·   '+age.toFixed(1)+'s total':mass===0?'Aim for the shortest barrels':'Grow to '+GOAL+' to break through',0,more?-25:13,22,'#cbf4ff',null);
  if(more){
   box(-172,15,344,72,36,'#9a5723');box(-172,10,344,72,36,vert(10,72,'#fff26b','#ffae2b'),'#fffbcf',3);
   label('LEVEL '+(level+1)+'  ›',0,48,28,'#582f24',null);
   label('REPLAY LEVEL',0,127,21,'#e6f9ff','#113377',3)
  }else{
  box(-142,64,284,78,36,'#974825');box(-142,57,284,78,36,vert(57,78,'#fff26b','#ffae2b'),'#fffbcf',3);
  label(win?'PLAY AGAIN':'RETRY',0,98,27,'#582f24',null)}
  c.restore()
 }
}
let summit;
try{summit=makeSummit(rows,W,GAP,at,preferred,danger,reward)}catch(error){console.warn(error)}
function snowScene(){
 const {surface,u,v,r}=summit.render({d,x,rollR,hopY,index,taken,clock,mode,angle,tilt,pop,mass,boost,squeeze,bank,roundEnd,finish,goal:GOAL,guide:guideRow(),air:visibleAir(),level,origin:at(breaks[level-1])-FIRST});
 c.drawImage(surface,0,0,540,960);
 const snow=trail.filter(t=>t.d>d-3.6&&t.d<d-.48&&Math.abs(t.x-x)<2);
 if(snow.length>1){
  const edge=(side,width)=>snow.map(t=>summit.projector(t.x+side*t.r*width,0,t.d-d).slice(0,2));
  poly([...edge(-1,.50),...edge(1,.50).reverse()],'#87bce367');
  poly([...edge(-1,.43),...edge(1,.43).reverse()],'#ffffffa1')
 }
 for(const q of clouds){
  const z=q.z-d;if(z<-5)continue;
  const [u,v,k]=summit.projector(q.x,q.y,z),r=q.r*k*(1+q.t);
  c.globalAlpha=1-q.t/q.life;oval(u,v,r,r,'#fff','#d4f6ff',1)
 }
 c.globalAlpha=1;
 if(mode==='idle'||mode==='play'){
  const size=Math.min(52,r*.85)*(1+pop*.5);
  const sy=v-r*.87*(1-squeeze);
  label(mass,u,sy,size*.94,'#fff',mass>=GOAL?'#087865':'#103366',Math.max(5,size*.15));
 }
 if(hitFx&&mode==='play'&&!airFlash){
  const t=hitFx.t;c.globalAlpha=clamp((.405-t)*9,0,1);
  label(hitFx.label,270,178-t*104,38+Math.sin(t*14)*7,hitFx.col,'#172e62',6);c.globalAlpha=1
 }
}
function draw(){
 c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round';
 c.save();if(shock>0)c.translate(0,Math.sin(clock*115)*shock*25);
 if(summit&&!summit.valid())summit=null;
 if(summit)snowScene();
 else{
 environment();
  if(level!==1){
   c.fillStyle=level===2?vert(0,790,'#f25768a6','#f599665e','#88458690'):vert(0,790,'#120f46eb','#1d328193','#102078bf');
   c.fillRect(0,0,540,960)
  }
 for(let i=Math.floor((d+60)/(GAP/2));i>=Math.floor((d-7)/(GAP/2));i--)ground(i,i*GAP/2-d);
 drawTrail();
 wall(finish-d);
  for(let i=Math.min(roundEnd-1,index+5);i>=Math.max(0,index-1);i--)row(i,at(i)-d);
  skyArt();snowball();}
 if(summit)skyArt();
 effects();c.restore();hud()
}
function local(e){const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)*540/box.width,(e.clientY-box.top)*960/box.height]}
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;
 const [u,v]=local(e);inputs++;
 if(u>441&&v<110){audio.toggle();return}
 if(mode==='win'||mode==='lose'){
  if(mode==='win'&&level<3){
   if(Math.abs(u-270)<182&&Math.abs(v-525)<42)continueRun();
   else if(Math.abs(u-270)<152&&Math.abs(v-605)<36){reset(level,checkpoint);audio.play('retry')}
   return
  }
  if(Math.abs(u-270)<162&&Math.abs(v-575)<59){
   if(mode==='win')reset();else reset(level,checkpoint);
   audio.play('retry')
  }return
 }
 if(mode==='idle'&&v>820&&v<920&&Math.abs(u-270)>163){
  const n=level+Math.sign(u-270);
  if(n>=1&&n<=3){reset(n);audio.play('retry');return}
 }
 if(mode==='finish')return;
 canvas.setPointerCapture(e.pointerId);hold=e.pointerId;
 touchScale=v<708?clamp((v-H)/8.35,25,59):58;
 drive((u-270)/touchScale)
};
canvas.onpointermove=e=>{if(hold===e.pointerId&&mode==='play'){drive((local(e)[0]-270)/touchScale)}};
canvas.onpointerup=canvas.onpointercancel=e=>{if(hold===e.pointerId)hold=null};
canvas.oncontextmenu=e=>e.preventDefault();
window.onkeydown=e=>{
 if(e.repeat)return;
 if(mode==='win'&&level<3&&e.key==='Enter'){continueRun();return}
 if((mode==='win'||mode==='lose')&&e.key==='Enter'){if(mode==='win')reset();else reset(level,checkpoint);audio.play('retry');return}
 if(!['ArrowLeft','ArrowRight',' '].includes(e.key)||!['idle','play'].includes(mode))return;
 inputs++;hold=e.key;drive(e.key===' '?0:to+(e.key==='ArrowLeft'?-1:1)*.45)
};
window.onkeyup=e=>{if(e.key===hold)hold=null};
window.onblur=()=>{hold=null};
reset();
let last=performance.now(),published=-1;
function loop(now){
 let dt=clamp((now-last)/1000,0,.09);last=now;
 do{step(Math.min(dt,1/120));dt-=1/120}while(dt>0);
 draw();
 if(clock-published>.015||mode!=='play'){
  published=clock;
  canvas.dataset.state=JSON.stringify({mode,renderer:summit?"WebGL2":"Canvas",progress:+d.toFixed(2),speed:+speed.toFixed(3),cruise:+pace(mass).toFixed(3),auto,sound:audio.enabled,inputs,mass,row:index,x:+x.toFixed(2),to:+to.toFixed(2),jump:+hopY.toFixed(3),flight:hop>=0,vy:+vy.toFixed(3),contacts,drift:+drift.toFixed(3),slope:+slope.toFixed(4),squeeze:+squeeze.toFixed(3),elapsed:+age.toFixed(2),picked:taken,
   level,stars,hits,air:visibleAir().map(({kind,id,x,y,z,high,delta})=>({kind,id,x,y,z,high,delta})),stageSeconds:+(age-stageTime).toFixed(2),
   roundEnd,extended,goal:GOAL,skipping:flyingOver(),choices:index<roundEnd?rows[index]:[],best:index<roundEnd?preferred(index,mass):-1})
 }
 requestAnimationFrame(loop)
}
loop(last);
window.playableDemo?.({
 start(){auto=true;drive(lane(0,2))},
 step(t){
  if(!auto||mode!=='play')return;
  const gold=visibleAir().find(a=>a.high&&a.kind==='star'&&a.z>0&&a.z<13);
  if(gold&&hop>=0){drive(gold.x);return}
  const i=guideRow();
  if(i<roundEnd&&at(i)-d<10.5)drive(lane(preferred(i,mass),rows[i].length))
 },
 takeover(){auto=false;hold=null;to=x}
});
})();
