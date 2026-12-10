// electro-ui.js — Maabara
// Handles: electrolysis cell setup, power switch, electrode animations,
//          half-equation panel, electroplating mini-task,
//          displacement reactions workspace, reactivity series strip.
// Reads data from electro-data.js (loaded first).
// Reuses playSound(), stopSound(), renderEquations() from script.js.

// ═══════════════════════════════════════════════════════════════════════════
// 1. STATE
// ═══════════════════════════════════════════════════════════════════════════

let elecMode        = 'electrolysis'; // 'electrolysis' | 'displacement'
let elecOn          = false;          // power switch state
let currentElectrolyte = 'h2so4';
let currentElectrode   = 'graphite';
let elecBubbleTimers   = [];          // setTimeout ids so we can clear them
let dispDragMetal      = null;        // metal tile being dragged (touch)

// ═══════════════════════════════════════════════════════════════════════════
// 2. DOM REFERENCES
// ═══════════════════════════════════════════════════════════════════════════

const elecModeGroup    = document.getElementById('elec-mode-group');
const elecPanel        = document.getElementById('elec-electrolysis');
const dispPanel        = document.getElementById('elec-displacement');

// Electrolysis controls
const elecElSelect     = document.getElementById('elec-electrolyte');
const elecEdSelect     = document.getElementById('elec-electrode');
const elecSwitch       = document.getElementById('elec-switch');
const elecSwitchLabel  = document.getElementById('elec-switch-label');
const elecCellLiquid   = document.getElementById('elec-cell-liquid');
const elecCathodeBubbles = document.getElementById('elec-cathode-bubbles');
const elecAnodeBubbles   = document.getElementById('elec-anode-bubbles');
const elecCathodeDeposit = document.getElementById('elec-cathode-deposit');
const elecAnodeDeposit   = document.getElementById('elec-anode-deposit');
const elecCathodeLabel   = document.getElementById('elec-cathode-label');
const elecAnodeLabel     = document.getElementById('elec-anode-label');
const elecResultPanel    = document.getElementById('elec-result-panel');
const elecCathodeEq      = document.getElementById('elec-cathode-eq');
const elecAnodeEq        = document.getElementById('elec-anode-eq');
const elecNote           = document.getElementById('elec-note');
const elecRatio          = document.getElementById('elec-ratio');
const elecResetBtn       = document.getElementById('elec-reset-btn');

// Electroplating
const eplateBtn          = document.getElementById('eplate-btn');
const eplatePanel        = document.getElementById('eplate-panel');

// Displacement
const dispSolGrid        = document.getElementById('disp-sol-grid');
const dispMetalGrid      = document.getElementById('disp-metal-grid');
const dispBeaker         = document.getElementById('disp-beaker');
const dispLiquid         = document.getElementById('disp-liquid');
const dispDeposit        = document.getElementById('disp-deposit');
const dispDropZone       = document.getElementById('disp-drop-zone');
const dispResultName     = document.getElementById('disp-result-name');
const dispObsList        = document.getElementById('disp-obs-list');
const dispEqList         = document.getElementById('disp-eq-list');
const dispResetBtn       = document.getElementById('disp-reset-btn');
const reactivityStrip    = document.getElementById('reactivity-strip');

// ═══════════════════════════════════════════════════════════════════════════
// 3. SUB-MODE TOGGLE (Electrolysis / Displacement)
// ═══════════════════════════════════════════════════════════════════════════

