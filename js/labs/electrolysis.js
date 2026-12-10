// js/labs/electrolysis.js — Maabara
// Electrolysis & Displacement lab — NAV registry wrapper.
// Logic lives in electro-ui.js (loaded before this file).

(function () {
  function mount(_panelEl) { /* electro-ui.js self-initialises */ }
  function unmount() { stopSound(); }
  NAV.register({ id: 'elec', title: '⚡ Electrolysis', mount, unmount });
})();
