(() => {
  const entries = window.playableCatalog;
  const boot = window.showcaseLoader || {
    visible:true, weak:()=>true, idle:setTimeout, init(){}, select(){}, frame(){},
    tiles(){}, unpack:()=>null, playing(){}, resume(){}, bypass(){}
  };
  const thumb = game => 'assets/thumbs/' + game.id + '.webp';
  const find = selector => document.querySelector(selector);
  const showcase = find('#playables');
  const viewer = find('.hero-viewer');
  const rail = find('#showcase-rail');
  const screen = find('.work-frame .screen');
  const copy = find('.feature-copy');
  const kind = find('#game-kind');
  const summary = find('#game-summary');
  let poster = find('.portrait-media');
  const live = find('.playable-media');
  const previous = find('#previous-game');
  const next = find('#next-game');
  const library = find('#playable-list');
  const template = find('#library-item-template');
  const title = find('#active-title');
  const position = find('#active-position');
  const open = find('#open-game');
  const restart = find('#restart-game');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const number = n => String(n).padStart(2, '0');
  let current = -1;
  const count = entries.length;
  find('#work-count').textContent = number(count);
  if (!count) {
    viewer.hidden = true;
    return;
  }

  // Automatic previews are opt-in per iframe. Never rotate a player's game.
  const idleMs = 3000;
  const demoMs = 9000;
  const autoplay = find('#autoplay');
  const gameCaption = find('.active-game');
  let enabled = !motion.matches && new URL(location.href).searchParams.get('autoplay') !== '0';
  let player = false;
  let inView = false;
  let ready = false;
  let phase = 'idle';
  let timer;
  let activeFrame = null, objectURL = null, mountId = 0, startupWatch;
  let transition = null;
  let revealTimer, revealFrame, loadingNotice;
  let loaded = false;

  function updateControls() {
    const on = enabled && !player;
    // Keep the control in place during a switch. Hide it only for a game
    // which has loaded without announcing demo support.
    autoplay.hidden = !ready && live.classList.contains('is-ready');
    autoplay.dataset.enabled = String(on);
    const label = on ? 'Stop autoplay' : 'Start autoplay';
    autoplay.title = label;
    autoplay.setAttribute('aria-label', label);
    gameCaption.setAttribute('aria-live', on ? 'off' : 'polite');
    viewer.dataset.phase = phase;
  }

  function canRun() {
    return boot.visible && enabled && !player && ready && inView && !document.hidden &&
      live.classList.contains('is-ready');
  }

  function clearCycle() {
    clearTimeout(timer);
    phase = 'idle';
    updateControls();
  }

  function schedule() {
    if (!canRun() || phase !== 'idle') return;
    phase = 'waiting';
    updateControls();
    timer = setTimeout(() => {
      if (!canRun()) return;
      phase = 'starting';
      live.firstElementChild.contentWindow.postMessage({channel:'pw-demo', type:'start'}, '*');
    }, idleMs);
  }

  function runDemo() {
    phase = 'demo';
    updateControls();
    timer = setTimeout(() => {
      if (!canRun()) return;
      if (count === 1) load();
      // A passive rotation must not turn a visit to the home page into a deep link.
      else change((current + 1) % count, 1);
    }, demoMs);
  }

  window.addEventListener('message', event => {
    if (!activeFrame || event.source !== activeFrame.contentWindow ||
        event.data?.channel !== 'pw-demo') return;
    switch (event.data.type) {
      case 'ready':
        ready = true;
        updateControls();
        reveal();
        break;
      case 'player':
        player = true;
        boot.playing();
        clearCycle();
        break;
      case 'running':
        if (phase === 'starting' && canRun()) runDemo();
        break;
    }
  });

  function checkVisibility() {
    if (player) return;
    if (transition) {
      if (document.hidden || !inView) commitSlide();
      return;
    }
    if (document.hidden || !inView || !enabled) {
      // Dispose an unattended run so its in-game clock can't expire offscreen.
      if (phase === 'demo' || phase === 'starting') load();
      else clearCycle();
    } else {
      schedule();
    }
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .55;
    checkVisibility();
  }, {threshold: [0, .55]}).observe(rail);
  document.addEventListener('visibilitychange', checkVisibility);
  motion.addEventListener('change', () => {
    if (motion.matches) commitSlide();
    enabled = !motion.matches;
    checkVisibility();
  });
  autoplay.addEventListener('click', () => {
    enabled = !enabled || player;
    if (player) {
      player = false;
      boot.resume();
      load();
    } else {
      checkVisibility();
    }
  });
  viewer.style.setProperty('--demo-ms', demoMs + 'ms');

  // Imported packages are tested at phone widths. Scale the whole document on
  // smaller stages so fixed-size HUD elements stay inside their 9:16 bounds.
  const resizeGame = width => live.style.setProperty('--game-scale', width / 324);
  resizeGame(live.getBoundingClientRect().width);
  new ResizeObserver(([entry]) => resizeGame(entry.contentRect.width)).observe(live);

  // Keep only the selected cover and its two neighbors. Pre-decode images, never
  // start another WebGL scene just to prepare the next/previous button.
  const covers = new Map();
  function coverAt(index) {
    const {opening, poster: cover} = entries[index];
    const src = opening || thumb(entries[index]);
    if (!src) return null;
    if (!covers.has(index)) {
      const img = new Image();
      img.alt = '';
      img.className = 'portrait-media';
      img.decoding = 'async';
      img.fetchPriority = index === current ? 'high' : 'low';
      if (cover) img.addEventListener('error', () => { img.src = cover; }, { once: true });
      img.src = src;
      covers.set(index, img);
      img.decode?.().catch(() => {});
    }
    return covers.get(index);
  }

  // Keep only a few decoded backgrounds, independently of the download queue.
  function warmNeighbors() {
    const index = current;
    const warm = () => {
      if (index !== current || transition || !loaded || boot.weak() || document.hidden) return;
      const before = (index + count - 1) % count;
      const after = (index + 1) % count;
      for (const id of covers.keys()) {
        if (id !== index && id !== before && id !== after) covers.delete(id);
      }
      const nearby = index === 0 ? [after] : [after,before];
      nearby.forEach(coverAt);
      showcase.dispatchEvent(new CustomEvent('warmwork', {detail:nearby.map(n=>entries[n])}));
    };
    if (window.requestIdleCallback) requestIdleCallback(warm, {timeout:700});
    else setTimeout(warm, 70);
  }
  // The iframe load event can precede asset decoding; the demo ready message
  // can also precede the first draw. Reveal on a frame boundary after both.
  function reveal() {
    if (!loaded || revealFrame) return;
    if (live.classList.contains('is-ready')) {
      schedule();
      return;
    }
    if (!ready && objectURL) return;
    if (!ready) {
      // Keep stand-alone entries without a demo driver playable.
      revealTimer = setTimeout(show, entries[current].opening ? 2200 : 500);
      return;
    }
    clearTimeout(revealTimer);
    revealFrame = requestAnimationFrame(show);
  }

  function show() {
    revealFrame = 0;
    clearTimeout(startupWatch);
    clearTimeout(loadingNotice);
    rail.removeAttribute('aria-busy');
    live.inert = false;
    live.classList.add('is-ready');
    boot.frame(entries[current].id);
    if (boot.visible) warmNeighbors();
    poster.hidden = true;
    updateControls();
    schedule();
  }

  // Never attach a second game, even during prefetch. Each prepared document
  // is only opened in the original opaque, scripts-only sandbox.
  async function mount() {
    const entry = entries[current];
    const ticket = ++mountId;
    const html = await boot.unpack(entry.id);
    if (ticket !== mountId) return;
    const game = document.createElement('iframe');
    activeFrame = game;
    game.setAttribute('sandbox','allow-scripts');
    game.setAttribute('title',entry.title);
    game.dataset.entry = entry.id;
    game.addEventListener('load', () => {
      if (game !== activeFrame || game.parentElement !== live) return;
      loaded = true;
      reveal();
    }, {once:true});
    live.classList.toggle('standard-viewport',!entry.preview);
    const original = new URL(entry.src,document.baseURI);
    original.searchParams.set('showcase','10');
    if (html) {
      try { objectURL = URL.createObjectURL(html); } catch { boot.bypass(entry.id); }
    }
    if (objectURL) {
      // Some embedded browsers cannot navigate to a blob URL. Try the
      // unmodified page once if the sandbox never announces readiness.
      startupWatch = setTimeout(() => {
        if (ticket !== mountId || player || (loaded && ready)) return;
        boot.bypass(entry.id);
        rail.dataset.loading='Loading…';
        load();
      },5500);
    }
    game.src = objectURL || original.href;
    live.append(game);
  }

  // Revoke the old frame before changing any labels. A late event from it must
  // never claim, reveal, or start the next game, even when the last frame is
  // still visible behind an incoming cover.
  function invalidate() {
    mountId++;
    clearTimeout(startupWatch);
    activeFrame = null;
    if (objectURL) {
      URL.revokeObjectURL(objectURL);
      objectURL = null;
    }
    clearTimeout(revealTimer);
    clearTimeout(loadingNotice);
    cancelAnimationFrame(revealFrame);
    revealFrame = 0;
    ready = loaded = false;
    live.classList.remove('is-ready');
    live.inert = true;
    rail.removeAttribute('aria-busy');
    clearCycle();
  }

  function startGame() {
    live.replaceChildren();
    live.style.visibility = '';
    if (!rail.dataset.loading) rail.dataset.loading = 'Loading…';
    loadingNotice = setTimeout(() => rail.setAttribute('aria-busy', 'true'), 300);
    mount();
  }

  // Restart and initial deep links bypass the carousel.
  function load() {
    cancelSlide();
    invalidate();
    poster.hidden = !entries[current].poster;
    startGame();
  }

  const move = x => 'translate3d(' + x + '%,0,0)';
  function cancelSlide() {
    if (!transition) return;
    const last = transition;
    transition = null;
    clearTimeout(last.timeout);
    last.arrival?.cancel();
    last.copy?.cancel();
    last.old?.remove();
  }

  function commitSlide() {
    if (!transition) return;
    cancelSlide();
    poster.hidden = !poster.naturalWidth;
    // The poster is now opaque and stationary. Only now pay for parsing the
    // new HTML, compiling shaders and starting its animation loop.
    startGame();
  }

  function slide(direction, rapid, old) {
    const job = transition = { old };
    const duration = rapid ? 175 : 390;
    const begin = () => {
      if (transition !== job || job.arrival) return;
      clearTimeout(job.timeout);
      if (!poster.naturalWidth || document.hidden || motion.matches) {
        commitSlide();
        return;
      }
      poster.hidden = false;
      const timing = {duration, easing:'cubic-bezier(.24,.69,.24,1)'};
      // Move a single, already-decoded opaque bitmap. The game and the frame
      // stay still, including while transitioning away from a live demo.
      job.arrival = poster.animate([
        { transform:move(direction * (rapid ? 18 : 100)), opacity:rapid ? .65 : 1 },
        { transform:move(0), opacity:1 }
      ], timing);
      job.arrival.onfinish = () => {
        if (transition === job) commitSlide();
      };
    };
    job.copy = copy.animate([
      { transform:'translate3d(' + direction * (rapid ? 6 : 16) + 'px,0,0)', opacity:.6 },
      { transform:move(0), opacity:1 }
    ], {duration:rapid ? 160 : 320,easing:'cubic-bezier(.22,.65,.25,1)'});
    if (poster.complete) begin();
    else {
      // Non-adjacent selections may still be downloading. Never let a missing
      // preview keep the actual game from launching.
      job.timeout = setTimeout(begin, 160);
      if (poster.decode) poster.decode().then(begin, begin);
      else poster.addEventListener('load', begin, {once:true});
    }
  }

  function change(index, direction = 0) {
    if (index === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    const rapid = !!transition;
    const running = player || phase === 'demo' || phase === 'starting';
    cancelSlide();
    player = false;
    current = index;
    const entry = entries[index];
    links[index].setAttribute('aria-current', 'true');
    rail.dataset.loading='Loading…';
    boot.select(entry.id);
    const selected = coverAt(index);
    const old = poster;
    const animate = direction && selected && old !== selected && !motion.matches &&
      !document.hidden && poster.animate;
    invalidate();
    if (selected && selected !== old) {
      selected.hidden = true;
      screen.append(selected);
      poster = selected;
    }
    title.textContent = entry.title;
    kind.textContent = entry.kind || 'HTML5';
    summary.textContent = entry.summary || '';
    const indexNumber = document.createElement('b');
    indexNumber.textContent = number(index + 1);
    position.replaceChildren(indexNumber, ' / ' + number(count));
    open.href = entry.src;
    if (animate) {
      // When idle, a matching opener replaces the expensive WebGL loop.
      // A running game keeps its real last view instead of jumping to the start.
      if (!running && old.complete && old.naturalWidth) {
        old.hidden = false;
        live.style.visibility = 'hidden';
      }
      slide(direction, rapid, old);
    } else {
      if (old !== poster) old.remove();
      poster.hidden = !selected;
      startGame();
    }
    showcase.dataset.game = entry.id;
    showcase.dispatchEvent(new CustomEvent('workchange', {detail: entry}));
  }
  function navigate(index, direction) {
    change(index, direction);
    const url = new URL(location.href);
    url.searchParams.set('play', entries[index].id);
    url.hash = '';
    if (location.protocol !== 'file:') history.replaceState(history.state, '', url);
  }

  function select(event, index) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(index, Math.sign(index - current));
    rail.focus({preventScroll:true});
    showcase.scrollIntoView({block: 'start'});
  }

  const links = entries.map((entry, index) => {
    const row = template.content.cloneNode(true);
    const link = row.querySelector('.library-select');
    link.href = entry.src;
    link.setAttribute('aria-label', 'Play ' + entry.title);
    link.querySelector('.item-number').textContent = number(index + 1);
    link.querySelector('.library-title').textContent = entry.title;
    link.querySelector('.library-kind').textContent = entry.kind || 'HTML5';
    const image = link.querySelector('img');
    if (entry.poster) {
      image.decoding = 'async';
      image.dataset.src = thumb(entry);
      image.addEventListener('error',()=>{image.src=entry.poster},{once:true});
    }
    else if (entry.preview) {
      const still = document.createElement('iframe');
      still.setAttribute('sandbox', '');
      still.tabIndex = -1;
      still.loading = 'lazy';
      still.src = entry.preview;
      image.replaceWith(still);
    }
    link.addEventListener('click', event => select(event, index));
    library.append(row);
    return link;
  });

  function prepareLibrary() {
    const images = links.map(link=>link.querySelector('img'));
    const loadTile = (image, low) => {
      if (!image || !image.dataset.src) return;
      if (low) image.fetchPriority='low';
      image.loading = 'eager';
      image.src=image.dataset.src;
      delete image.dataset.src;
    };
    // Load just the leading row before opening the gallery. Off-screen images
    // do not receive a src until needed or selected for a small idle batch.
    const first = images.slice(0,boot.weak()?1:5);
    let completed=0;
    for (const image of first) {
      loadTile(image,true);
      const settled = () => boot.tiles(++completed/first.length);
      if (!image || image.complete && !image.naturalWidth) settled();
      else if (image.decode) image.decode().then(settled,settled);
      else if (image.complete) settled();
      else {
        image.addEventListener('load',settled,{once:true});
        image.addEventListener('error',settled,{once:true});
      }
    }
    function revealLibrary() {
      const observer=new IntersectionObserver(records=>{
        for(const {target,isIntersecting} of records) {
          if (!isIntersecting) continue;
          loadTile(target,false);
          observer.unobserve(target);
        }
      },{rootMargin:'300px 0px'});
      for(const image of images) if (image?.dataset.src) observer.observe(image);
      let queued=false;
      function batch() {
        queued=false;
        if(document.hidden || boot.weak() || player || transition || !loaded) return;
        const group=images.filter(image=>image?.dataset.src).slice(0,2);
        for (const image of group) {
          observer.unobserve(image);
          loadTile(image,true);
        }
        if(group.length) plan();
      }
      function plan() {
        if(queued) return;
        queued=true;
        boot.idle(batch,1800);
      }
      document.addEventListener('visibilitychange',plan);
      showcase.addEventListener('workchange',plan);
      plan();
      warmNeighbors();
      schedule();
    }
    if(boot.visible) revealLibrary();
    else window.addEventListener('galleryvisible',revealLibrary,{once:true});
  }


  const studioLink = find('.studio-visual');
  const studioId = new URL(studioLink.href).searchParams.get('play');
  const studioIndex = entries.findIndex(entry => entry.id === studioId);
  if (studioIndex >= 0) studioLink.addEventListener('click', event => select(event, studioIndex));

  previous.hidden = next.hidden = count < 2;
  function advance(direction) {
    navigate((current + direction + count) % count, direction);
  }
  previous.addEventListener('click', () => advance(-1));
  next.addEventListener('click', () => advance(1));
  restart.addEventListener('click', () => {
    player = true;
    boot.playing();
    load();
    if (!motion.matches && restart.firstElementChild.animate) restart.firstElementChild.animate(
      [{transform:'rotate(0)'},{transform:'rotate(-360deg)'}], {duration:460, easing:'ease-out'}
    );
  });

  // Swipes start on the surrounding stage or caption. The iframe keeps all game gestures.
  let swipe;
  viewer.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button,a,.device')) return;
    swipe = {x:event.clientX, y:event.clientY};
    viewer.setPointerCapture(event.pointerId);
  });
  viewer.addEventListener('pointercancel', () => { swipe = null; });
  viewer.addEventListener('pointerup', event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.5)) advance(dx < 0 ? 1 : -1);
  });
  let wheel = 0, last = 0, locked = false;
  viewer.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || event.ctrlKey) return;
    event.preventDefault();
    if (event.timeStamp - last > 170) { wheel = 0; locked = false; }
    last = event.timeStamp;
    wheel += event.deltaX;
    if (!locked && Math.abs(wheel) > 38) {
      locked = true;
      advance(Math.sign(wheel));
    }
  }, {passive:false});
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
    if (viewer.getBoundingClientRect().bottom < innerHeight * .4) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      advance(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  const viewControls = find('.library-view-controls');
  const buttons = viewControls.querySelectorAll('button');
  const preference = 'playable-works.library-view';
  function layout(view) {
    library.dataset.view = view;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.libraryView === view));
    }
  }
  try {
    if (localStorage.getItem(preference) === 'list') layout('list');
  } catch { /* Storage can be disabled in private browsing. */ }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const mode = button.dataset.libraryView;
      layout(mode);
      try { localStorage.setItem(preference, mode); } catch { /* Keep the in-page selection. */ }
      highlight();
    });
  }
  viewControls.hidden = false;

  const header = find('.site-header');
  const sections = [...document.querySelectorAll('nav a')].map(link => [link, find(link.hash)]);
  function highlight() {
    const threshold = header.offsetHeight + innerHeight * .21;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    let focus = sections[0][0];
    for (const [link, section] of sections) {
      if (atEnd || section.getBoundingClientRect().top <= threshold) focus = link;
    }
    header.classList.toggle('is-scrolled', scrollY > 16);
    for (const [link] of sections) {
      if (link === focus) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  function readSelection() {
    const id = new URL(location.href).searchParams.get('play');
    change(Math.max(0, entries.findIndex(entry => entry.id === id)));
    highlight();
  }
  window.addEventListener('popstate', readSelection);
  readSelection();
  boot.init(entries[current]);
  prepareLibrary();
})();
