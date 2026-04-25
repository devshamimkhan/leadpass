// ─── APP STATE & UTILITIES ────────────────────────────────────────────────────
const App = (() => {
  let state = {};

  function init() {
    const saved = localStorage.getItem('crm_state');
    if (saved) {
      try { state = JSON.parse(saved); } catch(e) { resetState(); }
    } else {
      resetState();
    }
    detectDuplicates();
  }

  function resetState() {
    state = {
      leads: JSON.parse(JSON.stringify(INITIAL_LEADS)),
      contractors: JSON.parse(JSON.stringify(INITIAL_CONTRACTORS)),
      settings: JSON.parse(JSON.stringify(INITIAL_SETTINGS)),
      currentSection: 'dashboard',
      dashboardPeriod: 'month',
      revenuePeriod: 'month',
    };
    save();
  }

  function save() {
    try { localStorage.setItem('crm_state', JSON.stringify(state)); } catch(e) {}
  }

  function getState() { return state; }

  function detectDuplicates() {
    const phones = {}, emails = {};
    state.leads.forEach(l => {
      if (l.status === 'Duplicate') return;
      if (phones[l.phone]) {
        // flag both
        const orig = state.leads.find(x=>x.id===phones[l.phone]);
      } else { phones[l.phone] = l.id; }
      if (emails[l.email]) {
      } else { emails[l.email] = l.id; }
    });
    // Re-detect properly
    const phoneMap = {}, emailMap = {};
    state.leads.forEach(l => {
      if (!phoneMap[l.phone]) phoneMap[l.phone] = [];
      phoneMap[l.phone].push(l.id);
      if (!emailMap[l.email]) emailMap[l.email] = [];
      emailMap[l.email].push(l.id);
    });
    state.leads.forEach(l => {
      const isDup = (phoneMap[l.phone]&&phoneMap[l.phone].length>1) ||
                    (emailMap[l.email]&&emailMap[l.email].length>1);
      if (isDup && l.status !== 'Assigned') l.status = 'Duplicate';
    });
    save();
  }

  // ── Navigation ──────────────────────────────────────────────────────────────
  function navigate(section) {
    state.currentSection = section;
    save();
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.section === section);
    });
    document.querySelectorAll('.section-panel').forEach(el => {
      el.classList.toggle('hidden', el.id !== `section-${section}`);
    });
    renderSection(section);
  }

  function renderSection(section) {
    switch(section) {
      case 'dashboard':     Dashboard.render(); break;
      case 'raw-leads':     RawLeads.render(); break;
      case 'organised':     OrganisedLeads.render(); break;
      case 'tracker':       LeadTracker.render(); break;
      case 'contractors':   Contractors.render(); break;
      case 'revenue':       Revenue.render(); break;
      case 'settings':      Settings.render(); break;
    }
  }

  // ── Toast ───────────────────────────────────────────────────────────────────
  function toast(message, type='success') {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    const icons = { success:'✓', error:'✕', warning:'⚠' };
    const colors = { success:'toast-success', error:'toast-error', warning:'toast-warning' };
    t.className = `toast ${colors[type]}`;
    t.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${message}</span>`;
    container.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(()=>t.remove(),400); }, 3500);
  }

  // ── Confirmation Modal ───────────────────────────────────────────────────────
  function confirm(message, onConfirm) {
    const m = document.getElementById('confirm-modal');
    document.getElementById('confirm-message').textContent = message;
    m.classList.remove('hidden');
    const btn = document.getElementById('confirm-ok');
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => { m.classList.add('hidden'); onConfirm(); });
    document.getElementById('confirm-cancel').onclick = () => m.classList.add('hidden');
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────
  function getLeads() { return state.leads; }
  function getContractors() { return state.contractors; }
  function getSettings() { return state.settings; }

  function getLead(id) { return state.leads.find(l=>l.id===id); }
  function getContractor(id) { return state.contractors.find(c=>c.id===id); }

  function updateLead(id, updates) {
    const idx = state.leads.findIndex(l=>l.id===id);
    if (idx>-1) { Object.assign(state.leads[idx], updates, {lastUpdated:todayStr()}); save(); }
  }

  function updateContractor(id, updates) {
    const idx = state.contractors.findIndex(c=>c.id===id);
    if (idx>-1) { Object.assign(state.contractors[idx], updates); save(); }
  }

  function addLead(lead) { state.leads.push(lead); detectDuplicates(); save(); }
  function addContractor(c) { state.contractors.push(c); save(); }

  function deleteLead(id) { state.leads = state.leads.filter(l=>l.id!==id); save(); }
  function deleteContractor(id) { state.contractors = state.contractors.filter(c=>c.id!==id); save(); }

  function todayStr() { return new Date().toISOString().split('T')[0]; }
  function nowStr() {
    const d = new Date();
    return d.toISOString().split('T')[0]+' '+d.toTimeString().slice(0,5);
  }

  function nextLeadId() {
    const nums = state.leads.map(l=>parseInt(l.id.slice(1))||0);
    return 'L'+String(Math.max(...nums,0)+1).padStart(3,'0');
  }
  function nextContractorId() {
    const nums = state.contractors.map(c=>parseInt(c.id.slice(1))||0);
    return 'C'+String(Math.max(...nums,0)+1).padStart(3,'0');
  }

  function isOverdue(dateStr) {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date(todayStr());
  }
  function isDueToday(dateStr) {
    return dateStr === todayStr();
  }

  function priorityBadge(p) {
    const map = { High:'badge-high', Medium:'badge-medium', Low:'badge-low' };
    return `<span class="badge ${map[p]||'badge-low'}">${p||'Low'}</span>`;
  }
  function statusBadge(s) {
    const map = { New:'badge-new', Reviewed:'badge-reviewed', Assigned:'badge-assigned', Duplicate:'badge-duplicate' };
    return `<span class="badge ${map[s]||'badge-new'}">${s}</span>`;
  }
  function outcomeBadge(o) {
    const map = {
      'Job Won':'badge-won','Job Lost':'badge-lost','Bad Lead':'badge-bad',
      'Contacted':'badge-contacted','Quoted':'badge-quoted','No Answer':'badge-noanswer','Pending':'badge-pending'
    };
    return `<span class="badge ${map[o]||'badge-pending'}">${o||'Pending'}</span>`;
  }
  function contractorName(id) {
    const c = getContractor(id);
    return c ? c.name : '—';
  }
  function convRate(c) {
    if (!c.totalLeads) return '0.0';
    return ((c.jobsWon/c.totalLeads)*100).toFixed(1);
  }

  // Period filtering
  function getDateRange(period, customStart, customEnd) {
    const today = new Date();
    today.setHours(0,0,0,0);
    let start, end = new Date(today); end.setDate(end.getDate()+1);
    if (period==='week') {
      start = new Date(today); start.setDate(start.getDate()-7);
    } else if (period==='month') {
      start = new Date(today); start.setDate(start.getDate()-30);
    } else if (period==='lastmonth') {
      start = new Date(today); start.setDate(start.getDate()-60);
      end = new Date(today); end.setDate(end.getDate()-30);
    } else if (period==='custom' && customStart && customEnd) {
      start = new Date(customStart); end = new Date(customEnd); end.setDate(end.getDate()+1);
    } else {
      start = new Date(today); start.setDate(start.getDate()-30);
    }
    return { start, end };
  }

  function filterByPeriod(leads, period, customStart, customEnd) {
    const {start, end} = getDateRange(period, customStart, customEnd);
    return leads.filter(l => {
      const d = new Date(l.dateReceived);
      return d >= start && d < end;
    });
  }

  function exportCSV(data, filename) {
    if (!data.length) { toast('No data to export','warning'); return; }
    const keys = Object.keys(data[0]).filter(k=>k!=='notes'&&k!=='creditHistory'&&k!=='leadHistory');
    const rows = [keys.join(','), ...data.map(r =>
      keys.map(k => `"${(r[k]||'').toString().replace(/"/g,'""')}"`).join(',')
    )];
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    toast('CSV exported ✓');
  }

  function assignLead(leadId, contractorId) {
    const lead = getLead(leadId);
    const contractor = getContractor(contractorId);
    if (!lead || !contractor) return;
    if (contractor.credits <= 0) { toast('Contractor has no credits!','error'); return; }

    updateLead(leadId, {
      status: 'Assigned',
      assignedContractor: contractorId,
      dateAssigned: todayStr(),
      emailSent: true,
      outcome: 'Contacted',
    });
    updateContractor(contractorId, {
      credits: contractor.credits - 1,
      totalLeads: (contractor.totalLeads||0)+1,
      leadsThisMonth: (contractor.leadsThisMonth||0)+1,
    });
    const c = getContractor(contractorId);
    if (c.credits <= getSettings().lowCreditThreshold) {
      toast(`⚠ ${c.name} has ${c.credits} credits remaining`,'warning');
    }
    toast(`Lead ${leadId} assigned to ${contractor.name} ✓`);
  }

  return {
    init, save, getState, navigate, toast, confirm,
    getLeads, getContractors, getSettings, getLead, getContractor,
    updateLead, updateContractor, addLead, addContractor,
    deleteLead, deleteContractor,
    todayStr, nowStr, nextLeadId, nextContractorId,
    isOverdue, isDueToday, priorityBadge, statusBadge, outcomeBadge,
    contractorName, convRate, filterByPeriod, exportCSV, assignLead,
    detectDuplicates,
  };
})();
