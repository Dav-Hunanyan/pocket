// Pocket 2.23: shopping list. D.shop = [{ id, text, done }]. Tick what you bought, type the total, and it becomes one expense.
"use strict";

const SH = { cost: "", cat: null, edit: false };
const shopList = () => D.shop || (D.shop = []);
const shopCat = () => { const has = id => D.cats.exp.some(c => c.id === id); return [SH.cat, D.settings.shopCat, "groceries"].find(id => id && has(id)) || sortedCats("exp")[0].id; };
function scrShop() {
  const list = shopList(), n = list.filter(i => i.done).length, cat = shopCat(), old = D.notes.filter(x => x.place === "shopping").length;
  return `<div class="body sub">${topBack(t("notes"), list.length ? `<button class="act" data-a="shEdit">${esc(t(SH.edit ? "done" : "edit"))}</button>` : "")}<h1 class="h1">${esc(t("sh_title"))}</h1>
    <label class="card shadd">${svg("plus", 2.4)}<input id="shNew" placeholder="${esc(t("add_item"))}" aria-label="${esc(t("add_item"))}" enterkeyhint="done" autocomplete="off" maxlength="200"><button class="act" data-a="shAdd">${esc(t("add"))}</button></label>
    ${list.length ? `<div class="list">${list.map(i => `<div class="row shr"><button class="shi" data-a="shTick" data-id="${esc(i.id)}" aria-pressed="${!!i.done}"><span class="tick ${i.done ? "on" : ""}">${i.done ? svg("check", 3) : ""}</span><span class="grow ${i.done ? "strike" : ""}">${esc(i.text)}</span></button>${SH.edit ? `<button class="shx" data-a="shDel" data-id="${esc(i.id)}" aria-label="${esc(t("delete") + " " + i.text)}">✕</button>` : ""}</div>`).join("")}</div>` : `<div class="card empty">${esc(t("sh_empty"))}</div>`}
    ${n ? `<div class="card shbuy"><b style="font-size:18px">${esc(t("sh_bought", { a: n, b: list.length }))}</b>
      <label class="field"><span class="s">${esc(t("sh_cost"))}</span><input class="amt num" data-sh="cost" inputmode="decimal" value="${esc(SH.cost)}" placeholder="0" autocomplete="off"></label>
      <label class="field shcat"><span class="ico">${catIco(catOf(cat))}</span><b class="grow clip">${esc(catName(catOf(cat)))}</b>${svg("down1", 2.2)}<select data-sh="cat" aria-label="${esc(t("ch_cat1"))}">${sortedCats("exp").map(c => `<option value="${esc(c.id)}" ${c.id === cat ? "selected" : ""}>${esc(catName(c))}</option>`).join("")}</select></label>
      <button class="primary" data-a="shSave">${esc(t("sh_to"))}</button><button class="secondary" data-a="shClear">${esc(t("sh_only"))}</button>
      <div class="s" style="font-size:14px">${esc(t("sh_hint"))}</div></div>` : ""}
    ${old ? `<button class="list row" data-a="openPlace" data-id="shopping" style="border-radius:24px">${placeIco(placeOf("shopping"), 40)}<span class="grow t">${esc(t("sh_notes"))}</span><b class="num">${old}</b></button>` : ""}</div>`;
}
function shopAdd(text) {
  const names = text.split(/[,\n]/).map(x => x.trim()).filter(Boolean).map(x => x.slice(0, 60)); if (!names.length) return;
  const open = shopList().filter(i => !i.done), done = shopList().filter(i => i.done);
  names.forEach(x => { if (!open.some(i => i.text.toLowerCase() === x.toLowerCase())) open.push({ id: uid(), text: x, done: false }); });
  D.shop = open.concat(done); save(); render(); const f = $("#shNew"); if (f) f.focus();
}
const shopRemove = () => { D.shop = shopList().filter(i => !i.done); SH.cost = ""; };
Object.assign(A, {
  shAdd: () => { const f = $("#shNew"); if (f && f.value.trim()) shopAdd(f.value); else if (f) f.focus(); },
  shTick: el => { const i = shopList().find(x => x.id === el.dataset.id); if (i) i.done = !i.done; save(); redrawKeep(); },
  shDel: el => { D.shop = shopList().filter(x => x.id !== el.dataset.id); if (!D.shop.length) SH.edit = false; save(); redrawKeep(); },
  shEdit: () => { SH.edit = !SH.edit; redrawKeep(); },
  shClear: () => { shopRemove(); save(); render(); },
  shSave: () => {
    const a = amt(SH.cost); if (a <= 0) { toast(t("enter_amount")); const f = $("[data-sh=cost]"); if (f) f.focus(); return; }
    const cat = shopCat(), note = shopList().filter(i => i.done).map(i => i.text).join(", "), x = { id: uid(), at: Date.now(), time: nowTime(), kind: "exp", amount: Math.round(a * 100) / 100, cur: "AMD", orig: null, cat, note: note.length > 80 ? note.slice(0, 79) + "…" : note, date: today() };
    D.tx.push(x); act("add_exp", txLine(x)); D.settings.shopCat = cat; UI.month = null; shopRemove(); save(); render(); toast(t("sh_added"));
  }
});
document.addEventListener("input", e => { if (e.target.dataset && e.target.dataset.sh === "cost") SH.cost = e.target.value; });
document.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.sh === "cat") { SH.cat = e.target.value; redrawKeep(); } });
document.addEventListener("keydown", e => { if (e.target.id === "shNew" && e.key === "Enter") { e.preventDefault(); shopAdd(e.target.value); } });
