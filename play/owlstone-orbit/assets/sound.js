// A small pentatonic glass-and-wood instrument for the guardian and its marbles.
const audio = (() => {
  let ctx, output, noise, enabled = false;
  const voices = new Set();
  const scale = [293.66, 329.63, 369.99, 440, 493.88];
  const pitch = n => scale[n % 5] * 2 ** Math.floor(n / 5);

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio({latencyHint: 'interactive'});
    output = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.ratio.value = 5;
    limiter.knee.value = 10;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.1;
    output.connect(limiter).connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.5), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function play(name, level = 1) {
    if (!enabled) return;
    const now = ctx.currentTime;

    // The same envelope drives the ringing partials and the filtered air bursts.
    function voice(delay, from, to, duration, volume, type = 'sine', attack = 0.004) {
      const start = now + delay;
      const env = ctx.createGain();
      let source, freq;
      if (type === 'air') {
        source = ctx.createBufferSource();
        source.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.4;
        freq = filter.frequency;
        source.connect(filter).connect(env);
      } else {
        source = ctx.createOscillator();
        source.type = type;
        freq = source.frequency;
        source.connect(env);
      }
      freq.setValueAtTime(from, start);
      freq.exponentialRampToValueAtTime(to, start + duration * 0.8);
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(volume, start + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      env.connect(output);
      voices.add(source);
      source.onended = () => voices.delete(source);
      source.start(start);
      source.stop(start + duration + 0.01);
    }

    function chime(delay, note, gain = 0.13, length = 0.43) {
      const f = pitch(note);
      voice(delay, f, f, length, gain);
      voice(delay, f * 2.014, f * 2, length * 0.48, gain * 0.34);
      voice(delay, f * 3.91, f * 3.88, length * 0.2, gain * 0.12);
    }

    switch (name) {
      case 'shoot':
        voice(0, 420, 112, 0.14, 0.19, 'triangle');
        voice(0, 940, 4400, 0.12, 0.15, 'air', 0.015);
        break;
      case 'insert':
        voice(0, 900, 590, 0.06, 0.12);
        voice(0.021, 370, 185, 0.1, 0.17, 'triangle');
        break;
      case 'miss':
        voice(0, 1450, 370, 0.22, 0.12, 'air', 0.03);
        voice(0, 360, 165, 0.17, 0.07);
        break;
      case 'match': {
        const n = Math.min(10, 3 + 2 * (level - 1));
        voice(0, 255, 88, 0.18, 0.19);
        chime(0, n);
        chime(0.053, n + 2, 0.105);
        chime(0.106, n + 5, 0.07, 0.57);
        break;
      }
      case 'charge':
        voice(0, 510, 3800, 0.4, 0.1, 'air', 0.16);
        [2, 5, 7, 8, 10].forEach((n, i) => chime(i * 0.061, n, 0.085));
        break;
      case 'blast':
        voice(0, 260, 44, 0.47, 0.26, 'triangle');
        voice(0, 5300, 170, 0.46, 0.32, 'air');
        voice(0.04, 1240, 105, 0.24, 0.13, 'air');
        [13, 12, 10, 8].forEach((n, i) => chime(0.08 + i * 0.04, n, 0.062));
        break;
      case 'swap':
        voice(0, 680, 395, 0.085, 0.11);
        voice(0.06, 395, 860, 0.115, 0.12);
        break;
      case 'warning':
        for (const t of [0, 0.16]) voice(t, 220, 147, 0.18, 0.16, 'triangle');
        break;
      case 'lose':
        [440, 349.23, 293.66, 220].forEach((f, i) => {
          voice(i * 0.17, f, f * 0.97, 0.77, 0.17, 'triangle', 0.028);
          voice(i * 0.17, f / 2, f / 2, 0.73, 0.12);
        });
        break;
      case 'win':
        [0, 2, 3, 5, 7, 8, 10].forEach((n, i) => chime(i * 0.095, n, 0.14, 0.85));
        [0, 3, 7].forEach(n => chime(0.57, n, 0.09, 1.32));
        break;
      case 'retry':
      case 'on':
        chime(0, 3, 0.11, 0.24);
        chime(0.083, 5, 0.1);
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
    output.gain.cancelScheduledValues(t);
    output.gain.setTargetAtTime(enabled ? 0.85 : 0, t, 0.004);
    if (enabled) {
      if (ctx.state !== 'running') ctx.resume().catch(() => { enabled = false; });
      play('on');
    } else {
      // Stop notes scheduled later in a fanfare as well as current voices.
      for (const source of voices) source.stop(t + 0.02);
    }
    return enabled;
  }

  return { toggle, get enabled() { return enabled; }, play };
})();
