// Pocket: notes, reminders, money, savings and habits. Everything is saved only on this phone.
"use strict";
const APP_VERSION = "2.22.0";
const SCHEMA = 3; // raise when the saved data changes shape, and add a step to MIGRATIONS
const K_PLAIN = "pocket.data", K_ENC = "pocket.enc", K_V1 = "pocket.v1";
const CURS = { AMD: "֏", USD: "$", EUR: "€", RUB: "₽", GBP: "£", GEL: "₾", CNY: "¥" };

/* ---------------- icons ---------------- */
const IC = {
  home: "M4 11l8-6.5 8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM9.5 20.5v-6h5v6",
  notes: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 8h6M9 12h6M9 16h4",
  clock: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2",
  wallet: "M5.5 6h13A2.5 2.5 0 0 1 21 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-8A2.5 2.5 0 0 1 5.5 6zM3 10h18M16 15h2",
  check: "M5 12.5l4.5 4.5L19 7.5", plus: "M12 5v14M5 12h14", back: "M15 5l-7 7 7 7", chev: "M9 5l7 7-7 7",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4", gear: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  cart: "M3 4h2l2.4 11h10.2L20 8H6.2M9 20h.01M17 20h.01", car: "M5 16h14M6 16l1.5-6h9L18 16M5 16v3M19 16v3",
  fork: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 1-3 4-3 7h3v11",
  repeat: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  house: "M4 11l8-6.5 8 6.5V20H4zM10 20v-5h4v5", bag: "M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
  heart: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", play: "M5 5h14v14H5zM10 9l5 3-5 3z",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-3-5-1s5 1 5 1zM12 7c1-3 5-3 5-1s-5 1-5 1",
  plane: "M2 16l20-8-6 12-3-5zM13 15l-2-5", dots: "M6 12h.01M12 12h.01M18 12h.01",
  dollar: "M12 3v18M16.5 7.5C16 6 14.3 5 12 5c-2.7 0-4.5 1.4-4.5 3.4 0 4.6 9 2.4 9 7 0 2-1.9 3.6-4.5 3.6-2.4 0-4.2-1.1-4.7-2.8",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.5-6 8-6s7 2 8 6",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3z",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16", star: "M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z",
  bank: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18", trend: "M4 19l5-6 4 3 7-9M20 7v5M20 7h-5",
  coin: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 8h4a2 2 0 0 1 0 4h-4zM9.5 12h4.5a2 2 0 0 1 0 4H9.5zM9.5 7v10M11.5 6v2M11.5 16v2",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  lock: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5",
  paw: "M8 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 12c-3 0-5 4-5 6s2 2 5 2 5 0 5-2-2-6-5-6z",
  up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", bksp: "M9 6h11v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5",
  pin: "M9 4h6l-1 6 4 3H6l4-3zM12 13v8", music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  baby: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM9 12h.01M15 12h.01M10 16c1 .7 3 .7 4 0", fuel: "M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M5 10h10M15 8l3 3v7a1.5 1.5 0 0 0 3 0V9l-3-3",
  edu: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5", sport: "M6 9v6M18 9v6M3 11v2M21 11v2M6 12h12",
  drop: "M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z", flame: "M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0C8 9 10 8 12 3z", moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  walk: "M13 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM9 21l2-6 3 3v3M7 11l3-3 3 1 2 3h3M10 8l-1 6", sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
};
const PICK_ICONS = ["star", "heart", "paw", "bag", "book", "plane", "play", "gift", "music", "baby", "fuel", "edu", "sport", "house", "car", "cart", "fork", "wifi", "receipt", "briefcase", "bulb", "user", "coin", "dots"];
const svg = (n, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n] || IC.dots}"/></svg>`;

/* ---------------- helpers ---------------- */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const L = () => STR[(D && D.settings.lang) || "en"];
function t(k, v) { let s = L()[k]; if (s == null) s = STR.en[k] || k; if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]); return s; }
const pad2 = n => String(n).padStart(2, "0");
const ds = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
const today = () => ds(new Date());
const parseD = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ds(d); };
const ym = s => s.slice(0, 7);
const nowTime = () => { const d = new Date(); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); };
const num = s => { const n = parseFloat(String(s == null ? "" : s).replace(/\s/g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
// Amount fields show 30.000.000 and 13,50: dots between thousands, comma before cents.
const amt = s => { const n = parseFloat(String(s == null ? "" : s).replace(/[\s.]/g, "").replace(",", ".")); return isFinite(n) ? n : 0; };
function inAmt(n) { if (n === "" || n == null || !isFinite(n)) return ""; const [i, d] = String(Math.round(n * 100) / 100).split("."); return Number(i).toLocaleString("de-DE") + (d ? "," + d : ""); }
function groupField(el, e) {
  let v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart;
  if (e && e.data === "." && v[pos - 1] === "." && !v.includes(",")) { v = v.slice(0, pos - 1) + "," + v.slice(pos); }
  else if (!v.includes(",") && !(e && e.inputType && e.inputType.startsWith("delete"))) { const m = v.match(/\.(\d{0,2})$/); if (m) v = v.slice(0, -m[0].length) + "," + m[1]; }
  const digitsBefore = v.slice(0, pos).replace(/[^0-9,]/g, "").length;
  const k = v.indexOf(",");
  let ip = (k < 0 ? v : v.slice(0, k)).replace(/\D/g, "").replace(/^0+(?=\d)/, ""), dp = k < 0 ? null : v.slice(k + 1).replace(/\D/g, "").slice(0, 2);
  const out = (ip ? Number(ip).toLocaleString("de-DE") : (dp != null ? "0" : "")) + (dp != null ? "," + dp : "");
  el.value = out;
  let c = 0, n = 0; while (c < out.length && n < digitsBefore) { if (/[0-9,]/.test(out[c])) n++; c++; }
  try { el.setSelectionRange(c, c); } catch (x) { }
  return out;
}
function fmt(n, sign) { if (MASK) return DOTS + " ֏"; const v = Math.round(n); const s = Math.abs(v).toLocaleString("de-DE") + " ֏"; if (sign) return (v > 0 ? "+" : v < 0 ? "−" : "") + s; return (v < 0 ? "−" : "") + s; }
function fmtCur(n, c) { if (MASK) return DOTS; if (!c || c === "AMD") return fmt(n); const v = Math.abs(n); const d = v >= 1000 ? 0 : 2; return (n < 0 ? "−" : "") + CURS[c] + v.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d }); }
const short = n => { const a = Math.abs(n); if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M"; if (a >= 1e4) return Math.round(n / 1e3) + "K"; return Math.round(n).toLocaleString("de-DE"); };
function dayLabel(s) { if (s === today()) return t("today"); if (s === addDays(today(), -1)) return t("yesterday"); if (s === addDays(today(), 1)) return t("tomorrow"); const d = parseD(s); return d.getDate() + " " + L().months[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""); }
const shortDay = s => { const d = parseD(s); return d.getDate() + " " + L().mon_short[d.getMonth()]; };
const monthName = k => { const [y, m] = k.split("-").map(Number); return L().months[m - 1] + (y !== new Date().getFullYear() ? " " + y : ""); };
const rate = c => c === "AMD" ? 1 : (D.settings.rates[c] || 0);

/* ---------------- data ---------------- */
let D = null, KEY = null, ENV = null; // data in memory, encryption key, stored envelope info
const UI = { tab: "today", stack: [], remSeg: "today", month: null, search: "", savEdit: false, catSeg: "exp" };

function fresh() {
  const c = (key, icon) => ({ id: key, key, icon });
  return {
    v: SCHEMA,
    settings: { lang: "en", curs: ["USD", "EUR", "RUB"], rates: { USD: 388, EUR: 405, RUB: 4.3, GBP: 490, GEL: 143, CNY: 53 }, ratesAt: null, budgets: {}, lastBackup: null },
    cats: {
      exp: [c("groceries", "cart"), c("transport", "car"), c("restaurants", "fork"), c("subscriptions", "repeat"), c("home", "house"), c("shopping", "bag"), c("phone", "wifi"), c("health", "heart"), c("bills", "receipt"), c("fun", "play"), c("gifts", "gift"), c("travel", "plane"), c("loans", "dollar"), c("other", "dots")],
      inc: [c("salary", "briefcase"), c("side", "star"), c("gift_in", "gift"), c("loans_in", "dollar"), c("other_in", "dots")]
    },
    places: [c("debts", "dollar"), c("personal", "user"), c("shopping", "cart"), c("ideas", "bulb"), c("work", "briefcase"), c("others", "dots")],
    notes: [], reminders: [], tx: [], debts: [], savings: [], habits: [], activity: [], recurring: []
  };
}
const FIXED = ["other", "other_in", "others", "debts", "loans", "loans_in"];

// Each step turns data saved by an older version into the next shape. Never edit a step after it shipped.
const MIGRATIONS = {
  2: d => d, // first version of this format
  3: d => { // debts keep a history of amounts; new Loans categories for debt money
    (d.debts || []).forEach(x => {
      if (x.moves) return;
      x.moves = [{ id: uid(), date: x.date || today(), amt: x.amount, note: "", start: true }];
      if (x.done) { x.moves.push({ id: uid(), date: x.doneAt ? ds(new Date(x.doneAt)) : x.date || today(), amt: -x.amount, note: "" }); x.amount = 0; }
    });
    if (d.cats && !d.cats.exp.some(c => c.id === "loans")) d.cats.exp.splice(Math.max(0, d.cats.exp.findIndex(c => c.id === "other")), 0, { id: "loans", key: "loans", icon: "dollar" });
    if (d.cats && !d.cats.inc.some(c => c.id === "loans_in")) d.cats.inc.splice(Math.max(0, d.cats.inc.findIndex(c => c.id === "other_in")), 0, { id: "loans_in", key: "loans_in", icon: "dollar" });
    return d;
  }
};
function fromV1(old) {
  const d = fresh();
  (old.notes || []).forEach(n => d.notes.push({ id: n.id || uid(), title: n.title || "", body: n.body || "", items: null, place: "personal", pinned: !!n.pinned, at: n.updated || n.created || Date.now() }));
  (old.reminders || []).forEach(r => { const due = r.due || ""; d.reminders.push({ id: r.id || uid(), text: r.text || "", date: due.slice(0, 10), time: due.slice(11, 16), rep: "none", done: !!r.done, doneAt: r.done ? Date.now() : null }); });
  const map = { food: "groceries", transport: "transport", bills: "bills", shopping: "shopping", health: "health", fun: "fun" };
  (old.expenses || []).forEach(e => d.tx.push({ id: e.id || uid(), kind: "exp", amount: num(e.amount), cur: "AMD", orig: null, cat: map[String(e.cat || "").toLowerCase()] || "other", note: e.note || "", date: (e.date || today()).slice(0, 10), time: "", at: e.created || Date.now() }));
  return d;
}
function shape(d) {
  const f = fresh();
  d.settings = Object.assign({}, f.settings, d.settings || {});
  d.settings.rates = Object.assign({}, f.settings.rates, d.settings.rates || {});
  for (const k of ["notes", "reminders", "tx", "debts", "savings", "habits", "activity", "recurring"]) if (!Array.isArray(d[k])) d[k] = [];
  if (!d.cats) d.cats = f.cats; if (!d.places) d.places = f.places;
  return d;
}
function upgrade(d, raw) {
  if (!d.v) d.v = 1;
  if (d.v > SCHEMA) return d; // made by a newer version: leave it alone
  if (d.v < SCHEMA) {
    try { localStorage.setItem("pocket.backup.before-v" + SCHEMA, raw); } catch (e) { }
    for (let v = d.v + 1; v <= SCHEMA; v++) { d = MIGRATIONS[v](d); d.v = v; }
    log("data upgraded to format " + SCHEMA);
    setTimeout(() => toast(t("updated_app")), 600);
  }
  return shape(d);
}

/* ---------------- encryption (PIN) ---------------- */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function seal(text, key, salt, len) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return JSON.stringify({ pocket: "enc", v: 1, len, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}
async function open(env, pin) {
  const key = await deriveKey(pin, unb64(env.salt));
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, key, unb64(env.ct));
  return { key, text: new TextDecoder().decode(pt) };
}

/* ---------------- saving ---------------- */
/* ---------------- second copy, earlier versions and log (IndexedDB) ---------------- */
// Pocket keeps its data twice: in localStorage and in IndexedDB. It also keeps earlier versions,
// so a lost or overwritten save can be brought back from Settings → Earlier versions.
let dbp = null;
function idbOpen() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open("pocket", 2);
    r.onupgradeneeded = () => {
      const db = r.result, has = n => db.objectStoreNames.contains(n);
      if (!has("kv")) db.createObjectStore("kv");
      if (!has("snaps")) db.createObjectStore("snaps", { keyPath: "id", autoIncrement: true });
      if (!has("log")) db.createObjectStore("log", { keyPath: "id", autoIncrement: true });
      if (!has("photos")) db.createObjectStore("photos"); // receipt photos, kept apart from the data
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
function idbRun(store, mode, fn) {
  return idbOpen().then(db => new Promise((res, rej) => {
    const tr = db.transaction(store, mode), st = tr.objectStore(store); let out;
    fn(st, v => { out = v; });
    tr.oncomplete = () => res(out); tr.onerror = () => rej(tr.error); tr.onabort = () => rej(tr.error);
  }));
}
const idbGet = k => idbRun("kv", "readonly", (st, set) => { const q = st.get(k); q.onsuccess = () => set(q.result); });
const idbAll = store => idbRun(store, "readonly", (st, set) => { const q = st.getAll(); q.onsuccess = () => set(q.result || []); });
const counts = d => ({ tx: d.tx.length, debts: d.debts.length, savings: d.savings.length, notes: d.notes.length, rem: d.reminders.length, habits: d.habits.length });
const cstr = c => c ? Object.keys(c).map(k => k + " " + c[k]).join(", ") : "";
function log(msg) {
  idbRun("log", "readwrite", st => {
    st.add({ at: Date.now(), msg });
    const q = st.getAllKeys(); q.onsuccess = () => { const keys = q.result; for (let i = 0; i < keys.length - 300; i++) st.delete(keys[i]); };
  }).catch(() => { });
}
function keepCopy(rev, payload, isEnc, c) {
  idbRun("kv", "readwrite", st => st.put({ rev, enc: isEnc ? payload : null, plain: isEnc ? null : payload, at: Date.now(), c }, "main")).catch(e => log("idb main failed: " + e.message));
  idbRun("snaps", "readwrite", st => {
    const q = st.getAll();
    q.onsuccess = () => {
      const all = q.result || [], last = all[all.length - 1];
      const fewer = last && last.c && Object.keys(c).some(k => c[k] < (last.c[k] || 0));
      const item = { at: Date.now(), rev, enc: isEnc ? payload : null, plain: isEnc ? null : payload, c, v: APP_VERSION };
      // a new version every 10 minutes, and always before something gets fewer (deleted or overwritten)
      if (last && !fewer && Date.now() - last.at < 10 * 60e3) { item.id = last.id; st.put(item); } else st.add(item);
      for (let i = 0; i < all.length - 80; i++) st.delete(all[i].id);
    };
  }).catch(e => log("idb snapshot failed: " + e.message));
}

let chain = Promise.resolve();
// Every save bumps a counter. If another open copy of Pocket saved since this copy loaded,
// this copy is out of date: it reloads instead of writing old data over newer data.
const K_REV = "pocket.rev";
let REV = 0;
const readRev = () => +localStorage.getItem(K_REV) || 0;
function stale() { return D && readRev() !== REV; }
let reloading = false;
function reloadFresh() { if (reloading) return; reloading = true; log("newer data saved by another copy: reloading"); clearTimeout(saveTimer); saveTimer = null; location.reload(); }
function save() {
  if (!D || reloading) return;
  if (stale()) { reloadFresh(); return; }
  REV = REV + 1; localStorage.setItem(K_REV, String(REV));
  const text = JSON.stringify(D), rev = REV, c = counts(D);
  log("save " + rev + ": " + cstr(c));
  if (KEY) {
    const key = KEY, env = ENV;
    chain = chain.then(() => seal(text, key, unb64(env.salt), env.len)).then(s => { localStorage.setItem(K_ENC, s); localStorage.removeItem(K_PLAIN); keepCopy(rev, s, true, c); }).catch(e => { log("save failed: " + e.message); toast("Save failed: " + e.message); });
  } else {
    try { localStorage.setItem(K_PLAIN, text); } catch (e) { log("save failed: " + e.message); toast("Save failed: " + e.message); }
    keepCopy(rev, text, false, c);
  }
}
let saveTimer = null;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveTimer = null; save(); }, 400); };
const flush = () => { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; save(); } };

async function boot() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  // If the IndexedDB copy is newer than localStorage, localStorage lost a save: put the newer copy back.
  let main = null; try { main = await idbGet("main"); } catch (e) { log("idb read failed: " + e.message); }
  const lsRev = readRev();
  log("open " + APP_VERSION + " · saved " + lsRev + " · copy " + (main ? main.rev + " (" + cstr(main.c) + ")" : "none") + " · " + (localStorage.getItem(K_ENC) ? "locked" : localStorage.getItem(K_PLAIN) ? "plain" : "empty") + (navigator.standalone ? " · home screen" : " · browser"));
  if (main && main.rev > lsRev && (main.enc || main.plain)) {
    if (main.enc) { localStorage.setItem(K_ENC, main.enc); localStorage.removeItem(K_PLAIN); } else { localStorage.setItem(K_PLAIN, main.plain); localStorage.removeItem(K_ENC); }
    localStorage.setItem(K_REV, String(main.rev));
    log("restored newer copy " + main.rev + " (localStorage had " + lsRev + ")");
    setTimeout(() => toast(t("recovered")), 900);
  }
  REV = readRev();
  const enc = localStorage.getItem(K_ENC);
  if (enc) { try { ENV = JSON.parse(enc); } catch (e) { ENV = null; } if (ENV) return lockScreen(); }
  const raw = localStorage.getItem(K_PLAIN);
  if (raw) {
    try { D = upgrade(JSON.parse(raw), raw); log("loaded: " + cstr(counts(D))); }
    catch (e) { // never overwrite data that could not be read: keep it aside so it can be recovered
      try { localStorage.setItem("pocket.unreadable." + Date.now(), raw); } catch (x) { }
      document.getElementById("app").innerHTML = `<div class="lock"><div class="t">Pocket could not read its data.</div><div class="s" style="text-align:center">Nothing was deleted. Please tell Claude: ${esc(e.message)}</div></div>`;
      return;
    }
  }
  if (!D) {
    log("no saved data found: starting empty");
    const v1 = localStorage.getItem(K_V1);
    if (v1) { try { D = fromV1(JSON.parse(v1)); localStorage.setItem("pocket.backup.v1", v1); } catch (e) { D = null; } }
    if (!D) D = fresh();
    save();
    if (v1) localStorage.removeItem(K_V1);
  }
  start();
}
function start() { processRecurring(); qkSeed(); walSnap(); render(); updateRates(); updateCrypto(false); }

