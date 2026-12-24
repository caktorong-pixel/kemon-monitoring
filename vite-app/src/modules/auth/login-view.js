
export function renderLoginView(container) {
  container.innerHTML = `
    <section id="loginPanel" class="login-screen kemon-login">

      <div class="kemon-login-center">
        <div class="login-card kemon-login-card">

          <div class="kemon-login-title">
            <span class="kemon-lock">♙</span>
            <div>
              <h2>Masuk ke KEMON</h2>
              <p>Gunakan akun terdaftar untuk membuka dashboard monitoring</p>
            </div>
          </div>

          <form id="loginForm">
            <label for="loginEmail">Email</label>
            <div class="kemon-input-wrap">
              <span aria-hidden="true">✉</span>
              <input
                id="loginEmail"
                type="email"
                autocomplete="username"
                placeholder="nama@perusahaan.com"
                required
              >
            </div>

            <label for="loginPassword">Password</label>
            <div class="kemon-input-wrap">
              <span aria-hidden="true">♙</span>
              <input
                id="loginPassword"
                type="password"
                autocomplete="current-password"
                placeholder="Masukkan password"
                required
              >
              <button
                class="kemon-password-toggle"
                type="button"
                id="togglePassword"
                aria-label="Tampilkan password"
                aria-pressed="false"
              >◉</button>
            </div>

            <button class="primary login-submit" type="submit">
              MASUK KE DASHBOARD
            </button>
          </form>

          <div id="loginMessage" role="status"></div>

          <div class="kemon-login-foot">
            Akses dilindungi oleh Firebase Authentication
          </div>

        </div>
      </div>

      <div class="kemon-feature-strip">
        <div class="kemon-feature">
          <span>♢</span>
          <div><b>AMAN</b><small>Authentication<br>&amp; Authorization</small></div>
        </div>

        <div class="kemon-feature">
          <span>ϟ</span>
          <div><b>MONITOR</b><small>Realtime<br>Monitoring</small></div>
        </div>

        <div class="kemon-feature">
          <span>⌘</span>
          <div><b>KELOLA</b><small>Inventory &amp;<br>Infrastructure</small></div>
        </div>

        <div class="kemon-feature">
          <span>▥</span>
          <div><b>ANALISIS</b><small>Data &amp;<br>Reporting</small></div>
        </div>
      </div>

      <div class="kemon-copyright">
        © 2026 <span>KEMON DEVELOP</span> — All Rights Reserved.
      </div>

    </section>
  `;
}
