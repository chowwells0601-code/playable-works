// Only the embedded gallery copy accepts demo commands. Standalone games stay manual.
(() => {
  if (parent === window || !new URLSearchParams(location.search).has('showcase')) return;
  const send = type => parent.postMessage({ channel: 'pw-demo', type }, '*');
  let controls, frame, startTime;
  let claimed = false;
  window.playableDemo = driver => {
    controls = driver;
    if (!claimed) send('ready');
  };

  // No overlay or synthetic clicks. Give the real input to the game in this same event.
  function claim(event) {
    if (claimed || !event.isTrusted || event.isPrimary === false) return;
    if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey)) return;
    claimed = true;
    cancelAnimationFrame(frame);
    send('player');
    if (startTime !== undefined) controls.takeover?.();
  }
  for (const name of ['pointerdown', 'touchstart', 'keydown', 'click']) {
    window.addEventListener(name, claim, {capture:true, passive:true});
  }

  function tick(now) {
    if (claimed) return;
    controls.step(Math.max(0, now - startTime) / 1000);
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('message', event => {
    if (event.source !== parent || event.data?.channel !== 'pw-demo' ||
        event.data.type !== 'start' || !controls || claimed || startTime !== undefined) return;
    startTime = performance.now();
    controls.start();
    frame = requestAnimationFrame(tick);
    send('running');
  });
})();
