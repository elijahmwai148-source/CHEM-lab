// qual-ui.js — Maabara
// All logic for the Qualitative Analysis activity.
// Reads data from qual-data.js (loaded first).
// Reuses playSound(), stopSound() from script.js.

// ═══════════════════════════════════════════════════════════════════════════
// 1. STATE
// ═══════════════════════════════════════════════════════════════════════════

let qaMode       = 'free';    // 'free' | 'mystery'
let qaExcess     = false;     // whether excess reagent is being added
let currentUnk   = null;      // current mystery unknown object
let qaScore      = 0;
let qaTotal      = 0;

// Results accumulated in free mode — array of result objects to display
let qaResults    = [];

// ═══════════════════════════════════════════════════════════════════════════
// 2. DOM REFERENCES
// ═══════════════════════════════════════════════════════════════════════════

const qaReagentGrid  = document.getElementById('qa-reagent-grid');
const qaTestTube     = document.getElementById('qa-test-tube');
const qaLiquid       = document.getElementById('qa-liquid');
const qaPptEl        = document.getElementById('qa-ppt');
const qaDropZone     = document.getElementById('qa-drop-zone');
const qaResultsBody  = document.getElementById('qa-results-body');
const qaResultTable  = document.getElementById('qa-result-table');
const qaResetBtn     = document.getElementById('qa-reset-btn');
const qaExcessToggle = document.getElementById('qa-excess-toggle');
const qaModeGroup    = document.getElementById('qa-sub-mode');
const qaUnkLabel     = document.getElementById('qa-unk-label');
const qaInferPanel   = document.getElementById('qa-infer-panel');
const qaInferList    = document.getElementById('qa-infer-list');
const qaScoreEl      = document.getElementById('qa-score');
const qaMysteryBtn   = document.getElementById('qa-mystery-btn');
const qaMysteryPanel = document.getElementById('qa-mystery-panel');
const qaCationChoices= document.getElementById('qa-cation-choices');
const qaAnionChoices = document.getElementById('qa-anion-choices');
const qaMysFeedback  = document.getElementById('qa-mys-feedback');

// ═══════════════════════════════════════════════════════════════════════════
// 3. BUILD REAGENT SHELF
// ═══════════════════════════════════════════════════════════════════════════

REAGENTS.forEach(r => {
  const tile = document.createElement('div');
  tile.className     = 'qa-reagent';
  tile.draggable     = true;
  tile.dataset.reagId = r.id;
  tile.setAttribute('role', 'button');
  tile.setAttribute('tabindex', '0');
  tile.setAttribute('aria-label', r.name + ' — ' + r.desc);

  tile.innerHTML = `
    <span class="qa-reagent-dot" style="background:${r.color}"></span>
    <span class="qa-reagent-name">${r.name}</span>
    <span class="app-tooltip">${r.desc}</span>`;

  // Mouse drag
  tile.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', r.id);
    tile.classList.add('dragging');
  });
  tile.addEventListener('dragend', () => tile.classList.remove('dragging'));

  // Touch drag
  let qaDragTarget = null;
  tile.addEventListener('touchstart', () => {
    qaDragTarget = r.id;
    tile.classList.add('dragging');
  }, { passive: true });
  tile.addEventListener('touchend', e => {
    tile.classList.remove('dragging');
    if (!qaDragTarget) return;
    const touch = e.changedTouches[0];
    const el    = document.elementFromPoint(touch.clientX, touch.clientY);
    if (el && qaDropZone.contains(el)) handleReagentDrop(qaDragTarget);
    qaDragTarget = null;
  }, { passive: true });

  qaReagentGrid.appendChild(tile);
});

// ═══════════════════════════════════════════════════════════════════════════
// 4. DROP ZONE
// ═══════════════════════════════════════════════════════════════════════════

qaDropZone.addEventListener('dragover',  e => { e.preventDefault(); qaDropZone.classList.add('drag-over'); });
qaDropZone.addEventListener('dragleave', ()  => qaDropZone.classList.remove('drag-over'));
qaDropZone.addEventListener('drop', e => {
  e.preventDefault();
  qaDropZone.classList.remove('drag-over');
  handleReagentDrop(e.dataTransfer.getData('text/plain'));
});

// ═══════════════════════════════════════════════════════════════════════════
// 5. REAGENT DROP HANDLER
// ═══════════════════════════════════════════════════════════════════════════

