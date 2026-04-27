// ─── RAW LEADS ────────────────────────────────────────────────────────────────
const RawLeads = (() => {
  let filters = {source:'',county:'',jobType:'',qualStatus:'',search:'',dateFrom:'',dateTo:''};

  // ── Multi-step wizard state ──────────────────────────────────────────────────
  let _step = 1;
  const TOTAL_STEPS = 7;
  let _form = {};

  function render() {
    const el = document.getElementById('section-raw-leads');
    const s = App.getSettings();
    el.innerHTML = `
      ${UI.sectionHeader('Raw Leads','All incoming leads from Facebook & Instagram',
        UI.btn('<i class="fa-solid fa-plus mr-1.5"></i>Add Lead','RawLeads.openAddModal()'))}

      <div class="filter-bar-wrap bg-navy-700 border border-navy-500 rounded-xl px-4 py-3 flex flex-wrap gap-2 items-center">
        <div class="relative">
          <i class="fa-solid fa-magnifying-glass absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs pointer-events-none"></i>
          <input id="rl-search" type="search" placeholder="Search name, phone, email…"
            class="inline-select pl-7 pr-3 py-1.5 text-xs w-52"
            value="${filters.search}" oninput="RawLeads.setFilter('search',this.value)">
        </div>
        ${UI.filterSel('rl-county','County',['',...s.counties],filters.county,"RawLeads.setFilter('county',this.value)")}
        ${UI.filterSel('rl-jt','Job Type',['',...s.jobTypes],filters.jobType,"RawLeads.setFilter('jobType',this.value)")}
        ${UI.filterSel('rl-status','Qual Status',['','New','Contacted','Waiting for Info','Qualified','Assigned'],filters.qualStatus,"RawLeads.setFilter('qualStatus',this.value)")}
        <input type="date" class="inline-date text-xs" value="${filters.dateFrom}" onchange="RawLeads.setFilter('dateFrom',this.value)" title="From">
        <input type="date" class="inline-date text-xs" value="${filters.dateTo}" onchange="RawLeads.setFilter('dateTo',this.value)" title="To">
        ${UI.btn('Clear',"RawLeads.clearFilters()",'ghost','sm')}
      </div>

      <div class="bg-navy-700 border border-navy-500 rounded-xl overflow-hidden flex-1 flex flex-col min-h-0">
        <div class="overflow-x-auto overflow-y-auto flex-1">
          <table class="w-full">
            ${UI.th(['Lead ID','Customer','Phone','Email','Job Type','Received','Qual Status','Progress','Action'])}
            <tbody id="rl-tbody">${renderRows()}</tbody>
          </table>
        </div>
      </div>`;
  }

  function renderRows() {
    const leads = applyFilters(App.getLeads());
    if (!leads.length) return UI.emptyRow(9,'<i class="fa-solid fa-inbox mr-2"></i>No leads match your filters');
    return leads.map(l => {
      const dup = l._isDuplicate;
      return `<tr class="${dup?'opacity-60':''} hover:bg-navy-600/30 transition-colors border-b border-navy-800/40">
        ${UI.td(`<span class="font-mono text-blue-400">${l.id}</span>`)}
        ${UI.td(`<span class="font-medium text-slate-200">${l.name}</span>`)}
        ${UI.td(`<span class="font-mono text-xs">${l.phone}</span>`)}
        ${UI.td(`<span class="text-slate-400 text-xs">${l.email||'—'}</span>`)}
        ${UI.td(`<span class="text-xs">${l.jobType}</span>`)}
        ${UI.td(`<span class="text-slate-400">${l.dateReceived}</span>`)}
        ${UI.td(dupBadge(l))}
        ${UI.td(App.progressBadge(l.progress))}
        <td class="px-3 py-2.5 border-b border-navy-800 whitespace-nowrap">
          ${UI.btn('<i class="fa-solid fa-eye mr-1"></i>Review',`Modals.openLeadDetail('${l.id}')`,'secondary','sm')}
          <button onclick="App.confirm('Delete lead ${l.id}?',()=>{App.deleteLead('${l.id}');RawLeads.render();})" class="ml-1 px-2 py-1 rounded text-[11px] text-slate-500 hover:text-red-400 transition-colors" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
        </td>
      </tr>`;
    }).join('');
  }

  function dupBadge(l) {
    if (l._isDuplicate && l.qualStatus !== 'Assigned' && l.qualStatus !== 'Qualified') {
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-900/25 text-amber-300 border border-amber-700/40"><i class="fa-solid fa-copy text-[9px]"></i>Duplicate</span>`;
    }
    return App.qualBadge(l.qualStatus);
  }

  function applyFilters(leads) {
    return leads.filter(l => {
      const q = filters.search.toLowerCase();
      if (q && !l.name.toLowerCase().includes(q) && !l.phone.includes(q) && !(l.email||'').toLowerCase().includes(q)) return false;
      if (filters.county && l.county !== filters.county) return false;
      if (filters.jobType && l.jobType !== filters.jobType) return false;
      if (filters.qualStatus && l.qualStatus !== filters.qualStatus) return false;
      if (filters.dateFrom && l.dateReceived < filters.dateFrom) return false;
      if (filters.dateTo && l.dateReceived > filters.dateTo) return false;
      return true;
    });
  }

  function setFilter(key, val) {
    filters[key] = val;
    const tbody = document.getElementById('rl-tbody');
    if (tbody) tbody.innerHTML = renderRows();
  }

  function clearFilters() { filters={county:'',jobType:'',qualStatus:'',search:'',dateFrom:'',dateTo:''}; render(); }

  // ── Multi-Step Wizard ────────────────────────────────────────────────────────
  function openAddModal() {
    _step = 1;
    _form = {};
    _showStep();
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function _showStep() {
    document.getElementById('modal-overlay').innerHTML = _buildWizard();
  }

  function _buildWizard() {
    const steps = ['Job Type','Timeline','Location','Description','Contact','WhatsApp','Submit'];
    const pct = Math.round((_step / TOTAL_STEPS) * 100);

    return `
    <div class="bg-navy-700 border border-navy-500 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col" style="max-height:92vh">
      <!-- Header -->
      <div class="px-6 pt-6 pb-4 border-b border-navy-600 flex-shrink-0">
        <div class="flex items-center justify-between mb-3">
          <div>
            <p class="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Step ${_step} of ${TOTAL_STEPS}</p>
            <h2 class="font-display text-lg font-bold text-white mt-0.5">${_stepTitle()}</h2>
          </div>
          <button onclick="Modals.close()" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all flex-shrink-0">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <!-- Progress bar -->
        <div class="w-full bg-navy-800 rounded-full h-1.5">
          <div class="h-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500" style="width:${pct}%"></div>
        </div>
        <!-- Step dots -->
        <div class="flex gap-1.5 mt-3">
          ${steps.map((_,i) => `<div class="flex-1 h-0.5 rounded-full transition-all duration-300 ${i < _step ? 'bg-blue-500' : 'bg-navy-600'}"></div>`).join('')}
        </div>
      </div>

      <!-- Body -->
      <div class="p-6 overflow-y-auto flex-1">${_stepBody()}</div>

      <!-- Footer -->
      <div class="px-6 py-4 border-t border-navy-600 flex items-center justify-between flex-shrink-0">
        <button onclick="RawLeads.prevStep()"
          class="px-4 py-2 rounded-lg text-sm font-semibold border border-navy-500 text-slate-400 hover:text-slate-100 hover:border-slate-500 transition-all ${_step===1?'invisible':''}">
          <i class="fa-solid fa-arrow-left mr-1.5"></i>Back
        </button>
        ${_step < TOTAL_STEPS
          ? `<button onclick="RawLeads.nextStep()" class="px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-lg shadow-blue-900/40">
              Next <i class="fa-solid fa-arrow-right ml-1.5"></i>
             </button>`
          : `<button onclick="RawLeads.submitLead()" class="px-5 py-2 rounded-lg text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-lg shadow-emerald-900/40">
              <i class="fa-solid fa-paper-plane mr-1.5"></i>Submit Lead
             </button>`
        }
      </div>
    </div>`;
  }

  function _stepTitle() {
    return ['What work do you need done?','When are you looking to start?',
      'What area are you in?','Describe the work needed',
      'Contact Information','WhatsApp Consent','Review & Submit'][_step - 1];
  }

  function _stepBody() {
    const JT = App.getSettings().jobTypes;
    const icons = {'Garden Tidy Up / Clean Up':'fa-leaf','Grass Cutting Maintenance':'fa-scissors',
      'Patios and Paving':'fa-border-all','Full Garden Makeover':'fa-seedling','Fencing and Hedge Cutting':'fa-trowel'};
    // Use the wizard specific timelines for step 2
    const wizTimelines = ['ASAP','Within a few weeks','Just looking for a quote'];
    const tlIcons = {'ASAP':'fa-bolt','Within a few weeks':'fa-calendar-days','Just looking for a quote':'fa-file-invoice'};

    switch(_step) {
      case 1: return `
        <div class="grid grid-cols-1 gap-3">
          ${JT.map(jt => `
          <label class="radio-card ${_form.jobType===jt?'selected':''}" onclick="RawLeads.pick('jobType','${jt}')">
            <div class="w-9 h-9 rounded-xl bg-navy-700 flex items-center justify-center flex-shrink-0">
              <i class="fa-solid ${icons[jt]||'fa-wrench'} text-blue-400 text-sm"></i>
            </div>
            <span class="text-sm font-semibold text-slate-200">${jt}</span>
            ${_form.jobType===jt ? '<i class="fa-solid fa-circle-check text-blue-400 ml-auto"></i>' : '<i class="fa-regular fa-circle text-slate-600 ml-auto"></i>'}
          </label>`).join('')}
        </div>`;

      case 2: return `
        <div class="grid grid-cols-1 gap-3">
          ${wizTimelines.map(tl => `
          <label class="radio-card ${_form.timeline===tl?'selected':''}" onclick="RawLeads.pick('timeline','${tl}')">
            <div class="w-9 h-9 rounded-xl bg-navy-700 flex items-center justify-center flex-shrink-0">
              <i class="fa-solid ${tlIcons[tl]||'fa-clock'} text-emerald-400 text-sm"></i>
            </div>
            <span class="text-sm font-semibold text-slate-200">${tl}</span>
            ${_form.timeline===tl ? '<i class="fa-solid fa-circle-check text-emerald-400 ml-auto"></i>' : '<i class="fa-regular fa-circle text-slate-600 ml-auto"></i>'}
          </label>`).join('')}
        </div>`;

      case 3: return `
        <div class="flex flex-col gap-4">
          <p class="text-slate-400 text-sm">Enter your Eircode so we can match you with a local contractor.</p>
          <div class="flex flex-col gap-1.5">
            <label class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Eircode *</label>
            <input id="wiz-eircode" type="text" placeholder="e.g. A91 XP87"
              class="ctrl w-full text-sm py-3 px-4 uppercase tracking-widest font-mono"
              value="${_form.eircode||''}" oninput="RawLeads._save('eircode',this.value.toUpperCase())">
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">County</label>
            <select id="wiz-county" class="ctrl w-full text-sm py-2.5" onchange="RawLeads._save('county',this.value)">
              <option value="">— Select county —</option>
              ${App.getSettings().counties.map(c=>`<option value="${c}" ${_form.county===c?'selected':''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>`;

      case 4: return `
        <div class="flex flex-col gap-3">
          <p class="text-slate-400 text-sm">Give us a brief description of the work you need done.</p>
          <textarea id="wiz-desc" rows="6" placeholder="e.g. My back garden needs a full tidy up — overgrown grass, weeds, and a broken fence panel that needs replacing…"
            class="ctrl w-full text-sm py-3 px-4 resize-none leading-relaxed"
            oninput="RawLeads._save('jobDescription',this.value)">${_form.jobDescription||''}</textarea>
          <p class="text-[11px] text-slate-500">${(_form.jobDescription||'').length} characters</p>
        </div>`;

      case 5: return `
          <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-1.5">
            <label class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Full Name *</label>
            <input id="wiz-name" type="text" placeholder="e.g. Seán Murphy" class="ctrl w-full text-sm py-2.5 px-4"
              value="${_form.name||''}" oninput="RawLeads._save('name',this.value)">
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              <i class="fa-brands fa-whatsapp text-emerald-400 mr-1"></i>WhatsApp Number *
            </label>
            <input id="wiz-phone" type="tel" placeholder="e.g. 087 123 4567" class="ctrl w-full text-sm py-2.5 px-4"
              value="${_form.phone||''}" oninput="RawLeads._save('phone',this.value)">
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Email <span class="text-slate-600 normal-case">(optional)</span></label>
            <input id="wiz-email" type="email" placeholder="e.g. sean@email.com" class="ctrl w-full text-sm py-2.5 px-4"
              value="${_form.email||''}" oninput="RawLeads._save('email',this.value)">
          </div>
        </div>`;

      case 6: return `
        <div class="flex flex-col gap-5">
          <div class="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-5 flex flex-col items-center gap-3 text-center">
            <div class="w-14 h-14 rounded-2xl bg-emerald-900/40 flex items-center justify-center">
              <i class="fa-brands fa-whatsapp text-emerald-400 text-2xl"></i>
            </div>
            <div>
              <p class="font-display font-bold text-slate-100 text-base">Message Louth Landscaping</p>
              <p class="text-slate-400 text-xs mt-1">Send us a WhatsApp message so we can get back to you faster</p>
            </div>
          </div>
          <label class="flex items-start gap-3 cursor-pointer group">
            <div class="relative mt-0.5 flex-shrink-0">
              <input type="checkbox" id="wiz-wa-consent" class="sr-only peer" ${_form.whatsappConsent?'checked':''}
                onchange="RawLeads._save('whatsappConsent',this.checked)">
              <div class="w-5 h-5 rounded-md border-2 border-navy-500 bg-navy-800 peer-checked:bg-emerald-600 peer-checked:border-emerald-600 transition-all flex items-center justify-center">
                <i class="fa-solid fa-check text-white text-[10px] ${_form.whatsappConsent?'':'hidden'}" id="wa-check-icon"></i>
              </div>
            </div>
            <span class="text-sm text-slate-300 leading-relaxed">I agree to message <strong class="text-emerald-400">Louth Landscaping</strong> on WhatsApp and consent to being contacted about my enquiry.</span>
          </label>
        </div>`;

      case 7: return `
        <div class="flex flex-col gap-3">
          <p class="text-slate-400 text-sm mb-1">Review your submission before sending:</p>
          ${[
            ['Job Type',    _form.jobType,         'fa-leaf',          'text-blue-400'],
            ['Timeline',    _form.timeline,         'fa-clock',         'text-emerald-400'],
            ['Eircode',     _form.eircode,          'fa-location-dot',  'text-amber-400'],
            ['County',      _form.county,           'fa-map',           'text-slate-400'],
            ['Description', _form.jobDescription,   'fa-align-left',    'text-slate-400'],
            ['Name',        _form.name,             'fa-user',          'text-slate-300'],
            ['WhatsApp',    _form.phone,            'fa-phone',         'text-emerald-400'],
            ['Email',       _form.email||'—',       'fa-envelope',      'text-slate-400'],
            ['WhatsApp OK', _form.whatsappConsent?'Yes ✓':'No','fa-check','text-slate-400'],
          ].map(([k,v,icon,cls])=>`
          <div class="flex items-start gap-3 bg-navy-800/60 border border-navy-600 rounded-xl px-4 py-3">
            <i class="fa-solid ${icon} ${cls} text-xs mt-0.5 w-4 flex-shrink-0"></i>
            <div class="min-w-0">
              <div class="text-[10px] text-slate-500 uppercase tracking-wider">${k}</div>
              <div class="text-xs text-slate-200 mt-0.5 break-words">${v||'<span class="text-slate-600">Not provided</span>'}</div>
            </div>
          </div>`).join('')}
        </div>`;

      default: return '';
    }
  }

  function pick(field, val) {
    _form[field] = val;
    _showStep();
  }

  function _save(field, val) {
    _form[field] = val;
    // update char count live for description
    if (field === 'jobDescription') {
      const el = document.querySelector('#wiz-desc + p');
      if (el) el.textContent = val.length + ' characters';
    }
    // update checkbox icon live
    if (field === 'whatsappConsent') {
      const icon = document.getElementById('wa-check-icon');
      if (icon) icon.classList.toggle('hidden', !val);
    }
  }

  function nextStep() {
    // Validation per step
    if (_step === 1 && !_form.jobType)       { App.toast('Please select a job type','warning'); return; }
    if (_step === 2 && !_form.timeline)       { App.toast('Please select a timeline','warning'); return; }
    if (_step === 3 && !_form.eircode)        { App.toast('Please enter your Eircode','warning'); return; }
    if (_step === 4 && !_form.jobDescription) { App.toast('Please describe the work needed','warning'); return; }
    if (_step === 5 && (!_form.name || !_form.phone)) { App.toast('Name and WhatsApp number are required','warning'); return; }
    if (_step < TOTAL_STEPS) { _step++; _showStep(); }
  }

  function prevStep() {
    if (_step > 1) { _step--; _showStep(); }
  }

  function submitLead() {
    if (!_form.name || !_form.phone || !_form.jobType) { App.toast('Please complete all required fields','error'); return; }
    const id = App.nextLeadId();
    App.addLead({
      id, source: _form.source || 'Facebook', name: _form.name,
      phone: _form.phone, email: _form.email || '',
      county: _form.county || '', eircode: _form.eircode || '',
      jobType: _form.jobType, timeline: _form.timeline || '',
      jobDescription: _form.jobDescription || '',
      whatsappConsent: _form.whatsappConsent || false,
      priority: 'Medium', dateReceived: App.todayStr(),
      
      // New Pipeline defaults
      qualStatus: 'New', progress: 'New',
      budget: '', photosReceived: false, jobSize: '', qualTimeline: '',
      feedback: null, assignmentLog: [],

      outcome: 'Pending', status: 'New', // Legacy fields to prevent breaking if referenced
      notes: [], assignedContractor: null, dateAssigned: null,
      emailSent: false, jobValue: 0, lastUpdated: App.todayStr(), nextActionDate: ''
    });
    Modals.close();
    render();
    App.toast(`Lead ${id} added successfully ✓`);
  }

  return { render, setFilter, clearFilters, openAddModal, pick, _save, nextStep, prevStep, submitLead };
})();
