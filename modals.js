// ─── MODALS (Tailwind) ────────────────────────────────────────────────────────
const Modals = (() => {

  function close() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-overlay').innerHTML = '';
    document.getElementById('slide-panel').classList.remove('open');
    document.getElementById('slide-panel').innerHTML = '';
  }

  function openLeadDetail(id) {
    const l = App.getLead(id);
    if (!l) return;
    const contractors = App.getContractors().filter(c=>c.counties.includes(l.county)&&c.status==='Active');
    const threshold = App.getSettings().lowCreditThreshold;

    document.getElementById('modal-overlay').innerHTML = `
      <div class="bg-navy-700 border border-navy-500 rounded-xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        <div class="flex items-center justify-between px-5 py-4 border-b border-navy-500 flex-shrink-0">
          <h2 class="font-display font-bold text-slate-100">Lead Detail — ${l.id}</h2>
          <button onclick="Modals.close()" class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"><i class="fa-solid fa-xmark text-sm"></i></button>
        </div>
        <div class="flex flex-col lg:flex-row flex-1 overflow-hidden">

          <!-- LEFT -->
          <div class="flex-1 p-5 overflow-y-auto border-b lg:border-b-0 lg:border-r border-navy-500">

            <!-- Core info grid -->
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Lead Information</p>
            <div class="grid grid-cols-2 gap-2 mb-4">
              ${[['ID',`<span class="font-mono text-blue-400">${l.id}</span>`],
                 ['Customer',`<span class="font-semibold">${l.name}</span>`],
                 ['WhatsApp',`<span class="font-mono">${l.phone}</span>`],
                 ['Email',l.email||'—'],
                 ['Eircode',l.eircode?`<span class="font-mono font-bold text-amber-300">${l.eircode}</span>`:'—'],
                 ['County',l.county||'—'],
                 ['Received',l.dateReceived],
                 ['Status',UI.statusBadge(l.status)]
               ].map(([k,v])=>`<div class="bg-navy-800 border border-navy-800 rounded-lg p-2.5">
                 <div class="text-[10px] text-slate-500 uppercase tracking-wider mb-1">${k}</div>
                 <div class="text-xs text-slate-200">${v}</div>
               </div>`).join('')}
            </div>

            <!-- Landscaping specific -->
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Job Details</p>
            <div class="grid grid-cols-2 gap-2 mb-4">
              <div class="bg-navy-800 border border-navy-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Job Type</div>
                <div class="text-xs text-slate-200 font-semibold">${l.jobType||'—'}</div>
              </div>
              <div class="bg-navy-800 border border-navy-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Timeline</div>
                <div class="text-xs">
                  ${l.timeline ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-900/30 text-emerald-300 border border-emerald-800/40">${l.timeline}</span>` : '—'}
                </div>
              </div>
              <div class="col-span-2 bg-navy-800 border border-navy-800 rounded-lg p-2.5">
                <div class="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Job Description</div>
                <p class="text-xs text-slate-300 leading-relaxed">${l.jobDescription||'<span class="text-slate-600">No description provided</span>'}</p>
              </div>
            </div>

            <!-- Notes -->
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Notes Log</p>
            <div class="flex flex-col gap-2 max-h-36 overflow-y-auto mb-3" id="detail-notes-log">
              ${renderNotesList(l.notes)}
            </div>
            <div class="flex gap-2">
              <textarea id="detail-note-input" rows="2" placeholder="Add a note…"
                class="flex-1 bg-navy-800 border border-navy-500 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none resize-none focus:border-blue-600/60"></textarea>
              ${UI.btn('Add Note',`Modals.addNote('${id}','detail-note-input','detail-notes-log')`,'secondary','sm')}
            </div>
          </div>

          <!-- RIGHT -->
          <div class="w-full lg:w-80 p-5 overflow-y-auto flex-shrink-0">
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Assign Lead</p>
            ${l.assignedContractor?`<div class="mb-3 p-2.5 bg-navy-800 rounded-lg border border-navy-500 text-xs">
              <span class="text-slate-500">Currently: </span>
              <span class="text-blue-400 font-medium">${App.contractorName(l.assignedContractor)}</span>
            </div>`:''}
            ${contractors.length ? `
            <div class="flex flex-col gap-2 mb-3" id="contractor-select-list">
              ${contractors.map(c=>{
                const disabled=c.credits===0;
                return `<div class="contractor-card p-3 bg-navy-800 border border-navy-500 rounded-lg ${disabled?'opacity-50 cursor-not-allowed':'cursor-pointer hover:border-blue-600/50 transition-all'}"
                  data-id="${c.id}" ${disabled?'':` onclick="Modals.selectContractor('${c.id}','${id}')"`}>
                  <div class="flex justify-between items-center mb-1.5">
                    <span class="text-xs font-semibold text-slate-200">${c.name}</span>
                    ${UI.credBadge(c.credits, threshold)}
                  </div>
                  <div class="flex gap-3 text-[10px] text-slate-500">
                    <span>Conv: ${App.convRate(c)}%</span>
                    <span>This month: ${c.leadsThisMonth}</span>
                  </div>
                  ${c.credits===0?`<div class="mt-1.5 text-[10px] text-red-400 font-semibold">⛔ No credits</div>`:c.credits<=threshold?`<div class="mt-1.5 text-[10px] text-amber-400 font-semibold">⚠ Low credits</div>`:''}
                </div>`;
              }).join('')}
            </div>
            <div id="selected-c-info" class="hidden mb-3 p-2.5 bg-blue-950 border border-blue-600/30 rounded-lg text-xs text-blue-300">
              <span id="selected-c-name"></span> selected
            </div>
            ${UI.btn('Assign & Send Email',`Modals.confirmAssign('${id}')`,'primary')}
            ` : `<div class="text-center py-6 text-slate-500 text-xs">No active contractors cover <strong class="text-slate-400">${l.county}</strong></div>`}

            <details class="mt-4">
              <summary class="text-[11px] text-slate-500 cursor-pointer hover:text-slate-300 transition-colors flex items-center gap-1.5"><i class="fa-solid fa-envelope text-xs"></i> Preview Email</summary>
              <pre id="email-preview-box" class="mt-2 p-3 bg-navy-800 border border-navy-500 rounded-lg text-[10px] text-slate-400 font-mono leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">${buildEmailPreview(l,null)}</pre>
            </details>
          </div>
        </div>
      </div>`;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function openAssign(id) { openLeadDetail(id); }

  let _selectedId = null;
  function selectContractor(contractorId, leadId) {
    _selectedId = contractorId;
    document.querySelectorAll('.contractor-card').forEach(el=>{
      const sel = el.dataset.id===contractorId;
      el.classList.toggle('border-blue-500',sel);
      el.classList.toggle('bg-blue-950',sel);
      if(!sel){el.classList.remove('border-blue-500','bg-blue-950');}
    });
    const c=App.getContractor(contractorId); const l=App.getLead(leadId);
    document.getElementById('selected-c-name').textContent=c.name;
    document.getElementById('selected-c-info').classList.remove('hidden');
    const prev=document.getElementById('email-preview-box');
    if(prev) prev.textContent=buildEmailPreview(l,c);
  }

  function confirmAssign(leadId) {
    if(!_selectedId){App.toast('Select a contractor first','warning');return;}
    App.assignLead(leadId,_selectedId); _selectedId=null; close();
    App.navigate(App.getState().currentSection);
  }

  function buildEmailPreview(l,c) {
    let t=App.getSettings().emailTemplate;
    t=t.replace(/{{contractor_name}}/g,c?c.name:'[Contractor]');
    t=t.replace(/{{lead_name}}/g,l.name);
    t=t.replace(/{{job_type}}/g,l.jobType);
    t=t.replace(/{{county}}/g,l.county);
    t=t.replace(/{{phone}}/g,l.phone);
    t=t.replace(/{{email}}/g,l.email);
    return t;
  }

  function openNotes(leadId) {
    const l=App.getLead(leadId);
    const panel=document.getElementById('slide-panel');
    panel.innerHTML=`
      <div class="flex items-center justify-between pb-4 border-b border-navy-500 mb-4">
        <h3 class="font-display font-bold text-slate-100 text-base flex items-center gap-2"><i class="fa-solid fa-note-sticky text-blue-400"></i> Notes — ${l.name}</h3>
        <button onclick="Modals.close()" class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"><i class="fa-solid fa-xmark text-sm"></i></button>
      </div>
      <div class="flex flex-col gap-2 flex-1 overflow-y-auto min-h-0 mb-4" id="slide-notes-log">
        ${renderNotesList(l.notes)}
      </div>
      <div class="flex gap-2 flex-shrink-0">
        <textarea id="slide-note-input" rows="3" placeholder="Add a timestamped note…"
          class="flex-1 bg-navy-800 border border-navy-500 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none resize-none focus:border-blue-600/60"></textarea>
        ${UI.btn('Add',`Modals.addNote('${leadId}','slide-note-input','slide-notes-log')`,'primary','sm')}
      </div>`;
    panel.classList.add('open');
  }

  function renderNotesList(notes) {
    if(!notes||!notes.length) return `<div class="text-center py-4 text-slate-500 text-xs">No notes yet</div>`;
    return notes.map(n=>`<div class="bg-navy-800 border border-navy-500 rounded-lg p-3">
      <div class="text-[10px] text-slate-500 font-mono mb-1">${n.ts}</div>
      <p class="text-xs text-slate-300 leading-relaxed">${n.text}</p>
    </div>`).join('');
  }

  function addNote(leadId, inputId, logId) {
    const text=document.getElementById(inputId)?.value.trim();
    if(!text){App.toast('Enter a note','warning');return;}
    const l=App.getLead(leadId);
    const notes=[...(l.notes||[]),{text,ts:App.nowStr()}];
    App.updateLead(leadId,{notes});
    document.getElementById(inputId).value='';
    const logEl=document.getElementById(logId);
    if(logEl) logEl.innerHTML=renderNotesList(notes);
    App.toast('Note added ✓');
  }

  function openReassign(leadId) {
    const l=App.getLead(leadId);
    const contractors=App.getContractors().filter(c=>c.status==='Active');
    const threshold=App.getSettings().lowCreditThreshold;
    document.getElementById('modal-overlay').innerHTML=`
      <div class="bg-navy-700 border border-navy-500 rounded-xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div class="flex items-center justify-between px-5 py-4 border-b border-navy-500">
          <h2 class="font-display font-bold text-slate-100">Reassign — ${leadId}</h2>
          <button onclick="Modals.close()" class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"><i class="fa-solid fa-xmark text-sm"></i></button>
        </div>
        <div class="p-5 flex flex-col gap-4">
          <p class="text-xs text-slate-400">Currently: <span class="text-blue-400 font-medium">${App.contractorName(l.assignedContractor)}</span></p>
          <div class="flex flex-col gap-1.5">
            <label class="text-[11px] text-slate-400 font-medium">Select New Contractor</label>
            <select class="inline-date w-full text-xs" id="reassign-select">
              <option value="">— Select contractor —</option>
              ${contractors.map(c=>`<option value="${c.id}" ${c.credits===0?'disabled':''}>
                ${c.name} — ${c.credits} credits${c.credits<=threshold?' ⚠':''}
              </option>`).join('')}
            </select>
          </div>
        </div>
        <div class="px-5 py-4 border-t border-navy-500 flex gap-2 justify-end">
          ${UI.btn('Cancel',"Modals.close()",'ghost')}
          ${UI.btn('Reassign & Resend',`Modals.applyReassign('${leadId}')`,'primary')}
        </div>
      </div>`;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }

  function applyReassign(leadId) {
    const sel=document.getElementById('reassign-select')?.value;
    if(!sel){App.toast('Select a contractor','warning');return;}
    App.assignLead(leadId,sel); close();
    App.toast(`Lead ${leadId} reassigned ✓`);
    App.navigate(App.getState().currentSection);
  }

  return {close,openLeadDetail,openAssign,selectContractor,confirmAssign,openNotes,addNote,openReassign,applyReassign};
})();
