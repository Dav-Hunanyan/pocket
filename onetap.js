// Pocket 2.14: one-tap expenses. Buttons on Today that save an expense with one touch.
// They live in D.settings.quick: [{ id, name, amount (AMD), cat, icon, prices? }]. With two or more "prices" a tap opens a choice (2.16). A saved expense keeps the button's id in "qk".
"use strict";

Object.assign(IC, {
  coffee: "M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v3M12.5 3v3",
  bus: "M6 4h12a1.5 1.5 0 0 1 1.5 1.5V17h-15V5.5A1.5 1.5 0 0 1 6 4zM4.5 11h15M7.5 17v2.5M16.5 17v2.5M8 14h.01M16 14h.01",
  bread: "M6 11a3.2 3.2 0 0 1 1-6h10a3.2 3.2 0 0 1 1 6v8H6zM10 11v4M14 11v4",
  taxi: "M5 16h14M6 16l1.5-6h9L18 16M5 16v3M19 16v3M10.5 10V7h3v3",
  minus: "M5 12h14"
});
const QK_MAX = 11, QK_DAYS = 90, QK_PRICES = 12;
const qkMany = q => !!(q.prices && q.prices.length > 1);
const qkSort = l => [...new Set(l)].sort((a, b) => a - b);
const QK_ICONS = ["coffee", "bread", "fork", "drop", "cart", "bag", "bus", "taxi", "fuel", "car", "heart", "sport", "gift", "play", "book", "paw", "wifi", "receipt", "house", "star"];
const QK_WORDS = [
  ["coffee", /coffee|latte|espresso|cappuc|սուրճ|կոֆե|кофе|латте|café/i],
  ["bread", /bread|bakery|հաց|լավաշ|хлеб|лаваш|\bpan\b/i],
  ["taxi", /taxi|yandex go|\bgg\b|տաքսի|такси/i],
  ["bus", /\bbus\b|metro|ավտոբուս|մետրո|автобус|метро|autob/i],
  ["fuel", /fuel|petrol|gasolin|բենզին|վառելիք|бензин|заправ/i],
  ["drop", /water|ջուր|\bвода|agua/i],
  ["fork", /lunch|dinner|breakfast|ճաշ|ընթրիք|նախաճաշ|обед|ужин|завтрак|almuerzo|cena/i]
];
const quicks = () => D.settings.quick || [];
const qkGuessIcon = (name, cat) => (QK_WORDS.find(w => w[1].test(name)) || [catOf(cat).icon])[0];
const qkIco = (q, extra) => { const col = catColor(catOf(q.cat)); return `<span class="ico" style="background:${tint(col, 0.13)};color:${col}${extra || ""}">${svg(q.icon || catOf(q.cat).icon, 1.9)}</span>`; };

// Things bought again and again: the same note at least twice, or the same category and amount (no note) at least 3 times.
function qkSuggest(have) {
  const from = addDays(today(), -QK_DAYS), g = new Map();
  D.tx.forEach(x => {
    if (x.kind !== "exp" || x.debt || x.rec || x.date < from || x.date > today() || (x.cur && x.cur !== "AMD") || !(x.amount > 0)) return;
    const note = (x.note || "").trim(); if (note.includes(" · ") || note.length > 24) return;
    const key = note ? "n:" + note.toLowerCase() : "c:" + x.cat + ":" + x.amount;
    if (!g.has(key)) g.set(key, { note, list: [] }); g.get(key).list.push(x);
  });
  const taken = new Set(have.map(q => q.name.trim().toLowerCase())), out = [];
  g.forEach(o => {
    if (o.list.length < (o.note ? 2 : 3)) return;
    const last = o.list.reduce((a, b) => (b.date > a.date || (b.date === a.date && b.at >= a.at)) ? b : a), by = {};
    o.list.forEach(x => by[x.amount] = (by[x.amount] || 0) + 1);
    let amount = last.amount; for (const a in by) if (by[a] > by[amount]) amount = +a; // usual price, or the latest one
    const cat = catOf(last.cat).id, name = o.note || catName(catOf(cat));
    if (taken.has(name.toLowerCase())) return; taken.add(name.toLowerCase());
    out.push({ id: uid(), name, amount, cat, icon: qkGuessIcon(name, cat), n: o.list.length });
  });
  return out.sort((a, b) => b.n - a.n);
}
const qkClean = q => Object.assign({ id: q.id, name: q.name, amount: q.amount, cat: q.cat, icon: q.icon }, qkMany(q) ? { prices: q.prices.slice() } : {});
const qkLabel = q => qkMany(q) ? t("qk_n_prices", { n: q.prices.length }) : fmt(q.amount);
// First time only: start with the things you already buy often.
function qkSeed() {
  if (!D || D.settings.quick) return;
  const s = qkSuggest([]).slice(0, 7); if (!s.length) return;
  D.settings.quick = s.map(qkClean); save();
}

