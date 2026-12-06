const KEY='ttc_bsd_electrical_inventory_v1';
const uid=()=>Math.random().toString(36).slice(2,10);
const clean=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>Number.isFinite(Number(v))?Number(v):0;
// Urutkan nama secara numerik: UPS 3 B berada sebelum UPS 7.1 A, MCB 2 sebelum MCB 10.
const naturalCompare=(a,b)=>String(a??'').localeCompare(String(b??''),'id',{numeric:true,sensitivity:'base'});
const naturalSort=(arr,get=x=>x)=>[...arr].sort((a,b)=>naturalCompare(get(a),get(b)));
// Urutan MCB khusus:
// 1) L1-1, L2-1, L3-1, kemudian L1-2, L2-2, L3-2, dst.
// 2) 1QF1, 1QF2, 1QF3, kemudian 2QF1, 2QF2, 2QF3, dst.
// 3) Format nama lainnya memakai natural sort sebagai fallback.
function mcbOrderKey(value){
 const name=String(value??'').trim().toUpperCase().replace(/\s+/g,'');
 let m=name.match(/^L(\d+)-(\d+)$/);
 if(m)return {group:0,major:Number(m[2]),minor:Number(m[1]),name};
 m=name.match(/^(\d+)QF(\d+)$/);
 if(m)return {group:1,major:Number(m[1]),minor:Number(m[2]),name};
 return {group:2,major:0,minor:0,name};
}
function compareMcbNumber(a,b){
 const A=mcbOrderKey(a), B=mcbOrderKey(b);
 if(A.group!==B.group)return A.group-B.group;
 if(A.group<2){
  if(A.major!==B.major)return A.major-B.major;
  if(A.minor!==B.minor)return A.minor-B.minor;
  return naturalCompare(A.name,B.name);
 }
 return naturalCompare(A.name,B.name);
}
const mcbSort=arr=>[...arr].sort((a,b)=>compareMcbNumber(a.number,b.number));
const blank=()=>({ups:[],rectifiers:[],ipdus:[],dcpdus:[],mcbs:[],racks:[],devices:[],topologyPanels:[],topologyLinks:[],topologySourceLinks:[]});
const sampleRows=[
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
function seed(){
 const d=blank(), upsMap={},ipduMap={},rackMap={};
 function addSource(name,type){if(!name)return null;let arr=type==='AC'?d.ups:d.rectifiers;if(!upsMap[type+name]){let x={id:uid(),name,voltage:'',capacity:null,unit:type==='AC'?'kVA':'A',capacityUnit:type==='AC'?'kVA':'A',location:'',system:type};arr.push(x);upsMap[type+name]=x.id;}return upsMap[type+name]}
 function addPdu(name,parentId,type){if(!name)return null;let key=type+name;if(!ipduMap[key]){let x={id:uid(),name,parentId,voltage:'',capacity:null,capacityUnit:type==='AC'?'kVA':'A',system:type};(type==='AC'?d.ipdus:d.dcpdus).push(x);ipduMap[key]=x.id;}return ipduMap[key]}
 sampleRows.forEach(r=>{
  const [loc,cont,rackCoord,upsA,ipduA,mcbA,capA,loadA,upsB,ipduB,mcbB,capB,loadB,service]=r;
  const ua=addSource(upsA,'AC'), ia=addPdu(ipduA,ua,'AC');
  const ub=addSource(upsB,'AC'), ib=addPdu(ipduB,ub,'AC');
  const rk=rackCoord;
  if(!rackMap[rk]){const x={id:uid(),name:'RACK '+rk,location:loc,containment:cont,coordinate:rk};d.racks.push(x);rackMap[rk]=x.id}
  const midA=uid();d.mcbs.push({id:midA,number:mcbA,capacity:capA,load:loadA,phase:'',type:'1P',parentId:ia,system:'AC',sourceSlot:'A'});
  let midB=null;if(mcbB){midB=uid();d.mcbs.push({id:midB,number:mcbB,capacity:capB,load:loadB,phase:'',type:'1P',parentId:ib,system:'AC',sourceSlot:'B'});}
  d.devices.push({id:uid(),name:service||('Perangkat '+rk),rackId:rackMap[rk],sourceA:midA,sourceB:midB||'',position:'',notes:'Diimpor dari contoh Excel'});
 });
 return d;
}
let data;try{data=JSON.parse(localStorage.getItem(KEY))||seed()}catch(e){data=seed()}
// Recovery mirror khusus panel Topology: mencegah panel tambahan hilang jika snapshot utama tertimpa.
try{const mirror=JSON.parse(localStorage.getItem('ttc_topology_panel_recovery_v1')||'null');if(mirror&&Array.isArray(mirror.panels)){data.topologyPanels=data.topologyPanels||[];const known=new Set(data.topologyPanels.map(p=>p.id));mirror.panels.forEach(p=>{if(p&&p.id&&!known.has(p.id)){data.topologyPanels.push(p);known.add(p.id);}});data.topologyLinks=data.topologyLinks||[];const panelKeys=new Set(mirror.panels.map(p=>'panel:'+p.id));(mirror.links||[]).forEach(e=>{if(e&&((panelKeys.has(e.from))||(panelKeys.has(e.to)))&&!data.topologyLinks.some(x=>x.id===e.id)){data.topologyLinks.push(e);}});localStorage.setItem(KEY,JSON.stringify(data));}}catch(e){}
data.distributionPanels=data.distributionPanels||[];data.distributionLinks=data.distributionLinks||[];data.activityLogs=data.activityLogs||[];data.topologySourceLinks=data.topologySourceLinks||[];
// Topology-only wiring graph; separate from inventory parentId/source fields.
if(!Array.isArray(data.topologyLinks)){data.topologyLinks=[];const add=(a,b)=>{if(a&&b)data.topologyLinks.push({id:uid(),from:a,to:b});};(data.ups||[]).forEach(x=>(data.ipdus||[]).filter(y=>y.parentId===x.id).forEach(y=>add('ups:'+x.id,'ipdu:'+y.id)));(data.rectifiers||[]).forEach(x=>(data.dcpdus||[]).filter(y=>(y.sourceAId||y.parentId)===x.id||y.sourceBId===x.id).forEach(y=>add('rectifier:'+x.id,'dcpdu:'+y.id)));(data.ipdus||[]).forEach(x=>(data.mcbs||[]).filter(y=>y.parentId===x.id).forEach(y=>add('ipdu:'+x.id,'mcb:'+y.id)));(data.dcpdus||[]).forEach(x=>(data.mcbs||[]).filter(y=>y.parentId===x.id).forEach(y=>add('dcpdu:'+x.id,'mcb:'+y.id)));}
const inferSourceSlot=x=>x?.sourceSlot==='B'||/B$/i.test(String(x?.name||'').trim())?'B':'A';
(data.ups||[]).forEach(x=>{if(!x.sourceSlot)x.sourceSlot=inferSourceSlot(x)});
(data.ipdus||[]).forEach(x=>{if(!x.sourceSlot)x.sourceSlot=byId(data.ups,x.parentId)?.sourceSlot||inferSourceSlot(x)});
(data.rectifiers||[]).forEach(x=>{delete x.sourceSlot;});
(data.dcpdus||[]).forEach(x=>{
  // Migrasi aman: data lama tetap memakai parentId sebagai Source A.
  if(!x.sourceAId)x.sourceAId=x.parentId||'';
  x.sourceBId=x.sourceBId||'';
  if(!x.parentId&&x.sourceAId)x.parentId=x.sourceAId;
});
data.mcbs.forEach(m=>{if(!m.sourceSlot){const d=data.devices.find(x=>x.sourceA===m.id||x.sourceB===m.id);m.sourceSlot=d?.sourceB===m.id?'B':'A';}});
let page='home',selectedSource='',selectedPdu='',selectedMcb='',search='',editing=null;
// Riwayat navigasi internal agar tombol Back Android kembali ke menu sebelumnya.
function ttcViewState(){return {page,selectedSource,selectedPdu,selectedMcb,search};}
function ttcPushView(snapshot=ttcViewState()){
 try{history.pushState({ttcView:JSON.parse(JSON.stringify(snapshot))},'',location.href);}
 catch(e){console.warn('Riwayat navigasi tidak dapat disimpan',e);}
}
function ttcRestoreView(v){
 if(!v)return;
 page=v.page||'home';
 selectedSource=v.selectedSource||'';
 selectedPdu=v.selectedPdu||'';
 selectedMcb=v.selectedMcb||'';
 search=v.search||'';
 render();
}
function ttcBackToPdus(sys){
 selectedPdu='';
 selectedMcb='';
 page=sys==='AC'?'ac':'dc';
 renderPdus(sys);
 ttcPushView();
}
try{history.replaceState({ttcView:ttcViewState()},'',location.href);}catch(e){}
window.addEventListener('popstate',e=>{
 if(e.state&&e.state.ttcView)ttcRestoreView(e.state.ttcView);
 else{
  ttcRestoreView({page:'home',selectedSource:'',selectedPdu:'',selectedMcb:'',search:''});
  try{history.replaceState({ttcView:ttcViewState()},'',location.href);}catch(err){}
 }
});
window.ttcCurrentUser='Local User';
const TTC_OFFLINE_PENDING_KEY=KEY+'_offline_pending_v1';
const TTC_CLOUD_BASELINE_KEY=KEY+'_cloud_baseline_v1';
const TTC_SYNC_COLLECTIONS=['ups','rectifiers','ipdus','dcpdus','mcbs','racks','devices','distributionPanels','distributionLinks','activityLogs','topologyPanels','topologyLinks','topologySourceLinks'];
function queueOfflineChanges(){
 try{
  const raw=localStorage.getItem(TTC_CLOUD_BASELINE_KEY);
  if(!raw)return;
  const baseline=JSON.parse(raw)||{},changes={};
  for(const key of TTC_SYNC_COLLECTIONS){
   const before=Array.isArray(baseline[key])?baseline[key]:[];
   const after=Array.isArray(data[key])?data[key]:[];
   const bm=new Map(before.filter(x=>x&&x.id).map(x=>[String(x.id),x]));
   const am=new Map(after.filter(x=>x&&x.id).map(x=>[String(x.id),x]));
   const upserts=[];const deletes=[];
   for(const [id,row] of am){if(!bm.has(id)||JSON.stringify(bm.get(id))!==JSON.stringify(row))upserts.push(row);}
   for(const id of bm.keys()){if(!am.has(id))deletes.push(id);}
   if(upserts.length||deletes.length)changes[key]={upserts,deletes};
  }
  if(Object.keys(changes).length)localStorage.setItem(TTC_OFFLINE_PENDING_KEY,JSON.stringify(changes));
  else localStorage.removeItem(TTC_OFFLINE_PENDING_KEY);
 }catch(e){console.warn('Offline change journal error:',e);}
}
function save(){
 localStorage.setItem(KEY,JSON.stringify(data));
 if(window.ttcCloudReady&&typeof window.ttcCloudSave==='function')window.ttcCloudSave(data);
 else queueOfflineChanges();
}
window.ttcGetInventoryData=()=>data;
window.ttcApplyCloudData=next=>{
 const localTopologyPanels=data.topologyPanels||[],localTopologyLinks=data.topologyLinks||[];
 data={...blank(),...next};
 // Keep local Topology graph when remote graph is empty, then sync it to Firestore.
 data.topologyPanels=(data.topologyPanels&&data.topologyPanels.length)?data.topologyPanels:localTopologyPanels;
 data.topologyLinks=(data.topologyLinks&&data.topologyLinks.length)?data.topologyLinks:localTopologyLinks;
 data.topologySourceLinks=data.topologySourceLinks||[];
 data.distributionPanels=data.distributionPanels||[];
 data.distributionLinks=data.distributionLinks||[];
 data.activityLogs=data.activityLogs||[];
 localStorage.setItem(KEY,JSON.stringify(data));
 render();
};
window.ttcApplyCloudCollection=(key,rows)=>{
 const current=JSON.stringify(data[key]||[]);
 const incoming=JSON.stringify(rows||[]);
 if(current===incoming)return;
 data[key]=rows||[];
 localStorage.setItem(KEY,JSON.stringify(data));
 render();
};
function byId(arr,id){return arr.find(x=>x.id===id)}
function srcArr(sys){return sys==='AC'?data.ups:data.rectifiers}
function pduArr(sys){return sys==='AC'?data.ipdus:data.dcpdus}
function loadForMcb(m){if(m.type==='3P')return {R:num(m.loadR),S:num(m.loadS),T:num(m.loadT)};let p=m.phase;return {R:p==='R'?num(m.load):0,S:p==='S'?num(m.load):0,T:p==='T'?num(m.load):0}}
function sumPdu(pdu){let s={R:0,S:0,T:0};data.mcbs.filter(m=>m.parentId===pdu.id).forEach(m=>{if(data.dcpdus.some(x=>x.id===pdu.id)){s.R+=m.type==='3P'?num(m.loadR)+num(m.loadS)+num(m.loadT):num(m.load);return;}let x=loadForMcb(m);s.R+=x.R;s.S+=x.S;s.T+=x.T});return s}
function sumSource(src,sys){
 let s={R:0,S:0,T:0};
 if(sys==='DC'){
  pduArr('DC').filter(p=>(p.sourceAId||p.parentId)===src.id||p.sourceBId===src.id).forEach(p=>{
   const slot=p.sourceBId===src.id?'B':'A';
   data.mcbs.filter(m=>m.parentId===p.id&&(m.sourceSlot==='B'?'B':'A')===slot).forEach(m=>{
    s.R+=m.type==='3P'?num(m.loadR)+num(m.loadS)+num(m.loadT):num(m.load);
   });
  });
  return s;
 }
 pduArr(sys).filter(p=>p.parentId===src.id).forEach(p=>{let x=sumPdu(p);s.R+=x.R;s.S+=x.S;s.T+=x.T});
 return s;
}
function imbalance(s){let vals=[s.R,s.S,s.T],avg=vals.reduce((a,b)=>a+b,0)/3;if(!avg)return 0;return Math.max(...vals.map(v=>Math.abs(v-avg)))/avg*100}
function imbalanceClass(v){return v<=10?'imbalance-good':v<=20?'imbalance-warning':'imbalance-danger'}
function imbalanceMarkup(s){const v=imbalance(s);return `<span class="imbalance-value ${imbalanceClass(v)}">Phase Imbalance ${fmt(v)}%</span>`}
function occupancy(load,cap){return cap>0?load/cap*100:0}
function occClass(v){return v<=35?'occ-green':v<40?'occ-yellow':'occ-red'}
function occMarkup(v){if(v===null||!Number.isFinite(v))return '<span class="sub">Occupancy —</span>';let c=occClass(v),w=Math.max(0,Math.min(100,v));return `<div class="occ-value ${c}">Occupancy ${fmt(v)}%</div><div class="occ-track"><i class="${c}" style="width:${w}%"></i></div>`}
function acOccupancy(s,cap,voltage,unit='kVA'){if(!cap)return null;if(unit==='A')return Math.max(s.R,s.S,s.T)/cap*100;let v=parseFloat(String(voltage||'400').replace(',','.'));if(!v||!Number.isFinite(v))return null;let avg=(s.R+s.S+s.T)/3;let kva=Math.sqrt(3)*v*avg/1000;return kva/cap*100}
function dcOccupancy(load,cap,voltage,unit='A'){if(!cap)return null;if(unit==='A')return load/cap*100;let v=parseFloat(String(voltage||'').replace(',','.'));if(!v||!Number.isFinite(v))return null;return (load*v/1000)/cap*100}
function mcbOccupancy(m,sys,pdu){if(!m.capacity)return null;if(sys==='DC')return dcOccupancy(num(m.load),num(m.capacity),pdu?.voltage,m.capacityUnit||'A');if(m.capacityUnit==='A'){let loads=loadForMcb(m);return Math.max(loads.R,loads.S,loads.T)/num(m.capacity)*100}let loads=loadForMcb(m),v=parseFloat(String(pdu?.voltage||'').replace(',','.'));if(!v)return null;if(m.type==='1P')return v*num(m.load)/1000/num(m.capacity)*100;let avg=(loads.R+loads.S+loads.T)/3;return Math.sqrt(3)*v*avg/1000/num(m.capacity)*100}
function fmt(v,d=1){return num(v).toFixed(d)}
function stat(label,value){return `<div class="stat"><span>${label}</span><strong>${value}</strong></div>`}
function phaseReadings(s){
 return `<div class="phase-readings">
  <div class="phase-reading phase-r"><b>R</b><strong>${fmt(s.R)}</strong><small>A</small></div>
  <div class="phase-reading phase-s"><b>S</b><strong>${fmt(s.S)}</strong><small>A</small></div>
  <div class="phase-reading phase-t"><b>T</b><strong>${fmt(s.T)}</strong><small>A</small></div>
 </div>`;
}
function metrics(s,cap,voltage,unit='kVA'){let occ=acOccupancy(s,cap,voltage,unit);return `<div class="metrics"><div class="metric phase-r"><small><span class="phase-key"><i class="phase-dot r"></i>R</span></small><b>${fmt(s.R)} A</b></div><div class="metric phase-s"><small><span class="phase-key"><i class="phase-dot s"></i>S</span></small><b>${fmt(s.S)} A</b></div><div class="metric phase-t"><small><span class="phase-key"><i class="phase-dot t"></i>T</span></small><b>${fmt(s.T)} A</b></div></div>${occMarkup(occ)}<div class="sub" style="margin-top:6px">${imbalanceMarkup(s)}</div>` }
function setPage(p){
 const allowed=['home','ac','dc','rack','topology','activity','balance','survey'];
 if(!allowed.includes(p))return;
 const changed=p!==page||!!selectedSource||!!selectedPdu||!!selectedMcb;
 page=p;selectedSource='';selectedPdu='';selectedMcb='';search='';
 const app=document.getElementById('app');if(app)app.scrollTop=0;
 render();
 // Simpan kondisi tujuan setelah render, agar tombol Back kembali ke layar sebelumnya.
 if(changed)ttcPushView();
}
document.querySelectorAll('#nav button[data-page]').forEach(b=>{
 b.addEventListener('click',()=>setPage(b.dataset.page));
});
function setCrumb(items){document.getElementById('crumb').innerHTML=items.map((x,i)=>`${i?'<span>›</span>':''}<button onclick="${x.fn||''}">${clean(x.label)}</button>`).join('')}
function render(){
 // Pertahankan fokus, posisi kursor, dan posisi scroll daftar saat data dirender ulang.
 // Ini mencegah setelah Edit/Tambah/Hapus daftar UPS, IPDU, Rectifier, DCPDU,
 // atau MCB kembali ke item paling atas.
 const active=document.activeElement, focusKey=active?.dataset?.focusKey;
 const cursorStart=active&&typeof active.selectionStart==='number'?active.selectionStart:null;
 const cursorEnd=active&&typeof active.selectionEnd==='number'?active.selectionEnd:null;
 const root=document.getElementById('app');
 const previousScroll={
   app:root?.scrollTop||0,
   inventory:root?.querySelector('.inventory-list-scroll')?.scrollTop||0,
   rack:root?.querySelector('.rack-card-scroll')?.scrollTop||0,
   activity:root?.querySelector('.activity-scroll')?.scrollTop||0
 };
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 root.classList.toggle('rack-page',page==='rack');
 if(page==='home')renderHome(root);
 else if(page==='ac'||page==='dc'){let sys=page==='ac'?'AC':'DC';if(selectedPdu)renderMcbs(sys);else if(selectedSource)renderPdus(sys);else renderSources(root,sys);}
 else if(page==='rack'){selectedSource='';selectedPdu='';selectedMcb='';renderRacks(root);}
 else if(page==='topology')renderTopology(root);
 else if(page==='activity')renderActivity(root);
 else if(page==='balance')renderLoadBalancing(root);
 else if(page==='survey')renderSurvey(root);
 // Kembalikan posisi daftar yang sedang dilihat sebelum render().
 // requestAnimationFrame dipakai agar DOM baru sudah selesai dipasang.
 requestAnimationFrame(()=>{
   if(!root)return;
   const inv=root.querySelector('.inventory-list-scroll');
   const rack=root.querySelector('.rack-card-scroll');
   const activity=root.querySelector('.activity-scroll');
   if(inv)inv.scrollTop=Math.min(previousScroll.inventory,Math.max(0,inv.scrollHeight-inv.clientHeight));
   if(rack)rack.scrollTop=Math.min(previousScroll.rack,Math.max(0,rack.scrollHeight-rack.clientHeight));
   if(activity)activity.scrollTop=Math.min(previousScroll.activity,Math.max(0,activity.scrollHeight-activity.clientHeight));
   if(!inv&&!rack&&!activity)root.scrollTop=previousScroll.app;
 });
 if(focusKey){const next=root.querySelector(`[data-focus-key="${focusKey}"]`);if(next){next.focus({preventScroll:true});if(cursorStart!==null&&typeof next.setSelectionRange==='function'){try{next.setSelectionRange(cursorStart,cursorEnd)}catch(e){}}}}
}

function toggleBalanceMcb(id,checked){
 const current=Array.isArray(window.ttcBalanceSelectedMcbs)?[...window.ttcBalanceSelectedMcbs]:[];
 const set=new Set(current);if(checked)set.add(id);else set.delete(id);
 window.ttcBalanceSelectedMcbs=[...set];window.ttcBalanceSimulation=null;render();
}

function renderLoadBalancing(root){
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Rebalancing'}]);
 const mode=['AC','DC'].includes(window.ttcBalanceMode)?window.ttcBalanceMode:'AC';
 const tab=(v,label)=>`<button class="${mode===v?'primary':'ghost'}" onclick="window.ttcBalanceMode='${v}';window.ttcBalanceSimulation=null;render()">${label}</button>`;
 const top=`<div class="sectionbar"><div><div class="eyebrow">POWER DISTRIBUTION ANALYSIS</div><h2>Rebalancing Analyzer</h2><p>Data dibaca dari inventori aplikasi dan diperbarui mengikuti sinkronisasi database.</p></div><div class="toolbar">${tab('AC','⚡ AC · UPS / IPDU')}${tab('DC','⎓ DC · Rectifier / DCPDU')}</div></div>`;
 const totals=`<div class="stats">${stat('UPS',data.ups.length)}${stat('IPDU',data.ipdus.length)}${stat('DCPDU',data.dcpdus.length)}${stat('MCB',data.mcbs.length)}</div>`;
 if(mode==='AC'){
  const upsList=naturalSort(data.ups.filter(x=>x&&x.id),x=>x.name);
  if(!upsList.length){root.innerHTML=top+totals+'<div class="notice warn">Belum ada data UPS AC pada database aplikasi.</div>';return;}
  const selectedId=upsList.some(x=>x.id===window.ttcBalanceSelectedUPS)?window.ttcBalanceSelectedUPS:upsList[0].id;
  window.ttcBalanceSelectedUPS=selectedId;
  const ups=byId(data.ups,selectedId),phase=sumSource(ups,'AC');
  const avg=(phase.R+phase.S+phase.T)/3,currentImbalance=imbalance(phase);
  const fmtA=v=>`${fmt(v,2)} A`;
  const mcbPlace=m=>{const rack=byId(data.racks,rackIdForMcb(m));const device=deviceForMcb(m)||byId(data.devices,m.deviceId);return {rack:rack?.name||m.rackName||'Rack belum ditautkan',service:device?.name||m.deviceName||'Service belum ditautkan'};};
  const pduIds=new Set(data.ipdus.filter(p=>p.parentId===ups.id).map(p=>p.id));
  const mcbs=data.mcbs.filter(m=>pduIds.has(m.parentId)&&m.system!=='DC');
  const baseEligible=mcbs.filter(m=>m.type!=='3P'&&['R','S','T'].includes(m.phase)&&num(m.load)>0);
  if(!Array.isArray(window.ttcBalanceSelectedMcbs))window.ttcBalanceSelectedMcbs=[];
  const chosenIds=new Set(window.ttcBalanceSelectedMcbs);
  const eligible=chosenIds.size?baseEligible.filter(m=>chosenIds.has(m.id)):baseEligible;
  const mcbSelection=`<div class="panel rebalance-select-panel"><details><summary>Atur MCB yang dianalisis · ${eligible.length} dari ${baseEligible.length} MCB</summary><div class="sectionbar" style="margin-top:10px"><div><p>Pilih beberapa MCB atau gunakan semua MCB aktif.</p></div><div class="toolbar"><button class="ghost small" onclick="window.ttcBalanceSelectedMcbs=${JSON.stringify(baseEligible.map(x=>x.id))};window.ttcBalanceSimulation=null;render()">Pilih semua</button><button class="ghost small" onclick="window.ttcBalanceSelectedMcbs=[];window.ttcBalanceSimulation=null;render()">Reset</button></div></div><div class="rebalance-mcb-list">${baseEligible.map(m=>`<label class="rebalance-mcb-option"><input type="checkbox" ${!chosenIds.size||chosenIds.has(m.id)?'checked':''} onchange="toggleBalanceMcb('${clean(m.id)}',this.checked)"><span><b>${clean(m.number||m.name||'-')}</b><small>${clean(byId(data.ipdus,m.parentId)?.name||'-')} · ${m.phase} · ${fmt(m.load,2)} A</small></span></label>`).join('')}</div></details></div>`;
  const isAssigned=m=>!!(m.deviceId||data.devices.some(d=>d.sourceA===m.id||d.sourceB===m.id||(d.sourceAIds||[]).includes(m.id)||(d.sourceBIds||[]).includes(m.id)));
  const emptySlots=mcbs.filter(m=>m.type!=='3P'&&['R','S','T'].includes(m.phase)&&num(m.load)===0&&!isAssigned(m));
  const candidates=[];
  eligible.forEach(m=>{
   const sourcePdu=byId(data.ipdus,m.parentId);
   emptySlots.filter(slot=>slot.id!==m.id&&slot.phase!==m.phase&&num(slot.capacity)>=num(m.load))
    .forEach(slot=>{
     const targetPdu=byId(data.ipdus,slot.parentId);
     // IPDU tujuan wajib berada di bawah UPS/source yang sama.
     if(!targetPdu||targetPdu.parentId!==ups.id||!sourcePdu||sourcePdu.parentId!==ups.id)return;
     // Untuk IPDU berbeda, wajib ada kapasitas panel yang tercatat dan spare setelah beban dipindahkan.
     if(targetPdu.id!==sourcePdu.id){
      if(num(targetPdu.capacity)<=0)return;
      const targetState=sumPdu(targetPdu);targetState[slot.phase]+=num(m.load);
      const targetOcc=acOccupancy(targetState,targetPdu.capacity,targetPdu.voltage,targetPdu.capacityUnit||'kVA');
      if(targetOcc===null||targetOcc>100)return;
     }
     const after={...phase};after[m.phase]-=num(m.load);after[slot.phase]+=num(m.load);
     const nextImbalance=imbalance(after),improvement=currentImbalance-nextImbalance;
     if(improvement>0.01)candidates.push({m,from:m.phase,to:slot.phase,after,nextImbalance,improvement,slot,targetPdu,samePdu:targetPdu.id===sourcePdu.id});
    });
  });
  candidates.sort((a,b)=>Number(b.samePdu)-Number(a.samePdu)||b.improvement-a.improvement);
  const best=candidates.slice(0,100);
  // SWAP: exchange two active single-pole MCB circuit positions on the same UPS/source.
  // Both destination breaker positions must be rated for the incoming circuit load.
  const swapCandidates=[];
  for(let i=0;i<eligible.length;i++)for(let j=i+1;j<eligible.length;j++){
   const a=eligible[i],b=eligible[j];if(a.phase===b.phase)continue;
   const pa=byId(data.ipdus,a.parentId),pb=byId(data.ipdus,b.parentId);
   if(!pa||!pb||pa.parentId!==ups.id||pb.parentId!==ups.id)continue;
   if(num(a.capacity)<num(b.load)||num(b.capacity)<num(a.load))continue;
   const after={...phase};after[a.phase]+=num(b.load)-num(a.load);after[b.phase]+=num(a.load)-num(b.load);
   const nextImbalance=imbalance(after),improvement=currentImbalance-nextImbalance;
   if(improvement>0.01)swapCandidates.push({a,b,after,nextImbalance,improvement,samePdu:pa.id===pb.id,pa,pb});
  }
  swapCandidates.sort((a,b)=>Number(b.samePdu)-Number(a.samePdu)||b.improvement-a.improvement);
  const bestSwaps=swapCandidates.slice(0,100);
  // Greedy multi-step optimizer: recalculate phase imbalance after every accepted action.
  const globalPlan=[];let globalState={...phase};const usedMcbs=new Set(),usedSlots=new Set();
  for(let step=0;step<Math.min(eligible.length,12);step++){
   let pick=null;
   for(const c of candidates){if(usedMcbs.has(c.m.id)||usedSlots.has(c.slot.id))continue;const next={...globalState};next[c.from]-=num(c.m.load);next[c.to]+=num(c.m.load);const gain=imbalance(globalState)-imbalance(next);if(gain>0.01&&(!pick||gain>pick.gain))pick={kind:'MOVE',c,next,gain};}
   for(const c of swapCandidates){if(usedMcbs.has(c.a.id)||usedMcbs.has(c.b.id))continue;const next={...globalState};next[c.a.phase]+=num(c.b.load)-num(c.a.load);next[c.b.phase]+=num(c.a.load)-num(c.b.load);const gain=imbalance(globalState)-imbalance(next);if(gain>0.01&&(!pick||gain>pick.gain))pick={kind:'SWAP',c,next,gain};}
   if(!pick)break;globalPlan.push(pick);globalState=pick.next;
   if(pick.kind==='MOVE'){usedMcbs.add(pick.c.m.id);usedSlots.add(pick.c.slot.id)}else{usedMcbs.add(pick.c.a.id);usedMcbs.add(pick.c.b.id)}
  }
  const selected=upsList.map(x=>`<option value="${clean(x.id)}" ${x.id===selectedId?'selected':''}>${clean(x.name)}</option>`).join('');
  const phases=s=>['R','S','T'].map(p=>`<div class="phase-reading phase-${p.toLowerCase()}"><b>${p}</b><strong>${fmt(s[p],2)}</strong><small>A</small></div>`).join('');
  const select=`<div class="panel" style="padding:14px;margin-bottom:12px"><label for="balanceUpsSelect">Pilih UPS</label><select id="balanceUpsSelect" style="width:100%;max-width:520px;padding:10px;border-radius:8px;background:#101d30;color:#e8f1fb;border:1px solid var(--line)" onchange="window.ttcBalanceSelectedUPS=this.value;window.ttcBalanceSimulation=null;render()">${selected}</select></div>`;
  const sim=window.ttcBalanceSimulation;
  const chosen=sim?.mode==='AC'&&sim.upsId===selectedId&&sim.kind!=='SWAP'?best.find(c=>c.m.id===sim.mcbId&&c.slot.id===sim.slotId):null;
  const chosenSwap=sim?.mode==='AC'&&sim.upsId===selectedId&&sim.kind==='SWAP'?bestSwaps.find(c=>c.a.id===sim.mcbId&&c.b.id===sim.otherMcbId):null;
  const after=chosen?chosen.after:(chosenSwap?chosenSwap.after:phase);
  const simulation=`<div class="panel" style="padding:14px;margin-top:14px">
   <div class="sectionbar"><div><h2>Simulasi sebelum & sesudah</h2><p>${chosen?`MOVE: ${clean(chosen.m.number)} ke slot ${clean(chosen.slot.number)} (${chosen.from} → ${chosen.to})`:chosenSwap?`SWAP: ${clean(chosenSwap.a.number)} ↔ ${clean(chosenSwap.b.number)}`:'Pilih rekomendasi MOVE atau SWAP untuk melihat dampak perubahan fase.'}</p></div>${chosen||chosenSwap?'<button class="ghost small" onclick="window.ttcBalanceSimulation=null;render()">Reset simulasi</button>':''}</div>
   <div class="sourcecols">
    <div class="sourcebox a"><h3>SEBELUM REBALANCING</h3><div class="phase-readings">${phases(phase)}</div><b>Phase imbalance: ${fmt(currentImbalance,2)}%</b></div>
    <div class="sourcebox b"><h3>SESUDAH SIMULASI</h3><div class="phase-readings">${phases(after)}</div><b>Phase imbalance: ${fmt(imbalance(after),2)}%</b></div>
   </div>
   ${chosen?`<div class="notice"><b>PINDAHKAN MCB</b><br>Asal: <b>${clean(chosen.m.number)}</b> · ${clean(byId(data.ipdus,chosen.m.parentId)?.name||'-')} · Phase ${chosen.from}<br>Rack: <b>${clean(mcbPlace(chosen.m).rack)}</b> · Service: <b>${clean(mcbPlace(chosen.m).service)}</b><br>Tujuan: slot <b>${clean(chosen.slot.number)}</b> · ${clean(chosen.targetPdu.name)} · Phase ${chosen.to}<br>Rack tujuan: <b>${clean(mcbPlace(chosen.slot).rack)}</b> · Service: <b>Slot kosong</b><br>UPS/source: <b>${clean(ups.name)}</b>. Database tidak diubah.</div>`:''}
   ${chosenSwap?`<div class="notice"><b>TUKAR POSISI MCB (SWAP)</b><br>MCB pertama: <b>${clean(chosenSwap.a.number)}</b> · ${clean(chosenSwap.pa.name)} · Phase ${chosenSwap.a.phase}<br>Rack: <b>${clean(mcbPlace(chosenSwap.a).rack)}</b> · Service: <b>${clean(mcbPlace(chosenSwap.a).service)}</b><br>MCB kedua: <b>${clean(chosenSwap.b.number)}</b> · ${clean(chosenSwap.pb.name)} · Phase ${chosenSwap.b.phase}<br>Rack: <b>${clean(mcbPlace(chosenSwap.b).rack)}</b> · Service: <b>${clean(mcbPlace(chosenSwap.b).service)}</b><br>UPS/source: <b>${clean(ups.name)}</b>. Database tidak diubah.</div>`:''}
  </div>`;
  const moveCards=best.map((c,i)=>{
   const place=mcbPlace(c.m),slotPlace=mcbPlace(c.slot),sourcePdu=byId(data.ipdus,c.m.parentId);
   const chosenRow=chosen&&chosen.m.id===c.m.id&&chosen.slot.id===c.slot.id;
   return `<div class="rebalance-action ${i===0?'best':''}"><div class="rebalance-action-head"><b>MOVE · ${i===0?'Rekomendasi utama':'Alternatif '+i}</b><span class="tag">${fmt(c.nextImbalance,2)}% imbalance</span></div><div class="rebalance-route"><div class="rebalance-location"><small>PINDAHKAN DARI</small><b>${clean(c.m.number||'-')}</b><small>${clean(sourcePdu?.name||'IPDU tidak diketahui')} · Phase ${c.from}</small><small>${clean(place.rack)} · ${clean(place.service)}</small></div><div style="text-align:center;font-size:20px">→</div><div class="rebalance-location"><small>PINDAHKAN KE SLOT KOSONG</small><b>${clean(c.slot.number||'-')}</b><small>${clean(c.targetPdu.name)} · Phase ${c.to}</small><small>${c.samePdu?'IPDU yang sama':'IPDU berbeda · UPS/source sama'}</small><small>${clean(slotPlace.rack)} · Slot kosong</small></div></div><div class="rebalance-kpis"><span>Beban ${fmtA(c.m.load)} · Rating slot ${fmt(c.slot.capacity,0)} A</span><span>Perbaikan ${fmt(c.improvement,2)}%</span></div><button class="${chosenRow?'green':'small primary'}" onclick="window.ttcBalanceSimulation={mode:'AC',upsId:'${selectedId}',mcbId:'${c.m.id}',slotId:'${c.slot.id}'};render()">${chosenRow?'Sedang disimulasikan':'Simulasikan MOVE'}</button></div>`;
  }).join('');
  const swapCards=bestSwaps.map((c,i)=>{
   const placeA=mcbPlace(c.a),placeB=mcbPlace(c.b);
   const chosenRow=chosenSwap&&chosenSwap.a.id===c.a.id&&chosenSwap.b.id===c.b.id;
   return `<div class="rebalance-action"><div class="rebalance-action-head"><b>SWAP · ${i===0?'Rekomendasi utama':'Alternatif '+i}</b><span class="tag">${fmt(c.nextImbalance,2)}% imbalance</span></div><div class="rebalance-route"><div class="rebalance-location"><small>MCB PERTAMA</small><b>${clean(c.a.number||'-')}</b><small>${clean(c.pa.name)} · Phase ${c.a.phase}</small><small>${clean(placeA.rack)} · ${clean(placeA.service)}</small><small>Beban ${fmtA(c.a.load)}</small></div><div style="text-align:center;font-size:20px">↔</div><div class="rebalance-location"><small>MCB KEDUA</small><b>${clean(c.b.number||'-')}</b><small>${clean(c.pb.name)} · Phase ${c.b.phase}</small><small>${clean(placeB.rack)} · ${clean(placeB.service)}</small><small>Beban ${fmtA(c.b.load)}</small></div></div><div class="rebalance-kpis"><span>${c.samePdu?'IPDU yang sama':'IPDU berbeda · UPS/source sama'}</span><span>Perbaikan ${fmt(c.improvement,2)}%</span></div><button class="${chosenRow?'green':'small primary'}" onclick="window.ttcBalanceSimulation={mode:'AC',kind:'SWAP',upsId:'${selectedId}',mcbId:'${c.a.id}',otherMcbId:'${c.b.id}'};render()">${chosenRow?'Sedang disimulasikan':'Simulasikan SWAP'}</button></div>`;
  }).join('');
  const moveList=moveCards||'<div class="notice warn">Belum ada slot kosong yang memenuhi syarat MOVE.</div>';
  const swapList=swapCards||'<div class="notice warn">Belum ditemukan pasangan MCB yang aman untuk SWAP.</div>';
  const bestMove=[...best].sort((a,b)=>b.improvement-a.improvement)[0],bestSwap=[...bestSwaps].sort((a,b)=>b.improvement-a.improvement)[0];
  const preferred=bestMove&&bestSwap?(bestMove.improvement>=bestSwap.improvement?{kind:'MOVE',c:bestMove}:{kind:'SWAP',c:bestSwap}):bestMove?{kind:'MOVE',c:bestMove}:bestSwap?{kind:'SWAP',c:bestSwap}:null;
  const globalRows=globalPlan.map((x,i)=>`<div class="rebalance-mini">${i+1}. <b>${x.kind}</b> · ${x.kind==='MOVE'?`${clean(x.c.m.number)}: ${clean(byId(data.ipdus,x.c.m.parentId)?.name||'-')} → ${clean(x.c.slot.number)}: ${clean(x.c.targetPdu.name)}`:`${clean(x.c.a.number)} (${clean(x.c.pa.name)}) ↔ ${clean(x.c.b.number)} (${clean(x.c.pb.name)})`} · imbalance ${fmt(imbalance(x.next),2)}%</div>`).join('');
  const recommendation=`<div class="panel" style="padding:14px;margin-top:12px"><div class="sectionbar"><div><h3>Solusi terbaik</h3><p>Sistem memilih hasil perbaikan terbesar dari MOVE dan SWAP.</p></div></div>${preferred?(preferred.kind==='MOVE'?`<div class="rebalance-action best"><div class="rebalance-action-head"><b>MOVE · Pilihan terbaik</b><span class="tag">${fmt(preferred.c.nextImbalance,2)}%</span></div><div class="rebalance-route"><div class="rebalance-location"><small>ASAL</small><b>${clean(preferred.c.m.number)}</b><small>${clean(byId(data.ipdus,preferred.c.m.parentId)?.name||'-')} · Phase ${preferred.c.from}</small><small>${clean(mcbPlace(preferred.c.m).rack)} · ${clean(mcbPlace(preferred.c.m).service)}</small></div><div style="text-align:center">→</div><div class="rebalance-location"><small>TUJUAN · SLOT KOSONG</small><b>${clean(preferred.c.slot.number)}</b><small>${clean(preferred.c.targetPdu.name)} · Phase ${preferred.c.to}</small><small>${clean(mcbPlace(preferred.c.slot).rack)} · Service belum terpasang</small></div></div><div class="rebalance-kpis"><span>Perbaikan ${fmt(preferred.c.improvement,2)}%</span><span>${fmtA(preferred.c.m.load)}</span></div><button class="small primary" onclick="window.ttcBalanceSimulation={mode:'AC',upsId:'${selectedId}',mcbId:'${preferred.c.m.id}',slotId:'${preferred.c.slot.id}'};render()">Simulasikan solusi</button></div>`:`<div class="rebalance-action best"><div class="rebalance-action-head"><b>SWAP · Pilihan terbaik</b><span class="tag">${fmt(preferred.c.nextImbalance,2)}%</span></div><div class="rebalance-route"><div class="rebalance-location"><small>MCB PERTAMA</small><b>${clean(preferred.c.a.number)}</b><small>${clean(preferred.c.pa.name)} · Phase ${preferred.c.a.phase}</small><small>${clean(mcbPlace(preferred.c.a).rack)} · ${clean(mcbPlace(preferred.c.a).service)}</small></div><div style="text-align:center">↔</div><div class="rebalance-location"><small>MCB KEDUA</small><b>${clean(preferred.c.b.number)}</b><small>${clean(preferred.c.pb.name)} · Phase ${preferred.c.b.phase}</small><small>${clean(mcbPlace(preferred.c.b).rack)} · ${clean(mcbPlace(preferred.c.b).service)}</small></div></div><div class="rebalance-kpis"><span>Perbaikan ${fmt(preferred.c.improvement,2)}%</span></div><button class="small primary" onclick="window.ttcBalanceSimulation={mode:'AC',kind:'SWAP',upsId:'${selectedId}',mcbId:'${preferred.c.a.id}',otherMcbId:'${preferred.c.b.id}'};render()">Simulasikan solusi</button></div>`):'<div class="notice warn">Belum ada rekomendasi yang memenuhi syarat keamanan dan memperbaiki imbalance.</div>'}</div>`;
  root.innerHTML=top+select+
   `<div class="rebalance-compact">
    
    ${simulation}
    ${recommendation}
    ${mcbSelection}
    <details class="rebalance-details"><summary>Semua rekomendasi MOVE · ${best.length}</summary><div class="rebalance-detail-list">${moveList}</div></details>
    <details class="rebalance-details"><summary>Semua rekomendasi SWAP · ${bestSwaps.length}</summary><div class="rebalance-detail-list">${swapList}</div></details>
    <details class="rebalance-details"><summary>Rencana otomatis MOVE + SWAP · ${globalPlan.length} langkah</summary><div class="rebalance-detail-list"><div class="rebalance-kpis"><span>Imbalance awal ${fmt(currentImbalance,2)}%</span><span>Prediksi akhir ${fmt(imbalance(globalState),2)}%</span></div>${globalRows||'<div class="notice">Belum ada kombinasi tambahan yang memperbaiki keseimbangan.</div>'}<div class="notice">Rencana simulasi bertahap. Database tidak diubah.</div></div></details>
    
    <div class="notice warn">Rekomendasi adalah simulasi. Sebelum pekerjaan fisik, engineer wajib memverifikasi rating MCB, kapasitas slot, source, kabel, busbar, proteksi, netral, harmonisa, dan redundansi.</div>
   </div>`;
  return;
 }
 const rectifiers=naturalSort(data.rectifiers.filter(x=>x&&x.id),x=>x.name);
 if(!rectifiers.length){root.innerHTML=top+totals+'<div class="notice warn">Belum ada data Rectifier untuk menganalisis distribusi DC. Tambahkan Rectifier dan DCPDU terlebih dahulu.</div>';return;}
 const selectedId=rectifiers.some(x=>x.id===window.ttcBalanceSelectedRectifier)?window.ttcBalanceSelectedRectifier:rectifiers[0].id;
 window.ttcBalanceSelectedRectifier=selectedId;
 const rect=byId(data.rectifiers,selectedId);
 const pdus=naturalSort(data.dcpdus.filter(p=>(p.sourceAId||p.parentId)===rect.id||p.sourceBId===rect.id),p=>p.name);
 const rectLoad=sumSource(rect,'DC').R;
 const rectCap=num(rect.capacity);
 const opts=rectifiers.map(x=>`<option value="${clean(x.id)}" ${x.id===selectedId?'selected':''}>${clean(x.name)}</option>`).join('');
 const select=`<div class="panel" style="padding:14px;margin-bottom:12px"><label for="balanceRectifierSelect">Pilih Rectifier / DC source</label><select id="balanceRectifierSelect" style="width:100%;max-width:520px;padding:10px;border-radius:8px;background:#101d30;color:#e8f1fb;border:1px solid var(--line)" onchange="window.ttcBalanceSelectedRectifier=this.value;window.ttcBalanceSimulation=null;render()">${opts}</select></div>`;
 const pduLoad=p=>data.mcbs.filter(m=>m.parentId===p.id).reduce((s,m)=>s+num(m.load),0);
 const mcbRows=pdus.flatMap(p=>{const feed=(p.sourceAId||p.parentId)===rect.id?'A':'B';return data.mcbs.filter(m=>m.parentId===p.id&&(m.sourceSlot==='B'?'B':'A')===feed&&num(m.load)>0).map(m=>({m,p}));});
 const currentSim=window.ttcBalanceSimulation;
 const cards=pdus.map(p=>{
  const load=pduLoad(p),cap=num(p.capacity),occ=cap>0?load/cap*100:null;
  return `<div class="card"><div class="cardtop"><div><h3>${clean(p.name)}</h3><div class="sub">Source ${p.sourceBId===rect.id?'B':'A'} · ${data.mcbs.filter(m=>m.parentId===p.id).length} MCB</div></div><span class="tag dc">${cap?fmt(cap,1)+' A':'Kapasitas —'}</span></div><div class="metrics"><div class="metric"><small>LOAD</small><b>${fmt(load,2)} A</b></div><div class="metric"><small>SPARE</small><b>${cap?fmt(Math.max(0,cap-load),2)+' A':'—'}</b></div><div class="metric"><small>OCCUPANCY</small><b>${occ===null?'—':fmt(occ,1)+'%'}</b></div></div>${occ===null?'<div class="sub">Isi kapasitas DCPDU untuk menghitung spare capacity.</div>':occMarkup(occ)}</div>`;
 }).join('')||'<div class="empty">Belum ada DCPDU yang terhubung ke Rectifier ini.</div>';
 // DC: hanya usulan pemindahan hipotetis ke DCPDU lain yang terhubung ke Rectifier yang sama,
 // berada pada feed A/B yang sama, dan kapasitas target diketahui serta cukup.
 const isAssigned=m=>!!(m.deviceId||data.devices.some(d=>d.sourceA===m.id||d.sourceB===m.id||(d.sourceAIds||[]).includes(m.id)||(d.sourceBIds||[]).includes(m.id)));
 const emptyDcSlots=data.mcbs.filter(m=>m.system==='DC'&&num(m.load)===0&&!isAssigned(m));
 const candidates=[];
 mcbRows.forEach(({m,p})=>{
  const feed=m.sourceSlot==='B'?'B':'A';
  // DC tidak memiliki fase R/S/T; pencarian slot berdasarkan feed/source A atau B.
  emptyDcSlots.filter(slot=>slot.id!==m.id&&(slot.sourceSlot==='B'?'B':'A')===feed&&num(slot.capacity)>=num(m.load))
   .forEach(slot=>{
    const t=byId(data.dcpdus,slot.parentId);
    if(!t||t.id===p.id&&slot.id===m.id)return;
    const sameRect=(t.sourceAId||t.parentId)===rect.id&&feed==='A'||t.sourceBId===rect.id&&feed==='B';
    const sourceSame=(p.sourceBId===rect.id?'B':'A')===feed;
    if(!sameRect||!sourceSame||num(t.capacity)<=0)return;
    const targetLoad=pduLoad(t),spare=num(t.capacity)-targetLoad;
    if(t.id!==p.id&&spare+1e-9<num(m.load))return;
    const sourceAfter=t.id===p.id?targetLoad: pduLoad(p)-num(m.load);
    const targetAfter=t.id===p.id?targetLoad:targetLoad+num(m.load);
    const sourceOcc=p.capacity>0?sourceAfter/num(p.capacity)*100:null;
    const targetOcc=targetAfter/num(t.capacity)*100;
    candidates.push({m,p,t,slot,sourceAfter,targetAfter,targetOcc,sourceOcc,samePdu:t.id===p.id,feed});
   });
 });
 candidates.sort((a,b)=>Number(b.samePdu)-Number(a.samePdu)||a.targetOcc-b.targetOcc);
 const chosen=currentSim?.mode==='DC'&&currentSim.rectifierId===selectedId?candidates.find(x=>x.m.id===currentSim.mcbId&&x.slot.id===currentSim.slotId):null;
 const rows=candidates.slice(0,50).map((c,i)=>{
  const rack=byId(data.racks,c.m.rackId),dev=byId(data.devices,c.m.deviceId);
  const chosenRow=chosen&&chosen.m.id===c.m.id&&chosen.slot.id===c.slot.id;
  return `<div class="rebalance-action ${i===0?'best':''}"><div class="rebalance-action-head"><b>MOVE DC · ${i===0?'Rekomendasi utama':'Alternatif '+i}</b><span class="tag">Feed ${c.feed}</span></div><div class="rebalance-route"><div class="rebalance-location"><small>PINDAHKAN DARI</small><b>${clean(c.m.number||'-')}</b><small>${clean(c.p.name)} · DCPDU asal</small><small>${clean(rack?.name||c.m.rackName||'Rack —')} · ${clean(dev?.name||c.m.deviceName||'Service —')}</small></div><div style="text-align:center;font-size:20px">→</div><div class="rebalance-location"><small>PINDAHKAN KE SLOT KOSONG</small><b>${clean(c.slot.number||'-')}</b><small>${clean(c.t.name)} · DCPDU tujuan</small><small>Feed ${c.feed} · Rectifier sama</small></div></div><div class="rebalance-kpis"><span>Beban ${fmt(c.m.load,2)} A · Rating ${fmt(c.slot.capacity,0)} A</span><span>Occupancy tujuan ${fmt(c.targetOcc,1)}%</span></div><button class="${chosenRow?'green':'small primary'}" onclick="window.ttcBalanceSimulation={mode:'DC',rectifierId:'${selectedId}',mcbId:'${c.m.id}',slotId:'${c.slot.id}'};render()">${chosenRow?'Sedang disimulasikan':'Simulasikan MOVE'}</button></div>`;
 }).join('');
 const table=rows?`<div class="rebalance-detail-list">${rows}</div>`:'<div class="notice warn">Belum ada slot MCB DC kosong yang sesuai. Pastikan rating, kapasitas DCPDU, Rectifier, dan feed A/B sama.</div>';
 const simPanel=chosen?`<div class="panel" style="padding:14px;margin-top:14px"><div class="sectionbar"><div><h2>Simulasi sebelum & sesudah</h2><p>MCB ${clean(chosen.m.number)} → slot ${clean(chosen.slot.number)} · ${fmt(chosen.m.load,2)} A · Feed ${chosen.feed}</p></div><button class="ghost small" onclick="window.ttcBalanceSimulation=null;render()">Reset simulasi</button></div><div class="sourcecols"><div class="sourcebox a"><h3>SEBELUM</h3><p>${clean(chosen.p.name)}: ${fmt(pduLoad(chosen.p),2)} A</p>${chosen.t.id!==chosen.p.id?`<p>${clean(chosen.t.name)}: ${fmt(pduLoad(chosen.t),2)} A</p>`:''}</div><div class="sourcebox b"><h3>SESUDAH SIMULASI</h3><p>${clean(chosen.p.name)}: ${fmt(chosen.sourceAfter,2)} A</p>${chosen.t.id!==chosen.p.id?`<p>${clean(chosen.t.name)}: ${fmt(chosen.targetAfter,2)} A (${fmt(chosen.targetOcc,1)}% kapasitas)</p>`:`<p>Beban DCPDU tetap ${fmt(chosen.targetAfter,2)} A; relokasi hanya ke slot MCB kosong pada panel yang sama.</p>`}</div></div><div class="notice">DCPDU tujuan memakai Rectifier dan feed ${chosen.feed} yang sama. DC tidak memiliki fase R/S/T; pemilihan slot mengikuti feed dan kompatibilitas rating. Database tidak diubah.</div></div>`:'<div class="panel" style="padding:14px;margin-top:14px"><h3>Simulasi sebelum & sesudah</h3><div class="sub">Pilih rekomendasi untuk membandingkan load DCPDU asal dan tujuan.</div></div>';
 root.innerHTML=top+select+
  `<div class="rebalance-compact">
   <div class="panel" style="padding:13px"><div class="sectionbar"><div><h3>${clean(rect.name)}</h3><p>Ringkasan beban DC · ${pdus.length} DCPDU</p></div><span class="tag">${rectCap?fmt(rectLoad/rectCap*100,1)+'% terpakai':'Kapasitas belum diisi'}</span></div><div class="rebalance-summary"><div class="metric"><small>TOTAL LOAD</small><b>${fmt(rectLoad,2)} A</b></div><div class="metric"><small>KAPASITAS</small><b>${rectCap?fmt(rectCap,2)+' A':'—'}</b></div><div class="metric"><small>REKOMENDASI</small><b>${candidates.length}</b></div></div></div>
   <details class="rebalance-details"><summary>Lihat beban setiap DCPDU · ${pdus.length}</summary><div class="rebalance-detail-list">${cards}</div></details>
   ${simPanel}
   <details class="rebalance-details" open><summary>Rekomendasi pemindahan · ${candidates.length}</summary>${table}</details>
   <div class="notice warn">Rekomendasi hanya simulasi. Verifikasi source, feed A/B, polaritas, rating MCB, kabel, busbar, proteksi, dan redundansi sebelum pekerjaan fisik. Database tidak diubah.</div>
  </div>`;
}


/* ===== SURVEY PENAMBAHAN PERANGKAT: simulasi tanpa mengubah inventori ===== */
window.ttcSurveyState=window.ttcSurveyState||{system:'AC',sourceId:'',rackMode:'new',rackId:'',loads:[]};
if(!('rackId' in window.ttcSurveyState))window.ttcSurveyState.rackId='';
function renderSurvey(root){
 const st=window.ttcSurveyState,ac=st.system==='AC',sources=naturalSort(ac?data.ups:data.rectifiers,x=>x.name);
 if(!sources.some(x=>x.id===st.sourceId))st.sourceId=sources[0]?.id||'';
 const options=sources.map(x=>`<option value="${clean(x.id)}" ${x.id===st.sourceId?'selected':''}>${clean(x.name)}</option>`).join('');
 const sourcePdus=pduArr(st.system).filter(p=>ac?p.parentId===st.sourceId:(p.sourceAId||p.parentId)===st.sourceId||p.sourceBId===st.sourceId);
 const sourcePduIds=new Set(sourcePdus.map(p=>p.id));
 const rackHasDevices=r=>!!r&&data.devices.some(d=>d.rackId===r.id);
 const connectedRacks=[...new Map(data.mcbs.filter(m=>sourcePduIds.has(m.parentId)).map(m=>byId(data.racks,rackIdForMcb(m))).filter(r=>r&&rackHasDevices(r)).map(r=>[r.id,r])).values()].sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),undefined,{numeric:true}));
 if(!connectedRacks.some(r=>r.id===st.rackId))st.rackId=connectedRacks[0]?.id||'';
 const rackOptions=connectedRacks.map(r=>`<option value="${clean(r.id)}" ${r.id===st.rackId?'selected':''}>${clean(r.name)}${r.location?' · '+clean(r.location):''}</option>`).join('');
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Survey Penambahan Perangkat'}]);
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">ENGINEERING SIMULATION</div><h2>Survey Penambahan Perangkat</h2><p>Hitung dampak beban sebelum perangkat dipasang. Simulasi tidak mengubah database.</p></div></div>
 <div class="survey-panel"><div class="toolbar" style="margin-bottom:12px">
 <button class="${ac?'primary':'ghost'}" onclick="window.ttcSurveyState.system='AC';window.ttcSurveyState.sourceId='';window.ttcSurveyState.loads=[];render()">⚡ AC · UPS</button>
 <button class="${!ac?'primary':'ghost'}" onclick="window.ttcSurveyState.system='DC';window.ttcSurveyState.sourceId='';window.ttcSurveyState.loads=[];render()">⎓ DC · Rectifier</button></div>
 <div class="survey-grid"><div class="field"><label>${ac?'Pilih UPS':'Pilih Rectifier'}</label><select class="survey-input" id="surveySource">${options}</select></div>
 <div class="field"><label>Jenis Rack tujuan</label><select class="survey-input" id="surveyRackMode"><option value="new" ${st.rackMode==='new'?'selected':''}>Rack Baru · Rack kosong</option><option value="existing" ${st.rackMode==='existing'?'selected':''}>Rack Existing · Pilih Rack di UPS/Rectifier</option></select></div>
 ${st.rackMode==='existing'?`<div class="field"><label>Pilih Rack Existing · ${ac?'di bawah UPS':'di bawah Rectifier'}</label><select class="survey-input" id="surveyRackId" ${connectedRacks.length?'':'disabled'}>${rackOptions||'<option value="">Tidak ada Rack Existing yang terhubung ke sumber ini</option>'}</select><small class="sub">Load baru akan disimulasikan pada Rack yang dipilih.</small></div>`:''}
 <div class="field"><label>Jumlah perangkat baru</label><input class="survey-input" id="surveyCount" type="number" min="1" max="30" step="1" value="${Math.max(1,st.loads.length||1)}" inputmode="numeric"></div></div>
 <div class="toolbar" style="margin-top:12px"><button class="primary" id="surveyPrepare">Buat kolom beban</button></div>
 <div id="surveyLoadFields" style="margin-top:12px">${st.loads.length?st.loads.map((v,i)=>`<div class="survey-device-row"><div class="field"><label>Perangkat ${i+1}</label><input class="survey-input" value="${clean(v.name||('Perangkat '+(i+1)))}" data-survey-name="${i}" autocomplete="off"></div><div class="field"><label>Beban (A)</label><input class="survey-input" type="number" min="0" step="any" value="${clean(v.load??'')}" data-survey-load="${i}" inputmode="decimal" autocomplete="off"></div></div>`).join(''):'<div class="sub">Masukkan jumlah perangkat, lalu tekan “Buat kolom beban”.</div>'}</div>
 <div class="toolbar" style="margin-top:12px"><button class="green" id="surveyCalculate">Hitung Before / After & Rekomendasi</button></div></div><div id="surveyOutput"></div>`;
 const srcSelect=root.querySelector('#surveySource');
 const rackModeSelect=root.querySelector('#surveyRackMode');
 rackModeSelect?.addEventListener('change',()=>{st.rackMode=rackModeSelect.value;st.rackId='';renderSurvey(root);});
 srcSelect?.addEventListener('change',()=>{st.sourceId=srcSelect.value;st.rackId='';renderSurvey(root);});
 root.querySelector('#surveyRackId')?.addEventListener('change',e=>{st.rackId=e.target.value;root.querySelector('#surveyOutput').innerHTML='';});
 root.querySelector('#surveyPrepare')?.addEventListener('click',()=>{
  const n=Math.max(1,Math.min(30,parseInt(root.querySelector('#surveyCount').value,10)||1));
  st.loads=Array.from({length:n},(_,i)=>({name:st.loads[i]?.name||`Perangkat ${i+1}`,load:st.loads[i]?.load??''}));
  renderSurvey(root);
 });
 root.querySelector('#surveyCalculate')?.addEventListener('click',()=>{
  st.sourceId=srcSelect.value;st.rackMode=rackModeSelect?.value||'new';
  st.rackId=root.querySelector('#surveyRackId')?.value||st.rackId||'';
  if(st.rackMode==='existing'&&!st.rackId)return alert('Pilih Rack Existing terlebih dahulu.');
  const names=[...root.querySelectorAll('[data-survey-name]')],loads=[...root.querySelectorAll('[data-survey-load]')];
  const entries=loads.map((el,i)=>({name:names[i]?.value.trim()||`Perangkat ${i+1}`,load:Math.max(0,Number(el.value)||0)}));
  if(!entries.length)return alert('Buat kolom beban perangkat terlebih dahulu.');
  if(entries.some(x=>!Number.isFinite(x.load)||x.load<=0))return alert('Isi beban setiap perangkat dengan angka lebih dari 0 A.');
  st.loads=entries;root.querySelector('#surveyOutput').innerHTML=surveyCalculate(st.system,st.sourceId,entries);
 });
}
function surveyCalculate(system,sourceId,entries){
 const ac=system==='AC',src=byId(srcArr(system),sourceId);
 if(!src)return '<div class="notice warn">Sumber tidak ditemukan.</div>';
 const totalNew=entries.reduce((a,x)=>a+x.load,0);
 const phaseBefore=ac?sumSource(src,'AC'):{R:sumSource(src,'DC').R,S:0,T:0};
 const beforeOcc=ac?acOccupancy(phaseBefore,src.capacity,src.voltage,src.capacityUnit||src.unit||'kVA'):dcOccupancy(phaseBefore.R,src.capacity,src.voltage,src.capacityUnit||'A');
 const pduList=pduArr(system).filter(p=>ac?p.parentId===src.id:(p.sourceAId||p.parentId)===src.id||p.sourceBId===src.id),pduIds=new Set(pduList.map(p=>p.id));
 const assigned=m=>!!(m.deviceId||deviceForMcb(m)||num(m.load)>0||(m.type==='3P'&&(num(m.loadR)+num(m.loadS)+num(m.loadT)>0)));
 // Survey hanya boleh merekomendasikan MCB kosong yang sudah memiliki relasi Rack valid.
 // Relasi dibaca dari mcb.rackId, perangkat yang terhubung ke MCB, atau mcb.rackName.
 const rackHasDevices=rack=>!!rack&&data.devices.some(d=>d.rackId===rack.id);
 const rackMode=window.ttcSurveyState.rackMode||'new';
 const selectedRackId=window.ttcSurveyState.rackId||'';
 const free=data.mcbs.filter(m=>{
  const rack=byId(data.racks,rackIdForMcb(m));
  const isExisting=rackHasDevices(rack);
  return pduIds.has(m.parentId)&&(ac?m.system!=='DC':m.system==='DC')&&!assigned(m)&&num(m.capacity)>0&&!!rack&&
   (rackMode==='existing'?(isExisting&&rack.id===selectedRackId):!isExisting);
 });
 const recommendations=[];let after={...phaseBefore},used=[];
 if(ac){
  const candidates=free.filter(m=>m.type!=='3P'&&['R','S','T'].includes(m.phase));
  entries.forEach(entry=>{
   const ranked=candidates.filter(m=>!used.includes(m.id)&&num(m.capacity)>=entry.load).map(m=>{const test={...after};test[m.phase]+=entry.load;return {m,phase:m.phase,test,imbalance:imbalance(test)};}).sort((a,b)=>a.imbalance-b.imbalance);
   const pick=ranked[0];if(pick){used.push(pick.m.id);after=pick.test;recommendations.push({entry,m:pick.m,phase:pick.phase});}else recommendations.push({entry,m:null});
  });
 }else{
  entries.forEach(entry=>{
   const ranked=free.filter(m=>{const p=byId(data.dcpdus,m.parentId),feed=p?.sourceBId===src.id?'B':'A';return !used.includes(m.id)&&num(m.capacity)>=entry.load&&(m.sourceSlot==='B'?'B':'A')===feed;}).sort((a,b)=>num(a.capacity)-num(b.capacity));
   const pick=ranked[0];if(pick){used.push(pick.id);recommendations.push({entry,m:pick});}else recommendations.push({entry,m:null});
  });after.R+=totalNew;
 }
 const afterOcc=ac?acOccupancy(after,src.capacity,src.voltage,src.capacityUnit||src.unit||'kVA'):dcOccupancy(after.R,src.capacity,src.voltage,src.capacityUnit||'A');
 let swapHtml='';
 if(ac&&imbalance(after)>imbalance(phaseBefore)+0.01){
  const active=data.mcbs.filter(m=>pduIds.has(m.parentId)&&m.type!=='3P'&&['R','S','T'].includes(m.phase)&&num(m.load)>0);
  let best=null;
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
   const a=active[i],b=active[j];if(a.phase===b.phase||num(a.capacity)<num(b.load)||num(b.capacity)<num(a.load))continue;
   const test={...after};test[a.phase]+=num(b.load)-num(a.load);test[b.phase]+=num(a.load)-num(b.load);
   const gain=imbalance(after)-imbalance(test);if(gain>0.01&&(!best||gain>best.gain))best={a,b,test,gain};
  }
  if(best)swapHtml=`<div class="survey-recommendation best"><b>REKOMENDASI SWAP MCB</b><p>Tukar MCB <b>${clean(best.a.number)}</b> (${clean(byId(data.ipdus,best.a.parentId)?.name||'IPDU')} · ${best.a.phase}) dengan MCB <b>${clean(best.b.number)}</b> (${clean(byId(data.ipdus,best.b.parentId)?.name||'IPDU')} · ${best.b.phase}).</p><p>Imbalance setelah penambahan: <b>${fmt(imbalance(after),2)}%</b> → setelah swap: <b>${fmt(imbalance(best.test),2)}%</b>.</p><small>Verifikasi rating dan kondisi instalasi sebelum eksekusi.</small></div>`;
  else swapHtml='<div class="notice warn">Imbalance meningkat. Belum ditemukan pasangan MCB yang aman untuk swap berdasarkan data inventori.</div>';
 }else if(ac)swapHtml='<div class="notice">Tidak diperlukan swap karena phase imbalance tidak meningkat.</div>';
 const phaseHtml=s=>`<div class="phase-readings">${['R','S','T'].map(p=>`<div class="phase-reading phase-${p.toLowerCase()}"><b>${p}</b><strong>${fmt(s[p],2)}</strong><small>A</small></div>`).join('')}</div>`;
 const rows=recommendations.map((r,i)=>{
  if(!r.m)return `<div class="survey-recommendation"><b>${clean(r.entry.name)}</b> · ${fmt(r.entry.load,2)} A<br><span class="sub">Belum ditemukan MCB kosong dengan rating cukup pada ${rackMode==='existing'?'Rack Existing '+clean(byId(data.racks,selectedRackId)?.name||'yang dipilih'):'Rack Baru (kosong)'} yang terhubung ke ${clean(src.name)}. Periksa relasi Rack dan ketersediaan MCB.</span></div>`;
  const p=byId(pduArr(system),r.m.parentId),rack=byId(data.racks,rackIdForMcb(r.m));
  return `<div class="survey-recommendation ${i===0?'best':''}"><b>${clean(r.entry.name)}</b> · ${fmt(r.entry.load,2)} A<br>Rekomendasi Rack terhubung: <b>${clean(rack.name)}</b> · MCB ${clean(r.m.number||'-')} · ${clean(p?.name||'PDU')} ${ac?'· Phase '+r.phase:'· Feed '+(r.m.sourceSlot||'A')}<br><span class="sub">Lokasi Rack: ${clean(rack.location||'Belum diisi')} · Containment: ${clean(rack.containment||'—')} · Rating MCB ${fmt(r.m.capacity,0)} A</span></div>`;
 }).join('');
 return `<div class="survey-panel"><div class="sectionbar"><div><h2>Before / After · ${clean(src.name)}</h2><p>Penambahan ${entries.length} perangkat · total beban baru ${fmt(totalNew,2)} A</p></div></div>
 <div class="survey-result-grid"><div class="survey-kpi"><small>OCCUPANCY BEFORE</small><b>${beforeOcc===null?'—':fmt(beforeOcc,2)+'%'}</b></div><div class="survey-kpi"><small>OCCUPANCY AFTER</small><b>${afterOcc===null?'—':fmt(afterOcc,2)+'%'}</b></div></div>
 ${ac?`<div class="survey-result-grid" style="margin-top:9px"><div class="survey-kpi"><small>PHASE IMBALANCE BEFORE</small><b>${fmt(imbalance(phaseBefore),2)}%</b></div><div class="survey-kpi"><small>PHASE IMBALANCE AFTER</small><b>${fmt(imbalance(after),2)}%</b></div></div><div class="sourcecols" style="margin-top:10px"><div class="sourcebox a"><h3>BEFORE · ${clean(src.name)}</h3>${phaseHtml(phaseBefore)}</div><div class="sourcebox b"><h3>AFTER · SIMULASI</h3>${phaseHtml(after)}</div></div>`:`<div class="survey-result-grid" style="margin-top:9px"><div class="survey-kpi"><small>LOAD BEFORE</small><b>${fmt(phaseBefore.R,2)} A</b></div><div class="survey-kpi"><small>LOAD AFTER</small><b>${fmt(after.R,2)} A</b></div></div>`}
 <h3 style="margin:16px 0 8px">Rekomendasi Rack & MCB</h3><div class="notice">${rackMode==='existing'?'Mode Rack Existing: load baru diarahkan ke Rack '+clean(byId(data.racks,selectedRackId)?.name||'yang dipilih')+' di bawah sumber '+clean(src.name)+'. Rekomendasi hanya memakai MCB kosong yang terhubung ke Rack tersebut.':'Mode Rack Baru: sistem mencari Rack kosong yang sudah terkoneksi ke MCB kosong yang sesuai.'}</div>${rows}${swapHtml}
 <div class="notice warn">Hasil simulasi berdasarkan MCB kosong, rating, relasi sumber, dan data Rack. Verifikasi teknis di lapangan sebelum pemasangan atau swap. Database tidak diubah.</div></div>`;
}

function renderHome(root){
 setCrumb([{label:'Overview'}]);
 let totalLoad=data.ups.reduce((a,x)=>a+Object.values(sumSource(x,'AC')).reduce((u,v)=>u+v,0),0);
 root.innerHTML=`<div class="stats">${stat('UPS',data.ups.length)}${stat('RECTIFIER',data.rectifiers.length)}${stat('IPDU / DCPDU',data.ipdus.length+data.dcpdus.length)}${stat('MCB / PERANGKAT',data.mcbs.length+' / '+data.devices.length)}</div>
 <div class="sectionbar"><div><h2>Power systems</h2><p>AC dan DC dikelola terpisah, tetapi perangkat dapat memiliki dua sumber dari sistem berbeda.</p></div></div>
 <div class="grid">
 ${homeTile('⚡','AC INVENTORY','UPS → IPDU → MCB','ac','ac')}
 ${homeTile('⎓','DC INVENTORY','Rectifier → DCPDU → MCB','dc','dc')}
 ${homeTile('▤','RACK & SERVICE','Rack, perangkat, Source A dan B','rack','rack')}
 ${homeTile('⌘','TOPOLOGY','Peta hubungan sumber listrik','topology','topology')}
 ${homeTile('＋','SURVEY PENAMBAHAN','Simulasi before / after UPS & Rectifier','survey','survey')}
 </div>
 <div class="notice">Occupancy ditampilkan pada UPS, IPDU, Rectifier, DCPDU, dan MCB. Warna: hijau 0–35%, kuning >35–<40%, merah ≥40%. Untuk DC, tegangan wajib diisi dan ditampilkan pada kartu. Data contoh awal dapat diedit atau diganti dengan data inventori aktual.</div>
 <div class="sectionbar"><div><h2>Ringkasan data</h2><p>Jumlah item yang tersimpan pada browser ini.</p></div></div>
 <div class="panel" style="padding:14px"><div class="sub">Total perangkat dengan Source A atau B: <b style="color:var(--txt)">${data.devices.filter(x=>x.sourceA||x.sourceB).length}</b> · Rack terdaftar: <b style="color:var(--txt)">${data.racks.length}</b> · MCB belum ditentukan fase: <b style="color:var(--txt)">${data.mcbs.filter(m=>m.system==='AC'&&m.type==='1P'&&!m.phase).length}</b></div></div>`;
}
function homeTile(icon,title,desc,p,cl){return `<div class="card clickable" onclick="setPage('${p}')"><div style="font-size:25px;margin-bottom:10px">${icon}</div><h3>${title}</h3><div class="sub">${desc}</div><div class="cardfoot"><span class="sub">Buka menu</span><b>→</b></div></div>`}
function renderSources(root,sys){
 let arr=srcArr(sys),label=sys==='AC'?'UPS':'RECTIFIER';
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:label+' Inventory'}]);
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">${sys} POWER SYSTEM</div><h2>${label} Inventory</h2><p>${sys==='AC'?'AC · Load R/S/T · Occupancy · Phase imbalance':'DC · Load DC · Occupancy'}</p></div><div class="toolbar"><input data-focus-key="main-search" autocomplete="off" placeholder="Cari ${label}..." value="${clean(search)}" oninput="search=this.value;render()"><button class="primary" onclick="openForm('${sys==='AC'?'ups':'rectifier'}')">＋ Tambah ${label}</button></div></div>
 <div class="inventory-list-scroll"><div class="grid source-grid">${naturalSort(arr.filter(x=>x.name.toLowerCase().includes(search.toLowerCase())),x=>x.name).map(x=>sourceCard(x,sys)).join('')||'<div class="empty">Belum ada data. Tambahkan '+label+' pertama.</div>'}</div></div>`;
}
function sourceCard(x,sys){
 let s=sumSource(x,sys),total=s.R+s.S+s.T,children=pduArr(sys).filter(p=>sys==='DC'?((p.sourceAId||p.parentId)===x.id||p.sourceBId===x.id):p.parentId===x.id).length;
 const slot=inferSourceSlot(x),slotClass=sys==='AC'?(slot==='B'?'source-b-card':'source-a-card'):'rectifier-card';
 return `<div class="card clickable ${slotClass}" onclick="openSource('${x.id}','${sys}')"><div class="cardtop"><div><h3>${clean(x.name)}</h3><div class="sub">${clean(x.location||'Lokasi belum diisi')}</div></div>${sys==='AC'?`<span class="tag ${slot==='B'?'source-slot-b':'source-slot-a'}">SOURCE ${slot}</span>`:''}</div>
 <div class="metrics ${sys==='DC'?'rectifier-metrics':''}"><div class="metric"><small>KAP</small><b>${x.capacity?clean(x.capacity)+' '+clean(x.capacityUnit||x.unit||''):'—'}</b></div><div class="metric"><small>LOAD</small><b>${fmt(total)} A</b></div>${sys==='AC'?`<div class="metric"><small>PHASE IMB.</small><b><span class="${imbalanceClass(imbalance(s))}">${fmt(imbalance(s))}%</span></b></div>`:''}</div>
 ${sys==='AC'?`<div class="sub">Tegangan AC: <b style="color:var(--txt)">${clean(x.voltage||'400')} V</b></div>${phaseReadings(s)}${occMarkup(acOccupancy(s,x.capacity,x.voltage,x.capacityUnit||x.unit||'kVA'))}`:`<div class="sub">Tegangan DC: <b style="color:var(--txt)">${clean(x.voltage||'Belum diisi')}</b></div>${occMarkup(dcOccupancy(total,x.capacity,x.voltage,x.capacityUnit||'A'))}`}
 <div class="cardfoot"><span class="sub">${children} ${sys==='AC'?'IPDU':'DCPDU'}</span><div class="actions"><button class="small ghost" onclick="event.stopPropagation();openForm('${sys==='AC'?'ups':'rectifier'}','${x.id}')">Edit</button><button class="small danger" onclick="event.stopPropagation();removeItem('${sys==='AC'?'ups':'rectifier'}','${x.id}')">Hapus</button></div></div></div>`;
}
function openSource(id,sys){
 selectedSource=id;selectedPdu='';selectedMcb='';page=sys==='AC'?'ac':'dc';
 renderPdus(sys);
 // Satu entri riwayat untuk layar daftar IPDU/DCPDU milik UPS/Rectifier terpilih.
 ttcPushView();
}
function openPdu(id,sys){
 selectedPdu=id;selectedMcb='';page=sys==='AC'?'ac':'dc';
 renderMcbs(sys);
 // Satu entri riwayat untuk layar daftar MCB milik IPDU/DCPDU terpilih.
 ttcPushView();
}
function renderPdus(sys){
 const src=byId(srcArr(sys),selectedSource);if(!src){render();return}
 const pduType=sys==='AC'?'ipdu':'dcpdu',label=sys==='AC'?'IPDU':'DCPDU';
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:sys+' Inventory',fn:`setPage('${sys.toLowerCase()}')`},{label:src.name}]);
 let arr=naturalSort(pduArr(sys).filter(p=>sys==='DC'?(p.sourceAId||p.parentId)===src.id||p.sourceBId===src.id:p.parentId===src.id),p=>p.name);
 document.getElementById('app').innerHTML=`<div class="sectionbar"><div><div class="eyebrow">${sys} · DISTRIBUTION</div><h2>${label} di bawah ${clean(src.name)}</h2><p>Pilih kartu ${label} untuk melihat daftar MCB.</p></div><button class="primary" onclick="openForm('${pduType}')">＋ Tambah ${label}</button></div><div class="inventory-list-scroll"><div class="grid pdu-grid">${arr.map(p=>pduCard(p,sys)).join('')||'<div class="empty">Belum ada '+label+'. Tambahkan '+label+' untuk sumber ini.</div>'}</div></div>`;
}
function pduCard(p,sys){
 let s=sumPdu(p),tot=s.R+s.S+s.T,slot=p.sourceSlot||'A',slotClass=slot==='B'?'source-b-card':'source-a-card',mcount=data.mcbs.filter(m=>m.parentId===p.id).length,occ=sys==='AC'?acOccupancy(s,p.capacity,p.voltage,p.capacityUnit||'kVA'):dcOccupancy(tot,p.capacity,p.voltage,p.capacityUnit||'A');
 if(sys==='DC'){
  const sourceClass=(p.sourceSlot||'A')==='B'?'source-b-card':'source-a-card';
  const rectifierVoltage=p.voltage||'';
  return `<div class="card clickable ${sourceClass}" onclick="openPdu('${p.id}','DC')">
   <div class="cardtop"><div style="min-width:0"><h3>${clean(p.name)}</h3><div class="sub">${clean(p.location||'Lokasi / lantai belum diisi')}</div></div></div>
   <div class="metrics rectifier-metrics dcpdu-metrics">
    <div class="metric"><small>KAP </small><b>${p.capacity?clean(p.capacity)+' '+clean(p.capacityUnit||'A'):'—'}</b></div>
    <div class="metric"><small>LOAD</small><b>${fmt(tot)} A</b></div>
   </div>
   <div class="sub">Tegangan DC: <b style="color:var(--txt)">${clean(rectifierVoltage||'Belum diisi')}${rectifierVoltage?' V':''}</b></div>
   ${occMarkup(occ)}
   <div class="cardfoot"><span class="sub">${mcount} MCB</span><div class="actions">
    <button class="small ghost" onclick="event.stopPropagation();openForm('dcpdu','${p.id}')">Edit</button>
    <button class="small danger" onclick="event.stopPropagation();removeItem('dcpdu','${p.id}')">Hapus</button>
   </div></div></div>`;
 }
 const sourceBadges=`<span class="tag ${slot==='B'?'source-slot-b':'source-slot-a'}">SOURCE ${slot}</span>`;
 return `<div class="card clickable ${slotClass}" onclick="openPdu('${p.id}','${sys}')"><div class="cardtop"><div><h3>${clean(p.name)}</h3><div class="sub">Kapasitas ${p.capacity?clean(p.capacity)+' '+clean(p.capacityUnit||'kVA'):'belum diisi'}</div><div class="sub">Tegangan AC: <b style="color:var(--txt)">${clean(p.voltage||'400')} V</b></div><div class="sub">${clean(p.location||'Lokasi / lantai belum diisi')}</div></div>${sourceBadges}</div>${metrics(s,p.capacity,p.voltage,p.capacityUnit||'kVA')}<div class="cardfoot"><span class="sub">${mcount} MCB</span><div class="actions"><button class="small ghost" onclick="event.stopPropagation();openForm('ipdu','${p.id}')">Edit</button><button class="small danger" onclick="event.stopPropagation();removeItem('ipdu','${p.id}')">Hapus</button></div></div></div>`;
}

