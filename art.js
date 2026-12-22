// Each slide carries its own artwork, crop and colours across a transition.
(() => {
  const feature = document.querySelector('#playables');
  const scene = feature.querySelector('.scenery');
  const icon = feature.querySelector('.app-art');

  // The three colours shade the text, transition and bottom. Positions are
  // object-position percentages. The icon shows a square centred at
  // X/Y with a given width in percent of the poster. Supplying an aspect
  // ratio selects the clean scene instead (e.g. for posters with a HUD).
  function theme(id, ink, wash, floor, focus, crop, source) {
    return [id, {
      source: ['rainline','crownford','thunderwing-strike','gravity-heist','escape-egypt'].includes(id)
        ? 'assets/scenes/' + id + '.webp' : source || 'assets/scenes/' + id + '.jpg',
      ink: '#' + ink, wash: '#' + wash, floor: '#' + floor,
      position: focus.map(value => value + '%').join(' '), crop
    }];
  }
  const art = Object.fromEntries([
    theme('rainline',           '0c1526', '122540', '070d1c', [41,56], [39,60,37,1680/1020]),
    theme('chick-sushi-beat',   '101e31', '16324a', '141426', [44,52], [50,45,49]),
    theme('super-store-manager','281917', '42251d', '1c100e', [47,50], [16,15.1,30], 'assets/scenes/super-store-manager.webp'),
    theme('skyhook-rush',       '0a1c32', '0e3150', '081126', [46,42], [44.5,40,29,1536/986]),
    theme('tail-tag',           '10221b', '19351e', '0c170e', [39,50], [33.3,77.5,19]),
    theme('gravity-heist',      '0e1728', '102d43', '080f20', [42,26], [41.7,29,21,1680/1020]),
    theme('pocket-rift',        '10192e', '1e2b50', '0a0e21', [46,54], [46,60,23,1.6]),
    theme('ninja-climb',        '0e1a2a', '182d46', '0b1122', [32,20], [35,27,35,1536/1130]),
    theme('pepper-pier',        '0b2025', '11333a', '0c161d', [38,51], [38,51,19,1.6]),
    theme('snow-rush',          '0c2034', '143752', '081425', [48,50], [50,45,19,1680/1020]),
    theme('museum-grand-heist', '171725', '282637', '0e1121', [50,48], [61.5,51.3,25]),
    theme('jellygrove',         '21132f', '371e51', '170b26', [50,50], [35.7,72.2,14,1428/906]),
    theme('thunderwing-strike', '091523', '112947', '060d1a', [50,58], [61.3,70.4,27]),
    theme('crownford',          '11231b', '1b321f', '0c160e', [50,54], [49.3,21.7,32]),
    theme('escape-egypt',       '261815', '392216', '180e0c', [48,46], [55.5,60,64,1053/1494]),
    theme('owlstone-orbit',     '0e201f', '112820', '09150d', [50,3], 'play/owlstone-orbit/assets/owl.png', 'play/owlstone-orbit/assets/wood.jpg'),
    theme('summit-roll',        '0a202e', '0c3544', '071420', [50,13], [74,19,44,1049/1499], 'play/summit-roll/assets/fjord.jpg'),
    theme('skybridge-defense',  '131c26', '263242', '0a1118', [40,27], [30.5,80,24,9/16])
  ]);

  const stills = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let request = 0;
  let fade;
  function prepare(src, low = false) {
    if (!src) return null;
    if (!stills.has(src)) {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      if (low) image.fetchPriority = 'low';
      image.src = src;
      stills.set(src, image);
      image.decode?.().catch(() => {});
    }
    return stills.get(src);
  }

  function paintIcon(game, crop) {
    const tile = typeof crop === 'string' ? crop : crop?.[3] ? art[game.id].source : 'assets/thumbs/' + game.id + '.webp';
    icon.style.backgroundImage = 'url("' + tile + '")';
    if (!Array.isArray(crop)) {
      icon.style.backgroundSize = 'cover';
      icon.style.backgroundPosition = 'center';
      return;
    }
    const [x, y, width, aspect = 9 / 16] = crop;
    const anchor = (center, span) => Math.min(100, Math.max(0, 100 * (center - span / 2) / (100 - span))) + '%';
    icon.style.backgroundSize = 10000 / width + '% auto';
    icon.style.backgroundPosition = anchor(x, width) + ' ' + anchor(y, width * aspect);
  }

  // Only warm the current and adjacent backgrounds. The gallery itself
  // keeps its game posters warm. Never load other games for their scenery.
  feature.addEventListener('warmwork', ({detail: neighbors}) => {
    const active = window.playableCatalog.find(entry => entry.id === feature.dataset.game);
    const sources = new Set([active, ...neighbors].map(g => art[g.id]?.source || g.poster));
    for (const src of stills.keys()) if (!sources.has(src)) stills.delete(src);
    for (const src of sources) prepare(src, true);
  });

  feature.addEventListener('workchange', ({detail: game}) => {
    const ticket = ++request;
    const style = art[game.id];
    feature.classList.toggle('long-title', game.title.length > 16);
    paintIcon(game, style?.crop);
    const background = style?.source || game.poster;
    const apply = (image, src) => {
      if (ticket !== request) return;
      if (!image?.naturalWidth && src !== game.poster) {
        paintIcon(game);
        show(game.poster);
        return;
      }
      const layer = document.createElement('div');
      layer.className = 'scene';
      layer.dataset.art = game.id;
      if (style) {
        layer.style.setProperty('--ink', style.ink);
        layer.style.setProperty('--wash', style.wash);
        layer.style.setProperty('--floor', style.floor);
        layer.style.setProperty('--focus', style.position);
      }
      fade?.cancel();
      const previous = scene.lastElementChild;
      if (scene.firstElementChild !== previous) scene.firstElementChild.remove();
      if (previous?.dataset.art === game.id) return;
      if (image?.naturalWidth) layer.append(image);
      scene.append(layer);
      window.showcaseLoader?.scene(game.id);
      if (previous && !reduced.matches && layer.animate) {
        fade = layer.animate([{opacity:0},{opacity:1}],{duration:315,easing:'ease-out'});
        fade.onfinish = () => previous.remove();
      } else previous?.remove();
    };
    function show(src) {
      const image = prepare(src);
      if (image && !image.complete && image.decode) image.decode().then(() => apply(image, src), () => apply(image, src));
      else apply(image, src);
    }
    show(background);
  });
})();
