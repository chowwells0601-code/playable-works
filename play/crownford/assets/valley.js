'use strict';
const PI=Math.PI,TAU=2*PI,{sin,cos,min,max,hypot,abs,floor}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const gate={x:255,y:231};
const maps=[
 {name:'GREENVALE',boss:'Goblin King',ford:105,hero:[189,342],side:1,theme:'#1964ca',
  paths:[[335,1084],[309,948],[253,890],[157,839],[108,796],[107,658],[151,592],[254,554],[378,516],[418,447],[397,358],[316,314],[259,274],[255,230]],
  plots:[[287,435],[280,646],[119,396]]},
 {name:'FROST PASS',boss:'Frost Troll',ford:431,hero:[349,338],side:-1,theme:'#147baf',
  paths:[[215,1084],[228,935],[308,856],[406,789],[431,736],[431,651],[383,579],[290,539],[151,528],[107,463],[126,403],[195,348],[251,282],[255,230]],
  plots:[[262,433],[258,633],[409,410]]},
 {name:'EMBER RIFT',boss:'Ember Lord',ford:235,hero:[321,319],side:-1,theme:'#ad3e2e',
  paths:[[134,1084],[161,957],[291,892],[285,826],[236,772],[235,651],[291,600],[372,562],[392,508],[343,472],[158,480],[108,420],[145,344],[242,285],[255,230]],
  plots:[[253,387],[120,582],[384,354]]}
];
let track,finish,pads,region,crossing;
function setMap(level){
 region=maps[level-1];crossing=region.ford;
 pads=region.plots.map(([x,y],i)=>({x,y,type:i===1?'gun':'bow'}));
 track=makePath(region.paths);finish=track.length-54;
}
// A single arc-length table keeps terrain, formations and strikes aligned.
function makePath(knots){
 const a=[];
 let length=0,prev;
 for(let i=0;i<knots.length-1;i++){
  const [p,q,r,s]=[-1,0,1,2].map(k=>knots[clamp(i+k,0,knots.length-1)]);
  for(let j=0;j<60;j++){
   const f=j/60;
   function at(k){
    return q[k]+.5*f*((r[k]-p[k])+f*((2*p[k]-5*q[k]+4*r[k]-s[k])+f*(3*(q[k]-r[k])+s[k]-p[k])))
   }
   const b={x:at(0),y:at(1)};
   if(prev){
    const d=hypot(b.x-prev.x,b.y-prev.y);
    while(a.length<length+d){
     const t=(a.length-length)/d;
     a.push({x:lerp(prev.x,b.x,t),y:lerp(prev.y,b.y,t),angle:Math.atan2(b.x-prev.x,(b.y-prev.y)/SINE)});
    }
    length+=d
   }
   prev=b
  }
 }
 return a;
}
setMap(1);
function follow(d,lane=0){
 const a=track[clamp(floor(d),0,track.length-2)],b=track[clamp(floor(d)+1,0,track.length-1)];
 return {x:lerp(a.x,b.x,d%1)+lane*cos(a.angle),y:lerp(a.y,b.y,d%1)-lane*sin(a.angle)*SINE,angle:a.angle};
}
const bridge=y=>y>625&&y<786;
function river(x){
 if(region===maps[1])x=540-x;
 if(region===maps[2])return 698+sin((x-crossing)*.015)*19;
 return 695+sin((x-110)*.012)*20+.095*(x-100)
}
function bank(x){if(region===maps[1])x=540-x;return 43+6*sin(x*.03)+4*cos(x*.061)}
function water(x,y){return abs(y-river(x))<bank(x)+5&&abs(x-crossing)>53}
function inPath(x,y){
 for(let i=0;i<track.length;i+=16){const q=track[i];if((x-q.x)**2+(y-q.y)**2<56**2)return true}
 return false
}
function buildValley(){
 const ice=region===maps[1],fire=region===maps[2];
 const flip=x=>ice?540-x:x;
 const tone=(a,b,d)=>ice?b:fire?d:a;
 let seed=tone(45937,29731,9341);
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const mix=(a,b)=>lerp(a,b,rand()),pick=a=>a[floor(rand()*a.length)];
 const m=new Batch(),paint=document.createElement('canvas');
 paint.width=1080;paint.height=1920;
 const c=paint.getContext('2d');c.scale(2,2);
 const uv=[-1,0,0];
 for(const [x,y] of [[-30,-25],[570,-25],[570,985],[-30,985]])m.pt(x,0,y/SINE,uv);
 m.quad(0,1,2,3);
 function pool(x,y,w,h,key,edge='transparent'){
  c.save();c.translate(x,y);c.scale(w,h);
  if(ice&&edge==='transparent'&&key[0]==='#')edge=key.slice(0,7)+'00';
  const r=c.createRadialGradient(0,0,0,0,0,1);
  r.addColorStop(0,key);r.addColorStop(1,edge);
  c.fillStyle=r;c.fillRect(-1,-1,2,2);c.restore();
 }
 function mark(x,y,w,h,key,angle=0){
  c.beginPath();c.fillStyle=key;c.ellipse(x,y,w,h,angle,0,TAU);c.fill()
 }
 function stroke(points,width,color,close=false){
  c.beginPath();c.lineCap='round';c.lineJoin='round';
  for(const p of points)c.lineTo(p.x,p.y);
  c.strokeStyle=color;c.lineWidth=width;
  if(close){c.closePath();c.fillStyle=color;c.fill()}else c.stroke()
 }
 c.fillStyle=tone('#77ae46','#9abbdc','#724450');c.fillRect(0,0,540,960);
 pool(300,398,355,433,tone('#b4d853','#ccdcf5','#b8724e'));
 pool(42,720,385,350,tone('#77bd48','#c5e2fb','#ad554a'));
 pool(503,798,286,222,tone('#55a048','#8aabd3','#72384c'));
 for(let i=0;i<620;i++){
  const x=mix(0,540),y=mix(0,960);
  pool(x,y,mix(10,77),mix(6,55),pick(tone(['#e5ef6c27','#ffffff0e','#35713924','#3c89310e'],['#356aca22','#f9ffff59','#fffefa36'],['#ef733b31','#43092a33','#260e2b40'])))
 }
 const route=track.filter((p,i)=>i%6===0);
 const road=tone(['#a2a63e52','#c09e4c91','#d69f53','#edbe6d','#f4cd82'],['#effffe88','#ffffff','#5887b6','#70abd9','#82bedf'],['#31152f69','#60212b','#ff7c2e','#da8050','#eda56b']);
 [109,99,92,87,75].forEach((w,i)=>stroke(route,w,road[i]));
 for(let i=0;i<1600;i++){
  const f=rand()**.6,p=follow(mix(0,finish),pick([-1,1])*f*50);
  mark(p.x,p.y,mix(1,8),mix(.8,4),ice?pick(['#459ee427','#fffaff5a','#fff5e02b']):fire?pick(['#fff7b932','#a84c3627','#6b323622']):f>.89?pick(['#b2c44788','#c7a555a0','#f6d47966']):pick(['#d696442b','#fff4b337','#f9c57566']),mix(-.4,.4));
 }
 for(let i=0;i<96;i++){
  const p=follow(mix(0,finish),mix(-38,38));
  const s=mix(1.8,4);mark(p.x,p.y,s,1.7,ice?'#3d92c26b':'#bd793863',.18);mark(p.x,p.y-1.3,s,1.4,ice?'#e8ffff':'#ffe3a7',.18);
 }
 mark(gate.x,gate.y,99,60,tone('#b2a244','#6886b6','#7b2634'));mark(gate.x,gate.y,96,58,tone('#efc873','#a5d3e6','#d59550'));
 for(let i=0;i<2;i++){
  const side=i?1:-1;
  for(let j=0;j<13;j++){
   const p=follow(finish-j*7,side*42);
   m.box(p.x,1.5,p.y/SINE,6.2,3,8,'#c3a568',0,p.angle);
  }
 }
 pool(254,232,126,95,'#4f3515e6');
 for(const pad of pads)pool(pad.x,pad.y,69,46,'#39461092');
 function stone(x,y,s=12,key='#bbc6a6'){
  m.ball(x,s*.17,y/SINE,s*1.4,s*.76,s*1.13,key,mix(0,2),mix(0,2));
 }
 const cliffs=tone(['#878567','#96916a','#88886a','#848368','#999976','#afa07e'],['#46617c','#486289','#7296b1','#637999'],['#524358','#574456','#413c50','#533447']);
 function cliff(x,y,r,h,moss=true){
  pool(x-5,y,r*1.8,r*1.4,'#142e20bd');
  const n=pick([5,6,7]),a=mix(0,PI),top=pick(cliffs);
  m.push(x,-3,y/SINE,0,a);
  m.cyl(0,h/2,0,r*.87,r,h,n,top);
  m.cyl(0,h+2,0,r*.78,r*.87,5,n,tone('#b7ae83','#aed3f5','#b25947'));
  if(moss){
   m.cyl(0,h+5,0,r*.79,r*.84,4,n,tone('#5a893b','#c7e4ff','#773043'));
   m.cyl(0,h+7.5,0,r*.72,r*.79,2,n,tone('#81af43','#f6feff','#674153'))
  }
  m.pop()
 }
 for(let x=-32;x<610;x+=52)cliff(x,23+sin(x)*16,69,85,false);
 for(let x=-22;x<630;x+=46){
  cliff(x,121+Math.pow((x-270)/230,2)*55+mix(-16,9),mix(36,62),mix(76,188));
 }
 for(let y=180;y<1000;y+=42){
  if(y<612||y>782){
   cliff(-22+max(0,305-y)*.43+sin(y*.012)*15,y,mix(33,62),mix(37,125));
   cliff(556-max(0,350-y)*.36+sin(y*.018)*23,y,mix(45,66),mix(48,141));
  }
 }
 for(const [x,y,r,h] of [[9,624,42,76],[15,577,43,49],[434,665,36,37],[483,666,55,63],[527,656,47,87],[553,787,38,43],[483,815,44,32],[454,829,36,17],[32,879,50,51],[76,904,37,23],[105,926,33,20],[525,566,48,42]])if(!fire||!inPath(x,y))cliff(flip(x),y,r,h);
 // Fast water, pale gravel lip and a timber crossing.
 const current=tone(['#5a803e','#ccb27d','#c4efbb','#59e0cb','#2fc5be','#25aaba'],['#6583b8','#e4fcff','#8ad9f2','#3e9ac9','#206cae','#195395'],['#432437','#5d1c2d','#d23d14','#ff871a','#ffbf20','#ff5b12']);
 for(const [k,pad] of [13,9,4,1,-6,-14].entries()){
  const color=current[k];
  const line=[];
  for(let x=-12;x<=552;x+=3)line.push({x,y:river(x)+bank(x)+pad});
  for(let x=552;x>=-12;x-=3)line.push({x,y:river(x)-bank(x)-pad});
  stroke(line,0,color,true)
 }
 for(let i=0;i<160;i++){
  const x=rand()*540,y=river(x)+mix(-.95,.95)*bank(x);
  mark(x,y,mix(4,19),mix(.5,2.2),pick(tone(['#aaf7d853','#187aa241','#47d1d388'],['#89deff5a','#274c7e57','#38bcdf37'],['#ffd5559a','#cb371b8a','#f836157b'])),sin(x*.02)*.13)
 }
 for(let x=0;x<541;x+=mix(11,29)){
  if(abs(x-crossing)<66)continue;
  for(const k of [-1,1]){
   const y=river(x)+k*(bank(x)+mix(-6,11));
   pool(x,y,26,14,fire?'#8e2516ce':'#166566c0');
   stone(x,y,mix(7,21),pick(tone(['#c4c9a1','#919e8c','#8f9a89'],['#bcf4ff','#d5faff','#aecefa'],['#563649','#532332','#794139'])))
  }
 }
 for(let side of [-1,1]){
  m.box(crossing+side*42,2,700/SINE,14,6,177,fire?'#f38224':'#633727');
  for(let j=0;j<=3;j++){
   const x=crossing+side*51,y=638+j*41;
   m.cyl(x,10,y/SINE,5.2,6.8,26,7,fire?'#40364b':'#904424');
   m.cyl(x,24,y/SINE,5.1,5.2,2.2,7,'#e4ab62');
   m.cyl(x,17,y/SINE,5.7,5.7,4.4,7,'#454956');
   if(j<3)m.beam(x,16,y/SINE,x,16,(y+41)/SINE,4,5,'#d78f49')
  }
 }
 for(let j=0;j<=13;j++){
  const y=635+j*10,z=y/SINE;
  m.box(crossing,3.4,z,mix(101,111),6,12.2,pick(tone(['#d38543','#d08d4e','#c47739','#ec9d50'],['#ad8b7a','#997369','#b78661','#a57557'],['#838192','#756c80','#92675b','#946e62'])),0,mix(-.012,.012));
  for(const side of [-1,1])m.cyl(crossing+side*39,6.6,z,1.56,1.8,.8,6,'#7a4d37');
 }
 function shard(x,y,h,r){
  m.push(x,.3,y/SINE,0,mix(-.52,.55),mix(-.48,.48));
  const a=ice?'#4ac1f5':'#301d38',b=ice?'#b1faff':'#f35728';
  m.cyl(0,h*.35,0,r*.72,r,h*.71,5,a);
  m.cyl(0,h*.735,0,r*.76,r*.78,h*.08,5,ice?'#feffff':[3,.34,.02]);
  m.cyl(0,h*.87,0,0,r*.76,h*.24,5,b);
  m.pop()
 }
 function pine(x,y,h){
  x=flip(x);
  if((fire||ice)&&(inPath(x,y)||inPath(x,y-h*.25)||pads.some(p=>hypot(x-p.x,y-p.y)<49)))return;
  if(fire){
   pool(x,y,h*.48,h*.26,'#301329bf');
   for(let n=0;n<4;n++)shard(x+mix(-14,14),y+mix(-9,9),h*mix(.48,1.1),h*mix(.1,.23));
   return
  }
  pool(x,y,h*.53,h*.33,'#15382aba');
  const family=pick([['#195749','#227a50','#369352','#6fb644'],['#0d5651','#198168','#23a171','#66c764'],['#175548','#2c7652','#529943','#95bb38']]);
  m.push(x,0,y/SINE,0,mix(0,7),0,h);
  m.cyl(0,.22,0,.055,.08,.48,6,'#694233');
  for(let i=0;i<3;i++){
   const r=.37-i*.075,b=.19+i*.2;
   m.cyl(0,b+.027,0,r,r*.7,.065,7,family[i],0,.7*i);
   m.cyl(0,b+.26,0,i===2?.002:.034,r,.4,7,ice?'#1c6e86':family[i+1],0,.7*i);
   if(ice)m.cyl(0,b+.318,0,i===2?.002:.038,r*.92,.335,7,i===2?'#f0ffff':'#d8f4ff',0,.7*i);
  }
  m.pop()
 }
 function shrub(x,y,s){
  if((ice||fire)&&(inPath(x,y)||pads.some(p=>hypot(x-p.x,y-p.y)<44)))return;
  if(fire||ice){
   for(let i=0;i<4;i++)shard(x+mix(-9,9),y+mix(-6,6),s*mix(.6,1.43),s*.22);
   return
  }
  pool(x,y,s*1.3,s*.77,'#1a4120b0');
  for(let i=0;i<5;i++){
   const a=i*2.4,d=mix(.3,.8)*s;
   m.ball(x+cos(a)*.48*s,d*.3,(y+sin(a)*s*.3)/SINE,d*1.4,d,d*1.33,pick(['#63b343','#8ac840','#428442','#8eb635','#3f9945']),a)
  }
  if(rand()<.35)for(let j=0;j<5;j++)m.ball(x+mix(-s*.4,s*.4),.6*s,y/SINE+mix(0,.5*s),4,5,5,'#fb6241');
 }
 for(const p of [[388,951,64],[360,900,42],[413,923,84],[76,276,77],[118,214,59],[140,244,48],[95,210,95],[194,161,47],[320,169,66],[374,193,87],[423,225,108],[459,256,77],[401,245,58],[467,299,61],[58,351,58],[68,462,81],[37,472,55],[73,519,48],[472,572,77],[435,599,57],[395,634,80],[448,657,74],[512,603,92],[32,811,62],[71,922,89],[114,957,101],[183,982,64],[208,954,57],[439,852,68],[480,890,94],[517,940,132],[416,826,41],[376,802,65],[314,791,39]])pine(...p);
 for(const [x,y] of [[380,865],[372,922],[163,940],[174,247],[79,314],[452,276],[392,223],[331,217],[120,264],[149,190],[171,166],[53,536],[61,550],[43,603],[42,830],[106,896],[177,937],[421,607],[465,540],[387,655],[355,671],[364,786],[395,851],[355,815],[487,921],[449,790],[471,344],[478,471],[479,291],[61,398]]){
  if((ice||fire)&&inPath(flip(x),y))continue;
  shrub(flip(x),y,mix(16,33));stone(flip(x)+mix(-14,14),y+16,mix(6,17),tone('#bbc6a6','#fcffff','#724655'));
 }
 for(let i=0;i<1080;i++){
  const x=rand()*540,y=rand()*960;
  if(inPath(x,y)||bridge(y)&&abs(x-crossing)<60||water(x,y)||pads.some(p=>hypot(x-p.x,y-p.y)<48))continue;
  if(ice||fire){
   mark(x,y,mix(1,6),mix(.8,3.5),ice?pick(['#ffffff91','#93bbdf4d']):pick(['#56263866','#ffab3e51']));
   if(rand()<.12)stone(x,y,mix(2.5,6.4),ice?'#f6ffff':'#4b3348');
   continue
  }
  const k=mix(1.7,4.3);
  mark(x,y,k*1.3,k*.4,'#5378225a');
  for(let j=-1;j<=1;j++)m.tri([x+j*k,0,y/SINE],[x+j*k+1.7,0,y/SINE],[x+j*k*1.7,k*1.5,y/SINE-2],pick(['#659531','#91bd3f','#bbda4a','#c2d958']))
  if(rand()<.084)for(let j=0;j<4;j++){
   const X=x+mix(-8,8),Y=y+mix(-6,6);
   m.ball(X,4,Y/SINE,4.2,4,4.2,j?'#fff7bd':'#ffab23');
  }
 }
 if(ice){
  for(let i=0;i<15;i++){
   const x=mix(18,358),y=river(x)+mix(-24,24),r=mix(6,17);
   if(abs(x-crossing)<68)continue;
   m.cyl(x,2,y/SINE,r,r*1.14,4,6,'#70d7ff',0,.4*i);
   m.cyl(x,4.8,y/SINE,r*.96,r,1.5,6,'#dbfcff',0,.4*i)
  }
  for(let k=0;k<2;k++)for(let i=0;i<14;i+=2){
   m.box(crossing+42*(2*k-1),7,(635+i*10)/SINE,14,2.3,16,'#f1ffff',0,mix(-.15,.15));
  }
 }
 if(fire){
  for(let i=0;i<88;i++){
   let x=mix(0,540),y=mix(180,980);
   if(inPath(x,y)||bridge(y)||pads.some(p=>hypot(x-p.x,y-p.y)<38))continue;
   const pts=[{x,y}];
   for(let k=0;k<5;k++)pts.push({x:x+=mix(-5,13),y:y+=mix(-9,5)});
   stroke(pts,5,'#742938');stroke(pts,2,'#fb7025');stroke(pts.slice(1,4),1,'#ffce4d');
  }
  for(const [x,y] of [[53,535],[490,450],[451,307],[71,823],[453,824],[345,624]]){
   for(let j=0;j<4;j++)shard(x+mix(-17,17),y+mix(-8,8),mix(30,70),mix(6,15));
  }
 }
 // Blue pennants on the near end of the ford.
 for(const side of [-1,1]){
  m.push(crossing+side*51,23,638/SINE,0,.08);
  m.cyl(0,19,0,1.45,2,40,6,'#743517');
  m.cyl(0,42,0,0,4,9,5,'#ffc133');
  m.tri([0,36,0],[side*24,32,5],[0,21,0],'#1552cf');
  m.tri([0,23,1],[side*23,32,6],[0,20,1],'#ffd15a');
  m.pop()
 }
 return {m,paint}
}
