// Pocket 2.9: repeating payments, budgets per category, trends, search, split a bill, receipt photos, backup nudge.
"use strict";

/* ================= repeating payments ================= */
const EVERY = ["week", "month", "days", "3month", "year"]; // "days": every r.days days, for example 30
const recDays = v => Math.min(366, Math.max(0, parseInt(v, 10) || 0));
const everyLabel = r => r.every === "days" ? t("every_n_days", { n: r.days }) : t("every_" + r.every);
function stepDate(s, every, days) {
  if (every === "days") return addDays(s, recDays(days) || 30);
  if (every === "week") return addDays(s, 7);
  const months = every === "year" ? 12 : every === "3month" ? 3 : 1;
  const d = parseD(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + months);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return ds(d);
}
const perMonth = r => r.every === "week" ? r.amount * 52 / 12 : r.every === "days" ? r.amount * 365 / 12 / (recDays(r.days) || 30) : r.every === "3month" ? r.amount / 3 : r.every === "year" ? r.amount / 12 : r.amount;
const recAmd = r => r.cur && r.cur !== "AMD" ? Math.round(r.orig * rate(r.cur)) : r.amount;
function recToTx(r, date) {
  const amount = recAmd(r);
  const x = { id: uid(), kind: r.kind, amount, cur: r.cur || "AMD", orig: r.cur && r.cur !== "AMD" ? r.orig : null, cat: r.cat, note: r.name, date, time: "", at: Date.now(), rec: r.id };
  const w = walPick(x.kind, x.cur, x.orig); if (w) x.w = w;
  D.tx.push(x); act("rec_auto", r.name + " · " + fmt(amount) + " · " + shortDay(date)); return x;
}
// add every payment that came due and is set to "by itself"
function processRecurring() {
  if (!D || !D.recurring.length) return;
  let changed = false;
  D.recurring.forEach(r => { let guard = 0; while (r.auto && r.next && r.next <= today() && guard++ < 60) { recToTx(r, r.next); r.next = stepDate(r.next, r.every, r.days); changed = true; } });
  if (changed) save();
}
function comingUp(days) {
  const lim = addDays(today(), days);
  return D.recurring.filter(r => r.next && r.next <= lim).sort((a, b) => a.next.localeCompare(b.next));
}
function recWhen(r) {
  const td = today();
  if (r.next < td) return ["late", t("rec_late")];
  if (r.next === td) return ["acc", t("rec_due_today")];
  const n = Math.round((parseD(r.next) - parseD(td)) / 864e5);
  return [n <= 3 ? "soon" : "", n === 1 ? t("tomorrow") : t("in_days", { n })];
}
function recRow(r, withActions) {
  const c = catOf(r.cat), [cls, when] = recWhen(r), due = r.next <= today() && !r.auto;
  return `<div class="row" style="${due ? "align-items:flex-start" : ""}"><button data-a="editRec" data-id="${r.id}" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;background:none;border:0;padding:0;text-align:left;color:inherit;cursor:pointer">${catIco(c)}
    <div class="grow"><div class="t clip">${esc(r.name)}</div><div class="s" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:2px">${withActions ? `<span class="tag ${cls}">${esc(when)}</span>` : ""}<span>${esc(shortDay(r.next) + " · " + everyLabel(r).toLowerCase())}</span></div>
    ${due && withActions ? `<div style="display:flex;gap:8px;margin-top:8px"><span class="chip on" data-a="recAdd" data-id="${r.id}" style="height:32px">${esc(t("rec_add"))}</span><span class="chip" data-a="recSkip" data-id="${r.id}" style="height:32px;background:var(--soft)">${esc(t("rec_skip"))}</span></div>` : ""}</div></button>
    <span class="t num ${r.kind === "inc" ? "pos" : ""}">${r.kind === "inc" && hid() ? DOTS + " ֏" : (r.kind === "inc" ? "+" : "") + (r.cur && r.cur !== "AMD" ? esc(fmtCur(r.orig, r.cur)) : fmt(r.amount))}</span></div>`;
}
function scrRecur() {
  const out = D.recurring.filter(r => r.kind === "exp"), inn = D.recurring.filter(r => r.kind === "inc");
  const tot = a => a.reduce((s, r) => s + perMonth({ ...r, amount: recAmd(r) }), 0);
  const grp = (l, a) => a.length ? `<div class="label">${esc(l)}</div><div class="list">${a.sort((p, q) => p.next.localeCompare(q.next)).map(r => recRow(r, true)).join("")}</div>` : "";
  return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("repeating"))}</h1>
    ${D.recurring.length ? `<div class="card" style="display:flex;gap:10px;padding:12px"><div class="cnt acc" style="cursor:default"><span class="s">${esc(t("rec_out"))}</span><b class="num" style="font-size:20px">${fmt(tot(out))}</b></div><div class="cnt" style="cursor:default"><span class="s">${esc(t("rec_in"))}</span><b class="num pos" style="font-size:20px">${fmtH(tot(inn), true)}</b></div></div>` : `<div class="card empty">${esc(t("no_rec"))}</div>`}
    ${grp(t("expenses_tab"), out)}${grp(t("income_tab"), inn)}
    <button class="ghost acclink" data-a="newRec" style="border-color:var(--acc)">+ ${esc(t("rec_new"))}</button></div>`;
}
let RC = null;
// the payment after the next one, so you can see that the number of days is right
const rcThen = () => { const n = recDays(RC.days); if (!n || !RC.next) return ""; const a = addDays(RC.next, n); return t("rec_then", { a: shortDay(a), b: shortDay(addDays(a, n)) }); };
function sheetRec() {
  const curs = ["AMD"].concat(D.settings.curs), cats = sortedCats(RC.kind);
  if (!cats.some(c => c.id === RC.cat)) RC.cat = cats[0].id;
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("rec_title"))}</b><span style="width:60px"></span></div>
    <div class="seg"><button class="${RC.kind === "exp" ? "on" : ""}" data-a="rcKind" data-v="exp">${esc(t("expense"))}</button><button class="${RC.kind === "inc" ? "on" : ""}" data-a="rcKind" data-v="inc">${esc(t("income"))}</button></div>
    <label class="field accf"><span class="s">${esc(t("name"))}</span><input data-rc="name" value="${esc(RC.name)}" maxlength="40"></label>
    <label class="field"><span class="s">${esc(t("amount"))} (${CURS[RC.cur]} ${RC.cur})</span><input class="amt" data-rc="amount" inputmode="decimal" value="${esc(RC.amount)}"></label>
    ${curs.length > 1 ? `<div class="chips">${curs.map(c => `<button class="chip ${RC.cur === c ? "on" : ""}" data-a="rcCur" data-v="${c}">${CURS[c]} ${c}</button>`).join("")}</div>` : ""}
    <div class="label" style="margin:0">${esc(t("col_cat"))}</div>
    <div class="chips">${cats.map(c => `<button class="chip ${RC.cat === c.id ? "on" : ""}" data-a="rcCat" data-v="${c.id}">${esc(catName(c))}</button>`).join("")}</div>
    <div class="label" style="margin:0">${esc(t("how_often"))}</div>
    <div class="chips">${EVERY.map(e => `<button class="chip ${RC.every === e ? "on" : ""}" data-a="rcEvery" data-v="${e}">${esc(t("every_" + e))}</button>`).join("")}</div>
    ${RC.every === "days" ? `<label class="field"><span class="s">${esc(t("rec_n_days"))}</span><input id="rcDays" data-rc="days" inputmode="numeric" maxlength="3" value="${esc(RC.days || "")}" placeholder="30"></label>` : ""}
    <label class="field"><span class="s">${esc(t("next_pay"))}</span><input type="date" data-rc="next" value="${esc(RC.next)}"></label>
    ${RC.every === "days" ? `<div class="hint" id="rcThen">${esc(rcThen())}</div>` : ""}
    <div class="row" style="background:var(--soft);border-radius:16px"><div class="grow"><div class="t">${esc(t("rec_auto"))}</div><div class="s">${esc(t("rec_auto_hint"))}</div></div><button class="toggle ${RC.auto ? "on" : ""}" data-a="rcAuto" aria-label="${esc(t("rec_auto"))}"></button></div>
    ${RC.id ? `<button class="secondary" data-a="rcCal">${esc(t("rec_cal"))}</button>` : ""}
    <button class="primary" data-a="rcSave">${esc(t("save"))}</button>
    ${RC.id ? `<button class="secondary danger" data-a="rcDel">${esc(t("delete"))}</button>` : ""}`;
}

