// Pocket 2.18: My money. What you have on cards, accounts and in cash, in each currency, and everything together in dram.
// D.wallet = { at, day, curs: ["AMD","USD"], moves: [{ id, at, date, k, cur, amt, ref, note }], hist: { "2027-01": { d, t, f } } }
// The balance is never stored: it is counted from the opening amounts, the corrections and every entry made after them.
// So editing, deleting or undoing an entry always gives the right balance.
"use strict";

const r2 = n => Math.round(n * 100) / 100;
const walOn = () => !!(D && D.wallet);
const walCurs = () => [...new Set(["AMD", "USD", "EUR"].concat(D.settings.curs, walOn() ? D.wallet.curs : []))].filter(c => CURS[c]);
const walFmt = (n, c, sign) => (sign && n > 0 ? "+" : "") + fmtCur(n, c).replace(/,00$/, "");
const walConv = (a, from, to) => { const v = from === to ? a : a * rate(from) / (rate(to) || 1); return to === "AMD" ? Math.round(v) : r2(v); };
// Entries from before the amount was typed change nothing; future ones count on their day.
const walCounts = (date, at) => { const w = D.wallet; return date <= today() && (date > w.day || (date === w.day && (at || 0) >= w.at)); };
const walTxAmt = x => (x.kind === "inc" ? 1 : -1) * (x.w && x.w !== "AMD" && x.orig != null ? x.orig : x.amount);
function walBal() {
  const b = {}; if (!walOn()) return b;
  D.wallet.curs.forEach(c => b[c] = 0);
  D.wallet.moves.forEach(m => { if (m.k === "open" || m.k === "fix" || walCounts(m.date, m.at)) b[m.cur] = (b[m.cur] || 0) + m.amt; });
  D.tx.forEach(x => { if (walCounts(x.date, x.at)) { const c = x.w || "AMD"; b[c] = (b[c] || 0) + walTxAmt(x); } });
  for (const c in b) b[c] = r2(b[c]);
  return b;
}
// An entry in another currency: from that currency if there is enough of it, otherwise from dram.
function walPick(kind, cur, amount, old) {
  if (!walOn() || cur === "AMD" || !D.wallet.curs.includes(cur)) return undefined;
  if (kind === "inc") return cur;
  let have = walBal()[cur] || 0;
  if (old && old.w === cur && walCounts(old.date, old.at)) have -= walTxAmt(old);
  return have + 0.004 >= amount ? cur : undefined;
}
function walMove(k, cur, amount, o) {
  if (!walOn() || !amount) return;
  if (!D.wallet.curs.includes(cur)) D.wallet.curs.push(cur);
  D.wallet.moves.push(Object.assign({ id: uid(), at: Date.now(), date: today(), k, cur, amt: r2(amount) }, o));
}

/* ---------- everything together ---------- */
function walParts() {
  const add = (o, c, a) => { if (a) o[c] = r2((o[c] || 0) + a); }, p = { cash: walBal(), dep: {}, stock: {}, crypto: {}, goal: {}, inn: {}, out: {} };
  D.savings.forEach(x => {
    if (x.coin) { const l = crLive(x); add(p[x.g], "USD", l.usd != null ? l.usd : l.cost); }
    else if (x.cur && x.cur !== "AMD" && x.orig != null) add(p[x.g], x.cur, x.orig);
    else add(p[x.g], "AMD", x.amd || 0);
  });
  D.debts.forEach(x => { if (!x.done) add(x.dir === "in" ? p.inn : p.out, "AMD", x.dir === "in" ? x.amount : -x.amount); });
  return p;
}
const walSumAmd = o => Object.keys(o).reduce((s, c) => s + o[c] * rate(c), 0);
function walTotals(p) { const o = {}; Object.values(p).forEach(q => { for (const c in q) o[c] = r2((o[c] || 0) + q[c]); }); return { by: o, all: Math.round(walSumAmd(o)) }; }
const walTotal = () => walTotals(walParts()).all;
// one point per month for the line: the last total seen in that month
function walSnap(force) {
  if (!walOn()) return;
  const h = D.wallet.hist || (D.wallet.hist = {}), k = curMonth(); if (!force && h[k] && h[k].d === today()) return;
  const v = walTotal(); h[k] = { d: today(), t: v, f: h[k] ? h[k].f : v }; save();
}
function walMonthDiff(total) {
  const h = D.wallet.hist || {}, k = curMonth(), prev = Object.keys(h).filter(x => x < k).sort().pop();
  return prev ? total - h[prev].t : h[k] ? total - h[k].f : 0;
}

