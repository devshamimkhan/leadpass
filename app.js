// ─── APP STATE & UTILITIES ────────────────────────────────────────────────────
const App = (() => {
  let state = {};

  function init() {
    const saved = localStorage.getItem('crm_state');
    if (saved) {
      try {
        state = JSON.parse(saved);
        // Migrate old leads that may be missing new fields
        _migrateLeads();
      } catch(e) { resetState(); }
    } else {
      resetState();
    }
    detectDuplicates();
  }

  // ── Migration: add missing new fields to persisted leads ────────────────────
  function _migrateLeads() {
    let dirty = false;
    (state.leads || []).forEach(l => {
      if (l.qualStatus === undefined) {
        // Map old status → qualStatus
        const map = { 'Assigned':'Assigned', 'Reviewed':'Qualified', 'New':'New', 'Duplicate':'New' };
        l.qualStatus = map[l.status] || 'New';
        dirty = true;
      }
      if (l.progress === undefined) {
        // Map old outcome → progress
        const map = { 'Job Won':'Won', 'Job Lost':'Lost', 'Quoted':'Quoted', 'Contacted':'Contacted' };
        l.progress = map[l.outcome] || 'New';
        dirty = true;
      }
      if (l.budget     === undefined) { l.budget = '';           dirty = true; }
      if (l.photosReceived === undefined) { l.photosReceived = false; dirty = true; }
      if (l.jobSize    === undefined) { l.jobSize = '';           dirty = true; }
      if (l.qualTimeline === undefined) { l.qualTimeline = '';   dirty = true; }
      if (l.feedback   === undefined) { l.feedback = null;        dirty = true; }
      if (l.assignmentLog === undefined) { l.assignmentLog = []; dirty = true; }
    });
    if (!state.assignmentLog) {
      // Rebuild from lead data on first migration
      state.assignmentLog = (state.leads || [])
        .flatMap(l => (l.assignmentLog || []).map(e => ({
          ...e,
          customerName: l.name,
          jobType: l.jobType,
          county: l.county,
        })))
        .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
      dirty = true;
    }
    if (dirty) save();
  }

  function resetState() {
    state = {
      leads: JSON.parse(JSON.stringify(INITIAL_LEADS)),
      contractors: JSON.parse(JSON.stringify(INITIAL_CONTRACTORS)),
      settings: JSON.parse(JSON.stringify(INITIAL_SETTINGS)),
      assignmentLog: JSON.parse(JSON.stringify(INITIAL_ASSIGNMENT_LOG)),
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
    const phoneMap = {}, emailMap = {};
    state.leads.forEach(l => {
      if (!phoneMap[l.phone]) phoneMap[l.phone] = [];
      phoneMap[l.phone].push(l.id);
      if (l.email) {
        if (!emailMap[l.email]) emailMap[l.email] = [];
        emailMap[l.email].push(l.id);
      }
    });
    // Mark duplicates but don't override Assigned/Qualified leads
    state.leads.forEach(l => {
      const isDup = (phoneMap[l.phone] && phoneMap[l.phone].length > 1) ||
                    (l.email && emailMap[l.email] && emailMap[l.email].length > 1);
      if (isDup && l.qualStatus !== 'Assigned' && l.qualStatus !== 'Qualified') {
        l._isDuplicate = true;
      } else {
        l._isDuplicate = false;
      }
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
      case 'dashboard':       Dashboard.render();       break;
      case 'raw-leads':       RawLeads.render();        break;
      case 'organised':       OrganisedLeads.render();  break;
      case 'tracker':         LeadTracker.render();     break;
      case 'contractors':     Contractors.render();     break;
      case 'revenue':         Revenue.render();         break;
      case 'settings':        Settings.render();        break;
      case 'assignment-log':  AssignmentLog.render();   break;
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
  function getAssignmentLog() { return state.assignmentLog || []; }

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

  // ── Badge helpers ─────────────────────────────────────────────────────────────
  function priorityBadge(p) {
    const map = { High:'badge-high', Medium:'badge-medium', Low:'badge-low' };
    return `<span class="badge ${map[p]||'badge-low'}">${p||'Low'}</span>`;
  }
  // Legacy badge (kept for backward compat in any old calls)
  function statusBadge(s) {
    return qualBadge(s);
  }
  function outcomeBadge(o) {
    const map = {
      'Job Won':'badge-won','Job Lost':'badge-lost','Bad Lead':'badge-bad',
      'Contacted':'badge-contacted','Quoted':'badge-quoted','No Answer':'badge-noanswer','Pending':'badge-pending'
    };
    return `<span class="badge ${map[o]||'badge-pending'}">${o||'Pending'}</span>`;
  }

  // ── New pipeline badges ───────────────────────────────────────────────────────
  function qualBadge(s) {
    const map = {
      'New':              'bg-slate-800 text-slate-300 border-slate-600',
      'Contacted':        'bg-blue-900/50 text-blue-300 border-blue-800',
      'Waiting for Info': 'bg-amber-900/50 text-amber-300 border-amber-800',
      'Qualified':        'bg-emerald-900/50 text-emerald-300 border-emerald-800',
      'Assigned':         'bg-purple-900/50 text-purple-300 border-purple-800',
    };
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${map[s]||'bg-slate-800 text-slate-400 border-slate-700'}">${s||'New'}</span>`;
  }

  function progressBadge(s) {
    const icons = { New:'fa-circle-dot', Contacted:'fa-phone', Quoted:'fa-file-invoice', Won:'fa-trophy', Lost:'fa-xmark' };
    const map = {
      'New':      'bg-slate-800 text-slate-400 border-slate-600',
      'Contacted':'bg-blue-900/50 text-blue-300 border-blue-800',
      'Quoted':   'bg-amber-900/50 text-amber-300 border-amber-800',
      'Won':      'bg-emerald-900/50 text-emerald-300 border-emerald-800',
      'Lost':     'bg-red-900/50 text-red-300 border-red-800',
    };
    const icon = icons[s] || 'fa-circle-dot';
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${map[s]||'bg-slate-800 text-slate-400 border-slate-700'}"><i class="fa-solid ${icon} text-[9px]"></i>${s||'New'}</span>`;
  }

  function feedbackBadge(f) {
    if (f === 'Good') return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-900/40 text-emerald-300 border border-emerald-800">👍 Good</span>`;
    if (f === 'Bad')  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-red-900/40 text-red-300 border border-red-800">👎 Bad</span>`;
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-navy-800 text-slate-500 border border-navy-600">—</span>`;
  }

  function contractorName(id) {
    const c = getContractor(id);
    return c ? c.name : '—';
  }
  function convRate(c) {
    if (!c.totalLeads) return '0.0';
    return ((c.jobsWon/c.totalLeads)*100).toFixed(1);
  }

  // ── New status setters ────────────────────────────────────────────────────────
  function setQualStatus(leadId, status) {
    updateLead(leadId, { qualStatus: status });
    toast(`Qual status → ${status}`);
  }
  function setProgress(leadId, progress) {
    updateLead(leadId, { progress });
    // Sync stats when Won/Lost/Bad is set
    const lead = getLead(leadId);
    if (lead && lead.assignedContractor) {
      const c = getContractor(lead.assignedContractor);
      if (c) {
        if (progress === 'Won') updateContractor(lead.assignedContractor, { jobsWon: c.jobsWon + 1 });
        if (progress === 'Lost') updateContractor(lead.assignedContractor, { leadsLost: (c.leadsLost||0) + 1 });
      }
    }
    toast(`Progress → ${progress}`);
  }
  function setFeedback(leadId, feedback) {
    const lead = getLead(leadId);
    if (!lead) return;
    const newFeedback = lead.feedback === feedback ? null : feedback; // toggle off if same
    updateLead(leadId, { feedback: newFeedback });
    // Update contractor bad leads count
    if (feedback === 'Bad' && newFeedback === 'Bad' && lead.assignedContractor) {
      const c = getContractor(lead.assignedContractor);
      if (c) updateContractor(lead.assignedContractor, { badLeads: c.badLeads + 1 });
    }
    toast(newFeedback ? `Feedback: ${newFeedback} ✓` : 'Feedback cleared');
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
    const keys = Object.keys(data[0]).filter(k=>k!=='notes'&&k!=='creditHistory'&&k!=='leadHistory'&&k!=='assignmentLog');
    const rows = [keys.join(','), ...data.map(r =>
      keys.map(k => `"${(r[k]||'').toString().replace(/"/g,'""')}"` ).join(',')
    )];
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    toast('CSV exported ✓');
  }

  // ── Core assign logic ─────────────────────────────────────────────────────────
  function assignLead(leadId, contractorId) {
    const lead = getLead(leadId);
    const contractor = getContractor(contractorId);
    if (!lead || !contractor) return;

    // ── GATE: must be Qualified ──────────────────────────────────────────────
    if (lead.qualStatus !== 'Qualified') {
      toast('Lead must be Qualified before it can be assigned', 'error');
      return;
    }
    // ── GATE: contractor must have credits ───────────────────────────────────
    if (contractor.credits <= 0) {
      toast('Contractor has no credits!', 'error');
      return;
    }

    const dateTime = nowStr();
    const logEntry = {
      leadId,
      contractorId,
      contractorName: contractor.name,
      customerName: lead.name,
      jobType: lead.jobType,
      county: lead.county,
      dateTime,
      creditsUsed: 1,
    };

    // Update the lead
    const updatedLog = [...(lead.assignmentLog || []), {
      leadId, contractorId, contractorName: contractor.name, dateTime, creditsUsed: 1,
    }];
    updateLead(leadId, {
      qualStatus: 'Assigned',
      progress: lead.progress === 'New' ? 'Contacted' : lead.progress,
      assignedContractor: contractorId,
      dateAssigned: todayStr(),
      emailSent: true,
      outcome: 'Contacted',
      assignmentLog: updatedLog,
    });

    // Deduct credit & update stats
    updateContractor(contractorId, {
      credits: contractor.credits - 1,
      totalLeads: (contractor.totalLeads||0) + 1,
      leadsThisMonth: (contractor.leadsThisMonth||0) + 1,
    });

    // Push to global assignment log
    if (!state.assignmentLog) state.assignmentLog = [];
    state.assignmentLog.unshift(logEntry);
    save();

    const c = getContractor(contractorId);
    if (c.credits <= getSettings().lowCreditThreshold) {
      toast(`⚠ ${c.name} now has ${c.credits} credits remaining`, 'warning');
    }
    toast(`Lead ${leadId} assigned to ${contractor.name} ✓`);
  }

  return {
    init, save, getState, navigate, toast, confirm,
    getLeads, getContractors, getSettings, getLead, getContractor,
    getAssignmentLog,
    updateLead, updateContractor, addLead, addContractor,
    deleteLead, deleteContractor,
    todayStr, nowStr, nextLeadId, nextContractorId,
    isOverdue, isDueToday,
    priorityBadge, statusBadge, outcomeBadge, qualBadge, progressBadge, feedbackBadge,
    contractorName, convRate, filterByPeriod, exportCSV, assignLead,
    detectDuplicates, setQualStatus, setProgress, setFeedback,
  };
})();
