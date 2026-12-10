// js/ui/nav.js — Maabara
// ONLY file that switches labs. Uses a lab registry populated by each lab.
// Each lab must call NAV.register({ id, title, mount(el), unmount() }).
//
// Public API (plain globals):
//   NAV.register(lab)      — lab files call this once to register themselves
//   NAV.init()             — called by index.html after all labs have loaded

const NAV = (() => {
  const registry = {};  // id → lab object
  let   active   = null;

  // ── Lab registration ──────────────────────────────────────────────────
  function register(lab) {
    if (!lab.id || !lab.mount || !lab.unmount) {
      console.error('[NAV] Lab must have id, mount() and unmount():', lab);
      return;
    }
    registry[lab.id] = lab;
  }

  // ── Switch to a lab by id ────────────────────────────────────────────
  function switchTo(id) {
    // Unmount current lab
    if (active && registry[active]) registry[active].unmount();

    // Hide all panels
    document.querySelectorAll('.lab-panel').forEach(el => {
      el.style.display = 'none';
    });

    // Update active mode button
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === id);
    });

    // Mount new lab
    const lab = registry[id];
    if (!lab) { console.error('[NAV] Unknown lab id:', id); return; }

    const panel = document.getElementById('panel-' + id);
    if (panel) {
      panel.style.display = 'flex';
      lab.mount(panel);
    }

    active = id;
  }

  // ── Flame-test shelf sub-tabs ────────────────────────────────────────
  function initFtTabs() {
    document.querySelectorAll('[data-fttab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-fttab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.fttab;
        const sg  = document.getElementById('ft-sample-grid');
        const bg  = document.getElementById('ft-burn-grid');
        if (sg) sg.style.display = tab === 'flame' ? '' : 'none';
        if (bg) bg.style.display = tab === 'burn'  ? '' : 'none';
      });
    });
  }

  // ── Initialise — wire mode buttons and show default lab ──────────────
  function init() {
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTo(btn.dataset.mode));
    });

    initFtTabs();
    initMuteBtn();   // from js/core/state.js

    // Show the first active mode button's lab, defaulting to 'lab'
    const firstActive = document.querySelector('.mode-btn.active');
    switchTo(firstActive ? firstActive.dataset.mode : 'lab');
  }

  return { register, switchTo, init };
})();
