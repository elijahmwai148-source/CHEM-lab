// js/labs/flame-test.js — Maabara
// Flame Tests & Burning in Air lab.
// All flame colour changes go through js/ui/flame.js — this file never
// touches --flame-color or --wire-flame-color directly.
// Reads: FLAME_TEST_DATA, FLAME_DATA, BURNING_DATA, BURN_DATA, MYSTERY_POOL
//        getFlameColor (flameColors.js), flame-tests.js
// Calls: setFlameColor, clearFlame, setBunsenMode (flame.js)
//        playSound, stopSound (state.js)
//        renderEquations (panel.js)

(function () {

  // ── State ──────────────────────────────────────────────────────────────
  let airHoleOpen  = true;
  let ftDragTarget = null;
  let mysteryId    = null;
  let mysteryScore = 0;
  let mysteryTotal = 0;
  let cobaltGlass  = false;
  let _mounted     = false;   // guard: attach listeners only on first mount

  // ── DOM refs ───────────────────────────────────────────────────────────
  let ftFlameWrap, ftDropZone, ftResultName, ftObsList, ftEqList,
      ftHint, airHoleBtn, ftResetBtn, ftSampleGrid, burnGrid,
      ftPlaceholder, mysteryChoices, mysteryFeedback,
      mysteryScoreEl, newMysteryBtn;
  let cobaltToggleBtn = null;
  let cobaltOverlay   = null;

  // ── Build sample tiles ─────────────────────────────────────────────────
  function buildTile(item, gridEl) {
    const tile = document.createElement('div');
    tile.className = 'ft-sample';
    tile.draggable = true;
    tile.dataset.sampleId = item.id;
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.setAttribute('aria-label', item.name + ' — drag to flame');
    const dot = item.flameColor || '#aaaaaa';
    tile.innerHTML = `<span class="ft-dot" style="background:${dot}"></span><span class="ft-sample-name">${item.name}</span>`;
    tile.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', item.id); tile.classList.add('dragging'); });
    tile.addEventListener('dragend', () => tile.classList.remove('dragging'));
    tile.addEventListener('touchstart', () => { ftDragTarget = tile; tile.classList.add('dragging'); }, { passive: true });
    tile.addEventListener('touchend', e => {
      tile.classList.remove('dragging');
      if (!ftDragTarget) return;
      const touch = e.changedTouches[0];
      const el    = document.elementFromPoint(touch.clientX, touch.clientY);
      if (el && ftDropZone && ftDropZone.contains(el)) handleDrop(item.id);
      ftDragTarget = null;
    }, { passive: true });
    gridEl.appendChild(tile);
  }

  // ── Bunsen flame ───────────────────────────────────────────────────────
  function updateBunsen() {
    setBunsenMode(airHoleOpen);
    const btn = airHoleBtn;
    if (!btn) return;
    if (airHoleOpen) {
      btn.textContent = 'Air hole: open 🔵';
      btn.className   = 'air-hole-btn btn-blue';
    } else {
      btn.textContent = 'Air hole: closed 🟡';
      btn.className   = 'air-hole-btn btn-yellow';
    }
  }

  // ── Cobalt glass ───────────────────────────────────────────────────────
  function toggleCobalt() {
    cobaltGlass = !cobaltGlass;
    cobaltToggleBtn.textContent   = cobaltGlass ? 'Cobalt glass: on 🔵' : 'Cobalt glass: off';
    cobaltOverlay.style.display   = cobaltGlass ? '' : 'none';
    if (ftDropZone.dataset.activeSample) showResult(ftDropZone.dataset.activeSample);
  }

  // ── Drop handling ──────────────────────────────────────────────────────
  function handleDrop(id) {
    ftDropZone.dataset.activeSample = id;
    showResult(id);
  }

  // ── Show result ────────────────────────────────────────────────────────
  function showResult(id) {
    const data = FLAME_DATA[id] || BURN_DATA[id];
    if (!data) return;
    const isBurning = !!BURN_DATA[id];

    if (!data.flameColor && !data.noColor) {
      console.warn(`[Maabara] flame-test: "${id}" has no flameColor and noColor is not set.`);
    }

    // ── Flame colour via flame.js ─────────────────────────────────────
    if (data.noColor || !data.flameColor) {
      clearFlame();
    } else {
      // Pass the element symbol so flame.js can look up colour + label text
      // from FLAME_COLORS.  Falls back gracefully if symbol is missing.
      setFlameColor(data.symbol || null);
    }

    // ── Cobalt glass toggle visibility ───────────────────────────────
    cobaltToggleBtn.style.display = id === 'k-salt' ? '' : 'none';

    // ── Special effects ──────────────────────────────────────────────
    if (id === 'magnesium') {
      ftFlameWrap.classList.add('mg-flash');
      setTimeout(() => ftFlameWrap.classList.remove('mg-flash'), 800);
    }

    // ── Sound ────────────────────────────────────────────────────────
    playSound(id === 'magnesium' || id === 'hydrogen' ? 'pop' : 'bubble');

    // ── Hints ────────────────────────────────────────────────────────
    if (!isBurning && !airHoleOpen) {
      ftHint.textContent   = 'Hint: open the air hole for a blue non-luminous flame — flame tests only work with a hot, roaring blue flame.';
      ftHint.className     = 'ft-hint-warn';
      ftHint.style.display = '';
    } else if (data.weakColor) {
      ftHint.textContent   = 'No clear flame colour. Use the wet chemical test instead.';
      ftHint.className     = 'ft-hint-info';
      ftHint.style.display = '';
    } else if (data.noColor) {
      ftHint.textContent   = 'No visible flame colour. Use an alternative test.';
      ftHint.className     = 'ft-hint-info';
      ftHint.style.display = '';
    } else {
      const fc = getFlameColor(data.symbol || '');
      const note = fc.known
        ? 'Flame colour: ' + fc.note + (data.wavelength ? ' (' + data.wavelength + ')' : '')
        : 'This element has no reliable flame color.';
      ftHint.textContent   = note;
      ftHint.className     = fc.known ? 'ft-hint-info' : 'ft-hint-warn';
      ftHint.style.display = '';
    }

    // ── Result panel ──────────────────────────────────────────────────
    ftResultName.textContent   = data.name + ' — ' + data.colorName;
    ftResultName.style.display = '';
    if (ftPlaceholder) ftPlaceholder.style.display = 'none';

    ftObsList.innerHTML = '';
    const obs = [data.observation || data.reason];
    if (data.product)     obs.push('Product: ' + data.product);
    if (data.warning)     obs.push(data.warning);
    if (data.ventilation) obs.push('⚠ Perform in a well-ventilated room or fume cupboard.');
    if (!isBurning && !data.noColor && !data.weakColor)
      obs.push('Ion responsible: ' + data.ion + ' (' + (data.wavelength || '') + ')');
    if (data.cobaltNote && cobaltGlass) obs.push('🔵 Cobalt glass: ' + data.cobaltNote);

    obs.forEach(o => { const li = document.createElement('li'); li.innerHTML = o; ftObsList.appendChild(li); });
    ftObsList.style.display = '';

    if (data.equation) {
      renderEquations([{ word: data.word, equation: data.equation }], ftEqList);
      ftEqList.style.display = '';
    } else {
      ftEqList.innerHTML = ''; ftEqList.style.display = 'none';
    }
  }

  // ── Reset ──────────────────────────────────────────────────────────────
  function reset() {
    delete ftDropZone.dataset.activeSample;
    clearFlame();
    ftHint.style.display       = 'none';
    ftResultName.style.display = 'none';
    ftObsList.innerHTML        = '';
    ftObsList.style.display    = 'none';
    ftEqList.innerHTML         = '';
    ftEqList.style.display     = 'none';
    if (ftPlaceholder) ftPlaceholder.style.display = '';
    cobaltToggleBtn.style.display = 'none';
    cobaltGlass = false;
    cobaltOverlay.style.display   = 'none';
    cobaltToggleBtn.textContent   = 'Cobalt glass: off';
    stopSound();
  }

  // ── Mystery mode ───────────────────────────────────────────────────────
  function startMystery() {
    mysteryId = MYSTERY_POOL[Math.floor(Math.random() * MYSTERY_POOL.length)];
    mysteryTotal++;
    ftDropZone.dataset.activeSample = mysteryId;
    showResult(mysteryId);
    ftResultName.textContent = 'Unknown salt — observe the colour and identify the ion.';
    mysteryChoices.innerHTML = '';
    FLAME_TEST_DATA.filter(d => !d.noColor && !d.weakColor).forEach(d => {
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
    const right = FLAME_DATA[mysteryId];
    if (chosenId === mysteryId) {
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
    mysteryScoreEl.textContent = mysteryTotal ? `Score: ${mysteryScore} / ${mysteryTotal}` : '';
  }

  // ── mount / unmount ────────────────────────────────────────────────────
  function mount(panelEl) {
    ftFlameWrap   = panelEl.querySelector('#ft-flame-wrap');
    ftDropZone    = panelEl.querySelector('#ft-drop-zone');
    ftResultName  = panelEl.querySelector('#ft-result-name');
    ftObsList     = panelEl.querySelector('#ft-obs-list');
    ftEqList      = panelEl.querySelector('#ft-eq-list');
    ftHint        = panelEl.querySelector('#ft-hint');
    airHoleBtn    = panelEl.querySelector('#air-hole-btn');
    ftResetBtn    = panelEl.querySelector('#ft-reset-btn');
    ftSampleGrid  = panelEl.querySelector('#ft-sample-grid');
    burnGrid      = panelEl.querySelector('#ft-burn-grid');
    ftPlaceholder = panelEl.querySelector('#ft-placeholder');
    mysteryChoices  = panelEl.querySelector('#mystery-choices');
    mysteryFeedback = panelEl.querySelector('#mystery-feedback');
    mysteryScoreEl  = panelEl.querySelector('#mystery-score');
    newMysteryBtn   = panelEl.querySelector('#new-mystery-btn');

    const benchCol = panelEl.querySelector('#ft-bench-col');

    // Build cobalt glass toggle + overlay if not already in DOM
    if (!panelEl.querySelector('#ft-cobalt-btn')) {
      cobaltToggleBtn = document.createElement('button');
      cobaltToggleBtn.id          = 'ft-cobalt-btn';
      cobaltToggleBtn.className   = 'air-hole-btn btn-blue';
      cobaltToggleBtn.textContent = 'Cobalt glass: off';
      cobaltToggleBtn.style.display = 'none';
      cobaltToggleBtn.addEventListener('click', toggleCobalt);
      benchCol.insertBefore(cobaltToggleBtn, ftResetBtn);
    } else {
      cobaltToggleBtn = panelEl.querySelector('#ft-cobalt-btn');
    }

    if (!panelEl.querySelector('#ft-cobalt-overlay')) {
      cobaltOverlay = document.createElement('div');
      cobaltOverlay.id = 'ft-cobalt-overlay';
      cobaltOverlay.style.display = 'none';
      ftFlameWrap.appendChild(cobaltOverlay);
    } else {
      cobaltOverlay = panelEl.querySelector('#ft-cobalt-overlay');
    }

    // Build sample tiles once
    if (!ftSampleGrid.children.length)
      FLAME_TEST_DATA.forEach(d => buildTile(d, ftSampleGrid));
    if (!burnGrid.children.length)
      BURNING_DATA.forEach(d => buildTile(d, burnGrid));

    // Wire events only once
    if (!_mounted) {
      _mounted = true;

      airHoleBtn.addEventListener('click', () => {
        airHoleOpen = !airHoleOpen;
        updateBunsen();
        if (ftDropZone.dataset.activeSample) showResult(ftDropZone.dataset.activeSample);
      });

      ftDropZone.addEventListener('dragover',  e => { e.preventDefault(); ftDropZone.classList.add('drag-over'); });
      ftDropZone.addEventListener('dragleave', ()  => ftDropZone.classList.remove('drag-over'));
      ftDropZone.addEventListener('drop', e => { e.preventDefault(); ftDropZone.classList.remove('drag-over'); handleDrop(e.dataTransfer.getData('text/plain')); });

      ftResetBtn.addEventListener('click', reset);
      newMysteryBtn.addEventListener('click', startMystery);
    }

    updateBunsen();
    reset();
  }

  function unmount() { stopSound(); }

  NAV.register({ id: 'flame-tests', title: '🔥 Flame Tests', mount, unmount });

})();
