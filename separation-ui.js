// separation-ui.js — Maabara
// Handles: apparatus shelf with tooltips, practical step-checker,
//          safety/hazard panel, hazard-sign quiz.
// Reads data from separation-data.js (loaded first).
// Reuses playSound() from script.js.

// ═══════════════════════════════════════════════════════════════════════════
// 1. STATE
// ═══════════════════════════════════════════════════════════════════════════

let currentPrac   = null;  // id of the active practical
let currentStep   = 0;     // index of the next step to complete
let sepDragTarget = null;  // apparatus tile being dragged (touch)
let sepMode       = 'practical'; // 'practical' | 'safety'

// ═══════════════════════════════════════════════════════════════════════════
// 2. DOM REFERENCES
// ═══════════════════════════════════════════════════════════════════════════

const sepAppGrid    = document.getElementById('sep-app-grid');
const sepPracList   = document.getElementById('sep-prac-list');
const sepWorkspace  = document.getElementById('sep-drop-zone');  // has class sep-workspace
const sepDropZone   = document.getElementById('sep-drop-zone');
const sepStepLabel  = document.getElementById('sep-step-label');
const sepHint       = document.getElementById('sep-hint');
const sepSafety     = document.getElementById('sep-safety-msg');
const sepProgress   = document.getElementById('sep-progress');
const sepResult     = document.getElementById('sep-result');
const sepResetBtn   = document.getElementById('sep-reset-btn');
const sepModeGroup  = document.getElementById('sep-mode-group');
const safetyPanel   = document.getElementById('sep-safety-panel');
const practicalPanel= document.getElementById('sep-practical-panel');

// ═══════════════════════════════════════════════════════════════════════════
// 3. APPARATUS SHELF
// ═══════════════════════════════════════════════════════════════════════════

APPARATUS.forEach(app => {
  const tile = document.createElement('div');
  tile.className        = 'app-tile';
  tile.draggable        = true;
  tile.dataset.appId    = app.id;
  tile.setAttribute('role', 'button');
  tile.setAttribute('tabindex', '0');
  tile.setAttribute('aria-label', app.name);

  tile.innerHTML = `
    <span class="app-emoji">${app.emoji}</span>
    <span class="app-name">${app.name}</span>
    <span class="app-tooltip">${app.use}</span>`;

  // Mouse drag
  tile.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', app.id);
    tile.classList.add('dragging');
  });
  tile.addEventListener('dragend', () => tile.classList.remove('dragging'));

  // Touch drag
  tile.addEventListener('touchstart', () => {
    sepDragTarget = tile;
    tile.classList.add('dragging');
  }, { passive: true });

  tile.addEventListener('touchend', e => {
    tile.classList.remove('dragging');
    if (!sepDragTarget) return;
    const touch = e.changedTouches[0];
    const el    = document.elementFromPoint(touch.clientX, touch.clientY);
    if (el && sepDropZone.contains(el)) handleAppDrop(app.id);
    sepDragTarget = null;
  }, { passive: true });

  sepAppGrid.appendChild(tile);
});

// ═══════════════════════════════════════════════════════════════════════════
// 4. PRACTICAL LIST
// ═══════════════════════════════════════════════════════════════════════════

PRACTICALS.forEach(prac => {
  const btn = document.createElement('button');
  btn.className        = 'prac-btn';
  btn.dataset.pracId   = prac.id;
  btn.setAttribute('aria-label', prac.name + ' — ' + prac.mixture);
  btn.innerHTML = `<strong>${prac.name}</strong><span class="prac-mixture">${prac.mixture}</span>`;
  btn.addEventListener('click', () => startPractical(prac.id));
  sepPracList.appendChild(btn);
});

// ═══════════════════════════════════════════════════════════════════════════
// 5. PRACTICAL RUNNER
// ═══════════════════════════════════════════════════════════════════════════

