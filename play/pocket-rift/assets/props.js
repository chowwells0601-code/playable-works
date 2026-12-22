'use strict';
(() => {
 // The local origin stays at the road or keel, +Z is the nose.
 const side=[-1,1], half=Math.PI/2, charcoal='#213049', ink='#182537',
  alloy='#c6def1', ivory='#fffbdb', glass='#194363', sky='#47b0d7', lamp='#fff4ac',
  paint=['#ffc420','#fb4b40','#1fcacc','#8787fa','#fff5df','#ff8e2a','#ffe021',
         '#2c92ff','#7cd83d','#ee558d','#ff6048','#1ccf97'];
 const leaf=[
  ['#217e5c','#52c34d','#9bde40','#77d536'],
  ['#167e6a','#18b980','#5cd864','#43cb71'],
  ['#299243','#8fd33b','#c0e742','#9bdd44'],
  ['#227c68','#389c54','#6ec947','#4fbb65']
 ];
 const quad=(m,a,b,c,d,color)=>{m.tri(a,b,c,color);m.tri(a,c,d,color)};
 function tires(m,x,front,rear,r,width) {
  for(const s of side) for(const z of [front,rear]){
   m.cyl(x*s,r,z,r,r,width,8,ink,0,0,half);
   m.cyl((x+width*.49)*s,r,z,.55*r,.55*r,.036,6,alloy,0,0,half);
  }
 }
 // Glasshouse loft: rear/front base, rear/front roof, then rake each pane into the roof.
 function cabin(m,y,top,xb,xt,back,front,rear,fore,cap,divider) {
  const a=[-xb,y,back], b=[xb,y,back], c=[xb,y,front], d=[-xb,y,front];
  const A=[-xt,top,rear], B=[xt,top,rear], C=[xt,top,fore], D=[-xt,top,fore];
  quad(m,b,a,A,B,glass);quad(m,d,c,C,D,'#277099');
  quad(m,a,d,D,A,'#143651');quad(m,c,b,B,C,'#143651');
  const h=top-y,w=xb-xt;
  for(const s of side){
   m.beam(xb*s,y,front,xt*s,top,fore,.067,.068,cap);
   m.beam(xb*s,y,back,xt*s,top,rear,.088,.085,cap);
   if(divider)m.box((xb+xt)*s*.5,(top+y)*.5,(back+front)*.5-.07,.06,h,.095,cap,0,0,s*Math.atan2(w,h));
  }
  m.bevel(0,top+.023,(fore+rear)*.5,xt*2+.096,.102,fore-rear+.10,.069,cap);
 }
 function car(m,k){
  const tint=paint[k%paint.length],taxi=k%6===0,sport=k%4===1,
    hatch=!sport&&!taxi&&k%3===1;
  const hood=sport ? .727 : .80,roof=sport?1.155:taxi?1.201:1.31,
    cap=hatch||k%12===7?ivory:tint;
  m.bevel(0,.299,0,1.475,.217,3.07,.205,charcoal);
  m.bevel(0,(hood+.327)*.5,0,1.558,hood-.327,3.035,.182,tint);
  tires(m,.70,.968,-.952,.292,.215);
  m.box(0,.458,1.496,.797,.177,.078,ink);
  m.box(0,.395,-1.503,.51,.124,.058,ivory);
  for(const s of side){
   m.box(.516*s,.646,1.476,.341,.159,.121,lamp);
   m.box(.527*s,.596,-1.475,.309,.154,.116,'#b9223e');
   m.box(.758*s,hood+.046,.524,.137,.114,.193,cap);
  }
  cabin(m,hood-.01,roof,.725,.588,hatch?-1.276:-1.146,.863,hatch?-1.15:-.87,sport?.227:.421,cap,!sport);
  if(taxi){
   m.box(0,roof+.12,-.188,.62,.11,.266,charcoal);
   m.box(0,roof+.203,-.188,.496,.115,.205,lamp);
   for(const s of side)m.box(s*.78,.652,-.02,.022,.111,1.075,charcoal);
  }else if(sport){
   for(const s of side){
    m.box(s*.185,hood+.006,1.18,.187,.015,.619,ivory);
    m.box(s*.185,roof+.077,-.317,.187,.01,1.154,ivory);
    m.box(s*.50,hood+.078,-1.302,.061,.16,.10,charcoal);
   }
   m.box(0,hood+.175,-1.302,1.514,.077,.227,tint);
  }else if(k%2===0){
   m.bevel(0,roof+.078,-.24,.875,.013,.686,.074,sky);
  }
 }
 function van(m,k){
  const bus=k%3!==0,color=bus?['#ffb41c','#17b4b1','#3595ec','#f59e2c'][k%4]:'#f44936';
  m.bevel(0,.415,0,1.71,.33,4.18,.157,charcoal);
  m.bevel(0,.779,0,1.792,.649,4.09,.17,color);
  tires(m,.82,1.381,-1.295,.355,.222);
  if(bus){
   m.bevel(0,1.445,0,1.781,.721,4.045,.136,glass);
   for(const z of [-1.331,-.515,.278,1.023,1.794])m.box(0,1.46,z,1.808,.724,.104,color);
   m.bevel(0,1.871,0,1.857,.193,4.107,.167,ivory);
   m.bevel(0,2.002,-.477,1.062,.131,1.497,.104,alloy);
   m.box(0,1.617,2.032,1.15,.187,.052,charcoal);
   m.box(0,1.623,2.065,.745,.077,.044,lamp);
   m.box(0,1.108,0,1.813,.123,3.911,ivory);
  }else{
   cabin(m,1.095,1.661,.828,.73,.491,1.897,.494,1.659,ivory,false);
   m.bevel(0,1.35,-.711,1.841,1.351,2.682,.095,ivory);
   m.box(0,1.366,-.703,1.864,.321,2.433,color);
   m.box(0,1.408,-2.061,.061,1.162,.029,charcoal);
   // A bright pepperoni disc sits on the white roof of the delivery van.
   m.cyl(0,2.046,-.662,.718,.706,.053,12,'#d87929');
   m.cyl(0,2.073,-.662,.61,.62,.029,12,'#ffce52');
   for(let j=0;j<5;j++){
    const a=j*Math.PI*.4;
    m.cyl(.39*Math.cos(a),2.091,-.662+.39*Math.sin(a),.114,.114,.011,6,color);
   }
  }
  for(const s of side){
   m.box(.586*s,.777,2.028,.328,.19,.108,lamp);
   m.box(.647*s,.63,-2.015,.244,.159,.133,'#ba193d');
  }
  m.box(0,.696,2.046,.663,.183,.074,ink);
 }
 function tree(m,k,level){
  const p=leaf[k%4],palm=k%5<(level===1?2:1),h=(k%7)*.084;
  if(palm){
   // Two tapered sections lean toward the canopy. A folded midrib keeps each frond visible from below.
   const y=2.436+h;
   m.cyl(0,.639,0,.109,.202,1.278,7,'#a16239');
   m.beam(0,1.211,0,.198,y,0,.175,.174,'#bd7d4b');
   m.push(.198,y,0,0,k*.811);
   for(let i=0;i<7;i++){
    m.push(0,0,0,0,i*Math.PI*2/7);
    const l=i%2?1.046:1.232, rise=i%2?.462:.31;
    const a=[0,.019,0],b=[-.312,rise-.192,.587],c=[.312,rise-.192,.587],
          d=[0,rise,.623],e=[.018,i%2?.058:-.339,l];
    m.tri(a,b,d,p[1]);m.tri(a,d,c,p[2]);m.tri(b,e,d,p[3]);m.tri(d,e,c,p[1]);
    m.pop()
   }
   for(const s of side)m.ball(.141*s,-.05,.105,.377,.384,.367,'#8c482b');
   m.pop();
  }else{
   const y=1.987+h;
   m.cyl(0,.885,0,.126,.223,1.77,7,'#8a5338');
   m.push(0,0,0,0,k*1.852);
   m.beam(0,1.106,0,-.562,1.732,.055,.153,.148,'#a85e37');
   m.ball(0,y-.133,0,2.49,1.931,2.49,p[0]);
   m.ball(.393,y-.091,.077,1.618,1.687,1.628,p[1]);
   m.ball(-.386,y+.074,-.148,1.653,1.628,1.623,p[3]);
   m.ball(.023,y+.377,-.059,1.837,1.715,1.845,p[2]);
   m.pop()
  }
 }
 function boat(m,k){
  const tint=['#f3563f','#2282da','#f8ba19','#16b494'][k%4];
  // The keel, chine and gunwale have matching stations and a single pointed bow.
  const rim=[[0,.868,2.5],[.697,.741,1.426],[.968,.659,.026],[.898,.659,-1.997],
            [-.898,.659,-1.997],[-.968,.659,.026],[-.697,.741,1.426]];
  const keel=rim.map(([x,y,z])=>[x*.68,Math.max(0,z*.146),z*.89-.09]);
  const foot=[0,0,-.555],deck=[0,.659,-.2];
  for(let i=0;i<rim.length;i++){
   const j=(i+1)%rim.length,a=rim[i],b=rim[j],c=keel[j],d=keel[i];
   quad(m,a,b,c,d,tint);m.tri(foot,d,c,charcoal);m.tri(deck,a,b,ivory);
   m.beam(...a,...b,.064,.072,alloy)
  }
  m.bevel(0,.712,-.536,1.576,.127,1.955,.137,glass);
  for(const s of side) {
   m.bevel(.351*s,.838,-.545,.545,.221,.677,.092,'#f5af5c');
   m.box(.351*s,1.022,-.802,.563,.487,.19,ivory,-.119);
  }
  m.box(0,1.021,.437,1.434,.553,.096,sky,-.522);
  m.box(0,1.272,.295,1.495,.08,.124,ivory);
  m.box(0,.881,-1.438,1.419,.321,.36,ivory);
  m.bevel(0,.642,-2.164,.591,.706,.66,.114,charcoal);
  m.box(0,.933,-2.164,.424,.149,.407,tint)
 }
 function prop(m,kind,k=0,level=1){
  switch(kind){
   case 'car':return car(m,k);
   case 'van':return van(m,k);
   case 'boat':return boat(m,k);
   case 'tree':return tree(m,k,level);
   case 'cone':
    m.bevel(0,.057,0,.628,.114,.628,.076,ink);
    m.cyl(0,.29,0,.164,.242,.352,8,'#ff5b13');
    m.cyl(0,.552,0,.127,.164,.172,8,ivory);
    m.cyl(0,.791,0,.061,.127,.306,8,'#ff651a');
    break;
   case 'bin': {
    const color=k%2?'#0caa86':'#388fe2';
    m.bevel(0,.528,0,.786,.872,.699,.087,color);
    m.box(0,.92,0,.804,.205,.72,ink);
    m.bevel(0,1.098,0,.864,.183,.798,.068,color);
    m.box(0,1.183,.044,.452,.032,.187,ink);
    m.cyl(0,.134,-.25,.134,.134,.844,8,charcoal,0,0,half);
    m.box(0,.514,.356,.359,.178,.023,ivory);
    break
   }
   case 'lamp':
    m.cyl(0,.23,0,.166,.24,.46,8,charcoal);
    m.cyl(0,1.575,0,.078,.107,2.501,7,'#325176');
    m.cyl(0,.399,0,.184,.193,.099,8,'#fdc254');
    m.beam(0,2.713,0,0,3.142,.529,.137,.128,charcoal);
    m.bevel(0,3.159,.845,.409,.157,.842,.081,charcoal);
    m.bevel(0,3.037,.886,.342,.152,.669,.067,lamp);
    break;
   case 'bench':
    for(const s of side){
     m.box(s*.687,.243,0,.132,.486,.55,charcoal);
     m.box(s*.687,.708,-.26,.096,.63,.082,charcoal,-.144);
    }
    for(let i=0;i<3;i++)m.box(0,.494,-.196+i*.221,1.898,.098,.195,'#d0783a');
    for(let i=0;i<2;i++)m.box(0,.707+.206*i,-.212-.03*i,1.898,.177,.093,'#ee9847',-.144);
    break;
   case 'hydrant':
    m.cyl(0,.078,0,.285,.301,.156,8,'#ad1d2d');
    m.cyl(0,.475,0,.194,.215,.747,8,'#ff3d30');
    m.cyl(0,.481,0,.133,.133,.573,8,'#ca2630',0,0,half);
    for(const s of side)m.cyl(.313*s,.481,0,.154,.154,.107,8,alloy,0,0,half);
    m.cyl(0,.788,0,.241,.254,.106,8,'#ffc038');
    m.cyl(0,.907,0,.112,.231,.162,8,'#f44630');
    break;
   case 'crate':
    m.box(0,.548,0,1.019,1.011,1.014,'#b87642');
    for(const s of side){
     m.box(0,.556+s*.48,0,1.119,.152,1.107,'#edaa63');
     for(const z of side)m.box(.464*s,.551,.456*z,.171,.854,.15,'#ffbf73');
     m.box(0,.551,.513*s,.125,1.077,.053,'#f2a75b',0,0,-.77);
    }
    m.box(0,1.108,0,.126,.031,1.293,'#c8894b',0,-.782);
    break;
  }
 }
 window.RiftProps=prop;
})();