function renderMcbs(sys){
 const p=byId(pduArr(sys),selectedPdu),src=byId(srcArr(sys),selectedSource);if(!p){renderPdus(sys);return}
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:sys+' Inventory',fn:`setPage('${sys.toLowerCase()}')`},{label:src?.name||'Sumber' ,fn:`ttcBackToPdus('${sys}')`},{label:p.name}]);
 let arr=mcbSort(data.mcbs.filter(m=>m.parentId===p.id));
 document.getElementById('app').innerHTML=`<div class="sectionbar"><div><div class="eyebrow">${sys} · CIRCUIT BREAKER</div><h2>MCB · ${clean(p.name)}</h2><p>MCB dapat disimpan tanpa menghubungkannya ke Rack & Service.</p></div><div class="toolbar"><button class="ghost" onclick="openBulkMcbForm()">＋ MCB Masal</button><button class="primary" onclick="openForm('mcb')">＋ Tambah MCB</button></div></div><div class="inventory-list-scroll"><div class="grid mcb-grid">${arr.map(m=>mcbCard(m,sys)).join('')||'<div class="empty">Belum ada MCB pada '+clean(p.name)+'.</div>'}</div></div>`;
}
function openBulkMcbForm(){
 const sys=page==='dc'?'DC':'AC',pdu=byId(pduArr(sys),selectedPdu);
 if(!pdu)return alert('Pilih IPDU / DCPDU terlebih dahulu.');
 document.getElementById('modalBody').innerHTML=`<h2>Tambah MCB Masal · ${sys==='AC'?'IPDU':'DCPDU'}</h2>
 <form id="bulkMcbForm"><div class="formgrid">
  ${formField('Penamaan awal MCB','bulkMcbStart','L1-1','text',null,true,true)}
  ${formField('Jumlah MCB','bulkMcbCount','54','number',null,true,true)}
  ${sys==='AC'?`<div class="field"><label for="bulkMcbType">Jenis Phase MCB</label><select id="bulkMcbType" name="bulkMcbType"><option value="1P" selected>1 Phase (1P)</option><option value="3P">3 Phase (3P)</option></select></div>`:''}
 </div><div class="notice">Sistem mengikuti pola nama yang kamu masukkan dan menaikkan angka di bagian akhir. Contoh: <b>M01</b> → M02, M03; <b>1QF1</b> → 1QF2, 1QF3; <b>L1-1</b> → L2-1, L3-1, L1-2. ${sys==='AC'?'Pilih jenis MCB 1 Phase atau 3 Phase. Untuk 1 Phase, phase otomatis R → S → T berulang. Untuk 3 Phase, MCB menggunakan R/S/T sekaligus.':'MCB DC tidak menggunakan phase R/S/T.'}</div>
 <div class="hint">MCB dibuat pada ${sys==='AC'?'IPDU':'DCPDU'} <b>${clean(pdu.name)}</b>. Kapasitas, Rack, dan Service dapat dilengkapi kemudian melalui menu Edit.</div>
 <div class="modalfoot"><button type="button" class="ghost" onclick="closeModal()">Batal</button><button class="primary" type="submit">Buat MCB</button></div></form>`;
 document.getElementById('bulkMcbForm').onsubmit=e=>{e.preventDefault();createBulkMcbs(sys,pdu.id,new FormData(e.target));};
 document.getElementById('modal').classList.add('show');
}
function createBulkMcbs(sys,parentId,fd){
 const start=String(fd.get('bulkMcbStart')||'').trim();
 const count=Number(fd.get('bulkMcbCount'));
 const phasePattern=start.match(/^(.*?)([1-3])-(\d+)$/);
 const sequentialPattern=start.match(/^(.*?)(\d+)$/);
 if(!phasePattern&&!sequentialPattern)return alert('Nama MCB harus diakhiri angka, contoh M01, 1QF1, 2QF1, atau L1-1.');
 if(!Number.isInteger(count)||count<1||count>500)return alert('Jumlah MCB harus berupa angka 1 sampai 500.');
 const pdu=byId(pduArr(sys),parentId);if(!pdu)return alert('IPDU / DCPDU tidak ditemukan.');
 const prefix=phasePattern?phasePattern[1]:sequentialPattern[1];
 const firstPhaseNumber=phasePattern?Number(phasePattern[2]):null;
 const firstCircuit=Number(phasePattern?phasePattern[3]:sequentialPattern[2]);
 const digitWidth=(phasePattern?phasePattern[3]:sequentialPattern[2]).length;
 const existing=new Set(data.mcbs.filter(m=>m.parentId===parentId).map(m=>String(m.number||'').trim().toLowerCase()));
 const generated=[];
 for(let i=0;i<count;i++){
  const phaseIndex=i%3,cycle=Math.floor(i/3);
  const number=phasePattern
   ? `${prefix}${((firstPhaseNumber-1+phaseIndex)%3)+1}-${String(firstCircuit+cycle).padStart(digitWidth,'0')}`
   : `${prefix}${String(firstCircuit+i).padStart(digitWidth,'0')}`;
  if(existing.has(number.toLowerCase()))return alert(`MCB ${number} sudah ada pada ${pdu.name}. Tidak ada MCB baru yang dibuat. Periksa penamaan awal atau hapus duplikasi terlebih dahulu.`);
  const mcbType=sys==='AC'?(String(fd.get('bulkMcbType')||'1P')==='3P'?'3P':'1P'):'DC';
  generated.push({id:uid(),parentId,parentPduName:pdu.name,system:sys,number,sourceSlot:pdu.sourceSlot==='B'?'B':'A',capacity:null,capacityUnit:'A',rackName:'',rackId:'',deviceId:'',deviceName:'',location:pdu.location||'',containment:'',...(sys==='AC'?(mcbType==='1P'?{type:'1P',phase:['R','S','T'][phaseIndex],load:0,loadR:0,loadS:0,loadT:0}:{type:'3P',phase:'',load:0,loadR:0,loadS:0,loadT:0}):{type:'DC',phase:'',load:0})});
  existing.add(number.toLowerCase());
 }
 data.mcbs.push(...generated);
 logActivity('ADD','MCB MASAL',`${generated.length} MCB · ${pdu.name}`,null,{parentId,numbers:generated.map(m=>m.number),mcbType:sys==='AC'?String(fd.get('bulkMcbType')||'1P'):'DC',phaseSequence:sys==='AC'&&String(fd.get('bulkMcbType')||'1P')==='1P'?'R/S/T':(sys==='AC'?'R/S/T bersamaan':'Tidak berlaku untuk DC')});
 save();closeModal();renderMcbs(sys);
}
function mcbCard(m,sys){
 let dev=byId(data.devices,m.deviceId)||data.devices.find(d=>d.sourceA===m.id||d.sourceB===m.id||(d.sourceAIds||[]).includes(m.id)||(d.sourceBIds||[]).includes(m.id)),rack=byId(data.racks,m.rackId||dev?.rackId),pdu=byId(pduArr(sys),m.parentId),occ=mcbOccupancy(m,sys,pdu);
 if(sys==='DC'){
  return `<div class="card">
   <div class="cardtop"><div><h3>MCB ${clean(m.number)}</h3></div></div>
   <div class="metrics mcb-dc-metrics">
    <div class="metric"><small>KAP </small><b>${fmt(m.capacity,0)} A</b></div>
    <div class="metric"><small>LOAD</small><b>${fmt(m.load)} A</b></div>
   </div>
   ${occMarkup(occ)}
   <div class="sub" style="margin-top:8px">Rack: <b style="color:var(--txt)">${clean(rack?.name||'Belum diisi')}</b> · Containment: <b style="color:var(--txt)">${clean(m.containment||rack?.containment||'—')}</b></div>
   <div style="margin-top:8px"><b style="font-size:12px">Perangkat / Service</b><div class="sub" style="margin-top:4px">▸ ${clean(m.deviceName||dev?.name||'Belum diisi')}</div></div>
   <div class="cardfoot"><span class="sub">${clean(rack?.location||'Lokasi Rack belum diisi')}</span><div class="actions"><button class="small ghost" onclick="openForm('mcb','${m.id}')">Edit</button><button class="small danger" onclick="removeItem('mcb','${m.id}')">Hapus</button></div></div>
  </div>`;
 }
 let loadText=m.type==='3P'?`R ${fmt(m.loadR)} · S ${fmt(m.loadS)} · T ${fmt(m.loadT)} A`:`${fmt(m.load)} A`;
 return `<div class="card"><div class="cardtop"><div><h3>MCB ${clean(m.number)}</h3><div class="sub">${m.type==='1P'?'1 Phase · '+(m.phase||'belum dipilih'):'3 Phase'}</div></div><span class="tag ac">AC</span></div>
 <div class="metrics"><div class="metric"><small>KAP</small><b>${fmt(m.capacity,0)} ${clean(m.capacityUnit||'A')}</b></div><div class="metric"><small>LOAD</small><b>${loadText}</b></div><div class="metric"><small>PHASE</small><b>${m.type==='1P'?(m.phase||'—'):'R/S/T'}</b></div></div>${occMarkup(occ)}
 <div class="sub" style="margin-top:8px">Rack: <b style="color:var(--txt)">${clean(rack?.name||'Belum diisi')}</b> · Containment: <b style="color:var(--txt)">${clean(m.containment||rack?.containment||'—')}</b></div><div style="margin-top:8px"><b style="font-size:12px">Perangkat / Service</b><div class="sub" style="margin-top:4px">▸ ${clean(m.deviceName||dev?.name||'Belum diisi')}</div></div>
 <div class="cardfoot"><span class="sub">${clean(rack?.location||'Lokasi Rack belum diisi')}</span><div class="actions"><button class="small ghost" onclick="openForm('mcb','${m.id}')">Edit</button><button class="small danger" onclick="removeItem('mcb','${m.id}')">Hapus</button></div></div></div>`;
}

