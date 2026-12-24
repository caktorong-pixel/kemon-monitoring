import { renderLoginView } from './login-view.js';

import {
  auth,
  signInWithEmailAndPassword
} from '../../services/firebase/firebase-sync.js';

export function initAuth(container) {
  renderLoginView(container);

  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const message = document.getElementById('loginMessage');
  const loginButton = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    loginButton.disabled = true;
    message.textContent = 'Memeriksa akun...';

    try {
      await signInWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        passwordInput.value
      );

      message.textContent = 'Login berhasil.';
    } catch (error) {
      message.textContent = 'Login gagal: ' + error.message;
    } finally {
      loginButton.disabled = false;
    }
  });
}