/* ---------------- lock screen ---------------- */
let pinTyped = "", hiddenAt = 0;
function lockScreen(msg) {
  applyTheme(); setAccent("today");
  if (D) log("locked");
  D = null; KEY = null; pinTyped = ""; closeSheet(); tipHide(); wkHide();
  document.getElementById("app").innerHTML = `<div class="lock" id="lock">
    <div class="ico dark">${svg("lock")}</div>
    <div class="t" style="font-size:20px">Pocket</div>
    <div class="s" id="pinMsg">${esc(msg || t("enter_pin"))}</div>
    <div class="pindots" id="pindots"></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="pinKey" data-v="${n}">${n}</button>`).join("")}
      <button class="blank" data-a="pinOk" aria-label="${esc(t("unlock"))}">${svg("check", 2.2)}</button><button data-a="pinKey" data-v="0">0</button><button class="blank" data-a="pinDel" aria-label="Delete">${svg("bksp")}</button></div>
    <button class="linkbtn" data-a="forgot">${esc(t("forgot_pin"))}</button></div>`;
  drawDots();
}
function drawDots() { const n = Math.max(ENV && ENV.len || 4, pinTyped.length); $("#pindots").innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < pinTyped.length ? "on" : ""}"></i>`).join(""); }
async function tryPin() {
  if (pinTyped.length < 4) return;
  const pin = pinTyped; $("#pinMsg").textContent = "…";
  try {
    // Always unlock the newest saved data (never the copy read when the app opened).
    await chain;
    let encText = localStorage.getItem(K_ENC), lsRev = readRev();
    try { const main = await idbGet("main"); if (main && main.enc && main.rev > lsRev) { encText = main.enc; localStorage.setItem(K_ENC, encText); localStorage.setItem(K_REV, String(main.rev)); log("unlock: used newer copy " + main.rev + " (localStorage had " + lsRev + ")"); } } catch (e) { }
    if (encText) ENV = JSON.parse(encText);
    const r = await open(ENV, pin);
    const d = JSON.parse(r.text);
    KEY = r.key; REV = readRev(); D = upgrade(d, encText); pinTyped = "";
    log("unlocked: " + cstr(counts(D)));
    save();
    start();
  } catch (e) {
    pinTyped = ""; drawDots(); const m = $("#pinMsg"); m.textContent = t("wrong_pin"); m.className = "s neg";
    const p = $("#pindots"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake");
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { hiddenAt = Date.now(); flush(); return; }
  if (stale()) return reloadFresh();
  if (KEY && Date.now() - hiddenAt > 60000) chain.then(() => lockScreen());
  else if (D && Date.now() - hiddenAt > 60000) { processRecurring(); walSnap(); render(); updateCrypto(false); }
});

/* ---------------- toast & sheets ---------------- */
function toast(msg) { const old = $(".toast"); if (old) old.remove(); const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }
let SHEET = null; // {render: fn}
function openSheet(renderFn, sec) { SHEET = { render: renderFn, sec }; drawSheet(); }
function drawSheet() {
  let v = $("#veil"); if (!v) { v = document.createElement("div"); v.id = "veil"; v.className = "veil"; v.addEventListener("click", e => { if (e.target === v) closeSheet(); }); document.body.appendChild(v); }
  const sec = SHEET.render === sheetAdd ? ({ exp: "money", inc: "money", note: "notes", rem: "rem" }[QA.kind]) : (SHEET.sec || sectionNow());
  setAccent(sec, v);
  v.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${SHEET.render()}</div>`;
  const ri = v.querySelector("#rcptImg"); if (ri && QA && QA.editId) photoGet(QA.editId).then(u => { if (u) ri.src = u; }).catch(() => { });
  // stop Safari AutoFill from putting earlier answers back into the form
  v.querySelectorAll("input, textarea").forEach((i, k) => { i.setAttribute("autocomplete", "off"); i.setAttribute("autocorrect", "off"); i.setAttribute("name", "f" + k + "_" + uid()); if (i.hasAttribute("value")) i.value = i.getAttribute("value"); else if (i.tagName === "INPUT") i.value = ""; });
}
function closeSheet() { const v = $("#veil"); if (v) v.remove(); SHEET = null; }

/* ---------------- history of actions ---------------- */
// Every change is written down: what, when and the main details. Kept inside the (encrypted) data.
function act(k, d) { D.activity.push({ at: Date.now(), k, d: d || "" }); if (D.activity.length > 2000) D.activity.splice(0, D.activity.length - 2000); }
const txLine = x => [fmt(x.amount) + (x.cur && x.cur !== "AMD" ? " (" + fmtCur(x.orig, x.cur) + ")" : ""), catName(catOf(x.cat)), x.note].filter(Boolean).join(" · ");

/* ---------------- category colours ---------------- */
const CAT_COLORS = { groceries: "#16A34A", transport: "#2563EB", restaurants: "#EA580C", subscriptions: "#7C3AED", home: "#0D9488", shopping: "#DB2777", phone: "#0284C7", health: "#DC2626", bills: "#CA8A04", fun: "#4F46E5", gifts: "#E11D48", travel: "#0891B2", loans: "#475569", other: "#6B7280", salary: "#16A34A", side: "#0D9488", gift_in: "#E11D48", loans_in: "#475569", other_in: "#6B7280" };
const PALETTE = ["#0D9488", "#2563EB", "#EA580C", "#7C3AED", "#DB2777", "#0284C7", "#CA8A04", "#4F46E5", "#16A34A", "#E11D48", "#0891B2", "#9333EA"];
const isClassic = () => ((D && D.settings.style) || localStorage.getItem("pocket.style") || "colour") === "classic";
function catColor(c) { if (isClassic()) return "var(--ink)"; if (!c) return "#6B7280"; if (c.key && CAT_COLORS[c.key]) return CAT_COLORS[c.key]; let h = 0; for (const ch of String(c.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; }
// soft colour backgrounds; dark mode makes them a bit stronger (--tm)
function tint(hex, a) { if (hex.startsWith("var(")) return "var(--soft)"; const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + ",calc(" + a + " * var(--tm)))"; }
const PLACE_COLORS = { debts: "#16A34A", personal: "#2563EB", shopping: "#DB2777", ideas: "#CA8A04", work: "#7C3AED", others: "#6B7280" };
function placeColor(p) { if (isClassic()) return "var(--ink)"; if (p && p.key && PLACE_COLORS[p.key]) return PLACE_COLORS[p.key]; return catColor(p ? { id: p.id } : null); }
const HABIT_ICONS = ["book", "sport", "drop", "walk", "heart", "bulb", "music", "moon", "sun", "edu", "coin", "star"];
const HABIT_COLORS = ["#2563EB", "#EA580C", "#0891B2", "#16A34A", "#7C3AED", "#DB2777", "#CA8A04", "#0D9488"];
const habitColor = (h, i) => isClassic() ? "var(--ink)" : h.color || HABIT_COLORS[(i == null ? D.habits.indexOf(h) : i) % HABIT_COLORS.length];
const PLACE_EMOJI = { debts: "💸", personal: "🙂", shopping: "🛒", ideas: "💡", work: "💼", others: "📎" };
const EMOJIS = ["📝", "⭐", "❤️", "🏠", "🚗", "✈️", "🎁", "📚", "🎵", "🎬", "🐾", "👶", "💊", "🏋️", "🍳", "☕", "🌱", "💻", "📷", "🎮", "⚽", "🧾", "🔑", "📌"];
const placeEmoji = p => p.emoji || PLACE_EMOJI[p.key] || "📝";
// a note place: emoji in a soft circle (colourful) or the line icon (black & white)
function placeIco(p, size) {
  size = size || 44;
  if (isClassic()) return `<span class="ico" style="width:${size}px;height:${size}px;border-radius:${size / 2}px">${svg(p.icon)}</span>`;
  return `<span class="emo" style="width:${size}px;height:${size}px;border-radius:${size / 2}px;font-size:${Math.round(size * 0.5)}px;background:${tint(placeColor(p), 0.14)}">${placeEmoji(p)}</span>`;
}
// a soft coloured circle with an icon or a letter inside (plain grey in black & white)
const colIco = (inner, col) => isClassic() ? `<span class="ico">${inner}</span>` : `<span class="ico" style="background:${tint(col, 0.13)};color:${col}">${inner}</span>`;
const ACT_COLOR = { money: "#0D9488", notes: "#D97706", rem: "#2563EB", debts: "#16A34A", sav: "#0D9488", habits: "#7C3AED", other: "#6B7280" };
const SAV_COLOR = { dep: "#0D9488", stock: "#2563EB", crypto: "#CA8A04", goal: "#DB2777" };
const catIco = (c, extra) => { const col = catColor(c); return `<span class="ico" style="background:${tint(col, 0.13)};color:${col}${extra || ""}">${svg(c.icon, 1.9)}</span>`; };

/* ---------------- money math ---------------- */
const allCats = () => D.cats.exp.concat(D.cats.inc);
const catOf = id => allCats().find(c => c.id === id) || D.cats.exp.find(c => c.id === "other");
const catName = c => c ? (c.name || L().cats[c.key] || STR.en.cats[c.key] || c.key) : "";
const placeOf = id => D.places.find(p => p.id === id) || D.places.find(p => p.id === "others");
// Lending, borrowing and paying back only move money: they are in the history but not in spending or income.
const monthTx = (k, kind) => D.tx.filter(x => ym(x.date) === k && (!kind || (x.kind === kind && !x.debt)));
const sum = a => a.reduce((s, x) => s + x.amount, 0);
function usage(kind) { const from = addDays(today(), -90), m = {}; D.tx.forEach(x => { if (x.kind === kind && x.date >= from) m[x.cat] = (m[x.cat] || 0) + 1; }); return m; }
function sortedCats(kind) { const u = usage(kind), list = D.cats[kind].slice(); return list.map((c, i) => ({ c, i })).sort((a, b) => (FIXED.includes(a.c.id) - FIXED.includes(b.c.id)) || ((u[b.c.id] || 0) - (u[a.c.id] || 0)) || a.i - b.i).map(x => x.c); }
const curMonth = () => ym(today());
function daysLeftIn(k) { if (k !== curMonth()) return 0; const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; }

function moneyCard(k, onToday) {
  const spent = sum(monthTx(k, "exp")), budget = D.settings.budgets[k];
  const wrap = onToday ? `data-a="tab" data-v="money"` : "";
  if (budget) {
    const left = budget - spent, pct = Math.min(100, spent / budget * 100), dl = daysLeftIn(k);
    const sub = left < 0 ? `<span class="neg">${esc(t("over_by", { a: fmt(-left) }))}</span>` :
      esc(t("spent_of", { a: fmt(spent), b: fmt(budget) })) + (dl ? " · " + esc(t("per_day", { a: fmt(left / dl) })) : "");
    return `<div class="card" ${wrap} style="display:flex;flex-direction:column;gap:12px${onToday ? ";cursor:pointer" : ""}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="over">${esc(t("left_in", { m: monthName(k) }))}</span>
      ${onToday ? `<span class="s">${dl ? esc(dl === 1 ? t("day_left") : t("days_left", { n: dl })) : ""}</span>` : `<button class="act" style="padding:0;font-size:14px" data-a="budget">${esc(t("edit_budget"))}</button>`}</div>
      <span class="big ${left < 0 ? "neg" : ""}">${fmt(left)}</span>
      <div class="track"><div class="fill ${left < 0 ? "over" : ""}" style="width:${pct}%"></div></div>
      <span class="s">${sub}</span></div>`;
  }
  return `<div class="card" ${wrap} style="display:flex;flex-direction:column;gap:8px${onToday ? ";cursor:pointer" : ""}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="over">${esc(t("spent_in", { m: monthName(k) }))}</span>
    <button class="act" style="padding:0;font-size:14px" data-a="budget">${esc(t("set_budget"))}</button></div>
    <span class="big">${fmt(spent)}</span><span class="s">${esc(t("no_budget_hint"))}</span></div>`;
}

/* ---------------- shared bits ---------------- */
function topBack(label, right) { const top = UI.stack[UI.stack.length - 1]; if (top && EYE_VIEWS.includes(top[0]) && eyeBtn()) right = `<span style="display:flex;gap:12px;align-items:center">${eyeBtn()}${right || ""}</span>`; return `<div class="top"><button class="back" data-a="pop">${svg("back", 2.2)}${esc(label)}</button>${right || "<span></span>"}</div>`; }
function tabbar() {
  const tabs = [["today", "home", t("today")], ["notes", "notes", t("notes")], ["rem", "clock", t("reminders_tab")], ["money", "wallet", t("money")], ["habits", "check", t("habits")]];
  return `<nav class="tabbar">${tabs.map(([id, ic, name]) => `<button class="tab ${UI.tab === id ? "on" : ""}" data-a="tab" data-v="${id}" aria-label="${esc(name)}">${svg(ic)}${esc(name)}</button>`).join("")}</nav>`;
}
function remDueLabel(r) {
  if (!r.date) return "";
  return (r.date === today() || r.date === addDays(today(), 1) || r.date === addDays(today(), -1) ? dayLabel(r.date) : shortDay(r.date)) + (r.time ? " " + r.time : "");
}
function remState(r) {
  if (r.done || !r.date) return "";
  const now = today(); if (r.date < now) return "late";
  if (r.date === now && r.time && r.time < nowTime()) return "late";
  return "";
}
function remRow(r) {
  const late = remState(r) === "late", rep = r.rep && r.rep !== "none" ? t("rep_" + r.rep).toLowerCase() : "";
  const when = [r.date ? (late ? t("late") + " · " : "") + remDueLabel(r) : "", rep].filter(Boolean).join(" · ");
  const dueTxt = r.date ? remDueLabel(r) : "";
  return `<div class="row" style="min-height:60px"><button class="tick ${r.done ? "on" : ""}" data-a="remTick" data-id="${r.id}" aria-label="${esc(r.done ? t("done") : r.text)}">${r.done ? svg("check", 3) : ""}</button>
    <button class="grow" data-a="editRem" data-id="${r.id}" style="background:none;border:0;text-align:left;padding:0;cursor:pointer;min-width:0;color:inherit"><div class="t ${r.done ? "strike" : ""}">${esc(r.text)}</div>
    ${dueTxt || rep ? `<div style="display:flex;gap:6px;align-items:center;margin-top:4px;flex-wrap:wrap">${dueTxt ? `<span class="tag ${late ? "late" : "acc"}">${esc(dueTxt)}</span>` : ""}${rep ? `<span class="s">${esc(rep)}</span>` : ""}</div>` : ""}</button></div>`;
}
function noteMeta(n) { if (n.items) { const d = n.items.filter(i => i.done).length; return t("n_of_m_done", { a: d, b: n.items.length }); } return ""; }
function notePreview(n) { if (n.items) return n.items.filter(i => !i.done).map(i => i.text).join(" · "); return n.body.replace(/\s+/g, " ").trim(); }
function noteRow(n) {
  const wd = ds(new Date(n.at)), p = placeOf(n.place), col = placeColor(p);
  return `<button class="row" data-a="openNote" data-id="${n.id}" style="align-items:flex-start;padding:14px 16px">
    ${placeIco(p, 40)}
    <div class="grow" style="display:flex;flex-direction:column;gap:2px;min-width:0">
      <div style="display:flex;gap:8px;align-items:baseline"><span class="t grow clip">${esc(n.title || t("untitled"))}</span><span class="s">${esc(wd === today() ? t("today") : wd === addDays(today(), -1) ? t("yesterday") : shortDay(wd))}</span></div>
      ${notePreview(n) ? `<span class="s clip2">${esc(notePreview(n))}</span>` : ""}
      <span style="display:flex;gap:8px;align-items:center;margin-top:4px"><span class="s" style="font-weight:600">${esc(catName(p))}</span>${noteMeta(n) ? `<span class="s">${esc(noteMeta(n))}</span>` : ""}</span></div></button>`;
}
function noteTile(n) {
  const p = placeOf(n.place), col = placeColor(p);
  const done = n.items ? n.items.filter(i => i.done).length : 0;
  const body = n.items ? n.items.slice(0, 4).map(i => `<div style="display:flex;gap:8px;align-items:center"><span class="box ${i.done ? "on" : ""}" style="width:18px;height:18px;border-radius:5px">${i.done ? svg("check", 3) : ""}</span><span class="clip ${i.done ? "strike" : ""}" style="font-size:14px">${esc(i.text)}</span></div>`).join("") +
      (n.items.length ? `<div class="track" style="height:5px;margin-top:2px"><div class="fill" style="width:${done / n.items.length * 100}%;background:var(--acc)"></div></div><span class="s">${esc(noteMeta(n))}</span>` : "")
    : `<div class="s" style="display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:1.45">${esc(n.body)}</div>`;
  return `<button class="tile pinned" data-a="openNote" data-id="${n.id}" style="gap:8px">
    <span style="display:flex;justify-content:space-between;gap:6px;width:100%"><span class="t clip">${esc(n.title || t("untitled"))}</span><span>${isClassic() ? "" : placeEmoji(p)}</span></span>${body}</button>`;
}

/* ---------------- habits math ---------------- */
function weekStart(s) { const d = parseD(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return ds(d); }
function habitWeek(h) { const ws = weekStart(today()); let n = 0; for (let i = 0; i < 7; i++) if (h.log[addDays(ws, i)]) n++; return n; }
function streak(h) { let d = today(); if (!h.log[d]) d = addDays(d, -1); let n = 0; while (h.log[d]) { n++; d = addDays(d, -1); } return n; }
function habitSub(h) { if (h.per >= 7) { const s = streak(h); return s ? t("streak", { n: s }) : (h.log[today()] ? "" : t("due_today")); } return t("this_week", { a: habitWeek(h), b: h.per }); }

/* ================= screens ================= */
function gauge(k) {
  const exp = monthTx(k, "exp"), total = sum(exp), budget = D.settings.budgets[k], N = 48;
  const by = {}; exp.forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amount);
  const cats = Object.keys(by).sort((a, b) => by[b] - by[a]);
  const bounds = []; let acc = 0; cats.forEach(id => { acc += by[id]; bounds.push([acc / (total || 1), catColor(catOf(id))]); });
  const filled = !total ? 0 : budget ? Math.min(N, Math.round(N * total / budget)) : N;
  let ticks = "";
  for (let i = 0; i < N; i++) {
    const a = -130 + 260 * i / (N - 1);
    let col = "var(--trk2)";
    if (i < filled) { const f = (i + 0.5) / filled; col = (bounds.find(b => f <= b[0]) || bounds[bounds.length - 1])[1]; }
    if (budget && total > budget && i < filled) col = "#D92D20";
    ticks += `<i style="background:${col};transform:translate(-50%,-50%) rotate(${a}deg) translateY(-146px)"></i>`;
  }
  const dl = daysLeftIn(k), left = budget ? budget - total : 0;
  const label = budget ? t("left_in", { m: monthName(k) }) : t("spent_in", { m: monthName(k) });
  const big = budget ? fmt(left) : fmt(total);
  const sub = budget ? (left < 0 ? t("over_by", { a: fmt(-left) }) : t("spent_of", { a: fmt(total), b: fmt(budget) }) + (dl ? " · " + t("per_day", { a: fmt(left / dl) }) : "")) : (total ? t("tap_month") : t("no_tx", { m: monthName(k) }));
  return `<div style="display:flex;flex-direction:column;align-items:center">
    <button class="pill" data-a="go" data-v="hist"><i class="pdot"></i><i class="pdot" style="margin-right:4px"></i>${esc(monthName(k))}</button>
    <div class="gauge">${ticks}
      <div class="gmid"><span class="s" style="font-size:15px;font-weight:600">${esc(label)}</span>
        <span class="num" style="font-size:40px;font-weight:700;letter-spacing:-1px;color:${budget ? (left < 0 ? "var(--red)" : "var(--green-ink)") : "var(--ink)"}">${big}</span>
        <span class="s" style="text-align:center;max-width:240px">${esc(sub)}</span>
        <button class="gbtn ${budget ? "outline" : ""}" data-a="budget" style="margin-top:8px">${esc(budget ? t("edit_budget") : t("set_budget").replace("+ ", ""))}</button></div></div></div>
    ${cats.length ? `<div class="list">${cats.slice(0, 5).map(id => { const c = catOf(id), p = by[id] / total * 100; return `<div class="row">${catIco(c)}<div class="grow" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><span class="t clip">${esc(catName(c))}</span><span class="t num">${fmt(by[id])}</span></div><div style="display:flex;align-items:center;gap:10px"><div class="track grow" style="height:6px"><div class="fill" style="width:${p}%;background:${catColor(c)}"></div></div><span class="s num" style="width:34px;text-align:right">${Math.round(p)}%</span></div></div></div>`; }).join("")}
      <button class="row" data-a="tab" data-v="money" style="justify-content:center"><span class="t" style="color:var(--acc-ink)">${esc(cats.length > 5 ? t("all_cats", { n: cats.length }) : t("money"))}</span></button></div>` : ""}`;
}
function scrToday() {
  const d = new Date(), now = today();
  const rems = D.reminders.filter(r => !r.done && r.date && r.date <= now).sort(remSort);
  const hs = D.habits, doneH = hs.filter(h => h.log[now]).length;
  const pins = D.notes.filter(n => n.pinned).sort((a, b) => b.at - a.at).slice(0, 4);
  return `<div class="body" style="gap:14px">
    <div class="top"><span style="font-size:20px;font-weight:700;letter-spacing:-.3px">${esc(L().wd_long[d.getDay()] + ", " + d.getDate() + " " + L().months[d.getMonth()])}</span>
      <span style="display:flex;gap:8px">${eyeBtn()}<button class="round" data-a="go" data-v="settings" aria-label="${esc(t("settings"))}">${svg("gear", 2)}</button></span></div>
    ${tipCard()}${depEndCards()}${reviewCard()}${backupNudge()}${oneTapCard()}${walCard()}${budgetCard()}
    ${gauge(curMonth())}
    ${crTodayCard()}
    ${comingCard()}
    <div class="sec"><h2>${esc(t("reminders"))}</h2><button class="act" style="padding:0" data-a="tab" data-v="rem">${esc(t("see_all"))}</button></div>
    ${rems.length ? `<div class="list">${rems.slice(0, 5).map(remRow).join("")}</div>` : `<div class="card empty" style="padding:18px">${esc(t("nothing_due"))}</div>`}
    <div class="sec"><h2>${esc(t("habits"))}</h2>${hs.length ? `<span class="s">${esc(t("n_of_m_done", { a: doneH, b: hs.length }))}</span>` : ""}</div>
    ${workRows()}
    ${hs.length ? `<div class="hbox">${hs.filter(h => !workOf(h)).map(h => `<button class="htile" data-a="habitTick" data-id="${h.id}" aria-pressed="${!!h.log[now]}"><span class="htick ${h.log[now] ? "on" : ""}" style="width:40px;height:40px;${h.log[now] ? `background:${habitColor(h)};border-color:${habitColor(h)}` : ""}">${h.log[now] ? svg("check", 3) : ""}</span><span class="t">${esc(h.name)}</span><span class="s" style="font-size:12px">${esc(h.per >= 7 ? (streak(h) ? (streak(h) === 1 ? t("n_day") : t("n_days", { n: streak(h) })) : "—") : habitWeek(h) + "/" + h.per)}</span></button>`).join("")}</div>`
      : `<button class="ghost" data-a="newHabit">${esc(t("new_habit"))}</button>`}
    ${pins.length ? `<div class="sec"><h2>${esc(t("pinned"))}</h2><button class="act" style="padding:0" data-a="tab" data-v="notes">${esc(t("notes"))}</button></div><div class="tiles two">${pins.map(noteTile).join("")}</div>` : ""}
  </div>`;
}
const remSort = (a, b) => ((a.date || "9") + (a.time || "99")).localeCompare((b.date || "9") + (b.time || "99"));

function scrNotes() {
  const q = UI.search.trim().toLowerCase();
  return `<div class="body">
    <div class="top"><h1 class="h1" style="padding:0">${esc(t("notes"))}</h1><button class="act" data-a="editPlaces">${esc(t("edit_places"))}</button></div>
    <label class="search">${svg("search", 2)}<input id="search" data-i="search" type="search" placeholder="${esc(t("search_notes"))}" value="${esc(UI.search)}" autocomplete="off"></label>
    <div id="notesRes" style="display:flex;flex-direction:column;gap:16px">${q ? notesSearch(q) : notesHome()}</div></div>`;
}
function notesSearch(q) {
  const hits = D.notes.filter(n => (n.title + " " + n.body + " " + (n.items || []).map(i => i.text).join(" ")).toLowerCase().includes(q)).sort((a, b) => b.at - a.at);
  return hits.length ? `<div class="list">${hits.map(noteRow).join("")}</div>` : `<div class="empty">${esc(t("no_found"))}</div>`;
}
function notesHome() {
  const owed = D.debts.filter(x => !x.done).reduce((s, x) => s + (x.dir === "in" ? x.amount : -x.amount), 0);
  const tiles = D.places.map(p => {
    let s; if (p.id === "debts") s = owed ? fmtH(owed, true) : t("no_debts").replace(/\..*/, "");
    else { const n = D.notes.filter(x => x.place === p.id).length; s = n === 1 ? t("one_note") : t("n_notes", { n }); }
    const col = placeColor(p);
    return `<button class="tile" data-a="openPlace" data-id="${p.id}" style="gap:8px">${placeIco(p)}<div style="min-width:0"><div class="t clip">${esc(catName(p))}</div><div class="s clip" style="font-weight:600;${p.id === "debts" && owed ? "color:var(--green-ink)" : ""}">${esc(s)}</div></div></button>`;
  }).join("");
  const pins = D.notes.filter(n => n.pinned).sort((a, b) => b.at - a.at), rest = D.notes.filter(n => !n.pinned).sort((a, b) => b.at - a.at);
  return `<div class="tiles">${tiles}</div>
    ${pins.length ? `<div class="sec"><h2>${esc(t("pinned"))}</h2><span class="s">${pins.length}</span></div><div class="tiles two" style="align-items:start">${pins.map(noteTile).join("")}</div>` : ""}
    ${rest.length ? `<div class="sec"><h2>${esc(t("recent"))}</h2></div><div class="list">${rest.slice(0, 30).map(noteRow).join("")}</div>` : pins.length ? "" : `<div class="card empty">${esc(t("no_notes"))}</div>`}`;
}
function scrPlace(id) {
  const p = placeOf(id), list = D.notes.filter(n => n.place === p.id).sort((a, b) => (b.pinned - a.pinned) || b.at - a.at);
  return `<div class="body sub">${topBack(t("notes"))}<h1 class="h1">${esc(catName(p))}</h1>
    ${list.length ? `<div class="list">${list.map(noteRow).join("")}</div>` : `<div class="card empty">${esc(t("no_notes"))}</div>`}
    <button class="ghost" data-a="newNote" data-v="${p.id}">+ ${esc(t("new_note"))}</button></div>`;
}
function scrNote(id) {
  const n = D.notes.find(x => x.id === id); if (!n) return scrNotes();
  const places = D.places.filter(p => p.id !== "debts");
  const items = n.items ? `<div class="list" id="items">${n.items.map((it, i) => `<div class="row" style="min-height:48px"><button class="box ${it.done ? "on" : ""}" data-a="itemTick" data-i="${i}" aria-label="${esc(it.text)}">${it.done ? svg("check", 3) : ""}</button>
      <input class="grow ${it.done ? "strike" : ""}" data-i="item" data-n="${i}" value="${esc(it.text)}" style="border:0;outline:none;font-size:16px;background:transparent;min-width:0">
      <button class="linkbtn" data-a="itemDel" data-i="${i}" aria-label="${esc(t("delete"))}" style="padding:4px;color:var(--faint)">✕</button></div>`).join("")}
      <div class="row" style="min-height:48px"><span style="width:22px;display:grid;place-items:center;color:var(--acc-ink)">${svg("plus", 2.4)}</span><input class="grow acclink" id="newItem" placeholder="${esc(t("add_item"))}" enterkeyhint="done" style="border:0;outline:none;font-size:16px;background:transparent;min-width:0"></div></div>`
    : `<div class="field"><textarea data-i="body" placeholder="${esc(t("text_ph"))}" rows="10">${esc(n.body)}</textarea></div>`;
  const p = placeOf(n.place), wd = ds(new Date(n.at));
  return `<div class="body sub">${topBack(t("notes"), `<span style="display:flex;gap:6px"><button class="round" data-a="notePin" aria-label="${esc(t("pin_note"))}" style="width:40px;height:40px;color:${n.pinned ? "var(--acc)" : "var(--faint)"}">${svg("pin", 2)}</button><button class="round" data-a="delNote" aria-label="${esc(t("delete"))}" style="width:40px;height:40px;color:var(--red)">${svg("trash", 2)}</button></span>`)}
    <span class="tag" style="font-size:14px;padding:6px 12px;background:${tint(placeColor(p), 0.14)};color:${isClassic() ? "var(--ink)" : placeColor(p)}">${isClassic() ? "" : placeEmoji(p) + " "}${esc(catName(p))}</span>
    <input data-i="title" value="${esc(n.title)}" placeholder="${esc(t("title"))}" style="border:0;outline:none;background:transparent;font-size:28px;font-weight:700;padding:0 4px;color:var(--ink)">
    <div class="s" style="padding:0 4px;margin-top:-10px">${esc(t("edited_on", { d: wd === today() ? t("today").toLowerCase() : shortDay(wd) }))}${noteMeta(n) ? " · " + esc(noteMeta(n)) : ""}</div>
    ${items}
    <div class="list"><div class="row"><span class="grow t">${esc(t("checklist"))}</span><button class="toggle ${n.items ? "on" : ""}" data-a="noteList" aria-label="${esc(t("checklist"))}"></button></div>
      <div class="row"><span class="grow t">${esc(t("pin_note"))}</span><button class="toggle ${n.pinned ? "on" : ""}" data-a="notePin" aria-label="${esc(t("pin_note"))}"></button></div></div>
    <div class="label">${esc(t("place"))}</div>
    <div class="chips">${places.map(p => `<button class="chip ${n.place === p.id ? "on" : ""}" data-a="notePlace" data-v="${p.id}">${isClassic() ? svg(p.icon) : placeEmoji(p)} ${esc(catName(p))}</button>`).join("")}</div></div>`;
}

function scrRem() {
  const now = today(), tm = addDays(now, 1), open = D.reminders.filter(r => !r.done).sort(remSort);
  let groups = [];
  if (UI.remSeg === "today") {
    groups = [[t("late"), open.filter(r => remState(r) === "late"), "neg"], [t("today"), open.filter(r => r.date === now && remState(r) !== "late")], [t("no_date"), open.filter(r => !r.date)]];
  } else if (UI.remSeg === "up") {
    const later = open.filter(r => r.date > tm);
    groups = [[t("tomorrow"), open.filter(r => r.date === tm)]];
    const byDay = {}; later.forEach(r => (byDay[r.date] = byDay[r.date] || []).push(r));
    Object.keys(byDay).sort().forEach(k => groups.push([dayLabel(k), byDay[k]]));
  } else {
    groups = [["", D.reminders.filter(r => r.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)).slice(0, 60)]];
  }
  const body = groups.filter(g => g[1].length).map(g => `${g[0] ? `<div class="label ${g[2] || ""}">${esc(g[0])}</div>` : ""}<div class="list">${g[1].map(remRow).join("")}</div>`).join("");
  const nLate = open.filter(r => remState(r) === "late").length, nToday = open.filter(r => r.date === now && remState(r) !== "late").length, nUp = open.filter(r => r.date > now).length;
  const counter = (n, label, cls, seg) => `<button class="cnt ${cls}" data-a="remSeg" data-v="${seg}"><b>${n}</b><span class="s">${esc(label)}</span></button>`;
  return `<div class="body"><div class="top"><h1 class="h1" style="padding:0">${esc(t("reminders"))}</h1></div>
    <div class="card" style="display:flex;gap:10px;padding:12px">${counter(nToday, t("today"), "acc", "today")}${counter(nLate, t("late"), "late", "today")}${counter(nUp, t("upcoming"), "", "up")}</div>
    <div class="seg">${[["today", t("today")], ["up", t("upcoming")], ["done", t("done_tab")]].map(([k, n]) => `<button class="${UI.remSeg === k ? "on" : ""}" data-a="remSeg" data-v="${k}">${esc(n)}</button>`).join("")}</div>
    ${body || `<div class="card empty">${esc(t("nothing_due"))}</div>`}</div>`;
}

function scrMoney() {
  const k = UI.month || curMonth(), isCur = k === curMonth();
  const exp = monthTx(k, "exp"), inc = monthTx(k, "inc"), spent = sum(exp);
  const by = {}; exp.forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amount);
  const cats = Object.keys(by).sort((a, b) => by[b] - by[a]);
  const owed = D.debts.filter(x => !x.done && x.dir === "in").reduce((s, x) => s + x.amount, 0);
  const days = {}; monthTx(k).forEach(x => (days[x.date] = days[x.date] || []).push(x));
  const hist = Object.keys(days).sort().reverse().map(d => {
    const list = days[d].sort((a, b) => (b.time || "").localeCompare(a.time || "") || b.at - a.at), net = list.reduce((s, x) => s + (x.kind === "inc" ? x.amount : -x.amount), 0);
    return `<div class="sec" style="margin-top:2px"><span class="s" style="font-weight:600">${esc(dayLabel(d))}</span><span class="s num ${net > 0 ? "pos" : ""}">${netH(list, net)}</span></div>
      <div class="list">${list.map(x => { const c = catOf(x.cat); return `<button class="row" data-a="editTx" data-id="${x.id}">${catIco(c)}<div class="grow"><div class="t clip">${esc(x.note || catName(c))}</div><div class="s clip">${esc(catName(c))}${x.time ? " · " + x.time : ""}</div></div>
        <div class="end"><div class="t num ${x.kind === "inc" ? "pos" : ""}">${txAmt(x)}</div>${x.orig != null && x.cur !== "AMD" ? `<div class="s num">${esc(txOrig(x))}</div>` : ""}</div></button>`; }).join("")}</div>`;
  }).join("");
  return `<div class="body">
    <div class="top" style="flex-wrap:wrap;gap:6px"><h1 class="h1" style="padding:0">${esc(t("money"))}</h1>
      <span style="display:flex;gap:5px;align-items:center">${eyeBtn()}<button class="round" data-a="go" data-v="search" aria-label="${esc(t("search"))}" style="width:40px;height:40px">${svg("search", 2)}</button>
      <div style="display:flex;align-items:center;gap:2px;background:var(--card);border-radius:20px;padding:2px">
        <button class="round" style="width:32px;height:36px" data-a="month" data-v="-1" aria-label="Previous month">${svg("back", 2.2)}</button>
        <span style="font-size:14px;font-weight:600;min-width:64px;text-align:center">${esc(monthName(k))}</span>
        <button class="round" style="width:32px;height:36px;${isCur ? "opacity:.25;pointer-events:none" : ""}" data-a="month" data-v="1" aria-label="Next month">${svg("chev", 2.2)}</button></div></span></div>
    ${moneyCard(k, false).replace('<div class="card"', '<div class="card hero"')}
    ${cats.length ? `<div class="sec"><h2>${esc(t("by_category"))}</h2></div><div class="list">${cats.map(id => { const c = catOf(id), p = by[id] / spent * 100; return `<div class="row">${catIco(c)}<div class="grow" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><span class="t clip">${esc(catName(c))}</span><span class="t num">${fmtH(by[id])}</span></div><div style="display:flex;align-items:center;gap:10px"><div class="track grow" style="height:6px"><div class="fill" style="width:${p}%;background:${catColor(c)}"></div></div><span class="s num" style="width:34px;text-align:right">${Math.round(p)}%</span></div></div></div>`; }).join("")}</div>` : ""}
    <div class="tiles two">
      <div class="card" style="padding:16px"><div class="s">${esc(t("income"))}</div><div class="t num pos" style="font-size:20px">${fmtH(sum(inc), true)}</div></div>
      <button class="card tile" style="padding:16px;gap:0" data-a="go" data-v="debts"><div class="s">${esc(t("owed_to_you"))}</div><div class="t num" style="font-size:20px">${fmtH(owed)}</div></button></div>
    ${depEndCards()}${walCard()}
    ${savingsCard()}
    <div class="sec" style="margin-top:4px"><h2>${esc(t("money_tools"))}</h2></div>
    <div class="list">${[["recur", "repeat", t("repeating"), t("repeating_sub")], ["budgets", "target", t("budgets"), t("budgets_sub")], ["trends", "trend", t("trends"), t("trends_sub")]].map(([v, ic, n, sub]) => `<button class="row" data-a="go" data-v="${v}"><span class="ico" style="background:var(--acc-soft);color:var(--acc-ink)">${svg(ic)}</span><div class="grow"><div class="t">${esc(n)}</div><div class="s">${esc(sub)}</div></div>${svg("chev", 2)}</button>`).join("")}</div>
    <button class="list row" data-a="go" data-v="stmt" style="border-radius:24px"><span class="ico" style="background:var(--acc-soft);color:var(--acc-ink)">${svg("receipt")}</span><div class="grow"><div class="t">${esc(t("statement"))}</div><div class="s">${esc(t("stmt_sub"))}</div></div>${svg("chev", 2)}</button>
    <button class="list row" data-a="go" data-v="hist" style="border-radius:24px"><span class="ico" style="background:var(--acc-soft);color:var(--acc-ink)">${svg("clock")}</span><div class="grow"><div class="t">${esc(t("history"))}</div><div class="s">${esc(t("hist_sub"))}</div></div>${svg("chev", 2)}</button>
    <div class="sec"><h2>${esc(t("history"))}</h2><span class="s">${esc(t("every_day_kept"))}</span></div>
    ${hist || `<div class="card empty">${esc(t("no_tx", { m: monthName(k) }))}</div>`}</div>`;
}

function scrHabits() {
  const now = today(), ws = weekStart(now), hs = D.habits, done = hs.filter(h => h.log[now]).length;
  const best = hs.map(h => [streak(h), h]).sort((a, b) => b[0] - a[0])[0];
  const pct = hs.length ? done / hs.length * 100 : 0;
  const card = (h, i) => {
    const col = habitColor(h, i), on = !!h.log[now];
    const blocks = Array.from({ length: 14 }, (_, k) => { const d = addDays(now, k - 13); return `<i style="background:${h.log[d] ? col : "var(--trk)"}"></i>`; }).join("");
    return `<div class="hcard">
      <div style="display:flex;align-items:center;gap:12px">
        <button data-a="editHabit" data-id="${h.id}" style="display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;text-align:left;cursor:pointer;flex:1;min-width:0;color:inherit">
          <span class="pico" style="background:${col};width:44px;height:44px;border-radius:14px;margin:0">${svg(h.icon || "star", 2)}</span>
          <span style="min-width:0"><span class="t" style="font-size:17px;display:block">${esc(h.name)}</span><span class="s">${esc(h.per >= 7 ? t("every_day_cap") : t("times_week_cap", { n: h.per }) + " · " + t("this_week_short", { a: habitWeek(h), b: h.per }))}</span></span></button>
        <button class="htick2 ${on ? "on" : ""}" data-a="habitTick" data-id="${h.id}" aria-label="${esc(h.name)}" aria-pressed="${on}" style="border-color:${col};background:${on ? col : "transparent"}">${svg("check", 3)}</button></div>
      <div class="blocks">${blocks}</div>
      <div style="display:flex;justify-content:space-between"><span class="s" style="font-weight:600;${on || streak(h) ? "color:var(--green-ink)" : ""}">${esc(habitSub(h) || t("n_of_m_done", { a: 1, b: 1 }))}</span><span class="s">${esc(t("last14"))}</span></div>${workBtn(h)}</div>`;
  };
  return `<div class="body" style="gap:14px"><div class="top"><h1 class="h1" style="padding:0">${esc(t("habits"))}</h1><span class="s">${esc(L().months[new Date().getMonth()])}</span></div>
    ${hs.length ? `<div class="card" style="display:flex;align-items:center;gap:16px">
      <div class="ring" style="background:conic-gradient(var(--acc) 0 ${pct}%, var(--trk) ${pct}% 100%)"><div class="ringin"><b style="font-size:20px">${done}/${hs.length}</b><span class="s" style="font-size:11px">${esc(t("today").toLowerCase())}</span></div></div>
      <div class="grow"><div class="t" style="font-size:18px">${esc(done === hs.length ? t("all_done_today") : done ? t("some_done_today", { a: done, b: hs.length }) : t("none_done_today"))}</div>
        ${best && best[0] ? `<div class="s">${esc(t(best[0] === 1 ? "best_streak1" : "best_streak", { n: best[0], h: best[1].name }))}</div><span class="tag" style="background:var(--green-soft);color:var(--green-ink);margin-top:8px">${svg("flame", 2)} ${esc(t("streak", { n: best[0] }))}</span>` : `<div class="s">${esc(t("streak_hint"))}</div>`}</div></div>` : ""}
    <div class="week">${Array.from({ length: 7 }, (_, i) => { const d = addDays(ws, i), dd = parseD(d), anyDone = hs.some(h => h.log[d]); return `<div class="day ${d === now ? "on" : d > now ? "future" : ""}"><span class="s">${esc(L().wd[dd.getDay()])}</span><b>${dd.getDate()}</b><i style="background:${anyDone ? (d === now ? "#BBF7D0" : "var(--green)") : "transparent"}"></i></div>`; }).join("")}</div>
    ${hs.length ? hs.map(card).join("") : `<div class="card empty">${esc(t("no_habits"))}</div>`}
    <button class="ghost" data-a="newHabit" style="color:var(--acc-ink);border-color:var(--acc)">${esc(t("new_habit"))}</button></div>`;
}

function debtTotal(x) { return x.moves.filter(m => m.amt > 0).reduce((s, m) => s + m.amt, 0); }
function scrDebts() {
  const open = D.debts.filter(x => !x.done), inn = open.filter(x => x.dir === "in"), out = open.filter(x => x.dir === "out"), paid = D.debts.filter(x => x.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const ppl = a => { const n = new Set(a.map(x => x.name.trim().toLowerCase())).size; return n === 1 ? t("one_person") : t("n_people", { n }); };
  const row = x => { const last = x.moves[x.moves.length - 1]; return `<button class="row" data-a="openDebt" data-id="${x.id}">${colIco(esc((x.name.trim()[0] || "?").toUpperCase()), catColor({ id: x.name.trim().toLowerCase() }))}<div class="grow"><div class="t clip ${x.done ? "faint" : ""}">${esc(x.name)}</div><div class="s clip">${esc([x.note, x.done ? t("paid_on", { d: shortDay(last.date) }) : t("since", { d: shortDay(x.moves[0].date) }), x.moves.length > 1 ? t("n_moves", { n: x.moves.length }) : ""].filter(Boolean).join(" · "))}</div></div>
    <span class="t num ${x.done ? "strike" : x.dir === "in" ? "pos" : "neg"}">${x.dir === "in" ? "+" : "−"}${fmt(x.done ? debtTotal(x) : x.amount)}</span>${svg("chev", 2)}</button>`; };
  const grp = (name, a) => a.length ? `<div class="label">${esc(name)}</div><div class="list">${a.map(row).join("")}</div>` : "";
  return `<div class="body sub">${topBack(t("notes"))}<h1 class="h1">${esc(t("debts"))}</h1>
    <div class="tiles two"><div class="card" style="padding:16px"><div class="s">${esc(t("owed_to_you"))}</div><div class="t num pos" style="font-size:22px">${fmt(sum(inn))}</div><div class="s">${esc(inn.length ? ppl(inn) : "—")}</div></div>
      <div class="card" style="padding:16px"><div class="s">${esc(t("you_owe"))}</div><div class="t num neg" style="font-size:22px">${fmt(sum(out))}</div><div class="s">${esc(out.length ? ppl(out) : "—")}</div></div></div>
    ${grp(t("they_owe"), inn)}${grp(t("you_owe"), out)}${grp(t("paid_back"), paid.slice(0, 30))}
    ${D.debts.length ? "" : `<div class="card empty">${esc(t("no_debts"))}</div>`}
    <button class="ghost" data-a="newDebt">+ ${esc(t("new_debt"))}</button></div>`;
}
const mvLabel = (x, m) => t((x.dir === "in" ? "in_" : "out_") + (m.start ? "start" : m.amt > 0 ? "more" : "back"));
function scrDebt(id) {
  const x = D.debts.find(y => y.id === id); if (!x) return scrDebts();
  const moves = x.moves.slice().reverse();
  return `<div class="body sub">${topBack(t("debts"), `<button class="act" data-a="editDebt" data-id="${x.id}">${esc(t("edit"))}</button>`)}
    <h1 class="h1">${esc(x.name)}</h1>
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><span class="over">${esc(x.done ? t("paid") : x.dir === "in" ? t("owes_you") : t("you_owe"))}</span>
      <span class="big ${x.done ? "faint" : x.dir === "in" ? "pos" : "neg"}">${fmt(x.amount)}</span>${x.note ? `<span class="s">${esc(x.note)}</span>` : ""}</div>
    <div class="tiles two"><button class="tile" data-a="moveAdd" data-v="more" style="flex-direction:row;align-items:center;gap:10px"><span class="ico" style="background:var(--acc);color:var(--on-acc)">${svg("plus", 2.2)}</span><span class="t">${esc(t(x.dir === "in" ? "in_more" : "out_more"))}</span></button>
      <button class="tile" data-a="moveAdd" data-v="back" style="flex-direction:row;align-items:center;gap:10px;${x.done ? "opacity:.35;pointer-events:none" : ""}">${colIco(svg("check", 2.2), "#16A34A")}<span class="t">${esc(t(x.dir === "in" ? "in_back" : "out_back"))}</span></button></div>
    <div class="label">${esc(t("history"))}</div>
    <div class="list">${moves.map(m => `<button class="row" data-a="moveTap" data-id="${m.id}">${colIco(svg(m.amt > 0 ? "up" : "down", 2), m.amt > 0 ? "#D97706" : "#16A34A")}<div class="grow"><div class="t">${esc(mvLabel(x, m))}</div><div class="s clip">${esc([dayLabel(m.date), m.note, m.tx ? t("in_money") : ""].filter(Boolean).join(" · "))}</div></div><span class="t num">${m.amt > 0 ? "+" : "−"}${fmt(Math.abs(m.amt))}</span></button>`).join("")}</div>
    <div class="hint">${esc(t("move_hint"))}</div></div>`;
}

const yDay = s => shortDay(s) + (s.slice(0, 4) !== String(new Date().getFullYear()) ? " " + s.slice(0, 4) : "");
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
// Simple interest by days, before tax: amount × rate × days / 365.
// Money added later (x.adds: [{date, amd}]) earns only from the day it was added.
const depAdds = x => (x.adds || []).reduce((s, a) => s + (a.amd || 0), 0);
const depBase = x => Math.max(0, (x.amd || 0) - depAdds(x));
function depInterest(x) {
  if (!x.start || !x.ends || !x.rate || x.ends <= x.start) return null;
  const now = today(), end = now < x.ends ? now : x.ends;
  const parts = [{ amd: depBase(x), from: x.start }].concat((x.adds || []).map(a => ({ amd: a.amd, from: a.date < x.start ? x.start : a.date })));
  const k = x.rate / 100 / 365;
  let sofar = 0, total = 0;
  for (const p of parts) {
    if (p.from >= x.ends) continue;
    total += p.amd * k * daysBetween(p.from, x.ends);
    if (end > p.from) sofar += p.amd * k * daysBetween(p.from, end);
  }
  return { sofar, total, ended: now >= x.ends };
}
const SGROUPS = [["dep", "deposits", "bank"], ["stock", "stocks", "trend"], ["crypto", "crypto", "coin"], ["goal", "goals", "target"]];
function scrSavings() {
  const groups = SGROUPS.map(([g, name, icon]) => ({ g, name, icon, items: D.savings.filter(x => x.g === g) })).filter(x => x.items.length);
  const row = (x, icon) => {
    if (x.coin) return crRow(x);
    let main = fmt(x.amd), sub = "", subCls = "", bar = "";
    if ((x.g === "stock" || x.g === "crypto") && x.cur && x.cur !== "AMD") { main = fmtCur(x.orig, x.cur); sub = fmt(x.amd); }
    let extra = "";
    if (x.g === "dep" && x.rate) {
      const di = depInterest(x);
      if (di) { sub = t("earned", { a: fmt(di.sofar, true) }); subCls = "pos"; extra = (di.ended ? t("ended") + " · " : "") + t("at_end", { a: fmt(di.total, true) }); }
      if (x.adds && x.adds.length) extra = t(x.adds.length === 1 ? "dep_topup1" : "dep_topups", { n: x.adds.length, a: fmt(depAdds(x)) }) + (extra ? " · " + extra : "");
      else { sub = t("per_month", { a: fmt(x.amd * x.rate / 100 / 12, true) }); subCls = "pos"; }
    }
    if (x.g === "goal" && x.target) { const p = Math.min(100, Math.round(x.amd / x.target * 100)); sub = x.amd >= x.target ? t("reached") : t("to_go", { a: fmt(x.target - x.amd) }); bar = `<div class="track" style="height:6px;margin-top:6px"><div class="fill" style="width:${p}%;background:${isClassic() ? "var(--ink)" : SAV_COLOR.goal}"></div></div>`; }
    const detail = x.g === "goal" && x.target ? t("of_target", { p: Math.min(100, Math.round(x.amd / x.target * 100)), a: fmt(x.target) }) : [x.detail, x.g === "dep" && x.rate ? String(x.rate).replace(".", ",") + "%" : "", x.g === "dep" && (x.start || x.ends) ? (x.start ? yDay(x.start) : "…") + " – " + (x.ends ? yDay(x.ends) : "…") : ""].filter(Boolean).join(" · ");
    return `<div class="row">${UI.savEdit ? `<button class="minus" data-a="delSaving" data-id="${x.id}" aria-label="${esc(t("delete"))}">−</button>` : ""}
      <button class="grow" data-a="editSaving" data-id="${x.id}" style="display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;text-align:left;cursor:pointer;min-width:0">
      ${colIco(svg(icon), SAV_COLOR[x.g])}<div class="grow"><div class="t clip">${esc(x.name)}</div>${detail ? `<div class="s ${x.g === "dep" ? "" : "clip"}">${esc(detail)}</div>` : ""}${extra ? `<div class="s clip">${esc(extra)}</div>` : ""}${bar}</div>
      <div class="end"><div class="t num">${esc(main)}</div>${sub ? `<div class="s num ${subCls}">${esc(sub)}</div>` : ""}</div></button></div>`;
  };
  return `<div class="body sub">${topBack(t("money"), D.savings.length ? `<button class="act" data-a="savEdit">${esc(UI.savEdit ? t("done") : t("edit"))}</button>` : "")}
    <h1 class="h1">${esc(t("savings"))}</h1>
    ${crOverall()}${groups.map(g => `<div class="sec"><h2 style="font-size:18px">${esc(t(g.name))}</h2>${g.g === "crypto" || g.g === "stock" ? crHeader(g.items) : `<span class="s num" style="font-weight:600">${fmt(g.items.reduce((s, x) => s + x.amd, 0))}</span>`}</div>${g.g === "crypto" || g.g === "stock" ? crSummary(g.items) : ""}<div class="list">${g.items.map(x => row(x, g.icon)).join("")}</div>`).join("")}
    ${groups.length ? "" : `<div class="card empty">${esc(t("no_savings"))}</div>`}
    <button class="ghost" data-a="newSaving">${esc(t("add_saving"))}</button>
    <div class="hint" style="text-align:center">${esc(t("saving_note"))}</div></div>`;
}

function scrSettings() {
  const s = D.settings, others = Object.keys(CURS).filter(c => c !== "AMD");
  const sq = (icon, col) => `<span class="sq" style="background:${isClassic() ? "var(--soft)" : col};color:${isClassic() ? "var(--ink)" : "#FFF"}">${svg(icon, 2)}</span>`;
  const LANGS = [["en", "English"], ["hy", "Հայերեն"], ["ru", "Русский"], ["es", "Español"]];
  return `<div class="body sub">${topBack(t("today"))}<h1 class="h1">${esc(t("settings"))}</h1>
    <div class="list"><button class="row" data-a="go" data-v="activity">${sq("clock", "#16A34A")}<span class="t grow">${esc(t("activity"))}</span>${svg("chev", 2)}</button></div>
    <div class="label">${esc(t("look"))}</div>
    <div class="list">
      <div class="row" style="flex-direction:column;align-items:stretch;gap:10px;padding:14px 16px"><span style="display:flex;align-items:center;gap:12px">${sq("moon", "#4F46E5")}<span class="t">${esc(t("appearance"))}</span></span>
        <div class="seg">${[["auto", t("theme_auto")], ["light", t("theme_light")], ["dark", t("theme_dark")]].map(([k, n]) => `<button class="${(s.theme || "auto") === k ? "on" : ""}" data-a="theme" data-v="${k}">${esc(n)}</button>`).join("")}</div></div>
      <div class="row" style="flex-direction:column;align-items:stretch;gap:10px;padding:14px 16px"><span style="display:flex;align-items:center;gap:12px">${sq("sun", "#DB2777")}<span class="t">${esc(t("style"))}</span></span>
        <div class="seg">${[["colour", t("style_colour")], ["classic", t("style_classic")]].map(([k, n]) => `<button class="${(s.style || "colour") === k ? "on" : ""}" data-a="style" data-v="${k}">${esc(n)}</button>`).join("")}</div></div>
      <div class="row" style="flex-direction:column;align-items:stretch;gap:10px;padding:14px 16px"><span style="display:flex;align-items:center;gap:12px">${sq("book", "#0284C7")}<span class="t">${esc(t("language"))}</span></span>
        <div class="chips">${LANGS.map(([k, n]) => `<button class="chip ${s.lang === k ? "on" : ""}" data-a="lang" data-v="${k}" style="${s.lang === k ? "" : "background:var(--soft)"}">${n}</button>`).join("")}</div></div></div>
    <div class="label">${esc(t("money_settings"))}</div>
    <div class="list"><div class="row">${sq("dollar", "#0D9488")}<span class="t grow">${esc(t("main_currency"))}</span><span class="t">֏ AMD</span></div>
      <div class="row" style="flex-direction:column;align-items:stretch;gap:10px;padding:14px 16px"><span class="t">${esc(t("other_curs"))}</span>
        <div class="chips">${others.map(c => `<button class="chip ${s.curs.includes(c) ? "on" : ""}" data-a="curToggle" data-v="${c}" style="${s.curs.includes(c) ? "" : "background:var(--soft)"}">${CURS[c]} ${c}</button>`).join("")}</div>
        <span class="s">${esc(t("other_curs_hint"))}</span></div>
      <button class="row" data-a="go" data-v="cats">${sq("receipt", "#EA580C")}<span class="t grow">${esc(t("cats_places"))}</span>${svg("chev", 2)}</button></div>
    ${s.curs.length ? `<div class="label">${esc(t("rates"))}</div><div class="list">${s.curs.map(c => `<label class="row"><span class="t grow">1 ${c}</span><input data-i="rate" data-c="${c}" inputmode="decimal" value="${esc(s.rates[c])}" style="border:0;outline:none;text-align:right;font-size:16px;font-weight:600;width:110px;background:transparent"><span class="t">֏</span></label>`).join("")}</div>
      <div class="hint">${esc(t("rates_hint"))}${s.ratesAt ? " " + esc(t("rates_updated", { d: dayLabel(ds(new Date(s.ratesAt))) })) : ""}</div>` : ""}
    <div class="label">${esc(t("privacy"))}</div>
    <div class="list"><div class="row">${sq("eye", "#0D9488")}<div class="grow"><div class="t">${esc(t("hd_title"))}</div><div class="s">${esc(t("hd_sub"))}</div></div><button class="toggle ${s.hide !== false ? "on" : ""}" data-a="hideToggle" aria-label="${esc(t("hd_title"))}"></button></div><div class="row">${sq("lock", "#DC2626")}<span class="t grow">${esc(t("pin_lock"))}</span><button class="toggle ${KEY ? "on" : ""}" data-a="pinToggle" aria-label="${esc(t("pin_lock"))}"></button></div></div>
    <div class="hint">${esc(t("pin_hint"))}</div>
    <div class="label">${esc(t("backup"))}</div>
    <div class="list"><button class="row" data-a="backup">${sq("down", "#2563EB")}<span class="t grow">${esc(t("save_backup"))}</span><span class="s">${esc(t("last_backup", { d: s.lastBackup ? dayLabel(ds(new Date(s.lastBackup))) : t("never") }))}</span></button>
      <button class="row" data-a="restore">${sq("up", "#7C3AED")}<span class="t grow">${esc(t("restore_backup"))}</span>${svg("chev", 2)}</button>
      <div class="row">${sq("bell", "#0284C7")}<span class="t grow">${esc(t("backup_reminder"))}</span><button class="toggle ${s.backupNudge === false ? "" : "on"}" data-a="nudgeToggle" aria-label="${esc(t("backup_reminder"))}"></button></div>
      <button class="row" data-a="go" data-v="snaps">${sq("repeat", "#CA8A04")}<span class="t grow">${esc(t("earlier_versions"))}</span>${svg("chev", 2)}</button></div>
    <div class="hint">${esc(t("stays_on_phone"))}</div>
    <div class="list"><button class="row" data-a="wipe" style="justify-content:center"><span class="t danger">${esc(t("delete_all"))}</span></button></div>
    <div class="hint" style="text-align:center">${esc(t("version", { v: APP_VERSION }))} · <button class="linkbtn" style="font-size:13px;padding:4px" data-a="go" data-v="log">${esc(t("storage_log"))}</button></div>
    <input type="file" id="restoreFile" accept=".json,application/json,text/plain" hidden></div>`;
}

function scrSnaps() {
  setTimeout(() => idbAll("snaps").then(list => {
    const el = $("#snaps"); if (!el) return;
    list = list.slice().reverse();
    el.innerHTML = list.length ? `<div class="list">${list.map(x => { const d = new Date(x.at); return `<button class="row" data-a="snapRestore" data-id="${x.id}"><div class="grow"><div class="t">${esc(dayLabel(ds(d)) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()))}</div><div class="s">${esc(snapLine(x.c))}</div></div>${svg("chev", 2)}</button>`; }).join("")}</div>` : `<div class="card empty">${esc(t("no_versions"))}</div>`;
  }).catch(e => { const el = $("#snaps"); if (el) el.innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }), 0);
  return `<div class="body sub">${topBack(t("settings"))}<h1 class="h1">${esc(t("earlier_versions"))}</h1><div class="hint">${esc(t("versions_hint"))}</div><div id="snaps"><div class="card empty">…</div></div></div>`;
}
const ACT_GROUP = k => /_(exp|inc)$/.test(k) || /budget/.test(k) || /_cat$/.test(k) || /^rec_|^wl_|^split|photo/.test(k) ? "money" : /note|place/.test(k) ? "notes" : /rem/.test(k) ? "rem" : /debt/.test(k) ? "debts" : /sav|^cr_|^dep_/.test(k) ? "sav" : /habit/.test(k) ? "habits" : "other";
const ACT_ICON = { money: "wallet", notes: "notes", rem: "clock", debts: "dollar", sav: "trend", habits: "check", other: "gear" };
function scrActivity() {
  const f = UI.actFilter || "all";
  const list = D.activity.slice().reverse().filter(a => f === "all" || ACT_GROUP(a.k) === f).slice(0, 400);
  const days = {}; list.forEach(a => { const d = ds(new Date(a.at)); (days[d] = days[d] || []).push(a); });
  const filters = [["all", t("all")], ["money", t("money")], ["debts", t("debts")], ["sav", t("savings")], ["notes", t("notes")], ["rem", t("reminders")], ["habits", t("habits")]];
  return `<div class="body sub">${topBack(t("settings"))}<h1 class="h1">${esc(t("activity"))}</h1>
    <div class="chips" style="flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px">${filters.map(([k, n]) => `<button class="chip ${f === k ? "on" : ""}" data-a="actFilter" data-v="${k}" style="flex:none">${esc(n)}</button>`).join("")}</div>
    ${Object.keys(days).length ? Object.keys(days).map(d => `<div class="label">${esc(dayLabel(d))}</div><div class="list">${days[d].map(a => { const g = ACT_GROUP(a.k), tm = new Date(a.at); return `<div class="row">${colIco(svg(ACT_ICON[g]), ACT_COLOR[g])}<div class="grow"><div class="t">${esc(L().act[a.k] || STR.en.act[a.k] || a.k)}</div>${a.d ? `<div class="s">${esc(actD(a))}</div>` : ""}</div><span class="s num">${pad2(tm.getHours())}:${pad2(tm.getMinutes())}</span></div>`; }).join("")}</div>`).join("") : `<div class="card empty">${esc(t("no_activity"))}</div>`}
  </div>`;
}
function scrHist() {
  const year = UI.histYear || new Date().getFullYear();
  const months = new Set(D.tx.map(x => ym(x.date))); months.add(curMonth());
  const years = [...new Set([...months].map(k => +k.slice(0, 4)))].sort();
  const list = [...months].filter(k => +k.slice(0, 4) === year && k <= curMonth()).sort().reverse();
  const row = k => {
    const exp = monthTx(k, "exp"), spent = sum(exp), inc = sum(monthTx(k, "inc"));
    const by = {}; exp.forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amount);
    const parts = Object.keys(by).sort((a, b) => by[b] - by[a]);
    const days = new Set(monthTx(k).map(x => x.date)).size;
    return `<button class="row" data-a="go" data-v="month" data-id="${k}" style="flex-direction:column;align-items:stretch;gap:8px;padding:14px 16px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="t">${esc(L().months[+k.slice(5) - 1])} ${k === curMonth() ? `<span class="s" style="font-weight:500">${esc(t("so_far"))}</span>` : ""}</span><span style="display:flex;align-items:center;gap:6px"><span class="t num">${fmt(spent)}</span>${svg("chev", 2)}</span></div>
      <div style="display:flex;height:8px;border-radius:4px;overflow:hidden;gap:2px;background:var(--trk)">${parts.map(id => `<span style="width:${by[id] / spent * 100}%;background:${catColor(catOf(id))}"></span>`).join("")}</div>
      <div style="display:flex;justify-content:space-between"><span class="s">${esc(days === 1 ? t("one_day_entries") : t("n_days_entries", { n: days }))}</span>${inc ? `<span class="s num pos" style="font-weight:600">${fmtH(inc, true)}</span>` : ""}</div></button>`;
  };
  return `<div class="body sub">${topBack(t("back"), years.length > 1 ? `<div class="chips">${years.map(y => `<button class="chip ${y === year ? "on" : ""}" data-a="histYear" data-v="${y}">${y}</button>`).join("")}</div>` : `<span class="pill" style="height:36px">${year}</span>`)}
    <h1 class="h1">${esc(t("history"))}</h1><div class="hint">${esc(t("hist_hint"))}</div>
    <div class="list">${list.map(row).join("")}</div></div>`;
}
function scrMonth(k) {
  const [y, m] = k.split("-").map(Number), first = new Date(y, m - 1, 1), nd = new Date(y, m, 0).getDate();
  const exp = monthTx(k, "exp"), inc = monthTx(k, "inc");
  const byDay = {}; exp.forEach(x => byDay[x.date] = (byDay[x.date] || 0) + x.amount);
  const max = Math.max(1, ...Object.values(byDay)), now = today();
  let cells = ""; const lead = (first.getDay() + 6) % 7;
  for (let i = 0; i < lead; i++) cells += `<span></span>`;
  for (let d = 1; d <= nd; d++) {
    const key = k + "-" + pad2(d), v = byDay[key] || 0, future = key > now, r = v / max;
    const bg = future ? "var(--future)" : !v ? "var(--soft)" : r > 0.66 ? "#16A34A" : "rgba(22,163,74," + (0.18 + r * 0.6).toFixed(2) + ")";
    const ink = future ? "var(--faint)" : v && r > 0.66 ? "#FFF" : "var(--ink)";
    cells += `<button data-a="go" data-v="day" data-id="${key}" ${future ? "disabled" : ""} style="height:40px;border-radius:10px;border:0;background:${bg};color:${ink};font-size:14px;font-weight:600;${key === now ? "box-shadow:0 0 0 2px var(--ink);" : ""}">${d}</button>`;
  }
  const days = [...new Set(monthTx(k).map(x => x.date))].sort().reverse();
  const wd = L().wd; const head = [1, 2, 3, 4, 5, 6, 0].map(i => `<span class="s">${esc(wd[i])}</span>`).join("");
  return `<div class="body sub">${topBack(t("history"))}<h1 class="h1">${esc(L().months[m - 1] + " " + y)}</h1>
    ${revLink(k)}
    <div class="tiles two"><div class="card" style="padding:16px"><div class="s">${esc(t("spent"))}</div><div class="t num" style="font-size:20px">${fmtH(sum(exp))}</div></div>
      <div class="card" style="padding:16px"><div class="s">${esc(t("income"))}</div><div class="t num pos" style="font-size:20px">${fmtH(sum(inc), true)}</div></div></div>
    <div class="card" style="padding:14px 12px;display:flex;flex-direction:column;gap:8px">
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center">${head}</div>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px">${cells}</div></div>
    ${days.length ? `<div class="label">${esc(t("days"))}</div><div class="list">${days.map(d => {
      const list = monthTx(k).filter(x => x.date === d), sp = sum(list.filter(x => x.kind === "exp" && !x.debt)), ic = sum(list.filter(x => x.kind === "inc" && !x.debt));
      const dots = [...new Set(list.map(x => x.cat))].slice(0, 6).map(id => `<span style="width:8px;height:8px;border-radius:4px;background:${catColor(catOf(id))}"></span>`).join("");
      const dd = parseD(d);
      return `<button class="row" data-a="go" data-v="day" data-id="${d}"><div class="grow"><div class="t">${esc(L().wd_long[dd.getDay()] + ", " + shortDay(d))}${d === now ? " · " + esc(t("today")).toLowerCase() : ""}</div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:4px">${dots}<span class="s">${esc(list.length === 1 ? t("one_entry") : t("n_entries", { n: list.length }))}</span></div></div>
        <div class="end"><div class="t num">${sp ? fmt(sp) : ""}</div>${ic ? `<div class="s num pos" style="font-weight:600">${fmtH(ic, true)}</div>` : ""}</div>${svg("chev", 2)}</button>`;
    }).join("")}</div>` : `<div class="card empty">${esc(t("no_tx", { m: L().months[m - 1] }))}</div>`}</div>`;
}
function scrDay(d) {
  const list = D.tx.filter(x => x.date === d).sort((a, b) => (a.time || "").localeCompare(b.time || "") || a.at - b.at);
  const sp = sum(list.filter(x => x.kind === "exp" && !x.debt)), ic = sum(list.filter(x => x.kind === "inc" && !x.debt));
  const acts = D.activity.filter(a => ds(new Date(a.at)) === d && !/_(exp|inc)$/.test(a.k));
  const dd = parseD(d);
  return `<div class="body sub">${topBack(L().months[dd.getMonth()])}
    <div style="padding:0 4px"><div class="over">${esc(L().wd_long[dd.getDay()])}</div><h1 class="h1" style="padding:0">${esc(dd.getDate() + " " + L().months[dd.getMonth()])}</h1></div>
    <div class="tiles two"><div class="card" style="padding:16px"><div class="s">${esc(t("spent"))}</div><div class="t num" style="font-size:20px">${fmt(sp)}</div></div>
      <div class="card" style="padding:16px"><div class="s">${esc(t("income"))}</div><div class="t num ${ic ? "pos" : "faint"}" style="font-size:20px">${fmtH(ic, true)}</div></div></div>
    <div class="label">${esc(t("money"))}</div>
    ${list.length ? `<div class="list">${list.map(x => { const c = catOf(x.cat); return `<button class="row" data-a="editTx" data-id="${x.id}">${catIco(c)}<div class="grow"><div class="t clip">${esc(x.note || catName(c))}</div><div class="s clip">${esc(catName(c))}${x.time ? " · " + x.time : ""}</div></div>
      <div class="end"><div class="t num ${x.kind === "inc" ? "pos" : ""}">${txAmt(x)}</div>${x.orig != null && x.cur !== "AMD" ? `<div class="s num">${esc(txOrig(x))}</div>` : ""}</div></button>`; }).join("")}</div>` : `<div class="card empty">${esc(t("nothing_day"))}</div>`}
    ${acts.length ? `<div class="label">${esc(t("also_day"))}</div><div class="list">${acts.map(a => { const g = ACT_GROUP(a.k), tm = new Date(a.at); return `<div class="row">${colIco(svg(ACT_ICON[g]), ACT_COLOR[g])}<div class="grow"><div class="t">${esc(L().act[a.k] || STR.en.act[a.k] || a.k)}</div>${a.d ? `<div class="s">${esc(actD(a))}</div>` : ""}</div><span class="s num">${pad2(tm.getHours())}:${pad2(tm.getMinutes())}</span></div>`; }).join("")}</div>` : ""}
  </div>`;
}
function snapLine(c) { if (!c) return ""; return [[c.tx, "sl_tx"], [c.debts, "sl_debts"], [c.savings, "sl_sav"], [c.notes, "sl_notes"], [c.rem, "sl_rem"], [c.habits, "sl_hab"]].map(([n, k]) => t(k, { n })).join(" · "); }
function scrLog() {
  setTimeout(() => idbAll("log").then(list => {
    const el = $("#logl"); if (!el) return;
    el.textContent = list.slice(-150).reverse().map(x => { const d = new Date(x.at); return ds(d).slice(5) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds()) + "  " + x.msg; }).join("\n") || "—";
  }), 0);
  return `<div class="body sub">${topBack(t("settings"))}<h1 class="h1">${esc(t("storage_log"))}</h1><div class="hint">${esc(t("log_hint"))}</div><pre id="logl" class="card" style="font-size:11px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;margin:0">…</pre></div>`;
}

