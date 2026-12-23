import './style.css'
import './services/firebase/firebase-sync.js'

// KEMON Application Entry Point

const app = document.querySelector('#app')

if (!app) {
  throw new Error('Elemen #app tidak ditemukan')
}

app.innerHTML = `
  <div id="kemon-app">
    <div id="kemon-loading">
      <p>KEMON</p>
     const fbApp = window.ttcFirebaseApp;

document.getElementById('firebase-status').textContent =
  fbApp
    ? 'Firebase SDK siap: ' + fbApp.options.projectId
    : 'Firebase belum terbaca';
    </div>
  </div>
`

console.log('KEMON application initialized')