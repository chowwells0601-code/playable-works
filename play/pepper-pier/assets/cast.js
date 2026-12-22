// Pepper Pier • little harbour regulars, built around the same tray and foot contacts.
(() => {
 'use strict';
 const side=[-1,1], ink='#21203a', denim='#254073', milk='#fffaf0', white='#ffffff',
   poppy='#f32e39', teal='#009f9e', gold='#ffbd25', lemon='#ffe66b';
 const tones=['#ffb176','#98503d','#f18c53','#ffd09a','#b96942','#e68955','#ac5935','#ffb278'];
 const locks=['#642d27','#281b35','#402332','#d4461e','#311e2a','#311a29','#30182a','#ffb125'];
 const shirts=['#ff4e74','#22c8ec','#0eaea3','#8851d9','#ff8425','#ffcd17','#2985ea','#19b689'];
 const trim=['#ffe22f','#ed394d','#ee5b48','#4bdace','#5de6dc','#fb3756','#b6ee3b','#253895'];
 const {sin,cos,abs,max}=Math;

 // A short jaw bevel and planar front keep the little face legible from above.
 function cheeks(m,color){
  const j=m.n,c=pigment(color);
  m.reserve(24);
  for(let i=0;i<3;i++){
   const y=i===0?-.325:i===1?-.214:.281, w=i===0?.31:.406, d=i===0?.249:.348, r=.116;
   for(const [x,z] of [[-w+r,d],[w-r,d],[w,d-r],[w,-d+r],[w-r,-d],[-w+r,-d],[-w,-d+r],[-w,d-r]]){
    m.pt(x,y,z,c)
   }
  }
  for(let i=0;i<8;i++){
   const a=j+i,b=j+(i+1)%8;
   m.quad(a,b,b+8,a+8);m.quad(a+8,b+8,b+16,a+16);
   if(i>1){m.face(j,a-1,a);m.face(j+16,a+16,a+15)}
  }
 }
 function head(m,chef,helper,i,hair,skin,cheer,t){
  const staff=chef||helper,shades=!staff&&(i===0||i===4||i===7);
  cheeks(m,skin);
  const blink=(t+i*.76)%4.7<.11&&t>.12;
  for(const a of side){
   m.ball(a*.401,-.063,-.021,.239,.276,.22,skin);
   if(shades){
    m.bevel(a*.159,.029,.365,.262,.156,.074,.03,ink);
    m.box(a*.159-.043,.048,.406,.055,.087,.011,'#8adbee',0,0,-.47);
    m.beam(a*.255,.064,.376,a*.418,.067,-.021,.047,.065,ink);
   }else{
    if(cheer){
     m.beam(a*.104,.001,.362,a*.176,.068,.362,.045,.023,ink);
     m.beam(a*.176,.068,.362,a*.216,.022,.362,.043,.023,ink);
    }else{
     m.bevel(a*.166,.031,.354,.084,blink?.028:.137,.038,.012,ink);
     if(!blink)m.box(a*.166-.012,.067,.377,.028,.032,.009,white);
    }
    m.ball(a*.236,-.07,.35,.139,.072,.03,(i===1||i===4||i===6)&&!staff?'#ef765a':'#ff8063');
   }
  }
  if(shades)m.box(0,.047,.374,.12,.042,.027,ink);
  if(cheer)m.ball(0,-.147,.353,.221,.171,.037,'#822537');
  else for(const a of side)m.box(a*.047,-.141,.355+a*.001,.113,.042,.021,'#762937',0,0,a*.39);
  // Nape, brow and temple locks leave a wide opening for expressions.
  m.bevel(0,.02,-.221,.867,.514,.364,.122,hair);
  const capped=staff||i===1||i===2||i===6;
  m.bevel(0,capped?.181:.225,-.019,.891,capped?.112:.205,.789,.161,hair);
  for(const a of side)m.bevel(a*.39,.091,.124,.101,.24,.232,.03,hair);
  if(chef){
   m.push(0,.21,-.002,0,0,-.047);
   m.cyl(0,.138,0,.504,.509,.254,12,white);
   m.cyl(0,.062,0,.521,.504,.073,12,'#ccedff');
   for(let j=0;j<5;j++){
    const r=j*1.256637;
    m.ball(sin(r)*.309,.393+(j%2)*.027,cos(r)*.29,.709,.662,.72,white,0,r)
   }
   m.ball(0,.519,0,.862,.667,.831,white);
   m.pop();
  }else if(helper||i===1){
   const hue=helper?teal:trim[i];
   m.cyl(0,.202,0,.556,.549,.084,12,hue);
   m.cyl(0,.318,0,.334,.551,.193,12,hue);
   m.cyl(0,.43,0,.063,.083,.078,8,lemon);
   m.bevel(0,.217,.37,.732,.061,.396,.156,helper?'#16e3d3':'#ff614d');
   m.box(0,.305,.469,.144,.126,.04,white,-.792);
  }else if(i===2||i===6){
   const straw=i===2;
   m.cyl(0,.238,0,.476,straw?.61:.554,.116,14,straw?'#ffdc7a':'#265ed6');
   m.cyl(0,.345,0,.335,.433,.185,12,straw?'#ffbf43':'#388bfd');
   m.cyl(0,.321,0,.421,.448,.072,12,trim[i]);
  }else if(i===0||i===5){
   const pony=i===5;
   m.ball(0,.32,-.06,.86,.348,.785,hair);
   m.ball(.301,.28,-.328,.35,.32,.29,trim[i]);
   m.ball(.36,pony?.079:.341,-.483,.535,pony?.928:.438,.483,hair,.226);
   m.ball(-.177,.217,.32,.521,.263,.26,hair,0,.11,.26);
  }else if(i===3){
   for(const a of side){
    m.ball(a*.405,-.103,-.217,.321,.491,.375,hair);
    m.ball(a*.436,.021,-.192,.32,.165,.352,trim[i])
   }
   m.ball(.021,.295,-.014,1.023,.374,.862,hair);
   m.ball(.098,.233,.344,.622,.28,.172,hair,0,0,-.196);
  }else{
   for(let k=-1;k<=1;k++){
    const w=i===4?.461:.435;
    m.ball(k*.259,.274-.034*abs(k),.069,w,.412,.786,hair,0,-k*.172,-.32);
    m.ball(k*.225,.248,-.228,w,.36,.423,hair)
   }
  }
 }
 window.PierPerson=function(m,role,k=0,walk=0,pose='empty',tm=0,tray=1){
  const chef=role==='chef',helper=role==='helper',staff=chef||helper,i=k%8;
  const skin=chef?'#ffb474':helper?'#df824b':tones[i],hair=staff?'#4a2521':locks[i];
  const shirt=staff?milk:shirts[i],accent=chef?poppy:helper?teal:trim[i];
  const carry=pose==='carry',cheer=pose==='cheer',eat=pose==='eat',wait=pose==='wait',
        phase=tm*2.88+i*1.68,step=sin(walk),lift=cheer?.195*max(0,sin(tm*12)):0,
        bob=lift+.046*abs(step)+.016*sin(phase),hip=.487+bob,shoulder=.88+bob;
  for(const a of side){
   const stride=step*a,x=a*.148;
   const y=.104+lift+max(0,stride)*.117,z=stride*.179;
   m.beam(x,hip,.013,x,y+.03,z,.186,.217,denim);
   m.bevel(x,y,z+.048,.236,.204,.366,.054,staff?ink:milk);
  }
  m.cyl(0,.542+bob,0,.29,.302,.225,10,denim);
  m.cyl(0,.77+bob,0,.271,.342,.425,10,shirt);
  if(staff){
   m.cyl(0,.602+bob,0,.335,.368,.269,10,chef?'#f33b3b':teal);
   m.box(0,.778+bob,.302,.381,.301,.077,accent,.121);
   m.box(0,.61+bob,.349,.234,.035,.026,milk);
   m.cyl(0,.987+bob,0,.272,.313,.119,10,accent);
   m.ball(.158,.939+bob,-.296,.24,.23,.21,accent);
   for(const a of side)m.box(.159+a*.11,.812+bob,-.354,.131,.307,.095,accent,-.29,.1,.48*a);
  }else if(i===1||i===5||i===7){
   for(const a of side)m.beam(a*.21,shoulder,-.288,a*.198,shoulder+.075,.153,.081,.081,accent);
   m.bevel(0,.785+bob,-.311,.471,.478,.287,.08,accent);
   m.bevel(0,.698+bob,-.451,.361,.175,.077,.031,shirts[i]);
  }else{
   m.cyl(0,.638+bob,0,.343,.347,.066,10,accent);
  }
  for(const a of side){
   const u=step*a;
   let ex=.399*a,ey=shoulder-.196,ez=-u*.127;
   let hx=.394*a,hy=shoulder-.373,hz=.077-u*.242;
   if(carry&&staff){
    if(a===tray){ex=.652*a;ey=.695+bob*.5;ez=.19;hx=1.003*a;hy=.936;hz=.364}
    else{ex=.46*a;ey=.8;ez=-.127;hx=.53*a;hy=.78;hz=.192}
   }
   else if(carry){ex=a*.415;ey=.754+bob*.4;ez=.377;hx=a*.437;hy=.936;hz=.831}
   else if(cheer){
    ex=.541*a;ey=shoulder+.133;ez=.176;
    hx=a*(.586+.072*sin(phase*5));hy=shoulder+.407+.074*sin(phase*4);hz=.22
   }else if(eat||wait&&a===1){
    const bite=.5+.5*sin(tm*6+k);
    ex=a*.415;ey=shoulder-.165;ez=.159;
    hx=a*(eat?.281-.145*bite:.175);hy=shoulder+(eat?.101+.222*bite:-.216);hz=eat?.458:.345;
    if(eat&&a===1)m.ball(hx-.136,hy+.081,hz+.028,.301,.17,.276,'#ff9525')
   }
   m.beam(.244*a,shoulder,0,ex,ey,ez,.192,.199,shirt);
   m.beam(ex,ey,ez,hx,hy,hz,.159,.168,staff?milk:skin);
   m.ball(hx,hy,hz,.274,.263,.285,staff?white:skin)
  }
  const gaze=sin(phase*.7)*(wait?.219:.052),tip=eat?-.268:cheer?-.563:-.438;
  m.push(0,1.36+bob,.045,tip+.023*sin(phase),gaze,.047*step+(wait?.045*sin(phase):0),staff?1.045:1);
  head(m,chef,helper,i,hair,skin,cheer,tm);m.pop();
 };
})();
