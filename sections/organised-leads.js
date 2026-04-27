// ─── ORGANISED LEADS (Tailwind + FA Icons) ────────────────────────────────────
const OrganisedLeads = (() => {

  function render() {
    const el = document.getElementById('section-organised');
    const leads = App.getLeads();
    const byCounty = {};
    leads.forEach(l => {
      if (!byCounty[l.county]) byCounty[l.county] = {};
      if (!byCounty[l.county][l.jobType]) byCounty[l.county][l.jobType] = [];
      byCounty[l.county][l.jobType].push(l);
    });
    const counties = Object.keys(byCounty).sort();

    el.innerHTML = `
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 class="font-display text-2xl font-bold text-slate-100">Organised Leads</h1>
          <p class="text-slate-500 text-xs mt-0.5">Leads grouped by County <i class="fa-solid fa-arrow-right text-[9px] mx-1"></i> Job Type</p>
        </div>
        <div class="flex gap-2">
          ${UI.btn('<i class="fa-solid fa-angles-down mr-1.5"></i>Expand All','OrganisedLeads.expandAll()','ghost','sm')}
          ${UI.btn('<i class="fa-solid fa-angles-up mr-1.5"></i>Collapse All','OrganisedLeads.collapseAll()','ghost','sm')}
        </div>
      </div>

      <div id="ol-accordion" class="flex flex-col gap-3">
        ${counties.map(county => {
          const jobTypes = Object.keys(byCounty[county]).sort();
          const total = jobTypes.reduce((s,jt)=>s+byCounty[county][jt].length,0);
          const countyId = `cb-${county.replace(/\\s/g,'_')}`;
          const arrId   = `arr-${county.replace(/\\s/g,'_')}`;
          return `
          <div class="bg-navy-700 border border-navy-500 rounded-xl overflow-hidden shadow-sm">
            <!-- County Row -->
            <div class="flex items-center gap-3 px-5 py-3.5 cursor-pointer hover:bg-navy-600/40 transition-colors select-none group"
                 onclick="OrganisedLeads.toggle('${countyId}','${arrId}')">
              <div class="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-600/30 flex items-center justify-center flex-shrink-0">
                <i class="fa-solid fa-location-dot text-blue-400 text-xs"></i>
              </div>
              <span class="font-semibold text-slate-100 text-sm flex-1">${county}</span>
              <span class="px-2.5 py-0.5 rounded-full bg-navy-800 border border-navy-500 text-[10px] text-slate-400 font-semibold">${total} leads</span>
              <i id="${arrId}" class="fa-solid fa-chevron-right text-slate-500 text-xs transition-transform duration-200 group-hover:text-slate-300"></i>
            </div>

            <!-- County Body -->
            <div class="accordion-body" id="${countyId}">
              ${jobTypes.map(jt => {
                const jLeads = byCounty[county][jt];
                const jtKey = `${county}-${jt}`.replace(/\\s/g,'_');
                const jtId  = `jt-${jtKey}`;
                const jaId  = `arr-jt-${jtKey}`;
                return `
                <div class="border-t border-navy-800">
                  <!-- Job Type Row -->
                  <div class="flex items-center gap-3 px-5 py-2.5 cursor-pointer hover:bg-navy-600/20 transition-colors select-none group"
                       onclick="OrganisedLeads.toggle('${jtId}','${jaId}')">
                    <div class="w-6 h-6 rounded-md bg-slate-700/60 flex items-center justify-center flex-shrink-0 ml-2">
                      <i class="fa-solid fa-wrench text-slate-400 text-[10px]"></i>
                    </div>
                    <span class="text-slate-300 text-xs font-semibold flex-1">${jt}</span>
                    <span class="px-2 py-0.5 rounded-full bg-navy-800 text-[10px] text-slate-500 font-semibold border border-navy-500">${jLeads.length}</span>
                    <i id="${jaId}" class="fa-solid fa-chevron-right text-slate-600 text-[10px] transition-transform duration-200 group-hover:text-slate-400"></i>
                  </div>

                  <!-- Leads Table -->
                  <div class="accordion-body" id="${jtId}">
                    <div class="overflow-x-auto bg-navy-800/50">
                      <table class="w-full">
                        <thead>
                          <tr class="border-b border-navy-700">
                            ${['ID','Customer','Priority','Next Action Date','Qual Status','Progress','Actions'].map(h =>
                              `<th class="px-4 py-2.5 text-left text-[10px] text-slate-500 font-semibold uppercase tracking-wider whitespace-nowrap">${h}</th>`
                            ).join('')}
                          </tr>
                        </thead>
                        <tbody>
                          ${jLeads.map(l => {
                            const ov = l.nextActionDate && App.isOverdue(l.nextActionDate);
                            const dt = l.nextActionDate && App.isDueToday(l.nextActionDate);
                            const rowCls = ov ? 'row-overdue' : dt ? 'row-duetoday' : '';
                            return `<tr class="${rowCls} hover:bg-navy-700/50 transition-colors border-b border-navy-800/60 last:border-0">
                              <td class="px-4 py-2.5 text-xs"><span class="font-mono text-blue-400">${l.id}</span></td>
                              <td class="px-4 py-2.5 text-xs font-semibold text-slate-200">${l.name}</td>
                              <td class="px-4 py-2.5 text-xs">
                                ${UI.priorityBadge(l.priority)}
                                <select class="ctrl ml-1 text-[11px]" onchange="OrganisedLeads.setPriority('${l.id}',this.value)">
                                  ${['High','Medium','Low'].map(p=>`<option ${l.priority===p?'selected':''}>${p}</option>`).join('')}
                                </select>
                              </td>
                              <td class="px-4 py-2.5 text-xs">
                                <input type="date" class="ctrl text-[11px] ${ov?'!text-red-400 font-bold':dt?'!text-amber-400 font-bold':''}"
                                  value="${l.nextActionDate||''}" onchange="OrganisedLeads.setDate('${l.id}',this.value)">
                                ${ov ? '<span class="ml-1 text-red-400 text-[10px] font-bold"><i class="fa-solid fa-circle-exclamation"></i> Overdue</span>' : ''}
                                ${dt ? '<span class="ml-1 text-amber-400 text-[10px] font-bold"><i class="fa-solid fa-clock"></i> Today</span>' : ''}
                              </td>
                              <td class="px-4 py-2.5 text-xs">
                                <select class="ctrl text-[11px]" onchange="App.setQualStatus('${l.id}',this.value); OrganisedLeads.render()">
                                  ${['New','Contacted','Waiting for Info','Qualified','Assigned'].map(s=>`<option ${l.qualStatus===s?'selected':''}>${s}</option>`).join('')}
                                </select>
                              </td>
                              <td class="px-4 py-2.5 text-xs">${App.progressBadge(l.progress)}</td>
                              <td class="px-4 py-2.5 whitespace-nowrap flex gap-1.5 items-center">
                                ${UI.btn('<i class="fa-solid fa-paper-plane mr-1"></i>Assign', `Modals.openAssign('${l.id}')`, 'primary', 'sm')}
                                ${UI.btn('<i class="fa-solid fa-eye mr-1"></i>Detail', `Modals.openLeadDetail('${l.id}')`, 'secondary', 'sm')}
                              </td>
                            </tr>`;
                          }).join('')}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }

  function toggle(id, arrId) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('open');
    const arrow = document.getElementById(arrId);
    if (arrow) {
      arrow.style.transform = el.classList.contains('open') ? 'rotate(90deg)' : '';
    }
  }

  function expandAll() {
    document.querySelectorAll('.accordion-body').forEach(el => el.classList.add('open'));
    document.querySelectorAll('[id^="arr-"]').forEach(a => { a.style.transform = 'rotate(90deg)'; });
  }

  function collapseAll() {
    document.querySelectorAll('.accordion-body').forEach(el => el.classList.remove('open'));
    document.querySelectorAll('[id^="arr-"]').forEach(a => { a.style.transform = ''; });
  }

  function setPriority(id, val) { App.updateLead(id, {priority: val}); App.toast(`Priority → ${val}`); render(); }
  function setDate(id, val) { App.updateLead(id, {nextActionDate: val}); App.toast('Next action date updated'); render(); }

  return { render, toggle, expandAll, collapseAll, setPriority, setDate };
})();