function startPractical(id) {
  currentPrac = id;
  currentStep = 0;

  // Highlight selected button
  document.querySelectorAll('.prac-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.pracId === id));

  renderStep();
  sepResult.style.display   = 'none';
  sepResult.textContent     = '';
  sepWorkspace.className    = 'sep-workspace'; // reset animations
}

function renderStep() {
  const prac = PRAC[currentPrac];
  if (!prac) return;

  const step     = prac.steps[currentStep];
  const total    = prac.steps.length;
  const isDone   = currentStep >= total;

  if (isDone) {
    showComplete(prac);
    return;
  }

  // Step label
  sepStepLabel.innerHTML =
    `<span class="step-num">Step ${currentStep + 1} of ${total}</span> ${step.label}`;

  // Progress bar
  sepProgress.style.width = Math.round((currentStep / total) * 100) + '%';
  sepProgress.setAttribute('aria-valuenow', currentStep);
  sepProgress.setAttribute('aria-valuemax', total);

  // Clear hint / safety until needed
  sepHint.style.display   = 'none';
  sepSafety.style.display = 'none';
  sepSafety.textContent   = '';
}

// Drop zone — receives a dragged apparatus tile
sepDropZone.addEventListener('dragover',  e => { e.preventDefault(); sepDropZone.classList.add('drag-over'); });
sepDropZone.addEventListener('dragleave', ()  => sepDropZone.classList.remove('drag-over'));
sepDropZone.addEventListener('drop', e => {
  e.preventDefault();
  sepDropZone.classList.remove('drag-over');
  handleAppDrop(e.dataTransfer.getData('text/plain'));
});

function handleAppDrop(appId) {
  if (!currentPrac) {
    showHint('Pick a practical from the list first.');
    return;
  }

  const prac = PRAC[currentPrac];
  const step = prac.steps[currentStep];

  if (!step) return; // already finished

  if (appId === step.apparatus) {
    // ── Correct apparatus ──────────────────────────────────────────────
    playSound('bubble');

    // Show safety note if present
    if (step.safetyNote) {
      sepSafety.textContent   = '⚠ ' + step.safetyNote;
      sepSafety.style.display = '';
    }

    // Flash the drop zone green
    sepDropZone.classList.add('correct-flash');
    setTimeout(() => sepDropZone.classList.remove('correct-flash'), 600);

    currentStep++;
    renderStep();

  } else {
    // ── Wrong apparatus ────────────────────────────────────────────────
    playSound('fizz');  // brief hiss = negative feedback
    setTimeout(stopSound, 400);

    // Show the hint for the current step
    showHint(step.hint);

    // Flash red
    sepDropZone.classList.add('wrong-flash');
    setTimeout(() => sepDropZone.classList.remove('wrong-flash'), 600);

    // Friendly wrong-apparatus message
    const wrongName = APP[appId] ? APP[appId].name : appId;
    sepSafety.textContent   = `That's the ${wrongName}. It's not quite right for this step.`;
    sepSafety.style.display = '';
  }
}

function showHint(text) {
  sepHint.textContent   = '💡 ' + text;
  sepHint.style.display = '';
}

function showComplete(prac) {
  // Progress bar full
  sepProgress.style.width = '100%';

  // Celebration sound
  playSound('pop');

  // Result text
  sepResult.innerHTML     = `<strong>✓ Done!</strong> ${prac.result}`;
  sepResult.style.display = '';

  // CSS animation on the workspace
  sepWorkspace.classList.add(prac.animation || '');

  // Clear step label
  sepStepLabel.innerHTML = '<span class="step-num">Complete!</span>';
  sepHint.style.display  = 'none';
  sepSafety.style.display= 'none';
}

sepResetBtn.addEventListener('click', () => {
  if (currentPrac) startPractical(currentPrac);
});

// ═══════════════════════════════════════════════════════════════════════════
// 6. SAFETY PANEL — lab rules + hazard sign quiz
// ═══════════════════════════════════════════════════════════════════════════

// ── Build hazard sign cards ───────────────────────────────────────────────
const hazardGrid = document.getElementById('sep-hazard-grid');
HAZARDS.forEach(h => {
  const card = document.createElement('div');
  card.className = 'hazard-card';
  card.style.borderColor = h.color;
  card.innerHTML = `
    <span class="hazard-symbol">${h.symbol}</span>
    <span class="hazard-name" style="color:${h.color}">${h.name}</span>
    <span class="hazard-desc">${h.desc}</span>`;
  hazardGrid.appendChild(card);
});

// ── Build lab rules list ──────────────────────────────────────────────────
const rulesList = document.getElementById('sep-rules-list');
LAB_RULES.forEach(rule => {
  const li = document.createElement('li');
  li.textContent = rule;
  rulesList.appendChild(li);
});

// ── Hazard quiz ───────────────────────────────────────────────────────────
// Show one hazard description; student picks the matching name.
let quizScore = 0;
let quizTotal = 0;
let quizCurrent = null;

const quizDescEl    = document.getElementById('quiz-desc');
const quizChoices   = document.getElementById('quiz-choices');
const quizFeedback  = document.getElementById('quiz-feedback');
const quizScoreEl   = document.getElementById('quiz-score');
const nextQuizBtn   = document.getElementById('next-quiz-btn');

function startQuiz() {
  // Pick a random hazard
  quizCurrent = HAZARDS[Math.floor(Math.random() * HAZARDS.length)];
  quizTotal++;
  quizDescEl.textContent = quizCurrent.desc;

  // Build shuffled choice buttons
  quizChoices.innerHTML = '';
  const shuffled = [...HAZARDS].sort(() => Math.random() - 0.5);
  shuffled.forEach(h => {
    const btn = document.createElement('button');
    btn.className   = 'quiz-choice';
    btn.style.borderColor = h.color;
    btn.innerHTML   = `${h.symbol} ${h.name}`;
    btn.addEventListener('click', () => checkQuiz(h.id));
    quizChoices.appendChild(btn);
  });

  quizFeedback.textContent = '';
  quizFeedback.className   = 'quiz-feedback';
  updateQuizScore();
}

function checkQuiz(chosenId) {
  const correct = chosenId === quizCurrent.id;
  if (correct) {
    quizScore++;
    quizFeedback.textContent = `✓ Correct! That is the ${quizCurrent.name} symbol.`;
    quizFeedback.className   = 'quiz-feedback correct';
    playSound('pop');
  } else {
    quizFeedback.textContent = `✗ Not quite — that was the ${quizCurrent.name} symbol. ${quizCurrent.desc}`;
    quizFeedback.className   = 'quiz-feedback wrong';
    playSound('bubble');
  }
  quizChoices.querySelectorAll('.quiz-choice').forEach(b => b.disabled = true);
  updateQuizScore();
}

function updateQuizScore() {
  quizScoreEl.textContent = quizTotal ? `Score: ${quizScore} / ${quizTotal}` : '';
}

nextQuizBtn.addEventListener('click', startQuiz);

// ═══════════════════════════════════════════════════════════════════════════
// 7. MODE TOGGLE (Practicals ↔ Safety)
// ═══════════════════════════════════════════════════════════════════════════

document.querySelectorAll('.sep-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sep-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    sepMode = btn.dataset.sepmode;
    practicalPanel.style.display = sepMode === 'practical' ? '' : 'none';
    safetyPanel.style.display    = sepMode === 'safety'    ? '' : 'none';
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 8. INIT
// ═══════════════════════════════════════════════════════════════════════════

safetyPanel.style.display = 'none'; // start on practicals tab