const rackExpanded = window.__ttcRackExpanded || (window.__ttcRackExpanded = new Set());
function toggleRackCard(id){if(rackExpanded.has(id))rackExpanded.delete(id);else rackExpanded.add(id);render();}
function rackPowerLocations(r){
 const names=new Set();
 data.devices.filter(d=>d.rackId===r.id).forEach(d=>{
  const ids=[...(d.sourceAIds||[]),...(d.sourceBIds||[]),d.sourceA,d.sourceB].filter(Boolean);
  ids.forEach(id=>{const m=byId(data.mcbs,id);if(m){const p=byId(pduArr(m.system||'AC'),m.parentId),src=p&&byId(srcArr(m.system||'AC'),p.parentId);const floor=(p?.location||src?.location||m.location||'').trim();if(floor)names.add(floor);}});
 });
 return [...names];
}
function rackGroupLocation(r){const locs=rackPowerLocations(r);return locs.length?locs.sort(naturalCompare).join(' / '):(r.location||'Lokasi belum diisi');}
function renderRacks(root){
 // Paksa konteks halaman Rack & Service; jangan warisi tampilan detail AC/DC sebelumnya.
 page='rack';selectedSource='';selectedPdu='';selectedMcb='';
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Rack & Service'}]);
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">IT LOAD & POWER SOURCES</div><h2>Rack & Service</h2></div><div class="toolbar"><input data-focus-key="main-search" autocomplete="off" placeholder="Cari Rack / perangkat..." value="${clean(search)}" oninput="search=this.value;render()"><button class="primary" type="button" onclick="openForm('rack')">＋ Tambah Rack</button></div></div>
 <div class="rack-card-scroll">${renderRackGroups()}</div>`;
}
function renderRackGroups(){
 const q=search.toLowerCase(),groups={};
 const racks=data.racks.filter(r=>(r.name+' '+r.location+' '+r.containment+' '+r.coordinate+' '+rackGroupLocation(r)).toLowerCase().includes(q)||data.devices.some(d=>d.rackId===r.id&&d.name.toLowerCase().includes(q)));
 racks.forEach(r=>{const key=rackGroupLocation(r);(groups[key]||(groups[key]=[])).push(r);});
 return Object.keys(groups).sort(naturalCompare).map(loc=>`<section class="rack-location-group"><h3 class="rack-location-heading">📍 ${clean(loc)} <span>${groups[loc].length} Rack</span></h3><div class="grid rack-grid">${groups[loc].sort((a,b)=>naturalCompare(a.name,b.name)).map(r=>rackCard(r)).join('')}</div></section>`).join('')||'<div class="empty">Belum ada Rack.</div>';
}
function sourceLabel(m){if(!m)return'Belum diisi';let p=byId(pduArr(m.system),m.parentId),s=p&&byId(srcArr(m.system),p.parentId);return `${s?.name||'Sumber'} → ${p?.name||'PDU'} → MCB ${m.number}`}
function rackCard(r){
 let dev=naturalSort(data.devices.filter(d=>d.rackId===r.id),d=>d.name),open=rackExpanded.has(r.id);
 return `<div class="card rack-accordion ${open?'is-open':''}"><div class="cardtop"><div><h3>${clean(r.name)}</h3><div class="sub">${clean(r.location)} · ${clean(r.containment)} · ${clean(r.coordinate)}</div><div class="sub">${dev.length} perangkat · ${clean(rackGroupLocation(r))}</div></div><button class="small ghost rack-open-btn" type="button" aria-expanded="${open}" onclick="toggleRackCard('${r.id}')">${open?'Tutup':'›'}</button></div>
 ${open?`<div class="rack-details">${dev.map(d=>{const idsA=[...new Set([...(d.sourceAIds||[]),d.sourceA].filter(Boolean))],idsB=[...new Set([...(d.sourceBIds||[]),d.sourceB].filter(Boolean))];const sourceCards=[idsA.length?`<div class="sourcebox a"><h3>Source A</h3><div class="sub">${idsA.map(id=>clean(sourceLabel(byId(data.mcbs,id)))).join('<br>')}</div></div>`:'',idsB.length?`<div class="sourcebox b"><h3>Source B</h3><div class="sub">${idsB.map(id=>clean(sourceLabel(byId(data.mcbs,id)))).join('<br>')}</div></div>`:''].filter(Boolean).join('');return `<div style="padding:10px 0;border-top:1px solid #26364d"><div class="cardtop"><b>${clean(d.name)}</b></div>${sourceCards?`<div class="sourcecols" style="margin-top:8px">${sourceCards}</div>`:'<div class="sub" style="margin-top:8px">Belum ada source terhubung</div>'}<div class="sub" style="margin-top:5px">${clean(d.position||'Posisi U belum diisi')} ${d.notes?'· '+clean(d.notes):''}</div></div>`}).join('')||'<div class="sub" style="padding:12px 0">Belum ada perangkat pada Rack ini.</div>'}</div>`:''}
 <div class="cardfoot"><span class="sub">${dev.length} perangkat</span><div class="actions"></div></div></div>`;
}
// Status expand/collapse disimpan terpisah per node agar membuka/menutup induk
// tidak mengubah status anak yang sebelumnya dibuka.
const treeOpen = window.__ttcTreeOpen || (window.__ttcTreeOpen = new Set());
const topologySectionOpen = window.__ttcTopologySectionOpen || (window.__ttcTopologySectionOpen = {ac:false,dc:false,devices:false});
let selectedDistributionPanel = '';
function setTopologySection(key,isOpen){topologySectionOpen[key]=!!isOpen;}
function treeIsOpen(key){return treeOpen.has(key)}
function treeToggle(key){if(treeOpen.has(key))treeOpen.delete(key);else treeOpen.add(key);render()}
function treeButton(key,title,meta,icon='▸'){
 const open=treeIsOpen(key);
 return `<button class="tree-toggle" type="button" aria-expanded="${open}" onclick="treeToggle('${key}')"><span class="tree-chevron">›</span><span class="tree-title">${icon} ${title}</span><span class="tree-meta">${meta||''}</span></button>`;
}
function mcbTopologyDetails(m){
 const linkedDevices=data.devices.filter(d=>d.sourceA===m.id||d.sourceB===m.id||d.id===m.deviceId);
 const rack=byId(data.racks,m.rackId)||data.racks.find(r=>r.name===m.rackName)||linkedDevices.map(d=>byId(data.racks,d.rackId)).find(Boolean);
 const serviceNames=[...new Set([m.deviceName,...linkedDevices.map(d=>d.name)].filter(Boolean))];
 return `<div class="tree-details">
  <div class="sub"><b>Rack:</b> ${clean(rack?.name||m.rackName||'Belum ditentukan')}${rack?.containment?' · '+clean(rack.containment):''}</div>
  <div class="sub" style="margin-top:5px"><b>Service / Perangkat:</b> ${serviceNames.length?serviceNames.map(clean).join(', '):'Belum ditentukan'}</div>
  ${linkedDevices.length?linkedDevices.map(d=>`<div class="sub" style="margin-top:5px">↳ ${clean(d.name)} · ${clean(d.position||'Posisi U —')}</div>`).join(''):''}
 </div>`;
}
function topologySystem(sys,q=''){
 if(sys==='AC'){
  const catalog=topologyNodeCatalog();
  const roots=catalog.filter(n=>n.type==='ups'||n.type==='panel').filter(n=>!(data.topologyLinks||[]).some(e=>e.to===n.key));
  const hasMatch=(n)=>!q||(n.label||'').toLowerCase().includes(q)||topologyDescendantKeys(n.key).some(k=>(topologyNodeInfo(k)?.label||'').toLowerCase().includes(q));
  const html=roots.filter(hasMatch).sort((a,b)=>a.label.localeCompare(b.label)).map(n=>topologyAcNode(n.key,0,new Set())).join('');
  return `<div class="dist-tree">${html||'<div class="empty">Belum ada jalur AC Topology.</div>'}</div>`;
 }
 const isAC=false,allSources=data.rectifiers||[],pdus=data.dcpdus||[];
 const sources=allSources.filter(u=>!q||(u.name+' '+(u.location||'')).toLowerCase().includes(q)||pdus.some(p=>(p.sourceAId||p.parentId)===u.id&&((p.name+' '+(p.location||'')).toLowerCase().includes(q))));
 if(!sources.length)return `<div class="empty">Belum ada Rectifier DC.</div>`;
 return `<div class="dist-tree">${naturalSort(sources,u=>u.name).map(u=>{const uk=`top:DC:src:${u.id}`,children=pdus.filter(p=>(p.sourceAId||p.parentId)===u.id||p.sourceBId===u.id);const pduHtml=children.map(p=>{const pk=`top:DC:pdu:${p.id}`,mcbs=data.mcbs.filter(m=>m.parentId===p.id);const mcbHtml=mcbSort(mcbs).map(m=>{const mk=`top:DC:mcb:${m.id}`;return `<div>${treeButton(mk,`MCB ${clean(m.number)}`,`${clean(m.capacity??'—')} ${clean(m.capacityUnit||'A')}`,'⚡')}${treeIsOpen(mk)?mcbTopologyDetails(m):''}</div>`}).join('');return `<div>${treeButton(pk,clean(p.name),`${mcbs.length} MCB`,'▤')}${treeIsOpen(pk)?`<div class="tree-children">${mcbHtml}</div>`:''}</div>`}).join('');return `<div class="dist-node">${treeButton(uk,clean(u.name),`${children.length} DCPDU`,'⎓')}${treeIsOpen(uk)?`<div class="tree-children">${pduHtml}</div>`:''}</div>`}).join('')}</div>`;
}
function topologyDescendantKeys(key,seen=new Set()){
 if(seen.has(key))return [];seen.add(key);const next=(data.topologyLinks||[]).filter(e=>e.from===key).map(e=>e.to);return next.flatMap(k=>[k,...topologyDescendantKeys(k,seen)]);
}
// Mobile interaction: tap once to highlight, tap the same card twice to expand/collapse.
let topologyLastTapKey=null,topologyLastTapAt=0;
function topologyUiKey(key){const n=topologyNodeInfo(key);return n?`top:AC:${n.type}:${n.id}`:'';}
function topologyTap(keyUI,key){
 const now=Date.now();
 if(topologyLastTapKey===keyUI && now-topologyLastTapAt<450){
  topologyLastTapKey=null;topologyLastTapAt=0;
  document.querySelectorAll('.topology-card-highlight').forEach(el=>el.classList.remove('topology-card-highlight'));
  treeToggle(keyUI);return;
 }
 topologyLastTapKey=keyUI;topologyLastTapAt=now;
 document.querySelectorAll('.topology-card-highlight').forEach(el=>el.classList.remove('topology-card-highlight'));
 const keys=[key,...topologyDescendantKeys(key)];
 keys.forEach(k=>{const ui=topologyUiKey(k);const el=document.querySelector(`[data-topology-card-key="${CSS.escape(ui)}"]`);if(el)el.classList.add('topology-card-highlight');});
}
function topologyEditPanel(id){
 const p=(data.topologyPanels||[]).find(x=>String(x.id)===String(id));if(!p)return;
 const next=prompt('Nama panel:',p.name||'');if(next===null)return;const name=next.trim();if(!name)return alert('Nama panel tidak boleh kosong.');
 const legacyCap=p.capacity??p.capacityKva??'';
 const capText=prompt('Kapasitas nominal panel:',legacyCap);if(capText===null)return;
 const unitText=prompt('Satuan kapasitas: ketik A atau kVA',p.capacityUnit||(p.capacityKva!=null?'kVA':'A'));if(unitText===null)return;
 const unit=String(unitText).trim().toUpperCase()==='KVA'?'kVA':String(unitText).trim().toUpperCase()==='A'?'A':'';
 if(!unit)return alert('Satuan harus A atau kVA.');
 const loadText=prompt('Load langsung panel (kosongkan bila dihitung dari perangkat turunan):',p.load??'');if(loadText===null)return;
 const loadUnitText=prompt('Satuan load: ketik A atau kVA',p.loadUnit||unit);if(loadUnitText===null)return;
 const loadUnit=String(loadUnitText).trim().toUpperCase()==='KVA'?'kVA':String(loadUnitText).trim().toUpperCase()==='A'?'A':'';
 if(!loadUnit)return alert('Satuan load harus A atau kVA.');
 const parse=v=>{if(String(v).trim()==='')return null;const n=Number(String(v).replace(',','.'));return Number.isFinite(n)&&n>=0?n:NaN;};
 const cap=parse(capText),load=parse(loadText);if(Number.isNaN(cap)||Number.isNaN(load))return alert('Kapasitas dan load harus berupa angka nol atau lebih.');
 p.name=name;p.capacity=cap;p.capacityUnit=unit;p.load=load;p.loadUnit=loadUnit;delete p.capacityKva;delete p.loadKva;save();
 try{localStorage.setItem('ttc_topology_panel_recovery_v1',JSON.stringify({panels:data.topologyPanels||[],links:(data.topologyLinks||[]).filter(e=>String(e.from||'').startsWith('panel:')||String(e.to||'').startsWith('panel:'))}));}catch(e){}
 render();
}
function topologyDeletePanel(id){
 const panel=(data.topologyPanels||[]).find(x=>String(x.id)===String(id));if(!panel)return;
 const key='panel:'+panel.id;
 const incoming=(data.topologyLinks||[]).find(e=>e.to===key);
 const outgoing=(data.topologyLinks||[]).filter(e=>e.from===key);
 const childNames=outgoing.map(e=>topologyNodeInfo(e.to)?.label||e.to);
 const detail=childNames.length?' Cabang di bawahnya akan dipindahkan ke induk panel ini (atau menjadi jalur utama jika panel ini tidak memiliki induk).':'';
 if(!confirm('Hapus panel “'+panel.name+'” dari Topology?'+detail+' Data inventori AC/DC tidak akan dihapus.'))return;
 const parentKey=incoming?.from||'';
 data.topologyLinks=(data.topologyLinks||[]).filter(e=>e.from!==key&&e.to!==key);
 data.topologySourceLinks=(data.topologySourceLinks||[]).filter(e=>e.from!==key&&e.to!==key);
 if(parentKey){outgoing.forEach(e=>{if(!(data.topologyLinks||[]).some(x=>x.to===e.to)){data.topologyLinks.push({id:uid(),from:parentKey,to:e.to});}});}
 data.topologyPanels=(data.topologyPanels||[]).filter(x=>String(x.id)!==String(id));
 logActivity('DELETE','TOPOLOGY PANEL',panel.name,panel,null);save();
 try{localStorage.setItem('ttc_topology_panel_recovery_v1',JSON.stringify({panels:data.topologyPanels||[],links:(data.topologyLinks||[]).filter(e=>String(e.from||'').startsWith('panel:')||String(e.to||'').startsWith('panel:'))}));}catch(e){}
 render();
}
function topologyLoadKvaForMcb(m){
 if(!m)return 0;
 const amps=m.type==='3P'?num(m.loadR)+num(m.loadS)+num(m.loadT):num(m.load);
 return Math.max(0,amps)*(380/Math.sqrt(3))/1000;
}
function topologyToKva(value,unit){return unit==='A'?Math.max(0,num(value))*(380/Math.sqrt(3))/1000:Math.max(0,num(value));}
function topologyFromKva(value,unit){return unit==='A'?Math.max(0,value)*1000/(Math.sqrt(3)*380):Math.max(0,value);}
function topologyNodeLoadKva(key,visited=new Set()){
 if(!key||visited.has(key))return 0;
 const next=new Set(visited);next.add(key);const n=topologyNodeInfo(key);if(!n)return 0;
 if(n.type==='mcb')return topologyLoadKvaForMcb(n.item||byId(data.mcbs,n.id));
 const item=n.item||{};
 if(item.load!==undefined&&item.load!==null&&String(item.load)!=='')return topologyToKva(item.load,item.loadUnit||item.capacityUnit||'kVA');
 const edges=(data.topologyLinks||[]).filter(e=>e.from===key);let total=0;const seen=new Set();
 edges.forEach(e=>{if(!seen.has(e.to)){seen.add(e.to);total+=topologyNodeLoadKva(e.to,next);}});
 if(!edges.length&&(n.type==='ipdu'||n.type==='dcpdu'))(data.mcbs||[]).filter(m=>m.parentId===n.id).forEach(m=>{total+=topologyLoadKvaForMcb(m);});
 return total;
}
function topologyDescendantLoadKva(key){return topologyNodeLoadKva(key);}
function topologyPanelMetricHtml(n){
 if(!['panel','ups','ipdu'].includes(n.type))return '';
 const item=n.item||{},rawCap=item.capacity??item.capacityKva,cap=Number(rawCap);
 const unit=item.capacityUnit||(item.capacityKva!=null?'kVA':'kVA');
 const hasCap=rawCap!==null&&rawCap!==undefined&&rawCap!==''&&Number.isFinite(cap)&&cap>0;
 const loadKva=topologyDescendantLoadKva(n.key);
 const hasLoad=(item.load!==null&&item.load!==undefined&&String(item.load)!=='')||(data.topologyLinks||[]).some(e=>e.from===n.key)||((n.type==='ipdu'||n.type==='dcpdu')&&(data.mcbs||[]).some(m=>m.parentId===n.id));
 const loadShown=topologyFromKva(loadKva,unit),loadUnit=unit==='A'?'A':'kVA';
 const capacityShown=hasCap?cap.toLocaleString('id-ID')+' '+unit:'—';
 const occ=hasCap&&hasLoad?(loadShown/cap)*100:null,shownOcc=occ===null?'—':`${occ.toFixed(1).replace(/\.0$/,'')}%`;
 const width=occ===null?0:Math.max(0,Math.min(100,occ)),color=occ===null?'#64748b':occ>=100?'#ef4444':occ>=85?'#f59e0b':occ>=70?'#eab308':'#34c879';
 return `<div class="topology-panel-metrics"><span>Kapasitas: <b>${capacityShown}</b></span><span>Load: <b>${hasLoad?loadShown.toLocaleString('id-ID',{maximumFractionDigits:2})+' '+loadUnit:'—'}</b></span><span>Occupancy: <b>${shownOcc}</b><span class="topology-occupancy-track"><i style="width:${width}%;background:${color}"></i></span></span></div>`;
}
function topologySourceInputBlock(targetKey){
 const rows=(data.topologySourceLinks||[]).filter(x=>x.to===targetKey).map(x=>({edge:x,node:topologyNodeInfo(x.from)})).filter(x=>x.node);
 if(!rows.length)return '';
 return `<div class="topology-source-block"><div class="topology-source-title">INPUT SUPLAI TAMBAHAN</div>${rows.map(({edge,node})=>`<div class="topology-source-row"><span class="source-label">${edge.input==='2'?'🔴':'🟢'} <b>Input ${clean(edge.input||'1')}</b> · ${clean(node.label)}</span><button class="small ghost" onclick="topologyDisconnectSource('${clean(edge.id)}')">Lepas</button></div>`).join('')}</div>`;
}
function topologyConnectSource(){
 const from=topologyResolveNode(document.getElementById('topSourceFrom')?.value||''),to=topologyResolveNode(document.getElementById('topSourceTo')?.value||''),input=document.getElementById('topSourceInput')?.value||'1';
 if(!from||!to)return alert('Pilih perangkat sumber dan panel penerima dari rekomendasi.');if(from.key===to.key)return alert('Sumber dan panel penerima tidak boleh sama.');
 data.topologySourceLinks=data.topologySourceLinks||[];
 if(data.topologySourceLinks.some(x=>x.to===to.key&&String(x.input)===String(input)))return alert('Input tersebut sudah terhubung.');
 if(data.topologySourceLinks.some(x=>x.from===from.key&&x.to===to.key))return alert('Sumber tersebut sudah terhubung ke panel penerima.');
 data.topologySourceLinks.push({id:uid(),from:from.key,to:to.key,input:String(input)});save();render();
}
function topologyDisconnectSource(id){if(!confirm('Lepaskan koneksi input suplai ini? Hierarki panel utama tidak akan berubah.'))return;data.topologySourceLinks=(data.topologySourceLinks||[]).filter(x=>x.id!==id);save();render();}
function topologyAcNode(key,depth=0,visited=new Set()){
 const n=topologyNodeInfo(key);if(!n||visited.has(key))return '';const next=new Set(visited);next.add(key);
 const edges=(data.topologyLinks||[]).filter(e=>e.from===key),kids=edges.map(e=>topologyNodeInfo(e.to)).filter(Boolean);
 const childCount=kids.length;let meta=n.type==='panel'?'Panel tambahan':n.type==='ups'?`${clean(n.item?.capacity??'—')} ${clean(n.item?.capacityUnit||n.item?.unit||'kVA')}`:n.type==='ipdu'?`${data.mcbs.filter(m=>m.parentId===n.id).length} MCB`:n.type==='mcb'?`${clean(n.item?.capacity??'—')} ${clean(n.item?.capacityUnit||'A')}`:'Perangkat';
 const keyUI=`top:AC:${n.type}:${n.id}`;const icon=n.type==='panel'?'▤':n.type==='ups'?'⚡':n.type==='ipdu'?'▣':'⚡';
 let children='';
 if(treeIsOpen(keyUI)){
  if(n.type==='mcb')children=mcbTopologyDetails(n.item||byId(data.mcbs,n.id));
  else children=topologySourceInputBlock(n.key)+kids.map(k=>topologyAcNode(k.key,depth+1,next)).join('')||'<div class="tree-empty">Belum ada perangkat turunan.</div>';
 }
 const cardButton=`<button class="tree-toggle topology-card" data-topology-card-key="${clean(keyUI)}" type="button" aria-expanded="${treeIsOpen(keyUI)}" oncontextmenu="event.preventDefault();return false;" onclick="topologyTap('${clean(keyUI)}','${clean(n.key)}')"><span class="tree-chevron">›</span><span class="tree-title">${icon} ${clean(n.label)}</span><span class="tree-meta">${meta}${childCount?` · ${childCount} turunan`:''}</span></button>`;
 const editButton=n.type==='panel'?`<span class="topology-panel-actions"><button class="small ghost topology-edit-name" type="button" onclick="topologyEditPanel('${clean(n.id)}')">✏️ Edit</button><button class="small danger topology-delete-panel" type="button" onclick="topologyDeletePanel('${clean(n.id)}')">Hapus</button></span>`:'';
 return `<div class="dist-node" style="margin-left:${depth?14:0}px"><div class="topology-card-row">${cardButton}${editButton}</div>${topologyPanelMetricHtml(n)}${children?`<div class="tree-children">${children}</div>`:''}</div>`;
}
function ensureTopologyLinks(){if(Array.isArray(data.topologyLinks))return;data.topologyLinks=[];const add=(a,b)=>{if(a&&b)data.topologyLinks.push({id:uid(),from:a,to:b});};(data.ups||[]).forEach(x=>(data.ipdus||[]).filter(y=>y.parentId===x.id).forEach(y=>add('ups:'+x.id,'ipdu:'+y.id)));(data.rectifiers||[]).forEach(x=>(data.dcpdus||[]).filter(y=>(y.sourceAId||y.parentId)===x.id||y.sourceBId===x.id).forEach(y=>add('rectifier:'+x.id,'dcpdu:'+y.id)));(data.ipdus||[]).forEach(x=>(data.mcbs||[]).filter(y=>y.parentId===x.id).forEach(y=>add('ipdu:'+x.id,'mcb:'+y.id)));(data.dcpdus||[]).forEach(x=>(data.mcbs||[]).filter(y=>y.parentId===x.id).forEach(y=>add('dcpdu:'+x.id,'mcb:'+y.id)));}
function topologyNodeCatalog(){
 const out=[];const add=(type,rows,label)=>rows.forEach(x=>out.push({key:type+':'+x.id,label:(label?label(x):x.name)||x.id,type,id:x.id,item:x}));
 add('ups',data.ups||[],x=>x.name);add('rectifier',data.rectifiers||[],x=>x.name);add('panel',data.topologyPanels||[],x=>x.name);add('ipdu',data.ipdus||[],x=>x.name);add('dcpdu',data.dcpdus||[],x=>x.name);add('mcb',data.mcbs||[],x=>'MCB '+(x.number||x.id));return out;
}
function topologyNodeInfo(key){return topologyNodeCatalog().find(x=>x.key===key);}
function topologyNodeDisplay(n){const names={ups:'UPS',rectifier:'Rectifier',panel:'Panel',ipdu:'IPDU',dcpdu:'DCPDU',mcb:'MCB'};return `${names[n.type]||n.type} — ${n.label}`;}
function topologyResolveNode(value){const v=String(value||'').trim();if(!v)return null;const list=topologyNodeCatalog(),low=v.toLowerCase();let hit=list.find(n=>topologyNodeDisplay(n).toLowerCase()===low)||list.find(n=>n.key.toLowerCase()===low)||list.find(n=>String(n.label||'').trim().toLowerCase()===low)||list.find(n=>topologyNodeDisplay(n).toLowerCase().endsWith(' — '+low));if(hit)return hit;const typeAliases={ups:['ups'],rectifier:['rectifier','recti'],panel:['panel'],ipdu:['ipdu'],dcpdu:['dcpdu'],mcb:['mcb']};for(const [type,aliases] of Object.entries(typeAliases)){if(aliases.includes(low)){const matches=list.filter(n=>n.type===type);if(matches.length===1)return matches[0];}}const fuzzy=list.filter(n=>String(n.label||'').trim().toLowerCase().startsWith(low)||topologyNodeDisplay(n).toLowerCase().startsWith(low));return fuzzy.length===1?fuzzy[0]:null;}
function topologyDatalist(id,list){return `<datalist id="${id}">${list.map(n=>`<option value="${clean(topologyNodeDisplay(n))}"></option>`).join('')}</datalist>`;}
function topologyAddPanel(){
 const name=(document.getElementById('topPanelName')?.value||'').trim();
 const parentText=(document.getElementById('topPanelParent')?.value||'').trim();
 const position=document.getElementById('topPanelPosition')?.value||'before';
 const catalog=topologyNodeCatalog();
 let parent=topologyResolveNode(parentText);
 let targets=[];
 // Generic type selection (e.g. "UPS") can intentionally match multiple devices.
 if(!parent && parentText.toLowerCase()==='ups')targets=catalog.filter(n=>n.type==='ups');
 else if(parent)targets=[parent];
 if(!name)return alert('Isi nama panel terlebih dahulu.');
 if(parentText&&!targets.length)return alert('Perangkat tujuan belum dikenali. Ketik nama perangkat lengkap atau pilih dari rekomendasi.');
 data.topologyPanels=data.topologyPanels||[];data.topologyLinks=data.topologyLinks||[];
 const id=uid(),panelKey='panel:'+id;
 data.topologyPanels.push({id,name,capacity:null,capacityUnit:'A'});

 // Perangkat tujuan bersifat opsional.
 // Jika dikosongkan, panel dibuat mandiri tanpa hubungan ke perangkat lain.
 targets.forEach(target=>{
  const outgoing=data.topologyLinks.filter(e=>e.from===target.key);
  if(position==='before'){
   // Panel baru tetap mandiri/sejajar; hubungan perangkat existing tidak diubah.
  }else{
   data.topologyLinks=data.topologyLinks.filter(e=>e.from!==target.key);
   data.topologyLinks.push({id:uid(),from:target.key,to:panelKey});
   outgoing.forEach(e=>data.topologyLinks.push({id:uid(),from:panelKey,to:e.to}));
  }
 });
 save();
 // Simpan mirror pemulihan setelah penyimpanan utama, dan verifikasi penulisan.
 try{localStorage.setItem('ttc_topology_panel_recovery_v1',JSON.stringify({panels:data.topologyPanels||[],links:(data.topologyLinks||[]).filter(e=>String(e.from||'').startsWith('panel:')||String(e.to||'').startsWith('panel:'))}));const chk=JSON.parse(localStorage.getItem('ttc_topology_panel_recovery_v1')||'{}');if(!(chk.panels||[]).some(p=>p.id===id))throw new Error('Panel belum terverifikasi tersimpan');}catch(e){alert('Panel dibuat, tetapi penyimpanan cadangan lokal gagal: '+e.message);}
 setPage('topology');render();
}

function topologyMakeSibling(){
 const moving=topologyResolveNode(document.getElementById('topSiblingMoving')?.value||''),reference=topologyResolveNode(document.getElementById('topSiblingReference')?.value||'');
 if(!moving||!reference)return alert('Pilih panel/perangkat yang akan dipindahkan dan perangkat referensi.');
 if(moving.key===reference.key)return alert('Panel dan referensi tidak boleh sama.');
 if(moving.type!=='panel')return alert('Yang dipindahkan harus panel tambahan (panel manual).');
 const movingParent=(data.topologyLinks||[]).find(e=>e.to===moving.key)?.from||'';
 const referenceParent=(data.topologyLinks||[]).find(e=>e.to===reference.key)?.from||'';
 if(!movingParent&&!referenceParent)return alert('Panel atau perangkat referensi belum memiliki induk.');
 // If the reference sits inside the panel being moved, lift the reference branch to the moving panel's parent, making the two siblings.
 const referenceInsideMoving=topologyDescendantKeys(moving.key).includes(reference.key);
 const childToLift=referenceInsideMoving?reference:moving;
 const newParent=referenceInsideMoving?movingParent:referenceParent;
 if(!newParent)return alert('Tidak ditemukan induk untuk menempatkan panel sejajar.');
 if(newParent===childToLift.key||topologyDescendantKeys(childToLift.key).includes(newParent))return alert('Perubahan ini berisiko membentuk putaran/cabang bersarang.');
 data.topologyLinks=(data.topologyLinks||[]).filter(e=>e.to!==childToLift.key);
 data.topologyLinks.push({id:uid(),from:newParent,to:childToLift.key});
 save();try{localStorage.setItem('ttc_topology_panel_recovery_v1',JSON.stringify({panels:data.topologyPanels||[],links:(data.topologyLinks||[]).filter(e=>String(e.from||'').startsWith('panel:')||String(e.to||'').startsWith('panel:'))}));}catch(e){}
 alert('Panel berhasil dipindahkan menjadi sibling (sejajar) dengan perangkat referensi. Cabang panel tersebut tetap dipertahankan.');setPage('topology');render();
}
function topologyConnect(){const fromNode=topologyResolveNode(document.getElementById('topLinkFrom')?.value||''),toNode=topologyResolveNode(document.getElementById('topLinkTo')?.value||''),from=fromNode?.key||'',to=toNode?.key||'';if(!from||!to)return alert('Ketik nama lalu pilih perangkat dari rekomendasi yang muncul.');if(from===to)return alert('Asal dan tujuan tidak boleh sama.');if((data.topologyLinks||[]).some(x=>x.to===to))return alert('Tujuan sudah memiliki sumber di Topology. Lepaskan hubungan lamanya terlebih dahulu.');let cur=from,seen=new Set([to]);while(cur){if(seen.has(cur))return alert('Hubungan ini akan membentuk putaran.');seen.add(cur);cur=(data.topologyLinks||[]).find(x=>x.to===cur)?.from||'';}data.topologyLinks.push({id:uid(),from,to});save();render();}
function topologyDisconnect(id){if(!confirm('Lepaskan hubungan ini hanya dari Topology? Hubungan inventori asli tidak akan berubah.'))return;data.topologyLinks=(data.topologyLinks||[]).filter(x=>x.id!==id);save();render();}
function topologyTreeNode(key,depth=0,visited=new Set()){
 const n=topologyNodeInfo(key);if(!n||visited.has(key))return '';const next=new Set(visited);next.add(key);const children=(data.topologyLinks||[]).filter(x=>x.from===key).map(x=>({edge:x,node:topologyNodeInfo(x.to)})).filter(x=>x.node);
 const meta=n.type==='panel'?'Panel tambahan':n.type==='mcb'?`${n.label}`:n.type.toUpperCase();
 return `<div class="topology-edit-node" style="margin-left:${depth?18:0}px"><div class="topology-edit-row"><span><b>${clean(n.label)}</b><small>${clean(meta)}</small></span>${depth?`<button class="ghost tiny" onclick="topologyDisconnect('${clean(data.topologyLinks.find(x=>x.to===key)?.id||'')}')">Lepas</button>`:''}</div>${children.map(x=>topologyTreeNode(x.node.key,depth+1,next)).join('')}</div>`;
}
function renderTopology(root){
 const q=search.toLowerCase().trim();
 data.topologyPanels=data.topologyPanels||[];ensureTopologyLinks();
 const nodes=topologyNodeCatalog(),parents=nodes.filter(x=>x.type!=='mcb'),children=nodes;
 const roots=nodes.filter(n=>!data.topologyLinks.some(x=>x.to===n.key));
 const parentList=nodes.filter(x=>x.type!=='mcb'),targetList=nodes;const parentListHtml=topologyDatalist('topology-parent-options',parentList),fromListHtml=topologyDatalist('topology-from-options',targetList),toListHtml=topologyDatalist('topology-to-options',targetList);
 const trees=roots.map(n=>topologyTreeNode(n.key)).join('');
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Topology'}]);
 const devices=naturalSort(data.devices.filter(d=>!q||(d.name+' '+(byId(data.racks,d.rackId)?.name||'')).toLowerCase().includes(q)),d=>d.name).map(d=>{
  const key=`top:device:${d.id}`;
  return `<div class="dist-node">${treeButton(key,clean(d.name),clean(byId(data.racks,d.rackId)?.name||'Rack belum ditentukan'),'▣')}${treeIsOpen(key)?`<div class="tree-children"><div class="sourcecols"><div class="sourcebox a"><h3>Source A</h3><div class="sub">${clean(sourceLabel(byId(data.mcbs,d.sourceA)))}</div></div><div class="sourcebox b"><h3>Source B</h3><div class="sub">${clean(sourceLabel(byId(data.mcbs,d.sourceB)))}</div></div></div><div class="tree-leaf sub">Posisi U: ${clean(d.position||'Belum diisi')}${d.notes?' · '+clean(d.notes):''}</div></div>`:''}</div>`;
 }).join('');
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">ELECTRICAL MAP</div><h2>Topology</h2><p>Jalur distribusi ditata bertingkat agar mudah dibaca. Buka setiap perangkat untuk menelusuri cabang hingga MCB, Rack, dan Service.</p></div><div class="toolbar"><input data-focus-key="main-search" autocomplete="off" placeholder="Cari UPS / PDU / MCB / perangkat..." value="${clean(search)}" oninput="search=this.value;render()"><button class="ghost" onclick="window.print()">Cetak</button></div></div>
 <div class="notice">Diagram ditampilkan bertingkat: sumber di bagian atas, cabang perangkat di bawahnya. Buka hanya jalur yang ingin diperiksa agar tampilan tetap ringkas.</div>
 <details class="topology-dropdown" ${topologySectionOpen.ac?'open':''} ontoggle="setTopologySection('ac',this.open)"><summary><span>⚡ AC Topology</span><small>UPS → IPDU → MCB → Rack / Service</small></summary><div class="topology-content">${topologySystem('AC',q)}</div></details>
 <details class="topology-dropdown" ${topologySectionOpen.dc?'open':''} ontoggle="setTopologySection('dc',this.open)"><summary><span>⎓ DC Topology</span><small>Rectifier → DCPDU → MCB → Rack / Service</small></summary><div class="topology-content">${topologySystem('DC',q)}</div></details>
 <details class="topology-dropdown" ${topologySectionOpen.devices?'open':''} ontoggle="setTopologySection('devices',this.open)"><summary><span>▣ Device power paths</span><small>Source A / Source B setiap perangkat</small></summary><div class="topology-content"><div class="dist-tree">${devices||'<div class="empty">Belum ada perangkat.</div>'}</div></div></details>
 <details class="topology-dropdown"><summary><span>＋ Tambah Panel & Atur Hubungan Topology</span><small>Perubahan hanya untuk susunan Topology</small></summary><div class="topology-content">
 <div class="notice">Lepaskan hubungan lama dari jalur Topology, lalu sambungkan perangkat existing melalui panel baru. Hubungan asli pada menu AC/DC dan inventori tetap aman.</div>
 <div class="topology-editor-panel"><h3>Tambah Panel</h3><div class="toolbar" style="flex-wrap:wrap"><input id="topPanelName" placeholder="Nama panel baru"><input id="topPanelParent" list="topology-parent-options" placeholder="Perangkat tujuan (opsional — boleh dikosongkan)">${parentListHtml}<select id="topPanelPosition"><option value="before">Panel berada SEBELUM perangkat</option><option value="after">Panel berada SESUDAH perangkat</option></select><button class="primary" onclick="topologyAddPanel()">Tambah Panel</button></div></div>
 <div class="topology-editor-panel"><h3>Atur Panel Sibling (Sejajar)</h3><div class="toolbar" style="flex-wrap:wrap"><input id="topSiblingMoving" list="topology-parent-options" placeholder="Panel yang dipindahkan"> <input id="topSiblingReference" list="topology-parent-options" placeholder="Perangkat referensi untuk posisi sejajar"><button class="primary" onclick="topologyMakeSibling()">Jadikan Sejajar</button></div><small>Memindahkan panel manual ke tingkat induk yang sama dengan perangkat referensi. Cabang turunannya tetap dipertahankan.</small></div>
 <div class="topology-editor-panel"><h3>Hubungkan Perangkat Existing</h3><div class="toolbar" style="flex-wrap:wrap"><input id="topLinkFrom" list="topology-from-options" placeholder="Ketik perangkat asal">${fromListHtml}<input id="topLinkTo" list="topology-to-options" placeholder="Ketik perangkat tujuan">${toListHtml}<button class="primary" onclick="topologyConnect()">Hubungkan</button></div></div>
 <div class="topology-editor-panel"><h3>Hubungkan Input Suplai Tambahan (Multi-Input)</h3><p class="sub">Koneksi ini hanya menunjukkan sumber suplai. Tidak memindahkan TOB dari LVMDP induknya dan tidak mengubah garis hierarki.</p><div class="toolbar" style="flex-wrap:wrap"><input id="topSourceFrom" list="topology-from-options" placeholder="Sumber, contoh TOB Genset"><input id="topSourceTo" list="topology-to-options" placeholder="Panel penerima, contoh COS DP 7"><select id="topSourceInput"><option value="1">Input 1</option><option value="2">Input 2</option></select><button class="primary" onclick="topologyConnectSource()">Tambah input</button></div></div>
 </div></details>
 <style>.topology-editor-panel{background:#15243a;border:1px solid #2b405c;border-radius:12px;padding:12px;margin:10px 0}.topology-editor-panel h3{margin:0 0 10px;color:#dcecff;font-size:14px}.topology-panel-actions{display:flex;gap:5px;align-items:center;flex-shrink:0}.topology-delete-panel{white-space:nowrap}</style>`;
}

