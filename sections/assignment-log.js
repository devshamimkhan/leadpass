// ─── ASSIGNMENT LOG (Tailwind) ────────────────────────────────────────────────
const AssignmentLog = (() => {

  function render() {
    const el = document.getElementById('section-assignment-log');
    const logs = App.getAssignmentLog();
    
    el.innerHTML = `
      ${UI.sectionHeader('Assignment Log','Complete audit history of all lead assignments',
        UI.btn('<i class="fa-solid fa-file-arrow-down mr-1.5"></i>Export CSV','AssignmentLog.exportCSV()','secondary'))}

      <div class="bg-navy-700 border border-navy-500 rounded-xl overflow-hidden flex-1 flex flex-col min-h-0 mt-4">
        <div class="overflow-x-auto overflow-y-auto flex-1">
          <table class="w-full">
            ${UI.th(['Date & Time','Contractor Assigned','Lead ID','Customer','Job Type','County','Credits Used'])}
            <tbody>
              ${logs.length ? logs.map(log => `
              <tr class="hover:bg-navy-600/30 transition-colors border-b border-navy-800/40">
                ${UI.td(`<span class="font-mono text-slate-300 text-xs">${log.dateTime}</span>`)}
                ${UI.td(`<span class="font-medium text-blue-400">${log.contractorName}</span>`)}
                ${UI.td(`<span class="font-mono text-blue-400 cursor-pointer hover:underline" onclick="Modals.openLeadDetail('${log.leadId}')">${log.leadId}</span>`)}
                ${UI.td(log.customerName)}
                ${UI.td(log.jobType)}
                ${UI.td(log.county)}
                ${UI.td(`<span class="font-semibold text-red-400">-${log.creditsUsed}</span>`)}
              </tr>`).join('') : UI.emptyRow(7, '<i class="fa-solid fa-clock-rotate-left mr-2"></i>No assignments logged yet')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function exportCSV() {
    const logs = App.getAssignmentLog();
    App.exportCSV(logs.map(l => ({
      dateTime: l.dateTime,
      contractorName: l.contractorName,
      leadId: l.leadId,
      customerName: l.customerName,
      jobType: l.jobType,
      county: l.county,
      creditsUsed: l.creditsUsed
    })), 'assignment-log.csv');
  }

  return { render, exportCSV };
})();