document.querySelectorAll('.elec-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.elec-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    elecMode = btn.dataset.elecmode;
    elecPanel.style.display = elecMode === 'electrolysis' ? '' : 'none';
    dispPanel.style.display = elecMode === 'displacement' ? '' : 'none';
    if (elecOn) switchOff();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 4. ELECTROLYSIS — SETUP SELECTORS
// ═══════════════════════════════════════════════════════════════════════════

// Populate electrolyte <select>
ELECTROLYTES.forEach(el => {
  const opt = document.createElement('option');
  opt.value       = el.id;
  opt.textContent = el.name;
  elecElSelect.appendChild(opt);
});

// Populate electrode <select>
ELECTRODE_TYPES.forEach(ed => {
  const opt = document.createElement('option');
  opt.value       = ed.id;
  opt.textContent = ed.name;
  elecEdSelect.appendChild(opt);
});

elecElSelect.addEventListener('change', () => {
  currentElectrolyte = elecElSelect.value;
  if (elecOn) switchOff();
  updateCellAppearance();
});

elecEdSelect.addEventListener('change', () => {
  currentElectrode = elecEdSelect.value;
  if (elecOn) switchOff();
});

// ── Update beaker liquid colour when electrolyte changes ─────────────────
function updateCellAppearance() {
  const el = ELECTROLYTES.find(e => e.id === currentElectrolyte);
  if (el) elecCellLiquid.setAttribute('fill', el.color);
}
updateCellAppearance();

// ═══════════════════════════════════════════════════════════════════════════
// 5. POWER SWITCH
// ═══════════════════════════════════════════════════════════════════════════

elecSwitch.addEventListener('click', () => {
  if (elecOn) switchOff(); else switchOn();
});

function switchOn() {
  const key = currentElectrolyte + '_' + currentElectrode;
  const exp = ELECTROLYSIS[key];

  if (!exp) {
    // No data for this combination — show a note.
    elecNote.innerHTML = 'No data for this combination yet. Try a different electrolyte or electrode.';
    elecResultPanel.style.display = '';
    return;
  }

  elecOn = true;
  elecSwitch.classList.add('switch-on');
  elecSwitchLabel.textContent = 'Switch OFF';
  playSound('fizz');

  // ── Cathode ──────────────────────────────────────────────────────────
  const c = exp.cathode;
  elecCathodeLabel.textContent = '(−) Cathode: ' + c.product;

  if (c.type === 'gas') {
    elecCathodeBubbles.style.setProperty('--bubble-color', c.gasColor);
    elecCathodeBubbles.classList.add('bubbling');
    elecCathodeDeposit.style.display = 'none';
  } else if (c.type === 'deposit') {
    elecCathodeDeposit.style.background = c.depositColor;
    elecCathodeDeposit.classList.add('growing');
    elecCathodeBubbles.classList.remove('bubbling');
  }

  // ── Anode ─────────────────────────────────────────────────────────────
  const a = exp.anode;
  elecAnodeLabel.textContent = '(+) Anode: ' + a.product;

  if (a.type === 'gas') {
    elecAnodeBubbles.style.setProperty('--bubble-color', a.gasColor);
    elecAnodeBubbles.classList.add('bubbling');
    elecAnodeDeposit.style.display = 'none';
  } else if (a.type === 'deposit') {
    // Anode shrinking — shown as a fading/pulsing overlay
    elecAnodeDeposit.style.background = a.depositColor;
    elecAnodeDeposit.classList.add('shrinking');
    elecAnodeBubbles.classList.remove('bubbling');
  }

  // ── Result panel ───────────────────────────────────────────────────────
  elecCathodeEq.innerHTML = `
    <span class="half-eq-label reduction">Reduction (cathode −)</span>
    <span class="eq-symbol">${c.halfEq}</span>
    <span class="eq-obs">${c.observation}</span>`;

  elecAnodeEq.innerHTML = `
    <span class="half-eq-label oxidation">Oxidation (anode +)</span>
    <span class="eq-symbol">${a.halfEq}</span>
    <span class="eq-obs">${a.observation}</span>`;

  elecNote.innerHTML  = exp.note || '';
  elecRatio.textContent = exp.volumeRatio ? 'Volume ratio: ' + exp.volumeRatio : '';
  elecResultPanel.style.display = '';
}

function switchOff() {
  elecOn = false;
  elecSwitch.classList.remove('switch-on');
  elecSwitchLabel.textContent = 'Switch ON';
  stopSound();

  // Clear animations
  elecCathodeBubbles.classList.remove('bubbling');
  elecAnodeBubbles.classList.remove('bubbling');
  elecCathodeDeposit.classList.remove('growing');
  elecAnodeDeposit.classList.remove('shrinking');
  elecCathodeDeposit.style.display = 'none';
  elecAnodeDeposit.style.display   = 'none';
  elecCathodeLabel.textContent = '(−) Cathode';
  elecAnodeLabel.textContent   = '(+) Anode';
  elecResultPanel.style.display = 'none';
}

elecResetBtn.addEventListener('click', () => {
  switchOff();
  elecElSelect.value = 'h2so4';
  elecEdSelect.value = 'graphite';
  currentElectrolyte = 'h2so4';
  currentElectrode   = 'graphite';
  updateCellAppearance();
});

// ═══════════════════════════════════════════════════════════════════════════
// 6. ELECTROPLATING MINI-TASK
// ═══════════════════════════════════════════════════════════════════════════

eplateBtn.addEventListener('click', () => {
  const visible = eplatePanel.style.display !== 'none';
  eplatePanel.style.display = visible ? 'none' : '';
  eplateBtn.textContent     = visible ? 'Show Electroplating Task' : 'Hide Electroplating Task';

  if (!visible) {
    // Build panel content once.
    if (!eplatePanel.dataset.built) {
      const ep = ELECTROPLATING;
      eplatePanel.innerHTML = `
        <strong>${ep.title}</strong>
        <ul class="eplate-steps">
          ${ep.steps.map(s => `<li>${s}</li>`).join('')}
        </ul>
        <div class="eq-block">
          <p class="eq-word">Cathode (spoon): ${ep.cathodeEq}</p>
          <p class="eq-word">Anode (copper block): ${ep.anodeEq}</p>
        </div>
        <p class="eq-obs" style="margin-top:0.5rem">${ep.result}</p>`;
      eplatePanel.dataset.built = '1';
    }
    playSound('bubble');
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 7. DISPLACEMENT — SOLUTION SELECTOR
// ═══════════════════════════════════════════════════════════════════════════

let dispCurrentSol  = DISP_SOLUTIONS[0]; // default CuSO₄
let dispCurrentMetal = null;

// Build solution buttons
DISP_SOLUTIONS.forEach(sol => {
  const btn = document.createElement('button');
  btn.className = 'disp-sol-btn';
  btn.style.borderColor = sol.color;
  btn.dataset.solId     = sol.id;
  btn.innerHTML = `<span class="disp-sol-dot" style="background:${sol.color}"></span>${sol.name}`;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.disp-sol-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    dispCurrentSol = sol;
    resetDisplacement();
    // Fill beaker with solution colour
    dispLiquid.setAttribute('fill', sol.color);
  });
  dispSolGrid.appendChild(btn);
});
// Activate first
dispSolGrid.firstChild && dispSolGrid.firstChild.classList.add('active');
dispLiquid.setAttribute('fill', dispCurrentSol.color);

// ── Build metal tiles ───────────────────────────────────────────────────
DISP_METALS.forEach(metal => {
  const tile = document.createElement('div');
  tile.className     = 'disp-metal';
  tile.draggable     = true;
  tile.dataset.metal = metal.id;
  tile.innerHTML     = `
    <span class="disp-metal-sym" style="background:${metal.color}">${metal.sym}</span>
    <span class="disp-metal-name">${metal.name}</span>`;

  // Mouse drag
  tile.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', metal.id);
    tile.classList.add('dragging');
  });
  tile.addEventListener('dragend', () => tile.classList.remove('dragging'));

  // Touch drag
  tile.addEventListener('touchstart', () => {
    dispDragMetal = metal.id;
    tile.classList.add('dragging');
  }, { passive: true });
  tile.addEventListener('touchend', e => {
    tile.classList.remove('dragging');
    if (!dispDragMetal) return;
    const touch = e.changedTouches[0];
    const el    = document.elementFromPoint(touch.clientX, touch.clientY);
    if (el && dispDropZone.contains(el)) handleDispDrop(dispDragMetal);
    dispDragMetal = null;
  }, { passive: true });

  dispMetalGrid.appendChild(tile);
});

