
function num(v) {
  return Number.isFinite(Number(v)) ? Number(v) : 0;
}

function clean(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);
}

function fmt(value, digits = 1) {
  return num(value).toFixed(digits);
}

function imbalance(s) {
  const values = [s.R, s.S, s.T];
  const avg = values.reduce((a, b) => a + b, 0) / 3;

  if (!avg) return 0;

  return Math.max(
    ...values.map(v => Math.abs(v - avg))
  ) / avg * 100;
}

function occupancyClass(value) {
  return value <= 35
    ? 'occ-green'
    : value < 40
      ? 'occ-yellow'
      : 'occ-red';
}

function acOccupancy(s, capacity, voltage, unit = 'kVA') {
  if (!capacity) return null;

  const peak = Math.max(
    num(s.R),
    num(s.S),
    num(s.T)
  );

  if (unit === 'A') {
    return peak / capacity * 100;
  }

  const v = parseFloat(
    String(voltage || '400').replace(',', '.')
  );

  if (!v || !Number.isFinite(v)) return null;

  const kva = Math.sqrt(3) * v * peak / 1000;

  return kva / capacity * 100;
}

function phaseReadings(s) {
  return `
    <div class="phase-readings">
      <div class="phase-reading phase-r">
        <b>R</b>
        <strong>${fmt(s.R)}</strong>
        <small>A</small>
      </div>

      <div class="phase-reading phase-s">
        <b>S</b>
        <strong>${fmt(s.S)}</strong>
        <small>A</small>
      </div>

      <div class="phase-reading phase-t">
        <b>T</b>
        <strong>${fmt(s.T)}</strong>
        <small>A</small>
      </div>
    </div>
  `;
}

function occupancyMarkup(value) {
  if (value === null || !Number.isFinite(value)) {
    return '<span class="sub">Occupancy —</span>';
  }

  const cls = occupancyClass(value);
  const width = Math.max(0, Math.min(100, value));

  return `
    <div class="occ-value ${cls}">
      Occupancy ${fmt(value)}%
    </div>
    <div class="occ-track">
      <i class="${cls}" style="width:${width}%"></i>
    </div>
  `;
}

export function renderUPSInventory(root, {
  data,
  sumSource,
  onOpen,
  onEdit,
  onDelete
}) {
  const upsList = [...data.ups].sort((a, b) =>
    String(a.name || '').localeCompare(
      String(b.name || ''),
      undefined,
      { numeric: true }
    )
  );

  root.innerHTML = `
    <div class="sectionbar source-inventory-header">
      <div class="source-inventory-title">
        <div class="eyebrow">AC POWER SYSTEM</div>
        <h2>UPS Inventory</h2>
        <p>AC · Load R/S/T · Occupancy · Phase imbalance</p>
      </div>

      <div class="toolbar source-inventory-toolbar">
        <input
          id="upsInventorySearch"
          autocomplete="off"
          placeholder="Cari UPS..."
        >
        <button class="primary" id="addUPSButton">
          ＋ Tambah UPS
        </button>
      </div>
    </div>

    <div class="inventory-list-scroll">
      <div class="grid source-grid" id="upsInventoryList">
        ${upsList.map(ups => {
          const s = sumSource(data, ups, 'AC');

          const total = s.R + s.S + s.T;

          const unit = ups.capacityUnit || ups.unit || 'kVA';

          const occ = acOccupancy(
            s,
            ups.capacity,
            ups.voltage,
            unit
          );

          const slot = ups.sourceSlot || 'A';

          const slotClass = slot === 'B'
            ? 'source-b-card'
            : 'source-a-card';

          const imbalanceValue = imbalance(s);

          const imbalanceClass = imbalanceValue <= 10
            ? 'imbalance-good'
            : imbalanceValue <= 20
              ? 'imbalance-warning'
              : 'imbalance-danger';

          return `
            <div
              class="card clickable ${slotClass}"
              data-ups-card="${clean(ups.id)}"
            >
              <div class="cardtop">
                <div>
                  <h3>${clean(ups.name)}</h3>
                  <div class="sub">
                    ${clean(ups.location || 'Lokasi belum diisi')}
                  </div>
                </div>

                <span class="tag ${
                  slot === 'B' ? 'source-slot-b' : 'source-slot-a'
                }">
                  SOURCE ${clean(slot)}
                </span>
              </div>

              <div class="metrics">
                <div class="metric">
                  <small>KAP</small>
                  <b>
                    ${ups.capacity
                      ? clean(ups.capacity) + ' ' + clean(unit)
                      : '—'}
                  </b>
                </div>

                <div class="metric">
                  <small>LOAD</small>
                  <b>${fmt(total)} A</b>
                </div>

                <div class="metric">
                  <small>PHASE IMB.</small>
                  <b>
                    <span class="${imbalanceClass}">
                      ${fmt(imbalanceValue)}%
                    </span>
                  </b>
                </div>
              </div>

              <div class="sub">
                Tegangan AC:
                <b style="color:var(--txt)">
                  ${clean(ups.voltage || '400')} V
                </b>
              </div>

              ${phaseReadings(s)}
              ${occupancyMarkup(occ)}

              <div class="cardfoot">
                <span class="sub">
                  ${data.ipdus.filter(p => p.parentId === ups.id).length}
                  IPDU
                </span>

                <div class="actions">
                  <button class="small ghost" data-ups-edit>
                    Edit
                  </button>

                  <button class="small danger" data-ups-delete>
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('') || `
          <div class="empty">
            Belum ada data UPS.
          </div>
        `}
      </div>
    </div>
  `;

  root.querySelectorAll('[data-ups-card]').forEach(card => {
    const id = card.dataset.upsCard;

    card.addEventListener('click', () => {
      onOpen?.(id);
    });

    card.querySelector('[data-ups-edit]')
      ?.addEventListener('click', event => {
        event.stopPropagation();
        onEdit?.(id);
      });

    card.querySelector('[data-ups-delete]')
      ?.addEventListener('click', event => {
        event.stopPropagation();
        onDelete?.(id);
      });
  });

  root.querySelector('#upsInventorySearch')
    ?.addEventListener('input', event => {
      const query = event.target.value.toLowerCase();

      root.querySelectorAll('[data-ups-card]').forEach(card => {
        card.hidden = !card.textContent.toLowerCase().includes(query);
      });
    });

  root.querySelector('#addUPSButton')
    ?.addEventListener('click', () => {
      onEdit?.(null);
    });
}
