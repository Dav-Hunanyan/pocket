// Pocket 2.24: a page for each deposit, coin and stock, and a list of finished ones.
// Deposits: D.savings item { amd (all the money in it), rate, start, ends, adds: [{ date, amd, at, w }] }. Since 2.24 "amd" of an entry can be below zero: money taken out.
// D.savDone = finished savings with what came back: { ...saving, closed, got, exp }. They are not counted in your money.
"use strict";

/* ---------- deposits: the sums ---------- */
const DP_K = 1 / 100 / 365;
const depParts = x => [{ amd: depBase(x), from: x.start }].concat((x.adds || []).map(a => ({ amd: a.amd, from: a.date < x.start ? x.start : a.date })));
// interest earned from day a to day b
function depEarn(x, a, b) {
  if (!x.rate || !x.start) return 0; const end = x.ends && x.ends < b ? x.ends : b;
  return depParts(x).reduce((s, p) => { const from = p.from > a ? p.from : a; return end > from ? s + p.amd * x.rate * DP_K * daysBetween(from, end) : s; }, 0);
}
function depNow(x) {
  const now = today(), days = x.start && x.ends && x.ends > x.start ? daysBetween(x.start, x.ends) : 0, ended = !!x.ends && x.ends <= now;
  const sofar = Math.round(depEarn(x, x.start, now)), total = days ? Math.round(depEarn(x, x.start, x.ends)) : null;
  return { has: !!(x.rate && x.start), days, day: days ? Math.min(days, Math.max(0, daysBetween(x.start, now))) : 0, left: days ? Math.max(0, daysBetween(now, x.ends)) : 0, ended, sofar, total, rest: total == null ? null : total - sofar, end: total == null ? null : Math.round(x.amd) + total, perDay: ended || (x.start && x.start > now) ? 0 : x.amd * (x.rate || 0) * DP_K };
}
// everything that happened to a deposit, oldest first
function depEvents(x) {
  let sum = depBase(x); const first = x.start || ds(new Date(x.at || Date.now())), out = [{ k: "open", d: first, a: sum }];
  const list = (x.adds || []).map(a => ({ k: a.amd < 0 ? "out" : "in", d: a.date, at: a.at || 0, a: a.amd })).concat((x.log || []).map(l => ({ k: "ext", d: l.d, at: l.at || 0, to: l.to }))).sort((p, q) => p.d.localeCompare(q.d) || p.at - q.at);
  list.forEach(e => { if (e.k !== "ext") { sum += e.a; e.sum = sum; } out.push(e); });
  return out;
}

/* ---------- coins and stocks: what was paid, what came back ---------- */
function crAcc(x) {
  let q = 0, cost = 0, sold = 0, got = 0; const per = new Map();
  (x.moves || []).forEach(m => {
    const avg = q > 0 ? cost / q : 0;
    if (m.k === "fix") { q = m.qty; cost = m.qty * (m.price || 0); }
    else if (m.k === "sell") { if (m.price && avg) { got += m.qty * m.price; sold += m.qty * avg; per.set(m, m.qty * (m.price - avg)); } cost -= m.qty * avg; q -= m.qty; }
    else { cost += m.qty * (m.price || avg); q += m.qty; }
  });
  const left = (x.qty || 0) * (x.buy || 0);
  return { paid: left + sold, got, real: got - sold, left, per };
}
const crLastDate = x => (x.moves || []).reduce((a, m) => (m.date || "") > a ? m.date : a, x.bdate || "");
const pctOf = (a, b) => b > 0 ? a / b * 100 : 0;

