'use strict';
/* Rayan Pro ERP — طبقة قاعدة البيانات (IndexedDB) — تعمل 100% بدون إنترنت */
const RP = window.RP = {};
RP.DB_NAME='rayan_pro'; RP.DB_VER=1; RP.db=null;
RP.stores=['settings','accounts','partners','items','entries','audit','invoices','vouchers','checks','fiscal'];

RP.open=()=>new Promise((res,rej)=>{
  const rq=indexedDB.open(RP.DB_NAME,RP.DB_VER);
  rq.onupgradeneeded=e=>{
    const db=e.target.result;
    RP.stores.forEach(s=>{ if(!db.objectStoreNames.contains(s)) db.createObjectStore(s,{keyPath:'id',autoIncrement:true}); });
  };
  rq.onsuccess=e=>{RP.db=e.target.result;res(RP.db);};
  rq.onerror=e=>rej(e.target.error);
});
RP.tx=(s,m)=>RP.db.transaction(s,m||'readonly').objectStore(s);
RP.all=s=>new Promise((res,rej)=>{const r=RP.tx(s).getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error);});
RP.get=(s,id)=>new Promise((res,rej)=>{const r=RP.tx(s).get(id);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
RP.put=(s,o)=>new Promise((res,rej)=>{const r=RP.tx(s,'readwrite').put(o);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
RP.add=(s,o)=>new Promise((res,rej)=>{const r=RP.tx(s,'readwrite').add(o);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
RP.del=(s,id)=>new Promise((res,rej)=>{const r=RP.tx(s,'readwrite').delete(id);r.onsuccess=()=>res();r.onerror=()=>rej(r.error);});
RP.clear=s=>new Promise((res,rej)=>{const r=RP.tx(s,'readwrite').clear();r.onsuccess=()=>res();r.onerror=()=>rej(r.error);});

/* البذر الأولي: الدليل المحاسبي الشجري + الصنف الافتتاحي 101 برصيد 0 */
RP.CHART=[
 {id:'1', code:'1', name:'الأصول',            type:'asset',    parent:null, group:true},
 {id:'11',code:'11',name:'الصندوق',            type:'asset',    parent:'1'},
 {id:'12',code:'12',name:'البنك',              type:'asset',    parent:'1'},
 {id:'13',code:'13',name:'العملاء (مدينون)',   type:'asset',    parent:'1', link:'customer'},
 {id:'14',code:'14',name:'المخزون',            type:'asset',    parent:'1'},
 {id:'15',code:'15',name:'شيكات تحت التحصيل',  type:'asset',    parent:'1'},
 {id:'2', code:'2', name:'الخصوم',             type:'liability',parent:null, group:true},
 {id:'21',code:'21',name:'الموردون (دائنون)',  type:'liability',parent:'2', link:'supplier'},
 {id:'22',code:'22',name:'ضريبة القيمة المضافة',type:'liability',parent:'2'},
 {id:'3', code:'3', name:'حقوق الملكية',       type:'equity',   parent:null, group:true},
 {id:'31',code:'31',name:'رأس المال',          type:'equity',   parent:'3'},
 {id:'32',code:'32',name:'الأرباح المرحلة',    type:'equity',   parent:'3'},
 {id:'4', code:'4', name:'الإيرادات',          type:'revenue',  parent:null, group:true},
 {id:'41',code:'41',name:'إيرادات المبيعات',   type:'revenue',  parent:'4'},
 {id:'42',code:'42',name:'مردودات المبيعات',   type:'revenue',  parent:'4'},
 {id:'43',code:'43',name:'خصم مكتسب',          type:'revenue',  parent:'4'},
 {id:'5', code:'5', name:'المصروفات والتكاليف',type:'expense',  parent:null, group:true},
 {id:'51',code:'51',name:'تكلفة المبيعات',     type:'expense',  parent:'5'},
 {id:'52',code:'52',name:'مصروفات عمومية',     type:'expense',  parent:'5'},
 {id:'53',code:'53',name:'الموظفون (سلف ورواتب)',type:'expense',parent:'5',  link:'employee'}
];

RP.seed=async()=>{
  const accs=await RP.all('accounts');
  if(!accs.length){ for(const a of RP.CHART) await RP.put('accounts',a); }
  const items=await RP.all('items');
  if(!items.find(i=>i.code==='101')){
    await RP.put('items',{id:'101',code:'101',name:'ماء كوثر',baseUnit:'كرتونة',
      units:[{name:'كرتونة',factor:1},{name:'زجاجة',factor:12}],
      cost:0,price:0,qty:0,opening:true});
    /* ضابط رقابي: الصنف الافتتاحي المرجعي 101 - ماء كوثر برصيد 0 لحين الإدخال الفعلي */
    await RP.put('audit',{id:null,ts:new Date().toISOString(),user:'system',action:'seed',
      ref:'item:101',details:'تهيئة الصنف الافتتاحي المرجعي 101 - ماء كوثر برصيد 0'});
  }
  const st=await RP.get('settings','main');
  if(!st) await RP.put('settings',{id:'main',company:'مؤسسة ريان',user:'المدير',currency:'جنيه',sub:'قرش',tax:14});
};