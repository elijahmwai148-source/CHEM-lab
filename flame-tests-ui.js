// flame-tests-ui.js — Maabara
// Logic for the Flame Tests & Burning in Air activity.
// Reads FLAME_TEST_DATA, BURNING_DATA, MYSTERY_POOL from flame-tests.js.
// Reuses playSound(), stopSound(), renderEquations() from script.js.
// Does NOT touch navigation or other labs.

// ═══════════════════════════════════════════════════════════════════════════
// 1. STATE
// ═══════════════════════════════════════════════════════════════════════════

let airHoleOpen  = true;    // true = blue flame (required for flame tests)
let ftDragTarget = null;    // sample being dragged (touch)
let mysteryId    = null;
let mysteryScore = 0;
let mysteryTotal = 0;
let cobaltGlass  = false;   // cobalt glass filter active?

// ═══════════════════════════════════════════════════════════════════════════
// 2. DOM REFERENCES
// ═══════════════════════════════════════════════════════════════════════════

const ftFlameWrap   = document.getElementById('ft-flame-wrap');
const ftBunsenFlame = document.getElementById('ft-bunsen-flame');
const ftWireFlame   = document.getElementById('ft-wire-flame');
const ftDropZone    = document.getElementById('ft-drop-zone');
const ftResultName  = document.getElementById('ft-result-name');
const ftObsList     = document.getElementById('ft-obs-list');
const ftEqList      = document.getElementById('ft-eq-list');
const ftHint        = document.getElementById('ft-hint');
const airHoleBtn    = document.getElementById('air-hole-btn');
const ftResetBtn    = document.getElementById('ft-reset-btn');
const ftSampleGrid  = document.getElementById('ft-sample-grid');
const burnGrid      = document.getElementById('ft-burn-grid');
const ftPlaceholder = document.getElementById('ft-placeholder');

// Cobalt glass controls — created in buildControls()
let cobaltToggleBtn = null;
let cobaltOverlay   = null;

// Mystery mode
const mysteryChoices  = document.getElementById('mystery-choices');
const mysteryFeedback = document.getElementById('mystery-feedback');
const mysteryScoreEl  = document.getElementById('mystery-score');
const newMysteryBtn   = document.getElementById('new-mystery-btn');

// ═══════════════════════════════════════════════════════════════════════════
// 3. BUILD EXTRA CONTROLS
// Injected once into the bench column so the HTML stays clean.
// ═══════════════════════════════════════════════════════════════════════════

function buildControls() {
  const benchCol = document.getElementById('ft-bench-col');

  // ── Cobalt glass toggle ─────────────────────────────────────────────────
  // Shown when testing potassium — cobalt glass filters Na yellow so the
  // lilac is visible even when Na⁺ traces are present.
  cobaltToggleBtn = document.createElement('button');
  cobaltToggleBtn.id            = 'ft-cobalt-btn';
  cobaltToggleBtn.className     = 'air-hole-btn btn-blue';
  cobaltToggleBtn.textContent   = 'Cobalt glass: off';
  cobaltToggleBtn.style.display = 'none';
  cobaltToggleBtn.addEventListener('click', toggleCobalt);
  benchCol.insertBefore(cobaltToggleBtn, ftResetBtn);

  // ── Cobalt glass overlay (sits over the flame wrap) ─────────────────────
  cobaltOverlay = document.createElement('div');
  cobaltOverlay.id            = 'ft-cobalt-overlay';
  cobaltOverlay.style.display = 'none';
  ftFlameWrap.appendChild(cobaltOverlay);
}

buildControls();

// ═══════════════════════════════════════════════════════════════════════════
// 4. BUNSEN BURNER — AIR HOLE TOGGLE
// ═══════════════════════════════════════════════════════════════════════════