/* ---------- small parts ---------- */
const svRow = (a, b, cls) => `<div class="row svk"><span class="grow">${esc(a)}</span><b class="num ${cls || ""}">${esc(b)}</b></div>`;
const svEv = (ic, col, title, sub, a, s, cls) => `<div class="row">${colIco(svg(ic, 2.1), col)}<div class="grow"><div class="t">${esc(title)}</div><div class="s">${esc(sub)}</div></div><div class="end"><div class="t num">${esc(a)}</div>${s ? `<div class="s num ${cls || ""}">${esc(s)}</div>` : ""}</div></div>`;
const svSec = (n, s) => `<div class="trsec"><h2>${esc(n)}</h2>${s ? `<div class="s">${esc(s)}</div>` : ""}</div>`;
const posNeg = n => n > 0 ? "pos" : n < 0 ? "neg" : "";
function depHist(x) {
  return depEvents(x).slice().reverse().map(e => e.k === "open" ? svEv("bank", "#2563EB", t("dp_opened"), yDay(e.d), fmt(e.a), "")
    : e.k === "ext" ? svEv("clock", "#7C3AED", t("dp_ext"), yDay(e.d), yDay(e.to), t("dp_newend"))
    : svEv(e.k === "in" ? "plus" : "up", e.k === "in" ? "#0D9488" : "#EA580C", t(e.k === "in" ? "dp_added" : "dp_took"), yDay(e.d), fmt(e.a, true), t("dp_then", { a: fmt(e.sum) }))).join("");
}
function crHist(x) {
  const c = x.coin, acc = crAcc(x), l = crLive(x), price = l && l.price;
  return (x.moves || []).map((m, i) => ({ m, i })).sort((a, b) => (b.m.date || "").localeCompare(a.m.date || "") || b.i - a.i).map(({ m }) => {
    const name = t(m.k === "sell" ? "cr_sold_n" : m.k === "fix" ? "cr_fixed_n" : "cr_bought_n", { q: fmtQ(m.qty), s: c.sym }), p = acc.per.get(m), ch = m.k === "buy" && m.price && price ? pctOf(price - m.price, m.price) : null;
    return svEv(m.k === "sell" ? "up" : m.k === "fix" ? "repeat" : "plus", m.k === "sell" ? "#EA580C" : m.k === "fix" ? "#6B7280" : "#0D9488", name, [m.date ? yDay(m.date) : "", m.price ? fmtUsd(m.price) : ""].filter(Boolean).join(" · "), m.price && m.k !== "fix" ? fmtUsd(m.qty * m.price) : "", p != null ? fmtUsd(p, true) : ch != null ? fmtPct(ch) : "", posNeg(p != null ? p : ch));
  }).join("");
}

