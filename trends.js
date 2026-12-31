// Pocket 2.22: Trends. Months in a chart, this month day by day, averages, categories, days of the week, compare two months.
// Everything is counted from the entries each time, nothing extra is stored. Debts are left out, as in the rest of Money.
"use strict";

const TR = { n: 6, sel: null, a: null, b: null, cat: null };
const trNext = (k, d) => ym(ds(new Date(+k.slice(0, 4), +k.slice(5) - 1 + d, 1)));
// the year is written only when the month could be mixed up with another one
const trMon = k => L().months[+k.slice(5) - 1] + (k > trNext(curMonth(), -12) ? "" : " " + k.slice(0, 4));
const trDim = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate();
const trStart = () => D.tx.reduce((m, x) => !x.debt && x.date < m ? x.date : m, today());
// the first month is fair to compare only if you used Pocket from its first week
const trPart = k => { const s = trStart(); return k === ym(s) && +s.slice(8) > 7; };
const trOf = (k, kind) => sum(monthTx(k, kind));
const trCats = list => { const o = {}; list.forEach(x => o[x.cat] = (o[x.cat] || 0) + x.amount); return o; };
const trRound = n => Math.abs(n) >= 10000 ? Math.round(n / 100) * 100 : Math.abs(n) >= 1000 ? Math.round(n / 10) * 10 : Math.round(n);
// months from your first entry until now, n at most, and one empty month before if there is only one
function trMonths(n) { const s = ym(trStart()), r = []; let k = curMonth(); while (r.length < n && (k >= s || r.length < 2)) { r.unshift(k); k = trNext(k, -1); } return r; }
const trFull = ms => { const s = ym(trStart()); return ms.filter(k => k < curMonth() && k >= s && !trPart(k)); };
function trAxis(max) {
  let p = Math.pow(10, Math.floor(Math.log10(Math.max(max, 1) / 3))), step = [1, 2, 2.5, 5, 10].map(x => x * p).find(s => s * 3 >= max * 0.999);
  const lab = v => hid() ? "" : !v ? "0" : v >= 1e6 ? String(+(v / 1e6).toFixed(2)).replace(".", ",") + "M" : v >= 1000 ? String(+(v / 1000).toFixed(1)).replace(".", ",") + "k" : String(+v.toFixed(1));
  return { top: step * 3, grid: [0, 1, 2, 3].map(i => `<i class="trg" style="bottom:${i * 100 / 3}%"><b>${lab(step * i)}</b></i>`).join("") };
}
const trKey = (c, l) => `<span class="trk"><i style="background:${c}"></i>${esc(l)}</span>`;
const trPct = (v, was) => Math.round((v / was - 1) * 100);
const trTitle = k => trMon(k) + (k === curMonth() ? " " + t("so_far") : "");
const trNote = k => k === ym(trStart()) && trPart(k) ? t("tr_from", { d: longDay(trStart()) }) : "";

function trChart(ms, sel, avg) {
  const v = ms.map(k => [trOf(k, "inc"), trOf(k, "exp")]), ax = trAxis(Math.max(1, avg || 0, ...v.flat())), h = x => x ? `max(3px,${x / ax.top * 100}%)` : "0";
  return `<div class="trc"><div class="trp">${ax.grid}${avg ? `<i class="trav" style="bottom:${avg / ax.top * 100}%"></i>` : ""}<div class="trb">${ms.map((k, i) =>
    `<button data-a="trSel" data-v="${k}" aria-label="${esc(trMon(k))}" aria-pressed="${k === sel}" class="${k === sel ? "on" : ""}"><i style="height:${h(v[i][0])};background:var(--tr-inc)"></i><i style="height:${h(v[i][1])};background:var(--tr-exp)"></i></button>`).join("")}</div></div>
    <div class="trm">${ms.map(k => `<span class="${k === sel ? "on" : ""}">${esc(ms.length > 7 ? L().mon_short[+k.slice(5) - 1].slice(0, 1).toUpperCase() : L().mon_short[+k.slice(5) - 1])}</span>`).join("")}</div></div>`;
}

