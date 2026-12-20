(function (global) {
  let state = null;
  let activeTab = "home";
  const fmt = (n) => Number(n || 0).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function toast(msg, isErr = false) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.className = "toast show " + (isErr ? "err" : "ok");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function commit(msg) { state = await global.RayanDB.saveState(state); render(); if (msg) toast(msg); }
  function openDrawer(open) {
    document.getElementById("sideDrawer").classList.toggle("open", open);
    document.getElementById("drawerBackdrop").classList.toggle("show", open);
  }

  function render() {
    document.getElementById("authGate").style.display = state.auth.loggedIn ? "none" : "flex";
    document.getElementById("loginUser").value = state.auth.username || "ريان احمد سعيد احمد";
    const cur = state.company.currency || "ريال";
    const r = global.RayanCore.getReports(state);
    document.documentElement.style.setProperty("--brand", state.company.printColor || "#b91c1c");
    document.getElementById("hdrCompany").textContent = state.company.name || "مؤسسة ريان";
    document.getElementById("hdrCurrency").textContent = cur;
    document.getElementById("kpiEntries").textContent = state.entries.length;
    document.getElementById("kpiProfit").textContent = fmt(r.netProfit);
    document.getElementById("kpiItems").textContent = state.items.length;
    document.getElementById("kpiStock").textContent = fmt(r.stockValue);
    document.getElementById("kpiCash").textContent = fmt(r.cashTotal) + " " + cur;
    document.getElementById("heldCountBadge").textContent = state.heldInvoices.length;

    const postable = state.accounts.filter((a) => a.postable !== false && a.type !== "مجموعة");
    const cashAccs = state.accounts.filter((a) => a.type === "صندوق" || a.type === "بنك");
    const optsAll = postable.map((a) => `<option value="${a.code}">${a.code} - ${a.name}</option>`).join("");
    const optsCash = (cashAccs.length ? cashAccs : postable).map((a) => `<option value="${a.code}">${a.code} - ${a.name} (${fmt(a.balance)})</option>`).join("");

    ["invPayAcc", "vchAcc", "trfFrom", "trfTo"].forEach((id) => { document.getElementById(id).innerHTML = optsCash; });
    ["vchOffset", "jeFrom", "jeTo"].forEach((id) => { document.getElementById(id).innerHTML = optsAll; });
    document.getElementById("accParent").innerHTML = `<option value="">بدون حساب أب</option>` + state.accounts.map((a) => `<option value="${a.code}">${a.code} - ${a.name}</option>`).join("");
    document.getElementById("invWarehouse").innerHTML = state.warehouses.map((w) => `<option value="${w.name}">${w.name}</option>`).join("");
    document.getElementById("itemWarehouse").innerHTML = state.warehouses.map((w) => `<option value="${w.name}">${w.name}</option>`).join("");
    document.getElementById("itemUnit").innerHTML = state.units.map((u) => `<option value="${u}">${u}</option>`).join("");
    document.getElementById("itemCategory").innerHTML = state.categories.map((c) => `<option value="${c}">${c}</option>`).join("");

    document.getElementById("partnersBody").innerHTML = state.partners.map((p) => `<tr><td>${p.code}</td><td>${p.kind === "customer" ? "عميل" : "مورد"}</td><td>${p.name}</td><td>${p.phone}</td><td>${fmt(p.openingBalance)} (${p.side})</td></tr>`).join("") || `<tr><td colspan="5" class="muted">لا يوجد عملاء أو موردون بعد</td></tr>`;

    const qAcc = (document.getElementById("accSearch").value || "").trim();
    const filteredAcc = state.accounts.filter((a) => !qAcc || a.name.includes(qAcc) || String(a.code).includes(qAcc));
    document.getElementById("accountsBody").innerHTML = filteredAcc.map((a) => `<tr><td>${a.code}</td><td>${a.name}</td><td>${a.type}</td><td>${fmt(a.balance)}</td><td>${a.system ? "أساسي" : `<button class="btn-sm danger" data-del-acc="${a.code}">حذف</button>`}</td></tr>`).join("");

    const openShift = state.shifts.find((s) => s.status === "مفتوحة");
    document.getElementById("openShiftInfo").textContent = openShift ? `وردية مفتوحة: ${openShift.id} (${openShift.cashier}) - افتتاحي: ${fmt(openShift.openingBalance)}` : "لا توجد وردية مفتوحة";
    document.getElementById("shiftsBody").innerHTML = state.shifts.map((s) => `<tr><td>${s.id}</td><td>${s.status}</td><td>${s.cashier}</td><td>${fmt(s.openingBalance)}</td><td>${s.closingBalance == null ? "-" : fmt(s.closingBalance)}</td></tr>`).join("");

    document.getElementById("invoicesBody").innerHTML = state.invoices.map((i) => `<tr><td>${i.id}</td><td>${i.type}</td><td>${i.partyName}</td><td>${i.itemName} (${i.qty})</td><td>${fmt(i.total)}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">لا توجد فواتير</td></tr>`;
    document.getElementById("heldBody").innerHTML = state.heldInvoices.map((i, idx) => `<tr><td>${i.id}</td><td>${i.partyName}</td><td>${fmt(i.total)}</td><td><button class="btn-sm ok" data-resume-held="${idx}">استئناف</button></td></tr>`).join("") || `<tr><td colspan="4" class="muted">لا توجد فواتير معلقة</td></tr>`;
    document.getElementById("entriesBody").innerHTML = state.entries.map((e) => `<tr><td>${e.id}</td><td>${e.date}</td><td>${e.fromName}</td><td>${e.toName}</td><td>${fmt(e.amount)}</td><td>${e.note}</td></tr>`).join("") || `<tr><td colspan="6" class="muted">لا توجد قيود</td></tr>`;
    document.getElementById("itemsBody").innerHTML = state.items.map((i) => `<tr><td>${i.sku}</td><td>${i.name}</td><td>${i.warehouse}</td><td>${i.qty} ${i.unit}</td><td>${fmt(i.cost)}</td><td>${fmt(i.price)}</td></tr>`).join("");
    document.getElementById("employeesBody").innerHTML = state.employees.map((e) => `<tr><td>${e.name}</td><td>${e.role}</td><td>${fmt(e.salary)}</td></tr>`).join("") || `<tr><td colspan="3" class="muted">لا يوجد موظفون</td></tr>`;

    document.getElementById("repSales").textContent = fmt(r.salesTotal);
    document.getElementById("repPurchases").textContent = fmt(r.purchasesTotal);
    document.getElementById("repExpenses").textContent = fmt(r.expensesTotal);
    document.getElementById("repProfit").textContent = fmt(r.netProfit);
    document.getElementById("repAssets").textContent = fmt(r.assetsTotal);
    document.getElementById("repLiab").textContent = fmt(r.liabTotal);

    document.getElementById("auditBody").innerHTML = state.audit_logs.slice(0, 40).map((l) => `<tr><td>${l.time}</td><td>${l.user}</td><td>${l.action}</td><td>${l.details}</td></tr>`).join("");
    document.getElementById("setCompany").value = state.company.name || "";
    document.getElementById("setUser").value = state.company.user || "";
    document.getElementById("setCurrency").value = state.company.currency || "ريال";
    document.getElementById("setTax").value = state.company.taxRate || 0;
    document.getElementById("setColor").value = state.company.printColor || "#b91c1c";

    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === activeTab));
    document.querySelectorAll(".bottom-nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
  }

  function exportJSON() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    a.download = `rayan-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  }

  function exportDBFile() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["SQLite format 3\0/* RAYAN_PRO_DB_SNAPSHOT */\n" + JSON.stringify(state)], { type: "application/octet-stream" }));
    a.download = `backup_manual_${Date.now()}.db`;
    a.click();
  }

  function exportPartnersCSV() {
    const rows = [["النوع", "الكود", "الاسم", "الهاتف", "الرصيد الافتتاحي", "الاتجاه"]];
    state.partners.forEach((p) => rows.push([p.kind, p.code, p.name, p.phone, p.openingBalance, p.side]));
    const csv = "\uFEFF" + rows.map((r) => r.map((x) => `"${String(x || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = "partners.csv";
    a.click();
  }

  function bind() {
    document.getElementById("btnLogin").addEventListener("click", async () => {
      state.auth.username = document.getElementById("loginUser").value.trim() || "المدير";
      state.company.user = state.auth.username;
      state.auth.loggedIn = true;
      global.RayanDB.addAudit(state, "login", `دخول ${state.auth.username}`);
      await commit("تم تسجيل الدخول");
    });
    document.getElementById("btnDrawerOpen").addEventListener("click", () => openDrawer(true));
    document.getElementById("drawerBackdrop").addEventListener("click", () => openDrawer(false));
    document.querySelectorAll("[data-tab]").forEach((btn) => btn.addEventListener("click", () => { activeTab = btn.dataset.tab; openDrawer(false); render(); }));

    document.getElementById("btnAddAccount").addEventListener("click", async () => {
      try {
        global.RayanCore.addAccount(state, { code: accCode.value, name: accName.value, type: accType.value, parent: accParent.value, postable: accPostable.checked, balance: accBalance.value });
        accCode.value = accName.value = accBalance.value = "";
        await commit("تمت إضافة الحساب");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("accSearch").addEventListener("input", render);
    document.getElementById("accountsBody").addEventListener("click", async (ev) => {
      const code = ev.target.dataset.delAcc;
      if (!code) return;
      try { global.RayanCore.deleteAccount(state, code); await commit("تم حذف الحساب"); } catch (e) { toast(e.message, true); }
    });

    document.getElementById("btnAddPartner").addEventListener("click", async () => {
      try {
        global.RayanCore.addPartner(state, { kind: prtKind.value, name: prtName.value, phone: prtPhone.value, phone2: prtPhone2.value, address: prtAddr.value, openingBalance: prtBal.value, side: prtSide.value, creditLimit: prtLimit.value, notes: prtNotes.value });
        prtName.value = prtPhone.value = prtPhone2.value = prtAddr.value = prtBal.value = prtLimit.value = prtNotes.value = "";
        await commit("تمت إضافة العميل/المورد");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("btnExportCSV").addEventListener("click", exportPartnersCSV);

    document.getElementById("btnAddItem").addEventListener("click", async () => {
      try {
        global.RayanCore.addItem(state, { sku: itemSku.value, name: itemName.value, category: itemCategory.value, unit: itemUnit.value, warehouse: itemWarehouse.value, qty: itemQty.value, cost: itemCost.value, price: itemPrice.value });
        itemSku.value = itemName.value = itemQty.value = itemCost.value = itemPrice.value = "";
        await commit("تم تعريف الصنف");
      } catch (e) { toast(e.message, true); }
    });

    document.getElementById("btnSaveInvoice").addEventListener("click", async () => {
      try {
        global.RayanCore.createInvoice(state, { type: invType.value, isHold: invHold.checked, partyName: invParty.value, itemName: invItem.value, qty: invQty.value, unitPrice: invPrice.value, discount: invDiscount.value, payAccountCode: invPayAcc.value, warehouse: invWarehouse.value, notes: invNotes.value });
        await commit("تم حفظ الفاتورة");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("heldBody").addEventListener("click", async (ev) => {
      const idx = ev.target.dataset.resumeHeld;
      if (idx === undefined) return;
      const h = state.heldInvoices.splice(Number(idx), 1)[0];
      invType.value = h.type; invParty.value = h.partyName; invItem.value = h.itemName; invQty.value = h.qty; invPrice.value = h.unitPrice;
      await commit("تم استئناف الفاتورة المعلقة");
    });

    document.getElementById("btnSaveVoucher").addEventListener("click", async () => {
      try {
        global.RayanCore.createVoucher(state, { type: vchType.value, accountCode: vchAcc.value, offsetCode: vchOffset.value, amount: vchAmount.value, note: vchNote.value });
        vchAmount.value = vchNote.value = "";
        await commit("تم ترحيل السند");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("btnPostJE").addEventListener("click", async () => {
      try {
        global.RayanCore.postEntry(state, { fromCode: jeFrom.value, toCode: jeTo.value, amount: jeAmount.value, note: jeNote.value });
        jeAmount.value = jeNote.value = "";
        await commit("تم ترحيل القيد");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("btnTransfer").addEventListener("click", async () => {
      try {
        global.RayanCore.transferShiftCash(state, { fromAcc: trfFrom.value, toAcc: trfTo.value, amount: trfAmount.value, note: trfNote.value });
        trfAmount.value = "";
        await commit("تم تحويل الرصيد");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("btnCloseShift").addEventListener("click", async () => {
      try {
        global.RayanCore.closeOpenShift(state, shiftCloseBal.value);
        shiftCloseBal.value = "";
        await commit("تم إغلاق الوردية وفتح وردية جديدة");
      } catch (e) { toast(e.message, true); }
    });
    document.getElementById("btnAddEmp").addEventListener("click", async () => {
      const name = empName.value.trim();
      if (!name) return;
      state.employees.push({ name, role: empRole.value || "محاسب", salary: Number(empSalary.value || 0) });
      empName.value = empSalary.value = "";
      await commit("تمت إضافة الموظف");
    });
    document.getElementById("btnSaveSettings").addEventListener("click", async () => {
      state.company.name = setCompany.value.trim() || "مؤسسة ريان";
      state.company.user = setUser.value.trim() || "المدير";
      state.company.currency = setCurrency.value.trim() || "ريال";
      state.company.taxRate = Number(setTax.value || 0) || 0;
      state.company.printColor = setColor.value || "#b91c1c";
      global.RayanDB.addAudit(state, "settings", "تحديث إعدادات النظام");
      await commit("تم حفظ الإعدادات");
    });

    document.getElementById("btnExportJSON").addEventListener("click", exportJSON);
    document.getElementById("btnExportDB").addEventListener("click", exportDBFile);
    document.getElementById("btnPrint").addEventListener("click", () => window.print());

    const handleImport = (ev) => {
      const file = ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const txt = String(reader.result || "");
          const jsonPart = txt.includes("/* RAYAN_PRO_DB_SNAPSHOT */\n") ? txt.split("/* RAYAN_PRO_DB_SNAPSHOT */\n")[1] : txt;
          state = global.RayanDB.normalizeState(JSON.parse(jsonPart));
          state.auth.loggedIn = true;
          global.RayanDB.addAudit(state, "restore", `استرجاع نسخة ${file.name}`);
          await commit("تم استرجاع النسخة الاحتياطية");
        } catch { toast("ملف النسخة غير صالح", true); }
      };
      reader.readAsText(file);
    };
    document.getElementById("importFile").addEventListener("change", handleImport);
    document.getElementById("loginImportFile").addEventListener("change", handleImport);
  }

  global.addEventListener("DOMContentLoaded", async () => {
    state = await global.RayanDB.loadState();
    bind();
    render();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
})(window);