/* ---------- the deposit page ---------- */
const DP = { id: null, m: null };
function depMonths(x) {
  const out = [], last = x.ends || today(); let k = ym(x.start), guard = 0;
  while (k <= ym(last) && guard++ < 240) { const a = k + "-01", b = trNext(k, 1) + "-01", all = depEarn(x, a, x.ends ? b : b < today() ? b : today()); if (all > 0.5 || (k >= ym(x.start) && k < ym(last))) out.push({ k, all, got: a >= today() ? 0 : depEarn(x, a, b < today() ? b : today()) }); k = trNext(k, 1); }
  return out;
}
function depChart(x) {
  const ms = depMonths(x); if (ms.length < 2) return "";
  const cur = curMonth(), sel = DP.id === x.id && ms.some(m => m.k === DP.m) ? DP.m : ms.some(m => m.k === cur) ? cur : ms[ms.length - 1].k, c = ms.find(m => m.k === sel), max = Math.max(...ms.map(m => m.all), 1), year = sel.slice(0, 4) !== String(new Date().getFullYear()) ? " " + sel.slice(0, 4) : "";
  if (ms.length > 13) setTimeout(() => { const b = $(".dpb button.on"), w = $(".dpb"); if (b && w) w.scrollLeft = b.offsetLeft - w.clientWidth / 2; }, 0);
  return svSec(t("dp_bymonth")) + `<div class="card"><div class="trhead"><span class="t">${esc(L().months[+sel.slice(5) - 1] + year)}</span><b class="num" style="font-size:20px">${fmt(c.all, true)}</b></div>
    <div class="s" style="font-size:14px">${esc(c.got <= 0.5 ? t("dp_notyet") : c.got < c.all - 1 ? t("dp_part", { a: fmt(c.got, true) }) : t("dp_done"))}</div>
    <div class="dpb ${ms.length > 13 ? "wide" : ""}">${ms.map(m => `<button data-a="dpMonth" data-id="${esc(x.id)}" data-v="${m.k}" class="${m.k === sel ? "on" : ""}" aria-label="${esc(monthName(m.k))}" aria-pressed="${m.k === sel}"><span class="dpc"><i style="height:${Math.max(3, m.all / max * 100)}%"><u style="height:${m.all ? m.got / m.all * 100 : 0}%"></u></i></span><span>${esc(L().mon_short[+m.k.slice(5) - 1].slice(0, 1).toUpperCase())}</span></button>`).join("")}</div>
    <div class="trks">${trKey("var(--acc-bar)", t("dp_earned"))}${trKey("var(--dp-rest)", t("dp_tocome"))}</div></div>`;
}
function scrDep(id) {
  const x = D.savings.find(y => y.id === id); if (!x) return `<div class="body sub">${topBack(t("savings"))}<div class="card empty">${esc(t("dp_gone"))}</div></div>`;
  const n = depNow(x), head = topBack(t("savings"), `<button class="act" data-a="editSaving" data-id="${esc(x.id)}">${esc(t("edit"))}</button>`);
  const hero = !n.has ? `<div class="s">${esc(t("dep_total_now"))}</div><div class="big num">${fmt(x.amd)}</div><div class="s" style="margin-top:6px">${esc(t("dp_fill"))}</div>`
    : `<div class="s">${esc(t(n.ended ? "dp_ended_e" : "dp_sofar"))}</div><div class="big num">${fmt(n.sofar, true)}</div>
      ${n.days ? `<div class="track"><div class="fill" style="width:${n.day / n.days * 100}%"></div></div><div class="trhead s" style="margin-top:7px"><span>${esc(t("dp_day", { a: n.day, b: n.days }))}</span><span>${esc(n.ended ? t("ended") : n.left === 1 ? t("dp_left1") : t("dp_left", { n: n.left }))}</span></div>` : ""}
      <div class="frs">${frLine(t("dp_yours"), fmt(x.amd))}${n.rest != null && !n.ended ? frLine(t("dp_rest"), fmt(n.rest, true)) : ""}${n.end != null ? frLine(t(n.ended ? "dp_get0" : "dp_get", { d: yDay(x.ends) }), fmt(n.end), "sum") : ""}</div>`;
  return `<div class="body sub">${head}<h1 class="h1">${esc(x.name)}</h1><div class="card hero svh">${hero}</div>
    ${n.ended ? (walOn() ? `<button class="primary" data-a="depEnd" data-id="${esc(x.id)}">${esc(t("wl_check"))}</button>` : "") : `<div class="tiles two"><button class="svb" data-a="dpMove" data-v="1" data-id="${esc(x.id)}">+ ${esc(t("dp_add"))}</button><button class="svb" data-a="dpMove" data-v="-1" data-id="${esc(x.id)}">− ${esc(t("dp_take"))}</button></div>`}
    ${n.has ? depChart(x) : ""}
    ${svSec(t("dp_details"))}<div class="list">${x.detail ? svRow(t("note_field"), x.detail) : ""}${x.rate ? svRow(t("dp_rate"), t("dp_year", { p: String(x.rate).replace(".", ",") })) : ""}${n.perDay >= 0.5 ? svRow(t("dp_perday"), fmt(n.perDay, true)) : ""}${svRow(t("dp_opened"), x.start ? yDay(x.start) : "—")}${svRow(t("dp_ends"), x.ends ? yDay(x.ends) : "—")}</div>
    ${svSec(t("history"))}<div class="list">${depHist(x)}</div>
    ${n.has ? `<div class="hint" style="font-size:14px">${esc(t("dp_tax"))}</div>` : ""}
    ${!n.ended && walOn() ? `<button class="secondary" style="background:var(--card)" data-a="depEnd" data-id="${esc(x.id)}">${esc(t("wl_dep_close"))}</button>` : ""}</div>`;
}