/* ================= budget per category ================= */
const catBudgets = () => D.settings.catBudgets || (D.settings.catBudgets = {});
function budgetState(id) {
  const lim = catBudgets()[id]; if (!lim) return null;
  const spent = monthTx(curMonth(), "exp").filter(x => x.cat === id).reduce((s, x) => s + x.amount, 0);
  return { lim, spent, p: Math.round(spent / lim * 100), over: spent > lim };
}
function budgetWarnings() {
  return Object.keys(catBudgets()).map(id => [id, budgetState(id)]).filter(([id, b]) => b && b.p >= 80 && catOf(id)).sort((a, b) => b[1].p - a[1].p);
}
function scrBudgets() {
  const ids = Object.keys(catBudgets()).filter(id => D.cats.exp.some(c => c.id === id));
  return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("budgets"))}</h1><div class="hint">${esc(t("budget_hint"))}</div>
    ${ids.length ? `<div class="list">${ids.map(id => { const c = catOf(id), b = budgetState(id), barc = b.over ? "var(--red)" : b.p >= 80 ? "#EA580C" : catColor(c);
      const tag = b.over ? `<span class="tag late">${esc(t("over_by_short", { a: fmt(b.spent - b.lim) }))}</span>` : b.p >= 80 ? `<span class="tag soon">${esc(t("pct_used", { p: b.p }))}</span>` : `<span class="s">${esc(t("left_n", { a: fmt(b.lim - b.spent) }))}</span>`;
      return `<button class="row" data-a="editBudget" data-id="${id}" style="align-items:flex-start;padding:14px 16px">${catIco(c)}<div class="grow" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><span class="t clip">${esc(catName(c))}</span><span class="t num">${fmt(b.spent)} <span class="s">/ ${fmt(b.lim)}</span></span></div><div class="track" style="height:8px"><div class="fill" style="width:${Math.min(100, b.p)}%;background:${barc}"></div></div>${tag}</div></button>`; }).join("")}</div>` : `<div class="card empty">${esc(t("no_budgets"))}</div>`}
    <button class="ghost acclink" data-a="newBudget" style="border-color:var(--acc)">${esc(t("add_cat_budget"))}</button></div>`;
}
let BG = null;
function sheetBudgetCat() {
  const free = sortedCats("exp").filter(c => BG.id === c.id || !catBudgets()[c.id]);
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("budgets"))}</b><span style="width:60px"></span></div>
    <div class="label" style="margin:0">${esc(t("col_cat"))}</div>
    <div class="chips">${free.map(c => `<button class="chip ${BG.cat === c.id ? "on" : ""}" data-a="bgCat" data-v="${c.id}">${esc(catName(c))}</button>`).join("")}</div>
    <label class="field accf"><span class="s">${esc(t("limit"))}</span><input class="amt" id="bgAmt" data-bg="amount" inputmode="decimal" value="${esc(BG.amount)}"></label>
    <button class="primary" data-a="bgSave">${esc(t("save"))}</button>${BG.id ? `<button class="secondary danger" data-a="bgDel">${esc(t("remove"))}</button>` : ""}`;
}

