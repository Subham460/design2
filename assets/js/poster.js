/* poster.js — fit the A4 poster sheet inside the viewport on screen.
 * On paper the stylesheet prints the sheet at exactly 210 × 297 mm; no transform applies.
 */
(function () {
  'use strict';
  var stage = document.querySelector('[data-poster-stage]');
  var sheet = stage && stage.querySelector('[data-poster-sheet]');
  if (!stage || !sheet) return;

  function fit() {
    var style = window.getComputedStyle(stage);
    var padLeft = parseFloat(style.paddingLeft) || 0;
    var padRight = parseFloat(style.paddingRight) || 0;
    var available = stage.clientWidth - padLeft - padRight;
    var naturalWidth = sheet.offsetWidth;
    var naturalHeight = sheet.offsetHeight;
    if (!available || !naturalWidth) return;
    var scale = Math.min(1, available / naturalWidth);
    if (scale >= 0.999) {
      sheet.style.transform = '';
      stage.style.height = '';
      return;
    }
    /* Layout width stays 210mm; auto margins centre it whenever the stage is wider than the sheet. */
    sheet.style.transform = 'scale(' + scale + ')';
    stage.style.height = Math.ceil(naturalHeight * scale) + 'px';
  }

  var raf = null;
  function schedule() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(function () {
      raf = null;
      fit();
    });
  }

  window.addEventListener('resize', schedule);
  window.addEventListener('beforeprint', function () {
    sheet.style.transform = '';
    stage.style.height = '';
  });
  window.addEventListener('afterprint', schedule);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(schedule);
  }
  window.addEventListener('load', schedule);
  fit();
})();
