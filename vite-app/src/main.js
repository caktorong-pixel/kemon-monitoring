import './style.css';

import { initSplash } from './modules/splash.js';
import { initAuth } from './modules/auth/auth.js';

const app = document.querySelector('#app');

if (!app) {
  throw new Error('Elemen #app tidak ditemukan');
}

// Jalankan Splash Screen
initSplash();

// Inisialisasi login
initAuth(app);

console.log('KEMON Authentication initialized');