function trPace() {
  const k = curMonth(), pk = trNext(k, -1), day = new Date().getDate(), dim = trDim(k), first = k === ym(trStart()) ? +trStart().slice(8) : 1;
  const cum = (key, upto) => { const d = Array(upto + 1).fill(0); monthTx(key, "exp").forEach(x => { const i = +x.date.slice(8); if (i <= upto) d[i] += x.amount; }); for (let i = 1; i <= upto; i++) d[i] += d[i - 1]; return d.slice(1); };
  const cur = cum(k, day), a = cur[day - 1], fair = pk >= ym(trStart()) && !trPart(pk), prev = fair ? cum(pk, trDim(pk)) : [], b = fair ? prev[Math.min(day, prev.length) - 1] : 0;
  const end = day - first >= 6 && day < dim && a ? Math.round((a + a / (day - first + 1) * (dim - day)) / 1000) * 1000 : 0;
  const lines = [];
  if (!fair) {
    if (pk >= ym(trStart())) { const n = trDim(pk) - +trStart().slice(8) + 1; lines.push(t("tr_unfair", { m: trMon(pk) }), t("tr_day_then", { m: trMon(pk), a: fmt(trRound(trOf(pk, "exp") / n)) })); }
    else lines.push(t("tr_first"));
  } else if (!b) lines.push(t("tr_none_by", { m: trMon(pk) }));
  else lines.push(t("tr_by", { m: trMon(pk), a: fmt(b) }));
  if (end) lines.push(t("tr_end", { a: fmt(end) }));
  const p = b ? trPct(a, b) : 0, pill = !b ? "" : `<span class="trpill ${Math.abs(p) < 2 ? "" : p > 0 ? "bad" : "good"}">${esc(Math.abs(p) < 2 ? t("tr_same") : t(p > 0 ? "tr_more" : "tr_less", { n: Math.abs(p) }))}</span>`;
  let plot = "";
  if ((a || (prev.length && prev[prev.length - 1])) && (day > 1 || fair)) {
    const max = Math.max(a, end, ...prev, 1) * 1.04, X = d => ((d - 1) / 30 * 320 + 3).toFixed(1), Y = v => (147 - v / max * 143).toFixed(1), path = l => l.map((v, i) => (i ? "L" : "M") + X(i + 1) + " " + Y(v)).join("");
    plot = `<svg class="trl" viewBox="0 0 326 150" aria-hidden="true"><path d="M0 149H326M0 99H326M0 49H326" stroke="var(--line)"/>${prev.length ? `<path d="${path(prev)}" stroke="var(--tr-old)" stroke-width="2"/>` : ""}${end ? `<path d="M${X(day)} ${Y(a)}L${X(dim)} ${Y(end)}" stroke="var(--tr-exp)" stroke-width="2" stroke-dasharray="1 5"/>` : ""}<path d="${path(cur)}" stroke="var(--tr-exp)" stroke-width="3"/><circle cx="${X(day)}" cy="${Y(a)}" r="6" fill="var(--tr-exp)" stroke="var(--card)" stroke-width="2"/></svg>
      <div class="trx"><span>1</span><span>10</span><span>20</span><span>31</span></div><div class="trks">${trKey("var(--tr-exp)", trMon(k))}${prev.length ? trKey("var(--tr-old)", trMon(pk)) : ""}</div>`;
  }
  return `<div class="card"><div class="trhead"><div><div class="s">${esc(day === 1 ? t("tr_in_1") : t("tr_in_n", { n: day }))}</div><div class="big" style="font-size:30px;line-height:37px">${a ? fmt(a) : esc(t("tr_zero"))}</div></div>${pill}</div>${plot}<div class="trtext ${plot ? "line" : ""}">${lines.map(esc).join(" ").replace(/ ֏/g, "\u00a0֏")}</div></div>`;
}