/* ================= trends ================= */
function scrTrends() {
  const now = new Date(), day = now.getDate(), k = curMonth();
  const pd = new Date(now.getFullYear(), now.getMonth() - 1, 1), pk = ds(pd).slice(0, 7), pdays = new Date(pd.getFullYear(), pd.getMonth() + 1, 0).getDate();
  const upto = (key, d) => monthTx(key, "exp").filter(x => +x.date.slice(8) <= d);
  const cur = upto(k, day), prev = upto(pk, Math.min(day, pdays)), a = sum(cur), b = sum(prev);
  const diff = a - b, pct = b ? Math.round(diff / b * 1000) / 10 : 0;
  const msg = !b ? "" : Math.abs(pct) < 2 ? t("same_as", { m: monthName(pk) }) : diff < 0 ? t("less_than", { a: fmt(-diff), m: monthName(pk) }) : t("more_than", { a: fmt(diff), m: monthName(pk) });
  const months = []; for (let i = 5; i >= 0; i--) months.push(ds(new Date(now.getFullYear(), now.getMonth() - i, 1)).slice(0, 7));
  const vals = months.map(m => [sum(monthTx(m, "inc")), sum(monthTx(m, "exp"))]), max = Math.max(1, ...vals.flat());
  const bars = months.map((m, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0"><div style="height:150px;display:flex;align-items:flex-end;gap:3px"><span style="width:11px;height:${Math.max(2, vals[i][0] / max * 150)}px;border-radius:4px;background:var(--green);opacity:.55"></span><span style="width:11px;height:${Math.max(2, vals[i][1] / max * 150)}px;border-radius:4px;background:var(--acc);opacity:${m === k ? 1 : .5}"></span></div><span class="s" style="${m === k ? "font-weight:700;color:var(--acc-ink)" : ""}">${esc(L().mon_short[+m.slice(5) - 1])}</span></div>`).join("");
  const byC = (list) => { const o = {}; list.forEach(x => o[x.cat] = (o[x.cat] || 0) + x.amount); return o; };
  const ca = byC(cur), cb = byC(prev);
  const changes = [...new Set([...Object.keys(ca), ...Object.keys(cb)])].map(id => [id, (ca[id] || 0) - (cb[id] || 0)]).filter(x => x[1]).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 4);
  return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("trends"))}</h1>
    <div class="card hero" style="display:flex;flex-direction:column;gap:6px"><span class="over">${esc(t("vs_title", { a: monthName(k), b: monthName(pk) }))}</span><span class="big">${b ? (pct > 0 ? "+" : "") + String(pct).replace(".", ",") + "%" : "—"}</span><span class="s">${esc(msg || t("no_tx", { m: monthName(pk) }))}</span></div>
    <div class="card"><div style="display:flex;justify-content:space-between;margin-bottom:10px;gap:8px"><span class="t">${esc(t("six_months"))}</span><span class="s"><span style="color:var(--green)">■</span> ${esc(t("legend_inc"))} &nbsp;<span style="color:var(--acc)">■</span> ${esc(t("legend_spent"))}</span></div><div style="display:flex;gap:4px">${bars}</div></div>
    ${changes.length ? `<div class="label">${esc(t("biggest_changes"))}</div><div class="list">${changes.map(([id, d]) => { const c = catOf(id), was = cb[id] || 0, p = was ? Math.round(d / was * 100) : 100;
      return `<div class="row">${catIco(c)}<div class="grow"><div class="t clip">${esc(catName(c))}</div><div class="s">${fmt(ca[id] || 0)} · ${esc(t("was", { m: monthName(pk), a: fmt(was) }))}</div></div><span class="tag ${d > 0 ? "late" : "good"}">${d > 0 ? "+" : ""}${p}%</span></div>`; }).join("")}</div>` : ""}</div>`;
}

/* ================= search ================= */
const SR = { q: "", period: "all", kind: "all" };
function searchHits() {
  const q = SR.q.trim().toLowerCase(), k = curMonth();
  const pk = ds(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)).slice(0, 7);
  return D.tx.filter(x => (SR.kind === "all" || x.kind === SR.kind) &&
    (SR.period === "all" || (SR.period === "this" ? ym(x.date) === k : SR.period === "last" ? ym(x.date) === pk : x.date.slice(0, 4) === k.slice(0, 4))) &&
    (!q || (x.note + " " + catName(catOf(x.cat)) + " " + x.amount).toLowerCase().includes(q))).sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at);
}
function searchResults() {
  const hits = searchHits(), tot = hits.reduce((s, x) => s + (x.kind === "inc" ? x.amount : -x.amount), 0), q = SR.q.trim();
  const mark = s => { if (!q) return esc(s); const i = s.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? esc(s) : esc(s.slice(0, i)) + `<mark>${esc(s.slice(i, i + q.length))}</mark>` + esc(s.slice(i + q.length)); };
  return `<div class="card" style="display:flex;justify-content:space-between;padding:14px 16px"><span class="s" style="font-weight:600">${esc(t("n_found", { n: hits.length }))}</span><span class="t num">${fmtH(tot, true)}</span></div>
    ${hits.length ? `<div class="list">${hits.slice(0, 200).map(x => { const c = catOf(x.cat); return `<button class="row" data-a="editTx" data-id="${x.id}">${catIco(c)}<div class="grow"><div class="t clip">${mark(x.note || catName(c))}</div><div class="s clip">${esc(catName(c))} · ${esc(shortDay(x.date))}</div></div><span class="t num ${x.kind === "inc" ? "pos" : ""}">${txAmt(x)}</span></button>`; }).join("")}</div>` : `<div class="card empty">${esc(t("no_found"))}</div>`}`;
}
function scrSearch() {
  const chip = (group, v, label) => `<button class="chip ${SR[group] === v ? "on" : ""}" data-a="srSet" data-g="${group}" data-v="${v}" style="${SR[group] === v ? "" : "background:var(--card)"}">${esc(label)}</button>`;
  return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("search"))}</h1>
    <label class="search">${svg("search", 2)}<input id="srq" data-sr="q" type="search" placeholder="${esc(t("search_ph"))}" value="${esc(SR.q)}" autocomplete="off"></label>
    <div class="chips">${chip("period", "all", t("all_time"))}${chip("period", "this", t("p_this_month"))}${chip("period", "last", t("p_last_month"))}${chip("period", "year", t("p_this_year"))}</div>
    <div class="chips">${chip("kind", "all", t("all"))}${chip("kind", "exp", t("expenses_tab"))}${chip("kind", "inc", t("income_tab"))}</div>
    <div id="srRes" style="display:flex;flex-direction:column;gap:16px">${searchResults()}</div></div>`;
}