function distributionFeed(name){const m=String(name||'').trim().match(/(?:^|[-_\s])([AB])$/i);return m?m[1].toUpperCase():'';}
function inheritedDistributionFeed(panel){let x=panel,guard=0;while(x&&guard++<100){const f=distributionFeed(x.name);if(f)return f;x=byId(data.distributionPanels||[],x.parentId);}return '';}
function distributionDescendants(id){const out=[],queue=[id],seen=new Set();while(queue.length){const parent=queue.shift();(data.distributionPanels||[]).filter(p=>p.parentId===parent).forEach(p=>{if(!seen.has(p.id)){seen.add(p.id);out.push(p);queue.push(p.id);}});}return out;}
function selectDistributionPanel(id){const key=`dist:${id}`,alreadySelected=selectedDistributionPanel===id;selectedDistributionPanel=id;if(alreadySelected&&treeOpen.has(key)){treeOpen.delete(key);render();return;}const branch=[byId(data.distributionPanels,id),...distributionDescendants(id)].filter(Boolean);branch.forEach(p=>treeOpen.add(`dist:${p.id}`));let x=byId(data.distributionPanels,id),guard=0;while(x?.parentId&&guard++<100){treeOpen.add(`dist:${x.parentId}`);x=byId(data.distributionPanels,x.parentId);}render();}