function updateBunsenFlame() {
  if (airHoleOpen) {
    ftBunsenFlame.style.setProperty('--flame-color', '#3080ff');
    ftBunsenFlame.classList.replace('yellow-flame', 'blue-flame');
    airHoleBtn.textContent = 'Air hole: open 🔵';
    airHoleBtn.classList.replace('btn-yellow', 'btn-blue');
  } else {
    ftBunsenFlame.style.setProperty('--flame-color', '#ffd020');
    ftBunsenFlame.classList.replace('blue-flame', 'yellow-flame');
    airHoleBtn.textContent = 'Air hole: closed 🟡';
    airHoleBtn.classList.replace('btn-blue', 'btn-yellow');
  }
}

airHoleBtn.addEventListener('click', () => {
  airHoleOpen = !airHoleOpen;
  updateBunsenFlame();
  // Re-render current result so the yellow-flame hint updates immediately.
  if (ftDropZone.dataset.activeSample) showFlameResult(ftDropZone.dataset.activeSample);
});

// ═══════════════════════════════════════════════════════════════════════════
// 5. COBALT GLASS TOGGLE
// ═══════════════════════════════════════════════════════════════════════════
// Cobalt blue glass absorbs yellow (Na) light — reveals colours masked by Na⁺.

function toggleCobalt() {
  cobaltGlass = !cobaltGlass;
  cobaltToggleBtn.textContent = cobaltGlass ? 'Cobalt glass: on 🔵' : 'Cobalt glass: off';
  cobaltOverlay.style.display = cobaltGlass ? '' : 'none';
  // Re-render so cobaltNote appears / disappears in the observations.
  if (ftDropZone.dataset.activeSample) showFlameResult(ftDropZone.dataset.activeSample);
}

// ═══════════════════════════════════════════════════════════════════════════
// 6. BUILD SAMPLE TILES
// ═══════════════════════════════════════════════════════════════════════════

function makeSampleTile(item, gridEl) {
  const tile = document.createElement('div');
  tile.className        = 'ft-sample';
  tile.draggable        = true;
  tile.dataset.sampleId = item.id;
  tile.setAttribute('role', 'button');
  tile.setAttribute('aria-label', item.name + ' — drag to flame');
  tile.setAttribute('tabindex', '0');

  // Dot colour: grey placeholder for noColor items.
  const dotColor = item.flameColor || '#aaaaaa';
  tile.innerHTML = `
    <span class="ft-dot" style="background:${dotColor}"></span>
    <span class="ft-sample-name">${item.name}</span>`;

  // Mouse drag
  tile.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', item.id);
    tile.classList.add('dragging');
  });
  tile.addEventListener('dragend', () => tile.classList.remove('dragging'));

  // Touch drag
  tile.addEventListener('touchstart', () => {
    ftDragTarget = tile;
    tile.classList.add('dragging');
  }, { passive: true });
  tile.addEventListener('touchend', e => {
    tile.classList.remove('dragging');
    if (!ftDragTarget) return;
    const touch = e.changedTouches[0];
    const el    = document.elementFromPoint(touch.clientX, touch.clientY);
    if (el && ftDropZone.contains(el)) handleSampleDrop(item.id);
    ftDragTarget = null;
  }, { passive: true });

  gridEl.appendChild(tile);
}

FLAME_TEST_DATA.forEach(d => makeSampleTile(d, ftSampleGrid));
BURNING_DATA.forEach(d => makeSampleTile(d, burnGrid));

// ═══════════════════════════════════════════════════════════════════════════
// 7. DROP ZONE
// ═══════════════════════════════════════════════════════════════════════════

ftDropZone.addEventListener('dragover',  e => { e.preventDefault(); ftDropZone.classList.add('drag-over'); });
ftDropZone.addEventListener('dragleave', ()  => ftDropZone.classList.remove('drag-over'));
ftDropZone.addEventListener('drop', e => {
  e.preventDefault();
  ftDropZone.classList.remove('drag-over');
  handleSampleDrop(e.dataTransfer.getData('text/plain'));
});

function handleSampleDrop(id) {
  ftDropZone.dataset.activeSample = id;
  showFlameResult(id);
}