function trTiles(ms) {
  const full = trFull(ms), s = trStart(), use = full.length ? full : ms.filter(k => k >= ym(s)), tile = (l, v, x) => `<div class="card" style="padding:14px 16px"><div class="s">${esc(l)}</div><div class="t num" style="font-size:20px;line-height:28px">${esc(v)}</div><div class="s">${esc(x)}</div></div>`;
  const list = use.flatMap(k => monthTx(k, "exp")).filter(x => full.length || x.date <= today()), exp = sum(list), inc = use.reduce((q, k) => q + trOf(k, "inc"), 0);
  const from = full.length ? 0 : parseD(s < use[0] + "-01" ? use[0] + "-01" : s), days = full.length ? full.reduce((q, k) => q + trDim(k), 0) : Math.max(1, Math.round((parseD(today()) - from) / 864e5)), dexp = full.length || s === today() ? exp : sum(list.filter(x => x.date < today()));
  if (!exp) return "";
  const keep = inc ? Math.round((1 - exp / inc) * 100) : null, top = full.length > 1 ? full.reduce((p, k) => trOf(k, "exp") > trOf(p, "exp") ? k : p) : null, big = list.reduce((p, x) => x.amount > p.amount ? x : p);
  return `<div class="trsec"><h2>${esc(t("tr_nums"))}</h2><div class="s">${esc(full.length ? t("tr_full", { n: full.length }) : t("tr_since", { d: longDay(s) }))}</div></div><div class="tiles two">
    ${full.length ? tile(t("tr_month"), fmt(trRound(exp / full.length)), t("tr_avg")) : tile(t("spent"), fmt(exp), t("tr_total"))}${tile(t("tr_day"), fmt(trRound(dexp / days)), t("tr_avg"))}
    ${keep == null ? "" : tile(t(keep < 0 ? "tr_over" : "tr_keep"), Math.abs(keep) + "%", t("tr_ofinc"))}${top ? tile(t("tr_top"), trMon(top), fmt(trOf(top, "exp"))) : tile(t("rv_biggest"), fmt(big.amount), (big.note || catName(catOf(big.cat))) + ", " + shortDay(big.date))}</div>`;
}

function trWhere(sel, ms) {
  const by = trCats(monthTx(sel, "exp")), ids = Object.keys(by).sort((a, b) => by[b] - by[a]), tot = trOf(sel, "exp"); if (!ids.length) return "";
  const base = sel === curMonth() || trPart(sel) ? [] : trFull(ms).filter(k => k !== sel), old = base.map(k => trCats(monthTx(k, "exp")));
  return `<div class="trsec"><h2>${esc(t("rv_where"))}</h2><div class="s">${esc(trTitle(sel))}</div></div><div class="list">${ids.map(id => {
    const c = catOf(id), av = base.length > 1 ? old.reduce((q, o) => q + (o[id] || 0), 0) / base.length : 0, p = av ? trPct(by[id], av) : 0, sh = Math.round(by[id] / tot * 100);
    const say = !av ? "" : Math.abs(p) < 5 ? t("tr_usual") : t(p > 0 ? "tr_more_u" : "tr_less_u", { n: Math.abs(p) });
    return `<button class="row" data-a="go" data-v="trcat" data-id="${esc(id)}">${catIco(c)}<div class="grow"><div class="trhead"><span class="t clip">${esc(catName(c))}</span><span class="t num">${fmt(by[id])}</span></div><div class="track" style="height:8px;margin:5px 0"><div class="fill" style="width:${by[id] / by[ids[0]] * 100}%;background:${catColor(c)}"></div></div><div class="trhead s"><span>${sh < 1 ? "<1" : sh}%</span><span ${p >= 15 ? 'class="trbad"' : ""}>${esc(say)}</span></div></div></button>`; }).join("")}</div>`;
}