/* ---------- Today ---------- */
let QK_LAST = null, qkTimer = null; // { tx, q } of the expense that can be undone now
function oneTapCard() {
  const list = quicks(), now = today();
  const head = `<div class="sec"><h2>${esc(t("qk_title"))}</h2>${list.length ? `<button class="act" style="padding:0;color:var(--acc-ink)" data-a="qkEdit">${esc(t("edit"))}</button>` : ""}</div>`;
  if (!list.length) return head + `<button class="ghost" data-a="qkEdit">${esc(t("qk_new_btn"))}</button><div class="hint" style="margin-top:-6px">${esc(t("qk_empty"))}</div>`;
  const cnt = {}; D.tx.forEach(x => { if (x.qk && x.date === now) cnt[x.qk] = (cnt[x.qk] || 0) + 1; });
  return head + `<div class="hbox">${list.map(q => `<button class="qk ${QK_LAST && QK_LAST.q === q.id ? "on" : ""}" data-a="qkAdd" data-id="${esc(q.id)}" aria-label="${esc(t("add") + " " + q.name + ", " + qkLabel(q))}">${qkIco(q)}<span class="t">${esc(q.name)}</span><span class="s num">${esc(qkLabel(q))}</span>${cnt[q.id] ? `<b class="qkn">${cnt[q.id]}</b>` : ""}</button>`).join("")}
    ${list.length < QK_MAX ? `<button class="qk add" data-a="qkNew">${svg("plus", 2)}<span class="t">${esc(t("new"))}</span></button>` : ""}</div>`;
}
function qkHideBar() { clearTimeout(qkTimer); QK_LAST = null; const b = $(".undobar"); if (b) b.remove(); document.querySelectorAll(".qk.on").forEach(e => e.classList.remove("on")); }
function qkTx(q, amount) {
  const c = catOf(q.cat), note = q.name === catName(c) ? "" : q.name;
  const x = { id: uid(), at: Date.now(), time: nowTime(), kind: "exp", amount, cur: "AMD", orig: null, cat: c.id, note, date: today(), qk: q.id };
  D.tx.push(x); act("add_exp", txLine(x)); UI.month = null; save();
  qkHideBar(); QK_LAST = { tx: x.id, q: q.id }; render();
  const old = $(".toast"); if (old) old.remove();
  const b = document.createElement("div"); b.className = "undobar"; b.setAttribute("role", "status");
  b.innerHTML = `${svg("check", 3)}<span class="grow clip">${esc(q.name)} · ${fmt(amount)}</span><button data-a="qkUndo">${esc(t("qk_undo"))}</button>`;
  document.body.appendChild(b); qkTimer = setTimeout(qkHideBar, 5000);
}

