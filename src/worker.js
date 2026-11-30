/**
 * Detallarte HANDMADE — Servidor (Cloudflare Worker)
 * ------------------------------------------------------------
 * Sirve la web estática (carpeta public/) y una pequeña API:
 *
 *   POST /api/cliente  { email, telefono }            → { first, club, referral }
 *        ¿Es su primera compra? ¿Es del Club? ¿Tiene un descuento por invitar
 *        a una amiga pendiente? (sin guardar nada)
 *   POST /api/pedido   { ref, email, telefono, total, invita? }
 *        → { first, club, referral, previous, referred }
 *        Registra el encargo y devuelve sus ventajas (calculadas con los
 *        encargos ANTERIORES). Repetir la misma referencia no cuenta dos veces.
 *        invita = email o teléfono de quien la invitó: si es su primera compra
 *        y quien invita ya es clienta, a esa clienta le queda un descuento
 *        para su siguiente encargo (referred = true).
 *   POST /api/visita   { id }                         → registra una visita a una ficha
 *   GET  /api/top                                     → { id } artículo más visitado
 *
 * Reglas del Club Detallarte:
 *   - Primera compra (no hay encargos anteriores con ese email o teléfono): 15 %.
 *   - Club: si alguno de sus encargos anteriores llegó a CLUB_MIN €, en los
 *     siguientes encargos el descuento de pack es del 10 % en vez del 5 %.
 *   - Invitar a una amiga: 5 % en el siguiente encargo de quien invita
 *     (uno por cada amiga que hace su primera compra).
 *
 * Privacidad: no se guardan el email ni el teléfono, solo una huella (SHA-256)
 * que permite reconocer a la clienta sin poder leer sus datos.
 * Los datos viven en un Durable Object (SQLite) que Cloudflare crea solo al
 * publicar; no hay que configurar nada en el panel.
 */
const CLUB_MIN = 50;
const PEPPER = 'detallarte-handmade·club';

export class Store {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS orders (ref TEXT PRIMARY KEY, ehash TEXT, phash TEXT, total REAL, created INTEGER, first INTEGER, club INTEGER);
      CREATE INDEX IF NOT EXISTS orders_e ON orders(ehash);
      CREATE INDEX IF NOT EXISTS orders_p ON orders(phash);
      CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS referrals (from_ref TEXT PRIMARY KEY, ehash TEXT, phash TEXT, used_ref TEXT);`);
  }

  previous(ehash, phash, exceptRef = '') {
    return this.sql.exec(
      `SELECT ref, total, created FROM orders WHERE ref <> ? AND ((? <> '' AND ehash = ?) OR (? <> '' AND phash = ?)) ORDER BY created`,
      exceptRef, ehash, ehash, phash, phash,
    ).toArray();
  }

  status(list) {
    return { first: list.length === 0, club: list.some((o) => o.total >= CLUB_MIN) };
  }

  /** Descuento pendiente por haber invitado a una amiga (el más antiguo sin usar). */
  credit(ehash, phash) {
    return this.sql.exec(
      `SELECT from_ref FROM referrals WHERE used_ref IS NULL AND ((? <> '' AND ehash = ?) OR (? <> '' AND phash = ?)) LIMIT 1`,
      ehash, ehash, phash, phash,
    ).toArray()[0];
  }

  async fetch(request) {
    const url = new URL(request.url);
    const body = request.method === 'POST' ? await request.json() : {};
    if (url.pathname === '/cliente') {
      return json({ ...this.status(this.previous(body.ehash, body.phash)), referral: !!this.credit(body.ehash, body.phash) });
    }
    if (url.pathname === '/pedido') {
      const same = this.sql.exec('SELECT first, club FROM orders WHERE ref = ?', body.ref).toArray()[0];
      const prev = this.previous(body.ehash, body.phash, body.ref);
      if (same) {
        const used = this.sql.exec('SELECT 1 FROM referrals WHERE used_ref = ?', body.ref).toArray().length > 0;
        const gave = this.sql.exec('SELECT 1 FROM referrals WHERE from_ref = ?', body.ref).toArray().length > 0;
        return json({ first: !!same.first, club: !!same.club, referral: used, referred: gave, previous: prev.map((o) => o.ref) });
      }
      const st = this.status(prev);
      this.sql.exec('INSERT INTO orders (ref, ehash, phash, total, created, first, club) VALUES (?, ?, ?, ?, ?, ?, ?)',
        body.ref, body.ehash, body.phash, body.total, Date.now(), st.first ? 1 : 0, st.club ? 1 : 0);
      // descuento por invitar a una amiga: se gasta en este encargo
      const cr = this.credit(body.ehash, body.phash);
      if (cr) this.sql.exec('UPDATE referrals SET used_ref = ? WHERE from_ref = ?', body.ref, cr.from_ref);
      // si la ha invitado una clienta (y es su primera compra), esa clienta gana el descuento
      let referred = false;
      const inv = body.invita;
      const self = (inv && ((inv.ehash && inv.ehash === body.ehash) || (inv.phash && inv.phash === body.phash)));
      if (st.first && inv && !self && this.previous(inv.ehash, inv.phash).length) {
        this.sql.exec('INSERT OR IGNORE INTO referrals (from_ref, ehash, phash, used_ref) VALUES (?, ?, ?, NULL)', body.ref, inv.ehash, inv.phash);
        referred = true;
      }
      return json({ ...st, referral: !!cr, referred, previous: prev.map((o) => o.ref) });
    }
    if (url.pathname === '/visita') {
      this.sql.exec('INSERT INTO visits (id, n) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET n = n + 1', body.id);
      return json({ ok: true });
    }
    if (url.pathname === '/top') {
      const row = this.sql.exec('SELECT id FROM visits ORDER BY n DESC LIMIT 1').toArray()[0];
      return json({ id: row ? row.id : null });
    }
    return json({ error: 'not found' }, 404);
  }
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
}
async function hash(value) {
  if (!value) return '';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(PEPPER + '|' + value));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const normEmail = (e) => String(e || '').trim().toLowerCase().slice(0, 200);
const normPhone = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : ''; };
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function api(request, env, path) {
  if (!['GET', 'POST'].includes(request.method)) return json({ error: 'method' }, 405);
  // solo peticiones de la propia web
  const origin = request.headers.get('origin');
  if (request.method === 'POST' && origin && new URL(origin).host !== new URL(request.url).host) return json({ error: 'origin' }, 403);
  const store = env.STORE.get(env.STORE.idFromName('detallarte'));
  const call = (p, data) => store.fetch(`https://store${p}`, data ? { method: 'POST', body: JSON.stringify(data) } : undefined);

