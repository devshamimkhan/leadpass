// ─── SHARED TAILWIND HELPERS (used by all sections) ──────────────────────────
const UI = {
  // Badge helpers
  statusBadge(s) {
    const map = {New:'bg-blue-900/50 text-blue-400 border-blue-900',Reviewed:'bg-purple-900/50 text-purple-400 border-purple-900',Assigned:'bg-emerald-900/50 text-emerald-400 border-emerald-900',Duplicate:'bg-red-900/50 text-red-400 border-red-900'};
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${map[s]||'bg-navy-800 text-slate-400 border-navy-500'}">${s}</span>`;
  },
  priorityBadge(p) {
    const map = {High:'bg-red-900/50 text-red-400 border-red-900',Medium:'bg-amber-900/50 text-amber-400 border-amber-900',Low:'bg-emerald-900/50 text-emerald-400 border-emerald-900'};
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${map[p]||'bg-navy-800 text-slate-400 border-navy-500'}">${p||'Low'}</span>`;
  },
  outcomeBadge(o) {
    const map = {'Job Won':'bg-emerald-900/50 text-emerald-400 border-emerald-900','Job Lost':'bg-red-900/50 text-red-400 border-red-900','Bad Lead':'bg-gray-800 text-gray-400 border-gray-700','Contacted':'bg-blue-900/50 text-blue-400 border-blue-900','Quoted':'bg-purple-900/50 text-purple-400 border-purple-900','No Answer':'bg-gray-800 text-gray-400 border-gray-700','Pending':'bg-navy-800 text-slate-500 border-navy-500'};
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${map[o]||'bg-navy-800 text-slate-500 border-navy-500'}">${o||'Pending'}</span>`;
  },
  sourceBadge(src) {
    const map = {Facebook:'bg-blue-900/60 text-blue-300',Instagram:'bg-purple-900/60 text-purple-300'};
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${map[src]||'bg-navy-800 text-slate-400'}">${src}</span>`;
  },
  credBadge(credits, threshold) {
    if(credits===0) return `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-900/50 text-red-400 border border-red-900/40">${credits}</span>`;
    if(credits<=threshold) return `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-900/50 text-amber-400 border border-amber-900/40">${credits}</span>`;
    return `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-900/50 text-emerald-400 border border-emerald-900/40">${credits}</span>`;
  },

  // Table boilerplate
  th(labels) {
    return `<thead class="sticky-th"><tr class="border-b border-navy-500">${labels.map(l=>`<th class="px-3 py-2.5 text-left text-[10px] text-slate-500 font-semibold uppercase tracking-wider whitespace-nowrap bg-navy-800">${l}</th>`).join('')}</tr></thead>`;
  },
  td(content, cls='') {
    return `<td class="px-3 py-2.5 text-xs text-slate-300 border-b border-navy-800 ${cls}">${content}</td>`;
  },

  // Buttons
  btn(label, onclick, style='primary', size='') {
    const styles = {primary:'bg-blue-600 hover:bg-blue-700 text-white',secondary:'bg-blue-950 hover:bg-blue-900 text-blue-400 border border-blue-600/30',ghost:'bg-transparent border border-navy-500 text-slate-400 hover:text-slate-100 hover:border-navy-400',danger:'bg-red-900/40 hover:bg-red-900/60 text-red-400 border border-red-900/40'};
    const sz = size==='sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs';
    return `<button onclick="${onclick}" class="${sz} rounded-md font-semibold transition-all ${styles[style]||styles.primary} whitespace-nowrap">${label}</button>`;
  },

  // Filter select — used inside .filter-bar-wrap; inherits dark CSS automatically
  filterSel(id, label, options, val, onchange) {
    const opts = options.map(o => typeof o==='string'
      ? `<option value="${o}" ${val===o?'selected':''}>${o||'All '+label+'s'}</option>`
      : `<option value="${o.v}" ${val===o.v?'selected':''}>${o.l}</option>`
    ).join('');
    return `<select id="${id}" onchange="${onchange}" class="inline-select">${opts}</select>`;
  },

  // Empty row
  emptyRow(cols, msg) {
    return `<tr><td colspan="${cols}" class="px-4 py-10 text-center text-slate-500 text-sm">${msg}</td></tr>`;
  },

  // Card wrapper
  card(content, extra='') {
    return `<div class="bg-navy-700 border border-navy-500 rounded-xl p-5 ${extra}">${content}</div>`;
  },

  // Section header
  sectionHeader(title, sub, rightHtml='') {
    return `<div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 class="font-display text-2xl font-bold text-slate-100">${title}</h1>
        <p class="text-slate-500 text-xs mt-0.5">${sub}</p>
      </div>
      <div class="flex gap-2 flex-wrap items-center">${rightHtml}</div>
    </div>`;
  },

  // Filter bar
  filterBar(content) {
    return `<div class="bg-navy-700 border border-navy-500 rounded-xl px-4 py-3 flex flex-wrap gap-2 items-center">${content}</div>`;
  },

  // Search input
  searchInput(id, val, onchange, placeholder='Search…') {
    return `<input id="${id}" class="inline-date text-xs bg-navy-800 border border-navy-500 rounded-lg px-2.5 py-1.5 text-slate-300 min-w-[180px]" placeholder="${placeholder}" value="${val}" oninput="${onchange}">`;
  },

  // Period selector
  periodSelector(current, setter, periods=[]) {
    const defs = periods.length ? periods : [{v:'week',l:'This Week'},{v:'month',l:'This Month'},{v:'lastmonth',l:'Last Month'},{v:'custom',l:'Custom'}];
    return defs.map(p => `<button onclick="${setter}('${p.v}')" class="px-3 py-1.5 rounded-md text-[11px] font-semibold border transition-all ${current===p.v?'bg-blue-950 text-blue-400 border-blue-600/40':'bg-navy-800 text-slate-400 border-navy-500 hover:text-slate-100'}">${p.l}</button>`).join('');
  }
};

// Patch App helpers to use UI
App.statusBadge  = s => UI.statusBadge(s);
App.priorityBadge = p => UI.priorityBadge(p);
App.outcomeBadge = o => UI.outcomeBadge(o);
