// Pocket: statement of expenses and income for a period, as a PDF (drawn here, works offline) or a CSV file.
"use strict";
const STMT = { preset: "this_month", from: "", to: "" };

function stmtRange() {
  const now = new Date(), td = today();
  const ws = weekStart(td);
  switch (STMT.preset) {
    case "this_week": return [ws, td];
    case "last_week": return [addDays(ws, -7), addDays(ws, -1)];
    case "last_month": { const d = new Date(now.getFullYear(), now.getMonth() - 1, 1); return [ds(d), ds(new Date(now.getFullYear(), now.getMonth(), 0))]; }
    case "this_year": return [now.getFullYear() + "-01-01", td];
    case "custom": { let a = STMT.from || td, b = STMT.to || td; if (a > b) [a, b] = [b, a]; return [a, b]; }
    default: return [ds(new Date(now.getFullYear(), now.getMonth(), 1)), td];
  }
}
const longDay = s => { const d = parseD(s); return d.getDate() + " " + L().mon_short[d.getMonth()] + " " + d.getFullYear(); };
function stmtData() {
  const [a, b] = stmtRange();
  const list = D.tx.filter(x => x.date >= a && x.date <= b && !x.debt).sort((p, q) => p.date.localeCompare(q.date) || (p.time || "").localeCompare(q.time || "") || p.at - q.at);
  const inc = sum(list.filter(x => x.kind === "inc")), exp = sum(list.filter(x => x.kind === "exp"));
  const by = {}; list.filter(x => x.kind === "exp").forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amount);
  return { a, b, list, inc, exp, by };
}

function scrStmt() {
  const st = stmtData(), presets = ["this_week", "last_week", "this_month", "last_month", "this_year", "custom"];
  const days = {}; st.list.forEach(x => (days[x.date] = days[x.date] || []).push(x));
  return `<div class="body sub">${topBack(t("money"))}<h1 class="h1">${esc(t("statement"))}</h1><div class="hint">${esc(t("stmt_sub"))}</div>
    <div class="chips">${presets.map(p => `<button class="chip ${STMT.preset === p ? "on" : ""}" data-a="stmtPreset" data-v="${p}">${esc(t("p_" + p))}</button>`).join("")}</div>
    ${STMT.preset === "custom" ? `<div class="tiles two"><label class="field"><span class="s">${esc(t("from"))}</span><input type="date" data-st="from" value="${esc(STMT.from || st.a)}"></label><label class="field"><span class="s">${esc(t("to"))}</span><input type="date" data-st="to" value="${esc(STMT.to || st.b)}"></label></div>` : ""}
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <span class="over">${esc(longDay(st.a) + " – " + longDay(st.b))}</span>
      <div style="background:var(--acc-soft);border-radius:18px;padding:14px 16px">
        <div class="s" style="font-weight:600">${esc(t("total"))} · ${esc(t("total_hint"))}</div>
        <div class="big ${st.inc - st.exp < 0 ? "neg" : ""}" style="font-size:34px">${fmt(st.inc - st.exp, true)}</div></div>
      <div class="tiles two">
        <div><div class="s">${esc(t("income"))}</div><div class="t num pos">${fmt(st.inc, true)}</div></div>
        <div><div class="s">${esc(t("expenses_tab"))}</div><div class="t num">${fmt(-st.exp, true)}</div></div></div>
      <span class="s">${esc(st.list.length === 1 ? t("one_entry") : t("n_entries", { n: st.list.length }))}</span></div>
    <div class="tiles two"><button class="primary" data-a="stmtPdf" ${st.list.length ? "" : "disabled style=\"opacity:.4\""}>${esc(t("save_pdf"))}</button><button class="secondary" data-a="stmtCsv" ${st.list.length ? "" : "disabled style=\"opacity:.4\""}>${esc(t("save_csv"))}</button></div>
    <div class="hint">${esc(t("stmt_hint"))}</div>
    ${st.list.length ? Object.keys(days).sort().reverse().map(d => `<div class="sec" style="margin-top:2px"><span class="s" style="font-weight:600">${esc(dayLabel(d))}</span></div><div class="list">${days[d].map(x => { const c = catOf(x.cat); return `<div class="row">${catIco(c)}<div class="grow"><div class="t clip">${esc(x.note || catName(c))}</div><div class="s clip">${esc(catName(c))}${x.time ? " · " + x.time : ""}</div></div><div class="end"><div class="t num ${x.kind === "inc" ? "pos" : ""}">${fmt(x.kind === "inc" ? x.amount : -x.amount, true)}</div>${x.orig != null && x.cur !== "AMD" ? `<div class="s num">${esc(fmtCur(x.orig, x.cur))}</div>` : ""}</div></div>`; }).join("")}</div>`).join("")
      : `<div class="card empty">${esc(t("no_entries"))}</div>`}
  </div>`;
}