/* ---------- cards on Today and Money ---------- */
function walCard() {
  if (!walOn()) return `<button class="list row" data-a="walSet" style="border-radius:24px;border:0;width:100%;text-align:left"><span class="ico" style="background:var(--acc-soft);color:var(--acc-ink)">${svg("wallet")}</span><div class="grow"><div class="t">${esc(t("wl_ask"))}</div><div class="s">${esc(t("wl_ask_sub"))}</div></div>${svg("chev", 2)}</button>`;
  const b = walBal(), rest = Object.keys(b).filter(c => c !== "AMD" && b[c]);
  return `<button class="card hero walcard" data-a="go" data-v="wallet"><span class="grow"><span class="s">${esc(t("wl_cash"))}</span><b class="num">${esc(walFmt(b.AMD || 0, "AMD"))}</b>${rest.length ? `<span class="s num">${esc(rest.map(c => walFmt(b[c], c, true)).join("  "))}</span>` : ""}<span class="walall">${esc(t("wl_all"))} <strong class="num">${fmt(walTotal())}</strong></span></span>${svg("chev", 2.4)}</button>`;
}
// Today: the same amount in one quiet line
function walRow() {
  if (!walOn()) return walCard();
  const b = walBal(), rest = Object.keys(b).filter(c => c !== "AMD" && b[c]);
  return `<button class="list row walrow" data-a="go" data-v="wallet"><span class="grow t">${esc(t("wl_cash"))}</span><span class="end"><b class="num">${esc(walFmt(b.AMD || 0, "AMD"))}</b>${rest.length ? `<span class="s num">${esc(rest.map(c => walFmt(b[c], c, true)).join("  "))}</span>` : ""}</span>${svg("chev", 2)}</button>`;
}
const walDue = () => walOn() ? D.savings.filter(x => x.g === "dep" && x.ends && x.ends <= today() && x.snooze !== today()) : [];
const depFull = x => { const di = depInterest(x); return Math.round((x.amd || 0) + (di ? di.total : 0)); };
function depEndCards() {
  return walDue().map(x => `<div class="card" style="display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px">${colIco(svg("bank"), "#2563EB")}<div class="grow"><div class="t">${esc(t("wl_dep_ended"))}</div><div class="s clip">${esc(x.name)} · ${fmt(depFull(x))}</div></div><button class="chip" data-a="depEnd" data-id="${esc(x.id)}" style="background:#2563EB;color:#FFF;height:44px;border-radius:22px;flex:none">${esc(t("wl_check"))}</button></div>`).join("");
}

