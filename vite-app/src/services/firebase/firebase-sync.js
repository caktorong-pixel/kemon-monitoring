import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';

import {
  getFirestore
} from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';

import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log('Firebase Project:', app.options.projectId);

export {
  app,
  auth,
  db,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};