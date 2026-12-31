// Pocket 2.19: workout inside a habit, and the month in review.
// habit.work = { rest, sound, ex: [{ id, name, sets, n, unit: "rep" | "sec" }] }
// habit.wlog = { "2027-01-04": { at, ex: [{ name, unit, sets: [10, 10, 8] }] } } what was really done
"use strict";

IC.play2 = "M8 5l11 7-11 7z"; IC.bars = "M5 20V11M12 20V4M19 20v-6";
const WK_KEY = "pocket.work", WK_RESTS = [30, 45, 60, 90, 120];
const workOf = h => h.work && h.work.ex && h.work.ex.length ? h.work : null;
const wkInt = (v, lo, hi) => Math.min(hi, Math.max(lo, parseInt(v, 10) || lo));
const wkN = (n, unit) => t(unit === "sec" ? "wk_n_sec" : "wk_n_rep", { n });
const wkSets = x => x.sets + " × " + (x.unit === "sec" ? wkN(x.n, "sec") : x.n);
const wkReady = () => [["pushups", 3, 10], ["squats", 3, 15], ["lunges", 3, 10], ["crunches", 2, 15], ["legraise", 2, 10], ["plank", 2, 30, "sec"]].map(([k, sets, n, unit]) => ({ id: uid(), name: t("wk_x_" + k), sets, n, unit: unit || "rep" }));

/* ---------- exercises, edited from the habit sheet ---------- */
let WR = null, WQ = null; // draft workout, draft exercise
function wkHabitRow() {
  const n = HB.work ? HB.work.ex.length : 0;
  return `<button class="row" data-a="wkEdit" style="background:var(--soft);border-radius:16px;width:100%;border:0"><span class="ico" style="background:var(--green-soft);color:var(--green-ink)">${svg("sport", 2)}</span><div class="grow"><div class="t">${esc(t("wk_title"))}</div><div class="s">${esc(n ? t("wk_n_ex", { n }) : t("wk_add_sub"))}</div></div>${svg("chev", 2)}</button>`;
}
function sheetWork() {
  return `<div class="shead"><button class="act" data-a="wrBack">${esc(t("back"))}</button><b class="clip">${esc(HB.name || t("wk_title"))}</b><span style="width:60px"></span></div>
    ${WR.ex.length ? `<div class="list" style="background:var(--soft);flex:none">${WR.ex.map((x, i) => `<div class="row qerow"><button class="qedel" data-a="wrDel" data-i="${i}" aria-label="${esc(t("delete") + " " + x.name)}"><span class="minus" style="display:grid;place-items:center">${svg("minus", 3)}</span></button><button class="qename" data-a="wrOpen" data-i="${i}"><span class="grow t clip">${esc(x.name)}</span><span class="s num">${esc(wkSets(x))}</span>${svg("chev", 2)}</button></div>`).join("")}</div>`
      : `<div class="hint">${esc(t("wk_empty"))}</div><button class="secondary" data-a="wrReady">${esc(t("wk_ready"))}</button>`}
    <button class="ghost" style="flex:none" data-a="wrNew">${esc(t("wk_add_ex"))}</button>
    <div class="label" style="margin:0">${esc(t("wk_rest_between"))}</div><div class="chips">${WK_RESTS.map(s => `<button class="chip ${WR.rest === s ? "on" : ""}" data-a="wrRest" data-v="${s}">${esc(wkN(s, "sec"))}</button>`).join("")}</div>
    <div class="row" style="background:var(--soft);border-radius:16px"><div class="grow"><div class="t">${esc(t("wk_sound"))}</div><div class="s">${esc(t("wk_sound_sub"))}</div></div><button class="toggle ${WR.sound ? "on" : ""}" data-a="wrSound" aria-label="${esc(t("wk_sound"))}"></button></div>
    <button class="primary" data-a="wrDone">${esc(t("done"))}</button>`;
}
function sheetWorkEx() {
  const f = (k, l, v) => `<label class="field" style="min-width:0"><span class="s">${esc(l)}</span><input data-wq="${k}" inputmode="numeric" maxlength="3" value="${esc(v)}"></label>`;
  return `<div class="shead"><button class="act" data-a="wqBack">${esc(t("back"))}</button><b>${esc(WQ.i == null ? t("wk_add_ex").replace("+ ", "") : t("edit"))}</b><span style="width:60px"></span></div>
    <label class="field accf"><span class="s">${esc(t("name"))}</span><input id="wqName" data-wq="name" value="${esc(WQ.name)}" maxlength="30"></label>
    ${WQ.i == null ? `<div class="chips">${wkReady().filter(x => !WR.ex.some(y => y.name === x.name)).map(x => `<button class="chip ${WQ.name === x.name ? "on" : ""}" data-a="wqPick" data-v="${esc(x.name)}" data-u="${x.unit}" data-n="${x.n}" data-s="${x.sets}">${esc(x.name)}</button>`).join("")}</div>` : ""}
    <div class="seg"><button class="${WQ.unit === "rep" ? "on" : ""}" data-a="wqUnit" data-v="rep">${esc(t("wk_by_reps"))}</button><button class="${WQ.unit === "sec" ? "on" : ""}" data-a="wqUnit" data-v="sec">${esc(t("wk_by_secs"))}</button></div>
    <div class="tiles two">${f("sets", t("wk_sets"), WQ.sets)}${f("n", t(WQ.unit === "sec" ? "wk_secs" : "wk_reps"), WQ.n)}</div>
    <button class="primary" data-a="wqSave">${esc(t("done"))}</button>`;
}

