const ROUND_TICKS=30*60
const {hypot:H,cos:C,sin:S,random:R,min,max,round}=Math, D=(a,b)=>H(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>max(a,min(b,v))
let posts=[]
const forest=[[456,433,61],[138,896,69],[472,927,78],[755,979,67],[787,1258,70]].map(([x,y,r])=>({x:x/1.5,y:y/1.5,r:r/1.5}))
const names=['Fox','Cat','Bandit','Sprout','Drake','Boar'],items=['Shield','Speed','Tail +2']
let team,me,loot,fx,t,mode='loading',keys={},stick=null,button=null,axis=[0,0],guide=0
function grow(a,n){
 while(n-- && a.tail.length<20){
 let p=a.tail.at(-1)||a,q=a.tail.at(-2)||a
 let u=p===a?a.face:Math.atan2(q.y-p.y,q.x-p.x)
 let b={x:p.x-34*C(u),y:p.y-34*S(u)}
 bound(b,10);a.tail.push(b)}
 a.best=max(a.best,a.tail.length)
}
function start(){
 setup();actions=[];clearInput();mode='play';t=-180;loot=[];fx=[]
 team=names.map((name,i)=>{
 let a={name,i,x:[260,502,330,166,510,315][i],y:[805,539,497,322,330,927][i],face:0,
 vx:0,vy:0,dx:0,dy:0,cd:0,boost:0,safe:0,fast:0,think:0,score:0,hits:0,best:0,last:-999,combo:0,record:0,tail:[]}
 grow(a,3);a.tail.forEach((b,j)=>{b.x=a.x-[33,60,92][j];b.y=a.y+[6,-14,-23][j]});return a})
 me=team[0];if(perk(me,1))grow(me,2);loot=[{x:120,y:404,k:0},{x:442,y:403,k:1},{x:414,y:790,k:2}]
}
function spawn(k){
 for(let j=0;j<60;j++){
 let b={x:68+R()*490,y:316+R()*572,k}
 bound(b,18);if([...posts,...loot,...team].every(p=>D(p,b)>92)){loot.push(b);break}}
}
function push(p,q,r){
 let d=D(p,q)
 if(d<r){let u=Math.atan2(p.y-q.y,p.x-q.x);p.x=q.x+r*C(u);p.y=q.y+r*S(u)}
}
function bound(p,r){
 if(stage===2&&radius<500){let d=H(p.x-313,p.y-603);if(d>radius-r){p.x=313+(p.x-313)*(radius-r)/d;p.y=603+(p.y-603)*(radius-r)/d}}
 for(let q of posts)push(p,q,q.r+r)
 p.y=clamp(p.y,218+r,988-r)
 let edge=37+r+max(0,313-p.y,p.y-851)*1.18
 p.x=clamp(p.x,edge,627-edge)
 for(let q of posts)if(D(p,q)<q.r+r){
 let dy=Math.sqrt(max(0,(q.r+r)**2-(p.x-q.x)**2))
 p.y=q.y+(p.y<q.y?-dy:dy)
 }
}
function rope(a){
 let l=a.pin
 if(l){
 // Resist outward movement before the constraint becomes unstable.
 const d=D(a,l),limit=39*(l.j+1)
 if(d>limit+70)release(a,true)
 else if(d>limit){
 a.x=l.x+(a.x-l.x)*limit/d;a.y=l.y+(a.y-l.y)*limit/d
 bound(a,21)
 }
 }
 l=a.pin
 for(let b of a.tail){
 let {x,y}=b;if(stage===1&&sticky(b)){b.ox=x;b.oy=y}b.x+=(x-(b.ox??x))*.91;b.y+=(y-(b.oy??y))*.91;b.ox=x;b.oy=y}
 for(let k=0;k<10;k++){
 let p=a
 for(let [j,b] of a.tail.entries()){
 let d=D(p,b)||.001,h=(d-34)/d*(p===a?1:.54),x=(b.x-p.x)*h,y=(b.y-p.y)*h
 if(p!==a){p.x+=x;p.y+=y}
 b.x-=x;b.y-=y
 if(l&&j===l.j){b.x=l.x;b.y=l.y}
 bound(b,10);p=b}
 for(let b of a.tail)bound(b,10)
 }
 // Limit local extension even on a bend around a post.
 let root=a
 for(let b of a.tail){
 let d=D(root,b)
 if(d>43){
 
 b.x=root.x+(b.x-root.x)*39/d;b.y=root.y+(b.y-root.y)*39/d
 bound(b,10);b.ox=b.x;b.oy=b.y}
 root=b
 }
}
function pop(a,msg,color='#fff'){fx.push({x:a.x,y:a.y-56,msg,color,life:52});if(a===me)tone(690)}
function release(v,escape=false){
 let l=v.pin;if(!l)return
 l.a.hold=null;v.pin=null;v.safe=escape?60:16
 if(escape){
 if(v===me)pop(v,'FREE!')
 else fx.push({burst:true,x:l.x,y:l.y,life:15})
 for(let p of v.tail){p.ox=p.x+(p.x-v.x)*.015;p.oy=p.y+(p.y-v.y)*.015}}
}
function capture(v){
 let {a,j}=v.pin,n=min(3,v.tail.length-1,v.tail.length-j),m=a.tail.length
 a.combo=t-a.last<=240?a.combo+1:1;a.last=t;a.record=max(a.record,a.combo)
 let pts=round((perk(a,4)?12:10)*n*(m<7?1:m<13?1.25:1.5)*(1+min(2,a.combo-1)*.25))
 a.score+=pts;a.hits++
 v.tail.splice(-n).forEach((p,i)=>fx.push({...p,to:a.tail[min(m+i,19)],owner:a,index:m+i,life:19,i:v.i}))
 grow(a,n);release(v);v.safe=60;pop(a,'+'+pts+(a.combo>1?'  x'+a.combo:''),'#ffeb69')
 if(a===me)tone(980,.18)
}
function dash(a){
 if(a.cd||a.boost)return
 if(a.pin)release(a,true)
 if(a.hold)release(a.hold)
 a.cd=perk(a,0)?126:180;a.boost=21;a.dir=H(a.dx,a.dy)>.1?Math.atan2(a.dy,a.dx):a.face
 if(a===me){tone(280,.16,70);if(guide===1)guide++}
}
function segment(b,p,q){
 let x=q.x-p.x,y=q.y-p.y,h=clamp(((b.x-p.x)*x+(b.y-p.y)*y)/(x*x+y*y||1),0,1)
 return H(b.x-p.x-x*h,b.y-p.y-y*h)
}
function contact(a){
 if(a.pin||a.hold)return
 for(let v of team){
 if(a===v||v.safe||v.pin||v.hold||v.tail.length<2)continue
 let p=v
 for(let [j,q] of v.tail.entries()){
 if(min(segment(a,p,q),segment(a.prev,p,q),segment(q,a.prev,a))<=24){
 if(v.shield){v.shield=false;v.safe=60;pop(v,'BLOCK');return}
 if(v===me&&free){free=false;v.safe=60;pop(v,"FREE!");return}
 a.hold=v;v.pin={a,j,x:q.x,y:q.y,time:0,duration:perk(a,3)?18:27,initialX:v.dx,initialY:v.dy,pull:0,u:a.dx,w:a.dy}
 a.boost=0;a.vx=a.vy=0
 if(a===me||v===me)tone(180)
 if(a===me&&guide===2)finishGuide()
 return}
 p=q}}
}
function struggle(v){
 let l=v.pin,a=l.a
 if(++l.time>5&&a.dx*l.u+a.dy*l.w<-.35)return release(v)
 // A fresh outward input counts. Continuing to run does not.
 if(H(v.dx-l.initialX,v.dy-l.initialY)>.6)l.changed=true
 let away=(v.x-l.x)*v.dx+(v.y-l.y)*v.dy>D(v,l)*.83
 l.pull=l.changed&&away?l.pull+1:0
 if(l.pull>=14)return release(v,true)
 if(l.time>=l.duration)capture(v)
}
function brain(a){
 if(a.hold||--a.think>0)return
 a.think=11-stage*2+Math.floor(R()*9)
 let i=a.i,best=Infinity,target,threat,near=Infinity
 for(let v of team)if(v!==a){
 for(let b of a.tail)if(D(b,v)<near){near=D(b,v);threat=v}
 if(v.tail.length<2||v.safe||v.pin||v.hold)continue
 for(let b of v.tail){
 let cost=D(a,b)-(stage===2&&v===ranks()[0]?65:0)-(i===1?26:7)*v.tail.length-(i===3&&(v.boost||v.think<4)?85:0)-(a.goal===v?48:0)
 if(cost<best){best=cost;target={x:b.x+v.vx*4,y:b.y+v.vy*4};a.goal=v}}
 }
 for(let b of loot){let cost=D(a,b)*(i===4?.34:1.35)
 if(cost<best){target=b;best=cost}}
 let run=a.pin||near<(i===2?135:44)&&a.tail.length>1
 if(run){let b=a.pin||threat;target={x:2*a.x-b.x,y:2*a.y-b.y}}
 if(!target||i===5&&R()<.24){let b=posts[Math.floor(R()*posts.length)]||gates[i%2],u=t*.03;target={x:b.x+105*C(u),y:b.y+105*S(u)}}
 if(stage===2&&!run&&i===3)for(let [j,q] of gates.entries())if(team.some(v=>v!==a&&D(v,q)<96))target=gates[1-j]
 if(stage===1&&!run&&target&&Math.abs(target.x-a.x)>180){let y=target.x>a.x?414:748;if(Math.abs(y-a.y)<95)target={x:target.x,y}}
 let u=Math.atan2(target.y-a.y,target.x-a.x)+(R()-.5)*.38
 // Score headings by alignment and clearance at two lookahead distances.
 let high=-Infinity
 for(let k=-8;k<8;k++){
 let h=u+k*Math.PI/8,s=C(h-u)+.18*C(h-a.face)
 for(let r of [34,76]){
 let b={x:a.x+r*C(h),y:a.y+r*S(h)},p={...b};bound(p,23);s+=tactics(a,b,h)-D(p,b)*.09}
 if(s>high){high=s;a.dx=C(h);a.dy=S(h)}}
 if(a.pin?R()<(i===2?.47:.18):D(a,target)>75&&D(a,target)<220&&R()<(i===5?.25:.065)+t/21500)dash(a)
}
function tick(auto=false){
 if(mode!=='play'||++t<0)return
 if(t>=ROUND_TICKS){for(let a of team)release(a);mode='end';clearInput();tone(440,.55,880);return}
 if(t%60===0&&(t<=0||t>=(ROUND_TICKS-300)))tone(530)
 if(t%180===0&&loot.length<4)spawn(Math.floor(R()*3))
 hazard();fx=fx.filter(f=>--f.life>0)
 for(let a of team){
 a.prev={x:a.x,y:a.y}
 for(let k of ['cd','safe','fast'])if(a[k])a[k]--
 if(a===me&&a.cd===1)tone(830,.06)
 if(a!==me||auto)brain(a);else control()
 if(a.slow)a.slow--;let speed=3.5*(perk(a,2)?1.12:1)*(a.slow?.58:1)*(a.fast?1.24:1)*(a.pin?.46:1),x=a.dx,y=a.dy
 if(a.boost){speed*=1+S(Math.PI*a.boost--/21);x=C(a.dir);y=S(a.dir)}
 if(stage===1&&belt(a))speed*=1+.5*x*belt(a)
 if(H(x,y)>.1)a.face=Math.atan2(y,x)
 if(!a.hold){
 a.vx+=(x*speed-a.vx)*.29;a.vy+=(y*speed-a.vy)*.29
 a.x+=a.vx;a.y+=a.vy
 for(let v of team)if(a!==v)push(a,v,38)
 terrain(a);bound(a,21)}
 for(let b of loot)if(D(a,b)<35){
 loot.splice(loot.indexOf(b),1);if(!b.k)a.shield=true;else if(b.k===1)a.fast=120;else grow(a,2)
 pop(a,items[b.k]);break}
 }
 for(let a of team){if(a.pin)struggle(a);rope(a)}
 for(let a of team)contact(a)
}
function ranks(){return [...team].sort((a,b)=>b.score-a.score||b.hits-a.hits||b.tail.length-a.tail.length||a.i-b.i)}




