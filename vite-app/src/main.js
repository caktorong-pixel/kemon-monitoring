
import './style.css';

import { initSplash } from './modules/splash.js';
import { initAuth } from './modules/auth/auth.js';

import {
  loadData,
  saveData,
  blank
} from './modules/core/data-store.js';

const app = document.querySelector('#app');

if (!app) {
  throw new Error('Elemen #app tidak ditemukan');
}

// Muat data lama dari localStorage.
// Jika belum ada, gunakan struktur kosong.
// Tidak menjalankan seed data contoh.
export const appData = loadData(blank);

// Simpan data ketika nanti ada perubahan dari modul aplikasi.
export function saveAppData() {
  return saveData(appData);
}

// Jalankan Splash Screen
initSplash();

// Inisialisasi login
initAuth(app);

console.log('KEMON initialized');
console.log('Data lokal berhasil dimuat:', {
  UPS: appData.ups.length,
  Rectifier: appData.rectifiers.length,
  IPDU: appData.ipdus.length,
  DCPDU: appData.dcpdus.length,
  MCB: appData.mcbs.length,
  Rack: appData.racks.length
});
