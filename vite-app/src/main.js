import './style.css';
import { initAuth } from './modules/auth/auth.js';

const app = document.querySelector('#app');

if (!app) {
  throw new Error('Elemen #app tidak ditemukan');
}

initAuth(app);

console.log('KEMON Authentication initialized');