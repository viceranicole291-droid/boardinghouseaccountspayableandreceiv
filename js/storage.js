const DB={
 key:'bh_accounting_v2',
 seed(){
  const today=new Date().toISOString().slice(0,10), month=today.slice(0,7);
  return {users:[
   {id:'U-001',username:'owner',password:'owner123',name:'Maria Santos',role:'Owner / Admin',active:true,boarderId:''},
   {id:'U-002',username:'caretaker',password:'staff123',name:'Jun Reyes',role:'Caretaker / Staff',active:true,boarderId:''},
   {id:'U-003',username:'boarder_ana',password:'boarder123',name:'Ana Dela Cruz',role:'Boarder',active:true,boarderId:'BDR-001'}],
   rooms:[
    {id:'RM-001',name:'Room 1 - Single',monthlyRate:3500,status:'Occupied'},
    {id:'RM-002',name:'Room 2 - Double',monthlyRate:2500,status:'Occupied'},
    {id:'RM-003',name:'Room 3 - Double',monthlyRate:2500,status:'Occupied'},
    {id:'RM-004',name:'Room 4 - Single',monthlyRate:3800,status:'Occupied'},
    {id:'RM-005',name:'Room 5 - Bedspace',monthlyRate:1800,status:'Available'}],
   boarders:[
    {id:'BDR-001',fullName:'Ana Dela Cruz',contact:'0917-123-4567',roomId:'RM-001',monthlyRate:3500,status:'Active'},
    {id:'BDR-002',fullName:'Mark Villanueva',contact:'0918-234-5678',roomId:'RM-002',monthlyRate:2500,status:'Active'},
    {id:'BDR-003',fullName:'Jenny Lim',contact:'0920-345-6789',roomId:'RM-002',monthlyRate:2500,status:'Active'},
    {id:'BDR-004',fullName:'Paolo Garcia',contact:'0919-456-7890',roomId:'RM-003',monthlyRate:2500,status:'Active'},
    {id:'BDR-005',fullName:'Liza Mendoza',contact:'0921-567-8901',roomId:'RM-003',monthlyRate:2500,status:'Active'}],
   ar_bills:[
    {id:'ARB-001',boarderId:'BDR-001',description:'Monthly Rent',billingPeriod:month,billDate:month+'-01',dueDate:month+'-05',amount:3500},
    {id:'ARB-002',boarderId:'BDR-002',description:'Monthly Rent',billingPeriod:month,billDate:month+'-01',dueDate:month+'-05',amount:2500},
    {id:'ARB-003',boarderId:'BDR-003',description:'Monthly Rent',billingPeriod:month,billDate:month+'-01',dueDate:month+'-05',amount:2500},
    {id:'ARB-004',boarderId:'BDR-004',description:'Monthly Rent',billingPeriod:month,billDate:month+'-01',dueDate:month+'-05',amount:2500}],
   ar_payments:[
    {id:'RCP-001',billId:'ARB-001',boarderId:'BDR-001',date:month+'-03',amount:1500,method:'GCash',receivedBy:'Maria Santos'},
    {id:'RCP-002',billId:'ARB-002',boarderId:'BDR-002',date:month+'-04',amount:1000,method:'Cash',receivedBy:'Jun Reyes'},
    {id:'RCP-003',billId:'ARB-003',boarderId:'BDR-003',date:month+'-05',amount:2500,method:'Bank Transfer',receivedBy:'Maria Santos'}],
   ap_bills:[
    {id:'APB-001',supplier:'Meralco',payee:'Meralco Electric Co.',category:'Electricity',description:'Electric bill',billDate:month+'-10',dueDate:month+'-25',amountDue:6850},
    {id:'APB-002',supplier:'Maynilad',payee:'Maynilad Water Services',category:'Water',description:'Water bill',billDate:month+'-08',dueDate:month+'-23',amountDue:1320},
    {id:'APB-003',supplier:'PLDT',payee:'PLDT Inc.',category:'Internet',description:'Internet subscription',billDate:month+'-01',dueDate:month+'-15',amountDue:1699}],
   ap_payments:[
    {id:'APV-001',billId:'APB-003',date:month+'-05',amount:1699,method:'GCash',paidBy:'Maria Santos'},
    {id:'APV-002',billId:'APB-001',date:month+'-12',amount:3000,method:'Cash',paidBy:'Maria Santos'}]};
 },
 load(){try{return JSON.parse(localStorage.getItem(this.key))||this.seed()}catch(e){return this.seed()}},
 save(){localStorage.setItem(this.key,JSON.stringify(this.data))},
 init(){this.data=this.load();this.save()},
 reset(){this.data=this.seed();this.save()},
 table(n){return this.data[n]||[]},
 byId(n,id){return this.table(n).find(r=>r.id===id)||null},
 arPaid(id){return this.table('ar_payments').filter(p=>p.billId===id).reduce((s,p)=>s+Number(p.amount),0)},
 apPaid(id){return this.table('ap_payments').filter(p=>p.billId===id).reduce((s,p)=>s+Number(p.amount),0)},
 arBalance(id){const b=this.byId('ar_bills',id);return b?Math.max(0,Number(b.amount)-this.arPaid(id)):0},
 apBalance(id){const b=this.byId('ap_bills',id);return b?Math.max(0,Number(b.amountDue)-this.apPaid(id)):0},
 arStatus(b){const paid=this.arPaid(b.id),amt=Number(b.amount);if(paid>=amt)return'Paid';if(paid>0)return new Date()>new Date(b.dueDate+'T23:59:59')?'Overdue':'Partial';return new Date()>new Date(b.dueDate+'T23:59:59')?'Overdue':'Unpaid'},
 apStatus(b){const paid=this.apPaid(b.id),amt=Number(b.amountDue);if(paid>=amt)return'Paid';if(paid>0)return new Date()>new Date(b.dueDate+'T23:59:59')?'Overdue':'Partial';return new Date()>new Date(b.dueDate+'T23:59:59')?'Overdue':'Unpaid'}
};DB.init();
