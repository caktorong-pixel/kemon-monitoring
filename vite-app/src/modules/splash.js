export function initSplash() {
  const splash = document.getElementById('kemonSplashScreen');

  if (!splash) return;

  function hideKemonSplash() {
    if (!splash.isConnected || splash.dataset.hidden === '1') return;

    splash.dataset.hidden = '1';
    splash.classList.add('kemon-splash-hide');

    window.setTimeout(() => {
      splash.remove();
    }, 650);
  }

  window.addEventListener('load', () => {
    window.setTimeout(hideKemonSplash, 5000);
  }, { once: true });

  window.setTimeout(hideKemonSplash, 5000);
}