function syncDistributionLinks(){
 const manual=(data.distributionLinks||[]).filter(l=>!l.autoGenerated);
 data.distributionLinks=manual.slice();
 manual.forEach(root=>{
  inventoryDescendants(root.inventoryType,root.inventoryId).forEach(entry=>{
   if(data.distributionLinks.some(l=>l.panelId===root.panelId&&l.inventoryType===entry.inventoryType&&l.inventoryId===entry.inventoryId))return;
   data.distributionLinks.push({id:uid(),panelId:root.panelId,inventoryType:entry.inventoryType,inventoryId:entry.inventoryId,feed:root.feed||entry.item?.sourceSlot||'',autoGenerated:true});
  });
 });
}

function renderDistributionLegacy(root){
 syncDistributionLinks();
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Electrical Distribution'}]);
 const panels=data.distributionPanels||[],links=data.distributionLinks||[];
 const linkedLabel=l=>{let a={ups:data.ups,rectifier:data.rectifiers,ipdu:data.ipdus,dcpdu:data.dcpdus,mcb:data.mcbs,rack:data.racks,device:data.devices}[l.inventoryType]||[];let item=byId(a,l.inventoryId);return item?.name||item?.number||'Inventori tidak ditemukan'};
 const children=id=>panels.filter(x=>x.parentId===id),linked=id=>links.filter(x=>x.panelId===id);
 // Cabang terpilih mencakup panel yang dipilih, seluruh keturunannya,
 // serta jalur induk agar hubungan dari sumber sampai cabang tetap terlihat.
 const selectedBranch=[];
 if(selectedDistributionPanel){
  const branchIds=new Set([String(selectedDistributionPanel),...distributionDescendants(selectedDistributionPanel).map(x=>String(x.id))]);
  let ancestor=byId(panels,selectedDistributionPanel),guard=0;
  while(ancestor&&ancestor.parentId&&guard++<100){
   branchIds.add(String(ancestor.parentId));
   ancestor=byId(panels,ancestor.parentId);
  }
  selectedBranch.push(...branchIds);
 }
 function node(p,depth=0,seen=new Set()){
  if(seen.has(p.id))return '';let next=new Set(seen);next.add(p.id);const key=`dist:${p.id}`,kids=children(p.id),inv=linked(p.id),feed=inheritedDistributionFeed(p),inBranch=!selectedDistributionPanel||selectedBranch.includes(p.id),selected=p.id===selectedDistributionPanel,feedClass=feed==='A'?'feed-a':feed==='B'?'feed-b':'';
  const contents=inv.map(l=>`<div class="dist-link ${feedClass}"><span>↳ ${clean(linkedLabel(l))}</span><small>${clean(l.inventoryType.toUpperCase())}${l.feed?' · Feed '+clean(l.feed):''}</small>${l.autoGenerated?'<small class="sub">Ikut induk</small>':`<button class="small danger" onclick="removeDistributionLink('${l.id}')">Lepas</button>`}</div>`).join('');
  const childNodes=naturalSort(kids,x=>x.name).map(x=>node(x,depth+1,next)).join('');
  return `<div class="dist-node distribution-node ${feedClass} ${selected?'dist-selected':''} ${inBranch?'':'dist-muted'}" data-panel-id="${clean(p.id)}" style="--tree-depth:${depth}"><div class="dist-head"><div style="flex:1;min-width:0"><button class="tree-toggle" type="button" aria-expanded="${treeIsOpen(key)}" onclick="selectDistributionPanel('${p.id}')"><span class="tree-chevron">›</span><span class="tree-title">▤ ${clean(p.name)}</span><span class="tree-meta">${kids.length} cabang · ${inv.length} koneksi</span></button><div class="sub distribution-meta">${clean(p.floor||'Lantai —')} · ${clean(p.location||'Lokasi —')} · ${p.capacity?clean(p.capacity)+' '+clean(p.capacityUnit||'A'):'Kapasitas —'}${feed?' · Jalur '+feed:''}</div></div><span class="tag">PANEL</span></div><div class="dist-actions distribution-actions"><button class="small primary" onclick="openDistributionPanel('${p.id}')">＋ Panel Cabang</button><button class="small ghost" onclick="openDistributionLink('${p.id}')">↗ Hubungkan</button><button class="small ghost" onclick="openDistributionPanel('${p.id}','edit')">Edit</button><button class="small danger" onclick="removeDistributionPanel('${p.id}')">Hapus</button></div>${treeIsOpen(key)?`<div class="tree-children">${contents}${childNodes||''}${!inv.length&&!kids.length?'<div class="tree-empty">Belum ada cabang atau inventori terhubung.</div>':''}</div>`:''}</div>`;
 }
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">DYNAMIC ELECTRICAL TREE</div><h2>Electrical Distribution</h2><p>Arahkan kursor ke panel untuk menyalakan seluruh jalur turunannya sesuai source. Klik panel untuk membuka atau menutup cabang. Nama berakhiran A = merah, B = biru.</p></div><div class="toolbar"><button class="ghost" onclick="openDistributionPdfDialog()">⇩ Download PDF</button><button class="primary" onclick="openDistributionPanel('')">＋ Tambah Panel Utama</button></div></div><div class="notice">Arahkan kursor ke panel induk untuk menyorot seluruh jalur turunannya. Source A berwarna merah dan Source B berwarna biru. Panel cabang mewarisi source induk jika namanya tidak memiliki penanda A/B sendiri.</div><div class="stats">${stat('PANEL',panels.length)}${stat('KONEKSI INVENTORI',links.length)}${stat('UPS EXISTING',data.ups.length)}${stat('IPDU EXISTING',data.ipdus.length)}</div><div class="toolbar" style="margin-bottom:10px"><button class="small ghost" onclick="selectedDistributionPanel='';render()">Hapus sorotan</button></div><div class="dist-tree">${naturalSort(panels.filter(p=>!p.parentId||!byId(panels,p.parentId)),p=>p.name).map(p=>node(p)).join('')||'<div class="empty">Belum ada panel distribusi. Tekan Tambah Panel Utama untuk memulai.</div>'}</div>`;
 // Saat panel disorot, nyalakan panel tersebut, seluruh keturunannya,
 // dan semua panel induk pada jalur menuju sumber.
 const distributionNodes=[...root.querySelectorAll('.distribution-node[data-panel-id]')];
 const clearHover=()=>distributionNodes.forEach(el=>el.classList.remove('dist-hover-active','dist-hover-ancestor','dist-hover-muted'));
 const activateHover=id=>{
  clearHover();
  const activeIds=new Set([String(id)]);
  distributionDescendants(id).forEach(p=>activeIds.add(String(p.id)));
  let current=byId(panels,id),guard=0;
  while(current&&current.parentId&&guard++<100){
   activeIds.add(String(current.parentId));
   current=byId(panels,current.parentId);
  }
  distributionNodes.forEach(el=>{
   if(activeIds.has(String(el.dataset.panelId)))el.classList.add('dist-hover-active');
   else el.classList.add('dist-hover-muted');
  });
 };
 distributionNodes.forEach(el=>{
  el.addEventListener('mouseenter',()=>activateHover(el.dataset.panelId));
  // Klik juga mengaktifkan sorotan agar tetap berfungsi pada layar sentuh.
  el.addEventListener('focusin',()=>activateHover(el.dataset.panelId));
 });
 const tree=root.querySelector('.dist-tree');
 tree?.addEventListener('mouseleave',clearHover);
 tree?.addEventListener('focusout',event=>{if(!tree.contains(event.relatedTarget))clearHover();});
}

