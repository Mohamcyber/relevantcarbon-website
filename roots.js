(() => {
  const root = document.querySelector('.root-bridge');
  const scene = document.querySelector('.scroll-scene');
  const hero = scene.querySelector('.hero');
  const poster = hero.querySelector('.poster');
  const market = document.querySelector('.market');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.min(1, Math.max(0, value));
  let pending = false;

  function paint() {
    pending = false;
    if (reducedMotion.matches || !root.naturalWidth) return;

    const pinnedTop = parseFloat(getComputedStyle(hero).top);
    const travelled = pinnedTop - scene.getBoundingClientRect().top;
    const heroHeight = hero.offsetHeight;
    const pinnedDistance = Math.max(1, scene.offsetHeight - heroHeight);
    const start = Math.min(36, pinnedDistance * .08);
    const transitionDistance = heroHeight * .31;
    const progress = clamp((travelled - start) / (pinnedDistance - start + transitionDistance));

    if (!progress) {
      root.hidden = true;
      return;
    }

    // The art follows the hero's sticky positioning, including its release into the next chapter.
    const media = poster.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    const scale = Math.max(media.width / 640, media.height / 360);
    const imageWidth = 640 * scale;
    const imageHeight = 360 * scale;
    const [positionX, positionY] = getComputedStyle(poster).objectPosition.split(' ').map(parseFloat);
    const stemX = media.left - heroRect.left + (media.width - imageWidth) * positionX / 100 + imageWidth * .551;
    const stemY = media.top - heroRect.top + (media.height - imageHeight) * positionY / 100 + imageHeight * .770;
    const soilDepth = Math.max(0, heroRect.height - stemY);
    const chapterDepth = parseFloat(getComputedStyle(market).paddingTop) * .84;
    const depth = soilDepth + chapterDepth;
    const width = Math.min(heroRect.width * .40, depth * .67 * root.naturalWidth / root.naturalHeight);

    const reveal = depth * progress;
    const feather = Math.min(22, reveal * .7);
    const neck = Math.min(10, reveal * .18);
    const mask = `linear-gradient(to bottom, transparent, black ${neck}px, black ${reveal - feather}px, transparent ${reveal}px)`;

    root.style.left = `${stemX - width / 2}px`;
    root.style.top = `${stemY - depth * .04}px`;
    root.style.width = `${width}px`;
    root.style.height = `${depth}px`;
    root.style.webkitMaskImage = mask;
    root.style.maskImage = mask;
    root.hidden = false;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(paint);
  }

  function refresh() {
    if (!reducedMotion.matches && !root.getAttribute('src')) root.src = 'seedling-roots.webp';
    schedule();
  }

  hero.querySelector('.scroll-link').addEventListener('click', event => {
    if (reducedMotion.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, '', '#market');
    market.focus({preventScroll: true});
    market.scrollIntoView({behavior: 'smooth'});
  });

  root.addEventListener('load', schedule);
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  reducedMotion.addEventListener('change', refresh);
  refresh();
})();
