// ─── CONTRACTORS (Tailwind) ───────────────────────────────────────────────────
const Contractors = (() => {

  function render() {
    const el = document.getElementById('section-contractors');
    const contractors = App.getContractors();
    const threshold = App.getSettings().lowCreditThreshold;
    el.innerHTML = `
      ${UI.sectionHeader('Contractors','Manage your contractor network and credit system',
        UI.btn('+ Add Contractor','Contractors.openAddModal()'))}

      <div class="bg-navy-700 border border-navy-500 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            ${UI.th(['Name','Email','Phone','Counties','Credits','Leads','Won','Bad','Conv%','Status','Actions'])}
            <tbody>
              ${contractors.map(c => `
              <tr class="hover:bg-navy-600/20 transition-colors">
                ${UI.td(`<span class="font-medium text-blue-400 cursor-pointer hover:underline" onclick="Contractors.openDetail('${c.id}')">${c.name}</span>`)}
                ${UI.td(`<span class="text-slate-400 text-xs">${c.email}</span>`)}
                ${UI.td(`<span class="font-mono text-xs">${c.phone}</span>`)}
                <td class="px-3 py-2.5 border-b border-navy-800 text-xs">
                  <div class="flex flex-wrap gap-1">${c.counties.map(co=>`<span class="tag-pill">${co}</span>`).join('')}</div>
                </td>
                ${UI.td(UI.credBadge(c.credits,threshold))}
                ${UI.td(c.totalLeads)}
                ${UI.td(`<span class="text-emerald-400 font-semibold">${c.jobsWon}</span>`)}
                ${UI.td(`<span class="text-red-400">${c.badLeads}</span>`)}
                ${UI.td(App.convRate(c)+'%')}
                ${UI.td(c.status==='Active'?'<span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-900/50 text-emerald-400 border border-emerald-900/40">Active</span>':'<span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-400 border border-gray-700">Inactive</span>')}
                <td class="px-3 py-2.5 border-b border-navy-800 whitespace-nowrap">
                  ${UI.btn('+ Credits',`Contractors.openTopUp('${c.id}')`,'secondary','sm')}
                  ${UI.btn('View',`Contractors.openDetail('${c.id}')`,'ghost','sm')}
                  <button onclick="App.confirm('Delete ${c.name}?',()=>{App.deleteContractor('${c.id}');Contractors.render();})" class="ml-1 px-2 py-1 rounded text-[11px] text-slate-500 hover:text-red-400 transition-colors" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function modal(title, body, footer) {
    return `<div class="bg-navy-700 border border-navy-500 rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-4 border-b border-navy-500">
        <h2 class="font-display font-bold text-slate-100">${title}</h2>
        <button onclick="Modals.close()" class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"><i class="fa-solid fa-xmark text-sm"></i></button>
      </div>
      <div class="p-5 overflow-y-auto">${body}</div>
      <div class="px-5 py-4 border-t border-navy-500 flex gap-2 justify-end">${footer}</div>
    </div>`;
  }

  function fld(label, input, full=false) {
    return `<div class="flex flex-col gap-1 ${full?'col-span-2':''}"><label class="text-[11px] text-slate-400 font-medium">${label}</label>${input}</div>`;
  }

  function openAddModal() {
    const s = App.getSettings(); const id = App.nextContractorId();
    const body = `<div class="grid grid-cols-2 gap-3">
      ${fld('Name *',`<input class="inline-date w-full text-xs" id="ca-name" placeholder="Company name">`)}
      ${fld('Email *',`<input class="inline-date w-full text-xs" id="ca-email" placeholder="email@example.com">`)}
      ${fld('Phone',`<input class="inline-date w-full text-xs" id="ca-phone" placeholder="08X-XXXXXXX">`)}
      ${fld('Starting Credits',`<input type="number" class="inline-date w-full text-xs" id="ca-credits" value="5" min="0">`)}
      <div class="col-span-2 flex flex-col gap-1">
        <label class="text-[11px] text-slate-400 font-medium">Counties Covered</label>
        <div class="grid grid-cols-3 gap-2 mt-1">
          ${s.counties.map(co=>`<label class="flex items-center gap-2 px-2 py-1.5 bg-navy-800 border border-navy-500 rounded-md cursor-pointer hover:border-blue-600/50 text-xs text-slate-400">
            <input type="checkbox" class="county-cb" value="${co}"> ${co}
          </label>`).join('')}
        </div>
      </div>
    </div>`;
    document.getElementById('modal-overlay').innerHTML = modal('Add Contractor', body,
      `${UI.btn('Cancel',"Modals.close()",'ghost')}${UI.btn('Add Contractor',`Contractors.saveNew('${id}')`,'primary')}`);
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function saveNew(id) {
    const name=document.getElementById('ca-name')?.value.trim();
    const email=document.getElementById('ca-email')?.value.trim();
    if(!name||!email){App.toast('Name and email required','error');return;}
    const counties=[...document.querySelectorAll('.county-cb:checked')].map(cb=>cb.value);
    const credits=parseInt(document.getElementById('ca-credits')?.value)||5;
    App.addContractor({id,name,email,phone:document.getElementById('ca-phone')?.value.trim()||'',
      counties,credits,leadsThisMonth:0,jobsWon:0,badLeads:0,leadsLost:0,
      totalLeads:0,status:'Active',creditHistory:[],leadHistory:[]});
    Modals.close(); render(); App.toast(`${name} added ✓`);
  }

  function openTopUp(id) {
    const c=App.getContractor(id);
    const body=`<p class="text-slate-400 text-sm mb-4">Current credits: <strong class="text-blue-400">${c.credits}</strong></p>
      <div class="flex flex-col gap-3">
        ${fld('Credits to Add',`<input type="number" class="inline-date w-full text-xs" id="topup-amount" value="5" min="1">`,true)}
        ${fld('Note',`<input class="inline-date w-full text-xs" id="topup-note" placeholder="e.g. Monthly top-up">`,true)}
      </div>`;
    document.getElementById('modal-overlay').innerHTML = modal(`Top Up — ${c.name}`, body,
      `${UI.btn('Cancel',"Modals.close()",'ghost')}${UI.btn('Apply',`Contractors.applyTopUp('${id}')`,'primary')}`);
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function applyTopUp(id) {
    const amount=parseInt(document.getElementById('topup-amount')?.value)||0;
    const note=document.getElementById('topup-note')?.value||'Top up';
    if(amount<=0){App.toast('Enter valid amount','error');return;}
    const c=App.getContractor(id);
    App.updateContractor(id,{credits:c.credits+amount,creditHistory:[...(c.creditHistory||[]),{date:App.nowStr(),amount,note}]});
    Modals.close(); render(); App.toast(`${amount} credits added to ${c.name} ✓`);
  }

  function openDetail(id) {
    const c=App.getContractor(id);
    const leads=App.getLeads().filter(l=>l.assignedContractor===id);
    // Use the progress pipeline for revenue calculation
    const revenue=leads.filter(l=>l.progress==='Won').reduce((s,l)=>s+(l.jobValue||0),0);
    const statCard=(icon,label,val,cls='')=>`<div class="bg-navy-800 border border-navy-500 rounded-xl p-4 text-center">
      <div class="w-10 h-10 rounded-xl bg-navy-700 flex items-center justify-center mx-auto mb-2">
        <i class="${icon} text-slate-400 text-sm"></i>
      </div>
      <div class="font-display text-lg font-bold text-slate-100 ${cls}">${val}</div>
      <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-1">${label}</div>
    </div>`;

    document.getElementById('modal-overlay').innerHTML = `
      <div class="bg-navy-700 border border-navy-500 rounded-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div class="flex items-center justify-between px-5 py-4 border-b border-navy-500 flex-shrink-0">
          <h2 class="font-display font-bold text-slate-100">${c.name}</h2>
          <button onclick="Modals.close()" class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"><i class="fa-solid fa-xmark text-sm"></i></button>
        </div>
        <div class="p-5 overflow-y-auto flex-1">
          <!-- Tabs -->
          <div class="flex gap-2 mb-5 flex-wrap">
            ${[['Profile','cd-profile'],['Lead History','cd-history'],['Performance','cd-perf'],['Credit Log','cd-credits']].map((t,i)=>
              `<button onclick="Contractors.switchTab(this,'${t[1]}')"
                class="tab-dt px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-all ${i===0?'bg-blue-950 text-blue-400 border-blue-600/40':'bg-navy-800 text-slate-400 border-navy-500 hover:text-slate-100'}">${t[0]}</button>`
            ).join('')}
          </div>

          <div id="cd-profile">
            <div class="grid grid-cols-2 gap-3">
              ${[['Email',c.email],['Phone',c.phone],['Status',c.status],['Credits',c.credits]].map(([k,v])=>
                `<div class="bg-navy-800 border border-navy-500 rounded-lg p-3"><div class="text-[10px] text-slate-500 uppercase tracking-wider mb-1">${k}</div><div class="text-sm text-slate-200">${v}</div></div>`).join('')}
              <div class="col-span-2 bg-navy-800 border border-navy-500 rounded-lg p-3">
                <div class="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Counties</div>
                <div class="flex flex-wrap gap-1">${c.counties.map(co=>`<span class="tag-pill">${co}</span>`).join('')}</div>
              </div>
            </div>
          </div>

          <div id="cd-history" class="hidden">
            <div class="overflow-x-auto"><table class="w-full">
              ${UI.th(['ID','Customer','Job','County','Assigned Date','Progress','Value','Feedback','Action'])}
              <tbody>${leads.length?leads.map(l=>`<tr class="hover:bg-navy-600/20">
                ${UI.td(`<span class="text-blue-400 font-mono cursor-pointer hover:underline" onclick="Modals.openLeadDetail('${l.id}')">${l.id}</span>`)}
                ${UI.td(l.name)}${UI.td(l.jobType)}${UI.td(l.county)}
                ${UI.td(l.dateAssigned||'—','text-slate-400')}
                ${UI.td(App.progressBadge(l.progress))}
                ${UI.td(l.jobValue?`<span class="text-emerald-400">£${l.jobValue.toLocaleString()}</span>`:'—')}
                ${UI.td(App.feedbackBadge(l.feedback))}
                <td class="px-3 py-2.5 border-b border-navy-800">${UI.btn('Resend',`Modals.openReassign('${l.id}')`,'secondary','sm')}</td>
              </tr>`).join(''):UI.emptyRow(9,'No leads yet')}</tbody>
            </table></div>
          </div>

          <div id="cd-perf" class="hidden">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              ${statCard('fa-solid fa-inbox','Total Leads',c.totalLeads)}
              ${statCard('fa-solid fa-trophy','Jobs Won',c.jobsWon,'text-emerald-400')}
              ${statCard('fa-solid fa-xmark','Jobs Lost',c.leadsLost||0,'text-red-400')}
              ${statCard('fa-solid fa-ban','Bad Leads',c.badLeads,'text-red-400')}
              ${statCard('fa-solid fa-arrow-trend-up','Conversion',App.convRate(c)+'%','text-blue-400')}
              ${statCard('fa-solid fa-sterling-sign','Revenue','£'+revenue.toLocaleString(),'text-emerald-400')}
            </div>
          </div>

          <div id="cd-credits" class="hidden">
            <div class="overflow-x-auto"><table class="w-full">
              ${UI.th(['Date','Credits Added','Note'])}
              <tbody>${(c.creditHistory||[]).length?(c.creditHistory||[]).map(h=>`<tr class="hover:bg-navy-600/20">
                ${UI.td(h.date,'text-slate-400')}
                ${UI.td(`<span class="text-emerald-400 font-semibold">+${h.amount}</span>`)}
                ${UI.td(h.note)}
              </tr>`).join(''):UI.emptyRow(3,'No credit transactions')}</tbody>
            </table></div>
          </div>
        </div>
      </div>`;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function switchTab(btn, panelId) {
    document.querySelectorAll('.tab-dt').forEach(b=>{b.classList.remove('bg-blue-950','text-blue-400','border-blue-600/40');b.classList.add('bg-navy-800','text-slate-400','border-navy-500');});
    btn.classList.add('bg-blue-950','text-blue-400','border-blue-600/40');
    btn.classList.remove('bg-navy-800','text-slate-400','border-navy-500');
    ['cd-profile','cd-history','cd-perf','cd-credits'].forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.classList.toggle('hidden',id!==panelId);
    });
  }

  return {render,openAddModal,saveNew,openTopUp,applyTopUp,openDetail,switchTab};
})();
