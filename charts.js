// ─── CHARTS MODULE — Premium Edition ─────────────────────────────────────────
const Charts = (() => {
  const instances = {};

  // Curated, harmonious palette
  const PALETTE = [
    '#3b82f6','#10b981','#f59e0b','#ef4444',
    '#8b5cf6','#06b6d4','#f97316','#84cc16','#ec4899','#14b8a6'
  ];

  // Semi-transparent fills for bars
  const PALETTE_BG = PALETTE.map(c => c + '30');
  const PALETTE_BD = PALETTE;

  function destroy(id) {
    if (instances[id]) { instances[id].destroy(); delete instances[id]; }
  }

  function groupBy(arr, key) {
    const map = {};
    arr.forEach(item => { const k = item[key]||'Unknown'; map[k]=(map[k]||0)+1; });
    return map;
  }

  function groupBySum(arr, key, vKey) {
    const map = {};
    arr.forEach(item => { const k = item[key]||'Unknown'; map[k]=(map[k]||0)+(item[vKey]||0); });
    return map;
  }

  // Shared tooltip & font config
  const tooltip = {
    backgroundColor: '#0f172a',
    titleColor: '#f1f5f9',
    bodyColor: '#94a3b8',
    borderColor: '#334155',
    borderWidth: 1,
    padding: 10,
    cornerRadius: 8,
    titleFont: { family: 'Inter', size: 12, weight: '600' },
    bodyFont:  { family: 'Inter', size: 11 },
  };

  const gridColor  = 'rgba(51,65,85,0.5)';   // navy-500 @ 50%
  const tickColor  = '#475569';
  const labelColor = '#94a3b8';

  function scaleX(extra={}) {
    return { grid:{color:gridColor,drawBorder:false}, ticks:{color:tickColor,font:{family:'Inter',size:10}}, ...extra };
  }
  function scaleY(extra={}) {
    return { grid:{color:gridColor,drawBorder:false}, ticks:{color:labelColor,font:{family:'Inter',size:10}}, ...extra };
  }

  // ── Horizontal bar — Leads by County ────────────────────────────────────────
  function renderCounty(leads) {
    const el = document.getElementById('chart-county');
    if (!el) return;
    destroy('county');
    const data   = groupBy(leads, 'county');
    const labels = Object.keys(data).sort((a,b)=>data[b]-data[a]);
    const values = labels.map(l=>data[l]);

    instances['county'] = new Chart(el, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Leads',
          data: values,
          backgroundColor: labels.map((_,i) => PALETTE[i % PALETTE.length] + '55'),
          borderColor:     labels.map((_,i) => PALETTE[i % PALETTE.length]),
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        indexAxis: 'y',
        animation: { duration: 600, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: { ...tooltip, callbacks: { label: ctx => ` ${ctx.parsed.x} leads` } }
        },
        scales: {
          x: scaleX({ beginAtZero: true, ticks:{...scaleX().ticks, stepSize:1} }),
          y: scaleY({ ticks:{...scaleY().ticks, color:'#cbd5e1'} })
        }
      }
    });
  }

  // ── Doughnut — Leads by Job Type (Premium) ───────────────────────────────────
  function renderJobType(leads) {
    const el = document.getElementById('chart-jobtype');
    if (!el) return;
    destroy('jobtype');

    const data   = groupBy(leads, 'jobType');
    const labels = Object.keys(data);
    const values = labels.map(l => data[l]);
    const total  = values.reduce((s,v) => s+v, 0);

    // Vibrant curated palette
    const colors = [
      '#3b82f6','#10b981','#f59e0b','#ef4444',
      '#8b5cf6','#06b6d4','#f97316','#ec4899','#84cc16','#14b8a6'
    ];

    // Center text plugin
    const centerPlugin = {
      id: 'centerText',
      afterDraw(chart) {
        const { ctx, chartArea: { top, bottom, left, right } } = chart;
        const cx = (left + right) / 2;
        const cy = (top  + bottom) / 2;
        ctx.save();
        // Total number
        ctx.font = 'bold 28px Inter, sans-serif';
        ctx.fillStyle = '#f1f5f9';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(total, cx, cy - 10);
        // Sub-label
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.letterSpacing = '1px';
        ctx.fillText('TOTAL LEADS', cx, cy + 14);
        ctx.restore();
      }
    };

    instances['jobtype'] = new Chart(el, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: labels.map((_,i) => colors[i % colors.length] + 'cc'),
          borderColor:     labels.map((_,i) => colors[i % colors.length]),
          borderWidth: 2.5,
          hoverOffset: 14,
          spacing: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        animation: { animateRotate: true, animateScale: true, duration: 800, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },   // replaced by custom HTML legend
          tooltip: {
            ...tooltip,
            callbacks: {
              label: ctx => {
                const pct = ((ctx.parsed / total) * 100).toFixed(1);
                return `  ${ctx.label}: ${ctx.parsed} leads (${pct}%)`;
              }
            }
          }
        }
      },
      plugins: [centerPlugin]
    });

    // ── Custom HTML legend ────────────────────────────────────────────────────
    const legendEl = document.getElementById('chart-jobtype-legend');
    if (!legendEl) return;
    legendEl.innerHTML = labels.map((lbl, i) => {
      const pct = total > 0 ? ((data[lbl] / total) * 100).toFixed(0) : 0;
      const clr = colors[i % colors.length];
      return `
      <div class="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-default">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background:${clr}"></span>
          <span class="text-xs text-slate-300 truncate font-medium">${lbl}</span>
        </div>
        <div class="flex items-center gap-2 flex-shrink-0">
          <span class="text-xs font-bold text-slate-200">${data[lbl]}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded-md font-semibold" style="background:${clr}22;color:${clr}">${pct}%</span>
        </div>
      </div>`;
    }).join('');
  }

  // ── Gradient bar helper ──────────────────────────────────────────────────────
  function gradientBar(ctx, canvas, color) {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, color + 'cc');
    gradient.addColorStop(1, color + '15');
    return gradient;
  }

  // ── Revenue by County (vertical bar with gradient) ───────────────────────────
  function renderRevenueCounty(wonLeads) {
    const el = document.getElementById('chart-rev-county');
    if (!el) return;
    destroy('revcounty');
    const data   = groupBySum(wonLeads, 'county', 'jobValue');
    const labels = Object.keys(data);
    const values = labels.map(l=>data[l]);
    const ctx    = el.getContext('2d');

    instances['revcounty'] = new Chart(el, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Revenue',
          data: values,
          backgroundColor: labels.map((_,i) => PALETTE[i%PALETTE.length]+'55'),
          borderColor:     labels.map((_,i) => PALETTE[i%PALETTE.length]),
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 600, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: { ...tooltip, callbacks: { label: ctx => ` £${ctx.parsed.y.toLocaleString()}` } }
        },
        scales: {
          x: scaleX(),
          y: scaleY({ ticks:{...scaleY().ticks, callback: v=>'£'+v.toLocaleString()} })
        }
      }
    });
  }

  // ── Revenue by Job Type (polar area) ────────────────────────────────────────
  function renderRevenueJobType(wonLeads) {
    const el = document.getElementById('chart-rev-jobtype');
    if (!el) return;
    destroy('revjobtype');
    const data   = groupBySum(wonLeads, 'jobType', 'jobValue');
    const labels = Object.keys(data);
    const values = labels.map(l=>data[l]);

    instances['revjobtype'] = new Chart(el, {
      type: 'polarArea',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: labels.map((_,i) => PALETTE[i%PALETTE.length]+'88'),
          borderColor:     labels.map((_,i) => PALETTE[i%PALETTE.length]),
          borderWidth: 2,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 700, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            position: 'right',
            labels: { color:'#94a3b8', font:{family:'Inter',size:11}, padding:14, usePointStyle:true }
          },
          tooltip: { ...tooltip, callbacks: { label: ctx => ` £${ctx.parsed.r.toLocaleString()}` } }
        },
        scales: {
          r: {
            grid: { color: gridColor },
            ticks: { display: false },
            pointLabels: { display: false },
          }
        }
      }
    });
  }

  // ── Revenue by Contractor (horizontal bar with gradient fill) ────────────────
  function renderRevenueContractor(wonLeads) {
    const el = document.getElementById('chart-rev-contractor');
    if (!el) return;
    destroy('revcontractor');
    const map = {};
    wonLeads.forEach(l => {
      const name = App.contractorName(l.assignedContractor);
      map[name] = (map[name]||0) + (l.jobValue||0);
    });
    const labels = Object.keys(map).sort((a,b)=>map[b]-map[a]);
    const values = labels.map(l=>map[l]);

    instances['revcontractor'] = new Chart(el, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Revenue',
          data: values,
          backgroundColor: labels.map((_,i)=>PALETTE[i%PALETTE.length]+'55'),
          borderColor:     labels.map((_,i)=>PALETTE[i%PALETTE.length]),
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        indexAxis: 'y',
        animation: { duration: 600, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: { ...tooltip, callbacks: { label: ctx => ` £${ctx.parsed.x.toLocaleString()}` } }
        },
        scales: {
          x: scaleX({ ticks:{...scaleX().ticks, callback:v=>'£'+v.toLocaleString()} }),
          y: scaleY({ ticks:{...scaleY().ticks, color:'#cbd5e1'} })
        }
      }
    });
  }

  return { renderCounty, renderJobType, renderRevenueCounty, renderRevenueJobType, renderRevenueContractor };
})();