let NEWCAT = { name: "", icon: "star" };
function scrCats() {
  const seg = UI.catSeg, isPlace = seg === "places";
  const list = isPlace ? D.places.slice() : sortedCats(seg);
  const u = isPlace ? {} : (() => { const m = {}; D.tx.forEach(x => { if (x.kind === seg) m[x.cat] = (m[x.cat] || 0) + 1; }); return m; })();
  const sub = c => { if (isPlace) { if (c.id === "debts") return ""; const n = D.notes.filter(x => x.place === c.id).length; return n === 1 ? t("one_note") : t("n_notes", { n }); } const n = u[c.id] || 0; return n === 0 ? t("not_used") : n === 1 ? t("used_once") : t("used_n", { n }); };
  return `<div class="body sub">${topBack(t("back"), `<button class="act" data-a="pop">${esc(t("done"))}</button>`)}<h1 class="h1">${esc(t("categories"))}</h1>
    <div class="seg">${[["exp", t("expenses_tab")], ["inc", t("income_tab")], ["places", t("places_tab")]].map(([k, n]) => `<button class="${seg === k ? "on" : ""}" data-a="catSeg" data-v="${k}">${esc(n)}</button>`).join("")}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:12px;padding:16px"><span class="t">${esc(isPlace ? t("new_place") : t("new_category"))}</span>
      <div style="display:flex;gap:10px;align-items:center">${isPlace && !isClassic() ? `<span class="emo" style="width:44px;height:44px;border-radius:22px;font-size:22px;background:var(--acc-soft)">${NEWCAT.emoji || "📝"}</span>` : `<span class="ico dark" id="newIco" style="width:44px;height:44px;border-radius:22px">${svg(NEWCAT.icon)}</span>`}
        <input class="input" style="flex:1;min-width:0" data-i="newcat" value="${esc(NEWCAT.name)}" placeholder="${esc(t("name_ph"))}" maxlength="30">
        <button class="chip on" data-a="addCat" style="height:44px;border-radius:12px">${esc(t("add"))}</button></div>
      <span class="s">${esc(isPlace && !isClassic() ? t("pick_emoji") : t("pick_icon"))}</span>
      ${isPlace && !isClassic() ? `<div class="iconpick">${EMOJIS.map(e => `<button class="${(NEWCAT.emoji || "📝") === e ? "on" : ""}" data-a="pickEmoji" data-v="${e}" style="font-size:20px">${e}</button>`).join("")}</div>` : ""}
      <div class="iconpick" ${isPlace && !isClassic() ? 'style="display:none"' : ""}>${PICK_ICONS.map(i => `<button class="${NEWCAT.icon === i ? "on" : ""}" data-a="pickIcon" data-v="${i}" aria-label="${i}">${svg(i)}</button>`).join("")}</div></div>
    ${isPlace ? "" : `<div class="label">${esc(t("most_used"))}</div>`}
    <div class="list">${list.map(c => `<div class="row">${FIXED.includes(c.id) ? `<span style="width:26px"></span>` : `<button class="minus" data-a="delCat" data-id="${c.id}" aria-label="${esc(t("delete"))} ${esc(catName(c))}">−</button>`}
      ${isPlace ? placeIco(c, 40) : catIco(c)}<div class="grow"><div class="t">${esc(catName(c))}</div>${sub(c) ? `<div class="s">${esc(sub(c))}</div>` : ""}</div></div>`).join("")}</div>
    <div class="hint">${esc(isPlace ? t("place_delete_hint") : t("cat_delete_hint"))}</div></div>`;
}

