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
  /* ===================== IDIOMA (español / inglés) ===================== */
  const I18N = window.DETALLARTE_I18N || { ui: {}, data: {} };
  const LANGS = ['es', 'en'];
  const LANG_KEY = 'detallarte-idioma';
  let LANG = (() => {
    try { const v = localStorage.getItem(LANG_KEY); if (LANGS.includes(v)) return v; } catch (e) { /* sin almacenamiento */ }
    return /^en\b/i.test(navigator.language || '') ? 'en' : 'es';
  })();
  /** Traduce un texto escrito en español. {clave} se sustituye por vars.clave. */
  function t(es, vars) {
    let out = LANG === 'en' && I18N.ui[es] != null ? I18N.ui[es] : es;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return out;
  }
  const money = (n) => new Intl.NumberFormat(LANG === 'en' ? 'en-IE' : 'es-ES', { style: 'currency', currency: CFG.currency }).format(n);

  const byId = (list, id) => list.find((x) => x.id === id);
  const product = (id) => byId(DATA.products, id);
  const collection = (id) => byId(DATA.collections, id);
  const lineOf = (p) => collection(p.collection).lines.find((l) => l.id === p.line);
  const availableFabrics = DATA.fabrics.filter((f) => f.status !== 'agotada');
  const defaultFabric = (i = 0) => availableFabrics[i % availableFabrics.length].id;
  const fabricsFor = (p) => (p && p.fabricList === 'sash' ? DATA.sashFabrics : DATA.fabrics);
  const fabricById = (id) => byId(DATA.fabrics, id) || byId(DATA.sashFabrics || [], id);
  const defaultFabricFor = (p, i = 0) => { const list = fabricsFor(p).filter((f) => f.status !== 'agotada'); return list[i % list.length].id; };

  /** Aplica el idioma al catálogo conservando el español original. */
  function applyDataLang() {
    const D = (I18N.data && I18N.data.en) || {};
    const pick = (o, keys, tr) => {
      if (!o._es) o._es = {};
      keys.forEach((k) => { if (!(k in o._es)) o._es[k] = o[k]; o[k] = LANG === 'en' && tr && tr[k] != null ? tr[k] : o._es[k]; });
    };
    const named = (map, id) => (map && map[id] != null ? { name: map[id] } : null);
    DATA.products.forEach((p) => pick(p, ['name', 'short', 'description', 'dims'], (D.products || {})[p.id]));
    DATA.collections.forEach((c) => {
      pick(c, ['tagline', 'intro'], (D.collections || {})[c.id]);
      c.lines.forEach((l) => pick(l, ['name', 'desc'], (D.lines || {})[l.id]));
    });
    DATA.fabrics.forEach((f) => pick(f, ['name'], named(D.fabrics, f.id)));
    DATA.charms.forEach((x) => pick(x, ['name'], named(D.charms, x.id)));
    DATA.threadColors.forEach((x) => pick(x, ['name'], named(D.threads, x.id)));
    DATA.embroideryFonts.forEach((x) => pick(x, ['name'], named(D.fonts, x.id)));
    (DATA.sashFabrics || []).forEach((x) => pick(x, ['name'], named(D.sashFabrics, x.id)));
    [[DATA.handleColors, D.handles], [DATA.towelColors, D.towels], [DATA.biasColors, D.bias], [DATA.zipperColors, D.zippers], [DATA.zipPullers, D.pullers]].forEach(([list, map]) => list.forEach((x) => pick(x, ['name'], named(map, x.id))));
    Object.entries(DATA.ribbons).forEach(([m, list]) => list.forEach((x) => pick(x, ['name'], named((D.ribbons || {})[m], x.id))));
  }
  /** Ejecuta fn con otro idioma (p. ej. el email al taller, siempre en español). */
  function withLang(lang, fn) {
    const prev = LANG;
    if (prev === lang) return fn();
    LANG = lang; applyDataLang();
    try { return fn(); } finally { LANG = prev; applyDataLang(); }
  }
  applyDataLang();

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
    bag: '<path d="M5.5 8.5h13l-1 11.5h-11L5.5 8.5Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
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

  /* Ventajas de la clienta: las calcula el servidor con sus encargos anteriores
   * (por email o teléfono). null = aún no se sabe (se usa el pack normal). */
  let customer = null;   // { first, club, previous: [refs] }
  async function apiPost(path, data) {
    const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(data) });
    if (!r.ok) throw new Error('api ' + r.status);
    return r.json();
  }
  /* Copia del encargo o mensaje para el panel de administración (/admin).
   * No bloquea nada: si el panel no responde, el email se envía igual. */
  function saveToPanel(path, data) {
    try { fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), keepalive: true }).catch(() => {}); } catch (e) { /* sin panel */ }
  }
  const packPct = () => CFG.pack.discountPercent;
  const firstPct = () => (CFG.firstOrder && CFG.firstOrder.discountPercent) || 0;

  /* Telas de cada pieza (exterior, interior, volante…). Volantes opcionales: +CFG.ruffles.price */
  const VOLANTE = { id: 'volante', label: 'Tela del volante' };
  const baseSlots = (p) => (p.slots || [{ id: 'tela', label: 'Tela' }]);
  const allSlots = (p) => (p.ruffle === 'optional' ? [...baseSlots(p), VOLANTE] : baseSlots(p));
  const slotsOf = (p, ruffleOn) => (p.ruffle === 'optional' && !ruffleOn ? baseSlots(p) : allSlots(p));
  const ruffleCost = (p, item) => (p.ruffle === 'optional' && item.ruffle ? (CFG.ruffles && CFG.ruffles.price) || 0 : 0);
  const optName = (list, id) => (byId(list, id) || {}).name || id;
  const matName = (m) => t(m === 'raso' ? 'Raso' : m === 'espiga' ? 'Cinta espiga' : 'Terciopelo');

  /* ===================== PRECIOS ===================== */
  function embroideryCost(p, emb) {
    if (!emb || !emb.text) return 0;
    if (p.embroidery === 'custom') return 0;
    if (p.embPrice != null) return p.embPrice;
    if (p.embroidery === 'name') return CFG.embroidery.namePriceIncluded ? 0 : CFG.embroidery.pricePerInitial;
    return emb.text.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, '').length * CFG.embroidery.pricePerInitial;
  }
  function unitPrice(item) {
    const p = product(item.productId);
    const charms = (item.charms || []).reduce((a, id) => a + (byId(DATA.charms, id)?.price || 0), 0);
    return p.price + embroideryCost(p, item.embroidery) + charms + ruffleCost(p, item);
  }
  /** Calcula subtotal, descuento y total del pack. */
  function totals(items) {
    const units = [];
    items.forEach((it) => { for (let q = 0; q < it.qty; q++) units.push({ uid: it.uid, price: unitPrice(it) }); });
    const subtotal = units.reduce((a, u) => a + u.price, 0);
    const pct = packPct() / 100;
    let discount = 0, discountedUid = null, note = '';
    if (units.length >= CFG.pack.minItems) {
      if (CFG.pack.discountMode === 'total') {
        discount = subtotal * pct;
        note = t('{pct} % sobre el total del encargo', { pct: packPct() });
      } else if (CFG.pack.discountMode === 'additional') {
        const sorted = [...units].sort((a, b) => b.price - a.price);
        discount = sorted.slice(1).reduce((a, u) => a + u.price * pct, 0);
        note = t('{pct} % en los artículos adicionales', { pct: packPct() });
      } else {
        const cheapest = units.reduce((a, b) => (b.price < a.price ? b : a));
        discount = cheapest.price * pct;
        discountedUid = cheapest.uid;
        note = t('{pct} % en el artículo de menor precio', { pct: packPct() });
      }
    }
    discount = Math.round(discount * 100) / 100;
    /* Primera compra: 10 % si el pedido supera el mínimo. No es acumulable con
     * el pack: se aplica el descuento mayor. */
    const firstMin = (CFG.firstOrder && CFG.firstOrder.minTotal) || 0;
    let firstDiscount = customer && customer.first && units.length && subtotal > firstMin ? Math.round(subtotal * firstPct()) / 100 : 0;
    if (firstDiscount && firstDiscount >= discount) { discount = 0; discountedUid = null; } else firstDiscount = 0;
    return { units: units.length, subtotal, discount, firstDiscount, referralDiscount: 0, total: subtotal - discount - firstDiscount, discountedUid, note, pct: packPct() };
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
    document.title = view.title ? `${view.title} · ${CFG.brand}` : `${CFG.brand} · ${t('Costura artesanal para bebés y mamás')}`;
    $$('[data-nav]').forEach((a) => {
      const key = a.dataset.nav;
      const coll = parts[0] === 'coleccion' ? parts[1] : parts[0] === 'producto' ? product(parts[1])?.collection : null;
      const active = (key === 'home' && (!parts.length || parts[0] === 'inicio')) || coll === key || (key === 'more' && MORE_TABS.includes(coll));
      a.classList.toggle('active', !!active);
      a.toggleAttribute('aria-current', !!active);
    });
    view.mount && view.mount(app);
    const s = query.get('s');
    if (s && $('#' + s)) setTimeout(() => $('#' + s).scrollIntoView({ behavior: 'smooth' }), 30);
    else window.scrollTo({ top: opts.keepScroll ? keepY : 0, behavior: 'instant' });
    observeReveal();
  }

  /* Tela de las piezas bordadas de Special (no se elige) */
  const FIXED_FABRIC = 'lino-natural';
  /* Colecciones que en la barra inferior del móvil van dentro de «Más» */
  const MORE_TABS = ['extras', 'special'];
  function openMore() {
    openModal(`<h2 id="modal-title">${t('Colecciones')}</h2>
      <ul class="more-list">${DATA.collections.map((c) => `<li><a href="#/coleccion/${c.id}" data-close><span class="more-img">${collImg(c.id, 160, 160)}</span><span><strong>${esc(c.name)}</strong><small>${esc(c.tagline)}</small></span>${icon('arrow')}</a></li>`).join('')}
        <li><a href="#/?s=club" data-close><span class="more-img more-ico">${icon('sparkle')}</span><span><strong>Club Detallarte</strong><small>${t('Mucho más que comprar')}</small></span>${icon('arrow')}</a></li>
        <li><button type="button" class="more-idea" data-idea><span class="more-img more-ico">${icon('sparkle')}</span><span><strong>${t('Pide tu idea')}</strong><small>${t('Cuéntanos lo que imaginas')}</small></span>${icon('arrow')}</button></li>
        <li><a href="#/encargo" data-close><span class="more-img more-ico">${icon('bag')}</span><span><strong>${t('Mi encargo')}</strong><small>${t('{n} piezas', { n: pack.count() })}</small></span>${icon('arrow')}</a></li></ul>`, 'sheet');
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
    if (Art.hasArt(p)) return Art.photo(p, opts.original ? {} : cfg, { label: p.name });
    const photo = p.photos && p.photos[cfg.fabrics[0]];
    if (photo && !(cfg.embroidery && cfg.embroidery.text) && !(cfg.charms && cfg.charms.length)) {
      return `<img class="photo" src="${esc(photo)}" alt="${esc(p.name)}" loading="lazy" decoding="async">`;
    }
    const W = opts.w || 400, H = opts.h || 500;
    return Art.scene([{ product: p, cfg, w: opts.pw || W * .95, x: W / 2, y: opts.py || H * .5 }], { studio: true, tone: 'sand', w: W, h: H, label: p.name });
  }
  function productCard(p, i = 0) {
    const fab = baseSlots(p).map((_, j) => defaultFabricFor(p, i + j * 3));
    return `<a class="p-card reveal" href="#/producto/${p.id}" data-price="${p.price}" data-line="${p.line}">
      <div class="p-media">${productImage(p, { fabrics: fab }, { original: true })}<span class="p-badges">${p.isNew ? '<span class="p-badge p-new">NEW</span>' : ''}${p.embroidery ? `<span class="p-badge">${icon('needle')}${t(p.embroidery === 'custom' ? 'Bordado personalizado' : 'Bordable')}</span>` : ''}</span><span class="p-quick">${t('Personalizar')}</span></div>
      <h3>${esc(p.name)}</h3>
      <p class="p-price">${money(p.price)}${p.packOf ? ` <small>/ ${t('pack de {n}', { n: p.packOf })}</small>` : ''}</p>
    </a>`;
  }
  function notice(extra = '') {
    return `<div class="notice ${extra}" role="note">${icon('scissors')}<p><strong>${t('Ediciones limitadas.')}</strong> ${t('Cada pieza se cose a mano y está sujeta a la disponibilidad de telas. Si una tela se agota, te propondremos alternativas.')}</p></div>`;
  }
  function crumbs(list) {
    return `<nav class="crumbs" aria-label="${t('Migas de pan')}">${list.map(([label, href], i) => (href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`) + (i < list.length - 1 ? '<span class="sep" aria-hidden="true">/</span>' : '')).join('')}</nav>`;
  }
  function statusLabel(s) {
    return t({ disponible: 'Disponible', ultimos: 'Últimos metros', agotada: 'Agotada' }[s]);
  }
  function panelHead(title, link, linkLabel = 'Ver todo') {
    return `<div class="panel-head"><h2>${t(title)}</h2>${link ? `<a class="link-more" href="${link}">${t(linkLabel)} ${arrow()}</a>` : ''}</div>`;
  }
  /* Garantías (cabecera de portada y pie) */
  const TRUST = [
    ['needle', 'Hecho a mano', 'Pieza a pieza, en el taller'],
    ['scissors', 'Edición limitada', 'Sujeta a disponibilidad de telas'],
    ['shield', 'Sin pago online', 'Confirmamos cada encargo por email'],
    ['chat', 'Atención personal', 'Te asesoramos en tu encargo'],
  ];
  const trustList = (n, cls) => `<ul class="${cls}">${TRUST.slice(0, n).map(([ic, ti, su]) => `<li>${icon(ic)}<span><strong>${t(ti)}</strong><small>${t(su)}</small></span></li>`).join('')}</ul>`;
  /* Pieza representativa de cada colección */
  const COLL_PICK = { 'mum-beauty': ['beauty-cuadrado', 'muselina-rosa'], woman: ['woman-fajin', 'liberty-floral'], baby: ['bloom-saco', 'liberty-floral'], extras: ['babita-bloom', 'cerezas'], special: ['cruz-grande', 'lino-natural'] };
  const collImg = (id, W = 400, H = 400) => sitePhoto(id, Art.scene([{ product: product(COLL_PICK[id][0]), cfg: { fabrics: [COLL_PICK[id][1], 'topitos-crema'] }, x: W / 2, y: H * .52, w: W * .9 }], { studio: true, tone: 'sand', w: W, h: H, label: collection(id).name }), collection(id).name);
  /* Sombra de ramas sobre la portada (luz de ventana) */
  const leafShadow = `<svg class="leaf-shadow" viewBox="0 0 300 300" aria-hidden="true"><defs><filter id="lf-blur"><feGaussianBlur stdDeviation="5"/></filter></defs><g filter="url(#lf-blur)" fill="#3b2a1d"><path d="M300 20C230 60 180 110 120 200" stroke="#3b2a1d" stroke-width="5" fill="none"/>${[[262, 44, -30], [232, 66, 20], [205, 92, -40], [180, 120, 15], [158, 148, -35], [140, 176, 25], [250, 82, 60], [196, 70, -70], [214, 128, 70], [168, 100, -80]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="8" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g></svg>`;

  /* ===================== INICIO ===================== */
  /* Artículo más visitado (lo cuenta el servidor; si no responde, el de config) */
  let topProductId = null;
  function topCard(p) {
    const ring = `<svg class="top-ring" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="top-ring-path" d="M100 100m-80 0a80 80 0 1 1 160 0a80 80 0 1 1 -160 0"/></defs><text><textPath href="#top-ring-path" textLength="498">${esc(t('ARTÍCULO MÁS VISITADO · ARTÍCULO MÁS VISITADO ·'))}</textPath></text><g transform="translate(100 100)">${ICONS.heart ? `<path d="M0 9C-13 0 -11 -12 0 -5C11 -12 13 0 0 9Z" fill="currentColor" opacity=".9"/>` : ''}</g></svg>`;
    return `<a class="top-card" href="#/producto/${p.id}">
      <span class="top-arch">${productImage(p, { fabrics: [defaultFabric(0)] }, { original: true })}</span>
      ${ring}
      <span class="top-txt"><small>${t('El más visitado')}</small><strong>${esc(p.name)}</strong><span class="trend-go">${money(p.price)} · ${t('Personalizar')} ${arrow()}</span></span>
    </a>`;
  }
  async function loadTopProduct(root) {
    try {
      const r = await fetch('api/top', { headers: { accept: 'application/json' } });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.id && product(j.id) && j.id !== topProductId) {
        topProductId = j.id;
        const box = $('#top-card', root);
        if (box) box.innerHTML = topCard(product(j.id));
      }
    } catch (e) { /* sin servidor: se queda el de config */ }
  }
  /* Fondo del banner: seda que se mueve despacio y ramas doradas que se mecen */
  function auraBackground() {
    const leaf = (x, y, r, l = 26) => `<path d="M${x} ${y}q${l * .35} ${-l * .55} ${l} ${-l * .1}q${-l * .45} ${l * .45} ${-l} ${l * .1}z" transform="rotate(${r} ${x} ${y})"/>`;
    const branch = (cls, tr) => `<g class="aura-branch ${cls}" transform="${tr}"><path d="M0 0C40 -60 70 -140 150 -230" fill="none"/>${[[18, -30, -60], [34, -58, 10], [52, -86, -70], [72, -112, 0], [92, -140, -80], [112, -168, -10], [132, -196, -90]].map(([x, y, r], i) => leaf(x, y, r, 28 - i * 1.5)).join('')}</g>`;
    return `<svg class="aura-bg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="silk-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf6f1"/><stop offset=".5" stop-color="#f3e6dd"/><stop offset="1" stop-color="#ead6cb"/></linearGradient>
        <linearGradient id="silk-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="silk-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cfc4" stop-opacity=".0"/><stop offset="1" stop-color="#d9b8a8" stop-opacity=".55"/></linearGradient>
        <filter id="silk-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
        <filter id="silk-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
      </defs>
      <rect width="1440" height="820" fill="url(#silk-a)"/>
      <g class="silk s1" filter="url(#silk-blur)"><path d="M-200 520C120 380 360 640 700 470S1260 300 1660 430V1000H-200Z" fill="url(#silk-c)"/></g>
      <g class="silk s2" filter="url(#silk-soft)"><path d="M-200 300C160 170 420 420 760 280S1300 120 1660 230" fill="none" stroke="url(#silk-b)" stroke-width="70" stroke-linecap="round"/></g>
      <g class="silk s3" filter="url(#silk-blur)"><path d="M-200 700C200 560 520 760 860 610S1320 520 1660 640V1000H-200Z" fill="#e2c3b5" opacity=".45"/></g>
      <g class="silk s4" filter="url(#silk-soft)"><path d="M-200 590C180 470 470 650 820 520S1330 400 1660 500" fill="none" stroke="url(#silk-b)" stroke-width="44" stroke-linecap="round" opacity=".8"/></g>
      <g class="silk s5" filter="url(#silk-blur)"><path d="M-200 120C220 40 520 220 900 110S1380 20 1660 90V-100H-200Z" fill="#fff" opacity=".55"/></g>
      <g class="silk s6"><rect x="-400" y="-200" width="360" height="1300" fill="url(#silk-b)" opacity=".55" transform="rotate(18)"/></g>
      <g class="aura-gold">${branch('b1', 'translate(1200 640) scale(1.15)')}${branch('b2', 'translate(250 820) scale(-1 1) rotate(10)')}${branch('b3', 'translate(1380 260) scale(.7) rotate(-150)')}</g>
      <g class="aura-petals"><g class="aura-petal" style="--y:511px;--d:21.7s;--dl:-22.8s;--s:0.89"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:298px;--d:21.9s;--dl:-15.1s;--s:0.97"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:35px;--d:25.4s;--dl:-12.3s;--s:1.10"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:2px;--d:23.3s;--dl:-8.0s;--s:1.05"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:396px;--d:18.8s;--dl:-10.0s;--s:1.10"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:-37px;--d:25.4s;--dl:-9.2s;--s:1.07"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:445px;--d:16.6s;--dl:-20.0s;--s:0.78"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:193px;--d:20.0s;--dl:-23.8s;--s:1.00"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g><g class="aura-petal" style="--y:110px;--d:20.5s;--dl:-14.3s;--s:1.23"><path d="M0 0C10-14 30-12 34 0 30 12 10 14 0 0Z"/></g></g>
      <g class="aura-sparks"><g class="aura-spark" style="--x:703px;--d:16.6s;--dl:-6.7s;--s:0.53"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:1137px;--d:9.8s;--dl:-9.9s;--s:1.14"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:479px;--d:9.3s;--dl:-7.4s;--s:0.55"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:225px;--d:13.4s;--dl:-1.0s;--s:0.90"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:497px;--d:14.0s;--dl:-9.9s;--s:0.54"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:1239px;--d:12.2s;--dl:-16.6s;--s:0.53"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:312px;--d:11.3s;--dl:-2.5s;--s:0.58"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:671px;--d:13.5s;--dl:-11.6s;--s:0.57"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:1209px;--d:14.1s;--dl:-6.3s;--s:0.88"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:168px;--d:13.5s;--dl:-10.5s;--s:0.85"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:1128px;--d:12.4s;--dl:-5.3s;--s:0.91"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:968px;--d:11.9s;--dl:-4.2s;--s:0.63"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:539px;--d:9.7s;--dl:-5.1s;--s:0.85"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:743px;--d:14.8s;--dl:-4.9s;--s:1.19"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:281px;--d:13.1s;--dl:-2.8s;--s:0.74"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g><g class="aura-spark" style="--x:1041px;--d:12.4s;--dl:-16.4s;--s:0.55"><path d="M0-9C.6-3 3-.6 9 0 3 .6.6 3 0 9-.6 3-3 .6-9 0-3-.6-.6-3 0-9Z"/></g></g>
    </svg>`;
  }
  function viewHome() {
    const sparkle = (cls) => `<svg class="spark ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.8 6.6 4.4 10.4 12 12-7.6 1.6-11.2 5.4-12 12-.8-6.6-4.4-10.4-12-12C7.6 10.4 11.2 6.6 12 0Z"/></svg>`;
    const arches = DATA.collections.map((c) => `<a class="arch-card reveal" href="#/coleccion/${c.id}"><span class="arch-img">${collImg(c.id)}</span><span class="arch-name">${esc(c.name)}</span></a>`).join('');
    const top = product(topProductId) || product(CFG.mostVisited) || DATA.products[0];
    const fabrics = DATA.fabrics.map((f) => `<li class="fabric status-${f.status} reveal"><span class="fabric-sw">${Art.fabricCard(f.id)}</span><span class="fabric-name">${esc(f.name)}</span><span class="fabric-st">${statusLabel(f.status)}</span></li>`).join('');

    const html = `
    <section class="aura" aria-labelledby="aura-title">
      ${auraBackground()}
      <div class="aura-copy">
        <p class="aura-kicker">${t('Diseño propio · Hecho a mano')}</p>
        <h1 id="aura-title" class="aura-logo"><img src="assets/logo-detallarte.png" alt="Detallarte Handmade" width="668" height="600" fetchpriority="high"></h1>
        <p class="aura-sub">${t('Complementos, accesorios y detalles personalizados para mujeres, mamás, bebés y ocasiones especiales.')}</p>
        <div class="aura-actions"><a class="btn" href="#/?s=colecciones">${t('Ver colecciones')}</a><button type="button" class="btn btn-ghost" data-idea>${t('Pide tu idea')}</button></div>
      </div>
    </section>

    <section class="arches-sec" id="colecciones" aria-labelledby="arches-title">
      <h2 id="arches-title" class="arches-title">${t('Nuestras colecciones')}</h2>
      <div class="arches">${arches}</div>
    </section>

    <section class="container section-sm idea-sec" id="idea">
      <div class="idea-box reveal">
        <span class="idea-ico" aria-hidden="true">${icon('sparkle')}</span>
        <div>
          <h2>${t('¿Tienes una idea propia?')}</h2>
          <p>${t('Además de personalizar nuestras piezas, puedes pedirnos algo que hayas imaginado tú. Cuéntanos qué quieres y lo valoramos para decirte si es posible.')}</p>
        </div>
        <button type="button" class="btn" data-idea>${t('Pide tu idea')}</button>
      </div>
    </section>

    <section class="container feature">
      <div class="intro-box reveal">
        <p class="label">${t('Diseño propio · Hecho para ti')}</p>
        <h2><span class="h1-caps">${t('Más que un detalle')}</span> <span class="script">${t('una forma de crear')}</span></h2>
        <p class="lead">${t('En Detallarte diseñamos piezas con identidad propia, cuidando cada elección y cada acabado. Personaliza, combina y participa en el proceso para crear algo único, hecho a tu gusto y con nuestra esencia.')}</p>
        <div class="hero-actions">
          <a class="btn" href="#/?s=colecciones">${t('Ver colecciones')}</a>
          <a class="btn btn-ghost" href="#/?s=como-funciona">${t('Personaliza el tuyo')}</a>
        </div>
      </div>
      <div class="top-wrap reveal" id="top-card">${topCard(top)}</div>
    </section>

    <section class="band" aria-labelledby="band-title">
      ${sparkle('s1')}${sparkle('s2')}${sparkle('s3')}${sparkle('s4')}
      <div class="container">
        <h2 id="band-title">${t('Detalles que se quedan')}</h2>
        <p>${t('Pieza a pieza, en el taller')}</p>
        ${sparkle('s5')}
      </div>
    </section>

    <section class="container welcome" id="taller">
      <div class="welcome-media collage reveal" aria-label="${t('Fotos del taller: telas y piezas hechas a mano')}" role="img">
        <img class="c1" src="assets/img/taller/telas-1.jpg" alt="" loading="lazy" decoding="async">
        <img class="c2" src="assets/img/taller/telas-2.jpg" alt="" loading="lazy" decoding="async">
        <img class="c3" src="assets/img/taller/telas-3.jpg" alt="" loading="lazy" decoding="async">
        <span class="script collage-note">${t('Desde el taller')}</span>
      </div>
      <div class="welcome-box reveal">
        <p class="script welcome-hi">${t('Bienvenida')}</p>
        <h2>${t('Nuestra esencia')}</h2>
        <p class="welcome-sub">${t('Diseño propio, creado para ti.')}</p>
        <p>${t('Detallarte nace de una ilusión familiar: crear piezas especiales que combinan diseño, calidad y personalidad.')}</p>
        <p>${t('Diseñamos y elaboramos cada producto cuidando cada detalle, apostando por una producción cercana y una forma propia de entender la personalización.')}</p>
        <p>${t('Queremos que formes parte del proceso, que elijas, combines y aportes tu toque personal para convertir cada creación en algo único.')}</p>
        <p class="welcome-quote">${t('Porque en Detallarte no solo creamos productos, damos forma a tus ideas.')}</p>
        <a class="btn" href="#/?s=contacto">${t('Escríbenos')}</a>
      </div>
    </section>

    <section class="container section-sm" id="club">
      <ul class="perks-grid">
        <li class="perk reveal"><span class="perk-ico" aria-hidden="true">${icon('bag')}</span><span class="perk-big">${firstPct()}%</span><h3 class="perk-pill">${t('Primera compra')}</h3>
          <p class="perk-lead">${t('¡Te damos la bienvenida a Detallarte!')}</p>
          <p>${t('Disfruta de un {pct} % de descuento en tu primer pedido.', { pct: firstPct() })}</p>
          <span class="perk-tag">${icon('tag')} ${t('En compras superiores a {min}', { min: money(CFG.firstOrder.minTotal) })}</span></li>
        <li class="perk perk-club reveal"><span class="perk-ico" aria-hidden="true">${icon('gift')}</span><span class="perk-big">${CFG.pack.discountPercent}%</span><h3 class="perk-pill">${t('Crea tu pack')}</h3>
          <p>${t('Combina dos o más piezas de nuestras colecciones y consigue un {pct} % de descuento.', { pct: CFG.pack.discountPercent })}</p></li>
        <li class="perk reveal"><span class="perk-ico" aria-hidden="true">${icon('heart')}</span><h3 class="perk-club-title">Club Detallarte</h3>
          <p class="perk-lead"><em>${t('Mucho más que comprar, formar parte de Detallarte.')}</em></p>
          <ul class="perk-list">
            <li>${icon('star')}<span>${t('Acceso anticipado a nuevas colecciones.')}</span></li>
            <li>${icon('gift')}<span>${t('Detalles sorpresa en tus pedidos.')}</span></li>
            <li>${icon('tag')}<span>${t('Descuentos exclusivos en campañas especiales.')}</span></li>
          </ul></li>
      </ul>
      <p class="perks-note"><span aria-hidden="true">${icon('heart')}</span>${t('Los descuentos no son acumulables.')}</p>
    </section>

    <section class="container section-sm" id="como-funciona">
      ${panelHead('Cómo encargar')}
      <ol class="steps">
        <li class="reveal"><span class="step-ico">${icon('heart')}</span><span class="step-n">01</span><h3>${t('Elige')}</h3><p>${t('Recorre las colecciones y escoge tus piezas.')}</p></li>
        <li class="reveal"><span class="step-ico">${icon('needle')}</span><span class="step-n">02</span><h3>${t('Personaliza')}</h3><p>${t('Telas, volantes, cintas y bordado, con vista previa al momento.')}</p></li>
        <li class="reveal"><span class="step-ico">${icon('gift')}</span><span class="step-n">03</span><h3>${t('Crea tu pack')}</h3><p>${t('Combina colecciones y te aplicamos un {pct} % de descuento.', { pct: packPct() })}</p></li>
        <li class="reveal"><span class="step-ico">${icon('mail')}</span><span class="step-n">04</span><h3>${t('¡Lo quiero!')}</h3><p>${t('Sin pagos en la web: te escribimos para confirmar telas, plazos y envío.')}</p></li>
      </ol>
    </section>

    <section class="container section-sm" id="telas">
      <div class="panel">
        <div class="panel-head"><h2>${t('Telas de temporada')}</h2><p class="panel-note">${t('Telas escogidas una a una. Sujetas a disponibilidad.')}</p></div>
        <ul class="fabric-grid">${fabrics}</ul>
      </div>
    </section>

    <section class="container section-sm" id="instagram">
      ${panelHead('@' + esc(CFG.instagram.user), `https://instagram.com/${encodeURIComponent(CFG.instagram.user)}`, 'Seguir')}
      <div class="ig-grid" id="ig-grid"><p class="muted">${t('Cargando publicaciones…')}</p></div>
    </section>

    <section class="container section-sm" id="contacto">
      <div class="panel contact">
        <div class="reveal">
          <p class="label">${t('Contacto')}</p>
          <h2>${t('Hablemos de tu encargo')}</h2>
          <p class="lead">${t('¿Una idea, un evento o dudas sobre una tela? Escríbenos y te responderemos personalmente.')}</p>
          <ul class="contact-list">
            <li>${icon('mail')}<a href="mailto:${esc(CFG.contact.email)}">${esc(CFG.contact.email)}</a></li>
            <li>${icon('instagram')}<a href="https://instagram.com/${encodeURIComponent(CFG.instagram.user)}" target="_blank" rel="noopener">@${esc(CFG.instagram.user)}</a></li>
            ${CFG.contact.whatsapp ? `<li>${icon('chat')}<a href="https://wa.me/${encodeURIComponent(CFG.contact.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a></li>` : ''}
            <li>${icon('pin')}<span>${esc(t(CFG.contact.location))}</span></li>
          </ul>
        </div>
        <form class="form reveal" id="contact-form" novalidate>
          <div class="form-row">
            <div class="field"><label for="c-name">${t('Nombre')}</label><input id="c-name" name="nombre" required autocomplete="name" autocapitalize="words" enterkeyhint="next"></div>
            <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" required autocomplete="email" enterkeyhint="next"></div>
          </div>
          <div class="field"><label for="c-msg">${t('Mensaje')}</label><textarea id="c-msg" name="mensaje" rows="4" required></textarea></div>
          <label class="check"><input type="checkbox" name="privacidad" required> ${t('Acepto que Detallarte use estos datos para responder a mi consulta.')}</label>
          <button class="btn" type="submit">${t('Enviar mensaje')}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`;

    return {
      html,
      mount(root) {
        loadInstagram($('#ig-grid', root));
        loadTopProduct(root);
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
    const chips = lines.map((l) => [l.id, l.name.replace('Detallarte ', '')])
      .map(([v, lbl]) => `<button type="button" class="chip-filter" data-line="${v}" aria-pressed="${v === pre}">${esc(lbl)}</button>`).join('');
    return {
      title: c.name,
      html: `<section class="container coll-head">
          ${crumbs([[t('Inicio'), '#/'], [c.name]])}
          <div class="coll-banner reveal">
            <div><p class="label">${t('Colección')}</p><h1>${esc(c.name)}</h1><p class="lead">${esc(c.intro)}</p></div>
            <div class="coll-banner-img">${collImg(id, 560, 420)}</div>
          </div>
        </section>
        <section class="container">
          <div class="toolbar">
            <div class="filters" role="group" aria-label="${t('Filtrar por línea')}">${icon('filter')}${chips}</div>
            <label class="sort">${icon('sort')}<span class="sr-only">${t('Ordenar')}</span>
              <select id="sort"><option value="rec">${t('Recomendado')}</option><option value="asc">${t('Precio: menor a mayor')}</option><option value="desc">${t('Precio: mayor a menor')}</option></select></label>
          </div>
          <p class="result-count" id="count" aria-live="polite"></p>
          <div class="p-grid shop-grid" id="shop">${all.map((p, i) => productCard(p, i)).join('')}</div>
          ${soon.map((l) => `<div class="coming-soon reveal">${icon('spool')}<div><strong>${esc(l.name)} · ${t('Próximamente')}</strong><p>${t('Estamos preparando esta pieza. Si te interesa, te avisamos en cuanto esté lista.')}</p></div><a class="btn btn-ghost btn-sm" href="#/?s=contacto">${t('Avisadme')}</a></div>`).join('')}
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
          $('#count', root).textContent = list.length === 1 ? t('1 pieza') : t('{n} piezas', { n: list.length });
          $$('.chip-filter', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.line === line));
        };
        $('.filters', root).addEventListener('click', (e) => { const b = e.target.closest('.chip-filter'); if (b) { line = line === b.dataset.line ? 'all' : b.dataset.line; apply(); } });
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
      ? { fabrics: [...editing.fabrics], embOn: !!editing.embroidery?.text, emb: { text: '', font: 'script', thread: 'blanco', threads: [], ...(editing.embroidery || {}) }, charms: new Set(editing.charms || []), qty: editing.qty, notes: editing.notes || '', ribbon: editing.ribbon ? { ...editing.ribbon } : null, ruffle: !!editing.ruffle, opts: { ...(editing.opts || {}) } }
      : { fabrics: allSlots(p).map((_, j) => defaultFabricFor(p, j * 5)), ruffle: false, opts: {}, embOn: p.embroidery === 'name' || p.embroidery === 'custom', emb: { text: p.embroidery === 'name' ? 'Lucía' : '', font: 'script', thread: p.embroidery === 'name' ? 'rosa' : 'blanco', threads: p.embroidery === 'custom' ? ['rosa', 'salvia'] : [] }, charms: new Set(), qty: 1, notes: '', ribbon: null };
    st.emb.font = 'script';   // una sola letra: el bordado es a mano
    if (p.ribbon && (!st.ribbon || !p.ribbon.includes(st.ribbon.mat))) st.ribbon = { mat: p.ribbon[0], color: DATA.ribbons[p.ribbon[0]][0].id };
    allSlots(p).forEach((_, j) => { if (!st.fabrics[j]) st.fabrics[j] = defaultFabricFor(p, j * 5); });
    /* colores de toalla, bies y cremallera (por defecto, el primero de cada lista) */
    const OPTS = [
      p.towel && { key: 'towel', list: DATA.towelColors, label: 'Color de la toalla' },
      p.bias && { key: 'bias', list: DATA.biasColors, label: 'Color del bies' },
      p.zipper && { key: 'zip', list: DATA.zipperColors, label: 'Color de la cremallera' },
      p.handles && { key: 'handles', list: DATA.handleColors, label: 'Color de las asas' },
      p.zipper && { key: 'puller', list: DATA.zipPullers, label: 'Cursor de la cremallera' },
    ].filter(Boolean);
    OPTS.forEach((o) => { if (!st.opts[o.key] || !byId(o.list, st.opts[o.key])) st.opts[o.key] = o.list[0].id; });
    if (p.fixedFabric) st.fabrics = [FIXED_FABRIC];
    /* noPreview (bordados Special): se enseña la foto real tal cual.
     * El resto: dibujo del artículo con las telas, volantes, cintas y colores elegidos;
     * si hay foto real, se puede cambiar a «Foto real». */
    const noPrev = !!p.noPreview;
    const canPhoto = Art.hasArt(p) && !noPrev;
    st.view = 'dibujo';
    if (p.models) st.model = (editing && editing.model) || p.models[0].id;
    const usesPhoto = false;
    /* Con foto: se ve la pieza tal cual hasta que se elige una tela */
    st.pick = allSlots(p).map(() => !!editing || !!p.fixedFabric || !Art.hasArt(p));
    const activeSlots = () => slotsOf(p, st.ruffle);
    const allPicked = () => p.fixedFabric || activeSlots().every((_, i) => st.pick[i]);
    if (p.embroidery === 'custom' && !st.emb.threads.length) st.emb.threads = [st.emb.thread || 'rosa'];
    const isCustom = p.embroidery === 'custom';
    const hasCharms = false;   // ya no se ofrecen charms
    let secN = 0;
    const num = () => String(++secN).padStart(2, '0');

    const fabricGroup = (slot) => `<div class="swatches" role="radiogroup" aria-label="${esc(t(allSlots(p)[slot].label))}">
      ${fabricsFor(p).map((f) => `<button type="button" class="swatch" role="radio" data-slot="${slot}" data-fabric="${f.id}" aria-checked="${st.pick[slot] && st.fabrics[slot] === f.id}" ${f.status === 'agotada' ? 'disabled' : ''} title="${esc(f.name)} · ${statusLabel(f.status)}">${Art.swatch(f.id)}<span class="sr-only">${esc(f.name)}</span>${f.status === 'ultimos' ? '<i class="sw-flag" aria-hidden="true">!</i>' : ''}</button>`).join('')}
    </div><p class="sw-name" data-sw-name="${slot}"></p>`;

    const isName = p.embroidery === 'name';
    const isFlat = p.embroidery === 'flat';
    const embMax = isName ? 12 : isFlat ? p.embMax || 20 : CFG.embroidery.maxInitials;
    const embPriceNote = isName
      ? (CFG.embroidery.namePriceIncluded ? t('El bordado del nombre está incluido en el precio.') : `+${money(CFG.embroidery.pricePerInitial)}`)
      : isFlat ? (p.packOf ? t('Bordado a mano · +{price} por pack. Si cada cruz lleva un nombre distinto, escríbelos separados por comas.', { price: money(p.embPrice) }) : t('Bordado a mano · +{price}, ya sean iniciales o nombre.', { price: money(p.embPrice) }))
      : t('Bordado a mano · +{price} por inicial (máx. {max}).', { price: money(CFG.embroidery.pricePerInitial), max: CFG.embroidery.maxInitials });
    const ribbonGroup = () => !p.ribbon ? '' : `${p.ribbon.length > 1 ? `<p class="label">${t('Material')}</p><div class="chips" role="radiogroup" aria-label="${t('Material de la cinta')}">${p.ribbon.map((m) => `<button type="button" class="chip" role="radio" data-rmat="${m}" aria-checked="${st.ribbon.mat === m}">${matName(m)}</button>`).join('')}</div>` : ''}
      <p class="label">${t('Color de la cinta')}</p>
      <div class="threads" role="radiogroup" aria-label="${t('Color de la cinta')}" id="ribbon-colors">${ribbonDots()}</div>
      <p class="sw-name" id="ribbon-name"></p>`;
    const ribbonDots = () => DATA.ribbons[st.ribbon.mat].map((r) => `<button type="button" class="thread" role="radio" data-ribbon="${r.id}" aria-checked="${st.ribbon.color === r.id}" title="${esc(r.name)}"><span class="dot" style="--c:${r.hex}"></span><span class="sr-only">${esc(r.name)}</span></button>`).join('');
    const avail = fabricsFor(p).filter((f) => f.status !== 'agotada').length;

    const related = DATA.products.filter((x) => x.line === p.line && x.id !== p.id).concat(DATA.products.filter((x) => x.collection !== p.collection && x.price < 40).slice(0, 3)).slice(0, 4);

    const html = `
    <div class="container product-page">
      ${crumbs([[t('Inicio'), '#/'], [c.name, `#/coleccion/${c.id}`], [lineOf(p).name.replace('Detallarte ', ''), `#/coleccion/${c.id}?s=${p.line}`], [p.name]])}
      <div class="pp-grid">
        <div class="pp-preview" id="pp-preview">
          ${canPhoto || p.models ? `<div class="chips view-chips" role="radiogroup" aria-label="${t('Vista')}"><button type="button" class="chip" role="radio" data-view="dibujo" aria-checked="true">${t('Tu diseño')}</button><button type="button" class="chip" role="radio" data-view="foto" aria-checked="false">${t('Foto real')}</button></div>` : ''}
          <div class="preview-stage" id="preview"></div>
          <div class="preview-bar">
            <p class="preview-caption" id="preview-caption" aria-live="polite"></p>
            <span class="preview-price" id="preview-price"></span>
            <button type="button" class="preview-toggle" id="preview-toggle" aria-controls="preview" aria-expanded="true">${t('Reducir')}</button>
          </div>
          <p class="preview-note">${!noPrev ? t('Dibujo orientativo con tus telas y detalles. Cada pieza es única: la colocación del estampado y del bordado puede variar.') : noPrev ? t('Foto real del artículo. Todo se borda a mano, así que cada pieza es única.') : t('Vista previa orientativa. Cada pieza es única: la colocación del estampado y del bordado puede variar ligeramente.')}</p>
        </div>
        <div class="pp-info">
          <p class="label">${esc(lineOf(p).name)}${p.isNew ? ' <span class="p-badge p-new">NEW</span>' : ''}</p>
          <h1>${esc(p.name)}</h1>
          <p class="pp-price"><span id="unit-price"></span>${p.packOf ? ` <span class="pp-unit">/ ${t('pack de {n}', { n: p.packOf })}</span>` : ''} <small id="price-breakdown"></small></p>
          ${p.priceNote ? `<p class="pp-pricenote">${t(p.priceNote)}</p>` : ''}
          <p class="pp-desc">${esc(p.description)}</p>
          ${p.embroidery ? '' : `<p class="pp-noemb">${t('Esta pieza no lleva bordado: el bordado está disponible en artículos seleccionados.')}</p>`}
          ${notice('notice-slim')}
          <form id="configurator" class="configurator" novalidate>
            ${p.models ? `<details class="acc" open>
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${t('El modelo')}</strong><small>${t('{n} diseños diferentes', { n: p.models.length })}</small></span></summary>
              <div class="acc-body"><div class="model-list" role="radiogroup" aria-label="${t('Modelo')}">${p.models.map((m) => `<button type="button" class="model-opt" role="radio" data-model="${m.id}" aria-checked="${st.model === m.id}"><img src="${esc(m.photo)}" alt="" loading="lazy"><span>${esc(t(m.name))}</span></button>`).join('')}</div></div>
            </details>` : ''}
            ${p.fixedFabric || !allSlots(p).length ? '' : `<details class="acc" open>
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${baseSlots(p).length > 1 ? t('Las telas') : t('La tela')}</strong><small>${baseSlots(p).length > 1 ? t('Elige cada tela de la pieza') : t('{n} telas de temporada', { n: avail })}</small></span></summary>
              <div class="acc-body">
                ${baseSlots(p).map((sl, j) => `${baseSlots(p).length > 1 || p.slots ? `<p class="label">${t(sl.label)}</p>` : ''}${fabricGroup(j)}`).join('')}
                ${p.ruffle === 'optional' ? `<label class="switch ruffle-switch"><input type="checkbox" id="ruffle-on" ${st.ruffle ? 'checked' : ''}><span></span> ${t('Añadir volantes (+{price})', { price: money(CFG.ruffles.price) })}</label>
                <div class="ruffle-fields" ${st.ruffle ? '' : 'hidden'}><p class="label">${t('Tela del volante')}</p>${fabricGroup(baseSlots(p).length)}</div>` : ''}
                <p class="hint"><i class="sw-flag" aria-hidden="true">!</i> ${t('Últimos metros · Las telas agotadas no se pueden elegir.')}</p>
              </div>
            </details>`}
            ${OPTS.length ? `<details class="acc" open>
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${t('Los colores')}</strong><small>${OPTS.map((o) => t(o.label)).join(' · ')}</small></span></summary>
              <div class="acc-body">${OPTS.map((o) => `<p class="label">${t(o.label)}</p>
                <div class="threads" role="radiogroup" aria-label="${t(o.label)}">${o.list.map((c) => `<button type="button" class="thread" role="radio" data-opt="${o.key}" data-val="${c.id}" aria-checked="${st.opts[o.key] === c.id}" title="${esc(c.name)}"><span class="dot" style="--c:${c.hex}"></span><span class="sr-only">${esc(c.name)}</span></button>`).join('')}</div>
                <p class="sw-name" data-opt-name="${o.key}"></p>`).join('')}</div>
            </details>` : ''}
            ${isCustom ? `<details class="acc" open>
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${t('El bordado')}</strong><small>${t('Personalizado, sin coste adicional')}</small></span></summary>
              <div class="acc-body">
                <div class="field"><label for="emb-text">${t(p.embLabel || 'Texto del bordado')}</label>
                  <textarea id="emb-text" rows="2" maxlength="120" autocomplete="off" spellcheck="false" placeholder="${esc(t(p.embPlaceholder || ''))}">${esc(st.emb.text)}</textarea></div>
                <p class="label">${t('Colores del bordado')}</p>
                <div class="threads" role="group" aria-label="${t('Colores del bordado')}">${DATA.threadColors.map((th) => `<button type="button" class="thread" data-thread="${th.id}" aria-pressed="${st.emb.threads.includes(th.id)}" title="${esc(th.name)}"><span class="dot" style="--c:${th.hex}"></span><span class="sr-only">${esc(th.name)}</span></button>`).join('')}</div>
                <p class="sw-name" id="thread-names"></p>
                <p class="hint">${p.maxThreads ? t('Elige hasta {n} colores. El bordado está incluido en el precio y se hace sobre una tela especial para bordar.', { n: p.maxThreads }) : t('Elige uno o varios colores. El bordado está incluido en el precio y se hace sobre una tela especial para bordar.')}</p>
              </div>
            </details>` : ''}
            ${p.embroidery && !isCustom ? `<details class="acc" ${isName ? 'open' : ''}>
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${isName ? t('El nombre') : t('El bordado')}</strong><small>${isName ? t('Bordado a mano, incluido') : isFlat ? t('Iniciales o nombre a mano · +{price}', { price: money(p.embPrice) }) : t('Iniciales a mano · +{price} por letra', { price: money(CFG.embroidery.pricePerInitial) })}</small></span></summary>
              <div class="acc-body">
                ${isName ? '' : `<label class="switch"><input type="checkbox" id="emb-on" ${st.embOn ? 'checked' : ''}><span></span> ${isFlat ? t('Añadir bordado a mano') : t('Añadir iniciales bordadas a mano')}</label>`}
                <div class="emb-fields" ${st.embOn ? '' : 'hidden'}>
                  <div class="field"><label for="emb-text">${isName ? t('Nombre del bebé') : isFlat ? (p.packOf ? t('Nombres o iniciales') : t('Iniciales o nombre')) : t('Iniciales (hasta {max})', { max: CFG.embroidery.maxInitials })}</label>
                    <input id="emb-text" maxlength="${embMax}" value="${esc(st.emb.text)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" autocapitalize="${isName || isFlat ? 'words' : 'characters'}" ${isName || isFlat ? '' : 'class="initials"'} placeholder="${isName ? t('Ej. Lucía') : isFlat ? (p.packOf ? t('Ej. Lucía, Mateo, Javier…') : t('Ej. Lucía o LMG')) : t('Ej. LMG')}"></div>
                  <p class="label">${noPrev ? t('Color del bordado') : t('Color del hilo')}</p>
                  <div class="threads" role="radiogroup" aria-label="${t('Color del hilo')}">${DATA.threadColors.map((th) => `<button type="button" class="thread" role="radio" data-thread="${th.id}" aria-checked="${st.emb.thread === th.id}" title="${esc(th.name)}"><span class="dot" style="--c:${th.hex}"></span><span class="sr-only">${esc(th.name)}</span></button>`).join('')}</div>
                </div>
                <p class="hint">${embPriceNote}</p>
              </div>
            </details>` : ''}
            ${p.ribbon ? `<details class="acc">
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${t('La cinta')}</strong><small>${p.ribbon.length > 2 ? t('Terciopelo, raso o cinta espiga, en el color que quieras') : p.ribbon.length > 1 ? t('Terciopelo o raso, en el color que quieras') : t('Elige el color')}</small></span></summary>
              <div class="acc-body">${ribbonGroup()}</div>
            </details>` : ''}
            ${hasCharms ? `<details class="acc">
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${t('Los detalles')}</strong><small>${t('Charms y accesorios para hacerlo suyo')}</small></span></summary>
              <div class="acc-body">
                <div class="charm-list">${DATA.charms.map((ch) => `<label class="charm-opt"><input type="checkbox" value="${ch.id}" ${st.charms.has(ch.id) ? 'checked' : ''}><span class="charm-ico">${miniCharm(ch)}</span><span>${esc(ch.name)}</span><span class="muted">+${money(ch.price)}</span></label>`).join('')}</div>
                <p class="hint">${t('¿Buscas otro detalle? Cuéntanoslo en las notas.')}</p>
              </div>
            </details>` : ''}
            <details class="acc">
              <summary><span class="num" aria-hidden="true">${num()}</span><span class="acc-title"><strong>${t('La ficha')}</strong><small>${t('Medidas y cuidados')}</small></span></summary>
              <div class="acc-body">
                <div class="care-label"><h4>Detallarte · Handmade</h4>
                <table class="spec"><tbody>${p.dims.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
                  <tr><th scope="row">${t('Confección')}</th><td>${t('Artesanal, cosido a mano')}</td></tr>
                  <tr><th scope="row">${t('Cuidados')}</th><td>${t('Lavado a 30 °C, del revés. No usar secadora.')}</td></tr></tbody></table></div>
              </div>
            </details>
            <div class="field notes-field"><label for="notes">${t('Notas para el taller (opcional)')}</label><textarea id="notes" rows="2" placeholder="${t('Fecha del evento, preferencias, dudas…')}">${esc(st.notes)}</textarea>${p.notesHint ? `<p class="hint">${t(p.notesHint)}</p>` : ''}</div>
            <div class="buy-row">
              <div class="qty" role="group" aria-label="${p.packOf ? t('Número de packs') : t('Cantidad')}"><button type="button" data-qty="-1" aria-label="${t('Menos')}">−</button><output id="qty">${st.qty}</output><button type="button" data-qty="1" aria-label="${t('Más')}">+</button></div>
              <button class="btn btn-lg" type="submit" id="add-btn">${editing ? t('Guardar cambios') : t('Añadir al encargo')}</button>
            </div>
            ${p.packOf ? `<p class="hint qty-hint" id="qty-hint"></p>` : ''}
            ${editing ? '' : `<button class="btn btn-ghost btn-lg btn-block" type="button" id="buy-now">${t('Lo quiero ya')}</button>`}
            <p class="idea-hint">${t('¿Quieres algo distinto?')} <button type="button" class="link-btn" data-idea>${t('Pide tu idea')}</button></p>
            <p class="pack-hint">${icon('gift')}<span>${t('Combina 2 o más piezas de cualquier colección y te aplicamos un {pct} % de descuento automático.', { pct: packPct() })}</span></p>
          </form>
        </div>
      </div>
      <section class="related">
        <header class="sec-head reveal"><p class="label">${t('Combínalo')}</p><h2>${t('Completa tu pack')}</h2></header>
        <div class="p-grid">${related.map((r, i) => productCard(r, i + 2)).join('')}</div>
      </section>
    </div>`;

    function current() {
      return {
        productId: p.id,
        fabrics: p.fixedFabric ? [st.fabrics[0]] : activeSlots().map((_, i) => st.fabrics[i]),
        ...(p.ruffle === 'optional' ? { ruffle: st.ruffle } : {}),
        ...(p.models ? { model: st.model } : {}),
        ...(OPTS.length ? { opts: { ...st.opts } } : {}),
        embroidery: st.embOn && st.emb.text.trim() ? (isCustom ? { text: st.emb.text.trim(), font: 'script', thread: st.emb.threads[0], threads: [...st.emb.threads] } : { text: st.emb.text.trim(), font: 'script', thread: st.emb.thread }) : null,
        ...(p.ribbon ? { ribbon: { ...st.ribbon } } : {}),
        charms: [...st.charms],
        qty: st.qty,
        notes: st.notes.trim(),
      };
    }

    function refresh(root) {
      const item = current();
      const emb = item.embroidery && isCustom && !usesPhoto ? { ...item.embroidery, text: item.embroidery.text.split(/\n+/)[0] } : item.embroidery;
      const rbHex = item.ribbon && (byId(DATA.ribbons[item.ribbon.mat], item.ribbon.color) || {}).hex;
      const tints = { ribbon: rbHex };
      OPTS.forEach((o) => { tints[o.key] = (byId(o.list, st.opts[o.key]) || {}).hex; });
      const cfg = { fabrics: item.fabrics, embroidery: emb, charms: item.charms.map((x) => byId(DATA.charms, x)), tints,
        slots: p.fixedFabric ? [] : activeSlots().map((x) => x.id), ruffleOn: !!item.ruffle, puller: st.opts.puller, model: st.model };
      const anyPicked = st.pick.some(Boolean);
      const model = p.models && byId(p.models, st.model);
      $('#preview', root).innerHTML = noPrev
        ? Art.photo(p, {}, { label: p.name, fit: 'xMidYMid meet' })
        : st.view === 'foto' && p.realPhotos
        ? `<img class="photo preview-photo" src="${esc(p.realPhotos[st.photoIdx || 0])}" alt="${esc(p.name)}"><div class="photo-switch" role="group" aria-label="${t('Foto real')}">${p.realPhotos.map((src, i) => `<button type="button" class="chip" data-photo="${i}" aria-pressed="${(st.photoIdx || 0) === i}">${t(i ? 'Interior' : 'Exterior')}</button>`).join('')}</div>`
        : st.view === 'foto' && model
        ? `<img class="photo preview-photo" src="${esc(model.photo)}" alt="${esc(p.name)} · ${esc(t(model.name))}">`
        : st.view === 'foto'
        ? Art.photo(p, {}, { label: p.name, fit: 'xMidYMid meet' })
        : Art.scene([{ product: p, cfg, x: 250, y: 262, w: 430 }], { studio: true, tone: 'sand', w: 500, h: 540, fit: 'xMidYMid meet', label: t('Vista previa: {name}', { name: p.name }) });
      const fNames = p.fixedFabric ? t('Tela especial para bordado') : !item.fabrics.length ? '' : !anyPicked ? t('Elige una tela y la verás en la pieza') : item.fabrics.filter((f, i) => st.pick[i]).map((f) => (fabricById(f) || { name: f }).name).join(' + ');
      OPTS.forEach((o) => { const el = $(`[data-opt-name="${o.key}"]`, root); if (el) el.textContent = optName(o.list, st.opts[o.key]); });
      const rb = item.ribbon && byId(DATA.ribbons[item.ribbon.mat], item.ribbon.color);
      const rn = $('#ribbon-name', root);
      if (rn && rb) rn.textContent = `${matName(item.ribbon.mat)} · ${rb.name}`;
      const qh = $('#qty-hint', root);
      if (qh) qh.textContent = t('{q} × {n} = {total} cruces', { q: st.qty, n: p.packOf, total: st.qty * p.packOf });
      const tn = $('#thread-names', root);
      if (tn) tn.textContent = st.emb.threads.map((id) => byId(DATA.threadColors, id).name).join(' · ');
      $('#preview-caption', root).textContent = `${fNames}${item.ruffle ? ` · ${t('con volantes')}` : ''}${rb ? ` · ${t('cinta')} ${rb.name.toLowerCase()}` : ''}${item.embroidery ? ` · «${item.embroidery.text.replace(/\n+/g, ' / ')}»` : ''}${item.charms.length ? ` · ${item.charms.length} charm${item.charms.length > 1 ? 's' : ''}` : ''}`;
      $$('[data-sw-name]', root).forEach((el) => { if (!st.pick[+el.dataset.swName]) { el.textContent = t('Toca una tela para verla en el dibujo'); return; } const f = fabricById(st.fabrics[+el.dataset.swName]); el.innerHTML = `${esc(f.name)}<span class="status-${f.status}" style="color:var(${f.status === 'ultimos' ? '--warn-ink' : '--sage-ink'})">${statusLabel(f.status)}</span>`; });
      const u = unitPrice(item);
      $('#unit-price', root).textContent = money(u);
      $('#preview-price', root).textContent = money(u * st.qty);
      const extras = [];
      const ec = embroideryCost(p, item.embroidery);
      if (ec) extras.push(`${t('bordado')} ${money(ec)}`);
      const rc = ruffleCost(p, item);
      if (rc) extras.push(`${t('volantes')} ${money(rc)}`);
      const cc = u - p.price - ec - rc;

      $('#price-breakdown', root).textContent = extras.length ? `${t('base')} ${money(p.price)} + ${extras.join(' + ')}` : '';
      $('#qty', root).textContent = st.qty;
    }

    return {
      title: p.name,
      html,
      mount(root) {
        const form = $('#configurator', root);
        setupStickyPreview(root);
        countVisit(p.id);
        form.addEventListener('click', (e) => {
          const sw = e.target.closest('.swatch');
          if (sw && !sw.disabled) {
            st.fabrics[+sw.dataset.slot] = sw.dataset.fabric;
            st.pick[+sw.dataset.slot] = true;
            $$(`.swatch[data-slot="${sw.dataset.slot}"]`, form).forEach((b) => b.setAttribute('aria-checked', b === sw));
            refresh(root);
          }
          const rm = e.target.closest('.chip[data-rmat]');
          if (rm) {
            st.ribbon = { mat: rm.dataset.rmat, color: DATA.ribbons[rm.dataset.rmat][0].id };
            $$('.chip[data-rmat]', form).forEach((b) => b.setAttribute('aria-checked', b === rm));
            $('#ribbon-colors', form).innerHTML = ribbonDots();
            refresh(root); return;
          }
          const mo = e.target.closest('.model-opt');
          if (mo) { st.model = mo.dataset.model; $$('.model-opt', form).forEach((b) => b.setAttribute('aria-checked', b === mo)); refresh(root); return; }
          const op = e.target.closest('.thread[data-opt]');
          if (op) { st.opts[op.dataset.opt] = op.dataset.val; $$(`.thread[data-opt="${op.dataset.opt}"]`, form).forEach((b) => b.setAttribute('aria-checked', b === op)); refresh(root); return; }
          const rc = e.target.closest('.thread[data-ribbon]');
          if (rc) { st.ribbon.color = rc.dataset.ribbon; $$('.thread[data-ribbon]', form).forEach((b) => b.setAttribute('aria-checked', b === rc)); refresh(root); return; }
          const th = e.target.closest('.thread');
          if (th && isCustom) {
            const id = th.dataset.thread, on = st.emb.threads.includes(id);
            if (on && st.emb.threads.length === 1) return;
            if (!on && p.maxThreads && st.emb.threads.length >= p.maxThreads) { toast(t('Puedes elegir hasta {n} colores.', { n: p.maxThreads })); return; }
            st.emb.threads = on ? st.emb.threads.filter((x) => x !== id) : [...st.emb.threads, id];
            th.setAttribute('aria-pressed', !on);
            refresh(root);
            return;
          }
          if (th) { st.emb.thread = th.dataset.thread; $$('.thread[data-thread]', form).forEach((b) => b.setAttribute('aria-checked', b === th)); refresh(root); }
          const q = e.target.closest('[data-qty]');
          if (q) { st.qty = Math.max(1, Math.min(99, st.qty + +q.dataset.qty)); refresh(root); }
        });
        $('#preview', root).addEventListener('click', (e) => { const b = e.target.closest('[data-photo]'); if (b) { st.photoIdx = +b.dataset.photo; refresh(root); } });
        $$('[data-view]', root).forEach((b) => b.addEventListener('click', () => { st.view = b.dataset.view; $$('[data-view]', root).forEach((x) => x.setAttribute('aria-checked', x === b)); refresh(root); }));
        const rOn = $('#ruffle-on', form);
        if (rOn) rOn.addEventListener('change', () => { st.ruffle = rOn.checked; $('.ruffle-fields', form).hidden = !st.ruffle; refresh(root); });
        const embOn = $('#emb-on', form);
        if (embOn) embOn.addEventListener('change', () => {
          st.embOn = embOn.checked;
          $('.emb-fields', form).hidden = !st.embOn;
          if (st.embOn) $('#emb-text', form).focus({ preventScroll: true });
          refresh(root);
        });
        const embText = $('#emb-text', form);
        if (embText) embText.addEventListener('input', (e) => {
          let v = e.target.value;
          if (isCustom) v = v.replace(/[<>]/g, '').slice(0, 120);
          else if (isFlat) v = v.replace(/[<>]/g, '').slice(0, embMax);
          else if (!isName) v = v.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, '').toUpperCase().slice(0, CFG.embroidery.maxInitials);
          else v = v.replace(/[<>]/g, '').slice(0, 12);
          e.target.value = v;
          st.emb.text = v;
          refresh(root);
        });
        $$('.charm-opt input', form).forEach((cb) => cb.addEventListener('change', () => { cb.checked ? st.charms.add(cb.value) : st.charms.delete(cb.value); refresh(root); }));
        $('#notes', form).addEventListener('input', (e) => (st.notes = e.target.value));
        const buyNow = $('#buy-now', form);
        if (buyNow) buyNow.addEventListener('click', () => {
          if (!allPicked()) { toast(st.pick[0] ? t('Elige también: {slot}.', { slot: t(activeSlots()[st.pick.findIndex((x, i) => !x && i < activeSlots().length)].label).toLowerCase() }) : t('Elige primero la tela.')); const acc = $('details.acc', form); if (acc) { acc.open = true; acc.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
          if (st.embOn && !st.emb.text.trim()) { toast(isCustom ? t('Escribe el texto que quieres bordar.') : isName ? t('Escribe el nombre que quieres bordar.') : (isFlat ? t('Escribe las iniciales o el nombre, o desactiva el bordado.') : t('Escribe las iniciales o desactiva el bordado.'))); $('#emb-text', form).focus(); return; }
          pack.add(current());
          orderAfterRoute = true;
          location.hash = '#/encargo';
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!allPicked()) { toast(st.pick[0] ? t('Elige también: {slot}.', { slot: t(activeSlots()[st.pick.findIndex((x, i) => !x && i < activeSlots().length)].label).toLowerCase() }) : t('Elige primero la tela.')); const acc = $('details.acc', form); if (acc) { acc.open = true; acc.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
          if (st.embOn && !st.emb.text.trim()) {
            toast(isCustom ? t('Escribe el texto que quieres bordar.') : isName ? t('Escribe el nombre que quieres bordar.') : (isFlat ? t('Escribe las iniciales o el nombre, o desactiva el bordado.') : t('Escribe las iniciales o desactiva el bordado.')));
            $('#emb-text', form).focus();
            return;
          }
          if (editing) { pack.update(editing.uid, current()); toast(t('Cambios guardados en tu encargo.')); location.hash = '#/encargo'; return; }
          pack.add(current());
          const n = pack.count();
          toast(n >= CFG.pack.minItems
            ? `${t('Añadido. ¡Tu pack ya tiene un {pct} % de descuento!', { pct: packPct() })} <a href="#/encargo">${t('Ver encargo')} →</a>`
            : `${t('Añadido a tu encargo. Añade otra pieza y consigue un {pct} % de descuento.', { pct: packPct() })} <a href="#/encargo">${t('Ver encargo')} →</a>`);
          bump();
        });
        refresh(root);
      },
    };
  }

  /* Cuenta la visita a la ficha (para «el más visitado»). Una vez por artículo y sesión. */
  function countVisit(id) {
    try {
      const k = 'detallarte-visto-' + id;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    } catch (e) { /* sin almacenamiento */ }
    fetch('api/visita', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }), keepalive: true }).catch(() => {});
  }

  /* Vista previa fija en móvil: tamaño ampliado/reducido y altura para los scroll-margin */
  const PV_KEY = 'detallarte-preview-mini';
  let pvObserver = null;
  function setupStickyPreview(root) {
    const pv = $('#pp-preview', root);
    const btn = $('#preview-toggle', root);
    const setMini = (mini) => {
      pv.classList.toggle('mini', mini);
      btn.textContent = mini ? t('Ampliar') : t('Reducir');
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
        title: t('Mi encargo'),
        html: `<div class="container narrow empty-pack">
          ${crumbs([[t('Inicio'), '#/'], [t('Mi encargo')]])}
          <h1>${t('Tu encargo está vacío')}</h1>
          <p class="lead" style="margin-inline:auto">${t('Elige piezas de cualquier colección, personalízalas y crea tu pack con un {pct} % de descuento automático.', { pct: packPct() })}</p>
          <div class="coll-links">${DATA.collections.map((c) => `<a class="btn btn-ghost" href="#/coleccion/${c.id}">${esc(c.name)}</a>`).join('')}</div>
        </div>`,
      };
    }
    const tot = totals(pack.items);
    const collectionsInPack = new Set(pack.items.map((i) => product(i.productId).collection));
    const suggestions = DATA.collections.filter((c) => !collectionsInPack.has(c.id)).map((c) => DATA.products.find((p) => p.collection === c.id && p.price < 30) || DATA.products.find((p) => p.collection === c.id)).slice(0, 3);

    const rows = pack.items.map((it) => {
      const p = product(it.productId);
      const u = unitPrice(it);
      const d = tot.discountedUid === it.uid;
      return `<li class="pack-item" data-uid="${it.uid}">
        <a class="pi-media" href="#/producto/${p.id}?editar=${it.uid}" aria-label="${t('Editar')} ${esc(p.name)}">${p.noPreview && Art.hasArt(p) ? Art.photo(p, {}) : Art.scene([{ product: p, cfg: drawCfg(p, it), x: 200, y: 255, w: 370 }], { studio: true, tone: 'sand', w: 400, h: 500 })}</a>
        <div class="pi-body">
          <p class="label">${esc(collection(p.collection).name)} · ${esc(lineOf(p).name.replace('Detallarte ', ''))}</p>
          <h3>${esc(p.name)}</h3>
          <ul class="pi-spec">${describeItem(it).map(([k, v]) => `<li><span>${esc(k)}:</span> ${esc(v)}</li>`).join('')}</ul>
          ${d ? `<p class="pi-discount">${t('−{pct} % aplicado en una unidad ({amount})', { pct: packPct(), amount: money(-u * packPct() / 100) })}</p>` : ''}
          <div class="pi-actions">
            <div class="qty" role="group" aria-label="${t('Cantidad')}"><button type="button" data-act="dec" aria-label="${t('Menos')}">−</button><output>${it.qty}</output><button type="button" data-act="inc" aria-label="${t('Más')}">+</button></div>
            <a class="link" href="#/producto/${p.id}?editar=${it.uid}" aria-label="${t('Editar')} ${esc(p.name)}">${t('Editar')}</a>
            <button type="button" class="pi-remove" data-act="remove" aria-label="${t('Quitar')} ${esc(p.name)}">${icon('close')}</button>
          </div>
        </div>
        <div class="pi-price"><strong>${money(u * it.qty)}</strong>${it.qty > 1 ? `<small class="muted">${money(u)} / ${t('ud.')}</small>` : ''}</div>
      </li>`;
    }).join('');

    const progress = tot.units >= CFG.pack.minItems
      ? `<div class="pack-progress ok">${icon('sparkle')} ${t('¡Pack conseguido! Se aplica un {note}.', { note: tot.note })}</div>`
      : `<div class="pack-progress">${icon('gift')} ${t('Añade {n} pieza más de cualquier colección y obtén un {pct} % de descuento.', { n: CFG.pack.minItems - tot.units, pct: packPct() })}</div>`;

    return {
      title: t('Mi encargo'),
      html: `<div class="container">
        ${crumbs([[t('Inicio'), '#/'], [t('Mi encargo')]])}
        <header class="pack-head"><p class="label">${t('Tu pack')}</p><h1>${t('Tu encargo')}</h1><p class="lead">${t('Revisa tus piezas. No se realiza ningún pago: al pulsar «¡Lo quiero!» nos llega tu encargo y te escribimos para confirmarlo.')}</p></header>
        ${progress}
        <div class="pack-grid">
          <ul class="pack-list">${rows}</ul>
          <aside class="summary" aria-label="${t('Resumen del encargo')}">
            <h2>${t('Resumen')}</h2>
            <dl>
              <div><dt>${t('Artículos')}</dt><dd>${tot.units}</dd></div>
              <div><dt>${t('Envío')}</dt><dd class="muted">${t('Se confirma por email')}</dd></div>
              <div><dt>Subtotal</dt><dd>${money(tot.subtotal)}</dd></div>
              <div class="disc ${tot.discount ? '' : 'off'}"><dt>${t('Descuento pack')} <small>${tot.discount ? esc(tot.note) : t('desde {n} artículos', { n: CFG.pack.minItems })}</small></dt><dd>${tot.discount ? '−' + money(tot.discount) : '—'}</dd></div>
              ${tot.firstDiscount ? `<div class="disc"><dt>${t('Primera compra')} <small>−${firstPct()} %</small></dt><dd>−${money(tot.firstDiscount)}</dd></div>` : ''}
              <div class="total"><dt>${t('Total estimado')}</dt><dd>${money(tot.total)}</dd></div>
            </dl>
            <p class="perks-info">${icon('sparkle')}<span>${t('¿Primera compra de más de {min}? Tienes un {first} % de descuento (no acumulable con el del pack). Se aplica solo al hacer el encargo: te reconocemos por tu email o teléfono.', { first: firstPct(), min: money(CFG.firstOrder.minTotal) })}</span></p>
            <p class="hint">${t('Gastos de envío y plazos de confección se confirman por email según disponibilidad de telas.')}</p>
            <button class="btn btn-lg btn-block btn-love" type="button" id="want-btn">${t('¡Lo quiero!')} ${icon('heart')}</button>
            <button class="link link-danger" type="button" id="clear-btn">${t('Vaciar encargo')}</button>
          </aside>
        </div>
        ${suggestions.length ? `<section class="section"><header class="sec-head reveal"><p class="label">${t('Combínalo')}</p><h2>${t('Completa tu pack')}</h2></header><div class="p-grid">${suggestions.map((s, i) => productCard(s, i + 4)).join('')}</div></section>` : ''}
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
            toast(t('Has quitado «{name}».', { name: esc(product(it.productId).name) }), {
              label: t('Deshacer'),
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
          toast(t('Has vaciado tu encargo.'), { label: t('Deshacer'), fn: () => { pack.items = prev; pack.save(); router(); } });
        });
        $('#want-btn', root).addEventListener('click', openOrderModal);
        if (orderAfterRoute) { orderAfterRoute = false; setTimeout(openOrderModal, 60); }
      },
    };
  }

  /** Configuración del dibujo de una pieza del encargo (telas por zona, colores, cinta, modelo). */
  function drawCfg(p, it) {
    const o = it.opts || {};
    const rb = it.ribbon && byId(DATA.ribbons[it.ribbon.mat] || [], it.ribbon.color);
    const hex = (list, id) => (byId(list, id) || {}).hex;
    return {
      fabrics: it.fabrics, embroidery: it.embroidery && p.embroidery === 'custom' ? null : it.embroidery,
      charms: (it.charms || []).map((c) => byId(DATA.charms, c)),
      slots: p.fixedFabric ? [] : slotsOf(p, it.ruffle).map((x) => x.id), ruffleOn: !!it.ruffle, model: it.model, puller: o.puller,
      tints: { ribbon: rb && rb.hex, towel: hex(DATA.towelColors, o.towel), bias: hex(DATA.biasColors, o.bias), zip: hex(DATA.zipperColors, o.zip), handles: hex(DATA.handleColors, o.handles) },
    };
  }

  function describeItem(it) {
    const p = product(it.productId);
    const out = [];
    const fname = (f) => fabricById(f)?.name || f;
    if (p.fixedFabric) out.push([t('Tela'), t('Tela especial para bordado')]);
    else slotsOf(p, it.ruffle).forEach((sl, i) => { if (it.fabrics[i]) out.push([t(sl.label), fname(it.fabrics[i])]); });
    if (p.models && it.model) out.push([t('Modelo'), t((byId(p.models, it.model) || { name: it.model }).name)]);
    if (p.ruffle === 'optional') out.push([t('Volantes'), it.ruffle ? t('Sí (+{price})', { price: money(CFG.ruffles.price) }) : t('No')]);
    const o = it.opts || {};
    if (p.towel && o.towel) out.push([t('Color de la toalla'), optName(DATA.towelColors, o.towel)]);
    if (p.bias && o.bias) out.push([t('Color del bies'), optName(DATA.biasColors, o.bias)]);
    if (p.handles && o.handles) out.push([t('Color de las asas'), optName(DATA.handleColors, o.handles)]);
    if (p.zipper && o.zip) out.push([t('Cremallera'), `${optName(DATA.zipperColors, o.zip)} · ${t('cursor')} ${optName(DATA.zipPullers, o.puller).toLowerCase()}`]);
    if (p.embroidery === 'custom' && it.embroidery && it.embroidery.text) {
      out.push([t('Bordado personalizado'), it.embroidery.text.replace(/\n+/g, ' / ')]);
      out.push([t('Colores del bordado'), (it.embroidery.threads || [it.embroidery.thread]).map((id) => byId(DATA.threadColors, id)?.name).join(', ')]);
      if (it.ribbon) { const r = byId(DATA.ribbons[it.ribbon.mat] || [], it.ribbon.color); out.push([t('Cinta'), `${matName(it.ribbon.mat)} · ${r ? r.name : it.ribbon.color}`]); }
      if (it.notes) out.push([t('Notas'), it.notes]);
      return out;
    }
    if (it.embroidery && it.embroidery.text) {
      const th = byId(DATA.threadColors, it.embroidery.thread)?.name;
      out.push([p.embroidery === 'name' ? t('Nombre bordado') : t('Bordado'), t('"{text}" · a mano · hilo {thread}', { text: it.embroidery.text, thread: th })]);
    } else if (p.embroidery) out.push([t('Bordado'), t('Sin bordado')]);
    if (it.ribbon) { const r = byId(DATA.ribbons[it.ribbon.mat] || [], it.ribbon.color); out.push([t('Cinta'), `${matName(it.ribbon.mat)} · ${r ? r.name : it.ribbon.color}`]); }
    if (p.packOf) out.push([t('Packs'), t('{q} × {n} cruces', { q: it.qty, n: p.packOf })]);
    if (false) out.push(['Charms', it.charms && it.charms.length ? it.charms.map((c) => byId(DATA.charms, c)?.name).join(', ') : t('Ninguno')]);
    if (it.notes) out.push([t('Notas'), it.notes]);
    return out;
  }

  /* ===================== FORMULARIO DE PEDIDO ===================== */
  let orderRef = null;
  function orderSummaryHtml() {
    const tot = totals(pack.items);
    const perk = customer == null ? '' : customer.first && tot.firstDiscount
      ? `<span class="ord-perk">${icon('sparkle')} ${t('¡Es tu primera compra! Te aplicamos un {pct} % de bienvenida.', { pct: firstPct() })}</span>`
      : customer.first ? `<span class="ord-perk">${icon('sparkle')} ${t('¡Es tu primera compra! El {pct} % de bienvenida se aplica en pedidos de más de {min}.', { pct: firstPct(), min: money(CFG.firstOrder.minTotal) })}</span>`
      : customer.club ? `<span class="ord-perk">${icon('heart')} ${t('Eres del Club Detallarte. ¡Gracias por volver!')}</span>` : '';
    const ref = '';
    const disc = tot.discount + tot.firstDiscount;
    return `${pack.items.map((it) => `<span>${it.qty} × ${esc(product(it.productId).name)}</span>`).join('')}${perk}${ref}<strong>${t('Total estimado')}: ${money(tot.total)}${disc ? ` <small>${t('(incluye −{amount} de descuento)', { amount: money(disc) })}</small>` : ''}</strong>`;
  }
  /** Comprueba (sin guardar nada) si es su primera compra o si es del Club. */
  async function checkCustomer(form) {
    const email = $('#o-email', form).value.trim(), tel = $('#o-phone', form).value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && tel.replace(/\D/g, '').length < 9) return;
    try { customer = await apiPost('api/cliente', { email, telefono: tel }); } catch (e) { customer = null; }
    const box = $('#ord-sum'); if (box) box.innerHTML = orderSummaryHtml();
  }
  function openOrderModal() {
    customer = null;
    orderRef = orderReference();
    openModal(`
      <h2 id="modal-title">${t('¡Lo quiero!')} ${icon('heart')}</h2>
      <p class="muted">${t('Déjanos tus datos y te escribiremos para confirmar telas, plazos y envío.')} <strong>${t('No se realiza ningún pago ahora.')}</strong></p>
      <div class="mini-summary" id="ord-sum" aria-live="polite">${orderSummaryHtml()}</div>
      <form id="order-form" class="form" novalidate>
        <div class="form-row">
          <div class="field"><label for="o-name">${t('Nombre y apellidos')} *</label><input id="o-name" name="nombre" required autocomplete="name" autocapitalize="words" enterkeyhint="next"></div>
          <div class="field"><label for="o-email">Email *</label><input id="o-email" name="email" type="email" required autocomplete="email" enterkeyhint="next"></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="o-phone">${t('Teléfono')} *</label><input id="o-phone" name="telefono" type="tel" required autocomplete="tel" enterkeyhint="next" inputmode="tel"></div>
          <div class="field"><label for="o-city">${t('Ciudad / Provincia')}</label><input id="o-city" name="ciudad" autocomplete="address-level2" autocapitalize="words" enterkeyhint="next"></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="o-date">${t('¿Para cuándo lo necesitas?')}</label><input id="o-date" name="fecha" type="date"></div>
          <div class="field"><label for="o-pref">${t('Prefiero que me contactéis por')}</label>
            <select id="o-pref" name="contacto"><option value="Email">Email</option><option value="WhatsApp">WhatsApp</option><option value="Teléfono">${t('Teléfono')}</option></select></div>
        </div>
        <div class="field"><label for="o-msg">${t('Comentarios')}</label><textarea id="o-msg" name="comentarios" rows="3" placeholder="${t('Evento, regalo, dudas sobre telas…')}"></textarea></div>
        <p class="hint">${t('Con tu email y teléfono reconocemos si es tu primera compra o si eres del Club, y te aplicamos el descuento solo.')}</p>
        <label class="check"><input type="checkbox" name="privacidad" required> ${t('Acepto que Detallarte use mis datos para gestionar este encargo y aplicar las ventajas del Club.')} *</label>
        <button class="btn btn-lg btn-block btn-love" type="submit">${icon('heart')} ${t('Enviar mi encargo')}</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>`);
    $('#order-form').addEventListener('submit', onOrderSubmit);
    ['#o-email', '#o-phone'].forEach((sel) => $(sel).addEventListener('change', () => checkCustomer($('#order-form'))));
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

  function buildOrderText(ref, c, clientLang = 'es') {
    const tot = totals(pack.items);
    const L = [];
    L.push(`NUEVO ENCARGO ${ref}`, '='.repeat(40), '');
    L.push('CLIENTE');
    L.push(`Nombre: ${c.nombre}`, `Email: ${c.email}`);
    if (c.telefono) L.push(`Teléfono: ${c.telefono}`);
    if (c.ciudad) L.push(`Ciudad / Provincia: ${c.ciudad}`);
    if (c.fecha) L.push(`Fecha deseada: ${c.fecha}`);
    L.push(`Contacto preferido: ${c.contacto}`, `Idioma de la web: ${clientLang === 'en' ? 'Inglés (responder en inglés)' : 'Español'}`);
    const prev = customer && customer.previous && customer.previous.length ? ` (encargos anteriores: ${customer.previous.join(', ')})` : '';
    if (customer == null || customer.unverified) L.push('Club / primera compra: no se ha podido comprobar automáticamente (revisar a mano).');
    else L.push(`Primera compra: ${customer.first ? (tot.firstDiscount ? 'sí (−' + firstPct() + ' % de bienvenida)' : 'sí (pedido de ' + money(CFG.firstOrder.minTotal) + ' o menos: sin descuento de bienvenida)') : 'no' + prev}`, `Club Detallarte: ${customer.club ? 'sí, socia' : 'no'}`);
    L.push('');
    L.push('PRODUCTOS', '-'.repeat(40));
    pack.items.forEach((it, i) => {
      const p = product(it.productId);
      const u = unitPrice(it);
      L.push(`${i + 1}. ${p.name} — ${lineOf(p).name} (${collection(p.collection).name})`);
      L.push(`   Ref. producto: ${p.id}`);
      describeItem(it).forEach(([k, v]) => L.push(`   ${k}: ${v}`));
      L.push(`   Cantidad: ${it.qty} × ${money(u)} = ${money(u * it.qty)}`);
      if (tot.discountedUid === it.uid) L.push(`   Descuento pack: −${packPct()}% en 1 unidad`);
      L.push('');
    });
    L.push('-'.repeat(40));
    L.push(`Artículos: ${tot.units}`, `Subtotal: ${money(tot.subtotal)}`);
    L.push(`Descuento pack: ${tot.discount ? '−' + money(tot.discount) + ' (' + tot.note + ')' : tot.firstDiscount && tot.units >= CFG.pack.minItems ? 'no (se aplica el de primera compra, no son acumulables)' : 'no aplica'}`);
    if (tot.firstDiscount) L.push(`Descuento primera compra: −${money(tot.firstDiscount)} (${firstPct()} %)`);
    L.push(`TOTAL ESTIMADO: ${money(tot.total)}`, '');
    if (c.comentarios) L.push('COMENTARIOS', c.comentarios, '');
    L.push('Envío y plazos pendientes de confirmar con el cliente según disponibilidad de telas.');
    return { text: L.join('\n'), totals: tot };
  }

  async function onOrderSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (!validate(form)) return;
    const c = Object.fromEntries(new FormData(form).entries());
    if (c.telefono.replace(/\D/g, '').length < 9) { const tel = $('#o-phone', form); tel.closest('.field').classList.add('invalid'); tel.setAttribute('aria-invalid', 'true'); tel.focus(); return; }
    const ref = orderRef || (orderRef = orderReference());
    const clientLang = LANG;
    const btn0 = $('button[type="submit"]', form);
    btn0.disabled = true; btn0.textContent = t('Enviando…');
    try {
      if (customer == null) customer = await apiPost('api/cliente', { email: c.email, telefono: c.telefono });
      const res0 = await apiPost('api/pedido', { ref, email: c.email, telefono: c.telefono, total: totals(pack.items).total, invita: '' });
      customer = res0;
    } catch (err) { customer = customer ? { ...customer, unverified: true } : null; }
    const { text, totals: tot, subject } = withLang('es', () => { const r = buildOrderText(ref, c, clientLang); return { ...r, subject: `Nuevo encargo ${ref} · ${c.nombre} · ${money(r.totals.total)}` }; });
    withLang('es', () => saveToPanel('api/encargos', {
      ref, nombre: c.nombre, email: c.email, telefono: c.telefono, direccion: c.ciudad || '', idioma: clientLang,
      items: pack.items.map((it) => ({ productId: it.productId, name: product(it.productId)?.name || it.productId, qty: it.qty, price: unitPrice(it), options: describeItem(it).map(([k, v]) => `${k}: ${v}`).join(' · ') })),
      subtotal: tot.subtotal, total: tot.total,
      descuento: tot.firstDiscount ? `${firstPct()} % primera compra (−${money(tot.firstDiscount)})` : tot.discount ? `${tot.pct} % pack (−${money(tot.discount)})` : '',
      notas: [c.fecha && `Para cuándo: ${c.fecha}`, c.contacto && `Contacto preferido: ${c.contacto}`].filter(Boolean).join('\n'),
      texto: text,
    }));
    const btn = $('button[type="submit"]', form);
    const status = $('.form-status', form);
    btn.disabled = true; btn.textContent = t('Enviando…');
    const res = await sendEmail({
      subject,
      fields: { referencia: ref, idioma: clientLang === 'en' ? 'Inglés' : 'Español', nombre: c.nombre, email: c.email, telefono: c.telefono || '-', ciudad: c.ciudad || '-', fecha_deseada: c.fecha || '-', contacto_preferido: c.contacto, club: customer == null ? 'Sin comprobar' : customer.club ? 'Socia' : 'No', primera_compra: customer == null ? 'Sin comprobar' : customer.first ? 'Sí' : 'No', total_estimado: withLang('es', () => money(tot.total)), encargo: text },
      text,
      replyTo: c.email,
    });
    if (res.ok) {
      const summary = text;
      pack.clear();
      customer = null; orderRef = null;
      $('#modal-content').innerHTML = `<div class="success">
        <div class="success-ico">${icon('heart')}</div>
        <h2 id="modal-title">${t('¡Gracias, {name}!', { name: esc(c.nombre.split(' ')[0]) })}</h2>
        <p>${res.via === 'mailto' ? t('Se ha abierto tu programa de correo con el encargo ya redactado. Solo tienes que pulsar <strong>Enviar</strong>.') : t('Hemos recibido tu encargo. Te escribiremos muy pronto a <strong>{email}</strong> para confirmar los detalles.', { email: esc(c.email) })}</p>
        <p class="ref">${t('Referencia')}: <strong>${ref}</strong></p>
        <details class="acc"><summary>${t('Ver resumen enviado')}</summary><pre class="order-pre">${esc(summary)}</pre></details>
        <p class="muted">${t('Con cariño, desde el taller.')}</p>
        <a class="btn" href="#/" data-close>${t('Volver al inicio')}</a></div>`;
      router();
    } else {
      btn.disabled = false; btn.innerHTML = `${icon('heart')} ${t('Enviar mi encargo')}`;
      status.innerHTML = `${t('No se ha podido enviar. Inténtalo de nuevo o escríbenos a')} <a href="mailto:${esc(CFG.orderEmail || CFG.contact.email)}">${esc(CFG.orderEmail || CFG.contact.email)}</a>.`;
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
    const text = `MENSAJE DE CONTACTO\n\nNombre: ${c.nombre}\nEmail: ${c.email}\nIdioma de la web: ${LANG === 'en' ? 'Inglés' : 'Español'}\n\n${c.mensaje}`;
    saveToPanel('api/mensajes', { tipo: 'contacto', nombre: c.nombre, email: c.email, mensaje: c.mensaje, idioma: LANG });
    const res = await sendEmail({ subject: `Contacto web · ${c.nombre}`, fields: { nombre: c.nombre, email: c.email, mensaje: c.mensaje }, text, replyTo: c.email });
    btn.disabled = false;
    if (res.ok) {
      form.reset();
      status.textContent = res.via === 'mailto' ? t('Se ha abierto tu programa de correo con el mensaje.') : t('¡Mensaje enviado! Te responderemos pronto.');
      status.className = 'form-status ok';
    } else {
      status.textContent = t('No se ha podido enviar. Escríbenos directamente por email.');
      status.className = 'form-status err';
    }
  }

  /* ===================== IDEA PROPIA ===================== */
  function openIdeaModal() {
    openModal(`<h2 id="modal-title">${t('Pide tu idea')}</h2>
      <p class="modal-lead">${t('Describe con detalle lo que te gustaría: qué pieza, para qué, medidas, telas o colores, si lleva bordado… Lo valoramos y te respondemos para decirte si es posible y su precio.')}</p>
      <form class="form" id="idea-form" novalidate>
        <div class="form-row">
          <div class="field"><label for="i-name">${t('Nombre')} *</label><input id="i-name" name="nombre" required autocomplete="name" enterkeyhint="next"></div>
          <div class="field"><label for="i-email">Email *</label><input id="i-email" name="email" type="email" required autocomplete="email" enterkeyhint="next"></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="i-phone">${t('Teléfono')} *</label><input id="i-phone" name="telefono" type="tel" required autocomplete="tel" inputmode="tel" enterkeyhint="next"></div>
          <div class="field"><label for="i-type">${t('Tipo de pieza')}</label><select id="i-type" name="tipo">
            ${['Bolso o neceser', 'Para el bebé', 'Para mujer', 'Boda, bautizo o comunión', 'Bordado', 'Otra cosa'].map((x) => `<option value="${esc(x)}">${t(x)}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label for="i-desc">${t('¿Qué te gustaría exactamente?')} *</label><textarea id="i-desc" name="idea" rows="5" required minlength="20" placeholder="${t('Ej. Un neceser para la bolsa del hospital con dos bolsillos, en lino con volante de flores y el nombre bordado…')}"></textarea></div>
        <div class="form-row">
          <div class="field"><label for="i-size">${t('Medidas, telas o colores (opcional)')}</label><input id="i-size" name="detalles" enterkeyhint="next"></div>
          <div class="field"><label for="i-date">${t('¿Para cuándo lo necesitas? (opcional)')}</label><input id="i-date" name="fecha" enterkeyhint="done"></div>
        </div>
        <p class="hint">${t('Si tienes fotos de referencia, envíanoslas después respondiendo a nuestro email o por Instagram.')}</p>
        <label class="check"><input type="checkbox" name="privacidad" required> ${t('Acepto que Detallarte use mis datos para responder a mi idea.')} *</label>
        <button class="btn btn-lg btn-block" type="submit">${t('Enviar mi idea')}</button>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>`);
    const form = $('#idea-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(form)) return;
      const c = Object.fromEntries(new FormData(form).entries());
      const desc = $('#i-desc', form);
      if (c.idea.trim().length < 20) { desc.closest('.field').classList.add('invalid'); desc.setAttribute('aria-invalid', 'true'); desc.focus(); toast(t('Cuéntanos un poco más sobre tu idea.')); return; }
      const btn = $('button[type="submit"]', form), status = $('.form-status', form);
      btn.disabled = true; btn.textContent = t('Enviando…');
      const text = `IDEA PROPIA (pedir valoración)\n\nNombre: ${c.nombre}\nEmail: ${c.email}\nTeléfono: ${c.telefono}\nIdioma de la web: ${LANG === 'en' ? 'Inglés' : 'Español'}\nTipo de pieza: ${c.tipo}\nPara cuándo: ${c.fecha || '-'}\nMedidas / telas / colores: ${c.detalles || '-'}\n\nLO QUE QUIERE:\n${c.idea}`;
      saveToPanel('api/mensajes', { tipo: 'idea', nombre: c.nombre, email: c.email, telefono: c.telefono, mensaje: c.idea, tipo_pieza: c.tipo, para_cuando: c.fecha || '-', detalles: c.detalles || '-', idioma: LANG });
      const res = await sendEmail({ subject: `Idea propia · ${c.nombre}`, fields: { nombre: c.nombre, email: c.email, telefono: c.telefono, idioma: LANG === 'en' ? 'Inglés' : 'Español', tipo: c.tipo, fecha: c.fecha || '-', detalles: c.detalles || '-', idea: c.idea }, text, replyTo: c.email });
      btn.disabled = false; btn.textContent = t('Enviar mi idea');
      if (res.ok) {
        $('#modal-content').innerHTML = `<div class="success"><div class="success-ico">${icon('heart')}</div><h2 id="modal-title">${t('¡Idea recibida!')}</h2><p>${res.via === 'mailto' ? t('Se ha abierto tu programa de correo con la idea: envíalo para que nos llegue.') : t('Gracias por contárnosla. La valoramos y te escribimos para decirte si es posible.')}</p><button type="button" class="btn" data-close>${t('Cerrar')}</button></div>`;
      } else { status.textContent = t('No se ha podido enviar. Escríbenos directamente por email.'); status.className = 'form-status err'; }
    });
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-idea]'); if (b) { e.preventDefault(); openIdeaModal(); } });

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
  /* Sin feed conectado: fotos reales del taller (las de las fichas), enlazadas a su producto */
  const IG_PHOTOS = { 'bloom-bolso': 'bloom-bolso', 'calm-saco': 'calm-saco', 'cruz-grande': 'cruz-grande', 'toalla-cloud': 'toalla-cloud', 'dream-bolso': 'dream-bolso', 'nombre-bebe': 'nombre-bebe', 'mumsbag-weekend': 'mumsbag-weekend', 'saquito-arras': 'saquito-arras' };
  const demoPosts = Object.entries(IG_PHOTOS).filter(([pid]) => product(pid))
    .map(([pid, file]) => ({ pid, demo: true, img: `assets/img/productos/${file}.jpg`, get caption() { return `${product(pid).name}. ${product(pid).description}`; } }));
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
          const comments = (x.comments && (x.comments.data || x.comments)) || [];
          return { img, link: x.permalink, caption: x.prunedCaption || x.caption || '', likes: x.likeCount ?? x.like_count, ncomments: x.commentsCount ?? x.comments_count, comments: Array.isArray(comments) ? comments.slice(0, 3).map((c) => ({ user: c.username || (c.from && c.from.username) || '', text: c.text || '' })).filter((c) => c.text) : [] };
        }).filter((x) => x.img);
      } catch (e) { igPosts = []; }
    }
    // Publicaciones elegidas: inserciones oficiales de Instagram
    const permalinks = (CFG.instagram.posts || []).map(igPermalink).filter(Boolean);
    const embeds = $('#ig-embeds');
    if (!igPosts.length && permalinks.length && embeds) renderIgEmbeds(embeds, permalinks);
    if (!igPosts.length) igPosts = demoPosts.map((d) => Object.assign(Object.create(d), { link: `https://instagram.com/${CFG.instagram.user}` }));
    grid.innerHTML = igPosts.map((post, i) => `<button type="button" class="ig-tile reveal" data-i="${i}" aria-label="${t('Ver publicación')}: ${esc(post.caption.slice(0, 60))}">
        <span class="ig-media">${igMedia(post)}</span>
        <span class="ig-over">${icon('instagram')} ${post.demo ? t('Ver pieza') : t('Ver')}</span>
        ${post.likes != null || post.ncomments != null ? `<span class="ig-stats">${post.likes != null ? `${icon('heart')} ${post.likes}` : ''} ${post.ncomments != null ? `${icon('chat')} ${post.ncomments}` : ''}</span>` : ''}
      </button>`).join('');
    observeReveal();
    grid.addEventListener('click', (e) => { const tile = e.target.closest('.ig-tile'); if (tile) openIg(+tile.dataset.i); });
  }
  /** Normaliza un enlace de publicación o reel de Instagram. */
  function igPermalink(url) {
    const m = String(url || '').match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/i);
    return m ? `https://www.instagram.com/${m[1].toLowerCase()}/${m[2]}/` : null;
  }
  /** Muestra publicaciones reales con el sistema oficial de inserción de Instagram (embed.js). */
  function renderIgEmbeds(grid, links) {
    grid.hidden = false;
    grid.innerHTML = `<p class="label">${t('Últimas publicaciones')}</p><div class="ig-embed-row">` + links.slice(0, 6).map((u) => `<div class="ig-embed"><blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${esc(u)}?utm_source=ig_embed" data-instgrm-version="14"><a href="${esc(u)}" target="_blank" rel="noopener">${t('Ver esta publicación en Instagram')}</a></blockquote></div>`).join('') + '</div>';
    const process = () => window.instgrm && window.instgrm.Embeds.process();
    if (window.instgrm) process();
    else if (!document.getElementById('ig-embed-js')) {
      const sc = document.createElement('script');
      sc.id = 'ig-embed-js'; sc.async = true; sc.src = 'https://www.instagram.com/embed.js'; sc.onload = process;
      document.body.appendChild(sc);
    }
  }
  function igMedia(post) {
    if (post.img) return `<img src="${esc(post.img)}" alt="" loading="lazy" decoding="async">`;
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
          ${post.likes != null || post.ncomments != null ? `<p class="ig-stats-line">${post.likes != null ? `${icon('heart')} ${t('{n} me gusta', { n: post.likes })}` : ''} ${post.ncomments != null ? `${icon('chat')} ${t('{n} comentarios', { n: post.ncomments })}` : ''}</p>` : ''}
          ${post.comments && post.comments.length ? `<ul class="ig-comments">${post.comments.map((c) => `<li><strong>${esc(c.user)}</strong> ${esc(c.text)}</li>`).join('')}</ul>` : ''}
          <div class="ig-actions">
            ${post.pid
              ? `<a class="btn btn-sm" href="#/producto/${post.pid}" data-close>${t('Personalizar este producto')}</a><a class="link" href="${profile}" target="_blank" rel="noopener">${icon('instagram')} ${t('Ver perfil en Instagram')}</a>`
              : `<a class="btn btn-sm" href="${esc(post.link || profile)}" target="_blank" rel="noopener">${icon('instagram')} ${t('Ver en Instagram')}</a>`}
          </div>
          <div class="ig-nav"><button type="button" class="btn btn-ghost btn-sm" data-ig="${(i - 1 + n) % n}" aria-label="${t('Publicación anterior')}">${t('Anterior')}</button><button type="button" class="btn btn-ghost btn-sm" data-ig="${(i + 1) % n}" aria-label="${t('Publicación siguiente')}">${t('Siguiente')}</button></div>
        </div></div>`, 'modal-wide');
    const m = $('#modal-content');
    $$('[data-ig]', m).forEach((b) => b.addEventListener('click', () => openIg(+b.dataset.ig)));
  }

  /* ===================== BUSCADOR ===================== */
  const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function openSearch() {
    openModal(`<h2 id="modal-title">${t('Buscar')}</h2>
      <div class="search-box">${icon('search')}<input id="q" type="search" placeholder="${t('Neceser, saco, babita, cruz…')}" autocomplete="off" enterkeyhint="search" aria-label="${t('Buscar productos')}"></div>
      <ul class="search-results" id="results" aria-live="polite"></ul>`, 'modal-search');
    const q = $('#q'), out = $('#results');
    const render = () => {
      const v = norm(q.value.trim());
      const list = v ? DATA.products.filter((p) => norm(`${p.name} ${p.short} ${lineOf(p).name} ${collection(p.collection).name} ${p._es ? p._es.name : ''}`).includes(v)) : DATA.products.slice(0, 6);
      out.innerHTML = list.length ? list.slice(0, 12).map((p) => `<li><a href="#/producto/${p.id}" data-close><span class="sr-thumb">${Art.hasArt(p) ? Art.photo(p, {}) : Art.render(p, { fabrics: [defaultFabric(0)] })}</span><span><strong>${esc(p.name)}</strong><small>${esc(collection(p.collection).name)} · ${esc(lineOf(p).name.replace('Detallarte ', ''))}</small></span><em>${money(p.price)}</em></a></li>`).join('') : `<li class="muted">${t('No hay resultados. Prueba con otra palabra.')}</li>`;
    };
    q.addEventListener('input', render);
    render();
    setTimeout(() => q.focus(), 60);
  }

  /* ===================== MODAL / TOAST / VARIOS ===================== */
  let lastFocus = null;
  /* Visor de fotos reales del producto */
  function openPhotos(list, i, name) {
    const show = (k) => {
      i = (k + list.length) % list.length;
      $('#modal-content').innerHTML = `<h2 id="modal-title" class="sr-only">${esc(name)}</h2><figure class="photo-view"><img src="${esc(list[i])}" alt="${esc(t('{name}: foto real {n} de {total}', { name, n: i + 1, total: list.length }))}"><figcaption>${esc(name)}${list.length > 1 ? ` · ${i + 1}/${list.length}` : ''}</figcaption></figure>
        ${list.length > 1 ? `<div class="photo-nav"><button type="button" class="icon-btn" data-step="-1" aria-label="${t('Foto anterior')}">←</button><button type="button" class="icon-btn" data-step="1" aria-label="${t('Foto siguiente')}">→</button></div>` : ''}`;
      $$('[data-step]', $('#modal-content')).forEach((b) => b.addEventListener('click', () => show(i + +b.dataset.step)));
    };
    openModal('', 'photo-modal');
    show(i);
  }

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
    const el = $('#toast');
    el.innerHTML = `<span>${html}</span>` + (action ? `<button type="button" class="toast-action">${icon('undo')}${esc(action.label)}</button>` : '');
    if (action) {
      $('.toast-action', el).addEventListener('click', () => {
        clearTimeout(toast._t);
        el.classList.remove('show');
        action.fn();
      }, { once: true });
    }
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), action ? 6500 : 4200);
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
    return { title: t('Página no encontrada'), html: `<div class="container narrow empty-pack"><h1>${t('Este hilo no lleva a ninguna parte')}</h1><p class="lead">${t('La página que buscas no existe.')}</p><a class="btn" href="#/">${t('Volver al inicio')}</a></div>` };
  }
  let io;
  function observeReveal() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach((el) => el.classList.add('in')); return; }
    io = io || new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -40px 0px' });
    $$('.reveal:not(.in)').forEach((el) => io.observe(el));
  }

  /* ===================== CAMBIO DE IDIOMA ===================== */
  /** Traduce las partes fijas de index.html (data-i18n / data-i18n-aria / data-i18n-alt). */
  function translateStatic() {
    $$('[data-i18n]').forEach((el) => {
      if (!el.dataset.i18nKey) el.dataset.i18nKey = el.textContent.trim();
      el.textContent = t(el.dataset.i18nKey);
    });
    $$('[data-i18n-aria]').forEach((el) => {
      if (!el.dataset.i18nAriaKey) el.dataset.i18nAriaKey = el.getAttribute('aria-label');
      el.setAttribute('aria-label', t(el.dataset.i18nAriaKey));
    });
    $$('[data-i18n-alt]').forEach((el) => {
      if (!el.dataset.i18nAltKey) el.dataset.i18nAltKey = el.getAttribute('alt');
      el.setAttribute('alt', t(el.dataset.i18nAltKey));
    });
    const desc = $('meta[name="description"]');
    if (desc) { if (!desc.dataset.es) desc.dataset.es = desc.content; desc.content = t(desc.dataset.es); }
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  }
  let booted = false;
  /** Desplegable de categorías bajo cada colección del menú (escritorio, al pasar el cursor o con el teclado). */
  function buildNavDrops() {
    $$('.mast-tabs a[data-nav], .mini-nav a[data-nav]').forEach((a) => {
      const c = collection(a.dataset.nav);
      if (!c) return;
      let item = a.parentElement;
      if (!item.classList.contains('nav-item')) {
        item = document.createElement('span');
        item.className = 'nav-item';
        a.replaceWith(item);
        item.appendChild(a);
      }
      let drop = item.querySelector('.nav-drop');
      if (!drop) { drop = document.createElement('ul'); drop.className = 'nav-drop'; item.appendChild(drop); }
      drop.setAttribute('aria-label', c.name);
      drop.innerHTML = c.lines.filter((l) => !l.comingSoon).map((l) => `<li><a href="#/coleccion/${c.id}?s=${l.id}">${esc(l.name.replace('Detallarte ', ''))}</a></li>`).join('');
    });
  }

  function setLang(lang) {
    if (!LANGS.includes(lang)) return;
    LANG = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* sin almacenamiento */ }
    document.documentElement.lang = lang;
    applyDataLang();
    translateStatic();
    buildNavDrops();
    if (booted) {
      if ($('#modal').open) closeModal();
      router({ keepScroll: true });
    }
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
    $$('[data-more]').forEach((b) => b.addEventListener('click', openMore));
    $$('[data-search]').forEach((b) => b.addEventListener('click', openSearch));
    $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
    setLang(LANG);
    window.addEventListener('hashchange', () => router());
    updateBadge();
    router();
    booted = true;
  }
  document.addEventListener('DOMContentLoaded', init);
})();
