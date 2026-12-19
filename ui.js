<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ريان برو - Rayan Pro ERP</title>
  <style>
    :root {
      --primary: #0D253F;
      --bg: #F4F6F9;
      --card: #FFFFFF;
      --sale: #10B981;
      --receipt: #0284C7;
      --payment: #E11D48;
      --purchase: #F59E0B;
      --journal: #6366F1;
      --stock: #475569;
      --border: #CBD5E1;
    }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif; }
    body { margin: 0; background: var(--bg); color: #0F172A; }
    header {
      background: var(--primary); color: #fff; padding: 12px 16px;
      display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between;
    }
    .brand { font-weight: 700; font-size: 18px; }
    .sub { font-size: 12px; opacity: 0.85; }
    nav { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 16px; background: #fff; border-bottom: 1px solid var(--border); }
    button {
      border: 0; border-radius: 8px; padding: 9px 12px; cursor: pointer; font-weight: 600;
      background: var(--primary); color: #fff; font-size: 13px;
    }
    button.secondary { background: #E2E8F0; color: #0F172A; }
    button.sale { background: var(--sale); }
    button.receipt { background: var(--receipt); }
    button.payment { background: var(--payment); }
    button.purchase { background: var(--purchase); }
    button.journal { background: var(--journal); }
    button.stock { background: var(--stock); }
    main { max-width: 1100px; margin: 14px auto; padding: 0 12px 40px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin-bottom: 12px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; }
    label { display: block; font-size: 12px; margin-bottom: 4px; color: #334155; }
    input, select, textarea {
      width: 100%; padding: 8px 10px; border: 1px solid var(--border); border-radius: 8px; background: #fff;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    th, td { border: 1px solid var(--border); padding: 7px 8px; text-align: right; }
    th { background: #F1F5F9; }
    .tafqeet { background: #F8FAFC; border: 1px dashed #94A3B8; padding: 8px 10px; border-radius: 8px; font-weight: 700; margin-top: 8px; }
    .hidden { display: none; }
    .print-sheet { border: 2px solid #0F172A; padding: 16px; background: #fff; }
    .sigs { display: flex; justify-content: space-between; margin-top: 26px; font-size: 13px; }
    @media print {
      header, nav, .no-print { display: none !important; }
      main { margin: 0; max-width: 100%; padding: 0; }
      .card { border: 0; padding: 0; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">نظام ريان برو — Rayan Pro ERP</div>
      <div class="sub">تخزين محلي (Offline) | منع إدخال أي حركة من الصور أو القوالب المرجعية</div>
    </div>
    <div class="no-print" style="display:flex; gap:6px; flex-wrap:wrap;">
      <button class="secondary" onclick="exportBackup()">نسخة احتياطية JSON</button>
      <label class="secondary" style="padding:9px 12px; border-radius:8px; cursor:pointer; margin:0;">
        استرجاع <input type="file" accept=".json" style="display:none" onchange="importBackup(event)" />
      </label>
    </div>
  </header>

  <nav class="no-print">
    <button class="sale" onclick="showTab('invoice')">فاتورة مبيعات/مشتريات</button>
    <button class="receipt" onclick="showTab('voucher')">سند قبض/صرف</button>
    <button class="journal" onclick="showTab('journal')">قيد يومي مركب</button>
    <button class="stock" onclick="showTab('items')">الأصناف (101 ماء كوثر)</button>
    <button onclick="showTab('statement')">كشف حساب</button>
    <button onclick="showTab('trial')">ميزان المراجعة</button>
    <button class="secondary" onclick="showTab('audit')">سجل الرقابة</button>
    <button class="secondary" onclick="window.print()">طباعة A4</button>
  </nav>

  <main>
    <!-- 1. الفواتير -->
    <section id="tab-invoice" class="card">
      <h3>فاتورة مبيعات / مشتريات (متوسط التكلفة المرجح)</h3>
      <div class="grid">
        <div><label>النوع</label><select id="invType"><option value="sale">مبيعات</option><option value="purchase">مشتريات</option></select></div>
        <div><label>الدفع</label><select id="invPay"><option value="cash">نقدي</option><option value="credit">آجل</option></select></div>
        <div><label>الصندوق</label><select id="invCash"></select></div>
        <div><label>الطرف (عميل/مورد)</label><select id="invParty"></select></div>
        <div><label>الخصم</label><input id="invDisc" type="number" value="0" step="0.01" /></div>
        <div><label>الفرع</label><input id="invBranch" value="تعز" /></div>
      </div>
      <div class="grid" style="margin-top:8px;">
        <div><label>الصنف</label><select id="invItem"></select></div>
        <div><label>الكمية</label><input id="invQty" type="number" value="1" step="0.01" /></div>
        <div><label>السعر</label><input id="invPrice" type="number" value="0" step="0.01" /></div>
        <div style="display:flex; align-items:end;"><button class="sale" style="width:100%" onclick="addCartItem()">إضافة للفاتورة</button></div>
      </div>
      <table>
        <thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>حذف</th></tr></thead>
        <tbody id="cartBody"></tbody>
      </table>
      <div class="tafqeet" id="invTafqeet">الصافي: 0.00</div>
      <div class="no-print" style="margin-top:10px;">
        <button class="sale" onclick="saveInvoice()">حفظ وترحيل الفاتورة</button>
      </div>
    </section>

    <!-- 2. السندات -->
    <section id="tab-voucher" class="card hidden">
      <h3>سند قبض / صرف</h3>
      <div class="grid">
        <div><label>النوع</label><select id="vType" onchange="updateTafqeetPreview()"><option value="payment">سند صرف</option><option value="receipt">سند قبض</option></select></div>
        <div><label>الطريقة</label><select id="vMethod"><option>نقدي</option><option>شيك</option><option>حوالة</option></select></div>
        <div><label>العملة</label><select id="vCurr" onchange="updateTafqeetPreview()"><option>ريال يمني</option><option>ريال سعودي</option><option>دولار أمريكي</option></select></div>
        <div><label>الصندوق</label><select id="vCash"></select></div>
        <div><label>الحساب المقابل</label><select id="vParty"></select></div>
        <div><label>المبلغ</label><input id="vAmt" type="number" step="0.01" oninput="updateTafqeetPreview()" /></div>
      </div>
      <div style="margin-top:8px;"><label>البيان</label><input id="vDesc" placeholder="شرح السند" /></div>
      <div class="tafqeet" id="vTafqeet">فقط صفر ريال لا غير.</div>
      <div class="no-print" style="margin-top:10px;">
        <button class="payment" onclick="saveVoucher()">حفظ وترحيل السند</button>
      </div>
    </section>

    <!-- 3. قيد يومي مركب -->
    <section id="tab-journal" class="card hidden">
      <h3>قيد يومي مركب (إجبار التوازن)</h3>
      <div class="grid">
        <div><label>الشرح</label><input id="jDesc" placeholder="بيان القيد" /></div>
        <div><label>الحساب</label><select id="jAcc"></select></div>
        <div><label>مدين</label><input id="jDebit" type="number" value="0" step="0.01" /></div>
        <div><label>دائن</label><input id="jCredit" type="number" value="0" step="0.01" /></div>
      </div>
      <button class="journal" style="margin-top:8px;" onclick="addJLine()">إضافة سطر</button>
      <table>
        <thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead>
        <tbody id="jBody"></tbody>
      </table>
      <div class="tafqeet" id="jSummary">مدين: 0 | دائن: 0</div>
      <button class="journal" style="margin-top:8px;" onclick="saveJournal()">حفظ وترحيل القيد</button>
    </section>

    <!-- 4. الأصناف -->
    <section id="tab-items" class="card hidden">
      <h3>الأصناف والمخزون</h3>
      <div class="grid">
        <div><label>الكود</label><input id="itCode" /></div>
        <div><label>الاسم</label><input id="itName" /></div>
        <div><label>الوحدة</label><input id="itUnit" value="كرتون" /></div>
        <div><label>سعر البيع</label><input id="itSale" type="number" value="0" step="0.01" /></div>
        <div><label>متوسط التكلفة</label><input id="itCost" type="number" value="0" step="0.01" /></div>
        <div><label>الرصيد</label><input id="itQty" type="number" value="0" step="0.01" /></div>
      </div>
      <button class="stock" style="margin-top:8px;" onclick="addItem()">إضافة صنف</button>
      <table>
        <thead><tr><th>الكود</th><th>الاسم</th><th>الوحدة</th><th>الرصيد</th><th>التكلفة</th><th>البيع</th></tr></thead>
        <tbody id="itemsBody"></tbody>
      </table>
    </section>

    <!-- 5. كشف حساب -->
    <section id="tab-statement" class="card hidden">
      <h3>كشف حساب تفصيلي + قيد عكسي</h3>
      <div class="grid">
        <div><label>الحساب</label><select id="stAcc" onchange="renderStatement()"></select></div>
        <div><label>من تاريخ</label><input id="stFrom" type="date" onchange="renderStatement()" /></div>
        <div><label>إلى تاريخ</label><input id="stTo" type="date" onchange="renderStatement()" /></div>
      </div>
      <div class="print-sheet" style="margin-top:10px;">
        <div id="stHeader"></div>
        <table>
          <thead><tr><th>التاريخ</th><th>القيد</th><th>النوع</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th><th class="no-print">عكس</th></tr></thead>
          <tbody id="stBody"></tbody>
        </table>
        <div class="tafqeet" id="stSummary"></div>
        <div class="sigs">
          <span>توقيع المستلم: ............</span>
          <span>توقيع الصندوق: ............</span>
          <span>توقيع المحاسب: ............</span>
        </div>
      </div>
    </section>

    <!-- 6. ميزان المراجعة -->
    <section id="tab-trial" class="card hidden">
      <h3>ميزان المراجعة وقائمة الدخل</h3>
      <table>
        <thead><tr><th>الحساب</th><th>الاسم</th><th>النوع</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead>
        <tbody id="trialBody"></tbody>
      </table>
      <div class="tafqeet" id="pnlSummary"></div>
    </section>

    <!-- 7. سجل الرقابة -->
    <section id="tab-audit" class="card hidden">
      <h3>سجل الرقابة (Audit Trail)</h3>
      <table>
        <thead><tr><th>الوقت</th><th>الإجراء</th><th>الكيان</th><th>التفاصيل</th></tr></thead>
        <tbody id="auditBody"></tbody>
      </table>
    </section>
  </main>

  <script>
    const DB_NAME = 'rayan_pro_db_v1';
    let db, state = { accounts: [], items: [], entries: [], audit: [] }, cart = [], jLines = [];

    function openDb() {
      return new Promise((res, rej) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = e => {
          const d = e.target.result;
          if (!d.objectStoreNames.contains('store')) d.createObjectStore('store', { keyPath: 'k' });
        };
        req.onsuccess = e => res(e.target.result);
        req.onerror = e => rej(e.target.error);
      });
    }
    function readStore(k) {
      return new Promise(res => {
        const tx = db.transaction('store', 'readonly').objectStore('store').get(k);
        tx.onsuccess = () => res(tx.result ? tx.result.v : null);
      });
    }
    function writeStore(k, v) {
      return new Promise(res => {
        const tx = db.transaction('store', 'readwrite').objectStore('store').put({ k, v });
        tx.oncomplete = () => res();
      });
    }

    function tafqeet(num, unit='ريال') {
      const n = Math.floor(Math.abs(Number(num) || 0));
      const ones = ['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
      const tens = ['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
      const huns = ['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانيةمائة','تسعمائة'];
      function under1000(x) {
        if (!x) return '';
        if (x < 20) return ones[x];
        if (x < 100) return ones[x%10] + (x%10 && Math.floor(x/10) ? ' و' : '') + tens[Math.floor(x/10)];
        return huns[Math.floor(x/100)] + (x%100 ? ' و' + under1000(x%100) : '');
      }
      if (!n) return `فقط صفر ${unit} لا غير.`;
      const parts = [];
      if (n >= 1000000) { const m = Math.floor(n/1000000); parts.push(m===1?'مليون':m===2?'مليونان':under1000(m)+' ملايين'); }
      const remM = n % 1000000;
      if (remM >= 1000) { const k = Math.floor(remM/1000); parts.push(k===1?'ألف':k===2?'ألفان':under1000(k)+' آلاف'); }
      const remK = remM % 1000;
      if (remK) parts.push(under1000(remK));
      return `فقط ${parts.join(' و')} ${unit} لا غير.`;
    }

    function showTab(name) {
      document.querySelectorAll('main section').forEach(s => s.classList.add('hidden'));
      document.getElementById('tab-' + name).classList.remove('hidden');
      if (name === 'statement') renderStatement();
      if (name === 'trial') renderTrial();
      if (name === 'audit') renderAudit();
    }

    async function seedIfEmpty() {
      const saved = await readStore('state');
      if (saved) { state = saved; return; }
      state = {
        accounts: [
          { code: '1101001', name: 'الصندوق الرئيسي', type: 'الأصول' },
          { code: '1103001', name: 'عملاء افتراضي', type: 'الأصول' },
          { code: '1105', name: 'المخزون', type: 'الأصول' },
          { code: '2101001', name: 'موردون افتراضي', type: 'الخصوم' },
          { code: '4101', name: 'تكلفة المبيعات', type: 'المصروفات' },
          { code: '5101', name: 'إيرادات المبيعات', type: 'الإيرادات' },
        ],
        items: [{ id: 1, code: '101', name: 'ماء كوثر', unit: 'كرتون', qty: 0, cost: 0, sale: 0 }],
        entries: [],
        audit: []
      };
      await writeStore('state', state);
    }

    function refreshSelectors() {
      const accOpts = state.accounts.map(a => `<option value="${a.code}">${a.code} - ${a.name}</option>`).join('');
      const cashOpts = state.accounts.filter(a => a.code.startsWith('1101')).map(a => `<option value="${a.code}">${a.code} - ${a.name}</option>`).join('');
      ['invCash','vCash'].forEach(id => document.getElementById(id).innerHTML = cashOpts);
      ['invParty','vParty','jAcc','stAcc'].forEach(id => document.getElementById(id).innerHTML = accOpts);
      document.getElementById('invItem').innerHTML = state.items.map(i => `<option value="${i.id}">${i.code} - ${i.name} (رصيد: ${i.qty})</option>`).join('');
      document.getElementById('itemsBody').innerHTML = state.items.map(i => `<tr><td>${i.code}</td><td>${i.name}</td><td>${i.unit}</td><td>${i.qty}</td><td>${i.cost}</td><td>${i.sale}</td></tr>`).join('');
    }

    function addCartItem() {
      const item = state.items.find(x => x.id === Number(document.getElementById('invItem').value));
      const qty = Number(document.getElementById('invQty').value) || 0;
      const price = Number(document.getElementById('invPrice').value) || 0;
      if (!item || qty <= 0) return;
      cart.push({ id: item.id, name: item.name, qty, price, cost: item.cost });
      renderCart();
    }
    function renderCart() {
      const disc = Number(document.getElementById('invDisc').value) || 0;
      let sub = 0;
      document.getElementById('cartBody').innerHTML = cart.map((c, i) => {
        const tot = c.qty * c.price; sub += tot;
        return `<tr><td>${c.name}</td><td>${c.qty}</td><td>${c.price}</td><td>${tot.toFixed(2)}</td><td><button class="secondary" onclick="cart.splice(${i},1);renderCart()">X</button></td></tr>`;
      }).join('');
      const net = Math.max(0, sub - disc);
      document.getElementById('invTafqeet').textContent = `الصافي: ${net.toFixed(2)} — ${tafqeet(net)}`;
    }

    async function saveInvoice() {
      if (!cart.length) return;
      const type = document.getElementById('invType').value;
      const pay = document.getElementById('invPay').value;
      const cash = document.getElementById('invCash').value;
      const party = document.getElementById('invParty').value;
      const disc = Number(document.getElementById('invDisc').value) || 0;
      const target = pay === 'cash' ? cash : party;
      const date = new Date().toISOString().slice(0,10);

      let sub = 0, totalCost = 0;
      for (const c of cart) {
        sub += c.qty * c.price;
        totalCost += c.qty * c.cost;
        const it = state.items.find(x => x.id === c.id);
        if (type === 'sale') {
          it.qty -= c.qty;
        } else {
          const newQty = it.qty + c.qty;
          it.cost = newQty > 0 ? ((it.qty * it.cost) + (c.qty * c.price)) / newQty : c.price;
          it.qty = newQty;
        }
      }
      const net = Math.max(0, sub - disc);
      const id = state.entries.length + 1;
      const lines = type === 'sale'
        ? [{ code: target, debit: net, credit: 0 }, { code: '5101', debit: 0, credit: net }, ...(totalCost>0?[{code:'4101',debit:totalCost,credit:0},{code:'1105',debit:0,credit:totalCost}]:[])]
        : [{ code: '1105', debit: net, credit: 0 }, { code: target, debit: 0, credit: net }];

      state.entries.push({ id, date, type, desc: `${type==='sale'?'فاتورة مبيعات':'فاتورة مشتريات'} (${pay}) - صافي ${net.toFixed(2)}`, lines, reversed: false });
      state.audit.unshift({ at: new Date().toISOString(), action: 'INVOICE', entity: type, details: `قيد #${id} صافي ${net.toFixed(2)}` });
      cart = [];
      await writeStore('state', state);
      refreshSelectors();
      renderCart();
      alert('تم الحفظ والترحيل #' + id);
    }

    function updateTafqeetPreview() {
      const amt = Number(document.getElementById('vAmt').value) || 0;
      const curr = document.getElementById('vCurr').value;
      const unit = curr.includes('دولار') ? 'دولار' : 'ريال';
      document.getElementById('vTafqeet').textContent = tafqeet(amt, unit);
    }

    async function saveVoucher() {
      const type = document.getElementById('vType').value;
      const cash = document.getElementById('vCash').value;
      const party = document.getElementById('vParty').value;
      const amt = Number(document.getElementById('vAmt').value) || 0;
      const desc = document.getElementById('vDesc').value || 'سند';
      if (amt <= 0 || cash === party) return alert('تحقق من المبلغ والحسابات');
      const id = state.entries.length + 1;
      const lines = type === 'receipt'
        ? [{ code: cash, debit: amt, credit: 0 }, { code: party, debit: 0, credit: amt }]
        : [{ code: party, debit: amt, credit: 0 }, { code: cash, debit: 0, credit: amt }];
      state.entries.push({ id, date: new Date().toISOString().slice(0,10), type, desc: `${type==='receipt'?'سند قبض':'سند صرف'} - ${desc}`, lines, reversed: false });
      state.audit.unshift({ at: new Date().toISOString(), action: 'VOUCHER', entity: type, details: `قيد #${id} مبلغ ${amt.toFixed(2)}` });
      await writeStore('state', state);
      alert('تم ترحيل السند #' + id);
    }

    function addJLine() {
      const code = document.getElementById('jAcc').value;
      const debit = Number(document.getElementById('jDebit').value) || 0;
      const credit = Number(document.getElementById('jCredit').value) || 0;
      if (!debit && !credit) return;
      jLines.push({ code, debit, credit });
      renderJ();
    }
    function renderJ() {
      document.getElementById('jBody').innerHTML = jLines.map(l => `<tr><td>${l.code}</td><td>${l.debit}</td><td>${l.credit}</td></tr>`).join('');
      const d = jLines.reduce((s,x)=>s+x.debit,0), c = jLines.reduce((s,x)=>s+x.credit,0);
      document.getElementById('jSummary').textContent = `مدين: ${d.toFixed(2)} | دائن: ${c.toFixed(2)} | ${Math.abs(d-c)<0.001 && d>0 ? 'متوازن' : 'غير متوازن'}`;
    }
    async function saveJournal() {
      const d = jLines.reduce((s,x)=>s+x.debit,0), c = jLines.reduce((s,x)=>s+x.credit,0);
      if (!(d > 0 && Math.abs(d - c) < 0.001)) return alert('القيد غير متوازن');
      const id = state.entries.length + 1;
      state.entries.push({ id, date: new Date().toISOString().slice(0,10), type: 'journal', desc: document.getElementById('jDesc').value || 'قيد يومي', lines: [...jLines], reversed: false });
      state.audit.unshift({ at: new Date().toISOString(), action: 'JOURNAL', entity: 'entries', details: `قيد #${id}` });
      jLines = [];
      await writeStore('state', state);
      renderJ();
      alert('تم ترحيل القيد #' + id);
    }

    async function addItem() {
      const code = document.getElementById('itCode').value.trim();
      const name = document.getElementById('itName').value.trim();
      if (!code || !name) return;
      state.items.push({
        id: Date.now(), code, name,
        unit: document.getElementById('itUnit').value || 'كرتون',
        sale: Number(document.getElementById('itSale').value) || 0,
        cost: Number(document.getElementById('itCost').value) || 0,
        qty: Number(document.getElementById('itQty').value) || 0,
      });
      await writeStore('state', state);
      refreshSelectors();
    }

    function renderStatement() {
      const code = document.getElementById('stAcc').value;
      const from = document.getElementById('stFrom').value || '0000-00-00';
      const to = document.getElementById('stTo').value || '9999-12-31';
      let open = 0, bal = 0, td = 0, tc = 0, html = '';
      for (const e of state.entries) {
        const lines = e.lines.filter(l => l.code === code);
        if (!lines.length) continue;
        const d = lines.reduce((s,x)=>s+x.debit,0), c = lines.reduce((s,x)=>s+x.credit,0);
        if (e.date < from) { open += (d - c); bal = open; continue; }
        if (e.date > to) continue;
        bal += (d - c); td += d; tc += c;
        const canRev = e.type !== 'reversal' && !e.reversed;
        html += `<tr><td>${e.date}</td><td>#${e.id}</td><td>${e.type}</td><td>${e.desc}</td><td>${d.toFixed(2)}</td><td>${c.toFixed(2)}</td><td>${bal.toFixed(2)}</td><td class="no-print">${canRev ? `<button class="payment" onclick="reverseEntry(${e.id})">عكس</button>` : '—'}</td></tr>`;
      }
      document.getElementById('stHeader').innerHTML = `<strong>الحساب:</strong> ${code} | <strong>رصيد سابق:</strong> ${open.toFixed(2)}`;
      document.getElementById('stBody').innerHTML = html;
      document.getElementById('stSummary').textContent = `مدين: ${td.toFixed(2)} | دائن: ${tc.toFixed(2)} | الرصيد النهائي: ${bal.toFixed(2)} — ${tafqeet(bal)}`;
    }

    async function reverseEntry(entryId) {
      const orig = state.entries.find(e => e.id === entryId);
      if (!orig || orig.reversed || orig.type === 'reversal') return;
      const revId = state.entries.length + 1;
      orig.reversed = true;
      state.entries.push({
        id: revId, date: new Date().toISOString().slice(0,10), type: 'reversal',
        desc: `قيد عكسي للقيد #${entryId}`,
        lines: orig.lines.map(l => ({ code: l.code, debit: l.credit, credit: l.debit })),
        reversed: true
      });
      state.audit.unshift({ at: new Date().toISOString(), action: 'REVERSE', entity: 'entries', details: `عكس #${entryId} بـ #${revId}` });
      await writeStore('state', state);
      renderStatement();
    }

    function renderTrial() {
      const map = {};
      state.accounts.forEach(a => map[a.code] = { ...a, d: 0, c: 0 });
      state.entries.forEach(e => e.lines.forEach(l => { if (map[l.code]) { map[l.code].d += l.debit; map[l.code].c += l.credit; } }));
      let rev = 0, exp = 0, html = '';
      for (const a of Object.values(map)) {
        if (a.type === 'الإيرادات') rev += (a.c - a.d);
        if (a.type === 'المصروفات') exp += (a.d - a.c);
        html += `<tr><td>${a.code}</td><td>${a.name}</td><td>${a.type}</td><td>${a.d.toFixed(2)}</td><td>${a.c.toFixed(2)}</td><td>${(a.d-a.c).toFixed(2)}</td></tr>`;
      }
      document.getElementById('trialBody').innerHTML = html;
      document.getElementById('pnlSummary').textContent = `الإيرادات: ${rev.toFixed(2)} | المصروفات: ${exp.toFixed(2)} | الصافي: ${(rev - exp).toFixed(2)}`;
    }

    function renderAudit() {
      document.getElementById('auditBody').innerHTML = state.audit.map(a => `<tr><td>${a.at}</td><td>${a.action}</td><td>${a.entity}</td><td>${a.details}</td></tr>`).join('');
    }

    function exportBackup() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `rayan_pro_backup_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
    }
    async function importBackup(ev) {
      const file = ev.target.files[0];
      if (!file) return;
      state = JSON.parse(await file.text());
      await writeStore('state', state);
      refreshSelectors();
      alert('تم استرجاع النسخة الاحتياطية');
    }

    (async () => {
      db = await openDb();
      await seedIfEmpty();
      const now = new Date();
      document.getElementById('stTo').value = now.toISOString().slice(0,10);
      document.getElementById('stFrom').value = new Date(now - 30*864e5).toISOString().slice(0,10);
      refreshSelectors();
      renderCart();
      updateTafqeetPreview();
    })();
  </script>
</body>
</html>
'use strict';
/* Rayan Pro ERP — واجهة الاستخدام (RTL) */
let SCREEN='home';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>(+n||0).toLocaleString('ar-EG',{minimumFractionDigits:2,maximumFractionDigits:2});
const COL={sales:'#10B981',recp:'#0284C7',pay:'#E11D48',pur:'#F59E0B',jr:'#6366F1',wh:'#475569'};

const NAV=[
 ['home','🏠','الرئيسية'],['invoices','🧾','الفواتير'],['vouchers','💵','السندات'],
 ['journal','📚','القيود'],['items','📦','المخازن'],['reports','📊','التقارير'],
 ['more','⚙️','المزيد']
];
function renderNav(){
  $('#nav').innerHTML=NAV.map(([k,i,t])=>`<button class="${SCREEN===k?'on':''}" onclick="go('${k}')"><span class="ic">${i}</span>${t}</button>`).join('');
}
function go(s){SCREEN=s;render();}
function render(){
  renderNav();
  const m={home:scrHome,invoices:scrInvoices,vouchers:scrVouchers,journal:scrJournal,
    items:scrItems,reports:scrReports,more:scrMore};
  (m[SCREEN]||scrHome)().then(h=>{$('#screen').innerHTML=h;});
}

/* ===== الرئيسية ===== */
async function scrHome(){
  const es=await RP.all('entries');
  const ni=await RP.netIncome();
  const items=await RP.all('items');
  const stockVal=items.reduce((a,i)=>a+(i.qty*i.cost),0);
  const kpi=(v,l,c)=>`<div class="kpi" style="border-top-color:${c}"><div class="v">${v}</div><div class="l">${l}</div></div>`;
  return `<div class="kpis">
    ${kpi(es.length,'عدد القيود المرحلة',COL.jr)}${kpi(money(ni),'صافي الربح',COL.sales)}
    ${kpi(money(stockVal),'قيمة المخزون',COL.wh)}${kpi(items.length,'عدد الأصناف','#0D253F')}</div>
  <div class="tiles">
   <div class="tile" style="background:${COL.sales}" onclick="go('invoices');setTimeout(()=>newInvoice('sales'),400)"><span class="ic">🛒</span>فاتورة مبيعات</div>
   <div class="tile" style="background:${COL.pur}" onclick="go('invoices');setTimeout(()=>newInvoice('purchase'),400)"><span class="ic">📥</span>فاتورة مشتريات</div>
   <div class="tile" style="background:${COL.recp}" onclick="go('vouchers');setTimeout(()=>newVoucher('receipt'),400)"><span class="ic">⬅️</span>سند قبض</div>
   <div class="tile" style="background:${COL.pay}" onclick="go('vouchers');setTimeout(()=>newVoucher('payment'),400)"><span class="ic">➡️</span>سند صرف</div>
   <div class="tile" style="background:${COL.jr}" onclick="go('journal')"><span class="ic">📚</span>القيد اليومي</div>
   <div class="tile" style="background:${COL.wh}" onclick="go('items')"><span class="ic">📦</span>المخازن والأصناف</div>
  </div>
  <div class="card"><h3>آخر الحركات</h3>${
   es.slice(-5).reverse().map(e=>`<div style="padding:5px 0;border-bottom:1px solid #eee;font-size:13px">قيد #${e.no} — ${esc(e.desc)}</div>`).join('')||'لا توجد حركات بعد'}</div>`;
}

/* ===== الفواتير ===== */
let curInv=null;
async function scrInvoices(){
  const invs=(await RP.all('invoices')).reverse();
  const partners=await RP.all('partners');
  const pn=id=>{const p=partners.find(x=>x.id==id);return p?p.name:'—';};
  return `<div class="card"><h3>الفواتير والمردودات <button class="btn sm" style="background:${COL.sales}" onclick="newInvoice('sales')">+ مبيعات</button>
   <button class="btn sm" style="background:${COL.pur}" onclick="newInvoice('purchase')">+ مشتريات</button>
   <button class="btn sm" style="background:${COL.pay}" onclick="newInvoice('sales_return')">+ مردود مبيعات</button>
   <button class="btn sm" style="background:${COL.wh}" onclick="newInvoice('purchase_return')">+ مردود مشتريات</button></h3>
   ${curInv?invForm():''}
   <table><tr><th>#</th><th>النوع</th><th>الطرف</th><th>الإجمالي</th><th>الدفع</th><th></th></tr>
   ${invs.map(v=>`<tr><td>${v.no}</td><td>${RP.INV_TYPES[v.type]}</td><td>${esc(pn(v.partnerId))}</td>
    <td class="num">${money(v.total)}</td><td>${v.payType==='cash'?'نقدي':v.payType==='check'?'شيك':'آجل'}</td>
    <td><button class="btn sm" style="background:#0D253F" onclick="printInv(${v.id})">🖨 طباعة</button></td></tr>`).join('')||'<tr><td colspan="6">لا توجد فواتير</td></tr>'}</table></div>`;
}
async function newInvoice(type){
  curInv={type,date:new Date().toISOString().slice(0,10),partnerId:'',payType:'cash',taxRate:RP.settings.tax||14,discount:0,lines:[]};
  render();setTimeout(()=>{const f=$('#invForm');if(f)f.scrollIntoView({behavior:'smooth'});},500);
}
async function invForm(){
  const items=await RP.all('items'), partners=(await RP.all('partners')).filter(p=>(p.type==='customer'&&(curInv.type==='sales'||curInv.type==='sales_return'))||(p.type==='supplier'&&(curInv.type==='purchase'||curInv.type==='purchase_return')));
  return `<form id="invForm" onsubmit="saveInvoice(event)">
   <label>التاريخ</label><input type="date" value="${curInv.date}" onchange="curInv.date=this.value">
   <label>${curInv.type==='sales'||curInv.type==='sales_return'?'العميل':'المورد'}</label>
   <select required onchange="curInv.partnerId=this.value"><option value="">— اختر —</option>
    ${partners.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
   <label>طريقة الدفع</label><select onchange="curInv.payType=this.value">
    <option value="cash">نقدي</option><option value="credit">آجل</option><option value="check">شيك</option></select>
   <div class="row"><div><label>الخصم</label><input type="number" step="0.01" min="0" value="0" onchange="curInv.discount=+this.value"></div>
   <div><label>الضريبة %</label><input type="number" step="0.01" min="0" value="${curInv.taxRate}" onchange="curInv.taxRate=+this.value"></div></div>
   <label>الأصناف</label>
   <table id="invLines"><tr><th>الصنف</th><th>الوحدة</th><th>الكمية</th><th>السعر</th></tr></table>
   <button type="button" class="btn sm" style="background:#64748b" onclick="addInvLine()">+ إضافة صنف</button>
   <button class="btn" style="background:${COL.sales}">حفظ وترحيل الفاتورة</button></form>`;
}
async function addInvLine(){
  const items=await RP.all('items');
  const tr=document.createElement('tr');
  tr.innerHTML=`<td><select class="il-item" onchange="ilItem(this)">${items.map(i=>`<option value="${i.id}" data-price="${i.price}" data-cost="${i.cost}">${esc(i.code)} — ${esc(i.name)}</option>`).join('')}</select></td>
   <td><select class="il-unit"></select></td>
   <td><input type="number" class="il-qty" min="0.01" step="0.01" value="1" style="width:70px"></td>
   <td><input type="number" class="il-price" min="0" step="0.01" value="0" style="width:90px"></td>`;
  $('#invLines').appendChild(tr); ilItem(tr.querySelector('.il-item'));
}
async function ilItem(sel){
  const it=await RP.get('items',sel.value); const u=sel.closest('tr').querySelector('.il-unit');
  u.innerHTML=(it?it.units:[]).map(x=>`<option value="${x.factor}">${x.name}</option>`).join('');
  const price=sel.closest('tr').querySelector('.il-price');
  price.value=(curInv.type==='purchase'||curInv.type==='sales_return')?(it?it.cost:0):(it?it.price:0);
}
async function saveInvoice(ev){
  ev.preventDefault();
  try{
    const rows=[...document.querySelectorAll('#invLines tr')].slice(1);
    if(!rows.length) throw new Error('أضف صنفاً واحداً على الأقل');
    const items=await RP.all('items');
    const lines=[];
    for(const r of rows){
      const itemId=r.querySelector('.il-item').value;
      const it=items.find(x=>x.id==itemId);
      const factor=+r.querySelector('.il-unit').value||1;
      const qty=+r.querySelector('.il-qty').value, price=+r.querySelector('.il-price').value;
      lines.push({itemId,itemCode:it.code,itemName:it.name,factor,qty,baseQty:qty*factor,price,cost:it.cost});
    }
    const subtotal=lines.reduce((a,l)=>a+l.qty*l.price,0);
    const inv={id:null,no:await RP.nextNo('invoices'),type:curInv.type,date:curInv.date,
      partnerId:curInv.partnerId,partnerName:(await RP.get('partners',curInv.partnerId)).name,
      payType:curInv.payType,taxRate:curInv.taxRate,discount:curInv.discount,subtotal,lines,status:'posted'};
    inv.total=+(subtotal-inv.discount).toFixed(2);
    inv.id=await RP.add('invoices',inv);
    const res=await RP.postInvoice(inv);          /* القيد المزدوج التوازن */
    await RP.stockForInvoice(inv);                 /* المخزون + التكلفة المرجّحة */
    if(inv.payType==='check'){ await RP.add('checks',{id:null,no:await RP.nextNo('checks'),
      ref:'invoice:'+inv.id,amount:res.total,status:'تحت التحصيل',date:inv.date}); }
    curInv=null;
    alert('تم ترحيل الفاتورة رقم '+inv.no+' والقيد رقم '+res.entry.no);
    render();
  }catch(e){alert('تعذّر الحفظ: '+e.message);}
}
async function printInv(id){
  const inv=await RP.get('invoices',id);
  const kind=inv.type==='sales'?'فاتورة مبيعات':inv.type==='purchase'?'فاتورة مشتريات':
             inv.type==='sales_return'?'إذن مردود مبيعات':'إذن مردود مشتريات';
  const net=inv.subtotal-inv.discount, tax=+(net*inv.taxRate/100).toFixed(2);
  const w=window.open('','_blank');
  w.document.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>${kind} ${inv.no}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo&display=swap" rel="stylesheet">
  <style>body{font-family:Cairo,Tahoma;padding:20px;color:#111}
   h2{color:#0D253F;margin:0}table{width:100%;border-collapse:collapse;margin-top:12px}
   th,td{border:1px solid #999;padding:6px;font-size:13px;text-align:right}
   .t{margin-top:10px;font-weight:700}@media print{@page{size:A4;margin:12mm}}
   @media print{body.thermal{@page{size:80mm auto;margin:3mm}}body.thermal{width:74mm;font-size:11px}}</style></head><body>
  <h2>${esc(RP.settings.company)}</h2><div>${kind} رقم ${inv.no} — ${inv.date}</div>
  <div>الطرف: ${esc(inv.partnerName)} — الدفع: ${inv.payType==='cash'?'نقدي':inv.payType==='check'?'شيك':'آجل'}</div>
  <table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>
  ${inv.lines.map(l=>`<tr><td>${esc(l.itemCode)} — ${esc(l.itemName)}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(l.qty*l.price)}</td></tr>`).join('')}</table>
  <p class="t">الإجمالي قبل الخصم: ${money(inv.subtotal)}<br>الخصم: ${money(inv.discount)}<br>الضريبة (${inv.taxRate}%): ${money(tax)}<br>
  <span style="font-size:16px">الصافي المستحق: ${money(inv.total)} ${esc(RP.settings.currency)}</span></p>
  <p style="border:1px dashed #999;padding:8px;font-size:13px">${RP.tafqeet(inv.total)}</p>
  <table style="margin-top:30px"><tr><th>المستلم</th><th>الصندوق / أمين المخزن</th><th>المحاسب</th></tr>
  <tr><td style="height:45px"></td><td></td><td></td></tr></table>
  <div style="margin-top:8px;font-size:11px;color:#555">طباعة بواسطة ${esc(RP.settings.user)} — ${new Date().toLocaleString('ar-EG')}</div>
  <button onclick="document.body.classList.toggle('thermal');print()">🖨 A4 / حراري 80mm</button>
  <script>setTimeout(()=>print(),600)</script></body></html>`);
  w.document.close();
}

/* ===== السندات وحافظة الشيكات ===== */
async function scrVouchers(){
  const vs=(await RP.all('vouchers')).reverse();
  const cs=(await RP.all('checks')).reverse();
  const partners=await RP.all('partners');
  return `<div class="card"><h3>سندات القبض والصرف
    <button class="btn sm" style="background:${COL.recp}" onclick="newVoucher('receipt')">+ قبض</button>
    <button class="btn sm" style="background:${COL.pay}" onclick="newVoucher('payment')">+ صرف</button></h3>
   ${curV?voucherForm():''}
   <table><tr><th>#</th><th>النوع</th><th>الحساب</th><th>المبلغ</th><th>البيان</th><th></th></tr>
   ${vs.map(v=>`<tr><td>${v.no}</td><td style="color:${v.type==='receipt'?COL.recp:COL.pay};font-weight:700">${v.type==='receipt'?'قبض':'صرف'}</td>
    <td>${esc((partners.find(p=>p.id==v.partnerId)||{name:v.cashAcc}).name)}</td><td class="num">${money(v.amount)}</td><td>${esc(v.desc||'')}</td>
    <td><button class="btn sm" style="background:#0D253F" onclick="printVoucher(${v.id})">🖨</button></td></tr>`).join('')||'<tr><td colspan="6">لا توجد سندات</td></tr>'}</table></div>
  <div class="card"><h3>حافظة الشيكات</h3>
   <table><tr><th>#</th><th>المرجع</th><th>المبلغ</th><th>الحالة</th><th>تحديث</th></tr>
   ${cs.map(c=>`<tr><td>${c.no}</td><td>${esc(c.ref)}</td><td class="num">${money(c.amount)}</td>
    <td><span class="chip" style="background:${c.status==='محصّل'?COL.sales:c.status==='مرتجع'?COL.pay:'#94a3b8'}">${c.status}</span></td>
    <td><select onchange="setCheck(${c.id},this.value)">
     ${['تحت التحصيل','محصّل','مرتجع'].map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')||'<tr><td colspan="5">لا توجد شيكات</td></tr>'}</table></div>`;
}
let curV=null;
async function newVoucher(type){curV={type,date:new Date().toISOString().slice(0,10),partnerId:'',amount:0,desc:''};render();
  setTimeout(()=>{const f=$('#vForm');if(f)f.scrollIntoView({behavior:'smooth'});},500);}
async function voucherForm(){
  const partners=await RP.all('partners');
  const t=curV.type==='receipt'?'عملاء (قبض منهم)':'موردون / مصروفات (صرف لهم)';
  const list=curV.type==='receipt'?partners.filter(p=>p.type==='customer')
    :partners.filter(p=>p.type==='supplier'||p.type==='employee');
  return `<form id="vForm" onsubmit="saveVoucher(event)">
   <label>التاريخ</label><input type="date" value="${curV.date}" onchange="curV.date=this.value">
   <label>الحساب — ${t}</label><select required onchange="curV.partnerId=this.value"><option value="">— اختر —</option>
    ${list.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
   <label>المبلغ</label><input type="number" step="0.01" min="0.01" required onchange="curV.amount=+this.value">
   <label>البيان</label><input onchange="curV.desc=this.value">
   <button class="btn" style="background:${curV.type==='receipt'?COL.recp:COL.pay}">حفظ وترحيل السند</button></form>`;
}
async function saveVoucher(ev){
  ev.preventDefault();
  try{
    const p=await RP.get('partners',curV.partnerId);
    const v={id:null,no:await RP.nextNo('vouchers'),type:curV.type,date:curV.date,
      partnerId:p.id,partnerAcc:p.accId,cashAcc:'11',amount:curV.amount,desc:curV.desc};
    v.id=await RP.add('vouchers',v);
    const e=await RP.postVoucher(v);
    curV=null; alert('تم ترحيل السند رقم '+v.no+' والقيد رقم '+e.no); render();
  }catch(e){alert('تعذّر الحفظ: '+e.message);}
}
async function setCheck(id,status){
  const c=await RP.get('checks',id); c.status=status; await RP.put('checks',c);
  await RP.audit('check_status',id,'تحديث حالة الشيك إلى: '+status);
  if(status==='محصّل'){ await RP.journal('تحصيل شيك — مرجع '+c.ref,
    [{accId:'12',debit:c.amount,credit:0},{accId:'15',debit:0,credit:c.amount}],'check:'+id); }
  render();
}
async function printVoucher(id){
  const v=await RP.get('vouchers',id);
  const w=window.open('','_blank');
  w.document.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>سند ${v.no}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo&display=swap" rel="stylesheet">
  <style>body{font-family:Cairo,Tahoma;padding:20px}h2{color:#0D253F}table{width:100%;border-collapse:collapse;margin-top:10px}
  th,td{border:1px solid #999;padding:8px;text-align:right;font-size:13px}</style></head><body>
  <h2>${esc(RP.settings.company)}</h2><div>${v.type==='receipt'?'سند قبض':'سند صرف'} رقم ${v.no} — ${v.date}</div>
  <table><tr><th>الحساب</th><th>المبلغ</th><th>البيان</th></tr>
  <tr><td>${esc(v.partnerAcc)}</td><td>${money(v.amount)}</td><td>${esc(v.desc||'')}</td></tr></table>
  <p style="border:1px dashed #999;padding:8px">${RP.tafqeet(v.amount)}</p>
  <table><tr><th>المستلم</th><th>الصندوق</th><th>المحاسب</th></tr><tr><td style="height:45px"></td><td></td><td></td></tr></table>
  <div style="font-size:11px;color:#555">طباعة بواسطة ${esc(RP.settings.user)} — ${new Date().toLocaleString('ar-EG')}</div>
  <script>setTimeout(()=>print(),600)</script></body></html>`);
  w.document.close();
}

/* ===== القيود والعكس ===== */
async function scrJournal(){
  const es=(await RP.all('entries')).reverse();
  const accs=await RP.all('accounts');
  const an=id=>{const a=accs.find(x=>x.id===id);return a?a.code+' — '+a.name:id;};
  return `<div class="card"><h3>القيود اليومية
   <button class="btn sm" style="background:${COL.jr}" onclick="newJE()">+ قيد يدوي</button></h3>
   ${curJE?jeForm():''}
   ${es.map(e=>`<div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:8px">
    <b>قيد #${e.no}</b> — ${e.date} <span style="color:#64748b;font-size:12px">${esc(e.desc)}</span>
    ${e.reverses?'<span class="chip" style="background:'+COL.pay+'">عكسي</span>':''}
    <table><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr>
    ${e.lines.map(l=>`<tr><td>${esc(an(l.accId))}</td><td class="num">${l.debit?money(l.debit):''}</td><td class="num">${l.credit?money(l.credit):''}</td></tr>`).join('')}</table>
    ${!e.reverses?`<button class="btn sm" style="background:${COL.pay};margin-top:6px" onclick="doReverse(${e.id})">↩️ قيد عكسي</button>`:''}</div>`).join('')||'لا توجد قيود'}</div>`;
}
let curJE=null;
async function newJE(){curJE={desc:'',lines:[{accId:'',debit:0,credit:0},{accId:'',debit:0,credit:0}]};render();}
async function jeForm(){
  const accs=(await RP.all('accounts')).filter(a=>!a.group);
  const row=l=>`<tr><td><select onchange="curJE.lines[${curJE.lines.indexOf(l)}].accId=this.value">
    <option value="">—</option>${accs.map(a=>`<option value="${a.id}">${a.code} — ${esc(a.name)}</option>`).join('')}</select></td>
   <td><input type="number" step="0.01" min="0" value="${l.debit||''}" onchange="curJE.lines[${curJE.lines.indexOf(l)}].debit=+this.value"></td>
   <td><input type="number" step="0.01" min="0" value="${l.credit||''}" onchange="curJE.lines[${curJE.lines.indexOf(l)}].credit=+this.value"></td></tr>`;
  return `<form onsubmit="saveJE(event)"><label>البيان</label><input required onchange="curJE.desc=this.value">
   <table><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr>${curJE.lines.map(row).join('')}</table>
   <button type="button" class="btn sm" style="background:#64748b" onclick="curJE.lines.push({accId:'',debit:0,credit:0});render()">+ سطر</button>
   <button class="btn" style="background:${COL.jr}">ترحيل القيد</button></form>`;
}
async function saveJE(ev){ev.preventDefault();
  try{const e=await RP.journal(curJE.desc,curJE.lines.filter(l=>l.accId));curJE=null;alert('تم ترحيل القيد رقم '+e.no);render();}
  catch(e){alert(e.message);}}
async function doReverse(id){
  const reason=prompt('سبب القيد العكسي:'); if(reason===null)return;
  try{const r=await RP.reverseEntry(id,reason);alert('تم إنشاء القيد العكسي رقم '+r.no);}catch(e){alert(e.message);}
  render();
}

/* ===== المخازن والأصناف والعملاء ===== */
async function scrItems(){
  const items=await RP.all('items');
  const partners=await RP.all('partners');
  const rows=[];
  for(const p of partners){const t=await RP.accTotals(p.accId);
    rows.push(`<tr><td>${esc(p.name)}</td><td>${p.type==='customer'?'عميل':p.type==='supplier'?'مورد':'موظف'}</td><td>${esc(p.phone||'')}</td><td class="num ${t.bal>=0?'pos':'neg'}">${money(t.bal)}</td></tr>`);}
  return `<div class="card"><h3>الأصناف والمخازن
   <button class="btn sm" style="background:${COL.wh}" onclick="newItem()">+ صنف جديد</button>
   <button class="btn sm" style="background:#0D253F" onclick="newPartner()">+ عميل/مورد</button></h3>
   <table><tr><th>الكود</th><th>الصنف</th><th>الوحدات</th><th>الكمية</th><th>التكلفة</th><th>سعر البيع</th><th>القيمة</th></tr>
   ${items.map(i=>`<tr><td>${esc(i.code)}</td><td>${esc(i.name)}${i.opening?' <span class="chip" style="background:#94a3b8">افتتاحي — رصيد 0</span>':''}</td>
    <td style="font-size:11px">${i.units.map(u=>u.name+'(×'+u.factor+')').join('، ')}</td>
    <td class="num">${i.qty}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.price)}</td><td class="num">${money(i.qty*i.cost)}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>العملاء والموردون والموظفون (أرصدة حقيقية من القيود)</h3>
   <table><tr><th>الاسم</th><th>النوع</th><th>الهاتف</th><th>الرصيد</th></tr>
   ${rows.join('')||'<tr><td colspan="4">لا يوجد — أضف عملاء وموردين وسيتم ربطهم تلقائياً بالدليل الشجري</td></tr>'}</table></div>`;
}
async function newItem(){
  const code=prompt('كود الصنف:'); if(!code)return;
  const name=prompt('اسم الصنف:'); if(!name)return;
  const units=[{name:'وحدة',factor:1}];
  const un=prompt('وحدات إضافية مفصولة بفاصلة بالصيغة اسم=معامل (مثال: زجاجة=12) — اتركه فارغاً للتخطي:');
  if(un) un.split('،').concat(un.split(',')).forEach(s=>{const [n,f]=s.split('=');if(n&&f&&!units.find(x=>x.name===n.trim()))units.push({name:n.trim(),factor:+f||1});});
  const cost=+prompt('التكلفة الافتتاحية (اتركها 0 للحفاظ على رصيد 0):')||0;
  const price=+prompt('سعر البيع:')||0;
  await RP.put('items',{id:code,code,name,units,cost,price,qty:0,opening:true});
  await RP.audit('item_add',code,'إضافة صنف جديد برصيد 0');
  render();
}
async function newPartner(){
  const name=prompt('الاسم:'); if(!name)return;
  const type=prompt('النوع: customer / supplier / employee:','customer'); if(!type)return;
  const phone=prompt('الهاتف (اختياري):')||'';
  const link=type==='customer'?'13':type==='supplier'?'21':'53';
  const acc=await RP.childAcc(link,name);   /* ربط تلقائي بالدليل الشجري */
  await RP.add('partners',{id:null,name,type,phone,accId:acc.id});
  await RP.audit('partner_add',name,'ربط تلقائي بالحساب '+acc.code);
  render();
}

/* ===== التقارير ===== */
async function scrReports(){
  const rows=await RP.trialBalance();
  const td=rows.reduce((a,r)=>a+r.d,0), tc=rows.reduce((a,r)=>a+r.c,0);
  const ni=await RP.netIncome();
  const assets=rows.filter(r=>r.acc.type==='asset').reduce((a,r)=>a+r.bal,0);
  const liab=rows.filter(r=>r.acc.type==='liability').reduce((a,r)=>a-r.bal,0);
  const eq=rows.filter(r=>r.acc.type==='equity').reduce((a,r)=>a-r.bal,0);
  return `<div class="card"><h3>ميزان المراجعة</h3>
   <table><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr>
   ${rows.map(r=>`<tr><td>${r.acc.code} — ${esc(r.acc.name)}</td><td class="num">${money(r.d)}</td><td class="num">${money(r.c)}</td>
    <td class="num ${r.bal>=0?'pos':'neg'}">${money(r.bal)}</td></tr>`).join('')}
   <tr style="background:#f1f5f9;font-weight:700"><td>الإجمالي</td><td class="num">${money(td)}</td><td class="num">${money(tc)}</td><td></td></tr></table>
   ${Math.abs(td-tc)<=0.001?'<div class="ok">✅ الميزان متوازن</div>':'<div class="warn">⚠️ خلل في التوازن</div>'}</div>
  <div class="card"><h3>قائمة الدخل</h3>
   <table>${rows.filter(r=>r.acc.type==='revenue').map(r=>`<tr><td>${esc(r.acc.name)}</td><td class="num pos">${money(-r.bal)}</td></tr>`).join('')}
   ${rows.filter(r=>r.acc.type==='expense').map(r=>`<tr><td>${esc(r.acc.name)}</td><td class="num neg">(${money(r.bal)})</td></tr>`).join('')}
   <tr style="font-weight:700;background:#f1f5f9"><td>صافي الربح / (الخسارة)</td><td class="num ${ni>=0?'pos':'neg'}">${money(ni)}</td></tr></table></div>
  <div class="card"><h3>الميزانية العمومية</h3>
   <table><tr><td>إجمالي الأصول</td><td class="num">${money(assets)}</td></tr>
   <tr><td>إجمالي الخصوم</td><td class="num">${money(liab)}</td></tr>
   <tr><td>حقوق الملكية (شاملة نتيجة الفترة)</td><td class="num">${money(eq+ni)}</td></tr>
   <tr style="font-weight:700"><td>الخصوم + حقوق الملكية</td><td class="num">${money(liab+eq+ni)}</td></tr></table></div>
  <div class="card"><h3>الإقفال</h3>
   <button class="btn" style="background:${COL.jr}" onclick="doClose('month')">إقفال شهري</button>
   <button class="btn" style="background:#0D253F" onclick="doClose('year')">إقفال سنوي وترحيل الأرصدة</button></div>`;
}
async function doClose(kind){
  if(!confirm(kind==='month'?'تنفيذ الإقفال الشهري؟':'تنفيذ الإقفال السنوي وترحيل الأرصدة للسنة الجديدة؟'))return;
  try{const r=kind==='month'?await RP.closeMonth():await RP.closeYear();
    alert('تم الإقفال — صافي النتيجة: '+money(r.netIncome));}catch(e){alert(e.message);}
  render();
}

/* ===== المزيد: الإعدادات، النسخ الاحتياطي، سجل التدقيق ===== */
async function scrMore(){
  const logs=(await RP.all('audit')).reverse().slice(0,30);
  return `<div class="card"><h3>بيانات المؤسسة والمستخدم</h3>
   <label>اسم المؤسسة</label><input value="${esc(RP.settings.company)}" onchange="RP.saveSettings({company:this.value})">
   <label>المستخدم (يظهر في الطباعة وaudit_logs)</label><input value="${esc(RP.settings.user)}" onchange="RP.saveSettings({user:this.value})">
   <label>العملة / الجزء</label><div class="row"><input value="${esc(RP.settings.currency)}" onchange="RP.saveSettings({currency:this.value})">
   <input value="${esc(RP.settings.sub)}" onchange="RP.saveSettings({sub:this.value})"></div>
   <label>نسبة الضريبة الافتراضية %</label><input type="number" value="${RP.settings.tax}" onchange="RP.saveSettings({tax:+this.value})"></div>
  <div class="card"><h3>النسخ الاحتياطي والاسترجاع</h3>
   <button class="btn" style="background:${COL.sales}" onclick="backup()">⬇️ تصدير نسخة احتياطية (ملف JSON)</button>
   <label>استيراد نسخة احتياطية</label><input type="file" accept=".json" onchange="restore(this)">
   <div style="font-size:12px;color:#64748b;margin-top:6px">التصدير يشمل: الدليل، الأصناف، القيود، الفواتير، السندات، الشيكات، وسجل التدقيق.</div></div>
  <div class="card"><h3>سجل التدقيق (audit_logs)</h3>
   <table><tr><th>الوقت</th><th>المستخدم</th><th>الإجراء</th><th>التفاصيل</th></tr>
   ${logs.map(l=>`<tr><td style="font-size:11px">${new Date(l.ts).toLocaleString('ar-EG')}</td><td>${esc(l.user)}</td>
    <td>${esc(l.action)}</td><td style="font-size:12px">${esc(l.details)}</td></tr>`).join('')||'<tr><td colspan="4">فارغ</td></tr>'}</table></div>
  <div class="card"><h3>الدليل المحاسبي الشجري</h3>
   <table><tr><th>الكود</th><th>الحساب</th><th>النوع</th></tr>
   ${(await RP.all('accounts')).map(a=>`<tr><td>${a.code}</td><td>${'&nbsp;'.repeat((a.code.split('-').length-1)*8)}${esc(a.name)}</td><td>${a.group?'مجموعة':({asset:'أصول',liability:'خصوم',equity:'حقوق ملكية',revenue:'إيرادات',expense:'مصروفات'}[a.type])}</td></tr>`).join('')}</table></div>`;
}
async function backup(){
  const data={};
  for(const s of RP.stores) data[s]=await RP.all(s);
  data._exported=new Date().toISOString();
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='rayan-pro-backup-'+new Date().toISOString().slice(0,10)+'.json';
  a.click();
  await RP.audit('backup','db','تصدير نسخة احتياطية كاملة');
}
async function restore(input){
  const f=input.files[0]; if(!f)return;
  if(!confirm('استيراد النسخة سيستبدل جميع البيانات الحالية. متابعة؟'))return;
  const data=JSON.parse(await f.text());
  for(const s of RP.stores){ if(data[s]){ await RP.clear(s); for(const o of data[s]) await RP.put(s,o);} }
  await RP.loadSettings(); await RP.audit('restore','db','استيراد نسخة احتياطية من '+f.name);
  alert('تم الاسترجاع بنجاح'); render();
}