// RelevantCarbon — scroll story after the planting hero.
// Each [data-scene] is pinned; its scroll progress (0 → 1) drives CSS variables,
// painted once per animation frame and switched off for reduced motion.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = (a, b, p) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const put = (el, name, v) => el && el.style.setProperty(name, typeof v === 'number' ? v.toFixed(4) : v);
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => [...scope.querySelectorAll(sel)];

  const line = document.createElement('span');
  line.className = 'growth-line';
  line.setAttribute('aria-hidden', 'true');
  header.append(line);

  // Progress through a pinned scene: 0 when it reaches the header, 1 when it lets go.
  function pinned(section) {
    const rect = section.getBoundingClientRect();
    const travel = section.offsetHeight - (root.clientHeight - header.offsetHeight);
    return clamp((header.offsetHeight - rect.top) / Math.max(1, travel));
  }
  // Progress of an element coming up from the bottom of the screen.
  function entering(el, length = .6, from = .95) {
    const vh = root.clientHeight;
    return clamp((vh * from - el.getBoundingClientRect().top) / (vh * length));
  }
  const steps = scene => $$('[data-step]', scene).sort((a, b) => a.dataset.step - b.dataset.step);

  // ---- About: the horizon ----
  const horizon = $('[data-scene="horizon"]');
  const horizonSteps = horizon ? steps(horizon) : [];
  function paintHorizon() {
    const p = pinned(horizon);
    put(horizon, '--open', `${ease(0, .3, p) * 55}%`);
    put(horizon, '--zoom', ease(0, .55, p));
    put(horizon, '--shade', ease(.26, .44, p));
    const windows = [[.3, .44], [.4, .54], [.52, .68]];
    horizonSteps.forEach((el, i) => put(el, '--s', ease(...windows[i], p)));
    put(horizon, '--exit', ease(.9, 1, p));
  }

  // ---- Services: depth flight ----
  const depth = $('[data-scene="depth"]');
  const frames = depth ? [$('.depth-intro', depth), ...$$('.depth-layer', depth)] : [];
  const nodes = depth ? $$('.depth-stem i', depth) : [];
  function paintDepth() {
    const p = pinned(depth);
    const track = ease(.02, .93, p) * (frames.length - 1);   // 0 … 5
    frames.forEach((frame, k) => {
      const rel = track - k;
      const arrive = k === 0 ? 1 : ease(-.42, 0, rel);
      const leave = k === frames.length - 1 ? 0 : ease(.55, 1, rel);
      const drift = ease(0, .6, rel);
      put(frame, '--o', arrive * (1 - leave));
      put(frame, '--k', (.8 + .2 * arrive) * (1 + .06 * drift) * (1 + .75 * leave));
      put(frame, '--b', `${(1 - arrive) * 8 + leave * 5}px`);
      const textOut = k === frames.length - 1 ? 0 : ease(.45, .7, rel);
      put(frame, '--t', ease(-.1, .25, rel) * (1 - textOut));
      put(frame, '--z', 20 - k);
    });
    put(depth, '--fill', clamp((track - 1) / (frames.length - 2)));
    nodes.forEach((node, i) => node.classList.toggle('on', track >= i + .7));
    put(depth, '--exit', ease(.95, 1, p));
  }

  // ---- Projects: the seed of light ----
  const sprout = $('[data-scene="sprout"]');
  function paintSprout() {
    const p = pinned(sprout);
    const grow = ease(.04, .62, p);
    put(sprout, '--r', `${2 + grow * 148}%`);
    put(sprout, '--bloom', ease(.25, .7, p));
    put(sprout, '--lift', ease(0, 1, entering(sprout, .6, 1.05)));
  }

  // ---- Resources: the ring ----
  const ring = $('[data-scene="ring"]');
  const cards = ring ? $$('.ring-track li', ring) : [];
  const track = ring ? $('.ring-track', ring) : null;
  function paintRing() {
    const p = pinned(ring);
    const turn = ease(.06, .94, p) * 102;
    put(track, '--turn', `${-turn}deg`);
    cards.forEach((card, i) => {
      const off = Math.abs(i * 34 - turn) / 34;   // 0 = facing you
      put(card, '--face', 1 - .55 * clamp(off));
      card.style.zIndex = String(10 - Math.round(off));
    });
  }

  // ---- Events: dusk ----
  const dusk = $('[data-scene="dusk"]');
  function paintDusk() {
    const p = pinned(dusk);
    const arriving = entering(dusk, .9, 1.05);
    put(dusk, '--open', `${ease(0, .9, arriving) * 55}%`);
    put(dusk, '--zoom', ease(0, .6, p));
    put(dusk, '--drift', p);
    put(dusk, '--track', ease(.35, 1, arriving));
    put(dusk, '--exit', ease(.9, 1, p));
  }

  // ---- Contact: roots and form ----
  const roots = $('[data-scene="roots"]');
  const rootsCopy = roots ? $$('.section-copy > *', roots) : [];
  const form = roots ? $('.enquiry-form', roots) : null;
  function paintRoots() {
    const p = entering(roots, .8, 1);
    put(roots, '--grow', ease(0, 1, p));
    rootsCopy.forEach((el, i) => put(el, '--s', ease(.1 + i * .12, .45 + i * .12, p)));
    put(roots, '--form', ease(.2, .75, entering(form, .6)));
  }

  // ---- Objectives: sideways rail ----
  const rail = $('[data-scene="rail"]');
  const railTrack = rail ? $('.rail-track', rail) : null;
  const railItems = railTrack ? $$('li', railTrack) : [];
  const railCount = rail ? $('.rail-count', rail) : null;
  function paintRail() {
    const p = pinned(rail);
    const stage = railTrack.parentElement;
    const cs = getComputedStyle(stage);
    const inner = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const travel = Math.max(0, railTrack.scrollWidth - inner);
    const t = ease(.04, .94, p);
    put(railTrack, '--shift', `${-travel * t}px`);
    put(rail, '--rail', t);
    const idx = Math.min(railItems.length - 1, Math.round(t * (railItems.length - 1)));
    if (railCount) railCount.textContent = String(idx + 1).padStart(2, '0');
    const firstVisible = travel ? (travel * t) / (railTrack.scrollWidth / railItems.length) : 0;
    const perView = inner / (railTrack.scrollWidth / railItems.length);
    railItems.forEach((li, i) => put(li, '--lit', clamp(firstVisible + perView - i + .3)));
  }

  // ---- Cards that rise into place ----
  const pops = $$('.vm-panel, .door, .option, .tile, .tile-wide, .listing-strip, .explorer, .statement-grid > div:first-child');
  pops.forEach(el => el.setAttribute('data-pop', ''));
  function paintPops() {
    pops.forEach(el => put(el, '--pop', ease(0, 1, entering(el, .3, 1))));
  }

  // ---- Footer ----
  const footerMark = $('.footer-mark');
  function paintFooter() {
    put(footerMark, '--rise', ease(0, 1, entering(footerMark, .35, 1)));
  }

  let frame = 0;
  function render() {
    frame = 0;
    if (!motion.matches) { root.removeAttribute('data-story'); return; }
    root.setAttribute('data-story', '');
    put(header, '--read', clamp(scrollY / Math.max(1, root.scrollHeight - root.clientHeight)));
    if (horizon) paintHorizon();
    if (depth) paintDepth();
    if (sprout) paintSprout();
    if (ring) paintRing();
    if (dusk) paintDusk();
    if (roots) paintRoots();
    if (footerMark) paintFooter();
    if (rail && railTrack) paintRail();
    paintPops();
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };

  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule, {passive: true});
  addEventListener('pageshow', schedule);
  motion.addEventListener('change', schedule);
  schedule();
})();
