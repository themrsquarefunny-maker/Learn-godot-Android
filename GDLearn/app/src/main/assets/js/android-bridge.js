/* =========================================================================
   Puente con Android (MainActivity.kt).
   - La app nativa expone window.GDLearn.canGoBack()
   - Aquí se le dice cuándo tiene algo que "volver" (historial interno).
   Sigue siendo una app offline: este archivo solo sincroniza el botón atrás.
   ========================================================================= */
(function () {
  'use strict';
  if (!window.GDLearn) return;

  function notify() {
    var h = (location.hash || '#/').replace(/^#/, '');
    var canBack = (h !== '' && h !== '/');
    try { window.GDLearn.canGoBack(canBack); } catch (e) {}
  }

  window.addEventListener('hashchange', notify);
  window.addEventListener('load', notify);

  // Llamada desde Kotlin cuando se pulsa el botón físico "atrás"
  window.GDLearnGoBack = function () {
    var h = (location.hash || '#/').replace(/^#/, '');
    if (h !== '' && h !== '/') { location.hash = '#/'; return true; }
    return false;
  };
})();