/* ---------------- section colours ---------------- */
// one calm colour per section: [light colour, light text, dark colour, dark text]
const ACCENT = { today: ["#16A34A", "#15803D", "#22C55E", "#4ADE80"], notes: ["#D97706", "#B45309", "#F59E0B", "#FBBF24"], rem: ["#2563EB", "#1D4ED8", "#3B82F6", "#60A5FA"], money: ["#0D9488", "#0F766E", "#14B8A6", "#2DD4BF"], habits: ["#7C3AED", "#6D28D9", "#8B5CF6", "#A78BFA"] };
function sectionNow() {
  const top = UI.stack[UI.stack.length - 1];
  if (!top) return UI.tab;
  const v = top[0];
  if (["debts", "debt", "place", "note"].includes(v)) return "notes";
  if (["savings", "wallet", "coin", "hist", "month", "day", "stmt", "recur", "budgets", "trends", "trcmp", "trcat", "search"].includes(v)) return "money";
  if (v === "cats") return UI.catSeg === "places" ? "notes" : "money";
  return "today";
}
function setAccent(sec, el) {
  el = el || document.documentElement;
  const dark = document.documentElement.classList.contains("dark"), a = ACCENT[sec] || ACCENT.today;
  if (isClassic()) { el.style.setProperty("--acc", "var(--ink)"); el.style.setProperty("--acc-ink", "var(--ink)"); el.style.setProperty("--acc-soft", "var(--soft)"); el.style.setProperty("--on-acc", "var(--on-ink)"); return; }
  const c = dark ? a[2] : a[0], n = parseInt(c.slice(1), 16);
  el.style.setProperty("--acc", c); el.style.setProperty("--acc-ink", dark ? a[3] : a[1]);
  el.style.setProperty("--acc-soft", "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + (dark ? 0.2 : 0.12) + ")"); el.style.setProperty("--on-acc", "#FFFFFF");
}