/* ================= split a bill ================= */
let SP = null;
function sheetSplit() {
  const known = [...new Set(D.debts.map(x => x.name.trim()).filter(Boolean))].filter(n => !SP.people.includes(n)).slice(0, 8);
  const n = SP.people.length + 1, total = amt(SP.amount), share = total / n;
  return `<div class="shead"><button class="act" data-a="close">${esc(t("cancel"))}</button><b>${esc(t("split_title"))}</b><span style="width:60px"></span></div>
    <label class="field"><span class="s">${esc(t("you_paid"))} (֏)</span><input class="amt" data-sp="amount" inputmode="decimal" value="${esc(SP.amount)}" style="font-size:24px;font-weight:700"></label>
    <label class="field"><span class="s">${esc(t("note_field"))}</span><input data-sp="note" value="${esc(SP.note)}" maxlength="80"></label>
    <div class="label" style="margin:0">${esc(t("split_between"))}</div>
    <div class="list" style="background:var(--soft)"><div class="row"><span class="ico" style="background:var(--acc-soft);color:var(--acc-ink)">${esc(t("you")[0])}</span><span class="t grow">${esc(t("you"))}</span><span class="t num">${total ? fmt(share) : ""}</span></div>
      ${SP.people.map((p, i) => `<div class="row">${colIco(esc(p[0].toUpperCase()), catColor({ id: p.toLowerCase() }))}<span class="t grow">${esc(p)}</span><span class="t num">${total ? fmt(share) : ""}</span><button class="linkbtn" data-a="spDel" data-i="${i}" aria-label="${esc(t("delete"))}" style="padding:4px;color:var(--faint)">✕</button></div>`).join("")}
      <div class="row"><span style="width:40px;display:grid;place-items:center;color:var(--acc-ink)">${svg("plus", 2.4)}</span><input class="grow acclink" id="spNew" placeholder="${esc(t("add_person"))}" enterkeyhint="done" style="border:0;outline:none;background:transparent;font-size:16px;min-width:0"></div></div>
    ${known.length ? `<div class="chips">${known.map(k => `<button class="chip" data-a="spKnown" data-v="${esc(k)}" style="background:var(--soft)">+ ${esc(k)}</button>`).join("")}</div>` : ""}
    ${SP.people.length && total ? `<div class="card" style="background:var(--acc-soft);padding:14px"><div class="t">${esc(t("split_will"))}</div><div class="s" style="line-height:1.6">• ${esc(t("split_your_share", { a: fmt(share), c: catName(catOf(SP.cat)) }))}<br>• ${esc(t("split_owes", { p: SP.people.join(", "), a: fmt(share) }))}</div></div>` : ""}
    <button class="primary" data-a="spSave">${esc(t("split_btn"))}</button>`;
}

