/**
 * Detallarte HANDMADE — Ilustraciones de producto
 * ------------------------------------------------------------
 * Genera en SVG cada producto rellenado con la tela elegida, el bordado
 * simulado y los charms. Las telas son <pattern> globales (id "fab-<tela>")
 * que se inyectan una sola vez en la página con DetallarteArt.injectDefs().
 */
(function () {
  const OUT = 'rgba(92,64,52,.38)';
  const GOLD = '#c9a25c';
  let uid = 0;
  const nid = (p) => `${p}-${++uid}`;

  /* ======================= TELAS ======================= */
  function flower(cx, cy, r, petal, center) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      s += `<circle cx="${(cx + Math.cos(a) * r).toFixed(2)}" cy="${(cy + Math.sin(a) * r).toFixed(2)}" r="${(r * 0.85).toFixed(2)}" fill="${petal}"/>`;
    }
    return s + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.6).toFixed(2)}" fill="${center}"/>`;
  }
  function star(cx, cy, r, fill) {
    let pts = [];
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
  }

  const patterns = {
    'vichy-rosa': () => pat(24, '#f8e6e5', `<rect width="12" height="24" fill="#e3a6a8" opacity=".45"/><rect width="24" height="12" fill="#e3a6a8" opacity=".45"/>`),
    'vichy-salvia': () => pat(24, '#eef2ea', `<rect width="12" height="24" fill="#9db497" opacity=".45"/><rect width="24" height="12" fill="#9db497" opacity=".45"/>`),
    'liberty-floral': () =>
      pat(44, '#f6eee8',
        `<ellipse cx="30" cy="8" rx="5" ry="2.2" fill="#9fb08f" transform="rotate(-30 30 8)"/>
         <ellipse cx="9" cy="30" rx="5" ry="2.2" fill="#9fb08f" transform="rotate(35 9 30)"/>
         ${flower(12, 12, 3.6, '#d98f8a', '#f3d38c')}${flower(33, 30, 4.2, '#c97a6c', '#f6e2b8')}
         ${flower(36, 6, 2.4, '#e6b4b6', '#fff')}${flower(6, 40, 2.4, '#e6b4b6', '#fff')}
         <circle cx="22" cy="24" r="1.2" fill="#d98f8a"/><circle cx="42" cy="18" r="1.2" fill="#9fb08f"/>`),
    'lino-natural': () =>
      pat(8, '#e7dcc9', `<path d="M0 2h8M0 6h8" stroke="#d6c8b0" stroke-width=".7"/><path d="M2 0v8M6 0v8" stroke="#efe6d6" stroke-width=".6"/>`),
    'muselina-rosa': () =>
      pat(14, '#efcbc7', `<path d="M0 3.5 Q3.5 2 7 3.5T14 3.5M0 10.5 Q3.5 9 7 10.5T14 10.5" stroke="#f7dedb" stroke-width="1.2" fill="none"/><circle cx="7" cy="7" r=".8" fill="#e2aaa6"/>`),
    'topitos-crema': () =>
      pat(18, '#fbf5ec', `<circle cx="4.5" cy="4.5" r="2" fill="#c8a383"/><circle cx="13.5" cy="13.5" r="2" fill="#c8a383"/>`),
    'rayas-azul': () => pat(16, '#f9f8f4', `<rect width="6" height="16" fill="#90abc9"/><rect x="10" width="1" height="16" fill="#c4d3e3"/>`),
    'flores-silvestres': () =>
      pat(38, '#d7e1d0',
        `<path d="M10 16v8M28 34v-6M30 10v6" stroke="#9db18f" stroke-width="1"/>
         ${flower(10, 13, 2.6, '#ffffff', '#f2c75c')}${flower(28, 26, 2.6, '#ffffff', '#f2c75c')}
         ${flower(31, 7, 1.8, '#f5d6d9', '#f2c75c')}${flower(4, 32, 1.8, '#f5d6d9', '#f2c75c')}`),
    'seersucker-celeste': () =>
      pat(14, '#d3e3ef', `<rect width="5" height="14" fill="#fff" opacity=".6"/><path d="M0 0v14" stroke="#b8cfe0" stroke-width="1"/><path d="M5 2h0M5 7h0M5 12h0" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
    'cerezas': () =>
      pat(42, '#fbf3ee',
        `<path d="M14 8 Q17 2 22 4 M14 8 Q11 12 9 17 M14 8 Q15 13 17 18" stroke="#6e8a5a" stroke-width="1.2" fill="none"/>
         <ellipse cx="22" cy="5" rx="3.5" ry="1.6" fill="#8aa274" transform="rotate(-20 22 5)"/>
         <circle cx="9" cy="19" r="3.6" fill="#c8483f"/><circle cx="17" cy="20" r="3.6" fill="#b83c35"/>
         <circle cx="8" cy="18" r="1" fill="#fff" opacity=".7"/><circle cx="16" cy="19" r="1" fill="#fff" opacity=".7"/>
         <path d="M35 28 Q37 33 34 38 M35 28 Q32 33 30 37" stroke="#6e8a5a" stroke-width="1" fill="none"/>
         <circle cx="34" cy="39" r="2.6" fill="#c8483f"/><circle cx="29.5" cy="38" r="2.6" fill="#b83c35"/>`),
    'estrellas-noche': () =>
      pat(36, '#414d65', `${star(9, 9, 4, '#e7c77f')}${star(27, 25, 3, '#f2dfae')}<circle cx="26" cy="7" r=".9" fill="#f2dfae"/><circle cx="7" cy="28" r=".9" fill="#f2dfae"/><circle cx="18" cy="17" r=".6" fill="#fff"/>`),
    'pana-teja': () => pat(8, '#c48c6f', `<rect width="4" height="8" fill="#000" opacity=".08"/><rect x="5" width="1" height="8" fill="#fff" opacity=".12"/>`),
  };
  function pat(size, bg, inner) {
    return { size, body: `<rect width="${size}" height="${size}" fill="${bg}"/>${inner}` };
  }

  function injectDefs() {
    if (document.getElementById('detallarte-defs')) return;
    let defs = '';
    for (const [id, fn] of Object.entries(patterns)) {
      const p = fn();
      defs += `<pattern id="fab-${id}" width="${p.size}" height="${p.size}" patternUnits="userSpaceOnUse">${p.body}</pattern>`;
    }
    /* Telas reales: la foto de la tela se repite como estampado */
    const DD = window.DETALLARTE_DATA || {};
    [...(DD.fabrics || []), ...(DD.sashFabrics || [])].forEach((f) => {
      if (!f.tile) return;
      const z = f.tileSize || 150;
      defs = defs.replace(new RegExp(`<pattern id="fab-${f.id}"[\\s\\S]*?</pattern>`), '');
      defs += `<pattern id="fab-${f.id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse"><image href="${escapeXml(f.tile)}" width="${z}" height="${z}" preserveAspectRatio="none"/></pattern>`;
      const zd = Math.round(z * 0.42);   // en los dibujos el estampado va más pequeño
      defs += `<pattern id="fabd-${f.id}" width="${zd}" height="${zd}" patternUnits="userSpaceOnUse"><image href="${escapeXml(f.tile)}" width="${zd}" height="${zd}" preserveAspectRatio="none"/></pattern>`;
    });
    defs += `<pattern id="terry-t" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="#000" fill-opacity=".09"/><circle cx="4.5" cy="4.5" r="1.1" fill="#000" fill-opacity=".09"/><circle cx="4.5" cy="1.5" r=".8" fill="#fff" fill-opacity=".18"/></pattern>
      <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f3f5"/><stop offset=".5" stop-color="#b9bdc3"/><stop offset="1" stop-color="#868a90"/></linearGradient>`;
    defs += `<pattern id="terry" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fbfaf6"/><circle cx="1.5" cy="1.5" r="1" fill="#ebe5da"/><circle cx="4.5" cy="4.5" r="1" fill="#ebe5da"/></pattern>
      <linearGradient id="shade-v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#3a2418" stop-opacity=".16"/></linearGradient>
      <radialGradient id="shade-r" cx=".4" cy=".35" r=".75">
        <stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#3a2418" stop-opacity=".18"/></radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d79a"/><stop offset=".5" stop-color="#c9a25c"/><stop offset="1" stop-color="#9c7639"/></linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c299"/><stop offset="1" stop-color="#b98c5c"/></linearGradient>
      <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#5a3b2b" flood-opacity=".18"/></filter>
      <pattern id="sc-linen" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.5h6M0 4.5h6" stroke="#5a3b2b" stroke-opacity=".035"/><path d="M1.5 0v6M4.5 0v6" stroke="#fff" stroke-opacity=".08"/></pattern>
      <linearGradient id="sc-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8ee" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a2e1e" stop-opacity=".14"/></linearGradient>
      <radialGradient id="sc-vignette" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2418" stop-opacity=".16"/></radialGradient>
      <filter id="sc-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
      <pattern id="satin" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="5" height="5" fill="none"/><path d="M0 1h5" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/><path d="M0 3.6h5" stroke="#000" stroke-opacity=".18" stroke-width=".7"/></pattern>
      <filter id="thread" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx=".6" dy=".9" stdDeviation=".4" flood-color="#2b1a12" flood-opacity=".45"/></filter>`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', 'detallarte-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML = `<defs>${defs}</defs>`;
    document.body.prepend(svg);
  }

  /* ======================= AYUDAS ======================= */
  const allFabrics = () => { const D = window.DETALLARTE_DATA || {}; return [...(D.fabrics || []), ...(D.sashFabrics || [])]; };
  const hasTile = (id) => allFabrics().some((f) => f.id === id && f.tile);
  const F = (id) => (hasTile(id) ? `url(#fabd-${id})` : `url(#fab-${id})`);
  /* Contexto del dibujo: telas por zona y colores (toalla, bies, cinta, cremallera) */
  let C = {};
  const terry = (hex) => `${hex || '#fbfaf6'}`;
  const metal = () => (C.puller === 'plata' ? 'url(#silver)' : 'url(#gold)');
  function filled(d, fill, extra = '') {
    return `<path d="${d}" fill="${fill}" stroke="${OUT}" stroke-width="1.6" ${extra}/>`;
  }
  function shaded(d, fill, grad = 'shade-v') {
    return filled(d, fill) + `<path d="${d}" fill="url(#${grad})" pointer-events="none"/>`;
  }
  function stitch(d, extra = '') {
    return `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.3" stroke-dasharray="5 4" ${extra}/>`;
  }
  function rr(x, y, w, h, r) {
    return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  }
  /* Volante horizontal: banda fruncida con borde inferior ondulado */
  function ruffleBand(x1, x2, y, h, fill) {
    const n = Math.max(6, Math.round((x2 - x1) / 22));
    const w = (x2 - x1) / n;
    let d = `M${x1} ${y}H${x2}V${y + h}`;
    for (let i = 0; i < n; i++) d += `a${w / 2} ${w / 2.6} 0 0 1 ${-w} 0`;
    d += 'Z';
    let folds = '';
    for (let i = 0; i < n; i++) {
      const fx = x1 + w * (i + 0.5);
      folds += `<path d="M${fx} ${y + 3}V${y + h + w / 3}" stroke="#3a2418" stroke-opacity=".12" stroke-width="3"/>`;
    }
    return shaded(d, fill) + folds + `<path d="M${x1} ${y + 3}H${x2}" stroke="${OUT}" stroke-width="1"/>`;
  }
  /* Volante alrededor de un contorno: círculos solapados detrás del cuerpo */
  function ruffleAround(points, r, fill) {
    let s = '';
    points.forEach(([x, y]) => (s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${OUT}" stroke-width="1.2"/>`));
    points.forEach(([x, y]) => (s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#shade-r)"/>`));
    return s;
  }
  function rectPerimeter(x, y, w, h, step) {
    const pts = [];
    for (let i = 0; i <= w; i += step) pts.push([x + i, y], [x + i, y + h]);
    for (let j = step; j < h; j += step) pts.push([x, y + j], [x + w, y + j]);
    return pts;
  }
  function ellipsePerimeter(cx, cy, rx, ry, n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }
  function zipper(x1, x2, y) {
    const tape = C.zip || '#8b6f4e';
    return `<path d="M${x1} ${y}H${x2}" stroke="${tape}" stroke-width="7" stroke-linecap="round"/><path d="M${x1} ${y}H${x2}" stroke="#3a2418" stroke-opacity=".25" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 7 100000"/>
      <path d="M${x1} ${y}H${x2}" stroke="${C.puller === 'plata' ? '#a9adb3' : GOLD}" stroke-width="2.4" stroke-dasharray="2 1.6"/>`;
  }
  function zipperPull(x, y) {
    return `<rect x="${x - 5}" y="${y - 4}" width="10" height="9" rx="2" fill="${metal()}" stroke="#6f6a64"/>
      <path d="M${x} ${y + 5}v14" stroke="#6f6a64" stroke-width="5" stroke-linecap="round"/>
      <path d="M${x} ${y + 5}v14" stroke="${metal()}" stroke-width="3" stroke-linecap="round"/>`;
  }

  /* ======================= FORMAS ======================= */
  const shapes = {
    pouch(o, f) {
      const w = o.w || 220, h = o.h || 150;
      const x = 200 - w / 2, y = 175 - h / 2;
      let s = `<g filter="url(#soft-shadow)">`;
      if (o.handle) s += `<path d="M${x + 6} ${y + h * 0.3}C${x - 40} ${y + h * 0.3} ${x - 40} ${y + h * 0.75} ${x + 6} ${y + h * 0.75}" fill="none" stroke="${OUT}" stroke-width="16" stroke-linecap="round"/><path d="M${x + 6} ${y + h * 0.3}C${x - 40} ${y + h * 0.3} ${x - 40} ${y + h * 0.75} ${x + 6} ${y + h * 0.75}" fill="none" stroke="${F(f[0])}" stroke-width="13" stroke-linecap="round"/>`;
      s += shaded(rr(x, y, w, h, o.square ? 26 : 20), F(f[0]));
      s += `</g>`;
      s += stitch(rr(x + 8, y + 8, w - 16, h - 16, 14));
      let embY = y + h * 0.62;
      if (o.compartments) {
        s += `<path d="M${x + w * 0.66} ${y + 26}V${y + h - 10}" stroke="${OUT}" stroke-width="1.5"/>`;
        s += stitch(`M${x + w * 0.66 + 6} ${y + 26}V${y + h - 12}`);
        s += `<path d="M${x + w * 0.66} ${y + h * 0.55}H${x + w - 10}" stroke="${OUT}" stroke-width="1.2"/>`;
      }
      if (o.flap) {
        const d = `M${x} ${y + 6}Q${x} ${y} ${x + 8} ${y}H${x + w - 8}Q${x + w} ${y} ${x + w} ${y + 6}V${y + h * 0.42}Q${x + w / 2} ${y + h * 0.78} ${x} ${y + h * 0.42}Z`;
        if (o.ruffle) s += ruffleAround(ellipsePerimeter(200, y + h * 0.42, w / 2 - 4, h * 0.28, 22).filter(([, py]) => py > y + h * 0.42), 10, F(C.ruffle || f[0]));
        s += shaded(d, F(f[0])) + stitch(`M${x + 10} ${y + h * 0.4}Q${x + w / 2} ${y + h * 0.7} ${x + w - 10} ${y + h * 0.4}`);
        s += `<circle cx="${x + w / 2}" cy="${y + h * 0.56}" r="6" fill="url(#gold)" stroke="#8b6f4e"/>`;
        embY = y + h * 0.82;
        return { svg: s, emb: { x: 200, y: embY, size: 24, maxW: w * 0.5 }, charm: { x: x + w - 26, y: y + h * 0.35 } };
      }
      if (C.inner) {   // abierto: se ve la tela interior
        s += shaded(`M${x + 10} ${y + 6}Q200 ${y - 30} ${x + w - 10} ${y + 6}Q200 ${y + 26} ${x + 10} ${y + 6}Z`, F(C.inner));
      }
      s += zipper(x + 14, x + w - 14, y + 16) + zipperPull(x + w - 30, y + 16);
      if (o.ruffle || C.ruffleOn) {
        s += ruffleBand(x + 4, x + w - 4, y + 32, 26, F(C.ruffle || f[0]));
        embY = y + h * 0.7;
      }
      const size = Math.min(38, h * 0.22);
      return { svg: s, emb: { x: o.compartments ? x + w * 0.33 : 200, y: embY, size, maxW: w * (o.compartments ? 0.5 : 0.7) }, charm: { x: x + w - 30, y: y + 36 } };
    },

    bag(o, f) {
      const w = o.w || 260, h = o.h || 180;
      const x = 200 - w / 2, y = 290 - h - 8;
      let s = '';
      const top = y;
      // Asas
      if (o.handles === 'long' || o.handles === 'short') {
        const hh = o.handles === 'long' ? 120 : 62;
        const a = x + w * 0.3, b = x + w * 0.7;
        const d = `M${a} ${top + 4}C${a} ${top - hh} ${b} ${top - hh} ${b} ${top + 4}`;
        s += `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="15"/><path d="${d}" fill="none" stroke="${F(f[0])}" stroke-width="12"/>`;
        s += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1" stroke-dasharray="4 3"/>`;
      } else if (o.handles === 'stroller') {
        [x + w * 0.22, x + w * 0.78].forEach((cx) => {
          const d = `M${cx} ${top + 4}V${top - 48}`;
          s += `<path d="${d}" stroke="${OUT}" stroke-width="15"/><path d="${d}" stroke="${C.handles || F(o.ruffle ? C.ruffle || f[0] : f[0])}" stroke-width="12"/>`;
          s += `<circle cx="${cx}" cy="${top - 36}" r="5" fill="url(#gold)" stroke="#8b6f4e"/>`;
          s += `<path d="M${cx - 12} ${top - 52}Q${cx} ${top - 68} ${cx + 12} ${top - 52}" fill="none" stroke="#8b6f4e" stroke-width="3"/>`;
        });
      }
      const inset = w * 0.06;
      const body = `M${x + inset} ${top}H${x + w - inset}L${x + w} ${y + h - 18}Q${x + w} ${y + h} ${x + w - 18} ${y + h}H${x + 18}Q${x} ${y + h} ${x} ${y + h - 18}Z`;
      s += `<g filter="url(#soft-shadow)">${shaded(body, F(f[0]))}</g>`;
      s += zipper(x + inset + 12, x + w - inset - 12, top + 12);
      s += stitch(`M${x + 10} ${y + h - 12}H${x + w - 10}`);
      let embY = y + h * 0.48;
      if (o.ruffle) {
        s += ruffleBand(x + inset * 0.7, x + w - inset * 0.7, top + 24, 28, F(C.ruffle || f[0]));
        embY = y + h * 0.62;
      }
      if (o.pockets === 'exterior') {
        const px = x + w * 0.16, pw = w * 0.68, py = y + h * 0.55, ph = h * 0.38;
        s += shaded(rr(px, py, pw, ph, 10), F(C.second || f[0])) + `<rect x="${px}" y="${py}" width="${pw}" height="10" fill="#3a2418" opacity=".08"/>` + stitch(`M${px + 6} ${py + 7}H${px + pw - 6}`) + `<path d="M${px + pw / 2} ${py + 4}V${py + ph}" stroke="${OUT}" stroke-width="1"/>`;
        embY = y + h * 0.38;
      }
      return { svg: s, emb: { x: 200, y: embY, size: 34, maxW: w * 0.6 }, charm: { x: x + w * (o.handles === 'stroller' ? 0.78 : 0.7), y: top + 6 } };
    },

    sleepbag(o, f) {
      const x = 118, y = 34, w = 164, h = 258;
      const d = `M${x} ${y + 70}C${x} ${y - 6} ${x + w} ${y - 6} ${x + w} ${y + 70}V${y + h - 40}Q${x + w} ${y + h} ${x + w - 40} ${y + h}H${x + 40}Q${x} ${y + h} ${x} ${y + h - 40}Z`;
      let s = '';
      if (o.ruffle) {
        const pts = [];
        for (let i = 0; i <= 14; i++) { const a = Math.PI + (i / 14) * Math.PI; pts.push([200 + Math.cos(a) * (w / 2 + 6), y + 64 + Math.sin(a) * 68]); }
        for (let j = y + 80; j < y + h - 30; j += 18) pts.push([x - 6, j], [x + w + 6, j]);
        for (let i = x + 30; i <= x + w - 30; i += 18) pts.push([i, y + h + 5]);
        pts.push([x + 6, y + h - 10], [x + w - 6, y + h - 10]);
        s += ruffleAround(pts, 12, F(C.ruffle || f[0]));
      }
      s += `<g filter="url(#soft-shadow)">${shaded(d, F(f[0]), 'shade-r')}</g>`;
      if (C.inner && !o.hood) {   // embozo vuelto: se ve la tela interior
        s += shaded(`M${x + 6} ${y + 74}C${x + 6} ${y + 4} ${x + w - 6} ${y + 4} ${x + w - 6} ${y + 74}Q200 ${y + 104} ${x + 6} ${y + 74}Z`, F(C.inner), 'shade-r');
        s += stitch(`M${x + 16} ${y + 76}Q200 ${y + 102} ${x + w - 16} ${y + 76}`);
      }
      // acolchado
      s += `<g opacity=".18" stroke="#3a2418" stroke-width="1">`;
      for (let j = y + 130; j < y + h - 10; j += 34) s += `<path d="M${x + 4} ${j}H${x + w - 4}"/>`;
      s += `</g>`;
      // ranuras arnés
      [[200, y + 40], [168, y + 82], [232, y + 82], [168, y + 112], [232, y + 112]].forEach(([cx, cy]) => {
        s += `<rect x="${cx - 9}" y="${cy - 3}" width="18" height="6" rx="3" fill="#5a4034" opacity=".55"/>`;
      });
      const zx = x + w - 12;
      s += `<path d="M${zx} ${y + 80}V${y + h - 30}" stroke="#8b6f4e" stroke-width="5" stroke-linecap="round"/><path d="M${zx} ${y + 80}V${y + h - 30}" stroke="${GOLD}" stroke-width="3" stroke-dasharray="2 2"/>`;
      if (o.hood) {
        const hd = `M${x - 4} ${y + 72}C${x - 4} ${y - 14} ${x + w + 4} ${y - 14} ${x + w + 4} ${y + 72}Q${200} ${y + 34} ${x - 4} ${y + 72}Z`;
        s += shaded(hd, F(f[0])) + (C.inner ? shaded(`M${x + 10} ${y + 68}C${x + 14} ${y + 6} ${x + w - 14} ${y + 6} ${x + w - 10} ${y + 68}Q200 ${y + 40} ${x + 10} ${y + 68}Z`, F(C.inner)) : '') + `<path d="M${x - 4} ${y + 72}Q${200} ${y + 34} ${x + w + 4} ${y + 72}" fill="none" stroke="#3a2418" stroke-opacity=".25" stroke-width="5"/>`;
        s += stitch(`M${x + 8} ${y + 62}Q200 ${y + 28} ${x + w - 8} ${y + 62}`);
      }
      return { svg: s, emb: { x: 196, y: y + h - 62, size: 34, maxW: w * 0.75 }, charm: { x: 200, y: o.hood ? y + 6 : y + 14 } };
    },

    towel(o, f) {
      const x = 95, y = 60, w = 210, h = 210;
      let s = `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 12), terry(C.towel))}</g><path d="${rr(x, y, w, h, 12)}" fill="url(#terry-t)"/>`;
      const bias = C.bias || '#efe4d2';
      s += `<path d="${rr(x + 3, y + 3, w - 6, h - 6, 10)}" fill="none" stroke="${bias}" stroke-width="8"/><path d="${rr(x + 3, y + 3, w - 6, h - 6, 10)}" fill="none" stroke="#3a2418" stroke-opacity=".12" stroke-width="1"/>`;
      if (o.hood) {
        const d = `M${x} ${y + 12}Q${x} ${y} ${x + 12} ${y}H${x + 110}L${x} ${y + 110}Z`;
        s += shaded(d, F(C.hood || f[0])) + stitch(`M${x + 100} ${y + 8}L${x + 8} ${y + 100}`);
        s += `<path d="M${x + 110} ${y}L${x} ${y + 110}" stroke="${bias}" stroke-width="7"/><path d="M${x + 110} ${y}L${x} ${y + 110}" stroke="${OUT}" stroke-width="1"/>`;
      }
      s += `<path d="M${x + 20} ${y + h - 30}H${x + w - 20}" stroke="#e5ddcf" stroke-width="2"/>`;
      return { svg: s, emb: o.hood ? { x: x + 36, y: y + 42, size: 20, maxW: 70, rot: -45 } : { x: 200, y: y + h - 58, size: 32, maxW: 140 }, charm: { x: x + w - 18, y: y + 14 } };
    },

    bib(o, f) {
      if (o.rect) {
        const x = 70, y = 110, w = 260, h = 120;
        let s = `<rect x="${x + 10}" y="${y + 10}" width="${w}" height="${h}" rx="22" fill="${terry(C.towel)}" stroke="${OUT}"/><rect x="${x + 10}" y="${y + 10}" width="${w}" height="${h}" rx="22" fill="url(#terry-t)"/>`;
        s += `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 22), F(f[0]))}</g>` + stitch(rr(x + 8, y + 8, w - 16, h - 16, 16));
        return { svg: s, emb: { x: 200, y: y + h * 0.55, size: 32, maxW: 160 }, charm: { x: x + w - 20, y: y + 14 } };
      }
      const m = nid('bibm');
      let outer, cx = 200, cy = 175;
      if (o.peanut) {
        outer = `<ellipse cx="135" cy="${cy}" rx="85" ry="72"/><ellipse cx="265" cy="${cy}" rx="85" ry="72"/><rect x="135" y="${cy - 60}" width="130" height="125"/>`;
      } else {
        outer = `<circle cx="${cx}" cy="${cy + 5}" r="118"/>`;
      }
      const neck = o.peanut ? `<ellipse cx="200" cy="${cy - 60}" rx="62" ry="48"/>` : `<circle cx="200" cy="${cy - 70}" r="50"/>`;
      let s = `<defs><mask id="${m}"><g fill="#fff">${outer}</g><g fill="#000">${neck}<rect x="${o.peanut ? 190 : 192}" y="20" width="${o.peanut ? 20 : 16}" height="${o.peanut ? 50 : 60}"/></g></mask></defs>`;
      const m2 = nid('bibo');
      s += `<defs><mask id="${m2}"><rect width="400" height="320" fill="#fff"/><g fill="#000">${neck}</g></mask></defs>`;
      // contorno: se dibujan los trazos debajo y la tela encima tapa las líneas interiores
      s += `<g transform="translate(12 10)" mask="url(#${m2})"><g fill="${terry(C.towel)}" stroke="${OUT}" stroke-width="2">${outer}</g><g fill="url(#terry-t)">${outer}</g></g>`;
      s += `<g filter="url(#soft-shadow)"><g mask="url(#${m2})" fill="${OUT}" stroke="${OUT}" stroke-width="4">${outer}</g></g>`;
      const m3 = nid('bibn');
      s += `<defs><mask id="${m3}"><g fill="#fff">${outer}</g></mask></defs><g mask="url(#${m3})" fill="none" stroke="${OUT}" stroke-width="4">${neck}</g>`;
      s += `<g mask="url(#${m})"><rect width="400" height="320" fill="${F(f[0])}"/><rect width="400" height="320" fill="url(#shade-r)"/></g>`;
      s += `<g mask="url(#${m})" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="5 4">${o.peanut
        ? `<ellipse cx="200" cy="${cy - 60}" rx="70" ry="56"/>`
        : `<circle cx="200" cy="${cy - 70}" r="58"/><circle cx="${cx}" cy="${cy + 5}" r="108"/>`}</g>`;
      const snapY = o.peanut ? cy - 42 : cy - 92;
      s += `<circle cx="${o.peanut ? 128 : 160}" cy="${snapY}" r="6" fill="#f3efe8" stroke="#a89884"/>`;
      if (o.peanut) s += `<circle cx="112" cy="${snapY + 10}" r="6" fill="#f3efe8" stroke="#a89884"/>`;
      return { svg: s, emb: { x: 200, y: o.peanut ? cy + 32 : cy + 60, size: 32, maxW: 150 }, charm: { x: o.peanut ? 290 : 280, y: o.peanut ? cy - 30 : cy - 50 } };
    },

    sack(o, f) {
      const k = o.small ? 0.72 : 1;
      let s = `<g transform="translate(${200 - 200 * k} ${170 - 170 * k}) scale(${k})">`;
      const x = 105, y = 78, w = 190, h = 210;
      const body = `M${x + 6} ${y}H${x + w - 6}L${x + w} ${y + h - 30}Q${x + w} ${y + h} ${x + w - 30} ${y + h}H${x + 30}Q${x} ${y + h} ${x} ${y + h - 30}Z`;
      if (o.coins) {
        [[170, 72], [200, 64], [228, 74]].forEach(([cx, cy]) => (s += `<circle cx="${cx}" cy="${cy}" r="17" fill="url(#gold)" stroke="#8b6f4e"/><circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="#8b6f4e" stroke-opacity=".5"/>`));
      }
      s += `<g filter="url(#soft-shadow)">${shaded(body, F(f[0]))}</g>`;
      if (o.twoTone || C.second) {
        const b2 = `M${x + 2} ${y + h * 0.7}H${x + w - 2}L${x + w} ${y + h - 30}Q${x + w} ${y + h} ${x + w - 30} ${y + h}H${x + 30}Q${x} ${y + h} ${x} ${y + h - 30}Z`;
        s += shaded(b2, F(C.second || f[1] || f[0])) + stitch(`M${x + 6} ${y + h * 0.7 + 6}H${x + w - 6}`);
        if (C.second) s += shaded(`M${x + 4} ${y}H${x + w - 4}V${y + 34}H${x + 4}Z`, F(C.second));
      }
      // jareta
      s += `<rect x="${x + 6}" y="${y + 16}" width="${w - 12}" height="16" fill="#3a2418" opacity=".08"/>`;
      for (let i = x + 14; i < x + w - 8; i += 12) s += `<path d="M${i} ${y + 2}l3 40" stroke="#3a2418" stroke-opacity=".1" stroke-width="2"/>`;
      const cord = C.ribbon || '#efe6d8';
      s += `<path d="M${x + 4} ${y + 24}H${x + w - 4}" stroke="${cord}" stroke-width="5"/>`;
      // cordones / cinta
      [[x + 2, -1], [x + w - 2, 1]].forEach(([cx, dir]) => {
        s += `<path d="M${cx} ${y + 24}q${dir * 22} 10 ${dir * 16} 52" fill="none" stroke="${cord}" stroke-width="6" stroke-linecap="round"/><path d="M${cx} ${y + 24}q${dir * 22} 10 ${dir * 16} 52" fill="none" stroke="#3a2418" stroke-opacity=".18" stroke-width="1"/><circle cx="${cx + dir * 16}" cy="${y + 78}" r="5" fill="${cord}" stroke="#bfae96"/>`;
      });
      if (o.ruffle) s += ruffleBand(x + 2, x + w - 2, y - 12, 22, F(C.ruffle || f[0]));
      s += `</g>`;
      const ey = o.twoTone || C.second ? y + h * 0.45 : y + h * 0.6;
      return {
        svg: s,
        emb: { x: 200, y: 170 + (ey - 170) * k, size: 34 * k, maxW: w * 0.75 * k },
        charm: { x: 200 + (x + w - 2 - 200) * k + 16 * k, y: 170 + (y + 80 - 170) * k },
      };
    },

    changer(o, f) {
      let s = '';
      const x = 60, y = 70, w = 280, h = 180;
      if (o.ruffle) s += ruffleAround(rectPerimeter(x + 6, y + 6, w - 12, h - 12, 18), 12, F(C.ruffle || f[0]));
      if (o.portable) {
        s += `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 14), F(f[0]))}</g>`;
        [x + w / 3, x + (2 * w) / 3].forEach((fx) => (s += `<path d="M${fx} ${y}V${y + h}" stroke="#3a2418" stroke-opacity=".22" stroke-width="3"/>`));
        s += `<path d="M${x + w} ${y + h / 2}h22q14 -16 0 -24q-14 8 0 24q16 6 8 26M${x + w + 22} ${y + h / 2}q-12 18 4 30" fill="none" stroke="#f0dfcf" stroke-width="5" stroke-linecap="round"/>`;
      } else {
        s += `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 18), F(f[0]))}</g>`;
        s += `<path d="${rr(x + 10, y + 10, w - 20, 40, 14)}" fill="#fff" opacity=".18"/>`;
      }
      // acolchado en rombos
      const c = nid('clip');
      s += `<defs><clipPath id="${c}"><path d="${rr(x + 6, y + 6, w - 12, h - 12, 12)}"/></clipPath></defs><g clip-path="url(#${c})" stroke="#3a2418" stroke-opacity=".12" stroke-width="1.2">`;
      for (let i = -h; i < w + h; i += 36) s += `<path d="M${x + i} ${y}l${h} ${h}M${x + i} ${y + h}l${h} ${-h}"/>`;
      s += `</g>`;
      s += stitch(rr(x + 8, y + 8, w - 16, h - 16, 12));
      let emb = { x: x + w - 70, y: y + h - 34, size: 30, maxW: 110 };
      if (o.towel) {
        const tx = x + 40, ty = y + 26, tw = w - 80, th = h - 52;
        s += shaded(rr(tx, ty, tw, th, 8), terry(C.towel)) + `<path d="${rr(tx, ty, tw, th, 8)}" fill="url(#terry-t)"/><path d="${rr(tx, ty, tw, th, 8)}" fill="none" stroke="${F(f[0])}" stroke-width="5"/>`;
        [[tx + 12, ty + 12], [tx + tw - 12, ty + 12]].forEach(([bx, by]) => (s += `<circle cx="${bx}" cy="${by}" r="6" fill="#f6efe3" stroke="#a89884"/><path d="M${bx - 2} ${by}h4M${bx} ${by - 2}v4" stroke="#a89884"/>`));
        emb = { x: 200, y: ty + th - 28, size: 30, maxW: tw * 0.7 };
      }
      return { svg: s, emb, charm: { x: x + 24, y: y + 16 } };
    },

    book(o, f) {
      const x = 112, y = 32, w = 186, h = 256;
      let s = `<rect x="${x + 8}" y="${y + 6}" width="${w}" height="${h}" rx="6" fill="#efe7da" stroke="${OUT}"/>`;
      s += `<path d="M${x + 12} ${y + h + 2}h${w - 6}" stroke="#d8ccb9" stroke-width="3"/>`;
      s += `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 6), F(f[0]))}</g>`;
      s += `<rect x="${x}" y="${y}" width="18" height="${h}" fill="#3a2418" opacity=".14"/>`;
      s += stitch(rr(x + 26, y + 10, w - 36, h - 20, 4));
      let emb = { x: x + w / 2 + 8, y: y + 92, size: 36, maxW: w * 0.68 };
      if (o.flap) {   // Essential: solapa arriba (con volante opcional alrededor)
        const fh = 96;
        const fd = `M${x} ${y + 6}Q${x} ${y} ${x + 6} ${y}H${x + w - 6}Q${x + w} ${y} ${x + w} ${y + 6}V${y + fh - 24}Q${x + w} ${y + fh} ${x + w - 24} ${y + fh}H${x + 24}Q${x} ${y + fh} ${x} ${y + fh - 24}Z`;
        if (C.ruffleOn) {
          const pts = [];
          for (let j = y + 14; j <= y + fh - 20; j += 14) pts.push([x - 2, j], [x + w + 2, j]);
          for (let i = x + 10; i <= x + w - 10; i += 14) pts.push([i, y + fh + 2]);
          pts.push([x + 6, y + fh - 6], [x + w - 6, y + fh - 6]);
          s += ruffleAround(pts, 9, F(C.ruffle || f[0]));
        }
        s += shaded(fd, F(f[0])) + stitch(`M${x + 10} ${y + fh - 22}Q${x + 10} ${y + fh - 10} ${x + 24} ${y + fh - 10}H${x + w - 24}Q${x + w - 10} ${y + fh - 10} ${x + w - 10} ${y + fh - 22}`);
        [x + w * 0.32, x + w * 0.68].forEach((bx) => (s += `<circle cx="${bx}" cy="${y + fh - 26}" r="6" fill="#f3efe8" stroke="#a89884"/>`));
        emb = { x: x + w / 2 + 8, y: y + 160, size: 36, maxW: w * 0.68 };
      }
      if (o.pocket) {   // Soul: bolsillo exterior (con volante opcional en su borde)
        const px = x + 34, py = y + h * 0.55, pw = w - 54, ph = h * 0.36;
        s += shaded(rr(px, py, pw, ph, 6), F(C.second || f[0])) + `<rect x="${px}" y="${py}" width="${pw}" height="8" fill="#3a2418" opacity=".1"/>` + stitch(`M${px + 6} ${py + 5}H${px + pw - 6}`);
        s += `<rect x="${px + 22}" y="${py - 22}" width="${pw - 44}" height="34" rx="2" fill="#fffaf2" stroke="#d8ccb9" transform="rotate(-4 ${px + pw / 2} ${py})"/>`;
        if (C.ruffleOn) s += ruffleBand(px - 4, px + pw + 4, py - 2, 18, F(C.ruffle || f[0]));
      } else if (C.ruffleOn && !o.flap) {
        const pts = [];
        for (let j = y + 8; j <= y + h - 4; j += 16) pts.push([x + w + 2, j]);
        s = ruffleAround(pts, 10, F(C.ruffle || f[0])) + s;
      }
      if (o.bow) {   // cinta arriba: se abre por arriba
        const rb = C.ribbon || '#f0dfcf', bx = x + w / 2 + 8;
        s += `<path d="M${bx} ${y + 4}V${y - 8}" stroke="${rb}" stroke-width="7"/><path d="M${bx} ${y - 8}q-24 -18 -30 -2q10 10 30 2q24 -18 30 -2q-10 10 -30 2" fill="${rb}" stroke="#3a2418" stroke-opacity=".3"/><path d="M${bx} ${y - 8}l-14 30M${bx} ${y - 8}l14 30" stroke="${rb}" stroke-width="5" stroke-linecap="round"/>`;
      }
      if (o.compartments) {
        s += `<rect x="${x + w - 30}" y="${y - 6}" width="10" height="${h + 12}" rx="5" fill="#efe6d8" stroke="#bfae96"/>`;
        s += `<rect x="${x + w - 52}" y="${y - 16}" width="9" height="70" rx="4" fill="#6d7b8f"/><rect x="${x + w - 52}" y="${y - 20}" width="9" height="8" rx="3" fill="url(#gold)"/>`;
      }
      return { svg: s, emb, charm: { x: x + 40, y: y + h - 4 } };
    },

    /* Saquito con solapa (Bloom: volantes en la solapa · Dream: dos telas) */
    envelope(o, f) {
      const x = 104, y = 60, w = 192, h = 220, fh = 78;
      let s = `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 12), F(f[0]))}</g>`;
      s += stitch(rr(x + 8, y + 8, w - 16, h - 16, 8));
      const flapFill = F(C.second || (o.twoTone ? (f[1] || f[0]) : f[0]));
      if (o.ruffle) s += ruffleBand(x - 2, x + w + 2, y + fh - 8, 24, F(C.ruffle || C.second || f[0]));
      s += shaded(rr(x - 2, y - 4, w + 4, fh, 10), flapFill) + stitch(rr(x + 6, y + 4, w - 12, fh - 16, 6));
      [[x + w * 0.3, y + fh - 18], [x + w * 0.7, y + fh - 18]].forEach(([bx, by]) => (s += `<circle cx="${bx}" cy="${by}" r="7" fill="#9fb6c8" stroke="#6d8296"/><circle cx="${bx - 2}" cy="${by - 2}" r="2" fill="#fff" opacity=".6"/>`));
      return { svg: s, emb: { x: 200, y: y + h * 0.66, size: 34, maxW: w * 0.7 }, charm: { x: x + w - 10, y: y + fh } };
    },

    vest(o, f) {
      const d = 'M150 40Q170 70 200 92Q230 70 250 40L282 52Q292 96 286 128Q300 150 300 196V280Q300 290 290 290H212L200 278L188 290H110Q100 290 100 280V196Q100 150 114 128Q108 96 118 52Z';
      const bias = C.bias || '#2f4a3a', rb = C.ribbon || bias;
      let s = `<g filter="url(#soft-shadow)">${shaded(d, F(f[0]))}</g>`;
      s += `<path d="M200 92V278" stroke="${OUT}" stroke-width="1.6"/>`;
      // bies alrededor (cuello, sisas, bajo y delanteros)
      s += `<path d="${d}" fill="none" stroke="${bias}" stroke-width="7" stroke-linejoin="round"/><path d="M200 92V280" stroke="${bias}" stroke-width="6"/>`;
      s += `<path d="M114 132Q130 150 128 200M286 132Q270 150 272 200" fill="none" stroke="${bias}" stroke-width="6"/>`;
      s += `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1"/>`;
      // lazos para cerrar
      [150, 220].forEach((by) => {
        s += `<path d="M200 ${by}q-22 -16 -26 -2q8 8 26 2q22 -16 26 -2q-8 8 -26 2" fill="${rb}" stroke="#000" stroke-opacity=".25"/>`;
        s += `<path d="M200 ${by}l-10 34M200 ${by}l8 36" stroke="${rb}" stroke-width="4" stroke-linecap="round"/>`;
      });
      s += stitch('M124 236h46M230 236h46');
      return { svg: s, emb: { x: 160, y: 200, size: 26, maxW: 70 }, charm: { x: 150, y: 236 } };
    },

    /* Fajín: modelo Flor (forma suave con punta) o Pico (escote en pico) */
    sash(o, f) {
      const rb = C.ribbon || '#7a2433';
      const band = C.model === 'pico'
        ? 'M60 132L150 120L200 150L250 120L340 132V188L250 200L200 214L150 200L60 188Z'
        : 'M60 140Q130 132 175 118Q200 92 225 118Q270 132 340 140V186Q270 196 225 206Q200 222 175 206Q130 196 60 186Z';
      const inner = C.model === 'pico'
        ? 'M68 140L150 128L200 158L250 128L332 140M68 180L150 192L200 206L250 192L332 180'
        : 'M68 147Q132 140 178 126Q200 104 222 126Q268 140 332 147M68 179Q132 188 178 198Q200 212 222 198Q268 188 332 179';
      let s = '';
      [[60, -1], [340, 1]].forEach(([ex, dir]) => {
        s += `<path d="M${ex} 150q${dir * 40} 10 ${dir * 30} 70t${dir * 18} 66" fill="none" stroke="${rb}" stroke-width="6" stroke-linecap="round"/>`;
        s += `<path d="M${ex} 170q${dir * 28} 18 ${dir * 10} 64t${dir * 30} 52" fill="none" stroke="${rb}" stroke-width="6" stroke-linecap="round"/>`;
        s += `<path d="M${ex} 150q${dir * 40} 10 ${dir * 30} 70t${dir * 18} 66M${ex} 170q${dir * 28} 18 ${dir * 10} 64t${dir * 30} 52" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="1"/>`;
      });
      s += `<g filter="url(#soft-shadow)">${shaded(band, F(f[0]))}</g>` + stitch(inner);
      // remate de un extremo (tela lisa, como en la foto)
      s += shaded(C.model === 'pico' ? 'M286 128L340 132V188L286 194Z' : 'M290 136Q318 139 340 140V186Q318 189 290 192Z', F(C.second || f[0]));
      s += `<rect x="300" y="170" width="18" height="11" rx="1.5" fill="#fbf6ee" stroke="#cdbda5"/>`;
      return { svg: s, emb: { x: 140, y: 168, size: 20, maxW: 70 }, charm: { x: 200, y: 214 } };
    },

    clutch(o, f) {
      const x = 90, y = 104, w = 220, h = 150;
      let s = `<path d="M${x + 30} ${y + 4}Q200 ${y - 110} ${x + w - 30} ${y + 4}" fill="none" stroke="url(#gold)" stroke-width="4" stroke-dasharray="7 3"/>`;
      s += `<g filter="url(#soft-shadow)">${shaded(rr(x, y, w, h, 18), F(f[0]))}</g>` + stitch(rr(x + 8, y + 8, w - 16, h - 16, 12));
      const flap = `M${x} ${y + 16}Q${x} ${y} ${x + 16} ${y}H${x + w - 16}Q${x + w} ${y} ${x + w} ${y + 16}V${y + 40}Q200 ${y + 112} ${x} ${y + 40}Z`;
      s += shaded(flap, F(f[0])) + stitch(`M${x + 10} ${y + 40}Q200 ${y + 100} ${x + w - 10} ${y + 40}`);
      s += `<circle cx="200" cy="${y + 74}" r="8" fill="url(#gold)" stroke="#8b6f4e"/>`;
      return { svg: s, emb: { x: 200, y: y + h - 26, size: 26, maxW: w * 0.5 }, charm: { x: x + w - 20, y: y + 30 } };
    },

    cross(o, f) {
      const k = o.large ? 1 : 0.66;
      const cw = 72, ch = 256, aw = 214, ah = 72, ay = 92;
      const d = (inset) => {
        const i = inset;
        const L = 200 - cw / 2 + i, R = 200 + cw / 2 - i, T = 30 + i, B = 30 + ch - i;
        const AL = 200 - aw / 2 + i, AR = 200 + aw / 2 - i, AT = ay + i, AB = ay + ah - i;
        const r = 14;
        return `M${L + r} ${T}H${R - r}Q${R} ${T} ${R} ${T + r}V${AT}H${AR - r}Q${AR} ${AT} ${AR} ${AT + r}V${AB - r}Q${AR} ${AB} ${AR - r} ${AB}H${R}V${B - r}Q${R} ${B} ${R - r} ${B}H${L + r}Q${L} ${B} ${L} ${B - r}V${AB}H${AL + r}Q${AL} ${AB} ${AL} ${AB - r}V${AT + r}Q${AL} ${AT} ${AL + r} ${AT}H${L}V${T + r}Q${L} ${T} ${L + r} ${T}Z`;
      };
      let s = `<g transform="translate(${200 - 200 * k} ${160 - 160 * k}) scale(${k})">`;
      s += `<path d="M186 32Q200 -14 214 32" fill="none" stroke="${C.ribbon || '#f0dfcf'}" stroke-width="9"/><path d="M186 32Q200 -14 214 32" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1"/>`;
      s += `<g filter="url(#soft-shadow)">${shaded(d(0), F(f[0]), 'shade-r')}</g>` + stitch(d(9));
      s += `</g>`;
      return { svg: s, emb: { x: 200, y: 160 + (128 - 160) * k + 12 * k, size: 34 * k, maxW: aw * 0.66 * k }, charm: { x: 200, y: 160 + (30 + ch - 160) * k } };
    },

    ringpillow(o, f) {
      const x = 90, y = 52, w = 220, h = 220;
      const d = `M${x + 20} ${y}Q200 ${y + 14} ${x + w - 20} ${y}Q${x + w} ${y} ${x + w} ${y + 20}Q${x + w - 14} 162 ${x + w} ${y + h - 20}Q${x + w} ${y + h} ${x + w - 20} ${y + h}Q200 ${y + h - 14} ${x + 20} ${y + h}Q${x} ${y + h} ${x} ${y + h - 20}Q${x + 14} 162 ${x} ${y + 20}Q${x} ${y} ${x + 20} ${y}Z`;
      let s = ruffleAround(rectPerimeter(x + 4, y + 4, w - 8, h - 8, 20), 10, '#fbf7f0');
      s += `<g filter="url(#soft-shadow)">${shaded(d, F(f[0]), 'shade-r')}</g>`;
      s += `<path d="M200 ${y + 8}V${y + h - 8}" stroke="#f3e8da" stroke-width="7" opacity=".9"/>`;
      s += `<path d="M200 128q-34 -30 -40 -6q14 10 40 6q34 -30 40 -6q-14 10 -40 6" fill="#f6ebdf" stroke="#c9b39b"/><circle cx="200" cy="128" r="6" fill="#f0dfcf" stroke="#c9b39b"/>`;
      s += `<path d="M200 128l-22 44M200 128l20 46" stroke="#f0dfcf" stroke-width="5" stroke-linecap="round"/>`;
      s += `<circle cx="186" cy="146" r="13" fill="none" stroke="url(#gold)" stroke-width="5"/><circle cx="210" cy="148" r="11" fill="none" stroke="#dfe2e6" stroke-width="5"/>`;
      return { svg: s, emb: { x: 200, y: y + h - 32, size: 30, maxW: w * 0.6 }, charm: { x: x + w - 10, y: y + 10 } };
    },

    hoop(o, f) {
      let s = `<path d="M200 22q-24 -14 -14 6q6 4 14 -6q24 -14 14 6q-6 4 -14 -6" fill="#f3e5d6" stroke="#c9b39b"/>`;
      s += `<rect x="190" y="26" width="20" height="18" rx="4" fill="url(#wood)" stroke="#9a7349"/>`;
      s += `<g filter="url(#soft-shadow)"><circle cx="200" cy="170" r="124" fill="url(#wood)" stroke="#9a7349" stroke-width="2"/></g>`;
      s += `<circle cx="200" cy="170" r="113" fill="${F(f[0])}" stroke="#9a7349"/><circle cx="200" cy="170" r="113" fill="url(#shade-r)"/>`;
      s += `<path d="M120 216q20 -20 34 -4M268 118q-14 22 -30 10" fill="none" stroke="#9db18f" stroke-width="2"/>${flower(124, 222, 4, '#f2c1c3', '#f2c75c')}${flower(272, 114, 4, '#f2c1c3', '#f2c75c')}`;
      return { svg: s, emb: { x: 200, y: 182, size: 50, maxW: 190 }, charm: { x: 200, y: 296 } };
    },
  };

  /* ======================= CHARMS ======================= */
  const charmIcons = {
    heart: () => `<path d="M0 6C-10 -2 -8 -12 0 -6C8 -12 10 -2 0 6Z" transform="translate(0 6) scale(1.3)" fill="url(#gold)" stroke="#8b6f4e" stroke-width=".8"/>`,
    star: () => star(0, 8, 11, 'url(#gold)').replace('/>', ' stroke="#8b6f4e" stroke-width=".8"/>'),
    moon: () => `<path d="M4 -2A11 11 0 1 0 6 18A8.5 8.5 0 1 1 4 -2Z" fill="url(#gold)" stroke="#8b6f4e" stroke-width=".8"/>`,
    pearl: () => [0, 9, 18].map((y) => `<circle cx="0" cy="${y}" r="4.6" fill="#fbf8f2" stroke="#cfc4b4"/><circle cx="-1.4" cy="${y - 1.4}" r="1.3" fill="#fff"/>`).join(''),
    bow: () => `<path d="M0 4q-16 -14 -18 0q2 10 18 0q16 -14 18 0q-2 10 -18 0" fill="#f4dbe0" stroke="#c99aa3"/><circle cx="0" cy="4" r="3.6" fill="#ecc6ce" stroke="#c99aa3"/><path d="M0 6l-7 15M0 6l7 15" stroke="#ecc6ce" stroke-width="3.5" stroke-linecap="round"/>`,
    pompom: () => `<circle cx="0" cy="9" r="10" fill="#fbf6ee" stroke="#e1d6c6" stroke-dasharray="2 1.5"/>`,
    letter: (L) => `<circle cx="0" cy="9" r="10" fill="url(#gold)" stroke="#8b6f4e"/><text x="0" y="13.5" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-weight="700" font-size="13" fill="#5f4524">${L}</text>`,
    tag: () => `<rect x="-14" y="0" width="28" height="18" rx="2" fill="#fffaf2" stroke="#cdbda5"/><text x="0" y="8" text-anchor="middle" font-size="5" font-family="Quicksand,sans-serif" fill="#8a6b55">hecho con</text><text x="0" y="14" text-anchor="middle" font-size="5" font-family="Quicksand,sans-serif" fill="#8a6b55">amor ♥</text>`,
  };

  function renderCharms(anchor, list, letter) {
    if (!list.length) return '';
    let s = '';
    list.forEach((c, i) => {
      const dx = (i - (list.length - 1) / 2) * 30;
      const x = anchor.x + dx, y = anchor.y;
      const len = 16 + (i % 2) * 6;
      s += `<g class="charm" style="--d:${i * 0.15}s"><path d="M${anchor.x} ${y}Q${(anchor.x + x) / 2} ${y + len * 0.4} ${x} ${y + len}" stroke="${GOLD}" stroke-width="1.6" fill="none" stroke-dasharray="2 1.2"/><circle cx="${anchor.x}" cy="${y}" r="3.4" fill="none" stroke="${GOLD}" stroke-width="1.6"/><g transform="translate(${x} ${y + len})">${charmIcons[c.icon](letter || 'D')}</g></g>`;
    });
    return s;
  }

  /* ======================= BORDADO ======================= */
  function renderEmbroidery(emb, text, font, thread) {
    if (!text) return '';
    const size0 = emb.size * (font.scale || 1);
    const approx = text.length * size0 * 0.56;
    const size = approx > emb.maxW ? size0 * (emb.maxW / approx) : size0;
    const darker = shade(thread.hex, -0.35);
    const t = `x="${emb.x}" y="${emb.y + size * 0.35}" text-anchor="middle" font-family="${font.css.replace(/"/g, "'")}" font-size="${size.toFixed(1)}" font-weight="700"`;
    const safe = escapeXml(text);
    return `<g class="embroidery" filter="url(#thread)"${emb.rot ? ` transform="rotate(${emb.rot} ${emb.x} ${emb.y})"` : ''}><text ${t} fill="${thread.hex}">${safe}</text><text ${t} fill="none" stroke="${darker}" stroke-width=".7" stroke-dasharray="1.6 1.2" opacity=".85">${safe}</text></g>`;
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return `#${((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1)}`;
  }
  function escapeXml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ======================= FOTO DEL ARTÍCULO =======================
   * La foto real se «viste» con la tela elegida: dentro de la máscara (-m.png)
   * se pinta el estampado y se multiplica por el sombreado (-s.jpg) de la foto,
   * que conserva luces, pliegues y costuras. El bordado se dibuja encima con
   * aspecto de puntada a mano (relleno con hilos en diagonal, no de bordadora).
   * product.art = { src, w, h, mask, mask2, fab, emb, embAll, lines, charm }
   */
  function hasArt(product) { return !!(product && product.art); }
  function handEmbroidery(spot, text, font, thread) {
    if (!text) return '';
    const size0 = spot.size * (font.scale || 1);
    const approx = text.length * size0 * 0.56;
    const size = approx > spot.maxW ? size0 * (spot.maxW / approx) : size0;
    const darker = shade(thread.hex, -0.38), light = shade(thread.hex, 0.35);
    const t = `x="${spot.x}" y="${(spot.y + size * 0.35).toFixed(1)}" text-anchor="middle" font-family="${font.css.replace(/"/g, "'")}" font-size="${size.toFixed(1)}" font-weight="700"`;
    const safe = escapeXml(text);
    const sw = Math.max(0.6, size / 34);
    return `<g class="embroidery" transform="rotate(${spot.rot || 0} ${spot.x} ${spot.y})" filter="url(#thread)">
      <text ${t} fill="${thread.hex}" stroke="${darker}" stroke-width="${(sw * 0.9).toFixed(2)}" stroke-linejoin="round">${safe}</text>
      <text ${t} fill="url(#satin)" opacity=".55">${safe}</text>
      <text ${t} fill="none" stroke="${light}" stroke-width="${(sw * 0.6).toFixed(2)}" stroke-dasharray="${(sw * 3).toFixed(1)} ${(sw * 2.2).toFixed(1)}" opacity=".7">${safe}</text></g>`;
  }
  function photo(product, cfg = {}, opts = {}) {
    const a = product.art, data = window.DETALLARTE_DATA;
    const id = `ph-${++uid}`;
    const base = a.src.replace(/\.jpg$/, '');
    let s = `<image href="${escapeXml(a.src)}" width="${a.w}" height="${a.h}"/>`;
    const fab = cfg.fabrics || [];
    const k = a.fab || (a.w / 400) * 0.62;
    /* Caras de la pieza (opcional): el estampado sigue la orientación de cada cara.
     * face = { clip: [[x,y],…] (sin clip = toda la foto), m: [a,b,c,d] (matriz del estampado) } */
    const faces = a.faces || [{ m: [1, 0, 0, 1] }];
    const D = Math.max(a.w, a.h) * 2;
    const fill = (f, n) => faces.map((fc, i) => {
      const [ma, mb, mc, md] = fc.m || [1, 0, 0, 1];
      const o = fc.o || [0, 0];
      const clip = fc.clip ? `<clipPath id="${id}${n}c${i}"><polygon points="${fc.clip.map((p) => p.join(',')).join(' ')}"/></clipPath>` : '';
      return `${clip}<g ${clip ? `clip-path="url(#${id}${n}c${i})"` : ''}><g transform="translate(${o[0]} ${o[1]}) matrix(${ma} ${mb} ${mc} ${md} 0 0) scale(${k.toFixed(3)})"><rect x="${(-D / k).toFixed(0)}" y="${(-D / k).toFixed(0)}" width="${(2 * D / k).toFixed(0)}" height="${(2 * D / k).toFixed(0)}" fill="url(#fab-${f})"/></g></g>`;
    }).join('');
    const layer = (maskSrc, f, n) => `<mask id="${id}${n}" maskUnits="userSpaceOnUse" x="0" y="0" width="${a.w}" height="${a.h}"><image href="${escapeXml(maskSrc)}" width="${a.w}" height="${a.h}"/></mask>
      <g mask="url(#${id}${n})">${fill(f, n)}</g>`;
    /* cada zona con su tela (null = aún sin elegir: se ve la foto original) */
    const f1 = fab.length > 1 ? fab[1] : fab[0], f2 = fab.length > 2 ? fab[2] : f1;
    let painted = false;
    if (a.mask && fab[0]) { s += layer(`${base}-m.png`, fab[0], 'a'); painted = true; }
    if (a.mask && a.mask2 && f1) { s += layer(`${base}-m2.png`, f1, 'b'); painted = true; }
    if (a.mask && a.mask3 && f2) { s += layer(`${base}-m3.png`, f2, 'c'); painted = true; }
    /* Colores lisos (toalla, bies, cinta, cremallera) sobre su zona de la foto */
    const tints = cfg.tints || {};
    const tinted = (a.tints || []).filter((k2) => tints[k2]);
    tinted.forEach((k2) => {
      s += `<mask id="${id}t${k2}" maskUnits="userSpaceOnUse" x="0" y="0" width="${a.w}" height="${a.h}"><image href="${escapeXml(base)}-t-${k2}.png" width="${a.w}" height="${a.h}"/></mask><rect width="${a.w}" height="${a.h}" fill="${tints[k2]}" mask="url(#${id}t${k2})"/>`;
    });
    if (painted || tinted.length) {
      s += `<image href="${escapeXml(base)}-s.jpg" width="${a.w}" height="${a.h}" style="mix-blend-mode:multiply"/>`;
    }
    const e = cfg.embroidery;
    if (e && e.text) {
      const font = data.embroideryFonts.find((x) => x.id === e.font) || data.embroideryFonts[0];
      const threads = (e.threads && e.threads.length ? e.threads : [e.thread]).map((tid) => data.threadColors.find((x) => x.id === tid) || data.threadColors[0]);
      if (a.lines) {
        const lines = e.text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
        a.lines.forEach((spot, i) => {
          const txt = i === a.lines.length - 1 ? lines.slice(i).join(' · ') : lines[i];
          if (txt) s += handEmbroidery(spot, txt, i === 0 ? font : (data.embroideryFonts.find((x) => x.id === 'serif') || font), threads[i % threads.length]);
        });
      } else {
        (a.embAll || [a.emb]).forEach((spot, i) => { if (spot) s += handEmbroidery(spot, e.text, font, threads[i % threads.length]); });
      }
    }
    if (cfg.charms && cfg.charms.length) {
      const c = a.charm || { x: a.w * 0.72, y: a.h * 0.3 };
      const sc = a.w / 400 * 1.1;
      s += `<g transform="translate(${c.x} ${c.y}) scale(${sc.toFixed(3)}) translate(${-c.x} ${-c.y})">${renderCharms(c, cfg.charms, (e && e.text ? e.text.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '')[0] : '') || 'D')}</g>`;
    }
    const fit = opts.fit || 'xMidYMid slice';
    return `<svg viewBox="0 0 ${a.w} ${a.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(opts.label || product.name)}" preserveAspectRatio="${fit}" style="isolation:isolate">${s}</svg>`;
  }

  /* ======================= API ======================= */
  /**
   * product: objeto del catálogo
   * cfg: { fabrics:[id,id], embroidery:{text,font,thread}, charms:[charmObj], photo?:url }
   */
  /** Dibujo del producto (sin el <svg> exterior), con bordado y charms. */
  function renderBody(product, cfg = {}) {
    const data = window.DETALLARTE_DATA;
    const all = (data.fabrics || []).map((x) => x.id);
    const fab0 = (cfg.fabrics || []).filter(Boolean);
    const fab = fab0.length ? cfg.fabrics.map((x) => x || fab0[0]) : [all[0] || 'vichy-rosa'];
    const slots = cfg.slots || [];
    const bySlot = (...ids) => { for (const id of ids) { const i = slots.indexOf(id); if (i >= 0 && fab[i]) return fab[i]; } return null; };
    const tints = cfg.tints || {};
    C = {
      inner: bySlot('interior'), second: bySlot('bolsillo', 'solapa', 'segunda'), ruffle: bySlot('volante'), hood: bySlot('capucha'),
      ruffleOn: !!cfg.ruffleOn, handles: tints.handles, towel: tints.towel, bias: tints.bias, ribbon: tints.ribbon, zip: tints.zip, puller: cfg.puller, model: cfg.model,
    };
    const out = shapes[product.shape.type](product.shape, fab);
    C = {};
    const photo = product.photos && product.photos[fab[0]];
    let body = photo ? `<image href="${escapeXml(photo)}" x="0" y="0" width="400" height="320" preserveAspectRatio="xMidYMid slice"/>` : out.svg;
    const e = cfg.embroidery;
    if (e && e.text) {
      const font = data.embroideryFonts.find((x) => x.id === e.font) || data.embroideryFonts[0];
      const thread = data.threadColors.find((x) => x.id === e.thread) || data.threadColors[0];
      body += renderEmbroidery(out.emb, e.text, font, thread);
    }
    if (cfg.charms && cfg.charms.length) body += renderCharms(out.charm, cfg.charms, (e && e.text ? e.text.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '')[0] : '') || 'D');
    return body;
  }

  function render(product, cfg = {}) {
    return `<svg viewBox="0 0 400 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(product.name)}">${renderBody(product, cfg)}</svg>`;
  }

  /* ======================= BODEGONES (imágenes provisionales) =======================
   * Composición tipo fotografía: fondo de lino, luz de ventana y objetos de taller.
   * Se sustituyen por fotos reales en cuanto existan (ver README).
   */
  const SCENE_BG = ['#ece3d6', '#efe7dd', '#e8dfd2', '#f1e9e0', '#e6ddcf'];
  const THREADS = ['#c98f86', '#9db497', '#c9a25c', '#8fa7c4', '#d8b4b8'];
  function hash(str) { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  function rng(seed) { let x = hash(seed) || 1; return () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296; }

  const props = {
    spool(c) {
      let s = `<ellipse cx="0" cy="36" rx="30" ry="6" fill="#3a2418" opacity=".12"/>`;
      s += `<rect x="-25" y="-34" width="50" height="9" rx="3" fill="#dcc09a" stroke="#a9845a"/><rect x="-25" y="25" width="50" height="9" rx="3" fill="#d2b48c" stroke="#a9845a"/>`;
      s += `<rect x="-18" y="-25" width="36" height="50" fill="${c}"/>`;
      for (let y = -22; y < 25; y += 4) s += `<path d="M-18 ${y}h36" stroke="#000" stroke-opacity=".09"/>`;
      s += `<rect x="-18" y="-25" width="12" height="50" fill="#fff" opacity=".18"/>`;
      s += `<path d="M18 4c26 4 40 30 74 22" fill="none" stroke="${c}" stroke-width="1.4"/>`;
      return s;
    },
    scissors() {
      const g = '#c9a25c';
      return `<g stroke="${g}" stroke-linecap="round" fill="none"><circle cx="-11" cy="0" r="10" stroke-width="3.5"/><circle cx="11" cy="0" r="10" stroke-width="3.5"/>
        <path d="M-5 9 3 78M5 9-3 78" stroke-width="4.5"/></g><circle cx="0" cy="22" r="2.6" fill="#8b6f4e"/>
        <path d="M-5 9 3 78" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>`;
    },
    sprig() {
      let s = `<path d="M0 0C10 -40 6 -80 22 -120M8 -50c-14 -10 -20 -24 -22 -40M14 -86c10 -6 16 -16 18 -30" fill="none" stroke="#8d8a66" stroke-width="1.6"/>`;
      [[22, -122], [-14, -92], [32, -118], [18, -104], [-8, -78], [28, -96]].forEach(([x, y], i) => {
        s += `<ellipse cx="${x}" cy="${y}" rx="4" ry="6.5" fill="${i % 2 ? '#c7a3b6' : '#b28aa4'}" transform="rotate(${i * 25 - 30} ${x} ${y})"/>`;
      });
      [[4, -30, -40], [12, -62, 35], [2, -100, -30]].forEach(([x, y, r]) => (s += `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="9" fill="#a5a983" transform="rotate(${r} ${x} ${y})"/>`));
      return s;
    },
    pins() {
      return [-14, 0, 14].map((x, i) => `<path d="M${x} 0l${6 - i * 6} 46" stroke="#a7a9ad" stroke-width="1.6"/><circle cx="${x}" cy="0" r="5" fill="${['#f4efe7', '#d9b3a8', '#f4efe7'][i]}" stroke="#bfb4a6"/><circle cx="${x - 1.6}" cy="-1.6" r="1.4" fill="#fff"/>`).join('');
    },
    tape() {
      const d = 'M0 0C60 -30 140 30 230 0S360 -20 420 10';
      return `<path d="${d}" fill="none" stroke="#f1e3c4" stroke-width="18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9b38a" stroke-width="18" stroke-opacity=".25" stroke-dasharray="1 7"/><path d="${d}" fill="none" stroke="#8b6f4e" stroke-width="7" stroke-dasharray="1 4" stroke-opacity=".45"/>`;
    },
    buttons() {
      return [[0, 0, 13, '#f3ece2'], [30, 10, 10, '#d9b3a8'], [12, 30, 8, '#c8d3c0']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#b9ab98"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="#000" stroke-opacity=".08"/>${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${x + a * r * .25}" cy="${y + b * r * .25}" r="${r * .1}" fill="#8b7a66"/>`).join('')}`).join('');
    },
    hoop() {
      return `<circle cx="0" cy="0" r="62" fill="none" stroke="url(#wood)" stroke-width="9"/><circle cx="0" cy="0" r="62" fill="none" stroke="#9a7349" stroke-width="1"/><rect x="-7" y="-76" width="14" height="14" rx="3" fill="url(#wood)" stroke="#9a7349"/>`;
    },
  };
  /** Retal de tela con borde de tijera dentada. */
  function pinkedSwatch(fabricId, w, h) {
    const t = 7;
    let d = `M0 0`;
    for (let x = 0; x < w; x += t * 2) d += `L${x + t} ${-t * .8}L${Math.min(x + t * 2, w)} 0`;
    for (let y = 0; y < h; y += t * 2) d += `L${w + t * .8} ${y + t}L${w} ${Math.min(y + t * 2, h)}`;
    for (let x = w; x > 0; x -= t * 2) d += `L${x - t} ${h + t * .8}L${Math.max(x - t * 2, 0)} ${h}`;
    for (let y = h; y > 0; y -= t * 2) d += `L${-t * .8} ${y - t}L0 ${Math.max(y - t * 2, 0)}`;
    d += 'Z';
    return `<path d="${d}" fill="#3a2418" opacity=".12" transform="translate(4 6)"/><path d="${d}" fill="${F(fabricId)}"/><path d="${d}" fill="url(#shade-v)"/>`;
  }

  /**
   * items: [{ product, cfg, x, y, w, rot }] en coordenadas de la escena.
   * opts: { w, h, seed, props: ['spool', ...] | number, swatch: fabricId, light: true }
   */
  /* Tonos de fondo de estudio (pared → suelo) */
  const STUDIO = {
    ivory: ['#f4f0ea', '#ece6de', '#e1d9ce'],
    stone: ['#ebe8e3', '#e0dcd5', '#d3cdc4'],
    blush: ['#f3e9e4', '#eadcd5', '#dfcdc4'],
    sage: ['#e8ebe3', '#dde2d6', '#cfd5c6'],
    sand: ['#f2ece4', '#eae2d7', '#ddd2c4'],
  };
  /** Fotografía de estudio: fondo continuo, luz cenital suave, sin atrezo. */
  function studio(items, opts) {
    const W = opts.w || 400, H = opts.h || 500;
    const [top, mid, bot] = STUDIO[opts.tone] || STUDIO.ivory;
    const g = `st-${++uid}`;
    let s = `<defs><linearGradient id="${g}a" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="${top}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
      <radialGradient id="${g}b" gradientUnits="userSpaceOnUse" cx="${W / 2}" cy="${H * .38}" r="${Math.max(W, H) * .62}"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${g}c" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a1d15" stop-opacity=".22"/><stop offset="1" stop-color="#2a1d15" stop-opacity="0"/></radialGradient></defs>
      <rect x="${-10 * W}" y="${-10 * H}" width="${21 * W}" height="${21 * H}" fill="url(#${g}a)"/><rect x="${-10 * W}" y="${-10 * H}" width="${21 * W}" height="${21 * H}" fill="url(#${g}b)"/>`;
    items.forEach((it) => {
      const w = it.w || W * .7, h = w * .8;
      const x = (it.x ?? W / 2) - w / 2, y = (it.y ?? H / 2) - h / 2;
      s += `<ellipse cx="${x + w / 2}" cy="${y + h * .9}" rx="${w * .42}" ry="${w * .06}" fill="url(#${g}c)"/>`;
      s += `<g transform="rotate(${it.rot || 0} ${x + w / 2} ${y + h / 2})"><svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 0 400 320" overflow="visible">${renderBody(it.product, it.cfg || {})}</svg></g>`;
    });
    const label = escapeXml(opts.label || items.map((i) => i.product.name).join(', '));
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="${opts.fit || 'xMidYMid slice'}">${s}</svg>`;
  }

  function scene(items, opts = {}) {
    if (opts.studio) return studio(items, opts);
    const W = opts.w || 400, H = opts.h || 500;
    const r = rng(opts.seed || items.map((i) => i.product.id).join());
    const bg = opts.bg || SCENE_BG[Math.floor(r() * SCENE_BG.length)];
    let s = `<rect width="${W}" height="${H}" fill="${bg}"/><rect width="${W}" height="${H}" fill="url(#sc-linen)"/>`;
    // sombras de persiana (luz de ventana)
    s += `<g opacity=".07" filter="url(#sc-blur)" fill="#3a2418">${[0, 1, 2].map((i) => `<rect x="${W * (.15 + i * .22)}" y="-40" width="${W * .08}" height="${H * 1.4}" transform="skewX(-28)"/>`).join('')}</g>`;
    // retal de la tela debajo del producto
    if (opts.swatch) {
      const sw = Math.min(W, H) * .42;
      s += `<g transform="translate(${W * (r() > .5 ? .56 : .08)} ${H * .58}) rotate(${-14 + r() * 10})">${pinkedSwatch(opts.swatch, sw, sw * .7)}</g>`;
    }
    // objetos de taller
    const names = Array.isArray(opts.props) ? opts.props : ['spool', 'scissors', 'sprig', 'pins', 'buttons', 'tape'].sort(() => r() - .5).slice(0, opts.props ?? 3);
    const spots = [[.12, .14, 1], [.86, .2, 1], [.1, .86, 1], [.88, .84, 1], [.5, .06, 1]].sort(() => r() - .5);
    names.forEach((n, i) => {
      const [px, py] = spots[i % spots.length];
      const k = Math.min(W, H) / 420 * (n === 'tape' ? .9 : 1.35);
      const x = n === 'tape' ? -20 : W * px, y = n === 'tape' ? H * (py > .5 ? .93 : .1) : H * py;
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r() * 70 - 35).toFixed(1)}) scale(${k.toFixed(3)})">${props[n](THREADS[Math.floor(r() * THREADS.length)])}</g>`;
    });
    // productos
    items.forEach((it) => {
      const w = it.w || W * .8, h = w * .8;
      const x = (it.x ?? W / 2) - w / 2, y = (it.y ?? H / 2) - h / 2;
      s += `<g transform="rotate(${it.rot || 0} ${x + w / 2} ${y + h / 2})"><svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 0 400 320" overflow="visible">${renderBody(it.product, it.cfg || {})}</svg></g>`;
    });
    // luz
    s += `<rect width="${W}" height="${H}" fill="url(#sc-light)"/><rect width="${W}" height="${H}" fill="url(#sc-vignette)"/>`;
    const label = escapeXml(opts.label || items.map((i) => i.product.name).join(', '));
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
  }

  /** Sello circular con texto (p. ej. «Edición limitada»). */
  function stamp(text, id) {
    const pid = `stamp-${id || ++uid}`;
    return `<svg viewBox="0 0 160 160" aria-hidden="true" class="stamp-svg"><defs><path id="${pid}" d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0"/></defs>
      <circle cx="80" cy="80" r="76" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="80" cy="80" r="44" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/>
      <text class="stamp-text" font-size="13" letter-spacing="3.2" fill="currentColor"><textPath href="#${pid}">${escapeXml(text)}</textPath></text>
      <g transform="translate(80 80) scale(1.25)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="-7" cy="-8" r="5"/><circle cx="-7" cy="8" r="5"/><path d="M-3-5 12 7M-3 5 12-7"/></g></svg>`;
  }

  const tileOf = (id) => allFabrics().find((f) => f.id === id && f.tile);
  function swatch(fabricId) {
    const tf = tileOf(fabricId);
    if (tf) return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="swc-${fabricId}"><circle cx="20" cy="20" r="19"/></clipPath></defs><image href="${escapeXml(tf.tile)}" x="-10" y="-10" width="60" height="60" clip-path="url(#swc-${fabricId})" preserveAspectRatio="xMidYMid slice"/><circle cx="20" cy="20" r="19" fill="url(#shade-r)" opacity=".6"/></svg>`;
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${F(fabricId)}"/><circle cx="20" cy="20" r="19" fill="url(#shade-r)"/></svg>`;
  }
  /** Muestra de tela rectangular (para el muestrario). */
  function fabricCard(fabricId) {
    const tf = tileOf(fabricId);
    if (tf) return `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${escapeXml(tf.tile)}" width="120" height="120" y="-15" preserveAspectRatio="xMidYMid slice"/></svg>`;
    return `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="90" fill="${F(fabricId)}"/><rect width="120" height="90" fill="url(#shade-v)"/></svg>`;
  }

  window.DetallarteArt = { injectDefs, render, renderBody, scene, stamp, swatch, fabricCard, escapeXml, photo, hasArt };
})();
