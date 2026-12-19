'use strict';
/* Rayan Pro ERP — النواة المحاسبية: التفقيط، القيد المزدوج، العكس، التكلفة المرجّحة، الفواتير والسندات */

/* ===== إعدادات ===== */
RP.loadSettings=async()=>{RP.settings=await RP.get('settings','main');};
RP.saveSettings=async s=>{RP.settings=Object.assign({},RP.settings,s);await RP.put('settings',RP.settings);};

/* ===== سجل التدقيق ===== */
RP.audit=async(action,ref,details)=>RP.add('audit',{id:null,ts:new Date().toISOString(),
  user:(RP.settings&&RP.settings.user)||'admin',action,ref,details});

/* ===== التفقيط العربي ===== */
RP.tafqeet=function(num){
  const ones=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة',
   'أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
  const tens=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
  const hund=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
  const cur=(RP.settings&&RP.settings.currency)||'جنيه', sub=(RP.settings&&RP.settings.sub)||'قرش';
  function three(n){const out=[];const h=Math.floor(n/100),r=n%100;
    if(h)out.push(hund[h]);
    if(r){ if(r<20)out.push(ones[r]); else{const o=r%10,t=Math.floor(r/10);out.push(o?ones[o]+' و'+tens[t]:tens[t]);} }
    return out.join(' و');}
  function grp(n,sc){ if(!n)return '';
    let w=three(n);
    if(sc===1){ if(n===1)w='ألف'; else if(n===2)w='ألفان'; else if(n<11)w+=' آلاف'; else w+=' ألفاً'; }
    if(sc===2){ if(n===1)w='مليون'; else if(n===2)w='مليونان'; else if(n<11)w+=' ملايين'; else w+=' مليوناً'; }
    return w;}
  const neg=num<0; num=Math.abs(+num||0);
  let int=Math.floor(num), frac=Math.round((num-int)*100);
  if(frac===100){int++;frac=0;}
  const g=[]; let n=int; do{g.push(n%1000);n=Math.floor(n/1000);}while(n>0);
  const words=[]; for(let i=g.length-1;i>=0;i--) if(g[i]) words.push(grp(g[i],i));
  let w=words.join(' و')||'صفر';
  let s=(neg?'سالب ':'')+w+' '+cur;
  if(frac) s+=' و'+(frac===1?'قرش واحد':frac===2?'قرشان':three(frac)+' '+sub);
  return s+' فقط لا غير.';
};

/* ===== القيد المزدوج الإجباري التوازن ===== */
RP.nextNo=async store=>{const a=await RP.all(store);return a.length+1;};
RP.journal=async(desc,lines,ref)=>{
  const sum=lines.reduce((a,l)=>({d:a.d+(+l.debit||0),c:a.c+(+l.credit||0)}),{d:0,c:0});
  if(Math.abs(sum.d-sum.c)>0.001)
    throw new Error('القيد غير متوازن — مدين: '+sum.d.toFixed(2)+' / دائن: '+sum.c.toFixed(2));
  if(sum.d<=0) throw new Error('لا يمكن ترحيل قيد بقيمة صفر');
  if(lines.some(l=>(+l.debit||0)<0||(+l.credit||0)<0)) throw new Error('قيم سالبة غير مسموحة');
  const no=await RP.nextNo('entries');
  const e={id:null,no,date:new Date().toISOString().slice(0,10),desc,ref:ref||'',
    lines:lines.map(l=>({accId:l.accId,debit:+l.debit||0,credit:+l.credit||0})),status:'posted'};
  e.id=await RP.add('entries',e);
  await RP.audit('journal',e.id,'ترحيل القيد رقم '+no+' — '+desc);
  return e;
};
/* القيد العكسي: يمنع حذف/تعديل القيود المرحلة، ويوثّق في audit_logs */
RP.reverseEntry=async(entryId,reason)=>{
  const e=await RP.get('entries',entryId);
  if(!e) throw new Error('القيد غير موجود');
  const no=await RP.nextNo('entries');
  const r={id:null,no,date:new Date().toISOString().slice(0,10),
    desc:'قيد عكسي للقيد رقم '+e.no+' — السبب: '+(reason||'غير محدد'),
    ref:e.ref,lines:e.lines.map(l=>({accId:l.accId,debit:l.credit,credit:l.debit})),
    status:'posted',reverses:e.id};
  r.id=await RP.add('entries',r);
  await RP.audit('reverse',r.id,'عكس القيد رقم '+e.no+' — السبب: '+(reason||'غير محدد'));
  return r;
};

