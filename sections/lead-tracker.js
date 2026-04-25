// ─── LEAD TRACKER (Tailwind) ──────────────────────────────────────────────────
const LeadTracker = (() => {
  let filters={county:'',contractor:'',outcome:'',priority:'',dateFrom:'',dateTo:''};

  function render() {
    const el = document.getElementById('section-tracker');
    const s = App.getSettings();
    const contractors = App.getContractors();
    el.innerHTML = `
      ${UI.sectionHeader('Lead Tracker','Full tracking sheet for all sent & assigned leads',
        UI.btn('<i class="fa-solid fa-file-arrow-down mr-1.5"></i>Export CSV','LeadTracker.exportCSV()','secondary'))}

      <div class="filter-bar-wrap bg-navy-700 border border-navy-500 rounded-xl px-4 py-3 flex flex-wrap gap-2 items-center">
        ${UI.filterSel('lt-co','County',[{v:'',l:'All Counties'},...s.counties.map(c=>({v:c,l:c}))],filters.county,"LeadTracker.setFilter('county',this.value)")}
        ${UI.filterSel('lt-ct','Contractor',[{v:'',l:'All Contractors'},...contractors.map(c=>({v:c.id,l:c.name}))],filters.contractor,"LeadTracker.setFilter('contractor',this.value)")}
        ${UI.filterSel('lt-out','Outcome',[{v:'',l:'All Outcomes'},...OUTCOMES.map(o=>({v:o,l:o}))],filters.outcome,"LeadTracker.setFilter('outcome',this.value)")}
        ${UI.filterSel('lt-pri','Priority',[{v:'',l:'All Priorities'},...PRIORITIES.map(p=>({v:p,l:p}))],filters.priority,"LeadTracker.setFilter('priority',this.value)")}
        <input type="date" class="inline-date text-xs" value="${filters.dateFrom}" onchange="LeadTracker.setFilter('dateFrom',this.value)" title="Assigned from">
        <input type="date" class="inline-date text-xs" value="${filters.dateTo}" onchange="LeadTracker.setFilter('dateTo',this.value)" title="Assigned to">
        ${UI.btn('Clear',"LeadTracker.clearFilters()",'ghost','sm')}
      </div>

      <div class="bg-navy-700 border border-navy-500 rounded-xl overflow-hidden flex-1 flex flex-col min-h-0">
        <div class="tracker-wrap flex-1 overflow-auto">
          <table class="w-full">
            ${UI.th(['Lead ID','Customer','County','Job Type','Contractor','Assigned','Email','Priority','Next Action','Outcome','£ Value','Notes','Actions'])}
            <tbody id="tracker-tbody">${renderRows()}</tbody>
          </table>
        </div>
      </div>`;
  }

  function renderRows() {
    const leads = applyFilters(App.getLeads().filter(l=>l.status==='Assigned'||l.assignedContractor));
    if (!leads.length) return UI.emptyRow(13,'<i class="fa-solid fa-clipboard-list mr-2"></i>No assigned leads match your filters');
    return leads.map(l => {
      const ov = l.nextActionDate && App.isOverdue(l.nextActionDate);
      const dt = l.nextActionDate && App.isDueToday(l.nextActionDate);
      const c  = App.getContractor(l.assignedContractor);
      return `<tr class="${ov?'row-overdue':dt?'row-duetoday':''} hover:bg-navy-600/20 transition-colors" id="trow-${l.id}">
        ${UI.td(`<span class="font-mono text-blue-400">${l.id}</span>`)}
        ${UI.td(`<span class="font-medium text-slate-200">${l.name}</span>`)}
        ${UI.td(l.county)}
        ${UI.td(l.jobType)}
        ${UI.td(c?c.name:'—','text-slate-400')}
        ${UI.td(l.dateAssigned||'—','text-slate-400')}
        ${UI.td(l.emailSent?'<span class="text-emerald-400">✓ Sent</span>':'<span class="text-red-400">✕</span>')}
        <td class="px-3 py-2.5 border-b border-navy-800 text-xs">
          <select class="inline-select" onchange="LeadTracker.updateField('${l.id}','priority',this.value)">
            ${PRIORITIES.map(p=>`<option ${l.priority===p?'selected':''}>${p}</option>`).join('')}
          </select>
        </td>
        <td class="px-3 py-2.5 border-b border-navy-800 text-xs">
          <input type="date" class="inline-date ${ov?'!text-red-400':dt?'!text-amber-400':''}" value="${l.nextActionDate||''}"
            onchange="LeadTracker.updateField('${l.id}','nextActionDate',this.value)">
        </td>
        <td class="px-3 py-2.5 border-b border-navy-800 text-xs">
          <select class="inline-select" onchange="LeadTracker.updateOutcome('${l.id}',this.value)">
            ${OUTCOMES.map(o=>`<option ${l.outcome===o?'selected':''}>${o}</option>`).join('')}
          </select>
        </td>
        <td class="px-3 py-2.5 border-b border-navy-800 text-xs">
          <input type="number" class="inline-num w-20" value="${l.jobValue||0}" min="0"
            onchange="LeadTracker.updateField('${l.id}','jobValue',parseFloat(this.value)||0)">
        </td>
        <td class="px-3 py-2.5 border-b border-navy-800 text-xs">
          <button onclick="Modals.openNotes('${l.id}')" class="inline-flex items-center gap-1.5 text-slate-400 hover:text-blue-400 transition-colors px-2 py-1 rounded-md hover:bg-navy-600" title="View notes">
            <i class="fa-solid fa-note-sticky text-xs"></i>
            <span>${l.notes.length}</span>
          </button>
        </td>
        <td class="px-3 py-2.5 border-b border-navy-800 whitespace-nowrap">
          ${UI.btn('<i class="fa-solid fa-rotate mr-1"></i>Reassign',`Modals.openReassign('${l.id}')`,'secondary','sm')}
        </td>
      </tr>`;
    }).join('');
  }

  function applyFilters(leads) {
    return leads.filter(l => {
      if (filters.county && l.county!==filters.county) return false;
      if (filters.contractor && l.assignedContractor!==filters.contractor) return false;
      if (filters.outcome && l.outcome!==filters.outcome) return false;
      if (filters.priority && l.priority!==filters.priority) return false;
      if (filters.dateFrom && (l.dateAssigned||'')<filters.dateFrom) return false;
      if (filters.dateTo && (l.dateAssigned||'')>filters.dateTo) return false;
      return true;
    });
  }

  function setFilter(key, val) {
    filters[key]=val;
    const tbody=document.getElementById('tracker-tbody');
    if(tbody) tbody.innerHTML=renderRows();
  }

  function clearFilters() { filters={county:'',contractor:'',outcome:'',priority:'',dateFrom:'',dateTo:''}; render(); }

  function updateField(id, field, val) {
    App.updateLead(id,{[field]:val});
    if(field==='nextActionDate'){
      const row=document.getElementById(`trow-${id}`);
      if(row) row.className=App.isOverdue(val)?'row-overdue hover:bg-navy-600/20':App.isDueToday(val)?'row-duetoday hover:bg-navy-600/20':'hover:bg-navy-600/20 transition-colors';
    }
    App.toast('Updated ✓');
  }

  function updateOutcome(id, val) {
    App.updateLead(id,{outcome:val});
    const lead=App.getLead(id);
    if(lead&&lead.assignedContractor){
      const c=App.getContractor(lead.assignedContractor);
      if(c&&val==='Job Won') App.updateContractor(lead.assignedContractor,{jobsWon:c.jobsWon+1});
      if(c&&val==='Bad Lead') App.updateContractor(lead.assignedContractor,{badLeads:c.badLeads+1});
    }
    App.toast('Outcome updated ✓');
  }

  function exportCSV() {
    const leads=applyFilters(App.getLeads().filter(l=>l.assignedContractor));
    App.exportCSV(leads.map(l=>({
      id:l.id,customer:l.name,county:l.county,jobType:l.jobType,
      contractor:App.contractorName(l.assignedContractor),
      dateAssigned:l.dateAssigned||'',emailSent:l.emailSent?'Yes':'No',
      priority:l.priority,nextAction:l.nextActionDate||'',
      outcome:l.outcome,jobValue:l.jobValue||0,lastUpdated:l.lastUpdated
    })),'lead-tracker.csv');
  }

  return {render,setFilter,clearFilters,updateField,updateOutcome,exportCSV};
})();
