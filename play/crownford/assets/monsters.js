// Raiding party. The same foot origin, +Z forward axis and strike timing as the guards.
(() => {
  'use strict';
  const {sin,cos,max,min,round} = Math;
  const trim = {
    leather:'#533140', hide:'#925136', ink:'#221533', fang:'#fff5cb',
    red:'#fc2824', dark:'#af0d32', orange:'#ff9027', gold:'#ffcc50',
    steel:'#ecffff', eye:'#ffed84'
  };
  function shades(skin,chin,nose,ear) {
    const paint={...trim,skin,chin,nose,ear};
    return Array.from({length:9},(_,k)=>{
      const result={};
      for (const [part,color] of Object.entries(paint)) {
        result[part]=color.replace(/[a-f\d]{2}/gi,h=>{
          const c=parseInt(h,16);
          return round(c+(255-c)*.094*k).toString(16).padStart(2,'0');
        });
      }
      return result;
    });
  }
  const colors={
    goblin:shades('#73d633','#b7e845','#479f2c','#eb8666'),
    runner:shades('#ad5ce3','#e39bff','#63318e','#fc74a5'),
    troll:shades('#22bdc1','#82ecde','#078596','#1b889c')
  };

  function head(m,p,brute,swift,t,run) {
    m.ball(0,.35,0,brute?18.7:18,17.7,17.5,p.skin);
    m.box(0,-3.7,4,brute?11.8:9.8,5.35,7.6,swift?p.red:p.chin,-.15);
    if(!swift) {
      m.box(0,-2.87,7.65,brute?9:7,1.68,1.23,p.ink);
      m.ball(0,-.95,8,brute?6.4:5.45,4.1,brute?5:7.6,p.nose,-.39);
    } else {
      m.box(0,.04,5.89,12.64,4.68,3.5,p.ink);
    }
    for (const s of [-1,1]) {
      // Broad, swept-back ears extend beyond the skull even when seen from behind.
      m.cyl(s*(brute?8.06:9.06),1,-2.15,.17,3.64,brute?6.45:9.3,5,p.skin,
            1.13,s*2.17,-s*.35);
      if(!brute) m.tri([s*7.5,2.54,1.54],[s*12.22,3.1,-3.32],[s*8.2,-.98,1.51],p.ear);
      m.box(s*3.36,.72,swift?7.65:6.62,4.2,swift?1.78:2.85,1.57,
            swift?p.steel:p.eye,0,s*.32,s*.35);
      if(!swift) {
        m.box(s*2.93,.5,7.51,1.74,2.47,1.1,p.ink,0,s*.3);
        m.cyl(s*(brute?4.48:3.36),brute?-1.76:-2.72,8.33,0,
              brute?1.83:1.14,brute?6.76:3.84,5,p.fang,.10,-s*.05,-s*.18);
      }
    }
    if (brute) {
      m.cyl(0,3,.1,7.7,8.3,2.9,9,p.red);
      m.box(0,3,7.98,2.7,2.7,1.3,p.gold,0,0,.785);
      m.cyl(0,7,-2,3.72,2.7,3.6,7,p.red,-.25);
      m.ball(0,9.36,-3.68,9,6.55,10.3,p.dark,-.13);
    } else if(swift) {
      m.cyl(0,3.24,0,6.66,8.26,2.68,8,p.nose);
      m.ball(0,5.9,-2.2,12.67,7.66,16.9,p.skin,.3);
      m.ball(0,8.69,-6.7,5.57,6.38,12.43,p.chin,.46);
    } else {
      m.push(0,6,0,-.15+.08*run*cos(17*t),.05*sin(10*t));
      m.box(0,1.66,-.45,4.58,5.2,11.7,p.red,.12);
      m.ball(0,3.6,-1,5.36,5.74,14.4,p.orange,.22);
      m.box(0,.56,-6.7,4.31,4.84,4.74,p.red,-.58);
      m.pop();
    }
  }

  function blade(m,p,length) {
    m.box(0,2.49,0,5.8,1.64,2.65,p.gold);
    m.cyl(0,3.15+length*.5,0,.07,2.57,length,4,p.steel);
    m.box(0,4.1,0,3.6,3.1,1.1,p.steel);
  }
  function club(m,p) {
    m.cyl(0,5,0,1.9,1.28,16.2,6,p.fang);
    m.cyl(0,4.57,0,2,2,3.23,6,p.red);
    for (const s of [-1,1]) m.ball(s*1.72,13.8,0,6.87,7.58,7.45,p.fang);
  }
  function scarf(m,p,t,run,cut) {
    m.cyl(0,7.24,.22,6.26,6.77,3.68,8,p.red);
    m.ball(1.59,7.45,-5.35,7.3,6.74,6.7,p.dark);
    // Two articulated strips stream out when sprinting and bunch up at rest.
    for (const s of [-1,1]) {
      const wave=sin(t*11+s)*.21;
      m.push(1.4,7.6,-5.6,-.55+run*.54+wave,-s*.37+.25*cut,s*.2);
      m.box(0,0,-4.19,4.45,1.45,9.14,p.red);
      m.push(0,0,-8.3,.15+wave,-s*.15);
      m.box(0,0,-3.42,3.84,1.22,7.47,s>0?p.red:p.dark);
      m.pop();
      m.pop();
    }
  }

  const smooth = u => u*u*(3-2*u);
  window.drawMonster = function drawMonster(m,kind,t,walk=0,swing=0,flash=0) {
    const brute=kind==='troll',swift=kind==='runner';
    const p=colors[kind][round(min(1,max(0,flash))*8)];
    const phase=t*(brute?11.8:swift?21:16.35);
    const step=sin(phase)*walk,lift=cos(phase)*walk;
    const wind=swing<.26?smooth(swing/.26):swing<.5?smooth((.5-swing)/.24):0;
    const cut=swing<.26?0:swing<.55?smooth((swing-.26)/.29):smooth((1-swing)/.45);
    const breath=.27*sin(t*5.5);
    const hip=8.82+lift*lift*(swift?1.9:1.25)+breath-wind*.78-.7*cut;
    m.push(0,0,0,0,0,0,brute?1.35:swift?1.02:1);
    for (const s of [-1,1]) {
      const x=s*(brute?3.48:2.73);
      const z=s*(step*(swift?5.66:3.68)+cut*1.55);
      const h=max(0,lift*s)*(swift?4.42:3)+.72*max(0,-lift*s);
      m.beam(x,hip,0,x,h+2.32,z,brute?4.72:3.75,brute?4.96:3.45,brute?p.skin:p.ink);
      m.box(x,h+1.84,z+.54,brute?5.28:4.14,3.67,6,p.leather,.235*lift*s);
    }
    const lean=walk*(swift?.29:.12)+cut*.21-.21*wind-.28*flash;
    m.push(0,hip,cut*2.67-flash,lean,-wind*.55+cut*(swift?.19:.56)-step*.19,step*.1);
    m.cyl(0,3.33,0,brute?7.61:5.23,brute?5.33:4.6,9.03,8,swift?p.ink:p.skin);
    if(brute) {
      m.cyl(0,-.12,0,5.28,7.17,5.5,7,p.hide);
      m.cyl(0,1.72,0,5.99,6.43,1.73,8,p.leather);
      m.box(0,-.11,6.31,5.72,6.61,1.34,p.red,-.16);
    } else if (swift) scarf(m,p,t,walk,cut);
    else {
      m.cyl(0,.72,0,4.96,5.83,4.36,8,p.red);
      m.box(0,2,-4.38,8.21,9.02,2.4,p.dark,.2+walk*.2);
    }
    for(const s of [-1,1]) {
      const striking=swift||s<0;
      const reach=striking?cut:-.46*cut;
      const x=s*((brute?8.32:8.03)-2.07*reach);
      const y=(brute?1.68:3.08)+(striking?wind*4.93:0)-step*s*.69;
      const z=4.19+reach*6.34-wind*(striking?4.32:0)-s*step*(swift?4.62:3);
      m.beam(s*4.64,6.11,0,x,y,z,brute?6:3.94,brute?6.35:3.8,p.skin);
      if(brute) m.ball(s*6.63,5.57,.57,10.42,11.05,11.29,p.skin);
      m.ball(x,y,z,brute?8.24:6,brute?8.6:6.2,brute?8.43:5.96,brute?p.chin:p.leather);
      if (striking) {
        const pitch=(brute?.96:1.3)+cut*(brute?.33:.14)-wind*1.22-lean*.68;
        const yaw=s*((brute?.145:.21)+.34*wind-cut*(swift?.61:.5));
        m.push(x,y,z,pitch,yaw,-s*.09);
        if (brute) club(m,p);
        else blade(m,p,swift?12.9:10.7);
      } else if(brute) {
        m.push(x,y+1.99,z-1.11,-.68);
        m.cyl(0,0,0,4.14,4.25,2.94,7,p.red);
      } else {
        m.push(x,y+1.11,z+1.98,.98+step*.19,.56+cut*.18);
        m.cyl(0,0,0,5.83,5.44,2.02,8,p.leather);
        m.cyl(0,1.28,0,5.06,5.18,1.52,8,p.red);
        m.cyl(0,2.64,0,.15,2.34,3.15,6,p.gold);
      }
      m.pop();
    }
    m.push(0,11.4+breath,1.44,-.31-lean*.46,wind*.34-cut*.28+step*.14);
    head(m,p,brute,swift,t,walk);
    m.pop();
    m.pop();
    m.pop();
  };
})();
