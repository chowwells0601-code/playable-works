// Pepper Pier. Original seaside swing and kitchen foley, synthesized on first unmute.
window.PierSound = (() => {
  'use strict';
  let ctx, master, music, enabled = false, awake = false, running = false;
  let next = 0, step = 0, duckUntil = 0, duckLevel = 1;
  const bank = Object.create(null), recent = Object.create(null);
  const players = new Set(), fx = new Set();
  const gaps = {tap:.047, pick:.055, pour:.082, sell:.073, tip:.112, hire:.39, ready:.37, warn:.34, win:.8, lose:.8};

  // Short mono instrument samples. The two mandolin strings beat against one another.
  function makeBank() {
    const sr = 24000, pi2 = 2*Math.PI, {sin,exp} = Math;
    const tone = (hz,t)=>sin(pi2*hz*t);
    const glide = (a,b,k,t)=>sin(pi2*(b*t+(a-b)*(1-exp(-k*t))/k));
    let seed = 490381;
    function render(key,len,rise,fn) {
      const sample = ctx.createBuffer(1,Math.ceil(len*sr),sr), data = sample.getChannelData(0);
      let lp = 0, mid = 0, last = 0;
      for (let i=0;i<data.length;i++) {
        const t = i/sr;
        seed = Math.imul(seed,1664525)+1013904223|0;
        const noise = seed/2147483648;
        mid += .56*(noise-mid);
        lp += .12*(mid-lp);
        const envelope = Math.min(1,t/rise,Math.max(0,(len-t)*80));
        data[i] = envelope*fn(t,mid-lp,lp,(noise-last)*.5);
        last = noise;
      }
      bank[key] = sample;
    }
    // Reference pitches E5, A2 and C4 respectively.
    render('mandolin',.59,.002,(t,m)=>
      .36*(tone(658.17,t)+tone(660.39,t))*exp(-7.8*t)
      +.21*tone(1319,t)*exp(-11*t)+.13*tone(1981,t)*exp(-18*t)
      +(.096*tone(2632,t)+.5*m)*exp(-65*t));
    render('bass',.58,.006,(t,m,l)=>
      (.57*glide(114,110,49,t)+.29*tone(220,t))*exp(-6.3*t)
      +.16*tone(330.4,t)*exp(-11*t)+(.45*l+.24*m)*exp(-70*t));
    render('guitar',.28,.003,(t,m,l)=>
      (.59*tone(261.63,t)+.26*tone(523.42,t)+.13*tone(785,t))*exp(-15*t)
      +(.51*m+.31*l)*exp(-55*t));
    render('sweep',.225,.032,(t,m,l,h)=>
      (.94*m+.41*h+.23*l)*exp(-11*t));
    render('brush',.098,.004,(t,m,l,h)=> (.93*h+.74*m)*exp(-35*t));
    render('board',.134,.0015,(t,m,l)=>
      (.52*tone(529,t)+.24*tone(889,t)+m*1.08+.86*l)*exp(-43*t));
    render('tray',.178,.0015,(t,m,l)=>
      (.58*glide(270,139,80,t)+.3*tone(334,t)+1.18*l+.69*m)*exp(-29*t));
    render('fizz',.253,.042,(t,m,l,h)=>
      (.82*m+1.3*l+.27*h)*(.85+.15*tone(31,t))*exp(-6*t));
    render('drip',.114,.002,t=>
      .81*glide(319,885,23,t)*exp(-34*t)+.13*glide(638,1770,23,t)*exp(-48*t));
    render('drawer',.175,.002,(t,m,l,h)=>{
      const e = exp(-55*t)+(t>.045?.83*exp(-49*(t-.045)):0)+(t>.072?.32*exp(-72*(t-.072)):0);
      return (.75*m+.91*l+.22*h+.33*tone(183,t))*e;
    });
    // Tuned brass register bell (C6) and ceramic service bell (G5).
    render('coin',.37,.0018,t=>.68*tone(1046.5,t)*exp(-14*t)
      +.23*tone(2113,t)*exp(-26*t)+.085*tone(3117,t)*exp(-33*t));
    render('oven',.72,.002,t=>.42*(tone(782,t)+tone(786,t))*exp(-6.6*t)
      +.17*tone(1996,t)*exp(-12*t)+.055*tone(2896,t)*exp(-18*t));
    render('pluck',.266,.002,t=>.72*glide(552,523.25,92,t)*exp(-15.8*t)
      +.19*tone(1048,t)*exp(-24*t)+.09*tone(1574,t)*exp(-55*t));
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try { ctx = new Audio({latencyHint:'interactive'}); }
    catch (_) { ctx = new Audio(); }
    master = ctx.createGain();
    master.gain.value = 0;
    music = ctx.createGain();
    music.connect(master);
    if (ctx.createDynamicsCompressor) {
      const limit = ctx.createDynamicsCompressor();
      limit.threshold.value = -12;
      limit.knee.value = 6;
      limit.ratio.value = 6;
      limit.attack.value = .003;
      limit.release.value = .12;
      master.connect(limit);
      limit.connect(ctx.destination);
    } else master.connect(ctx.destination);
    makeBank();
    return true;
  }
  function hit(name,t,vol,semitones=0,song=false) {
    const group = song ? players : fx;
    const source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = bank[name];
    source.playbackRate.value = Math.pow(2,semitones/12);
    level.gain.value = vol;
    source.connect(level);
    level.connect(song ? music : master);
    source.onended = () => {group.delete(source); source.disconnect(); level.disconnect();};
    group.add(source);
    source.start(t);
  }
  function fade(param,value) {
    const t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(value,t,.004);
  }
  function stop(group) {
    const t = ctx.currentTime+.023;
    for (const source of group) {
      try { source.stop(t); } catch (_) {}
    }
    group.clear();
  }
  function stopMusic() {
    if (!running) return;
    running = false;
    fade(music.gain,0);
    stop(players);
  }
  function hush() {
    if (!awake) return;
    awake = false;
    stopMusic();
    fade(master.gain,0);
    stop(fx);
    for (const id in recent) delete recent[id];
  }
  function wake() {
    if (!enabled || document.hidden || !ctx) return;
    if (ctx.state!=='running' && ctx.resume) Promise.resolve(ctx.resume()).catch(()=>{});
    if (!awake) fade(master.gain,.96);
    awake = true;
  }
  function set(value) {
    enabled = !!value;
    if (!enabled) {hush();return false;}
    try {
      if ((!ctx || ctx.state==='closed') && !init()) return enabled=false;
      wake();
    } catch (_) {
      if (ctx && ctx.close) try { Promise.resolve(ctx.close()).catch(()=>{}); } catch (_) {}
      ctx = null;
      awake = enabled = running = false;
    }
    return enabled;
  }
  window.addEventListener('pagehide',hush);
  window.addEventListener('pageshow',wake);
  document.addEventListener('visibilitychange',()=>document.hidden ? hush() : wake());

  // C6 / A7 / Dm7 / G9. Four walking bass notes, three muted guitar tones,
  // then eight swung mandolin steps. Sparse turnarounds leave room for the till.
  const song = [
    [36,40,43,47, 52,57,60, 0,0,67,69,72,0,76,0],
    [45,49,52,40, 55,61,64, 0,0,73,0,69,0,0,67],
    [38,41,45,42, 53,57,60, 65,0,69,72,0,0,74,0],
    [43,47,50,35, 53,57,59, 0,71,0,0,67,0,0,0],
    [36,40,43,44, 52,57,60, 0,0,72,0,76,0,79,0],
    [45,49,52,40, 55,61,64, 81,0,0,79,76,0,73,0],
    [38,41,45,42, 53,57,60, 74,0,0,0,0,0,72,69],
    [43,38,43,35, 53,57,59, 71,0,67,0,0,0,0,0],
    [41,45,48,40, 52,57,60, 69,0,72,0,0,74,76,0],
    [38,41,44,35, 53,56,60, 0,0,72,0,68,0,0,0],
    [36,43,47,44, 52,55,59, 67,0,0,64,0,0,67,71],
    [45,49,52,40, 55,61,64, 69,0,0,0,0,0,0,0],
    [38,41,45,42, 53,57,60, 0,0,65,69,72,0,74,0],
    [43,47,50,35, 53,57,59, 0,0,71,0,67,0,0,69],
    [36,40,43,47, 52,55,60, 72,0,0,0,0,67,64,0],
    [43,38,43,35, 53,57,59, 62,0,0,0,0,0,0,0]
  ];
  function tick(i,t) {
    const row = song[(i>>3)%16], beat = i%8, bar = (i>>3)%16;
    const note = (name,vol,semi=0,d=0) => hit(name,t+d,vol,semi,true);
    if (!(beat%2)) {
      note('bass',beat%4===0?.061:.039,row[beat>>1]-45);
      note(beat%4?'sweep':'brush',beat%4?.024:.011);
    } else if (beat===3 || beat===7) note('brush',.014,bar%2);
    if (beat===2 || beat===6 || (bar%4===3 && beat===5)) {
      const v = beat===5?.015:.031;
      note('guitar',v,row[4]-60);
      note('guitar',v*.86,row[5]-60,.009);
      note('guitar',v*.79,row[6]-60,.018);
    }
    const key = row[7+beat];
    if (key) {
      note('mandolin',.041,key-76);
      if (bar%4===0 && beat===6 || bar===14 && beat===0) {
        for (let j=1;j<=4;j++) note('mandolin',.021-j*.002,key-76+.048*(j%2),.078*j);
      }
    }
  }
  function update(dt,playing) {
    if (!awake || document.hidden) return;
    if (!playing) {stopMusic();return;}
    const t = ctx.currentTime;
    if (!running) {
      running = true;
      step = 0;
      next = t+.02;
      duckUntil = 0;
      fade(music.gain,1);
    }
    if (next<t-.048) next=t+.008;
    while (next<t+.185) {
      tick(step,next);
      next += (step%2===0?.601:.399)*60/129;
      step = (step+1)%128;
    }
  }
  function duck(t,vol,dur) {
    if (!running || t<duckUntil && vol>duckLevel) return;
    duckUntil=t+dur;duckLevel=vol;
    const g=music.gain, a=g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(a,t);
    g.setTargetAtTime(vol,t,.013);
    g.setTargetAtTime(1,duckUntil,.12);
  }
  function play(id,n=1) {
    if (!awake || document.hidden || !Object.prototype.hasOwnProperty.call(gaps,id)) return;
    const t=ctx.currentTime;
    if (t-recent[id]<gaps[id]) return;
    if (fx.size>=22 && ['pick','pour','sell','tap','ready'].includes(id)) return;
    recent[id]=t;
    n=Math.max(1,n|0);
    const fxAt=(name,v,d=0,s=0)=>hit(name,t+s,v,d);
    const phrase=(name,notes,v,interval,delay=0)=>notes.forEach((d,i)=>fxAt(name,v,d,delay+interval*i));
    switch (id) {
      case 'tap':
        fxAt('board',.11,2);fxAt('pluck',.091,-5,.008);
        break;
      case 'pick': {
        const p=[-5,0,2,4,7,9][Math.min(n-1,5)];
        fxAt('tray',.165,p*.31);
        fxAt('pluck',.166,p,.024);
        break;
      }
      case 'pour':
        fxAt('fizz',.171,n%3);
        phrase('drip',[-5,0,4,7],.126,.041,.012);
        fxAt('pluck',.113,4,.13);
        break;
      case 'sell': {
        const p=[0,2,4,7,9,12,9,7][(n-1)%8];
        duck(t,.64,.1);
        fxAt('drawer',.144,(n%3)-1);
        fxAt('pluck',.16,p-5,.017);
        fxAt('coin',.122,p-5,.066);
        break;
      }
      case 'tip':
        duck(t,.51,.22);
        phrase('coin',[-8,-5,0],.114,.061);
        fxAt('oven',.074,5,.132);
        break;
      case 'hire':
        duck(t,.39,.46);
        phrase('mandolin',[-12,-9,-7,-4,0],.137,.07);
        fxAt('bass',.137,3);
        fxAt('oven',.125,5,.285);fxAt('coin',.085,4,.35);
        break;
      case 'ready':fxAt('oven',.12);fxAt('tray',.081,2);break;
      case 'warn':fxAt('board',.124,-2);fxAt('pluck',.128,2,.01);break;
      case 'win':
        duck(t,.26,.86);
        phrase('mandolin',[-9,-4,0,3,0,3,8],.152,.091);
        phrase('bass',[3,-2,3],.112,.273);
        fxAt('coin',.085,0,.28);fxAt('oven',.134,5,.56);
        break;
      case 'lose':
        duck(t,.31,.8);
        phrase('guitar',[9,8,7,0],.133,.165);
        phrase('pluck',[-3,-4,-5,-12],.124,.165);
        fxAt('bass',.103,-9,.496);
        break;
    }
  }
  return {set,play,update};
})();