function trWeek(ms) {
  const s = trStart(), a = s > ms[0] + "-01" ? s : ms[0] + "-01", end = addDays(today(), -1), n = Array(7).fill(0), v = Array(7).fill(0); let len = 0;
  for (let d = a; d <= end; d = addDays(d, 1)) { n[parseD(d).getDay()]++; len++; }
  const head = `<div class="trsec"><h2>${esc(t("tr_week"))}</h2></div>`;
  if (len < 14) return head + `<div class="card s" style="font-size:15px;line-height:21px">${esc(t("tr_week_wait"))}</div>`;
  D.tx.forEach(x => { if (x.kind === "exp" && !x.debt && x.date >= a && x.date <= end) v[parseD(x.date).getDay()] += x.amount; });
  const av = v.map((x, i) => x / n[i]), max = Math.max(...av); if (!max) return "";
  const lab = x => hid() ? "" : (x / 1000).toLocaleString("de-DE", { maximumFractionDigits: x < 99500 ? 1 : 0 });
  return head + `<div class="card"><div class="t">${esc(t("tr_week_top", { d: L().wd_long[av.indexOf(max)] }))}</div><div class="trw">${[1, 2, 3, 4, 5, 6, 0].map(i => `<div><div><span>${lab(av[i])}</span><i style="height:${Math.max(2, av[i] / max * 100)}px;background:var(--tr-exp);opacity:${av[i] === max ? 1 : .45}"></i></div><span class="s">${esc(L().wd[i])}</span></div>`).join("")}</div><div class="s">${esc(t("tr_week_hint"))}</div></div>`;
}

