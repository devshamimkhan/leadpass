// ─── SETTINGS (Tailwind) ──────────────────────────────────────────────────────
const Settings = (() => {
  function render() {
    const el = document.getElementById('section-settings');
    const s = App.getSettings();
    el.innerHTML = `
      ${UI.sectionHeader('Settings','System configuration and preferences')}

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Counties -->
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-location-dot mr-2 text-blue-400"></i>Counties</h3>
          <div class="flex flex-wrap gap-1.5 mb-3">
            ${s.counties.map(c=>`<span class="tag-pill">${c}<button onclick="Settings.removeCounty('${c}')" class="ml-1 text-slate-500 hover:text-red-400 transition-colors">✕</button></span>`).join('')}
          </div>
          <div class="flex gap-2">
            <input class="inline-date flex-1 text-xs" id="new-county" placeholder="New county…">
            ${UI.btn('Add','Settings.addCounty()','secondary','sm')}
          </div>
        </div>

        <!-- Job Types -->
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-wrench mr-2 text-slate-400"></i>Job Types</h3>
          <div class="flex flex-wrap gap-1.5 mb-3">
            ${s.jobTypes.map(j=>`<span class="tag-pill">${j}<button onclick="Settings.removeJobType('${j}')" class="ml-1 text-slate-500 hover:text-red-400 transition-colors">✕</button></span>`).join('')}
          </div>
          <div class="flex gap-2">
            <input class="inline-date flex-1 text-xs" id="new-jt" placeholder="New job type…">
            ${UI.btn('Add','Settings.addJobType()','secondary','sm')}
          </div>
        </div>

        <!-- Thresholds -->
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-sliders mr-2 text-slate-400"></i>Thresholds</h3>
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs text-slate-400 font-medium">Low Credit Threshold</label>
              <p class="text-[11px] text-slate-500">Contractors at or below this count get an amber warning</p>
              <input type="number" class="inline-date text-xs w-24" id="credit-threshold" value="${s.lowCreditThreshold}" min="1" max="20">
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs text-slate-400 font-medium">Follow-Up Reminder Days</label>
              <p class="text-[11px] text-slate-500">Days before next action date to trigger overdue alerts</p>
              <input type="number" class="inline-date text-xs w-24" id="reminder-days" value="${s.followUpReminderDays}" min="0" max="30">
            </div>
            ${UI.btn('Save Thresholds','Settings.saveThresholds()','primary')}
          </div>
        </div>

        <!-- Data Management -->
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-4"><i class="fa-solid fa-database mr-2 text-slate-400"></i>Data Management</h3>
          <div class="flex flex-col gap-3">
            ${UI.btn('<i class="fa-solid fa-file-export mr-1.5"></i>Export All Data (JSON)','Settings.exportAll()','secondary')}
            ${UI.btn('<i class="fa-solid fa-triangle-exclamation mr-1.5"></i>Reset All Data','App.confirm(\'Reset ALL data to defaults? This cannot be undone.\',Settings.resetData)','danger')}
          </div>
        </div>

        <!-- Email Template -->
        <div class="bg-navy-700 border border-navy-500 rounded-xl p-5 lg:col-span-2">
          <h3 class="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-3"><i class="fa-solid fa-envelope mr-2 text-slate-400"></i>Email Template</h3>
          <p class="text-[11px] text-slate-500 mb-3">
            Merge tags:
            <code class="px-1.5 py-0.5 bg-navy-800 rounded text-blue-400">{{contractor_name}}</code>
            <code class="px-1.5 py-0.5 bg-navy-800 rounded text-blue-400">{{lead_name}}</code>
            <code class="px-1.5 py-0.5 bg-navy-800 rounded text-blue-400">{{job_type}}</code>
            <code class="px-1.5 py-0.5 bg-navy-800 rounded text-blue-400">{{county}}</code>
            <code class="px-1.5 py-0.5 bg-navy-800 rounded text-blue-400">{{phone}}</code>
            <code class="px-1.5 py-0.5 bg-navy-800 rounded text-blue-400">{{email}}</code>
          </p>
          <textarea id="email-template" rows="10"
            class="w-full bg-navy-800 border border-navy-500 rounded-lg px-3 py-2.5 text-xs text-slate-300 font-mono leading-relaxed outline-none resize-y focus:border-blue-600/60"
          >${s.emailTemplate}</textarea>
          <div class="mt-3">${UI.btn('Save Template','Settings.saveEmailTemplate()','primary')}</div>
        </div>
      </div>`;
  }

  function addCounty() {
    const val=document.getElementById('new-county')?.value.trim();
    if(!val) return;
    const s=App.getSettings();
    if(s.counties.includes(val)){App.toast('Already exists','warning');return;}
    s.counties.push(val); App.save(); render(); App.toast(`"${val}" added ✓`);
  }
  function removeCounty(val) {
    const s=App.getSettings(); s.counties=s.counties.filter(c=>c!==val); App.save(); render();
  }
  function addJobType() {
    const val=document.getElementById('new-jt')?.value.trim();
    if(!val) return;
    const s=App.getSettings();
    if(s.jobTypes.includes(val)){App.toast('Already exists','warning');return;}
    s.jobTypes.push(val); App.save(); render(); App.toast(`"${val}" added ✓`);
  }
  function removeJobType(val) {
    const s=App.getSettings(); s.jobTypes=s.jobTypes.filter(j=>j!==val); App.save(); render();
  }
  function saveThresholds() {
    const s=App.getSettings();
    s.lowCreditThreshold=parseInt(document.getElementById('credit-threshold')?.value)||3;
    s.followUpReminderDays=parseInt(document.getElementById('reminder-days')?.value)||3;
    App.save(); App.toast('Settings saved ✓');
  }
  function saveEmailTemplate() {
    const s=App.getSettings(); s.emailTemplate=document.getElementById('email-template')?.value||'';
    App.save(); App.toast('Template saved ✓');
  }
  function exportAll() {
    const blob=new Blob([JSON.stringify(App.getState(),null,2)],{type:'application/json'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='crm-backup.json'; a.click();
    App.toast('Data exported ✓');
  }
  function resetData() { localStorage.removeItem('crm_state'); location.reload(); }

  return {render,addCounty,removeCounty,addJobType,removeJobType,saveThresholds,saveEmailTemplate,exportAll,resetData};
})();
