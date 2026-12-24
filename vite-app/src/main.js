


import './styles/base.css';
import './style.css';

import { initSplash } from './modules/splash.js';
import { initAuth } from './modules/auth/auth.js';

import {
  loadData,
  saveData,
  blank,
  uid
} from './modules/core/data-store.js';

import { renderDashboardOverview } from './modules/dashboard/dashboard.js';
import { sumSource } from './modules/dashboard/dashboard-helpers.js';

import { renderUPSInventory } from './modules/inventory/ups/ups-view.js';

import {
  buildUPSRecord,
  renderUPSForm
} from './modules/inventory/ups/ups-form.js';

const app = document.querySelector('#app');

if (!app) {
  throw new Error('Elemen #app tidak ditemukan');
}

export const appData = loadData(blank);

export function saveAppData() {
  return saveData(appData);
}

function stat(label, value) {
  return `<div class="stat"><span>${label}</span><strong>${value}</strong></div>`;
}

// Activity Log mengikuti struktur KEMON asli.
function logActivity(action, category, object, before = null, after = null) {
  if (!Array.isArray(appData.activityLogs)) {
    appData.activityLogs = [];
  }

  appData.activityLogs.unshift({
    id: uid(),
    timestamp: new Date().toISOString(),
    user: window.ttcCurrentUser || 'Local User',
    action,
    category,
    object: String(object || '—'),
    before: before == null ? null : JSON.parse(JSON.stringify(before)),
    after: after == null ? null : JSON.parse(JSON.stringify(after))
  });

  if (appData.activityLogs.length > 5000) {
    appData.activityLogs.length = 5000;
  }
}

function showDashboard(user) {
  console.log('Login berhasil:', user.email);

  function openPage(page) {
    if (page === 'ac') {
      showUPSInventory(user);
      return;
    }

    if (page === 'home') {
      showDashboard(user);
      return;
    }

    alert('Modul ' + page.toUpperCase() + ' belum diintegrasikan.');
  }

  renderDashboardOverview(app, {
    data: appData,
    stat,
    sumSource: (source, system) =>
      sumSource(appData, source, system),
    setCrumb: () => {},
    setPage: openPage
  });
}

// ======================================
// UPS INVENTORY
// ======================================

function showUPSInventory(user) {
  app.innerHTML = '';

  const backButton = document.createElement('button');
  backButton.className = 'ghost';
  backButton.textContent = '← Kembali ke Overview';
  backButton.style.margin = '12px';

  backButton.addEventListener('click', () => {
    showDashboard(user);
  });

  app.appendChild(backButton);

  const inventoryRoot = document.createElement('div');
  app.appendChild(inventoryRoot);

  renderUPSInventory(inventoryRoot, {
    data: appData,

    // Helper membutuhkan appData sebagai argumen pertama.
    sumSource: (source, system) =>
      sumSource(appData, source, system),

    onOpen: id => {
      alert('Detail UPS belum diintegrasikan: ' + id);
    },

    onEdit: id => {
      openUPSForm(user, id);
    },

    onDelete: id => {
      deleteUPS(user, id);
    }
  });
}

// ======================================
// TAMBAH / EDIT UPS
// ======================================

function openUPSForm(user, id = null) {
  const existing = id
    ? appData.ups.find(x => x.id === id)
    : null;

  if (id && !existing) {
    alert('Data UPS tidak ditemukan.');
    showUPSInventory(user);
    return;
  }

  app.innerHTML = '';

  const backButton = document.createElement('button');
  backButton.className = 'ghost';
  backButton.textContent = '← Kembali ke Inventory UPS';
  backButton.style.margin = '12px';

  backButton.addEventListener('click', () => {
    showUPSInventory(user);
  });

  app.appendChild(backButton);

  const formRoot = document.createElement('div');
  app.appendChild(formRoot);

  renderUPSForm(formRoot, {
    item: existing || {},

    onSave: values => {
      const old = existing
        ? JSON.parse(JSON.stringify(existing))
        : null;

      const record = buildUPSRecord(
        existing,
        values,
        uid
      );

      const index = appData.ups.findIndex(
        x => x.id === record.id
      );

      if (index < 0) {
        appData.ups.push(record);
      } else {
        appData.ups[index] = record;
      }

      logActivity(
        existing ? 'EDIT' : 'ADD',
        'UPS',
        record.name,
        old,
        record
      );

      saveAppData();
      showUPSInventory(user);
    },

    onCancel: () => {
      showUPSInventory(user);
    }
  });
}

// ======================================
// HAPUS UPS DAN RELASINYA
// Adaptasi mekanisme removeItem() asli.
// ======================================