/* ===== المخازن: متوسط التكلفة المرجّح الحقيقي ===== */
RP.receiveStock=async(item,baseQty,unitCost)=>{ /* عند المشتريات */
  const newQty=item.qty+baseQty;
  item.cost = newQty>0 ? ((item.qty*item.cost)+(baseQty*unitCost))/newQty : unitCost;
  item.qty=newQty; item.opening=false;
  await RP.put('items',item); return item.cost;
};
RP.issueStock=async(item,baseQty)=>{ /* عند البيع/مردود المشتريات */
  if(baseQty>item.qty) throw new Error('الكمية غير متاحة في المخزون للصنف '+item.code+' (المتاح: '+item.qty+')');
  item.qty-=baseQty; await RP.put('items',item);
};

/* ===== الحسابات المساعدة ===== */
RP.accByCode=async code=>(await RP.all('accounts')).find(a=>a.code===code);
RP.childAcc=async(parentCode,name)=>{
  const accs=await RP.all('accounts');
  const p=accs.find(a=>a.code===parentCode);
  const nums=accs.filter(a=>a.parent===parentCode&&a.code.indexOf('-')>0)
                 .map(a=>+a.code.split('-')[1]||0);
  const n=(nums.length?Math.max.apply(null,nums):0)+1;
  const a={id:parentCode+'-'+n,code:parentCode+'-'+n,name,type:p.type,parent:parentCode};
  await RP.put('accounts',a); return a;
};
RP.accTotals=async accId=>{
  const es=await RP.all('entries'); let d=0,c=0;
  es.forEach(e=>e.lines.forEach(l=>{if(l.accId===accId){d+=l.debit;c+=l.credit;}}));
  return {d,c,bal:d-c};
};

/* ===== ترحيل الفواتير (بيع/شراء/مردودات) ===== */
RP.INV_TYPES={sales:'مبيعات',purchase:'مشتريات',sales_return:'مردود مبيعات',purchase_return:'مردود مشتريات'};
RP.postInvoice=async inv=>{
  const lines=[], add=(code,d,c)=>{
    const f=lines.find(l=>l.accId===code);
    if(f){f.debit+=d;f.credit+=c;} else lines.push({accId:code,debit:d,credit:c});
  };
  const net=+(inv.subtotal-inv.discount).toFixed(2);
  const tax=+(net*inv.taxRate/100).toFixed(2);
  const total=+(net+tax).toFixed(2);
  const cashAcc=inv.cashAcc||'11';
  let partyAcc=inv.payType==='cash'?cashAcc:inv.payType==='check'?'15':inv.partnerAcc;
  if(inv.type==='sales'){ add(partyAcc,total,0); add('41',0,net); add('22',0,tax); }
  else if(inv.type==='purchase'){ add('14',net,0); add('22',tax,0); add(partyAcc,0,total); }
  else if(inv.type==='sales_return'){ add('42',net,0); add('22',tax,0); add(partyAcc,0,total); }
  else { add(partyAcc,0,total); add('22',0,tax); add('14',net,0); }
  const cogs=inv.lines.reduce((a,l)=>a+l.baseQty*l.cost,0);
  if(inv.type==='sales'&&cogs>0){ add('51',cogs,0); add('14',0,cogs); }
  if(inv.type==='sales_return'&&cogs>0){ add('14',cogs,0); add('51',0,cogs); }
  const e=await RP.journal('فاتورة '+RP.INV_TYPES[inv.type]+' رقم '+inv.no+' — '+(inv.partnerName||''),lines,'invoice:'+inv.id);
  return {entry:e,total,tax,net};
};
/* حركة المخزون المرافقة للفاتورة (تُنفّذ بعد نجاح الترحيل) */
RP.stockForInvoice=async inv=>{
  for(const l of inv.lines){
    const it=await RP.get('items',l.itemId); if(!it) continue;
    if(inv.type==='sales') await RP.issueStock(it,l.baseQty);
    else if(inv.type==='purchase') await RP.receiveStock(it,l.baseQty,l.price/l.factor);
    else if(inv.type==='sales_return') await RP.receiveStock(it,l.baseQty,l.cost);
    else await RP.issueStock(it,l.baseQty);
  }
};

