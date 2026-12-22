// The three raiders share a gait and a two-link arm rig. The silhouettes,
// weapons and backs are distinct, even while marching away from the camera.
(() => {
  'use strict';
  const {sin,cos,PI,max,min,abs,hypot,atan2}=Math;
  const clamp=x=>max(0,min(1,x));
  const ease=x=>x*x*(3-2*x);
  const sides=[-1,1];
  const swatches={
    ink:0x211a30, boot:0x3b2331, hide:0x673632, leather:0xa96539,
    cloth:0xd9162b, scarlet:0xff3527, wine:0x8f102b, trim:0xff7529,
    gold:0xffbe21, brass:0xad571c, sun:0xffef8a, ivory:0xfff0cb,
    skull:0xffffee, green:0x87d72c, jade:0x4ca832, moss:0x1c6933,
    ear:0xf5ab70, ruby:0xbc1734, amber:[3,.72,.04], spell:[2.96,.3,.82],
    snow:0xf5ffff, mist:0xade8ff, blue:0x48bffa, lip:0x1c78cc,
    sea:0x164777, ice:0x16d7ff, cold:[2.52,1,1], glint:[2.96,1,1],
    rock:0x39344d, edge:0x665476, basalt:0x241c36, shade:0x190f21,
    red:0xbc1c20, crust:0x802535, burn:[3,.12,.02], fire:[3,.39,.01],
    flare:[3,.86,.12], shine:[3,1,.67]
  };
  const paints=Array.from({length:9},(_,k)=>{
    const p={},f=.088*k;
    for(const [name,c] of Object.entries(swatches)) {
      const glow=Array.isArray(c);
      const rgb=glow?[c[0]-2,c[1],c[2]]:[c>>16,c>>8&255,c&255].map(x=>x/255);
      p[name]=rgb.map((x,i)=>x+f*(1-x)+(glow&&i===0?2:0));
    }
    return p;
  });

  function span(m,a,b,r0,r1,p,n=7) {
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    m.cyl(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,r1,r0,hypot(x,y,z),n,p,
          atan2(hypot(x,z),y),atan2(x,z));
  }
  function diamond(m,x,y,z,w,h,d,p) {
    m.box(x,y,z,w,h,d,p,0,0,PI*.25);
  }
  function eye(m,s,x,y,z,c,p) {
    m.push(s*x,y,z,0,s*.25,s*.23);
    m.box(0,0,0,10,6,3,p.ink);
    m.box(0,0,1.5,6.5,4.4,1,c);
    m.box(-s*.6,.1,2.1,1.9,4,1,p.ink);
    m.pop();
  }

  // The scalloped rear cape is triangular cloth anchored at the shoulders.
  function cape(m,p,t,walk,cast) {
    const sway=sin(t*4)*3,depth=-24-10*walk-6*cast;
    let a,b,d;
    for(let i=-3;i<=3;i++) {
      const tip=[7.3*i+sway,-19+walk*4+cast*5+sin(i+t*7)*2+abs(i%2)*3,depth+abs(i)*1.5];
      const start=[i*4.5,5,-7-1.4*(3-abs(i))];
      const hem=tip.map((x,k)=>x+(start[k]-x)*.13);
      if(i>-3) {
        const c=[p.wine,p.cloth,p.scarlet,p.cloth,p.scarlet,p.wine][i+2];
        m.tri(a,start,b,c); m.tri(start,hem,b,c);
        m.tri(b,hem,d,p.gold); m.tri(hem,tip,d,p.gold);
      }
      a=start;b=hem;d=tip;
    }
  }
  function goblin(m,p,t,walk,cast) {
    m.cyl(0,-5,0,17,14,22,8,p.cloth);
    m.cyl(0,-10,0,16.8,16,5,8,p.boot);
    m.box(0,-10,16,10,7,2,p.gold);
    m.box(0,-10,17,6,3,2,p.brass);
    cape(m,p,t,walk,cast);
    for(const s of sides) {
      m.ball(16*s,0,0,21,20,24,p.wine);
      m.cyl(16*s,3,0,8,10.5,7,7,p.gold);
      m.cyl(16*s,7,0,4,8,3,7,p.scarlet);
    }
  }
  function goblinFace(m,p,t,cast) {
    m.cyl(0,1,0,18.5,15,18,10,p.green);
    m.cyl(0,-9,1,15,11,8,9,p.jade);
    for(const s of sides) {
      // Pointed, folded ears have a pink inset and a gold drop.
      m.push(14*s,0,0,.09*sin(t*6+s),0,s*.08*sin(t*6));
      const tip=[22*s,13,-2],a=[0,9,0],b=[2*s,-10,3],rim=[14*s,-5,-3],back=[5*s,1,-8];
      m.tri(a,b,rim,p.jade); m.tri(a,rim,tip,p.green);
      m.tri(a,tip,back,p.moss); m.tri(back,tip,rim,p.jade); m.tri(b,back,rim,p.moss);
      m.tri([3*s,5,2],[11*s,-3,1],[18*s,10,0],p.ear);
      m.ball(13*s,-5,-1,8,11,8,p.gold);
      m.pop();
      eye(m,s,7,1,14,p.shine,p);
      m.box(s*7.7,5,15,12,3.3,3.5,p.moss,0,s*.27,s*.35);
    }
    m.ball(0,-6,13,29,16,14,p.green);
    m.box(0,-6.3,18,19,2+cast*3,3,p.boot);
    m.ball(0,-1,17,12,10,11,p.jade);
    for(const s of sides) m.cyl(s*8,-5.4,19,.18,2.6,8.4,5,p.ivory,.24,0,-s*.14);

    // Ruby circlet with eight folded points and a swaying scarlet plume.
    m.cyl(0,10,0,18,17.7,6,10,p.gold);
    m.cyl(0,8,0,18.4,18.4,1.6,10,p.sun);
    m.cyl(0,13,0,11,15,4,10,p.brass);
    m.cyl(0,15,0,6,12,4,10,p.ruby);
    for(let i=0;i<8;i++) {
      m.push(0,0,0,0,PI*.25*i);
      const a=[-7,12,16],b=[7,12,16],tip=[0,i%2?20:24,21],mid=[0,12,18.5];
      m.tri(a,tip,mid,p.sun);m.tri(mid,tip,b,p.gold);m.tri(a,tip,b,p.gold);
      if(!(i%2)) diamond(m,0,12,18.5,4.8,4.8,2,p.ruby);
      m.pop();
    }
    m.push(0,17,-2,-.42+.11*sin(t*5),.38+.17*sin(t*4));
    m.ball(0,8,0,13,22,12,p.scarlet);
    m.ball(0,14,-6,12,22,12,p.trim,-.8);
    span(m,[0,15,-8],[0,13,-25],5,.1,p.scarlet);
    m.cyl(0,2,0,5,4,5,7,p.gold);
    m.pop();
  }
  function staff(m,p,t,cast) {
    m.cyl(0,4,0,2.3,1.9,47,7,p.leather);
    m.cyl(0,-17,0,3.3,1.5,6,6,p.gold);
    m.cyl(0,16,0,4,2.9,10,8,p.wine);
    m.cyl(0,20,0,6,4,4,8,p.gold);
    m.push(0,29,0,-.85-cast*.55,.2);
    m.ball(0,1,0,20,18,19,p.skull);
    m.box(0,-5,2,10,7,9,p.ivory);
    for(const s of sides) {
      m.ball(3.65*s,.3,6.3,7.5,8,5,p.ink);
      m.ball(3.65*s,.3,8.4,3.5+cast*2,3.4+cast*2,2,p.spell);
      span(m,[6*s,2,-1],[11*s,8,-3],3,.1,p.gold);
    }
    m.box(0,-3.4,7,2.5,2,1,p.boot);
    m.pop();
    if(cast>0) {
      m.ball(0,41+cast*4,0,12*cast,13*cast,12*cast,p.spell,0,t*6);
      m.ball(0,43+cast*4,0,8*cast,10*cast,8*cast,p.shine);
    }
  }

  // A six-sided spear of blue ice with alternating, bright polished facets.
  function crystal(m,p,x,y,z,h,r,rx,rz) {
    m.push(x,y,z,rx,0,rz);
    m.cyl(0,h*.27,0,r,r*.85,h*.54,6,p.blue);
    let a=[0,.54*h,r];
    for(let i=1;i<=6;i++) {
      const u=i*PI/3,b=[sin(u)*r,.54*h,cos(u)*r];
      m.tri(a,b,[0,h,0],i%2?p.cold:p.ice);
      a=b;
    }
    m.pop();
  }
  function troll(m,p,t,walk,cast) {
    m.cyl(0,-9,0,22,18,21,9,p.hide);
    m.cyl(0,-14,0,19.8,22,9,9,p.leather);
    m.ball(0,-2,0,61,48,48,p.blue);
    m.cyl(0,-11,0,22.6,21.5,6,9,p.wine);
    m.box(0,-11,21,12,8,2,p.gold);
    for(const s of sides) {
      m.ball(21*s,0,0,29,32,31,p.blue);
      m.cyl(22*s,1,0,13,13,8,8,p.scarlet);
      m.ball(21*s,6,0,32,17,34,p.hide);
      for(let i=-1;i<=1;i++) {
        m.ball(25*s,9,9*i,21,11,14,i?p.snow:p.mist,0,0,-s*.27);
      }
      crystal(m,p,21*s,10,-4,21,5.7,-.44,-s*.54);
      crystal(m,p,12*s,8,-12,30+2*cast,7,-.53,-s*.39);
      crystal(m,p,8*s,1,-17,19,6,-1.17,-s*.4);
    }
    crystal(m,p,0,9,-12,39+3*cast,8.6,-.46,0);
    // Two loose ends of the war scarf, visible behind the crystal crest.
    for(const s of sides) {
      const a=[10*s,6,-12],b=[22*s,5,-9];
      const u=[8*s,-14,-26],v=[20*s,-15,-23];
      m.tri(a,b,u,p.scarlet);m.tri(b,v,u,p.cloth);
      m.tri(u,v,[s*20,-19+3*walk,-33+sin(t*6)*3],p.scarlet);
    }
  }
  function trollFace(m,p,t,cast) {
    m.ball(0,2,-2,47,41,43,p.mist);
    m.cyl(0,0,1,17,15,20,9,p.blue);
    m.cyl(0,9,-.5,18,19,6,10,p.scarlet);
    for(let i=-2;i<=2;i++) {
      const a=i*.58;
      span(m,[13*sin(a),-5,3+11*cos(a)],[18*sin(a),-21+abs(i)*3,7+10*cos(a)],6.8,.4,p.snow);
      m.ball(14*sin(a),13,10*cos(a)-2,15,16+cos(i)*4,15,p.snow);
    }
    for(const s of sides) {
      eye(m,s,7,2,16.5,p.burn,p);
      m.ball(s*8,6.4,16,15,6,8,p.snow,0,s*.27,s*.39);
      m.ball(s*15,0,4,14,21,16,p.snow);
      m.ball(s*18,9,2,7,9,8,p.gold);
      m.beam(17*s,10,0,4*s,15,-14,5,4,p.scarlet);
    }
    m.ball(0,15,-13,14,11,12,p.wine);
    span(m,[0,17,-13],[6,22,-19],5,.1,p.scarlet);
    m.ball(0,-5,15,32,16,14,p.lip);
    m.box(0,-6.5,20,19,3+4*cast,2,p.ink);
    m.ball(0,-.5,18,15,9,13,p.sea);
    for(const s of sides) {
      span(m,[s*9,-10,18],[s*12,-4,22],3.8,2.8,p.ivory);
      span(m,[s*12,-4,22],[s*11,3,23],3,.1,p.skull);
    }
  }
  function hammer(m,p,t,cast) {
    m.cyl(0,6,0,2.9,2.6,43,8,p.hide);
    m.cyl(0,13,0,3.9,4,6,7,p.gold);
    m.cyl(0,-14,0,4,6,6,7,p.lip);
    m.push(0,27,0,0,.18);
    m.box(0,0,0,21,19,32,p.lip);
    m.box(0,0,0,19,22,32,p.ice);
    for(const s of sides) {
      m.cyl(0,0,s*14,14,14,7,8,cast>.55?p.cold:p.mist,PI/2);
      m.cyl(0,0,s*17,11,11,4,8,p.ice,PI/2);
      m.cyl(0,0,s*19,8,8,1.8,8,p.cold,PI/2);
    }
    m.box(0,0,0,22,23,8,p.sea);
    m.box(0,11,0,10,4,10,p.gold,0,PI/4);
    m.box(0,13,0,6,3,6,p.glint,0,PI/4);
    m.pop();
  }

  // Slabs of dark rock over a continuous orange core.
  function ember(m,p,t,walk,cast) {
    m.cyl(0,-12,0,21,19,28,8,p.red);
    m.cyl(0,-18,0,21,20,6,8,p.basalt);
    m.ball(0,-1,0,60,49,48,p.rock);
    for(const s of sides) {
      for(const z of [-1,1]) {
        m.box(11*s,-4,z*16,20,17,8,p.basalt,0,s*z*.3,s*.23);
        m.beam(20*s,5,15*z,7*s,-3,21*z,3,2.5,p.fire);
        m.beam(8*s,-3,21*z,13*s,-4,20*z,2.5,2.5,p.fire);
        m.beam(13*s,-4,20*z,6*s,-10,19*z,2,2,p.burn);
      }
      m.ball(s*26,0,0,38,35,37,p.crust);
      m.cyl(s*26,4,0,15,16,8,8,p.burn,0,0,-s*.29);
      m.cyl(s*26,9,0,10,17.5,9,8,p.rock,0,0,-s*.29);
      for(const z of [-1,1]) {
        span(m,[s*29,10,z*6],[s*40,18,z*11],6,.25,p.basalt);
        span(m,[s*30,9,z*6],[s*34,12,z*7],5,4,p.fire);
      }
      span(m,[s*24,8,0],[s*30,23,-3],5.7,.1,p.red);
    }
    for(const z of [-1,1]) {
      diamond(m,0,-5,20*z,14,14,5,p.shade);
      diamond(m,0,-5,23*z,9,9,2,p.fire);
      diamond(m,0,-4,24*z,4+cast*2,4+cast*2,2,p.flare);
    }
    for(let i=-2;i<=2;i++) {
      const x=i*7,h=16+4*cos(t*8+i)+cast*7;
      span(m,[x,4,-12],[x*1.5,h,-25],6,.2,p.burn);
      span(m,[x,6,-16],[x*1.5,h-3,-26],4,.1,p.fire);
    }
  }
  function demonFace(m,p,t,cast) {
    m.cyl(0,-3,0,19,12,20,9,p.shade);
    m.ball(0,4,-3,48,39,47,p.rock);
    m.cyl(0,6,0,17,20,6,10,p.red);
    for(const s of sides) {
      // The hook turns forward at its tip so the horns read from overhead.
      const root=[s*15,4,-1],elbow=[s*31,5,-3],bend=[s*41,17,-5],tip=[s*37,27,0];
      span(m,root,elbow,9,7.5,p.basalt);
      span(m,elbow,bend,8,5.2,p.crust);
      span(m,bend,tip,6.5,4.1,p.burn);
      span(m,tip,[s*27,32,6],4.8,.1,p.fire);
      span(m,[s*21,4,-2],[s*25,4,-2.3],9.2,9,p.fire);
      span(m,[s*31,5,-3],[s*33,9,-6],8.5,7.8,p.burn);
      m.box(s*8,.5,15,14,6,4,p.burn,0,s*.3,s*.25);
      m.box(s*8,.5,16.5,10,3,2,p.flare,0,s*.3,s*.25);
      m.box(s*9,5.3,14,17,6,7,p.rock,0,s*.32,s*.34);
      m.box(s*13,-5,11,7,12,6,p.rock,0,s*.72,-s*.37);
      span(m,[s*7,-10,14],[s*8,-4,17],2.7,.1,p.gold);
      m.beam(s*13,15,-14,s*5,14,-20,3,3,p.fire);
      m.beam(s*6,14,-20,s*8,3,-22,3,3,p.burn);
    }
    m.box(0,-7,15,13,3+cast*3,3,p.burn);
    diamond(m,0,10,16,8,8,5,p.shade);
    diamond(m,0,10,19,5,5,2,p.fire);
    for(let i=-1;i<=1;i++) {
      const y=(i?25:32)+sin(t*9+2*i)*3+cast*5;
      span(m,[i*7,16,3],[i*9,y,-13],7,.2,p.burn);
      span(m,[i*7,18,6],[i*8,y-2,-10],4.5,.2,p.flare);
    }
  }
  function sword(m,p,t,cast) {
    m.cyl(0,0,0,2.4,2.7,23,6,p.ink);
    m.ball(0,-11,0,11,11,11,p.fire);
    m.box(0,9,0,26,6,9,p.basalt);
    m.box(0,10,0,13,6,10,p.fire);
    diamond(m,0,10,0,6,6,12,p.flare);
    for(const s of sides) {
      span(m,[s*10,9,0],[s*15,18,0],5,.15,p.red);
      m.box(s*5,26,0,5,30,6,p.rock,0,0,-s*.06);
      span(m,[s*7,13,0],[s*8,42,0],2.2,2.4,p.burn);
      span(m,[s*8,42,0],[0,55,0],2.5,.25,p.fire);
      for(let j=0;j<3;j++) {
        const u=17+j*9;
        span(m,[s*7,u,0],[s*(10+cast*6+2*cos(t*9+j)),u+7,0],3,.1,p.fire);
      }
    }
    m.box(0,27,0,6.2,31,6.7,p.fire);
    m.box(0,26,0,2.4,24,7,p.flare);
    span(m,[0,40,0],[0,57,0],8.5,.2,p.fire,4);
    for(const s of sides) m.tri([-3,40,6*s],[3,40,6*s],[0,55,1.4*s],p.flare);
  }

  const rigs=[null,
    {hip:14,foot:7,shoulder:14,arm:16,hand:27,size:6.6,head:16,chin:4,body:goblin,face:goblinFace,weapon:staff},
    {hip:17,foot:10,shoulder:22,arm:22,hand:33,size:9.5,head:13,chin:13,body:troll,face:trollFace,weapon:hammer},
    {hip:21,foot:11,shoulder:26,arm:27,hand:36,size:10,head:17,chin:6,body:ember,face:demonFace,weapon:sword}
  ];
  window.drawBoss=function(m,level,t,walk=0,swing=0,flash=0,cast=0) {
    walk=clamp(walk);swing=clamp(swing);flash=clamp(flash);cast=clamp(cast);
    const p=paints[Math.round(flash*8)],r=rigs[level];
    const gob=level===1,ice=level===2;
    const skin=gob?p.jade:ice?p.blue:p.rock,band=gob?p.gold:ice?p.hide:p.burn;
    const gait=t*(gob?10:ice?7.6:8.2);
    const step=sin(gait)*walk,rise=cos(gait)*walk,breath=.73*sin(t*4);
    const wind=ease(clamp(min(swing/.25,(.52-swing)/.27)));
    const blow=ease(clamp(min((swing-.25)/.31,(1-swing)/.44)));
    const lift=max(cast,wind),hips=r.hip+breath+2.2*rise*rise-blow*1.4;
    for(const s of sides) {
      const x=s*r.foot,y=max(0,s*rise)*5,z=s*step*7+s*blow*3;
      m.beam(x,hips+2,0,x,y+5.5,z,r.size*1.55,r.size*1.65,skin);
      m.box(x,y+4,z+2,r.size*1.79,8,r.size*2.32,ice?p.lip:gob?p.boot:p.basalt);
      m.cyl(x,y+9,z,r.size*.88,r.size*.96,3,7,band);
      if(ice)for(let i=-1;i<=1;i++) m.ball(x+i*5,y+3,z+12,6,6,7,p.snow);
    }
    m.push(0,hips,blow*3-flash*2,.05*walk+.13*blow-.12*lift-.16*flash,
      -.24*lift+.34*blow-.13*step,.067*step+.047*blow);
    m.push(0,r.shoulder,0);
    r.body(m,p,t,walk,cast);
    for(const s of sides) {
      const main=s<0,size=r.size;
      const hand=[s*(r.hand+8*lift)+(main?13*blow:0),
        -10+breath+(main?22*lift-2*blow:18*cast+4*blow),
        14-s*step*6+(main?11*blow-5*lift:-7*blow)];
      // Compensate for the resting breath and the forward lean at impact.
      if(main&&ice) hand[1]+=blow*(2.2-2*breath+4.2*walk);
      if(main&&gob) hand[1]+=blow*(3+2*walk);
      const elbow=[s*(r.hand+3+5*lift),-10+lift*12,1-step*s*5];
      span(m,[s*r.arm,1,0],elbow,size,size*.78,skin);
      span(m,elbow,hand,size*.92,size*.73,skin);
      const wrist=hand.map((q,i)=>q*.56+elbow[i]*.44);
      span(m,wrist,hand,size*1.06,size*.96,band);
      m.push(...hand);
      m.ball(0,0,0,size*2.4,size*2.6,size*2.5,skin);
      if(main) {
        const pitch=(gob?.74:ice?.99:1.07)+step*.14*(1-lift)*(1-blow)-.91*lift
          +blow*(ice?.53:.39);
        m.push(0,0,0,pitch,(level===3?-.41:-.26)+.63*blow-.18*lift,.13);
        r.weapon(m,p,t,cast);
        m.pop();
      } else {
        for(let j=-1;j<=1;j++) {
          const y=size*.52*j;
          m.box(0,y,size*.7,size*1.4,size*.48,size*.86,skin);
          if(!gob) m.box(-2,y,size*1.1,size*.56,size*.36,size*.37,ice?p.snow:p.fire);
        }
      }
      m.pop();
    }
    m.push(0,r.head+breath,r.chin,-.32+.09*blow-.08*cast,.16*lift-.18*blow+.08*step);
    r.face(m,p,t,cast);
    m.pop();
    m.pop();
    m.pop();
  };
})();