function deleteUPS(user, id) {
  const target = appData.ups.find(x => x.id === id);

  if (!target) {
    alert('Data UPS tidak ditemukan.');
    return;
  }

  const allMcbs = appData.mcbs || [];
  const allDevices = appData.devices || [];
  const allRacks = appData.racks || [];

  const deviceById = new Map(
    allDevices.map(d => [d.id, d])
  );

  const deviceFeedIds = new Map();

  const addFeed = (mcbId, deviceId) => {
    if (!mcbId) return;

    if (!deviceFeedIds.has(mcbId)) {
      deviceFeedIds.set(mcbId, new Set());
    }

    deviceFeedIds.get(mcbId).add(deviceId);
  };

  allDevices.forEach(d => {
    const refsA = [
      ...(Array.isArray(d.sourceAIds) ? d.sourceAIds : []),
      d.sourceA
    ].filter(Boolean);

    const refsB = [
      ...(Array.isArray(d.sourceBIds) ? d.sourceBIds : []),
      d.sourceB
    ].filter(Boolean);

    [...new Set([...refsA, ...refsB])].forEach(mid => {
      addFeed(mid, d.id);
    });
  });

  const rackByName = new Map();

  allRacks.forEach(r => {
    if (!rackByName.has(r.name)) {
      rackByName.set(r.name, r.id);
    }
  });

  const pduById = new Map(
    [...(appData.ipdus || []), ...(appData.dcpdus || [])]
      .map(x => [x.id, x])
  );

  const sourceIds = new Set([
    ...(appData.ups || []).map(x => x.id),
    ...(appData.rectifiers || []).map(x => x.id)
  ]);

  const deviceForFast = m =>
    deviceById.get(m?.deviceId) ||
    allDevices.find(d =>
      (d.sourceAIds || []).includes(m?.id) ||
      (d.sourceBIds || []).includes(m?.id) ||
      d.sourceA === m?.id ||
      d.sourceB === m?.id
    ) ||
    null;

  const rackForFast = m => {
    const d = deviceForFast(m);

    return (
      m?.rackId ||
      d?.rackId ||
      rackByName.get(m?.rackName) ||
      ''
    );
  };

  const mcbsByParent = new Map();
  const mcbsByRack = new Map();
  const devicesByRack = new Map();

  allMcbs.forEach(m => {
    if (!mcbsByParent.has(m.parentId)) {
      mcbsByParent.set(m.parentId, []);
    }

    mcbsByParent.get(m.parentId).push(m);

    const rackId = rackForFast(m);

    if (rackId) {
      if (!mcbsByRack.has(rackId)) {
        mcbsByRack.set(rackId, []);
      }

      mcbsByRack.get(rackId).push(m);
    }
  });

  allDevices.forEach(d => {
    if (d.rackId) {
      if (!devicesByRack.has(d.rackId)) {
        devicesByRack.set(d.rackId, []);
      }

      devicesByRack.get(d.rackId).push(d);
    }
  });

  const mcbIds = new Set();
  const doomedPdus = new Set();
  const doomedDevices = new Set();
  const doomedRacks = new Set();

  // UPS -> IPDU -> MCB
  (appData.ipdus || [])
    .filter(p => p.parentId === id)
    .forEach(p => {
      doomedPdus.add(p.id);

      (mcbsByParent.get(p.id) || []).forEach(m => {
        mcbIds.add(m.id);
      });
    });

  const removedMcbs = allMcbs.filter(
    m => mcbIds.has(m.id)
  );

  removedMcbs.forEach(m => {
    const d = deviceForFast(m);
    const rackId = rackForFast(m);

    if (rackId) doomedRacks.add(rackId);
    if (d) doomedDevices.add(d.id);
    if (m.deviceId) doomedDevices.add(m.deviceId);
  });

  const remainingMcbs = allMcbs.filter(
    m => !mcbIds.has(m.id)
  );

  const remainingRackCounts = new Map();

  remainingMcbs.forEach(m => {
    const rackId = rackForFast(m);

    if (rackId) {
      remainingRackCounts.set(
        rackId,
        (remainingRackCounts.get(rackId) || 0) + 1
      );
    }
  });

  const racksToDelete = [...doomedRacks].filter(
    rackId => !remainingRackCounts.has(rackId)
  );

  // Ikuti aturan asli: Rack tanpa sumber tersisa ikut dihapus.
  const racksWithFeed = new Set();

  remainingMcbs.forEach(m => {
    const rackId = rackForFast(m);
    const pdu = pduById.get(m.parentId);

    if (
      rackId &&
      pdu &&
      sourceIds.has(pdu.parentId)
    ) {
      racksWithFeed.add(rackId);
    }
  });

  allRacks.forEach(r => {
    if (!racksWithFeed.has(r.id)) {
      if (!racksToDelete.includes(r.id)) {
        racksToDelete.push(r.id);
      }

      doomedRacks.add(r.id);
    }
  });

  racksToDelete.forEach(rackId => {
    (devicesByRack.get(rackId) || []).forEach(d => {
      doomedDevices.add(d.id);
    });
  });

  const remainingFeedDevices = new Set();

  remainingMcbs.forEach(m => {
    if (m.deviceId) {
      remainingFeedDevices.add(m.deviceId);
    }

    (deviceFeedIds.get(m.id) || []).forEach(did => {
      remainingFeedDevices.add(did);
    });
  });

  const finalDeviceDelete = new Set();

  doomedDevices.forEach(did => {
    const d = deviceById.get(did);

    if (!d) return;

    if (racksToDelete.includes(d.rackId)) {
      finalDeviceDelete.add(did);
      return;
    }

    if (!remainingFeedDevices.has(did)) {
      finalDeviceDelete.add(did);
    }
  });

  const affectedRackNames = racksToDelete
    .map(rid => allRacks.find(x => x.id === rid)?.name)
    .filter(Boolean);

  const affectedDeviceNames = [...finalDeviceDelete]
    .map(did => deviceById.get(did)?.name)
    .filter(Boolean);

  const label = target.name || id;

  const detail =
    `Hapus UPS ${label}?\n\n` +
    `IPDU terdampak: ${doomedPdus.size}\n` +
    `MCB terdampak: ${removedMcbs.length}\n` +
    `Rack yang akan dihapus: ${affectedRackNames.join(', ') || 'Tidak ada'}\n` +
    `Perangkat yang ikut dihapus: ${affectedDeviceNames.length}` +
    (affectedDeviceNames.length
      ? '\n- ' + affectedDeviceNames.join('\n- ')
      : '') +
    '\n\nData yang terhapus tidak dapat dikembalikan kecuali dari Backup.';

  if (!confirm(detail)) return;

  const before = {
    item: JSON.parse(JSON.stringify(target)),
    ipdus: (appData.ipdus || [])
      .filter(p => doomedPdus.has(p.id))
      .map(x => JSON.parse(JSON.stringify(x))),
    mcbs: JSON.parse(JSON.stringify(removedMcbs)),
    racks: [...doomedRacks]
      .map(rid => allRacks.find(x => x.id === rid))
      .filter(Boolean)
      .map(x => JSON.parse(JSON.stringify(x))),
    devices: [...finalDeviceDelete]
      .map(did => deviceById.get(did))
      .filter(Boolean)
      .map(x => JSON.parse(JSON.stringify(x)))
  };

  // Bersihkan relasi MCB pada perangkat.
  allDevices.forEach(d => {
    d.sourceAIds = (
      Array.isArray(d.sourceAIds)
        ? d.sourceAIds
        : [d.sourceA].filter(Boolean)
    ).filter(x => !mcbIds.has(x));

    d.sourceBIds = (
      Array.isArray(d.sourceBIds)
        ? d.sourceBIds
        : [d.sourceB].filter(Boolean)
    ).filter(x => !mcbIds.has(x));

    if (mcbIds.has(d.sourceA)) d.sourceA = '';
    if (mcbIds.has(d.sourceB)) d.sourceB = '';

    d.sourceA = d.sourceAIds[0] || d.sourceA || '';
    d.sourceB = d.sourceBIds[0] || d.sourceB || '';
  });

  appData.mcbs = allMcbs.filter(
    m => !mcbIds.has(m.id)
  );

  appData.devices = allDevices.filter(
    d => !finalDeviceDelete.has(d.id)
  );

  appData.racks = allRacks.filter(
    r => !racksToDelete.includes(r.id)
  );

  appData.ups = appData.ups.filter(
    x => x.id !== id
  );

  appData.ipdus = appData.ipdus.filter(
    x => !doomedPdus.has(x.id)
  );

  const allDeleted = new Set([
    id,
    ...doomedPdus,
    ...mcbIds,
    ...finalDeviceDelete,
    ...racksToDelete
  ]);

  appData.distributionLinks = (
    appData.distributionLinks || []
  ).filter(link => !allDeleted.has(link.inventoryId));

  logActivity(
    'DELETE',
    'UPS',
    label,
    before,
    {
      deletedIPDUs: before.ipdus.map(x => x.name),
      deletedMcbs: removedMcbs.map(m => m.number),
      deletedRacks: affectedRackNames,
      deletedDevices: affectedDeviceNames
    }
  );

  saveAppData();
  showUPSInventory(user);
}

// ======================================
// INITIALIZATION
// ======================================

initSplash();
initAuth(app, showDashboard);

console.log('KEMON initialized');

console.log('Data lokal berhasil dimuat:', {
  UPS: appData.ups.length,
  Rectifier: appData.rectifiers.length,
  IPDU: appData.ipdus.length,
  DCPDU: appData.dcpdus.length,
  MCB: appData.mcbs.length,
  Rack: appData.racks.length
});
