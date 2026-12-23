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
      <span>Initializing application...</span>
    </div>
  </div>
`

console.log('KEMON application initialized')