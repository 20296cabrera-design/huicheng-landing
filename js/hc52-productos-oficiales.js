/* HUICHENG | Galería de productos: clic para ampliar, movimiento sutil y zoom con mouse.
   La profundidad se logra sobre fotografía 2D; no se representa una rotación 360° real. */
(() => {
  'use strict';
  const ready = () => {
    const gallery = document.querySelector('.hc52-section');
    const modal = document.getElementById('hc52-dialog');
    if (!gallery || !modal)
      return;
    const image = modal.querySelector('#hc52-dialog-img');
    const stage = modal.querySelector('.hc52-dialog-image');
    const label = modal.querySelector('#hc52-dialog-title');
    const error = modal.querySelector('#hc52-dialog-error');
    const consult = modal.querySelector('#hc52-dialog-consult');
    const close = modal.querySelector('#hc52-close');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const precision = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    let scale = 1, tiltX = 0, tiltY = 0, panX = 0, panY = 0, down = null, lastTrigger = null;
    const render = () => {
      image.style.setProperty('--product-scale', scale.toFixed(3));
      image.style.setProperty('--product-tilt-x', tiltX.toFixed(2) + 'deg');
      image.style.setProperty('--product-tilt-y', tiltY.toFixed(2) + 'deg');
      image.style.setProperty('--product-pan-x', panX.toFixed(1) + 'px');
      image.style.setProperty('--product-pan-y', panY.toFixed(1) + 'px');
    };
    const reset = () => { scale = 1; tiltX = tiltY = panX = panY = 0; render(); };
    gallery.querySelectorAll('.hc52-media').forEach(card => {
      const img = card.querySelector('img');
      if (!img)
        return;
      const showError = () => { card.classList.add('hc52-unavailable'); card.setAttribute('aria-disabled', 'true'); };
      img.addEventListener('error', showError, { once: true });
      if (img.complete && img.naturalWidth === 0)
        showError();
      /* V5.8: sin inclinación 3D en productos destacados. */
      card.style.setProperty('--thumb-rx', '0deg');
      card.style.setProperty('--thumb-ry', '0deg');
      card.addEventListener('click', () => {
        const product = card.closest('[data-hc52-product]');
        if (!product || !img.naturalWidth)
          return;
        lastTrigger = card;
        label.textContent = product.dataset.hc52Name || 'Producto';
        image.classList.remove('hc52-failed');
        image.hidden = false;
        error.hidden = true;
        image.alt = img.alt || label.textContent;
        image.src = img.currentSrc || img.src;
        const link = product.querySelector('.hc52-card-copy a');
        if (link)
          consult.href = link.getAttribute('href');
        reset();
        if (typeof modal.showModal === 'function')
          modal.showModal();
        else
          modal.setAttribute('open', '');
        document.body.classList.add('product-viewer-open');
        stage.focus({ preventScroll: true });
      });
    });
    image.addEventListener('error', () => { image.classList.add('hc52-failed'); image.hidden = true; error.hidden = false; });
    const hide = () => {
      if (modal.open && typeof modal.close === 'function')
        modal.close();
      else {
        modal.removeAttribute('open');
        cleanup();
      }
    };
    function cleanup() {
      document.body.classList.remove('product-viewer-open');
      image.removeAttribute('src');
      down = null;
      stage.classList.remove('is-dragging');
      reset();
      try {
        lastTrigger?.focus({ preventScroll: true });
      }
      catch (_) { }
    }
    close.addEventListener('click', hide);
    modal.addEventListener('click', e => {
      if (e.target === modal)
        hide();
    });
    modal.addEventListener('close', cleanup);
    stage.addEventListener('wheel', e => {
      if (!modal.open || image.hidden)
        return;
      e.preventDefault();
      scale = clamp(scale + (e.deltaY < 0 ? .12 : -.12), 1, 3.5);
      if (scale === 1) {
        panX = panY = 0;
      }
      render();
    }, { passive: false });
    stage.addEventListener('pointerdown', e => {
      if (!modal.open || image.hidden || e.button !== 0)
        return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: tiltX, ty: tiltY, px: panX, py: panY, pan: e.shiftKey && scale > 1 };
      try {
        stage.setPointerCapture(e.pointerId);
      }
      catch (_) { }
      stage.classList.add('is-dragging');
      e.preventDefault();
    });
    stage.addEventListener('pointermove', e => {
      if (!modal.open || image.hidden || reduced)
        return;
      if (down && down.id === e.pointerId) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (down.pan) {
          panX = clamp(down.px + dx, -700, 700);
          panY = clamp(down.py + dy, -500, 500);
        }
        else {
          tiltY = clamp(down.ty + dx * .13, -24, 24);
          tiltX = clamp(down.tx - dy * .12, -18, 18);
        }
      }
      else if (precision && e.pointerType === 'mouse' && scale === 1) {
        const r = stage.getBoundingClientRect();
        tiltY = clamp(((e.clientX - r.left) / r.width - .5) * 9, -6, 6);
        tiltX = clamp((.5 - (e.clientY - r.top) / r.height) * 7, -5, 5);
      }
      else
        return;
      render();
    }, { passive: true });
    function release(e) {
      if (down && down.id === e.pointerId) {
        down = null;
        stage.classList.remove('is-dragging');
        try {
          stage.releasePointerCapture(e.pointerId);
        }
        catch (_) { }
      }
    }
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('pointerleave', () => {
      if (!down && scale === 1) {
        tiltX = tiltY = 0;
        render();
      }
    });
    stage.addEventListener('dblclick', reset);
    stage.addEventListener('keydown', e => {
      let changed = true;
      if (e.key === 'ArrowLeft')
        tiltY = clamp(tiltY - 4, -24, 24);
      else if (e.key === 'ArrowRight')
        tiltY = clamp(tiltY + 4, -24, 24);
      else if (e.key === 'ArrowUp')
        tiltX = clamp(tiltX + 4, -18, 18);
      else if (e.key === 'ArrowDown')
        tiltX = clamp(tiltX - 4, -18, 18);
      else if (e.key === '+' || e.key === '=')
        scale = clamp(scale + .14, 1, 3.5);
      else if (e.key === '-')
        scale = clamp(scale - .14, 1, 3.5);
      else if (e.key.toLowerCase() === 'r')
        reset();
      else
        changed = false;
      if (changed) {
        e.preventDefault();
        render();
      }
    });
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', ready, { once: true });
  else
    ready();
})();