/* ===== ترحيل سندات القبض والصرف ===== */
RP.postVoucher=async v=>{
  const lines = v.type==='receipt'
   ? [{accId:v.cashAcc,debit:v.amount,credit:0},{accId:v.partnerAcc,debit:0,credit:v.amount}]
   : [{accId:v.partnerAcc,debit:v.amount,credit:0},{accId:v.cashAcc,debit:0,credit:v.amount}];
  return RP.journal((v.type==='receipt'?'سند قبض':'سند صرف')+' رقم '+v.no+' — '+(v.desc||''),lines,'voucher:'+v.id);
};

/* ===== التقارير ===== */
RP.trialBalance=async()=>{
  const accs=(await RP.all('accounts')).filter(a=>!a.group);
  const rows=[];
  for(const a of accs){const t=await RP.accTotals(a.id);
    if(t.d||t.c) rows.push({acc:a,d:t.d,c:t.c,bal:t.bal});}
  return rows;
};
RP.netIncome=async()=>{
  const rows=await RP.trialBalance();
  const rev=rows.filter(r=>r.acc.type==='revenue').reduce((a,r)=>a-r.bal,0);
  const exp=rows.filter(r=>r.acc.type==='expense').reduce((a,r)=>a+r.bal,0);
  return rev-exp;
};

/* ===== الإقفال الشهري والسنوي ===== */
RP.closeMonth=async()=>{
  const ni=await RP.netIncome();
  const rec={id:null,period:new Date().toISOString().slice(0,7),netIncome:ni,ts:new Date().toISOString()};
  rec.id=await RP.add('fiscal',rec);
  await RP.audit('close_month',rec.id,'إقفال شهري '+rec.period+' — صافي الربح: '+ni.toFixed(2));
  return rec;
};
RP.closeYear=async()=>{
  const rows=await RP.trialBalance();
  const lines=[];
  rows.filter(r=>r.acc.type==='revenue'&&r.bal!==0).forEach(r=>lines.push({accId:r.acc.id,debit:Math.max(0,-r.bal),credit:Math.max(0,r.bal)}));
  rows.filter(r=>r.acc.type==='expense'&&r.bal!==0).forEach(r=>lines.push({accId:r.acc.id,debit:0,credit:r.bal}));
  const ni=await RP.netIncome();
  lines.push({accId:'32',debit:ni<0?Math.abs(ni):0,credit:ni>0?ni:0});
  const year=new Date().getFullYear();
  const e=await RP.journal('إقفال سنوي '+year+' — ترحيل الإيرادات والمصروفات إلى الأرباح المرحلة',lines,'close:'+year);
  await RP.put('fiscal',{id:null,period:String(year)+'-YE',netIncome:ni,ts:new Date().toISOString(),entryId:e.id,closed:true});
  await RP.audit('close_year',e.id,'الإقفال السنوي '+year+' — صافي النتيجة: '+ni.toFixed(2));
  /* الأرصدة الافتتاحية للحسابات الميزانية (أصول/خصوم/حقوق ملكية) تُرحّل تلقائياً بأرصدتها المفتوحة للسنة الجديدة */
  return {entry:e,netIncome:ni};
};