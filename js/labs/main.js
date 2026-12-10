// js/labs/main.js — Maabara
// Beaker lab: shelf, drag-and-drop, reaction engine, effects.
// Reads: CHEMICALS, CHEM (chemicals.js), ENGINE (engine.js)
// Calls: playSound, stopSound (state.js), renderEquations (panel.js)
// Registers with NAV as id='lab'.

(function () {

  // ── State ──────────────────────────────────────────────────────────────
  let beakerContents = [];
  let activeLevel    = 'all';
  let activeTab      = 'metals';
  let dragTarget     = null;
  let lastRemovedId  = null;

  const TAB_TYPES = {
    'metals':      ['metal'],
    'acids-bases': ['acid', 'base'],
    'solutions':   ['water', 'salt-solution'],
    'indicators':  ['indicator'],
  };

  // ── Amount slider popup helpers ────────────────────────────────────────
  let _pendingChemId = null;

  function showAmountSlider(chemId) {
    _pendingChemId = chemId;
    const chem = CHEM[chemId];
    if (!chem || !chem.maxAmount || chem.noAmount) {
      addChemicalWithAmount(chemId, 1);
      return;
    }

    const unit = (chem.type === 'acid' || chem.type === 'base' || chem.type === 'water' || 
                  chem.type === 'salt-solution' || chem.type === 'indicator') ? 'mL' : 'g';

    const slider = document.getElementById('asp-slider');
    const valueEl = document.getElementById('asp-value');
    const unitEl = document.getElementById('asp-unit');
    const popup = document.getElementById('amount-slider-popup');
    const backdrop = document.getElementById('amount-slider-backdrop');

    if (!slider || !popup || !backdrop) return;

    slider.min = 0.5;
    slider.max = chem.maxAmount;
    slider.step = 0.5;
    slider.value = 1;
    valueEl.textContent = '1.0';
    unitEl.textContent = unit;

    backdrop.classList.add('visible');
    popup.classList.add('visible');
    slider.focus();
  }

  function hideAmountSlider() {
    const backdrop = document.getElementById('amount-slider-backdrop');
    const popup = document.getElementById('amount-slider-popup');
    const slider = document.getElementById('asp-slider');
    if (backdrop) backdrop.classList.remove('visible');
    if (popup) popup.classList.remove('visible');
    if (slider) slider.value = 1;  // Reset to default
    _pendingChemId = null;
  }

  function confirmAmount() {
    if (!_pendingChemId) return;
    const slider = document.getElementById('asp-slider');
    if (!slider) return;
    const amount = parseFloat(slider.value) || 1;
    addChemicalWithAmount(_pendingChemId, amount);
    hideAmountSlider();
  }

  // ── DOM refs (resolved inside mount so they exist) ─────────────────────
  let beakerArea, beakerWrap, liquidEl, contentsEl, obsListEl,
      reactionName, resetBtn, shelfGrid, undoBtn, eqListEl;

  // ── Bottle elements (built once, reused across mounts) ─────────────────
  const bottleEls = {};
  let _mounted = false;   // guard: attach listeners only on the first mount

  function buildBottles() {
    if (Object.keys(bottleEls).length) return; // already built
    CHEMICALS.forEach(chem => {
      const div = document.createElement('div');
      div.className = 'bottle';
      div.draggable = true;
      div.dataset.chemical = chem.id;
      div.dataset.levels   = chem.levels.join(',');
      div.dataset.type     = chem.type;
      div.setAttribute('role', 'button');
      div.setAttribute('aria-label', chem.name + ' — drag to beaker');
      div.setAttribute('tabindex', '0');
      div.innerHTML = `
        <svg viewBox="0 0 48 72" aria-hidden="true">
          <rect x="8"  y="20" width="32" height="44" rx="8" ry="8" fill="#e0e0e0" stroke="#aaa" stroke-width="1.5"/>
          <rect x="9"  y="38" width="30" height="25" rx="6" ry="6" fill="${chem.color}"/>
          <rect x="16" y="10" width="16" height="12" rx="4" ry="4" fill="#e0e0e0" stroke="#aaa" stroke-width="1.5"/>
          <rect x="18" y="6"  width="12" height="7"  rx="3" ry="3" fill="#c8a06e"/>
          <rect x="12" y="42" width="24" height="12" rx="3" ry="3" fill="#fff" opacity="0.7"/>
          <text x="24" y="52" text-anchor="middle" font-size="5"
                font-family="Arial,sans-serif" fill="#0d6e6e" font-weight="bold">${chem.symbol}</text>
        </svg>
        <span class="bottle-label">${chem.name}</span>`;

      div.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', chem.id);
        div.classList.add('dragging');
      });
      div.addEventListener('dragend', () => div.classList.remove('dragging'));
      div.addEventListener('touchstart', () => { dragTarget = div; div.classList.add('dragging'); }, { passive: true });
      div.addEventListener('touchend', e => {
        div.classList.remove('dragging');
        if (!dragTarget) return;
        const touch = e.changedTouches[0];
        const el    = document.elementFromPoint(touch.clientX, touch.clientY);
        if (el && beakerArea && beakerArea.contains(el)) addChemical(chem.id);
        dragTarget = null;
      }, { passive: true });

      bottleEls[chem.id] = div;
    });
  }

  // ── Shelf rendering ────────────────────────────────────────────────────
  function renderShelf() {
    if (!shelfGrid) return;
    shelfGrid.innerHTML = '';
    const allowed = TAB_TYPES[activeTab] || [];
    CHEMICALS.forEach(chem => {
      if (!allowed.includes(chem.type)) return;
      if (activeLevel !== 'all' && !chem.levels.includes(activeLevel)) return;
      shelfGrid.appendChild(bottleEls[chem.id]);
    });
    if (!shelfGrid.children.length) {
      const msg = document.createElement('p');
      msg.className = 'shelf-empty';
      msg.textContent = 'No chemicals for this level.';
      shelfGrid.appendChild(msg);
    }
  }

  // ── Add chemical with amount ───────────────────────────────────────────
  function addChemicalWithAmount(id, amount) {
    if (!id) return;
    // If this chemical is already in beaker, combine amounts
    const existing = beakerContents.find(e => e.id === id);
    if (existing) {
      existing.amount += amount;
    } else {
      beakerContents.push({ id, amount });
    }
    renderContents();
    evaluateBeaker();
  }

  // ── Show amount slider when a chemical is dropped ────────────────────
  function addChemical(id) {
    showAmountSlider(id);
  }

  function evaluateBeaker() {
    const { hits, noReactionReason } = ENGINE.evaluate(beakerContents);
    if (!hits.length) {
      if (beakerContents.length >= 2) showNoReaction(noReactionReason);
      return;
    }
    const primary = hits.reduce((b, r) => r.strength > b.strength ? r : b);
    const allObs  = [];
    hits.forEach(r => (r.observations || []).forEach(o => { if (!allObs.includes(o)) allObs.push(o); }));
    applyResult(primary, allObs, hits);
  }

  function applyResult(primary, allObs, allHits) {
    liquidEl.setAttribute('fill', primary.color);
    playEffect(primary.effect, primary.flameColor);
    playSound(primary.sound || 'none');
    reactionName.textContent   = primary.name;
    reactionName.style.display = '';
    document.querySelector('.reaction-placeholder').style.display = 'none';
    obsListEl.innerHTML = '';
    allObs.forEach(obs => { const li = document.createElement('li'); li.textContent = obs; obsListEl.appendChild(li); });
    obsListEl.style.display = '';
    renderEquations(allHits, eqListEl);
  }

  function showNoReaction(reason) {
    reactionName.textContent   = 'No visible reaction';
    reactionName.style.display = '';
    document.querySelector('.reaction-placeholder').style.display = 'none';
    obsListEl.innerHTML = `<li>${reason || 'These substances do not react under normal lab conditions.'}</li>`;
    obsListEl.style.display = '';
  }

  // ── Effects ────────────────────────────────────────────────────────────
  function playEffect(type, flameColor) {
    beakerWrap.querySelectorAll('.bubble,.flame,.explosion-flash,.spark').forEach(el => el.remove());
    beakerWrap.classList.remove('fizzing', 'exploding', 'color-changing');
    if (type === 'fizz') {
      spawnBubbles();
      void beakerWrap.offsetWidth;
      beakerWrap.classList.add('fizzing');
      setTimeout(() => beakerWrap.classList.remove('fizzing'), 1500);
    } else if (type === 'flame') {
      spawnFlame(flameColor || '#ff6a00');
    } else if (type === 'explosion') {
      spawnExplosion();
      void beakerWrap.offsetWidth;
      beakerWrap.classList.add('exploding');
      setTimeout(() => beakerWrap.classList.remove('exploding'), 500);
    } else if (type === 'color-change') {
      void beakerWrap.offsetWidth;
      beakerWrap.classList.add('color-changing');
      setTimeout(() => beakerWrap.classList.remove('color-changing'), 700);
    }
  }

  function spawnBubbles() {
    for (let i = 0; i < 8; i++) {
      const b = document.createElement('div');
      b.className = 'bubble';
      const s = 5 + Math.random() * 9;
      b.style.width = b.style.height = s + 'px';
      b.style.left = (18 + Math.random() * 64) + '%';
      b.style.animationDelay    = (Math.random() * 0.9) + 's';
      b.style.animationDuration = (0.85 + Math.random() * 0.55) + 's';
      beakerWrap.appendChild(b);
    }
    setTimeout(() => beakerWrap.querySelectorAll('.bubble').forEach(el => el.remove()), 4500);
  }

  function spawnFlame(color) {
    const f = document.createElement('div');
    f.className = 'flame';
    f.style.setProperty('--flame-color', color);
    f.style.transition = 'opacity 0.4s';
    beakerWrap.appendChild(f);
    setTimeout(() => { f.style.opacity = '0'; }, 2400);
    setTimeout(() => f.remove(), 2900);
  }

  function spawnExplosion() {
    const flash = document.createElement('div');
    flash.className = 'explosion-flash';
    beakerWrap.appendChild(flash);
    setTimeout(() => flash.remove(), 650);
    for (let i = 0; i < 6; i++) {
      const spark = document.createElement('div');
      spark.className = 'spark';
      const angle = (i / 6) * 2 * Math.PI;
      const dist  = 45 + Math.random() * 30;
      spark.style.setProperty('--sx', Math.cos(angle) * dist + 'px');
      spark.style.setProperty('--sy', Math.sin(angle) * dist + 'px');
      spark.style.animationDelay = (Math.random() * 0.08) + 's';
      beakerWrap.appendChild(spark);
    }
    setTimeout(() => beakerWrap.querySelectorAll('.spark').forEach(el => el.remove()), 750);
  }

  // ── Contents + per-item removal ────────────────────────────────────────
  function renderContents() {
    contentsEl.innerHTML = '';
    beakerContents.forEach((entry, idx) => {
      const id = entry.id;
      const amount = entry.amount;
      const chem = CHEM[id];
      const unit = (chem?.type === 'acid' || chem?.type === 'base' || chem?.type === 'water' || 
                    chem?.type === 'salt-solution' || chem?.type === 'indicator') ? 'mL' : 'g';

      const tag = document.createElement('span');
      tag.className = 'chem-tag';
      const lbl = document.createElement('span');
      lbl.textContent = (chem ? chem.name : id) + ` (${amount.toFixed(1)} ${unit})`;
      tag.appendChild(lbl);
      const x = document.createElement('button');
      x.className = 'chem-tag-remove';
      x.textContent = '×';
      x.setAttribute('aria-label', 'Remove ' + (chem ? chem.name : id));
      x.addEventListener('click', () => removeChemical(idx));
      tag.appendChild(x);
      contentsEl.appendChild(tag);
    });
  }

  function removeChemical(idx) {
    if (idx < 0 || idx >= beakerContents.length) return;
    lastRemovedId = beakerContents[idx];
    undoBtn.style.display = '';
    beakerContents.splice(idx, 1);
    stopSound();
    beakerWrap.querySelectorAll('.bubble,.flame,.explosion-flash,.spark').forEach(el => el.remove());
    beakerWrap.classList.remove('fizzing', 'exploding', 'color-changing');
    renderContents();
    if (!beakerContents.length)         { resetDisplay(); }
    else if (beakerContents.length < 2) { showNoReaction('Add another chemical to see a reaction.'); }
    else                                { evaluateBeaker(); }
  }

  function resetDisplay() {
    liquidEl.setAttribute('fill', 'transparent');
    reactionName.style.display = 'none';
    obsListEl.style.display    = 'none';
    obsListEl.innerHTML        = '';
    eqListEl.style.display     = 'none';
    eqListEl.innerHTML         = '';
    document.querySelector('.reaction-placeholder').style.display = '';
  }

  function resetBeaker() {
    beakerContents = [];
    lastRemovedId  = null;
    if (undoBtn) undoBtn.style.display = 'none';
    stopSound();
    beakerWrap.querySelectorAll('.bubble,.flame,.explosion-flash,.spark').forEach(el => el.remove());
    beakerWrap.classList.remove('fizzing', 'exploding', 'color-changing');
    contentsEl.innerHTML = '';
    resetDisplay();
  }

  // ── mount / unmount ────────────────────────────────────────────────────
  function mount(panelEl) {
    // Create slider popup HTML once (injected into body)
    if (!document.getElementById('amount-slider-popup')) {
      const backdrop = document.createElement('div');
      backdrop.id = 'amount-slider-backdrop';
      backdrop.addEventListener('click', hideAmountSlider);
      document.body.appendChild(backdrop);

      const popup = document.createElement('div');
      popup.id = 'amount-slider-popup';
      popup.innerHTML = `
        <div class="asp-header">Amount</div>
        <div class="asp-slider-row">
          <input type="range" id="asp-slider" min="0.5" max="10" step="0.5" value="1" aria-label="Amount" />
          <div id="asp-value">1</div>
          <div id="asp-unit">g</div>
        </div>
        <div class="asp-actions">
          <button id="asp-btn-cancel" class="asp-btn-cancel">Cancel</button>
          <button id="asp-btn-add" class="asp-btn-add">Add</button>
        </div>
      `;
      document.body.appendChild(popup);
    }

    // Resolve DOM refs inside the panel (safe to re-resolve on every mount)
    beakerArea   = panelEl.querySelector('#beaker-area');
    beakerWrap   = panelEl.querySelector('.beaker-wrap');
    liquidEl     = panelEl.querySelector('#liquid');
    contentsEl   = panelEl.querySelector('#beaker-contents');
    obsListEl    = panelEl.querySelector('#obs-list');
    reactionName = panelEl.querySelector('#reaction-name');
    resetBtn     = panelEl.querySelector('#reset-btn');
    shelfGrid    = panelEl.querySelector('#shelf-grid');
    eqListEl     = panelEl.querySelector('#eq-list');

    // Attach listeners only once — guard prevents accumulation on re-mount
    if (!_mounted) {
      _mounted = true;

      // Level filter buttons (live in header, not inside panelEl)
      document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeLevel = btn.dataset.level;
          renderShelf();
          resetBeaker();
        });
      });

      // Shelf tab buttons
      panelEl.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          panelEl.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeTab = btn.dataset.tab;
          renderShelf();
        });
      });

      // Drop zone
      beakerArea.addEventListener('dragover',  e => { e.preventDefault(); beakerArea.classList.add('drag-over'); });
      beakerArea.addEventListener('dragleave', ()  => beakerArea.classList.remove('drag-over'));
      beakerArea.addEventListener('drop', e => {
        e.preventDefault();
        beakerArea.classList.remove('drag-over');
        addChemical(e.dataTransfer.getData('text/plain'));
      });

      // Reset button
      resetBtn.addEventListener('click', resetBeaker);

      // Undo button (injected once)
      undoBtn = document.createElement('button');
      undoBtn.id          = 'undo-remove-btn';
      undoBtn.textContent = '↩ Undo removal';
      undoBtn.style.display = 'none';
      undoBtn.setAttribute('aria-label', 'Undo last removal');
      contentsEl.insertAdjacentElement('afterend', undoBtn);
      undoBtn.onclick = () => {
        if (!lastRemovedId) return;
        // If lastRemovedId is a full entry object, re-add it; otherwise show slider
        if (typeof lastRemovedId === 'object' && lastRemovedId.id) {
          addChemicalWithAmount(lastRemovedId.id, lastRemovedId.amount);
        } else {
          showAmountSlider(lastRemovedId);
        }
        lastRemovedId = null;
        undoBtn.style.display = 'none';
      };

      // Amount slider buttons — attach once
      const addBtn = document.getElementById('asp-btn-add');
      const cancelBtn = document.getElementById('asp-btn-cancel');
      const slider = document.getElementById('asp-slider');
      const valueEl = document.getElementById('asp-value');
      
      if (addBtn) addBtn.addEventListener('click', confirmAmount);
      if (cancelBtn) cancelBtn.addEventListener('click', hideAmountSlider);
      if (slider) {
        slider.addEventListener('input', () => {
          valueEl.textContent = parseFloat(slider.value).toFixed(1);
        });
      }

      // Close slider on backdrop click
      const backdrop = document.getElementById('amount-slider-backdrop');
      if (backdrop) backdrop.addEventListener('click', hideAmountSlider);

      buildBottles();
    }

    renderShelf();
    resetDisplay();
    reactionName.style.display = 'none';
    obsListEl.style.display    = 'none';
    eqListEl.style.display     = 'none';
  }

  function unmount() {
    stopSound();
  }

  // ── Register with NAV ──────────────────────────────────────────────────
  NAV.register({ id: 'lab', title: '🧪 Lab', mount, unmount });

})();