function distributionTraceItems(type,id){
 const items=inventoryDescendants(type,id),keys=new Set([type+'|'+id]);
 items.forEach(x=>keys.add(x.inventoryType+'|'+x.inventoryId));
 // Sertakan induk agar jalur dari sumber menuju titik yang dipilih ikut menyala.
 let item=byId(({ups:data.ups,rectifier:data.rectifiers,ipdu:data.ipdus,dcpdu:data.dcpdus,mcb:data.mcbs})[type]||[],id),guard=0;
 while(item&&guard++<100){
  if(type==='ipdu'||type==='dcpdu'){
   const parent=type==='ipdu'?byId(data.ups,item.parentId):null;
   if(parent)keys.add('ups|'+parent.id);
   if(type==='dcpdu'){
    const a=byId(data.rectifiers,item.sourceAId||item.parentId),b=byId(data.rectifiers,item.sourceBId);
    if(a)keys.add('rectifier|'+a.id);if(b)keys.add('rectifier|'+b.id);
   }
   break;
  }
  if(type==='mcb'){
   const pdu=byId([...data.ipdus,...data.dcpdus],item.parentId);
   if(pdu){const t=data.ipdus.some(x=>x.id===pdu.id)?'ipdu':'dcpdu';keys.add(t+'|'+pdu.id);if(t==='ipdu'){const u=byId(data.ups,pdu.parentId);if(u)keys.add('ups|'+u.id);}else{[pdu.sourceAId||pdu.parentId,pdu.sourceBId].filter(Boolean).forEach(rid=>keys.add('rectifier|'+rid));}}
   break;
  }
  if(type==='device'||type==='rack')break;
  break;
 }
 return keys;
}
let selectedDistributionTrace=null;
function selectDistributionTrace(type,id){
 if(selectedDistributionTrace&&selectedDistributionTrace.type===type&&selectedDistributionTrace.id===id)selectedDistributionTrace=null;
 else selectedDistributionTrace={type,id};
 render();
}
function renderDistribution(root){
 const expandedBefore=new Set([...root.querySelectorAll('details[data-dist-expand]')].filter(x=>x.open).map(x=>x.dataset.distExpand));
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Electrical Distribution'}]);
 const selectedKeys=selectedDistributionTrace?distributionTraceItems(selectedDistributionTrace.type,selectedDistributionTrace.id):new Set();
 const keyOf=(type,id)=>type+'|'+id;
 const active=(type,id)=>!!selectedDistributionTrace&&selectedKeys.has(keyOf(type,id));
 const node=(type,item,label,meta,icon,extra='',branchSourceId='')=>{
  const wrongDcBranch=selectedDistributionTrace?.type==='rectifier'&&branchSourceId&&selectedDistributionTrace.id!==branchSourceId;
  const isActive=active(type,item.id)&&!wrongDcBranch,isSelected=selectedDistributionTrace?.type===type&&selectedDistributionTrace?.id===item.id;
  return `<button type="button" class="power-node ${isActive?'is-lit':'is-dim'} ${isSelected?'is-selected':''}" onclick="selectDistributionTrace('${type}','${item.id}')"><span class="power-node-icon">${icon}</span><span class="power-node-copy"><b>${clean(label)}</b><small>${clean(meta||'')}</small></span>${extra?`<span class="power-node-extra">${extra}</span>`:''}</button>`;
 };
 const renderSystem=(sys)=>{
  const isAC=sys==='AC',sources=isAC?data.ups:data.rectifiers,pdus=isAC?data.ipdus:data.dcpdus;
  const sourceType=isAC?'ups':'rectifier',pduType=isAC?'ipdu':'dcpdu',pduLabel=isAC?'IPDU':'DCPDU';
  if(!sources.length)return `<div class="power-empty">Belum ada ${isAC?'UPS':'Rectifier'} pada inventory.</div>`;
  return `<div class="power-source-list">${naturalSort(sources,x=>x.name).map(source=>{
   const sourcePdus=naturalSort(pdus.filter(p=>isAC?p.parentId===source.id:(p.sourceAId||p.parentId)===source.id||p.sourceBId===source.id),x=>x.name);
   const sourceMeta=[source.location,source.capacity!=null?`${source.capacity} ${source.capacityUnit||source.unit||''}`:''].filter(Boolean).join(' · ');
   const pduHtml=sourcePdus.length?sourcePdus.map(pdu=>{
    const mcbs=mcbSort(data.mcbs.filter(m=>m.parentId===pdu.id));
    const feed=isAC?'':((pdu.sourceAId||pdu.parentId)===source.id?'Source A':'Source B');
    const pduMeta=[feed,pdu.location,pdu.capacity!=null?`${pdu.capacity} ${pdu.capacityUnit||'A'}`:''].filter(Boolean).join(' · ');
    const mcbHtml=mcbs.length?`<div class="power-branches">${mcbs.map(m=>{
     const devices=data.devices.filter(d=>d.sourceA===m.id||d.sourceB===m.id||(d.sourceAIds||[]).includes(m.id)||(d.sourceBIds||[]).includes(m.id)||d.id===m.deviceId);
     const rack=byId(data.racks,m.rackId)||data.racks.find(r=>r.name===m.rackName)||devices.map(d=>byId(data.racks,d.rackId)).find(Boolean);
     const details=[rack?.name,devices.map(d=>d.name).filter(Boolean).join(', ')].filter(Boolean).join(' · ');
     return `<div class="power-branch"><div class="power-mcb-wrap">${node('mcb',m,`MCB ${m.number}`,`${m.capacity??'—'} ${m.capacityUnit||'A'}${m.load!=null?' · Load '+m.load+' A':''}`, '▤',details,source.id)}</div>${devices.length?`<div class="power-endpoints">${devices.map(d=>node('device',d,d.name,`${byId(data.racks,d.rackId)?.name||'Rack belum ditentukan'}${d.position?' · U '+d.position:''}`,'▣','',source.id)).join('')}</div>`:rack?`<div class="power-endpoints">${node('rack',rack,rack.name,[rack.location,rack.containment].filter(Boolean).join(' · '),'▥','',source.id)}</div>`:''}</div>`;
    }).join('')}</div>`:'<div class="power-empty">Belum ada MCB pada '+pduLabel+' ini.</div>';
    return `<details class="power-pdu-block power-expand-pdu" data-dist-expand="pdu:${pdu.id}"><summary class="power-pdu-summary">${node(pduType,pdu,pdu.name,pduMeta,isAC?'▤':'⎓','',source.id)}</summary><div class="power-pdu-children">${mcbHtml}</div></details>`;
   }).join(''):'<div class="power-empty">Belum ada '+pduLabel+' yang terhubung ke sumber ini.</div>';
   const dcFeedClass=!isAC?(sourcePdus.some(p=>(p.sourceAId||p.parentId)===source.id)?'dc-feed-a':'dc-feed-b'):'';
   return `<details class="power-source-card ${isAC?'ac-flow':('dc-flow '+dcFeedClass)}" data-dist-expand="source:${source.id}"><summary class="power-source-summary">${node(sourceType,source,source.name,sourceMeta,isAC?'⚡':'⎓',isAC?'UPS':'RECTIFIER',source.id)}</summary><div class="power-source-downstream"><div class="power-pdu-list">${pduHtml}</div></div></details>`;
  }).join('')}</div>`;
 };
 // Panel distribusi manual lama tetap tersedia di bagian opsional; datanya tidak dihapus.
 const legacyRoot=document.createElement('div');
 renderDistributionLegacy(legacyRoot);
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">POWER FLOW MONITORING</div><h2>Electrical Distribution</h2><p>Buka UPS / Rectifier untuk melihat panel turunannya. Buka IPDU / DCPDU untuk melihat MCB dan Rack / Service. Panel lain tetap terbuka secara mandiri.</p></div><div class="toolbar"><button class="small ghost" onclick="selectedDistributionTrace=null;render()">Hapus sorotan</button></div></div>
 <section class="power-system-section ac-system"><div class="power-section-title"><span class="power-section-symbol">⚡</span><div><h3>AC POWER</h3><small>UPS → IPDU → MCB → Rack / Service</small></div><span class="power-count">${data.ups.length} UPS · ${data.ipdus.length} IPDU</span></div>${renderSystem('AC')}</section>
 <section class="power-system-section dc-system"><div class="power-section-title"><span class="power-section-symbol">⎓</span><div><h3>DC POWER</h3><small>Rectifier → DCPDU → MCB → Rack / Service</small></div><span class="power-count">${data.rectifiers.length} Rectifier · ${data.dcpdus.length} DCPDU</span></div>${renderSystem('DC')}</section>
 <details class="legacy-distribution"><summary>Kelola Panel Distribusi Tambahan</summary><div class="legacy-distribution-content">${legacyRoot.innerHTML}</div></details>`;
 root.querySelectorAll('details[data-dist-expand]').forEach(el=>{el.open=expandedBefore.has(el.dataset.distExpand);});
}

function openDistributionPdfDialog(){
 const panels=data.distributionPanels||[];if(!panels.length){alert('Belum ada panel Electrical Distribution untuk diunduh.');return;}
 const options=naturalSort(panels,p=>p.name).map(p=>{let depth=0,x=p,guard=0;while(x?.parentId&&guard++<100){depth++;x=byId(panels,x.parentId);}const f=inheritedDistributionFeed(p);return `<label class="dist-pdf-option"><input type="checkbox" class="dist-pdf-check" value="${clean(p.id)}" checked><span>${'　'.repeat(Math.min(depth,5))}<b>${clean(p.name)}</b><small class="sub"> · ${f?'Jalur '+f:'Jalur belum ditentukan'} · ${clean(p.location||'Lokasi —')}</small></span></label>`;}).join('');
 document.getElementById('modalBody').innerHTML=`<h2>Download Electrical Distribution PDF</h2><p class="sub">Pilih bagian panel yang ingin dimasukkan ke PDF. Memilih panel induk akan menyertakan seluruh cabang di bawahnya.</p><div class="dist-pdf-tools"><button class="small ghost" onclick="document.querySelectorAll('.dist-pdf-check').forEach(x=>x.checked=true)">Pilih semua</button><button class="small ghost" onclick="document.querySelectorAll('.dist-pdf-check').forEach(x=>x.checked=false)">Kosongkan</button></div><div class="dist-pdf-options">${options}</div><div class="modalfoot"><button class="ghost" onclick="closeModal()">Batal</button><button class="primary" onclick="downloadDistributionPdf()">Download PDF</button></div>`;document.getElementById('modal').classList.add('show');
}
function downloadDistributionPdf(){
 const chosen=[...document.querySelectorAll('.dist-pdf-check:checked')].map(x=>x.value);if(!chosen.length){alert('Pilih minimal satu bagian panel.');return;}if(!window.jspdf?.jsPDF){alert('Library PDF belum termuat. Periksa koneksi internet lalu coba kembali.');return;}
 const panels=data.distributionPanels||[],links=data.distributionLinks||[],{jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4'});let y=18;const width=180,left=15;
 const line=(txt,size=10,bold=false,color=[35,48,66])=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...color);const lines=doc.splitTextToSize(String(txt??'—'),width);if(y+lines.length*(size*.48+1)>282){doc.addPage();y=18;}doc.text(lines,left,y);y+=lines.length*(size*.48+1)+1.5;};
 const label=l=>{const arr=({ups:data.ups,rectifier:data.rectifiers,ipdu:data.ipdus,dcpdu:data.dcpdus,mcb:data.mcbs,rack:data.racks,device:data.devices})[l.inventoryType]||[];const item=byId(arr,l.inventoryId);return item?.name||item?.number||'Inventori tidak ditemukan';};
 const included=new Set();chosen.forEach(id=>{included.add(id);distributionDescendants(id).forEach(p=>included.add(p.id));});
 const roots=chosen.filter(id=>{let p=byId(panels,id),guard=0;while(p?.parentId&&guard++<100){if(chosen.includes(p.parentId))return false;p=byId(panels,p.parentId);}return true;});
 line('ELECTRICAL DISTRIBUTION',17,true,[20,75,115]);line("DC Inventorie's Facility | Laporan jalur distribusi listrik",9,false,[90,105,125]);line('Tanggal: '+new Date().toLocaleString('id-ID'),8,false,[90,105,125]);y+=3;
 function writePanel(panel,depth=0){if(!panel||!included.has(panel.id))return;const f=inheritedDistributionFeed(panel),color=f==='A'?[220,38,38]:f==='B'?[37,99,235]:[40,55,75];line('— '.repeat(Math.min(depth,4))+panel.name,12,true,color);line(`Lantai: ${panel.floor||'—'} | Lokasi: ${panel.location||'—'} | Kapasitas: ${panel.capacity??'—'} ${panel.capacityUnit||'A'} | Jalur: ${f||'—'}`,8,false,[90,105,125]);const own=links.filter(l=>l.panelId===panel.id);if(own.length)own.forEach(l=>line(`Inventori: ${label(l)} (${String(l.inventoryType||'').toUpperCase()})${l.feed?' | Feed '+l.feed:''}`,9,false,[55,65,80]));else line('Inventori terhubung: —',8,false,[125,135,148]);panels.filter(p=>p.parentId===panel.id).forEach(child=>writePanel(child,depth+1));y+=2;}
 roots.forEach(id=>writePanel(byId(panels,id)));doc.save('TTC_BSD_Electrical_Distribution.pdf');logActivity('EXPORT','ELECTRICAL DISTRIBUTION PDF','TTC_BSD_Electrical_Distribution.pdf',{selectedPanels:chosen},{includedPanels:[...included]});save();closeModal();
}

function openDistributionPanel(parentId='',mode='new'){
 const old=mode==='edit'?byId(data.distributionPanels,parentId):null;
 // Saat edit, panel tidak boleh memilih dirinya sendiri atau salah satu turunannya.
 const descendants=new Set();
 if(old){
  let changed=true;
  while(changed){
   changed=false;
   data.distributionPanels.forEach(p=>{
    if(p.parentId===old.id||descendants.has(p.parentId)){
     if(!descendants.has(p.id)){descendants.add(p.id);changed=true;}
    }
   });
  }
 }
 const parents=naturalSort(data.distributionPanels
  .filter(p=>p.id!==(old?.id||'')&&!descendants.has(p.id)),p=>p.name)
  .map(p=>({value:p.id,label:p.name}));
 const selectedParent=old?.parentId||parentId||'';
 let fields=formField('Nama / Nomor Panel','name',old?.name||'','text',null,true,true)
  +formField('Lantai','floor',old?.floor||'','text')
  +formField('Lokasi','location',old?.location||'','text')
  +formField('Kapasitas','capacity',old?.capacity??'','number')
  +formField('Satuan kapasitas','capacityUnit',old?.capacityUnit||'A','text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])
  +formField('Panel Induk','parentId',selectedParent,'text',parents,true);
 const parentHint=parents.length
  ?'Pilih panel induk jika panel ini merupakan cabang. Kosongkan pilihan untuk menjadikannya panel utama.'
  :'Belum ada panel lain. Panel ini akan menjadi panel utama pertama dan dapat memiliki cabang berikutnya.';
 document.getElementById('modalBody').innerHTML=`<h2>${old?'Edit Panel':'Tambah Panel Manual'}</h2><form id="distForm"><div class="formgrid">${fields}</div><div class="hint">${parentHint}</div><div class="modalfoot"><button type="button" class="ghost" onclick="closeModal()">Batal</button><button class="primary" type="submit">Simpan Panel</button></div></form>`;
 document.getElementById('distForm').onsubmit=e=>{
  e.preventDefault();
  let v=Object.fromEntries(new FormData(e.target).entries());
  if(!v.name.trim())return alert('Nama panel wajib diisi.');
  // Validasi diri sendiri hanya relevan saat mengedit panel yang sudah ada.
  if(old&&v.parentId===old.id)return alert('Panel tidak boleh menjadi induk bagi dirinya sendiri.');
  // Cegah pemilihan panel turunan yang akan membentuk hubungan melingkar.
  let cur=v.parentId;
  const visited=new Set();
  while(cur){
   if(old&&cur===old.id)return alert('Hubungan ini membentuk lingkaran. Pilih panel induk lain.');
   if(visited.has(cur))return alert('Struktur panel terdeteksi membentuk lingkaran. Periksa kembali panel induk.');
   visited.add(cur);
   cur=byId(data.distributionPanels,cur)?.parentId||'';
  }
  let obj={...(old||{}),...v,id:old?.id||uid(),capacity:v.capacity===''?null:num(v.capacity),capacityUnit:v.capacityUnit||'A',parentId:v.parentId||''};
  data.distributionPanels=upsert(data.distributionPanels,obj);
  logActivity(old?'EDIT':'ADD','PANEL',obj.name,old||null,obj);
  save();closeModal();render();
 };
 document.getElementById('modal').classList.add('show');
}

function inventoryDescendants(type,id){
 const out=[],seen=new Set(),add=(t,x)=>{if(x&&!seen.has(t+'|'+x.id)){seen.add(t+'|'+x.id);out.push({inventoryType:t,inventoryId:x.id,item:x})}};
 const addMcb=m=>{add('mcb',m);const d=deviceForMcb(m)||byId(data.devices,m.deviceId);if(d){add('device',d);const r=byId(data.racks,rackIdForMcb(m)||d.rackId);if(r)add('rack',r);}};
 if(type==='ups'){add('ups',byId(data.ups,id));data.ipdus.filter(p=>p.parentId===id).forEach(p=>{add('ipdu',p);data.mcbs.filter(m=>m.parentId===p.id).forEach(addMcb);});}
 else if(type==='rectifier'){add('rectifier',byId(data.rectifiers,id));data.dcpdus.filter(p=>(p.sourceAId||p.parentId)===id||p.sourceBId===id).forEach(p=>{add('dcpdu',p);data.mcbs.filter(m=>m.parentId===p.id).forEach(addMcb);});}
 else if(type==='ipdu'||type==='dcpdu'){add(type,byId(pduArr(type==='ipdu'?'AC':'DC'),id));data.mcbs.filter(m=>m.parentId===id).forEach(addMcb);}
 else if(type==='mcb'){addMcb(byId(data.mcbs,id));}
 else add(type,byId(({rack:data.racks,device:data.devices})[type]||[],id));
 return out;
}
function connectInventoryTree(panelId,type,id,feed){
 const created=[];
 inventoryDescendants(type,id).forEach(entry=>{
  if(data.distributionLinks.some(l=>l.panelId===panelId&&l.inventoryType===entry.inventoryType&&l.inventoryId===entry.inventoryId))return;
  const link={id:uid(),panelId,inventoryType:entry.inventoryType,inventoryId:entry.inventoryId,feed:feed||entry.item?.sourceSlot||'',autoGenerated:!(entry.inventoryType===type&&entry.inventoryId===id)};
  data.distributionLinks.push(link);created.push(link);
 });
 return created;
}

function openDistributionLink(panelId){
 const opts=[...naturalSort(data.ups,x=>x.name).map(x=>({type:'ups',id:x.id,label:'UPS · '+x.name})),...naturalSort(data.ipdus,x=>x.name).map(x=>({type:'ipdu',id:x.id,label:'IPDU · '+x.name})),...naturalSort(data.rectifiers,x=>x.name).map(x=>({type:'rectifier',id:x.id,label:'Rectifier · '+x.name})),...naturalSort(data.dcpdus,x=>x.name).map(x=>({type:'dcpdu',id:x.id,label:'DCPDU · '+x.name})),...mcbSort(data.mcbs).map(x=>({type:'mcb',id:x.id,label:'MCB · '+x.number})),...naturalSort(data.racks,x=>x.name).map(x=>({type:'rack',id:x.id,label:'Rack · '+x.name})),...naturalSort(data.devices,x=>x.name).map(x=>({type:'device',id:x.id,label:'Perangkat · '+x.name}))];
 if(!opts.length)return alert('Belum ada inventori yang tersedia untuk dihubungkan.');
 let fields=formField('Pilih perangkat existing','inventoryKey','','text',opts.map(x=>({value:x.type+'|'+x.id,label:x.label})),true,true)+formField('Jalur (opsional)','feed','','text',[{value:'',label:'Tidak ditentukan'},{value:'A',label:'Feed A'},{value:'B',label:'Feed B'}],false);
 document.getElementById('modalBody').innerHTML=`<h2>Hubungkan Inventori Existing</h2><form id="distLinkForm"><div class="formgrid">${fields}</div><div class="hint">Data perangkat tidak disalin atau digandakan. Hubungan ini hanya menautkan inventori ke panel.</div><div class="modalfoot"><button type="button" class="ghost" onclick="closeModal()">Batal</button><button class="primary" type="submit">Hubungkan</button></div></form>`;
 document.getElementById('distLinkForm').onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(e.target).entries()),[inventoryType,inventoryId]=v.inventoryKey.split('|');if(data.distributionLinks.some(l=>l.panelId===panelId&&l.inventoryType===inventoryType&&l.inventoryId===inventoryId))return alert('Inventori tersebut sudah terhubung ke panel ini.');const created=connectInventoryTree(panelId,inventoryType,inventoryId,v.feed||'');created.forEach(link=>logActivity('CONNECT','ELECTRICAL LINK',linkedLabelForLog(link),null,link));save();closeModal();render();};document.getElementById('modal').classList.add('show');
}
function removeDistributionLink(id){if(!confirm('Lepaskan hubungan inventori ini? Data inventori tidak akan dihapus.'))return;const old=data.distributionLinks.find(x=>x.id===id);data.distributionLinks=data.distributionLinks.filter(x=>x.id!==id);logActivity('DISCONNECT','ELECTRICAL LINK',linkedLabelForLog(old),old,null);save();render()}
function removeDistributionPanel(id){if(data.distributionPanels.some(x=>x.parentId===id))return alert('Panel ini masih memiliki cabang. Lepaskan atau pindahkan cabangnya terlebih dahulu.');if(!confirm('Hapus panel ini? Inventori existing tidak akan dihapus.'))return;const old=byId(data.distributionPanels,id);data.distributionPanels=data.distributionPanels.filter(x=>x.id!==id);data.distributionLinks=data.distributionLinks.filter(x=>x.panelId!==id);logActivity('DELETE','PANEL',old?.name||id,old,null);save();render()}

function formDatalistField(label,name,value='',suggestions=[],full=false){const listId='suggest-'+name+'-'+uid();return `<div class="field ${full?'full':''}"><label>${label}</label><input name="${name}" list="${listId}" value="${clean(value)}" autocomplete="off" placeholder="Ketik nama PDU atau pilih rekomendasi"><datalist id="${listId}">${naturalSort(suggestions).map(x=>`<option value="${clean(x)}"></option>`).join('')}</datalist></div>`}
 function formField(label,name,value='',type='text',opts=null,full=false,required=false){let el=opts?`<select name="${name}" ${required?'required':''}><option value="">— Pilih —</option>${opts.map(o=>`<option value="${clean(o.value)}" ${String(value)===String(o.value)?'selected':''}>${clean(o.label)}</option>`).join('')}</select>`:`<input name="${name}" type="${type}" value="${clean(value??'')}" ${required?'required':''} ${type==='number'?'step="any"':''}>`;return `<div class="field ${full?'full':''}"><label>${label}${required?' *':''}</label>${el}</div>`}
function deviceForMcb(m){return byId(data.devices,m?.deviceId)||data.devices.find(d=>d.sourceA===m?.id||d.sourceB===m?.id||(d.sourceAIds||[]).includes(m?.id)||(d.sourceBIds||[]).includes(m?.id))||null}
function rackIdForMcb(m){const d=deviceForMcb(m);return m?.rackId||d?.rackId||data.racks.find(r=>r.name===m?.rackName)?.id||''}
function openForm(type,id=''){
 editing={type,id};
 let item=id?findItem(type,id):{};
 let title=(id?'Edit ':'Tambah ')+({ups:'UPS',rectifier:'Rectifier',ipdu:'IPDU',dcpdu:'DCPDU',mcb:'MCB',rack:'Rack',device:'Perangkat'}[type]);
 let fields='';
 const srcOptions=sys=>naturalSort(sys==='AC'?data.ups:data.rectifiers,x=>x.name).map(x=>({value:x.id,label:x.name}));
 const pduOptions=sys=>naturalSort(pduArr(sys),x=>x.name).map(x=>({value:x.id,label:x.name+' ('+(byId(srcArr(sys),x.parentId)?.name||'')+')'}));
 const mcbOptions=data.mcbs.map(x=>({value:x.id,label:(x.system||'')+' · '+sourceLabel(x)}));
 if(['ups','rectifier'].includes(type)){let sys=type==='ups'?'AC':'DC';fields+=formField('Nama', 'name',item.name,'text',null,false,true)+(type==='ups'?formField('Source','sourceSlot',item.sourceSlot||inferSourceSlot(item),'text',[{value:'A',label:'Source A — Merah'},{value:'B',label:'Source B — Biru'}],false,true):'')+(sys==='DC'?formField('Tegangan DC (V)','voltage',item.voltage,'number',null,false,true):formField('Tegangan AC (V)','voltage',item.voltage||400,'number'))+formField('Kapasitas', 'capacity',item.capacity,'number')+formField('Satuan kapasitas','capacityUnit',item.capacityUnit||(sys==='AC'?'kVA':'A'),'text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])+formField('Load langsung (opsional)','load',item.load,'number')+formField('Satuan load','loadUnit',item.loadUnit||item.capacityUnit||(sys==='AC'?'kVA':'A'),'text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])+formField('Lokasi / Lantai','location',item.location,'text',null,true);}
 if(type==='ipdu'){const parentSlot=byId(data.ups,item.parentId)?.sourceSlot||'A';fields+=formField('Nama','name',item.name,'text',null,false,true)+formField('Source','sourceSlot',item.sourceSlot||parentSlot,'text',[{value:'A',label:'Source A — Merah'},{value:'B',label:'Source B — Biru'}],false,true)+formField('Induk UPS','parentId',item.parentId,'text',srcOptions('AC'),false,true)+formField('Tegangan AC (V)','voltage',item.voltage||400,'number')+formField('Kapasitas','capacity',item.capacity,'number')+formField('Satuan kapasitas','capacityUnit',item.capacityUnit||'kVA','text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])+formField('Load langsung (opsional)','load',item.load,'number')+formField('Satuan load','loadUnit',item.loadUnit||item.capacityUnit||'kVA','text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])+formField('Lokasi / Lantai','location',item.location,'text',null,true);}
 if(type==='dcpdu'){
  const sourceSlot=item.sourceSlot==='B'?'B':'A';
  const rectifierId=sourceSlot==='B'?(item.sourceBId||item.sourceAId||item.parentId||selectedSource||''):(item.sourceAId||item.parentId||item.sourceBId||selectedSource||'');
  fields+=formField('Nama','name',item.name,'text',null,false,true)
   +formField('Konfigurasi Source','sourceSlot',sourceSlot,'text',[{value:'A',label:'Source A'},{value:'B',label:'Source B'}],false,true)
   +formField('Rectifier','parentId',rectifierId,'text',srcOptions('DC'),false,true)
   +formField('Tegangan DC (V)','voltage',item.voltage,'number',null,false,true)
   +formField('Kapasitas','capacity',item.capacity,'number')
   +formField('Satuan kapasitas','capacityUnit',item.capacityUnit||'A','text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])
   +formField('Load langsung (opsional)','load',item.load,'number')
   +formField('Satuan load','loadUnit',item.loadUnit||item.capacityUnit||'A','text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])
   +formField('Lokasi / Lantai','location',item.location,'text',null,true);
 }
 if(type==='mcb'){
  let sys=item.system||(page==='dc'?'DC':'AC'),linked=deviceForMcb(item),rack=byId(data.racks,item.rackId||linked?.rackId);
  fields+=`<input type="hidden" name="system" value="${sys}">`
   +formDatalistField('Induk PDU','parentPduName',byId(pduArr(sys),item.parentId)?.name||item.parentPduName||'',pduArr(sys).map(p=>p.name),true)
   +formField('Source Rack (pilih manual)','sourceSlot',item.sourceSlot||(linked?.sourceA===item.id?'A':linked?.sourceB===item.id?'B':'A'),'text',[{value:'A',label:'Source A'},{value:'B',label:'Source B'}],false,true)
   +formField('Nomor MCB','number',item.number,'text',null,false,true)
   +formField('Kapasitas','capacity',item.capacity,'number')+formField('Satuan kapasitas','capacityUnit',item.capacityUnit||'A','text',[{value:'A',label:'Ampere (A)'},{value:'kVA',label:'kVA'}])
   +(sys==='AC'?formField('Jenis / Phase','type',item.type||'1P','text',[{value:'1P',label:'1 Phase'},{value:'3P',label:'3 Phase'}]):'');
  if(sys==='AC'){
   if((item.type||'1P')==='1P')fields+=formField('Phase','phase',item.phase,'text',['R','S','T'].map(x=>({value:x,label:x})),false,true)+formField('Load (A) — opsional','load',item.load,'number',null,false,false);
   else fields+=formField('Load R (A) — opsional','loadR',item.loadR,'number',null,false,false)+formField('Load S (A) — opsional','loadS',item.loadS,'number',null,false,false)+formField('Load T (A) — opsional','loadT',item.loadT,'number',null,false,false);
  }else fields+=formField('Load DC (A) — opsional','load',item.load,'number',null,false,false);
  fields+=formField('Rack (opsional)','rackName',rack?.name||item.rackName,'text',null,false,false)
   +formField('Lokasi / Lantai MCB','location',item.location||rack?.location||byId(pduArr(sys),item.parentId)?.location||byId(srcArr(sys),byId(pduArr(sys),item.parentId)?.parentId)?.location,'text',null,false,false)
   +formField('Perangkat / Service (opsional)','deviceName',item.deviceName||linked?.name,'text',null,false,false)
   +formField('Containment (opsional)','containment',item.containment||rack?.containment,'text',null,false,false);
 }
 if(type==='rack'){fields+=(id?formField('Nama Rack','name',item.name,'text',null,false,true):'')+formField('Koordinat Rack','coordinate',item.coordinate,'text',null,false,true)+formField('Containment','containment',item.containment,'text',null,false,true)+formField('Lantai','location',item.location,'text',null,false,true);}
 if(type==='device'){fields+=formField('Nama perangkat / service','name',item.name,'text',null,true,true)+formField('Rack','rackId',item.rackId,'text',data.racks.map(x=>({value:x.id,label:x.name})),true,true)+formField('Posisi U','position',item.position)+formField('Source A (opsional)','sourceA',item.sourceA,'text',mcbOptions,true)+formField('Source B (opsional)','sourceB',item.sourceB,'text',mcbOptions,true)+formField('Catatan','notes',item.notes,'text',null,true);}
 document.getElementById('modalBody').innerHTML=`<h2>${title}</h2><form id="editForm"><div class="formgrid">${fields}</div><div class="hint">Kolom bertanda * wajib diisi. Source A dan Source B sama-sama opsional.</div><div class="modalfoot"><button type="button" class="ghost" onclick="closeModal()">Batal</button><button class="primary" type="submit">Simpan</button></div></form>`;
 document.getElementById('editForm').onsubmit=e=>{e.preventDefault();saveForm(type,id,new FormData(e.target));};
 document.getElementById('modal').classList.add('show');
}
function findItem(type,id){let arr=({ups:data.ups,rectifier:data.rectifiers,ipdu:data.ipdus,dcpdu:data.dcpdus,mcb:data.mcbs,rack:data.racks,device:data.devices})[type];return byId(arr,id)||{}}
function closeModal(){document.getElementById('modal').classList.remove('show')}
function saveForm(type,id,fd){
 let v=Object.fromEntries(fd.entries()),old=id?JSON.parse(JSON.stringify(findItem(type,id))):{},obj={...old,...v,id:id||uid()};
 ['capacity','load','loadR','loadS','loadT'].forEach(k=>{if(k in obj)obj[k]=obj[k]===''?null:num(obj[k])});
 if(type==='ups'){obj.loadUnit=obj.loadUnit||obj.capacityUnit||'kVA';obj.sourceSlot=v.sourceSlot==='B'?'B':'A';obj.unit=obj.capacityUnit||'kVA';obj.capacityUnit=obj.unit;data.ups=upsert(data.ups,obj)}
 if(type==='rectifier'){obj.loadUnit=obj.loadUnit||obj.capacityUnit||'A';delete obj.sourceSlot;obj.unit=obj.capacityUnit||'A';obj.capacityUnit=obj.unit;data.rectifiers=upsert(data.rectifiers,obj)}
 if(type==='ipdu'){obj.loadUnit=obj.loadUnit||obj.capacityUnit||'kVA';obj.system='AC';obj.sourceSlot=v.sourceSlot==='B'?'B':'A';obj.capacityUnit=obj.capacityUnit||'kVA';data.ipdus=upsert(data.ipdus,obj)}
 if(type==='dcpdu'){
  obj.loadUnit=obj.loadUnit||obj.capacityUnit||'A';
  obj.system='DC';
  obj.sourceSlot=v.sourceSlot==='B'?'B':'A';
  obj.parentId=v.parentId||'';
  if(!obj.parentId)return alert('Pilih Rectifier.');
  // Simpan relasi pada slot yang dipilih; parentId tetap dipakai sebagai induk utama.
  obj.sourceAId=obj.sourceSlot==='A'?obj.parentId:'';
  obj.sourceBId=obj.sourceSlot==='B'?obj.parentId:'';
  obj.capacityUnit=obj.capacityUnit||'A';
  data.dcpdus=upsert(data.dcpdus,obj);
 }
 if(type==='mcb'){
  const parentName=String(v.parentPduName||'').trim();
  let parentMatch=pduArr(v.system).find(p=>p.id===parentName||String(p.name||'').trim().toLowerCase()===parentName.toLowerCase());
  obj.parentId=parentMatch?.id||'';
  if(parentName&&!parentMatch){
   const parentSource=byId(srcArr(v.system),selectedSource);
   parentMatch={id:uid(),name:parentName,parentId:parentSource?.id||'',system:v.system,sourceSlot:parentSource?.sourceSlot||'A',voltage:v.system==='AC'?'400':'',capacity:null,capacityUnit:v.system==='AC'?'kVA':'A',location:parentSource?.location||''};
   pduArr(v.system).push(parentMatch);
   obj.parentId=parentMatch.id;
   logActivity('ADD',v.system==='AC'?'IPDU':'DCPDU',parentName,null,parentMatch);
  }
  if(parentMatch){obj.parentId=parentMatch.id;selectedPdu=parentMatch.id;selectedSource=parentMatch.parentId||selectedSource;}
  obj.parentPduName=parentName;
  obj.system=v.system;obj.number=v.number;obj.capacity=num(v.capacity);obj.capacityUnit=v.capacityUnit||'A';
  obj.rackName=(v.rackName||'').trim();obj.location=(v.location||'').trim();obj.deviceName=(v.deviceName||'').trim();obj.containment=(v.containment||'').trim();
  if(obj.system==='AC'&&obj.type==='1P'){obj.phase=v.phase;obj.load=num(v.load);obj.loadR=obj.loadS=obj.loadT=0}
  else if(obj.system==='AC'){obj.phase='';obj.loadR=num(v.loadR);obj.loadS=num(v.loadS);obj.loadT=num(v.loadT);obj.load=obj.loadR+obj.loadS+obj.loadT}
  else{obj.phase='';obj.type='DC';obj.load=num(v.load)}
  obj.sourceSlot=v.sourceSlot==='B'?'B':'A';

  const linked=deviceForMcb(old);
  if(!obj.rackName){
   // Tanpa Rack: MCB tetap berada di PDU, tetapi tidak membuat relasi Rack/Service.
   if(linked){
    linked.sourceAIds=Array.isArray(linked.sourceAIds)?linked.sourceAIds.filter(x=>x!==obj.id):[linked.sourceA].filter(x=>x&&x!==obj.id);
    linked.sourceBIds=Array.isArray(linked.sourceBIds)?linked.sourceBIds.filter(x=>x!==obj.id):[linked.sourceB].filter(x=>x&&x!==obj.id);
    linked.sourceA=linked.sourceAIds[0]||'';linked.sourceB=linked.sourceBIds[0]||'';
    const stillUsed=data.mcbs.some(m=>m.id!==obj.id&&(m.deviceId===linked.id||linked.sourceA===m.id||linked.sourceB===m.id||(linked.sourceAIds||[]).includes(m.id)||(linked.sourceBIds||[]).includes(m.id)));
    if(!stillUsed)data.devices=data.devices.filter(d=>d.id!==linked.id);
   }
   obj.rackId='';obj.deviceId='';
  }else{
   const rackFloor=obj.location||byId(pduArr(obj.system),obj.parentId)?.location||byId(srcArr(obj.system),byId(pduArr(obj.system),obj.parentId)?.parentId)?.location||'';
   let rack=data.racks.find(r=>r.name.trim().toLowerCase()===obj.rackName.toLowerCase()&&String(r.location||'').trim().toLowerCase()===rackFloor.trim().toLowerCase());
   if(!rack){rack={id:uid(),name:obj.rackName,location:rackFloor,containment:obj.containment,coordinate:''};data.racks.push(rack)}
   else{rack.containment=obj.containment;if(rackFloor)rack.location=rackFloor;}
   obj.location=rackFloor;
   obj.rackId=rack.id;
   if(!obj.deviceName){
    if(linked){
     linked.sourceAIds=Array.isArray(linked.sourceAIds)?linked.sourceAIds.filter(x=>x!==obj.id):[linked.sourceA].filter(x=>x&&x!==obj.id);
     linked.sourceBIds=Array.isArray(linked.sourceBIds)?linked.sourceBIds.filter(x=>x!==obj.id):[linked.sourceB].filter(x=>x&&x!==obj.id);
     linked.sourceA=linked.sourceAIds[0]||'';linked.sourceB=linked.sourceBIds[0]||'';
     const stillUsed=data.mcbs.some(m=>m.id!==obj.id&&(m.deviceId===linked.id||linked.sourceA===m.id||linked.sourceB===m.id||(linked.sourceAIds||[]).includes(m.id)||(linked.sourceBIds||[]).includes(m.id)));
     if(!stillUsed)data.devices=data.devices.filter(d=>d.id!==linked.id);
    }
    obj.deviceId='';obj.deviceName='';
   }else{
    const hasOtherFeed=d=>!!d&&data.mcbs.some(m=>m.id!==obj.id&&(m.deviceId===d.id||d.sourceA===m.id||d.sourceB===m.id||(d.sourceAIds||[]).includes(m.id)||(d.sourceBIds||[]).includes(m.id)));
    const linkedRack=linked&&(linked.rackId||old.rackId);
    const targetChanged=!!linked&&((linkedRack&&linkedRack!==rack.id)||String(linked.name||'').trim().toLowerCase()!==obj.deviceName.toLowerCase());
    let device=linked;
    if(linked&&hasOtherFeed(linked)&&targetChanged){
     linked.sourceAIds=Array.isArray(linked.sourceAIds)?linked.sourceAIds.filter(x=>x!==obj.id):[linked.sourceA].filter(x=>x&&x!==obj.id);
     linked.sourceBIds=Array.isArray(linked.sourceBIds)?linked.sourceBIds.filter(x=>x!==obj.id):[linked.sourceB].filter(x=>x&&x!==obj.id);
     linked.sourceA=linked.sourceAIds[0]||'';linked.sourceB=linked.sourceBIds[0]||'';
     device={id:uid(),name:obj.deviceName,rackId:rack.id,sourceA:'',sourceB:'',sourceAIds:[],sourceBIds:[],position:linked.position||'',notes:linked.notes||''};
     data.devices.push(device);
    }else if(!device){
     device=data.devices.find(d=>d.rackId===rack.id&&d.name.trim().toLowerCase()===obj.deviceName.toLowerCase()&&!hasOtherFeed(d));
     if(!device){device={id:uid(),name:obj.deviceName,rackId:rack.id,sourceA:'',sourceB:'',sourceAIds:[],sourceBIds:[],position:'',notes:''};data.devices.push(device)}
    }
    device.name=obj.deviceName;device.rackId=rack.id;
    device.sourceAIds=Array.isArray(device.sourceAIds)?device.sourceAIds.filter(Boolean):[device.sourceA].filter(Boolean);
    device.sourceBIds=Array.isArray(device.sourceBIds)?device.sourceBIds.filter(Boolean):[device.sourceB].filter(Boolean);
    device.sourceAIds=device.sourceAIds.filter(x=>x!==obj.id);device.sourceBIds=device.sourceBIds.filter(x=>x!==obj.id);
    (obj.sourceSlot==='B'?device.sourceBIds:device.sourceAIds).push(obj.id);
    device.sourceAIds=[...new Set(device.sourceAIds)];device.sourceBIds=[...new Set(device.sourceBIds)];
    device.sourceA=device.sourceAIds[0]||'';device.sourceB=device.sourceBIds[0]||'';obj.deviceId=device.id;
   }
  }
  data.mcbs=upsert(data.mcbs,obj);
 }
 if(type==='rack'){obj.coordinate=String(v.coordinate||obj.coordinate||'').trim();obj.name=id?(v.name||obj.name):('RACK '+obj.coordinate);obj.containment=String(v.containment||'').trim();obj.location=String(v.location||'').trim();if(!obj.coordinate||!obj.containment||!obj.location)return alert('Koordinat, Containment, dan Lantai wajib diisi.');data.racks=upsert(data.racks,obj);}
 if(type==='device'){obj.sourceA=obj.sourceA||'';obj.sourceB=obj.sourceB||'';data.devices=upsert(data.devices,obj)}
 const category=({ups:'UPS',rectifier:'RECTIFIER',ipdu:'IPDU',dcpdu:'DCPDU',mcb:'MCB',rack:'RACK',device:'DEVICE'})[type]||type.toUpperCase();
 const label=type==='mcb'?(obj.number||obj.name):obj.name||obj.number||obj.id;
 logActivity(id?'EDIT':'ADD',category,label, id?old:null,obj);
 save();closeModal();render();
}
function upsert(arr,obj){let i=arr.findIndex(x=>x.id===obj.id);if(i<0)arr.push(obj);else arr[i]=obj;return arr}
function removeItem(type,id){
 const root={ups:'ups',rectifier:'rectifiers',ipdu:'ipdus',dcpdu:'dcpdus',mcb:'mcbs',rack:'racks',device:'devices'}[type];
 const arr=data[root]||[],target=byId(arr,id);if(!target)return;
 let mcbIds=new Set(),doomedIds=new Set([id]),doomedDevices=new Set(),doomedRacks=new Set(),doomedPdus=new Set();
 if(type==='ups'||type==='rectifier'){
  const pduKey=type==='ups'?'ipdus':'dcpdus';
  (data[pduKey]||[]).filter(p=>p.parentId===id).forEach(p=>{doomedIds.add(p.id);doomedPdus.add(p.id);data.mcbs.filter(m=>m.parentId===p.id).forEach(m=>mcbIds.add(m.id));});
 }
 if(type==='ipdu'||type==='dcpdu')data.mcbs.filter(m=>m.parentId===id).forEach(m=>mcbIds.add(m.id));
 if(type==='mcb')mcbIds.add(id);
 if(type==='rack'){
  doomedRacks.add(id);data.devices.filter(d=>d.rackId===id).forEach(d=>doomedDevices.add(d.id));
  data.mcbs.filter(m=>rackIdForMcb(m)===id).forEach(m=>mcbIds.add(m.id));
 }
 if(type==='device')doomedDevices.add(id);
 // Tentukan dampak MCB dan rack sebelum meminta konfirmasi.
 const removedMcbs=data.mcbs.filter(m=>mcbIds.has(m.id));
 removedMcbs.forEach(m=>{const linkedDevice=deviceForMcb(m);const rackId=rackIdForMcb(m);if(rackId)doomedRacks.add(rackId);if(linkedDevice)doomedDevices.add(linkedDevice.id);if(m.deviceId)doomedDevices.add(m.deviceId);});
 const remainingMcbs=data.mcbs.filter(m=>!mcbIds.has(m.id));
 const racksToDelete=[...doomedRacks].filter(rid=>type==='rack'||!remainingMcbs.some(m=>rackIdForMcb(m)===rid));
 // Saat UPS/rectifier dihapus, audit SEMUA Rack. Bersihkan Rack yatim yang
 // sudah tidak memiliki MCB/suplai tersisa, termasuk Rack legacy yang relasi
 // rackId-nya tidak tercatat langsung pada MCB yang baru saja dihapus.
 if(type==='ups'||type==='rectifier'){
  (data.racks||[]).forEach(r=>{
   const hasRemainingFeed=remainingMcbs.some(m=>{
    if(rackIdForMcb(m)!==r.id)return false;
    const pdu=byId([...(data.ipdus||[]),...(data.dcpdus||[])],m.parentId);
    return !!(pdu&&(byId(data.ups,pdu.parentId)||byId(data.rectifiers,pdu.parentId)));
   });
   if(!hasRemainingFeed&&!racksToDelete.includes(r.id))racksToDelete.push(r.id);
   if(!hasRemainingFeed)doomedRacks.add(r.id);
  });
 }
 racksToDelete.forEach(rid=>{data.devices.filter(d=>d.rackId===rid).forEach(d=>doomedDevices.add(d.id));});
 // Perangkat yang masih memiliki MCB lain tetap dipertahankan.
 const finalDeviceDelete=new Set();
 doomedDevices.forEach(did=>{
  const d=byId(data.devices,did);if(!d)return;
  if(type==='rack'||racksToDelete.includes(d.rackId)){finalDeviceDelete.add(did);return;}
  const otherFeeds=remainingMcbs.some(m=>m.deviceId===did||(d.sourceAIds||[]).includes(m.id)||(d.sourceBIds||[]).includes(m.id)||d.sourceA===m.id||d.sourceB===m.id);
  if(!otherFeeds)finalDeviceDelete.add(did);
 });
 const affectedRackNames=racksToDelete.map(rid=>byId(data.racks,rid)?.name).filter(Boolean);
 const affectedDeviceNames=[...finalDeviceDelete].map(did=>byId(data.devices,did)?.name).filter(Boolean);
 const label=target.name||target.number||id;
 const detail=`Hapus ${type.toUpperCase()} ${label}?\n\nMCB terdampak: ${removedMcbs.length}\nRack yang akan dihapus: ${affectedRackNames.join(', ')||'Tidak ada'}\nPerangkat yang ikut dihapus: ${affectedDeviceNames.length}${affectedDeviceNames.length?'\n- '+affectedDeviceNames.join('\n- '):''}\n\nData yang terhapus tidak dapat dikembalikan kecuali dari Backup.`;
 if(!confirm(detail))return;
 const before={item:JSON.parse(JSON.stringify(target)),mcbs:JSON.parse(JSON.stringify(removedMcbs)),racks:[...doomedRacks].map(rid=>byId(data.racks,rid)).filter(Boolean).map(x=>JSON.parse(JSON.stringify(x))),devices:[...finalDeviceDelete].map(did=>byId(data.devices,did)).filter(Boolean).map(x=>JSON.parse(JSON.stringify(x)))};
 // Putuskan referensi MCB yang dihapus dari semua perangkat (Source A/B terpisah).
 data.devices.forEach(d=>{
  d.sourceAIds=(Array.isArray(d.sourceAIds)?d.sourceAIds:[d.sourceA].filter(Boolean)).filter(x=>!mcbIds.has(x));
  d.sourceBIds=(Array.isArray(d.sourceBIds)?d.sourceBIds:[d.sourceB].filter(Boolean)).filter(x=>!mcbIds.has(x));
  if(mcbIds.has(d.sourceA))d.sourceA='';if(mcbIds.has(d.sourceB))d.sourceB='';
  d.sourceA=d.sourceAIds[0]||d.sourceA||'';d.sourceB=d.sourceBIds[0]||d.sourceB||'';
 });
 data.mcbs=data.mcbs.filter(m=>!mcbIds.has(m.id));
 data.devices=data.devices.filter(d=>!finalDeviceDelete.has(d.id));
 // Hapus Rack hanya jika tidak tersisa MCB yang menyuplai Rack tersebut.
 racksToDelete.forEach(rid=>{data.racks=data.racks.filter(r=>r.id!==rid)});
 if(type==='ups'){data.ups=data.ups.filter(x=>x.id!==id);data.ipdus=data.ipdus.filter(x=>!doomedPdus.has(x.id));}
 else if(type==='rectifier'){data.rectifiers=data.rectifiers.filter(x=>x.id!==id);data.dcpdus=data.dcpdus.filter(x=>!doomedPdus.has(x.id));}
 else if(type==='ipdu')data.ipdus=data.ipdus.filter(x=>x.id!==id);
 else if(type==='dcpdu')data.dcpdus=data.dcpdus.filter(x=>x.id!==id);
 else if(type==='rack')data.racks=data.racks.filter(x=>x.id!==id);
 else if(type==='device'){
  data.devices=data.devices.filter(x=>x.id!==id);
  data.mcbs.forEach(m=>{if(m.deviceId===id){m.deviceId='';m.deviceName='';}});
 }
 // Hapus koneksi Electrical Distribution yang menunjuk ke item yang benar-benar dihapus.
 const allDeleted=new Set([...doomedIds,...mcbIds,...finalDeviceDelete,...racksToDelete]);
 data.distributionLinks=(data.distributionLinks||[]).filter(l=>!allDeleted.has(l.inventoryId));
 logActivity('DELETE',type.toUpperCase(),label,before,{deletedMcbs:removedMcbs.map(m=>m.number),deletedRacks:racksToDelete.map(rid=>before.racks.find(r=>r.id===rid)?.name||byId(before.racks,rid)?.name).filter(Boolean),deletedDevices:affectedDeviceNames});
 save();render();
}
function resetSample(){if(confirm('Kembalikan seluruh data ke contoh Excel awal? Data lokal saat ini akan diganti.')){data=seed();data.activityLogs=data.activityLogs||[];logActivity('RESET','SYSTEM','Kembalikan contoh awal');save();render()}}
function exportData(){let blob=new Blob([JSON.stringify({app:"DC Inventorie's Facility",version:1,exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='TTC_BSD_Inventory_Backup.json';a.click();logActivity('EXPORT','BACKUP JSON','TTC_BSD_Inventory_Backup.json');save();URL.revokeObjectURL(a.href)}
function importData(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result),d=x.data||x;if(!d.ups||!d.mcbs)throw Error('Format data tidak sesuai');data=d;data.activityLogs=data.activityLogs||[];logActivity('IMPORT','BACKUP JSON',f.name);save();render();alert('Data berhasil diimpor')}catch(err){alert('Gagal import: '+err.message)}};r.readAsText(f);e.target.value=''}

function logActivity(action,category,object,before=null,after=null){
 if(!Array.isArray(data.activityLogs))data.activityLogs=[];
 const entry={id:uid(),timestamp:new Date().toISOString(),user:window.ttcCurrentUser||'Local User',action,category,object:String(object||'—'),before:before==null?null:JSON.parse(JSON.stringify(before)),after:after==null?null:JSON.parse(JSON.stringify(after))};
 data.activityLogs.unshift(entry);
 if(data.activityLogs.length>5000)data.activityLogs.length=5000;
 return entry;
}
// Dipakai modul Firebase untuk mencatat autentikasi tanpa menunggu listener inventori.
window.ttcCreateAuthLog=(action,email)=>{
 window.ttcCurrentUser=email||window.ttcCurrentUser||'Unknown User';
 const entry=logActivity(action,'SYSTEM',email||'Pengguna');
 localStorage.setItem(KEY,JSON.stringify(data));
 if(page==='activity')render();
 return entry;
};
function linkedLabelForLog(link){
 if(!link)return 'Inventori';
 const arr=({ups:data.ups,rectifier:data.rectifiers,ipdu:data.ipdus,dcpdu:data.dcpdus,mcb:data.mcbs,rack:data.racks,device:data.devices})[link.inventoryType]||[];
 const x=byId(arr,link.inventoryId);return x?.name||x?.number||link.inventoryId;
}
function renderActivity(root){
 setCrumb([{label:'Overview',fn:"setPage('home')"},{label:'Activity Log'}]);
 const logs=data.activityLogs||[];
 root.innerHTML=`<div class="sectionbar"><div><div class="eyebrow">AUDIT TRAIL</div><h2>Activity Log</h2><p>Riwayat perubahan inventory, jalur listrik, panel, import, dan export.</p></div><div class="toolbar"><button class="ghost small" onclick="exportActivityLog()">⇩ Export Log</button></div></div>
 <div class="toolbar" style="margin-bottom:12px"><input id="logSearch" placeholder="Cari user, Rack, perangkat..." oninput="filterActivity()"><select id="logCategory" onchange="filterActivity()"><option value="">Semua kategori</option>${['UPS','RECTIFIER','IPDU','DCPDU','MCB','RACK','DEVICE','PANEL','ELECTRICAL LINK','BACKUP JSON','INVENTORY EXCEL','ACTIVITY LOG','SYSTEM'].map(x=>`<option>${x}</option>`).join('')}</select><select id="logAction" onchange="filterActivity()"><option value="">Semua aktivitas</option>${['LOGIN','LOGOUT','ADD','EDIT','DELETE','CONNECT','DISCONNECT','IMPORT','EXPORT','RESET'].map(x=>`<option>${x}</option>`).join('')}</select><input id="logFrom" type="date" onchange="filterActivity()"><input id="logTo" type="date" onchange="filterActivity()"></div>
 <div class="stats">${stat('TOTAL AKTIVITAS',logs.length)}${stat('HARI INI',logs.filter(x=>x.timestamp.slice(0,10)===new Date().toISOString().slice(0,10)).length)}${stat('USER TERCATAT',new Set(logs.map(x=>x.user)).size)}${stat('BATAS RIWAYAT','5.000')}</div>
 <div id="activityRows" class="activity-scroll"><div class="activity-table-x">${activityRows(logs)}</div></div>
 <div class="notice">Riwayat aktivitas disimpan pada database bersama dan disinkronkan antarperangkat saat Firestore tersedia. Jika koneksi database sedang dibatasi, aktivitas tetap disimpan sementara di perangkat ini.</div>`;
}
function activityRows(rows){
 if(!rows.length)return '<div class="empty">Belum ada aktivitas yang tercatat.</div>';
 return `<table class="tbl" style="min-width:900px"><thead><tr><th>Waktu</th><th>User</th><th>Aktivitas</th><th>Kategori</th><th>Objek</th><th>Detail</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${clean(new Date(x.timestamp).toLocaleString('id-ID'))}</td><td>${clean(x.user)}</td><td><span class="pill">${clean(x.action)}</span></td><td>${clean(x.category)}</td><td>${clean(x.object)}</td><td><button class="small ghost" onclick="showActivityDetail('${x.id}')">Lihat perubahan</button></td></tr>`).join('')}</tbody></table>`;
}
function filterActivity(){
 const q=(document.getElementById('logSearch')?.value||'').toLowerCase(),cat=document.getElementById('logCategory')?.value||'',act=document.getElementById('logAction')?.value||'',from=document.getElementById('logFrom')?.value||'',to=document.getElementById('logTo')?.value||'';
 const rows=(data.activityLogs||[]).filter(x=>(!q||[x.user,x.object,x.category,x.action].join(' ').toLowerCase().includes(q))&&(!cat||x.category===cat)&&(!act||x.action===act)&&(!from||x.timestamp.slice(0,10)>=from)&&(!to||x.timestamp.slice(0,10)<=to));
 document.getElementById('activityRows').innerHTML='<div class="activity-table-x">'+activityRows(rows)+'</div>';
 document.getElementById('activityRows').scrollTop=0;
}
function showActivityDetail(id){
 const x=(data.activityLogs||[]).find(a=>a.id===id);if(!x)return;
 const pretty=v=>v==null?'—':clean(JSON.stringify(v,null,2));
 document.getElementById('modalBody').innerHTML=`<h2>Detail Activity</h2><div class="sub">${clean(new Date(x.timestamp).toLocaleString('id-ID'))} · ${clean(x.user)} · ${clean(x.action)} ${clean(x.category)}</div><p><b>Objek:</b> ${clean(x.object)}</p><div class="sourcecols"><div class="sourcebox a"><h3>Data Sebelumnya</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px">${pretty(x.before)}</pre></div><div class="sourcebox b"><h3>Data Terbaru</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px">${pretty(x.after)}</pre></div></div><div class="modalfoot"><button class="primary" onclick="closeModal()">Tutup</button></div>`;
 document.getElementById('modal').classList.add('show');
}
function exportActivityLog(){
 const rows=(data.activityLogs||[]).map(x=>({Waktu:x.timestamp,User:x.user,Aktivitas:x.action,Kategori:x.category,Objek:x.object,'Data Sebelumnya':JSON.stringify(x.before??''),'Data Terbaru':JSON.stringify(x.after??'')}));
 if(window.XLSX){const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Activity Log');XLSX.writeFile(wb,'TTC_BSD_Activity_Log.xlsx');}
 else{const blob=new Blob([['Waktu,User,Aktivitas,Kategori,Objek,Data Sebelumnya,Data Terbaru',...rows.map(r=>Object.values(r).map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(','))].join('\\n')],{type:'text/csv;charset=utf-8'});downloadBlob(blob,'TTC_BSD_Activity_Log.csv');}
 logActivity('EXPORT','ACTIVITY LOG','TTC_BSD_Activity_Log');save();
}
function downloadBlob(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
function openDownloadDialog(){
 const choices=[
  ['inventory','Data Inventory','Ringkasan Rack, Rack Tanpa Service, dan Master Inventori'],
  ['ac','AC Power','UPS, IPDU, dan MCB sistem AC'],
  ['dc','DC Power','Rectifier, DCPDU, dan MCB sistem DC'],
  ['activity','Log Activity','Riwayat tambah, edit, hapus, koneksi, import, dan export'],
  ['distribution','Electrical Distribution','Daftar panel distribusi dan hubungan induknya'],
  ['backup','Backup Data (JSON)','Salinan lengkap data aplikasi untuk dipulihkan nanti']
 ];
 document.getElementById('modalBody').innerHTML=`<h2>Pilih Data yang Ingin Di-download</h2><p class="sub">Pilih satu atau beberapa jenis data. Data yang dipilih akan dibuat dalam satu file Excel, kecuali Backup Data yang diunduh sebagai JSON.</p><div class="dist-pdf-tools"><button class="small ghost" onclick="document.querySelectorAll('.download-choice').forEach(x=>x.checked=true)">Pilih semua</button><button class="small ghost" onclick="document.querySelectorAll('.download-choice').forEach(x=>x.checked=false)">Kosongkan</button></div><div class="dist-pdf-options">${choices.map(([v,t,d])=>`<label class="dist-pdf-option"><input class="download-choice" type="checkbox" value="${v}" ${v==='inventory'?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div><div class="modalfoot"><button class="ghost" onclick="closeModal()">Batal</button><button class="primary" onclick="runSelectedDownload()">Download Pilihan</button></div>`;
 document.getElementById('modal').classList.add('show');
}
function runSelectedDownload(){
 const selected=[...document.querySelectorAll('.download-choice:checked')].map(x=>x.value);
 if(!selected.length){alert('Pilih minimal satu jenis data untuk di-download.');return;}
 closeModal();
 if(selected.includes('backup'))exportData();
 const excel=selected.filter(x=>x!=='backup');
 if(excel.length)exportExcel(excel);
}
function exportExcel(selection){
 selection=Array.isArray(selection)&&selection.length?selection:['inventory','ac','dc','activity','distribution'];
 const includeInventory=selection.includes('inventory'),includeAC=selection.includes('ac'),includeDC=selection.includes('dc'),includeActivity=selection.includes('activity'),includeDistribution=selection.includes('distribution');
 const allMcbs=data.mcbs||[],groups=new Map();
 // Identitas Rack tetap dipertahankan, tetapi setiap lantai dari IPDU/DCPDU menjadi grup terpisah.
 // Prioritas lokasi: IPDU/DCPDU -> UPS/Rectifier induk -> lokasi Rack.
 const mcbFloor=m=>{
  const p=byId(data.ipdus,m.parentId)||byId(data.dcpdus,m.parentId);
  const u=p&&(byId(data.ups,p.parentId)||byId(data.rectifiers,p.parentId));
  return String(p?.location||u?.location||byId(data.racks,rackIdForMcb(m))?.location||'Lokasi belum diisi').trim();
 };
 allMcbs.forEach(m=>{
  const linkedDevice=deviceForMcb(m),rack=byId(data.racks,rackIdForMcb(m));if(!rack)return;
  const floor=mcbFloor(m);
  const rackIdentity=String(rack.id||[rack.name,rack.containment,rack.coordinate].join('|'));
  const key=rackIdentity+'|FLOOR|'+floor.toLocaleLowerCase('id-ID');
  if(!groups.has(key))groups.set(key,{rack,floor,A:[],B:[],devices:new Set(),hasService:false});
  const g=groups.get(key);(m.sourceSlot==='B'?g.B:g.A).push(m);
  const d=linkedDevice||byId(data.devices,m.deviceId);if(d?.name){g.devices.add(d.name);g.hasService=true;}
 });
 const unique=arr=>[...new Map(arr.map(x=>[x.id,x])).values()];
 const aggregate=items=>{
  items=unique(items);const ups=[],pdus=[],mcbs=[],capsByUnit={};let load=0;
  items.forEach(m=>{
   const p=byId(data.ipdus,m.parentId)||byId(data.dcpdus,m.parentId),u=p&&(byId(data.ups,p.parentId)||byId(data.rectifiers,p.parentId));
   if(u?.name&&!ups.includes(u.name))ups.push(u.name);if(p?.name&&!pdus.includes(p.name))pdus.push(p.name);
   if(m.number&&!mcbs.includes(m.number))mcbs.push(m.number);
   const unit=m.capacityUnit||'A';capsByUnit[unit]=(capsByUnit[unit]||0)+num(m.capacity);
   load+=m.type==='3P'?num(m.loadR)+num(m.loadS)+num(m.loadT):num(m.load);
  });
  const unitKeys=Object.keys(capsByUnit).filter(k=>capsByUnit[k]!==0).sort();
  const cap=unitKeys.length===0?'':unitKeys.length===1?`${fmt(capsByUnit[unitKeys[0]],2)} ${unitKeys[0]}`:unitKeys.map(k=>`${fmt(capsByUnit[k],2)} ${k}`).join(' + ');
  // Occupancy hanya dihitung untuk kapasitas A; A dan kVA tidak pernah dijumlahkan/dikonversi di sini.
  const occ=unitKeys.length===1&&unitKeys[0]==='A'&&capsByUnit.A>0?load/capsByUnit.A*100:'';
  return {ups:naturalSort(ups).join('/'),pdus:naturalSort(pdus).join('/'),mcbs:naturalSort(mcbs).join('/'),cap,load:load||'',occ};
 };
 const out=[...groups.values()].filter(g=>g.hasService).map(g=>{const a=aggregate(g.A),b=aggregate(g.B),r=g.rack;return {
  'LVMDP':'','TOB':'','Location':g.floor||r.location||'','Containment':r.containment||'','Koordinat Rack':r.coordinate||r.name||'',
  'UPS A':a.ups,'IPDU A':a.pdus,'MCB NUMB A':a.mcbs,'KAP MCB A':a.cap,'Load A':a.load,
  'UPS B':b.ups,'IPDU B':b.pdus,'MCB NUMB B':b.mcbs,'KAP MCB B':b.cap,'Load B':b.load,
  'Occ Power A (%)':a.occ,'OCC Power B (%)':b.occ,'Service Perangkat':naturalSort([...g.devices]).join(' / ')
 };}).sort((a,b)=>naturalCompare(a.Location,b.Location)||naturalCompare(a.Containment,b.Containment)||naturalCompare(a['Koordinat Rack'],b['Koordinat Rack']));
 // Header dan urutan kolom mengikuti template Excel asli.
 const headers=['LVMDP','TOB','Location','Containment','Koordinat Rack','UPS A','IPDU A','MCB NUMB','KAP MCB','Load A','UPS B','IPDU B','MCB NUMB','KAP MCB','Load B','Occ Power A (%)','OCC Power B (%)','Service Perangkat'];
 if(window.XLSX){
  const wb=XLSX.utils.book_new();
  const ws=XLSX.utils.aoa_to_sheet([headers,...out.map(r=>[r.LVMDP,r.TOB,r.Location,r.Containment,r['Koordinat Rack'],r['UPS A'],r['IPDU A'],r['MCB NUMB A'],r['KAP MCB A'],r['Load A'],r['UPS B'],r['IPDU B'],r['MCB NUMB B'],r['KAP MCB B'],r['Load B'],r['Occ Power A (%)'],r['OCC Power B (%)'],r['Service Perangkat']])]);
  ws['!cols']=headers.map(h=>({wch:Math.max(14,h.length+3)}));if(includeInventory)XLSX.utils.book_append_sheet(wb,ws,'Ringkasan Rack');
  // Rack tanpa Service: mencakup Rack ber-MCB tanpa perangkat dan Rack kosong tanpa MCB.
  const noServiceRows=[];const knownNoService=new Set();
  [...groups.values()].filter(g=>!g.hasService).forEach(g=>{const r=g.rack;knownNoService.add(r.id);noServiceRows.push({Lokasi:g.floor||r.location||'',Containment:r.containment||'',Koordinat:r.coordinate||r.name||'', 'Nama Rack':r.name||'', 'Jumlah MCB':unique([...g.A,...g.B]).length, 'Nomor MCB':naturalSort(unique([...g.A,...g.B]),x=>x.number).map(x=>x.number).join(' / '), 'Service':'Belum ada'});});
  (data.racks||[]).filter(r=>!knownNoService.has(r.id)&&!(data.devices||[]).some(d=>d.rackId===r.id)).forEach(r=>noServiceRows.push({Lokasi:r.location||'',Containment:r.containment||'',Koordinat:r.coordinate||r.name||'', 'Nama Rack':r.name||'', 'Jumlah MCB':0, 'Nomor MCB':'', 'Service':'Belum ada — Rack kosong / belum mendapat suplai'}));
  noServiceRows.sort((a,b)=>naturalCompare(a.Lokasi,b.Lokasi)||naturalCompare(a.Containment,b.Containment)||naturalCompare(a.Koordinat,b.Koordinat));
  if(includeInventory)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(noServiceRows),'Rack Tanpa Service');
  // Master Inventori mencakup seluruh perangkat, termasuk yang belum terhubung.
  const master=[];
  (data.ups||[]).forEach(x=>master.push({Kategori:'UPS',Nama:x.name||'',Induk:'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||x.unit||'kVA',Tegangan:x.voltage||'',Lokasi:x.location||'',Rack:'',Containment:'',Source:'',Nomor:'',Phase:'',Load:'',Catatan:''}));
  (data.rectifiers||[]).forEach(x=>master.push({Kategori:'Rectifier',Nama:x.name||'',Induk:'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||x.unit||'A',Tegangan:x.voltage||'',Lokasi:x.location||'',Rack:'',Containment:'',Source:'',Nomor:'',Phase:'',Load:'',Catatan:''}));
  (data.ipdus||[]).forEach(x=>master.push({Kategori:'IPDU',Nama:x.name||'',Induk:byId(data.ups,x.parentId)?.name||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||'kVA',Tegangan:x.voltage||'',Lokasi:x.location||byId(data.ups,x.parentId)?.location||'',Rack:'',Containment:'',Source:'',Nomor:'',Phase:'',Load:'',Catatan:''}));
  (data.dcpdus||[]).forEach(x=>master.push({Kategori:'DCPDU',Nama:x.name||'',Induk:byId(data.rectifiers,x.parentId)?.name||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||'A',Tegangan:x.voltage||'',Lokasi:x.location||byId(data.rectifiers,x.parentId)?.location||'',Rack:'',Containment:'',Source:'',Nomor:'',Phase:'',Load:'',Catatan:''}));
  allMcbs.forEach(x=>{const p=byId(data.ipdus,x.parentId)||byId(data.dcpdus,x.parentId),u=p&&(byId(data.ups,p.parentId)||byId(data.rectifiers,p.parentId)),d=deviceForMcb(x),r=byId(data.racks,rackIdForMcb(x));master.push({Kategori:'MCB',Nama:x.number||'',Induk:p?.name||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||'A',Tegangan:'',Lokasi:r?.location||'',Rack:r?.name||x.rackName||'',Containment:r?.containment||x.containment||'',Source:x.sourceSlot==='B'?'B':'A',Nomor:x.number||'',Phase:x.type==='3P'?'3P':(x.phase||''),Load:x.type==='3P'?num(x.loadR)+num(x.loadS)+num(x.loadT):num(x.load),Catatan:[u?.name,d?.name||x.deviceName].filter(Boolean).join(' / ')});});
  (data.racks||[]).forEach(x=>master.push({Kategori:'Rack',Nama:x.name||'',Induk:'',Kapasitas:'',Satuan:'',Tegangan:'',Lokasi:x.location||'',Rack:x.name||'',Containment:x.containment||'',Source:'',Nomor:'',Phase:'',Load:'',Catatan:x.coordinate||''}));
  (data.devices||[]).forEach(x=>master.push({Kategori:'Perangkat / Service',Nama:x.name||'',Induk:'',Kapasitas:'',Satuan:'',Tegangan:'',Lokasi:byId(data.racks,x.rackId)?.location||'',Rack:byId(data.racks,x.rackId)?.name||'',Containment:byId(data.racks,x.rackId)?.containment||'',Source:`A: ${(x.sourceAIds||[]).length||!!x.sourceA?'terhubung':'—'}; B: ${(x.sourceBIds||[]).length||!!x.sourceB?'terhubung':'—'}`,Nomor:'',Phase:'',Load:'',Catatan:x.notes||''}));
  (data.distributionPanels||[]).forEach(x=>master.push({Kategori:'Panel Distribusi',Nama:x.name||'',Induk:byId(data.distributionPanels,x.parentId)?.name||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||'',Tegangan:'',Lokasi:x.location||'',Rack:'',Containment:'',Source:'',Nomor:'',Phase:'',Load:'',Catatan:x.notes||''}));
  master.sort((a,b)=>naturalCompare(a.Kategori,b.Kategori)||naturalCompare(a.Nama,b.Nama));
  if(includeInventory)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(master),'Master Inventori');
  const log=(data.activityLogs||[]).map(x=>({Waktu:x.timestamp,User:x.user,Aktivitas:x.action,Kategori:x.category,Objek:x.object,'Data Sebelumnya':JSON.stringify(x.before??''),'Data Terbaru':JSON.stringify(x.after??'')}));
  if(includeActivity)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(log),'Activity Log');
  const powerRows=(system)=>{
   const rows=[];
   const parents=system==='AC'?(data.ups||[]):(data.rectifiers||[]);
   parents.forEach(x=>rows.push({Kategori:system==='AC'?'UPS':'Rectifier',Nama:x.name||'',Induk:'',Lokasi:x.location||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||x.unit||'',Source:'',Nomor:'',Load:'',Rack:'',Containment:''}));
   (system==='AC'?(data.ipdus||[]):(data.dcpdus||[])).forEach(x=>rows.push({Kategori:system==='AC'?'IPDU':'DCPDU',Nama:x.name||'',Induk:byId(parents,x.parentId)?.name||'',Lokasi:x.location||byId(parents,x.parentId)?.location||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||'',Source:'',Nomor:'',Load:'',Rack:'',Containment:''}));
   (data.mcbs||[]).filter(x=>(x.system||'AC')===system).forEach(x=>{const r=byId(data.racks,rackIdForMcb(x)),d=deviceForMcb(x);rows.push({Kategori:'MCB',Nama:x.number||'',Induk:byId(data.ipdus,x.parentId)?.name||byId(data.dcpdus,x.parentId)?.name||'',Lokasi:x.location||r?.location||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||'A',Source:x.sourceSlot==='B'?'B':'A',Nomor:x.number||'',Load:x.type==='3P'?num(x.loadR)+num(x.loadS)+num(x.loadT):num(x.load),Rack:r?.name||x.rackName||'',Containment:r?.containment||x.containment||'',Service:d?.name||x.deviceName||''});});
   return rows;
  };
  if(includeAC)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(powerRows('AC')),'AC Power');
  if(includeDC){
   // DC Power mengikuti klasifikasi Rack seperti Ringkasan Rack AC.
   // Rectifier ditampilkan sebagai satu sumber biasa (tanpa pemisahan/pewarnaan A-B).
   const dcGroups=new Map();
   const dcMcbs=(data.mcbs||[]).filter(m=>m.system==='DC');
   dcMcbs.forEach(m=>{
    const dcpdu=byId(data.dcpdus,m.parentId);
    const rectA=dcpdu&&byId(data.rectifiers,dcpdu.sourceAId||dcpdu.parentId);
    const rectB=dcpdu&&dcpdu.sourceBId?byId(data.rectifiers,dcpdu.sourceBId):null;
    const rack=byId(data.racks,rackIdForMcb(m));
    if(!rack)return;
    const floor=String(dcpdu?.location||rectA?.location||rectB?.location||rack.location||'Lokasi belum diisi').trim();
    const rackIdentity=String(rack.id||[rack.name,rack.containment,rack.coordinate].join('|'));
    const key=rackIdentity+'|FLOOR|'+floor.toLocaleLowerCase('id-ID');
    if(!dcGroups.has(key))dcGroups.set(key,{rack,floor,A:[],B:[],rectifiers:new Set(),services:new Set(),hasService:false});
    const g=dcGroups.get(key);
    const slot=m.sourceSlot==='B'?'B':'A';
    g[slot].push(m);
    if(dcpdu?.name)g[slot+'Dcpdus']=(g[slot+'Dcpdus']||new Set()).add(dcpdu.name);
    if(rectA?.name)g.rectifiers.add(rectA.name);
    if(rectB?.name)g.rectifiers.add(rectB.name);
    const device=deviceForMcb(m)||byId(data.devices,m.deviceId);
    if(device?.name){g.services.add(device.name);g.hasService=true;}
   });
   const dcAggregate=items=>{
    const uniqueItems=[...new Map(items.map(m=>[m.id,m])).values()];
    const dcpdus=[...new Set(uniqueItems.map(m=>byId(data.dcpdus,m.parentId)?.name).filter(Boolean))];
    const numbers=[...new Set(uniqueItems.map(m=>m.number).filter(Boolean))].sort((a,b)=>typeof compareMcbNumber==='function'?compareMcbNumber(a,b):naturalCompare(a,b));
    const units={};let load=0;
    uniqueItems.forEach(m=>{
     const unit=m.capacityUnit||'A';units[unit]=(units[unit]||0)+num(m.capacity);
     load+=m.type==='3P'?num(m.loadR)+num(m.loadS)+num(m.loadT):num(m.load);
    });
    const unitKeys=Object.keys(units).filter(k=>units[k]!==0).sort();
    const capacity=unitKeys.length===0?'':unitKeys.length===1?`${fmt(units[unitKeys[0]],2)} ${unitKeys[0]}`:unitKeys.map(k=>`${fmt(units[k],2)} ${k}`).join(' + ');
    return {dcpdu:naturalSort(dcpdus).join(' / '),mcbs:numbers.join(' / '),capacity,load:load||''};
   };
   const dcHeaders=['Rectifier','Location','Containment','Koordinat Rack','DCPDU A','MCB NUMB A','KAP MCB A','Load A','DCPDU B','MCB NUMB B','KAP MCB B','Load B','Occ Power A (%)','OCC Power B (%)','Service Perangkat'];
   const dcRows=[...dcGroups.values()].filter(g=>g.hasService).map(g=>{
    const a=dcAggregate(g.A),b=dcAggregate(g.B),r=g.rack;
    const capacityA=a.capacity?num(a.capacity.split(' ')[0]):0;
    const capacityB=b.capacity?num(b.capacity.split(' ')[0]):0;
    const occA=capacityA>0&&a.load!==''?num(a.load)/capacityA*100:'';
    const occB=capacityB>0&&b.load!==''?num(b.load)/capacityB*100:'';
    return {
     'Rectifier':naturalSort([...g.rectifiers]).join(' / '),
     'Location':g.floor||r.location||'','Containment':r.containment||'',
     'Koordinat Rack':r.coordinate||r.name||'',
     'DCPDU A':a.dcpdu,'MCB NUMB A':a.mcbs,'KAP MCB A':a.capacity,'Load A':a.load,
     'DCPDU B':b.dcpdu,'MCB NUMB B':b.mcbs,'KAP MCB B':b.capacity,'Load B':b.load,
     'Occ Power A (%)':occA,'OCC Power B (%)':occB,
     'Service Perangkat':naturalSort([...g.services]).join(' / ')
    };
   }).sort((a,b)=>naturalCompare(a.Location,b.Location)||naturalCompare(a.Containment,b.Containment)||naturalCompare(a['Koordinat Rack'],b['Koordinat Rack']));
   const dcSheet=XLSX.utils.aoa_to_sheet([dcHeaders,...dcRows.map(r=>dcHeaders.map(h=>r[h]??''))]);
   dcSheet['!cols']=dcHeaders.map(h=>({wch:({'Rectifier':16,'Location':14,'Containment':14,'Koordinat Rack':18,'DCPDU A':16,'MCB NUMB A':16,'KAP MCB A':14,'Load A':12,'DCPDU B':16,'MCB NUMB B':16,'KAP MCB B':14,'Load B':12,'Occ Power A (%)':18,'OCC Power B (%)':18,'Service Perangkat':22}[h]||Math.max(14,h.length+3))}));
   XLSX.utils.book_append_sheet(wb,dcSheet,'DC Power');
  }
  if(includeDistribution){const panels=(data.distributionPanels||[]).map(x=>({Nama:x.name||'',Induk:byId(data.distributionPanels,x.parentId)?.name||'',Lokasi:x.location||'',Lantai:x.floor||'',Kapasitas:x.capacity??'',Satuan:x.capacityUnit||''}));XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(panels),'Electrical Distribution');}
  if(!wb.SheetNames.length){alert('Tidak ada data untuk pilihan tersebut.');return;}
  XLSX.writeFile(wb,'TTC_BSD_Selected_Data.xlsx');
 }else{
  if(!includeInventory){alert('Pembuatan file Excel untuk pilihan ini memerlukan koneksi ke pustaka Excel. Silakan coba kembali saat koneksi internet tersedia.');return;}
  const csv=[headers.join(','),...out.map(r=>headers.map(h=>{const key=h==='MCB NUMB'?'MCB NUMB A':h==='KAP MCB'?'KAP MCB A':h;return '"'+String(r[key]??'').replace(/"/g,'""')+'"'}).join(','))].join('\n');
  downloadBlob(new Blob([csv],{type:'text/csv;charset=utf-8'}),'TTC_BSD_Inventory_Rack_Grouped.csv');
 }
 logActivity('EXPORT','DATA DOWNLOAD',selection.join(', '));save();
}

function showHelp(){alert('Panduan singkat:\\n1. Tambahkan UPS/Rectifier, lalu IPDU/DCPDU, lalu MCB.\\n2. Untuk MCB 1 Phase AC, pilih fase R/S/T agar beban masuk ke perhitungan fase.\\n3. Untuk MCB 3 Phase, isi Load R/S/T.\\n4. Tambahkan Rack dan perangkat. Source A/B opsional.\\n5. Data tersimpan di browser ini. Gunakan Backup untuk memindahkan data ke perangkat lain.\\n\\nCatatan: aplikasi ini belum tersambung ke Firebase/server.')}
// Bersihkan Rack yatim yang sudah tidak memiliki MCB/suplai, termasuk sisa data
// dari penghapusan UPS versi sebelumnya. Rack dengan MCB yang masih ada tetap aman.
function cleanupOrphanRacksOnStartup(){
 const orphanIds=new Set((data.racks||[]).filter(r=>!(data.mcbs||[]).some(m=>{
  if(rackIdForMcb(m)!==r.id)return false;
  const pdu=byId([...(data.ipdus||[]),...(data.dcpdus||[])],m.parentId);
  return !!(pdu&&(byId(data.ups,pdu.parentId)||byId(data.rectifiers,pdu.parentId)));
 })).map(r=>r.id));
 if(!orphanIds.size)return;
 const removedRacks=(data.racks||[]).filter(r=>orphanIds.has(r.id));
 const removedDevices=(data.devices||[]).filter(d=>orphanIds.has(d.rackId));
 data.racks=(data.racks||[]).filter(r=>!orphanIds.has(r.id));
 data.devices=(data.devices||[]).filter(d=>!orphanIds.has(d.rackId));
 logActivity('DELETE','RACK','Pembersihan Rack tanpa suplai',{racks:removedRacks,devices:removedDevices},null);
 save();
}
document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
// Rack kosong tanpa suplai tetap merupakan inventori sah dan tidak boleh dihapus otomatis.
// cleanupOrphanRacksOnStartup();
render();