function scrTrends() {
  const ms = trMonths(TR.n), k = curMonth(), full = trFull(ms), avg = full.length > 1 ? full.reduce((q, m) => q + trOf(m, "exp"), 0) / full.length : 0;
  const sel = ms.includes(TR.sel) ? TR.sel : trOf(k, "exp") ? k : [...ms].reverse().find(m => monthTx(m).some(x => !x.debt)) || k, inc = trOf(sel, "inc"), exp = trOf(sel, "exp");
  const num = (l, v, c, cls) => `<div><div class="s">${c ? trKey(c, l) : esc(l)}</div><b class="num ${cls || ""}">${v}</b></div>`;
  const all = trMonths(600).filter(m => m >= ym(trStart()));
  return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("trends"))}</h1>
    ${all.length > 6 ? `<div class="seg">${[6, 12].map(n => `<button class="${TR.n === n ? "on" : ""}" data-a="trN" data-v="${n}">${esc(t(n === 6 ? "tr_6" : "tr_12"))}</button>`).join("")}</div>` : ""}
    <div class="card"><button class="trname" data-a="go" data-v="month" data-id="${sel}"><span>${esc(trTitle(sel))}</span>${svg("chev", 2.2)}</button>${trNote(sel) ? `<div class="s">${esc(trNote(sel))}</div>` : ""}
      <div class="trnums">${num(t("income"), fmt(inc), "var(--tr-inc)")}${num(t("spent"), fmt(exp), "var(--tr-exp)")}${num(t("tr_left"), fmt(inc - exp, true), "", inc < exp ? "trbad" : "")}</div>
      ${trChart(ms, sel, avg)}${avg ? `<div class="s travt"><i></i>${esc(t("tr_avg_line", { a: fmt(trRound(avg)) }))}</div>` : ""}</div>
    ${all.length > 1 ? `<button class="primary" data-a="go" data-v="trcmp">${esc(t("tr_cmp_btn"))}</button>` : ""}
    <div class="trsec"><h2>${esc(trMon(k) + " " + t("so_far"))}</h2></div>${trPace()}${trTiles(ms)}${trWhere(sel, ms)}${trWeek(ms)}</div>`;
}

/* two months side by side */
function scrTrCmp() {
  const all = trMonths(600).filter(m => m >= ym(trStart())), n = all.length;
  const a = all.includes(TR.a) ? TR.a : all[Math.max(0, n - 2)], b = all.includes(TR.b) ? TR.b : all[n - 1], A1 = trMon(a), B1 = trMon(b);
  const pick = (w, v, c, l) => `<label class="card trpick"><span class="s">${trKey(c, l)}</span><span class="trhead"><b>${esc(trMon(v))}</b>${svg("down1", 2.2)}</span><select data-tr="${w}" aria-label="${esc(l)}">${[...all].reverse().map(m => `<option value="${m}" ${m === v ? "selected" : ""}>${esc(trMon(m))}</option>`).join("")}</select></label>`;
  const ea = trOf(a, "exp"), eb = trOf(b, "exp"), ia = trOf(a, "inc"), ib = trOf(b, "inc"), ca = trCats(monthTx(a, "exp")), cb = trCats(monthTx(b, "exp"));
  const row = (name, x, y, max, up) => { const d = Math.round(y - x), bar = (v, c) => `<div class="trr"><span><i style="width:${Math.max(0, v) / max * 100}%;background:${c}"></i></span><b class="num">${fmt(v)}</b></div>`;
    return `<div class="trcr"><div class="trhead"><b class="clip">${esc(name)}</b><b class="num ${!d ? "trsame" : (d > 0) === up ? "trgood" : "trbad"}">${d ? fmt(d, true) : esc(t("tr_same0"))}</b></div>${bar(x, "var(--tr-a)")}${bar(y, "var(--tr-exp)")}</div>`; };
  const cats = [...new Set([...Object.keys(ca), ...Object.keys(cb)])].map(id => [id, ca[id] || 0, cb[id] || 0]).sort((p, q) => Math.abs(q[2] - q[1]) - Math.abs(p[2] - p[1]));
  const d = Math.round(eb - ea), why = cats.filter(x => (x[2] - x[1]) * d > 0)[0], max = Math.max(1, ia, ib, ea, eb), cm = Math.max(1, ...cats.flatMap(x => [x[1], x[2]]));
  const warn = [...new Set([a, b])].map(m => m === curMonth() ? t("tr_open", { m: trMon(m) }) : trPart(m) ? t("tr_partial", { m: trMon(m), d: longDay(trStart()) }) : "").filter(Boolean);
  return `<div class="body sub">${topBack(t("trends"))}<h1 class="h1">${esc(t("tr_cmp"))}</h1><div class="tiles two">${pick("a", a, "var(--tr-a)", t("tr_m1"))}${pick("b", b, "var(--tr-exp)", t("tr_m2"))}</div>
    ${a === b ? `<div class="card empty">${esc(t("tr_two"))}</div>` : `<div class="card hero"><div class="s">${esc(t("tr_h1", { m: B1 }))}</div><div class="big" style="margin:4px 0">${d ? esc(t(d > 0 ? "tr_h_more" : "tr_h_less", { a: fmt(Math.abs(d)) })) : esc(t("tr_same0"))}</div><div class="s">${esc([t("tr_h2", { m: A1 }), d && why ? t("tr_why", { c: catName(catOf(why[0])), a: fmt(why[2] - why[1], true) }) : ""].filter(Boolean).join(" "))}</div></div>
    ${warn.length ? `<div class="hint">${esc(warn.join(" "))}</div>` : ""}
    <div class="card trcmp">${row(t("income"), ia, ib, max, true)}${row(t("spent"), ea, eb, max, false)}${row(t("tr_left"), ia - ea, ib - eb, max, true)}</div>
    ${cats.length ? `<div class="trsec"><h2>${esc(t("by_category"))}</h2><div class="s">${esc(t("tr_big1"))}</div></div><div class="card trcmp">${cats.map(x => row(catName(catOf(x[0])), x[1], x[2], cm, false)).join("")}</div>` : ""}`}</div>`;
}

/* one category, month by month */
function scrTrCat(id) {
  const c = catOf(id), ms = trMonths(12), v = {}; ms.forEach(k => v[k] = sum(monthTx(k, "exp").filter(x => x.cat === id)));
  const sel = ms.includes(TR.cat) ? TR.cat : ms.includes(TR.sel) ? TR.sel : v[curMonth()] ? curMonth() : ms[ms.length - 2], full = trFull(ms), avg = full.length > 1 ? full.reduce((q, k) => q + v[k], 0) / full.length : 0;
  const ax = trAxis(Math.max(1, ...Object.values(v), avg)), p = avg ? trPct(v[sel], avg) : 0, list = ms.flatMap(k => monthTx(k, "exp")).filter(x => x.cat === id), here = list.filter(x => ym(x.date) === sel).sort((a, b) => b.amount - a.amount);
  const lo = full.length > 1 ? full.reduce((q, k) => v[k] < v[q] ? k : q) : null, hi = lo && full.reduce((q, k) => v[k] > v[q] ? k : q), kv = (a, b) => `<div class="row"><span class="grow">${esc(a)}</span><b style="text-align:right">${esc(b)}</b></div>`;
  const say = !avg || sel === curMonth() || trPart(sel) ? here.length === 1 ? t("one_entry") : t("n_entries", { n: here.length }) : Math.abs(p) < 5 ? t("tr_usual") : t(p > 0 ? "tr_more_u" : "tr_less_u", { n: Math.abs(p) });
  return `<div class="body sub">${topBack(t("trends"))}<h1 class="h1">${esc(catName(c))}</h1>
    <div class="card"><div class="s">${esc(trTitle(sel))}</div><div class="big" style="font-size:32px;line-height:40px">${fmt(v[sel])}</div><div class="s">${esc(say)}</div>
      <div class="trc"><div class="trp">${ax.grid}${avg ? `<i class="trav" style="bottom:${avg / ax.top * 100}%"></i>` : ""}<div class="trb">${ms.map(k => `<button data-a="trCatSel" data-v="${k}" aria-label="${esc(trMon(k))}" aria-pressed="${k === sel}"><i class="one" style="height:${v[k] ? `max(3px,${v[k] / ax.top * 100}%)` : 0};background:${catColor(c)};opacity:${k === sel ? 1 : .4}"></i></button>`).join("")}</div></div>
      <div class="trm">${ms.map(k => `<span class="${k === sel ? "on" : ""}">${esc(ms.length > 7 ? L().mon_short[+k.slice(5) - 1].slice(0, 1).toUpperCase() : L().mon_short[+k.slice(5) - 1])}</span>`).join("")}</div></div></div>
    ${list.length ? `<div class="list">${avg ? kv(t("tr_month_avg"), fmt(trRound(avg))) + kv(t("tr_lo"), trMon(lo) + ", " + fmt(v[lo])) + kv(t("tr_hi"), trMon(hi) + ", " + fmt(v[hi])) : ""}${kv(t("tr_pay"), fmt(trRound(sum(list) / list.length)))}</div>` : ""}
    ${here.length ? `<div class="trsec"><h2>${esc(t("tr_bigpay"))}</h2><div class="s">${esc(trTitle(sel))}</div></div><div class="list">${here.slice(0, 5).map(x => `<button class="row" data-a="go" data-v="day" data-id="${x.date}"><div class="grow"><div class="t clip">${esc(x.note || catName(c))}</div><div class="s">${esc(shortDay(x.date))}</div></div><b class="num">${txAmt(x)}</b></button>`).join("")}</div>` : ""}</div>`;
}

IC.down1 = "M6 9l6 6 6-6";
A.trSel = el => { TR.sel = el.dataset.v; TR.cat = null; redrawKeep(); };
A.trCatSel = el => { TR.cat = el.dataset.v; redrawKeep(); };
A.trN = el => { TR.n = +el.dataset.v; redrawKeep(); };
document.addEventListener("change", e => { const w = e.target.dataset && e.target.dataset.tr; if (w) { TR[w] = e.target.value; redrawKeep(); } });
