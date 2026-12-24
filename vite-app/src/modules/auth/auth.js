
import { renderLoginView } from './login-view.js';

import {
  auth,
  signInWithEmailAndPassword
} from '../../services/firebase/firebase-auth.js';

export function initAuth(container, onLoginSuccess) {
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
      const credential = await signInWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        passwordInput.value
      );

      message.textContent = 'Login berhasil. Membuka dashboard...';

      if (typeof onLoginSuccess === 'function') {
        onLoginSuccess(credential.user);
      }
    } catch (error) {
      message.textContent = 'Login gagal: ' + error.message;
    } finally {
      loginButton.disabled = false;
    }
  });
}
