(() => {
  const photo = document.querySelector('[data-about-photo]');
  const entry = document.querySelector('[data-about-entry]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const route = url => new URL(url).pathname.split('/').pop() || 'index.html';

  if ('onpageswap' in window && 'onpagereveal' in window) {
    function animate(transition, activation) {
      if (!transition || motion.matches || !activation?.from) return;
      const from = route(activation.from.url);
      const to = route(activation.entry.url);
      if (!(from === 'index.html' && to === 'about.html') &&
          !(from === 'about.html' && to === 'index.html')) return;
      photo.setAttribute('data-transition-active', '');
      transition.finished.then(clear, clear);
    }

    function clear() {
      photo.removeAttribute('data-transition-active');
    }

    window.addEventListener('pageswap', event => animate(event.viewTransition, event.activation));
    window.addEventListener('pagereveal', event => animate(event.viewTransition, window.navigation?.activation));
    return;
  }

  // Give older browsers the expansion before letting the regular link load About.
  let travel;
  entry?.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || motion.matches || !photo.animate ||
        !photo.querySelector('img').naturalWidth) return;
    const start = photo.getBoundingClientRect();
    if (start.bottom < 0 || start.top >= innerHeight) return;

    event.preventDefault();
    if (travel) return;
    travel = photo.cloneNode(true);
    travel.removeAttribute('data-about-photo');
    travel.setAttribute('aria-hidden', 'true');
    travel.classList.add('about-photo-travel');
    document.body.append(travel);
    const end = travel.getBoundingClientRect();
    const size = rect => ({
      top: `${rect.top}px`, left: `${rect.left}px`,
      width: `${rect.width}px`, height: `${rect.height}px`
    });
    const animation = travel.animate([size(start), size(end)], {
      duration: 430, easing: 'cubic-bezier(.22,.72,.28,1)', fill: 'both'
    });
    animation.finished.then(() => location.assign(entry.href));
  });

  window.addEventListener('pageshow', () => {
    travel?.remove();
    travel = undefined;
  });
})();
