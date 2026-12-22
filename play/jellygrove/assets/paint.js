window.jellyArt=function(canvas,back,glass,art,D){
 'use strict';
 const {ids,row,col,kind,fx}=JellyLogic;
 const {sin,cos,PI,min,max,abs,pow,random}=Math,TAU=2*PI;
 const xAt=i=>66+68*col(i),yAt=i=>276+68*row(i);
 const tint=['#ff4c9d','#25e4ff','#ffe632','#89ff30','#cb6bff','#ff9542','#c3ffff','#fff098'];
 const tools=[144,270,396],slots=[202,313,424],icons=[[18,464,409,423],[461,491,397,389],[893,482,406,405],[1342,468,421,419]];
 let c=back.getContext('2d',{alpha:false}),time=0;
 c.scale(D,D);c.imageSmoothingQuality='high';
 function path(fill,edge,w=1){
  if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function box(x,y,w,h,r,fill,edge,l){
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();path(fill,edge,l)
 }
 function oval(x,y,r,h,fill,edge,l){
  c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);path(fill,edge,l)
 }
 function gradient(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 function halo(x,y,r,s){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,s);g.addColorStop(1,s.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function line(p,stroke,l=2,fill){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(fill)c.closePath();path(fill,stroke,l)
 }
 function word(t,x,y,z,fill='#fff',stroke='#1c1247',w=4){
  c.font='700 '+z+'px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const m=c.measureText(t),top=y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(t,x,top+1)}
  c.fillStyle=fill;c.fillText(t,x,top)
 }
 function glint(x,y,s,clr='#fffcdf',rot=0){
  c.save();c.translate(x,y);c.rotate(rot);
  c.beginPath();c.moveTo(0,-s);for(let j=0;j<4;j++){c.quadraticCurveTo(s*.11,-s*.11,s,0);c.rotate(PI/2)}c.closePath();path(clr);c.restore()
 }
 function stamp(id,x,y,size,ang=0){
  const [a,b,w,h]=icons[id],f=size/max(w,h);
  c.save();c.translate(x,y);c.rotate(ang);
  c.drawImage(art.magic,a*art.magic.width/1774,b*art.magic.height/887,w*art.magic.width/1774,h*art.magic.height/887,-w*f/2,-h*f/2,w*f,h*f);c.restore()
 }
 function ice(x,y,size){
  c.save();c.translate(x,y);c.rotate(.17);c.scale(size/48,size/48);
  box(-21,-21,42,42,9,gradient(-21,42,'#edffff','#68edff','#259afa','#9bfbff'),'#ddffff',2.5);
  for(let n=0;n<6;n++){c.rotate(PI/3);line([0,0,0,15],'#fff',2.8);line([-4,8,0,11,4,8],'#fff',2)}
  c.restore()
 }
 function candy(k,x,y,s){
  if(k===6)return ice(x,y,s);
  if(k===7)return stamp(2,x,y,s);
  const [a,b,w,h]=glass.coords[k],[u,v]=glass.sizes[k],f=s/60;
  c.drawImage(art.pets,a/2,b/2,w/2,h/2,x-u*f/2,y-v*f/2,u*f,v*f)
 }
 function coin(x,y,r,theme=0){
  const fill=[['#936eff','#5030aa','#331e79','#684ed9'],['#50eeff','#1673c3','#2546aa','#5182f4'],['#fff6a5','#ffc43d','#ef6d22','#ffb745']][theme];
  oval(x,y+4,r+1,r+1,'#0b0736b9');
  oval(x,y,r,r,gradient(y-r,2*r,'#fff6c7','#fdc077','#76408a','#c78071'),'#281346',2.5);
  oval(x,y,r-3.4,r-3.4,gradient(y-r,2*r,...fill),'#5a308d',1.4);
  c.beginPath();c.ellipse(x,y,r-6,r-6,0,-2.64,-.88);path(null,'#ffffff91',2.2)
 }
 function crystal(x,y,s,cl='#a2fdff'){
  c.save();c.translate(x,y);c.scale(s,s);
  line([0,-10,8,0,0,10,-8,0],'#482474',2,'#478af0');
  line([0,-9,6,0,0,2,-6,0],null,0,cl);
  line([-6,0,0,2,0,9],null,0,'#a788ff');c.restore()
 }
 function jewelFrame(x,y,w,h,r){
  box(x-1,y+5,w+2,h+2,r+2,'#090830d9','#080724',3);
  box(x,y,w,h,r,gradient(y,h,'#fff4bb','#ffa967','#b85e89','#ffe38a','#ba6d52'),'#522278',2);
  box(x+3,y+3,w-6,h-6,r-3,gradient(y,h,'#987afa','#51328c','#58328c','#7250cc'),'#83385a',1.3);
  box(x+9,y+9,w-18,h-18,r-9,gradient(y,h,'#171343','#242053','#120e37'),'#342164',3);
  box(x+10,y+10,w-20,h-20,r-10,null,'#c4a0ff61',1.8)
 }
 // The faint stars are cached. Only the open strips of sky get a live layer.
 const calmer=window.matchMedia('(prefers-reduced-motion: reduce)');
 const distant=[];
 const skyStars=[[25,18,4],[69,101,5],[452,24,3],[520,101,4],[11,457,3],[530,561,3],[92,753,4],[436,788,3],[41,842,5],[475,899,5],[71,931,3],[509,802,3]];
 function sky(){
  let seed=26023;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.fillStyle=gradient(0,960,'#0b1233','#1c2056','#20184b','#121b48','#192358');c.fillRect(0,0,540,960);
  halo(53,180,226,'#394baf5e');halo(450,50,212,'#764fbd55');
  halo(286,770,216,'#5349a035');halo(572,958,256,'#8e62da95');halo(-26,930,249,'#208baf9b');
  for(let j=0;j<2;j++){
   c.save();
   if(j){c.translate(540,0);c.scale(-1,1)}
   for(let i=0;i<28;i++){
    const d=i*1.8;
    c.beginPath();c.moveTo(-25,793+d);c.bezierCurveTo(89,951+d,199,865+d,325,1009+d);
    c.strokeStyle=j?'#ac9aff05':'#8ce3ff05';c.lineWidth=2+d*.55;c.stroke()
   }
   c.restore()
  }
  for(let j=0;j<550;j++){
   const x=rnd()*540,y=rnd()*960,r=.45+rnd()**3*1.05;
   if(y>225&&y<735&&x>12&&x<528)continue;
   if(y>754&&y<940&&x>85&&x<455)continue;
   c.globalAlpha=.21+rnd()*.58;
   if((y>749&&(x<79||x>461))||(y<24&&(x<133||x>402))||(y>242&&y<716&&(x<11||x>529))){
    distant.push([x,y,r,c.globalAlpha,j]);c.globalAlpha*=.27
   }
   if(r>1.1)halo(x,y,r*5,'#84caff99');
   oval(x,y,r,r,j%3?'#d2deff':'#acbfff')
  }
  c.globalAlpha=1;
  for(const [x,y,s] of skyStars)halo(x,y,s*2.7,'#94c4ff45')
  // A fine trail follows the two wisps at the edge, away from the playfield.
  for(let j=0;j<95;j++){
   const dx=rnd()*140, x=j%2?dx:540-dx;
   const y=834+dx*.75+52*(rnd()+rnd()-1),r=.43+rnd()**4*.78;
   if(dx>81&&y<949)continue;
   oval(x,y,r,r,j%3?'#b7ddff70':'#f9faff9c')
  }
 }
 function nightAir(u){
  const t=calmer.matches?0:time;
  const ease=calmer.matches?0:min(1,max(0,(u.quiet-.4)/1.8));
  c.save();
  // The light just grazes the corners. The playing surface has no camera motion.
  c.globalCompositeOperation='lighter';
  for(const side of [-1,1]){
   const phase=t*.69+side*1.1,wave=.5+.5*sin(phase);
   c.save();
   c.translate(270+side*(247+18*cos(phase*.63)),901+11*sin(phase));
   c.rotate(-side*.51);c.scale(1.16+.07*wave,.54+wave*.085);
   c.globalAlpha=.14+(.22+.38*ease)*wave;
   halo(0,0,173,side>0?'#9971ff52':'#30cafc48');
   c.restore()
  }
  for(const [x,y,r,opacity,n] of distant){
   const b=.5+.5*sin(t*(.84+(n%11)*.09)+n*1.78);
   c.globalAlpha=opacity*(.15+.76*b*b);
   const size=r*(.82+.31*b);
   oval(x,y,size,size,'#bee8ff')
  }
  for(const [x,y,r] of skyStars){
   const q=.5+.5*cos(t*(1.02+x%7*.095)+x*.49);
   const peak=q*q*q;
   c.globalAlpha=.26+.45*q;
   halo(x,y,r*(1.6+1.52*peak),'#89bdff60');
   c.globalAlpha=.33+.57*q;
   glint(x,y,r*(.68+.57*peak),'#cfe7ff',sin(t*.45+x)*.09)
  }
  // A very short arc every 14–18 seconds of contemplation. The reset on
  // interaction also keeps it away from swaps, power-ups and the demo.
  if(ease&&!u.busy&&!u.auto&&!u.end&&u.tool<0&&u.sel<0){
   const t0=(u.quiet-5.75)%32;
   if(u.quiet>=5.75&&(t0<1.38||(t0>14&&t0<15.38))){
    const flip=(t0>14)!==(u.turns%2===1);
    const p=(t0>14?t0-14:t0)/1.38;
    c.save();if(flip){c.translate(540,0);c.scale(-1,1)}
    const x=108-112*p,y=748+63*p;
    c.globalAlpha=.76*sin(p*PI)**1.4;
    const g=c.createLinearGradient(x,y,x+43,y-24);
    g.addColorStop(0,'#eafaff');g.addColorStop(.36,'#96cbffa9');g.addColorStop(1,'#739fff00');
    line([x,y,x+43,y-24],g,1.35);halo(x,y,10,'#7bc5ff8c');glint(x,y,3.6,'#fff');
    c.restore()
   }
  }
  c.restore()
 }
 function scene(){
  c.lineCap=c.lineJoin='round';
  sky();
  coin(49,60,29);coin(491,60,29);
  // One continuous goal tray with three generous target wells.
  jewelFrame(132,129,384,84,38);
  for(let u=0;u<3;u++){
   const x=slots[u];
   box(x-42,153,90,42,21,gradient(153,42,'#100c34','#30215e'),'#997aea61',1.5);
   oval(x-20,176,24,20,'#0c0a2d7d');
  }
  box(254,115,140,29,14,gradient(115,29,'#b273ff','#703dc9','#5233ac'),'#edbaff',2);
  word('Collect',324,129,23,'#fff7ff','#432265',3);
  for(const i of [-1,1])glint(324+59*i,129,6,'#ffec86');
  coin(76,167,53,1);
  word('Moves',76,144,21,'#beffff','#213773',3);
  jewelFrame(18,228,504,504,31);
  for(const i of ids){
   const x=xAt(i),y=yAt(i),alt=i%2;
   box(x-33.55,y-33.55,67.1,67.1,12,gradient(y-33,67,...(alt?['#1b1841','#27214d']:['#241e50','#2c2758'])),alt?'#1b1842':'#322b5d',1);
   oval(x,y+20,24,9,'#0a072885');
  }
  for(const x of [28,512])for(const y of [238,722]){
   const dx=x===28?1:-1,dy=y===238?1:-1;
   c.save();c.translate(x,y);c.scale(dx,dy);
   for(let j=0;j<2;j++){
    c.save();if(j)c.transform(0,1,1,0,0,0);
    c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(6,-14,38,-8);c.quadraticCurveTo(13,-8,3,8);path('#ffe28a','#ae6780',1);
    c.restore()
   }
   c.restore();crystal(x+dx*2,y+dy*2,1.25)
  }
  for(const y of [231,729]){
   line([217,y,261,y],'#fff5ba',1.8);line([279,y,323,y],'#fff5ba',1.8);
   crystal(270,y,1.05);for(const x of [251,289])crystal(x,y,.55,'#fff5c2')
  }
 }
 scene();
 c=canvas.getContext('2d');c.scale(D,D);c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';
 let particles=[],flights=[],pings=[],bumps=[0,0,0],words=[],rays=[],sparks=[],shake=0;
 function flecks(x,y,color,n,big=false){
  for(let k=0;k<n;k++){
   const a=random()*TAU,v=(big?160:80)+random()*155,d=.26+random()*.38;
   particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-48,s:2+random()*5,t:0,d,color,k:k%4})
  }
 }
 function burst(f){
  const {clear,gathered,cracked,blasts,depth,birth,before}=f;
  for(const i of clear){
   const x=xAt(i),y=yAt(i),clr=tint[kind(before.cells[i])];
   flecks(x,y,clr,8);pings.push({x,y,clr,t:0,d:.29})
  }
  for(const i of cracked)flecks(xAt(i),yAt(i),'#9ffcff',7);
  let count=0;
  for(const {i,k,slot} of gathered){
   flights.push({x:xAt(i),y:yAt(i),X:slots[slot]-20,Y:173,k,slot,t:-.024*(count++%6),d:.4+random()*.15})
  }
  for(const b of blasts){
   rays.push({...b,x:xAt(b.i),y:yAt(b.i),t:0,d:.39});
   flecks(xAt(b.i),yAt(b.i),'#ffe890',22,true);
   shake=max(shake,b.t>=3?4:2.6)
  }
  if(depth>1||blasts.length||birth.length||clear.length>=6){
   // Keep the local score close to the burst, with just one label on the board.
   const avg=fn=>clear.reduce((s,i)=>s+fn(i),0)/clear.length;
   words.length=0;
   const msg=depth>1?'+'+(f.after.score-before.score):blasts.length?'Sweet!':birth.length?'Power up!':'Lovely!';
   words.push({msg,t:0,d:depth>1?.47:.56,x:depth>1?max(90,min(450,avg(xAt))):270,y:max(298,avg(yAt)-13),chain:depth})
  }
 }
 function celebrate(){
  for(let i=0;i<130;i++){
   particles.push({x:270+(random()-.5)*435,y:350+random()*80,vx:(random()-.5)*430,vy:-110-random()*540,s:3+random()*5,t:-random()*.32,d:1.9+random()*.75,color:tint[i%6],k:i%4})
  }
 }
 function effects(dt){
  for(const list of [particles,flights,pings,words,rays,sparks]){
   for(let j=list.length-1;j>=0;j--){
    const p=list[j];p.t+=dt;
    if(p.t>=p.d){
     if(list===flights){
      bumps[p.slot]=1;sparks.push({x:p.X,y:p.Y,t:0,d:.22});
      JellySound.play('collect',p.slot+1)
     }
     list.splice(j,1)
    }
   }
  }
  for(let k=0;k<3;k++)bumps[k]=max(0,bumps[k]-dt*4.5);
  shake*=Math.exp(-dt*10)
 }
 function stuff(){
  c.save();c.globalCompositeOperation='lighter';
  for(const r of rays){
   const t=r.t/r.d,l=min(1,t*4);
   c.globalAlpha=(1-t)**1.6;
   if(r.t===3){halo(r.x,r.y,l*144,'#ffe493de');oval(r.x,r.y,113*l,113*l,null,'#ffbd57',6*(1-t))}
   else if(r.t===4){
    for(let i of r.targets){
     line([r.x,r.y,r.x+(xAt(i)-r.x)*l,r.y+(yAt(i)-r.y)*l],tint[i%5],4)
    }
   }else for(const axis of r.t===5?[1,2]:[r.t]){
    const a=axis===1?[r.x-(r.x-27)*l,r.y,r.x+(513-r.x)*l,r.y]:[r.x,r.y-(r.y-237)*l,r.x,r.y+(724-r.y)*l];
    line(a,'#e9883988',46*(1-t));line(a,'#ffc051cc',21*(1-t));line(a,'#ffffe9',7*(1-t))
   }
  }
  for(const v of pings){
   const t=v.t/v.d;c.globalAlpha=(1-t)*.9;const r=14+t*30;oval(v.x,v.y,r,r,null,v.clr,4-3*t);halo(v.x,v.y,40*(1-t),v.clr)
  }
  for(const v of sparks){
   c.globalAlpha=1-v.t/v.d;glint(v.x,v.y,26,'#fff')
  }
  c.restore();
  for(const v of flights){
   if(v.t<0)continue;
   const t=v.t/v.d,q=t*t*(3-2*t),x=v.x+(v.X-v.x)*q+sin(PI*t)*(v.x<v.X?-49:49),y=v.y+(v.Y-v.y)*q-60*sin(t*PI);
   halo(x,y,32,tint[v.k]+'b2');candy(v.k,x,y,26+sin(PI*t)*9);glint(x+9,y+11,5)
  }
  for(const v of words){
   const t=v.t/v.d;
   c.save();c.globalAlpha=min(1,3*(1-t));c.translate(v.x,v.y-(calmer.matches?0:39*t));c.rotate(-.065);
   const k=calmer.matches?1:min(1,t*9)+.15*sin(min(1,t*4)*PI);c.scale(k,k);
   const z=v.chain>=2?31:36;
   word(v.msg,0,3,z,'#844887','#331855',8);word(v.msg,0,0,z,gradient(-15,32,'#fff','#fff8a9','#ffbd38'),'#823b87',4);
   c.restore()
  }
 }
 function glitter(){
  c.save();
  for(const v of particles){
   if(v.t<0)continue;
   const q=1-v.t/v.d,x=v.x+v.vx*v.t,y=v.y+v.vy*v.t+356*v.t*v.t;
   c.globalAlpha=min(1,q*2.4);
   const s=v.s*(.45+.55*q);
   if(!v.k)glint(x,y,s*1.65,'#fff8d6',v.t*7);
   else if(v.k===1){oval(x,y,s,s,v.color,'#fff7',1);oval(x-s*.3,y-s*.4,s*.32,s*.21,'white')}
   else glint(x,y,s*1.5,v.color,v.t*10)
  }
  c.restore()
 }

 function special(type,x,y,w){
  const pulse=sin(time*5);
  c.save();c.translate(x,y);
  if(type===3){
   oval(0,0,31+pulse*1.3,31+pulse*1.3,null,'#ffb5ea',2);
   for(let j=0;j<6;j++){const a=j*PI/3+time;glint(31*cos(a),31*sin(a),6,'#fff3a0',time)}
   glint(0,22,12,'#ffdb48')
  }else if(type===4){
   glint(15,-16,8+pulse*3);glint(-21,13,6)
  }else{
   c.rotate(type===2?PI/2:0);
   for(let j=0;j<2;j++){
    c.rotate(PI);
    c.beginPath();c.moveTo(-21,-21);c.quadraticCurveTo(-36,0,-21,21);path(null,'#fff5b0',2.5);
    c.translate(-28-pulse*2,0);line([-9,0,2,-9,2,9],'#8a4010',2,'#ffda39');line([-6,0,0,-5,0,5],null,0,'white');c.translate(28+pulse*2,0)
   }
  }
  c.restore()
 }
 function highlight(i,color,strength=1){
  const x=xAt(i),y=yAt(i);
  c.save();c.globalAlpha=strength;
  box(x-32,y-32,64,64,15,color+'1f',color,3);
  glint(x+26,y-27,8+3*cos(time*5),'#fff5b8');c.restore()
 }
 // Eye positions in the atlas. Only one unfrozen, non-hint jelly at a time.
 const faces=[
  [212,348,358,17,21,'#f68ca4','#702536'],
  [667,859,325,18,22,'#68adf2','#172c45'],
  [1180,1326,368,17,22,'#ffd039','#64351e'],
  [132,395,711,20,23,'#a7d965','#253614'],
  [684,838,768,17,21,'#cc8dea','#4b2153'],
  [1180,1330,780,17,21,'#ff9641','#50241d']
 ];
 function curious(u){
  if(calmer.matches||u.busy||u.end||u.auto||u.sel>=0||u.tool>=0||u.hint)return null;
  const elapsed=u.quiet-(u.turns===0?4.1:u.best[0]===u.best[1]?3.36:1.94);
  if(elapsed<0||elapsed%8.4>1.06)return null;
  const beat=Math.floor(elapsed/8.4),t=(elapsed%8.4)/1.06;
  const safe=ids.filter(i=>!u.s.ice[i]&&!fx(u.s.cells[i])&&!u.best.includes(i));
  if(!safe.length)return null;
  const i=safe[(beat*17+u.turns*11+u.level*7+2)%safe.length];
  const lid=min(1,max(0,(t-.25)/.095),max(0,(.532-t)/.15));
  const arc=sin(t*PI)**2;
  return {i,lid,arc,dir:col(i)>3?-1:1}
 }
 function blink(k,x,y,w,h,rot,z){
  const [a,b,u,v]=glass.coords[k],[left,right,cy,rx,ry,skin,ink]=faces[k];
  c.save();c.translate(x,y);c.rotate(rot);
  const r=(rx+6)*w/u,s=(ry+6)*h/v;
  for(const center of [left,right]){
   c.save();c.translate((center-a)*w/u-w*.5,(cy-b)*h/v-h*.5);
   c.beginPath();c.ellipse(0,0,r,s,0,0,TAU);c.clip();
   const gap=s*(1-z);
   c.fillStyle=skin;c.fillRect(-r,-s,2*r,s-gap);c.fillRect(-r,gap,2*r,s-gap);
   if(z>.45){
    c.globalAlpha=min(1,(z-.45)*2.2);c.beginPath();c.moveTo(-r*.74,.28);
    c.quadraticCurveTo(0,-1.6,r*.74,.28);path(null,ink,1.6)
   }
   c.restore()
  }
  c.restore()
 }
 function pieces(u){
  const {s,f,p,drag,sel}=u,ty=f&&f.type,fall=ty==='fall',now=fall||ty==='mix'?f.after:s;
  const visitor=curious(u);
  const shx=shake*sin(time*68),shy=shake*cos(time*79);
  const hint=!f&&u.hint&&!u.end&&sel<0&&u.tool<0,marks=[],q=p*p*(3-2*p),single=u.best[0]===u.best[1];
  const drawOne=i=>{
   const tile=now.cells[i];if(tile<0)return;
   const k=kind(tile),power=fx(tile);
   let x=xAt(i),y=yAt(i),sx=1,sy=1,rot=0,op=1,tilt=0;
   if(ty==='swap'||ty==='bad'){
    if(i===f.a||i===f.b){
     const j=i===f.a?f.b:f.a,t=ty==='bad'?sin(p*PI)*.84:q;
     x+=(xAt(j)-x)*t;y+=(yAt(j)-y)*t;
     const z=sin(t*PI)*(i===f.a?1:-1);
     sx+=z*.13;sy+=z*.15;rot=z*.25;tilt=z;
    }
   }else if(ty==='pop'&&f.clear.includes(i)){
    const b=f.birth.find(e=>e.from.includes(i));
    if(b){x+=(xAt(b.i)-x)*q;y+=(yAt(b.i)-y)*q}
    const t=min(1,p*1.15);
    sx=sy=1+.19*sin(PI*min(1,t*2))-pow(t,2.6);
    rot=(i%2?1:-1)*t*.23;op=1-t**3
   }else if(fall){
    const m=f.falls.find(o=>o.i===i);
    if(m){
     const t=min(1,max(0,p*1.1-.04*(col(i)%3))),l=min(1,t/.78),j=max(0,(t-.78)/.22);
     const z=sin(j*PI);
     y-=68*(i-m.from)/7*(1-l*l);y+=3*z;
     sx+=.12*z-.06*sin(l*PI);sy+=.12*sin(l*PI)-.14*z;tilt=l-1
    }
   }else if(ty==='mix'){
    const j=f.order[i];
    x=xAt(j)+(x-xAt(j))*q;y=yAt(j)+(y-yAt(j))*q;
    rot=sin(PI*p)*(i%2?1.1:-1.1);sx=sy=1-.41*sin(PI*p)
   }
   if(!f){
    const wave=calmer.matches?0:sin(time*1.76+i*1.82);
    sy+=.005*wave;sx-=.003*wave;y-=.18*wave;
    if( visitor && visitor.i===i ){
     y-=visitor.arc*1.38;rot+=visitor.arc*visitor.dir*.068;
     sy+=.012*visitor.arc;sx-=.012*visitor.arc
    }
    if(hint&&(i===u.best[0]||i===u.best[1])){
     const z=sin(time*5)*.5+.5;
     if(i===u.best[0]){sx=sy=1+.08*z;y-=2*z}
    }
    if(i===sel||i===u.pending){
     sx=sy=1.09;rot=.055*sin(time*6);y-=3;
     if(drag&&drag.i===i){x+=drag.dx;y+=drag.dy;tilt=drag.dx*.047}
    }
   }
   x+=shx;y+=shy;
   if(k===7){marks.push([4,x,y,60*sx,op]);return}
   const [w,h]=glass.sizes[k],r=power?.89:1;
   glass.add(k,x,y,w*r*sx,h*r*sy,rot,op,i*.73,tilt);
   if(visitor&&visitor.i===i&&visitor.lid>0)blink(k,x,y,w*sx,h*sy,rot,visitor.lid);
   if(power&&op>.7)marks.push([power,x,y,54,op]);
  };
  const last=!f?sel:-1;
  for(const i of ids)if(i!==last)drawOne(i);
  if(last!==-1)drawOne(last);
  glass.flush(time);
  for(const [t,x,y,w,op] of marks){
   c.save();c.globalAlpha=op;
   if(t===4)stamp(2,x,y,w,.1*sin(time*3));special(t,x,y,w);c.restore()
  }
  for(const i of ids){
   const n=now.ice[i];if(!n||ty==='pop'&&f.cracked.includes(i))continue;
   const x=xAt(i),y=yAt(i);
   box(x-31,y-31,62,62,12,n===2?'#8adfff66':'#77eaff33','#bdfcff',3);
   line([x-28,y+20,x-28,y-23,x-21,y-29,x+19,y-29,x-13,y-16],null,1,'#ebffff86');
   line([x-17,y+29,x+26,y+12,x+25,y+25],null,1,'#188fe584');
   if(n===2)box(x-26,y-26,52,52,10,null,'#d4ffffb0',2);
   ice(x+21,y+20,n===2?27:21)
  }
  if(u.tool>=0)targetPreview(u);
  if(sel>=0)highlight(sel,'#fff490');
  if(u.pending>=0&&u.pending!==sel)highlight(u.pending,'#8bfffc');
  if(ty==='tool'){
   c.save();c.translate(xAt(f.a),yAt(f.a));
   if(f.tool===0)stamp(0,25,12-pow(1-p,2)*95,91,-.9+1.4*p);
   else stamp(3,0,75*(1-q),76,-.8);
   c.restore()
  }
  if(hint){
   const [a,b]=u.best;
   const x=xAt(a),y=yAt(a),dx=xAt(b)-x,dy=yAt(b)-y,z=(sin(time*4)+1)/2;
   highlight(a,'#fff7a0',.69+.31*z);
   if(!single){
    highlight(b,'#ffef93',.55+.39*z);
    c.save();c.translate(x+dx*.5,y+dy*.5);c.rotate(Math.atan2(dy,dx));
    c.translate(-2+5*z,0);line([-9,-5,0,-5,0,-11,12,0,0,11,0,5,-9,5],'#884420',2.7,'#fffbea');c.restore()
   }
   if(u.turns===0||u.auto||single){
    let t=(time*0.76)%1,l=min(1,max(0,(t-.14)/.55));l=l*l*(3-2*l);
    const aX=x+dx*l+4,aY=y+dy*l+5+(single?4*cos(t*TAU):0);
    c.save();c.globalAlpha=min(1,t*8,(1-t)*7);c.translate(aX,aY);c.rotate(-.32);
    if(t<.4)oval(0,0,7+t*43,7+t*43,null,'#fffac9',2);
    c.beginPath();c.moveTo(-6,20);c.lineTo(-6,0);c.bezierCurveTo(-6,-9,6,-9,6,0);c.lineTo(6,12);
    c.quadraticCurveTo(14,7,16,16);c.quadraticCurveTo(24,12,25,20);c.quadraticCurveTo(35,17,35,27);
    c.lineTo(34,40);c.quadraticCurveTo(34,50,27,54);c.lineTo(4,54);c.quadraticCurveTo(-7,49,-18,29);
    c.quadraticCurveTo(-23,18,-14,20);c.lineTo(-6,26);c.closePath();path(gradient(0,55,'white','#fffde8','#f8b88b'),'#5b3364',3);
    box(1,49,31,11,5,'#7de6ff','#4a2877',3);c.restore()
   }
  }
 }
 const comboPalettes=[
  ['#c9ffff','#42ffeb','#16afef','#144cac'],
  ['#fffce2','#ffed59','#ff902b','#ac3d30'],
  ['#fff5dc','#ffa8e6','#ff488b','#9e1b71'],
  ['#feffca','#aeff49','#25dd98','#08759b']
 ];
 function comboHeading(u){
  const t=u.comboAge,depth=u.combo,colors=comboPalettes[min(3,depth-2)];
  const release=min(1,max(0,(t-.94)/.19));
  const pulse=calmer.matches?0:sin(PI*min(1,t/.22));
  const stretch=1+.075*pulse,amount=depth+'x';
  c.save();c.translate(270,61);
  if(release>0){
   c.globalAlpha=release;
   c.drawImage(art.magic,0,0,art.magic.width,art.magic.height*464/887,-185,-50,370,97)
  }
  c.globalAlpha=1-release;
  c.scale(stretch*(depth>9?.88:1),stretch);
  c.save();c.scale(1.5,.57);halo(0,0,130,colors[2]+'88');c.restore();
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   for(let j=-1;j<=1;j++){
    const length=159-12*abs(j)+9*pulse,y=j*13;
    line([120,y-5,length+9,y+j*7,119,y+5],null,0,j===0?colors[1]:colors[2])
   }
   const p=calmer.matches?.45:min(1,t/.41);
   glint(135+24*p,-26-p*9,8+4*(1-p),'#fff8c2',p*.65);
   glint(130+12*p,29+4*p,5,'#ffffff',p);
   c.restore()
  }
  c.transform(1,-.035,-.115,1,0,0);
  function type(text,x,y,z,top,middle,bottom,shade){
   word(text,x,y+5,z,'#321152','#250e53',15);
   word(text,x,y+3,z,shade,shade,9);
   word(text,x,y,z,gradient(y-z*.36,z*.71,top,middle,bottom),'#fff8d2',2.6)
  }
  c.save();c.translate(-95,0);c.scale(1+pulse*.09,1+pulse*.13);
  type(amount,0,0,67,...colors);c.restore();
  type('COMBO!',48,0,46,'#fffef5','#fff586','#ffa429','#a5403d');
  c.restore()
 }
 function header(u){
  const s=u.s;
  if(u.comboVisible)comboHeading(u);
  else c.drawImage(art.magic,0,0,art.magic.width,art.magic.height*464/887,85,11,370,97);
  word('LV',49,49,14,'#d6efff','#331757',2);word(u.level,49,69,26,'#fff');
  line([474,55,480,55,490,47,490,73,480,66,474,66],null,1,'#fff7ea');
  if(!u.sound){line([495,55,505,65],'#ffc8ab',4);line([495,65,505,55],'#ffc8ab',4)}
  else for(let r of [8,14]){c.beginPath();c.arc(489,60,r,-.84,.84);path(null,'#fffde8',3)}
  word(s.moves,76,181,43,s.moves<=4?'#ffac97':'#fffdec','#19317d',5);
  s.goals.forEach(([k,v],j)=>{
   const x=slots[j],a=1+.2*bumps[j];
   candy(k,x-20,172,51*a);
   if(v>0)word(v,x+24,174,29*a,'#fff4df','#161133',4);
   else{line([x+11,174,x+21,184,x+38,163],'#172036',11);line([x+11,174,x+21,184,x+38,163],'#8fff8e',7)}
  });
 }
 const boost=[
  ['Smash','#ff519a','#ffe5ed','#502153','#bf205d'],
  ['Shuffle','#23efd5','#c4ffff','#074a62','#0ba39c'],
  ['Blast','#ffac33','#fff6b6','#61234a','#ce4925']
 ];
 // The preview always uses the exact cell under the pointer. It never
 // removes tiles or consumes a charge until the pointer is released.
 function targetPreview(u){
  const t=u.tool,i=u.aim,[,hue,light]=boost[t],pulse=.5+.5*sin((time-u.armedAt)*4.1);
  c.save();
  box(22,232,496,496,27,null,hue+'73',8);
  box(22,232,496,496,27,null,light,2.5);
  if(t===1){
   box(31,241,478,478,19,'#0c0d364e');
   oval(270,480,62,62,'#071335e8',hue,4);
   c.translate(270,480);c.rotate(-.18+.36*pulse);
   c.drawImage(buttons[1],-64,-64,128,128);c.restore();return
  }
  if(i<0){c.restore();return}
  const x=xAt(i),y=yAt(i);
  c.beginPath();c.rect(31,241,478,478);
  if(t===2){
   // A single cross-shaped hole leaves precisely 13 cells undimmed.
   c.moveTo(31,y-34);c.lineTo(x-34,y-34);c.lineTo(x-34,241);c.lineTo(x+34,241);
   c.lineTo(x+34,y-34);c.lineTo(509,y-34);c.lineTo(509,y+34);c.lineTo(x+34,y+34);
   c.lineTo(x+34,719);c.lineTo(x-34,719);c.lineTo(x-34,y+34);c.lineTo(31,y+34);c.closePath()
  }else c.rect(x-34,y-34,68,68);
  c.fillStyle=u.aiming?'#05092286':'#05092259';c.fill('evenodd');
  if(t===2){
   for(const j of ids)if(j!==i&&(row(j)===row(i)||col(j)===col(i))){
    const X=xAt(j),Y=yAt(j);
    box(X-32,Y-32,64,64,12,'#ffaf3420','#ffcb67ce',2.3)
   }
  }
  box(x-33,y-33,66,66,14,hue+'65','#201343',6);
  box(x-33,y-33,66,66,14,null,light,3.2+pulse);
  const r=40+1.8*pulse;
  for(let v=0;v<4;v++){
   c.save();c.translate(x,y);c.rotate(v*PI*.5);
   line([-7,-r-5,7,-r-5,0,-r+3],'#361340',2,light);c.restore()
  }
  if(!u.aiming){
   oval(x,y,31,31,'#0d12358a');
   c.drawImage(buttons[t],x-38,y-39-3*pulse,76,76)
  }
  c.restore()
 }
 function toolBanner(u){
  const t=u.tool,[,hue,light,dim]=boost[t];
  const label=t===1?'Tap to shuffle':u.aiming&&u.aim<0?'Release to cancel':
    (u.aiming?'Release to ':'Tap a tile to ')+(t===2?'launch':'smash');
  const offset=4*(1-min(1,(time-u.armedAt)*7));
  c.save();c.translate(0,offset);
  box(44,744,393,53,23,'#0a092d');
  box(44,742,393,51,23,gradient(742,51,dim,'#171337',dim),hue,2.8);
  c.drawImage(buttons[t],56,738,57,57);
  word(label,262,767,26,'#fffcee','#120b37',4);
  if(t===1)line([386,766,394,775,410,757],light,5);
  oval(477,768,24,24,'#180f35',light,2.5);
  line([469,760,485,776],light,4.6);line([485,760,469,776],light,4.6);
  c.restore()
 }
 // White silhouette edge and a contact shadow, cached at screen resolution.
 function toolArt(j){
  const tmp=document.createElement('canvas'),prev=c;
  tmp.width=tmp.height=112*D;
  c=tmp.getContext('2d');c.scale(D,D);c.translate(56,56);
  const id=[0,1,3][j],s=[80,74,82][j];
  for(let i=0;i<12;i++)stamp(id,1.55*cos(TAU*i/12),1.55*sin(TAU*i/12),s);
  c.globalCompositeOperation='source-in';
  c.fillStyle=boost[j][2];c.fillRect(-56,-56,112,112);
  c.globalCompositeOperation='source-over';
  stamp(id,0,0,s);c=prev;
  return tmp
 }
 const buttons=[0,1,2].map(toolArt);
 function footer(u){
  const special=u.hint&&u.best[0]===u.best[1],idle=u.turns===0&&!u.busy;
  const msg=u.notice|| (u.tool===0?'Tap a jelly to smash it':u.tool===2?'Tap to blast a cross':idle?'Swipe to match 3':special?'Tap the glowing jelly!':u.level>1&&u.turns<3?'Match beside ice to break it':u.hint?'Try this match':'Score   '+u.s.score);
  if(u.tool>=0)toolBanner(u);
  else if(u.comboVisible){
   const color=comboPalettes[min(3,u.combo-2)];
   const lift=calmer.matches?0:sin(PI*min(1,u.comboAge/.26));
   word('+'+u.turnAward+' PTS',270,770-2*lift,32+lift*3,color[1],'#161139',6);
   const w=c.measureText('+'+u.turnAward+' PTS').width/2+18;
   for(const side of [-1,1]){
    glint(270+side*w,770,7+lift*3,color[1]);
    line([270+side*(w+14),770,270+side*(w+40+lift*12),770],color[2],2.1)
   }
  }
  else{
   word(msg,270,771,27,'#fff8db','#141139',5);
   const r=min(226,c.measureText(msg).width*.5+24);
   for(const j of [-1,1])glint(270+r*j,771,7+sin(time*4+j)*2,'#ffda77')
  }
  tools.forEach((x,j)=>{
   const active=j===u.tool,ready=u.s.tools[j]>0;
   const [name,hue,light,dim,rim]=boost[j];
   c.save();c.translate(x,active?850:852);
   if(!active&&u.tool>=0)c.globalAlpha=.52;
   if(ready)halo(0,1,66,hue+(active?'cc':'54'));
   if(active){
    oval(0,0,52+sin(time*5)*1.2,52+sin(time*5)*1.2,hue+'66','#fff6ae',4.2)
   }
   oval(0,4,46,46,ready?rim:'#302f5f','#0e0c31',3);
   oval(0,0,46,46,ready?gradient(-46,92,light,hue,rim,hue):'#55567d','#171032',1.5);
   oval(0,0,42,42,gradient(-42,84,ready?dim:'#393957','#141132',ready?dim:'#272344'),'#171135',1.5);
   c.save();c.translate(-2,-2);
   if(!ready)c.globalAlpha=.34;
   const mix=u.f&&u.f.type==='mix'&&j===1;
   c.rotate(mix?u.p*TAU:active?sin(time*5)*.115:0);
   const r=active?62:56;c.drawImage(buttons[j],-r,-r,r*2,r*2);c.restore();
   oval(35,32,16,16,ready?'#171638':'#323054','#14102c',4.2);
   oval(35,32,15,15,null,ready?hue:'#75769f',2.6);
   word(u.s.tools[j],35,32,22,ready?'#ffffff':'#abaec8',null);
   if(active){
    oval(-35,-31,15,15,'#25be81','#fffcdc',2.5);
    line([-42,-31,-37,-25,-28,-37],'white',3.5);
    box(-48,61,96,28,14,'#fff3a5','#241037',2);
    word(j===1?'Confirm':'Ready',0,75,21,'#311747',null)
   }else word(ready?name:'Used',0,72,22,ready?light:'#989ac1','#101036',3.5);
   c.restore()
  })
 }
 function result(u){
  const win=u.end==='win',t=min(1,u.elapsed/.32);
  c.save();c.globalAlpha=t;c.fillStyle='#080524a8';c.fillRect(0,0,540,960);c.translate(270,486);
  const a=.79+.21*t+.09*sin(PI*t);c.scale(a,a);
  jewelFrame(-201,-173,402,345,42);
  halo(0,-176,110,win?'#f8bb3fa6':'#7273ffba');
  for(let j=-1;j<2;j++){
   c.save();c.translate(j*92,-185+abs(j)*26);c.rotate(j*.24);candy(win?[1,0,2][j+1]:[3,4,5][j+1],0,0,j?77:117);c.restore()
  }
  const end=u.level===3;
  word(win?(end?'Grove saved!':'Level clear!'):'Out of moves',0,-79,46,gradient(-102,46,'#fffbd7','#ffe679','#ffad32'),'#733167',6);
  word('Score   '+u.s.score,0,-20,32,'#fff','#301864',4);
  word('Best chain   '+u.chain+'x',0,18,22,'#9deaff','#211040',2);
  box(-145,58,290,71,33,'#274057','#140d40',3);
  box(-145,53,290,69,33,gradient(53,69,'#deff97','#8de747','#1db682'),'#fff2aa',3);
  word(win&&!end?'Next level':win?'Play again':'Try again',0,86,34,'#fff','#1e7b4a',5);
  if(win)word('Replay level',0,146,19,'#f1e9ff','#301750',3);
  c.restore()
 }
 function paint(u,dt){
  time=u.clock;effects(dt);
  c.clearRect(0,0,540,960);
  nightAir(u);header(u);pieces(u);footer(u);stuff();
  if(u.end)result(u);
  glitter()
 }
 function clean(){particles=[];flights=[];words=[];pings=[];rays=[];sparks=[];bumps=[0,0,0];shake=0}
 return {paint,burst,celebrate,clean}
};

