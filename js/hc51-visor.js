/* HUICHENG — single image viewer. Drag = gentle perspective; wheel = zoom.
   Works with the original 2D image only. Not an actual 360-degree product model. */
(() => {
  'use strict';
  const boot = () => {
    const area = document.querySelector('.hc51-viewer-section');
    if (!area)
      return;
    const stage = area.querySelector('#hc51-preview'), preview = area.querySelector('#hc51-preview-image');
    const modal = area.querySelector('#hc51-modal'), viewport = area.querySelector('#hc51-viewport'), object = area.querySelector('#hc51-object');
    if (!stage || !preview || !modal || !viewport || !object)
      return;
    const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    let rx = 0, ry = 0, zoom = 1, panX = 0, panY = 0, drag = null;
    function apply() { object.style.setProperty('--hc51-rx', rx.toFixed(1) + 'deg'); object.style.setProperty('--hc51-ry', ry.toFixed(1) + 'deg'); object.style.setProperty('--hc51-scale', zoom.toFixed(2)); object.style.setProperty('--hc51-panx', panX.toFixed(1) + 'px'); object.style.setProperty('--hc51-pany', panY.toFixed(1) + 'px'); }
    function reset() { rx = ry = panX = panY = 0; zoom = 1; apply(); }
    function open() {
      if (!modal.open) {
        reset();
        modal.showModal();
        document.body.classList.add('hc51-open');
        viewport.focus({ preventScroll: true });
      }
    }
    function close() {
      if (modal.open)
        modal.close();
    }
    stage.addEventListener('click', open);
    area.querySelector('[data-hc51-open]')?.addEventListener('click', open);
    area.querySelector('[data-hc51-close]')?.addEventListener('click', close);
    area.querySelector('[data-hc51-reset]')?.addEventListener('click', reset);
    modal.addEventListener('click', e => {
      if (e.target === modal)
        close();
    });
    modal.addEventListener('close', () => { document.body.classList.remove('hc51-open'); drag = null; viewport.classList.remove('is-dragging'); });
    if (fine && !reduce) {
      let frame = 0;
      stage.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse')
          return; const r = stage.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { preview.style.setProperty('--hc51-rx', (-y * 9).toFixed(1) + 'deg'); preview.style.setProperty('--hc51-ry', (x * 13).toFixed(1) + 'deg'); });
      }, { passive: true });
      stage.addEventListener('pointerleave', () => { preview.style.setProperty('--hc51-rx', '0deg'); preview.style.setProperty('--hc51-ry', '0deg'); });
    }
    viewport.addEventListener('wheel', e => {
      if (!modal.open)
        return; e.preventDefault(); zoom = clamp(zoom + (e.deltaY < 0 ? .12 : -.12), 1, 3); apply();
    }, { passive: false });
    viewport.addEventListener('pointerdown', e => {
      if (!modal.open || e.button !== 0)
        return; drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, rx, ry, panX, panY, pan: e.shiftKey || e.pointerType === 'touch' }; viewport.setPointerCapture(e.pointerId); viewport.classList.add('is-dragging'); e.preventDefault();
    });
    viewport.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id)
        return; const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY; if (drag.pan) {
          panX = clamp(drag.panX + dx, -600, 600);
          panY = clamp(drag.panY + dy, -420, 420);
        }
      else {
        ry = clamp(drag.ry + dx * .13, -32, 32);
        rx = clamp(drag.rx - dy * .12, -23, 23);
      } apply();
    });
    function release(e) {
      if (drag && e.pointerId === drag.id) {
        drag = null;
        viewport.classList.remove('is-dragging');
        try {
          viewport.releasePointerCapture(e.pointerId);
        }
        catch { }
      }
    }
    viewport.addEventListener('pointerup', release);
    viewport.addEventListener('pointercancel', release);
    viewport.addEventListener('dblclick', reset);
    viewport.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')
        ry = clamp(ry - 5, -32, 32);
      else if (e.key === 'ArrowRight')
        ry = clamp(ry + 5, -32, 32);
      else if (e.key === 'ArrowUp')
        rx = clamp(rx + 5, -23, 23);
      else if (e.key === 'ArrowDown')
        rx = clamp(rx - 5, -23, 23);
      else if (e.key === '+' || e.key === '=')
        zoom = clamp(zoom + .1, 1, 3);
      else if (e.key === '-')
        zoom = clamp(zoom - .1, 1, 3);
      else if (e.key === 'r' || e.key === 'R') {
        reset();
        e.preventDefault();
        return;
      }
      else
        return; apply(); e.preventDefault();
    });
    reset();
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  else
    boot();
})();
