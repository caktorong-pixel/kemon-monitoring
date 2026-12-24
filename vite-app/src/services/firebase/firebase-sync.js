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

const firebaseConfig = {
  apiKey: 'AIzaSyB8m9u5B3oOKZbjRtC5uc3Mv4KtV1XmGRE',
  authDomain: 'kelmon-monitoring-test.firebaseapp.com',
  projectId: 'kelmon-monitoring-test',
  storageBucket: 'kelmon-monitoring-test.firebasestorage.app',
  messagingSenderId: '921909486521',
  appId: '1:921909486521:web:9c06a3bdeb051154898c68'
};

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