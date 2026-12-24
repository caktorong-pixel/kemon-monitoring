// KEMON DATA STORE
// Menggunakan penyimpanan lokal KEMON yang sudah ada.

export const KEY = 'ttc_bsd_electrical_inventory_v1';

export const uid = () =>
  Math.random().toString(36).slice(2, 10);

export const blank = () => ({
  ups: [],
  rectifiers: [],
  ipdus: [],
  dcpdus: [],
  mcbs: [],
  racks: [],
  devices: [],
  coolingPanels: [],
  topologyPanels: [],
  topologyLinks: [],
  topologySourceLinks: [],
  distributionPanels: [],
  distributionLinks: [],
  activityLogs: []
});

export function loadData(seed) {
  let data;

  try {
    const saved = localStorage.getItem(KEY);
    data = saved ? JSON.parse(saved) : seed();
  } catch (error) {
    console.warn('KEMON local data error:', error);
    data = seed();
  }

  data = {
    ...blank(),
    ...data
  };

  // Pemulihan panel Topology
  try {
    const mirror = JSON.parse(
      localStorage.getItem('ttc_topology_panel_recovery_v1') || 'null'
    );

    if (mirror && Array.isArray(mirror.panels)) {
      const known = new Set(
        data.topologyPanels.map(panel => panel.id)
      );

      mirror.panels.forEach(panel => {
        if (panel?.id && !known.has(panel.id)) {
          data.topologyPanels.push(panel);
          known.add(panel.id);
        }
      });

      const panelKeys = new Set(
        mirror.panels.map(panel => 'panel:' + panel.id)
      );

      (mirror.links || []).forEach(link => {
        if (
          link &&
          (panelKeys.has(link.from) || panelKeys.has(link.to)) &&
          !data.topologyLinks.some(item => item.id === link.id)
        ) {
          data.topologyLinks.push(link);
        }
      });

      localStorage.setItem(KEY, JSON.stringify(data));
    }
  } catch (error) {
    console.warn('Topology recovery error:', error);
  }

  return data;
}

export function saveData(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}
export function seed() {
  return blank();
}
