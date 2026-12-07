/* HUICHENG V4.9 | Vista ampliada interactiva.
   Solo perspectivas SIMULADAS de imágenes 2D; no gira un modelo 360° real. */
(() => {
  'use strict';
  const HC_PATH = location.pathname.includes('/pages/') ? '../' : '';
  const boot = () => {
    const section = document.querySelector('.hc49-viewer-section');
    if (!section)
      return;
    const stage = section.querySelector('#hc49-stage');
    const mainObject = section.querySelector('#hc49-stage-image');
    const mainImg = section.querySelector('#hc49-main-image');
    const zoomInput = section.querySelector('#hc49-main-zoom');
    const zoomOutput = section.querySelector('#hc49-main-zoom-output');
    const dialog = section.querySelector('#hc49-modal');
    const viewport = dialog?.querySelector('#hc49-modal-viewport');
    const modalObject = dialog?.querySelector('#hc49-modal-object');
    const modalImg = dialog?.querySelector('#hc49-modal-image');
    const modalPercent = dialog?.querySelector('#hc49-modal-scale');
    if (!stage || !mainObject || !mainImg || !dialog || !viewport || !modalObject || !modalImg)
      return;
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
    const sources = [
      { file: HC_PATH + 'assets/visor-xuri-1.webp', alt: 'Conjunto de componentes XURI MOTOS del material gráfico disponible' },
      { file: HC_PATH + 'assets/visor-xuri-2.webp', alt: 'Acercamiento a componentes mecánicos XURI MOTOS' },
      { file: HC_PATH + 'assets/visor-xuri-3.webp', alt: 'Acercamiento a detalles de componentes XURI MOTOS' }
    ];
    let selected = 0, mainZoom = 1, mainRX = 0, mainRY = 0;
    const position = { x: 0, y: 0, rx: 0, ry: 0, scale: 1 };
    let dragging = false, pointerId = null, dragStart = null, mainFrame = 0;
    const setMain = () => {
      mainObject.style.setProperty('--hc49-mx', mainRX.toFixed(1) + 'deg');
      mainObject.style.setProperty('--hc49-my', mainRY.toFixed(1) + 'deg');
      mainObject.style.setProperty('--hc49-zoom', mainZoom.toFixed(2));
      // CSS custom properties must live on the stage/image itself.
      stage.style.setProperty('--hc49-mx', mainRX.toFixed(1) + 'deg');
      stage.style.setProperty('--hc49-my', mainRY.toFixed(1) + 'deg');
      stage.style.setProperty('--hc49-zoom', mainZoom.toFixed(2));
      if (zoomOutput)
        zoomOutput.textContent = Math.round(mainZoom * 100) + '%';
    };
    const setModal = () => {
      modalObject.style.setProperty('--hc49-pan-x', position.x.toFixed(1) + 'px');
      modalObject.style.setProperty('--hc49-pan-y', position.y.toFixed(1) + 'px');
      modalObject.style.setProperty('--hc49-rx', position.rx.toFixed(1) + 'deg');
      modalObject.style.setProperty('--hc49-ry', position.ry.toFixed(1) + 'deg');
      modalObject.style.setProperty('--hc49-scale', position.scale.toFixed(2));
      if (modalPercent)
        modalPercent.textContent = Math.round(position.scale * 100) + '%';
    };
    const resetModal = () => { Object.assign(position, { x: 0, y: 0, rx: 0, ry: 0, scale: 1 }); setModal(); };
    const resetMain = () => {
      mainRX = 0; mainRY = 0; mainZoom = 1; if (zoomInput)
        zoomInput.value = '100'; stage.style.removeProperty('--hc49-x'); stage.style.removeProperty('--hc49-y'); setMain();
    };
    const choose = (n) => {
      if (n < 0 || n >= sources.length)
        return;
      selected = n;
      const entry = sources[n];
      mainImg.src = entry.file;
      mainImg.alt = entry.alt;
      modalImg.src = entry.file;
      modalImg.alt = entry.alt;
      section.querySelectorAll('[data-hc49-view],[data-hc49-modal-view]').forEach(b => {
        const value = Number(b.dataset.hc49View ?? b.dataset.hc49ModalView);
        b.setAttribute('aria-pressed', String(value === n));
      });
      const counter = section.querySelector('.hc49-stage-top span:last-child');
      if (counter)
        counter.textContent = `0${n + 1} — 03`;
      resetMain();
      resetModal();
    };
    section.querySelectorAll('[data-hc49-view],[data-hc49-modal-view]').forEach(b => b.addEventListener('click', () => choose(Number(b.dataset.hc49View ?? b.dataset.hc49ModalView))));
    zoomInput?.addEventListener('input', () => { mainZoom = clamp(Number(zoomInput.value) / 100, 1, 2); setMain(); });
    if (fine.matches && !reduced.matches) {
      stage.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse')
          return;
        const r = stage.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
        if (mainFrame)
          cancelAnimationFrame(mainFrame);
        mainFrame = requestAnimationFrame(() => {
          mainFrame = 0;
          mainRX = (.5 - y) * 16;
          mainRY = (x - .5) * 22;
          stage.style.setProperty('--hc49-x', (x * 100).toFixed(1) + '%');
          stage.style.setProperty('--hc49-y', (y * 100).toFixed(1) + '%');
          setMain();
        });
      }, { passive: true });
      stage.addEventListener('pointerleave', () => { mainRX = 0; mainRY = 0; stage.style.removeProperty('--hc49-x'); stage.style.removeProperty('--hc49-y'); setMain(); }, { passive: true });
    }
    function open() {
      choose(selected); if (typeof dialog.showModal === 'function') {
        dialog.showModal();
        document.body.classList.add('hc49-viewer-open');
        viewport.focus({ preventScroll: true });
      }
    }
    function close() {
      if (dialog.open)
        dialog.close();
    }
    section.querySelectorAll('[data-hc49-open]').forEach(b => b.addEventListener('click', open));
    section.querySelector('[data-hc49-close]')?.addEventListener('click', close);
    dialog.addEventListener('close', () => { document.body.classList.remove('hc49-viewer-open'); dragging = false; viewport.classList.remove('dragging'); });
    dialog.addEventListener('click', e => {
      if (e.target === dialog)
        close();
    });
    dialog.querySelectorAll('[data-hc49-zoom]').forEach(b => b.addEventListener('click', () => { position.scale = clamp(position.scale + Number(b.dataset.hc49Zoom) * .2, 1, 3.2); setModal(); }));
    dialog.querySelectorAll('[data-hc49-turn]').forEach(b => b.addEventListener('click', () => { position.ry = clamp(position.ry + Number(b.dataset.hc49Turn) * 8, -32, 32); setModal(); }));
    dialog.querySelector('[data-hc49-reset]')?.addEventListener('click', resetModal);
    // The wheel controls zoom only INSIDE the dialog, not normal page scrolling.
    viewport.addEventListener('wheel', e => {
      if (!dialog.open)
        return; e.preventDefault(); position.scale = clamp(position.scale + (e.deltaY < 0 ? .12 : -.12), 1, 3.2); setModal();
    }, { passive: false });
    // Pointer drag: tilt; Shift+drag: pan. Touch drags pan naturally.
    viewport.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !dialog.open)
        return;
      dragging = true;
      pointerId = e.pointerId;
      dragStart = { x: e.clientX, y: e.clientY, rx: position.rx, ry: position.ry, panX: position.x, panY: position.y, pan: e.shiftKey || e.pointerType !== 'mouse' };
      viewport.classList.add('dragging');
      viewport.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    viewport.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== pointerId || !dragStart)
        return;
      const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
      if (dragStart.pan) {
        position.x = clamp(dragStart.panX + dx, -650, 650);
        position.y = clamp(dragStart.panY + dy, -450, 450);
      }
      else {
        position.ry = clamp(dragStart.ry + dx * .14, -35, 35);
        position.rx = clamp(dragStart.rx - dy * .13, -28, 28);
      }
      setModal();
    }, { passive: true });
    const release = e => {
      if (e?.pointerId !== undefined && pointerId !== e.pointerId)
        return; dragging = false; pointerId = null; dragStart = null; viewport.classList.remove('dragging'); try {
          viewport.releasePointerCapture?.(e.pointerId);
        }
      catch { }
    };
    viewport.addEventListener('pointerup', release);
    viewport.addEventListener('pointercancel', release);
    viewport.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        position.ry = clamp(position.ry + 5, -35, 35);
      }
      else if (e.key === 'ArrowLeft') {
        position.ry = clamp(position.ry - 5, -35, 35);
      }
      else if (e.key === 'ArrowUp') {
        position.rx = clamp(position.rx + 5, -28, 28);
      }
      else if (e.key === 'ArrowDown') {
        position.rx = clamp(position.rx - 5, -28, 28);
      }
      else if (e.key === '+' || e.key === '=') {
        position.scale = clamp(position.scale + .1, 1, 3.2);
      }
      else if (e.key === '-') {
        position.scale = clamp(position.scale - .1, 1, 3.2);
      }
      else if (e.key.toLowerCase() === 'r') {
        resetModal();
        e.preventDefault();
        return;
      }
      else
        return;
      setModal();
      e.preventDefault();
    });
    choose(0);
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  else
    boot();
})();