/* ---------- My money ---------- */
function walChart(total) {
  const h = D.wallet.hist || {}, ks = Object.keys(h).sort().slice(-6), k = curMonth(); if (!ks.includes(k)) ks.push(k);
  if (ks.length < 2) return `<div class="card s">${esc(t("wl_line_later"))}</div>`;
  const v = ks.map(x => x === k ? total : h[x].t), lo = Math.min(...v), hi = Math.max(...v), W = 326, H = 96;
  const pt = v.map((y, i) => [Math.round(8 + i * (W - 16) / (v.length - 1)), Math.round(H - 12 - (hi > lo ? (y - lo) / (hi - lo) : 0.5) * (H - 24))]);
  return `<div class="card" style="padding:16px"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(t("wl_by_month"))}: ${esc(ks.map((x, i) => L().mon_short[+x.slice(5) - 1] + " " + fmt(v[i])).join(", "))}" style="display:block;width:100%;height:auto;color:var(--acc)"><path d="M${pt.map(p => p.join(" ")).join("L")}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pt[pt.length - 1][0]}" cy="${pt[pt.length - 1][1]}" r="6" fill="currentColor"/></svg>
    <div style="display:flex;justify-content:space-between" class="s">${ks.map(x => `<span>${esc(L().mon_short[+x.slice(5) - 1])}</span>`).join("")}</div></div>`;
}
function scrWallet() {
  if (!walOn()) return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("wl_title"))}</h1>${walCard()}</div>`;
  const p = walParts(), tt = walTotals(p), diff = walMonthDiff(tt.all), curs = walCurs().concat(Object.keys(tt.by)).filter((c, i, a) => a.indexOf(c) === i && tt.by[c]), fx = curs.filter(c => c !== "AMD");
  const row = (key, icon, col, name, a) => {
    const o = p[key], cs = walCurs().concat(Object.keys(o)).filter((c, i, l) => l.indexOf(c) === i && o[c]); if (!cs.length && key !== "cash") return "";
    const main = cs[0] || "AMD", rest = cs.slice(1), sub = rest.length ? rest.map(c => walFmt(o[c], c, true)).join("  ") : main !== "AMD" ? "≈ " + fmt(o[main] * rate(main)) : "";
    return `<button class="row" ${a}>${colIco(svg(icon), col)}<div class="grow t">${esc(name)}</div><div class="end"><div class="t num ${key === "out" ? "neg" : ""}">${esc(walFmt(o[main] || 0, main))}</div>${sub ? `<div class="s num">${esc(sub)}</div>` : ""}</div></button>`;
  };
  const sav = 'data-a="go" data-v="savings"', deb = 'data-a="go" data-v="debts"';
  const log = D.wallet.moves.filter(m => m.k !== "open").slice().sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at).slice(0, 20);
  return `<div class="body sub">${topBack(t("money"), `<button class="act" data-a="walSet">${esc(t("wl_correct"))}</button>`)}<h1 class="h1">${esc(t("wl_title"))}</h1>
    <div class="card hero walhero">${curs.map(c => `<div class="wline"><span>${CURS[c]} ${c}</span><b class="num">${esc(walFmt(tt.by[c], c))}</b></div>${c !== "AMD" ? `<div class="s num" style="text-align:right">≈ ${fmt(tt.by[c] * rate(c))}</div>` : ""}`).join("")}
      ${fx.length ? `<hr>` : ""}<div class="s">${esc(t("wl_all"))}</div><div class="big">${fmt(tt.all)}</div>
      <div class="s">${esc([diff ? t("wl_month", { a: fmt(diff, true) }) : "", ...fx.map(c => "1 " + CURS[c] + " = " + String(rate(c)).replace(".", ",") + " ֏")].filter(Boolean).join(" · "))}</div></div>
    <div class="tiles two"><button class="secondary" data-a="walAdd" data-v="1" style="background:var(--card)">+ ${esc(t("add"))}</button><button class="secondary" data-a="walAdd" data-v="-1" style="background:var(--card)">− ${esc(t("wl_take_btn"))}</button></div>
    <button class="secondary" data-a="walEx" style="background:var(--card);margin-top:-6px">${esc(t("wl_exchange"))}</button>
    <div class="sec"><h2>${esc(t("wl_where"))}</h2></div>
    <div class="list">${row("cash", "wallet", "#16A34A", t("wl_cash"), 'data-a="walSet"')}${row("dep", "bank", SAV_COLOR.dep, t("deposits"), sav)}${row("stock", "trend", SAV_COLOR.stock, t("stocks"), sav)}${row("crypto", "coin", SAV_COLOR.crypto, t("crypto"), sav)}${row("goal", "target", SAV_COLOR.goal, t("goals"), sav)}${row("inn", "down", "#2563EB", t("owed_to_you"), deb)}${row("out", "up", "#DC2626", t("you_owe"), deb)}</div>
    <div class="sec"><h2>${esc(t("wl_by_month"))}</h2></div>${walChart(tt.all)}
    ${log.length ? `<div class="sec"><h2>${esc(t("wl_changes"))}</h2></div><div class="list">${log.map(m => { const off = m.k !== "fix" && !walCounts(m.date, m.at); const own = m.k === "add" || m.k === "take"; return `<div class="row" ${own ? `data-a="waDel" data-id="${esc(m.id)}" role="button" tabindex="0" style="cursor:pointer"` : ""}><div class="grow"><div class="t clip">${esc(t(m.k === "depadd" && m.amt > 0 ? "wl_k_depout" : "wl_k_" + m.k))}${m.note ? " · " + esc(m.note) : ""}</div><div class="s">${esc(dayLabel(m.date))}${off ? " · " + esc(t(m.date > today() ? "wl_not_yet" : "wl_before")) : ""}</div></div><span class="t num ${off ? "faint" : m.amt > 0 ? "pos" : ""}">${esc(walFmt(m.amt, m.cur, true))}</span></div>`; }).join("")}</div>` : ""}
    <div class="hint">${esc(t("wl_since", { d: yDay(D.wallet.day) }))}</div></div>`;
}

/* ---------- type or correct the amounts ---------- */
let WS = null;
function sheetWalSet() {
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("wl_now"))}</b><span style="width:60px"></span></div>
    <div class="hint">${esc(t("wl_now_hint"))}</div><div class="label" style="margin:0">${esc(t("wl_curs"))}</div>
    <div class="chips">${walCurs().map(c => `<button class="chip ${WS.curs.includes(c) ? "on" : ""}" data-a="wsCur" data-v="${c}" aria-pressed="${WS.curs.includes(c)}">${CURS[c]} ${c}</button>`).join("")}</div>
    ${WS.curs.map((c, i) => `<label class="field ${i ? "" : "accf"}"><span class="s">${CURS[c]} ${c}</span><input class="amt" data-ws="${c}" inputmode="decimal" value="${esc(WS.v[c] || "")}" placeholder="0" style="font-size:22px;font-weight:700"></label>`).join("")}
    <div id="wsDiff">${wsDiff()}</div><button class="primary" data-a="wsSave">${esc(t("save"))}</button>`;
}
function wsChanges() { const b = walBal(); return [...new Set(Object.keys(b).concat(WS.curs))].map(c => [c, r2((WS.curs.includes(c) ? amt(WS.v[c]) : 0) - (b[c] || 0))]).filter(x => x[1]); }
function wsDiff() {
  if (!walOn()) return `<div class="hint">${esc(t("wl_first_hint"))}</div>`;
  const d = wsChanges(); if (!d.length) return "";
  return `<div class="list" style="background:var(--soft)">${d.map(([c, a]) => `<div class="row"><span class="grow">${esc(t("wl_diff"))} ${CURS[c]}</span><b class="num">${esc(walFmt(a, c, true))}</b></div>`).join("")}</div><div class="hint" style="margin-top:8px">${esc(t("wl_fix_hint"))}</div>`;
}

