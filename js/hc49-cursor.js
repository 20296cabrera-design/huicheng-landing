/* HUICHENG V4.9 | Cursor sutil, sin ocultar la flecha del navegador. */
(() => {
  'use strict';
  const init = () => {
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches)
      return;
    const ring = document.createElement('span'), dot = document.createElement('span');
    ring.className = 'hc49-cursor-ring';
    dot.className = 'hc49-cursor-dot';
    ring.setAttribute('aria-hidden', 'true');
    dot.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    let tx = innerWidth / 2, ty = innerHeight / 2, rx = tx, ry = ty, shown = false, active = false, raf = 0;
    const draw = () => {
      if (!active) {
        raf = 0;
        return;
      }
      rx += (tx - rx) * .21;
      ry += (ty - ry) * .21;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      dot.style.transform = `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%)`;
      if (Math.abs(tx - rx) > .12 || Math.abs(ty - ry) > .12)
        raf = requestAnimationFrame(draw);
      else
        raf = 0;
    };
    const tick = () => {
      if (!raf)
        raf = requestAnimationFrame(draw);
    };
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse')
        return;
      tx = e.clientX;
      ty = e.clientY;
      active = true;
      if (!shown) {
        shown = true;
        rx = tx;
        ry = ty;
        document.body.classList.add('hc49-cursor-visible');
      }
      const hover = e.target.closest?.('a,button,[role="button"],input,select,textarea,.catalog-card,.brand-tile,.hc49-stage,.hc49-modal-viewport');
      ring.classList.toggle('hc49-is-hover', Boolean(hover));
      tick();
    }, { passive: true });
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse')
        ring.classList.add('hc49-is-press');
    });
    document.addEventListener('pointerup', () => ring.classList.remove('hc49-is-press'));
    const hide = () => {
      active = false; shown = false; document.body.classList.remove('hc49-cursor-visible'); if (raf)
        cancelAnimationFrame(raf); raf = 0;
    };
    document.addEventListener('pointerout', e => {
      if (!e.relatedTarget)
        hide();
    });
    window.addEventListener('blur', hide);
    fine.addEventListener?.('change', () => {
      if (!fine.matches) {
        hide();
        ring.remove();
        dot.remove();
      }
    });
    reduce.addEventListener?.('change', () => {
      if (reduce.matches) {
        hide();
        ring.remove();
        dot.remove();
      }
    });
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init, { once: true });
  else
    init();
})();