// ═══════════════════════════════════════════════════════════════════════════
// 8. SHOW RESULT
// ═══════════════════════════════════════════════════════════════════════════

function showFlameResult(id) {
  const data = FLAME_DATA[id] || BURN_DATA[id];
  if (!data) return;

  const isBurning = !!BURN_DATA[id];

  // Warn in console if data is missing a flameColor without noColor set.
  if (!data.flameColor && !data.noColor) {
    console.warn(
      `[Maabara] flame-tests: "${id}" has no flameColor and noColor is not set. ` +
      `Add a flameColor hex value or set noColor: true in flame-tests.js.`
    );
  }

  // ── Flame colour: read directly from data, no overrides ───────────────
  const effectiveColor = data.flameColor;   // null for noColor samples

  // ── Cobalt glass toggle: relevant only for potassium ──────────────────
  cobaltToggleBtn.style.display = id === 'k-salt' ? '' : 'none';

  // ── Wire flame ─────────────────────────────────────────────────────────
  if (data.noColor || effectiveColor === null) {
    ftWireFlame.style.setProperty('--wire-flame-color', 'transparent');
    ftWireFlame.style.display = 'none';
  } else {
    // Set directly on the element so background-color: var(--wire-flame-color)
    // picks it up and transitions smoothly.
    ftWireFlame.style.setProperty('--wire-flame-color', effectiveColor);
    ftWireFlame.style.display  = '';
    ftWireFlame.style.opacity  = '1';
  }

  // ── Hints ──────────────────────────────────────────────────────────────
  if (!isBurning && !airHoleOpen) {
    ftHint.textContent   = 'Hint: open the air hole for a blue non-luminous flame — flame tests only work with a hot, roaring blue flame.';
    ftHint.className     = 'ft-hint-warn';
    ftHint.style.display = '';
  } else if (data.weakColor) {
    ftHint.textContent   = 'This element gives no clear flame colour. Use the wet chemical test instead (see observations).';
    ftHint.className     = 'ft-hint-info';
    ftHint.style.display = '';
  } else if (data.noColor) {
    ftHint.textContent   = 'No visible flame colour for this element. Use an alternative test (see observations).';
    ftHint.className     = 'ft-hint-info';
    ftHint.style.display = '';
  } else {
    // Show the plain-words colour note from FLAME_COLORS directly under the flame.
    const fc = getFlameColor(data.symbol || '');
    const noteText = fc.known
      ? 'Flame colour: ' + fc.note + (data.wavelength ? ' (' + data.wavelength + ')' : '')
      : 'This element has no reliable flame color.';
    ftHint.textContent   = noteText;
    ftHint.className     = fc.known ? 'ft-hint-info' : 'ft-hint-warn';
    ftHint.style.display = '';
  }

  // ── Special effects ────────────────────────────────────────────────────
  if (id === 'magnesium') {
    ftFlameWrap.classList.add('mg-flash');
    setTimeout(() => ftFlameWrap.classList.remove('mg-flash'), 800);
  }

  // ── Sound ─────────────────────────────────────────────────────────────
  playSound(id === 'magnesium' || id === 'hydrogen' ? 'pop' : 'bubble');

  // ── Result panel ──────────────────────────────────────────────────────
  ftResultName.textContent   = data.name + ' — ' + data.colorName;
  ftResultName.style.display = '';
  if (ftPlaceholder) ftPlaceholder.style.display = 'none';

  ftObsList.innerHTML = '';
  const obs = [];
  obs.push(data.observation || data.reason);
  if (data.product)     obs.push('Product: ' + data.product);
  if (data.warning)     obs.push(data.warning);
  if (data.ventilation) obs.push('⚠ Perform in a well-ventilated room or fume cupboard.');
  if (!isBurning && !data.noColor && !data.weakColor) {
    obs.push('Ion responsible: ' + data.ion + ' (' + (data.wavelength || '') + ')');
  }
  if (data.cobaltNote && cobaltGlass) obs.push('🔵 Cobalt glass: ' + data.cobaltNote);

  obs.forEach(o => {
    const li = document.createElement('li');
    li.innerHTML = o;   // safe — authored strings only
    ftObsList.appendChild(li);
  });
  ftObsList.style.display = '';

  // ── Equations ─────────────────────────────────────────────────────────
  if (data.equation) {
    renderEquations([{ word: data.word, equation: data.equation }], ftEqList);
    ftEqList.style.display = '';
  } else {
    ftEqList.innerHTML     = '';
    ftEqList.style.display = 'none';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 9. RESET
// ═══════════════════════════════════════════════════════════════════════════

ftResetBtn.addEventListener('click', resetFlameBench);

function resetFlameBench() {
  delete ftDropZone.dataset.activeSample;
  // Clear wire colour so no residue bleeds on the next sample.
  ftWireFlame.style.setProperty('--wire-flame-color', 'transparent');
  ftWireFlame.style.display  = 'none';
  ftHint.style.display       = 'none';
  ftResultName.style.display = 'none';
  ftObsList.innerHTML        = '';
  ftObsList.style.display    = 'none';
  ftEqList.innerHTML         = '';
  ftEqList.style.display     = 'none';
  if (ftPlaceholder) ftPlaceholder.style.display = '';
  cobaltToggleBtn.style.display = 'none';
  cobaltGlass                   = false;
  cobaltOverlay.style.display   = 'none';
  cobaltToggleBtn.textContent   = 'Cobalt glass: off';
  stopSound();
}

// ═══════════════════════════════════════════════════════════════════════════
// 10. MYSTERY MODE
// ═══════════════════════════════════════════════════════════════════════════

function startMystery() {
  mysteryId = MYSTERY_POOL[Math.floor(Math.random() * MYSTERY_POOL.length)];
  mysteryTotal++;

  ftDropZone.dataset.activeSample = mysteryId;
  showFlameResult(mysteryId);

  // Hide the name — student must identify by colour.
  ftResultName.textContent = 'Unknown salt — observe the colour and identify the ion.';

  // Build choice buttons — only clearly coloured options.
  mysteryChoices.innerHTML = '';
  FLAME_TEST_DATA
    .filter(d => !d.noColor && !d.weakColor)
    .forEach(d => {
      const btn = document.createElement('button');
      btn.className   = 'mystery-choice';
      btn.textContent = d.ion;
      btn.addEventListener('click', () => checkAnswer(d.id));
      mysteryChoices.appendChild(btn);
    });

  mysteryFeedback.textContent = '';
  mysteryFeedback.className   = 'mystery-feedback';
  updateScore();
}

function checkAnswer(chosenId) {
  const correct = chosenId === mysteryId;
  const right   = FLAME_DATA[mysteryId];
  if (correct) {
    mysteryScore++;
    mysteryFeedback.textContent = '✓ Correct! ' + right.colorName + ' → ' + right.ion;
    mysteryFeedback.className   = 'mystery-feedback correct';
    playSound('pop');
  } else {
    mysteryFeedback.textContent = '✗ Not quite — it was ' + right.ion + ' (' + right.colorName + ').';
    mysteryFeedback.className   = 'mystery-feedback wrong';
    playSound('bubble');
  }
  ftResultName.textContent = right.name + ' — ' + right.colorName;
  mysteryChoices.querySelectorAll('.mystery-choice').forEach(b => b.disabled = true);
  updateScore();
}

function updateScore() {
  mysteryScoreEl.textContent = mysteryTotal
    ? `Score: ${mysteryScore} / ${mysteryTotal}` : '';
}

newMysteryBtn.addEventListener('click', startMystery);

// ═══════════════════════════════════════════════════════════════════════════
// 11. INIT
// ═══════════════════════════════════════════════════════════════════════════

updateBunsenFlame();
resetFlameBench();