/* ---------- add or remove an amount by hand (2.21): not income, not an expense ---------- */
let WA = null;
const waMark = c => WA.sign > 0 ? "+" + CURS[c] : "−" + CURS[c];
function sheetWalAdd() {
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t(WA.sign > 0 ? "wl_k_add" : "wl_k_take"))}</b><span style="width:60px"></span></div>
    <div class="chips">${walCurs().map(c => `<button class="chip ${WA.cur === c ? "on" : ""}" data-a="waCur" data-v="${c}" aria-pressed="${WA.cur === c}">${CURS[c]} ${c}</button>`).join("")}</div>
    <label class="field accf"><span class="s">${esc(t("amount"))} (${esc(waMark(WA.cur))})</span><input class="amt" id="waAmt" data-wa="a" inputmode="decimal" value="${esc(WA.a)}" placeholder="0" style="font-size:22px;font-weight:700"></label>
    <label class="field"><span class="s">${esc(t("note_field"))}</span><input data-wa="note" value="${esc(WA.note)}" maxlength="60"></label>
    <div class="hint">${esc(t(WA.sign > 0 ? "wl_add_hint" : "wl_take_hint"))}</div><button class="primary" data-a="waSave">${esc(t("save"))}</button>`;
}
function waRemove(id) {
  const m = D && D.wallet && D.wallet.moves.find(x => x.id === id); if (!m) return;
  D.wallet.moves = D.wallet.moves.filter(x => x !== m); act("wl_undo", walFmt(m.amt, m.cur, true) + (m.note ? " · " + m.note : "")); save(); render();
}

/* ---------- exchange ---------- */
let WX = null;
function sheetWalEx() {
  const chips = (k) => `<div class="chips">${walCurs().map(c => `<button class="chip ${WX[k] === c ? "on" : ""}" data-a="wxCur" data-k="${k}" data-v="${c}">${CURS[c]} ${c}</button>`).join("")}</div>`;
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("wl_exchange"))}</b><span style="width:60px"></span></div>
    <div class="label" style="margin:0">${esc(t("wl_gave"))}</div>${chips("from")}<label class="field accf"><span class="s">${CURS[WX.from]}</span><input class="amt" data-wx="a" inputmode="decimal" value="${esc(WX.a)}" placeholder="0"></label>
    <div class="label" style="margin:0">${esc(t("wl_got"))}</div>${chips("to")}<label class="field"><span class="s">${CURS[WX.to]}</span><input class="amt" id="wxB" data-wx="b" inputmode="decimal" value="${esc(WX.b)}" placeholder="0"></label>
    <div class="hint">${esc(t("wl_ex_hint"))}</div><button class="primary" data-a="wxSave">${esc(t("save"))}</button>`;
}

