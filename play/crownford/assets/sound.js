// Crownford • pitched timber, steel, field drums and a hunting-horn call.
// Sources and the short castle-wall echoes are generated entirely in memory.
window.SFX = (() => {
  'use strict';
  let ctx, master, action, detail, noise, enabled = false;
  const sources = new Set(), last = new Map();
  const gaps = {
    build:.09, upgrade:.12, coin:.073, leap:.18, slam:.19, slash:.105,
    bow:.115, gun:.15, blast:.145, hit:.094, hurt:.26, wave:.62,
    boss:1.05, win:1.4, lose:1.4, deny:.18,
    summon:.38, frost:.46, magma:.16, break:.16, select:.065
  };
  const background = new Set(['bow', 'gun', 'hit', 'blast']);
  const random = (lo, hi) => lo + Math.random() * (hi - lo);

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio({latencyHint:'interactive'});
    master = ctx.createGain();
    master.gain.value = 0;
    action = ctx.createGain();
    detail = ctx.createGain();
    detail.gain.value = .7;
    const cut = ctx.createBiquadFilter();
    cut.type = 'highpass';
    cut.frequency.value = 39;
    cut.Q.value = .55;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 9;
    comp.ratio.value = 5;
    comp.attack.value = .003;
    comp.release.value = .125;
    action.connect(cut);
    detail.connect(cut);
    // Two quiet early reflections give the horns and metal some space.
    for (const [time, level] of [[.052, .098], [.097, .053]]) {
      const delay = ctx.createDelay(.13), send = ctx.createGain();
      const wall = ctx.createBiquadFilter();
      wall.type = 'lowpass';
      wall.frequency.value = 2300;
      delay.delayTime.value = time;
      send.gain.value = level;
      action.connect(delay).connect(wall).connect(send).connect(cut);
    }
    cut.connect(comp).connect(master).connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.2), ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
  }

  function enable(on) {
    if (!on) {
      if (!enabled) return;
      enabled = false;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0, t, .004);
      for (const source of sources) source.stop(t + .026);
      last.clear();
      return;
    }
    if (!ctx) {
      try { init(); } catch { ctx = null; }
    }
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (enabled) return;
    enabled = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(.83, ctx.currentTime, .004);
  }

  function play(name) {
    if (!enabled || !Object.prototype.hasOwnProperty.call(gaps, name)) return;
    const now = ctx.currentTime;
    if (now - (last.get(name) ?? -Infinity) < gaps[name]) return;
    const distant = background.has(name);
    if (distant && sources.size >= 32) return;
    if (sources.size >= 56 && name !== 'win' && name !== 'lose') return;
    last.set(name, now);
    const bus = distant ? detail : action;
    // One slight pitch offset per action keeps each material recognizable.
    const p = random(.94, 1.06);
    function voice(type, delay, startHz, endHz, length, gain, attack = .003, hold = 0, q = .85) {
      const air = type === 'noise';
      const src = air ? ctx.createBufferSource() : ctx.createOscillator();
      const env = ctx.createGain();
      const t = now + delay;
      let hz;
      if (air) {
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = startHz;
        filter.Q.value = q;
        hz = filter.frequency;
        src.connect(filter).connect(env);
      } else {
        src.type = type;
        hz = src.frequency;
        src.connect(env);
      }
      hz.setValueAtTime(startHz, t);
      hz.exponentialRampToValueAtTime(endHz, t + length * .72);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(gain, t + attack);
      if (hold) env.gain.linearRampToValueAtTime(gain * .8, t + attack + hold);
      env.gain.exponentialRampToValueAtTime(.0001, t + length);
      env.connect(bus);
      sources.add(src);
      src.onended = () => sources.delete(src);
      if (air) src.start(t, random(0, .48));
      else src.start(t);
      src.stop(t + length + .01);
    }
    const air = (t, a, b, len, g, rise, q) => voice('noise', t, a*p, b*p, len, g, rise, 0, q);
    const tone = (t, f, len, g) => voice('sine', t, f, f, len, g);
    function wood(t, f, g) {
      voice('triangle', t, f*p, f*p*.68, .104, g);
      tone(t, f*1.68*p, .064, g*.44);
      air(t, 1560, 780, .062, g*.73);
    }
    function steel(t, f, len, g) {
      tone(t, f, len, g);
      tone(t, f*1.463, len*.63, g*.37);
      tone(t+.002, f*2.71, len*.31, g*.17);
    }
    function drum(t, g) {
      voice('sine', t, 148*p, 63*p, .34, g);
      voice('triangle', t, 227*p, 97*p, .152, g*.45);
      air(t, 680, 175, .191, g*.78);
    }
    // Pitched calls share D as their home note. The brass swells in
    // from just under pitch with a bright second harmonic at the attack.
    function horn(t, semitone, len, g) {
      const f = 146.832 * 2 ** (semitone/12);
      voice('triangle', t, f*.986, f, len, g, .026, len*.44);
      voice('sine', t, f*1.985, f*2, len*.89, g*.55, .045, len*.28);
      voice('sine', t, f*3, f*3.002, len*.65, g*.23, .038, len*.19);
    }
    function duck(duration) {
      detail.gain.cancelScheduledValues(now);
      detail.gain.setTargetAtTime(.23, now, .012);
      detail.gain.setTargetAtTime(.7, now + duration, .075);
    }

    switch (name) {
      case 'build':
        wood(0, 416, .138);
        wood(.087, 317, .14);
        wood(.176, 236, .158);
        steel(.178, 880, .24, .059);
        break;
      case 'upgrade':
        wood(0, 350, .13);
        [587.33, 739.99, 880, 1174.66].forEach((f,i) => steel(.04+i*.066, f, .35, .079));
        air(.02, 500, 3600, .31, .112, .12);
        break;
      case 'coin':
        tone(0, 1318.5, .095, .071);
        tone(.034, 1760, .225, .089);
        tone(.035, 3598, .115, .021);
        air(0, 4800, 2800, .043, .054);
        break;
      case 'leap':
        wood(0, 277, .111);
        air(.015, 260, 2220, .321, .237, .072);
        voice('triangle', .012, 119, 326, .24, .082, .036);
        break;
      case 'slam':
        duck(.21);
        drum(0, .27);
        air(.007, 3400, 140, .33, .375);
        steel(0, 610*p, .36, .077);
        wood(.069, 251, .082);
        air(.121, 1260, 220, .26, .135);
        break;
      case 'slash':
        air(0, 460, 4140, .148, .22, .045);
        air(.04, 2780, 580, .134, .185, .024);
        voice('sine', .046, 1470*p, 855*p, .116, .039);
        break;
      case 'bow':
        voice('triangle', 0, 498*p, 173*p, .111, .105);
        tone(.003, 783*p, .092, .047);
        air(.009, 2450, 950, .16, .157, .019, 1.75);
        break;
      case 'gun':
        voice('triangle', 0, 261*p, 67*p, .18, .213);
        air(0, 4160, 350, .162, .293);
        air(.022, 780, 117, .25, .177, .017);
        break;
      case 'blast':
        voice('sine', 0, 173*p, 49*p, .306, .299);
        air(.006, 1750, 134, .309, .35, .012, .57);
        air(.067, 2340, 400, .155, .14);
        break;
      case 'hit':
        wood(0, 295, .126);
        tone(.003, 936*p, .097, .066);
        break;
      case 'hurt':
        drum(0, .19);
        voice('triangle', .014, 339, 151, .31, .116, .009);
        voice('sine', .026, 492, 225, .211, .061);
        break;
      case 'wave':
        duck(.45);
        horn(0, 7, .208, .119);
        horn(.155, 12, .484, .143);
        drum(.154, .144);
        break;
      case 'boss':
        duck(.81);
        drum(0, .193);
        horn(.022, -5, .46, .152);
        drum(.305, .212);
        horn(.315, -12, .838, .169);
        horn(.318, -5, .726, .094);
        break;
      case 'summon':
        // Hollow staff tap, then three rising, liquid pulses.
        duck(.29);
        wood(0, 398, .105);
        air(.02, 430, 2240, .39, .143, .12, 2.4);
        [294, 349, 554].forEach((f,i) =>
          voice('sine', .045+i*.075, f*.81, f*1.24, .219, .109, .024));
        break;
      case 'frost':
        // The club lands before the high, spreading ice crystals.
        duck(.39);
        drum(0, .23);
        air(.027, 1180, 5980, .48, .2, .124);
        [1319, 1760, 2093, 2637].forEach((f,i) => tone(.073+i*.049, f*p, .35, .066-i*.01));
        break;
      case 'magma':
        voice('triangle', 0, 125*p, 49*p, .36, .17, .036);
        air(0, 238, 1150, .29, .268, .082, .54);
        air(.086, 1620, 181, .363, .258, .049, .55);
        air(.168, 3280, 960, .097, .105);
        break;
      case 'break':
        duck(.175);
        air(0, 3940, 560, .114, .213);
        steel(0, 868*p, .137, .092);
        [2354, 1538, 964].forEach((f,i) =>
          voice('sine', .028+i*.037, f*p, f*.61, .124, .063));
        break;
      case 'select':
        tone(0, 440, .113, .071);
        tone(.018, 587.33, .163, .091);
        tone(.034, 739.99, .177, .062);
        break;
      case 'win':
        duck(1.15);
        [7, 12, 16, 19, 24].forEach((n,i) => horn(.125*i, n, i===4?.79:.245, .123));
        drum(0, .165);
        drum(.5, .206);
        horn(.5, 12, .88, .097);
        steel(.556, 1174.66, .644, .075);
        break;
      case 'lose':
        duck(1.12);
        horn(0, 3, .35, .115);
        horn(.247, 0, .352, .123);
        horn(.517, -5, .84, .115);
        horn(.52, -12, .85, .115);
        drum(.516, .145);
        break;
      case 'deny':
        wood(0, 225, .113);
        wood(.077, 153, .127);
        break;
    }
  }

  return {enable, play};
})();
