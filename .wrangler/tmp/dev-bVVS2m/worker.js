var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var CLUB_MIN = 50;
var PEPPER = "detallarte-handmade\xB7club";
var Store = class {
  static {
    __name(this, "Store");
  }
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS orders (ref TEXT PRIMARY KEY, ehash TEXT, phash TEXT, total REAL, created INTEGER, first INTEGER, club INTEGER);
      CREATE INDEX IF NOT EXISTS orders_e ON orders(ehash);
      CREATE INDEX IF NOT EXISTS orders_p ON orders(phash);
      CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);`);
  }
  previous(ehash, phash, exceptRef = "") {
    return this.sql.exec(
      `SELECT ref, total, created FROM orders WHERE ref <> ? AND ((? <> '' AND ehash = ?) OR (? <> '' AND phash = ?)) ORDER BY created`,
      exceptRef,
      ehash,
      ehash,
      phash,
      phash
    ).toArray();
  }
  status(list) {
    return { first: list.length === 0, club: list.some((o) => o.total >= CLUB_MIN) };
  }
  async fetch(request) {
    const url = new URL(request.url);
    const body = request.method === "POST" ? await request.json() : {};
    if (url.pathname === "/cliente") {
      return json(this.status(this.previous(body.ehash, body.phash)));
    }
    if (url.pathname === "/pedido") {
      const same = this.sql.exec("SELECT first, club FROM orders WHERE ref = ?", body.ref).toArray()[0];
      const prev = this.previous(body.ehash, body.phash, body.ref);
      if (same) return json({ first: !!same.first, club: !!same.club, previous: prev.map((o) => o.ref) });
      const st = this.status(prev);
      this.sql.exec(
        "INSERT INTO orders (ref, ehash, phash, total, created, first, club) VALUES (?, ?, ?, ?, ?, ?, ?)",
        body.ref,
        body.ehash,
        body.phash,
        body.total,
        Date.now(),
        st.first ? 1 : 0,
        st.club ? 1 : 0
      );
      return json({ ...st, previous: prev.map((o) => o.ref) });
    }
    if (url.pathname === "/visita") {
      this.sql.exec("INSERT INTO visits (id, n) VALUES (?, 1) ON CONFLICT(id) DO UPDATE SET n = n + 1", body.id);
      return json({ ok: true });
    }
    if (url.pathname === "/top") {
      const row = this.sql.exec("SELECT id FROM visits ORDER BY n DESC LIMIT 1").toArray()[0];
      return json({ id: row ? row.id : null });
    }
    return json({ error: "not found" }, 404);
  }
};
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
}
__name(json, "json");
async function hash(value) {
  if (!value) return "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(PEPPER + "|" + value));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hash, "hash");
var normEmail = /* @__PURE__ */ __name((e) => String(e || "").trim().toLowerCase().slice(0, 200), "normEmail");
var normPhone = /* @__PURE__ */ __name((p) => {
  const d = String(p || "").replace(/\D/g, "");
  return d.length >= 9 ? d.slice(-9) : "";
}, "normPhone");
var isEmail = /* @__PURE__ */ __name((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e), "isEmail");
async function api(request, env, path) {
  if (!["GET", "POST"].includes(request.method)) return json({ error: "method" }, 405);
  const origin = request.headers.get("origin");
  if (request.method === "POST" && origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "origin" }, 403);
  const store = env.STORE.get(env.STORE.idFromName("detallarte"));
  const call = /* @__PURE__ */ __name((p, data) => store.fetch(`https://store${p}`, data ? { method: "POST", body: JSON.stringify(data) } : void 0), "call");
  if (path === "/api/top" && request.method === "GET") {
    const r = await call("/top");
    return json(await r.json(), 200, { "cache-control": "public, max-age=300" });
  }
  if (request.method !== "POST") return json({ error: "method" }, 405);
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: "json" }, 400);
  }
  if (path === "/api/visita") {
    const id = String(body.id || "");
    if (!/^[a-z0-9-]{2,40}$/.test(id)) return json({ error: "id" }, 400);
    await call("/visita", { id });
    return json({ ok: true });
  }
  const email = normEmail(body.email), phone = normPhone(body.telefono);
  if (!isEmail(email) && !phone) return json({ error: "datos" }, 400);
  const ids = { ehash: isEmail(email) ? await hash("e:" + email) : "", phash: phone ? await hash("t:" + phone) : "" };
  if (path === "/api/cliente") return json(await (await call("/cliente", ids)).json());
  if (path === "/api/pedido") {
    const ref = String(body.ref || "");
    const total = Number(body.total);
    if (!/^DH-\d{8}-[A-Z0-9]{4}$/.test(ref) || !Number.isFinite(total) || total < 0 || total > 1e5) return json({ error: "pedido" }, 400);
    return json(await (await call("/pedido", { ...ids, ref, total })).json());
  }
  return json({ error: "not found" }, 404);
}
__name(api, "api");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await api(request, env, url.pathname);
      } catch (e) {
        return json({ error: "server" }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};

// ../../../tmp/claude-0/-home-user-detallarte/bf07bd24-2556-5a3e-b9db-a7aff015e791/scratchpad/wr2/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../tmp/claude-0/-home-user-detallarte/bf07bd24-2556-5a3e-b9db-a7aff015e791/scratchpad/wr2/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-ZFn7qd/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../tmp/claude-0/-home-user-detallarte/bf07bd24-2556-5a3e-b9db-a7aff015e791/scratchpad/wr2/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-ZFn7qd/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Store,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
