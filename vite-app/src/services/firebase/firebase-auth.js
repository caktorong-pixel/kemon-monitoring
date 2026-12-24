import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';

import { auth } from './firebase-sync.js';

export {
  auth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};