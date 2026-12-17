const Utils={
 peso:n=>'PHP '+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}),
 date:s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric'}):'',
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 badge:s=>`<span class="badge ${({Paid:'paid',Partial:'partial',Unpaid:'unpaid',Overdue:'overdue'}[s]||'unpaid')}">${Utils.esc(s)}</span>`
};