/* ---------- where it starts: Today and Habits ---------- */
function wkSaved(h) { try { const w = JSON.parse(localStorage.getItem(WK_KEY) || "null"); return w && w.hid === h.id && w.date === today() ? w : null; } catch (e) { return null; } }
const wkGoText = h => t(wkSaved(h) ? "wk_continue" : "wk_start");
function workRows() {
  const hs = D.habits.filter(workOf); if (!hs.length) return "";
  return `<div class="list">${hs.map(h => { const on = !!h.log[today()], col = habitColor(h); return `<div class="row"><span class="ico" style="background:${tint(col, .13)};color:${col}">${svg(h.icon || "sport", 2)}</span><div class="grow"><div class="t clip">${esc(h.name)}</div><div class="s clip">${esc(on ? t("wk_done_today") : habitSub(h) || t("wk_n_ex", { n: h.work.ex.length }))}</div></div>${on ? `<button class="htick on" data-a="habitTick" data-id="${esc(h.id)}" aria-label="${esc(h.name)}" style="width:40px;height:40px;background:${col};border-color:${col};color:#FFF;flex:none">${svg("check", 3)}</button>` : `<button class="wkgo" data-a="wkStart" data-id="${esc(h.id)}">${esc(wkGoText(h))}</button>`}</div>`; }).join("")}</div>`;
}
const workBtn = h => workOf(h) ? `<button class="wkgo wide" data-a="wkStart" data-id="${esc(h.id)}">${esc(h.log[today()] ? t("wk_again") : wkGoText(h))} · ${esc(t("wk_n_ex", { n: h.work.ex.length }))}</button>` : "";

