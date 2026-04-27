// ─── DASHBOARD SECTION — Premium Design ───────────────────────────────────────
const Dashboard = (() => {

  function render() {
    const el = document.getElementById('section-dashboard');
    const leads = App.getLeads();
    const contractors = App.getContractors();
    const s = App.getState();
    const period = s.dashboardPeriod || 'month';
    const filtered = App.filterByPeriod(leads, period, s.dashCustomStart, s.dashCustomEnd);

    const totalLeads    = filtered.length;
    // Qualification KPI
    const qualLeads     = filtered.filter(l => l.qualStatus === 'Qualified' || l.qualStatus === 'Assigned').length;
    // Progress KPIs
    const totalWon      = filtered.filter(l => l.progress === 'Won').length;
    // Revenue calculated from won
    const totalRevenue  = filtered.reduce((s,l) => s+(l.jobValue||0), 0);
    // Conversion calculated from Qualified (potential assignments)
    const convRate      = qualLeads ? ((totalWon/qualLeads)*100).toFixed(1) : '0.0';
    
    const overdue       = leads.filter(l => l.nextActionDate && App.isOverdue(l.nextActionDate) && l.progress !== 'Won' && l.progress !== 'Lost');
    const threshold     = App.getSettings().lowCreditThreshold;

    el.innerHTML = `
      <!-- Header -->
      <div class="flex items-center justify-between flex-wrap gap-3 flex-shrink-0">
        <div>
          <h1 class="font-display text-2xl font-bold text-white tracking-tight">Dashboard</h1>
          <p class="text-slate-500 text-xs mt-0.5">Overview of your lead pipeline performance</p>
        </div>
        <div class="flex gap-1.5 flex-wrap">
          ${['week','month','lastmonth','custom'].map(p => `
            <button onclick="Dashboard.setPeriod('${p}')"
              class="px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200
              ${period===p
                ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/40'
                : 'bg-navy-700 text-slate-400 border-navy-500 hover:text-slate-100 hover:border-slate-500'}">
              ${p==='week'?'This Week':p==='month'?'This Month':p==='lastmonth'?'Last Month':'Custom'}
            </button>`).join('')}
        </div>
      </div>

      ${period==='custom' ? `
      <div class="flex gap-4 flex-wrap bg-navy-700/60 border border-navy-500 rounded-xl px-5 py-3 flex-shrink-0">
        <label class="flex items-center gap-2 text-slate-400 text-xs font-medium">From
          <input type="date" class="ctrl text-xs" id="dash-cs" value="${s.dashCustomStart||''}" onchange="Dashboard.setCustomRange()">
        </label>
        <label class="flex items-center gap-2 text-slate-400 text-xs font-medium">To
          <input type="date" class="ctrl text-xs" id="dash-ce" value="${s.dashCustomEnd||''}" onchange="Dashboard.setCustomRange()">
        </label>
      </div>` : ''}

      <!-- KPI Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 flex-shrink-0">
        ${kpi('Total Leads',   'fa-inbox',           totalLeads,                   '#3b82f6','from-blue-600/20 to-blue-600/5',   'border-blue-500/40')}
        ${kpi('Qualified',     'fa-check-double',    qualLeads,                    '#8b5cf6','from-purple-600/20 to-purple-600/5','border-purple-500/40')}
        ${kpi('Jobs Won',      'fa-trophy',          totalWon,                     '#10b981','from-emerald-600/20 to-emerald-600/5','border-emerald-500/40')}
        ${kpi('Revenue',       'fa-sterling-sign',   '£'+totalRevenue.toLocaleString(),'#10b981','from-green-600/20 to-green-600/5','border-green-500/40')}
        ${kpi('Conversion',    'fa-arrow-trend-up',  convRate+'%',                 '#f59e0b','from-amber-600/20 to-amber-600/5', 'border-amber-500/40')}
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 flex-shrink-0">

        <!-- Leads by County -->
        <div class="bg-navy-700/60 border border-navy-500 rounded-2xl p-5 shadow-xl">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-6 h-6 rounded-lg bg-navy-800 flex items-center justify-center">
              <i class="fa-solid fa-map-location-dot text-blue-400 text-[10px]"></i>
            </div>
            <h3 class="font-display text-[11px] font-bold text-slate-400 uppercase tracking-widest">Leads by County</h3>
          </div>
          <div style="height:240px"><canvas id="chart-county"></canvas></div>
        </div>

        <!-- Leads by Job Type — premium donut + legend -->
        <div class="bg-navy-700/60 border border-navy-500 rounded-2xl p-5 shadow-xl">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-6 h-6 rounded-lg bg-navy-800 flex items-center justify-center">
              <i class="fa-solid fa-chart-pie text-purple-400 text-[10px]"></i>
            </div>
            <h3 class="font-display text-[11px] font-bold text-slate-400 uppercase tracking-widest">Leads by Job Type</h3>
          </div>
          <!-- Two-column: donut + legend -->
          <div class="flex gap-4 items-center" style="height:240px">
            <!-- Donut -->
            <div class="flex-shrink-0" style="width:200px;height:200px;position:relative">
              <canvas id="chart-jobtype"></canvas>
            </div>
            <!-- Custom legend panel -->
            <div id="chart-jobtype-legend" class="flex-1 flex flex-col gap-0.5 overflow-y-auto min-h-0 self-stretch justify-center">
              <!-- populated by Charts.renderJobType() -->
            </div>
          </div>
        </div>

      </div>

      <!-- Contractor Performance -->
      <div class="bg-navy-700/60 border border-navy-500 rounded-2xl overflow-hidden flex-shrink-0 shadow-xl">
        <div class="px-5 py-4 border-b border-navy-600 flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center">
            <i class="fa-solid fa-helmet-safety text-slate-400 text-xs"></i>
          </div>
          <h3 class="font-display text-xs font-bold text-slate-300 uppercase tracking-widest">Contractor Performance</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead><tr class="border-b border-navy-600">
              ${['Contractor','Leads Sent','Jobs Won','Bad Leads','Conv %','Credits'].map(h =>
                `<th class="px-4 py-3 text-left text-[10px] text-slate-500 font-bold uppercase tracking-wider">${h}</th>`).join('')}
            </tr></thead>
            <tbody>
              ${contractors.map((c,i) => `
              <tr class="border-b border-navy-800/60 hover:bg-white/[.02] transition-colors">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                      ${c.name.charAt(0)}
                    </div>
                    <span class="text-sm font-semibold text-slate-200">${c.name}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-xs text-slate-300">${c.totalLeads}</td>
                <td class="px-4 py-3"><span class="text-emerald-400 font-bold text-sm">${c.jobsWon}</span></td>
                <td class="px-4 py-3"><span class="text-red-400 text-xs">${c.badLeads}</span></td>
                <td class="px-4 py-3 text-xs text-slate-300">${App.convRate(c)}%</td>
                <td class="px-4 py-3">${credBadge(c.credits, threshold)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Overdue Alerts -->
      ${overdue.length ? `
      <div class="bg-red-950/30 border border-red-900/50 rounded-2xl overflow-hidden flex-shrink-0 shadow-xl">
        <div class="px-5 py-4 border-b border-red-900/40 flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-red-900/50 flex items-center justify-center">
            <i class="fa-solid fa-triangle-exclamation text-red-400 text-xs"></i>
          </div>
          <h3 class="font-display text-xs font-bold text-red-400 uppercase tracking-widest">Overdue Follow-Ups</h3>
          <span class="ml-auto px-2.5 py-0.5 rounded-full bg-red-900/60 border border-red-900/50 text-[10px] text-red-300 font-bold">${overdue.length}</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead><tr class="border-b border-red-900/30">
              ${['ID','Customer','County','Job Type','Next Action','Contractor','Qual Status','Progress'].map(h =>
                `<th class="px-4 py-3 text-left text-[10px] text-red-400/70 font-bold uppercase tracking-wider">${h}</th>`).join('')}
            </tr></thead>
            <tbody>
              ${overdue.map(l => `
              <tr class="border-b border-red-900/20 hover:bg-red-900/10 transition-colors">
                <td class="px-4 py-3 text-xs"><span class="font-mono text-blue-400 cursor-pointer hover:underline" onclick="Modals.openLeadDetail('${l.id}')">${l.id}</span></td>
                <td class="px-4 py-3 text-sm font-semibold text-slate-200">${l.name}</td>
                <td class="px-4 py-3 text-xs text-slate-400">${l.county}</td>
                <td class="px-4 py-3 text-xs text-slate-400">${l.jobType}</td>
                <td class="px-4 py-3 text-xs font-bold text-red-400"><i class="fa-solid fa-clock mr-1"></i>${l.nextActionDate}</td>
                <td class="px-4 py-3 text-xs text-slate-400">${App.contractorName(l.assignedContractor)}</td>
                <td class="px-4 py-3">${App.qualBadge(l.qualStatus)}</td>
                <td class="px-4 py-3">${App.progressBadge(l.progress)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>` : `
      <div class="bg-emerald-950/20 border border-emerald-900/30 rounded-2xl p-6 text-center flex-shrink-0">
        <div class="w-12 h-12 rounded-2xl bg-emerald-900/40 flex items-center justify-center mx-auto mb-3">
          <i class="fa-solid fa-circle-check text-emerald-400 text-xl"></i>
        </div>
        <p class="text-emerald-400 font-semibold text-sm">All caught up!</p>
        <p class="text-slate-500 text-xs mt-1">No overdue follow-ups</p>
      </div>`}
    `;
    Charts.renderCounty(filtered);
    Charts.renderJobType(filtered);
  }

  // ── Premium KPI Card ─────────────────────────────────────────────────────────
  function kpi(label, icon, val, iconColor, gradientCls, borderCls) {
    return `
    <div class="relative bg-gradient-to-br ${gradientCls} border ${borderCls} rounded-2xl p-4 overflow-hidden
                group hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-default"
         style="box-shadow: 0 4px 24px ${iconColor}12">
      <!-- Glow blob -->
      <div class="absolute -top-4 -right-4 w-16 h-16 rounded-full blur-2xl opacity-30 group-hover:opacity-50 transition-opacity"
           style="background:${iconColor}"></div>
      <!-- Icon + Value inline -->
      <div class="flex items-center gap-3 relative z-10">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
             style="background:${iconColor}22; border:1px solid ${iconColor}40">
          <i class="fa-solid ${icon} text-sm" style="color:${iconColor}"></i>
        </div>
        <div class="font-display text-2xl font-bold text-white leading-none">${val}</div>
      </div>
      <!-- Label below -->
      <div class="text-[10px] font-semibold uppercase tracking-widest mt-2.5 relative z-10" style="color:${iconColor}99">${label}</div>
    </div>`;
  }

  // ── Chart Card wrapper ────────────────────────────────────────────────────────
  function chartCard(canvasId, icon, title, height) {
    return `
    <div class="bg-navy-700/60 border border-navy-500 rounded-2xl p-5 shadow-xl">
      <div class="flex items-center gap-2 mb-4">
        <div class="w-6 h-6 rounded-lg bg-navy-800 flex items-center justify-center">
          <i class="fa-solid ${icon} text-slate-400 text-[10px]"></i>
        </div>
        <h3 class="font-display text-[11px] font-bold text-slate-400 uppercase tracking-widest">${title}</h3>
      </div>
      <div style="height:${height}"><canvas id="${canvasId}"></canvas></div>
    </div>`;
  }

  // ── Credit badge ─────────────────────────────────────────────────────────────
  function credBadge(credits, threshold) {
    if (credits===0)         return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-900/40 text-red-300 border border-red-900/50"><i class="fa-solid fa-circle-xmark text-[9px]"></i>${credits}</span>`;
    if (credits<=threshold)  return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-900/40 text-amber-300 border border-amber-900/50"><i class="fa-solid fa-triangle-exclamation text-[9px]"></i>${credits}</span>`;
    return                          `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-900/40 text-emerald-300 border border-emerald-900/50"><i class="fa-solid fa-circle-check text-[9px]"></i>${credits}</span>`;
  }

  function setPeriod(p) { const s=App.getState(); s.dashboardPeriod=p; App.save(); render(); }
  function setCustomRange() {
    const s=App.getState();
    s.dashCustomStart=document.getElementById('dash-cs')?.value||'';
    s.dashCustomEnd=document.getElementById('dash-ce')?.value||'';
    App.save(); render();
  }

  return { render, setPeriod, setCustomRange };
})();
