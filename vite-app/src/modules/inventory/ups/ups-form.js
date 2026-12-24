
function clean(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);
}

function numberOrNull(value) {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}

export function buildUPSRecord(existing, values, uid) {
  const obj = {
    ...(existing || {}),
    ...values,
    id: existing?.id || uid()
  };

  obj.capacity = numberOrNull(obj.capacity);
  obj.load = numberOrNull(obj.load);

  obj.loadUnit =
    obj.loadUnit || obj.capacityUnit || 'kVA';

  obj.sourceSlot =
    values.sourceSlot === 'B' ? 'B' : 'A';

  obj.unit = obj.capacityUnit || 'kVA';
  obj.capacityUnit = obj.unit;

  return obj;
}

export function renderUPSForm(container, {
  item = {},
  onSave,
  onCancel
} = {}) {
  const editing = Boolean(item.id);

  const capacityUnit = item.capacityUnit || 'kVA';

  const loadUnit =
    item.loadUnit || item.capacityUnit || 'kVA';

  container.innerHTML = `
    <div class="panel" style="padding:18px;margin-bottom:16px">

      <div class="sectionbar">
        <div>
          <div class="eyebrow">AC POWER SYSTEM</div>
          <h2>${editing ? 'Edit UPS' : 'Tambah UPS'}</h2>
          <p>Konfigurasi sumber dan kapasitas UPS</p>
        </div>
      </div>

      <form id="upsForm">
        <div class="formgrid">

          <div class="field full">
            <label>Nama *</label>
            <input
              name="name"
              type="text"
              value="${clean(item.name)}"
              required
            >
          </div>

          <div class="field full">
            <label>Source *</label>
            <select name="sourceSlot" required>
              <option value="A"
                ${((item.sourceSlot || 'A') === 'A') ? 'selected' : ''}>
                Source A — Merah
              </option>
              <option value="B"
                ${item.sourceSlot === 'B' ? 'selected' : ''}>
                Source B — Biru
              </option>
            </select>
          </div>

          <div class="field full">
            <label>Tegangan AC (V)</label>
            <input
              name="voltage"
              type="number"
              step="any"
              value="${clean(item.voltage || 400)}"
            >
          </div>

          <div class="field">
            <label>Kapasitas</label>
            <input
              name="capacity"
              type="number"
              step="any"
              value="${clean(item.capacity ?? '')}"
            >
          </div>

          <div class="field">
            <label>Satuan kapasitas</label>
            <select name="capacityUnit">
              <option value="kVA"
                ${capacityUnit === 'kVA' ? 'selected' : ''}>
                kVA
              </option>
              <option value="A"
                ${capacityUnit === 'A' ? 'selected' : ''}>
                Ampere (A)
              </option>
            </select>
          </div>

          <div class="field">
            <label>Load langsung (opsional)</label>
            <input
              name="load"
              type="number"
              step="any"
              value="${clean(item.load ?? '')}"
            >
          </div>

          <div class="field">
            <label>Satuan load</label>
            <select name="loadUnit">
              <option value="kVA"
                ${loadUnit === 'kVA' ? 'selected' : ''}>
                kVA
              </option>
              <option value="A"
                ${loadUnit === 'A' ? 'selected' : ''}>
                Ampere (A)
              </option>
            </select>
          </div>

          <div class="field full">
            <label>Lokasi / Lantai</label>
            <input
              name="location"
              type="text"
              value="${clean(item.location)}"
            >
          </div>

        </div>

        <div class="modalfoot" style="margin-top:18px">
          <button type="button" class="ghost" id="cancelUPSForm">
            Batal
          </button>

          <button type="submit" class="primary">
            Simpan UPS
          </button>
        </div>
      </form>
    </div>
  `;

  const form = container.querySelector('#upsForm');

  form.addEventListener('submit', event => {
    event.preventDefault();

    const values = Object.fromEntries(
      new FormData(form).entries()
    );

    values.name = values.name.trim();
    values.location = values.location.trim();

    onSave?.(values, item);
  });

  container.querySelector('#cancelUPSForm')
    .addEventListener('click', () => {
      onCancel?.();
    });
}
