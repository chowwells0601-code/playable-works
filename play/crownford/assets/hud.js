'use strict';
function painter(c){
 const ink='#251b21',white='#fffae4',gold='#ffc13e',trim='#703717',night='#13233a';
 const at=(x,y,fn,a=0,s=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()};
 const grad=(a,b,...stops)=>{
  const f=c.createLinearGradient(0,a,0,b);
  stops.forEach((v,i)=>f.addColorStop(i/(stops.length-1),v));return f
 };
 const stroke=(line,w)=>{c.lineWidth=w;c.strokeStyle=line;c.stroke()};
 function show(fill,line,w){
  if(line)stroke(line,w||2);
  if(fill){c.fillStyle=fill;c.fill()}
 }
 function shape(v,fill,line,w=2){
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
  c.closePath();show(fill,line,w)
 }
 function box(x,y,w,h,r,fill,line,lw){
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);show(fill,line,lw)
 }
 function oval(x,y,r,h,col,edge,lw){
  c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);show(col,edge,lw)
 }
 const dot=(x,y,r,col,line,lw)=>oval(x,y,r,r,col,line,lw);
 function line(x,y,a,b,k,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);stroke(k,width)
 }
 function type(msg,x,y,size,col=white,key=ink,lw=4){
  c.font='1000 '+size+'px "Arial Rounded MT Bold", "Avenir Next", "Arial Black", system-ui, sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  if(key){c.strokeStyle=key;c.lineWidth=lw;c.strokeText(msg,x,y+1.6);c.strokeText(msg,x,y)}
  c.fillStyle=col;c.fillText(msg,x,y);
 }
 function glint(x,y,r,k=white){
  shape([x,y-r,x+r*.21,y-r*.24,x+r,y,x+r*.21,y+r*.24,x,y+r,x-r*.21,y+r*.24,x-r,y,x-r*.21,y-r*.24],k)
 }
 function coin(x,y,r){
  at(x,y,()=>{
   dot(0,2,15,'#af550f',ink,4);dot(0,0,15,grad(-14,14,'#fff99e','#ffca23','#ff8f0b'),'#74390f',2);
   dot(0,0,11,grad(-12,10,'#de7410','#ffbf04','#ffe035'),'#fff080',1.5);
   shape([-8,-4,-4,-1,0,-7,4,-1,8,-4,6,5,-6,5],'#b65d0d');
   shape([-7,-5,-4,-2,0,-8,4,-2,7,-5,5,3,-5,3],'#fff078');
   glint(-9,-10,5)
  },0,r/15)
 }
 function sword(x,y,a,s){
  at(x,y,()=>{
   shape([-4,14,-5,-16,0,-26,5,-16,4,14],'#a0dcff',ink,3);
   shape([0,-24,4,-16,3,9,0,10],white);
   line(0,8,0,22,trim,6);
   shape([-10,6,-7,9,7,9,10,6,10,12,0,15,-10,12],gold,trim,2);
   dot(0,11,3.3,'#278ceb','#ffe875',2);dot(0,22,3.6,'#ffdc4b',trim,2);
  },a,s)
 }
 function bow(){
  line(-16,-5,0,12,'#ffe6ad',2.7);line(16,-5,0,12,'#ffe6ad',2.7);
  line(0,12,0,-16,ink,6);line(0,12,0,-16,'#fdc437',3);
  shape([-6,-10,0,-20,6,-10],'#fffce8',ink,2.4);
  c.beginPath();c.moveTo(-17,-3);c.quadraticCurveTo(0,-15,17,-3);stroke(ink,7);stroke('#ff9f27',4);
  for(const s of [-1,1])dot(s*17,-3,2.5,'#fff292')
 }
 function gun(){
  at(0,-1,()=>{
   box(0,-2,34,20,7,grad(-11,11,'#bfd5ee','#3e5679','#1b2945'),ink,3);
   box(10,-2,8,24,2,gold,ink,3);
   oval(15,-2,4,10,night,'#ffe577',2);
   dot(-9,8,10,'#98441e',ink,3);dot(-9,8,7,'#dc7324','#ffb639',3);dot(-9,8,3.6,'#ffdf58',trim,2)
  },-.54)
 }
 function chevron(x,y,col){
  shape([x-9,y+1,x,y-8,x+9,y+1,x+5,y+1,x+5,y+8,x-5,y+8,x-5,y+1],col,ink,2.3)
 }
 function pad(p,b,t){
  if(p.ice>0){
   box(p.x,p.y+19,114,29,12,'#174a79','#dff9ff',3);
   type('TAP TO THAW',p.x,p.y+19,15,'#eeffff','#102d4e',3);
   return
  }
  const cost=levelCost(p),can=b.gold>=cost;
  if(!p.lv){
   at(p.x,p.y,()=>{
    oval(0,4,38,27,'#49372042');
    c.setLineDash([10,7]);
    oval(0,0,39,28,'#34492366',can?'#fffada':'#cbdfba',3);c.setLineDash([]);
    const f=sin(t*3+p.id);
    at(0,-9+f*1.6,()=>{
     dot(0,3,26,'#44311b',ink,3);
     dot(0,0,26,grad(-25,25,'#ffef9e','#c48246','#ffe284'),ink,2);
     dot(0,0,22.5,grad(-19,22,'#274663','#172135'),'#612c1b',2);
     if(p.type==='bow')bow();else gun();
     if(can){
      dot(20,-15,11.5,'#3c961b',ink,3);dot(20,-16,10.5,grad(-25,-6,'#afff4b','#50b820'),'#f1ff96',1.5);
      line(15,-16,25,-16,white,4);line(20,-21,20,-11,white,4)
     }
    },0,can?1+.028*f:1)
   })
  }
  if(cost){
   at(p.x,p.y+(p.lv?23:22),()=>{
    const w=p.lv?82:62;
    box(0,1,w,26,13,'#231914',ink,3);
    box(0,0,w,25,12,can?'#285733':'#3e3633',can?'#ffdb70':'#a49075',2);
    if(p.lv)chevron(-26,-.4,can?'#93ff40':'#bfb7a3');
    coin(p.lv?-6:-17,0,9.6);
    type(cost,p.lv?17:10,0,20,can?'#fffbdf':'#d9c6a9',ink,2.6)
   })
  }else at(p.x,p.y+23,()=>{box(0,0,53,20,9,night,gold,2);type('MAX',0,0,14,'#ffdf6b',ink,2)});
 }
 function hud(b,t,sound){
  // Three small die-cast controls, with the gate's health attached to the building.
  at(78,52,()=>{
   box(0,2,112,48,23,ink,ink,5);
   box(0,0,112,45,22,grad(-21,22,'#573d2e','#2b222a'),grad(-21,21,'#fff7b0','#ec981b'),3.5);
   coin(-35,-2,23);type(b.gold,18,-1,b.coins>0?32:29,'#ffe379')
  });
  at(270,52,()=>{
   for(const s of [-1,1])shape([s*100,-16,s*126,-16,s*117,2,s*126,20,s*91,20,s*91,1],'#154299',ink,4);
   const points=[-105,-25,105,-25,105,16,0,31,-105,16];
   shape(points,'#805023',ink,9);
   shape(points,grad(-22,25,['#428fff','#4acfff','#ec7443'][b.level-1],region.theme,['#153c81','#12436e','#742333'][b.level-1]),grad(-25,27,'#fff4a7','#ffae32','#ffdf7d'),4.5);
   const idle=b.mode==='idle';
   if(idle){
    for(const dir of [-1,1]){
     const x=dir*(83+sin(t*4)*2);
     shape([x+9*dir,-1,x-4*dir,-13,x-4*dir,11],'#fff0a1',night,4)
    }
    type('LEVEL '+b.level,0,-2,26,white,night,4)
   }else{
    box(-69,-2,57,30,9,'#11223b8a');
    type('LV '+b.level,-69,-1,20,'#ffdd55',night,2.6);
    type('WAVE '+b.wave+'/3',32,-1,22,white,night,3.5)
   }
   for(let j=0;j<3;j++)at((j-1)*18,24-abs(j-1)*2,()=>box(0,0,10,10,1,j<(idle?b.level:b.wave)?'#ffdc4c':'#122f57','#ffdc86',2),PI/4)
  });
  at(488,51,()=>{
   dot(0,3,25,trim,ink,5);dot(0,0,25,grad(-24,21,'#446782','#172339'),gold,3);
   shape([-14,-5,-8,-5,0,-12,0,12,-8,5,-14,5],white);
   if(sound)for(const r of [8,14]){
    c.beginPath();c.arc(-1,0,r,-.76,.76);stroke(white,3.2)
   }else{line(6,-5,15,5,white,3.3);line(6,5,15,-5,white,3.3)}
  });
  at(gate.x,111,()=>{
   box(0,1,132,18,8,'#361827',ink,4);
   box(0,0,132,18,8,'#361827','#edc479',2.3);
   if(b.life)box(-64+b.life*64/12,0,128*b.life/12,13,5,grad(-6,6,'#c9ff72','#79d135','#46b729'));
   for(let j=-1;j<=1;j++)line(32*j,-6,32*j,6,'#131b3166',2);
   c.beginPath();c.moveTo(-64,12);c.bezierCurveTo(-94,-6,-72,-20,-64,-8);
   c.bezierCurveTo(-55,-20,-36,-5,-64,12);show(grad(-11,9,'#ff8868','#ff3838','#cb0a2b'),ink,4);
   dot(-71,-6,2.4,'#ffdfb5')
  });
 }
 function skill(b,t){
  const h=b.hero,ready=h.cd<=0;
  at(456,867,()=>{
   if(ready)oval(0,1,64+sin(t*4)*3,64+sin(t*4)*3,'#fff08029','#ffee7e77',3);
   dot(0,5,55,'#964718',ink,6);
   dot(0,0,55,grad(-56,55,'#fff7b5','#ffbf35','#ad501c','#ffca4c'),ink,3);
   dot(0,0,47,grad(-46,46,'#45e0ff','#185add','#102953'),trim,5);
   if(ready){
    c.beginPath();c.arc(1,-3,34,.22,3);stroke('#88f6ff',4);
    shape([-35,18,-24,1,-20,13,2,-13,17,13,32,3,35,18],'#5acbff');
    glint(-24,-19,6);glint(27,2,5,'#fffca0')
   }
   sword(1,-6,.72,1.43);
   if(!ready){
    c.beginPath();c.moveTo(0,0);c.arc(0,0,47,-PI*.5,-PI*.5+TAU*h.cd/span);c.closePath();show('#071327c9');
    type(h.cd.toFixed(1),0,-5,30)
   }
   type('SLAM',0,37,23,'#fff8cf',ink,5)
  })
 }
 function glove(x,y,t){
  const f=(sin(t*5)+1)*.5;
  at(x+f*9,y+f*11,()=>{
   const a=new Path2D('M-12 31 L-25 15 Q-33 3 -26 0 Q-20 -3 -14 7 L-11 9 L-11 -18 Q-10 -29 -2 -26 Q2 -25 2 -18 L2 -5 Q11 -11 15 -3 Q23 -6 26 2 Q36 0 34 13 L31 32 L25 41 L-6 41 Z');
   c.save();c.translate(0,3);c.fillStyle=ink;c.fill(a);c.restore();
   c.lineWidth=5;c.strokeStyle='#3b2118';c.stroke(a);c.fillStyle=grad(-24,39,'#fff','#fff7e3','#deb693');c.fill(a);
   line(2,-5,2,4,'#ba8b6c',2);line(15,-2,15,6,'#ba8b6c',2);line(26,2,26,10,'#ba8b6c',2);
   box(10,42,37,12,4,'#2681fa',ink,4);line(-5,40,26,40,'#86e1ff',2)
  },-.56,.86+.07*f)
 }
 function cue(b,t){
  if(b.mode==='idle'){
   const p=b.towers[0],x=b.level===2?107:430;
   if(b.level<3)type('Tap to build',p.x+(b.level===1?-30:0),p.y-55,23,white,ink,5);
   glove(p.x+37,p.y+(b.level===3?-10:10),t);
   at(x,683,()=>{
    box(0,0,161,33,14,grad(-16,16,'#8c292c','#481e33'),'#f5be59',3);
    type(region.boss,0,0,21,white,ink,3)
   })
  }else if(b.slams===0&&b.time>.75&&b.time<8){
   const u=targetPack(b);
   if(u){
    if(u.y<839)glove(u.x+18,u.y+10,t);
    hint('Tap enemies to slam!',t)
   }
  }else if(b.work===0&&b.time>1&&b.time<9){
   hint('Tap + to build a tower',t);glove(pads[0].x+35,pads[0].y+12,t)
  }else if(!b.towers.some(p=>p.lv>1)&&b.towers.some(p=>p.lv&&b.gold>=levelCost(p))&&b.time>4&&b.time<17){
   const p=b.towers.find(p=>p.lv&&b.gold>=levelCost(p));glove(p.x+21,p.y+44,t);hint('Tap a tower to upgrade',t)
  }
 }
 function hint(text,t){
  at(203,900,()=>{box(0,2,333,48,21,'#171a24d9','#f9d777',2);type(text,0,0,23)})
 }
 function endCard(b,t){
  const win=b.mode==='win',a=clamp(b.end*3.5);
  c.fillStyle='rgba(4,11,28,'+a*.58+')';c.fillRect(-8,-8,556,976);
  at(270,464,()=>{
   box(0,10,397,338,35,'#522612',ink,9);
   box(0,4,394,333,34,grad(-160,160,'#fff3c6','#ffc257','#b36226'),gold,5);
   box(0,4,378,315,29,grad(-166,165,'#264c78','#132743','#101b32'),trim,4);
   for(const j of [-1,1])sword(j*33,-151,j*.8,1.82);
   at(0,-157,()=>{
    dot(0,0,53,win?'#307cf2':'#be3441',ink,8);dot(0,0,51,null,'#ffcf5c',5);
    shape([-35,-21,-15,-6,0,-33,15,-6,35,-21,27,22,-27,22],grad(-27,25,'#fff896','#ffb11b'),trim,5);
    box(0,21,57,8,2,'#ffcb40',trim,3);
    at(0,2,()=>box(0,0,14,14,2,'#3584ff',trim,3),PI/4)
   },win?0:-.35);
   type(win?'VICTORY!':'GATE FALLEN',0,-61,win?51:42,win?'#ffdf5a':'#ff9982',night,6);
   type(win?region.boss+' defeated':'Level '+b.level+'   •   Wave '+b.wave+'/3',0,-12,24,white,night,2);
   type(b.kills+' foes down   •   '+b.slams+' slams',0,32,20,'#b9dffc',night,2);
   box(0,103,265,70,23,'#356419',ink,6);box(0,97,265,66,23,grad(64,127,'#bfee46','#63c32d','#349328'),'#e3ff84',3);
   type(win?(b.level===3?'PLAY AGAIN':'NEXT LEVEL'):'RETRY',0,98,30,white,'#305620',5);
   if(win){
    box(0,186,191,41,18,'#192437',gold,2);
    type('Replay level '+b.level,0,186,19,white,night,2)
   }
  },0,.76+.24*a+.075*sin(PI*a))
 }
 function effects(b,t){
  for(const f of b.fx){
   const s=clamp((f.t-(f.delay||0))/f.dur),q=1-s;
   if(!s)continue;
   const x=f.x,y=f.y;
   c.save();c.globalAlpha=clamp(q*2.3);
   switch(f.kind){
    case 'coin':{
     const d=clamp((s-.16)/.84)**1.6;
     coin(lerp(x,45,d)+sin(PI*d)*45,lerp(y-22,49,d)-sin(PI*s)*53,7*q+5);break
    }
    case 'raid':{
     const r=58+sin(s*21)*6;
     oval(x,y,r*.83,r,'#ed42274d','#fe5336',4);
     oval(x,y,r*.83+5,r+5,null,'#ffdd81',2);
     if(s<.5)type('!',x,y,46,'#ffdf66','#b2221f',6);
     break
    }
    case 'break':type('INTERRUPTED!',clamp(x,120,420),y-122-s*37,24,'#ffea82',ink,5);break;
    case 'summon':
    case 'thaw':
    case 'frost':{
     oval(x,y,54*(.7+s),38*(.7+s),f.kind==='summon'?'#b1ff3d41':'#42e8ff44',f.kind==='summon'?'#c4ff28':'#a9ffff',7*q);
     break
    }
    case 'beam':{
     line(x,y-45,f.tx,f.ty,'#1299f6',15*q);line(x,y-45,f.tx,f.ty,'#e4feff',8*q);break
    }
    case 'slash':{
     at(x,y-16,()=>{
      c.beginPath();c.arc(0,0,48,PI*.07+s*2,PI*.85+s*2);stroke('#ff9f28',10*q);stroke('#fffca0',6*q)
     },-f.angle-1.14+.57*s);break
    }
    case 'blast':
    case 'slam':{
     const slam=f.kind==='slam',r=(1-q**3)*(slam?103:38);
     c.globalAlpha=q;
     oval(x,y,r,r*.77,slam?'#8afffd59':'#ff671052',slam?'#44d5ff':'#ff7b21',14*q);
     oval(x,y,r,r*.77,null,'#fffcb5',4*q);
     if(s<.56){
      c.globalAlpha=1-s/.6;
      glint(x,y-8,r*.81,slam?'#b9ffff':'#ffd346');glint(x,y-11,r*.54)
     }
     break
    }
    case 'flash':
    case 'muzzle':glint(x,y-(f.h||16)*COS,(f.gun?29:16)*q,'#ffb72a');glint(x,y-(f.h||16)*COS,11*q);break;
    case 'build':{
     c.globalAlpha=.47*q;
     dot(x,y,f.r*(1-q**5),'#cbff8b40','#edffae',3);
     c.globalAlpha=q;oval(x,y,43+18*s,29+12*s,null,'#edff8c',6*q);
     break
    }
    case 'target':
    case 'move':oval(x,y,28+q*24,20+q*18,'#64dbff45',white,3.5);break;
    case 'combo':type(f.text,x,y-58-s*54,31+7*sin(s*PI),'#ffdc46',ink,5);break;
    case 'need':type(f.text,clamp(x,120,420),y-51-24*s,21,'#ffe67b');break
   }
   c.restore()
  }
 }
 return function frame(b,t,sound,dx,dy){
  c.clearRect(0,0,540,960);c.lineJoin='round';c.lineCap='round';
  c.save();c.translate(dx,dy);
  for(const p of b.towers)if(!p.ice)pad(p,b,t);
  for(const v of b.enemies){
   if(v.boss||v.hp===v.max||v.y>967)continue;
   const w=v.big?29:20,y=v.y-(v.big?41:32);
   box(v.x,y,w,4,1.5,'#54182a',ink,2);
   box(v.x-w*(1-v.hp/v.max)/2,y,w*v.hp/v.max,4,1.5,'#ff6944')
  }
  for(const k of b.bolts){
   const {x,y,h,gun,who}=k;
   const Y=y-h*COS;
   if(gun){dot(x,Y,7,'#26344b','#ffb02e',3);glint(x-2,Y-3,3)}
   else{
    const dx=x-who.x,dy=Y-(who.y-10),s=23/max(1,hypot(dx,dy));
    line(x,Y,x+s*dx,Y+s*dy,'#236ee7',5);
    line(x,Y,x+s*dx,Y+s*dy,'#cefeff',2.7);glint(x,Y,4)
   }
  }
  effects(b,t);
  for(const p of b.towers)if(p.ice)pad(p,b,t);
  c.restore();
  if(b.warn>0){c.globalAlpha=b.warn*.54;box(270,480,540,960,0,'#f42b2b');c.globalAlpha=1}
  hud(b,t,sound);
  if(b.boss&&b.boss.hp>0&&b.mode==='play'){
   const u=b.boss;
   at(270,181,()=>{
    box(0,3,271,23,11,'#341b29',ink,5);
    box(0,2,270,21,10,null,'#ffd064',3);
    const w=264*clamp(u.hp/u.max);
    box((w-264)/2,2,w,15,6,grad(-6,10,'#ff9582','#ef2e33','#9a1940'));
    for(let i=1;i<8;i++)line(-132+33*i,-4,-132+33*i,9,'#4715269c',2);
    type(region.boss.toUpperCase(),0,-24,22,white,ink,5);
   });
   if(u.cast>0){
    const r=68+sin(13*t)*3;
    oval(u.x,u.y,r,r*.72,null,'#ff734e',4);
    const l=clamp(u.x,93,447),y=u.y-102;
    const spell=['SUMMON','FROST','FIREBALL'][b.level-1];
    box(l,y,142,34,12,'#301427','#ffdd84',2);
    box(l,y+11,126,5,2,'#753542');
    const w=126*(1-u.cast/u.total);
    box(l-63+w*.5,y+11,w,5,2,'#ffbf3b');
    type(spell,l,y-4,17,white,ink,3);
    if(b.hero.cd<u.cast-.34){
     const callY=u.y>690?280:880;
     at(callY===280?270:215,callY,()=>{
      box(0,0,277,38,17,'#441822e8','#fff065',2);
      type('SLAM to interrupt!',0,0,22,'#fff7c2',ink,3)
     })
    }
   }
  }
  if(b.mode==='play'||b.mode==='idle'){
   skill(b,t);
   if(b.toast){
    const f=b.toast;
    c.globalAlpha=clamp(min(f.t*6,(f.dur-f.t)*5));
    at(270,b.boss?.hp>0?230:186,()=>{
     box(0,0,338,49,18,f.hot?'#781f24ec':'#102340ec','#ffcf63',3);
     type(f.text,0,-1,23)
    });c.globalAlpha=1
   }
   if(!b.auto&&!b.toast)cue(b,t);
  }else endCard(b,t)
 }
}
