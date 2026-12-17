(function(){
 const app=document.getElementById('app');
 let view='dashboard';
 const nav=[
  ['dashboard','Dashboard'],['boarders','Boarders'],['ar','AR Bills'],['collections','Collections'],
  ['ap','AP Bills'],['disbursements','Disbursements'],['statement','My Statement']
 ];
 function escUtils(s){return Utils.esc(s)}
 function boarderName(id){const b=DB.byId('boarders',id);return b?b.fullName:id||'-'}
 function login(){
  app.innerHTML=`<div class="login"><div class="login-card"><div class="brand"><div class="brand-mark">BH</div><h1>BH Boarding House</h1><p>Accounts Receivable & Accounts Payable</p></div><form id="login-form"><div class="field"><label>Username</label><input id="username" autocomplete="username"></div><div class="field"><label>Password</label><input id="password" type="password" autocomplete="current-password"></div><div id="login-error" class="error"></div><button class="btn btn-primary" type="submit">Sign in</button></form><div class="demo"><strong>Demo accounts</strong><br>owner / owner123 · caretaker / staff123 · boarder_ana / boarder123</div></div></div>`;
  document.getElementById('login-form').onsubmit=e=>{e.preventEvent?.();e.preventDefault();const s=Auth.login(document.getElementById('username').value.trim(),document.getElementById('password').value);if(!s){document.getElementById('login-error').textContent='Invalid username or password.';return}render()};
 }
 function shell(content,title,subtitle){
  const s=Auth.current();
  app.innerHTML=`<div class="layout"><aside class="sidebar" id="sidebar"><div class="brand"><div class="brand-mark">BH</div><div><h2>BH Boarding House</h2><p>Accounting System</p></div></div><nav class="nav">${nav.filter(n=>s.role==='Boarder'?n[0]==='statement':n[0]!=='statement').map(n=>`<button data-view="${n[0]}" class="${view===n[0]?'active':''}">${n[1]}</button>`).join('')}</nav><div class="sidebar-foot"><strong>${escUtils(s.name)}</strong><div style="font-size:12px;color:#a8b8b4">${escUtils(s.role)}</div><button class="btn" id="logout">Log out</button></div></aside><main class="main"><header class="topbar"><div><button class="mobile btn" id="menu">☰</button><h1>${escUtils(title)}</h1><p>${escUtils(subtitle)}</p></div><span style="font-size:12px;color:#66756f">Today: ${Utils.date(new Date().toISOString().slice(0,10))}</span></header><section class="content">${content}</section><footer class="footer"><span>BH Boarding House · AR & AP Accounting</span><span>Browser localStorage demo</span></footer></main></div>`;
  document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
  document.getElementById('logout').onclick=()=>{Auth.logout();login()};
  document.getElementById('menu').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
 }
 function dashboard(){
  const ar=DB.table('ar_bills').reduce((s,b)=>s+Number(b.amount),0);
  const ap=DB.table('ap_bills').reduce((s,b)=>s+Number(b.amountDue),0);
  const collected=DB.table('ar_payments').reduce((s,p)=>s+Number(p.amount),0);
  const paid=DB.table('ap_payments').reduce((s,p)=>s+Number(p.amount),0);
  const arOut=DB.table('ar_bills').reduce((s,b)=>s+DB.arBalance(b.id),0);
  const apOut=DB.table('ap_bills').reduce((s,b)=>s+DB.apBalance(b.id),0);
  return {title:'Dashboard',subtitle:'Overview of receivables, payables, and recent activity.',html:`<div class="kpis"><div class="card"><div class="card-label">Outstanding Receivables</div><div class="card-value">${Utils.peso(arOut)}</div></div><div class="card"><div class="card-label">Outstanding Payables</div><div class="card-value">${Utils.peso(apOut)}</div></div><div class="card"><div class="card-label">Cash Collected</div><div class="card-value">${Utils.peso(collected)}</div></div><div class="card"><div class="card-label">Cash Disbursed</div><div class="card-value">${Utils.peso(paid)}</div></div></div><div class="grid"><div class="panel"><div class="panel-head"><h3>Boarder Bills</h3></div><div class="table-wrap"><table><thead><tr><th>Bill</th><th>Boarder</th><th class="right">Balance</th><th>Status</th></tr></thead><tbody>${DB.table('ar_bills').slice(0,8).map(b=>`<tr><td>${escUtils(b.id)}</td><td>${escUtils(boarderName(b.boarderId))}</td><td class="right">${Utils.peso(DB.arBalance(b.id))}</td><td>${Utils.badge(DB.arStatus(b))}</td></tr>`).join('')||'<tr><td colspan="4">No bills</td></tr>'}</tbody></table></div></div><div class="panel"><div class="panel-head"><h3>Payable Bills</h3></div><div class="table-wrap"><table><thead><tr><th>Bill</th><th>Supplier</th><th class="right">Balance</th><th>Status</th></tr></thead><tbody>${DB.table('ap_bills').slice(0,8).map(b=>`<tr><td>${escUtils(b.id)}</td><td>${escUtils(b.supplier)}</td><td class="right">${Utils.peso(DB.apBalance(b.id))}</td><td>${Utils.badge(DB.apStatus(b))}</td></tr>`).join('')||'<tr><td colspan="4">No bills</td></tr>'}</tbody></table></div></div></div>`};
 }
 function boarders(){
  return {title:'Boarders',subtitle:'Boarder records and room assignments.',html:`<div class="panel"><div class="panel-head"><h3>Boarders</h3><span>${DB.table('boarders').length} records</span></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Contact</th><th>Room</th><th>Monthly Rate</th><th>Status</th></tr></thead><tbody>${DB.table('boarders').map(b=>`<tr><td>${escUtils(b.id)}</td><td>${escUtils(b.fullName)}</td><td>${escUtils(b.contact||'-')}</td><td>${escUtils(DB.byId('rooms',b.roomId)?.name||b.roomId)}</td><td>${Utils.peso(b.monthlyRate)}</td><td>${Utils.badge(b.status)}</td></tr>`).join('')}</tbody></table></div></div>`};
 }
 function ar(){
  return {title:'Accounts Receivable',subtitle:'Boarder bills and balances.',html:`<div class="panel"><div class="panel-head"><h3>AR Bills</h3><span>${DB.table('ar_bills').length} records</span></div><div class="table-wrap"><table><thead><tr><th>Bill</th><th>Boarder</th><th>Period</th><th>Due</th><th class="right">Amount</th><th class="right">Paid</th><th class="right">Balance</th><th>Status</th></tr></thead><tbody>${DB.table('ar_bills').map(b=>`<tr><td>${escUtils(b.id)}</td><td>${escUtils(boarderName(b.boarderId))}</td><td>${escUtils(b.billingPeriod)}</td><td>${Utils.date(b.dueDate)}</td><td class="right">${Utils.peso(b.amount)}</td><td class="right">${Utils.peso(DB.arPaid(b.id))}</td><td class="right">${Utils.peso(DB.arBalance(b.id))}</td><td>${Utils.badge(DB.arStatus(b))}</td></tr>`).join('')}</tbody></table></div></div>`};
 }
 function collections(){
  return {title:'Collections',subtitle:'Payments received from boarders.',html:`<div class="panel"><div class="panel-head"><h3>Payment Records</h3></div><div class="table-wrap"><table><thead><tr><th>Receipt</th><th>Date</th><th>Boarder</th><th>Bill</th><th class="right">Amount</th><th>Method</th></tr></thead><tbody>${DB.table('ar_payments').map(p=>`<tr><td>${escUtils(p.id)}</td><td>${Utils.date(p.date)}</td><td>${escUtils(boarderName(p.boarderId))}</td><td>${escUtils(p.billId)}</td><td class="right">${Utils.peso(p.amount)}</td><td>${escUtils(p.method)}</td></tr>`).join('')||'<tr><td colspan="6">No collections</td></tr>'}</tbody></table></div></div>`};
 }
 function ap(){
  return {title:'Accounts Payable',subtitle:'Supplier bills and balances.',html:`<div class="panel"><div class="panel-head"><h3>AP Bills</h3><span>${DB.table('ap_bills').length} records</span></div><div class="table-wrap"><table><thead><tr><th>Bill</th><th>Supplier</th><th>Category</th><th>Due</th><th class="right">Amount Due</th><th class="right">Paid</th><th class="right">Balance</th><th>Status</th></tr></thead><tbody>${DB.table('ap_bills').map(b=>`<tr><td>${escUtils(b.id)}</td><td>${escUtils(b.supplier)}</td><td>${escUtils(b.category)}</td><td>${Utils.date(b.dueDate)}</td><td class="right">${Utils.peso(b.amountDue)}</td><td class="right">${Utils.peso(DB.apPaid(b.id))}</td><td class="right">${Utils.peso(DB.apBalance(b.id))}</td><td>${Utils.badge(DB.apStatus(b))}</td></tr>`).join('')}</tbody></table></div></div>`};
 }
 function disbursements(){
  return {title:'Disbursements',subtitle:'Payments made to suppliers.',html:`<div class="panel"><div class="panel-head"><h3>Disbursement Records</h3></div><div class="table-wrap"><table><thead><tr><th>Voucher</th><th>Date</th><th>Bill</th><th>Supplier</th><th class="right">Amount</th><th>Method</th></tr></thead><tbody>${DB.table('ap_payments').map(p=>{const b=DB.byId('ap_bills',p.billId);return `<tr><td>${escUtils(p.id)}</td><td>${Utils.date(p.date)}</td><td>${escUtils(p.billId)}</td><td>${escUtils(b?.supplier||'-')}</td><td class="right">${Utils.peso(p.amount)}</td><td>${escUtils(p.method)}</td></tr>`}).join('')||'<tr><td colspan="6">No disbursements</td></tr>'}</tbody></table></div></div>`};
 }
 function statement(){
  const s=Auth.current(),b=DB.byId('boarders',s.boarderId)||DB.byId('boarders','BDR-001');
  const bills=DB.table('ar_bills').filter(x=>x.boarderId===b?.id);
  const payments=DB.table('ar_payments').filter(x=>x.boarderId===b?.id);
  const total=bills.reduce((x,r)=>x+Number(r.amount),0),paid=payments.reduce((x,r)=>x+Number(r.amount),0);
  return {title:'My Statement',subtitle:'Your charges and payment history.',html:`<div class="panel"><div class="panel-head"><h3>${escUtils(b?.fullName||'Boarder')}'s Statement</h3></div><div class="panel-body"><div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="card"><div class="card-label">Total Billed</div><div class="card-value">${Utils.peso(total)}</div></div><div class="card"><div class="card-label">Total Paid</div><div class="card-value">${Utils.peso(paid)}</div></div><div class="card"><div class="card-label">Remaining Balance</div><div class="card-value">${Utils.peso(total-paid)}</div></div></div></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Reference</th><th>Description</th><th class="right">Amount</th></tr></thead><tbody>${bills.map(x=>`<tr><td>${Utils.date(x.billDate)}</td><td>Charge</td><td>${escUtils(x.id)}</td><td>${escUtils(x.description)}</td><td class="right">${Utils.peso(x.amount)}</td></tr>`).concat(payments.map(x=>`<tr><td>${Utils.date(x.date)}</td><td>Payment</td><td>${escUtils(x.id)}</td><td>${escUtils(x.method)}</td><td class="right">-${Utils.peso(x.amount)}</td></tr>`)).join('')||'<tr><td colspan="5">No transactions</td></tr>'}</tbody></table></div></div>`};
 }
 function render(){
  if(!Auth.current()){login();return}
  const s=Auth.current();
  if(s.role==='Boarder')view='statement';
  const r=({dashboard,boarders,ar,collections,ap,disbursements,statement})[view]();
  shell(r.html,r.title,r.subtitle);
 }
 render();
})();
