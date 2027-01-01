// Pocket 2.23: the Today and Money pages, and "free to spend": what is left in the budget after the repeating payments still to come this month.
"use strict";

/* ---------- repeating payments keep their own day of the month ---------- */
// r.dom is the day you chose (1-31). A short month moves one payment earlier, the next one goes back to its day.
const DOM_EVERY = ["month", "3month", "year"];
function recNext(r) {
  if (!DOM_EVERY.includes(r.every)) return stepDate(r.next, r.every, r.days);
  return onDom(stepDate(r.next, r.every), r.dom || parseD(r.next).getDate());
}
function onDom(s, dom) { const d = parseD(s), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return s.slice(0, 8) + pad2(Math.min(dom, last)); }
function recStep(r) { if (DOM_EVERY.includes(r.every) && !r.dom) r.dom = parseD(r.next).getDate(); r.next = recNext(r); }

/* ---------- free to spend ---------- */
function stillToPay(k) {
  const end = ds(new Date(+k.slice(0, 4), +k.slice(5), 0)), out = [];
  if (k === curMonth()) D.recurring.filter(r => r.kind === "exp" && r.next).forEach(r => {
    const c = Object.assign({}, r); let n = 0, guard = 0;
    while (c.next <= end && guard++ < 60) { n++; recStep(c); }
    if (n) out.push({ name: r.name, n, sum: n * recAmd(r) });
  });
  return { list: out, n: out.reduce((a, x) => a + x.n, 0), sum: out.reduce((a, x) => a + x.sum, 0) };
}
function freeOf(k) {
  const budget = D.settings.budgets[k] || 0, spent = sum(monthTx(k, "exp")), due = stillToPay(k), left = budget - spent, free = left - due.sum, dl = daysLeftIn(k);
  return { budget, spent, due, left, free, dl, day: dl && free > 0 ? free / dl : 0, pct: budget ? Math.round(spent / budget * 100) : 0 };
}
const dueText = d => d.n === 1 ? t("fr_due1", { n: d.list[0].name }) : t("fr_due_n", { n: d.n });
const frLine = (a, b, cls) => `<span class="frl ${cls || ""}"><span>${esc(a)}</span><b class="num">${b}</b></span>`;

