'use strict';
(async()=>{
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
const X=270,Y=485,R=211,D=47,TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), polar=(a,r)=>[X+r*Math.cos(a),Y+r*Math.sin(a)];
const load=async path=>{const im=new Image();im.src='assets/'+path;await im.decode();return im};
const [wood,owl]=await Promise.all([load('wood.jpg'),load('owl.png')]);
const surface=(w,h)=>{const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;return cv};
let c=ctx;
function circle(x,y,r,fill,stroke,w=1){
 c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function stroke(path,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke(path)}
function gradient(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
const lin=(y,h,...cols)=>gradient(c.createLinearGradient(0,y,0,y+h),cols);
const radial=(x,y,r,...cols)=>gradient(c.createRadialGradient(x,y,0,x,y,r),cols);
const gold=(y,h)=>lin(y,h,'#fff8bb','#e5a444','#784020','#ffe699');
function text(s,x,y,size,color='#fff8d7',face='Georgia',align='center',border=4){
 c.font='bold '+size+'px '+face;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(border){c.strokeStyle='#21120cde';c.lineWidth=border;c.strokeText(s,x,y+1)}
 c.fillStyle=color;c.fillText(s,x,y)
}
function diamond(x,y,w,h,col){
 c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.closePath();c.fillStyle=col;c.fill()
}
const colors=[
 ['#ffad8c','#ff3d31','#c51428','#660921','#fff6ca'],
 ['#b4f7ff','#31baff','#0856dd','#132076','#f1ffff'],
 ['#fffaae','#ffdc36','#f58b00','#994000','#fffde3'],
 ['#c9ff86','#44e46c','#049853','#064b39','#f6ffd4']
];
function marbleSkin(i){
 const cv=surface(60,60);c=cv.getContext('2d');c.scale(2,2);c.translate(30,30);
 const [hi,mid,lo,shadow,rune]=colors[i];
 circle(0,2,27,radial(0,2,27,'#080509cf','#080509a8','#08050900'));
 circle(0,0,23.5,gradient(c.createRadialGradient(-8,-11,1,-3,-4,28),[hi,mid,mid,lo,shadow]),shadow,1.4);
 circle(0,0,22,null,lin(-24,48,'#fffbd4ed','#ffffff22',mid),1.3);
 const sigil=new Path2D([
 'M0 -12 C-1 -5 -12 -3 -9 5 Q-7 11 0 11 C-7 5 2 4 1 -1 Q8 6 4 10 C15 5 8 -3 0 -12 Z',
 'M-11 0 L0 -12 11 0 0 12 Z M-5 0 L0 6 5 0 0 -6 Z',
 'M0 -14 Q2 -3 12 0 Q2 3 0 14 Q-2 3 -12 0 Q-2 -3 0 -14 Z M8 -11 L9 -7 13 -6 9 -5 8 -2 7 -5 4 -6 7 -7 Z',
 'M-7 9 Q-13 -5 10 -11 Q11 9 -4 9 L4 -3 -10 13 -12 12 -4 1 Z'
 ][i]);
 c.globalAlpha=.88;stroke(sigil,shadow,2);c.fillStyle=rune;c.fill(sigil,'evenodd');c.globalAlpha=1;
 c.beginPath();c.ellipse(-8,-13,8.2,4,-.45,0,TAU);c.fillStyle='#ffffffb5';c.fill();
 circle(-13,-9,2.7,'white');circle(12,12,2.4,'#ffffff80');
 c=ctx;return cv
}
const skins=colors.map((_,i)=>marbleSkin(i));
function marble(x,y,col,size=1){c.drawImage(skins[col],x-30*size,y-30*size,60*size,60*size)}
// Feed the necklace into a circular groove along a smooth, tangent entry.
let track,samples,length,entry,level,bg;
function add(x,y){
 if(samples.length){const [a,b]=samples.at(-1);length+=Math.hypot(x-a,y-b);track.lineTo(x,y)}
 else track.moveTo(x,y);
 samples.push([x,y,length])
}
const start=-Math.PI/3,end=4.16,[ex,ey]=polar(start,R);
function buildTrack(){
 track=new Path2D();samples=[];length=0;
 if(level===1){
  for(let k=0;k<=200;k++){
   const t=k/200,u=1-t;
   add(270*u**3+3*270*t*u*u+3*(ex-75)*t*t*u+ex*t**3,141*u**3+3*233*t*u*u+3*(ey-43.3)*t*t*u+ey*t**3)
  }
  entry=length;
  for(let k=1;k<=750;k++)add(...polar(start+(end-start)*k/750,R));
 }else if(level===2){
  // Follow a winding stream counterclockwise. C1 joins keep the stone rail continuous.
  const knots=[[363,153],[223,161],[98,223],[71,314],[105,423],[54,545],
   [109,644],[211,651],[318,700],[446,634],[430,510],[485,377],[429,268],[289,289]];
  const at=i=>knots[clamp(i,0,knots.length-1)];
  add(...knots[0]);
  for(let i=0;i<knots.length-1;i++){
   const a=at(i-1),b=at(i),d=at(i+1),e=at(i+2);
   for(let k=1;k<=85;k++){
    const t=k/85,u=1-t;
    add(...b.map((p,j)=>p*(1+2*t)*u*u+d[j]*(1+2*u)*t*t+
     .5*t*u*((d[j]-a[j])*u-(e[j]-p)*t)))
   }
  }
 }else{
  // Two orbits of a single chain. Contract only on the high, open part of the turn.
  for(let k=0;k<=1500;k++){
   const deg=-61+617*k/1500,a=deg*Math.PI/180;
   const t=clamp((deg-211)/72,0,1),p=t*t*(3-2*t);
   const r=221-84*p,s=Math.sin(a);
   add(X+Math.cos(a)*r,Y+s*(r+(s<0?96-65*p:0)))
  }
 }
}
function point(d){
 d=clamp(d,0,length);
 if(level===1&&d>=entry)return polar(start+(d-entry)/R,R);
 let a=0,b=samples.length-1;
 while(b-a>1){let m=(a+b)>>1;if(samples[m][2]>d)b=m;else a=m}
 const [x,y,l]=samples[a],[u,v,h]=samples[b],t=(d-l)/(h-l);
 return [x+(u-x)*t,y+(v-y)*t]
}
// Lit from above left. Inverting the bevel gives the inside lip of a recess.
function bevel(x,y,r,inset=false){
 const d=(inset?-1:1)*r*.72;
 return gradient(c.createLinearGradient(x-d,y-d,x+d,y+d),
  ['#fff8cf','#d4ae62','#83602d','#ecbf6e','#633815','#2b1d12'])
}
function medal(x,y,r){
 if(r<80){
  circle(x,y+5,r+3,'#100b09aa');circle(x,y,r+2,'#341c11');
  circle(x,y,r,gold(y-r,r*2));circle(x,y,r-4,'#482d1e');
  circle(x,y,r-6,lin(y-r,2*r,'#203231','#0a1c19','#365044'),'#efc675',1.5);
  return
 }
 c.save();c.translate(x,y);
 circle(6,13,r+25,radial(6,13,r+25,'#040801ea','#040801ea','#040801bd','#03090000'));
 circle(3,10,r+4,'#141309');
 const side=gradient(c.createLinearGradient(-r,0,r,0),['#665237','#322c1b','#51452b','#1f2117','#161811']);
 for(let h=8;h>=0;h--)circle(h*.34,h,r+3,side);
 circle(0,0,r+3,bevel(0,0,r));
 circle(0,0,r,lin(-r,2*r,'#9e9564','#374836','#243424','#545139'),'#3f2d13',1.8);
 // Carved blocks on the plinth, with an inlaid bronze bead on each joint.
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  c.save();c.rotate(a);
  const wedge=new Path2D();
  wedge.arc(0,0,r-2,-.12,.12);wedge.arc(0,0,r-15,.12,-.12,true);wedge.closePath();
  c.fillStyle=lin(-12,24,'#928461','#51533a','#343f32');c.fill(wedge);
  stroke(wedge,'#211f15',1);
  c.globalAlpha=.4*(1-Math.cos(a-.9));
  stroke(wedge,'#fbe3a8',1.4);c.globalAlpha=1;
  diamond(r-8.5,0,6,8,'#292519');diamond(r-8.5,0,4,6,gold(-6,12));
  c.restore()
 }
 circle(0,0,r-16,bevel(0,0,r,true),'#171710',2);
 circle(0,0,r-20,radial(4,7,r-20,'#080b08','#0b140e','#15281f','#060a06'),'#352812',1.5);
 c.restore()
}
function portal(x,y,danger){
 c.save();c.translate(x,y);
 circle(4,8,51,radial(4,8,51,'#0a0805','#0a0805','#0a0805eb','#0a080500'));
 circle(2,6,40,'#170e08');
 circle(1,4,40,bevel(0,0,40,true));
 circle(0,0,40,bevel(0,0,40),'#211808',1.7);
 circle(0,0,37,lin(-37,74,'#534527','#211d15','#575236'),'#21170b',1.4);
 for(let i=0;i<16;i++){
  c.save();c.rotate(i*TAU/16);
  diamond(0,-32,4.8,5.4,'#160f08');diamond(0,-32,3.6,4.4,gold(-36,8));
  if(!(i%4))diamond(0,-32,2.3,3,danger?'#ff5b22':'#4bffc9');
  c.restore()
 }
 circle(0,0,28.5,bevel(0,0,29,true),'#19110a',1.6);
 circle(0,0,26,'#050704');
 c.beginPath();c.arc(0,0,25.5,0,TAU);c.clip();
 // The far wall recedes into the shadow of the upper rim.
 for(let h=0;h<4;h++){
  const r=26-h*2.2;
  circle(h*1.3,h*3,r,gradient(c.createLinearGradient(-18,-20,18,23),
   ['#030504','#37281c','#654933','#171b13','#332716']),'#0b0a06',1.4);
  c.fillStyle='rgba(0,0,0,'+h*.17+')';c.fillRect(-27,-27,54,54)
 }
 circle(4,10,20,radial(4,10,20,'#020203','#050406','#0b0604',danger?'#80301b':'#085747'));
 circle(0,0,25,radial(0,0,25,'#00000000','#00000000','#00000014','#00000086'));
 c.restore()
}
// Lift each edge of the groove along the sampled path normal. Each piece
// has a broad stone cap, a lit outer bevel and a brass inner rail.
function rimPoint(d,w){
 const [x,y]=point(d),[u,v]=point(d-1),[a,b]=point(d+1);
 const k=w/(Math.hypot(a-u,b-v)||1);
 return [x+(v-b)*k,y+(a-u)*k]
}
function stoneRim(){
 let seed=937;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const side of [-1,1]){
  for(let d=2;d<length-3;){
   const e=Math.min(length-1,d+29+rand()*15),m=(d+e)/2;
   const p=(s,w)=>rimPoint(s,side*w);
   const [u,v]=p(m,0),[x,y]=p(m,40);
   const light=((u-x)*.58+(v-y)*.815)/40;
   const edge=38+rand()*1.4;
   const slab=new Path2D();
   for(let j=0;j<=8;j++)slab.lineTo(...p(d+(e-d)*j/8,edge+(j===0||j===8?-1.3:rand()*.65)));
   for(let j=8;j>=0;j--)slab.lineTo(...p(d+(e-d)*j/8,25.8));
   slab.closePath();
   const stone=gradient(c.createLinearGradient(...p(m,26),...p(m,edge)),[
    '#2b1b0e',light<-.3?'#ffeba4':'#ba8944','#916432','#412e1c',
    rand()<.35?'#6c733e':'#79765a',rand()<.4?'#79854f':'#898265',
    light>.2?'#d2c393':'#544630',light>.62?'#f6edcb':'#514331'
   ]);
   c.fillStyle=stone;c.fill(slab);
   c.fillStyle='rgba(5,17,9,'+(.04+rand()*.17+(1-light)*.085)+')';c.fill(slab);
   // Broken glints and flecks of moss across the joints.
   const a=new Path2D();a.moveTo(...p(d,30));a.lineTo(...p(d,edge-1));
   stroke(a,'#ebda9f8f',1);
   for(let j=0;j<20;j++){
    const w=31+rand()*6;
    circle(...p(d+rand()*(e-d),w),.26+rand()*.67,j%2?'#12191252':'#faf0c13c')
   }
   if(rand()<.42)for(let j=0;j<17;j++){
    const [px,py]=p(d+rand()*9-4,36+rand()*5);
    circle(px,py,rand()*1.9+.4,j%3?'#455823b5':'#889638b5')
   }
   d=e+1.2
  }
 }
}
function prepare(){
 const cv=surface(540,960);c=cv.getContext('2d');c.scale(2,2);
 c.drawImage(wood,0,0,540,960);
 if(level>1){
  c.save();c.globalCompositeOperation='color';
  c.fillStyle=level===2?lin(0,960,'#2b6494be','#25dcd475','#075579cb'):lin(0,960,'#d3712ea8','#ecb04395','#a23352c2');
  c.fillRect(0,0,540,960);c.restore()
 }
 c.fillStyle=lin(0,960,'#04120fd4','#091a130e','#04110c35','#04201919','#05130dcc');c.fillRect(0,0,540,960);
 c.lineCap='round';c.lineJoin='round';
 // Contact shadow, exposed vertical face, then a continuous recessed bed.
 for(let h=11;h>=0;h--){
  c.save();c.translate(4,8);stroke(track,'#04070323',78+h*1.65);c.restore()
 }
 c.save();c.translate(2,6);stroke(track,'#161309',78);c.restore();
 c.save();c.translate(1,4);stroke(track,lin(141,580,'#43321c','#262517','#58472d','#2d2517'),78);c.restore();
 stroke(track,'#15130c',77);
 c.save();c.translate(1.4,2.1);stroke(track,'#ecc26b66',53);c.restore();
 stroke(track,'#180f08',54);
 stroke(track,lin(140,580,'#c49145','#634429','#ffd986','#8e6531'),52);
 stroke(track,'#000000',49);
 stroke(track,lin(140,580,'#130f0d','#48301b','#161310','#564022'),46);
 for(let i=0;i<16;i++){
  c.save();c.translate(2.8-i*.16,3.6-i*.2);stroke(track,'#69563420',40-i*2.12);c.restore()
 }
 stoneRim();
 const arrow=new Path2D('M-6 -8 L2 0 -6 8 M2 -8 L10 0 2 8');
 for(let d=65;d<length-45;d+=77){
  const [x,y]=point(d),[u,v]=point(d+1);
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
  stroke(arrow,'#201a10aa',5);stroke(arrow,'#cba66caa',2.6);c.restore()
 }
 portal(...point(0),false);portal(...point(length),true);
 medal(X,Y,level===3?86:94);
 c=ctx;return cv
}
let jewels;
try{jewels=makeJewels()}catch(error){console.warn(error)}
function showGem(i,x,y,col,s=1){
 if(jewels){jewels.ground(c,i);jewels.draw(c,i)}
 else marble(x,y,col,s)
}
let mode,balls,head,hue,next,aim,target,aiming,combo,charge,score,popped,shot,busy,recoil,merge,auto,inputs,shots,elapsed,clock=0,particles,pulses,notes,warn,ended,queued,timer,seed;
const stages=[
 {line:'11223310011220332113300221133002213312203112003311223300',
  title:'Clear the chain',hint:'Tap a matching pair to shoot',stars:[],ammo:[0,3],pace:28,feed:860,retreat:310},
 {line:'22100331130220031120032211033112231001332200211330122103311022330011',
  title:'Starlit Bend',hint:'Match a gold star for a blast shot',stars:[8,20,33,47,61],
  ammo:[1,2],guide:8,gap:275,pace:36,feed:1100,retreat:885},
 {line:'200133112300223110223312300311202113003322110023123301220113302211003321122003311200',
  title:'Twin Rings',hint:'Clear the inner ring to reach the outer one',stars:[5,19,33,48,62,79],
  ammo:[3,0],guide:4,gap:335,pace:44,feed:1720,retreat:1540}
];
let stage,aimAt,lastImpact,aimRadius;
function reset(n=1){
 if(n!==level){
  level=n;stage=stages[level-1];buildTrack();bg=prepare();
 }
 mode='idle';balls=Array.from(stage.line,(h,i)=>({h:+h,offset:0,star:stage.stars.includes(i)}));
 head=level===1?entry+R*(Math.PI/2-start)+7.5*D:length-stage.gap;
 [hue,next]=stage.ammo;aim=target=level===1?Math.PI/2:angleTo(...point(head-stage.guide*D));
 aimAt=lastImpact=-1;aimRadius=0;
 combo=charge=score=popped=inputs=shots=elapsed=busy=recoil=timer=ended=0;
 auto=aiming=warn=false;shot=merge=queued=null;particles=[];pulses=[];notes=[];seed=8
}
function advance(){reset(mode==='win'?level%stages.length+1:level);audio.play('retry')}
function visible(){
 const v=[];
 for(let i=0;i<balls.length;i++){
  const b=balls[i],d=head-i*D+b.offset;if(d<0)continue;
  const [x,y]=point(d);v.push({i,x,y,d,h:b.h,star:!!b.star,clear:true})
 }
 if(level===3){
  // Test the width of the firing corridor against the closer strand.
  for(const b of v){
   const r=Math.hypot(b.x-X,b.y-Y),dx=(b.x-X)/r,dy=(b.y-Y)/r;
   b.clear=!v.some(q=>{
    const z=(q.x-X)*dx+(q.y-Y)*dy;
    return z>0&&z<r-46&&Math.abs((q.x-X)*dy-(q.y-Y)*dx)<33
   })
  }
 }
 return v
}
function group(i){
 let a=i,b=i;while(a>0&&balls[a-1].h===balls[i].h)a--;
 while(b+1<balls.length&&balls[b+1].h===balls[i].h)b++;
 return [a,b]
}
function pick(exclude){
 const open=visible().filter(b=>b.clear);
 let v=open.filter(b=>b.d>28);
 if(!v.length)v=open;
 if(!v.length)return 0;
 seed=(seed*1664525+1013904223)>>>0;
 let pool=v.filter(b=>b.h!==exclude);if(!pool.length)pool=v;
 let pairs=pool.filter(b=>{const [a,z]=group(b.i);return z>a});
 if(pairs.length&&seed%5!==0)pool=pairs;
 return pool[(seed>>>6)%pool.length].h
}
function normalize(){
 const v=visible().filter(b=>b.clear);
 if(!v.some(b=>b.h===hue))hue=pick(-1);
 if(!v.some(b=>b.h===next))next=pick(hue)
}
function emit(x,y,h,n){
 for(let i=0;i<n;i++){
  const angle=Math.random()*TAU,s=48+Math.random()*218;
  particles.push({x,y,u:Math.cos(angle)*s,v:Math.sin(angle)*s-52,t:0,life:.35+Math.random()*.42,col:i%3?colors[h][1]:'#fff6b9',r:2+Math.random()*4})
 }
 pulses.push({x,y,h,t:0})
}
function note(s,x,y,col){notes.push({s,x:clamp(x,96,444),y,t:0,col})}
function startPlay(){if(mode==='idle')mode='play'}
function finish(outcome){
 mode=outcome;aiming=false;shot=queued=null;ended=clock;audio.play(outcome);
 if(mode==='win')for(let i=0;i<12;i++)emit(...polar(i*TAU/12,185),i%4,13)
}
function remove(a,z,multi,blast=false){
 const n=z-a+1,h=balls[a].h,mid=(a+z)/2;
 const star=balls.slice(a,z+1).some(b=>b.star);
 const [x,y]=point(head-mid*D);
 for(let i=a;i<=z;i++)if(head-i*D>=0)emit(...point(head-i*D),balls[i].h,14);
 balls.splice(a,n);popped+=n;combo=multi;score+=n*100*multi;
 // On long tracks close part of a large gap from the tail. This keeps
 // a playable section of the inner orbit after a chain of explosions.
 let back=Math.min(n*D,Math.max(0,head-stage.retreat));
 if(!balls.length)back=0;
 head-=back;
 balls.forEach((b,i)=>b.offset+=i<a?back:back-n*D);
 merge=a>0&&a<balls.length&&balls[a-1].h===balls[a].h?{at:a,multi:multi+1}:null;
 if(star)charge=4;
 else if(!blast)charge=Math.min(4,charge+1);
 audio.play(blast?'blast':'match',multi);
 note((blast?'BURST  ':multi>1?'×'+multi+'  ':'')+'+'+(n*100*multi),x,y-25,multi>1?'#ffdf5c':'#fffad7');
 if(charge===4&&(star||(!blast&&multi===1))&&balls.length){
  audio.play('charge');note('Star ready!',X,Y-105,'#ffe174')
 }
 busy=.32;
 if(!balls.length)finish('win')
}
function blastRange(i){
 const first=Math.max(0,Math.min(i-2,balls.length-5));
 return [first,Math.min(first+4,balls.length-1)]
}
function land(b,s){
 lastImpact=b.i;
 if(s.blast){
  remove(...blastRange(b.i),1,true);return
 }
 // Insert on the struck side. A matching hit joins its run even at an edge.
 const [u,v]=point(b.d+1),before=(s.x-b.x)*(u-b.x)+(s.y-b.y)*(v-b.y)>0;
 const i=b.i+(before?0:1);
 head+=D;for(let j=0;j<i;j++)balls[j].offset-=D;
 balls.splice(i,0,{h:s.h,offset:before?-D:0});
 const [a,z]=group(i);
 if(z-a>=2){
  for(const ball of balls)ball.offset=0;
  remove(a,z,1)
 }else{audio.play('insert');busy=.16;combo=0;pulses.push({x:b.x,y:b.y,h:s.h,t:0})}
}
function angleTo(x,y){return Math.atan2(y-Y,x-X)}
function delta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
function targetAt(a,v=visible(),radius=0){
 // A star can pass over the front row. Resolve depth from the fingertip.
 const reach=charge===4&&level===3&&radius>95;
 let best,dist=1e5;
 for(const b of v){
  if(!b.clear&&!reach)continue;
  const da=Math.abs(delta(angleTo(b.x,b.y),a)),r=Math.hypot(b.x-X,b.y-Y);
  if(da>.51*Math.PI||Math.sin(da)*r>36)continue;
  const value=reach?Math.hypot(da*r,r-radius):da*r+Math.max(0,r-215)*.045;
  if(value<dist){best=b;dist=value}
 }
 return best
}
function shoot(a,radius=0,lock=-1){
 if(mode!=='play')return;
 if(shot||busy>0){queued=[a,radius];return}
 // Keep the last highlighted target on release, even if the strand has
 // advanced a few pixels since paint. Never retain a lock across a merge.
 const v=visible();
 const hit=v.find(b=>b.i===lock&&(b.clear||charge===4))||targetAt(a,v,radius);
 if(hit)a=angleTo(hit.x,hit.y);
 aim=target=a;let [x,y]=polar(a,65);
 const blast=charge===4;
 shot={x,y,h:hue,blast,a,to:hit?.i,age:0};
 if(blast){charge=0;notes=notes.filter(p=>p.s!=='Star ready!')}
 hue=next;next=pick(hue);shots++;recoil=1;audio.play('shoot')
}
function swap(){
 [hue,next]=[next,hue];recoil=.65;audio.play('swap')
}
function update(dt){
 clock+=dt;
 aim+=delta(target,aim)*(1-Math.exp(-dt*25));recoil*=Math.exp(-dt*12);
 for(let p of particles){p.x+=p.u*dt;p.y+=p.v*dt;p.v+=375*dt;p.t+=dt}
 particles=particles.filter(p=>p.t<p.life);
 pulses=pulses.filter(p=>(p.t+=dt)<.42);notes=notes.filter(p=>(p.t+=dt)<.94);
 if(mode!=='play')return;
 elapsed+=dt;
 if(busy>0){
  const step=Math.min(1,dt/busy);
  for(const b of balls)b.offset*=1-step;
  busy-=dt;
  if(busy<=0){
   if(merge){const {at,multi}=merge;merge=null;const [a,z]=group(at);if(z-a>=2){remove(a,z,multi);return}}
   normalize()
  }
 }else{
  const rush=Math.max(0,stage.feed-head)*3.3;
  const focus=level>1&&aiming&&pointer!=null ? .4 : 1;
  head+=dt*focus*(stage.pace+Math.min(24,elapsed*.72)+(level===1?rush:Math.min(160,rush)));
  if(head>length-135&&!warn){warn=true;audio.play('warning')}
  if(head<length-160)warn=false;
  if(head>=length){finish('lose');return}
 }
 if(shot){
  const s=shot;s.age+=dt;
  if(s.to!==undefined){
   const d=head-s.to*D,[x,y]=point(d),r=Math.hypot(x-s.x,y-s.y);
   if(r<20+dt*1020){shot=null;land({x,y,d,i:s.to},s)}
   else{s.x+=dt*1020*(x-s.x)/r;s.y+=dt*1020*(y-s.y)/r}
  }else{
   s.x+=dt*1020*Math.cos(s.a);s.y+=dt*1020*Math.sin(s.a);
   if(s.age>.48){shot=null;audio.play('miss');normalize()}
  }
 }
 if(queued!==null&&!shot&&busy<=0&&mode==='play'){const args=queued;queued=null;shoot(...args)}
}
function plaque(x,y,w,h){
 const shape=new Path2D();shape.roundRect(x-w/2,y-h/2,w,h,h/2);
 c.fillStyle=lin(y-h/2,h,'#28433d','#0d211f','#112925');c.fill(shape);
 stroke(shape,'#221809',7);stroke(shape,gold(y-h/2,h),3)
}
function starSeal(x,y){
 const a=1+Math.sin(clock*4)*.07;
 c.save();c.translate(x+12,y-14);c.scale(a,a);
 glow(0,0,23,'#fff669ed');
 circle(0,0,11,'#4d2713','#fff19a',1.5);
 const mark=new Path2D('M0 -10 L3 -3 10 -3 5 2 6 9 0 5 -6 9 -5 2 -10 -3 -3 -3Z');
 c.fillStyle=lin(-10,17,'#fffdee','#ffe049','#ff9223');c.fill(mark);c.restore()
}
function levelButton(side){
 const n=level+side;
 if(n<1||n>stages.length)return;
 const x=X+188*side;
 plaque(x,888,110,58);
 text('LV '+n,x-10*side,889,21,'#ffe8a6','Arial','center',2);
 c.save();c.translate(x+side*32,888);c.scale(side,1);
 stroke(new Path2D('M-4 -9 L4 0 -4 9'),'#ffdf86',4);c.restore()
}
function hud(){
 plaque(244,55,404,61);
 for(let i=0;i<2;i++)diamond(67+i*354,55,5,9,'#ffda79');
 text('SCORE',151,42,14,'#ffda80','Arial','center',2);text(score.toLocaleString('en-US'),151,65,25);
 text('LV '+level,246,55,19,'#ffdf93','Arial','center',2);
 c.fillStyle='#cdaf66';for(let x of [207,285])c.fillRect(x,39,1,32);
 text(balls.length,321,55,30);text('LEFT',379,55,17,'#ffdf93','Arial','center',2);
 medal(492,55,29);
 c.save();c.translate(492,55);c.fillStyle='#ffedb1';
 c.fill(new Path2D('M-15 -5 H-9 L-1 -12 V12 L-9 5 H-15Z'));
 stroke(new Path2D(audio.enabled?'M5 -6 Q11 0 5 6 M10 -11 Q21 0 10 11':'M5 -5 L15 5 M15 -5 L5 5'),'#fff4c8',3);c.restore();
 if(mode==='idle'){
  text(stage.title,270,777,36,'#ffe7a2');
  text(stage.hint,270,816,level===3?21:23,'#fff9e3','Arial');
  levelButton(-1);levelButton(1)
 }else if(mode==='play'){
  if(warn){text('Stop the chain!',270,777,32,'#ff9c74')}
  else if(charge===4)text(level===3?'Star shot · Tap either ring':'Star shot',270,777,level===3?29:34,'#ffe081');
  else text('Star charge',270,774,25,'#ffe4a8');
  for(let i=0;i<4;i++){
   let x=213+i*38;
   diamond(x,811,16,14,'#241c0f');diamond(x,811,13,11,'#f1c372');diamond(x,811,10,8,i<charge?'#fff09d':'#19332d');
   if(i<charge)circle(x,811,24,radial(x,811,24,'#ffdd7099','#ffd84900'))
  }
 }
 plaque(270,888,222,64);showGem(0,199,888,next,1.03);
 text('SWAP',280,889,23,'#fff0c1','Arial', 'center',2);
 c.save();c.translate(345,888);stroke(new Path2D('M-13 -4 A13 13 0 0 1 11 -6 L11 -13 M11 -6 L4 -6 M13 4 A13 13 0 0 1 -11 6 L-11 13 M-11 6 L-4 6'),'#ffe09d',3);c.restore()
}
function glow(x,y,r,color){circle(x,y,r,radial(x,y,r,color,color.slice(0,7)+'00'))}
function draw(){
 c.setTransform(2,0,0,2,0,0);c.drawImage(bg,0,0,540,960);c.lineCap=c.lineJoin='round';
 for(let i=0;i<34;i++){
  const x=(i*145.7+36*Math.sin(clock*.5+i))%540,y=(i*81.3+965-clock*(5+i%9))%960;
  c.globalAlpha=.45+.42*Math.sin(i+clock*1.85);glow(x,y,10,level===2?'#48f5ffab':'#ffdc5990');circle(x,y,i%2+1,level===2?'#bcfcff':'#fffda3')
 }
 c.globalAlpha=1;
 const [zx,zy]=point(length);
 if(warn){
  glow(zx,zy,65+12*Math.sin(clock*12),'#ff3e18bf');
  circle(zx,zy,40+5*Math.sin(clock*12),null,'#ff784a',3)
 }
 const v=visible();
 if(jewels&&!jewels.valid())jewels=null;
 if(jewels){
  const [u,w]=polar(aim,61-recoil*8);
  const models=[{x:199,y:888,h:next,r:25.4},{x:u,y:w,h:hue,r:27-10*recoil,spin:recoil*.83},
    {x:shot?.x||0,y:shot?.y||0,h:shot?.h??0,r:24.3,spin:(shot?.age||0)*20}];
  for(let b of v){
   const [a,z]=point(b.d+1);
   models.push({...b,r:23.6*clamp(b.d/23,.18,1),axis:Math.atan2(z-b.y,a-b.x)+Math.PI/2,spin:b.d/23.6,onPath:true})
  }
  jewels.render(models);
  for(let i=0;i<v.length;i++)jewels.ground(c,i+3);
  for(let i=0;i<v.length;i++)jewels.draw(c,i+3)
 }else for(let b of v)marble(b.x,b.y,b.h,clamp(b.d/23,.18,1));
 for(const b of v)if(b.star&&b.d>18)starSeal(b.x,b.y);
 const highlighted=mode==='idle'||aiming||auto;
 const hit=highlighted&&!shot?targetAt(aim,v,aimRadius):null;
 aimAt=hit?.i??-1;
 if(highlighted&&!shot){
  const r=hit?Math.hypot(hit.x-X,hit.y-Y)-29:255;
  for(let f=(level===3?92:98)+clock*45%16;f<r;f+=16){let [x,y]=polar(aim,f);circle(x,y,3.7,'#fff8cd','#5d441a',1)}
  if(hit){
   let [a,z]=charge===4&&level>1?blastRange(hit.i):group(hit.i);
   const correct=hit.h===hue||charge===4;
   for(const b of v)if(b.i===hit.i||(correct&&b.i>=a&&b.i<=z)){
    const outer=27+Math.sin(clock*5)*1.65;
    if(charge===4&&level>1&&b.i!==hit.i){
     circle(b.x,b.y,23.8,null,'#ffdc67',2.5);continue
    }
    circle(b.x,b.y,outer,null,correct?'#ffce4e':'#ffbda4',2);
    circle(b.x,b.y,outer-1,null,'#fff9d1',1.6)
   }
  }
 }
 c.save();c.translate(X,Y);c.rotate(aim-Math.PI/2);c.translate(0,-8*recoil);
 if(level===3)c.scale(.92,.92);
 c.drawImage(owl,-89,-89,178,178);c.restore();
 const [mx,my]=polar(aim,61-recoil*8);
 if(charge===4){glow(mx,my,50,'#ffc431');circle(mx,my,27,null,'#ffe684',4)}
 showGem(1,mx,my,hue,1.05-recoil*.42);
 if(charge===4)text('★',mx,my,26,'#fffec0','Arial');
 if(shot){
  const {x,y,h,blast,a}=shot;
  for(let i=4;i>0;i--)glow(x-i*11*Math.cos(a),y-i*11*Math.sin(a),24-i*2,blast?'#ffdb54':colors[h][1]+'b5');
  showGem(2,x,y,h);if(blast)text('★',x,y,24)
 }
 for(const p of pulses){
  c.globalAlpha=1-p.t/.42;circle(p.x,p.y,22+66*p.t,null,colors[p.h][0],4);glow(p.x,p.y,40,'#fff6cd96')
 }
 for(const p of particles){
  c.globalAlpha=Math.min(1,(p.life-p.t)*4);
  diamond(p.x,p.y,p.r*.75,p.r*1.25,p.col)
 }
 c.globalAlpha=1;hud();
 for(const p of notes){c.globalAlpha=Math.min(1,(1-p.t)*3);text(p.s,p.x,p.y-p.t*47,28,p.col,'Arial')}
 c.globalAlpha=1;
 if(mode==='win'||mode==='lose'){
  const win=mode==='win';
  c.fillStyle='#040f10aa';c.fillRect(0,0,540,960);
  c.save();c.translate(270,475+Math.max(0,1-(clock-ended)*5)**2*42);
  plaque(0,0,423,320);
  medal(0,-156,62);c.drawImage(owl,-55,-211,110,110);
  text(win?(level===3?'Grove saved!':'Level '+level+' clear!'):'Gate breached',0,-57,41,win?'#ffdf77':'#ffbc91');
  text(score.toLocaleString('en-US')+' points',0,-5,30);
  text(win?shots+' shots  •  '+Math.ceil(elapsed)+'s':balls.length+' marbles left',0,34,20,'#f5e0b3','Arial');
  plaque(0,101,230,64);text(win?(level<3?'NEXT LEVEL':'PLAY AGAIN'):'RETRY',0,102,22,'#ffe9a9','Arial');
  c.restore()
 }
}
let pointer;
function coords(e){const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)*540/box.width,(e.clientY-box.top)*960/box.height]}
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;
 const [x,y]=coords(e);inputs++;
 if(x>449&&y<104){audio.toggle();return}
 if(mode==='win'||mode==='lose'){
  if(Math.abs(x-X)<145&&Math.abs(y-576)<56)advance();return
 }
 if(mode==='idle'&&y>837&&Math.abs(x-X)>126){
  const n=level+Math.sign(x-X);
  if(n>=1&&n<=stages.length){reset(n);audio.play('swap')}
  return
 }
 if((y>837&&Math.abs(x-X)<145)||Math.hypot(x-X,y-Y)<51){swap();return}
 startPlay();pointer=e.pointerId;canvas.setPointerCapture(pointer);
 aiming=true;aimAt=-1;aimRadius=Math.hypot(x-X,y-Y);aim=target=angleTo(x,y)
};
canvas.onpointermove=e=>{
 if(e.pointerId!==pointer||!aiming)return;
 const [x,y]=coords(e);aimRadius=Math.hypot(x-X,y-Y);if(aimRadius>25){aimAt=-1;aim=target=angleTo(x,y)}
};
canvas.onpointerup=e=>{
 if(pointer!==e.pointerId||!aiming)return;
 const [x,y]=coords(e);pointer=null;aiming=false;
 const r=Math.hypot(x-X,y-Y);
 const [px,py]=polar(aim,aimRadius);
 const lock=level>1&&Math.hypot(x-px,y-py)<12?aimAt:-1;
 if(r>32)shoot(angleTo(x,y),r,lock)
};
canvas.onpointercancel=()=>{pointer=null;aiming=false};
canvas.oncontextmenu=e=>e.preventDefault();
window.onkeydown=e=>{
 if(e.repeat)return;
 if(mode==='lose'||mode==='win'){if(e.key==='Enter')advance();return}
 if(![' ','ArrowLeft','ArrowRight','Enter','s','S'].includes(e.key))return;
 inputs++;startPlay();
 if(e.key==='s'||e.key==='S')swap();
 else if(e.key.startsWith('Arrow')){target+=e.key==='ArrowRight'?.22:-.22;aiming=true}
 else{shoot(target);aiming=false}
};
reset();
let last=performance.now(),publish=-1;
function frame(now){
 const dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
 update(dt);draw();
 if(clock-publish>.035||mode!=='play'){
  publish=clock;
  canvas.dataset.state=JSON.stringify({mode,level,aimAt,lastImpact,renderer:jewels?'WebGL2':'Canvas',progress:popped,auto,sound:audio.enabled,inputs,shots,score,left:balls.length,elapsed:+elapsed.toFixed(2),head:Math.round(head),hue,next,charge,ready:busy<=0&&!shot,targets:visible().map(b=>[Math.round(b.x),Math.round(b.y),b.h,b.clear||charge===4,b.star,!b.clear])})
 }
 requestAnimationFrame(frame)
}
frame(last);
window.playableDemo?.({
 start(){auto=true;timer=.32;startPlay()},
 step(t){
  if(!auto||mode!=='play'||busy>0||shot||t>8.65)return;
  const options=visible().filter(b=>b.h===hue&&b.d>23);
  if(!options.length){normalize();return}
  const ranks=options.map(b=>{
   const [a,z]=group(b.i);
   return {a:angleTo(b.x,b.y),rank:(z-a)*10-Math.abs(b.i-(shots?3:7.5))*.1}
  }).sort((a,b)=>b.rank-a.rank);
  target=ranks[0].a;
  if(t>=timer){shoot(target);timer=t+1.57}
 },
 takeover(){auto=false;queued=null;target=aim;aiming=false}
});
})();