/* ---------- "paid from" and "received to" ---------- */
let WB = {};
const wbReset = dir => { WB = { dir: dir || "out", cur: null, amount: "", touched: false }; };
wbReset();
function wbSrc() { // what the entry is worth: [currency, amount]
  if (SHEET && SHEET.render === sheetCrMove) return ["USD", parseQ(CM.q) * parseQ(CM.p)];
  if (SHEET && SHEET.render === sheetWalDel) return WB.src;
  return SV.coin ? ["USD", parseQ(SV.qtyS) * parseQ(SV.buyS)] : [SV.cur, SV.id ? 0 : amt(SV.orig)];
}
function wbCur() { if (WB.cur != null) return WB.cur; const [c, a] = wbSrc(); return c !== "AMD" && D.wallet.curs.includes(c) && (WB.dir === "in" || (walBal()[c] || 0) + 0.004 >= a) ? c : "AMD"; }
function wbAmount() { if (WB.touched) return WB.amount; const c = wbCur(); if (!c) return ""; const [s, a] = wbSrc(); return a ? inAmt(walConv(a, s, c)) : ""; }
function wbInner() {
  const c = wbCur(), curs = [...new Set(["AMD"].concat(D.wallet.curs))];
  return `<div class="label" style="margin:0">${esc(t(WB.dir === "in" ? "wl_received" : "wl_paid"))}</div>
    <div class="chips">${curs.map(x => `<button class="chip ${c === x ? "on" : ""}" data-a="wbCur" data-v="${x}">${CURS[x]} ${x}</button>`).join("")}<button class="chip ${c === "" ? "on" : ""}" data-a="wbCur" data-v="">${esc(t("wl_none"))}</button></div>
    ${c ? `<label class="field"><span class="s">${esc(t(WB.dir === "in" ? "wl_got_amt" : "wl_paid_amt"))} (${CURS[c]})</span><input class="amt" data-wb="amount" inputmode="decimal" value="${esc(wbAmount())}" placeholder="0"></label>` : ""}`;
}
const walBlock = () => walOn() ? `<div id="wbBox" class="wbox">${wbInner()}</div>` : "";
function wbDraw() { const b = $("#wbBox"); if (b) b.innerHTML = wbInner(); }
function wbCommit(k, x, date) { const c = wbCur(), a = amt(wbAmount()); if (!walOn() || !c || a <= 0) return; walMove(k, c, WB.dir === "in" ? a : -a, { ref: x.id, note: x.name, date: date || today() }); }
const walSwitch = (on, sub) => `<div class="row" style="background:var(--soft);border-radius:16px"><div class="grow"><div class="t">${esc(t("wl_take"))}</div><div class="s">${esc(sub)}</div></div><button class="toggle ${on ? "on" : ""}" data-a="svWal" aria-label="${esc(t("wl_take"))}"></button></div>`;
function walSavBlock() {
  if (!walOn()) return "";
  if (SV.g === "dep") return walSwitch(SV.wal !== false, t(SV.id ? "wl_take_adds" : "wl_take_sub", { d: yDay(D.wallet.day) }));
  if (SV.g === "goal") return walSwitch(SV.wal !== false, t("wl_take_goal"));
  if (SV.id && SV.coin) return "";
  if (!SV.id) return walBlock();
  return `<div class="label" style="margin:0">${esc(t("wl_manual"))}</div><div class="seg">${[["", "wl_nothing"], ["out", "wl_bought"], ["in", "wl_sold"]].map(([v, n]) => `<button class="${(WB.man || "") === v ? "on" : ""}" data-a="wbMan" data-v="${v}">${esc(t(n))}</button>`).join("")}</div>${WB.man ? walBlock() : ""}`;
}
// after a saving is saved: keep the money moves in step with it
function walAfterSave(x, isNew, was) {
  if (!walOn()) return;
  if (x.g === "dep") {
    if (isNew) x.w = SV.wal !== false;
    D.wallet.moves = D.wallet.moves.filter(m => !(m.ref === x.id && (m.k === "dep" || m.k === "depadd")));
    if (x.w) walMove("dep", "AMD", -depBase(x), { ref: x.id, note: x.name, date: x.start || ds(new Date(x.at)), at: x.at });
    (x.adds || []).forEach(a => { if (a.w) walMove("depadd", "AMD", -a.amd, { ref: x.id, note: x.name, date: a.date, at: a.at }); });
  } else if (x.g === "goal") { if (SV.wal !== false) walMove("goal", "AMD", -(x.amd - (was || 0)), { ref: x.id, note: x.name }); }
  else if (isNew) wbCommit("buy", x, x.bdate);
  else if (!x.coin && WB.man) wbCommit(WB.man === "in" ? "sell" : "buy", x);
}