/* ---------------- light / dark ---------------- */
const darkQuery = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
function themeSetting() { return (D && D.settings.theme) || localStorage.getItem("pocket.theme") || "auto"; }
function applyTheme() {
  const th = themeSetting(), dark = th === "dark" || (th === "auto" && darkQuery && darkQuery.matches);
  document.documentElement.classList.toggle("dark", !!dark);
  document.documentElement.classList.toggle("classic", isClassic());
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", dark ? "#0E0F12" : "#F5F5F7");
}
if (darkQuery) { const f = () => applyTheme(); if (darkQuery.addEventListener) darkQuery.addEventListener("change", f); else if (darkQuery.addListener) darkQuery.addListener(f); }

/* ---------------- render ---------------- */
function render() {
  if (!D) return;
  document.documentElement.lang = D.settings.lang;
  applyTheme(); setAccent(sectionNow());
  const top = UI.stack[UI.stack.length - 1];
  let html;
  if (top) {
    const [v, id] = top;
    html = v === "settings" ? scrSettings() : v === "debts" ? scrDebts() : v === "snaps" ? scrSnaps() : v === "recur" ? scrRecur() : v === "budgets" ? scrBudgets() : v === "trends" ? scrTrends() : v === "trcmp" ? scrTrCmp() : v === "trcat" ? scrTrCat(id) : v === "search" ? scrSearch() : v === "stmt" ? scrStmt() : v === "hist" ? scrHist() : v === "month" ? scrMonth(id) : v === "day" ? scrDay(id) : v === "activity" ? scrActivity() : v === "log" ? scrLog() : v === "debt" ? scrDebt(id) : v === "review" ? scrReview(id) : v === "wallet" ? scrWallet() : v === "savings" ? scrSavings() : v === "coin" ? scrCoin(id) : v === "cats" ? scrCats() : v === "place" ? scrPlace(id) : v === "note" ? scrNote(id) : "";
  } else {
    html = { today: scrToday, notes: scrNotes, rem: scrRem, money: scrMoney, habits: scrHabits }[UI.tab]() +
      `<button class="fab" data-a="fab" aria-label="${esc(t("add"))}">${svg("plus", 2.4)}</button>` + tabbar();
  }
  document.getElementById("app").innerHTML = html;
}
function go(v, id) { UI.stack.push([v, id]); render(); window.scrollTo(0, 0); }
function pop() {
  const top = UI.stack.pop();
  if (top && top[0] === "note") {
    const n = D.notes.find(x => x.id === top[1]);
    if (n && !n.title.trim() && !n.body.trim() && !(n.items && n.items.some(i => i.text.trim()))) D.notes = D.notes.filter(x => x !== n);
    else if (n && n.fresh) { delete n.fresh; act("add_note", n.title || t("untitled")); }
    else if (n && n.edited) { delete n.edited; act("edit_note", n.title || t("untitled")); }
    save();
  }
  render(); window.scrollTo(0, 0);
}