  if (path === '/api/top' && request.method === 'GET') {
    const r = await call('/top');
    return json(await r.json(), 200, { 'cache-control': 'public, max-age=300' });
  }
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'json' }, 400); }

  if (path === '/api/visita') {
    const id = String(body.id || '');
    if (!/^[a-z0-9-]{2,40}$/.test(id)) return json({ error: 'id' }, 400);
    await call('/visita', { id });
    return json({ ok: true });
  }
  const email = normEmail(body.email), phone = normPhone(body.telefono);
  if (!isEmail(email) && !phone) return json({ error: 'datos' }, 400);
  const ids = { ehash: isEmail(email) ? await hash('e:' + email) : '', phash: phone ? await hash('t:' + phone) : '' };
  if (path === '/api/cliente') return json(await (await call('/cliente', ids)).json());
  if (path === '/api/pedido') {
    const ref = String(body.ref || '');
    const total = Number(body.total);
    if (!/^DH-\d{8}-[A-Z0-9]{4}$/.test(ref) || !Number.isFinite(total) || total < 0 || total > 100000) return json({ error: 'pedido' }, 400);
    // quien la invita: email o teléfono
    let invita = null;
    const raw = String(body.invita || '').trim();
    if (raw) {
      const ie = normEmail(raw), ip = normPhone(raw);
      if (isEmail(ie)) invita = { ehash: await hash('e:' + ie), phash: '' };
      else if (ip) invita = { ehash: '', phash: await hash('t:' + ip) };
    }
    return json(await (await call('/pedido', { ...ids, ref, total, invita })).json());
  }
  return json({ error: 'not found' }, 404);
}

/* ---------- Panel de administración (Worker detallarte-back) ----------
 * El panel vive en otro Worker y se conecta aquí con un «service binding» (BACK),
 * así queda en el mismo dominio: tudominio.com/admin.
 * Además, el catálogo, la configuración y los textos (js/config.js, js/data.js,
 * js/i18n.js) se sirven desde el panel; si no responde, se usan los archivos
 * de public/js como copia de seguridad. */
const BACK_PATHS = /^\/(admin(\/.*)?|uploads\/.*|api\/(encargos|mensajes|content))$/;
const DATA_FILES = /^\/js\/(config|data|i18n)\.js$/;

async function fromBack(request, env, url) {
  if (!env.BACK) return null;
  if (BACK_PATHS.test(url.pathname)) return env.BACK.fetch(request);
  if (DATA_FILES.test(url.pathname) && request.method === 'GET') {
    try {
      const r = await env.BACK.fetch(new Request(url.origin + url.pathname, { headers: { accept: 'application/javascript' } }));
      if (r.ok) {
        const res = new Response(r.body, r);
        res.headers.set('cache-control', 'no-cache');
        return res;
      }
    } catch (e) { /* se usa el archivo de public/js */ }
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const back = await fromBack(request, env, url);
    if (back) return back;
    if (url.pathname.startsWith('/api/')) {
      try { return await api(request, env, url.pathname); } catch (e) { return json({ error: 'server' }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
};