/* ---------- deleting a saving ---------- */
let WD = null;
function sheetWalDel() {
  const x = D.savings.find(y => y.id === WD.id);
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b class="clip">${esc(x.name)}</b><span style="width:60px"></span></div>
    ${WD.back ? walBlock() + `<button class="primary" data-a="wdBack">${esc(t("wl_add_del"))}</button>` : `<div class="hint">${esc(t("wl_del_ask"))}</div>
    <button class="primary" data-a="wdAsk">${esc(t("wl_came_back"))}</button><button class="secondary" data-a="wdMistake">${esc(t("wl_mistake"))}</button><button class="secondary" data-a="wdOnly">${esc(t("wl_only_del"))}</button><div class="hint">${esc(t("wl_mistake_hint"))}</div>`}`;
}
function walRemove(x, key) {
  act(key || "del_sav", x.name + " · " + fmt(x.amd)); D.savings = D.savings.filter(y => y !== x); if (!D.savings.length) UI.savEdit = false;
  const tp = UI.stack[UI.stack.length - 1]; if (tp && (tp[0] === "coin" || tp[0] === "dep") && tp[1] === x.id) UI.stack.pop();
}

/* ---------- a deposit ended ---------- */
let WE = null;
function weRows() { const b = walBal().AMD || 0; return `<div class="row"><span class="grow">${esc(t("wl_cash_now"))}</span><b class="num">${fmt(b)}</b></div><div class="row"><span class="grow">${esc(t("wl_after"))}</span><b class="num pos">${fmt(b + amt(WE.amount))}</b></div>`; }
function sheetDepEnd() {
  const x = D.savings.find(y => y.id === WE.id), int = depFull(x) - x.amd, ended = x.ends && x.ends <= today();
  return `<div class="shead"><button class="act" data-a="${ended ? "weLater" : "close"}">${esc(t(ended ? "later" : "cancel"))}</button><b>${esc(t(ended ? "wl_dep_ended" : "wl_dep_close"))}</b><span style="width:60px"></span></div>
    <div class="list" style="background:var(--soft)"><div class="row"><span class="grow">${esc(x.name)}</span><b class="num">${fmt(x.amd)}</b></div>${ended && int > 0 ? `<div class="row"><span class="grow">${esc(t("wl_interest"))}, ${String(x.rate).replace(".", ",")}%</span><b class="num pos">${fmt(int, true)}</b></div>` : ""}</div>
    ${WE.ext != null ? `<label class="field accf"><span class="s">${esc(t("wl_new_end"))}</span><input type="date" data-we="ext" value="${esc(WE.ext)}" min="${addDays(today(), 1)}"></label><div class="hint">${esc(t("wl_ext_hint"))}</div><button class="primary" data-a="weExtSave">${esc(t("save"))}</button>`
    : `<label class="field accf"><span class="s">${esc(t("wl_got_amt"))} (֏)</span><input class="amt" data-we="amount" inputmode="decimal" value="${esc(WE.amount)}" style="font-size:22px;font-weight:700"></label><div class="hint">${esc(t("wl_check_hint"))}</div>
    <div class="list" id="weRows" style="background:var(--soft)">${weRows()}</div><button class="primary" id="weAdd" data-a="weAdd">${esc(t("wl_add_n", { a: fmt(amt(WE.amount)) }))}</button>${ended ? `<button class="secondary" data-a="weExt">${esc(t("wl_extended"))}</button>` : ""}<div class="hint">${esc(t("wl_nothing_yet"))}</div>`}`;
}
const depEndOpen = x => { const ended = x.ends && x.ends <= today(); WE = { id: x.id, amount: inAmt(ended ? depFull(x) : x.amd), ext: null }; openSheet(sheetDepEnd, "money"); };

const walOldNew = A.newSaving, walOldEdit = A.editSaving, walOldMove = A.crMove, walOldDel = A.delSaving;
const wdOne = () => D.savings.find(y => y.id === WD.id), wdDone = () => { save(); closeSheet(); render(); toast(t("deleted")); };
Object.assign(A, {
  walSet: () => { const b = walBal(); WS = { curs: walOn() ? D.wallet.curs.slice() : ["AMD"], v: {} }; for (const c in b) WS.v[c] = inAmt(b[c]); openSheet(sheetWalSet, "money"); },
  wsCur: el => { const c = el.dataset.v, i = WS.curs.indexOf(c); if (i < 0) WS.curs = walCurs().filter(x => x === c || WS.curs.includes(x)); else if (WS.curs.length > 1) WS.curs.splice(i, 1); drawSheet(); },
  wsSave: () => {
    if (!walOn()) {
      if (!WS.curs.some(c => amt(WS.v[c]) > 0)) { toast(t("enter_amount")); return; }
      const at = Date.now(); D.wallet = { at, day: today(), curs: WS.curs.slice(), moves: WS.curs.map(c => ({ id: uid(), at, date: today(), k: "open", cur: c, amt: r2(amt(WS.v[c])) })), hist: {} };
      act("wl_set", WS.curs.map(c => walFmt(amt(WS.v[c]), c)).join(", "));
    } else {
      const d = wsChanges(), keep = WS.curs.slice(); d.forEach(([c, a]) => walMove("fix", c, a)); D.wallet.curs = keep;
      if (d.length) act("wl_fix", d.map(([c, a]) => walFmt(a, c, true)).join(", "));
    }
    walSnap(true); save(); closeSheet(); render(); toast(t("saved"));
  },
  walAdd: el => { WA = { sign: +el.dataset.v, cur: "AMD", a: "", note: "" }; openSheet(sheetWalAdd, "money"); setTimeout(() => { const f = $("#waAmt"); if (f) f.focus(); }, 280); },
  waCur: el => { WA.cur = el.dataset.v; drawSheet(); },
  waSave: () => {
    const a = amt(WA.a); if (a <= 0) { toast(t("enter_amount")); return; }
    const k = WA.sign > 0 ? "add" : "take"; walMove(k, WA.cur, WA.sign * a, { note: WA.note.trim() });
    const m = D.wallet.moves[D.wallet.moves.length - 1], txt = walFmt(m.amt, m.cur, true); act("wl_" + k, txt + (m.note ? " · " + m.note : "")); save(); closeSheet(); render();
    qkHideBar(); const b = document.createElement("div"); b.className = "undobar"; b.setAttribute("role", "status");
    b.innerHTML = `${svg("check", 3)}<span class="grow clip">${esc(txt)}</span><button data-a="waUndo" data-id="${esc(m.id)}">${esc(t("qk_undo"))}</button>`; document.body.appendChild(b); qkTimer = setTimeout(qkHideBar, 5000);
  },
  waUndo: el => { const id = el.dataset.id; qkHideBar(); waRemove(id); },
  waDel: el => { if (confirm(t("wl_undo_ask"))) { waRemove(el.dataset.id); toast(t("deleted")); } },
  walEx: () => { const o = D.wallet.curs.find(c => c !== "AMD") || "USD"; WX = { from: "AMD", to: o, a: "", b: "", touched: false }; openSheet(sheetWalEx, "money"); },
  wxCur: el => { const k = el.dataset.k, o = k === "from" ? "to" : "from", v = el.dataset.v; if (WX[o] === v) WX[o] = WX[k]; WX[k] = v; if (!WX.touched) WX.b = amt(WX.a) ? inAmt(walConv(amt(WX.a), WX.from, WX.to)) : ""; drawSheet(); },
  wxSave: () => {
    const a = amt(WX.a), b = amt(WX.b); if (a <= 0 || b <= 0) { toast(t("enter_amount")); return; }
    const ref = uid(); walMove("ex", WX.from, -a, { ref }); walMove("ex", WX.to, b, { ref }); act("wl_ex", walFmt(a, WX.from) + " → " + walFmt(b, WX.to)); save(); closeSheet(); render(); toast(t("saved"));
  },
  wbCur: el => { WB.cur = el.dataset.v; WB.touched = false; wbDraw(); },
  wbMan: el => { wbReset(el.dataset.v || "out"); WB.man = el.dataset.v; drawSheet(); },
  svWal: () => { SV.wal = SV.wal === false; drawSheet(); },
  newSaving: el => { wbReset("out"); walOldNew(el); },
  editSaving: el => { wbReset("out"); walOldEdit(el); },
  crMove: el => { wbReset(el.dataset.v === "sell" ? "in" : "out"); walOldMove(el); },
  delSaving: el => { if (!walOn()) return walOldDel(el); WD = { id: el.dataset.id, back: false }; if (wdOne()) openSheet(sheetWalDel, "money"); },
  wdMistake: () => { const x = wdOne(); D.wallet.moves = D.wallet.moves.filter(m => m.ref !== x.id); walRemove(x); wdDone(); },
  wdOnly: () => { walRemove(wdOne()); wdDone(); },
  wdAsk: () => {
    const x = wdOne(); if (x.g === "dep") return depEndOpen(x);
    const l = crLive(x); wbReset("in"); WB.src = l ? ["USD", l.usd != null ? l.usd : l.cost] : x.cur && x.cur !== "AMD" ? [x.cur, x.orig] : ["AMD", x.amd]; WD.back = true; drawSheet();
  },
  wdBack: () => { const x = wdOne(), c = wbCur(), a = amt(wbAmount()); savArchive(x, c && a > 0 ? walConv(a, c, x.coin ? "USD" : "AMD") : null); wbCommit(x.g === "goal" ? "goal" : "sell", x); walRemove(x); wdDone(); },
  depEnd: el => { const x = D.savings.find(y => y.id === el.dataset.id); if (x) depEndOpen(x); },
  weLater: () => { const x = D.savings.find(y => y.id === WE.id); x.snooze = today(); save(); closeSheet(); render(); },
  weExt: () => { const x = D.savings.find(y => y.id === WE.id), n = x.start && x.ends > x.start ? daysBetween(x.start, x.ends) : 365; let e = addDays(x.ends, n); if (e <= today()) e = addDays(today(), n); WE.ext = e; drawSheet(); },
  weExtSave: () => { const x = D.savings.find(y => y.id === WE.id); if (!WE.ext || WE.ext <= today()) { toast(t("wl_new_end")); return; } (x.log = x.log || []).push({ d: today(), at: Date.now(), to: WE.ext, was: x.ends }); x.ends = WE.ext; delete x.snooze; act("dep_ext", x.name + " · " + yDay(x.ends)); save(); closeSheet(); render(); toast(t("saved")); },
  weAdd: () => {
    const x = D.savings.find(y => y.id === WE.id), a = amt(WE.amount); if (a <= 0) { toast(t("enter_amount")); return; }
    walMove("depend", "AMD", Math.min(a, x.amd), { ref: x.id, note: x.name });
    const int = r2(a - x.amd); // only the interest is income, the rest was already yours
    if (int > 0) { const y = { id: uid(), at: Date.now(), time: nowTime(), kind: "inc", amount: int, cur: "AMD", orig: null, cat: "other_in", note: t("wl_interest") + " · " + x.name, date: today() }; D.tx.push(y); act("add_inc", txLine(y)); }
    savArchive(x, a); walRemove(x, "dep_end"); save(); closeSheet(); render(); toast(t("saved"));
  },
  depCal: () => { const x = D.savings.find(y => y.id === SV.id); if (x && x.ends) ics({ id: x.id, text: t("wl_dep_ended") + " · " + x.name, date: x.ends, time: "10:00", rep: "none" }); }
});
document.addEventListener("input", e => {
  const d = e.target.dataset, v = e.target.value; if (!D) return;
  if (d.wa && WA) WA[d.wa] = v;
  else if (d.ws && WS) { WS.v[d.ws] = v; $("#wsDiff").innerHTML = wsDiff(); }
  else if (d.wx && WX) { WX[d.wx] = v; if (d.wx === "b") WX.touched = true; else if (!WX.touched) { WX.b = amt(v) ? inAmt(walConv(amt(v), WX.from, WX.to)) : ""; $("#wxB").value = WX.b; } }
  else if (d.wb) { WB.amount = v; WB.touched = true; if (WB.cur == null) WB.cur = wbCur(); }
  else if (d.we && WE) { WE[d.we] = v; if (d.we === "amount") { $("#weRows").innerHTML = weRows(); $("#weAdd").textContent = t("wl_add_n", { a: fmt(amt(v)) }); } }
  else if ((d.s || d.cm) && $("#wbBox")) wbDraw();
  else if (d.q === "amount" && $("#qaFrom")) $("#qaFrom").textContent = qaFrom();
});
// Add screen, other currency: which money it will use
function qaFrom() { const c = walPick(QA.kind, QA.cur, amt(QA.amount), QA.editId && D.tx.find(x => x.id === QA.editId)) || "AMD"; return t(QA.kind === "inc" ? "wl_to_cur" : "wl_from_cur", { c: CURS[c] + " " + c }); }
