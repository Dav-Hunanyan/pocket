/* Pocket — live crypto prices, profit and loss (2.10)
   A crypto saving can be linked to a coin: { coin:{id,sym,name,col}, qty, buy (average USD price per coin), bdate, moves:[{at,date,k:"buy"|"sell",qty,price}] }.
   Prices come from CoinGecko (free, no key) and are kept apart from the data in localStorage "pocket.cprices",
   so refreshing a price never changes or re-saves your data. Old crypto entries without a coin keep working as before. */

IC.refresh = "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7";
const COINS = [
  { id: "bitcoin", sym: "BTC", name: "Bitcoin", col: "#F7931A" },
  { id: "ethereum", sym: "ETH", name: "Ethereum", col: "#627EEA" },
  { id: "tether", sym: "USDT", name: "Tether", col: "#26A17B" },
  { id: "the-open-network", sym: "TON", name: "Toncoin", col: "#0098EA" },
  { id: "solana", sym: "SOL", name: "Solana", col: "#9945FF" },
  { id: "ripple", sym: "XRP", name: "XRP", col: "#4B5563" },
  { id: "binancecoin", sym: "BNB", name: "BNB", col: "#CA8A04" },
  { id: "usd-coin", sym: "USDC", name: "USD Coin", col: "#2775CA" },
  { id: "dogecoin", sym: "DOGE", name: "Dogecoin", col: "#B59A3B" },
  { id: "tron", sym: "TRX", name: "TRON", col: "#EB0029" },
  { id: "cardano", sym: "ADA", name: "Cardano", col: "#0033AD" },
  { id: "litecoin", sym: "LTC", name: "Litecoin", col: "#345D9D" }
];
const STOCKS = [
  { sym: "AAPL", name: "Apple" }, { sym: "NVDA", name: "NVIDIA" }, { sym: "TSLA", name: "Tesla" }, { sym: "MSFT", name: "Microsoft" },
  { sym: "AMZN", name: "Amazon" }, { sym: "GOOGL", name: "Alphabet (Google)" }, { sym: "META", name: "Meta" }, { sym: "SPY", name: "S&P 500 ETF" },
  { sym: "QQQ", name: "Nasdaq 100 ETF" }, { sym: "AMD", name: "AMD" }, { sym: "NFLX", name: "Netflix" }, { sym: "COIN", name: "Coinbase" }
].map(k => ({ id: "stk:" + k.sym, sym: k.sym, name: k.name, col: "#2563EB" }));
const titleCase = n => /[a-z]/.test(n) ? n : n.toLowerCase().replace(/(^|[\s(&-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const isStk = c => !!(c && String(c.id).startsWith("stk:"));
const FH = "https://finnhub.io/api/v1";
const FH_KEY = "pocket.fhkey";
const fhKey = () => { try { return localStorage.getItem(FH_KEY) || ""; } catch (e) { return ""; } };
const CG = "https://api.coingecko.com/api/v3";
/* Without a key, a stock's price comes from its tokenized twin on crypto markets (AAPL -> AAPLX "xStock"),
   which follows the real share price closely. The ticker -> token id lookup is cached on the phone. */
const XM_KEY = "pocket.xmap";
let XMAP = (() => { try { return JSON.parse(localStorage.getItem(XM_KEY) || "{}") || {}; } catch (e) { return {}; } })();
async function xResolve(sym) {
  if (XMAP[sym] !== undefined && (XMAP[sym] || Date.now() - (XMAP["_t" + sym] || 0) < 864e5)) return XMAP[sym] || null;
  if (!navigator.onLine) return null;
  try {
    const r = await fetch(`${CG}/search?query=${encodeURIComponent(sym + "x")}`); if (!r.ok) return null;
    const j = await r.json(), want = sym.toLowerCase() + "x";
    const hit = (j.coins || []).find(c => String(c.symbol || "").toLowerCase() === want && /xstock/i.test(c.name || "")) || (j.coins || []).find(c => String(c.symbol || "").toLowerCase() === want);
    XMAP[sym] = hit ? hit.id : ""; XMAP["_t" + sym] = Date.now();
    try { localStorage.setItem(XM_KEY, JSON.stringify(XMAP)); } catch (e) { }
    return hit ? hit.id : null;
  } catch (e) { return null; }
}
const CP_KEY = "pocket.cprices";
let CP = (() => { try { return JSON.parse(localStorage.getItem(CP_KEY) || "{}") || {}; } catch (e) { return {}; } })();
let CR_BUSY = false;
const coinCol = c => isClassic() ? "var(--ink)" : (c && c.col) || "#CA8A04";

/* numbers: quantities and coin prices can be tiny (0,00012 BTC, $0,00002), so they get their own parsing and formatting */
function parseQ(s) {
  s = String(s == null ? "" : s).trim().replace(/\s/g, "").replace(/^\$/, "");
  if (!s) return 0;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  // dots group thousands in Pocket (62.000), but 0.05 or 1.5 typed with a dot are decimals
  else if ((s.match(/\./g) || []).length > 1 || /^[1-9]\d{0,2}\.\d{3}$/.test(s)) s = s.replace(/\./g, "");
  const n = parseFloat(s); return isFinite(n) && n > 0 ? n : 0;
}
function fmtQ(n) { if (MASK) return "••••"; if (!n) return "0"; return n.toLocaleString("de-DE", { maximumFractionDigits: n >= 1000 ? 2 : n >= 1 ? 4 : 8 }); }
function fmtUsd(n, sign) {
  if (MASK) return DOTS;
  const v = Math.abs(n || 0);
  const s = "$" + (v >= 1000 ? v.toLocaleString("de-DE", { maximumFractionDigits: 0 }) : v >= 1 ? v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v === 0 ? "0" : v.toLocaleString("de-DE", { maximumSignificantDigits: 4 }));
  if (sign) return (n > 0.0000001 ? "+" : n < -0.0000001 ? "−" : "") + s;
  return (n < 0 ? "−" : "") + s;
}
const inQ = n => n ? fmtQ(n) : "";
const fmtPct = p => (p > 0.05 ? "+" : p < -0.05 ? "−" : "") + Math.abs(p).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";

/* live value of one linked coin: null when no price yet */
function crLive(x) {
  if (!x || !x.coin) return null;
  const p = CP[x.coin.id];
  const cost = (x.qty || 0) * (x.buy || 0);
  if (!p || !(p.usd > 0)) return { price: null, usd: null, cost, pl: null, pct: null, amd: null };
  const usd = (x.qty || 0) * p.usd, pl = usd - cost;
  return { price: p.usd, ch: p.ch, at: p.at, usd, cost, pl, pct: cost > 0 ? pl / cost * 100 : 0, amd: usd * rate("USD") };
}
/* change since the day before: from each price's 24-hour change */
function crDay(x) {
  const l = crLive(x); if (!l || l.usd == null || l.ch == null || !isFinite(l.ch)) return null;
  const before = l.usd / (1 + l.ch / 100);
  return { usd: l.usd - before, pct: l.ch, before };
}
function crDayOf(items) {
  let now = 0, before = 0, n = 0;
  for (const x of items) { const d = crDay(x); if (d) { now += d.before + d.usd; before += d.before; n++; } }
  return n ? { usd: now - before, pct: before > 0 ? (now - before) / before * 100 : 0 } : null;
}
function crDayTag(d, big) {
  if (!d) return "";
  const up = d.usd >= 0;
  return `<span class="tag ${up ? "crup" : "crdn"}"${big ? "" : ' style="font-weight:600"'}>${up ? "▲" : "▼"} ${esc(t("cr_today_short"))} ${esc(fmtUsd(d.usd, true))} · ${esc(fmtPct(d.pct))}</span>`;
}
function crTotals(items) {
  const lv = items.filter(x => x.coin).map(crLive).filter(l => l && l.usd != null);
  if (!lv.length) return null;
  const usd = lv.reduce((s, l) => s + l.usd, 0), cost = lv.reduce((s, l) => s + l.cost, 0);
  return { usd, cost, pl: usd - cost, pct: cost > 0 ? (usd - cost) / cost * 100 : 0 };
}
/* Savings: one card for stocks and crypto together, when you have both */
function crOverall() {
  const st = D.savings.filter(x => x.g === "stock" && x.coin), cr = D.savings.filter(x => x.g === "crypto" && x.coin);
  if (!st.length || !cr.length) return "";
  const all = st.concat(cr), tt = crTotals(all); if (!tt) return "";
  const d = crDayOf(all), up = tt.pl >= 0;
  return `<div class="card crsum" style="margin-bottom:4px">
    <div class="s" style="font-weight:600">${esc(t("cr_all_inv"))}</div>
    <div class="num" style="font-size:30px;font-weight:700;letter-spacing:-.5px">${esc(fmtUsd(tt.usd))}</div>
    <div class="s num">≈ ${esc(fmt(tt.usd * rate("USD")))}${tt.cost > 0 ? " · " + esc(t("cr_you_paid", { a: fmtUsd(tt.cost) })) : ""}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${d ? crDayTag(d, true) : ""}${tt.cost > 0 ? `<span class="tag ${up ? "crup" : "crdn"}">${up ? "▲" : "▼"} ${esc(t("cr_total_short"))} ${esc(fmtUsd(tt.pl, true))} · ${esc(fmtPct(tt.pct))}</span>` : ""}</div>
  </div>`;
}
/* Today screen: how stocks and crypto moved since yesterday */
function crTodayCard() {
  const all = D.savings.filter(x => x.coin), tt = all.length && crTotals(all); if (!tt) return "";
  const d = crDayOf(all); if (!d) return "";
  const up = d.usd >= 0;
  const best = all.map(x => ({ x, d: crDay(x) })).filter(o => o.d).sort((a, b) => Math.abs(b.d.pct) - Math.abs(a.d.pct)).slice(0, 3);
  return `<button class="card" data-a="go" data-v="savings" style="width:100%;text-align:left;border:0;cursor:pointer;display:flex;flex-direction:column;gap:8px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="s" style="font-weight:600">${esc(t("cr_inv_today"))}</span><span style="display:inline-flex;width:18px;height:18px;flex:none;color:var(--faint)">${svg("chev", 2)}</span></div>
    <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span class="num ${up ? "pos" : "neg"}" style="font-size:26px;font-weight:700">${esc(fmtUsd(d.usd, true))}</span><span class="num ${up ? "pos" : "neg"}" style="font-weight:600">${up ? "▲" : "▼"} ${esc(fmtPct(d.pct))}</span><span class="s num">${esc(t("cr_worth_short", { a: fmtUsd(tt.usd) }))}</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${best.map(o => `<span class="tag ${o.d.pct >= 0 ? "crup" : "crdn"}" style="font-weight:600">${esc(o.x.coin.sym)} ${esc(fmtPct(o.d.pct))}</span>`).join("")}</div>
  </button>`;
}
function crLastAt() { let a = 0; for (const x of D.savings) if (x.coin && CP[x.coin.id] && CP[x.coin.id].at > a) a = CP[x.coin.id].at; return a; }

async function updateCrypto(force) {
  if (!D || CR_BUSY) return;
  if (!fhKey() && navigator.onLine) {
    // stocks saved before their token was found: look it up once
    let found = false;
    for (const x of D.savings) if (x.coin && isStk(x.coin) && !x.coin.cg) { const cg = await xResolve(x.coin.sym); if (cg) { x.coin.cg = cg; found = true; } }
    if (found && !stale()) save();
  }
  const ids = [...new Set(D.savings.filter(x => x.coin && (!isStk(x.coin) || fhKey() || x.coin.cg)).map(x => x.coin.id))];
  const cgOf = {}; for (const x of D.savings) if (x.coin && isStk(x.coin) && x.coin.cg) cgOf[x.coin.id] = x.coin.cg;
  if (!ids.length || !navigator.onLine) return;
  const oldest = Math.min(...ids.map(id => (CP[id] && CP[id].at) || 0));
  if (!force && Date.now() - oldest < 15 * 60e3) return;
  CR_BUSY = true; if (force) redrawCrypto();
  try {
    const coins = ids.filter(id => !id.startsWith("stk:")), stks = ids.filter(id => id.startsWith("stk:"));
    const viaToken = fhKey() ? [] : stks.filter(id => cgOf[id]);
    let ok = 0;
    const cgIds = coins.concat(viaToken.map(id => cgOf[id]));
    if (cgIds.length) {
      try {
        const r = await fetch(`${CG}/simple/price?ids=${encodeURIComponent([...new Set(cgIds)].join(","))}&vs_currencies=usd&include_24hr_change=true`, { cache: "no-store" });
        if (r.ok) {
          const j = await r.json(), now = Date.now();
          for (const id of coins) if (j[id] && j[id].usd > 0) { CP[id] = { usd: j[id].usd, ch: j[id].usd_24h_change, at: now }; ok++; }
          for (const id of viaToken) { const k = cgOf[id]; if (j[k] && j[k].usd > 0) { CP[id] = { usd: j[k].usd, ch: j[k].usd_24h_change, at: now, src: "x" }; ok++; } }
        }
      } catch (e) { }
    }
    if (stks.length && fhKey()) {
      await Promise.all(stks.map(async id => { const q = await fhQuote(id.slice(4)); if (q) { CP[id] = q; ok++; } }));
    }
    try { localStorage.setItem(CP_KEY, JSON.stringify(CP)); } catch (e) { }
    if (!ok) throw new Error("no prices");
    // the USD rate is needed for the ֏ value
    if (!D.settings.rates.USD) updateRates();
  } catch (e) { if (force) toast(t("cr_no_prices")); }
  CR_BUSY = false; redrawCrypto();
}
function redrawCrypto() {
  const top = UI.stack[UI.stack.length - 1];
  if (!SHEET && top && (top[0] === "savings" || top[0] === "coin")) { const y = window.scrollY; render(); window.scrollTo(0, y); }
  else if (SHEET && SHEET.render === sheetSaving && SV && SV.coin) drawSheet();
}

/* ---------- Savings list ---------- */
function crHeader(items) {
  const linked = items.filter(x => x.coin); if (!linked.length) return "";
  const at = crLastAt();
  const label = CR_BUSY ? t("cr_updating") : at ? t("cr_live", { t: new Date(at).toTimeString().slice(0, 5) }) : t("cr_no_price_yet");
  return `<button class="act" data-a="crRefresh" style="display:flex;gap:6px;align-items:center;font-size:14px;padding:0"><span class="${CR_BUSY ? "spin" : ""}" style="display:inline-flex;width:16px;height:16px">${svg("refresh", 2.2)}</span>${esc(label)}</button>`;
}
function crSummary(items) {
  const lv = items.filter(x => x.coin).map(crLive).filter(l => l && l.usd != null);
  if (!lv.length) return "";
  const usd = lv.reduce((s, l) => s + l.usd, 0), cost = lv.reduce((s, l) => s + l.cost, 0), pl = usd - cost, pct = cost > 0 ? pl / cost * 100 : 0;
  const up = pl >= 0;
  return `<div class="card crsum">
    <div class="s" style="font-weight:600">${esc(t("cr_worth_now"))}</div>
    <div class="num" style="font-size:30px;font-weight:700;letter-spacing:-.5px">${esc(fmtUsd(usd))}</div>
    <div class="s num">≈ ${esc(fmt(usd * rate("USD")))}${cost > 0 ? " · " + esc(t("cr_you_paid", { a: fmtUsd(cost) })) : ""}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${crDayTag(crDayOf(items), true)}${cost > 0 ? `<span class="tag ${up ? "crup" : "crdn"}">${up ? "▲" : "▼"} ${esc(t("cr_total_short"))} ${esc(fmtUsd(pl, true))} · ${esc(fmtPct(pct))}</span>` : ""}</div>
  </div>`;
}
function crBadge(c, size) {
  size = size || 40; const col = coinCol(c), s = (c.sym || "?").slice(0, 4);
  return `<span class="crb" style="width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${tint(col, .15)};color:${col};font-size:${s.length > 3 ? Math.round(size * .29) : Math.round(size * .33)}px">${esc(s)}</span>`;
}
function crRow(x) {
  const l = crLive(x), c = x.coin;
  const detail = `${fmtQ(x.qty)} ${c.sym}` + (x.buy ? " · " + t("cr_at", { p: fmtUsd(x.buy) }) : "");
  const dd = crDay(x);
  const today = dd ? `<div class="s num ${dd.pct >= 0 ? "pos" : "neg"}">${esc(t("cr_today", { p: fmtPct(dd.pct) }))}</div>` : "";
  const right = l.usd != null
    ? `<div class="t num">${esc(fmtUsd(l.usd))}</div>${today}${x.buy ? `<div class="s num ${l.pl >= 0 ? "pos" : "neg"}" style="font-weight:600">${esc(fmtUsd(l.pl, true))} · ${esc(fmtPct(l.pct))}</div>` : `<div class="s num">${esc(fmt(l.amd))}</div>`}`
    : `<div class="t num">${esc(fmtUsd(l.cost))}</div><div class="s">${esc(t("cr_no_price_yet"))}</div>`;
  return `<div class="row">${UI.savEdit ? `<button class="minus" data-a="delSaving" data-id="${x.id}" aria-label="${esc(t("delete"))}">−</button>` : ""}
    <button class="grow" data-a="go" data-v="coin" data-id="${x.id}" style="display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;text-align:left;cursor:pointer;min-width:0">
    ${crBadge(c)}<div class="grow" style="min-width:0"><div class="t clip">${esc(x.name || c.name)}</div><div class="s clip">${esc(detail)}</div></div>
    <div class="end">${right}</div></button></div>`;
}

/* ---------- one coin ---------- */
function scrCoin(id) {
  const x = D.savings.find(y => y.id === id);
  if (!x || !x.coin) return `<div class="body sub">${topBack(t("savings"))}<div class="card empty">${esc(t("cr_gone"))}</div></div>`;
  const c = x.coin, l = crLive(x), up = l.pl == null || l.pl >= 0;
  const moves = (x.moves || []).slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.at - a.at);
  const ago = l.at ? Math.max(0, Math.round((Date.now() - l.at) / 60000)) : null;
  return `<div class="body sub">${topBack(t("savings"), `<button class="act" data-a="editSaving" data-id="${x.id}">${esc(t("edit"))}</button>`)}
    <h1 class="h1">${esc(x.name || c.name)}</h1>
    <div class="card" style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:22px 16px">
      ${crBadge(c, 56)}
      <div class="num" style="font-size:36px;font-weight:700;letter-spacing:-.5px">${esc(l.usd != null ? fmtUsd(l.usd) : fmtUsd(l.cost))}</div>
      <div class="s num">${l.amd != null ? "≈ " + esc(fmt(l.amd)) : esc(t("cr_no_price_yet"))}</div>
      ${l.pl != null && x.buy ? `<span class="tag ${up ? "crup" : "crdn"}">${up ? "▲" : "▼"} ${esc(fmtUsd(l.pl, true))} · ${esc(fmtPct(l.pct))} ${esc(up ? t("cr_profit") : t("cr_loss"))}</span>` : ""}
    </div>
    <div class="list">
      <div class="row"><div class="grow s">${esc(t("cr_you_have"))}</div><span class="t num">${esc(fmtQ(x.qty))} ${esc(c.sym)}</span></div>
      <div class="row"><div class="grow s">${esc(t("cr_avg_buy"))}</div><div class="end"><div class="t num">${esc(x.buy ? fmtUsd(x.buy) : "—")}</div>${x.buy ? `<div class="s num">${esc(t("cr_cost", { a: fmtUsd(l.cost) }))}${x.bdate ? " · " + esc(yDay(x.bdate)) : ""}</div>` : ""}</div></div>
      <div class="row"><div class="grow s">${esc(t("cr_price_now"))}</div><div class="end"><div class="t num">${esc(l.price ? fmtUsd(l.price) : "—")}</div>${l.ch != null && isFinite(l.ch) ? `<div class="s num ${l.ch >= 0 ? "pos" : "neg"}" style="font-weight:600">${esc(t("cr_today_val", { a: fmtUsd(crDay(x).usd, true), p: fmtPct(l.ch) }))}</div>` : ""}</div></div>
      <button class="row" data-a="crRefresh" style="width:100%;background:none;border:0;text-align:left;cursor:pointer"><div class="grow s">${esc(t("cr_updated"))}</div><span class="t acclink" style="display:flex;gap:6px;align-items:center"><span class="${CR_BUSY ? "spin" : ""}" style="display:inline-flex;width:16px;height:16px">${svg("refresh", 2.2)}</span>${esc(CR_BUSY ? t("cr_updating") : ago == null ? t("cr_tap_update") : ago < 1 ? t("cr_just_now") : t("cr_min_ago", { n: ago }))}</span></button>
    </div>
    <div style="display:flex;gap:10px"><button class="ghost grow" style="margin:0" data-a="crMove" data-v="buy" data-id="${x.id}">+ ${esc(t("cr_bought_more"))}</button><button class="ghost grow" style="margin:0" data-a="crMove" data-v="sell" data-id="${x.id}" ${x.qty > 0 ? "" : "disabled"}>− ${esc(t("cr_sold_some"))}</button></div>
    <div class="hint">${esc(t("cr_avg_hint"))}</div>
    ${isStk(c) && CP[c.id] && CP[c.id].src === "x" ? `<div class="hint" style="margin-top:-4px">${esc(t("st_token_note", { s: c.sym }))}</div>` : ""}
    ${moves.length ? `<div class="label">${esc(t("history"))}</div><div class="list">${moves.map(m => `<div class="row"><div class="grow"><div class="t">${esc(t(m.k === "sell" ? "cr_sold_n" : m.k === "fix" ? "cr_fixed_n" : "cr_bought_n", { q: fmtQ(m.qty), s: c.sym }))}</div><div class="s">${esc((m.date ? yDay(m.date) + " · " : "") + (m.price ? t("cr_at", { p: fmtUsd(m.price) }) : ""))}</div></div><span class="t num">${m.price && m.k !== "fix" ? esc(fmtUsd(m.qty * m.price)) : ""}</span></div>`).join("")}</div>` : ""}
  </div>`;
}

/* ---------- sheet: picking a coin ---------- */
const CS = { q: "", res: null, tm: null, busy: false };
function crPicker() {
  const stock = SV.g === "stock";
  if (stock && !fhKey() && CS.keyOpen) return fhSetup();
  const shown = (stock ? STOCKS.slice(0, 8) : COINS.slice(0, 6));
  if (SV.coin && !shown.some(c => c.id === SV.coin.id)) shown.unshift(SV.coin);
  const chip = (c, on) => `<button class="chip ${on ? "on" : ""}" data-a="crPick" data-v="${esc(c.id)}" style="gap:6px"><span style="width:10px;height:10px;border-radius:5px;background:${coinCol(c)};flex:none"></span>${esc(c.sym)}</button>`;
  return `<div class="crsearch">${svg("search", 2)}<input id="crQ" data-cr="q" placeholder="${esc(t(stock ? "st_search" : "cr_search"))}" value="${esc(CS.q)}" autocapitalize="off"></div>
    <div id="crRes">${crResults()}</div>
    <div class="chips">${shown.map(c => chip(c, SV.coin && SV.coin.id === c.id)).join("")}<button class="chip ${SV.coin ? "" : "on"}" data-a="crPick" data-v="">${esc(t("cr_manual"))}</button></div>
    ${stock ? (fhKey() ? `<button class="linkbtn" data-a="fhChange" style="align-self:flex-start;padding:2px 4px;font-size:13px;color:var(--grey)">${esc(t("st_key_set", { k: "…" + fhKey().slice(-4) }))}</button>` : `<button class="linkbtn" data-a="fhOpen" style="align-self:flex-start;padding:2px 4px;font-size:13px;color:var(--grey);text-align:left">${esc(t("st_key_optional"))}</button>`) : ""}`;
}
function fhSetup() {
  return `<div class="card crsum" style="gap:10px">
    <div class="t">${esc(t("st_key_title"))}</div>
    <div class="s" style="line-height:1.55">${esc(t("st_key_steps"))}</div>
    <a class="linkbtn acclink" href="https://finnhub.io/register" target="_blank" rel="noopener" style="align-self:flex-start;padding:2px 0">finnhub.io/register ↗</a>
    <label class="field" style="background:var(--card)"><span class="s">${esc(t("st_key_field"))}</span><input id="fhKeyIn" data-cr="key" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="c1a2b3…"></label>
    <button class="secondary" data-a="fhSave" style="margin:0">${esc(t("st_key_save"))}</button>
    <div class="hint" style="margin:0">${esc(t("st_key_private"))}</div>
  </div>
  <button class="linkbtn" data-a="fhClose" style="align-self:flex-start;padding:2px 4px;font-size:14px">${esc(t("st_key_later"))}</button>`;
}
function crResults() {
  const q = CS.q.trim().toLowerCase(); if (!q) return "";
  const local = (SV.g === "stock" ? STOCKS : COINS).filter(c => c.sym.toLowerCase().startsWith(q) || c.name.toLowerCase().startsWith(q));
  const seen = new Set(local.map(c => c.id));
  const remote = (CS.res || []).filter(c => !seen.has(c.id));
  const all = local.concat(remote).slice(0, 8);
  if (!all.length) return `<div class="hint" style="margin:0">${esc(CS.busy ? t("cr_searching") : navigator.onLine ? t("cr_none_found") : t("cr_offline_search"))}</div>`;
  return `<div class="list" style="background:var(--bg)">${all.map(c => `<button class="row" data-a="crPick" data-v="${esc(c.id)}" style="width:100%;background:none;border:0;text-align:left;cursor:pointer">${crBadge(c, 32)}<div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${esc(c.sym)}</div></div></button>`).join("")}</div>`;
}
async function crSearch() {
  const q = CS.q.trim(); if (q.length < 2 || !navigator.onLine) { CS.res = null; return; }
  CS.busy = true;
  try {
    if (SV && SV.g === "stock" && !fhKey()) {
      const r = await fetch(`${CG}/search?query=${encodeURIComponent(q)}`); if (!r.ok) throw 0;
      const j = await r.json();
      if (CS.q.trim() !== q) return;
      CS.res = (j.coins || []).filter(c => /xstock/i.test(c.name || "") && /x$/i.test(c.symbol || "")).slice(0, 8).map(c => { const sym = String(c.symbol).toUpperCase().replace(/X$/, ""); return { id: "stk:" + sym, sym, name: String(c.name).replace(/\s*xStock\s*/i, "").trim() || sym, col: "#2563EB", cg: c.id }; });
    } else if (SV && SV.g === "stock") {
      const r = await fetch(`${FH}/search?q=${encodeURIComponent(q)}&token=${encodeURIComponent(fhKey())}`); if (!r.ok) throw 0;
      const j = await r.json();
      if (CS.q.trim() !== q) return;
      CS.res = (j.result || []).filter(k => k.symbol && !/[.:]/.test(k.symbol)).slice(0, 8).map(k => ({ id: "stk:" + k.symbol, sym: k.symbol, name: titleCase(k.description || k.symbol), col: "#2563EB" }));
    } else {
    const r = await fetch(`${CG}/search?query=${encodeURIComponent(q)}`); if (!r.ok) throw 0;
    const j = await r.json();
    if (CS.q.trim() !== q) return;
    CS.res = (j.coins || []).slice(0, 8).map(c => ({ id: c.id, sym: String(c.symbol || "").toUpperCase(), name: c.name }));
    }
  } catch (e) { CS.res = []; }
  CS.busy = false; const el = $("#crRes"); if (el) el.innerHTML = crResults();
}
async function fhQuote(sym) {
  try {
    const r = await fetch(`${FH}/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(fhKey())}`, { cache: "no-store" });
    if (!r.ok) return null;
    const j = await r.json(); if (!(j && j.c > 0)) return null;
    return { usd: j.c, ch: j.dp, at: Date.now() };
  } catch (e) { return null; }
}
async function crFetchOne(id) {
  if (!navigator.onLine) return;
  if (id.startsWith("stk:")) {
    let q = null;
    if (fhKey()) q = await fhQuote(id.slice(4));
    else {
      const cg = await xResolve(id.slice(4));
      if (SV && SV.coin && SV.coin.id === id) { SV.coin.cg = cg || null; SV.coin.xNone = !cg; }
      if (cg) { try { const r = await fetch(`${CG}/simple/price?ids=${encodeURIComponent(cg)}&vs_currencies=usd&include_24hr_change=true`); if (r.ok) { const j = await r.json(); if (j[cg] && j[cg].usd > 0) q = { usd: j[cg].usd, ch: j[cg].usd_24h_change, at: Date.now(), src: "x" }; } } catch (e) { } }
    }
    if (q) { CP[id] = q; try { localStorage.setItem(CP_KEY, JSON.stringify(CP)); } catch (e) { } }
    const el = $("#crPrev"); if (el && SV && SV.coin && SV.coin.id === id) el.innerHTML = crPreview();
    return;
  }
  try {
    const r = await fetch(`${CG}/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=usd&include_24hr_change=true`); if (!r.ok) return;
    const j = await r.json(); if (j[id] && j[id].usd > 0) { CP[id] = { usd: j[id].usd, ch: j[id].usd_24h_change, at: Date.now() }; try { localStorage.setItem(CP_KEY, JSON.stringify(CP)); } catch (e) { } }
    const el = $("#crPrev"); if (el && SV && SV.coin && SV.coin.id === id) el.innerHTML = crPreview();
  } catch (e) { }
}
function crCoinFields() {
  const c = SV.coin;
  return `<label class="field"><span class="s">${esc(t("cr_how_much", { s: c.sym }))}</span><input class="dec" data-s="qtyS" inputmode="decimal" value="${esc(SV.qtyS)}" placeholder="0,05"></label>
    <label class="field"><span class="s">${esc(t("cr_buy_price", { s: c.sym }))}</span><input class="dec" data-s="buyS" inputmode="decimal" value="${esc(SV.buyS)}" placeholder="$"></label>
    ${SV.id ? "" : `<label class="field"><span class="s">${esc(t("cr_date_bought"))}</span><input type="date" data-s="bdate" value="${esc(SV.bdate || "")}" max="${today()}"></label>`}
    <div class="card crsum" id="crPrev">${crPreview()}</div>`;
}
function crPreview() {
  const c = SV.coin, p = CP[c.id], q = parseQ(SV.qtyS), b = parseQ(SV.buyS);
  if (!p) return `<div class="s">${esc(!navigator.onLine ? t("cr_offline_price") : isStk(c) && c.xNone ? t("st_no_free", { s: c.sym }) : t("cr_getting_price"))}</div>`;
  const usd = q * p.usd, pl = usd - q * b, up = pl >= 0;
  return `<div class="s" style="font-weight:600">${esc(t("cr_right_now"))}</div>
    <div class="t num">1 ${esc(c.sym)} = ${esc(fmtUsd(p.usd))}</div>
    ${q ? `<div class="t num">${esc(t("cr_yours", { q: fmtQ(q), s: c.sym }))} ${esc(fmtUsd(usd))} ≈ ${esc(fmt(usd * rate("USD")))}</div>` : ""}
    ${q && b ? `<div class="s num ${up ? "pos" : "neg"}" style="font-weight:600">${up ? "▲" : "▼"} ${esc(fmtUsd(pl, true))} · ${esc(fmtPct(b ? pl / (q * b) * 100 : 0))} ${esc(t("cr_since"))}</div>` : ""}
    ${p.src === "x" ? `<div class="s" style="margin-top:4px">${esc(t("st_token_note", { s: c.sym }))}</div>` : ""}`;
}
function crEditInit(x) {
  SV.coin = x.coin || null; SV.qtyS = inQ(x.qty); SV.buyS = x.buy ? fmtQ(x.buy) : ""; SV.bdate = x.bdate || "";
  CS.q = ""; CS.res = null;
}
function crGroupChanged() {
  if (SV.coin && isStk(SV.coin) !== (SV.g === "stock")) { if (SV.name === SV.coin.name) SV.name = ""; SV.coin = null; SV.coinOff = false; }
  if ((SV.g === "crypto" || SV.g === "stock") && !SV.id && !SV.coin && SV.coinOff !== true) crNewInit();
}
function crNewInit() {
  if (SV.g === "stock") { CS.q = ""; CS.res = null; SV.qtyS = ""; SV.buyS = ""; SV.bdate = today(); SV.coin = Object.assign({}, STOCKS[0]); if (!SV.name.trim()) SV.name = SV.coin.name; if (!CP[SV.coin.id]) crFetchOne(SV.coin.id); return; }
  SV.coin = COINS[0]; if (!SV.name.trim()) SV.name = SV.coin.name; SV.qtyS = ""; SV.buyS = ""; SV.bdate = today(); CS.q = ""; CS.res = null; if (!CP[SV.coin.id]) crFetchOne(SV.coin.id); }

function crSave() {
  const q = parseQ(SV.qtyS), b = parseQ(SV.buyS), c = SV.coin;
  if (q <= 0) { toast(t("cr_enter_qty")); return; }
  const x = SV.id ? D.savings.find(y => y.id === SV.id) : { id: uid(), at: Date.now() };
  const was = SV.id ? { qty: x.qty, buy: x.buy, coin: x.coin && x.coin.id } : null;
  const p = CP[c.id] && CP[c.id].usd;
  const usd = q * (p || b || 0);
  Object.assign(x, { g: SV.g === "stock" ? "stock" : "crypto", name: SV.name.trim() || c.name, detail: SV.detail.trim(), coin: { id: c.id, sym: c.sym, name: c.name, col: c.col || null, cg: c.cg || null }, qty: q, buy: b || 0, cur: "USD", orig: Math.round(usd * 100) / 100, amd: Math.round(usd * rate("USD")), rate: null, start: "", ends: "", target: null, upd: Date.now() });
  if (!SV.id) { x.bdate = SV.bdate || today(); x.moves = [{ at: Date.now(), date: x.bdate, k: "buy", qty: q, price: b || 0 }]; D.savings.push(x); walAfterSave(x, true, 0); }
  else if (!x.moves || !x.moves.length || was.coin !== c.id) { x.moves = [{ at: Date.now(), date: x.bdate || today(), k: "buy", qty: q, price: b || 0 }]; if (!x.bdate) x.bdate = today(); }
  else if (was.qty !== q || was.buy !== b) { /* a correction: keep history, note it */ x.moves.push({ at: Date.now(), date: today(), k: "fix", qty: q, price: b || 0 }); }
  act(SV.id ? "edit_sav" : "add_sav", `${x.name} · ${fmtQ(q)} ${c.sym}${b ? " · " + t("cr_at", { p: fmtUsd(b) }) : ""}`);
  save(); closeSheet();
  if (!SV.id) { UI.stack.push(["coin", x.id]); }
  render(); updateCrypto(true);
}

/* ---------- bought more / sold some ---------- */
let CM = null;
function sheetCrMove() {
  const x = D.savings.find(y => y.id === CM.id), c = x.coin, buy = CM.k === "buy";
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(buy ? t("cr_bought_more") : t("cr_sold_some"))}</b><button class="act" style="font-weight:700" data-a="crMoveSave">${esc(t("save"))}</button></div>
    <div class="s" style="text-align:center">${esc(t("cr_you_have"))}: <b class="num">${esc(fmtQ(x.qty))} ${esc(c.sym)}</b>${x.buy ? " · " + esc(t("cr_avg_short", { p: fmtUsd(x.buy) })) : ""}</div>
    <label class="field"><span class="s">${esc(t(buy ? "cr_how_many_bought" : "cr_how_many_sold", { s: c.sym }))}</span><input id="cmQ" class="dec" data-cm="q" inputmode="decimal" value="${esc(CM.q)}" placeholder="0"></label>
    ${!buy && x.qty > 0 ? `<button class="linkbtn acclink" data-a="crSellAll" style="align-self:flex-start;padding:2px 4px">${esc(t("cr_sell_all", { q: fmtQ(x.qty), s: c.sym }))}</button>` : ""}
    <label class="field"><span class="s">${esc(t(buy ? "cr_price_paid" : "cr_price_sold", { s: c.sym }))}</span><input class="dec" data-cm="p" inputmode="decimal" value="${esc(CM.p)}" placeholder="$"></label>
    <label class="field"><span class="s">${esc(t("date"))}</span><input type="date" data-cm="date" value="${esc(CM.date)}" max="${today()}"></label>
    ${buy ? `<div class="hint">${esc(t("cr_avg_hint"))}</div>` : `<div class="hint">${esc(t("cr_sell_hint"))}</div>`}
    ${walBlock()}<button class="primary" data-a="crMoveSave">${esc(t("save"))}</button>`;
}

Object.assign(A, {
  fhSave: async () => {
    const k = ($("#fhKeyIn") ? $("#fhKeyIn").value : CS.key || "").trim();
    if (k.length < 10) { toast(t("st_key_bad")); return; }
    try { localStorage.setItem(FH_KEY, k); } catch (e) { }
    const q = navigator.onLine ? await fhQuote("AAPL") : { usd: 0 };
    if (!q) { try { localStorage.removeItem(FH_KEY); } catch (e) { } toast(t("st_key_bad")); return; }
    if (q.usd) { CP["stk:AAPL"] = q; try { localStorage.setItem(CP_KEY, JSON.stringify(CP)); } catch (e) { } }
    CS.keyOpen = false; toast(t("st_key_ok")); if (SV && SV.g === "stock" && !SV.coin) { SV.coinOff = false; crNewInit(); } else if (SV && SV.coin) crFetchOne(SV.coin.id); drawSheet(); updateCrypto(true);
  },
  fhOpen: () => { CS.keyOpen = true; drawSheet(); },
  fhClose: () => { CS.keyOpen = false; drawSheet(); },
  fhChange: () => { if (!confirm(t("st_key_change"))) return; try { localStorage.removeItem(FH_KEY); } catch (e) { } SV.coin = null; SV.coinOff = false; drawSheet(); },
  crRefresh: () => updateCrypto(true),
  crPick: (el) => {
    const id = el.dataset.v;
    if (!id) { SV.coin = null; SV.coinOff = true; CS.q = ""; CS.res = null; drawSheet(); return; }
    const c = COINS.find(k => k.id === id) || STOCKS.find(k => k.id === id) || (CS.res || []).find(k => k.id === id) || (SV.coin && SV.coin.id === id ? SV.coin : null);
    if (!c) return;
    const prevName = SV.coin ? SV.coin.name : "";
    SV.coin = { id: c.id, sym: c.sym, name: c.name, col: c.col || null, cg: c.cg || (isStk(c) && XMAP[c.sym]) || null };
    if (!SV.name.trim() || SV.name === prevName) SV.name = c.name;
    if (SV.qtyS == null) SV.qtyS = ""; if (SV.buyS == null) SV.buyS = ""; if (!SV.bdate) SV.bdate = today();
    CS.q = ""; CS.res = null; drawSheet(); if (!CP[c.id] || Date.now() - CP[c.id].at > 15 * 60e3 || (isStk(c) && !fhKey() && CP[c.id].src !== "x")) crFetchOne(c.id);
  },
  crMove: (el) => {
    const x = D.savings.find(y => y.id === el.dataset.id); if (!x) return;
    const p = CP[x.coin.id] && CP[x.coin.id].usd;
    CM = { id: x.id, k: el.dataset.v, q: "", p: p ? fmtQ(p) : "", date: today() };
    openSheet(sheetCrMove); setTimeout(() => { const f = $("#cmQ"); if (f) f.focus(); }, 280);
  },
  crSellAll: () => { const x = D.savings.find(y => y.id === CM.id); CM.q = fmtQ(x.qty); drawSheet(); },
  crMoveSave: () => {
    const x = D.savings.find(y => y.id === CM.id); if (!x) return;
    const q = parseQ(CM.q), p = parseQ(CM.p);
    if (q <= 0) { toast(t("cr_enter_qty")); return; }
    if (CM.k === "sell" && q > x.qty + 1e-12) { toast(t("cr_too_much", { q: fmtQ(x.qty), s: x.coin.sym })); return; }
    if (CM.k === "buy") {
      const nq = (x.qty || 0) + q;
      // average buy price: what you paid in total, divided by what you have now
      x.buy = (x.buy || p) ? (((x.qty || 0) * (x.buy || 0)) + q * (p || x.buy || 0)) / nq : 0;
      x.qty = nq;
    } else {
      x.qty = Math.max(0, Math.round(((x.qty || 0) - q) * 1e10) / 1e10);
    }
    x.moves = x.moves || []; x.moves.push({ at: Date.now(), date: CM.date || today(), k: CM.k, qty: q, price: p || 0 });
    wbCommit(CM.k === "sell" ? "sell" : "buy", x, CM.date);
    const usd = x.qty * ((CP[x.coin.id] && CP[x.coin.id].usd) || x.buy || 0);
    x.orig = Math.round(usd * 100) / 100; x.amd = Math.round(usd * rate("USD")); x.upd = Date.now();
    act(CM.k === "buy" ? "cr_buy" : "cr_sell", `${x.name} · ${fmtQ(q)} ${x.coin.sym}${p ? " · " + t("cr_at", { p: fmtUsd(p) }) : ""}`);
    save(); closeSheet(); render(); toast(t("saved"));
  }
});

document.addEventListener("input", e => {
  const el = e.target;
  if (el.dataset.cr === "q") {
    CS.q = el.value; const r = $("#crRes"); if (r) r.innerHTML = crResults();
    clearTimeout(CS.tm); CS.tm = setTimeout(crSearch, 350); return;
  }
  if (el.dataset.cm && CM) { CM[el.dataset.cm] = el.value; return; }
  if (SV && SV.coin && (el.dataset.s === "qtyS" || el.dataset.s === "buyS")) { const p = $("#crPrev"); if (p) p.innerHTML = crPreview(); }
});
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && D && !KEYLOCKED()) updateCrypto(false); });
function KEYLOCKED() { return !!$(".lock"); }

/* Money screen: Savings & investments as its own section */
function savingsCard() {
  const dep = D.savings.filter(x => x.g === "dep"), goals = D.savings.filter(x => x.g === "goal");
  const inv = D.savings.filter(x => x.g === "stock" || x.g === "crypto");
  const depSum = dep.reduce((s, x) => s + (x.amd || 0), 0), earned = dep.reduce((s, x) => { const d = depInterest(x); return s + (d ? d.sofar : 0); }, 0);
  const live = crTotals(inv), day = live && crDayOf(inv);
  const manual = inv.filter(x => !x.coin).reduce((s, x) => s + (x.amd || 0), 0);
  const line = (ic, col, name, main, sub) => `<div class="row" style="padding-left:0;padding-right:0">${colIco(svg(ic), col)}<div class="grow" style="min-width:0"><div class="t">${esc(name)}</div>${sub ? `<div class="s clip">${sub}</div>` : ""}</div><div class="end"><div class="t num">${esc(main)}</div></div></div>`;
  let rows = "";
  if (dep.length) rows += line("bank", SAV_COLOR.dep, t("deposits"), fmt(depSum), earned ? `<span class="pos">${esc(t("earned", { a: fmt(earned, true) }))}</span>` : "");
  if (inv.length) rows += line("trend", SAV_COLOR.stock, t("cr_inv_short"), live ? fmtUsd(live.usd) + (manual ? " + " + fmt(manual) : "") : fmt(manual),
    live ? [day ? `<span class="${day.usd >= 0 ? "pos" : "neg"}">${esc(t("cr_today_short"))} ${esc(fmtPct(day.pct))}</span>` : "", live.cost > 0 ? `<span class="${live.pl >= 0 ? "pos" : "neg"}">${esc(t("cr_total_short"))} ${esc(fmtPct(live.pct))}</span>` : ""].filter(Boolean).join(" · ") : "");
  if (goals.length) rows += line("target", SAV_COLOR.goal, t("goals"), fmt(goals.reduce((s, x) => s + (x.amd || 0), 0)), esc(goals.length === 1 ? goals[0].name : t("n_items", { n: goals.length })));
  return `<div class="sec" style="margin-top:4px"><h2>${esc(t("savings_inv"))}</h2><button class="act" data-a="go" data-v="savings">${esc(D.savings.length ? t("see_all") : t("add"))}</button></div>
    <button class="card" data-a="go" data-v="savings" style="width:100%;text-align:left;border:0;cursor:pointer;padding:4px 16px">
      ${rows || `<div class="s" style="padding:14px 0">${esc(t("no_savings"))}</div>`}
    </button>`;
}
