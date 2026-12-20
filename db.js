(function (global) {
  const DB_NAME = "RayanProSuperERP_DB";
  const DB_VERSION = 1;
  const STORE = "state";
  const KEY = "main";
  const LS_KEY = "rayan_pro_super_erp_v3";

  const DEFAULT_STATE = {
    auth: { loggedIn: false, username: "ريان احمد سعيد احمد", role: "المدير", pinOrPass: "" },
    company: { name: "مؤسسة ريان", user: "المدير", currency: "ريال", taxRate: 0, fiscalYear: "2026", autoBackup: true, printColor: "#b91c1c", soundEnabled: true },
    accounts: [
      { code: "1", name: "الأصول", type: "مجموعة", parent: "", postable: false, balance: 0, system: true },
      { code: "11", name: "الصندوق الرئيسي", type: "صندوق", parent: "1", postable: true, balance: 0, system: true },
      { code: "12", name: "البنك", type: "بنك", parent: "1", postable: true, balance: 0, system: true },
      { code: "13", name: "العملاء (مدينون)", type: "أصول", parent: "1", postable: true, balance: 0, system: true },
      { code: "14", name: "المخزون", type: "أصول", parent: "1", postable: true, balance: 0, system: true },
      { code: "2", name: "الخصوم والالتزامات", type: "مجموعة", parent: "", postable: false, balance: 0, system: true },
      { code: "21", name: "الموردون (دائنون)", type: "خصوم", parent: "2", postable: true, balance: 0, system: true },
      { code: "22", name: "ضريبة القيمة المضافة", type: "خصوم", parent: "2", postable: true, balance: 0, system: true },
      { code: "3", name: "حقوق الملكية", type: "مجموعة", parent: "", postable: false, balance: 0, system: true },
      { code: "31", name: "رأس المال", type: "حقوق ملكية", parent: "3", postable: true, balance: 0, system: true },
      { code: "4", name: "الإيرادات", type: "مجموعة", parent: "", postable: false, balance: 0, system: true },
      { code: "41", name: "إيرادات المبيعات", type: "إيرادات", parent: "4", postable: true, balance: 0, system: true },
      { code: "42", name: "مردودات المبيعات", type: "إيرادات", parent: "4", postable: true, balance: 0, system: true },
      { code: "5", name: "المصروفات والتكاليف", type: "مجموعة", parent: "", postable: false, balance: 0, system: true },
      { code: "51", name: "تكلفة المبيعات", type: "مصروفات", parent: "5", postable: true, balance: 0, system: true },
      { code: "52", name: "مصروفات عمومية", type: "مصروفات", parent: "5", postable: true, balance: 0, system: true },
      { code: "53", name: "الرواتب والأجور", type: "مصروفات", parent: "5", postable: true, balance: 0, system: true }
    ],
    partners: [],
    warehouses: [
      { id: "WH-1", name: "المخزن الرئيسي", location: "الفرع الرئيسي" },
      { id: "WH-2", name: "مخزن المعرض", location: "نقطة البيع" }
    ],
    units: ["حبة", "كرتون", "كيلو", "متر"],
    categories: ["عام", "إلكترونيات", "مواد غذائية"],
    items: [
      { sku: "ITM-101", name: "صنف افتتاحي", category: "عام", unit: "حبة", warehouse: "المخزن الرئيسي", qty: 1, cost: 0, price: 0 }
    ],
    shifts: [
      { id: "SH-1", status: "مفتوحة", cashier: "المدير", cashAcc: "11", openedAt: new Date().toLocaleString("ar-SA"), openingBalance: 0, closedAt: null, closingBalance: null }
    ],
    invoices: [],
    heldInvoices: [],
    vouchers: [],
    entries: [],
    stockMoves: [],
    employees: [],
    transfers: [],
    audit_logs: []
  };

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in global)) return reject(new Error("no idb"));
      const req = global.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function normalizeState(raw) {
    const base = structuredClone(DEFAULT_STATE);
    if (!raw || typeof raw !== "object") return base;
    return {
      auth: { ...base.auth, ...(raw.auth || {}) },
      company: { ...base.company, ...(raw.company || {}) },
      accounts: Array.isArray(raw.accounts) && raw.accounts.length ? raw.accounts : base.accounts,
      partners: Array.isArray(raw.partners) ? raw.partners : [],
      warehouses: Array.isArray(raw.warehouses) && raw.warehouses.length ? raw.warehouses : base.warehouses,
      units: Array.isArray(raw.units) && raw.units.length ? raw.units : base.units,
      categories: Array.isArray(raw.categories) && raw.categories.length ? raw.categories : base.categories,
      items: Array.isArray(raw.items) ? raw.items : base.items,
      shifts: Array.isArray(raw.shifts) && raw.shifts.length ? raw.shifts : base.shifts,
      invoices: Array.isArray(raw.invoices) ? raw.invoices : [],
      heldInvoices: Array.isArray(raw.heldInvoices) ? raw.heldInvoices : [],
      vouchers: Array.isArray(raw.vouchers) ? raw.vouchers : [],
      entries: Array.isArray(raw.entries) ? raw.entries : [],
      stockMoves: Array.isArray(raw.stockMoves) ? raw.stockMoves : [],
      employees: Array.isArray(raw.employees) ? raw.employees : [],
      transfers: Array.isArray(raw.transfers) ? raw.transfers : [],
      audit_logs: Array.isArray(raw.audit_logs) ? raw.audit_logs : []
    };
  }

  async function loadState() {
    try {
      const db = await openIDB();
      const val = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readonly");
        const req = tx.objectStore(STORE).get(KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (val) return normalizeState(val);
    } catch (_) {}
    try {
      const raw = global.localStorage.getItem(LS_KEY);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch (_) {}
    return normalizeState(DEFAULT_STATE);
  }

  async function saveState(state) {
    const clean = normalizeState(state);
    try { global.localStorage.setItem(LS_KEY, JSON.stringify(clean)); } catch (_) {}
    try {
      const db = await openIDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(clean, KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
    return clean;
  }

  function addAudit(state, action, details) {
    state.audit_logs.unshift({
      time: new Date().toLocaleString("ar-SA"),
      user: state.company.user || state.auth.username || "المدير",
      action,
      details
    });
    if (state.audit_logs.length > 300) state.audit_logs.length = 300;
  }

  global.RayanDB = { DEFAULT_STATE, loadState, saveState, addAudit, normalizeState };
})(window);