function handleReagentDrop(reagId) {
  if (!reagId) return;

  // In mystery mode, the unknown is the currentUnk; in free mode show all.
  if (qaMode === 'mystery' && !currentUnk) {
    showQaMessage('Start a mystery challenge first — press "New unknown".');
    return;
  }

  // Gather all matching results for this reagent across all data sets.
  const hits = [];

  if (qaMode === 'mystery') {
    // Only show results for the hidden cation/anion
    hits.push(...getCationResults(currentUnk.cation, reagId));
    hits.push(...getAnionResults(currentUnk.anion, reagId));
    hits.push(...getGasResults(reagId));
  } else {
    // Free mode: show all cations and anions that react with this reagent
    CATION_TESTS.forEach(c => hits.push(...getCationResults(c.id, reagId)));
    ANION_TESTS.forEach(a  => hits.push(...getAnionResults(a.id, reagId)));
    hits.push(...getGasResults(reagId));
  }

  if (!hits.length) {
    showQaMessage('No visible reaction with ' + (REAGENT[reagId]?.name || reagId) + '.');
    return;
  }

  // Pick the most visually interesting hit to animate the test tube.
  const primary = hits[0];
  animateTestTube(primary);
  playSound('bubble');

  // Accumulate results and render table.
  hits.forEach(h => qaResults.push(h));
  renderResultTable();

  // In mystery mode, populate the inference panel
  if (qaMode === 'mystery') renderInferences();
}

// ── Result builders ────────────────────────────────────────────────────────

function getCationResults(cationId, reagId) {
  const cation = CATION[cationId];
  if (!cation) return [];
  const results = [];

  if (reagId === 'naoh' && cation.naoh) {
    const r = cation.naoh;
    const data = qaExcess && r.excessObs
      ? { obs: r.excessObs, inf: r.excess, ionic: r.excessIonic || r.ionic, color: r.excessColor || r.pptColor }
      : { obs: r.observation, inf: r.inference, ionic: r.ionic, color: r.pptColor };
    results.push({ reagent: 'NaOH(aq)', ion: cation.name, ...data, type: 'cation' });
  }

  if (reagId === 'nh3' && cation.nh3) {
    const r = cation.nh3;
    const data = qaExcess && r.excessObs
      ? { obs: r.excessObs, inf: r.excess, ionic: r.excessIonic || r.ionic, color: r.excessColor || r.pptColor }
      : { obs: r.observation, inf: r.inference, ionic: r.ionic, color: r.pptColor };
    results.push({ reagent: 'NH₃(aq)', ion: cation.name, ...data, type: 'cation' });
  }

  return results;
}

function getAnionResults(anionId, reagId) {
  const anion = ANION[anionId];
  if (!anion || anion.reagent !== reagId) return [];
  return [{
    reagent: REAGENT[reagId]?.name || reagId,
    ion:     anion.name,
    obs:     anion.observation,
    inf:     anion.inference,
    ionic:   anion.ionic,
    color:   anion.pptColor,
    note:    anion.note,
    type:    'anion',
  }];
}

function getGasResults(reagId) {
  return GAS_TESTS
    .filter(g => g.reagent === reagId)
    .map(g => ({
      reagent: REAGENT[reagId]?.name || reagId,
      ion:     g.name,
      obs:     g.observation,
      inf:     g.inference,
      ionic:   g.ionic,
      color:   null,
      type:    'gas',
    }));
}

// ═══════════════════════════════════════════════════════════════════════════
// 6. ANIMATE TEST TUBE
// ═══════════════════════════════════════════════════════════════════════════
// Changes the precipitate colour and triggers a brief CSS animation.

function animateTestTube(result) {
  if (result.color) {
    qaPptEl.style.background = result.color;
    qaPptEl.style.opacity    = '1';
  }
  // Ripple animation: add class then remove to allow re-triggering.
  void qaDropZone.offsetWidth;
  qaDropZone.classList.add('drop-ripple');
  setTimeout(() => qaDropZone.classList.remove('drop-ripple'), 700);
}

// ═══════════════════════════════════════════════════════════════════════════
// 7. RENDER RESULTS TABLE
// ═══════════════════════════════════════════════════════════════════════════

