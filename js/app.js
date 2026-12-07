(() => {
  'use strict';
  const HC_PATH = location.pathname.includes('/pages/') ? '../' : '';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let internal = !!window.__hcInternalEntry;
  try {
    const d = JSON.parse(sessionStorage.getItem('hc-v3-nav') || 'null');
    sessionStorage.removeItem('hc-v3-nav');
    internal = internal || !!(d && d.to === location.pathname && Date.now() - d.ts < 12000);
  }
  catch (e) { }
  const n = performance.getEntriesByType?.('navigation')?.[0];
  const reload = n?.type === 'reload';
  const backForward = n?.type === 'back_forward' || performance.navigation?.type === 2;
  const showIntro = reload || (!internal && !backForward);
  root.classList.toggle('hc-intro', showIntro);
  if (!showIntro)
    root.classList.add('intro-done');
  // App is fully static, but the opening animation is shown on first visit and F5.
  const init = () => {
    // Discreet line beneath the fixed navigation, always separate from the loader.
    const navAccent = document.createElement('div');
    navAccent.className = 'hc-nav-accent';
    navAccent.setAttribute('aria-hidden', 'true');
    document.body.appendChild(navAccent);
    if (root.classList.contains('hc-nav-arrival'))
      setTimeout(() => root.classList.remove('hc-nav-arrival'), 720);
    const intro = root.classList.contains('hc-intro');
    const value = document.querySelector('.loader-percent');
    if (intro) {
      const started = performance.now(), duration = reduced ? 90 : 1050;
      const fill = document.querySelector('.loader-fill'), dots = [...document.querySelectorAll('.loader-dots span')];
      function draw(t) {
        const p = Math.min(100, Math.round((t - started) / duration * 100)); if (value)
          value.textContent = p + '%'; if (fill)
          fill.style.transform = 'scaleX(' + (p / 100) + ')'; dots.forEach((d, i) => d.classList.toggle('active', p >= ((i + 1) * 33))); if (p < 100)
          requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
      setTimeout(() => { root.classList.add('intro-done'); root.style.overflow = ''; }, reduced ? 130 : 1090);
    }
    const toggle = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
    // Mobile menu: synced ARIA state, closes by Escape, clicking a link or clicking outside.
    function setMenu(open) {
      if (!toggle || !nav)
        return; nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
    toggle?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav?.addEventListener('click', e => {
      if (e.target.closest('a[href]'))
        setMenu(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav?.classList.contains('open')) {
        setMenu(false);
        toggle?.focus();
      }
    });
    document.addEventListener('pointerdown', e => {
      if (nav?.classList.contains('open') && !nav.contains(e.target) && !toggle?.contains(e.target))
        setMenu(false);
    });
    addEventListener('resize', () => {
      if (innerWidth > 820 && nav?.classList.contains('open'))
        setMenu(false);
    }, { passive: true });
    let busy = false;
    addEventListener('scroll', () => {
      if (busy)
        return; busy = true; requestAnimationFrame(() => {
          const max = document.documentElement.scrollHeight - innerHeight; const b = document.querySelector('.scroll-line'); if (b)
            b.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%'; busy = false;
        });
    }, { passive: true });
    const els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduced) {
      const ob = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            ob.unobserve(e.target);
          }
        }
      }, { threshold: .05, rootMargin: '0px 0px -30px 0px' });
      els.forEach(el => ob.observe(el));
    }
    else
      els.forEach(el => el.classList.add('visible'));
    const brands = { xuri: { title: 'REPUESTOS Y SOLUCIONES.', kicker: 'MARCA PRINCIPAL / XURI MOTOS', description: 'Repuestos y soluciones mecánicas para el mercado de motocicletas. Incluye familias PREMIUM, RACING, TIRES y XURIMOTOS.', product: HC_PATH + 'assets/xuri-products.webp', logo: HC_PATH + 'assets/xuri-motos.png' }, orijinaru: { title: 'PRECISIÓN TÉCNICA.', kicker: 'MARCA INDEPENDIENTE / ORIJINARU', description: 'Repuestos genuinos y precisión técnica con identidad propia dentro del portafolio.', product: HC_PATH + 'assets/orijinaru-products.webp', logo: HC_PATH + 'assets/orijinaru-manual.png' }, horux: { title: 'IDENTIDAD RIDER.', kicker: 'MARCA INDEPENDIENTE / HORUX', description: 'Indumentaria, estilo de vida y cultura motociclista en una propuesta de marca diferenciada.', product: HC_PATH + 'assets/horux-products.webp', logo: HC_PATH + 'assets/horux-manual.png' }, accexuri: { title: 'ACCESORIOS EN MOVIMIENTO.', kicker: 'MARCA INDEPENDIENTE / ACCEXURI', description: 'Accesorios y nuevos desarrollos, con sus propias líneas de especialización PRO y XTREME.', product: HC_PATH + 'assets/accexuri-manga.webp', logo: HC_PATH + 'assets/accexuri-manual.png' } };
    const controls = document.querySelectorAll('[data-brand-switch]');
    function chooseBrand(key) {
      const d = brands[key]; if (!d)
        return; controls.forEach(el => el.setAttribute('aria-selected', String(el.dataset.brandSwitch === key))); const targets = document.querySelectorAll('[data-brand-surface]'); for (const card of targets) {
          card.classList.add('switch');
          setTimeout(() => {
            const image = card.querySelector('[data-brand-image]'), title = card.querySelector('[data-brand-title]'), desc = card.querySelector('[data-brand-description]'), kind = card.querySelector('[data-brand-kind]'), logo = card.querySelector('[data-brand-logo]'); if (image) {
              image.src = d.product;
              image.alt = 'Recurso visual del portafolio ' + key.toUpperCase();
              image.dataset.brand = key;
            } if (title)
              title.textContent = d.title; if (desc)
              desc.textContent = d.description; if (kind)
              kind.textContent = d.kicker; if (logo) {
                logo.src = d.logo;
                logo.alt = 'Logotipo de ' + key.toUpperCase();
              } card.dataset.brand = key; card.classList.remove('switch');
          }, reduced ? 0 : 170);
        }
    }
    controls.forEach(c => c.addEventListener('click', () => chooseBrand(c.dataset.brandSwitch)));
    const filters = document.querySelectorAll('[data-filter]');
    const products = document.querySelectorAll('[data-product-brand]');
    const counter = document.querySelector('[data-product-count]');
    const catalogGrid = document.querySelector('.catalog-grid');
    function updateFilter(value) {
      filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === value))); let amount = 0; products.forEach(p => {
        const ok = value === 'todos' || p.dataset.productBrand === value; p.hidden = !ok; p.classList.remove('is-featured'); if (ok) {
          amount++;
          if (amount === 1)
            p.classList.add('is-featured');
        }
      }); catalogGrid?.classList.toggle('single-result', amount === 1); if (counter)
        counter.textContent = `${amount} ${amount === 1 ? 'marca' : 'marcas'} visibles`;
    }
    filters.forEach(b => b.addEventListener('click', () => updateFilter(b.dataset.filter)));
    if (filters.length) {
      const selected = new URLSearchParams(location.search).get('marca');
      updateFilter(selected && ['xuri', 'orijinaru', 'horux', 'accexuri'].includes(selected) ? selected : 'todos');
    }
    const ctx = document.getElementById('contact-interest');
    if (ctx) {
      const interest = new URLSearchParams(location.search).get('interes');
      const names = { xuri: 'XURI MOTOS', orijinaru: 'ORIJINARU', horux: 'HORUX', accexuri: 'ACCEXURI' };
      if (names[interest])
        ctx.textContent = 'Seleccionaste la marca ' + names[interest] + '. Puedes mencionar esa familia de productos al comunicarte con HUICHENG mediante sus canales oficiales.';
    }
    // V4: interactive corporate value-chain story, driven by a real tab selection.
    const phases = [
      { over: '01 / ORIGEN', title: 'FABRICACIÓN CONECTADA.', copy: 'Relación directa con fabricantes y gestión de la producción desde el origen.' },
      { over: '02 / ECOSISTEMA', title: 'UNA PLATAFORMA INTEGRADA.', copy: 'HUICHENG articula el control, la auditoría y la optimización de los procesos.' },
      { over: '03 / DESTINO', title: 'CONEXIÓN CON LOS MERCADOS.', copy: 'Una operación orientada al desarrollo de marcas y mercados internacionales.' }
    ];
    const journeyTabs = [...document.querySelectorAll('[data-journey]')], journeyArt = document.querySelector('[data-journey-art]');
    function switchJourney(i) {
      if (!journeyArt || !phases[i])
        return; journeyTabs.forEach((b, j) => b.setAttribute('aria-selected', String(j === i))); journeyArt.style.setProperty('--journey-phase', String(i)); journeyArt.style.setProperty('--journey-offset', String(635 - i * 315)); const cap = journeyArt.querySelector('.journey-caption'); if (cap)
        cap.classList.add('is-switching'); setTimeout(() => {
          const d = phases[i]; const over = journeyArt.querySelector('[data-journey-over]'), title = journeyArt.querySelector('[data-journey-title]'), desc = journeyArt.querySelector('[data-journey-copy]'); if (over)
            over.textContent = d.over; if (title)
            title.textContent = d.title; if (desc)
            desc.textContent = d.copy; cap?.classList.remove('is-switching');
        }, reduced ? 0 : 160);
    }
    journeyTabs.forEach(b => b.addEventListener('click', () => switchJourney(+b.dataset.journey)));
    // Editorial product spotlight: all labels and resources refer to the approved brand families.
    const spotlights = [
      { src: HC_PATH + 'assets/xuri-products.webp', alt: 'Componentes de la marca XURI MOTOS', label: 'XURI MOTOS / REPUESTOS', category: 'MARCA PRINCIPAL', name: 'COMPONENTES PARA MOTOCICLETAS', link: HC_PATH + 'pages/productos.html?marca=xuri#catalogo' },
      { src: HC_PATH + 'assets/orijinaru-products.webp', alt: 'Productos de ORIJINARU', label: 'ORIJINARU / REPUESTOS', category: 'MARCA INDEPENDIENTE', name: 'PRECISIÓN TÉCNICA', link: HC_PATH + 'pages/productos.html?marca=orijinaru#catalogo' },
      { src: HC_PATH + 'assets/horux-products.webp', alt: 'Indumentaria y productos HORUX', label: 'HORUX / CULTURA RIDER', category: 'MARCA INDEPENDIENTE', name: 'ESTILO DE VIDA RIDER', link: HC_PATH + 'pages/productos.html?marca=horux#catalogo' },
      { src: HC_PATH + 'assets/accexuri-manga.webp', alt: 'Manga protectora ACCEXURI', label: 'ACCEXURI / ACCESORIOS', category: 'MARCA INDEPENDIENTE', name: 'ACCESORIOS EN MOVIMIENTO', link: HC_PATH + 'pages/productos.html?marca=accexuri#catalogo' }
    ];
    const spotButtons = [...document.querySelectorAll('[data-spotlight]')], spotStage = document.querySelector('.editorial-stage');
    function switchSpotlight(i) {
      const d = spotlights[i]; if (!d || !spotStage)
        return; spotButtons.forEach((b, j) => b.setAttribute('aria-selected', String(j === i))); spotStage.classList.add('is-switching'); setTimeout(() => {
          const img = spotStage.querySelector('[data-spotlight-image]'); if (img) {
            img.src = d.src;
            img.alt = d.alt;
          } const label = spotStage.querySelector('[data-spotlight-label]'), category = spotStage.querySelector('[data-spotlight-category]'), name = spotStage.querySelector('[data-spotlight-name]'), link = spotStage.querySelector('[data-spotlight-link]'); if (label)
            label.textContent = d.label; if (category)
            category.textContent = d.category; if (name)
            name.textContent = d.name; if (link) {
              link.href = d.link;
              link.setAttribute('aria-label', 'Explorar la familia ' + d.label);
            } spotStage.classList.remove('is-switching');
        }, reduced ? 0 : 190);
    }
    spotButtons.forEach(b => b.addEventListener('click', () => switchSpotlight(+b.dataset.spotlight)));
    // Subtle mouse parallax only on fine pointers; never animate or distort corporate logotypes.
    if (!reduced && matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const scenes = [{ node: document.querySelector('.hero-visual'), x: '--hero-x', y: '--hero-y', scale: 12 }, { node: document.querySelector('.editorial-stage'), x: '--stage-x', y: '--stage-y', scale: 11 }];
      scenes.forEach(({ node, x, y, scale }) => {
        if (!node)
          return; node.addEventListener('pointermove', e => { const r = node.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5; node.style.setProperty(x, (mx * scale).toFixed(1) + 'px'); node.style.setProperty(y, (my * scale).toFixed(1) + 'px'); }, { passive: true }); node.addEventListener('pointerleave', () => { node.style.setProperty(x, '0px'); node.style.setProperty(y, '0px'); });
      });
    }
    // V4.5 · Recorrido operativo accesible, sin inventar métricas ni etapas de seguimiento.
    const opStages = [
      { eyebrow: '01 / MANUFACTURA', title: 'GESTIÓN DESDE EL ORIGEN', description: 'Relación directa con fabricantes y control de la manufactura desde el punto de origen.', slug: 'origen' },
      { eyebrow: '02 / VERIFICACIÓN', title: 'CONTROL Y AUDITORÍA', description: 'Auditoría de mercadería y verificación de calidad como parte de la cadena de suministro.', slug: 'control' },
      { eyebrow: '03 / COORDINACIÓN', title: 'LOGÍSTICA INTEGRADA', description: 'Coordinación de abastecimiento, logística y operaciones internacionales hacia los mercados.', slug: 'logistica' },
      { eyebrow: '04 / CONEXIÓN', title: 'REDES DE MERCADO', description: 'Articulación de marcas y conexión comercial con distribuidores e importadores.', slug: 'mercados' }
    ];
    const opButtons = [...document.querySelectorAll('[data-hc45-step]')];
    const opPanel = document.getElementById('hc45-process-panel');
    function selectOpStage(i, focus = false) {
      const stage = opStages[i];
      if (!stage || !opPanel)
        return;
      opButtons.forEach((btn, j) => { btn.setAttribute('aria-selected', String(j === i)); btn.tabIndex = j === i ? 0 : -1; });
      opPanel.setAttribute('aria-labelledby', opButtons[i].id);
      const over = opPanel.querySelector('[data-hc45-phase]'), title = opPanel.querySelector('[data-hc45-title]'), description = opPanel.querySelector('[data-hc45-description]'), link = opPanel.querySelector('[data-hc45-link]'), bar = opPanel.querySelector('[data-hc45-bar]');
      if (over)
        over.textContent = stage.eyebrow;
      if (title)
        title.textContent = stage.title;
      if (description)
        description.textContent = stage.description;
      if (link)
        link.href = HC_PATH + 'pages/contacto.html?tipo=consulta&etapa=' + encodeURIComponent(stage.slug);
      if (bar)
        bar.style.width = ((i + 1) * 25) + '%';
      if (focus)
        opButtons[i].focus();
    }
    opButtons.forEach((btn, i) => {
      btn.addEventListener('click', () => selectOpStage(i)); btn.addEventListener('keydown', event => {
        let next = null; if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
          next = (i + 1) % opButtons.length; if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
          next = (i + opButtons.length - 1) % opButtons.length; if (event.key === 'Home')
          next = 0; if (event.key === 'End')
          next = opButtons.length - 1; if (next !== null) {
            event.preventDefault();
            selectOpStage(next, true);
          }
      });
    });
    // Contacto V6.4: formulario breve que abre un borrador en el correo del visitante.
    // No existe envío desde el servidor; el usuario confirma el mensaje en su correo.
    const inquiryForm = document.getElementById('hc45-inquiry-form');
    if (inquiryForm) {
      const params = new URLSearchParams(location.search);
      const type = document.getElementById('hc45-inquiry-type');
      const brand = document.getElementById('hc45-inquiry-brand');
      const line = document.getElementById('hc45-inquiry-line');
      const detail = document.getElementById('hc45-inquiry-detail');
      const name = document.getElementById('hc57-inquiry-name');
      const email = document.getElementById('hc57-inquiry-email');
      const status = document.getElementById('hc45-copy-status');
      const interest = document.getElementById('contact-interest');
      const recipient = 'huicheng_group@outlook.com';
      const brandNames = {
        xuri: 'XURI MOTOS',
        orijinaru: 'ORIJINARU',
        horux: 'HORUX',
        accexuri: 'ACCEXURI'
      };
      const stages = {
        origen: 'Fabricación y abastecimiento',
        control: 'Control y auditoría',
        logistica: 'Logística internacional',
        mercados: 'Conexión comercial'
      };
      if (['consulta', 'cotizacion', 'alianza'].includes(params.get('tipo'))) {
        type.value = params.get('tipo');
      }
      if (brandNames[params.get('interes')]) {
        brand.value = params.get('interes');
      }
      const requestedLine = (params.get('linea') || '').slice(0, 90);
      line.value = requestedLine || stages[params.get('etapa')] || '';
      const chosenInterest = line.value || brandNames[brand.value] || '';
      if (interest && chosenInterest) {
        interest.hidden = false;
        interest.textContent = 'Interés: ' + chosenInterest;
      }
      const subjects = {
        consulta: 'Consulta comercial',
        cotizacion: 'Solicitud de cotización',
        alianza: 'Propuesta de colaboración'
      };
      function prepareMessage() {
        if (!inquiryForm.reportValidity()) return null;
        const subject = (subjects[type.value] || subjects.consulta) + ' · HUICHENG';
        const lines = [
          'Hola, equipo HUICHENG:',
          '',
          'Nombre: ' + name.value.trim(),
          'Correo: ' + email.value.trim(),
          'Motivo: ' + (subjects[type.value] || subjects.consulta)
        ];
        if (brandNames[brand.value]) lines.push('Marca: ' + brandNames[brand.value]);
        if (line.value.trim()) lines.push('Producto o línea: ' + line.value.trim());
        lines.push('', detail.value.trim(), '', 'Gracias.');
        return { subject, body: lines.join('\n') };
      }
      function openEmail(event) {
        if (event) event.preventDefault();
        const message = prepareMessage();
        if (!message) return;
        status.textContent = 'Confirma el envío desde tu aplicación de correo.';
        location.href = 'mailto:' + recipient
          + '?subject=' + encodeURIComponent(message.subject)
          + '&body=' + encodeURIComponent(message.body);
      }
      inquiryForm.addEventListener('submit', openEmail);
      document.getElementById('hc57-open-gmail')?.addEventListener('click', () => {
        const message = prepareMessage();
        if (!message) return;
        const gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to='
          + encodeURIComponent(recipient)
          + '&su=' + encodeURIComponent(message.subject)
          + '&body=' + encodeURIComponent(message.body);
        window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        status.textContent = 'Si se abrió Gmail, confirma el envío allí. Si no, permite las ventanas emergentes.';
      });
    }
    // When restored from the back/forward cache, don't leave a dimmed page or revive the loader.
    addEventListener('pageshow', event => {
      if (event.persisted) {
        root.classList.remove('hc-intro', 'is-leaving', 'hc-nav-leaving', 'hc-nav-arrival');
        root.classList.add('intro-done');
        root.style.overflow = '';
        // Animate entry after restoring history, without showing the loader again.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          root.classList.add('hc-nav-arrival');
          setTimeout(() => root.classList.remove('hc-nav-arrival'), 720);
        }));
      }
    });
    // Inter-page transitions use sessionStorage to distinguish internal navigation from reloading.
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download'))
        return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:'))
        return;
      const url = new URL(a.href, location.href);
      const same = url.origin === location.origin || (url.protocol === 'file:' && location.protocol === 'file:');
      if (!same || !url.pathname.endsWith('.html'))
        return;
      if (url.pathname === location.pathname && url.hash)
        return;
      e.preventDefault();
      if (location.protocol === 'file:')
        url.searchParams.set('hc-internal', '1');
      try {
        sessionStorage.setItem('hc-v3-nav', JSON.stringify({ to: url.pathname, ts: Date.now() }));
      }
      catch (err) { }
      // Restore the original line that travels from the active menu item to the destination.
      if (!reduced && innerWidth > 820 && a.closest('.nav')) {
        const nav = a.closest('.nav');
        const previous = nav.querySelector('[aria-current="page"]') || a;
        const p = previous.getBoundingClientRect(), t = a.getBoundingClientRect(), r = nav.getBoundingClientRect();
        const tracer = document.createElement('span');
        tracer.className = 'hc-nav-tracer';
        tracer.setAttribute('aria-hidden', 'true');
        tracer.style.left = (p.left - r.left) + 'px';
        tracer.style.width = p.width + 'px';
        nav.appendChild(tracer);
        a.classList.add('hc-nav-target');
        requestAnimationFrame(() => requestAnimationFrame(() => {
          tracer.style.left = (t.left - r.left) + 'px';
          tracer.style.width = t.width + 'px';
        }));
      }
      root.classList.add('is-leaving', 'hc-nav-leaving');
      setTimeout(() => location.assign(url.href), reduced ? 0 : 375);
    });
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init, { once: true });
  else
    init();
})();