/* ---------- the workout itself ---------- */
let WK = null, wkTimer = null, wkAudio = null, wkLock = null;
const wkKeep = () => { try { if (WK && WK.phase !== "done") localStorage.setItem(WK_KEY, JSON.stringify(WK)); else localStorage.removeItem(WK_KEY); } catch (e) { } };
function wkBeep() {
  if (!WK || !WK.sound || !wkAudio) return;
  try { [0, .22, .44].forEach((d, i) => { const o = wkAudio.createOscillator(), g = wkAudio.createGain(), s = wkAudio.currentTime + d; o.frequency.value = i === 2 ? 1040 : 780; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.4, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .18); o.connect(g); g.connect(wkAudio.destination); o.start(s); o.stop(s + .2); }); } catch (e) { }
}
async function wkAwake() { try { if (navigator.wakeLock && WK) wkLock = await navigator.wakeLock.request("screen"); } catch (e) { } }
const wkClock = s => Math.floor(s / 60) + ":" + pad2(s % 60);
const wkLeft = () => Math.max(0, Math.ceil((WK.end - Date.now()) / 1000));
function wkLast(name) { // the same exercise last time
  const h = D.habits.find(x => x.id === WK.hid), k = Object.keys((h && h.wlog) || {}).filter(d => d < WK.date).sort().reverse();
  for (const d of k) { const e = h.wlog[d].ex.find(x => x.name === name); if (e) return e; }
  return null;
}
const wkSum = a => a.reduce((s, n) => s + n, 0);
function wkHtml() {
  const e = WK.ex[Math.min(WK.i, WK.ex.length - 1)], last = WK.phase === "done" ? null : wkLast(e.name), was = last && last.sets[WK.set - 1];
  const ring = total => `<div class="wkring"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="96" fill="none" stroke="var(--trk)" stroke-width="14"/><circle id="wkArc" cx="110" cy="110" r="96" fill="none" stroke="var(--wk)" stroke-width="14" stroke-linecap="round" stroke-dasharray="603" stroke-dashoffset="${603 * (1 - wkLeft() / total)}" transform="rotate(-90 110 110)"/></svg><div><span class="s">${esc(t(WK.phase === "rest" ? "wk_rest" : "wk_hold"))}</span><b class="num" id="wkClock">${wkClock(wkLeft())}</b></div></div>`;
  let mid, foot;
  if (WK.phase === "done") {
    mid = `<div class="wkname">${esc(t("wk_finish"))}</div><div class="s" style="font-size:17px">${esc(t("wk_ticked", { h: WK.name }))}</div>`; foot = `<button class="wkbig" data-a="wkClose">${esc(t("close"))}</button>`;
  } else if (WK.phase === "rest") {
    mid = ring(WK.total) + `<div style="font-size:17px">${esc(t("wk_next", { x: e.name, n: WK.set }))}</div>`; foot = `<button class="wkbig" data-a="wkSkipRest">${esc(t("wk_skip_rest"))}</button>`;
  } else if (WK.phase === "hold") {
    mid = ring(WK.total) + `<div class="wkname" style="font-size:30px;line-height:38px">${esc(e.name)}</div>`; foot = `<button class="wkbig" data-a="wkHoldEnd">${esc(t("wk_set_done"))}</button>`;
  } else {
    mid = `<div class="wkset">${esc(t("wk_set_of", { a: WK.set, b: e.sets }))}</div><div class="wkname">${esc(e.name)}</div>
      <div class="wkn"><button data-a="wkMinus" aria-label="−">${svg("minus", 2.4)}</button><span class="num">${esc(wkN(WK.n, e.unit))}</span><button data-a="wkPlus" aria-label="+">${svg("plus", 2.4)}</button></div>${was != null ? `<div class="s" style="font-size:15px">${esc(t("wk_last", { a: wkN(was, e.unit) }))}</div>` : ""}`;
    foot = `<button class="wkbig" data-a="${e.unit === "sec" ? "wkHold" : "wkSetDone"}">${esc(e.unit === "sec" ? t("wk_go_sec", { a: wkN(WK.n, "sec") }) : t("wk_set_done"))}</button>`;
  }
  const list = WK.ex.map((x, i) => {
    const r = WK.res[i], l = WK.phase === "done" && r.length ? wkLast(x.name) : null, d = l ? wkSum(r) - wkSum(l.sets) : 0;
    return `<div class="wkrow ${WK.phase !== "done" && i === WK.i ? "on" : ""}"><b class="grow clip">${esc(x.name)}</b><span class="num">${esc(r.length && (i < WK.i || WK.phase === "done") ? r.join(", ") + (x.unit === "sec" ? " " + t("wk_sec_short") : "") : i < WK.i ? "—" : wkSets(x))}${d ? ` <b class="${d > 0 ? "pos" : "mute"}">${d > 0 ? "+" : "−"}${Math.abs(d)}</b>` : ""}</span>${i < WK.i && r.length ? svg("check", 3) : ""}</div>`;
  }).join("");
  return `<div class="tipin"><div class="tiptop"><b class="clip">${esc(WK.name)}</b><button data-a="wkStop" aria-label="${esc(t("close"))}">${svg("x", 2.2)}</button></div><div class="wkmid">${mid}</div>
    <div class="wklist">${list}</div>${foot}${WK.phase === "work" ? `<button class="linkbtn wkskip" data-a="wkSkipEx">${esc(t("wk_skip_ex"))}</button>` : ""}</div>`;
}
function wkDraw() { const v = $("#work"); if (v) { v.innerHTML = wkHtml(); } }
function wkHide() { clearInterval(wkTimer); const v = $("#work"); if (v) v.remove(); WK = null; if (wkLock) { try { wkLock.release(); } catch (e) { } wkLock = null; } }
function wkPhase(p, secs) {
  clearInterval(wkTimer); WK.phase = p; if (p === "work") WK.n = WK.ex[WK.i].n;
  if (secs) { WK.total = secs; WK.end = Date.now() + secs * 1000; }
  wkKeep(); wkDraw(); if (p === "rest" || p === "hold") wkRun();
}
function wkRun() {
  clearInterval(wkTimer); wkTimer = setInterval(() => {
    if (!WK) return clearInterval(wkTimer);
    const l = wkLeft(), c = $("#wkClock"), a = $("#wkArc"); if (c) c.textContent = wkClock(l); if (a) a.setAttribute("stroke-dashoffset", 603 * (1 - l / WK.total));
    if (!l) { wkBeep(); if (WK.phase === "rest") wkPhase("work"); else wkSet(WK.total); }
  }, 250);
}
function wkSet(v) {
  WK.res[WK.i].push(v);
  if (WK.set < WK.ex[WK.i].sets) WK.set++; else { WK.i++; WK.set = 1; }
  if (WK.i >= WK.ex.length) wkFinish(true); else wkPhase("rest", WK.rest);
}
function wkFinish(tick) {
  const h = D.habits.find(x => x.id === WK.hid), ex = WK.ex.map((x, i) => ({ name: x.name, unit: x.unit, sets: WK.res[i] })).filter(x => x.sets.length);
  clearInterval(wkTimer); if (!h || !ex.length) { WK.phase = "done"; wkKeep(); wkHide(); render(); return; }
  (h.wlog || (h.wlog = {}))[WK.date] = { at: Date.now(), ex }; if (tick) h.log[WK.date] = 1;
  act("habit_work", h.name + " · " + ex.map(x => x.name + " " + x.sets.join("/")).join(", ")); save();
  WK.phase = "done"; wkKeep(); render(); if (tick) wkDraw(); else wkHide();
}