/* ================= receipt photos (IndexedDB, encrypted with the PIN when it's on) ================= */
async function photoPut(id, dataUrl) {
  const v = KEY ? await seal(dataUrl, KEY, unb64(ENV.salt), ENV.len) : dataUrl;
  await idbRun("photos", "readwrite", st => st.put({ v, enc: !!KEY }, id));
}
async function photoGet(id, key) {
  const r = await idbRun("photos", "readonly", (st, set) => { const q = st.get(id); q.onsuccess = () => set(q.result); });
  if (!r) return null; if (!r.enc) return r.v;
  const env = JSON.parse(r.v), k = key || KEY; if (!k) return null;
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, k, unb64(env.ct)); return new TextDecoder().decode(pt);
}
const photoDel = id => idbRun("photos", "readwrite", st => st.delete(id)).catch(() => { });
// when the PIN is turned on or off, store the photos the same way as the rest of the data
async function photosRekey(oldKey) {
  const ids = D.tx.filter(x => x.photo).map(x => x.id);
  for (const id of ids) { try { const u = await photoGet(id, oldKey); if (u) await photoPut(id, u); } catch (e) { log("photo rekey failed"); } }
}
async function photosAll() { const o = {}; for (const x of D.tx.filter(y => y.photo)) { try { const u = await photoGet(x.id); if (u) o[x.id] = u; } catch (e) { } } return o; }
function shrinkImage(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.72)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("image")); }; img.src = url;
  });
}
function showPhoto(url) {
  const v = document.createElement("div"); v.className = "photoview"; v.innerHTML = `<img src="${url}" alt="">`; v.addEventListener("click", () => v.remove()); document.body.appendChild(v);
}

