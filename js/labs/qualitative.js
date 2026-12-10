// js/labs/qualitative.js — Maabara
// Qualitative Analysis lab — NAV registry wrapper.
// Logic lives in qual-ui.js (loaded before this file).

(function () {
  function mount(_panelEl) { /* qual-ui.js self-initialises */ }
  function unmount() { stopSound(); }
  NAV.register({ id: 'qual', title: '🔍 Qual Analysis', mount, unmount });
})();
