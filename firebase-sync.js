(async function initTTCLoginAndCloudSync(){
 const loginPanel=document.getElementById('loginPanel');
 const loginForm=document.getElementById('loginForm');
 const loginMessage=document.getElementById('loginMessage');
 const loginButton=loginForm.querySelector('button[type="submit"]');
 const shell=document.getElementById('appShell');
 const header=document.getElementById('appHeader');
 const userInfo=document.getElementById('userInfo');
 const userEmail=document.getElementById('userEmail');
 const cloudStatus=document.getElementById('cloudStatus');

 const HP_MIGRATION_DATA={"ups":[{"name":"UPS EATON 3A","capacity":900,"capacityUnit":"kVA","location":"Lantai 3","id":"pp12yfla","unit":"kVA"}],"rectifiers":[],"ipdus":[{"name":"IPDU 4.1 A","parentId":"pp12yfla","capacity":400,"capacityUnit":"A","id":"s1z1qlo3","system":"AC"}],"dcpdus":[],"mcbs":[{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L1-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"R","load":0,"rackName":"","deviceName":"","containment":"-","id":"nhk0xkqb","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""},{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L2-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"S","load":0,"rackName":"","deviceName":"","containment":"-","id":"yhr41pxg","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""},{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L3-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"T","load":0,"rackName":"","deviceName":"","containment":"-","id":"t3bipkga","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""},{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L1-3","capacity":32,"capacityUnit":"A","type":"1P","phase":"R","load":0,"rackName":"AD26","deviceName":"-","containment":"-","id":"hha1h5m0","loadT":0,"loadS":0,"loadR":0,"rackId":"6s0km0x8","deviceId":"vef2lye5"}],"racks":[{"id":"6s0km0x8","name":"AD26","location":"","containment":"-","coordinate":""}],"devices":[{"id":"vef2lye5","name":"-","rackId":"6s0km0x8","sourceA":"hha1h5m0","sourceB":"","sourceAIds":["hha1h5m0"],"sourceBIds":[],"position":"","notes":""}],"distributionPanels":[{"name":"LVMDP 1","floor":"2","location":"PH 2","capacity":2400,"capacityUnit":"A","parentId":"","id":"v4bpbtoc"},{"name":"MDP 1","floor":"1","location":"PH 1","capacity":2400,"capacityUnit":"A","parentId":"v4bpbtoc","id":"d81k7x8b"},{"name":"TOB  1.2.2","floor":"2","location":"Riser 1","capacity":600,"capacityUnit":"A","parentId":"d81k7x8b","id":"pwu5cvmj"},{"name":"COS 2 B","floor":"2","location":"Power Room B","capacity":2400,"capacityUnit":"A","parentId":"pwu5cvmj","id":"65f1h6pu"},{"name":"MDSB-B","floor":"2","location":"Power Room B","capacity":2400,"capacityUnit":"A","parentId":"pwu5cvmj","id":"uzo7giih"},{"name":"EMSB-B","floor":"2","location":"","capacity":2400,"capacityUnit":"A","parentId":"65f1h6pu","id":"nee2wmts"},{"name":"UPS EATON 2 B","floor":"2","location":"Power Room B","capacity":300,"capacityUnit":"kVA","parentId":"nee2wmts","id":"2gf018dy"},{"name":"UMSB-B","floor":"2","location":"Power Room B","capacity":2400,"capacityUnit":"A","parentId":"2gf018dy","id":"iynarqh2"},{"name":"IPDU 2.1 B","floor":"2","location":"Server room","capacity":400,"capacityUnit":"A","parentId":"iynarqh2","id":"vuvad2gp"},{"name":"IPDU 2.2 B","floor":"2","location":"Server room","capacity":200,"capacityUnit":"A","parentId":"vuvad2gp","id":"znj3obiz"},{"name":"TOB 1.3","floor":"3","location":"Risser 1","capacity":400,"capacityUnit":"A","parentId":"d81k7x8b","id":"fk6bg1d1"},{"name":"COS DP VAC 3.1","floor":"3","location":"Power room","capacity":300,"capacityUnit":"A","parentId":"fk6bg1d1","id":"r68o9mal"},{"name":"TOB 1.3.1","floor":"3","location":"Riseer 1","capacity":300,"capacityUnit":"A","parentId":"d81k7x8b","id":"38zp6p6i"},{"name":"PAC 01","floor":"2","location":"","capacity":null,"capacityUnit":"A","parentId":"uzo7giih","id":"1ivh0npc"},{"name":"UPS EATON 3A","floor":"3","location":"Power room","capacity":900,"capacityUnit":"A","parentId":"38zp6p6i","id":"xchq17wr"}],"distributionLinks":[{"id":"fkrlc09f","panelId":"xchq17wr","inventoryType":"ipdu","inventoryId":"s1z1qlo3","feed":"A"}],"activityLogs":[{"id":"cd57zwpe","timestamp":"2026-11-28T07:24:24.616Z","user":"Local User","action":"DELETE","category":"RACK","object":"Pembersihan Rack tanpa suplai","before":{"racks":[{"id":"vmiiwlle","name":"-","location":"","containment":"-","coordinate":""}],"devices":[]},"after":null},{"id":"qygjscll","timestamp":"2026-11-28T07:18:57.264Z","user":"robinugroho992@gmail.com","action":"EDIT","category":"MCB","object":"L3-1","before":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L3-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"T","load":0,"rackName":"-","deviceName":"-","containment":"-","id":"t3bipkga","loadT":0,"loadS":0,"loadR":0,"rackId":"vmiiwlle","deviceId":"9cobti9q"},"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L3-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"T","load":0,"rackName":"","deviceName":"","containment":"-","id":"t3bipkga","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""}},{"id":"u655mp72","timestamp":"2026-11-28T07:18:43.965Z","user":"robinugroho992@gmail.com","action":"EDIT","category":"MCB","object":"L2-1","before":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L2-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"S","load":0,"rackName":"","deviceName":"","containment":"-","id":"yhr41pxg","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""},"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L2-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"S","load":0,"rackName":"","deviceName":"","containment":"-","id":"yhr41pxg","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""}},{"id":"g2va4mgt","timestamp":"2026-11-28T07:18:33.905Z","user":"robinugroho992@gmail.com","action":"EDIT","category":"MCB","object":"L2-1","before":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L2-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"S","load":0,"rackName":"-","deviceName":"-","containment":"-","id":"yhr41pxg","loadT":0,"loadS":0,"loadR":0,"rackId":"vmiiwlle","deviceId":"gwuuyjox"},"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L2-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"S","load":0,"rackName":"","deviceName":"","containment":"-","id":"yhr41pxg","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""}},{"id":"fjwkgv0j","timestamp":"2026-11-28T07:18:18.516Z","user":"robinugroho992@gmail.com","action":"EDIT","category":"MCB","object":"L1-1","before":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L1-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"R","load":0,"rackName":"-","deviceName":"-","containment":"-","id":"nhk0xkqb","loadT":0,"loadS":0,"loadR":0,"rackId":"vmiiwlle","deviceId":"9vdl01rj"},"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L1-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"R","load":0,"rackName":"","deviceName":"","containment":"-","id":"nhk0xkqb","loadT":0,"loadS":0,"loadR":0,"rackId":"","deviceId":""}},{"id":"iiq1s23z","timestamp":"2026-11-28T06:58:55.078Z","user":"robinugroho992@gmail.com","action":"EXPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup.json","before":null,"after":null},{"id":"ufsvricw","timestamp":"2026-11-28T06:56:37.523Z","user":"robinugroho992@gmail.com","action":"CONNECT","category":"ELECTRICAL LINK","object":"IPDU 4.1 A","before":null,"after":{"id":"fkrlc09f","panelId":"xchq17wr","inventoryType":"ipdu","inventoryId":"s1z1qlo3","feed":"A"}},{"id":"5e41923c","timestamp":"2026-11-28T06:56:16.511Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"UPS EATON 3A","before":null,"after":{"name":"UPS EATON 3A","floor":"3","location":"Power room","capacity":900,"capacityUnit":"A","parentId":"38zp6p6i","id":"xchq17wr"}},{"id":"er5fzey6","timestamp":"2026-11-28T05:26:40.171Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"PAC 01","before":null,"after":{"name":"PAC 01","floor":"2","location":"","capacity":null,"capacityUnit":"A","parentId":"uzo7giih","id":"1ivh0npc"}},{"id":"ocjxqv5l","timestamp":"2026-11-28T01:20:04.019Z","user":"robinugroho992@gmail.com","action":"IMPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup (6).json","before":null,"after":null},{"id":"kz3i1ztr","timestamp":"2026-11-27T11:15:58.077Z","user":"robinugroho992@gmail.com","action":"IMPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup_MCB_Terurut(1).json","before":null,"after":null},{"id":"n5gp8ges","timestamp":"2026-11-27T11:06:48.175Z","user":"robinugroho992@gmail.com","action":"IMPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup (3).json","before":null,"after":null},{"id":"odhs9w3u","timestamp":"2026-11-27T10:43:39.433Z","user":"robinugroho992@gmail.com","action":"ADD","category":"MCB","object":"L2-1","before":null,"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L2-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"S","load":0,"rackName":"-","deviceName":"-","containment":"-","id":"yhr41pxg","loadT":0,"loadS":0,"loadR":0,"rackId":"vmiiwlle","deviceId":"gwuuyjox"}},{"id":"e3493la7","timestamp":"2026-11-27T10:42:47.289Z","user":"robinugroho992@gmail.com","action":"ADD","category":"MCB","object":"L3-1","before":null,"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L3-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"T","load":0,"rackName":"-","deviceName":"-","containment":"-","id":"t3bipkga","loadT":0,"loadS":0,"loadR":0,"rackId":"vmiiwlle","deviceId":"9cobti9q"}},{"id":"x9jt6250","timestamp":"2026-11-27T10:41:42.966Z","user":"robinugroho992@gmail.com","action":"ADD","category":"MCB","object":"L1-1","before":null,"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L1-1","capacity":32,"capacityUnit":"A","type":"1P","phase":"R","load":0,"rackName":"-","deviceName":"-","containment":"-","id":"nhk0xkqb","loadT":0,"loadS":0,"loadR":0,"rackId":"vmiiwlle","deviceId":"9vdl01rj"}},{"id":"sv0m0kyr","timestamp":"2026-11-27T10:40:29.240Z","user":"robinugroho992@gmail.com","action":"ADD","category":"MCB","object":"L1-3","before":null,"after":{"system":"AC","parentId":"s1z1qlo3","sourceSlot":"A","number":"L1-3","capacity":32,"capacityUnit":"A","type":"1P","phase":"R","load":0,"rackName":"AD26","deviceName":"-","containment":"-","id":"hha1h5m0","loadT":0,"loadS":0,"loadR":0,"rackId":"6s0km0x8","deviceId":"vef2lye5"}},{"id":"ha14ej44","timestamp":"2026-11-27T10:38:19.631Z","user":"robinugroho992@gmail.com","action":"ADD","category":"IPDU","object":"IPDU 4.1 A","before":null,"after":{"name":"IPDU 4.1 A","parentId":"pp12yfla","capacity":400,"capacityUnit":"A","id":"s1z1qlo3","system":"AC"}},{"id":"fu1378vu","timestamp":"2026-11-27T10:37:50.867Z","user":"robinugroho992@gmail.com","action":"ADD","category":"UPS","object":"UPS EATON 3A","before":null,"after":{"name":"UPS EATON 3A","capacity":900,"capacityUnit":"kVA","location":"Lantai 3","id":"pp12yfla","unit":"kVA"}},{"id":"x9tjz1ve","timestamp":"2026-11-27T10:29:10.667Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"TOB 1.3.1","before":null,"after":{"name":"TOB 1.3.1","floor":"3","location":"Riseer 1","capacity":300,"capacityUnit":"A","parentId":"d81k7x8b","id":"38zp6p6i"}},{"id":"9wa1t5tl","timestamp":"2026-11-27T10:22:24.092Z","user":"robinugroho992@gmail.com","action":"EDIT","category":"PANEL","object":"TOB 1.3","before":{"name":"TOB 1.3","floor":"4","location":"Risser 1","capacity":400,"capacityUnit":"A","parentId":"d81k7x8b","id":"fk6bg1d1"},"after":{"name":"TOB 1.3","floor":"3","location":"Risser 1","capacity":400,"capacityUnit":"A","parentId":"d81k7x8b","id":"fk6bg1d1"}},{"id":"917xvcfq","timestamp":"2026-11-27T10:21:57.399Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"COS DP VAC 3.1","before":null,"after":{"name":"COS DP VAC 3.1","floor":"3","location":"Power room","capacity":300,"capacityUnit":"A","parentId":"fk6bg1d1","id":"r68o9mal"}},{"id":"bnbua2q2","timestamp":"2026-11-27T10:20:48.830Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"TOB 1.3","before":null,"after":{"name":"TOB 1.3","floor":"4","location":"Risser 1","capacity":400,"capacityUnit":"A","parentId":"d81k7x8b","id":"fk6bg1d1"}},{"id":"xwjvz32o","timestamp":"2026-11-27T10:19:08.085Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"IPDU 2.2 B","before":null,"after":{"name":"IPDU 2.2 B","floor":"2","location":"Server room","capacity":200,"capacityUnit":"A","parentId":"vuvad2gp","id":"znj3obiz"}},{"id":"jlv6okfv","timestamp":"2026-11-27T10:18:27.052Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"IPDU 2.1 B","before":null,"after":{"name":"IPDU 2.1 B","floor":"2","location":"Server room","capacity":400,"capacityUnit":"A","parentId":"iynarqh2","id":"vuvad2gp"}},{"id":"1dqoujl2","timestamp":"2026-11-27T10:17:48.465Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"UMSB-B","before":null,"after":{"name":"UMSB-B","floor":"2","location":"Power Room B","capacity":2400,"capacityUnit":"A","parentId":"2gf018dy","id":"iynarqh2"}},{"id":"oo2d3zgb","timestamp":"2026-11-27T10:16:50.847Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"UPS EATON 2 B","before":null,"after":{"name":"UPS EATON 2 B","floor":"2","location":"Power Room B","capacity":300,"capacityUnit":"kVA","parentId":"nee2wmts","id":"2gf018dy"}},{"id":"f6q8dk3p","timestamp":"2026-11-27T10:16:08.016Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"EMSB-B","before":null,"after":{"name":"EMSB-B","floor":"2","location":"","capacity":2400,"capacityUnit":"A","parentId":"65f1h6pu","id":"nee2wmts"}},{"id":"h3ae9qq6","timestamp":"2026-11-27T10:14:54.991Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"MDSB-B","before":null,"after":{"name":"MDSB-B","floor":"2","location":"Power Room B","capacity":2400,"capacityUnit":"A","parentId":"pwu5cvmj","id":"uzo7giih"}},{"id":"eeudt21e","timestamp":"2026-11-27T10:14:18.060Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"COS 2 B","before":null,"after":{"name":"COS 2 B","floor":"2","location":"Power Room B","capacity":2400,"capacityUnit":"A","parentId":"pwu5cvmj","id":"65f1h6pu"}},{"id":"vf8jkyj3","timestamp":"2026-11-27T10:13:36.008Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"TOB  1.2.2","before":null,"after":{"name":"TOB  1.2.2","floor":"2","location":"Riser 1","capacity":600,"capacityUnit":"A","parentId":"d81k7x8b","id":"pwu5cvmj"}},{"id":"75yyq4vz","timestamp":"2026-11-27T10:12:38.816Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"MDP 1","before":null,"after":{"name":"MDP 1","floor":"1","location":"PH 1","capacity":2400,"capacityUnit":"A","parentId":"v4bpbtoc","id":"d81k7x8b"}},{"id":"9y0wwokf","timestamp":"2026-11-27T10:12:07.793Z","user":"robinugroho992@gmail.com","action":"ADD","category":"PANEL","object":"LVMDP 1","before":null,"after":{"name":"LVMDP 1","floor":"2","location":"PH 2","capacity":2400,"capacityUnit":"A","parentId":"","id":"v4bpbtoc"}},{"id":"e74j35k3","timestamp":"2026-11-27T10:10:04.962Z","user":"robinugroho992@gmail.com","action":"DELETE","category":"UPS","object":"UPS HUAWEI 7.2B","before":{"item":{"id":"3o175xgm","name":"UPS HUAWEI 7.2B","voltage":"","capacity":null,"unit":"kVA","capacityUnit":"kVA","location":"","system":"AC"},"mcbs":[{"id":"qi7megv7","number":"2QF1","capacity":32,"load":10.2,"phase":"","type":"1P","parentId":"ihj20xp4","system":"AC","sourceSlot":"B"},{"id":"d50d4yun","number":"2QF2","capacity":32,"load":12.3,"phase":"","type":"1P","parentId":"ihj20xp4","system":"AC","sourceSlot":"B"},{"id":"k9j3o7jr","number":"2QF3","capacity":32,"load":10.1,"phase":"","type":"1P","parentId":"ihj20xp4","system":"AC","sourceSlot":"B"},{"id":"k3n0hpdy","number":"2QF4","capacity":32,"load":10.5,"phase":"","type":"1P","parentId":"ihj20xp4","system":"AC","sourceSlot":"B"},{"id":"1vwkn280","number":"2QF5","capacity":32,"load":15.5,"phase":"","type":"1P","parentId":"ihj20xp4","system":"AC","sourceSlot":"B"},{"id":"eyhi5j3c","number":"2QF6","capacity":32,"load":13,"phase":"","type":"1P","parentId":"ihj20xp4","system":"AC","sourceSlot":"B"}],"racks":[{"id":"lq9hpbte","name":"RACK BF17","location":"Lantai 8","containment":"Containment 2","coordinate":"BF17"},{"id":"6oa6cyjx","name":"RACK BF16","location":"Lantai 8","containment":"Containment 2","coordinate":"BF16"},{"id":"6swu4tma","name":"RACK BF15","location":"Lantai 8","containment":"Containment 2","coordinate":"BF15"},{"id":"tkx03gn2","name":"RACK BF13","location":"Lantai 8","containment":"Containment 2","coordinate":"BF13"},{"id":"v1t0fcdk","name":"RACK BF12","location":"Lantai 8","containment":"Containment 2","coordinate":"BF12"},{"id":"50fpk2ht","name":"RACK BF11","location":"Lantai 8","containment":"Containment 2","coordinate":"BF11"}],"devices":[{"id":"xo5xju13","name":"Geolocation","rackId":"lq9hpbte","sourceA":"","sourceB":"qi7megv7","position":"","notes":"Diimpor dari contoh Excel","sourceAIds":[],"sourceBIds":["qi7megv7"]},{"id":"fmlsoubj","name":"Geolocation","rackId":"6oa6cyjx","sourceA":"","sourceB":"d50d4yun","position":"","notes":"Diimpor dari contoh Excel","sourceAIds":[],"sourceBIds":["d50d4yun"]},{"id":"weqsmiz3","name":"Geolocation","rackId":"6swu4tma","sourceA":"","sourceB":"k9j3o7jr","position":"","notes":"Diimpor dari contoh Excel","sourceAIds":[],"sourceBIds":["k9j3o7jr"]},{"id":"2fdet8fs","name":"TMABSD_2023","rackId":"tkx03gn2","sourceA":"","sourceB":"k3n0hpdy","position":"","notes":"Diimpor dari contoh Excel","sourceAIds":[],"sourceBIds":["k3n0hpdy"]},{"id":"uuf835bj","name":"UME BSD","rackId":"v1t0fcdk","sourceA":"","sourceB":"1vwkn280","position":"","notes":"Diimpor dari contoh Excel","sourceAIds":[],"sourceBIds":["1vwkn280"]},{"id":"grltjsi2","name":"LF.NFV","rackId":"50fpk2ht","sourceA":"","sourceB":"eyhi5j3c","position":"","notes":"Diimpor dari contoh Excel","sourceAIds":[],"sourceBIds":["eyhi5j3c"]}]},"after":{"deletedMcbs":["2QF1","2QF2","2QF3","2QF4","2QF5","2QF6"],"deletedRacks":["RACK BF17","RACK BF16","RACK BF15","RACK BF13","RACK BF12","RACK BF11"],"deletedDevices":["Geolocation","Geolocation","Geolocation","TMABSD_2023","UME BSD","LF.NFV"]}},{"id":"vd30hs20","timestamp":"2026-11-27T10:10:03.149Z","user":"robinugroho992@gmail.com","action":"DELETE","category":"UPS","object":"Uji coba","before":{"item":{"name":"Uji coba","capacity":200,"capacityUnit":"kVA","location":"2","id":"lsoxibh8","unit":"kVA"},"mcbs":[],"racks":[],"devices":[]},"after":{"deletedMcbs":[],"deletedRacks":[],"deletedDevices":[]}},{"id":"il30esfd","timestamp":"2026-11-27T10:10:00.558Z","user":"robinugroho992@gmail.com","action":"DELETE","category":"UPS","object":"UPS HUAWEI 7.2A","before":{"item":{"id":"vfoioq9r","name":"UPS HUAWEI 7.2A","voltage":"","capacity":null,"unit":"kVA","capacityUnit":"kVA","location":"","system":"AC"},"mcbs":[],"racks":[],"devices":[]},"after":{"deletedMcbs":[],"deletedRacks":[],"deletedDevices":[]}},{"id":"fgv21co1","timestamp":"2026-11-27T10:09:51.390Z","user":"robinugroho992@gmail.com","action":"DELETE","category":"IPDU","object":"IPDU 8.3A","before":{"item":{"id":"cvuhh1p0","name":"IPDU 8.3A","parentId":"vfoioq9r","voltage":"","capacity":null,"capacityUnit":"kVA","system":"AC"},"mcbs":[{"id":"3us5p7zq","number":"1QF1","capacity":32,"load":10,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"r9ukty2d","number":"1QF2","capacity":32,"load":12,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"aiiyks8z","number":"1QF3","capacity":32,"load":10.5,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"8flk8bek","number":"1QF4","capacity":32,"load":10.5,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"cae000ij","number":"1QF5","capacity":32,"load":15.4,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"102wwuhc","number":"1QF6","capacity":32,"load":13,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"kvu3t2ts","number":"1QF9","capacity":32,"load":11.8,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"jtkrdg7x","number":"1QF10","capacity":63,"load":10.8,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"9cp2u3xj","number":"1QF11","capacity":63,"load":12,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"r9tkw6bi","number":"1QF12","capacity":32,"load":14.3,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"ek2fj1bt","number":"1QF13","capacity":32,"load":1.7,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"zjp3fmhg","number":"1QF14","capacity":32,"load":4.5,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"tdybvpwq","number":"1QF15","capacity":32,"load":7.3,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"prgq55po","number":"1QF17","capacity":32,"load":2.5,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"},{"id":"lt6rvjor","number":"1QF18","capacity":32,"load":1.4,"phase":"","type":"1P","parentId":"cvuhh1p0","system":"AC","sourceSlot":"A"}],"racks":[{"id":"lq9hpbte","name":"RACK BF17","location":"Lantai 8","containment":"Containment 2","coordinate":"BF17"},{"id":"6oa6cyjx","name":"RACK BF16","location":"Lantai 8","containment":"Containment 2","coordinate":"BF16"},{"id":"6swu4tma","name":"RACK BF15","location":"Lantai 8","containment":"Containment 2","coordinate":"BF15"},{"id":"tkx03gn2","name":"RACK BF13","location":"Lantai 8","containment":"Containment 2","coordinate":"BF13"},{"id":"v1t0fcdk","name":"RACK BF12","location":"Lantai 8","containment":"Containment 2","coordinate":"BF12"},{"id":"50fpk2ht","name":"RACK BF11","location":"Lantai 8","containment":"Containment 2","coordinate":"BF11"},{"id":"u91mevsg","name":"RACK AX14","location":"Lantai 8","containment":"Containment 3","coordinate":"AX14"},{"id":"wf4im1iu","name":"RACK AX13","location":"Lantai 8","containment":"Containment 3","coordinate":"AX13"},{"id":"psa7637e","name":"RACK AX12","location":"Lantai 8","containment":"Containment 3","coordinate":"AX12"},{"id":"rdpcom93","name":"RACK AX11","location":"Lantai 8","containment":"Containment 3","coordinate":"AX11"},{"id":"ag83fk8v","name":"RACK AU11","location":"Lantai 8","containment":"Containment 3","coordinate":"AU11"},{"id":"h48tcrhb","name":"RACK AU12","location":"Lantai 8","containment":"Containment 3","coordinate":"AU12"},{"id":"u1rkedc7","name":"RACK AU13","location":"Lantai 8","containment":"Containment 3","coordinate":"AU13"},{"id":"8pn6v3co","name":"RACK AP11","location":"Lantai 8","containment":"Containment 4","coordinate":"AP11"},{"id":"kf8tjvb7","name":"RACK AL11","location":"Lantai 8","containment":"Containment 4","coordinate":"AL11"}],"devices":[{"id":"d7xgv2kt","name":"LF.NVF","rackId":"u91mevsg","sourceA":"kvu3t2ts","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"lht7k7n3","name":"LV NFv","rackId":"wf4im1iu","sourceA":"jtkrdg7x","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"nnh1l97b","name":"VDSP","rackId":"psa7637e","sourceA":"9cp2u3xj","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"8jbd2ynr","name":"VDSP","rackId":"rdpcom93","sourceA":"r9tkw6bi","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"kzfc71xd","name":"DPI","rackId":"ag83fk8v","sourceA":"ek2fj1bt","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"mcolnh4v","name":"DPI","rackId":"h48tcrhb","sourceA":"zjp3fmhg","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"82oy9rvt","name":"DPI","rackId":"u1rkedc7","sourceA":"tdybvpwq","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"idd188qg","name":"BLF.NVF","rackId":"8pn6v3co","sourceA":"prgq55po","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"},{"id":"w0qw5m9c","name":"EXTRATOP","rackId":"kf8tjvb7","sourceA":"lt6rvjor","sourceB":"","position":"","notes":"Diimpor dari contoh Excel"}]},"after":{"deletedMcbs":["1QF1","1QF2","1QF3","1QF4","1QF5","1QF6","1QF9","1QF10","1QF11","1QF12","1QF13","1QF14","1QF15","1QF17","1QF18"],"deletedRacks":["RACK AX14","RACK AX13","RACK AX12","RACK AX11","RACK AU11","RACK AU12","RACK AU13","RACK AP11","RACK AL11"],"deletedDevices":["LF.NVF","LV NFv","VDSP","VDSP","DPI","DPI","DPI","BLF.NVF","EXTRATOP"]}},{"id":"aaih4mia","timestamp":"2026-11-27T08:42:19.625Z","user":"robinugroho992@gmail.com","action":"EXPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup.json","before":null,"after":null},{"id":"dlyt2wbv","timestamp":"2026-11-27T07:42:08.341Z","user":"robinugroho992@gmail.com","action":"IMPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup (1).json","before":null,"after":null},{"id":"wcyr0i11","timestamp":"2026-11-27T07:38:02.915Z","user":"robinugroho992@gmail.com","action":"EXPORT","category":"BACKUP JSON","object":"TTC_BSD_Inventory_Backup.json","before":null,"after":null},{"id":"diy7w8xf","timestamp":"2026-11-27T07:33:58.633Z","user":"robinugroho992@gmail.com","action":"EXPORT","category":"INVENTORY EXCEL","object":"TTC_BSD_Inventory_Rack_Grouped","before":null,"after":null},{"id":"i5n9mwbc","timestamp":"2026-11-27T07:31:56.352Z","user":"robinugroho992@gmail.com","action":"ADD","category":"UPS","object":"Uji coba","before":null,"after":{"name":"Uji coba","capacity":200,"capacityUnit":"kVA","location":"2","id":"lsoxibh8","unit":"kVA"}}]};
 const COLLECTIONS=["ups", "rectifiers", "ipdus", "dcpdus", "mcbs", "racks", "devices", "distributionPanels", "distributionLinks", "activityLogs", "topologyPanels", "topologyLinks"];
 HP_MIGRATION_DATA.topologyPanels=HP_MIGRATION_DATA.topologyPanels||[];HP_MIGRATION_DATA.topologyLinks=HP_MIGRATION_DATA.topologyLinks||[];
 let auth=null,db=null,cloudReady=false,stopListeners=[];
 let cloudBaseline={};
 let saveTimer=null;

 const clone=x=>JSON.parse(JSON.stringify(x??null));
 const setCloudStatus=(message,state='info')=>{
   cloudStatus.hidden=false;
   cloudStatus.textContent=(state==='ok'?'● ':state==='error'?'! ':'☁ ')+message;
   cloudStatus.dataset.state=state;
 };
 const stopCloud=()=>{
   stopListeners.forEach(fn=>{try{fn()}catch(e){}});
   stopListeners=[];
   cloudReady=false;
   window.ttcCloudReady=false;
   if(saveTimer)clearTimeout(saveTimer);
   saveTimer=null;
 };
 const setSignedIn=user=>{
   const ok=!!user;
   window.ttcCurrentUser=user?.email||'Local User';
   loginPanel.hidden=ok;
   shell.hidden=!ok;
   header.hidden=!ok;
   userInfo.hidden=!ok;
   cloudStatus.hidden=!ok;
   if(user)userEmail.textContent=user.email||'Pengguna';
 };

 async function pushLocalChanges(){
   if(!cloudReady||!db)return;
   const current=clone(window.ttcGetInventoryData()||{});
   const ops=[];
   for(const key of COLLECTIONS){
     const before=cloudBaseline[key]||[];
     const after=current[key]||[];
     const beforeMap=new Map(before.map(x=>[String(x.id),x]));
     const afterMap=new Map(after.map(x=>[String(x.id),x]));
     for(const [id,row] of afterMap){
       if(!beforeMap.has(id)||JSON.stringify(beforeMap.get(id))!==JSON.stringify(row))
         ops.push({kind:'set',key,id,row});
     }
     for(const id of beforeMap.keys()){
       if(!afterMap.has(id))ops.push({kind:'delete',key,id});
     }
   }
   if(!ops.length){
     try{
       localStorage.setItem(TTC_CLOUD_BASELINE_KEY,JSON.stringify(current));
       localStorage.removeItem(TTC_OFFLINE_PENDING_KEY);
     }catch(e){}
     return;
   }
   try{
     for(let i=0;i<ops.length;i+=450){
       const batch=window.ttcFirestore.writeBatch(db);
       for(const op of ops.slice(i,i+450)){
         const ref=window.ttcFirestore.doc(db,'sharedInventory','main',op.key,op.id);
         if(op.kind==='set')batch.set(ref,op.row);
         else batch.delete(ref);
       }
       await batch.commit();
     }
     cloudBaseline=current;
     try{
       localStorage.setItem(TTC_CLOUD_BASELINE_KEY,JSON.stringify(current));
       localStorage.removeItem(TTC_OFFLINE_PENDING_KEY);
     }catch(e){console.warn('Could not persist sync baseline:',e);}
     setCloudStatus('Tersinkron ke cloud · '+new Date().toLocaleTimeString('id-ID'), 'ok');
   }catch(err){
     console.error('Firestore sync error:',err);
     setCloudStatus('Gagal menyimpan ke cloud: '+(err.message||'periksa koneksi/aturan Firestore'), 'error');
   }
 }
 window.ttcCloudSave=()=>{
   if(!cloudReady)return;
   if(saveTimer)clearTimeout(saveTimer);
   saveTimer=setTimeout(pushLocalChanges,450);
 };

 function mergeRemoteWithLocal(key,remoteRows){
   const current=window.ttcGetInventoryData()||{};
   const localRows=current[key]||[];
   const baseRows=cloudBaseline[key]||[];
   const baseMap=new Map(baseRows.map(x=>[String(x.id),x]));
   const localMap=new Map(localRows.map(x=>[String(x.id),x]));
   const remoteMap=new Map(remoteRows.map(x=>[String(x.id),x]));
   const merged=[];
   // Remote delete wins. Local data may override a remote row only when that
   // row was actually changed locally after the last cloud baseline. A local-only
   // row that is absent from both baseline and remote is never restored.
   for(const [id,r] of remoteMap){
     const b=baseMap.get(id),l=localMap.get(id);
     const localChanged=(JSON.stringify(b)!==JSON.stringify(l));
     if(localChanged && l!==undefined)merged.push(l);
     else merged.push(r);
   }
   cloudBaseline[key]=clone(remoteRows);
   try{localStorage.setItem(TTC_CLOUD_BASELINE_KEY,JSON.stringify(cloudBaseline));}catch(e){}
   return merged;
 }

 async function startRealtimeSync(user){
   stopCloud();
   setCloudStatus('Menghubungkan ke Firestore...', 'info');
   const metaRef=window.ttcFirestore.doc(db,'sharedInventory','main');
   try{
     const meta=await window.ttcFirestore.getDoc(metaRef);
     const localData=window.ttcGetInventoryData()||{};
     const localHasData=COLLECTIONS.some(k=>Array.isArray(localData[k])&&localData[k].length>0);
     const metaInitialized=meta.exists()&&meta.data()?.initialized===true;
     let migrationSource=null;
     // Pemeriksaan seluruh koleksi hanya dilakukan satu kali saat migrasi.
     // Setelah metadata initialized tersedia, login berikutnya langsung
     // memasang listener realtime tanpa membaca ulang semua koleksi.
     if(!metaInitialized){
       const checks=await Promise.all(COLLECTIONS.map(async key=>{
         const snap=await window.ttcFirestore.getDocs(
           window.ttcFirestore.collection(db,'sharedInventory','main',key)
         );
         return [key,snap.docs.map(d=>({...d.data(),id:d.id}))];
       }));
       const cloudRows=Object.fromEntries(checks);
       const cloudHasData=checks.some(([,rows])=>rows.length>0);
       // Pulihkan hanya bila SELURUH koleksi cloud kosong. Data cloud tidak ditimpa.
       if(!cloudHasData){
         if(localHasData)migrationSource=localData;
         else if(!meta.exists())migrationSource=HP_MIGRATION_DATA;
       }
       if(migrationSource){
       setCloudStatus('Memeriksa dan memulihkan data ke database bersama...', 'info');
       const ops=[];
       for(const key of COLLECTIONS){
         for(const row of (migrationSource[key]||[])){
           if(row&&row.id)ops.push({key,id:String(row.id),row});
         }
       }
       // Firestore membatasi maksimal 500 operasi per batch.
       for(let i=0;i<ops.length;i+=450){
         const batch=window.ttcFirestore.writeBatch(db);
         for(const op of ops.slice(i,i+450)){
           batch.set(window.ttcFirestore.doc(db,'sharedInventory','main',op.key,op.id),op.row);
         }
         if(i+450>=ops.length||ops.length===0){
           batch.set(metaRef,{
             initialized:true,
             source:localHasData?'existing-device-local-data':'embedded-backup-fallback',
             migratedAt:window.ttcFirestore.serverTimestamp(),
             migratedBy:user.email||user.uid,
             schemaVersion:1
           },{merge:true});
         }
         await batch.commit();
       }
       if(ops.length===0){
         await window.ttcFirestore.setDoc(metaRef,{
           initialized:true,source:'empty-initialization',
           migratedAt:window.ttcFirestore.serverTimestamp(),
           migratedBy:user.email||user.uid,schemaVersion:1
         },{merge:true});
       }
       }else if(cloudHasData){
         // Jangan lakukan scan 12 koleksi lagi pada login berikutnya.
         await window.ttcFirestore.setDoc(metaRef,{
           initialized:true,source:'existing-cloud-data',
           initializedAt:window.ttcFirestore.serverTimestamp(),
           schemaVersion:1
         },{merge:true});
       }
     }

     const initial=new Set();
     const latest={};
     for(const key of COLLECTIONS){
       const unsub=window.ttcFirestore.onSnapshot(
         window.ttcFirestore.collection(db,'sharedInventory','main',key),
         snapshot=>{
           const rows=snapshot.docs.map(d=>({...d.data(),id:d.id}));
           latest[key]=rows;
           if(!initial.has(key)){
             initial.add(key);
             if(initial.size===COLLECTIONS.length){
               const remote={};
               const combined={};
               const current=window.ttcGetInventoryData()||{};
               let pending={};
               try{pending=JSON.parse(localStorage.getItem(TTC_OFFLINE_PENDING_KEY)||'{}')||{};}catch(e){pending={};}
               for(const k of COLLECTIONS){
                 // Firestore adalah sumber kebenaran saat data cloud sudah ada.
                 // Jangan memasukkan kembali data lama dari localStorage hanya karena
                 // dokumen tersebut sudah tidak ada di cloud. Hanya perubahan yang
                 // benar-benar tercatat sebagai pending offline yang boleh direplay.
                 const byId=new Map((latest[k]||[]).map(row=>[String(row.id),row]));
                 const change=pending[k]||{};
                 (change.deletes||[]).forEach(id=>byId.delete(String(id)));
                 (change.upserts||[]).forEach(row=>{if(row&&row.id)byId.set(String(row.id),row);});
                 remote[k]=latest[k]||[];
                 combined[k]=Array.from(byId.values());
               }
               cloudBaseline=clone(remote);
               window.ttcApplyCloudData(combined);
               try{localStorage.setItem(TTC_CLOUD_BASELINE_KEY,JSON.stringify(cloudBaseline));}catch(e){}
               cloudReady=true;
               window.ttcCloudReady=true;
               setCloudStatus('Terhubung · data cloud aktif · sinkronisasi otomatis berjalan','ok');
               window.ttcCloudSave();
             }
           }else if(cloudReady){
             const merged=mergeRemoteWithLocal(key,rows);
             window.ttcApplyCloudCollection(key,merged);
             setCloudStatus('Data diperbarui dari cloud · '+new Date().toLocaleTimeString('id-ID'),'ok');
           }
         },
         error=>{
           console.error('Firestore listener error:',error);
           setCloudStatus('Tidak dapat membaca database: '+(error.message||'periksa Firestore Rules'),'error');
         }
       );
       stopListeners.push(unsub);
     }
   }catch(err){
     console.error('Firestore initialization error:',err);
     setCloudStatus('Database belum siap: '+(err.message||'aktifkan Cloud Firestore dan periksa Rules'), 'error');
   }
 }

 async function recordAuthEvent(action,email){
   const entry=window.ttcCreateAuthLog?.(action,email);
   if(!entry||!db)return;
   try{
     await window.ttcFirestore.setDoc(
       window.ttcFirestore.doc(db,'sharedInventory','main','activityLogs',entry.id),entry
     );
     const rows=cloudBaseline.activityLogs||[];
     cloudBaseline.activityLogs=[entry,...rows.filter(x=>String(x.id)!==String(entry.id))].slice(0,5000);
   }catch(err){
     // Log lokal dipertahankan; sinkronisasi inventori akan mengirimnya saat Firestore pulih.
     console.warn('Auth activity log belum terkirim ke Firestore:',err);
     setCloudStatus('Aktivitas '+action+' tersimpan lokal; cloud belum dapat menerima log.','error');
   }
 }

 if(location.protocol==='file:'){
   loginMessage.textContent='Untuk login dan sinkronisasi cloud, buka aplikasi melalui web hosting atau server localhost. File langsung (file://) tidak dapat memuat Firebase.';
   loginButton.disabled=true;
   return;
 }
 try{
   const [appMod,authMod,firestoreMod]=await Promise.all([
     import('https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js'),
     import('https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js'),
     import('https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js')
   ]);
   const config={
     apiKey:'AIzaSyCgeGBh8o2u2HOx2I9eWUonFCJD_tj3I_Y',
     authDomain:'ttc-bsd-electrical-inventory.firebaseapp.com',
     projectId:'ttc-bsd-electrical-inventory',
     storageBucket:'ttc-bsd-electrical-inventory.firebasestorage.app',
     messagingSenderId:'841755081879',
     appId:'1:841755081879:web:e585357192d60ee5c53dd2',
     measurementId:'G-D77E6XVSTJ'
   };
   const app=appMod.initializeApp(config);
   auth=authMod.getAuth(app);
   db=firestoreMod.getFirestore(app);
   window.ttcFirestore=firestoreMod;

   authMod.onAuthStateChanged(auth,async user=>{
     setSignedIn(user);
     if(user)await startRealtimeSync(user);
     else stopCloud();
   });
   loginForm.addEventListener('submit',async e=>{
     e.preventDefault();
     loginMessage.textContent='Sedang memverifikasi akun…';
     loginButton.disabled=true;
     try{
       const credential=await authMod.signInWithEmailAndPassword(auth,document.getElementById('loginEmail').value.trim(),document.getElementById('loginPassword').value);
       document.getElementById('loginPassword').value='';
       loginMessage.textContent='';
       await recordAuthEvent('LOGIN',credential.user.email||credential.user.uid);
     }catch(err){
       loginMessage.textContent='Login gagal: '+(err.message||'Periksa email, password, dan koneksi internet.');
     }finally{loginButton.disabled=false;}
   });
   document.getElementById('logoutButton').addEventListener('click',async()=>{
     try{
       const current=auth.currentUser;
       if(current)await recordAuthEvent('LOGOUT',current.email||current.uid);
       await authMod.signOut(auth);
     }catch(err){alert('Logout gagal: '+err.message);}
   });
 }catch(err){
   loginMessage.textContent='Firebase tidak dapat dimuat. Periksa koneksi internet dan konfigurasi hosting. '+(err.message||'');
   loginButton.disabled=true;
   console.error(err);
 }
})();
