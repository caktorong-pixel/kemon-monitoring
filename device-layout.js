/* Terapkan layout compact hanya pada Android + orientasi portrait. */
(function(){
  function updateAndroidPortraitClass(){
    const android=/Android/i.test(navigator.userAgent);
    const portrait=window.matchMedia('(orientation: portrait)').matches;
    document.body.classList.toggle('android-portrait',android && portrait);
  }
  updateAndroidPortraitClass();
  window.addEventListener('resize',updateAndroidPortraitClass,{passive:true});
  window.addEventListener('orientationchange',updateAndroidPortraitClass,{passive:true});
})();
