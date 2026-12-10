// js/labs/separation.js — Maabara
// Separation of Mixtures + Lab Safety lab.
// Thin wrapper: delegates all logic to separation-ui.js which still runs
// its own init. mount() / unmount() satisfy the NAV registry contract.
// The heavy lifting (apparatus tiles, step checker, hazard quiz) lives in
// the existing separation-ui.js — it is loaded before this file.

(function () {
  function mount(_panelEl) {
    // separation-ui.js self-initialises at load time; nothing extra needed.
  }
  function unmount() {
    stopSound();
  }
  NAV.register({ id: 'separation', title: '🔬 Separation', mount, unmount });
})();
