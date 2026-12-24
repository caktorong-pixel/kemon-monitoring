
export function renderDashboardOverview(root, {
  data,
  stat,
  sumSource,
  setCrumb,
  setPage
}) {
  setCrumb([{ label: 'Overview' }]);

 const upsLoads = data.ups.map(ups => {
  const load = sumSource(ups, 'AC');

  return {
    name: ups.name,
    R: load.R,
    S: load.S,
    T: load.T,
    total: load.R + load.S + load.T
  };
});

const totalR = upsLoads.reduce((sum, x) => sum + x.R, 0);
const totalS = upsLoads.reduce((sum, x) => sum + x.S, 0);
const totalT = upsLoads.reduce((sum, x) => sum + x.T, 0);
const totalLoad = totalR + totalS + totalT;

// Tambahan perhitungan LOAD dan OCCUPANCY UPS
const upsPowerSummary = upsLoads.map(ups => {
  const source = data.ups.find(x => x.name === ups.name);

  const voltage = parseFloat(
    String(source?.voltage || '').replace(',', '.')
  );

  const capacity = Number(source?.capacity) || 0;

  const peakCurrent = Math.max(ups.R, ups.S, ups.T);

  const loadKVA =
    voltage > 0
      ? (Math.sqrt(3) * voltage * peakCurrent) / 1000
      : null;

  const occupancy =
    loadKVA !== null && capacity > 0
      ? (loadKVA / capacity) * 100
      : null;

  return {
    name: ups.name,
    loadKVA,
    occupancy
  };
});

const totalKVA = upsPowerSummary.reduce(
  (sum, ups) => sum + (ups.loadKVA ?? 0),
  0
);

  root.innerHTML = `
    <div class="stats">
      ${stat('UPS', data.ups.length)}
      ${stat('RECTIFIER', data.rectifiers.length)}
      ${stat('IPDU / DCPDU', data.ipdus.length + data.dcpdus.length)}
      ${stat('PANEL PAC', (data.coolingPanels || []).length)}
      ${stat('MCB / PERANGKAT', data.mcbs.length + ' / ' + data.devices.length)}
    </div>
<div class="panel" style="padding:14px;margin-bottom:16px">
  <h3>RINGKASAN BEBAN UPS</h3>

  <div class="stats">
    ${stat('TOTAL R', totalR.toFixed(2) + ' A')}
    ${stat('TOTAL S', totalS.toFixed(2) + ' A')}
    ${stat('TOTAL T', totalT.toFixed(2) + ' A')}
    
    ${stat('TOTAL BEBAN', totalLoad.toFixed(2) + ' A')}
  </div>
</div>

<div class="panel" style="padding:14px;margin-bottom:16px">
  <h3>UPS LOAD & OCCUPANCY</h3>

  <div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr>
          <th style="text-align:left;padding:10px">UPS</th>
          <th style="text-align:right;padding:10px">LOAD</th>
          <th style="text-align:right;padding:10px">OCCUPANCY</th>
        </tr>
      </thead>
      <tbody>
        ${upsPowerSummary.map(ups => `
          <tr>
            <td style="padding:10px;border-top:1px solid var(--border)">
              ${ups.name}
            </td>
            <td style="text-align:right;padding:10px;border-top:1px solid var(--border)">
              ${ups.loadKVA === null ? '-' : ups.loadKVA.toFixed(2) + ' kVA'}
            </td>
            <td style="text-align:right;padding:10px;border-top:1px solid var(--border)">
              ${ups.occupancy === null ? '-' : ups.occupancy.toFixed(2) + ' %'}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
</div>


    <div class="sectionbar">
      <div>
        <h2>Power systems</h2>
        <p>AC dan DC dikelola terpisah, tetapi perangkat dapat memiliki dua sumber dari sistem berbeda.</p>
      </div>
    </div>

    <div class="grid">
      ${homeTile('⚡', 'AC INVENTORY', 'UPS → IPDU → MCB', 'ac', 'ac')}
      ${homeTile('⎓', 'DC INVENTORY', 'Rectifier → DCPDU → MCB', 'dc', 'dc')}
      ${homeTile('▤', 'RACK & SERVICE', 'Rack, perangkat, Source A dan B', 'rack', 'rack')}
      ${homeTile('⌘', 'TOPOLOGY', 'Peta hubungan sumber listrik', 'topology', 'topology')}
      ${homeTile('＋', 'SURVEY PENAMBAHAN', 'Simulasi before / after UPS & Rectifier', 'survey', 'survey')}
    </div>

    <div class="notice">
      Occupancy ditampilkan pada UPS, IPDU, Rectifier, DCPDU, dan MCB.
      Warna: hijau 0–35%, kuning >35–<40%, merah ≥40%.
      Untuk DC, tegangan wajib diisi dan ditampilkan pada kartu.
      Data contoh awal dapat diedit atau diganti dengan data inventori aktual.
    </div>

    <div class="sectionbar">
      <div>
        <h2>Ringkasan data</h2>
        <p>Jumlah item yang tersimpan pada browser ini.</p>
      </div>
    </div>

    <div class="panel" style="padding:14px">
      <div class="sub">
        Total perangkat dengan Source A atau B:
        <b style="color:var(--txt)">
          ${data.devices.filter(x => x.sourceA || x.sourceB).length}
        </b>
        · Rack terdaftar:
        <b style="color:var(--txt)">${data.racks.length}</b>
        · MCB belum ditentukan fase:
        <b style="color:var(--txt)">
          ${data.mcbs.filter(m => m.system === 'AC' && m.type === '1P' && !m.phase).length}
        </b>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-dashboard-page]').forEach(card => {
  card.addEventListener('click', () => {
    setPage(card.dataset.dashboardPage);
  });
});

  function homeTile(icon, title, desc, p, cl) {
    return `
      <div class="card clickable" data-dashboard-page="${p}">
        <div style="font-size:25px;margin-bottom:10px">${icon}</div>
        <h3>${title}</h3>
        <div class="sub">${desc}</div>
        <div class="cardfoot">
          <span class="sub">Buka menu</span>
          <b>→</b>
        </div>
      </div>
    `;
  }
}