/* ---------- choose one of several prices ---------- */
let QC = null; // id of the button whose prices are open
function sheetQkPick() {
  const q = quicks().find(x => x.id === QC), used = D.tx.filter(x => x.qk === q.id).reduce((a, b) => !a || b.at >= a.at ? b : a, null), last = used && used.amount;
  return `<div style="display:flex;align-items:center;gap:12px;min-height:48px">${qkIco(q, ";width:44px;height:44px;border-radius:22px")}<div class="grow"><b class="clip" style="display:block;font-size:20px;line-height:25px">${esc(q.name)}</b><span class="s" style="font-size:14px">${esc(t("qk_pick"))}</span></div><button class="act" data-a="close">${esc(t("cancel"))}</button></div>
    <div class="qkps">${q.prices.map(p => `<button class="qkp ${p === last ? "on" : ""}" data-a="qkPick" data-v="${p}"><b class="num">${fmt(p)}</b>${p === last ? `<span>${esc(t("qk_last"))}</span>` : ""}</button>`).join("")}</div>
    <button class="ghost" data-a="qkOther">${esc(t("qk_other"))}</button>`;
}

/* ---------- different price today ---------- */
let QP = null;
function qkOpenPrice(q, amount) { QP = { id: q.id, amount }; openSheet(sheetQkPrice, "today"); setTimeout(() => { const f = $("#qpAmt"); if (f) { f.focus(); f.select(); } }, 280); }
function sheetQkPrice() {
  const q = quicks().find(x => x.id === QP.id);
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b class="clip">${esc(q.name)}</b><span style="width:60px"></span></div>
    <label class="field accf"><span class="s">${esc(t("qk_price_today"))} (֏)</span><input id="qpAmt" class="amt" data-qp="amount" inputmode="decimal" value="${esc(QP.amount)}"></label>
    <button class="primary" data-a="qpSave">${esc(t("qk_once"))}</button>
    <button class="secondary" data-a="qpSave" data-v="keep">${esc(t("qk_keep"))}</button>`;
}

/* ---------- edit the buttons ---------- */
let QE = null, QN = null; // draft list, draft button
const qkRedraw = () => { const s = $(".sheet"), y = s ? s.scrollTop : 0; drawSheet(); const n = $(".sheet"); if (n) n.scrollTop = y; };
function sheetQkEdit() {
  const sug = QE.length < QK_MAX ? QE_SUG.filter(s => !QE.some(q => q.name.trim().toLowerCase() === s.name.toLowerCase())).slice(0, 5) : [];
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("qk_edit_title"))}</b><button class="act" style="font-weight:700;color:var(--acc-ink)" data-a="qeSave">${esc(t("save"))}</button></div>
    ${QE.length ? `<div class="list" style="background:var(--soft);flex:none">${QE.map((q, i) => `<div class="row qerow"><button class="qedel" data-a="qeDel" data-i="${i}" aria-label="${esc(t("delete") + " " + q.name)}"><span class="minus" style="display:grid;place-items:center">${svg("minus", 3)}</span></button>
      <button class="qename" data-a="qeOpen" data-i="${i}">${qkIco(q)}<span class="grow"><span class="t clip" style="display:block">${esc(q.name)}</span><span class="s clip" style="display:block">${esc(catName(catOf(q.cat)))}</span></span></button>
      ${qkMany(q) ? `<button class="qeprice" style="border:0;cursor:pointer" data-a="qeOpen" data-i="${i}">${esc(qkLabel(q))}</button>` : `<label class="qeprice"><input class="amt" data-qe="${i}" inputmode="decimal" value="${esc(q.price)}" aria-label="${esc(q.name + ", " + t("amount"))}"><span class="mute">֏</span></label>`}</div>`).join("")}</div>` : ""}
    ${QE.length < QK_MAX ? `<button class="ghost" style="flex:none" data-a="qeNew">${esc(t("qk_new_btn"))}</button>` : ""}
    ${sug.length ? `<div class="label" style="margin:0">${esc(t("qk_often"))}</div><div class="list" style="background:var(--soft);flex:none">${sug.map(s => `<div class="row" style="cursor:default">${qkIco(s)}<div class="grow"><div class="t clip">${esc(s.name)}</div><div class="s">${fmt(s.amount)} · ${esc(t("qk_times", { n: s.n }))}</div></div><button class="qesug" data-a="qeSug" data-id="${s.id}">${esc(t("add"))}</button></div>`).join("")}</div>` : ""}
    ${QE.length ? `<div class="hint">${esc(t("qk_hint"))}</div>` : ""}`;
}
// the chips with prices, redrawn alone while you type so the keyboard stays open
function qnChips() {
  return QN.prices.map((p, i) => `<button class="chip" data-a="qnDelPrice" data-i="${i}" aria-label="${esc(t("delete") + " " + fmt(p))}">${inAmt(p)}${svg("x", 2.4)}</button>`).join("") || `<span class="s" style="padding:4px">${esc(t("qk_no_prices"))}</span>`;
}
function qnRange() {
  const a = amt(QN.from), b = amt(QN.to), s = amt(QN.step), h = $("#qnMax"); if (h) h.hidden = true;
  if (!(a > 0 && b > a && s > 0)) return;
  if (Math.floor((b - a) / s + 1e-9) + 1 > QK_PRICES) { if (h) h.hidden = false; return; }
  QN.prices = []; for (let i = 0; a + i * s <= b + 1e-6; i++) QN.prices.push(Math.round((a + i * s) * 100) / 100);
  const c = $("#qnPrices"); if (c) c.innerHTML = qnChips();
}
function qnMany() {
  const f = (k, l) => `<label class="field" style="min-width:0"><span class="s">${esc(t(l))}</span><input class="amt" data-qn="${k}" inputmode="decimal" value="${esc(QN[k])}" placeholder="0"></label>`;
  return `<div class="tiles" style="gap:8px">${f("from", "qk_from")}${f("to", "qk_to")}${f("step", "qk_every")}</div>
    <div class="hint neg" id="qnMax" hidden>${esc(t("qk_max", { n: QK_PRICES }))}</div>
    <div class="label" style="margin:0">${esc(t("qk_prices"))} (֏)</div><div class="chips" id="qnPrices">${qnChips()}</div>
    <div style="display:flex;gap:8px;align-items:stretch"><label class="field grow"><span class="s">${esc(t("qk_add_price"))}</span><input id="qnExtra" class="amt" data-qn="extra" inputmode="decimal" value="${esc(QN.extra)}" placeholder="0"></label><button class="qesug" style="height:auto;border-radius:16px" data-a="qnAddPrice">${esc(t("add"))}</button></div>
    <div class="hint">${esc(t("qk_many_hint"))}</div>`;
}
let QE_SUG = [];
function qkOpenEdit() { QE = quicks().map(q => ({ ...q, price: inAmt(q.amount) })); QE_SUG = qkSuggest([]); openSheet(sheetQkEdit, "today"); }
function sheetQkNew() {
  const cats = sortedCats("exp"); if (!cats.some(c => c.id === QN.cat)) QN.cat = cats[0].id;
  const icon = QN.icon || qkGuessIcon(QN.name, QN.cat), col = catColor(catOf(QN.cat));
  const icons = QK_ICONS.includes(icon) ? QK_ICONS : [icon].concat(QK_ICONS);
  return `<div class="shead"><button class="act" data-a="qnBack">${esc(t(QN.list ? "back" : "cancel"))}</button><b>${esc(QN.i == null ? t("qk_new_btn").replace("+ ", "") : t("edit"))}</b><span style="width:60px"></span></div>
    <label class="field accf"><span class="s">${esc(t("name"))}</span><input id="qnName" data-qn="name" value="${esc(QN.name)}" maxlength="24"></label>
    <div class="seg"><button class="${QN.many ? "" : "on"}" data-a="qnMany" data-v="">${esc(t("qk_one"))}</button><button class="${QN.many ? "on" : ""}" data-a="qnMany" data-v="1">${esc(t("qk_many"))}</button></div>
    ${QN.many ? qnMany() : `<label class="field"><span class="s">${esc(t("amount"))} (֏)</span><input class="amt" data-qn="price" inputmode="decimal" value="${esc(QN.price)}" placeholder="0"></label>`}
    <div class="label" style="margin:0">${esc(t("col_cat"))}</div>
    <div class="chips">${cats.map(c => `<button class="chip ${QN.cat === c.id ? "on" : ""}" data-a="qnCat" data-v="${esc(c.id)}">${esc(catName(c))}</button>`).join("")}</div>
    <div class="label" style="margin:0">${esc(t("pick_icon"))}</div>
    <div class="iconpick" id="qnIcons">${icons.map(i => `<button class="${icon === i ? "on" : ""}" data-a="qnIcon" data-v="${i}" aria-label="${i}" aria-pressed="${icon === i}" style="${icon === i ? `background:${col}${isClassic() ? "" : ";color:#FFF"}` : ""}">${svg(i)}</button>`).join("")}</div>
    <button class="primary" data-a="qnSave">${esc(t(QN.list ? "done" : "save"))}</button>`;
}
function qkOpenNew(o) { QN = Object.assign({ i: null, id: uid(), name: "", price: "", cat: null, icon: null, list: false, prices: [], from: "", to: "", step: "", extra: "" }, o);
  QN.prices = (QN.prices || []).slice(); QN.many = QN.prices.length > 1;
  if (QN.many) { const p = QN.prices, d = p[1] - p[0]; QN.from = inAmt(p[0]); QN.to = inAmt(p[p.length - 1]); QN.step = p.every((x, i) => !i || Math.abs(x - p[i - 1] - d) < 0.01) ? inAmt(d) : ""; }
  openSheet(sheetQkNew, "today"); if (QN.i == null) setTimeout(() => { const f = $("#qnName"); if (f) f.focus(); }, 280); }
function qkStore(list) { D.settings.quick = list.map(qkClean); act("qk_edit", list.map(q => q.name).join(", ").slice(0, 120)); save(); closeSheet(); render(); toast(t("saved")); }

Object.assign(A, {
  qkAdd: el => { const q = quicks().find(x => x.id === el.dataset.id); if (!q) return; if (qkMany(q)) { qkHideBar(); QC = q.id; openSheet(sheetQkPick, "today"); } else qkTx(q, q.amount); },
  qkPick: el => { const q = quicks().find(x => x.id === QC); closeSheet(); if (q) qkTx(q, +el.dataset.v); },
  qkOther: () => { const q = quicks().find(x => x.id === QC); if (q) qkOpenPrice(q, ""); },
  qkUndo: () => {
    const l = QK_LAST; qkHideBar(); if (!l || !D) return;
    const x = D.tx.find(y => y.id === l.tx); if (!x) return;
    act("del_exp", txLine(x)); if (x.photo) photoDel(x.id); D.tx = D.tx.filter(y => y !== x); save(); render();
  },
  qkEdit: () => qkOpenEdit(),
  qkNew: () => qkOpenNew({}),
  qpSave: el => {
    const a = amt(QP.amount), q = quicks().find(x => x.id === QP.id); if (a <= 0) { toast(t("enter_amount")); return; }
    if (el.dataset.v === "keep") {
      if (!qkMany(q)) q.amount = a;
      else if (!q.prices.includes(a)) { if (q.prices.length >= QK_PRICES) { toast(t("qk_full", { n: QK_PRICES })); return; } q.prices = qkSort(q.prices.concat(a)); }
    }
    closeSheet(); qkTx(q, a);
  },
  qeDel: el => { QE.splice(+el.dataset.i, 1); qkRedraw(); },
  qeSug: el => { const s = QE_SUG.find(x => x.id === el.dataset.id); if (s && QE.length < QK_MAX) QE.push({ ...qkClean(s), price: inAmt(s.amount) }); qkRedraw(); },
  qeOpen: el => { const i = +el.dataset.i, q = QE[i]; qkOpenNew({ i, id: q.id, name: q.name, price: q.price, cat: q.cat, icon: q.icon, prices: q.prices, list: true }); },
  qeNew: () => qkOpenNew({ list: true }),
  qeSave: () => { for (const q of QE) { if (qkMany(q)) continue; q.amount = amt(q.price); if (q.amount <= 0) { toast(t("enter_amount")); return; } } qkStore(QE); },
  qnBack: () => { if (QN.list) openSheet(sheetQkEdit, "today"); else closeSheet(); },
  qnCat: el => { QN.cat = el.dataset.v; qkRedraw(); },
  qnIcon: el => { QN.icon = el.dataset.v; qkRedraw(); },
  qnMany: el => {
    const many = !!el.dataset.v; if (many === QN.many) return; QN.many = many;
    if (many && !QN.prices.length && amt(QN.price) > 0) QN.prices = [amt(QN.price)];
    if (!many && !(amt(QN.price) > 0) && QN.prices.length) QN.price = inAmt(QN.prices[0]);
    qkRedraw();
  },
  qnDelPrice: el => { QN.prices.splice(+el.dataset.i, 1); $("#qnPrices").innerHTML = qnChips(); },
  qnAddPrice: () => {
    const a = amt(QN.extra); if (a <= 0) { const f = $("#qnExtra"); if (f) f.focus(); return; }
    if (!QN.prices.includes(a) && QN.prices.length >= QK_PRICES) { toast(t("qk_full", { n: QK_PRICES })); return; }
    QN.prices = qkSort(QN.prices.concat(a)); QN.extra = ""; $("#qnExtra").value = ""; $("#qnPrices").innerHTML = qnChips();
  },
  qnSave: () => {
    if (QN.many && amt(QN.extra) > 0 && QN.prices.length < QK_PRICES) QN.prices = qkSort(QN.prices.concat(amt(QN.extra))); // typed but not added
    const name = QN.name.trim(), prices = QN.many ? QN.prices : [], amount = QN.many ? (prices.includes(amt(QN.price)) ? amt(QN.price) : prices[0] || 0) : amt(QN.price);
    if (!name) { const f = $("#qnName"); if (f) f.focus(); return; } if (amount <= 0) { toast(t("enter_amount")); return; }
    const q = { id: QN.id, name, amount, price: inAmt(amount), prices: prices.length > 1 ? prices : undefined, cat: QN.cat, icon: QN.icon || qkGuessIcon(name, QN.cat) };
    if (!QN.list) { qkStore(quicks().concat(q)); return; }
    if (QN.i == null) QE.push(q); else QE[QN.i] = q;
    openSheet(sheetQkEdit, "today");
  }
});
document.addEventListener("input", e => {
  const d = e.target.dataset;
  if (d.qp && QP) QP.amount = e.target.value;
  else if (d.qe && QE) QE[+d.qe].price = e.target.value;
  else if (d.qn && QN) { QN[d.qn] = e.target.value; if (["from", "to", "step"].includes(d.qn)) qnRange(); }
});
document.addEventListener("change", e => { if (e.target.id === "qnName" && QN && !QN.icon && SHEET && SHEET.render === sheetQkNew) { const n = document.createElement("div"); n.innerHTML = sheetQkNew(); $("#qnIcons").innerHTML = n.querySelector("#qnIcons").innerHTML; } });

/* ---------- hold a button to change today's price ---------- */
let qkHold = null, qkHeld = false;
const qkStop = () => { if (qkHold) { clearTimeout(qkHold.tm); qkHold = null; } };
document.addEventListener("pointerdown", e => {
  qkStop(); qkHeld = false;
  const el = e.target.closest && e.target.closest(".qk[data-id]"); if (!el || e.button) return;
  qkHold = { x: e.clientX, y: e.clientY, tm: setTimeout(() => {
    qkHold = null; const q = D && quicks().find(x => x.id === el.dataset.id); if (!q) return;
    qkHeld = true; qkOpenPrice(q, qkMany(q) ? "" : inAmt(q.amount));
  }, 500) };
});
document.addEventListener("pointermove", e => { if (qkHold && Math.hypot(e.clientX - qkHold.x, e.clientY - qkHold.y) > 10) qkStop(); });
["pointerup", "pointercancel"].forEach(n => document.addEventListener(n, () => { qkStop(); if (qkHeld) setTimeout(() => { qkHeld = false; }, 350); }));
window.addEventListener("scroll", qkStop, { passive: true });
// the finger lifting after a hold must not also save the expense or close the new sheet
document.addEventListener("click", e => { if (qkHeld) { qkHeld = false; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest(".qk")) e.preventDefault(); });