/* ---------- put in or take out ---------- */
let DM = null;
function sheetDepMove() {
  const x = D.savings.find(y => y.id === DM.id), inn = DM.sign > 0;
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t(inn ? "dp_add" : "dp_take"))}</b><span style="width:60px"></span></div>
    <div class="s" style="text-align:center;font-size:14px">${esc(t("dep_total_now"))}: <b class="num">${fmt(x.amd)}</b></div>
    <label class="qamt"><span class="s">${esc(t("amount"))}, ֏</span><input id="dmAmt" class="amount amt" data-dm="a" inputmode="decimal" placeholder="0" value="${esc(DM.a)}"></label>
    <label class="field"><span class="s">${esc(t("date"))}</span><input type="date" data-dm="date" value="${esc(DM.date)}" max="${today()}"></label>
    ${walOn() ? `<div class="row" style="background:var(--soft);border-radius:16px"><div class="grow"><div class="t">${esc(t("count_money"))}</div><div class="s">${esc(t(inn ? "count_as_exp" : "count_as_inc"))}</div></div><button class="toggle ${DM.w ? "on" : ""}" data-a="dmWal" aria-label="${esc(t("count_money"))}"></button></div>` : ""}
    <div class="hint">${esc(t(inn ? "dp_add_hint" : "dp_take_hint"))}</div><button class="primary" data-a="dmSave">${esc(t("save"))}</button>`;
}

/* ---------- the page of a coin or a stock ---------- */
function scrCoin(id) {
  const x = D.savings.find(y => y.id === id);
  if (!x || !x.coin) return `<div class="body sub">${topBack(t("savings"))}<div class="card empty">${esc(t("cr_gone"))}</div></div>`;
  const c = x.coin, l = crLive(x), acc = crAcc(x), none = !(x.qty > 0), known = acc.paid > 0 && (none || l.usd != null), prof = none ? acc.real : l.pl + acc.real;
  const ago = l.at ? Math.max(0, Math.round((Date.now() - l.at) / 60000)) : null, dd = none ? null : crDay(x);
  const lines = acc.paid > 0 ? `<div class="frs">${frLine(t("cp_paid"), esc(fmtUsd(acc.paid)))}${acc.got ? frLine(t("cp_got"), esc(fmtUsd(acc.got))) : ""}${known ? frLine(t(prof < 0 ? "cp_loss" : "cp_profit"), esc(fmtUsd(prof, true) + " (" + fmtPct(pctOf(prof, acc.paid)) + ")"), "sum") : ""}</div>` : "";
  const hero = none ? `<div class="card hero svh svd"><div class="s">${esc(t("cp_allsold"))}</div><div class="big num">${esc(fmtUsd(acc.real, true))}</div>${lines}</div>`
    : `<div class="card hero svh"><div class="s">${esc(t("cr_worth_now"))}</div><div class="big num">${esc(fmtUsd(l.usd != null ? l.usd : l.cost))}</div><div class="s num">${esc([l.amd != null ? "≈ " + fmt(l.amd) : t("cr_no_price_yet"), fmtQ(x.qty) + " " + c.sym].join(" · "))}</div>${lines}</div>`;
  const cmp = x.buy && l.price ? pctOf(l.price - x.buy, x.buy) : null;
  const price = none ? "" : svSec(t("cp_price")) + `<div class="card"><div class="trhead"><div><div class="s">${esc(t("cp_avg"))}</div><b class="num" style="font-size:20px">${esc(x.buy ? fmtUsd(x.buy) : "—")}</b></div><div style="text-align:right"><div class="s">${esc(t("cr_price_now"))}</div><b class="num" style="font-size:20px">${esc(l.price ? fmtUsd(l.price) : "—")}</b></div></div>
      ${cmp != null ? `<div class="track" style="height:10px;border-radius:5px;margin:12px 0 10px"><div class="fill" style="width:${Math.min(x.buy, l.price) / Math.max(x.buy, l.price) * 100}%;background:${cmp < 0 ? "var(--red)" : "var(--acc-bar)"}"></div></div><div class="cpt">${esc(Math.abs(cmp) < 0.05 ? t("cp_same") : t(cmp > 0 ? "cp_higher" : "cp_lower", { p: fmtPct(Math.abs(cmp)).slice(1) }))}</div>` : ""}
      ${dd ? `<div class="cpt num ${posNeg(dd.usd)}">${esc(t("cr_today_val", { a: fmtUsd(dd.usd, true), p: fmtPct(dd.pct) }))}</div>` : ""}
      <button class="cpu" data-a="crRefresh"><span>${esc(t("cr_updated"))}</span><b><span class="${CR_BUSY ? "spin" : ""}">${svg("refresh", 2.2)}</span>${esc(CR_BUSY ? t("cr_updating") : ago == null ? t("cr_tap_update") : ago < 1 ? t("cr_just_now") : t("cr_min_ago", { n: ago }))}</b></button></div>`;
  const first = (x.moves || []).reduce((a, m) => m.k === "buy" && m.date && (!a || m.date < a) ? m.date : a, "") || x.bdate;
  return `<div class="body sub">${topBack(t("savings"), `<button class="act" data-a="editSaving" data-id="${esc(x.id)}">${esc(t("edit"))}</button>`)}
    <div style="display:flex;align-items:center;gap:12px;padding:0 4px">${crBadge(c, 44)}<h1 class="h1 clip" style="padding:0">${esc(x.name || c.name)}</h1></div>${hero}
    <div class="tiles two"><button class="svb" data-a="crMove" data-v="buy" data-id="${esc(x.id)}">+ ${esc(t("cr_bought_more"))}</button><button class="svb" data-a="crMove" data-v="sell" data-id="${esc(x.id)}" ${none ? "disabled" : ""}>− ${esc(t("cr_sold_some"))}</button></div>
    ${price}${isStk(c) && CP[c.id] && CP[c.id].src === "x" ? `<div class="hint">${esc(t("st_token_note", { s: c.sym }))}</div>` : ""}
    ${!none && acc.got && known ? svSec(t("cp_where")) + `<div class="list">${svRow(t("cp_have"), fmtUsd(l.pl, true), posNeg(l.pl))}${svRow(t("cp_sold"), fmtUsd(acc.real, true), posNeg(acc.real))}</div>` : ""}
    ${first ? svSec(t("dp_details")) + `<div class="list">${svRow(t("cp_first"), yDay(first))}${x.detail ? svRow(t("note_field"), x.detail) : ""}</div>` : ""}
    ${(x.moves || []).length ? svSec(t("history")) + `<div class="list">${crHist(x)}</div><div class="hint" style="font-size:14px">${esc(t("cp_green"))}</div>` : ""}</div>`;
}

/* ---------- finished ---------- */
const savDone = () => D.savDone || (D.savDone = []);
// keep a finished saving; got: what came back (֏, or $ for coins and stocks from the list), null when not known
function savArchive(x, got) {
  const c = JSON.parse(JSON.stringify(x)); delete c.snooze; c.closed = today(); c.got = got;
  if (x.g === "dep" && x.rate && x.start) c.exp = Math.round(depEarn(x, x.start, today()));
  savDone().push(c);
}
const doneProfit = x => x.coin ? (x.closed ? (x.got == null ? null : x.got + crAcc(x).got - crAcc(x).paid) : crAcc(x).real) : x.g === "dep" && x.got != null ? Math.round(x.got - x.amd) : null;
const doneMoney = (x, n, sign) => x.coin ? fmtUsd(n, sign) : fmt(n, sign);
function doneList() {
  const list = savDone().map(x => ({ x, d: x.closed })).concat(D.savings.filter(x => x.coin && !(x.qty > 0)).map(x => ({ x, d: crLastDate(x) }))).sort((a, b) => (b.d || "").localeCompare(a.d || ""));
  if (!list.length) return "";
  return svSec(t("sd_title")) + `<div class="list">${list.map(({ x, d }) => { const p = doneProfit(x), grp = SGROUPS.find(g => g[0] === x.g);
    return `<button class="row" data-a="go" data-v="${x.closed ? "sdone" : "coin"}" data-id="${esc(x.id)}">${x.coin ? crBadge(x.coin) : `<span class="ico">${svg(grp ? grp[2] : "star", 2)}</span>`}<div class="grow"><div class="t clip">${esc(x.name)}</div><div class="s">${esc(t(x.closed ? "sd_ended" : "sd_sold", { d: d ? yDay(d) : "—" }))}</div></div><span class="t num ${p == null ? "" : posNeg(p)}">${esc(p != null ? doneMoney(x, p, true) : x.got != null ? doneMoney(x, x.got) : "")}</span></button>`; }).join("")}</div><div class="hint" style="font-size:14px">${esc(t("sd_hint"))}</div>`;
}
function scrSavDone(id) {
  const x = savDone().find(y => y.id === id); if (!x) return `<div class="body sub">${topBack(t("savings"))}<div class="card empty">${esc(t("dp_gone"))}</div></div>`;
  const p = doneProfit(x), paid = x.coin ? crAcc(x).paid : x.amd, diff = x.g === "dep" && x.exp && p != null ? p - x.exp : 0;
  const end = svEv("check", "#6B7280", t("dp_closed"), yDay(x.closed), x.got != null ? doneMoney(x, x.got) : "", "");
  return `<div class="body sub">${topBack(t("savings"))}<h1 class="h1">${esc(x.name)}</h1>
    <div class="card hero svh svd"><div class="s">${esc(t(p == null ? "sd_back" : p < 0 ? "sd_lost" : "sd_earned"))}</div><div class="big num">${esc(p != null ? doneMoney(x, p, true) : x.got != null ? doneMoney(x, x.got) : "—")}</div>${p != null ? `<div class="frs">${frLine(t(x.coin ? "cp_paid" : "dp_yours"), esc(doneMoney(x, paid)))}${frLine(t("sd_back"), esc(doneMoney(x, x.got + (x.coin ? crAcc(x).got : 0))), "sum")}</div>` : ""}</div>
    ${x.g === "dep" ? svSec(t("dp_details")) + `<div class="list">${x.rate ? svRow(t("dp_rate"), t("dp_year", { p: String(x.rate).replace(".", ",") })) : ""}${x.exp ? svRow(t("sd_exp"), fmt(x.exp)) : ""}${Math.abs(diff) >= 1 ? svRow(t("sd_bank"), t(diff < 0 ? "fewer" : "extra", { a: fmt(Math.abs(diff)) }), posNeg(diff)) : ""}${x.start ? svRow(t("sd_time"), t("n_days", { n: daysBetween(x.start, x.closed) })) : ""}</div>` : ""}
    ${svSec(t("history"))}<div class="list">${end}${x.coin ? crHist(x) : x.g === "dep" ? depHist(x) : ""}</div>
    <button class="secondary danger" style="background:none" data-a="sdDel" data-id="${esc(x.id)}">${esc(t("sd_del"))}</button></div>`;
}

/* ---------- the list ---------- */
function depRow(x) {
  const n = depNow(x), left = n.ended ? t("ended") : n.days ? (n.left === 1 ? t("dp_left1") : t("dp_left", { n: n.left })) : x.detail || "";
  return `<div class="row">${UI.savEdit ? `<button class="minus" data-a="delSaving" data-id="${esc(x.id)}" aria-label="${esc(t("delete"))}">−</button>` : ""}<button class="svl" data-a="go" data-v="dep" data-id="${esc(x.id)}">${colIco(svg("bank"), SAV_COLOR.dep)}<span class="grow"><span class="trhead"><b class="t clip">${esc(x.name)}</b><b class="t num">${fmt(x.amd)}</b></span>${n.days ? `<span class="track"><i class="fill" style="width:${n.day / n.days * 100}%"></i></span>` : ""}<span class="trhead s"><span>${esc(left)}</span>${n.has ? `<b class="num pos">${esc(t("earned", { a: fmt(n.sofar, true) }))}</b>` : ""}</span></span></button></div>`;
}
function savRow(x, icon) {
  if (x.coin) return crRow(x); if (x.g === "dep") return depRow(x);
  let main = fmt(x.amd), sub = "", bar = "";
  if (x.g !== "goal" && x.cur && x.cur !== "AMD") { main = fmtCur(x.orig, x.cur); sub = fmt(x.amd); }
  const p = x.g === "goal" && x.target ? Math.min(100, Math.round(x.amd / x.target * 100)) : null;
  if (p != null) { sub = x.amd >= x.target ? t("reached") : t("to_go", { a: fmt(x.target - x.amd) }); bar = `<div class="track" style="height:6px;margin-top:6px"><div class="fill" style="width:${p}%;background:${isClassic() ? "var(--ink)" : SAV_COLOR.goal}"></div></div>`; }
  const detail = p != null ? t("of_target", { p, a: fmt(x.target) }) : x.detail;
  return `<div class="row">${UI.savEdit ? `<button class="minus" data-a="delSaving" data-id="${esc(x.id)}" aria-label="${esc(t("delete"))}">−</button>` : ""}<button class="svl" style="align-items:center" data-a="editSaving" data-id="${esc(x.id)}">${colIco(svg(icon), SAV_COLOR[x.g])}<div class="grow"><div class="t clip">${esc(x.name)}</div>${detail ? `<div class="s clip">${esc(detail)}</div>` : ""}${bar}</div><div class="end"><div class="t num">${esc(main)}</div>${sub ? `<div class="s num">${esc(sub)}</div>` : ""}</div></button></div>`;
}
function scrSavings() {
  const live = D.savings.filter(x => !(x.coin && !(x.qty > 0))), inv = g => g === "crypto" || g === "stock", done = doneList();
  const groups = SGROUPS.map(([g, name, icon]) => ({ g, name, icon, items: live.filter(x => x.g === g) })).filter(x => x.items.length);
  return `<div class="body sub">${topBack(t("money"), live.length ? `<button class="act" data-a="savEdit">${esc(UI.savEdit ? t("done") : t("edit"))}</button>` : "")}
    <h1 class="h1">${esc(t("savings"))}</h1>
    ${crOverall()}${groups.map(g => `<div class="sec"><h2 style="font-size:18px">${esc(t(g.name))}</h2>${inv(g.g) ? crHeader(g.items) : `<span class="s num" style="font-weight:600">${fmt(g.items.reduce((s, x) => s + x.amd, 0))}</span>`}</div>${inv(g.g) ? crSummary(g.items) : ""}<div class="list">${g.items.map(x => savRow(x, g.icon)).join("")}</div>`).join("")}
    ${groups.length ? "" : `<div class="card empty">${esc(t("no_savings"))}</div>`}
    <button class="ghost" data-a="newSaving">${esc(t("add_saving"))}</button>
    <div class="hint" style="text-align:center">${esc(t("saving_note"))}</div>${done}</div>`;
}

Object.assign(A, {
  dpMonth: el => { DP.id = el.dataset.id; DP.m = el.dataset.v; const w = $(".dpb"), s = w ? w.scrollLeft : 0; redrawKeep(); setTimeout(() => { const n = $(".dpb"); if (n) n.scrollLeft = s; }, 0); },
  dpMove: el => { DM = { id: el.dataset.id, sign: +el.dataset.v, a: "", date: today(), w: walOn() }; openSheet(sheetDepMove, "money"); setTimeout(() => { const f = $("#dmAmt"); if (f) f.focus(); }, 280); },
  dmWal: () => { DM.w = !DM.w; drawSheet(); },
  dmSave: () => {
    const x = D.savings.find(y => y.id === DM.id), a = Math.round(amt(DM.a)), d = DM.date || today(); if (!x) return;
    if (a <= 0) { toast(t("enter_amount")); return; }
    if (x.start && d < x.start) { toast(t("dep_add_before")); return; }
    if (x.ends && d >= x.ends) { toast(t("dep_add_after")); return; }
    if (d > today()) { toast(t("date")); return; }
    const e = { date: d, amd: DM.sign * a, at: Date.now(), w: walOn() && DM.w }, base = depBase(x);
    const adds = (x.adds || []).concat([e]).sort((p, q) => p.date.localeCompare(q.date) || (p.at || 0) - (q.at || 0));
    let run = base, low = base; adds.forEach(m => { run += m.amd; low = Math.min(low, run); });
    if (DM.sign < 0 && (low < 0 || run <= 0)) { toast(t("dp_toomuch")); return; }
    x.adds = adds; x.amd = Math.round(run); x.upd = Date.now(); walAfterSave(x, false, 0);
    act(DM.sign > 0 ? "dep_in" : "dep_out", x.name + " · " + fmt(a)); save(); closeSheet(); render(); toast(t("saved"));
  },
  sdDel: el => { if (!confirm(t("sd_ask"))) return; D.savDone = savDone().filter(y => y.id !== el.dataset.id); save(); pop(); toast(t("deleted")); }
});
document.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.dm; if (k && DM) DM[k] = e.target.value; });
