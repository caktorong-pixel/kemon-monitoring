
export function renderDashboardOverview(root, {
  data,
  stat,
  sumSource,
  setCrumb,
  setPage
}) {
  setCrumb([{ label: 'Overview' }]);

  let totalLoad = data.ups.reduce(
    (a, x) => a + Object.values(sumSource(x, 'AC'))
      .reduce((u, v) => u + v, 0),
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
