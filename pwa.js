if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./service-worker.js')
      .then(function () { console.log("DC Facility: service worker aktif"); })
      .catch(function (error) { console.warn("DC Facility: service worker gagal:", error); });
  });
}
