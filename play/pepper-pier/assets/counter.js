// Pepper Pier. Each recipe and workstation has its own local origin.
(() => {
 'use strict';
 const pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const cream='#fff3cc', white='#fffcf2', deep='#273458', brass='#ffb728', red='#ea3831',
  blue='#0598ab', aqua='#27e0bd', oak='#cd6b39', jade='#12ac75', orange='#ff8911';
 const lit=c=>{const a=parseInt(c.slice(1),16);return [2+(a>>16)/255,((a>>8)&255)/255,(a&255)/255]};
 const fire=lit('#ff7920'),heart=lit('#ffec56'),plasma=lit('#d03812');
 function base(m,color,light,trim){
  m.bevel(0,.11,.06,3.49,.22,2.92,.19,deep);
  m.bevel(0,.51,.05,3.63,.77,3,.24,color);
  m.bevel(0,.24,.05,3.65,.11,3.02,.24,trim);
  m.bevel(0,.82,.055,3.76,.15,3.1,.22,light);
  m.bevel(0,.942,.06,3.84,.136,3.2,.21,white);
  for(const s of [-1,1]){
   for(let j=0;j<2;j++)m.box(s*(1.38-.38*j),.545,1.556,.18,.44,.03,light);
   m.box(s*1.25,1.022,1,.06,.022,1.08,trim);
  }
 }
 function leaf(m,x,y,z,scale,angle){
  m.ball(x,y,z,.27*scale,.06*scale,.13*scale,'#22963e',0,angle);
  m.ball(x+.032*scale,y+.015*scale,z+.027*scale,.21*scale,.051*scale,.101*scale,'#83ce31',0,angle)
 }
 function pie(m,k){
  m.cyl(0,.028,0,.675,.62,.056,18,white);
  m.cyl(0,.092,0,.631,.594,.083,18,'#d96812');
  m.cyl(0,.15,0,.574,.635,.06,18,'#ffb433');
  m.cyl(0,.183,0,.519,.529,.021,18,'#e7491c');
  m.cyl(0,.193,0,.481,.481,.018,16,'#ffdc59');
  for(let j=0;j<5;j++){
   const a=j*2*pi/5+k*.63,r=.338+.032*sin(6*a+k);
   m.cyl(sin(a)*r,.213,cos(a)*r,.098,.102,.027,9,'#ed3222');
   if(j===0||j===2||j===3)leaf(m,sin(a+.64)*.34,.201,cos(a+.64)*.34,.76,a+.67)
  }
  m.cyl(0,.211,0,.103,.108,.024,9,'#cf251b')
 }
 function drinks(m,k){
  m.bevel(0,.045,0,1.2,.09,.77,.133,'#125668');
  m.bevel(0,.095,0,1.18,.048,.756,.126,'#50decd');
  for(const side of [-1,1]){
   m.push(side*.274,.119,0);
   m.cyl(0,.23,0,.217,.166,.46,12,side===1?'#ff9415':'#ffb524');
   m.cyl(0,.228,0,.202,.188,.123,12,cream);
   m.cyl(0,.465,0,.224,.235,.08,12,white);
   m.cyl(0,.505,0,.173,.187,.045,12,'#ffbf18');
   m.cyl(0,.642,0,.036,.036,.27,7,red,0,0,-side*.19);
   m.beam(.025*side,.765,0,side*.14,.788,0,.066,.066,red);
   m.pop()
  }
 }
 function sliceSign(m){
  m.push(.61,2.83,-.76,-.88,.06,-.31);
  const point=[0,-.66,0],right=[.68,.38,0],left=[-.68,.38,0];
  m.tri(point,right,left,'#ce4723');
  m.tri([0,-.577,.017],[.601,.36,.017],[-.601,.36,.017],'#ffc326');
  m.box(0,.38,0,1.34,.2,.2,'#ea8130');
  m.box(0,.405,.091,1.23,.12,.06,'#ffb735');
  for(const [x,y] of [[-.258,.137],[.209,.116],[.004,-.189]])
   m.cyl(x,y,.059,.122,.122,.063,10,'#e42d1b',pi/2);
  m.pop()
 }
 function oven(m,level,t){
  base(m,'#e0342e','#ff653b',jade);
  // Back, barrel vault and inset arch use a common sloping front plane.
  const at=(r,a,step=0)=>[r*cos(a),1.015+r*sin(a),.185-.268*r*sin(a)+step];
  const rear=p=>[p[0],p[1],-1.487];
  for(let j=0;j<14;j++){
   const a=pi*j/14,b=pi*(j+1)/14;
   const u=at(1.699,a),v=at(1.699,b),c=[red,'#f55532','#ee3932'][j%3];
   m.tri(u,v,rear(v),c);m.tri(u,rear(v),rear(u),c);
   m.tri(rear(u),rear(v),[0,1.015,-1.487],'#ad3928');
   m.tri(u,v,[0,1.015,.185],'#b13826');
   m.tri(at(1.155,a,.014),at(1.155,b,.014),[0,1.015,.199],'#491525')
  }
  for(let j=0;j<9;j++){
   const a=pi*j/9+.012,b=pi*(j+1)/9-.012;
   const r=j===4?1.59:1.507,ts=at(1.119,a,.176),te=at(1.119,b,.176),bs=at(r,a,.176),be=at(r,b,.176);
   const c=j===4?'#ffb936':j%2?'#ffe5b8':'#ffdda1';
   m.tri(ts,bs,be,c);m.tri(ts,be,te,c);
   const st=at(r,a,-.018),en=at(r,b,-.018);
   m.tri(st,bs,be,'#fff4de');m.tri(st,be,en,'#fff4de');
   m.tri(ts,te,at(1.119,a),'#cc7031');m.tri(at(1.119,a),at(1.119,b),te,'#cc7031')
  }
  for(const side of [-1,1]){
   m.box(side*1.55,1.12,-.468,.41,.216,1.46,'#f55138');
   const x=1.575*side;
   m.cyl(x,1.115,1.04,.165,.149,.21,10,side>0?'#14ac63':'#c23928');
   m.cyl(x,1.264,1.04,.076,.159,.09,10,side>0?'#088d63':'#ed3c27');
   m.cyl(x,1.34,1.04,.065,.065,.094,10,cream)
  }
  m.push(-.78,0,-1.029);
  m.bevel(0,2.82,0,.59,1.04,.627,.071,'#af3928');
  m.bevel(0,3.157,0,.618,.174,.649,.062,cream);
  m.bevel(0,3.319,0,.76,.19,.755,.076,'#e94a33');
  m.box(0,3.42,0,.483,.035,.474,'#5c2929');
  m.pop();
  sliceSign(m);
  m.box(0,1.051,.258,2.08,.074,.235,plasma);
  for(let i=-2;i<=2;i++){
   const phase=t*7.46+2.2*i,h=.825-.17*Math.abs(i)+.112*sin(phase)+.052*sin(1.87*phase);
   const x=.357*i;
   m.push(x,1.062,.257,-.139,0,sin(phase*.72)*.128);
   m.ball(0,h*.241,0,.543,h*.696,.209,fire);
   m.cyl(-.029,h*.59,0,.007,.215,h*.78,6,fire,0,0,.125*sin(phase));
   m.cyl(0,h*.296,.11,.01,.154,h*.59,6,heart,0,0,.124*cos(phase));
   m.pop()
  }
 }
 // Flat-faced citrus wedges tilt toward the camera and overlap the bottle shoulders.
 function orangeSign(m,t){
  m.push(0,2.805,-.603,.794,0,0);
  m.cyl(0,0,0,.758,.758,.265,24,'#ff8511');
  m.cyl(0,.151,0,.696,.705,.064,24,'#fff5b6');
  m.cyl(0,.181,0,.082,.082,.029,9,cream);
  m.push(0,.196,0,0,.077*sin(t*1.86));
  for(let i=0;i<8;i++){
   const a=i*pi*.25+.048;
   let p=[sin(a)*.614,0,cos(a)*.614];
   for(let j=1;j<=3;j++){
    const b=a+(pi*.25-.096)*j/3,v=[sin(b)*.614,0,cos(b)*.614];
    m.tri([sin(a+.35)*.091,0,cos(a+.35)*.091],p,v,i%2?'#ffa109':'#ffba1e');p=v
   }
  }
  m.pop();
  leaf(m,.465,.08,-.692,2.2,.472);
  leaf(m,.148,.08,-.807,1.19,1.605);
  m.pop()
 }
 function soda(m,level,t){
  base(m,'#039eaa','#51e4cb','#ffc72b');
  m.bevel(0,1.239,-.634,3.42,.46,1.55,.238,'#109fa3');
  m.bevel(0,1.468,-.662,3.64,.136,1.716,.24,aqua);
  m.bevel(0,1.819,-.939,3.31,.617,.89,.22,'#14627b');
  m.bevel(0,2.069,-.656,3.65,.22,1.574,.28,'#1fcdc0');
  m.box(0,1.54,-.383,2.97,.04,.41,'#2c5065');
  for(const side of [-1,1]){
   m.push(1.044*side,0,-.683);
   const light=side<0?'#ffab15':'#ffd130',juice=side<0?'#ff6908':'#ff9411';
   m.cyl(0,2.179,0,.693,.676,.16,14,cream);
   m.cyl(0,2.586,0,.578,.578,.744,14,'#aeeffd');
   m.cyl(0,2.49,0,.583,.588,.483,14,juice);
   m.cyl(0,2.726+.047*sin(3.4*t+side),0,.589,.592,.177,14,light);
   m.cyl(0,2.985,0,.662,.684,.17,14,blue);
   m.cyl(0,3.106,0,.465,.659,.155,14,aqua);
   m.cyl(0,3.221,0,.174,.174,.098,10,cream);
   m.box(-.275,2.585,.521,.085,.587,.032,'#fffad5',0,-.52);
   for(let j=0;j<3;j++){
    const p=(t*.545+.32*j+.18*side+1)%1,w=.105*(1-p*.43);
    m.ball(.13*j-.034,2.304+p*.481,.577-.021*j,w,w,.044,'#fffab7')
   }
   m.box(0,1.889,.67,.364,.199,.552,'#243b5f');
   m.cyl(0,1.768,.908,.107,.091,.18,8,'#1b2d4c');
   m.bevel(0,1.985,.874,.277,.105,.275,.052,light);
   m.pop();
   m.cyl(1.575*side,1.167,.86,.146,.107,.312,10,'#0b9093');
   for(let i=-1;i<=1;i++)m.cyl(1.575*side+i*.067,1.453,.86,.026,.027,.402,6,i?white:red,0,0,-i*.15)
  }
  orangeSign(m,t)
 }
 function till(m,level){
  const accent=[red,blue,'#ef5c49'][level-1]||red;
  m.bevel(0,.095,0,3.908,.19,1.286,.15,'#863e35');
  m.bevel(0,.517,0,3.978,.742,1.331,.157,accent);
  for(let i=-3;i<=3;i++)m.box(i*.533,.519,.668,.245,.666,.034,cream);
  m.bevel(0,.801,0,4.017,.185,1.404,.12,oak);
  m.bevel(0,.932,0,4.10,.136,1.48,.141,'#ffce86');
  m.bevel(0,.992,0,4.069,.016,1.449,.127,cream);
  m.push(-1.39,1,0,0,-.117);
  m.bevel(0,.116,0,.966,.23,.94,.093,deep);
  m.bevel(0,.225,0,.932,.143,.903,.087,'#8eb6c1');
  m.box(0,.24,.44,.606,.078,.078,brass);
  m.bevel(0,.362,.185,.837,.173,.502,.061,deep);
  for(let j=0;j<2;j++)for(let k=0;k<4;k++)m.box((k-1.5)*.179,.457,.068+.184*j,.123,.047,.124,k===3?j?red:aqua:cream);
  m.bevel(0,.515,-.195,.884,.526,.448,.063,white);
  m.box(0,.614,.011,.783,.286,.082,'#12404d',-.248);
  for(let k=-1;k<2;k++)m.box(k*.168,.625,.064,.102,.141,.027,lit('#79ffd2'),-.249);
  m.box(0,.775,-.19,.548,.042,.086,deep);
  m.box(0,.845,-.206,.336,.168,.031,white,-.254);
  m.pop();
  m.push(1.429,1,.04);
  m.cyl(0,.065,0,.345,.338,.126,14,deep);
  m.cyl(0,.147,0,.319,.332,.095,14,'#f38716');
  m.cyl(0,.242,0,.214,.314,.174,14,brass);
  m.cyl(0,.34,0,.108,.221,.083,14,'#ffdf59');
  m.cyl(0,.416,0,.047,.046,.093,9,'#9b592b');
  m.cyl(0,.475,0,.114,.107,.054,10,brass);
  m.pop()
 }
 window.PierStation=function(m,kind,level=1,t=0){
  if(kind==='pizza')oven(m,level,t);else if(kind==='juice')soda(m,level,t);else if(kind==='till')till(m,level)
 };
 window.PierFood=function(m,kind,k=0){if(kind==='pizza')pie(m,k);else if(kind==='juice')drinks(m,k)};
})();