const wkOldNew = A.newHabit, wkOldEdit = A.editHabit;
const wrToHabit = () => openSheet(sheetHabit, "habits");
Object.assign(A, {
  editHabit: el => { wkOldEdit(el); const h = D.habits.find(x => x.id === el.dataset.id); HB.work = workOf(h) ? JSON.parse(JSON.stringify(h.work)) : null; drawSheet(); },
  wkEdit: () => { HB.name = $("#hName").value; WR = HB.work ? JSON.parse(JSON.stringify(HB.work)) : { rest: 60, sound: true, ex: [] }; openSheet(sheetWork, "today"); },
  wrBack: () => wrToHabit(),
  wrDone: () => { HB.work = WR.ex.length ? WR : null; if (HB.work && HB.icon === "star") HB.icon = "sport"; wrToHabit(); },
  wrReady: () => { WR.ex = wkReady(); drawSheet(); },
  wrDel: el => { WR.ex.splice(+el.dataset.i, 1); qkRedraw(); },
  wrRest: el => { WR.rest = +el.dataset.v; qkRedraw(); },
  wrSound: () => { WR.sound = !WR.sound; qkRedraw(); },
  wrNew: () => { WQ = { i: null, name: "", sets: 3, n: 10, unit: "rep" }; openSheet(sheetWorkEx, "today"); },
  wrOpen: el => { const i = +el.dataset.i; WQ = Object.assign({ i }, WR.ex[i]); openSheet(sheetWorkEx, "today"); },
  wqBack: () => openSheet(sheetWork, "today"),
  wqPick: el => { const d = el.dataset; Object.assign(WQ, { name: d.v, unit: d.u, n: +d.n, sets: +d.s }); drawSheet(); },
  wqUnit: el => { if (WQ.unit !== el.dataset.v) { WQ.unit = el.dataset.v; WQ.n = WQ.unit === "sec" ? 30 : 10; } drawSheet(); },
  wqSave: () => {
    if (!WQ.name.trim()) { const f = $("#wqName"); if (f) f.focus(); return; }
    const x = { id: WQ.id || uid(), name: WQ.name.trim(), sets: wkInt(WQ.sets, 1, 20), n: wkInt(WQ.n, 1, 999), unit: WQ.unit };
    if (WQ.i == null) WR.ex.push(x); else WR.ex[WQ.i] = x; openSheet(sheetWork, "today");
  },
  wkStart: el => {
    const h = D.habits.find(x => x.id === el.dataset.id), w = h && workOf(h); if (!w) return;
    wkHide(); const s = wkSaved(h);
    WK = s || { hid: h.id, name: h.name, date: today(), rest: w.rest || 60, sound: w.sound !== false, ex: w.ex.map(x => ({ name: x.name, sets: x.sets, n: x.n, unit: x.unit })), res: w.ex.map(() => []), i: 0, set: 1, n: w.ex[0].n, phase: "work", end: 0, total: 0 };
    // sound and a screen that stays on both need the tap that started the workout
    try { const C = window.AudioContext || window.webkitAudioContext; if (C) { wkAudio = wkAudio || new C(); if (wkAudio.state === "suspended") wkAudio.resume(); } } catch (e) { }
    const v = document.createElement("div"); v.id = "work"; v.className = "workview"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", h.name); document.body.appendChild(v);
    if ((WK.phase === "rest" || WK.phase === "hold") && WK.end <= Date.now()) wkPhase("work"); else { wkDraw(); if (WK.phase !== "work") wkRun(); }
    wkKeep(); wkAwake();
  },
  wkPlus: () => { WK.n += WK.ex[WK.i].unit === "sec" ? 5 : 1; wkKeep(); wkDraw(); },
  wkMinus: () => { WK.n = Math.max(1, WK.n - (WK.ex[WK.i].unit === "sec" ? 5 : 1)); wkKeep(); wkDraw(); },
  wkSetDone: () => wkSet(WK.n),
  wkHold: () => wkPhase("hold", WK.n),
  wkHoldEnd: () => wkSet(Math.max(1, WK.total - wkLeft())),
  wkSkipRest: () => wkPhase("work"),
  wkSkipEx: () => { WK.i++; WK.set = 1; if (WK.i >= WK.ex.length) wkFinish(true); else wkPhase("work"); },
  wkStop: () => { if (WK.phase === "done") return A.wkClose(); if (WK.res.some(r => r.length)) { if (!confirm(t("wk_stop"))) return; wkFinish(false); } else { WK.phase = "done"; wkKeep(); wkHide(); render(); } },
  wkClose: () => { wkHide(); render(); }
});
document.addEventListener("input", e => { const k = e.target.dataset.wq; if (k && WQ) { if (k !== "name") e.target.value = e.target.value.replace(/\D/g, ""); WQ[k] = e.target.value; } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && WK) wkAwake(); });

