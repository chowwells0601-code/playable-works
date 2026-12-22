// Pocket Rift. Render the little percussion kit and effects once on first unmute.
window.RiftSound = (() => {
  'use strict';
  let ctx, master, band, enabled = false, audible = false, running = false;
  let next = 0, step = 0, duckUntil = 0, duckLevel = 1;
  const kit = Object.create(null), voices = new Set(), notes = new Set();
  const recent = new Map();
  const gap = {gulp:.063, crash:.106, grow:.12, clock:.14, warn:.32, tap:.054, rush:.44, win:.96, lose:.96};
  const rate = n => 2 ** (n / 12);

  function buildKit() {
    const sr = 24000, tau = 2 * Math.PI, sin = Math.sin, exp = Math.exp;
    const pitch = (f,t) => sin(tau * f * t);
    // The integral of an exponential pitch slide keeps phase continuous.
    const bend = (a,b,k,t) => sin(tau * (b*t + (a-b)*(1-exp(-k*t))/k));
    let seed = 130919;
    function sample(key,len,rise,fn) {
      const buf = ctx.createBuffer(1, Math.ceil(len*sr), sr), pcm = buf.getChannelData(0);
      let last = 0, smooth = 0, low = 0;
      for (let i=0; i<pcm.length; i++) {
        seed = Math.imul(1664525,seed) + 1013904223 | 0;
        const t = i/sr, noise = seed/2147483648;
        smooth += (noise-smooth)*.41;
        low += (smooth-low)*.11;
        const fade = Math.min(1,t/rise,(len-t)*100);
        pcm[i] = fade * fn(t,low,smooth-low,(noise-last)*.5);
        last = noise;
      }
      kit[key] = buf;
    }
    sample('pop',.246,.003,(t,lo,mid) =>
      .65*bend(121,391.995,66,t)*exp(-20*t)
      + .23*bend(365,784,84,t)*exp(-39*t)
      + .58*mid*exp(-42*t) + lo*exp(-54*t));
    sample('suck',.217,.014,(t,lo,mid) =>
      .64*bend(302,70,24,t)*exp(-19*t) + (.9*lo+.6*mid)*exp(-23*t));
    sample('thud',.421,.002,(t,lo,mid) =>
      (.58*bend(168,53,28,t) + .23*bend(348,108,24,t) + lo)*exp(-11*t)
      + .9*mid*exp(-47*t));
    sample('chips',.322,.002,(t,lo,mid,hi) => {
      let e = 0;
      for (const impact of [0,.038,.061,.118,.188,.205]) {
        if (t>=impact) e += exp(-52*(t-impact));
      }
      return (mid*1.6 + hi*.24 + lo + pitch(733,t)*.24)*e*exp(-6*t);
    });
    sample('swirl',.671,.116,(t,lo,mid) =>
      (mid + 1.6*lo + .33*bend(105,839,4,t))*exp(-4*t)*(.7+.3*pitch(13,t)));
    sample('bell',.71,.003,(t) =>
      .74*pitch(523.251,t)*exp(-8*t) + .21*pitch(1048,t)*exp(-17*t)
      + .1*pitch(1678,t)*exp(-38*t));
    sample('bass',.49,.006,(t) =>
      (.61*pitch(110,t)+.22*pitch(220,t)+.13*pitch(330,t)*exp(-14*t))*exp(-7*t));
    sample('strum',.179,.002,(t,lo,mid) =>
      (.62*pitch(329.63,t)+.28*pitch(660,t)+.16*mid)*exp(-27*t));
    sample('pan',.545,.007,(t) =>
      .56*bend(548,523.251,95,t)*exp(-10*t) + .33*pitch(1043,t)*exp(-19*t)
      + .1*pitch(1352,t)*exp(-50*t));
    sample('kick',.22,.002,(t,lo) => .8*bend(194,74,51,t)*exp(-21*t)+lo*exp(-70*t));
    sample('rim',.11,.002,(t,lo,mid) => (.68*pitch(820,t)+mid*1.7)*exp(-51*t));
    sample('sand',.103,.006,(t,lo,mid,hi) => (hi+mid*.44)*exp(-44*t));
  }
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try { ctx = new Audio({latencyHint:'interactive'}); }
    catch (_) { ctx = new Audio(); }
    master = ctx.createGain();
    master.gain.value = 0;
    band = ctx.createGain();
    band.connect(master);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.knee.value = 8;
    limiter.ratio.value = 7;
    limiter.attack.value = .003;
    limiter.release.value = .104;
    master.connect(limiter);
    limiter.connect(ctx.destination);
    buildKit();
    return true;
  }
  function strike(key,t,gain,semi=0,music=false) {
    const group = music ? notes : voices;
    const src = ctx.createBufferSource(), amp = ctx.createGain();
    src.buffer = kit[key];
    src.playbackRate.value = rate(semi);
    amp.gain.value = gain;
    src.connect(amp);
    amp.connect(music ? band : master);
    group.add(src);
    src.onended = () => {group.delete(src); src.disconnect(); amp.disconnect();};
    src.start(t);
  }
  function clear(group) {
    for (const src of group) {
      try { src.stop(ctx.currentTime+.018); } catch (_) {}
    }
    group.clear();
  }
  function fade(param,to) {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(to,ctx.currentTime,.003);
  }
  function stopBand() {
    if (!running) return;
    running = false;
    fade(band.gain,0);
    clear(notes);
  }
  function hush() {
    if (!audible) return;
    audible = false;
    stopBand();
    fade(master.gain,0);
    clear(voices);
    recent.clear();
  }
  function wake() {
    if (!enabled || document.hidden || !ctx) return;
    if (ctx.state!=='running' && ctx.resume) Promise.resolve(ctx.resume()).catch(()=>{});
    if (!audible) fade(master.gain,.91);
    audible = true;
  }
  function set(value) {
    enabled = !!value;
    if (!enabled) { hush(); return false; }
    try {
      if ((!ctx || ctx.state==='closed') && !init()) return enabled=false;
      wake();
    } catch (_) {
      if (ctx && ctx.close) try { Promise.resolve(ctx.close()).catch(()=>{}); } catch (_) {}
      ctx = null;
      enabled = audible = running = false;
    }
    return enabled;
  }
  document.addEventListener('visibilitychange',()=>document.hidden ? hush() : wake());
  window.addEventListener('pagehide',hush);
  window.addEventListener('pageshow',wake);

  // Eight bars, with a second pass that answers only on alternate bars.
  // Each row holds a bass root, two chord notes, and the pan melody in eighths.
  const groove = [
    [41,57,64, 0,0,69,0,72,0,0,76],
    [43,59,64, 0,74,0,0,67,0,0,0],
    [40,55,62, 0,0,67,71,0,0,74,0],
    [45,60,64, 72,0,0,0,0,0,0,67],
    [38,57,65, 69,0,72,0,0,0,74,0],
    [43,59,65, 0,0,0,71,0,69,0,67],
    [36,55,64, 0,0,64,67,0,0,72,0],
    [36,57,64, 0,0,0,0,0,67,0,0]
  ];
  function score(i,t) {
    const bar = (i>>4)%8, beat = i%16, row = groove[bar];
    const hit = (key,vol,n=0,delay=0) => strike(key,t+delay,vol,n,true);
    if (beat===0 || beat===10) hit('kick',.082);
    if (beat===4 || beat===12) hit('rim',.03,beat===12?1:0,.01);
    if (!(beat%2)) hit('sand',beat%4 ? .027 : .013,bar%3-1,.005);
    if ([0,6,10,13].includes(beat)) {
      const line = beat===6 ? 7 : beat===13 ? 12 : 0;
      hit('bass',line ? .03 : .056,row[0]+line-45);
    }
    if (beat===2 || beat===9 || (bar%2===0 && beat===14)) {
      hit('strum',.029,row[1]-64);
      hit('strum',.024,row[2]-64,.009);
    }
    const key = row[3+(beat>>1)];
    if (key && !(beat%2) && (i<128 || bar%2)) hit('pan',.038,key-72);
  }
  function update(dt,playing) {
    if (!audible || document.hidden) return;
    if (!playing) { stopBand(); return; }
    const now = ctx.currentTime;
    if (!running) {
      running = true;
      step = 0;
      next = now+.032;
      duckUntil = 0;
      fade(band.gain,1);
    }
    // Keep time on the audio clock even when the renderer skips a frame.
    if (next<now-.04) next = now+.007;
    while (next<now+.21) {
      score(step,next);
      next += (step%2 ? .89 : 1.11)*60/108/4;
      step = (step+1)%256;
    }
  }
  function duck(t,level,duration) {
    if (!running || (t<duckUntil && level>duckLevel)) return;
    duckUntil = t+duration;
    duckLevel = level;
    const g = band.gain, current = g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(current,t);
    g.setTargetAtTime(level,t,.015);
    g.setTargetAtTime(1,duckUntil,.165);
  }
  function play(id,n=1) {
    if (!audible || document.hidden || !Object.prototype.hasOwnProperty.call(gap,id)) return;
    const t = ctx.currentTime;
    if (recent.has(id) && t-recent.get(id)<gap[id]) return;
    if (voices.size>=21 && ['gulp','crash','tap'].includes(id)) return;
    recent.set(id,t);
    n = Math.max(1,n|0);
    const hit = (key,vol,semi=0,offset=0) => strike(key,t+offset,vol,semi);
    const run = (keys,spacing,volume,key='bell') =>
      keys.forEach((p,i) => hit(key,volume,p,spacing*i));
    switch(id) {
      case 'gulp': {
        // Climb for the first octave, then vary the upper notes for long chains.
        const degree = [0,2,5,7,9,12,14,12,9,14,17,12];
        const interval = degree[n<=6 ? n-1 : 6+((n-7)%6)];
        duck(t,.76,.046);
        hit('suck',.098,(n%3)-1);
        hit('pop',.21,interval,.024);
        if (n%5===0) hit('bell',.058,interval-5,.067);
        break;
      }
      case 'crash': {
        const size = Math.min(n,4);
        duck(t,.46,.19);
        hit('thud',.24+size*.018,4-2*size);
        hit('chips',.19,6-size*2,.025);
        if (size>1) hit('thud',.11,-3,.112);
        if (size>2) hit('chips',.12,-7,.164);
        break;
      }
      case 'grow': {
        duck(t,.37,.38);
        const p = [0,2,4,7,9,12][Math.min(5,n-1)];
        run([-5,0,4,7].map(i=>i+p),.065,.126,'pan');
        hit('bell',.113,7+p,.202);
        hit('bass',.114,3);
        break;
      }
      case 'clock': duck(t,.56,.26); run([7,12,16],.075,.119); break;
      case 'warn': hit('rim',.115,-3); hit('pan',.114,7,.01); break;
      case 'tap': hit('pop',.144,4); break;
      case 'rush':
        duck(t,.39,.44);
        hit('swirl',.224);
        run([-12,-5,0,4,7,12],.057,.087,'pan');
        break;
      case 'win':
        duck(t,.22,1);
        run([-5,0,4,7,4,7,12],.098,.153,'pan');
        run([0,7,12],.293,.099);
        hit('bass',.132,3,.588);
        hit('bell',.071,4,.606);
        break;
      case 'lose':
        duck(t,.24,.88);
        run([0,-3,-5,-12],.157,.124,'pan');
        hit('bass',.1,-2,.471);
        break;
    }
  }
  return {set,play,update};
})();
