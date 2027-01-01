// Pocket 2.20: hide big amounts. What you have, owe, earn and spend in a month is shown as dots until you tap the eye or a hidden amount.
// It protects from someone looking at the screen; the PIN protects the data itself.
"use strict";

const DOTS = "••••••";
let MASK = false, SHOWN = false; // MASK: the part being drawn is private; SHOWN: you asked to see the amounts
const hid = () => !!D && D.settings.hide !== false && !SHOWN;
const fmtH = (n, sign) => hid() ? DOTS + " ֏" : fmt(n, sign);
const secretTx = x => x.kind === "inc" || !!x.debt;
const txAmt = x => secretTx(x) ? fmtH(x.kind === "inc" ? x.amount : -x.amount, true) : fmt(-x.amount, true);
const txOrig = x => secretTx(x) && hid() ? DOTS : fmtCur(x.orig, x.cur);
const netH = (list, n) => list.some(secretTx) ? fmtH(n, true) : fmt(n, true);
// lines of the history: hide amounts of everything except expenses and budgets
const actD = a => hid() && /_inc$|debt|sav|^wl_|^dep_|^cr_/.test(a.k) ? a.d.replace(/[$€₽£₾¥]\s?\d[\d.,]*|\d[\d.,]*\s?֏/g, DOTS) : a.d;

IC.eye = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
IC.eyeoff = IC.eye + "M4 4l16 16";
const eyeBtn = () => D.settings.hide === false ? "" : `<button class="round" data-a="eye" aria-pressed="${!hid()}" aria-label="${esc(t(hid() ? "hd_show" : "hd_hide"))}" >${svg(hid() ? "eyeoff" : "eye", 2)}</button>`;
const EYE_VIEWS = ["wallet", "savings", "coin", "dep", "sdone", "debts", "debt", "review", "hist", "month", "day", "stmt", "recur", "search", "trends", "trcmp", "trcat", "budgets"];

// whole parts that are private: every amount drawn inside them becomes dots
const hideIn = f => (...a) => { const was = MASK; MASK = hid(); try { return f(...a); } finally { MASK = was; } };
scrWallet = hideIn(scrWallet); walCard = hideIn(walCard); depEndCards = hideIn(depEndCards);
savingsCard = hideIn(savingsCard); scrSavings = hideIn(scrSavings); scrCoin = hideIn(scrCoin); scrDep = hideIn(scrDep); scrSavDone = hideIn(scrSavDone); crTodayCard = hideIn(crTodayCard);
scrDebts = hideIn(scrDebts); scrDebt = hideIn(scrDebt);
// 2.21: totals of a month or a category too. Single expenses, day sums and one-tap prices stay visible.
freeCard = hideIn(freeCard); moneyCard = hideIn(moneyCard); walRow = hideIn(walRow); noticeCard = hideIn(noticeCard); scrBudgets = hideIn(scrBudgets);
scrTrends = hideIn(scrTrends); scrTrCmp = hideIn(scrTrCmp); scrTrCat = hideIn(scrTrCat); scrHist = hideIn(scrHist); scrReview = hideIn(scrReview);

const redrawKeep = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
A.eye = () => { SHOWN = !SHOWN; redrawKeep(); };
A.hideToggle = () => { D.settings.hide = D.settings.hide === false; SHOWN = false; save(); redrawKeep(); };
// the first tap on a hidden amount only shows the amounts
document.addEventListener("click", e => {
  if (!hid() || !e.target.closest || !e.target.closest("#app")) return;
  const b = e.target.closest("[data-a]"), has = x => x && x.textContent.includes("••••");
  if (b ? has(b) : has(e.target) && e.target.textContent.length < 120) { e.preventDefault(); e.stopPropagation(); SHOWN = true; redrawKeep(); }
}, true);
// leaving the app hides them again
document.addEventListener("visibilitychange", () => {
  if (!document.hidden || !SHOWN) return; SHOWN = false;
  const top = UI.stack[UI.stack.length - 1]; if (D && !(top && top[0] === "note")) redrawKeep();
});

boot();
