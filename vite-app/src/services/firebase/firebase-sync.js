const [appMod, authMod, firestoreMod] = await Promise.all([
  import('https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js'),
  import('https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js')
]);

const config = {
  apiKey: 'AIzaSyB8m9u5B3oOKZbjRtC5uc3Mv4KtV1XmGRE',
  authDomain: 'kelmon-monitoring-test.firebaseapp.com',
  projectId: 'kelmon-monitoring-test',
  storageBucket: 'kelmon-monitoring-test.firebasestorage.app',
  messagingSenderId: '921909486521',
  appId: '1:921909486521:web:9c06a3bdeb051154898c68'
};

const app = appMod.initializeApp(config);
const auth = authMod.getAuth(app);
const db = firestoreMod.getFirestore(app);

window.ttcFirestore = firestoreMod;
window.ttcFirebaseApp = app;
window.ttcFirebaseAuth = auth;
window.ttcFirebaseDB = db;
console.log('Firebase Project:', app.options.projectId);
console.log('Firebase Auth:', auth);
console.log('Firebase DB:', db);