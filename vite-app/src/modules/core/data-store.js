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

const sampleRows = [
  ['Lantai 8','Containment 2','BF17','UPS HUAWEI 7.2A','IPDU 8.3A','1QF1',32,10,'UPS HUAWEI 7.2B','IPDU 8.3B','2QF1',32,10.2,'Geolocation'],
  ['Lantai 8','Containment 2','BF16','UPS HUAWEI 7.2A','IPDU 8.3A','1QF2',32,12,'UPS HUAWEI 7.2B','IPDU 8.3B','2QF2',32,12.3,'Geolocation'],
  ['Lantai 8','Containment 2','BF15','UPS HUAWEI 7.2A','IPDU 8.3A','1QF3',32,10.5,'UPS HUAWEI 7.2B','IPDU 8.3B','2QF3',32,10.1,'Geolocation'],
  ['Lantai 8','Containment 2','BF13','UPS HUAWEI 7.2A','IPDU 8.3A','1QF4',32,10.5,'UPS HUAWEI 7.2B','IPDU 8.3B','2QF4',32,10.5,'TMABSD_2023'],
  ['Lantai 8','Containment 2','BF12','UPS HUAWEI 7.2A','IPDU 8.3A','1QF5',32,15.4,'UPS HUAWEI 7.2B','IPDU 8.3B','2QF5',32,15.5,'UME BSD'],
  ['Lantai 8','Containment 2','BF11','UPS HUAWEI 7.2A','IPDU 8.3A','1QF6',32,13,'UPS HUAWEI 7.2B','IPDU 8.3B','2QF6',32,13,'LF.NFV'],
  ['Lantai 8','Containment 3','AX14','UPS HUAWEI 7.2A','IPDU 8.3A','1QF9',32,11.8,'','','',0,0,'LF.NVF'],
  ['Lantai 8','Containment 3','AX13','UPS HUAWEI 7.2A','IPDU 8.3A','1QF10',63,10.8,'','','',0,0,'LV NFv'],
  ['Lantai 8','Containment 3','AX12','UPS HUAWEI 7.2A','IPDU 8.3A','1QF11',63,12,'','','',0,0,'VDSP'],
  ['Lantai 8','Containment 3','AX11','UPS HUAWEI 7.2A','IPDU 8.3A','1QF12',32,14.3,'','','',0,0,'VDSP'],
  ['Lantai 8','Containment 3','AU11','UPS HUAWEI 7.2A','IPDU 8.3A','1QF13',32,1.7,'','','',0,0,'DPI'],
  ['Lantai 8','Containment 3','AU12','UPS HUAWEI 7.2A','IPDU 8.3A','1QF14',32,4.5,'','','',0,0,'DPI'],
  ['Lantai 8','Containment 3','AU13','UPS HUAWEI 7.2A','IPDU 8.3A','1QF15',32,7.3,'','','',0,0,'DPI'],
  ['Lantai 8','Containment 4','AP11','UPS HUAWEI 7.2A','IPDU 8.3A','1QF17',32,2.5,'','','',0,0,'BLF.NVF'],
  ['Lantai 8','Containment 4','AL11','UPS HUAWEI 7.2A','IPDU 8.3A','1QF18',32,1.4,'','','',0,0,'EXTRATOP']
];

export function seed() {
  const d = blank();
  const upsMap = {};
  const ipduMap = {};
  const rackMap = {};

  function addSource(name, type) {
    if (!name) return null;

    const arr = type === 'AC' ? d.ups : d.rectifiers;
    const key = type + name;

    if (!upsMap[key]) {
      const x = {
        id: uid(),
        name,
        voltage: '',
        capacity: null,
        unit: type === 'AC' ? 'kVA' : 'A',
        capacityUnit: type === 'AC' ? 'kVA' : 'A',
        location: '',
        system: type
      };

      arr.push(x);
      upsMap[key] = x.id;
    }

    return upsMap[key];
  }

  function addPdu(name, parentId, type) {
    if (!name) return null;

    const key = type + name;

    if (!ipduMap[key]) {
      const x = {
        id: uid(),
        name,
        parentId,
        voltage: '',
        capacity: null,
        capacityUnit: type === 'AC' ? 'kVA' : 'A',
        system: type
      };

      (type === 'AC' ? d.ipdus : d.dcpdus).push(x);
      ipduMap[key] = x.id;
    }

    return ipduMap[key];
  }

  sampleRows.forEach(r => {
    const [
      loc, cont, rackCoord,
      upsA, ipduA, mcbA, capA, loadA,
      upsB, ipduB, mcbB, capB, loadB, service
    ] = r;

    const ua = addSource(upsA, 'AC');
    const ia = addPdu(ipduA, ua, 'AC');

    const ub = addSource(upsB, 'AC');
    const ib = addPdu(ipduB, ub, 'AC');

    const rk = rackCoord;

    if (!rackMap[rk]) {
      const x = {
        id: uid(),
        name: 'RACK ' + rk,
        location: loc,
        containment: cont,
        coordinate: rk
      };

      d.racks.push(x);
      rackMap[rk] = x.id;
    }

    const midA = uid();

    d.mcbs.push({
      id: midA,
      number: mcbA,
      capacity: capA,
      load: loadA,
      phase: '',
      type: '1P',
      parentId: ia,
      system: 'AC',
      sourceSlot: 'A'
    });

    let midB = null;

    if (mcbB) {
      midB = uid();

      d.mcbs.push({
        id: midB,
        number: mcbB,
        capacity: capB,
        load: loadB,
        phase: '',
        type: '1P',
        parentId: ib,
        system: 'AC',
        sourceSlot: 'B'
      });
    }

    d.devices.push({
      id: uid(),
      name: service || ('Perangkat ' + rk),
      rackId: rackMap[rk],
      sourceA: midA,
      sourceB: midB || '',
      position: '',
      notes: 'Diimpor dari contoh Excel'
    });
  });

  return d;
}
