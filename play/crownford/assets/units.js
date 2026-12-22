// Crownford miniature rig. All parts are drawn relative to the feet, looking along +Z.
(() => {
  'use strict';
  const {cos, sin, max, PI} = Math;
  const steel = {
    boot:'#342639', mail:'#525169', face:'#14152b', silver:'#e7f5ff', edge:'#98accf',
    gold:'#ffba2c', light:'#fff49e', brass:'#b45814', bone:'#fff0ca', eye:'#ffdf65'
  };
  const scarlet = {
    ...steel, coat:'#dc2227', enamel:'#ff3a28', rim:'#ff7241', shade:'#8d1328',
    plume:'#941731', tip:'#ffae48', boss:'#ffe68b'
  };
  const blue = {
    ...steel, coat:'#114ed0', enamel:'#256cff', rim:'#64bfff', shade:'#162878',
    plume:'#16c2ff', tip:'#a3ffff', boss:'#ffe963', eye:'#8cffff'
  };
  // Small fixed palettes avoid allocating or parsing colours for each hit.
  function palette(base) {
    return Array.from({length:9}, (_,i) => {
      const p = {};
      for (const [key,color] of Object.entries(base)) {
        p[key] = color.replace(/[a-f\d]{2}/gi, pair => {
          const n = parseInt(pair,16);
          return Math.round(n+(255-n)*i*.093).toString(16).padStart(2,'0');
        });
      }
      return p;
    });
  }
  const paints = {
    grunt:palette(scarlet), guard:palette(blue),
    heavy:palette({...scarlet, plume:'#372b42', mail:'#393851', eye:'#fff877'}),
    hero:palette({...blue, rim:'#68d5ff', mail:'#d38b22', eye:'#a9ffff'}),
    boss:palette({...scarlet, coat:'#ac1227', shade:'#590f2a', plume:'#30142b',
      enamel:'#f0291c', rim:'#ff6e25', mail:'#402437', eye:'#ff9314'})
  };
  const sizes = {grunt:1,guard:1,hero:1.68,heavy:1.25,boss:2.08};

  // The pleats share seams, so the hem can flutter independently of the clasp.
  function mantle(m, p, t, walk, cut, royal) {
    const left = [-5,6,-3], right = [5,6,-3], neck = [0,6,-5];
    const sway = sin(t*5)*1.25 + cut*3;
    const reach = -11.5 - 6*walk - 3*cut;
    const lift = -5 + 5*walk + 2*cut;
    let prev, a;
    for (let i=0;i<=4;i++) {
      const x = (i-2)*4.35 + sway;
      const y = lift + sin(t*7-i)*(.75+walk) + (i%2)*1.6;
      const z = reach + Math.abs(i-2);
      const b = [x,y,z], anchor = i<2 ? left : right;
      if (i) m.tri(prev,b,neck, i===1?p.shade:i===3?p.enamel:p.coat);
      if (i===0 || i===4) m.tri(anchor,b,neck,p.coat);
      const inner = [x*.94,y+.74,z+.8];
      if (i) {
        m.tri(prev,b,inner,royal?p.gold:p.brass);
        m.tri(prev,inner,a,royal?p.light:p.gold);
      }
      prev = b;
      a = inner;
    }
  }

  function crown(m,p) {
    m.cyl(0,4.1,0,8.6,8,2.9,10,p.gold);
    m.cyl(0,3.05,0,8.3,8.5,.86,10,p.light);
    m.cyl(0,5.85,0,6.8,8.7,1.35,10,p.brass);
    m.cyl(0,6.85,0,4.1,6.8,2.2,10,p.coat);
    m.ball(0,8.15,0,5,3.2,5,p.gold);
    for(let i=0;i<6;i++) {
      m.push(0,0,0,0,i*PI/3);
      const top = [0,i===0?12.35:10.55,9.25];
      const a = [-4.36,5,7.5], b = [4.36,5,7.5], mid = [0,5,9.17];
      m.tri(a,mid,top,p.light);
      m.tri(mid,b,top,p.gold);
      m.tri(a,b,top,p.gold);
      m.ball(...top,2.35,2.35,2.35,p.light);
      m.pop();
    }
    m.box(0,6.15,9.35,3.25,3.25,1.55,p.plume,0,0,PI/4);
  }

  function helm(m,p,king,horned,lord,t,walk) {
    // The helmet tips up, keeping the eyes visible from a high camera.
    m.cyl(0,-1.45,0,7.35,6.55,6.95,8,p.face);
    m.cyl(0,-4.47,0,6.95,5.35,2.3,8,king?p.gold:p.shade);
    m.cyl(0,2.8,0,7.35,7.96,3.9,8,p.enamel);
    m.cyl(0,1.63,0,8.1,8.25,1.35,8,king?p.gold:horned?p.mail:p.rim);
    for(const s of [-1,1]) {
      m.box(s*2.65,-1.15,6.55,1.94,3.28,1.35,p.eye,0,s*.3,s*(horned?-.33:.06));
      m.box(s*6.85,-1.25,1.2,2.36,7,7,p.coat,.04,s*.16,-s*.11);
    }
    if(king) {
      crown(m,p);
      return;
    }
    m.cyl(0,5.2,0,4.35,7.4,2.45,8,p.enamel);
    if(horned) {
      for(const s of [-1,1]) {
        m.beam(s*5,2.8,0,s*10.1,3.7,.25,3.4,3.6,lord?p.gold:p.edge);
        m.cyl(s*10.85,6.3,.52,.1,2.47,7,5,p.bone,.1,0,-s*.29);
      }
      m.box(0,2,.15,2.4,1.95,16.8,lord?p.gold:p.mail);
      m.box(0,5.86,0,2.8,1.9,12,lord?p.gold:p.mail);
      if(lord) {
        m.box(0,2.7,8.55,3.5,3.5,1.1,p.gold,0,0,PI/4);
        m.box(0,2.7,9.28,2.1,2.1,1,p.eye,0,0,PI/4);
        for(let j=-1;j<=1;j++) m.cyl(0,8.8,-j*4,.1,1.96,5.6,5,p.gold,-j*.38);
      }
    } else {
      m.box(0,6.25,-1,3.5,1.65,6.5,p.shade);
      m.push(0,7,-1,.10+walk*.16*cos(t*14),.12*sin(t*10));
      m.box(0,.77,-1,3.5,3.8,7.3,p.plume,.24);
      m.box(0,.2,-5.45,3.42,2.5,4.88,p.tip,-.66);
      m.pop();
    }
  }

  function shield(m,p,king,horned,lord) {
    m.cyl(0,0,0,6.85,6.25,2.65,8,king||lord?p.gold:p.edge);
    m.cyl(0,1.58,0,5.6,5.9,1.5,8,p.coat);
    if(king||lord) {
      m.box(0,2.38,0,5.9,1.28,5.9,p.light,0,PI/4);
      m.ball(0,3,0,4.8,2.85,4.8,king?p.plume:p.rim);
    } else {
      m.cyl(0,2.7,0,1.75,3,1.9,6,horned?p.mail:p.boss);
    }
  }

  function weapon(m,p,king,horned,lord) {
    m.box(0,1.22,0,2.1,7,2.1,p.boot);
    if(lord) {
      // The boss carries a wide, split-edged axe.
      m.cyl(0,9,0,1.32,1.1,22,7,p.brass);
      m.cyl(0,15,0,2.65,2.65,8,8,p.gold);
      m.cyl(0,20,0,.05,2.75,5,5,p.light);
      for (const s of [-1,1]) {
        m.box(s*4.4,15,0,6.4,6.65,3.25,p.mail);
        m.box(s*7,15,0,2.85,10.25,3.4,p.shade);
        m.box(s*8.75,15,0,1.54,11.5,2,p.silver);
        m.box(s*5,15,0,2,2,4.4,p.eye,0,0,.785);
      }
    } else if(horned) {
      m.cyl(0,7,0,1.6,1.28,16,6,p.brass);
      m.cyl(0,13,0,4.2,3.5,6.7,6,p.edge);
      m.cyl(0,14,0,4.56,4.56,2.85,6,p.mail);
      m.cyl(0,17,0,0,3.2,4,6,p.silver);
    } else {
      m.box(0,3,0,king?11:7.35,2.25,2.89,p.gold);
      const w = king?5.65:3.95, length = king?15.45:10;
      m.box(0,3.9+length*.5,0,w,length,1.94,king?p.gold:p.edge);
      m.cyl(0,5.93+length,0,0,w*.69,4.55,4,king?p.light:p.silver,0,.785);
      m.box(0,3.58+length*.5,.14,w*.55,length+.6,2.52,king?p.light:p.silver);
      if (king) {
        m.ball(0,-2.6,0,3.3,3.3,3.3,p.gold);
        m.box(0,3,0,3.62,3.62,3.9,p.plume,0,0,PI/4);
        for(const s of [-1,1]) m.box(s*4.8,4.02,0,2.2,4,2.25,p.light,0,0,-s*.47);
      }
    }
  }

  const ease = x => x*x*(3-2*x);
  window.drawUnit = function drawUnit(m,kind,t,walk=0,swing=0,flash=0) {
    const king=kind==='hero', lord=kind==='boss', horned=lord||kind==='heavy';
    const p=paints[kind][Math.round(flash*8)];
    const phase=t*(lord?10:horned?12:king?14:16);
    const stride=sin(phase)*walk, rise=cos(phase)*walk;
    const breath=.24*sin(t*4.7);
    // Anticipate, cut through the target at mid-swing, then return to guard.
    const wind = swing<.27 ? ease(swing/.27) : swing<.5 ? ease((.5-swing)/.23) : 0;
    const cut = swing<.27 ? 0 : swing<.58 ? ease((swing-.27)/.31) : ease((1-swing)/.42);
    const hips=8.55+1.05*rise*rise+breath-.78*wind-.55*cut;
    m.push(0,0,0,0,0,0,sizes[kind]);
    for(const s of [-1,1]) {
      const knee=max(0,rise*s)*3.1+max(0,-rise*s)*.76, z=s*stride*4 + s*cut*1.8;
      m.beam(s*2.5,hips+.5,0,s*2.9,knee+2,z,3.38,3.75,p.mail);
      m.box(s*2.9,knee+1.85,z+.68,4.4,3.7,6.3,p.boot,.25*rise*s);
    }
    m.push(0,hips,cut*2-flash,walk*.09+cut*.22-wind*.13-flash*.23,
      -wind*.52+cut*.57-stride*.15, stride*.065+.09*cut);
    m.cyl(0,3,0,5.87,5.16,9,8,p.coat);
    m.cyl(0,.64,0,5.66,5.66,1.76,8,king?p.gold:p.boot);
    if(king||lord) mantle(m,p,t,walk,cut,king);
    else m.box(0,1,-5.45,10.2,9.5,2.6,p.shade,.22+walk*.14);
    for(const s of [-1,1]) {
      const striking=s<0;
      const x=s*9.5+(striking?3*cut:0);
      const y=2.8+(striking?wind*4.3-cut*1.25:cut*.58);
      const z=4.7-stride*s*2.95+(striking?cut*5.66-wind*4:-cut*3.4);
      m.beam(s*5,5.6,0,x,y,z,3.83,3.57,p.mail);
      m.ball(s*6.75,5.32,1.5,8.7,8.5,9.27,king||lord?p.gold:p.enamel);
      m.box(x,y,z,4.6,4.82,4.88,p.boot,.25);
      if (striking) {
        // Blend away the arm swing when striking. The blade clears the ground
        // even at full extension while the torso leans into a running attack.
        const pitch=1.11+cut*.24-wind*1.26+stride*.182*(1-cut)-walk*.09;
        m.push(x,y,z,pitch,-.28+cut*.65-wind*.36,.11);
        weapon(m,p,king,horned,lord);
      } else {
        m.push(x+1,y+1.1,z+2.62,.98+stride*.17,.59+cut*.24);
        shield(m,p,king,horned,lord);
      }
      m.pop();
    }
    m.push(0,11.96+breath,.96,-.26+cut*.07,.32*wind-.39*cut+stride*.1);
    helm(m,p,king,horned,lord,t,walk);
    m.pop();
    m.pop();
    m.pop();
  };
})();
