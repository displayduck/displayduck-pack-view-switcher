const X = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class Q {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (e) => {
      const t = e.data;
      if (!(!t || typeof t != "object")) {
        if (t.kind === "response") {
          this.handleResponse(t);
          return;
        }
        t.kind === "push" && this.handlePush(t);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const s = X(), o = { kind: "request", id: s, method: e, params: t };
    return new Promise((a, l) => {
      this.pending.set(s, { resolve: a, reject: l }), self.postMessage(o);
    });
  }
  emit(e, t) {
    const s = { kind: "event", method: e, params: t };
    self.postMessage(s);
  }
  subscribe(e, t) {
    let s = this.subscribers.get(e);
    return s || (s = /* @__PURE__ */ new Set(), this.subscribers.set(e, s)), s.add(t), () => {
      s?.delete(t);
    };
  }
  handleResponse(e) {
    const t = this.pending.get(e.id);
    t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new Error(e.error ?? "RPC call failed.")));
  }
  handlePush(e) {
    const t = this.subscribers.get(e.channel);
    if (t?.size)
      for (const s of [...t])
        s(e.payload);
  }
}
let R = null;
const Y = () => (R || (R = new Q()), R), Z = (i) => String(i ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), I = /* @__PURE__ */ new Set(), A = (i, e) => {
  try {
    return i.run(e);
  } catch (t) {
    return I.has(i.source) || (I.add(i.source), console.warn(`[DisplayDuck] Template expression failed: {{ ${i.source} }}`, t)), "";
  }
}, k = (i, e) => {
  let t = "";
  for (const s of i) {
    if (s.type === "text") {
      t += s.value;
      continue;
    }
    if (s.type === "expr") {
      t += Z(A(s, e));
      continue;
    }
    if (s.type === "if") {
      A(s, e) && (t += k(s.children, e));
      continue;
    }
    const o = A(s, e);
    if (Array.isArray(o))
      for (const a of o) {
        const l = Object.create(e);
        l.__item = a, t += k(s.children, l);
      }
  }
  return t;
}, ee = (i, e) => k(i, e), te = (i) => {
  if (typeof i != "function")
    return !1;
  const e = i;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, se = (i) => {
  let e = i;
  const t = /* @__PURE__ */ new Set(), s = (() => e);
  return s._isSignal = !0, s.set = (o) => {
    if (!Object.is(e, o)) {
      e = o;
      for (const a of t)
        a(e);
    }
  }, s.update = (o) => {
    s.set(o(e));
  }, s.subscribe = (o) => (t.add(o), () => t.delete(o)), s;
}, re = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), ie = () => {
  const i = self;
  for (const e of Object.getOwnPropertyNames(i))
    if (!re.has(e))
      try {
        delete i[e];
      } catch {
      }
};
ie();
const ne = (i, e) => {
  const t = [];
  for (const s of Object.keys(i)) {
    const o = i[s];
    te(o) && t.push(o.subscribe(() => e()));
  }
  return () => {
    for (const s of t)
      s();
  };
}, oe = (i, e) => new Proxy(
  { payload: e },
  {
    get(t, s) {
      if (typeof s != "string")
        return;
      if (s in t)
        return t[s];
      const o = i[s];
      return typeof o == "function" ? o.bind(i) : o;
    },
    has(t, s) {
      return typeof s != "string" ? !1 : s in t || s in i;
    }
  }
), T = "{{ASSETS}}", ce = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, x = (i, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !i || !t ? e : `${i.replace(/\/+$/, "")}/${t}`;
}, V = (i, e) => {
  if (!e)
    return i;
  let t = i;
  return t.includes(T) && (t = t.replaceAll(T, e)), t.replace(ce, (s, o) => x(e, o));
};
class ae {
  constructor(e, t) {
    this.rpc = e, this.selector = t;
  }
  setText(e) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: e });
  }
  setAttribute(e, t) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: e, value: t });
  }
  removeAttribute(e) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: e });
  }
  setStyle(e, t) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: e, value: t });
  }
  addClass(...e) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: e });
  }
  removeClass(...e) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: e });
  }
  toggleClass(e, t) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: e, on: t });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let le = class {
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(e, t, s) {
    return this._onRegister(e, t, s);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(e) {
    return this._onResizeRegister(e);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.audio = e.audio, this.metrics = e.metrics, this.storage = e.storage, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._getPayload = e.getPayload, this._onRegister = e.onRegister, this._onResizeRegister = e.onResizeRegister;
  }
};
const de = (i, e) => {
  const t = Y();
  let s = null, o = {}, a = {}, l = "", E = [], P = [], h = !1, m = !1, C = () => {
  };
  const b = /* @__PURE__ */ new Map();
  let M = null;
  const z = (r, n, c) => {
    let d = b.get(r);
    d || (d = /* @__PURE__ */ new Map(), b.set(r, d));
    let u = d.get(n);
    return u || (u = /* @__PURE__ */ new Set(), d.set(n, u), t.emit("on.register", { eventName: r, selector: n })), u.add(c), M ??= t.subscribe("dom-event", (S) => {
      const f = S, g = b.get(f.eventName)?.get(f.selector);
      if (g)
        for (const J of [...g])
          J(f);
    }), () => {
      u?.delete(c);
    };
  }, y = /* @__PURE__ */ new Set();
  let _ = null;
  const L = (r) => (y.add(r), _ ??= t.subscribe("resize", (n) => {
    const c = n;
    for (const d of [...y])
      d(c);
  }), () => {
    y.delete(r);
  }), H = {
    fetch: (r) => t.call("network.fetch", { url: r }),
    fetchAsDataUrl: (r) => t.call("network.fetchAsDataUrl", { url: r }),
    checkIframeEmbeddable: (r) => t.call("app.checkIframeEmbeddable", { url: r }),
    request: (r, n) => t.call("network.request", {
      url: r,
      method: n?.method ?? "GET",
      headers: n?.headers,
      body: n?.body
    })
  }, W = {
    get: (r) => t.call("storage.get", { key: r }),
    set: (r, n) => t.call("storage.set", { key: r, value: n }),
    remove: (r) => t.call("storage.remove", { key: r })
  }, w = /* @__PURE__ */ new Map();
  let U = null;
  const N = {
    playHls: (r) => t.call("media.playHls", { url: r }),
    stop: () => t.call("media.stop"),
    setVolume: (r) => t.call("media.setVolume", { volume: r }),
    setMuted: (r) => t.call("media.setMuted", { muted: r }),
    on: (r, n) => {
      let c = w.get(r);
      return c || (c = /* @__PURE__ */ new Set(), w.set(r, c)), c.add(n), U ??= t.subscribe("media-event", (d) => {
        const { eventName: u, detail: S } = d, f = w.get(u);
        if (f)
          for (const g of [...f])
            g(S);
      }), () => {
        c?.delete(n);
      };
    }
  }, O = {
    listDevices: (r) => t.call("audio.listDevices", { vendor: r }),
    setVolume: (r, n, c) => t.call("audio.setVolume", { vendor: r, deviceId: n, volumePercent: c }),
    setMuted: (r, n, c) => t.call("audio.setMuted", { vendor: r, deviceId: n, muted: c })
  };
  let D = null, p = null;
  const F = {
    subscribe: (r, n) => (p = n, D ??= t.subscribe("metrics-update", (c) => {
      p?.(c);
    }), t.call("metrics.subscribe", { intervalMs: r }), () => {
      p = null, t.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, j = {
    has: (r) => E.includes(r),
    get requested() {
      return P;
    }
  }, $ = {
    setLoading: (r) => t.emit("app.setLoading", { loading: r }),
    focusView: () => t.call("app.focusView"),
    setRequireFocus: (r) => t.call("app.setRequireFocus", { required: r }),
    isViewFocused: () => t.call("app.isViewFocused"),
    switchView: (r) => t.call("app.switchView", { viewNumber: r })
  }, B = {
    query: (r) => new ae(t, r)
  }, G = {
    resolve: (r) => x(l, r)
  }, v = () => {
    if (h = !1, !s || m)
      return;
    const r = oe(s, o), n = V(ee(e.template, r), l), c = V(e.styles, l);
    t.emit("render", { html: n, styles: c }), s.afterRender?.();
  }, K = () => {
    h || m || (h = !0, queueMicrotask(() => {
      !m && h && v();
    }));
  };
  t.subscribe("init", (r) => {
    const n = r;
    o = n.payload ?? {}, a = n.config ?? {}, l = n.assetsBaseUrl ?? "", E = n.grantedPermissions ?? [], P = n.requestedPermissions ?? [], s = new i(), s._attach({
      dom: B,
      assets: G,
      network: H,
      media: N,
      audio: O,
      metrics: F,
      storage: W,
      permissions: j,
      app: $,
      getConfig: () => a,
      getPayload: () => o,
      onRegister: z,
      onResizeRegister: L
    }), C = ne(s, K), s.onInit?.(), v();
  }), t.subscribe("payload-update", (r) => {
    const n = r;
    o = n.payload ?? {}, a = n.config ?? {}, s?.onUpdate?.(o), v();
  }), t.subscribe("destroy", () => {
    m = !0, h = !1, C(), M?.(), _?.(), U?.(), D?.(), p && (p = null, t.call("metrics.unsubscribe").catch(() => {
    })), s?.onDestroy?.();
  }), t.emit("ready");
};
let ue = class extends le {
  constructor() {
    super(...arguments), this.view = se(1);
  }
  onInit() {
    this.view.set(this.getConfiguredView()), this.on("click", "[data-view-switcher]", () => {
      this.switchView();
    });
  }
  onUpdate() {
    this.view.set(this.getConfiguredView());
  }
  getConfiguredView() {
    const e = Number(this.config.view ?? 1);
    return Number.isFinite(e) && e >= 1 ? Math.floor(e) : 1;
  }
  async switchView() {
    try {
      await this.app.switchView(this.view());
    } catch (e) {
      console.error("[DisplayDuck View Switcher] failed to switch view", e);
    }
  }
};
const fe = (i, e) => e in i ? i : globalThis, he = [
  { type: "text", value: `<div class="view" data-view-switcher>
  <div class="label">` },
  { type: "expr", source: "view()", run: (i) => fe(i, "view").view() },
  { type: "text", value: `</div>
</div>
` }
], pe = ".view{display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:#fff;background:#0000002e;cursor:pointer;-webkit-user-select:none;user-select:none}.label{padding:.2em .45em;font-size:clamp(1.5rem,30cqw,4rem);font-weight:700}", q = de(ue, { template: he, styles: pe }), me = q, ye = { DisplayDuckWidget: q, Widget: me };
export {
  q as DisplayDuckWidget,
  me as Widget,
  ye as default
};
