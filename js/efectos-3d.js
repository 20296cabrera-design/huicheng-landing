/* HUICHENG V4.7: efecto de profundidad ligero y progresivo, sin librerías. */
(() => {
  'use strict';
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const allowDepth = () => finePointer.matches && !motionQuery.matches && innerWidth > 860;
  const root = document.documentElement;
  root.classList.add('hc3d-enhanced');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const scenes = [];
  function addScene(el, mode) {
    if (!el)
      return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const reset = () => {
      if (raf)
        cancelAnimationFrame(raf);
      raf = 0;
      el.classList.remove('is-hc3d-active');
      if (mode === 'product') {
        ['--hc3d-rx', '--hc3d-ry', '--hc3d-ix', '--hc3d-iy'].forEach(k => el.style.removeProperty(k));
      }
      else if (mode === 'brand') {
        ['--hc3d-photo-rx', '--hc3d-photo-ry', '--hc3d-photo-x', '--hc3d-photo-y'].forEach(k => el.style.removeProperty(k));
      }
      else {
        ['--hc3d-show-x', '--hc3d-show-y'].forEach(k => el.style.removeProperty(k));
      }
      el.style.removeProperty('--hc3d-gx');
      el.style.removeProperty('--hc3d-gy');
    };
    const draw = () => {
      raf = 0;
      if (!allowDepth() || el.hidden || (mode === 'product' && !el.isConnected))
        return reset();
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height)
        return reset();
      const x = clamp((px - r.left) / r.width, 0, 1);
      const y = clamp((py - r.top) / r.height, 0, 1);
      el.style.setProperty('--hc3d-gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--hc3d-gy', (y * 100).toFixed(1) + '%');
      if (mode === 'product') {
        const strength = el.classList.contains('is-featured') ? 3.4 : 4.2;
        el.style.setProperty('--hc3d-rx', ((.5 - y) * strength * 2).toFixed(2) + 'deg');
        el.style.setProperty('--hc3d-ry', ((x - .5) * strength * 2).toFixed(2) + 'deg');
        el.style.setProperty('--hc3d-ix', ((x - .5) * 16).toFixed(1) + 'px');
        el.style.setProperty('--hc3d-iy', ((y - .5) * 12).toFixed(1) + 'px');
      }
      else if (mode === 'brand') {
        el.style.setProperty('--hc3d-photo-rx', ((.5 - y) * 6).toFixed(2) + 'deg');
        el.style.setProperty('--hc3d-photo-ry', ((x - .5) * 8).toFixed(2) + 'deg');
        el.style.setProperty('--hc3d-photo-x', ((x - .5) * 12).toFixed(1) + 'px');
        el.style.setProperty('--hc3d-photo-y', ((y - .5) * 9).toFixed(1) + 'px');
      }
      else {
        el.style.setProperty('--hc3d-show-x', ((x - .5) * 16).toFixed(1) + 'px');
        el.style.setProperty('--hc3d-show-y', ((y - .5) * 12).toFixed(1) + 'px');
      }
    };
    const onMove = ev => {
      if (!allowDepth() || el.hidden)
        return;
      px = ev.clientX;
      py = ev.clientY;
      el.classList.add('is-hc3d-active');
      if (!raf)
        raf = requestAnimationFrame(draw);
    };
    el.addEventListener('pointerenter', onMove, { passive: true });
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', reset, { passive: true });
    el.addEventListener('pointercancel', reset, { passive: true });
    scenes.push({ el, reset });
  }
  function init() {
    const cards = [...document.querySelectorAll('.catalog-card[data-product-brand]')];
    cards.forEach(c => addScene(c, 'product'));
    document.querySelectorAll('.brand-tile').forEach(c => addScene(c, 'brand'));
    addScene(document.querySelector('.showcase-view'), 'showcase');
    // Selector original en app.js: después del filtrado aplicamos una aparición
    // escalonada SIN interferir con sus contadores ni atributos hidden.
    const filterButtons = document.querySelectorAll('.filter[data-filter]');
    filterButtons.forEach(btn => btn.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('hc3d-filter-in'));
      requestAnimationFrame(() => {
        let i = 0;
        cards.forEach(c => {
          if (c.hidden) {
            const scene = scenes.find(s => s.el === c);
            scene?.reset();
            return;
          }
          c.style.setProperty('--hc3d-delay', Math.min(i++, 5) * 42 + 'ms');
          // Reiniciar la animación sin recrear nodos, para respetar enlaces y accesibilidad.
          if (!motionQuery.matches)
            c.classList.add('hc3d-filter-in');
        });
      });
    }));
    document.querySelector('.catalog-grid')?.addEventListener('animationend', ev => {
      if (ev.target.matches('.catalog-card'))
        ev.target.classList.remove('hc3d-filter-in');
    });
    // Indicador muy discreto; solo visible en dispositivos con mouse.
    const intro = document.querySelector('.catalog-intro');
    if (intro && finePointer.matches) {
      const cue = document.createElement('div');
      cue.className = 'hc3d-cue';
      cue.setAttribute('aria-hidden', 'true');
      cue.textContent = 'Mueve el cursor sobre los productos';
      const heading = intro.querySelector('h2');
      if (heading)
        heading.insertAdjacentElement('afterend', cue);
    }
    const turnOff = () => {
      if (!allowDepth())
        scenes.forEach(s => s.reset());
    };
    motionQuery.addEventListener?.('change', turnOff);
    finePointer.addEventListener?.('change', turnOff);
    window.addEventListener('resize', turnOff, { passive: true });
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init, { once: true });
  else
    init();
})();