/* ================= month in review ================= */
const prevMonth = k => { const [y, m] = k.split("-").map(Number); return m === 1 ? (y - 1) + "-12" : y + "-" + pad2(m - 1); };
const mName = k => L().months[+k.slice(5) - 1];
function revData(k) {
  const p = prevMonth(k), exp = monthTx(k, "exp"), inc = monthTx(k, "inc"), nd = new Date(+k.slice(0, 4), +k.slice(5), 0).getDate();
  const by = {}; exp.forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amount);
  const hs = D.habits.map(h => {
    let n = 0, run = 0, best = 0; for (let d = 1; d <= nd; d++) { if (h.log[k + "-" + pad2(d)]) { n++; best = Math.max(best, ++run); } else run = 0; }
    return { h, n, best, r: Math.min(1, n / (h.per / 7 * nd)) };
  }).filter(x => x.n);
  const w = (D.wallet && D.wallet.hist) || {}, e = w[k];
  return { k, p, exp, inc, spent: sum(exp), earned: sum(inc), had: monthTx(p, "exp").length || monthTx(p, "inc").length, pSpent: sum(monthTx(p, "exp")), pEarned: sum(monthTx(p, "inc")), budget: D.settings.budgets[k],
    cats: Object.keys(by).sort((a, b) => by[b] - by[a]).slice(0, 3).map(id => [id, by[id]]), big: exp.slice().sort((a, b) => b.amount - a.amount)[0],
    habit: hs.slice().sort((a, b) => b.r - a.r || b.n - a.n)[0], streak: hs.length ? Math.max(...hs.map(x => x.best)) : 0, works: hs.filter(x => x.h.work || x.h.wlog).reduce((s, x) => s + x.n, 0),
    total: e ? e.t : null, grew: e ? e.t - (w[p] ? w[p].t : e.f) : null };
}
const revHas = k => D.tx.some(x => ym(x.date) === k && !x.debt) || D.habits.some(h => Object.keys(h.log).some(d => ym(d) === k));
function reviewCard() {
  const k = prevMonth(curMonth()); if (D.settings.revSeen === k || !revHas(k)) return "";
  return `<div class="card" style="display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px">${colIco(svg("bars", 2), "#C2410C")}<div class="grow"><div class="t">${esc(t("rv_ready", { m: mName(k) }))}</div><div class="s">${esc(t("rv_ready_sub"))}</div></div><button class="chip" data-a="revOpen" data-id="${k}" style="background:#C2410C;color:#FFF;height:44px;border-radius:22px;flex:none">${esc(t("rv_open"))}</button></div>`;
}
function scrReview(k) {
  const r = revData(k), cmp = (a, b) => !r.had ? "" : Math.abs(a - b) < 1 ? t("rv_same", { m: mName(r.p) }) : t(a < b ? "rv_less" : "rv_more", { a: fmt(Math.abs(a - b)), m: mName(r.p) });
  const tile = (l, v, s, cls) => `<div class="card" style="padding:14px 16px"><div class="s">${esc(l)}</div><div class="t num ${cls || ""}" style="font-size:20px;line-height:28px">${esc(v)}</div>${s ? `<div class="s">${esc(s)}</div>` : ""}</div>`;
  const net = r.earned - r.spent, wal = r.total != null, up = wal ? r.grew : net, max = r.cats.length ? r.cats[0][1] : 1;
  const kv = (a, b) => `<div class="row"><span class="grow">${esc(a)}</span><b style="text-align:right">${esc(b)}</b></div>`;
  return `<div class="body sub">${topBack(t("back"))}<h1 class="h1">${esc(mName(k) + (k.slice(0, 4) !== curMonth().slice(0, 4) ? " " + k.slice(0, 4) : ""))}</h1>
    <div class="card hero"><div class="s">${esc(t(wal ? (up < 0 ? "rv_fell" : "rv_grew") : "rv_left"))}</div><div class="big" style="margin:4px 0">${fmtH(up, true)}</div>${wal ? `<div class="s">${esc(t("rv_end", { a: fmtH(r.total) }))}</div>` : ""}</div>
    <div class="tiles two">${tile(t("spent"), fmt(r.spent), cmp(r.spent, r.pSpent))}${tile(t("income"), fmtH(r.earned), hid() ? "" : cmp(r.earned, r.pEarned))}
      ${r.budget ? tile(t("rv_budget"), r.budget >= r.spent ? t("left_n", { a: fmt(r.budget - r.spent) }) : t("over_by", { a: fmt(r.spent - r.budget) }), t("rv_of", { a: fmt(r.budget) }), r.budget >= r.spent ? "pos" : "neg") : ""}${r.big ? tile(t("rv_biggest"), fmt(r.big.amount), (r.big.note || catName(catOf(r.big.cat))) + ", " + shortDay(r.big.date)) : ""}</div>
    ${r.cats.length ? `<div class="sec"><h2>${esc(t("rv_where"))}</h2></div><div class="list">${r.cats.map(([id, a]) => { const c = catOf(id); return `<div class="row">${catIco(c)}<div class="grow" style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><span class="t clip">${esc(catName(c))}</span><span class="t num">${fmt(a)}</span></div><div class="track" style="height:7px"><div class="fill" style="width:${a / max * 100}%;background:${catColor(c)}"></div></div></div></div>`; }).join("")}</div>` : ""}
    ${r.habit ? `<div class="sec"><h2>${esc(t("habits"))}</h2></div><div class="list">${kv(t("rv_best"), r.habit.h.name)}${r.works ? kv(t("rv_works"), String(r.works)) : ""}${kv(t("rv_streak"), r.streak === 1 ? t("n_day") : t("n_days", { n: r.streak }))}</div>` : ""}
    <button class="primary" data-a="pop">${esc(t("tip_ok"))}</button></div>`;
}
A.revOpen = el => { const k = el.dataset.id; if (k === prevMonth(curMonth()) && D.settings.revSeen !== k) { D.settings.revSeen = k; save(); } go("review", k); };
const revLink = k => k < curMonth() && revHas(k) ? `<button class="list row" data-a="revOpen" data-id="${k}" style="border-radius:24px;border:0;width:100%;text-align:left">${colIco(svg("bars", 2), "#C2410C")}<span class="t grow">${esc(t("rv_title"))}</span>${svg("chev", 2)}</button>` : "";
