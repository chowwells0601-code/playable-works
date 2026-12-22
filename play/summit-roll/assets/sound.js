// Summit Roll. All sounds are synthesized locally after the first unmute.
const audio = (() => {
  let ctx, bus, snow, rolling, enabled = false, speed = 0;
  const voices = new Set();

  function init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ctx = new Context({latencyHint: 'interactive'});
    bus = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.12;
    bus.connect(comp).connect(ctx.destination);

    // Random grains on a gently pulsing surface. The pulses repeat at the
    // same phase at the loop seam, like uneven snow packed onto the ball.
    snow = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const samples = snow.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const a = 2 * Math.PI * i / samples.length;
      const grip = 0.7 + 0.14 * Math.cos(12 * a) + 0.1 * Math.sin(23 * a);
      samples[i] = (Math.random() * 2 - 1) * grip;
    }
  }

  function startRoll() {
    const source = ctx.createBufferSource();
    source.buffer = snow;
    source.loop = true;
    const rumble = ctx.createBiquadFilter();
    rumble.type = 'lowpass';
    rumble.Q.value = 4;
    const grit = ctx.createBiquadFilter();
    grit.type = 'bandpass';
    grit.Q.value = 1;
    const surface = ctx.createGain();
    surface.gain.value = 0.1;
    // Broader wind above the granular rumble, opening up at high speed.
    const wind = ctx.createBiquadFilter();
    wind.type = 'bandpass';
    wind.Q.value = 0.62;
    const gust = ctx.createGain();
    gust.gain.value = 0;
    const volume = ctx.createGain();
    volume.gain.value = 0;
    source.connect(rumble).connect(volume);
    source.connect(grit).connect(surface).connect(volume);
    source.connect(wind).connect(gust).connect(volume);
    volume.connect(bus);
    source.start();
    rolling = { source, rumble, grit, wind, gust, volume };
    tune();
  }

  function tune() {
    const {source, rumble, grit, wind, gust, volume} = rolling;
    const t = ctx.currentTime;
    const rush = Math.max(0, (speed - 0.48) / 1.02);
    source.playbackRate.setTargetAtTime(0.55 + speed * 0.86, t, 0.032);
    rumble.frequency.setTargetAtTime(100 + speed * 100, t, 0.04);
    grit.frequency.setTargetAtTime(590 + speed * 760, t, 0.04);
    wind.frequency.setTargetAtTime(930 + 2350 * rush, t, 0.04);
    gust.gain.setTargetAtTime(0.045 + 0.21 * rush * rush, t, 0.045);
    volume.gain.setTargetAtTime(speed ? 0.31 + speed * 0.32 : 0, t, speed ? 0.035 : 0.009);
  }

  function roll(value) {
    const target = Math.round(Math.max(0, Math.min(value || 0, 1.5)) * 40) / 40;
    if (target === speed) return;
    speed = target;
    if (enabled) tune();
  }

  function play(name, level = 1) {
    if (!enabled) return;
    const now = ctx.currentTime;
    const lift = Math.max(0, Math.min(5, Math.floor(level) - 1)) || 0;

    function tone(type, delay, from, to, length, gain, rise = 0.005) {
      const source = type === 'snow' ? ctx.createBufferSource() : ctx.createOscillator();
      const amp = ctx.createGain();
      const t = now + delay;
      let freq;
      if (type === 'snow') {
        source.buffer = snow;
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.Q.value = 0.8;
        source.connect(band).connect(amp);
        freq = band.frequency;
      } else {
        source.type = type;
        source.connect(amp);
        freq = source.frequency;
      }
      freq.setValueAtTime(from, t);
      freq.exponentialRampToValueAtTime(to, t + length * 0.85);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(gain, t + rise);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
      amp.connect(bus);
      voices.add(source);
      source.onended = () => voices.delete(source);
      if (type === 'snow') source.start(t, Math.random() * 1.8);
      else source.start(t);
      source.stop(t + length + 0.01);
    }

    function pop(t, note, length = 0.122, gain = 0.135) {
      const f = 261.63 * 2 ** (note / 12);
      tone('triangle', t, f, f, length, gain);
      tone('square', t, f * 1.01, f, length * 0.66, gain * 0.17);
    }

    switch (name) {
      case 'star':
        // A short two-note coin ping, with a light metallic overtone.
        tone('sine', 0, 1175, 1175, 0.091, 0.098, 0.002);
        tone('sine', 0.039, 1760, 1760, 0.165, 0.092, 0.003);
        tone('sine', 0.039, 3534, 3520, 0.074, 0.026, 0.002);
        break;
      case 'mine':
        // Low impact under a pair of brief, brittle ice cracks.
        tone('triangle', 0, 193, 53, 0.169, 0.207, 0.003);
        tone('snow', 0, 2800, 200, 0.128, 0.255, 0.002);
        tone('snow', 0.041, 4750, 990, 0.071, 0.137, 0.003);
        break;
      case 'add':
      case 'multiply': {
        const note = [0, 2, 4, 7, 9, 12][lift];
        tone('snow', 0, 2600, 5700, 0.065, 0.13);
        pop(0, note + 7);
        pop(0.035, note + 12);
        if (name === 'multiply') {
          pop(0.07, note + 16);
          pop(0.105, note + 19, 0.16);
          tone('sine', 0, 145, 345, 0.15, 0.145);
        }
        break;
      }
      case 'hit':
        tone('triangle', 0, 340, 72, 0.135, 0.24);
        tone('snow', 0, 2100, 290, 0.145, 0.31);
        tone('square', 0.018, 139, 86, 0.115, 0.044);
        break;
      case 'smash':
        tone('sine', 0, 245, 50, 0.185, 0.33);
        tone('snow', 0, 4900, 270, 0.205, 0.45);
        for (let i = 0; i < 3; i++) {
          tone('snow', 0.026 + i * 0.029, 5800 - i * 1250, 690, 0.097, 0.22);
          tone('triangle', 0.026 + i * 0.029, 1350 - i * 340, 164, 0.067, 0.08);
        }
        break;
      case 'jump':
        tone('triangle', 0, 235, 960, 0.194, 0.14, 0.027);
        tone('snow', 0, 420, 4100, 0.267, 0.24, 0.075);
        break;
      case 'bounce':
        tone('sine',0,205,115,.072,.105);
        tone('snow',.003,1400,380,.058,.072);
        break;
      case 'land':
        tone('sine', 0, 174, 54, 0.144, 0.28);
        tone('snow', 0, 1100, 300, 0.171, 0.33);
        tone('snow', 0.017, 4000, 1200, 0.11, 0.16);
        break;
      case 'boost':
        tone('snow', 0, 300, 5500, 0.315, 0.27, 0.115);
        tone('triangle', 0, 145, 780, 0.235, 0.12, 0.065);
        tone('sine', 0.05, 292, 1560, 0.2, 0.071, 0.06);
        break;
      case 'finish':
        [7, 12, 19].forEach((note, i) => pop(0.051 * i, note, 0.225));
        tone('snow', 0, 310, 3570, 0.335, 0.22, 0.091);
        break;
      case 'win':
        [0, 4, 7, 12, 7, 12, 16, 19].forEach((note, i) => pop(0.087 * i, note, 0.33));
        [0, 4, 7, 12].forEach(note => pop(0.79, note, 0.87, 0.085));
        [0, 0.35, 0.79].forEach(t => tone('sine', t, 160, 57, 0.31, 0.23));
        break;
      case 'lose':
        [3, 0, -2, -5].forEach((note, i) => pop(0.14 * i, note, 0.44));
        tone('triangle', 0.42, 196, 64, 0.68, 0.12);
        break;
      case 'retry':
      case 'on':
        pop(0, 7);
        pop(0.08, 12, 0.22);
        break;
    }
  }

  function toggle() {
    if (!ctx) {
      try { init(); } catch { ctx = null; }
      if (!ctx) return false;
    }
    enabled = !enabled;
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(enabled ? 0.85 : 0, t, 0.004);
    if (enabled) {
      if (ctx.state !== 'running') ctx.resume().catch(() => { if (enabled) toggle(); });
      startRoll();
      play('on');
    } else {
      rolling.source.stop(t + 0.025);
      rolling = null;
      for (const source of voices) source.stop(t + 0.025);
    }
    return enabled;
  }

  return { toggle, get enabled() { return enabled; }, play, roll };
})();