/* ================= sheets ================= */
let QA = null;
function openAdd(kind, opts) {
  opts = opts || {};
  QA = { kind, amount: "", cur: "AMD", amd: "", amdTouched: false, cat: null, note: "", date: today(), allCats: false, editId: null, title: "", body: "", place: opts.place || "personal", text: "", rdate: today(), rtime: "", rep: "none" };
  if (opts.tx) { const x = opts.tx; Object.assign(QA, { kind: x.kind, editId: x.id, cur: x.cur || "AMD", amount: inAmt(x.cur && x.cur !== "AMD" ? x.orig : x.amount), amd: inAmt(x.amount), amdTouched: true, cat: x.cat, note: x.note, date: x.date }); }
  if (opts.rem) { const r = opts.rem; Object.assign(QA, { kind: "rem", editId: r.id, text: r.text, rdate: r.date, rtime: r.time, rep: r.rep || "none" }); }
  if (kind === "rem" && !opts.rem) { const d = new Date(Date.now() + 3600e3); QA.rtime = pad2(d.getHours()) + ":00"; QA.rdate = ds(d); }
  openSheet(sheetAdd);
  setTimeout(() => { const f = $(QA.kind === "exp" || QA.kind === "inc" ? "#qaAmount" : QA.kind === "note" ? "#qaTitle" : "#qaText"); if (f && !QA.editId) f.focus(); }, 280);
}
function sheetAdd() {
  const q = QA, money = q.kind === "exp" || q.kind === "inc";
  const kinds = q.editId ? [] : [["exp", t("expense")], ["inc", t("income")], ["note", t("note_kind")], ["rem", t("reminder_kind")]];
  let body = "";
  if (money) {
    const curs = ["AMD"].concat(D.settings.curs);
    const cats = sortedCats(q.kind), showN = 7, shown = q.allCats || cats.length <= showN + 1 ? cats : cats.slice(0, showN);
    if (!q.cat) q.cat = cats[0] && cats[0].id;
    body = `<div style="background:var(--bg);border-radius:24px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:12px">
        <span class="over">${esc(q.kind === "exp" ? t("expense") : t("income"))}</span>
        <div style="display:flex;align-items:center;justify-content:center;gap:4px;width:100%"><span style="font-size:36px;font-weight:700;color:var(--faint)">${CURS[q.cur]}</span><input id="qaAmount" class="amount amt" data-q="amount" inputmode="decimal" placeholder="0" value="${esc(q.amount)}" style="width:70%;text-align:left"></div>
        ${curs.length > 1 ? `<div class="chips" style="justify-content:center">${curs.map(c => `<button class="chip ${q.cur === c ? "on" : ""}" style="${q.cur === c ? "" : "background:var(--card)"}" data-a="qaCur" data-v="${c}">${CURS[c]} ${c}</button>`).join("")}</div>` : ""}</div>
      ${q.cur !== "AMD" ? `<label class="field" style="border:1.5px solid var(--ink);background:var(--card)"><span class="s">${esc(t("paid_in_dram"))}</span><input id="qaAmd" class="amt" data-q="amd" inputmode="decimal" value="${esc(q.amd)}" placeholder="0"><span class="s" style="margin-top:4px">${esc(t("rate_hint", { c: q.cur, r: rate(q.cur) }))}</span></label>${walOn() ? `<div class="hint" id="qaFrom">${esc(qaFrom())}</div>` : ""}` : ""}
      <div class="sec" style="margin:0"><span class="label" style="margin:0;padding:0">${esc(t("most_used"))}</span><button class="act" style="padding:0;font-size:14px" data-a="qaEditCats">${esc(t("edit"))}</button></div>
      <div class="catgrid">${shown.map(c => `<button class="cat ${q.cat === c.id ? "on" : ""}" data-a="qaCat" data-v="${c.id}">${q.cat === c.id ? `<span class="ico" style="background:${catColor(c)};color:#FFF">${svg(c.icon, 1.9)}</span>` : catIco(c)}<span>${esc(catName(c))}</span></button>`).join("")}
        ${shown.length < cats.length ? `<button class="cat" data-a="qaAllCats"><span class="ico">${svg("dots")}</span><span>${esc(t("more"))}</span></button>` : ""}</div>
      <label class="field"><span class="s">${esc(t("note_field"))}</span><input data-q="note" value="${esc(q.note)}" maxlength="80"></label>
      <div style="display:flex;gap:10px;align-items:stretch"><label class="field" style="flex:1;min-width:0"><span class="s">${esc(t("date"))}</span><input type="date" data-q="date" value="${esc(q.date)}" max="${addDays(today(), 366)}"></label>
      ${!q.editId && q.kind === "exp" ? `<button class="splitbtn acclink" data-a="split" aria-label="${esc(t("split"))}">${svg("user", 2)}<span>${esc(t("split_short"))}</span></button>` : ""}</div>
      ${q.editId ? (() => { const x = D.tx.find(y => y.id === q.editId); return `<div class="label" style="margin:0">${esc(t("receipt"))}</div>
        ${x && x.photo ? `<div style="display:flex;gap:10px;align-items:center"><button data-a="viewPhoto" class="rcpt" aria-label="${esc(t("receipt"))}"><img id="rcptImg" alt=""></button><button class="linkbtn danger" data-a="delPhoto">${esc(t("remove_photo"))}</button></div>`
          : `<button class="rcpt add" data-a="addPhoto">${svg("plus", 2)}<span>${esc(t("add_photo"))}</span></button>`}
        <div class="hint">${esc(t("photo_hint"))}</div><input type="file" id="rcptFile" accept="image/*" hidden>`; })() : ""}`;
  } else if (q.kind === "note") {
    body = `<label class="field accf"><span class="s">${esc(t("title"))}</span><input id="qaTitle" data-q="title" value="${esc(q.title)}"></label>
      <label class="field accf"><textarea data-q="body" rows="5" placeholder="${esc(t("text_ph"))}" style="min-height:120px">${esc(q.body)}</textarea></label>
      <button class="linkbtn acclink" data-a="qaList" style="display:flex;align-items:center;gap:8px;padding:2px 4px"><span class="box ${q.list ? "on" : ""}" style="width:20px;height:20px">${q.list ? svg("check", 3) : ""}</span>${esc(t("make_checklist"))}</button>
      <div class="label" style="margin:0">${esc(t("place"))}</div>
      <div class="chips">${D.places.filter(p => p.id !== "debts").map(p => `<button class="chip ${q.place === p.id ? "on" : ""}" data-a="qaPlace" data-v="${p.id}">${isClassic() ? svg(p.icon) : placeEmoji(p)} ${esc(catName(p))}</button>`).join("")}</div>`;
  } else {
    const quick = [["hour", t("in_hour")], ["eve", t("this_evening")], ["morn", t("tomorrow_morning")]];
    body = `<label class="field accf"><span class="s">${esc(t("what"))}</span><input id="qaText" data-q="text" value="${esc(q.text)}" maxlength="120"></label>
      <div class="label" style="margin:0">${esc(t("when"))}</div>
      <div class="chips">${quick.map(([k, n]) => `<button class="chip ${q.quick === k ? "on" : ""}" data-a="qaQuick" data-v="${k}">${esc(n)}</button>`).join("")}</div>
      <div class="tiles two"><label class="field"><span class="s">${esc(t("date"))}</span><input type="date" data-q="rdate" value="${esc(q.rdate)}" data-unquick="1"></label>
        <label class="field"><span class="s">${esc(t("time"))}</span><input type="time" data-q="rtime" value="${esc(q.rtime)}"></label></div>
      <div class="label" style="margin:0">${esc(t("repeat"))}</div>
      <div class="chips">${["none", "day", "week", "month"].map(r => `<button class="chip ${q.rep === r ? "on" : ""}" data-a="qaRep" data-v="${r}">${esc(t("rep_" + r))}</button>`).join("")}</div>
      ${q.editId ? `<button class="secondary" data-a="ics">${svg("bell")} ${esc(t("add_to_calendar"))}</button><div class="hint">${esc(t("calendar_hint"))}</div>` : ""}`;
  }
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(q.editId ? t("edit") : t("new"))}</b><button class="act" style="font-weight:700" data-a="qaSave">${esc(t("save"))}</button></div>
    ${kinds.length ? `<div class="seg">${kinds.map(([k, n]) => `<button class="${q.kind === k ? "on" : ""}" data-a="qaKind" data-v="${k}">${esc(n)}</button>`).join("")}</div>` : ""}
    ${body}<button class="primary" data-a="qaSave">${esc(t("save"))}</button>
    ${q.editId ? `<button class="secondary danger" data-a="qaDelete">${esc(t("delete"))}</button>` : ""}`;
}
function qaAutoAmd() { if (!QA || QA.amdTouched || QA.cur === "AMD") return; const v = amt(QA.amount) * rate(QA.cur); QA.amd = v ? inAmt(Math.round(v)) : ""; const f = $("#qaAmd"); if (f) f.value = QA.amd; }
function qaSave() {
  const q = QA;
  if (q.kind === "exp" || q.kind === "inc") {
    const a = amt(q.amount); if (a <= 0) { toast(t("enter_amount")); return; }
    const amd = q.cur === "AMD" ? a : amt(q.amd); if (amd <= 0) { toast(t("enter_amount")); return; }
    const old = q.editId && D.tx.find(x => x.id === q.editId);
    const x = old || { id: uid(), at: Date.now(), time: q.date === today() ? nowTime() : "" }, walW = walPick(q.kind, q.cur, a, old);
    Object.assign(x, { kind: q.kind, amount: Math.round(amd * 100) / 100, cur: q.cur, orig: q.cur === "AMD" ? null : a, cat: q.cat || (q.kind === "exp" ? "other" : "other_in"), note: q.note.trim(), date: q.date || today() });
    if (walW) x.w = walW; else delete x.w;
    if (!old) D.tx.push(x);
    if (!old) { UI.month = null; }
    act((old ? "edit_" : "add_") + x.kind, txLine(x) + (x.date !== today() ? " · " + shortDay(x.date) : ""));
  } else if (q.kind === "note") {
    if (!q.title.trim() && !q.body.trim()) { closeSheet(); return; }
    const items = q.list ? q.body.split("\n").map(x => x.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean).map(text => ({ text, done: false })) : null;
    D.notes.push({ id: uid(), title: q.title.trim(), body: q.list ? "" : q.body, items, place: q.place, pinned: false, at: Date.now() });
    act("add_note", q.title.trim() || q.body.trim().slice(0, 40));
  } else {
    if (!q.text.trim()) { toast(t("enter_text")); return; }
    const old = q.editId && D.reminders.find(x => x.id === q.editId);
    const r = old || { id: uid(), done: false, doneAt: null };
    Object.assign(r, { text: q.text.trim(), date: q.rdate || "", time: q.rdate ? q.rtime || "" : "", rep: q.rdate ? q.rep : "none" });
    if (!old) D.reminders.push(r);
    act(old ? "edit_rem" : "add_rem", r.text + (r.date ? " · " + remDueLabel(r) : ""));
  }
  save(); closeSheet(); render(); toast(t("saved"));
}

function sheetBudget() {
  const k = UI.month || curMonth(), cur = D.settings.budgets[k];
  const last = cur || Object.keys(D.settings.budgets).sort().map(x => D.settings.budgets[x]).pop() || "";
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("budget_for", { m: monthName(k) }))}</b><span style="width:60px"></span></div>
    <label class="field"><span class="s">${esc(t("budget_amount"))}</span><input id="bAmt" class="amt" inputmode="decimal" value="${esc(inAmt(last))}" placeholder="250.000"></label>
    <button class="primary" data-a="budgetSave">${esc(t("save"))}</button>
    ${cur ? `<button class="secondary danger" data-a="budgetDel">${esc(t("remove_budget"))}</button>` : ""}`;
}

