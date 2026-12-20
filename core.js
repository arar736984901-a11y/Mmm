(function (global) {
  function findAcc(state, code) {
    return state.accounts.find((a) => String(a.code) === String(code));
  }

  function addAccount(state, { code, name, type, parent, postable, balance }) {
    const c = String(code || "").trim();
    const n = String(name || "").trim();
    const bal = Number(balance || 0) || 0;
    if (!c || !n) throw new Error("أدخل كود واسم الحساب.");
    if (findAcc(state, c)) throw new Error("كود الحساب موجود مسبقاً.");
    const acc = { code: c, name: n, type: type || "صندوق", parent: parent || "", postable: postable !== false, balance: bal, system: false };
    state.accounts.push(acc);
    global.RayanDB.addAudit(state, "account_add", `إضافة حساب ${c} - ${n} (${acc.type}) رصيد ${bal}`);
    return acc;
  }

  function deleteAccount(state, code) {
    const idx = state.accounts.findIndex((a) => String(a.code) === String(code));
    if (idx === -1) return;
    if (state.accounts[idx].system) throw new Error("لا يمكن حذف حساب أساسي.");
    const removed = state.accounts.splice(idx, 1)[0];
    global.RayanDB.addAudit(state, "account_delete", `حذف حساب ${removed.code} - ${removed.name}`);
  }

  function addPartner(state, { kind, name, phone, phone2, address, openingBalance, side, creditLimit, notes }) {
    const n = String(name || "").trim();
    if (!n) throw new Error("أدخل اسم العميل/المورد.");
    const bal = Number(openingBalance || 0) || 0;
    const isCustomer = kind !== "supplier";
    const parentCode = isCustomer ? "13" : "21";
    const code = `${parentCode}-${state.partners.length + 1}`;
    const signedBal = side === "له" ? -Math.abs(bal) : Math.abs(bal);
    addAccount(state, { code, name: n, type: isCustomer ? "أصول" : "خصوم", parent: parentCode, postable: true, balance: signedBal });
    const partner = {
      id: "PRT-" + Date.now(), kind: isCustomer ? "customer" : "supplier", code, name: n,
      phone: phone || "", phone2: phone2 || "", address: address || "", openingBalance: bal,
      side: side || (isCustomer ? "عليه" : "له"), creditLimit: Number(creditLimit || 0) || 0, notes: notes || "",
      date: new Date().toISOString().slice(0, 10)
    };
    state.partners.unshift(partner);
    global.RayanDB.addAudit(state, "partner_add", `ربط ${isCustomer ? "العميل" : "المورد"} ${n} بالحساب ${code}`);
    return partner;
  }

  function postEntry(state, { fromCode, toCode, amount, note, sourceType = "journal" }) {
    const amt = Number(amount || 0);
    if (!fromCode || !toCode || fromCode === toCode || amt <= 0) throw new Error("اختر حسابين مختلفين ومبلغاً أكبر من صفر.");
    const fromAcc = findAcc(state, fromCode);
    const toAcc = findAcc(state, toCode);
    if (!fromAcc || !toAcc) throw new Error("الحساب غير موجود.");
    fromAcc.balance = Number(fromAcc.balance || 0) - amt;
    toAcc.balance = Number(toAcc.balance || 0) + amt;
    const entry = {
      id: "JE-" + Date.now(), date: new Date().toISOString().slice(0, 10),
      fromCode, fromName: fromAcc.name, toCode, toName: toAcc.name, amount: amt,
      note: (note || "قيد يومي").trim(), sourceType
    };
    state.entries.unshift(entry);
    global.RayanDB.addAudit(state, "entry_post", `${entry.id}: ${fromAcc.name} -> ${toAcc.name} (${amt})`);
    return entry;
  }

  function addItem(state, { sku, name, category, unit, warehouse, qty, cost, price }) {
    const n = String(name || "").trim();
    if (!n) throw new Error("أدخل اسم الصنف.");
    const q = Number(qty || 0) || 0;
    const c = Number(cost || 0) || 0;
    const p = Number(price || c) || 0;
    const item = { sku: (sku || "ITM-" + (state.items.length + 101)).trim(), name: n, category: category || "عام", unit: unit || "حبة", warehouse: warehouse || "المخزن الرئيسي", qty: q, cost: c, price: p };
    state.items.unshift(item);
    state.stockMoves.unshift({ id: "STK-" + Date.now(), date: new Date().toISOString().slice(0, 10), type: "تعريف/رصيد افتتاحي", item: n, warehouse: item.warehouse, qty: q });
    const invAcc = findAcc(state, "14");
    if (invAcc && q > 0 && c > 0) invAcc.balance = Number(invAcc.balance || 0) + q * c;
    global.RayanDB.addAudit(state, "item_add", `تعريف صنف ${n} (${q} ${item.unit})`);
    return item;
  }

  function createInvoice(state, { type, isHold, partyName, itemName, qty, unitPrice, discount, payAccountCode, warehouse, notes }) {
    const q = Number(qty || 0);
    const pr = Number(unitPrice || 0);
    const disc = Number(discount || 0) || 0;
    if (!itemName || q <= 0 || pr <= 0) throw new Error("أكمل بيانات الفاتورة.");
    const subtotal = q * pr;
    const tax = (subtotal - disc) * (Number(state.company.taxRate || 0) / 100);
    const total = Math.max(0, subtotal - disc + tax);
    const inv = {
      id: (type === "sale" ? "INV-S-" : type === "return_sale" ? "RET-S-" : type === "return_buy" ? "RET-P-" : "INV-P-") + Date.now(),
      date: new Date().toISOString().slice(0, 10), type, partyName: partyName || (type === "sale" ? "عميل نقدي" : "مورد"),
      itemName, warehouse: warehouse || "المخزن الرئيسي", qty: q, unitPrice: pr, discount: disc, tax, total, notes: notes || ""
    };
    if (isHold) {
      state.heldInvoices.unshift(inv);
      global.RayanDB.addAudit(state, "invoice_hold", `تعليق فاتورة ${inv.id}`);
      return inv;
    }
    const item = state.items.find((i) => i.name === itemName);
    if (type === "sale" || type === "return_buy") {
      if (item) item.qty = Math.max(0, Number(item.qty || 0) - q);
      postEntry(state, { fromCode: payAccountCode || "11", toCode: "41", amount: total, note: `${inv.id} - ${inv.partyName} - ${itemName}`, sourceType: type });
    } else {
      if (item) { item.qty = Number(item.qty || 0) + q; item.cost = pr; }
      else addItem(state, { name: itemName, qty: q, cost: pr, price: pr * 1.2, warehouse: inv.warehouse });
      postEntry(state, { fromCode: "21", toCode: payAccountCode || "11", amount: total, note: `${inv.id} - ${inv.partyName} - ${itemName}`, sourceType: type });
    }
    state.stockMoves.unshift({ id: "STK-" + Date.now(), date: inv.date, type: type === "sale" ? "صرف مبيعات" : "توريد مشتريات", item: itemName, warehouse: inv.warehouse, qty: type === "sale" ? -q : q });
    state.invoices.unshift(inv);
    return inv;
  }

  function createVoucher(state, { type, accountCode, offsetCode, amount, note }) {
    const amt = Number(amount || 0);
    if (amt <= 0) throw new Error("أدخل مبلغاً صحيحاً.");
    const isRcv = type === "receipt";
    const entry = postEntry(state, { fromCode: isRcv ? (offsetCode || "13") : (accountCode || "11"), toCode: isRcv ? (accountCode || "11") : (offsetCode || "52"), amount: amt, note: `${isRcv ? "سند قبض" : "سند صرف"}: ${note || ""}`, sourceType: type });
    const v = { id: (isRcv ? "RCV-" : "PAY-") + Date.now(), date: new Date().toISOString().slice(0, 10), type, accountCode, offsetCode, amount: amt, note: note || "", entryId: entry.id };
    state.vouchers.unshift(v);
    return v;
  }

  function transferShiftCash(state, { fromAcc, toAcc, amount, note }) {
    const entry = postEntry(state, { fromCode: fromAcc, toCode: toAcc, amount, note: `تحويل صندوق/وردية: ${note || ""}`, sourceType: "transfer" });
    state.transfers.unshift({ id: "TRF-" + Date.now(), date: new Date().toISOString().slice(0, 10), fromAcc, toAcc, amount: Number(amount), note: note || "", entryId: entry.id });
  }

  function closeOpenShift(state, closingBalance) {
    const open = state.shifts.find((s) => s.status === "مفتوحة");
    if (!open) throw new Error("لا توجد وردية مفتوحة.");
    open.status = "مغلقة";
    open.closedAt = new Date().toLocaleString("ar-SA");
    open.closingBalance = Number(closingBalance || 0) || 0;
    state.shifts.unshift({ id: "SH-" + (state.shifts.length + 1), status: "مفتوحة", cashier: state.company.user || "المدير", cashAcc: open.cashAcc || "11", openedAt: new Date().toLocaleString("ar-SA"), openingBalance: open.closingBalance, closedAt: null, closingBalance: null });
    global.RayanDB.addAudit(state, "shift_close", `إغلاق الوردية ${open.id} برصيد ${open.closingBalance}`);
  }

  function getReports(state) {
    const cashBoxes = state.accounts.filter((a) => a.type === "صندوق" || a.type === "بنك");
    const cashTotal = cashBoxes.reduce((s, a) => s + Number(a.balance || 0), 0);
    const stockValue = state.items.reduce((s, i) => s + Number(i.qty || 0) * Number(i.cost || 0), 0);
    const salesTotal = state.invoices.filter((i) => i.type === "sale").reduce((s, i) => s + Number(i.total || 0), 0);
    const purchasesTotal = state.invoices.filter((i) => i.type === "purchase").reduce((s, i) => s + Number(i.total || 0), 0);
    const expensesTotal = state.accounts.filter((a) => a.type === "مصروفات").reduce((s, a) => s + Math.abs(Number(a.balance || 0)), 0);
    const assetsTotal = state.accounts.filter((a) => ["أصول", "صندوق", "بنك"].includes(a.type)).reduce((s, a) => s + Number(a.balance || 0), 0);
    const liabTotal = state.accounts.filter((a) => ["خصوم", "حقوق ملكية"].includes(a.type)).reduce((s, a) => s + Math.abs(Number(a.balance || 0)), 0);
    return { cashBoxes, cashTotal, stockValue, salesTotal, purchasesTotal, expensesTotal, netProfit: salesTotal - expensesTotal, assetsTotal, liabTotal };
  }

  global.RayanCore = { addAccount, deleteAccount, addPartner, postEntry, addItem, createInvoice, createVoucher, transferShiftCash, closeOpenShift, getReports };
})(window);