function renderResultTable() {
  qaResultTable.style.display = '';
  qaResultsBody.innerHTML = '';

  qaResults.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.reagent}</td>
      <td>${r.obs}</td>
      <td>${r.inf}</td>
      <td class="eq-symbol">${r.ionic}</td>`;
    qaResultsBody.appendChild(tr);
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 8. MYSTERY MODE — INFERENCES
// ═══════════════════════════════════════════════════════════════════════════
// Builds a running "what we know so far" list from the results.

function renderInferences() {
  if (!qaResults.length) return;
  qaInferPanel.style.display = '';
  qaInferList.innerHTML = '';

  // Deduplicate inferences.
  const seen = new Set();
  qaResults.forEach(r => {
    const key = r.inf;
    if (!seen.has(key)) {
      seen.add(key);
      const li = document.createElement('li');
      li.textContent = r.inf;
      qaInferList.appendChild(li);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 9. MYSTERY MODE — IDENTIFICATION QUIZ
// ═══════════════════════════════════════════════════════════════════════════

function startMystery() {
  // Pick a random unknown.
  currentUnk = QA_UNKNOWNS[Math.floor(Math.random() * QA_UNKNOWNS.length)];
  qaTotal++;
  resetTestTube();

  // Show the unknown label.
  qaUnkLabel.textContent   = currentUnk.label + ' — test it with the reagents.';
  qaUnkLabel.style.display = '';

  // Build cation choice buttons.
  qaCationChoices.innerHTML = '';
  CATION_TESTS.forEach(c => {
    const btn = document.createElement('button');
    btn.className   = 'qa-choice';
    btn.textContent = c.name + ' (' + c.fullName + ')';
    btn.addEventListener('click', () => checkCation(c.id));
    qaCationChoices.appendChild(btn);
  });

  // Build anion choice buttons.
  qaAnionChoices.innerHTML = '';
  ANION_TESTS.forEach(a => {
    const btn = document.createElement('button');
    btn.className   = 'qa-choice';
    btn.textContent = a.name + ' (' + a.fullName + ')';
    btn.addEventListener('click', () => checkAnion(a.id));
    qaAnionChoices.appendChild(btn);
  });

  qaMysFeedback.textContent = '';
  qaMysFeedback.className   = 'qa-feedback';
  qaMysteryPanel.style.display = '';
  qaInferPanel.style.display   = 'none';
  qaInferList.innerHTML        = '';
  updateQaScore();
}

function checkCation(chosenId) {
  const correct = chosenId === currentUnk.cation;
  if (correct) {
    qaScore++;
    qaMysFeedback.textContent = '✓ Cation correct — ' + CATION[currentUnk.cation].name + '. Now identify the anion.';
    qaMysFeedback.className   = 'qa-feedback correct';
    playSound('pop');
  } else {
    qaMysFeedback.textContent = '✗ Not quite. Test further — add NaOH and NH₃ and observe carefully.';
    qaMysFeedback.className   = 'qa-feedback wrong';
    playSound('bubble');
  }
  // Disable cation buttons after one attempt.
  qaCationChoices.querySelectorAll('.qa-choice').forEach(b => b.disabled = true);
  updateQaScore();
}

function checkAnion(chosenId) {
  const correct = chosenId === currentUnk.anion;
  if (correct) {
    qaScore++;
    qaMysFeedback.textContent += ' ✓ Anion correct — ' + ANION[currentUnk.anion].name + '. Well done!';
    qaMysFeedback.className   = 'qa-feedback correct';
    playSound('pop');
  } else {
    qaMysFeedback.textContent += ' ✗ Anion not quite right — add the anion reagents and observe.';
    qaMysFeedback.className   = 'qa-feedback wrong';
    playSound('bubble');
  }
  qaAnionChoices.querySelectorAll('.qa-choice').forEach(b => b.disabled = true);
  updateQaScore();
}

function updateQaScore() {
  qaScoreEl.textContent = qaTotal ? `Score: ${qaScore} / ${qaTotal * 2} (cation + anion)` : '';
}

qaMysteryBtn.addEventListener('click', () => {
  qaMode = 'mystery';
  startMystery();
});

// ═══════════════════════════════════════════════════════════════════════════
// 10. EXCESS TOGGLE
// ═══════════════════════════════════════════════════════════════════════════

qaExcessToggle.addEventListener('change', () => {
  qaExcess = qaExcessToggle.checked;
});

// ═══════════════════════════════════════════════════════════════════════════
// 11. SUB-MODE TOGGLE (Free / Mystery)
// ═══════════════════════════════════════════════════════════════════════════

document.querySelectorAll('.qa-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.qa-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    qaMode = btn.dataset.qamode;
    qaMysteryPanel.style.display = qaMode === 'mystery' ? '' : 'none';
    if (qaMode === 'mystery' && !currentUnk) startMystery();
    resetTestTube();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 12. RESET
// ═══════════════════════════════════════════════════════════════════════════

function resetTestTube() {
  qaResults     = [];
  qaPptEl.style.opacity = '0';
  qaResultTable.style.display = 'none';
  qaResultsBody.innerHTML     = '';
  qaInferPanel.style.display  = 'none';
  qaInferList.innerHTML       = '';
  stopSound();
}

qaResetBtn.addEventListener('click', resetTestTube);

function showQaMessage(msg) {
  // Temporarily show a message in the feedback area.
  qaMysFeedback.textContent = msg;
  qaMysFeedback.className   = 'qa-feedback';
  setTimeout(() => { if (qaMysFeedback.textContent === msg) qaMysFeedback.textContent = ''; }, 3000);
}

// ═══════════════════════════════════════════════════════════════════════════
// 13. INIT
// ═══════════════════════════════════════════════════════════════════════════

qaResultTable.style.display  = 'none';
qaMysteryPanel.style.display = 'none';
qaInferPanel.style.display   = 'none';
qaUnkLabel.style.display     = 'none';