// ── Drop zone ────────────────────────────────────────────────────────────
dispDropZone.addEventListener('dragover',  e => { e.preventDefault(); dispDropZone.classList.add('drag-over'); });
dispDropZone.addEventListener('dragleave', ()  => dispDropZone.classList.remove('drag-over'));
dispDropZone.addEventListener('drop', e => {
  e.preventDefault();
  dispDropZone.classList.remove('drag-over');
  handleDispDrop(e.dataTransfer.getData('text/plain'));
});

function handleDispDrop(metalId) {
  // Find matching pair in data
  const pair = DISPLACEMENT_PAIRS.find(
    p => p.metal === metalId && p.solution === dispCurrentSol.id
  );

  if (!pair) {
    dispResultName.textContent   = 'No data for this combination.';
    dispResultName.style.display = '';
    return;
  }

  // Animate the beaker
  if (pair.reacts) {
    // Fade solution colour toward final colour
    dispLiquid.setAttribute('fill', pair.finalColor);
    // Show deposit
    dispDeposit.style.background = pair.depositColor;
    dispDeposit.style.opacity    = '1';
    playSound('bubble');
  } else {
    // No visible change — flash the beaker briefly
    dispDropZone.classList.add('no-reaction-flash');
    setTimeout(() => dispDropZone.classList.remove('no-reaction-flash'), 700);
    playSound('fizz');
    setTimeout(stopSound, 300);
  }

  // Show result
  dispResultName.textContent   = pair.metal === dispCurrentSol.id ? '' : pair.metalName + ' in ' + pair.solutionName;
  dispResultName.style.display = '';

  dispObsList.innerHTML = '';
  [pair.observation, pair.inference].forEach(txt => {
    const li = document.createElement('li');
    li.textContent = txt;
    dispObsList.appendChild(li);
  });
  dispObsList.style.display = '';

  // Reuse renderEquations from script.js
  renderEquations([{
    word:     pair.word,
    equation: pair.equation,
    ionic:    pair.ionic,
  }], dispEqList);
  dispEqList.style.display = '';
}