let HB = null;
function sheetHabit() {
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(HB.id ? t("edit") : t("new_habit").replace("+ ", ""))}</b><span style="width:60px"></span></div>
    <label class="field"><span class="s">${esc(t("habit_name"))}</span><input id="hName" value="${esc(HB.name)}" maxlength="30"></label>
    <div class="label" style="margin:0">${esc(t("how_often"))}</div>
    <div class="chips">${[7, 6, 5, 4, 3, 2, 1].map(n => `<button class="chip ${HB.per === n ? "on" : ""}" data-a="hbPer" data-v="${n}">${esc(n === 7 ? t("every_day") : t("per_week_n", { n }))}</button>`).join("")}</div>
    ${wkHabitRow()}
    <div class="label" style="margin:0">${esc(t("pick_icon"))}</div>
    <div class="iconpick">${HABIT_ICONS.map(i => `<button class="${HB.icon === i ? "on" : ""}" data-a="hbIcon" data-v="${i}" aria-label="${i}" style="${HB.icon === i ? `background:${HB.color};color:#FFF` : ""}">${svg(i)}</button>`).join("")}</div>
    <div class="label" style="margin:0">${esc(t("colour"))}</div>
    <div class="iconpick">${HABIT_COLORS.map(c => `<button data-a="hbColor" data-v="${c}" aria-label="${c}" style="background:${c};${HB.color === c ? "box-shadow:0 0 0 3px var(--card),0 0 0 5px " + c : ""}"></button>`).join("")}</div>
    <button class="primary" data-a="hbSave">${esc(t("save"))}</button>${HB.id ? `<button class="secondary danger" data-a="hbDel">${esc(t("delete"))}</button>` : ""}`;
}

let DB = null;
function countRow(on, dir, isMore) {
  const out = (dir === "in") === isMore;
  return `<div class="row" style="background:var(--soft);border-radius:16px"><div class="grow"><div class="t">${esc(t("count_money"))}</div><div class="s">${esc(t(out ? "count_as_exp" : "count_as_inc"))}${dir === "in" && !isMore ? ". " + esc(t("wl_forgive")) : ""}</div></div><button class="toggle ${on ? "on" : ""}" data-a="toggleCount" aria-label="${esc(t("count_money"))}"></button></div>`;
}
function sheetDebt() {
  const isNew = !DB.id;
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(isNew ? t("new_debt") : t("edit"))}</b><span style="width:60px"></span></div>
    ${isNew ? `<div class="seg"><button class="${DB.dir === "in" ? "on" : ""}" data-a="dbDir" data-v="in">${esc(t("their_debt"))}</button><button class="${DB.dir === "out" ? "on" : ""}" data-a="dbDir" data-v="out">${esc(t("my_debt"))}</button></div>` : ""}
    <label class="field"><span class="s">${esc(t("person"))}</span><input id="dbName" data-d="name" value="${esc(DB.name)}" maxlength="40"></label>
    ${isNew ? `<label class="field"><span class="s">${esc(t("amount"))} (֏)</span><input id="dbAmt" data-d="amount" class="amt" inputmode="decimal" value="${esc(DB.amount)}"></label>` : ""}
    <label class="field"><span class="s">${esc(t("what_for"))}</span><input id="dbNote" data-d="note" value="${esc(DB.note)}" maxlength="80"></label>
    ${isNew ? `<label class="field"><span class="s">${esc(t("date"))}</span><input id="dbDate" data-d="date" type="date" value="${esc(DB.date)}"></label>${countRow(DB.count, DB.dir, true)}` : ""}
    <button class="primary" data-a="dbSave">${esc(t("save"))}</button>
    ${isNew ? "" : `<button class="secondary danger" data-a="dbDel">${esc(t("delete_debt_btn"))}</button>`}`;
}
let MV = null;
function sheetMove() {
  const x = D.debts.find(y => y.id === MV.debt), more = MV.kind === "more";
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t((x.dir === "in" ? "in_" : "out_") + MV.kind))}</b><span style="width:60px"></span></div>
    <label class="field"><span class="s">${esc(t("amount"))} (֏)</span><input id="mvAmt" data-m="amount" class="amt" inputmode="decimal" value="${esc(MV.amount)}"></label>
    ${more ? "" : `<div class="chips"><button class="chip" data-a="mvFull">${esc(t("full_amount", { a: fmt(x.amount) }))}</button></div>`}
    <label class="field"><span class="s">${esc(t("note_field"))}</span><input data-m="note" value="${esc(MV.note)}" maxlength="80"></label>
    <label class="field"><span class="s">${esc(t("date"))}</span><input type="date" data-m="date" value="${esc(MV.date)}"></label>
    ${countRow(MV.count, x.dir, more)}
    <button class="primary" data-a="mvSave">${esc(t("save"))}</button>`;
}
// Money for a debt: lending or paying back is money out (expense), borrowing or being paid back is money in (income).
function debtTx(x, m) {
  const out = (x.dir === "in") === (m.amt > 0);
  const tx = { id: uid(), kind: out ? "exp" : "inc", amount: Math.abs(m.amt), cur: "AMD", orig: null, cat: out ? "loans" : "loans_in", note: x.name + (m.note ? " · " + m.note : ""), date: m.date, time: m.date === today() ? nowTime() : "", at: Date.now(), debt: x.id, move: m.id };
  D.tx.push(tx); m.tx = tx.id;
}
function recalc(x) {
  x.amount = Math.round(x.moves.reduce((s, m) => s + m.amt, 0) * 100) / 100;
  const was = x.done; x.done = x.amount <= 0;
  if (x.done && !was) x.doneAt = Date.now(); if (!x.done) x.doneAt = null;
}

let SV = null;
function sheetSaving() {
  const fx = SV.g === "stock" || SV.g === "crypto";
  const curs = ["AMD"].concat(D.settings.curs.length ? D.settings.curs : ["USD"]);
  let fields = "";
  if (fx && SV.coin) {
    fields = crPicker() + crCoinFields();
  } else if (fx) {
    fields = `${crPicker()}<div class="chips">${curs.map(c => `<button class="chip ${SV.cur === c ? "on" : ""}" data-a="svCur" data-v="${c}">${CURS[c]} ${c}</button>`).join("")}</div>
      <label class="field"><span class="s">${esc(t("value_now"))} (${SV.cur})</span><input id="svOrig" class="amt" data-s="orig" inputmode="decimal" value="${esc(SV.orig)}"></label>
      ${SV.cur !== "AMD" ? `<label class="field" style="border:1.5px solid var(--ink);background:var(--card)"><span class="s">≈ ֏</span><input id="svAmd" class="amt" data-s="amd" inputmode="decimal" value="${esc(SV.amd)}"><span class="s" style="margin-top:4px">${esc(t("rate_hint", { c: SV.cur, r: rate(SV.cur) }))}</span></label>` : ""}`;
  } else if (SV.g === "dep") {
    const adds = SV.adds || [];
    const addSum = adds.reduce((s2, a) => s2 + a.amd, 0);
    fields = `<label class="field"><span class="s">${esc(adds.length ? t("dep_started_with") : t("amount"))} (֏)</span><input class="amt" data-s="amd" inputmode="decimal" value="${esc(SV.amd)}"></label>
      <label class="field"><span class="s">${esc(t("interest"))}</span><input data-s="rate" inputmode="decimal" value="${esc(SV.rate)}"></label>
      <div class="tiles two"><label class="field"><span class="s">${esc(t("started"))}</span><input type="date" data-s="start" value="${esc(SV.start)}"></label>
      <label class="field"><span class="s">${esc(t("ends"))}</span><input type="date" data-s="ends" value="${esc(SV.ends)}"></label></div>
      <div class="label" style="margin:4px 0 0">${esc(t("dep_added_later"))}</div>
      ${adds.length ? `<div class="list" style="background:var(--bg)">${adds.map((a, i) => `<div class="row"><div class="grow"><div class="t num">+${esc(fmt(a.amd))}</div><div class="s">${esc(yDay(a.date))}</div></div><button class="minus" data-a="depDel" data-v="${i}" aria-label="${esc(t("delete"))}">−</button></div>`).join("")}
        <div class="row"><div class="grow s">${esc(t("dep_total_now"))}</div><span class="t num">${esc(fmt(amt(SV.amd) + addSum))}</span></div></div>` : ""}
      <div style="display:flex;gap:8px;align-items:stretch"><label class="field" style="flex:1.3;min-width:0"><span class="s">${esc(t("dep_add_amt"))}</span><input class="amt" data-s="addAmt" inputmode="decimal" value="${esc(SV.addAmt || "")}" placeholder="0"></label>
      <label class="field" style="flex:1;min-width:0"><span class="s">${esc(t("date"))}</span><input type="date" data-s="addDate" value="${esc(SV.addDate || today())}" max="${today()}"></label></div>
      <button class="secondary" data-a="depAdd" style="margin:0">+ ${esc(t("dep_add_btn"))}</button>
      <div class="hint">${esc(t("dep_hint2"))}</div>`;
  } else {
    fields = `<label class="field"><span class="s">${esc(t("saved_so_far"))}</span><input class="amt" data-s="amd" inputmode="decimal" value="${esc(SV.amd)}"></label>
      <label class="field"><span class="s">${esc(t("target"))}</span><input class="amt" data-s="target" inputmode="decimal" value="${esc(SV.target)}"></label>`;
  }
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(SV.id ? t("edit_saving") : t("new_saving"))}</b><button class="act" style="font-weight:700" data-a="svSave">${esc(t("save"))}</button></div>
    <div class="seg">${SGROUPS.map(([g, n]) => `<button class="${SV.g === g ? "on" : ""}" data-a="svGroup" data-v="${g}">${esc(t(n))}</button>`).join("")}</div>
    <label class="field"><span class="s">${esc(t("name"))}</span><input data-s="name" value="${esc(SV.name)}" maxlength="40"></label>
    ${SV.g !== "goal" ? `<label class="field"><span class="s">${esc(t("detail"))}</span><input data-s="detail" value="${esc(SV.detail)}" placeholder="${esc(t("detail_ph"))}" maxlength="50"></label>` : ""}
    ${fields}${walSavBlock()}<button class="primary" data-a="svSave">${esc(t("save"))}</button>
    ${SV.id && SV.g === "dep" ? (SV.ends ? `<button class="secondary" data-a="depCal">${svg("bell")} ${esc(t("wl_dep_cal"))}</button>` : "") + (walOn() ? `<button class="secondary" data-a="depEnd" data-id="${SV.id}">${esc(t("wl_dep_close"))}</button>` : "") : ""}
    ${SV.id ? `<button class="secondary danger" data-a="delSaving" data-id="${SV.id}">${esc(t("delete"))}</button>` : ""}`;
}
function svAutoAmd() { if (!SV || SV.amdTouched || SV.cur === "AMD") return; const v = amt(SV.orig) * rate(SV.cur); SV.amd = v ? inAmt(Math.round(v)) : ""; const f = $("#svAmd"); if (f) f.value = SV.amd; }

let PINF = null; // "on" | "off"
function sheetPin() {
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("pin_lock"))}</b><span style="width:60px"></span></div>
    ${PINF === "on" ? `<label class="field"><span class="s">${esc(t("set_pin"))}</span><input id="pin1" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></label>
      <label class="field"><span class="s">${esc(t("repeat_pin"))}</span><input id="pin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></label>
      <div class="hint">${esc(t("pin_hint"))} ${esc(t("forgot_hint"))}</div>`
      : `<label class="field"><span class="s">${esc(t("turn_off_pin"))}</span><input id="pin1" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></label>`}
    <div class="s neg" id="pinErr" style="padding:0 4px"></div>
    <button class="primary" data-a="pinSave">${esc(t("save"))}</button>`;
}
let RESTORE = null;
function sheetRestorePin() {
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("restore_backup"))}</b><span style="width:60px"></span></div>
    <label class="field"><span class="s">${esc(t("enter_pin"))}</span><input id="rpin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8"></label>
    <div class="s neg" id="pinErr" style="padding:0 4px"></div><button class="primary" data-a="restorePin">${esc(t("unlock"))}</button>`;
}

/* ---------------- files ---------------- */
async function shareFile(name, text, type) {
  const file = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { return e && e.name !== "AbortError" ? fallback() : false; } }
  return fallback();
  function fallback() { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; }
}
async function backup() {
  const photos = await photosAll();
  const text = Object.keys(photos).length ? JSON.stringify({ data: D, photos }) : JSON.stringify(D);
  let out;
  if (KEY) out = JSON.stringify({ pocket: "backup", v: D.v, at: Date.now(), enc: JSON.parse(await seal(text, KEY, unb64(ENV.salt), ENV.len)) });
  else out = JSON.stringify({ pocket: "backup", v: D.v, at: Date.now(), data: D, photos });
  const ok = await shareFile("pocket-backup-" + today() + ".json", out, "application/json");
  if (ok) { D.settings.lastBackup = Date.now(); save(); render(); }
}
function restoreData(d, photos) {
  if (d && d.data && d.data.tx) { photos = d.photos; d = d.data; } // backups with photos keep the data inside
  if (!d || !Array.isArray(d.notes) || !Array.isArray(d.tx)) { toast(t("bad_file")); return; }
  if (!confirm(t("restore_confirm"))) return;
  const keepLang = D.settings.lang;
  D = upgrade(d, JSON.stringify(d)); if (!D.settings.lang) D.settings.lang = keepLang;
  act("restore", cstr(counts(D)));
  if (photos) Object.keys(photos).forEach(id => photoPut(id, photos[id]).catch(() => { }));
  save(); closeSheet(); UI.stack = []; UI.tab = "today"; render(); toast(t("restored"));
}
async function onRestoreFile(file) {
  let obj; try { obj = JSON.parse(await file.text()); } catch (e) { toast(t("bad_file")); return; }
  if (obj && obj.pocket === "backup" && obj.data) return restoreData(obj.data, obj.photos);
  if (obj && obj.pocket === "backup" && obj.enc) { RESTORE = obj.enc; openSheet(sheetRestorePin); return; }
  if (obj && obj.notes && obj.expenses) return restoreData(fromV1(obj));
  toast(t("bad_file"));
}
function ics(r) {
  const dt = (r.date || today()).replace(/-/g, "") + "T" + (r.time || "09:00").replace(":", "") + "00";
  const end = new Date(parseD(r.date || today()).getTime()); const [h, m] = (r.time || "09:00").split(":").map(Number); end.setHours(h, m + 15);
  const dte = ds(end).replace(/-/g, "") + "T" + pad2(end.getHours()) + pad2(end.getMinutes()) + "00";
  const txt = r.text.replace(/[\\,;]/g, c => "\\" + c).replace(/\n/g, " ");
  const rr = { day: "DAILY", week: "WEEKLY", month: "MONTHLY", days: "DAILY;INTERVAL=" + r.n }[r.rep];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pocket//EN", "BEGIN:VEVENT", "UID:" + r.id + "@pocket", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", "DTSTART:" + dt, "DTEND:" + dte, "SUMMARY:" + txt];
  if (rr) lines.push("RRULE:FREQ=" + rr);
  lines.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + txt, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR");
  shareFile("reminder.ics", lines.join("\r\n"), "text/calendar");
}
async function updateRates() {
  const s = D && D.settings; if (!s || !navigator.onLine) return;
  if (s.ratesAt && Date.now() - s.ratesAt < 20 * 3600e3) return;
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/AMD"); if (!r.ok) return;
    const j = await r.json(); if (!j || !j.rates || !D) return;
    for (const c of Object.keys(CURS)) if (c !== "AMD" && j.rates[c] > 0) { const v = 1 / j.rates[c]; D.settings.rates[c] = v >= 100 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100; }
    if (stale()) return;
    D.settings.ratesAt = Date.now(); save();
    if (UI.stack.length && UI.stack[UI.stack.length - 1][0] === "settings") render();
  } catch (e) { /* offline or blocked: keep saved rates */ }
}

