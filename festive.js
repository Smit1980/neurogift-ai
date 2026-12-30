'use strict';
(() => {
  const hero = document.querySelector('.hero');
  const grid = document.querySelector('#giftGrid');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0;
  let activeCard = null;
  let point = null;

  function resetPointer() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (activeCard) {
      for (const property of ['--tilt-x', '--tilt-y', '--spot-x', '--spot-y']) {
        activeCard.style.removeProperty(property);
      }
    }
    activeCard = null;
    point = null;
  }

  grid.addEventListener('pointermove', event => {
    if (reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
    const card = event.target.closest('.gift-card');
    if (!card) { resetPointer(); return; }
    if (card !== activeCard) { resetPointer(); activeCard = card; }
    point = {x: event.clientX, y: event.clientY};
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!activeCard?.isConnected || !point) return;
      const rect = activeCard.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (point.x - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (point.y - rect.top) / rect.height));
      activeCard.style.setProperty('--spot-x', `${x * 100}%`);
      activeCard.style.setProperty('--spot-y', `${y * 100}%`);
      activeCard.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
      activeCard.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`);
    });
  });
  grid.addEventListener('pointerleave', resetPointer);
  grid.addEventListener('pointercancel', resetPointer);
  reduced.addEventListener('change', resetPointer);
  finePointer.addEventListener('change', resetPointer);

  // Pause the decorative CSS loops when the hero is outside the viewport.
  if ('IntersectionObserver' in window) {
    let heroVisible = true;
    const updatePause = () => hero.classList.toggle('motion-paused', !heroVisible || document.hidden);
    const heroObserver = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      updatePause();
    });
    heroObserver.observe(hero);
    document.addEventListener('visibilitychange', updatePause);
    const entranceObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!reduced.matches) {
          const cards = [...grid.querySelectorAll('.gift-card')];
          cards.forEach((card, index) => {
            card.style.setProperty('--arrival-delay', `${index * .06}s`);
            card.classList.add('is-arriving');
            card.addEventListener('animationend', () => {
              card.classList.remove('is-arriving');
              card.style.removeProperty('--arrival-delay');
            }, {once: true});
          });
        }
        entranceObserver.disconnect();
      }
    }, {threshold: .05});
    entranceObserver.observe(grid);
  }
})();
