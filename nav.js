// nav.js — Maabara
// All navigation logic lives here and only here.
// Controls: mode switcher (Lab / Flame Tests / Separation / Qual / Electrolysis)
//           and the flame-test shelf sub-tabs (Salts / Burn in Air).
// Do not add lab logic here.

// ── Mode switcher ────────────────────────────────────────────────────────
// Maps each data-mode value to the panel element it shows.
// All other panels are hidden when a mode is selected.

const modeBtns    = document.querySelectorAll('.mode-btn');
const labMain     = document.querySelector('main');
const ftPanelEl   = document.getElementById('ft-panel');
const sepPanelEl  = document.getElementById('sep-panel');
const qaPanelEl   = document.getElementById('qa-panel');
const elecPanelEl = document.getElementById('elec-panel');

const PANELS = {
  'lab':         labMain,
  'flame-tests': ftPanelEl,
  'separation':  sepPanelEl,
  'qual':        qaPanelEl,
  'elec':        elecPanelEl,
};

// Hide every panel except the one matching `mode`.
function showPanel(mode) {
  Object.entries(PANELS).forEach(([key, el]) => {
    if (el) el.style.display = key === mode ? 'flex' : 'none';
  });
}

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    modeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    showPanel(btn.dataset.mode);
  });
});

// ── Flame test shelf sub-tabs (Salts / Burn in Air) ──────────────────────
document.querySelectorAll('[data-fttab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-fttab]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.fttab;
    const sampleGrid = document.getElementById('ft-sample-grid');
    const burnGrid   = document.getElementById('ft-burn-grid');
    if (sampleGrid) sampleGrid.style.display = tab === 'flame' ? '' : 'none';
    if (burnGrid)   burnGrid.style.display   = tab === 'burn'  ? '' : 'none';
  });
});