function resetDisplacement() {
  dispDeposit.style.opacity    = '0';
  dispResultName.style.display = 'none';
  dispObsList.innerHTML        = '';
  dispObsList.style.display    = 'none';
  dispEqList.innerHTML         = '';
  dispEqList.style.display     = 'none';
  dispCurrentMetal = null;
}

dispResetBtn.addEventListener('click', () => {
  resetDisplacement();
  dispLiquid.setAttribute('fill', dispCurrentSol.color);
});

// ═══════════════════════════════════════════════════════════════════════════
// 8. REACTIVITY SERIES STRIP
// ═══════════════════════════════════════════════════════════════════════════
// Render the fixed reference strip. Each element is draggable so the student
// can rearrange it to test their understanding — a "reveal order" button
// resets it to the correct sequence.

let seriesOrder = [...REACTIVITY_SERIES]; // working copy

function renderReactivityStrip() {
  reactivityStrip.innerHTML = '';
  seriesOrder.forEach((item, i) => {
    const chip = document.createElement('div');
    chip.className         = 'series-chip';
    chip.draggable         = true;
    chip.dataset.sym       = item.sym;
    chip.dataset.index     = i;
    chip.innerHTML = `<span class="series-sym">${item.sym}</span><span class="series-name">${item.name}</span>`;

    // Allow reordering by drag
    chip.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', i.toString());
      chip.classList.add('dragging');
    });
    chip.addEventListener('dragend', () => chip.classList.remove('dragging'));
    chip.addEventListener('dragover', e => e.preventDefault());
    chip.addEventListener('drop', e => {
      e.preventDefault();
      const fromIdx = parseInt(e.dataTransfer.getData('text/plain'));
      const toIdx   = i;
      if (fromIdx === toIdx) return;
      // Swap
      const moved = seriesOrder.splice(fromIdx, 1)[0];
      seriesOrder.splice(toIdx, 0, moved);
      renderReactivityStrip();
    });

    reactivityStrip.appendChild(chip);
  });
}

// "Reveal correct order" button
document.getElementById('series-reveal-btn').addEventListener('click', () => {
  seriesOrder = [...REACTIVITY_SERIES];
  renderReactivityStrip();
  playSound('pop');
});

// Shuffle button — scramble the strip for a practice challenge
document.getElementById('series-shuffle-btn').addEventListener('click', () => {
  seriesOrder = [...REACTIVITY_SERIES].sort(() => Math.random() - 0.5);
  renderReactivityStrip();
});

// ═══════════════════════════════════════════════════════════════════════════
// 9. INIT
// ═══════════════════════════════════════════════════════════════════════════

elecResultPanel.style.display = 'none';
eplatePanel.style.display     = 'none';
dispPanel.style.display       = 'none';    // electrolysis shown first
renderReactivityStrip();
dispResultName.style.display  = 'none';
dispObsList.style.display     = 'none';
dispEqList.style.display      = 'none';
