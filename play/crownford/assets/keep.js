// Crownford • toy-scale architecture. Local +Z faces the road.
(() => {
  'use strict';
  const PI=Math.PI, TAU=PI*2;
  const dark='#472839', oak='#74402c', wood='#a65b32', pine='#ce8143',
    cream='#ffe4ac', stone='#b4a899', light='#e8d6b2', slate='#56546a',
    gold='#ffb827', glint='#ffe580', brass='#b4641f', iron='#33394c',
    blue='#155bde', navy='#172d79', sky='#38acff';

  // Overlapping courses span the ridge. Local origin is the high end.
  function shingles(m,run,drop,depth,n) {
    const length=Math.hypot(run,drop), step=length/n;
    m.push(0,0,0,0,0,-Math.atan2(drop,run));
    m.box(length/2,-1.8,0,length+2,5,depth+2,oak);
    for(let i=0;i<n;i++) {
      m.box(step*(i+.5),2,0,step+1,4.1,depth,
        ['#f0873d','#de652d','#cf5023','#b74323'][i],0,0,.093);
    }
    m.box(length,-.8,0,3.3,6,depth+1,'#89381f');
    m.pop();
  }

  function pennant(m,t) {
    m.cyl(0,125,-31,1.6,2.2,37,7,oak);
    m.cyl(0,112,-31,3.3,3.8,4,8,gold);
    m.ball(0,143,-31,7,8,7,glint);
    const strip = (a,b,c,d,col) => {
      m.tri(a,b,d,col);
      m.tri(d,b,c,col);
    };
    // Move the free edge farther than the stitched edge. Tail splits into two tips.
    function point(u,v) {
      const ripple=Math.sin(t*4.6-7*u)*u;
      return [-u*55,140-21*v+2.5*ripple,-31+v*6+5*ripple+2*u];
    }
    const u=[0,.09,.24,.4,.58,.76,.86];
    for(let i=1;i<u.length;i++) {
      const a=u[i-1],b=u[i];
      strip(point(a,0),point(b,0),point(b,.91),point(a,.91),i===1?gold:blue);
      strip(point(a,.91),point(b,.91),point(b,1),point(a,1),sky);
    }
    for(const v of [0,1]) m.tri(point(.86,v),point(1,v),point(.86,.5),blue);
    // A gold diamond sewn onto the flag.
    const p=(u,v)=>{const q=point(u,v);q[2]+=1.1;return q;};
    strip(p(.24,.46),p(.36,.08),p(.48,.46),p(.36,.84),glint);
  }

  function crest(m) {
    m.push(0,64,33);
    m.box(0,.6,0,31,28,2,navy);
    m.tri([-15.5,-13.3,1.1],[15.5,-13.3,1.1],[0,-20,1.1],navy);
    const tips=[[-12,-7],[-15,8],[-7,1],[0,13],[7,1],[15,8],[12,-7]];
    for(let i=0;i<tips.length;i++) {
      const a=tips[i],b=tips[(i+1)%tips.length],p=[...a,5],q=[...b,5];
      m.tri(p,q,[0,-6.5,5],[3,.73,.12]);
      m.tri(p,[...a,1],q,brass);
      m.tri(q,[...a,1],[...b,1],brass);
    }
    m.box(0,-9,3.6,24,3,5.5,glint);
    m.box(0,-2,5.2,5,5,1.6,[3,.96,.65],0,0,PI/4);
    m.pop();
  }

  function entry(m,t) {
    // Stone steps, recessed plank doors and tapered arch.
    for(let i=0;i<3;i++) m.box(0,i+1,50-6*i,42-2*i,2*(i+1),7,i===2?light:stone);
    m.box(0,14,33,30,21,4,dark);
    m.cyl(0,22,33,15,15,4,16,dark,PI/2);
    for(let i=-2;i<=2;i++) {
      const h=15+Math.sqrt(144-i*i*25);
      m.box(i*5,6+h*.5,35.2,4.4,h,1,i%2?oak:wood);
    }
    for(let i=-4;i<=4;i++) {
      const a=i*PI/9;
      m.box(18*Math.sin(a),22+18*Math.cos(a),34.8,6.8,i?7:10,i?7:8,
        i===0?cream:(i%2?stone:light),0,0,-a);
    }
    for(const s of [-1,1]) {
      m.box(18*s,13,34.5,7,19,7,light);
      m.box(18*s,7,35,9,7,9,stone);
      m.box(7*s,15,36,10,2.6,1.7,iron);
      m.box(7*s,26,36,10,2.6,1.7,iron);
      m.ball(3.3*s,20,37,4,4,3,gold);
      const x=25*s;
      m.box(x,20,35,3,5,9,iron);
      m.cyl(x,19,39,4.8,3,4,6,iron);
      m.ball(x,23,39,7.8,11,7.8,[3,.47,.06]);
      m.ball(x,25+Math.sin(t*11+s)*.8,39.8,5,9,5,[3,.95,.49]);
    }
  }

  function turret(m) {
    m.cyl(0,4,0,21,23,8,10,slate);
    m.cyl(0,26,0,17,20,39,10,light);
    m.cyl(0,12,0,21,21,5,10,stone);
    m.cyl(0,42,0,21,18,7,10,oak);
    m.cyl(0,46,0,22,22,5,10,wood);
    for(const a of [0,TAU/5,-TAU/5]) {
      m.push(0,0,0,0,a);
      m.box(0,28,18,7,14,2,dark);
      m.box(0,27,19,3.5,9,1.3,'#ffac2c');
      m.pop();
    }
    m.cyl(0,50,0,24,24,4,10,navy);
    m.cyl(0,57,0,15,25,11,10,blue);
    m.cyl(0,66,0,8,18,11,10,'#2278f9');
    m.cyl(0,77,0,1.5,10,13,10,'#3296ff');
    m.cyl(0,83,0,2.4,5,5,8,gold);
    m.ball(0,87,0,7,8,7,glint);
  }

  window.drawKeep=function(m,t) {
    // Main hall and raised timber frame.
    m.box(0,5,-5,78,10,79,slate);
    m.box(0,10,-5,74,7,76,stone);
    m.box(0,44,-5,68,64,72,cream);
    for(const x of [-33,33]) {
      for(const z of [-40,31]) m.box(x,43,z,6,68,5,oak);
      m.box(x,54,-4,6,4,70,wood);
    }
    for(const z of [-41,31]) {
      m.tri([-34,75,z],[34,75,z],[0,108,z],cream);
      m.box(0,75,z,70,4,5,oak);
    }
    entry(m,t);
    crest(m);
    for(const s of [-1,1]) {
      m.push(0,108,-5,0,s>0?0:PI);
      shingles(m,43,32,83,4);
      m.pop();
      m.beam(0,108,37,s*44,75.3,37,5,4,oak);
      m.beam(0,111,38,s*44,78.3,38,2.7,3,pine);
    }
    m.box(0,110,-5,9,6,89,'#a13d21');
    m.box(0,113,-5,6,2.5,88,'#ed7d37');
    m.box(0,111,40,7,7,3,gold,0,0,PI/4);
    pennant(m,t);
    // Blue watch turret at the west corner, low workshop opposite.
    m.push(-53,0,4);
    turret(m);
    m.pop();
    m.box(50,5,-3,37,10,56,stone);
    m.box(50,23,-3,32,27,52,cream);
    for(const z of [-29,23]) m.tri([34,36,z],[66,36,z],[34,55,z],cream);
    m.box(64,23,23,5,29,5,oak);
    m.box(48,24,24,13,13,3,oak);
    m.box(48,24,25.6,9,10,1.3,'#ffc548');
    m.box(48,24,26.2,2,11,1,oak);
    m.push(33,56,-3);
    shingles(m,39,20,61,3);
    m.pop();
    m.beam(34,55,28,73,35,28,4,4,oak);
    for(const [x,z,r] of [[59,34,9],[44,40,6]]) {
      m.cyl(x,r,z,r,r,r*2,9,wood);
      m.cyl(x,2*r,z,r*.85,r*.85,1.5,9,pine);
      for(const h of [.4,1.65]) m.cyl(x,r*h,z,r+.6,r+.6,2.5,9,iron);
    }
  };

  // A timber outpost grows a stone plinth, then a gilded parapet.
  function platform(m,level,h) {
    const deck=h-10;
    m.cyl(0,3,0,24,27,6,8,slate);
    m.cyl(0,7,0,22,24,5,8,stone);
    m.cyl(0,deck/2,0,15,20,deck-5,8,level>1?light:wood);
    if(level>1) m.cyl(0,12,0,20,22,6,8,level===3?gold:stone);
    for(let i=0;i<4;i++) {
      m.push(0,0,0,0,i*PI/2);
      m.beam(14,6,14,12,deck-4,12,5,5,oak);
      if(level===1) m.beam(-13,8,15,13,deck-11,14,3.5,3,oak);
      else m.box(0,deck*.5,17,5,10,2,iron);
      m.pop();
    }
    m.cyl(0,deck-11,0,22,17,7,8,oak);
    m.cyl(0,deck-6,0,23,25,7,8,navy);
    m.cyl(0,deck-3.5,0,20,26,7,8,blue);
    m.cyl(0,deck,0,21,22,3,8,level>1?gold:pine);
    m.cyl(0,deck+2,0,16,18,4,8,iron);
    if(level===3) for(let i=0;i<8;i++) {
      m.push(0,0,0,0,i*PI/4);
      m.box(0,deck+1.5,20,7,6,5,gold);
      m.pop();
    }
    m.box(0,deck-10,22,14,14,3,navy);
    m.tri([-7,deck-17,23.5],[7,deck-17,23.5],[0,deck-23,23.5],navy);
    m.box(0,deck-11,24,6.4,6.4,1,gold,0,0,PI/4);
  }

  function ballista(m,level,kick) {
    m.box(0,-3,0,11,8,39,oak);
    m.box(0,1,-2,8,2,32,pine);
    const spread=21+level*2, bent=7+6*kick;
    for(const s of [-1,1]) {
      const tip=s*spread;
      m.beam(0,0,13,tip*.6,0,13,5,5,level>1?gold:wood);
      m.beam(tip*.56,0,13,tip,0,bent,5,4.5,level===3?glint:pine);
      m.box(tip,0,bent,5,6,6,level>1?brass:gold);
      m.beam(tip,0,bent,0,0,-14+24*kick,1.5,1.5,cream);
      m.box(s*6,0,-10,3.5,5,16,blue);
    }
    m.box(0,0,14,12,6,8,brass);
    m.box(0,3,13,7,2,7,gold,0,PI/4);
    if(kick>.45) return;
    const offsets=level===1?[0]:level===2?[-4,4]:[-7,0,7];
    for(const x of offsets) {
      m.box(x,4,3,2.6,2.8,36,cream);
      m.box(x,4,-12,4.7,4.5,9,sky);
      m.cyl(x,4,24,.25,5,11,4,level===3?glint:'#d9faff',PI/2);
    }
  }

  function cannon(m,level,kick) {
    const twin=level===3, r=twin?8.4:10+level;
    m.box(0,-4,-2,twin?36:28,9,24,oak);
    for(const s of [-1,1]) {
      m.box(s*(twin?19:14),-1,-5,5,13,21,blue);
      m.box(s*(twin?19:14),5,-6,5,3,9,gold);
    }
    for(const x of twin?[-9.8,9.8]:[0]) {
      m.push(x,0,-kick*7,-.04);
      m.ball(0,0,-9,2*r+2,2*r+2,2*r+3,iron);
      m.cyl(0,0,8,r*.82,r,33,10,iron,PI/2);
      m.cyl(0,0,-8,r+1,r+1,6,10,level>1?gold:slate,PI/2);
      m.cyl(0,0,13,r+.2,r+.2,3,10,level>1?brass:slate,PI/2);
      m.cyl(0,0,26,r,r,8,10,level>1?gold:brass,PI/2);
      m.cyl(0,0,30,r*.74,r*.8,2,10,'#1c1628',PI/2);
      m.pop();
    }
  }

  window.drawTower=function(m,type,level,angle,kick,t) {
    const h=42+9*level;
    platform(m,level,h);
    m.push(0,h,0,0,angle);
    if(type==='gun') cannon(m,level,kick);
    else ballista(m,level,kick);
    m.pop();
  };
})();
