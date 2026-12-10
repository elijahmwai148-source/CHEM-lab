// js/ui/flame.js — NEXORA
// Sole owner of flame rendering.
//
// When a sample is held in the flame the WHOLE #ft-bunsen-flame recolours
// via four CSS custom properties set on its inline style:
//   --flame-core   near-white tint at the hot centre
//   --flame-mid    lighter tint of the characteristic colour
//   --flame-outer  full characteristic colour at the outer body
//   --flame-glow   drop-shadow colour
//
// #ft-wire-flame is hidden via CSS (display:none !important) — the whole
// Bunsen flame changes colour instead of a separate small tip.
//
// Public API:
//   setFlameColor(ionSymbol)  — recolour Bunsen to ion's colour
//   clearFlame()              — restore Bunsen to blue
//   setBunsenMode(open)       — open=true → blue,  open=false → yellow
//   setAirHole(open)          — alias for setBunsenMode
//   resetFlame()              — alias for clearFlame

// ── Defaults ─────────────────────────────────────────────────────────────
const BUNSEN_BLUE   = '#3080ff';
const BUNSEN_YELLOW = '#ffd020';

// ── Colour helpers ────────────────────────────────────────────────────────

function _hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

// Mix a channel toward white by `amt` (0 = original, 1 = white)
function _lighten(channel, amt) {
  return Math.round(channel + (255 - channel) * amt);
}

// Return an rgb() string lightened by `amt`
function _tint(hex, amt) {
  const [r, g, b] = _hexToRgb(hex);
  return `rgb(${_lighten(r,amt)},${_lighten(g,amt)},${_lighten(b,amt)})`;
}

// ── Element accessors ─────────────────────────────────────────────────────
function _bunsen() { return document.getElementById('ft-bunsen-flame'); }
function _label()  { return document.getElementById('ft-flame-label');  }

// ── Set the four CSS variables on #ft-bunsen-flame ───────────────────────
// `hex` is the characteristic emission colour.
// `base` controls how much the base gradient reverts to blue (0 = full blue base, 1 = none).
function _applyVars(hex) {
  const el = _bunsen();
  if (!el) return;
  el.style.setProperty('--flame-core',  _tint(hex, 0.78));  // near-white
  el.style.setProperty('--flame-mid',   _tint(hex, 0.35));  // lighter tint
  el.style.setProperty('--flame-outer', hex);               // full colour
  el.style.setProperty('--flame-glow',  hex);               // glow
}

// Remove all four variables → CSS falls back to its default blue values
function _clearVars() {
  const el = _bunsen();
  if (!el) return;
  el.style.removeProperty('--flame-core');
  el.style.removeProperty('--flame-mid');
  el.style.removeProperty('--flame-outer');
  el.style.removeProperty('--flame-glow');
}

// ── Public API ────────────────────────────────────────────────────────────

function setFlameColor(ionSymbol) {
  const data = (typeof FLAME_COLORS !== 'undefined' && ionSymbol)
    ? FLAME_COLORS[ionSymbol]
    : null;
  const hex = data ? data.flameColor : null;

  console.log('[flame] key:', ionSymbol, '→ hex:', hex);

  if (!hex) { clearFlame(); return; }

  _applyVars(hex);

  // Update label
  const lbl = _label();
  if (lbl && data) {
    lbl.textContent = data.note
      ? data.note.charAt(0).toUpperCase() + data.note.slice(1)
      : '';
    lbl.style.setProperty('--label-color', hex);
    lbl.style.display = '';
  }
}

function clearFlame() {
  _clearVars();   // CSS defaults kick in → back to blue via 0.6s transition
  const lbl = _label();
  if (lbl) lbl.style.display = 'none';
}

function resetFlame() { clearFlame(); }

// ── Bunsen air-hole mode (blue / yellow) ─────────────────────────────────
// Air-hole change only affects the base colour when no sample is in the flame.
// If a sample is active the characteristic colour takes precedence.

function setBunsenMode(open) {
  const el = _bunsen();
  if (!el) return;
  if (open) {
    el.classList.remove('yellow-flame');
    el.classList.add('blue-flame');
    // Only reset to blue if no sample colour is currently active
    if (!el.style.getPropertyValue('--flame-outer')) _clearVars();
  } else {
    el.classList.remove('blue-flame');
    el.classList.add('yellow-flame');
    // Apply yellow only if no sample is overriding
    if (!el.style.getPropertyValue('--flame-outer')) _applyVars(BUNSEN_YELLOW);
  }
}

function setAirHole(open) { setBunsenMode(open); }

// ── Bootstrap ─────────────────────────────────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => setBunsenMode(true));
} else {
  setBunsenMode(true);
}