/* ================= backup nudge ================= */
function backupNudge() {
  const s = D.settings; if (s.backupNudge === false) return "";
  if (D.tx.length + D.notes.length + D.debts.length + D.savings.length < 3) return "";
  if (s.nudgeSnooze && Date.now() - s.nudgeSnooze < 3 * 864e5) return "";
  const age = s.lastBackup ? Math.floor((Date.now() - s.lastBackup) / 864e5) : null;
  if (age !== null && age < 7) return "";
  return `<div class="card" style="display:flex;gap:12px;align-items:center;background:var(--nudge)">${colIco(svg("down", 2), "#2563EB")}<div class="grow"><div class="t">${esc(t("backup_nudge"))}</div><div class="s">${esc(age === null ? t("backup_never") : t("backup_nudge_sub", { n: age }))}</div></div>
    <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><button class="chip" data-a="backup" style="background:#2563EB;color:#FFF;height:34px">${esc(t("save"))}</button><button class="linkbtn" data-a="nudgeLater" style="padding:2px 4px;font-size:13px">${esc(t("later"))}</button></div></div>`;
}
function budgetCard() {
  const w = budgetWarnings(); if (!w.length) return "";
  return `<button class="card" data-a="go" data-v="budgets" style="display:flex;gap:12px;align-items:center;background:var(--warn);border:0;text-align:left;width:100%;cursor:pointer;color:inherit">${colIco(svg("bell", 2), w[0][1].over ? "#D92D20" : "#EA580C")}<div class="grow">${w.slice(0, 2).map(([id, b]) => `<div class="t">${esc(b.over ? t("budget_warn_over", { c: catName(catOf(id)) }) : t("budget_warn_near", { c: catName(catOf(id)), p: b.p }))}</div>`).join("")}<div class="s">${esc(t("budgets"))}</div></div>${svg("chev", 2)}</button>`;
}
function comingCard() {
  const list = comingUp(7); if (!list.length) return "";
  return `<div class="sec"><h2>${esc(t("coming_up"))}</h2><button class="act" style="padding:0" data-a="go" data-v="recur">${esc(t("repeating"))}</button></div><div class="list">${list.slice(0, 5).map(r => recRow(r, true)).join("")}</div>`;
}