/* ---------- CSV ---------- */
function stmtCsv() {
  const st = stmtData(), q = v => { v = String(v == null ? "" : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const rows = [[t("col_date"), t("time"), t("col_type"), t("col_cat"), t("note_field"), t("col_amount") + " (AMD)", t("col_orig"), t("col_cur")]];
  st.list.forEach(x => rows.push([x.date, x.time || "", x.kind === "inc" ? t("income") : t("expense"), catName(catOf(x.cat)), x.note || "", (x.kind === "inc" ? 1 : -1) * x.amount, x.orig != null && x.cur !== "AMD" ? x.orig : "", x.cur && x.cur !== "AMD" ? x.cur : "AMD"]));
  rows.push([]); rows.push([t("income"), "", "", "", "", st.inc]); rows.push([t("expenses_tab"), "", "", "", "", -st.exp]); rows.push([t("total") + " (" + t("total_hint") + ")", "", "", "", "", st.inc - st.exp]);
  const text = "\uFEFF" + rows.map(r => r.map(q).join(",")).join("\r\n");
  shareFile("pocket-statement-" + st.a + "_" + st.b + ".csv", text, "text/csv");
}

/* ---------- PDF: draw A4 pages on a canvas, put them in a small PDF file ---------- */
async function stmtPdf() {
  const st = stmtData(), W = 1190, H = 1684, M = 80, accent = isClassic() ? "#0F0F12" : "#0D9488";
  const font = (w, s) => `${w} ${s}px -apple-system, "SF Pro Text", "Noto Sans Armenian", system-ui, sans-serif`;
  const pages = []; let cv, cx, y;
  const fit = (s, w) => { s = String(s); if (cx.measureText(s).width <= w) return s; while (s.length > 1 && cx.measureText(s + "…").width > w) s = s.slice(0, -1); return s + "…"; };
  const newPage = () => {
    cv = document.createElement("canvas"); cv.width = W; cv.height = H; cx = cv.getContext("2d");
    cx.fillStyle = "#FFFFFF"; cx.fillRect(0, 0, W, H); cx.textBaseline = "alphabetic"; pages.push(cv); y = M;
    if (pages.length > 1) { cx.fillStyle = "#6B6B73"; cx.font = font(500, 22); cx.fillText(t("statement") + " · " + longDay(st.a) + " – " + longDay(st.b), M, y); y += 40; drawHead(); }
  };
  const need = h => { if (y + h > H - 110) newPage(); };
  const COL = { date: M, cat: M + 190, note: M + 470, amt: W - M };
  const drawHead = () => {
    cx.fillStyle = "#F1F1F4"; cx.fillRect(M, y, W - 2 * M, 46);
    cx.fillStyle = "#55555C"; cx.font = font(700, 20);
    cx.fillText(t("col_date"), COL.date + 14, y + 30); cx.fillText(t("col_cat"), COL.cat, y + 30); cx.fillText(t("note_field"), COL.note, y + 30);
    cx.textAlign = "right"; cx.fillText(t("col_amount"), COL.amt - 14, y + 30); cx.textAlign = "left"; y += 58;
  };
  newPage();
  // title
  cx.fillStyle = accent; cx.fillRect(M, y, 10, 74);
  cx.fillStyle = "#0F0F12"; cx.font = font(700, 48); cx.fillText(t("statement"), M + 30, y + 46);
  cx.fillStyle = "#6B6B73"; cx.font = font(500, 24); cx.fillText(longDay(st.a) + " – " + longDay(st.b), M + 30, y + 80);
  cx.textAlign = "right"; cx.font = font(700, 30); cx.fillStyle = accent; cx.fillText("Pocket", W - M, y + 40);
  cx.font = font(400, 20); cx.fillStyle = "#6B6B73"; cx.fillText(t("created_on", { d: longDay(today()) + " " + nowTime() }), W - M, y + 76); cx.textAlign = "left";
  y += 130;
  // totals
  const net = st.inc - st.exp;
  cx.fillStyle = isClassic() ? "#F1F1F4" : "#E6F4F2"; roundRect(cx, M, y, W - 2 * M, 130, 22); cx.fill();
  cx.fillStyle = "#55555C"; cx.font = font(600, 24); cx.fillText(t("total") + " · " + t("total_hint"), M + 28, y + 46);
  cx.fillStyle = net < 0 ? "#D92D20" : "#0F0F12"; cx.font = font(700, 52); cx.fillText(fmt(net, true), M + 28, y + 106);
  y += 150;
  const bw = (W - 2 * M - 20) / 2, boxes = [[t("income"), fmt(st.inc, true), "#16803C"], [t("expenses_tab"), fmt(-st.exp, true), "#0F0F12"]];
  boxes.forEach(([l, v, c], i) => { const x = M + i * (bw + 20); cx.fillStyle = "#F5F5F7"; roundRect(cx, x, y, bw, 110, 22); cx.fill(); cx.fillStyle = "#6B6B73"; cx.font = font(600, 22); cx.fillText(l, x + 24, y + 42); cx.fillStyle = c; cx.font = font(700, 34); cx.fillText(fit(v, bw - 48), x + 24, y + 88); });
  y += 150;
  // expenses by category
  const cats = Object.keys(st.by).sort((p, q) => st.by[q] - st.by[p]);
  if (cats.length) {
    cx.fillStyle = "#0F0F12"; cx.font = font(700, 28); cx.fillText(t("by_category"), M, y); y += 26;
    cats.forEach(id => {
      need(52); const c = catOf(id), p = st.by[id] / st.exp, col = isClassic() ? "#0F0F12" : (catColor(c).startsWith("#") ? catColor(c) : "#0F0F12");
      y += 16; cx.fillStyle = col; cx.beginPath(); cx.arc(M + 9, y + 10, 9, 0, 7); cx.fill();
      cx.fillStyle = "#0F0F12"; cx.font = font(500, 24); cx.fillText(fit(catName(c), 330), M + 32, y + 18);
      cx.fillStyle = "#EFEFF2"; roundRect(cx, M + 380, y + 4, 420, 14, 7); cx.fill(); cx.fillStyle = col; roundRect(cx, M + 380, y + 4, Math.max(14, 420 * p), 14, 7); cx.fill();
      cx.fillStyle = "#6B6B73"; cx.font = font(500, 22); cx.fillText(Math.round(p * 100) + "%", M + 820, y + 18);
      cx.textAlign = "right"; cx.fillStyle = "#0F0F12"; cx.font = font(600, 24); cx.fillText(fmt(st.by[id]), W - M, y + 18); cx.textAlign = "left";
      y += 26;
    });
    y += 40;
  }
  // all entries, by day
  need(120); cx.fillStyle = "#0F0F12"; cx.font = font(700, 28); cx.fillText(t("all_entries"), M, y); y += 22; drawHead();
  let last = "";
  st.list.forEach(x => {
    need(48);
    const c = catOf(x.cat), amt = x.kind === "inc" ? x.amount : -x.amount;
    cx.font = font(500, 22); cx.fillStyle = x.date === last ? "#A1A1AA" : "#0F0F12"; cx.fillText(x.date === last ? "" : longDay(x.date), COL.date + 14, y + 26); last = x.date;
    cx.fillStyle = "#0F0F12"; cx.fillText(fit(catName(c), COL.note - COL.cat - 20), COL.cat, y + 26);
    cx.fillStyle = "#55555C"; const orig = x.orig != null && x.cur !== "AMD" ? " (" + fmtCur(x.orig, x.cur) + ")" : "";
    cx.fillText(fit((x.time ? x.time + "  " : "") + (x.note || "") + orig, COL.amt - COL.note - 230), COL.note, y + 26);
    cx.textAlign = "right"; cx.font = font(600, 22); cx.fillStyle = amt > 0 ? "#16803C" : "#0F0F12"; cx.fillText(fmt(amt, true), COL.amt - 14, y + 26); cx.textAlign = "left";
    cx.fillStyle = "#EFEFF2"; cx.fillRect(M, y + 42, W - 2 * M, 2); y += 48;
  });
  need(140); y += 14;
  [[t("income"), fmt(st.inc, true), "#16803C", 500], [t("expenses_tab"), fmt(-st.exp, true), "#0F0F12", 500], [t("total"), fmt(net, true), net < 0 ? "#D92D20" : "#0F0F12", 700]].forEach(([l, v, c, w]) => {
    cx.font = font(w, w === 700 ? 26 : 22); cx.fillStyle = "#0F0F12"; cx.textAlign = "right"; cx.fillText(l, COL.amt - 260, y + 28); cx.fillStyle = c; cx.fillText(v, COL.amt - 14, y + 28); cx.textAlign = "left"; y += 40;
  });
  // page numbers
  pages.forEach((p, i) => { const c = p.getContext("2d"); c.fillStyle = "#A1A1AA"; c.font = font(500, 20); c.textAlign = "right"; c.fillText(t("page_n", { a: i + 1, b: pages.length }), W - M, H - 60); c.textAlign = "left"; c.fillText("Pocket", M, H - 60); });
  const jpgs = pages.map(p => unb64(p.toDataURL("image/jpeg", 0.92).split(",")[1]));
  const pdf = makePdf(jpgs, W, H);
  await shareFile("pocket-statement-" + st.a + "_" + st.b + ".pdf", pdf, "application/pdf");
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// A PDF whose pages are JPEG pictures (A4, 595 × 842 points).
function makePdf(jpgs, pw, ph) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const put = d => { const b = typeof d === "string" ? enc.encode(d) : d; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; put(n + " 0 obj\n"); body(); put("\nendobj\n"); };
  const n = jpgs.length, kids = []; for (let i = 0; i < n; i++) kids.push((3 + i * 3) + " 0 R");
  put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, () => put("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => put("<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>"));
  jpgs.forEach((jpg, i) => {
    const p = 3 + i * 3, c = p + 1, im = p + 2, cs = "q 595 0 0 842 0 0 cm /Im" + i + " Do Q";
    obj(p, () => put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im" + i + " " + im + " 0 R >> >> /Contents " + c + " 0 R >>"));
    obj(c, () => { put("<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream"); });
    obj(im, () => { put("<< /Type /XObject /Subtype /Image /Width " + pw + " /Height " + ph + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n"); put(jpg); put("\nendstream"); });
  });
  const total = 3 + n * 3, xref = len;
  let x = "xref\n0 " + total + "\n0000000000 65535 f \n"; for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  put(x + "trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
  const out = new Uint8Array(len); let o = 0; parts.forEach(b => { out.set(b, o); o += b.length; }); return out;
}
