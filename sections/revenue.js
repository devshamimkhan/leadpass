// ─── REVENUE (Tailwind) ───────────────────────────────────────────────────────
const Revenue = (() => {
  function render() {
    const el = document.getElementById('section-revenue');
    const state = App.getState();
    const period = state.revenuePeriod || 'month';
    const all = App.getLeads();
    const filtered = App.filterByPeriod(all, period, state.revCustomStart, state.revCustomEnd);
    const won = filtered.filter(l=>l.outcome==='Job Won');
    const totalRev = won.reduce((s,l)=>s+(l.jobValue||0),0);
    const assigned = filtered.filter(l=>l.status==='Assigned').length;
    const conv = assigned ? ((won.length/assigned)*100).toFixed(1) : '0.0';

    el.innerHTML = `
      ${UI.sectionHeader('Revenue & Reports','Financial performance across all periods',
        `<div class="flex gap-1.5 flex-wrap">${UI.periodSelector(period,'Revenue.setPeriod')}</div>`)}

      ${period==='custom'?`<div class="flex gap-4 flex-wrap bg-navy-700 border border-navy-500 rounded-xl px-4 py-3">
        <label class="flex items-center gap-2 text-slate-400 text-xs">From<input type="date" class="inline-date text-xs" id="rev-cs" value="${state.revCustomStart||''}" onchange="Revenue.setCustomRange()"></label>
        <label class="flex items-center gap-2 text-slate-400 text-xs">To<input type="date" class="inline-date text-xs" id="rev-ce" value="${state.revCustomEnd||''}" onchange="Revenue.setCustomRange()"></label>
      </div>`:''}

      <!-- KPIs -->
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        ${kpi('Total Revenue','fa-solid fa-sterling-sign','£'+totalRev.toLocaleString(),'border-l-emerald-500','bg-emerald-600/20 text-emerald-400')}
        ${kpi('Jobs Won','fa-solid fa-trophy',won.length,'border-l-green-400','bg-green-600/20 text-green-400')}
        ${kpi('Leads','fa-solid fa-inbox',filtered.length,'border-l-blue-500','bg-blue-600/20 text-blue-400')}
        ${kpi('Conversion','fa-solid fa-arrow-trend-up',conv+'%','border-l-amber-500','bg-amber-600/20 text-amber-400')}
        ${kpi('Assigned','fa-solid fa-paper-plane',assigned,'border-l-purple-500','bg-purple-600/20 text-purple-400')}
        ${kpi('Bad Leads','fa-solid fa-ban',filtered.filter(l=>l.outcome==='Bad Lead').length,'border-l-red-500','bg-red-600/20 text-red-400')}
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-map-location-dot mr-1.5"></i>Revenue by County</h3>
          <div style="height:240px"><canvas id="chart-rev-county"></canvas></div>
        </div>
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-wrench mr-1.5"></i>Revenue by Job Type</h3>
          <div style="height:240px"><canvas id="chart-rev-jobtype"></canvas></div>
        </div>
      </div>
      <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
        <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-helmet-safety mr-1.5"></i>Revenue by Contractor</h3>
        <div style="height:200px"><canvas id="chart-rev-contractor"></canvas></div>
      </div>

      <!-- Won Jobs Table -->
      <div class="bg-navy-700 border border-navy-500 rounded-xl overflow-hidden">
        <div class="px-5 py-4 border-b border-navy-500">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest">Won Jobs Detail</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            ${UI.th(['Customer','County','Job Type','Contractor','Date','Job Value (£)'])}
            <tbody>
              ${won.length?won.map(l=>`<tr class="hover:bg-navy-600/20 transition-colors">
                ${UI.td(`<span class="font-medium text-slate-200">${l.name}</span>`)}
                ${UI.td(l.county)}${UI.td(l.jobType)}
                ${UI.td(App.contractorName(l.assignedContractor),'text-slate-400')}
                ${UI.td(l.lastUpdated,'text-slate-400')}
                ${UI.td(`<span class="text-emerald-400 font-bold">£${(l.jobValue||0).toLocaleString()}</span>`)}
              </tr>`).join('')+`<tr class="bg-navy-800">
                <td colspan="5" class="px-3 py-2.5 text-xs font-bold text-slate-300">Total</td>
                <td class="px-3 py-2.5 text-xs font-bold text-emerald-400">£${totalRev.toLocaleString()}</td>
              </tr>`:UI.emptyRow(6,'No won jobs in this period')}
            </tbody>
          </table>
        </div>
      </div>`;
    Charts.renderRevenueCounty(won);
    Charts.renderRevenueJobType(won);
    Charts.renderRevenueContractor(won);
  }

  function kpi(label, icon, val, borderCls, iconCls='bg-slate-600/20 text-slate-400') {
    // Extract base color from iconCls for glow (e.g. "bg-emerald-600/20 text-emerald-400" → "#10b981")
    const colorMap = {'emerald':'#10b981','green':'#22c55e','blue':'#3b82f6','amber':'#f59e0b','purple':'#8b5cf6','red':'#ef4444'};
    const colorKey = Object.keys(colorMap).find(k => iconCls.includes(k)) || 'blue';
    const hex = colorMap[colorKey];
    return `<div class="relative bg-navy-700/60 border border-navy-500 rounded-2xl p-4 overflow-hidden
                group hover:-translate-y-1 transition-all duration-300 cursor-default"
         style="box-shadow:0 4px 20px ${hex}10">
      <div class="absolute -top-3 -right-3 w-12 h-12 rounded-full blur-2xl opacity-20 group-hover:opacity-35 transition-opacity" style="background:${hex}"></div>
      <!-- Icon + Value inline -->
      <div class="flex items-center gap-3 relative z-10">
        <div class="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style="background:${hex}18;border:1px solid ${hex}35">
          <i class="${icon} text-xs" style="color:${hex}"></i>
        </div>
        <div class="font-display text-xl font-bold text-white leading-none">${val}</div>
      </div>
      <div class="text-[10px] font-semibold uppercase tracking-widest mt-2.5 relative z-10" style="color:${hex}99">${label}</div>
    </div>`;
  }

  function setPeriod(p) { const s=App.getState(); s.revenuePeriod=p; App.save(); render(); }
  function setCustomRange() {
    const s=App.getState();
    s.revCustomStart=document.getElementById('rev-cs')?.value||'';
    s.revCustomEnd=document.getElementById('rev-ce')?.value||'';
    App.save(); render();
  }

  return {render,setPeriod,setCustomRange};
})();
