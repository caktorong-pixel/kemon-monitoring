import './style.css'
import './services/firebase/firebase-sync.js'

const app = document.querySelector('#app')

if (!app) {
  throw new Error('Elemen #app tidak ditemukan')
}

app.innerHTML = `
  <div id="kemon-app">
    <div id="kemon-loading">
      <p>KEMON</p>
      <span id="firebase-status">Checking Firebase...</span>
    </div>
  </div>
`

const fbApp = window.ttcFirebaseApp

document.getElementById('firebase-status').textContent =
  fbApp
    ? 'Firebase SDK siap: ' + fbApp.options.projectId
    : 'Firebase belum terbaca'

console.log('KEMON application initialized')