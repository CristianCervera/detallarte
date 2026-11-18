/**
 * Detallarte HANDMADE — Aplicación
 * ------------------------------------------------------------
 * SPA sin dependencias con rutas por hash:
 *   #/                      Inicio
 *   #/coleccion/<id>        Colección (mum-beauty, baby, extras, special)
 *   #/producto/<id>         Ficha + configurador
 *   #/encargo               Mi encargo (creador de packs)
 */
(function () {
  const CFG = window.DETALLARTE_CONFIG;
  const DATA = window.DETALLARTE_DATA;
  const Art = window.DetallarteArt;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = Art.escapeXml;
  const money = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: CFG.currency }).format(n);

  const byId = (list, id) => list.find((x) => x.id === id);
  const product = (id) => byId(DATA.products, id);
  const collection = (id) => byId(DATA.collections, id);
  const lineOf = (p) => collection(p.collection).lines.find((l) => l.id === p.line);
  const availableFabrics = DATA.fabrics.filter((f) => f.status !== 'agotada');
  const defaultFabric = (i = 0) => availableFabrics[i % availableFabrics.length].id;

  /* ===================== ICONOS (trazo único, estilo iOS) ===================== */
  const ICONS = {
    scissors: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5 20 17M8 15.5 20 7"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/>',
    star: '<path d="M12 3.6l2.6 5.4 5.9.7-4.4 4 1.2 5.8L12 16.6l-5.3 2.9 1.2-5.8-4.4-4 5.9-.7z"/>',
    moon: '<path d="M19 14.6A7.6 7.6 0 1 1 9.4 5a6.1 6.1 0 0 0 9.6 9.6Z"/>',
    pearl: '<circle cx="12" cy="5.8" r="2.6"/><circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="18.2" r="2.6"/>',
    bow: '<path d="M12 12 4.5 7.5v9zM12 12l7.5-4.5v9z"/><circle cx="12" cy="12" r="1.8"/>',
    pompom: '<circle cx="12" cy="12" r="2.6"/><path d="M12 4v3.2M12 16.8V20M4 12h3.2M16.8 12H20M6.3 6.3l2.3 2.3M15.4 15.4l2.3 2.3M6.3 17.7l2.3-2.3M15.4 8.6l2.3-2.3"/>',
    letter: '<circle cx="12" cy="12" r="8.5"/><path d="M9 16.2 12 8l3 8.2M10 13.6h4"/>',
    tag: '<path d="M3.5 12.4V4.5a1 1 0 0 1 1-1h7.9l8.1 8.1-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.8 6.8 8.2 6.2 8.2-6.2"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.1" cy="6.9" r=".9"/>',
    chat: '<path d="M4 20.2l1.3-3.9A8 8 0 1 1 8.2 19Z"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    spool: '<rect x="6" y="3.5" width="12" height="3" rx="1"/><rect x="6" y="17.5" width="12" height="3" rx="1"/><path d="M8 6.5v11M16 6.5v11M8 9.5l8 2M8 12.5l8 2"/>',
    gift: '<rect x="4" y="9.5" width="16" height="11" rx="1.5"/><path d="M3 6.5h18v3H3zM12 6.5v14M12 6.5S10.6 3 8.6 3 6 5 8.2 6.5M12 6.5S13.4 3 15.4 3 18 5 15.8 6.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    sparkle: '<path d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5ZM18.5 15.5c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8Z"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    arrow: '<path d="M4 12h15M14 6.5 19.5 12 14 17.5"/>',
    shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    sort: '<path d="M8 4v16M4.5 16.5 8 20l3.5-3.5M16 20V4M12.5 7.5 16 4l3.5 3.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowLeft: '<path d="M20 12H5M10 6.5 4.5 12 10 17.5"/>',
    arrowDown: '<path d="M12 4v15M6.5 14 12 19.5l5.5-5.5"/>',
    needle: '<path d="M4 20 18.5 5.5"/><ellipse cx="19.2" cy="4.8" rx="1.2" ry="2.4" transform="rotate(45 19.2 4.8)"/><path d="M19 5c3 4-6 6-3 11s-8 4-10 1"/>',
  };
  const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* ===================== ENCARGO (estado) ===================== */
  const STORE_KEY = 'detallarte-encargo-v1';
  const pack = {
    items: load(),
    save() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(this.items)); } catch (e) { /* sin almacenamiento */ }
      updateBadge();
    },
    add(item) { this.items.push({ ...item, uid: 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }); this.save(); },
    update(uid, data) { const i = this.items.findIndex((x) => x.uid === uid); if (i > -1) { this.items[i] = { ...data, uid }; this.save(); } },
    remove(uid) { this.items = this.items.filter((x) => x.uid !== uid); this.save(); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((a, b) => a + b.qty, 0); },
  };
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter((x) => product(x.productId)) : [];
    } catch (e) { return []; }
  }

  /* ===================== PRECIOS ===================== */
  function embroideryCost(p, emb) {
    if (!emb || !emb.text) return 0;
    if (p.embroidery === 'name') return CFG.embroidery.namePriceIncluded ? 0 : CFG.embroidery.pricePerInitial;
    return emb.text.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, '').length * CFG.embroidery.pricePerInitial;
  }
  function unitPrice(item) {
    const p = product(item.productId);
    const charms = (item.charms || []).reduce((a, id) => a + (byId(DATA.charms, id)?.price || 0), 0);
    return p.price + embroideryCost(p, item.embroidery) + charms;
  }
  /** Calcula subtotal, descuento y total del pack. */
  function totals(items) {
    const units = [];
    items.forEach((it) => { for (let q = 0; q < it.qty; q++) units.push({ uid: it.uid, price: unitPrice(it) }); });
    const subtotal = units.reduce((a, u) => a + u.price, 0);
    const pct = CFG.pack.discountPercent / 100;
    let discount = 0, discountedUid = null, note = '';
    if (units.length >= CFG.pack.minItems) {
      if (CFG.pack.discountMode === 'additional') {
        const sorted = [...units].sort((a, b) => b.price - a.price);
        discount = sorted.slice(1).reduce((a, u) => a + u.price * pct, 0);
        note = `${CFG.pack.discountPercent}% en los artículos adicionales`;
      } else {
        const cheapest = units.reduce((a, b) => (b.price < a.price ? b : a));
        discount = cheapest.price * pct;
        discountedUid = cheapest.uid;
        note = `${CFG.pack.discountPercent}% en el artículo de menor precio`;
      }
    }
    discount = Math.round(discount * 100) / 100;
    return { units: units.length, subtotal, discount, total: subtotal - discount, discountedUid, note };
  }

  /* ===================== RUTAS ===================== */
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs || '') };
  }
  function router(opts = {}) {
    const { parts, query } = parseHash();
    const app = $('#app');
    const keepY = window.scrollY;
    let view;
    if (pvObserver) { pvObserver.disconnect(); pvObserver = null; }
    if (!parts.length || parts[0] === 'inicio') view = viewHome();
    else if (parts[0] === 'coleccion' && collection(parts[1])) view = viewCollection(parts[1], query);
    else if (parts[0] === 'producto' && product(parts[1])) view = viewProduct(parts[1], query);
    else if (parts[0] === 'encargo') view = viewPack();
    else view = viewNotFound();
    app.innerHTML = view.html;
    document.title = view.title ? `${view.title} · ${CFG.brand}` : `${CFG.brand} · Costura artesanal para bebés y mamás`;
    $$('[data-nav]').forEach((a) => {
      const key = a.dataset.nav;
      const active = (key === 'home' && (!parts.length || parts[0] === 'inicio')) || (parts[0] === 'coleccion' && parts[1] === key) || (parts[0] === 'producto' && product(parts[1])?.collection === key);
      a.classList.toggle('active', !!active);
      a.toggleAttribute('aria-current', !!active);
    });
    view.mount && view.mount(app);
    const s = query.get('s');
    if (s && $('#' + s)) setTimeout(() => $('#' + s).scrollIntoView({ behavior: 'smooth' }), 30);
    else window.scrollTo({ top: opts.keepScroll ? keepY : 0, behavior: 'instant' });
    observeReveal();
  }

  /* ===================== COMPONENTES ===================== */
  const arrow = () => icon('arrow');

  /** Foto real del sitio (config.photos[clave]) o, si no hay, la imagen provisional. */
  function sitePhoto(key, fallback, alt = '') {
    const src = CFG.photos && CFG.photos[key];
    return src ? `<img class="photo" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">` : fallback;
  }
  /** Foto real del producto para esa tela o foto de estudio provisional. */
  function productImage(p, cfg, opts = {}) {
    const photo = p.photos && p.photos[cfg.fabrics[0]];
    if (photo && !(cfg.embroidery && cfg.embroidery.text) && !(cfg.charms && cfg.charms.length)) {
      return `<img class="photo" src="${esc(photo)}" alt="${esc(p.name)}" loading="lazy" decoding="async">`;
    }
    const W = opts.w || 400, H = opts.h || 500;
    return Art.scene([{ product: p, cfg, w: opts.pw || W * .95, x: W / 2, y: opts.py || H * .5 }], { studio: true, tone: 'sand', w: W, h: H, label: p.name });
  }
  function productCard(p, i = 0) {
    const fab = p.fabrics === 2 ? [defaultFabric(i), defaultFabric(i + 3)] : [defaultFabric(i)];
    return `<a class="p-card reveal" href="#/producto/${p.id}" data-price="${p.price}" data-line="${p.line}">
      <div class="p-media">${productImage(p, { fabrics: fab })}<span class="p-quick">Personalizar</span></div>
      <h3>${esc(p.name)}</h3>
      <p class="p-price">${money(p.price)}</p>
    </a>`;
  }
  function notice(extra = '') {
    return `<div class="notice ${extra}" role="note">${icon('scissors')}<p><strong>Ediciones limitadas.</strong> Cada pieza se cose a mano y está sujeta a la disponibilidad de telas. Si una tela se agota, te propondremos alternativas.</p></div>`;
  }
  function crumbs(list) {
    return `<nav class="crumbs" aria-label="Migas de pan">${list.map(([label, href], i) => (href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`) + (i < list.length - 1 ? '<span class="sep" aria-hidden="true">/</span>' : '')).join('')}</nav>`;
  }
  function statusLabel(s) {
    return { disponible: 'Disponible', ultimos: 'Últimos metros', agotada: 'Agotada' }[s];
  }
  function panelHead(title, link, linkLabel = 'Ver todo') {
    return `<div class="panel-head"><h2>${title}</h2>${link ? `<a class="link-more" href="${link}">${linkLabel} ${arrow()}</a>` : ''}</div>`;
  }
  /* Garantías (cabecera de portada y pie) */
  const TRUST = [
    ['needle', 'Hecho a mano', 'Pieza a pieza, en el taller'],
    ['scissors', 'Edición limitada', 'Sujeta a disponibilidad de telas'],
    ['shield', 'Sin pago online', 'Confirmamos cada encargo por email'],
    ['chat', 'Atención personal', 'Te asesoramos en tu encargo'],
  ];
  const trustList = (n, cls) => `<ul class="${cls}">${TRUST.slice(0, n).map(([ic, t, s]) => `<li>${icon(ic)}<span><strong>${t}</strong><small>${s}</small></span></li>`).join('')}</ul>`;
  /* Pieza representativa de cada colección */
  const COLL_PICK = { 'mum-beauty': ['beauty-cuadrado', 'muselina-rosa'], baby: ['bloom-saco', 'liberty-floral'], extras: ['babita-bloom', 'cerezas'], special: ['cruz-grande', 'lino-natural'] };
  const collImg = (id, W = 400, H = 400) => sitePhoto(id, Art.scene([{ product: product(COLL_PICK[id][0]), cfg: { fabrics: [COLL_PICK[id][1], 'topitos-crema'] }, x: W / 2, y: H * .52, w: W * .9 }], { studio: true, tone: 'sand', w: W, h: H, label: collection(id).name }), collection(id).name);
  /* Sombra de ramas sobre la portada (luz de ventana) */
  const leafShadow = `<svg class="leaf-shadow" viewBox="0 0 300 300" aria-hidden="true"><defs><filter id="lf-blur"><feGaussianBlur stdDeviation="5"/></filter></defs><g filter="url(#lf-blur)" fill="#3b2a1d"><path d="M300 20C230 60 180 110 120 200" stroke="#3b2a1d" stroke-width="5" fill="none"/>${[[262, 44, -30], [232, 66, 20], [205, 92, -40], [180, 120, 15], [158, 148, -35], [140, 176, 25], [250, 82, 60], [196, 70, -70], [214, 128, 70], [168, 100, -80]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="8" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g></svg>`;

  /* ===================== INICIO ===================== */
  function viewHome() {
    const hero = sitePhoto('hero', Art.scene([
      { product: product('calm-bolso'), cfg: { fabrics: ['vichy-rosa'], embroidery: { text: 'LM', font: 'script', thread: 'blanco' }, charms: [byId(DATA.charms, 'lazo')] }, x: 330, y: 330, w: 520 },
      { product: product('babita-bloom'), cfg: { fabrics: ['cerezas'] }, x: 180, y: 600, w: 230, rot: -8 },
    ], { studio: true, tone: 'sand', w: 640, h: 760, label: 'Bolso para carro y babita Detallarte' }), 'Detallarte');
    const trend = product('bloom-bolso');
    const cats = DATA.collections.map((c) => `<a class="cat reveal" href="#/coleccion/${c.id}"><span class="cat-img">${collImg(c.id)}</span><span class="cat-name">${esc(c.name)}</span></a>`).join('');
    const arrivals = ['bloom-bolso', 'essential-neceser-carro', 'dream-saco', 'toalla-cloud'].map((id, i) => productCard(product(id), i * 2)).join('');
    const more = ['beauty-cuadrado', 'cambiador-bloom', 'funda-soul', 'babita-bloom'].map((id, i) => productCard(product(id), i * 2 + 1)).join('');
    const fabrics = DATA.fabrics.map((f) => `<li class="fabric status-${f.status} reveal"><span class="fabric-sw">${Art.fabricCard(f.id)}</span><span class="fabric-name">${esc(f.name)}</span><span class="fabric-st">${statusLabel(f.status)}</span></li>`).join('');
    const atelier = sitePhoto('taller', Art.scene([{ product: product('nombre-bebe'), cfg: { fabrics: ['lino-natural'], embroidery: { text: 'Detallarte', font: 'script', thread: 'rosa' } }, x: 300, y: 330, w: 480 }], { studio: true, tone: 'sand', w: 600, h: 640, label: 'Nombre bordado en bastidor' }), 'El taller');

    const html = `
    <section class="container hero-wrap">
      <div class="hero-panel">
        <div class="hero-copy reveal">
          <p class="label">Nueva colección ${new Date().getFullYear()}</p>
          <h1>Cosido a mano, pensado para durar.</h1>
          <p class="lead">Neceseres, sacos y bolsos para bebés, mamás y días especiales. Elige la tela, borda sus iniciales y crea tu pack con un ${CFG.pack.discountPercent} % de descuento.</p>
          <div class="hero-actions">
            <a class="btn" href="#/?s=colecciones">Ver colecciones</a>
            <a class="btn btn-ghost" href="#/?s=como-funciona">Cómo encargar</a>
          </div>
          ${trustList(3, 'trust-mini')}
        </div>
        <div class="hero-media">${hero}${leafShadow}</div>
        <a class="trend-card reveal" href="#/producto/${trend.id}">
          <span class="trend-img">${Art.render(trend, { fabrics: ['liberty-floral'] })}</span>
          <span class="trend-txt"><small>Lo más pedido</small><strong>${esc(trend.name)}</strong><em>${money(trend.price)}</em><span class="trend-go">Personalizar ${arrow()}</span></span>
        </a>
      </div>
    </section>

    <section class="container section-sm" id="colecciones">
      ${panelHead('Colecciones')}
      <div class="cats">${cats}</div>
    </section>

    <section class="container section-sm">
      <div class="panel">
        ${panelHead('Novedades', '#/coleccion/baby')}
        <div class="p-grid">${arrivals}</div>
      </div>
    </section>

    <section class="container section-sm" id="taller">
      <div class="split">
        <div class="split-media reveal">${atelier}</div>
        <div class="split-copy reveal">
          <p class="label">El taller</p>
          <h2>Una aguja, un hilo y todo el tiempo que haga falta.</h2>
          <p>Detallarte nace en un pequeño taller de costura con una idea sencilla: que las cosas que os acompañan cada día sean bonitas, prácticas y vuestras.</p>
          <p>Cortamos, cosemos y bordamos cada pieza a mano, en tiradas cortas de telas escogidas una a una. Cuando una tela se termina, la pieza no vuelve.</p>
          <a class="btn btn-ghost" href="#/?s=contacto">Escríbenos</a>
        </div>
      </div>
    </section>

    <section class="container section-sm">
      <div class="panel">
        ${panelHead('Para ti y para regalar', '#/coleccion/mum-beauty')}
        <div class="p-grid">${more}</div>
      </div>
    </section>

    <section class="container section-sm" id="como-funciona">
      ${panelHead('Cómo encargar')}
      <ol class="steps">
        <li class="reveal"><span class="step-ico">${icon('heart')}</span><span class="step-n">01</span><h3>Elige</h3><p>Recorre las colecciones y escoge tus piezas.</p></li>
        <li class="reveal"><span class="step-ico">${icon('needle')}</span><span class="step-n">02</span><h3>Personaliza</h3><p>Tela, iniciales bordadas y charms, con vista previa al momento.</p></li>
        <li class="reveal"><span class="step-ico">${icon('gift')}</span><span class="step-n">03</span><h3>Crea tu pack</h3><p>Combina colecciones y te aplicamos un ${CFG.pack.discountPercent} % de descuento.</p></li>
        <li class="reveal"><span class="step-ico">${icon('mail')}</span><span class="step-n">04</span><h3>¡Lo quiero!</h3><p>Sin pagos en la web: te escribimos para confirmar telas, plazos y envío.</p></li>
      </ol>
    </section>

    <section class="container section-sm" id="telas">
      <div class="panel">
        <div class="panel-head"><h2>Telas de temporada</h2><p class="panel-note">Pocos metros de cada tela. Cuando se agota, no vuelve.</p></div>
        <ul class="fabric-grid">${fabrics}</ul>
      </div>
    </section>

    <section class="container section-sm" id="instagram">
      ${panelHead('@' + esc(CFG.instagram.user), `https://instagram.com/${encodeURIComponent(CFG.instagram.user)}`, 'Seguir')}
      <div class="ig-grid" id="ig-grid"><p class="muted">Cargando publicaciones…</p></div>
    </section>

    <section class="container section-sm" id="contacto">
      <div class="panel contact">
        <div class="reveal">
          <p class="label">Contacto</p>
          <h2>Hablemos de tu encargo</h2>
          <p class="lead">¿Una idea, un evento o dudas sobre una tela? Escríbenos y te responderemos personalmente.</p>
          <ul class="contact-list">
            <li>${icon('mail')}<a href="mailto:${esc(CFG.contact.email)}">${esc(CFG.contact.email)}</a></li>
            <li>${icon('instagram')}<a href="https://instagram.com/${encodeURIComponent(CFG.instagram.user)}" target="_blank" rel="noopener">@${esc(CFG.instagram.user)}</a></li>
            ${CFG.contact.whatsapp ? `<li>${icon('chat')}<a href="https://wa.me/${encodeURIComponent(CFG.contact.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a></li>` : ''}
            <li>${icon('pin')}<span>${esc(CFG.contact.location)}</span></li>
          </ul>
        </div>
        <form class="form reveal" id="contact-form" novalidate>
          <div class="form-row">
            <div class="field"><label for="c-name">Nombre</label><input id="c-name" name="nombre" required autocomplete="name" autocapitalize="words" enterkeyhint="next"></div>
            <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" required autocomplete="email" enterkeyhint="next"></div>
          </div>
          <div class="field"><label for="c-msg">Mensaje</label><textarea id="c-msg" name="mensaje" rows="4" required></textarea></div>
          <label class="check"><input type="checkbox" name="privacidad" required> Acepto que Detallarte use estos datos para responder a mi consulta.</label>
          <button class="btn" type="submit">Enviar mensaje</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`;

    return {
      html,
      mount(root) {
        loadInstagram($('#ig-grid', root));
        $('#contact-form', root).addEventListener('submit', onContactSubmit);
        nextOnEnter($('#contact-form', root));
      },
    };
  }

  /* ===================== COLECCIÓN (tienda con filtro y orden) ===================== */
  function viewCollection(id, query) {
    const c = collection(id);
    const all = DATA.products.filter((p) => p.collection === id);
    const lines = c.lines.filter((l) => !l.comingSoon);
    const soon = c.lines.filter((l) => l.comingSoon);
    const pre = query && lines.find((l) => l.id === query.get('s')) ? query.get('s') : 'all';
    const chips = [['all', 'Todo']].concat(lines.map((l) => [l.id, l.name.replace('Detallarte ', '')]))
      .map(([v, t]) => `<button type="button" class="chip-filter" data-line="${v}" aria-pressed="${v === pre}">${esc(t)}</button>`).join('');
    return {
      title: c.name,
      html: `<section class="container coll-head">
          ${crumbs([['Inicio', '#/'], [c.name]])}
          <div class="coll-banner reveal">
            <div><p class="label">Colección</p><h1>${esc(c.name)}</h1><p class="lead">${esc(c.intro)}</p></div>
            <div class="coll-banner-img">${collImg(id, 560, 420)}</div>
          </div>
        </section>
        <section class="container">
          <div class="toolbar">
            <div class="filters" role="group" aria-label="Filtrar por línea">${icon('filter')}${chips}</div>
            <label class="sort">${icon('sort')}<span class="sr-only">Ordenar</span>
              <select id="sort"><option value="rec">Recomendado</option><option value="asc">Precio: menor a mayor</option><option value="desc">Precio: mayor a menor</option></select></label>
          </div>
          <p class="result-count" id="count" aria-live="polite"></p>
          <div class="p-grid shop-grid" id="shop">${all.map((p, i) => productCard(p, i)).join('')}</div>
          ${soon.map((l) => `<div class="coming-soon reveal">${icon('spool')}<div><strong>${esc(l.name)} · Próximamente</strong><p>Estamos preparando la ${esc(l.name.toLowerCase())}. Si te interesa, te avisamos en cuanto esté lista.</p></div><a class="btn btn-ghost btn-sm" href="#/?s=contacto">Avisadme</a></div>`).join('')}
          ${notice('reveal')}
        </section>`,
      mount(root) {
        const grid = $('#shop', root);
        const cards = $$('.p-card', grid);
        let line = pre, sort = 'rec';
        const apply = () => {
          const list = cards.filter((el) => line === 'all' || el.dataset.line === line);
          const ordered = sort === 'rec' ? list : [...list].sort((a, b) => (sort === 'asc' ? 1 : -1) * (a.dataset.price - b.dataset.price));
          cards.forEach((el) => { el.hidden = !list.includes(el); });
          ordered.forEach((el) => grid.appendChild(el));
          $('#count', root).textContent = `${list.length} ${list.length === 1 ? 'pieza' : 'piezas'}`;
          $$('.chip-filter', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.line === line));
        };
        $('.filters', root).addEventListener('click', (e) => { const b = e.target.closest('.chip-filter'); if (b) { line = b.dataset.line; apply(); } });
        $('#sort', root).addEventListener('change', (e) => { sort = e.target.value; apply(); });
        apply();
      },
    };
  }

  /* ===================== PRODUCTO / CONFIGURADOR ===================== */
  function viewProduct(id, query) {
    const p = product(id);
    const c = collection(p.collection);
    const editing = query.get('editar') && pack.items.find((x) => x.uid === query.get('editar') && x.productId === id);
    const st = editing
      ? { fabrics: [...editing.fabrics], embOn: !!editing.embroidery?.text, emb: { text: '', font: 'script', thread: 'blanco', ...(editing.embroidery || {}) }, charms: new Set(editing.charms || []), qty: editing.qty, notes: editing.notes || '' }
      : { fabrics: p.fabrics === 2 ? [defaultFabric(0), defaultFabric(5)] : [defaultFabric(0)], embOn: p.embroidery === 'name', emb: { text: p.embroidery === 'name' ? 'Lucía' : '', font: 'script', thread: p.embroidery === 'name' ? 'rosa' : 'blanco' }, charms: new Set(), qty: 1, notes: '' };

    const fabricGroup = (slot) => `<div class="swatches" role="radiogroup" aria-label="${slot ? 'Segunda tela' : 'Tela'}">
      ${DATA.fabrics.map((f) => `<button type="button" class="swatch" role="radio" data-slot="${slot}" data-fabric="${f.id}" aria-checked="${st.fabrics[slot] === f.id}" ${f.status === 'agotada' ? 'disabled' : ''} title="${esc(f.name)} · ${statusLabel(f.status)}">${Art.swatch(f.id)}<span class="sr-only">${esc(f.name)}</span>${f.status === 'ultimos' ? '<i class="sw-flag" aria-hidden="true">!</i>' : ''}</button>`).join('')}
    </div><p class="sw-name" data-sw-name="${slot}"></p>`;

    const isName = p.embroidery === 'name';
    const embMax = isName ? 12 : CFG.embroidery.maxInitials;
    const embPriceNote = isName
      ? (CFG.embroidery.namePriceIncluded ? 'El bordado del nombre está incluido en el precio.' : `+${money(CFG.embroidery.pricePerInitial)}`)
      : `Bordado a mano · +${money(CFG.embroidery.pricePerInitial)} por inicial (máx. ${CFG.embroidery.maxInitials}).`;
    const avail = DATA.fabrics.filter((f) => f.status !== 'agotada').length;

    const related = DATA.products.filter((x) => x.line === p.line && x.id !== p.id).concat(DATA.products.filter((x) => x.collection !== p.collection && x.price < 40).slice(0, 3)).slice(0, 4);

    const html = `
    <div class="container product-page">
      ${crumbs([['Inicio', '#/'], [c.name, `#/coleccion/${c.id}`], [lineOf(p).name.replace('Detallarte ', ''), `#/coleccion/${c.id}?s=${p.line}`], [p.name]])}
      <div class="pp-grid">
        <div class="pp-preview" id="pp-preview">
          <div class="preview-stage" id="preview"></div>
          <div class="preview-bar">
            <p class="preview-caption" id="preview-caption" aria-live="polite"></p>
            <span class="preview-price" id="preview-price"></span>
            <button type="button" class="preview-toggle" id="preview-toggle" aria-controls="preview" aria-expanded="true">Reducir</button>
          </div>
          <p class="preview-note">Vista previa orientativa. Cada pieza es única: la colocación del estampado y del bordado puede variar ligeramente.</p>
        </div>
        <div class="pp-info">
          <p class="label">${esc(lineOf(p).name)}</p>
          <h1>${esc(p.name)}</h1>
          <p class="pp-price"><span id="unit-price"></span> <small id="price-breakdown"></small></p>
          <p class="pp-desc">${esc(p.description)}</p>
          ${notice('notice-slim')}
          <form id="configurator" class="configurator" novalidate>
            <details class="acc" open>
              <summary><span class="num" aria-hidden="true">01</span><span class="acc-title"><strong>${p.fabrics === 2 ? 'Las telas' : 'La tela'}</strong><small>${p.fabrics === 2 ? 'Combina dos telas de temporada' : `${avail} telas de temporada`}</small></span></summary>
              <div class="acc-body">
                ${p.fabrics === 2 ? '<p class="label">Tela principal</p>' : ''}${fabricGroup(0)}
                ${p.fabrics === 2 ? '<p class="label">Segunda tela</p>' + fabricGroup(1) : ''}
                <p class="hint"><i class="sw-flag" aria-hidden="true">!</i> Últimos metros · Las telas agotadas no se pueden elegir.</p>
              </div>
            </details>
            <details class="acc" ${isName ? 'open' : ''}>
              <summary><span class="num" aria-hidden="true">02</span><span class="acc-title"><strong>${isName ? 'El nombre' : 'El bordado'}</strong><small>${isName ? 'Bordado a mano, incluido' : `Iniciales a mano · +${money(CFG.embroidery.pricePerInitial)} por letra`}</small></span></summary>
              <div class="acc-body">
                ${isName ? '' : `<label class="switch"><input type="checkbox" id="emb-on" ${st.embOn ? 'checked' : ''}><span></span> Añadir iniciales bordadas a mano</label>`}
                <div class="emb-fields" ${st.embOn ? '' : 'hidden'}>
                  <div class="field"><label for="emb-text">${isName ? 'Nombre del bebé' : `Iniciales (hasta ${CFG.embroidery.maxInitials})`}</label>
                    <input id="emb-text" maxlength="${embMax}" value="${esc(st.emb.text)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" autocapitalize="${isName ? 'words' : 'characters'}" ${isName ? '' : 'class="initials"'} placeholder="${isName ? 'Ej. Lucía' : 'Ej. LMG'}"></div>
                  <p class="label">Estilo de letra</p>
                  <div class="chips" role="radiogroup" aria-label="Estilo de letra">${DATA.embroideryFonts.map((f) => `<button type="button" class="chip" role="radio" data-font="${f.id}" aria-checked="${st.emb.font === f.id}" style="font-family:${f.css}">${esc(f.name)}</button>`).join('')}</div>
                  <p class="label">Color del hilo</p>
                  <div class="threads" role="radiogroup" aria-label="Color del hilo">${DATA.threadColors.map((t) => `<button type="button" class="thread" role="radio" data-thread="${t.id}" aria-checked="${st.emb.thread === t.id}" title="${esc(t.name)}"><span class="dot" style="--c:${t.hex}"></span><span class="sr-only">${esc(t.name)}</span></button>`).join('')}</div>
                </div>
                <p class="hint">${embPriceNote}</p>
              </div>
            </details>
            <details class="acc">
              <summary><span class="num" aria-hidden="true">03</span><span class="acc-title"><strong>Los detalles</strong><small>Charms y accesorios para hacerlo suyo</small></span></summary>
              <div class="acc-body">
                <div class="charm-list">${DATA.charms.map((ch) => `<label class="charm-opt"><input type="checkbox" value="${ch.id}" ${st.charms.has(ch.id) ? 'checked' : ''}><span class="charm-ico">${miniCharm(ch)}</span><span>${esc(ch.name)}</span><span class="muted">+${money(ch.price)}</span></label>`).join('')}</div>
                <p class="hint">¿Buscas otro detalle? Cuéntanoslo en las notas.</p>
              </div>
            </details>
            <details class="acc">
              <summary><span class="num" aria-hidden="true">04</span><span class="acc-title"><strong>La ficha</strong><small>Medidas y cuidados</small></span></summary>
              <div class="acc-body">
                <div class="care-label"><h4>Detallarte · Handmade</h4>
                <table class="spec"><tbody>${p.dims.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
                  <tr><th scope="row">Confección</th><td>Artesanal, cosido a mano</td></tr>
                  <tr><th scope="row">Cuidados</th><td>Lavado a 30 °C, del revés. No usar secadora.</td></tr></tbody></table></div>
              </div>
            </details>
            <div class="field notes-field"><label for="notes">Notas para el taller (opcional)</label><textarea id="notes" rows="2" placeholder="Fecha del evento, preferencias, dudas…">${esc(st.notes)}</textarea></div>
            <div class="buy-row">
              <div class="qty" role="group" aria-label="Cantidad"><button type="button" data-qty="-1" aria-label="Menos">−</button><output id="qty">${st.qty}</output><button type="button" data-qty="1" aria-label="Más">+</button></div>
              <button class="btn btn-lg" type="submit" id="add-btn">${editing ? 'Guardar cambios' : 'Añadir al encargo'}</button>
            </div>
            ${editing ? '' : '<button class="btn btn-ghost btn-lg btn-block" type="button" id="buy-now">Lo quiero ya</button>'}
            <p class="pack-hint">${icon('gift')}<span>Combina 2 o más piezas de cualquier colección y te aplicamos un ${CFG.pack.discountPercent} % de descuento automático.</span></p>
          </form>
        </div>
      </div>
      <section class="related">
        <header class="sec-head reveal"><p class="label">Combínalo</p><h2>Completa tu pack</h2></header>
        <div class="p-grid">${related.map((r, i) => productCard(r, i + 2)).join('')}</div>
      </section>
    </div>`;

    function current() {
      return {
        productId: p.id,
        fabrics: p.fabrics === 2 ? [...st.fabrics] : [st.fabrics[0]],
        embroidery: st.embOn && st.emb.text.trim() ? { text: st.emb.text.trim(), font: st.emb.font, thread: st.emb.thread } : null,
        charms: [...st.charms],
        qty: st.qty,
        notes: st.notes.trim(),
      };
    }

    function refresh(root) {
      const item = current();
      const cfg = { fabrics: item.fabrics, embroidery: item.embroidery, charms: item.charms.map((x) => byId(DATA.charms, x)) };
      $('#preview', root).innerHTML = Art.scene([{ product: p, cfg, x: 250, y: 262, w: 430 }], { studio: true, tone: 'sand', w: 500, h: 540, label: `Vista previa: ${p.name}` });
      const fNames = item.fabrics.map((f) => byId(DATA.fabrics, f).name).join(' + ');
      $('#preview-caption', root).textContent = `${fNames}${item.embroidery ? ` · «${item.embroidery.text}»` : ''}${item.charms.length ? ` · ${item.charms.length} charm${item.charms.length > 1 ? 's' : ''}` : ''}`;
      $$('[data-sw-name]', root).forEach((el) => { const f = byId(DATA.fabrics, st.fabrics[+el.dataset.swName]); el.innerHTML = `${esc(f.name)}<span class="status-${f.status}" style="color:var(${f.status === 'ultimos' ? '--warn-ink' : '--sage-ink'})">${statusLabel(f.status)}</span>`; });
      const u = unitPrice(item);
      $('#unit-price', root).textContent = money(u);
      $('#preview-price', root).textContent = money(u * st.qty);
      const extras = [];
      const ec = embroideryCost(p, item.embroidery);
      if (ec) extras.push(`bordado ${money(ec)}`);
      const cc = u - p.price - ec;
      if (cc) extras.push(`charms ${money(cc)}`);
      $('#price-breakdown', root).textContent = extras.length ? `base ${money(p.price)} + ${extras.join(' + ')}` : '';
      $('#qty', root).textContent = st.qty;
    }

    return {
      title: p.name,
      html,
      mount(root) {
        const form = $('#configurator', root);
        setupStickyPreview(root);
        form.addEventListener('click', (e) => {
          const sw = e.target.closest('.swatch');
          if (sw && !sw.disabled) {
            st.fabrics[+sw.dataset.slot] = sw.dataset.fabric;
            $$(`.swatch[data-slot="${sw.dataset.slot}"]`, form).forEach((b) => b.setAttribute('aria-checked', b === sw));
            refresh(root);
          }
          const ch = e.target.closest('.chip[data-font]');
          if (ch) { st.emb.font = ch.dataset.font; $$('.chip[data-font]', form).forEach((b) => b.setAttribute('aria-checked', b === ch)); refresh(root); }
          const th = e.target.closest('.thread');
          if (th) { st.emb.thread = th.dataset.thread; $$('.thread', form).forEach((b) => b.setAttribute('aria-checked', b === th)); refresh(root); }
          const q = e.target.closest('[data-qty]');
          if (q) { st.qty = Math.max(1, Math.min(99, st.qty + +q.dataset.qty)); refresh(root); }
        });
        const embOn = $('#emb-on', form);
        if (embOn) embOn.addEventListener('change', () => {
          st.embOn = embOn.checked;
          $('.emb-fields', form).hidden = !st.embOn;
          if (st.embOn) $('#emb-text', form).focus({ preventScroll: true });
          refresh(root);
        });
        $('#emb-text', form).addEventListener('input', (e) => {
          let v = e.target.value;
          if (!isName) v = v.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, '').toUpperCase().slice(0, CFG.embroidery.maxInitials);
          else v = v.replace(/[<>]/g, '').slice(0, 12);
          e.target.value = v;
          st.emb.text = v;
          refresh(root);
        });
        $$('.charm-opt input', form).forEach((cb) => cb.addEventListener('change', () => { cb.checked ? st.charms.add(cb.value) : st.charms.delete(cb.value); refresh(root); }));
        $('#notes', form).addEventListener('input', (e) => (st.notes = e.target.value));
        const buyNow = $('#buy-now', form);
        if (buyNow) buyNow.addEventListener('click', () => {
          if (st.embOn && !st.emb.text.trim()) { toast(isName ? 'Escribe el nombre que quieres bordar.' : 'Escribe las iniciales o desactiva el bordado.'); $('#emb-text', form).focus(); return; }
          pack.add(current());
          orderAfterRoute = true;
          location.hash = '#/encargo';
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (st.embOn && !st.emb.text.trim()) {
            toast(isName ? 'Escribe el nombre que quieres bordar.' : 'Escribe las iniciales o desactiva el bordado.');
            $('#emb-text', form).focus();
            return;
          }
          if (editing) { pack.update(editing.uid, current()); toast('Cambios guardados en tu encargo.'); location.hash = '#/encargo'; return; }
          pack.add(current());
          const n = pack.count();
          toast(n >= CFG.pack.minItems
            ? `Añadido. ¡Tu pack ya tiene ${CFG.pack.discountPercent}% de descuento! <a href="#/encargo">Ver encargo →</a>`
            : `Añadido a tu encargo. Añade otro producto y consigue un ${CFG.pack.discountPercent}% de descuento. <a href="#/encargo">Ver encargo →</a>`);
          bump();
        });
        refresh(root);
      },
    };
  }

  /* Vista previa fija en móvil: tamaño ampliado/reducido y altura para los scroll-margin */
  const PV_KEY = 'detallarte-preview-mini';
  let pvObserver = null;
  function setupStickyPreview(root) {
    const pv = $('#pp-preview', root);
    const btn = $('#preview-toggle', root);
    const setMini = (mini) => {
      pv.classList.toggle('mini', mini);
      btn.textContent = mini ? 'Ampliar' : 'Reducir';
      btn.setAttribute('aria-expanded', !mini);
    };
    let mini = false;
    try { mini = localStorage.getItem(PV_KEY) === '1'; } catch (e) { /* sin almacenamiento */ }
    setMini(mini);
    btn.addEventListener('click', () => {
      mini = !pv.classList.contains('mini');
      setMini(mini);
      try { localStorage.setItem(PV_KEY, mini ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    });
    if ('ResizeObserver' in window) {
      pvObserver = new ResizeObserver(() => document.documentElement.style.setProperty('--pv-h', pv.offsetHeight + 'px'));
      pvObserver.observe(pv);
    }
  }

  function miniCharm(ch) {
    return icon(ch.icon);
  }

  let orderAfterRoute = false;
  /* ===================== ENCARGO / PACK ===================== */
  function viewPack() {
    if (!pack.items.length) {
      return {
        title: 'Mi encargo',
        html: `<div class="container narrow empty-pack">
          ${crumbs([['Inicio', '#/'], ['Mi encargo']])}
          <h1>Tu encargo <em>está vacío</em></h1>
          <p class="lead" style="margin-inline:auto">Elige piezas de cualquier colección, personalízalas y crea tu pack con un ${CFG.pack.discountPercent} % de descuento automático.</p>
          <div class="coll-links">${DATA.collections.map((c) => `<a class="btn btn-ghost" href="#/coleccion/${c.id}">${esc(c.name)}</a>`).join('')}</div>
        </div>`,
      };
    }
    const t = totals(pack.items);
    const collectionsInPack = new Set(pack.items.map((i) => product(i.productId).collection));
    const suggestions = DATA.collections.filter((c) => !collectionsInPack.has(c.id)).map((c) => DATA.products.find((p) => p.collection === c.id && p.price < 30) || DATA.products.find((p) => p.collection === c.id)).slice(0, 3);

    const rows = pack.items.map((it) => {
      const p = product(it.productId);
      const u = unitPrice(it);
      const d = t.discountedUid === it.uid;
      return `<li class="pack-item" data-uid="${it.uid}">
        <a class="pi-media" href="#/producto/${p.id}?editar=${it.uid}" aria-label="Editar ${esc(p.name)}">${Art.scene([{ product: p, cfg: { fabrics: it.fabrics, embroidery: it.embroidery, charms: (it.charms || []).map((c) => byId(DATA.charms, c)) }, x: 200, y: 255, w: 370 }], { studio: true, tone: 'sand', w: 400, h: 500 })}</a>
        <div class="pi-body">
          <p class="label">${esc(collection(p.collection).name)} · ${esc(lineOf(p).name.replace('Detallarte ', ''))}</p>
          <h3>${esc(p.name)}</h3>
          <ul class="pi-spec">${describeItem(it).map(([k, v]) => `<li><span>${esc(k)}:</span> ${esc(v)}</li>`).join('')}</ul>
          ${d ? `<p class="pi-discount">−${CFG.pack.discountPercent}% aplicado en una unidad (${money(-u * CFG.pack.discountPercent / 100)})</p>` : ''}
          <div class="pi-actions">
            <div class="qty" role="group" aria-label="Cantidad"><button type="button" data-act="dec" aria-label="Menos">−</button><output>${it.qty}</output><button type="button" data-act="inc" aria-label="Más">+</button></div>
            <a class="link" href="#/producto/${p.id}?editar=${it.uid}" aria-label="Editar ${esc(p.name)}">Editar</a>
            <button type="button" class="pi-remove" data-act="remove" aria-label="Quitar ${esc(p.name)}">${icon('close')}</button>
          </div>
        </div>
        <div class="pi-price"><strong>${money(u * it.qty)}</strong>${it.qty > 1 ? `<small class="muted">${money(u)} / ud.</small>` : ''}</div>
      </li>`;
    }).join('');

    const progress = t.units >= CFG.pack.minItems
      ? `<div class="pack-progress ok">${icon('sparkle')} ¡Pack conseguido! Se aplica un ${t.note}.</div>`
      : `<div class="pack-progress">${icon('gift')} Añade ${CFG.pack.minItems - t.units} producto más de cualquier colección y obtén un ${CFG.pack.discountPercent}% de descuento.</div>`;

    return {
      title: 'Mi encargo',
      html: `<div class="container">
        ${crumbs([['Inicio', '#/'], ['Mi encargo']])}
        <header class="pack-head"><p class="label">Tu pack</p><h1>Tu encargo</h1><p class="lead">Revisa tus piezas. No se realiza ningún pago: al pulsar «¡Lo quiero!» nos llega tu encargo y te escribimos para confirmarlo.</p></header>
        ${progress}
        <div class="pack-grid">
          <ul class="pack-list">${rows}</ul>
          <aside class="summary" aria-label="Resumen del encargo">
            <h2>Resumen</h2>
            <dl>
              <div><dt>Artículos</dt><dd>${t.units}</dd></div>
              <div><dt>Envío</dt><dd class="muted">Se confirma por email</dd></div>
              <div><dt>Subtotal</dt><dd>${money(t.subtotal)}</dd></div>
              <div class="disc ${t.discount ? '' : 'off'}"><dt>Descuento pack <small>${t.discount ? esc(t.note) : `desde ${CFG.pack.minItems} artículos`}</small></dt><dd>${t.discount ? '−' + money(t.discount) : '—'}</dd></div>
              <div class="total"><dt>Total estimado</dt><dd>${money(t.total)}</dd></div>
            </dl>
            <p class="hint">Gastos de envío y plazos de confección se confirman por email según disponibilidad de telas.</p>
            <button class="btn btn-lg btn-block btn-love" type="button" id="want-btn">¡Lo quiero! ${icon('heart')}</button>
            <button class="link link-danger" type="button" id="clear-btn">Vaciar encargo</button>
          </aside>
        </div>
        ${suggestions.length ? `<section class="section"><header class="sec-head reveal"><p class="label">Combínalo</p><h2>Completa tu pack</h2></header><div class="p-grid">${suggestions.map((s, i) => productCard(s, i + 4)).join('')}</div></section>` : ''}
      </div>`,
      mount(root) {
        $('.pack-list', root).addEventListener('click', (e) => {
          const b = e.target.closest('[data-act]');
          if (!b) return;
          const uid = b.closest('.pack-item').dataset.uid;
          const idx = pack.items.findIndex((x) => x.uid === uid);
          const it = pack.items[idx];
          if (b.dataset.act === 'remove') {
            pack.remove(uid);
            router({ keepScroll: true });
            toast(`Has quitado «${esc(product(it.productId).name)}».`, {
              label: 'Deshacer',
              fn: () => { pack.items.splice(idx, 0, it); pack.save(); router({ keepScroll: true }); },
            });
            return;
          }
          if (b.dataset.act === 'inc') { it.qty = Math.min(99, it.qty + 1); pack.save(); }
          if (b.dataset.act === 'dec') { if (it.qty > 1) { it.qty--; pack.save(); } }
          router({ keepScroll: true });
        });
        $('#clear-btn', root).addEventListener('click', () => {
          const prev = [...pack.items];
          pack.clear();
          router();
          toast('Has vaciado tu encargo.', { label: 'Deshacer', fn: () => { pack.items = prev; pack.save(); router(); } });
        });
        $('#want-btn', root).addEventListener('click', openOrderModal);
        if (orderAfterRoute) { orderAfterRoute = false; setTimeout(openOrderModal, 60); }
      },
    };
  }

  function describeItem(it) {
    const p = product(it.productId);
    const out = [];
    const fabs = it.fabrics.map((f) => byId(DATA.fabrics, f)?.name || f);
    out.push([it.fabrics.length > 1 ? 'Telas' : 'Tela', fabs.join(' + ')]);
    if (it.embroidery && it.embroidery.text) {
      const f = byId(DATA.embroideryFonts, it.embroidery.font)?.name;
      const th = byId(DATA.threadColors, it.embroidery.thread)?.name;
      out.push([p.embroidery === 'name' ? 'Nombre bordado' : 'Bordado', `"${it.embroidery.text}" · letra ${f} · hilo ${th}`]);
    } else out.push(['Bordado', 'Sin bordado']);
    out.push(['Charms', it.charms && it.charms.length ? it.charms.map((c) => byId(DATA.charms, c)?.name).join(', ') : 'Ninguno']);
    if (it.notes) out.push(['Notas', it.notes]);
    return out;
  }

  /* ===================== FORMULARIO DE PEDIDO ===================== */
  function openOrderModal() {
    const t = totals(pack.items);
    openModal(`
      <h2 id="modal-title">¡Lo quiero! ${icon('heart')}</h2>
      <p class="muted">Déjanos tus datos y te escribiremos para confirmar telas, plazos y envío. <strong>No se realiza ningún pago ahora.</strong></p>
      <div class="mini-summary">${pack.items.map((it) => `<span>${it.qty} × ${esc(product(it.productId).name)}</span>`).join('')}<strong>Total estimado: ${money(t.total)}${t.discount ? ` <small>(incluye −${money(t.discount)} pack)</small>` : ''}</strong></div>
      <form id="order-form" class="form" novalidate>
        <div class="form-row">
          <div class="field"><label for="o-name">Nombre y apellidos *</label><input id="o-name" name="nombre" required autocomplete="name" autocapitalize="words" enterkeyhint="next"></div>
          <div class="field"><label for="o-email">Email *</label><input id="o-email" name="email" type="email" required autocomplete="email" enterkeyhint="next"></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="o-phone">Teléfono</label><input id="o-phone" name="telefono" type="tel" autocomplete="tel" enterkeyhint="next"></div>
          <div class="field"><label for="o-city">Ciudad / Provincia</label><input id="o-city" name="ciudad" autocomplete="address-level2" autocapitalize="words" enterkeyhint="next"></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="o-date">¿Para cuándo lo necesitas?</label><input id="o-date" name="fecha" type="date"></div>
          <div class="field"><label for="o-pref">Prefiero que me contactéis por</label>
            <select id="o-pref" name="contacto"><option>Email</option><option>WhatsApp</option><option>Teléfono</option></select></div>
        </div>
        <div class="field"><label for="o-msg">Comentarios</label><textarea id="o-msg" name="comentarios" rows="3" placeholder="Evento, regalo, dudas sobre telas…"></textarea></div>
        <label class="check"><input type="checkbox" name="privacidad" required> Acepto que Detallarte use mis datos para gestionar este encargo. *</label>
        <button class="btn btn-lg btn-block btn-love" type="submit">${icon('heart')} Enviar mi encargo</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>`);
    $('#order-form').addEventListener('submit', onOrderSubmit);
    nextOnEnter($('#order-form'));
    setTimeout(() => $('#o-name').focus(), 50);
  }

  /** En iOS la tecla «Siguiente» pasa al siguiente campo en lugar de enviar el formulario. */
  function nextOnEnter(form) {
    form.addEventListener('keydown', (e) => {
      const el = e.target;
      if (e.key !== 'Enter' || el.tagName !== 'INPUT' || el.getAttribute('enterkeyhint') !== 'next') return;
      e.preventDefault();
      const fields = $$('input:not([type="checkbox"]), select, textarea', form);
      const nxt = fields[fields.indexOf(el) + 1];
      if (nxt) nxt.focus();
    });
  }

  function validate(form) {
    let ok = true;
    $$('[required]', form).forEach((el) => {
      const valid = el.type === 'checkbox' ? el.checked : el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : el.value.trim() !== '';
      el.closest('.field, .check').classList.toggle('invalid', !valid);
      el.setAttribute('aria-invalid', !valid);
      if (!valid && ok) { el.focus(); ok = false; }
    });
    return ok;
  }

  function orderReference() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `DH-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }

  function buildOrderText(ref, c) {
    const t = totals(pack.items);
    const L = [];
    L.push(`NUEVO ENCARGO ${ref}`, '='.repeat(40), '');
    L.push('CLIENTE');
    L.push(`Nombre: ${c.nombre}`, `Email: ${c.email}`);
    if (c.telefono) L.push(`Teléfono: ${c.telefono}`);
    if (c.ciudad) L.push(`Ciudad / Provincia: ${c.ciudad}`);
    if (c.fecha) L.push(`Fecha deseada: ${c.fecha}`);
    L.push(`Contacto preferido: ${c.contacto}`, '');
    L.push('PRODUCTOS', '-'.repeat(40));
    pack.items.forEach((it, i) => {
      const p = product(it.productId);
      const u = unitPrice(it);
      L.push(`${i + 1}. ${p.name} — ${lineOf(p).name} (${collection(p.collection).name})`);
      L.push(`   Ref. producto: ${p.id}`);
      describeItem(it).forEach(([k, v]) => L.push(`   ${k}: ${v}`));
      L.push(`   Cantidad: ${it.qty} × ${money(u)} = ${money(u * it.qty)}`);
      if (t.discountedUid === it.uid) L.push(`   Descuento pack: −${CFG.pack.discountPercent}% en 1 unidad`);
      L.push('');
    });
    L.push('-'.repeat(40));
    L.push(`Artículos: ${t.units}`, `Subtotal: ${money(t.subtotal)}`);
    L.push(`Descuento pack: ${t.discount ? '−' + money(t.discount) + ' (' + t.note + ')' : 'no aplica'}`);
    L.push(`TOTAL ESTIMADO: ${money(t.total)}`, '');
    if (c.comentarios) L.push('COMENTARIOS', c.comentarios, '');
    L.push('Envío y plazos pendientes de confirmar con el cliente según disponibilidad de telas.');
    return { text: L.join('\n'), totals: t };
  }

  async function onOrderSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (!validate(form)) return;
    const c = Object.fromEntries(new FormData(form).entries());
    const ref = orderReference();
    const { text, totals: t } = buildOrderText(ref, c);
    const btn = $('button[type="submit"]', form);
    const status = $('.form-status', form);
    btn.disabled = true; btn.textContent = 'Enviando…';
    const res = await sendEmail({
      subject: `Nuevo encargo ${ref} · ${c.nombre} · ${money(t.total)}`,
      fields: { referencia: ref, nombre: c.nombre, email: c.email, telefono: c.telefono || '-', ciudad: c.ciudad || '-', fecha_deseada: c.fecha || '-', contacto_preferido: c.contacto, total_estimado: money(t.total), encargo: text },
      text,
      replyTo: c.email,
    });
    if (res.ok) {
      const summary = text;
      pack.clear();
      $('#modal-content').innerHTML = `<div class="success">
        <div class="success-ico">${icon('heart')}</div>
        <h2 id="modal-title">¡Gracias, ${esc(c.nombre.split(' ')[0])}!</h2>
        <p>${res.via === 'mailto' ? 'Se ha abierto tu programa de correo con el encargo ya redactado. Solo tienes que pulsar <strong>Enviar</strong>.' : 'Hemos recibido tu encargo. Te escribiremos muy pronto a <strong>' + esc(c.email) + '</strong> para confirmar los detalles.'}</p>
        <p class="ref">Referencia: <strong>${ref}</strong></p>
        <details class="acc"><summary>Ver resumen enviado</summary><pre class="order-pre">${esc(summary)}</pre></details>
        <p class="muted">Con cariño, desde el taller.</p>
        <a class="btn" href="#/" data-close>Volver al inicio</a></div>`;
      router();
    } else {
      btn.disabled = false; btn.innerHTML = `${icon('heart')} Enviar mi encargo`;
      status.innerHTML = `No se ha podido enviar. Inténtalo de nuevo o escríbenos a <a href="mailto:${esc(CFG.orderEmail || CFG.contact.email)}">${esc(CFG.orderEmail || CFG.contact.email)}</a>.`;
    }
  }

  async function onContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (!validate(form)) return;
    const c = Object.fromEntries(new FormData(form).entries());
    const btn = $('button[type="submit"]', form);
    const status = $('.form-status', form);
    btn.disabled = true;
    const text = `MENSAJE DE CONTACTO\n\nNombre: ${c.nombre}\nEmail: ${c.email}\n\n${c.mensaje}`;
    const res = await sendEmail({ subject: `Contacto web · ${c.nombre}`, fields: { nombre: c.nombre, email: c.email, mensaje: c.mensaje }, text, replyTo: c.email });
    btn.disabled = false;
    if (res.ok) {
      form.reset();
      status.textContent = res.via === 'mailto' ? 'Se ha abierto tu programa de correo con el mensaje.' : '¡Mensaje enviado! Te responderemos pronto.';
      status.className = 'form-status ok';
    } else {
      status.textContent = 'No se ha podido enviar. Escríbenos directamente por email.';
      status.className = 'form-status err';
    }
  }

  /**
   * Envía un email a Detallarte. Usa FormSubmit (AJAX) si hay orderEmail
   * configurado; si falla o no hay, abre el cliente de correo (mailto).
   */
  async function sendEmail({ subject, fields, text, replyTo }) {
    const to = CFG.orderEmail;
    if (to && CFG.formEndpoint) {
      try {
        const r = await fetch(CFG.formEndpoint + encodeURIComponent(to), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...fields, _subject: subject, _replyto: replyTo, _template: 'box', _captcha: 'false' }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && String(j.success) === 'true') return { ok: true, via: 'api' };
      } catch (err) { /* sigue al plan B */ }
    }
    const mail = to || CFG.contact.email;
    if (!mail) return { ok: false };
    const body = text.length > 1800 ? text.slice(0, 1800) + '\n…' : text;
    window.location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { ok: true, via: 'mailto' };
  }

  /* ===================== INSTAGRAM ===================== */
  /* Publicaciones de muestra (productos del catálogo) mientras no haya feed real conectado */
  const demoPosts = [
    ['bloom-saco', 'liberty-floral', null], ['essential-neceser-carro', 'vichy-rosa', { text: 'MLG', font: 'serif', thread: 'blanco' }],
    ['toalla-cloud', 'seersucker-celeste', { text: 'H', font: 'script', thread: 'azul' }], ['cruz-grande', 'lino-natural', { text: 'A', font: 'script', thread: 'dorado' }],
    ['babita-bloom', 'cerezas', null], ['dream-bolso', 'vichy-salvia', { text: 'NR', font: 'round', thread: 'blanco' }],
    ['nombre-bebe', 'muselina-rosa', { text: 'Lucía', font: 'script', thread: 'blanco' }], ['porta-anillos', 'lino-natural', { text: 'C&J', font: 'serif', thread: 'dorado' }],
  ].map(([pid, fab, emb]) => ({ pid, fab, emb, demo: true, caption: `${product(pid).name}. ${product(pid).description}` }));
  let igPosts = [];
  async function loadInstagram(grid) {
    if (!grid) return;
    igPosts = [];
    if (CFG.instagram.feedUrl) {
      try {
        const r = await fetch(CFG.instagram.feedUrl);
        const j = await r.json();
        const list = Array.isArray(j) ? j : j.posts || j.data || [];
        igPosts = list.slice(0, 8).map((x) => {
          const video = /video/i.test(x.mediaType || x.media_type || '');
          const img = video ? (x.thumbnailUrl || x.thumbnail_url) : ((x.sizes && x.sizes.medium && x.sizes.medium.mediaUrl) || x.mediaUrl || x.media_url);
          return { img, link: x.permalink, caption: x.prunedCaption || x.caption || '' };
        }).filter((x) => x.img);
      } catch (e) { igPosts = []; }
    }
    // Publicaciones elegidas: inserciones oficiales de Instagram
    const permalinks = (CFG.instagram.posts || []).map(igPermalink).filter(Boolean);
    if (!igPosts.length && permalinks.length) { renderIgEmbeds(grid, permalinks); return; }
    if (!igPosts.length) igPosts = demoPosts.map((d) => ({ ...d, link: `https://instagram.com/${CFG.instagram.user}` }));
    grid.innerHTML = igPosts.map((post, i) => `<button type="button" class="ig-tile reveal" data-i="${i}" aria-label="Ver publicación: ${esc(post.caption.slice(0, 60))}">
        <span class="ig-media">${igMedia(post)}</span>
        <span class="ig-over">${icon('instagram')} ${post.demo ? 'Ver pieza' : 'Ver'}</span>
      </button>`).join('');
    observeReveal();
    grid.addEventListener('click', (e) => { const t = e.target.closest('.ig-tile'); if (t) openIg(+t.dataset.i); });
  }
  /** Normaliza un enlace de publicación o reel de Instagram. */
  function igPermalink(url) {
    const m = String(url || '').match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/i);
    return m ? `https://www.instagram.com/${m[1].toLowerCase()}/${m[2]}/` : null;
  }
  /** Muestra publicaciones reales con el sistema oficial de inserción de Instagram (embed.js). */
  function renderIgEmbeds(grid, links) {
    grid.classList.add('ig-embeds');
    grid.innerHTML = links.slice(0, 9).map((u) => `<div class="ig-embed"><blockquote class="instagram-media" data-instgrm-permalink="${esc(u)}?utm_source=ig_embed" data-instgrm-version="14"><a href="${esc(u)}" target="_blank" rel="noopener">Ver esta publicación en Instagram</a></blockquote></div>`).join('');
    const process = () => window.instgrm && window.instgrm.Embeds.process();
    if (window.instgrm) process();
    else if (!document.getElementById('ig-embed-js')) {
      const sc = document.createElement('script');
      sc.id = 'ig-embed-js'; sc.async = true; sc.src = 'https://www.instagram.com/embed.js'; sc.onload = process;
      document.body.appendChild(sc);
    }
  }
  function igMedia(post) {
    if (post.img) return `<img src="${esc(post.img)}" alt="" loading="lazy">`;
    const p = product(post.pid);
    return Art.scene([{ product: p, cfg: { fabrics: [post.fab, 'topitos-crema'], embroidery: post.emb }, x: 250, y: 255, w: 380 }], { studio: true, tone: 'sand', w: 500, h: 500, label: post.caption });
  }
  function openIg(i) {
    const post = igPosts[i];
    const n = igPosts.length;
    const profile = `https://instagram.com/${encodeURIComponent(CFG.instagram.user)}`;
    openModal(`<div class="ig-modal">
        <div class="ig-modal-media">${igMedia(post)}</div>
        <div class="ig-modal-body">
          <p class="ig-user"><span class="ig-avatar" aria-hidden="true">D</span> <strong id="modal-title">@${esc(CFG.instagram.user)}</strong></p>
          <p>${esc(post.caption)}</p>
          <div class="ig-actions">
            ${post.pid
              ? `<a class="btn btn-sm" href="#/producto/${post.pid}" data-close>Personalizar este producto</a><a class="link" href="${profile}" target="_blank" rel="noopener">${icon('instagram')} Ver perfil en Instagram</a>`
              : `<a class="btn btn-sm" href="${esc(post.link || profile)}" target="_blank" rel="noopener">${icon('instagram')} Ver en Instagram</a>`}
          </div>
          <div class="ig-nav"><button type="button" class="btn btn-ghost btn-sm" data-ig="${(i - 1 + n) % n}" aria-label="Publicación anterior">Anterior</button><button type="button" class="btn btn-ghost btn-sm" data-ig="${(i + 1) % n}" aria-label="Publicación siguiente">Siguiente</button></div>
        </div></div>`, 'modal-wide');
    const m = $('#modal-content');
    $$('[data-ig]', m).forEach((b) => b.addEventListener('click', () => openIg(+b.dataset.ig)));
  }

  /* ===================== BUSCADOR ===================== */
  const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function openSearch() {
    openModal(`<h2 id="modal-title">Buscar</h2>
      <div class="search-box">${icon('search')}<input id="q" type="search" placeholder="Neceser, saco, babita, cruz…" autocomplete="off" enterkeyhint="search" aria-label="Buscar productos"></div>
      <ul class="search-results" id="results" aria-live="polite"></ul>`, 'modal-search');
    const q = $('#q'), out = $('#results');
    const render = () => {
      const v = norm(q.value.trim());
      const list = v ? DATA.products.filter((p) => norm(`${p.name} ${p.short} ${lineOf(p).name} ${collection(p.collection).name}`).includes(v)) : DATA.products.slice(0, 6);
      out.innerHTML = list.length ? list.slice(0, 12).map((p) => `<li><a href="#/producto/${p.id}" data-close><span class="sr-thumb">${Art.render(p, { fabrics: [defaultFabric(0)] })}</span><span><strong>${esc(p.name)}</strong><small>${esc(collection(p.collection).name)} · ${esc(lineOf(p).name.replace('Detallarte ', ''))}</small></span><em>${money(p.price)}</em></a></li>`).join('') : '<li class="muted">No hay resultados. Prueba con otra palabra.</li>';
    };
    q.addEventListener('input', render);
    render();
    setTimeout(() => q.focus(), 60);
  }

  /* ===================== MODAL / TOAST / VARIOS ===================== */
  let lastFocus = null;
  function openModal(html, cls = '') {
    const modal = $('#modal');
    if (!modal.open) lastFocus = document.activeElement;
    $('#modal-content').innerHTML = html;
    modal.className = 'modal ' + cls;
    if (!modal.open) modal.showModal();
  }
  function closeModal() {
    const modal = $('#modal');
    if (modal.open) modal.close();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  /** Aviso flotante. action = { label, fn } añade un botón (p. ej. «Deshacer»). */
  function toast(html, action) {
    const t = $('#toast');
    t.innerHTML = `<span>${html}</span>` + (action ? `<button type="button" class="toast-action">${icon('undo')}${esc(action.label)}</button>` : '');
    if (action) {
      $('.toast-action', t).addEventListener('click', () => {
        clearTimeout(toast._t);
        t.classList.remove('show');
        action.fn();
      }, { once: true });
    }
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), action ? 6500 : 4200);
  }
  function updateBadge() {
    const n = pack.count();
    $$('.pack-count').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  }
  function bump() {
    const b = $('.pack-btn');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  function viewNotFound() {
    return { title: 'Página no encontrada', html: `<div class="container narrow empty-pack"><h1>Este hilo <em>no lleva a ninguna parte</em></h1><p class="lead">La página que buscas no existe.</p><a class="btn" href="#/">Volver al inicio</a></div>` };
  }
  let io;
  function observeReveal() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach((el) => el.classList.add('in')); return; }
    io = io || new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -40px 0px' });
    $$('.reveal:not(.in)').forEach((el) => io.observe(el));
  }

  /* ===================== ARRANQUE ===================== */
  function init() {
    Art.injectDefs();
    const modal = $('#modal');
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) closeModal();
    });
    modal.addEventListener('close', () => { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    $('#year').textContent = new Date().getFullYear();
    /* Cabecera grande al entrar; barra compacta cuando sale de la pantalla */
    const mini = $('#mini-header'), mast = $('#masthead');
    const setHeaderH = () => document.documentElement.style.setProperty('--header-h', mini.offsetHeight + 'px');
    setHeaderH();
    if ('ResizeObserver' in window) new ResizeObserver(setHeaderH).observe(mini);
    const showMini = (on) => {
      mini.classList.toggle('show', on);
      mini.toggleAttribute('inert', !on);
      mini.setAttribute('aria-hidden', String(!on));
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => showMini(!en.isIntersecting), { threshold: 0 }).observe(mast);
    else window.addEventListener('scroll', () => showMini(window.scrollY > mast.offsetHeight), { passive: true });
    $$('[data-search]').forEach((b) => b.addEventListener('click', openSearch));
    window.addEventListener('hashchange', () => router());
    updateBadge();
    router();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