/* ================= actions ================= */
const A = {
  tab: (el) => { UI.tab = el.dataset.v; UI.stack = []; closeSheet(); render(); window.scrollTo(0, 0); },
  go: (el) => go(el.dataset.v, el.dataset.id),
  histYear: (el) => { UI.histYear = +el.dataset.v; render(); }, pop: () => pop(), close: () => closeSheet(),
  fab: () => { const k = { today: "exp", notes: "note", rem: "rem", money: "exp" }[UI.tab]; if (UI.tab === "habits") return A.newHabit(); openAdd(k); },
  // money
  month: (el) => { const [y, m] = (UI.month || curMonth()).split("-").map(Number); const d = new Date(y, m - 1 + Number(el.dataset.v), 1); const k = ds(d).slice(0, 7); UI.month = k >= curMonth() ? null : k; render(); },
  budget: () => { if (!UI.stack.length && UI.tab === "today") UI.month = null; openSheet(sheetBudget); },
  budgetSave: () => { const v = amt($("#bAmt").value); if (v <= 0) { toast(t("enter_amount")); return; } D.settings.budgets[UI.month || curMonth()] = Math.round(v); act("set_budget", monthName(UI.month || curMonth()) + " · " + fmt(v)); save(); closeSheet(); render(); },
  budgetDel: () => { delete D.settings.budgets[UI.month || curMonth()]; act("del_budget", monthName(UI.month || curMonth())); save(); closeSheet(); render(); },
  editTx: (el) => { const x = D.tx.find(y => y.id === el.dataset.id); if (x) openAdd(x.kind, { tx: x }); },
  // quick add
  qaKind: (el) => { QA.kind = el.dataset.v; QA.cat = null; QA.allCats = false; drawSheet(); },
  qaCur: (el) => { QA.cur = el.dataset.v; QA.amdTouched = false; QA.amd = ""; qaAutoAmd(); drawSheet(); },
  qaCat: (el) => { QA.cat = el.dataset.v; drawSheet(); },
  qaAllCats: () => { QA.allCats = true; drawSheet(); },
  qaEditCats: () => { closeSheet(); UI.catSeg = QA.kind; go("cats"); },
  qaPlace: (el) => { QA.place = el.dataset.v; drawSheet(); },
  qaRep: (el) => { QA.rep = el.dataset.v; drawSheet(); },
  qaList: () => { QA.list = !QA.list; drawSheet(); },
  qaQuick: (el) => {
    const d = new Date(), k = el.dataset.v; QA.quick = k;
    if (k === "hour") { d.setMinutes(d.getMinutes() + 60); QA.rdate = ds(d); QA.rtime = pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
    else if (k === "eve") { if (d.getHours() >= 19) d.setDate(d.getDate() + 1); QA.rdate = ds(d); QA.rtime = "19:00"; }
    else { d.setDate(d.getDate() + 1); QA.rdate = ds(d); QA.rtime = "09:00"; }
    drawSheet();
  },
  qaSave: () => qaSave(),
  qaDelete: () => {
    const isRem = QA.kind === "rem"; if (!confirm(t(isRem ? "delete_rem" : "delete_tx"))) return;
    if (isRem) { const r = D.reminders.find(x => x.id === QA.editId); act("del_rem", r ? r.text : ""); D.reminders = D.reminders.filter(x => x.id !== QA.editId); }
    else { const x = D.tx.find(y => y.id === QA.editId); if (x) { act("del_" + x.kind, txLine(x)); if (x.photo) photoDel(x.id); } D.tx = D.tx.filter(x => x.id !== QA.editId); }
    save(); closeSheet(); render(); toast(t("deleted"));
  },
  ics: () => { const r = D.reminders.find(x => x.id === QA.editId); if (r) ics(r); },
  // reminders
  remSeg: (el) => { UI.remSeg = el.dataset.v; render(); },
  editRem: (el) => { const r = D.reminders.find(x => x.id === el.dataset.id); if (r) openAdd("rem", { rem: r }); },
  remTick: (el) => {
    const r = D.reminders.find(x => x.id === el.dataset.id); if (!r) return;
    if (!r.done && r.rep && r.rep !== "none" && r.date) {
      let d = r.date; const step = s => r.rep === "day" ? addDays(s, 1) : r.rep === "week" ? addDays(s, 7) : (() => { const x = parseD(s); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + 1); x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return ds(x); })();
      d = step(d); while (d < today()) d = step(d); r.date = d; r.lastDone = Date.now(); act("rem_done", r.text);
      save(); render(); toast(t("next_on", { d: remDueLabel(r) })); return;
    }
    r.done = !r.done; r.doneAt = r.done ? Date.now() : null; act(r.done ? "rem_done" : "rem_undone", r.text); save(); render();
  },
  // notes
  editPlaces: () => { UI.catSeg = "places"; go("cats"); },
  openPlace: (el) => el.dataset.id === "debts" ? go("debts") : go("place", el.dataset.id),
  openNote: (el) => go("note", el.dataset.id),
  newNote: (el) => { const n = { id: uid(), title: "", body: "", items: null, place: el.dataset.v || "personal", pinned: false, at: Date.now(), fresh: true }; D.notes.push(n); go("note", n.id); setTimeout(() => { const f = $('[data-i="title"]'); if (f) f.focus(); }, 50); },
  delNote: () => { const id = UI.stack[UI.stack.length - 1][1]; if (!confirm(t("delete_note"))) return; const nn = D.notes.find(n => n.id === id); if (nn && !nn.fresh) act("del_note", nn.title || t("untitled")); D.notes = D.notes.filter(n => n.id !== id); UI.stack.pop(); save(); render(); toast(t("deleted")); },
  noteList: () => { const n = curNote(); if (n.items) { n.body = n.items.map(i => i.text).filter(Boolean).join("\n"); n.items = null; } else { n.items = n.body.split("\n").map(s => s.replace(/^\s*[-•*]\s*(\[.?\]\s*)?/, "").trim()).filter(Boolean).map(text => ({ text, done: false })); n.body = ""; } n.at = Date.now(); save(); render(); },
  notePin: () => { const n = curNote(); n.pinned = !n.pinned; save(); render(); },
  notePlace: (el) => { const n = curNote(); n.place = el.dataset.v; save(); render(); },
  itemTick: (el) => { const n = curNote(), it = n.items[+el.dataset.i]; it.done = !it.done; n.at = Date.now(); save(); render(); },
  itemDel: (el) => { const n = curNote(); n.items.splice(+el.dataset.i, 1); n.at = Date.now(); save(); render(); },
  // habits
  newHabit: () => { HB = { id: null, name: "", per: 7, icon: "star", color: HABIT_COLORS[D.habits.length % HABIT_COLORS.length] }; openSheet(sheetHabit); setTimeout(() => { const f = $("#hName"); if (f) f.focus(); }, 280); },
  editHabit: (el) => { const h = D.habits.find(x => x.id === el.dataset.id); HB = { id: h.id, name: h.name, per: h.per, icon: h.icon || "star", color: habitColor(h) }; openSheet(sheetHabit); },
  hbIcon: (el) => { HB.name = $("#hName").value; HB.icon = el.dataset.v; drawSheet(); },
  hbColor: (el) => { HB.name = $("#hName").value; HB.color = el.dataset.v; drawSheet(); },
  hbPer: (el) => { HB.name = $("#hName").value; HB.per = +el.dataset.v; drawSheet(); },
  hbSave: () => { const name = $("#hName").value.trim(); if (!name) return; if (HB.id) Object.assign(D.habits.find(x => x.id === HB.id), { name, per: HB.per, icon: HB.icon, color: HB.color, work: HB.work || null }); else D.habits.push({ id: uid(), name, per: HB.per, icon: HB.icon, color: HB.color, work: HB.work || null, log: {} }); act(HB.id ? "edit_habit" : "add_habit", name); save(); closeSheet(); render(); },
  hbDel: () => { if (!confirm(t("delete_habit"))) return; act("del_habit", HB.name); D.habits = D.habits.filter(x => x.id !== HB.id); save(); closeSheet(); render(); },
  habitTick: (el) => { const h = D.habits.find(x => x.id === el.dataset.id), d = today(); if (h.log[d]) delete h.log[d]; else h.log[d] = 1; act(h.log[d] ? "habit_done" : "habit_undone", h.name); save(); render(); },
  // debts
  newDebt: () => { DB = { id: null, dir: "in", name: "", amount: "", note: "", date: today(), count: true }; openSheet(sheetDebt); setTimeout(() => { const f = $("#dbName"); if (f) f.focus(); }, 280); },
  openDebt: (el) => go("debt", el.dataset.id),
  editDebt: (el) => { const x = D.debts.find(y => y.id === el.dataset.id); DB = { id: x.id, dir: x.dir, name: x.name, note: x.note || "" }; openSheet(sheetDebt); },
  dbDir: (el) => { DB.dir = el.dataset.v; drawSheet(); },
  toggleCount: () => { const o = MV && SHEET && SHEET.render === sheetMove ? MV : DB; o.count = !o.count; drawSheet(); },
  dbSave: () => {
    if (!DB.name.trim()) { const f = $("#dbName"); if (f) f.focus(); return; }
    if (DB.id) { const x = D.debts.find(y => y.id === DB.id); x.name = DB.name.trim(); x.note = DB.note.trim(); act("edit_debt", x.name); save(); closeSheet(); render(); return; }
    const a = amt(DB.amount); if (a <= 0) { toast(t("enter_amount")); return; }
    const x = { id: uid(), dir: DB.dir, name: DB.name.trim(), note: DB.note.trim(), date: DB.date || today(), moves: [], done: false, doneAt: null };
    const m = { id: uid(), date: x.date, amt: a, note: "", start: true }; x.moves.push(m);
    if (DB.count) debtTx(x, m);
    recalc(x); D.debts.push(x); act(x.dir === "in" ? "debt_in_start" : "debt_out_start", x.name + " · " + fmt(a) + (x.note ? " · " + x.note : "")); save(); closeSheet(); render(); toast(t("saved"));
  },
  dbDel: () => {
    const x = D.debts.find(y => y.id === DB.id), n = D.tx.filter(z => z.debt === x.id).length;
    if (!confirm(n ? t("delete_debt_money", { n }) : t("delete_debt"))) return;
    act("del_debt", x.name + " · " + fmt(x.amount)); D.tx = D.tx.filter(z => z.debt !== x.id); D.debts = D.debts.filter(y => y !== x);
    save(); closeSheet(); if (UI.stack.length && UI.stack[UI.stack.length - 1][0] === "debt") UI.stack.pop(); render(); toast(t("deleted"));
  },
  moveAdd: (el) => { MV = { debt: UI.stack[UI.stack.length - 1][1], kind: el.dataset.v, amount: "", note: "", date: today(), count: true }; openSheet(sheetMove); setTimeout(() => { const f = $("#mvAmt"); if (f) f.focus(); }, 280); },
  mvFull: () => { const x = D.debts.find(y => y.id === MV.debt); MV.amount = inAmt(x.amount); drawSheet(); },
  mvSave: () => {
    const x = D.debts.find(y => y.id === MV.debt), a = amt(MV.amount);
    if (a <= 0) { toast(t("enter_amount")); return; }
    if (MV.kind === "back" && a > x.amount + 0.001) { toast(t("too_much", { a: fmt(x.amount) })); return; }
    const m = { id: uid(), date: MV.date || today(), amt: MV.kind === "more" ? a : -a, note: MV.note.trim() };
    x.moves.push(m); x.moves.sort((p, q) => (p.start ? -1 : q.start ? 1 : p.date.localeCompare(q.date)));
    if (MV.count) debtTx(x, m);
    recalc(x); act("debt_" + x.dir + "_" + MV.kind, x.name + " · " + fmt(a) + " · " + t("left_n", { a: fmt(x.amount) })); save(); closeSheet(); render(); toast(t("saved"));
  },
  moveTap: (el) => {
    const x = D.debts.find(y => y.id === UI.stack[UI.stack.length - 1][1]), m = x.moves.find(z => z.id === el.dataset.id);
    if (!m || !confirm(t("delete_move", { a: fmt(Math.abs(m.amt)) }))) return;
    act("del_debt_entry", x.name + " · " + fmt(Math.abs(m.amt))); x.moves = x.moves.filter(z => z !== m); D.tx = D.tx.filter(z => z.move !== m.id);
    if (!x.moves.length) { D.debts = D.debts.filter(y => y !== x); UI.stack.pop(); } else { if (m.start) x.moves[0].start = true; recalc(x); }
    save(); render(); toast(t("deleted"));
  },
  // savings
  savEdit: () => { UI.savEdit = !UI.savEdit; render(); },
  newSaving: () => { SV = { id: null, g: "dep", name: "", detail: "", cur: D.settings.curs[0] || "USD", orig: "", amd: "", amdTouched: false, rate: "", start: today(), ends: "", target: "", coin: null, qtyS: "", buyS: "", bdate: "", adds: [], addAmt: "", addDate: today() }; openSheet(sheetSaving); },
  editSaving: (el) => { const x = D.savings.find(y => y.id === el.dataset.id); SV = Object.assign({ detail: "", rate: "", start: "", ends: "", target: "", cur: "AMD", orig: "" }, x, { amdTouched: true }); SV.amd = inAmt(x.amd); SV.orig = x.orig != null ? inAmt(x.orig) : ""; SV.target = x.target ? inAmt(x.target) : ""; SV.rate = x.rate || ""; SV.adds = (x.adds || []).map(a => Object.assign({}, a)); if (x.g === "dep") SV.amd = inAmt(depBase(x)); SV.addAmt = ""; SV.addDate = today(); crEditInit(x); openSheet(sheetSaving); },
  svGroup: (el) => { SV.g = el.dataset.v; crGroupChanged(); if ((SV.g === "stock" || SV.g === "crypto") && SV.cur === "AMD" && !SV.id) SV.cur = D.settings.curs[0] || "USD"; drawSheet(); },
  depAdd: () => {
    const a = Math.round(amt(SV.addAmt)), d = SV.addDate || today();
    if (a <= 0) { toast(t("enter_amount")); return; }
    if (SV.start && d < SV.start) { toast(t("dep_add_before")); return; }
    if (SV.ends && d >= SV.ends) { toast(t("dep_add_after")); return; }
    SV.adds = (SV.adds || []).concat([{ date: d, amd: a, at: Date.now(), w: walOn() && SV.wal !== false }]).sort((x2, y2) => x2.date.localeCompare(y2.date)); SV.addAmt = ""; SV.addDate = today(); drawSheet();
  },
  depDel: (el) => { SV.adds.splice(+el.dataset.v, 1); drawSheet(); },
  svCur: (el) => { SV.cur = el.dataset.v; SV.amdTouched = false; svAutoAmd(); drawSheet(); },
  svSave: () => {
    if ((SV.g === "crypto" || SV.g === "stock") && SV.coin) return crSave();
    const fx = SV.g === "stock" || SV.g === "crypto";
    const amd = fx && SV.cur !== "AMD" ? amt(SV.amd) : fx ? amt(SV.orig) : amt(SV.amd);
    if (!SV.name.trim() || amd < 0 || (fx && amt(SV.orig) <= 0)) { toast(t("enter_amount")); return; }
    const x = SV.id ? D.savings.find(y => y.id === SV.id) : { id: uid(), at: Date.now() };
    const walWas = SV.id ? x.amd : 0;
    const depExtra = SV.g === "dep" ? (SV.adds || []).reduce((s2, a) => s2 + a.amd, 0) : 0;
    if (SV.g === "dep" && amt(SV.addAmt) > 0 && !confirm(t("dep_unadded"))) return;
    Object.assign(x, { g: SV.g, name: SV.name.trim(), detail: SV.g === "goal" ? "" : SV.detail.trim(), amd: Math.round(amd + depExtra), cur: fx ? SV.cur : "AMD", orig: fx ? amt(SV.orig) : null, rate: SV.g === "dep" ? num(SV.rate) : null, start: SV.g === "dep" ? SV.start || "" : "", ends: SV.g === "dep" ? SV.ends : "", target: SV.g === "goal" ? amt(SV.target) : null, upd: Date.now() });
    if (x.coin) { for (const k of ["coin", "qty", "buy", "moves", "bdate"]) delete x[k]; }
    if (SV.g === "dep" && SV.adds && SV.adds.length) x.adds = SV.adds.slice().sort((a, b) => a.date.localeCompare(b.date)); else delete x.adds;
    walAfterSave(x, !SV.id, walWas);
    if (!SV.id) D.savings.push(x); act(SV.id ? "edit_sav" : "add_sav", x.name + " · " + (fx && x.cur !== "AMD" ? fmtCur(x.orig, x.cur) + " ≈ " : "") + fmt(x.amd)); save(); closeSheet(); render();
  },
  delSaving: (el) => { if (!confirm(t("delete_saving"))) return; const sx = D.savings.find(y => y.id === el.dataset.id); if (sx) act("del_sav", sx.name + " · " + fmt(sx.amd)); D.savings = D.savings.filter(y => y.id !== el.dataset.id); if (!D.savings.length) UI.savEdit = false; { const tp = UI.stack[UI.stack.length - 1]; if (tp && tp[0] === "coin" && tp[1] === el.dataset.id) UI.stack.pop(); } save(); closeSheet(); render(); },
  // settings
  style: (el) => { D.settings.style = el.dataset.v; try { localStorage.setItem("pocket.style", el.dataset.v); } catch (e) { } save(); render(); },
  theme: (el) => { D.settings.theme = el.dataset.v; try { localStorage.setItem("pocket.theme", el.dataset.v); } catch (e) { } save(); render(); },
  lang: (el) => { D.settings.lang = el.dataset.v; save(); render(); },
  curToggle: (el) => { const c = el.dataset.v, a = D.settings.curs; if (a.includes(c)) a.splice(a.indexOf(c), 1); else a.push(c); save(); render(); },
  pinToggle: () => { PINF = KEY ? "off" : "on"; openSheet(sheetPin); setTimeout(() => { const f = $("#pin1"); if (f) f.focus(); }, 280); },
  pinSave: async () => {
    const p1 = $("#pin1").value, err = $("#pinErr");
    if (PINF === "on") {
      const p2 = $("#pin2").value;
      if (!/^\d{4,8}$/.test(p1)) { err.textContent = t("pin_short"); return; }
      if (p1 !== p2) { err.textContent = t("pins_differ"); return; }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      KEY = await deriveKey(p1, salt); ENV = { salt: b64(salt), len: p1.length };
      act("pin_on"); save(); await chain; await photosRekey(null); closeSheet(); render(); toast(t("pin_on"));
    } else {
      try { await open(JSON.parse(localStorage.getItem(K_ENC)), p1); } catch (e) { err.textContent = t("wrong_pin"); return; }
      await chain; const oldKey = KEY; KEY = null; ENV = null; await photosRekey(oldKey); act("pin_off"); save(); localStorage.removeItem(K_ENC); closeSheet(); render(); toast(t("pin_off"));
    }
  },
  backup: () => backup(),
  stmtPreset: (el) => { STMT.preset = el.dataset.v; if (el.dataset.v === "custom" && !STMT.from) { const r = [ds(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), today()]; STMT.from = r[0]; STMT.to = r[1]; } render(); },
  stmtPdf: (el) => { el.textContent = "…"; setTimeout(() => stmtPdf().catch(e => toast(e.message)).finally(() => render()), 30); },
  stmtCsv: () => stmtCsv(),
  actFilter: (el) => { UI.actFilter = el.dataset.v; render(); },
  snapRestore: async (el) => {
    const list = await idbAll("snaps"), x = list.find(y => y.id === +el.dataset.id); if (!x) return;
    let d;
    try {
      if (x.plain) d = JSON.parse(x.plain);
      else if (KEY) { const env = JSON.parse(x.enc); const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, KEY, unb64(env.ct)); d = JSON.parse(new TextDecoder().decode(pt)); }
      else { RESTORE = JSON.parse(x.enc); openSheet(sheetRestorePin); return; }
    } catch (e) { toast(t("wrong_pin")); return; }
    log("restoring earlier version " + x.rev); restoreData(d);
  },
  restore: () => $("#restoreFile").click(),
  restorePin: async () => { try { const r = await open(RESTORE, $("#rpin").value); RESTORE = null; restoreData(JSON.parse(r.text)); } catch (e) { $("#pinErr").textContent = t("wrong_pin"); } },
  wipe: () => { if (!confirm(t("delete_all_confirm"))) return; wipeAll(); },
  // categories
  catSeg: (el) => { UI.catSeg = el.dataset.v; render(); },
  pickIcon: (el) => { NEWCAT.icon = el.dataset.v; render(); },
  pickEmoji: (el) => { NEWCAT.emoji = el.dataset.v; render(); },
  addCat: () => {
    const name = NEWCAT.name.trim(); if (!name) { const f = $('[data-i="newcat"]'); if (f) f.focus(); return; }
    const c = { id: uid(), name, icon: NEWCAT.icon };
    if (UI.catSeg === "places") c.emoji = NEWCAT.emoji || "📝";
    if (UI.catSeg === "places") D.places.splice(D.places.length - 1, 0, c); else D.cats[UI.catSeg].splice(D.cats[UI.catSeg].length - 1, 0, c);
    act(UI.catSeg === "places" ? "add_place" : "add_cat", name); NEWCAT = { name: "", icon: "star" }; save(); render(); toast(t("saved"));
  },
  delCat: (el) => {
    const id = el.dataset.id, seg = UI.catSeg, list = seg === "places" ? D.places : D.cats[seg], c = list.find(x => x.id === id);
    if (!c || FIXED.includes(id)) { toast(t("cant_delete")); return; }
    if (!confirm(t("delete_cat", { n: catName(c) }))) return;
    list.splice(list.indexOf(c), 1); act(seg === "places" ? "del_place" : "del_cat", catName(c));
    if (seg === "places") D.notes.forEach(n => { if (n.place === id) n.place = "others"; });
    else D.tx.forEach(x => { if (x.cat === id) x.cat = seg === "exp" ? "other" : "other_in"; });
    save(); render();
  },
  // lock screen
  pinKey: (el) => { if (pinTyped.length >= 8) return; pinTyped += el.dataset.v; drawDots(); if (ENV && pinTyped.length === ENV.len) tryPin(); },
  pinDel: () => { pinTyped = pinTyped.slice(0, -1); drawDots(); },
  pinOk: () => tryPin(),
  forgot: () => { alert(t("forgot_hint")); if (confirm(t("delete_all_confirm"))) wipeAll(); }
};
function curNote() { return D.notes.find(n => n.id === UI.stack[UI.stack.length - 1][1]); }
function wipeAll() {
  Object.keys(localStorage).filter(k => k.startsWith("pocket.")).forEach(k => localStorage.removeItem(k));
  for (const st of ["kv", "snaps", "photos"]) idbRun(st, "readwrite", x => x.clear()).catch(() => { });
  log("all data deleted by the user");
  const lang = D ? D.settings.lang : "en"; KEY = null; ENV = null; REV = 0; D = fresh(); D.settings.lang = lang; UI.stack = []; UI.tab = "today"; save(); closeSheet(); render(); toast(t("deleted"));
}

document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]"); if (!el) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  e.preventDefault(); fn(el);
});
document.addEventListener("input", e => {
  const el = e.target;
  if (el.classList && el.classList.contains("amt")) groupField(el, e);
  if (el.dataset.st) { STMT[el.dataset.st] = el.value; if (el.value) render(); return; }
  if (el.dataset.q && QA) { QA[el.dataset.q] = el.value; if (el.dataset.q === "rdate" || el.dataset.q === "rtime") QA.quick = null; if (el.dataset.q === "amount") qaAutoAmd(); if (el.dataset.q === "amd") QA.amdTouched = true; return; }
  if (el.dataset.d && DB) { DB[el.dataset.d] = el.value; return; }
  if (el.dataset.m && MV) { MV[el.dataset.m] = el.value; return; }
  if (el.dataset.s && SV) { SV[el.dataset.s] = el.value; if (el.dataset.s === "orig") svAutoAmd(); if (el.dataset.s === "amd") SV.amdTouched = true; return; }
  const i = el.dataset.i; if (!i || !D) return;
  if (i === "search") { UI.search = el.value; const q = el.value.trim().toLowerCase(); $("#notesRes").innerHTML = q ? notesSearch(q) : notesHome(); return; }
  if (i === "rate") { const v = num(el.value); if (v > 0) { D.settings.rates[el.dataset.c] = v; saveSoon(); } return; }
  if (i === "newcat") { NEWCAT.name = el.value; return; }
  const n = curNote(); if (!n) return;
  if (i === "title") n.title = el.value; else if (i === "body") n.body = el.value; else if (i === "item") n.items[+el.dataset.n].text = el.value;
  n.at = Date.now(); n.edited = true; saveSoon();
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "newItem") { const v = e.target.value.trim(); if (!v) return; const n = curNote(); n.items.push({ text: v, done: false }); n.at = Date.now(); save(); render(); const f = $("#newItem"); if (f) f.focus(); }
  if (e.key === "Enter" && e.target.dataset.i === "newcat") A.addCat();
});
document.addEventListener("change", e => { if (e.target.id === "restoreFile" && e.target.files[0]) { onRestoreFile(e.target.files[0]); e.target.value = ""; } });
window.addEventListener("pagehide", flush);
window.addEventListener("pageshow", e => { if (e.persisted && stale()) reloadFresh(); });
window.addEventListener("storage", e => { if (e.key === K_REV && D && stale()) reloadFresh(); });

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { });
// boot() runs at the end of mask.js, the last script