// Today: the one strong card
function freeCard() {
  const k = curMonth(), f = freeOf(k);
  if (!f.budget) return `<div class="card hero frc"><button class="frm" data-a="tab" data-v="money"><span class="s">${esc(t("spent_in", { m: monthName(k) }))}</span><b class="frb num">${fmt(f.spent)}</b></button>
    ${f.due.n ? `<div class="frs">${frLine(dueText(f.due), fmt(f.due.sum))}</div>` : ""}<div class="s" style="margin-top:8px">${esc(t("fr_set"))}</div><button class="frset" data-a="budget">${esc(t("set_budget").replace("+ ", ""))}</button></div>`;
  const sub = f.left < 0 ? t("over_by", { a: fmt(-f.left) }) : f.free < 0 ? t("fr_short") : f.day ? t("per_day", { a: fmt(trRound(f.day)) }) : "";
  return `<button class="card hero frc" data-a="tab" data-v="money"><span class="frt"><span class="grow"><span class="s">${esc(t("fr_title", { m: monthName(k) }))}</span><b class="frb num">${fmt(f.free)}</b><span class="s frd">${esc(sub)}</span></span>
      <span class="frr"><svg viewBox="0 0 84 84" fill="none" aria-hidden="true"><circle cx="42" cy="42" r="35" stroke="currentColor" stroke-opacity=".25" stroke-width="9"/>${f.pct > 0 ? `<circle cx="42" cy="42" r="35" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(Math.min(100, f.pct) * 2.199).toFixed(1)} 220" transform="rotate(-90 42 42)"/>` : ""}</svg><span><b>${f.pct}%</b><i>${esc(t("legend_spent"))}</i></span></span></span>
    ${f.due.n ? `<span class="frs">${frLine(t("fr_left"), fmt(f.left))}${frLine(dueText(f.due), fmt(-f.due.sum))}</span>` : ""}</button>`;
}

// Money: the same numbers, line by line
function moneyCard(k) {
  const f = freeOf(k), inc = sum(monthTx(k, "inc"));
  const head = (title, btn) => `<div class="sec" style="padding:0;margin:0;min-height:32px"><span class="t" style="font-size:18px">${esc(title)}</span><button class="act" data-a="budget">${esc(btn)}</button></div>`;
  const income = frLine(t("income"), fmtH(inc, true), inc ? "pos" : "");
  if (!f.budget) return `<div class="card mnc">${head(t("spent_in", { m: monthName(k) }), t("set_budget"))}<div class="big num">${fmt(f.spent)}</div><div class="frs">${income}${f.due.n ? frLine(dueText(f.due), fmt(f.due.sum)) : ""}</div></div>`;
  return `<div class="card mnc">${head(t("mn_budget"), t("mn_change"))}<div class="track"><div class="fill ${f.left < 0 ? "over" : ""}" style="width:${Math.min(100, f.pct)}%"></div></div>
    <div class="s ${f.left < 0 ? "neg" : ""}" style="font-size:14px">${esc(t("spent_of", { a: fmt(f.spent), b: fmt(f.budget) }))}</div>
    <div class="frs">${income}${frLine(t("fr_left"), fmt(f.left), f.left < 0 ? "neg" : "")}${f.due.n ? frLine(dueText(f.due), fmt(-f.due.sum)) + frLine(t("fr_free"), fmt(f.free), "sum" + (f.free < 0 ? " neg" : "")) : ""}</div></div>`;
}

/* ---------- one line for notices on Today ---------- */
function notices() {
  const out = [], s = D.settings, pk = prevMonth(curMonth());
  walDue().forEach(x => out.push({ ic: "bank", t: t("wl_dep_ended"), s: x.name + " · " + fmt(depFull(x)), a: `data-a="depEnd" data-id="${esc(x.id)}"` }));
  budgetWarnings().slice(0, 2).forEach(([id, b]) => out.push({ ic: "bell", t: b.over ? t("budget_warn_over", { c: catName(catOf(id)) }) : t("budget_warn_near", { c: catName(catOf(id)), p: b.p }), s: t("budgets"), a: 'data-a="go" data-v="budgets"' }));
  if (!tipRead()) out.push({ ic: "bulb", t: t("tip_title"), s: t("tip_tap"), a: 'data-a="tipOpen"' });
  if (s.revSeen !== pk && revHas(pk)) out.push({ ic: "bars", t: t("rv_ready", { m: mName(pk) }), s: t("rv_ready_sub"), a: `data-a="revOpen" data-id="${pk}"` });
  const age = backupDue(); if (age !== false) out.push({ ic: "down", t: t("backup_nudge"), s: age === null ? t("backup_never") : t("backup_nudge_sub", { n: age }), a: 'data-a="backup"', later: true });
  return out;
}
function noticeCard() {
  const list = notices(); if (!list.length) return "";
  const open = UI.ntOpen && list.length > 1, later = `<button class="ntb" data-a="nudgeLater">${esc(t("later"))}</button>`, chev = `<span class="ntv">${svg("chev", 2.2)}</span>`;
  return `<div class="list ntc">${(open ? list : list.slice(0, 1)).map(n => `<div class="ntr"><button class="ntm" ${n.a}>${svg(n.ic, 2)}<span class="grow"><b class="${open ? "" : "clip"}">${esc(n.t)}</b>${open ? `<span class="s">${esc(n.s)}</span>` : ""}</span>${!n.later && (open || list.length === 1) ? chev : ""}</button>${!open && list.length > 1 ? `<button class="ntb" data-a="ntMore">${esc(t("nt_more", { n: list.length - 1 }))}</button>` : n.later ? later : ""}</div>`).join("")}</div>`;
}

/* ---------- Today ---------- */
function habitRow(h) {
  const on = !!h.log[today()], n = streak(h), sub = h.per >= 7 ? (n ? t("streak", { n }) : t("every_day_cap")) : t("this_week_short", { a: habitWeek(h), b: h.per });
  return `<button class="row htap" data-a="habitTick" data-id="${esc(h.id)}" aria-pressed="${on}"><span class="grow"><span class="t clip" style="display:block">${esc(h.name)}</span><span class="s">${esc(sub)}</span></span><span class="tick ${on ? "on" : ""}">${on ? svg("check", 3) : ""}</span></button>`;
}
function scrToday() {
  const d = new Date(), now = today(), hs = D.habits;
  const rems = D.reminders.filter(r => !r.done && r.date && r.date <= now).sort(remSort);
  const pins = D.notes.filter(n => n.pinned).sort((a, b) => b.at - a.at).slice(0, 4);
  const sec = (name, right) => `<div class="sec"><h2>${esc(name)}</h2>${right || ""}</div>`, link = (a, n) => `<button class="act" ${a}>${esc(n)}</button>`;
  return `<div class="body" style="gap:14px">
    <div class="top"><span class="grow" style="font-size:20px;font-weight:700;letter-spacing:-.3px">${esc(L().wd_long[d.getDay()] + ", " + d.getDate() + " " + L().months[d.getMonth()])}</span>
      <span style="display:flex;gap:8px">${eyeBtn()}<button class="round" data-a="go" data-v="settings" aria-label="${esc(t("settings"))}">${svg("gear", 2)}</button></span></div>
    ${noticeCard()}${oneTapCard()}${freeCard()}${walRow()}
    ${sec(t("reminders"), link('data-a="tab" data-v="rem"', t("see_all")))}
    ${rems.length ? `<div class="list tickr">${rems.slice(0, 5).map(remRow).join("")}</div>` : `<div class="card empty" style="padding:18px">${esc(t("nothing_due"))}</div>`}
    ${sec(t("habits"), hs.length ? `<span class="s" style="font-size:15px">${esc(t("n_of_m_done", { a: hs.filter(h => h.log[now]).length, b: hs.length }))}</span>` : "")}
    ${hs.length ? `<div class="list">${workRows()}${hs.filter(h => !workOf(h)).map(habitRow).join("")}</div>` : `<button class="ghost" data-a="newHabit">${esc(t("new_habit"))}</button>`}
    ${comingCard()}${crTodayCard()}
    ${pins.length ? sec(t("pinned"), link('data-a="tab" data-v="notes"', t("notes"))) + `<div class="tiles two">${pins.map(noteTile).join("")}</div>` : ""}
  </div>`;
}

/* ---------- Money ---------- */
const MN_TOOLS = [["trends", "trend", "trends"], ["budgets", "target", "budgets"], ["recur", "repeat", "repeating"], ["debts", "people", "debts"], ["stmt", "receipt", "statement"], ["hist", "clock", "history"]];
function scrMoney() {
  const k = UI.month || curMonth(), isCur = k === curMonth(), exp = monthTx(k, "exp"), spent = sum(exp), by = {};
  exp.forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amount);
  const cats = Object.keys(by).sort((a, b) => by[b] - by[a]), days = {};
  monthTx(k).forEach(x => (days[x.date] = days[x.date] || []).push(x));
  const keys = Object.keys(days).sort().reverse(), few = keys.length > 3 && UI.allDays !== k;
  const hist = (few ? keys.slice(0, 3) : keys).map(d => {
    const list = days[d].sort((a, b) => (b.time || "").localeCompare(a.time || "") || b.at - a.at), net = list.reduce((s, x) => s + (x.kind === "inc" ? x.amount : -x.amount), 0);
    return `<div class="sec" style="margin-top:2px"><span class="s" style="font-weight:600">${esc(dayLabel(d))}</span><span class="s num ${net > 0 ? "pos" : ""}">${netH(list, net)}</span></div>
      <div class="list">${list.map(x => { const c = catOf(x.cat); return `<button class="row" data-a="editTx" data-id="${x.id}">${catIco(c)}<div class="grow"><div class="t clip">${esc(x.note || catName(c))}</div><div class="s clip">${esc(catName(c))}${x.time ? " · " + x.time : ""}</div></div>
        <div class="end"><div class="t num ${x.kind === "inc" ? "pos" : ""}">${txAmt(x)}</div>${x.orig != null && x.cur !== "AMD" ? `<div class="s num">${esc(txOrig(x))}</div>` : ""}</div></button>`; }).join("")}</div>`;
  }).join("");
  return `<div class="body">
    <div class="top"><h1 class="h1" style="padding:0">${esc(t("money"))}</h1><span style="display:flex;gap:8px;align-items:center">${eyeBtn()}<button class="round" data-a="go" data-v="search" aria-label="${esc(t("search"))}">${svg("search", 2)}</button></span></div>
    <div class="mbar"><button data-a="month" data-v="-1" aria-label="${esc(t("mn_prev"))}">${svg("back", 2.2)}</button><b>${esc(monthName(k))}</b><button data-a="month" data-v="1" aria-label="${esc(t("mn_next"))}" ${isCur ? "disabled" : ""}>${svg("chev", 2.2)}</button></div>
    ${isCur ? depEndCards() + walCard() : ""}
    <div class="tiles mtools">${MN_TOOLS.map(([v, ic, n]) => `<button class="tile" data-a="go" data-v="${v}">${svg(ic, 1.9)}<span>${esc(t(n))}</span></button>`).join("")}</div>
    ${moneyCard(k)}
    ${cats.length ? `<div class="sec"><h2>${esc(t("by_category"))}</h2></div><div class="list">${cats.map(id => { const c = catOf(id), p = by[id] / spent * 100; return `<div class="row">${catIco(c)}<div class="grow" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><span class="t clip">${esc(catName(c))}</span><span class="t num">${fmtH(by[id])}</span></div><div style="display:flex;align-items:center;gap:10px"><div class="track grow" style="height:6px"><div class="fill" style="width:${p}%;background:${catColor(c)}"></div></div><span class="s num" style="width:34px;text-align:right">${Math.round(p)}%</span></div></div></div>`; }).join("")}</div>` : ""}
    ${isCur ? savingsCard() : ""}
    <div class="sec"><h2>${esc(few ? t("mn_last") : t("mn_entries"))}</h2>${few ? `<button class="act" data-a="mnAll" data-v="${k}">${esc(t("see_all"))}</button>` : ""}</div>
    ${hist || `<div class="card empty">${esc(t("no_tx", { m: monthName(k) }))}</div>`}</div>`;
}

/* ---------- Notes: first page ---------- */
function notesHome() {
  const count = id => D.notes.filter(x => x.place === id).length, list = shopList(), left = list.filter(i => !i.done);
  const tiles = D.places.filter(p => p.id !== "debts" && p.id !== "shopping").map(p => { const n = count(p.id);
    return `<button class="tile ptile" data-a="openPlace" data-id="${esc(p.id)}">${placeIco(p, 40)}<span style="min-width:0"><span class="t clip" style="display:block">${esc(catName(p))}</span><span class="s">${esc(!n ? t("nt_empty") : n === 1 ? t("one_note") : t("n_notes", { n }))}</span></span></button>`; }).join("");
  const pins = D.notes.filter(n => n.pinned).sort((a, b) => b.at - a.at), rest = D.notes.filter(n => !n.pinned).sort((a, b) => b.at - a.at);
  return `<button class="list row" data-a="go" data-v="shop" style="border-radius:24px">${colIco(svg("bag"), "#B45309")}<span class="grow"><span class="t" style="display:block">${esc(t("sh_title"))}</span><span class="s clip" style="display:block">${esc(left.length ? left.slice(0, 5).map(i => i.text).join(", ") : t("sh_empty"))}</span></span>${list.length ? `<b class="num">${list.length}</b>` : svg("chev", 2)}</button>
    <div class="tiles two">${tiles}</div>
    ${pins.length ? `<div class="sec"><h2>${esc(t("pinned"))}</h2><span class="s">${pins.length}</span></div><div class="tiles two" style="align-items:start">${pins.map(noteTile).join("")}</div>` : ""}
    ${rest.length ? `<div class="sec"><h2>${esc(t("recent"))}</h2></div><div class="list">${rest.slice(0, 30).map(noteRow).join("")}</div>` : pins.length ? "" : `<div class="card empty">${esc(t("no_notes"))}</div>`}`;
}

IC.people = "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6M17.5 14.5A6 6 0 0 1 21 20";
Object.assign(A, {
  ntMore: () => { UI.ntOpen = true; redrawKeep(); },
  mnAll: el => { UI.allDays = el.dataset.v; redrawKeep(); }
});
const tabGo = A.tab; A.tab = el => { UI.ntOpen = false; UI.allDays = null; tabGo(el); };
IC.clip = "M19 11l-7.5 7.5a4 4 0 0 1-6-6L13 5a2.700 2.700 0 0 1 4 4l-7.5 7.5a1.300 1.300 0 0 1-2-2L14 8";