/* ================= actions ================= */
Object.assign(A, {
  newRec: () => { RC = { id: null, kind: "exp", name: "", amount: "", cur: "AMD", cat: null, every: "month", days: 30, next: today(), auto: true }; openSheet(sheetRec, "money"); },
  editRec: (el) => { const r = D.recurring.find(x => x.id === el.dataset.id); if (!r) return; RC = { ...r, amount: inAmt(r.cur && r.cur !== "AMD" ? r.orig : r.amount) }; openSheet(sheetRec, "money"); },
  rcKind: (el) => { RC.kind = el.dataset.v; RC.cat = null; drawSheet(); },
  rcCur: (el) => { RC.cur = el.dataset.v; drawSheet(); },
  rcCat: (el) => { RC.cat = el.dataset.v; drawSheet(); },
  rcEvery: (el) => { RC.every = el.dataset.v; if (RC.every === "days" && !RC.days) RC.days = 30; const y = $(".sheet").scrollTop; drawSheet(); $(".sheet").scrollTop = y; },
  rcAuto: () => { RC.auto = !RC.auto; drawSheet(); },
  rcSave: () => {
    const a = amt(RC.amount); if (!RC.name.trim()) { toast(t("name")); return; } if (a <= 0) { toast(t("enter_amount")); return; }
    if (RC.every === "days" && !recDays(RC.days)) { toast(t("rec_n_days")); const f = $("#rcDays"); if (f) f.focus(); return; }
    const fx = RC.cur !== "AMD";
    const r = RC.id ? D.recurring.find(x => x.id === RC.id) : { id: uid() };
    Object.assign(r, { kind: RC.kind, name: RC.name.trim(), cur: RC.cur, orig: fx ? a : null, amount: fx ? Math.round(a * rate(RC.cur)) : a, cat: RC.cat, every: RC.every, next: RC.next || today(), auto: RC.auto });
    if (RC.every === "days") r.days = recDays(RC.days); else delete r.days;
    if (!RC.id) D.recurring.push(r);
    act(RC.id ? "rec_edit" : "rec_add", r.name + " · " + fmt(r.amount)); processRecurring(); save(); closeSheet(); render(); toast(t("saved"));
  },
  rcDel: () => { if (!confirm(t("delete_rec"))) return; act("rec_del", RC.name); D.recurring = D.recurring.filter(x => x.id !== RC.id); save(); closeSheet(); render(); },
  rcCal: () => { const r = D.recurring.find(x => x.id === RC.id); if (!r) return; ics({ id: r.id, text: r.name + " · " + (r.cur && r.cur !== "AMD" ? fmtCur(r.orig, r.cur) : fmt(r.amount)), date: addDays(r.next, -2), time: "10:00", rep: r.every === "3month" ? "none" : r.every === "year" ? "none" : r.every, n: r.days }); },
  recAdd: (el) => { const r = D.recurring.find(x => x.id === el.dataset.id); recToTx(r, r.next); r.next = stepDate(r.next, r.every, r.days); save(); render(); toast(t("rec_added")); },
  recSkip: (el) => { const r = D.recurring.find(x => x.id === el.dataset.id); r.next = stepDate(r.next, r.every, r.days); save(); render(); },
  newBudget: () => { const free = sortedCats("exp").filter(c => !catBudgets()[c.id]); BG = { id: null, cat: free[0] && free[0].id, amount: "" }; openSheet(sheetBudgetCat, "money"); },
  editBudget: (el) => { BG = { id: el.dataset.id, cat: el.dataset.id, amount: inAmt(catBudgets()[el.dataset.id]) }; openSheet(sheetBudgetCat, "money"); },
  bgCat: (el) => { BG.cat = el.dataset.v; drawSheet(); },
  bgSave: () => { const a = amt(BG.amount); if (a <= 0 || !BG.cat) { toast(t("enter_amount")); return; } if (BG.id && BG.id !== BG.cat) delete catBudgets()[BG.id]; catBudgets()[BG.cat] = Math.round(a); act("set_cat_budget", catName(catOf(BG.cat)) + " · " + fmt(a)); save(); closeSheet(); render(); },
  bgDel: () => { delete catBudgets()[BG.id]; act("del_cat_budget", catName(catOf(BG.id))); save(); closeSheet(); render(); },
  srSet: (el) => { SR[el.dataset.g] = el.dataset.v; render(); },
  split: () => { SP = { amount: QA.amount && QA.cur === "AMD" ? QA.amount : QA.amd || QA.amount || "", note: QA.note || "", cat: QA.cat || "restaurants", people: [] }; openSheet(sheetSplit, "money"); setTimeout(() => { const f = $("#spNew"); if (f) f.focus(); }, 300); },
  spKnown: (el) => { SP.people.push(el.dataset.v); drawSheet(); },
  spDel: (el) => { SP.people.splice(+el.dataset.i, 1); drawSheet(); },
  spSave: () => {
    const nf = $("#spNew"); if (nf && nf.value.trim()) SP.people.push(nf.value.trim());
    const total = amt(SP.amount); if (total <= 0) { toast(t("enter_amount")); return; } if (!SP.people.length) { toast(t("split_need")); return; }
    const n = SP.people.length + 1, share = Math.round(total / n), note = SP.note.trim();
    D.tx.push({ id: uid(), kind: "exp", amount: share, cur: "AMD", orig: null, cat: SP.cat, note: (note ? note + " · " : "") + t("split_title").toLowerCase(), date: today(), time: nowTime(), at: Date.now() });
    SP.people.forEach(p => { const x = { id: uid(), dir: "in", name: p, note, date: today(), moves: [{ id: uid(), date: today(), amt: share, note: "", start: true }], done: false, doneAt: null }; if (walOn()) debtTx(x, x.moves[0]); recalc(x); D.debts.push(x); });
    act("split", fmt(total) + " · " + [t("you")].concat(SP.people).join(", ")); save(); closeSheet(); UI.month = null; render(); toast(t("saved"));
  },
  addPhoto: () => { const f = $("#rcptFile"); if (f) f.click(); },
  viewPhoto: async () => { try { const u = await photoGet(QA.editId); if (u) showPhoto(u); } catch (e) { toast(e.message); } },
  delPhoto: async () => { const x = D.tx.find(y => y.id === QA.editId); if (!x) return; await photoDel(x.id); delete x.photo; save(); drawSheet(); },
  nudgeLater: () => { D.settings.nudgeSnooze = Date.now(); save(); render(); },
  nudgeToggle: () => { D.settings.backupNudge = D.settings.backupNudge === false; save(); render(); }
});
document.addEventListener("change", async e => {
  if (e.target.id !== "rcptFile" || !e.target.files[0] || !QA || !QA.editId) return;
  try {
    const url = await shrinkImage(e.target.files[0]); await photoPut(QA.editId, url);
    const x = D.tx.find(y => y.id === QA.editId); x.photo = true; act("add_photo", x.note || catName(catOf(x.cat))); save(); drawSheet();
  } catch (err) { toast(err.message); }
  e.target.value = "";
});
document.addEventListener("input", e => {
  const el = e.target;
  if (el.dataset.rc && RC) { if (el.dataset.rc === "days") el.value = el.value.replace(/\D/g, ""); RC[el.dataset.rc] = el.value; const h = $("#rcThen"); if (h) h.textContent = rcThen(); return; }
  if (el.dataset.bg && BG) { BG[el.dataset.bg] = el.value; return; }
  if (el.dataset.sp && SP) { SP[el.dataset.sp] = el.value; if (el.dataset.sp === "amount") { clearTimeout(SP.tm); SP.tm = setTimeout(() => { const pos = el.selectionStart; drawSheet(); const f = $('[data-sp="amount"]'); if (f) { f.focus(); try { f.setSelectionRange(pos, pos); } catch (x) { } } }, 600); } return; }
  if (el.dataset.sr) { SR.q = el.value; const r = $("#srRes"); if (r) r.innerHTML = searchResults(); }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "spNew") { const v = e.target.value.trim(); if (v) { SP.people.push(v); drawSheet(); setTimeout(() => { const f = $("#spNew"); if (f) f.focus(); }, 20); } } });

// boot() runs at the end of mask.js, the last script
