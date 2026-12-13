// script.js — Maabara
// Handles: shelf tabs, level filter, drag-and-drop (mouse + touch),
//          rules-based reaction engine, visual effects, Web Audio, mute.
//
// Data comes from three files loaded before this one:
//   chemicals.js  → CHEMICALS array + CHEM lookup object
//   rules.js      → RULES array + EFFECT_RANK table

// ═══════════════════════════════════════════════════════════════════════════
// 1. STATE
// ═══════════════════════════════════════════════════════════════════════════

let beakerContents = [];    // array of chemical ids currently in the beaker
let activeLevel    = 'all'; // current level filter
let activeTab      = 'metals'; // current shelf tab
let dragTarget     = null;  // bottle being dragged (touch only)

// ═══════════════════════════════════════════════════════════════════════════
// 2. DOM REFERENCES
// ═══════════════════════════════════════════════════════════════════════════

const beakerArea    = document.getElementById('beaker-area');
const beakerWrap    = document.querySelector('.beaker-wrap');
const liquidEl      = document.getElementById('liquid');
const contentsEl    = document.getElementById('beaker-contents');
const obsListEl     = document.getElementById('obs-list');
const reactionName  = document.getElementById('reaction-name');
const resetBtn      = document.getElementById('reset-btn');
const muteBtn       = document.getElementById('mute-btn');
const filterBtns    = document.querySelectorAll('.filter-btn');
const shelfGrid     = document.getElementById('shelf-grid');
const tabBtns       = document.querySelectorAll('.tab-btn');

// ═══════════════════════════════════════════════════════════════════════════
// 3. WEB AUDIO ENGINE
// ═══════════════════════════════════════════════════════════════════════════

let audioCtx    = null;
let activeSound = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// ── Mute toggle ─────────────────────────────────────────────────────────
let muted = localStorage.getItem('maabara-muted') === 'true';
updateMuteUI();

function updateMuteUI() {
  muteBtn.textContent = muted ? '🔇' : '🔊';
  muteBtn.classList.toggle('muted', muted);
  muteBtn.setAttribute('aria-label', muted ? 'Unmute sounds' : 'Mute sounds');
}

muteBtn.addEventListener('click', () => {
  muted = !muted;
  localStorage.setItem('maabara-muted', muted);
  updateMuteUI();
  if (muted) stopSound();
});

function stopSound() {
  if (activeSound) {
    try { activeSound.stop(); } catch (e) { /* already stopped */ }
    activeSound = null;
  }
}

// ── Sound generators ────────────────────────────────────────────────────

function playFizz(ctx) {
  // Looping bandpass-filtered white noise = hissy fizz
  const bufSize = ctx.sampleRate * 2;
  const buf     = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data    = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

  const src    = ctx.createBufferSource();
  src.buffer   = buf;
  src.loop     = true;

  const filter = ctx.createBiquadFilter();
  filter.type  = 'bandpass';
  filter.frequency.value = 2200;
  filter.Q.value = 0.8;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.15);

  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start();
  return src; // stored so we can stop it
}

function playPop(ctx) {
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type   = 'sine';
  osc.frequency.setValueAtTime(320, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.18);
  gain.gain.setValueAtTime(0.6, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + 0.25);
}

function playBubble(ctx) {
  for (let i = 0; i < 4; i++) {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    const t    = ctx.currentTime + i * 0.12;
    osc.type   = 'sine';
    osc.frequency.setValueAtTime(300 + i * 40, t);
    osc.frequency.linearRampToValueAtTime(500 + i * 40, t + 0.08);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.12);
  }
}

function playSound(type) {
  if (muted) return;
  const ctx = getAudioCtx();
  stopSound();
  if (type === 'fizz')   activeSound = playFizz(ctx);
  else if (type === 'pop')    playPop(ctx);
  else if (type === 'bubble') playBubble(ctx);
}

// ═══════════════════════════════════════════════════════════════════════════
// 4. SHELF — build bottles from chemicals.js data
// ═══════════════════════════════════════════════════════════════════════════
// Tab → which chemical types to show
const TAB_TYPES = {
  'metals':     ['metal'],
  'acids-bases':['acid', 'base'],
  'solutions':  ['water', 'salt-solution'],
  'indicators': ['indicator'],
};

// Build all bottle elements once at startup and store them.
// renderShelf() then shows/hides based on active tab + level.
const bottleEls = {}; // id → DOM element

CHEMICALS.forEach(chem => {
  const div = document.createElement('div');
  div.className        = 'bottle';
  div.draggable        = true;
  div.dataset.chemical = chem.id;
  div.dataset.levels   = chem.levels.join(',');
  div.dataset.type     = chem.type;
  div.setAttribute('role', 'button');
  div.setAttribute('aria-label', chem.name + ' — drag to beaker');
  div.setAttribute('tabindex', '0');

  div.innerHTML = `
    <svg viewBox="0 0 48 72" aria-hidden="true">
      <rect x="8"  y="20" width="32" height="44" rx="8" ry="8"
            fill="#e0e0e0" stroke="#aaa" stroke-width="1.5"/>
      <rect x="9"  y="38" width="30" height="25" rx="6" ry="6"
            fill="${chem.color}"/>
      <rect x="16" y="10" width="16" height="12" rx="4" ry="4"
            fill="#e0e0e0" stroke="#aaa" stroke-width="1.5"/>
      <rect x="18" y="6"  width="12" height="7"  rx="3" ry="3"
            fill="#c8a06e"/>
      <rect x="12" y="42" width="24" height="12" rx="3" ry="3"
            fill="#fff" opacity="0.7"/>
      <text x="24" y="52" text-anchor="middle"
            font-size="5" font-family="Arial,sans-serif"
            fill="#0d6e6e" font-weight="bold">${chem.symbol}</text>
    </svg>
    <span class="bottle-label">${chem.name}</span>`;

  // Mouse drag
  div.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', chem.id);
    div.classList.add('dragging');
  });
  div.addEventListener('dragend', () => div.classList.remove('dragging'));

  // Touch drag
  div.addEventListener('touchstart', () => {
    dragTarget = div;
    div.classList.add('dragging');
  }, { passive: true });

  div.addEventListener('touchend', e => {
    div.classList.remove('dragging');
    if (!dragTarget) return;
    const touch = e.changedTouches[0];
    const el    = document.elementFromPoint(touch.clientX, touch.clientY);
    if (el && beakerArea.contains(el)) addChemical(chem.id);
    dragTarget = null;
  }, { passive: true });

  bottleEls[chem.id] = div;
});

function renderShelf() {
  shelfGrid.innerHTML = '';
  const allowedTypes = TAB_TYPES[activeTab] || [];

  CHEMICALS.forEach(chem => {
    if (!allowedTypes.includes(chem.type)) return;

    // Level filter
    const levelsOk = activeLevel === 'all' || chem.levels.includes(activeLevel);
    if (!levelsOk) return;

    shelfGrid.appendChild(bottleEls[chem.id]);
  });

  // Show a message if the tab is empty after filtering.
  if (!shelfGrid.children.length) {
    const msg = document.createElement('p');
    msg.className   = 'shelf-empty';
    msg.textContent = 'No chemicals for this level.';
    shelfGrid.appendChild(msg);
  }
}

// ── Shelf tab clicks ─────────────────────────────────────────────────────
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTab = btn.dataset.tab;
    renderShelf();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 5. LEVEL FILTER
// ═══════════════════════════════════════════════════════════════════════════

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeLevel = btn.dataset.level;
    renderShelf();
    resetBeaker();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 6. BEAKER DROP ZONE
// ═══════════════════════════════════════════════════════════════════════════

beakerArea.addEventListener('dragover',  e => { e.preventDefault(); beakerArea.classList.add('drag-over'); });
beakerArea.addEventListener('dragleave', ()  => beakerArea.classList.remove('drag-over'));
beakerArea.addEventListener('drop', e => {
  e.preventDefault();
  beakerArea.classList.remove('drag-over');
  addChemical(e.dataTransfer.getData('text/plain'));
});

// ═══════════════════════════════════════════════════════════════════════════
// 7. REACTION ENGINE  (delegates to ENGINE in engine.js)
// ═══════════════════════════════════════════════════════════════════════════

function addChemical(id) {
  if (!id || beakerContents.includes(id)) return;
  beakerContents.push(id);
  renderContents();
  evaluateBeaker();
}

function evaluateBeaker() {
  // ENGINE.evaluate derives every reaction from chemical properties.
  // It returns { hits[], noReactionReason }.
  const { hits, noReactionReason } = ENGINE.evaluate(beakerContents);

  if (!hits.length) {
    if (beakerContents.length >= 2) showNoReaction(noReactionReason);
    return;
  }

  // Pick the highest-strength hit to drive the visual and sound.
  const primary = hits.reduce((best, r) => r.strength > best.strength ? r : best);

  // Merge all observations from every hit, deduplicated.
  const allObs = [];
  hits.forEach(r => (r.observations || []).forEach(o => {
    if (!allObs.includes(o)) allObs.push(o);
  }));

  applyResult(primary, allObs, hits);
}

function applyResult(primary, allObs, allHits) {
  // 1. Liquid colour — CSS transition handles the smooth fade.
  liquidEl.setAttribute('fill', primary.color);

  // 2. Visual effect.
  playEffect(primary.effect, primary.flameColor);

  // 3. Sound.
  playSound(primary.sound || 'none');

  // 4. Panel — name + observation list.
  reactionName.textContent   = primary.name;
  reactionName.style.display = '';
  document.querySelector('.reaction-placeholder').style.display = 'none';

  obsListEl.innerHTML = '';
  allObs.forEach(obs => {
    const li = document.createElement('li');
    li.textContent = obs;
    obsListEl.appendChild(li);
  });
  obsListEl.style.display = '';

  // 5. Equations — one block per hit that carries an equation field.
  renderEquations(allHits);
}

function showNoReaction(reason) {
  reactionName.textContent   = 'No visible reaction';
  reactionName.style.display = '';
  document.querySelector('.reaction-placeholder').style.display = 'none';

  // Show the specific reason the engine returned, or a generic fallback.
  const text = reason || 'These substances do not react under normal lab conditions.';
  obsListEl.innerHTML     = `<li>${text}</li>`;
  obsListEl.style.display = '';
}

// ═══════════════════════════════════════════════════════════════════════════
// 8. VISUAL EFFECTS
// ═══════════════════════════════════════════════════════════════════════════

function playEffect(type, flameColor) {
  beakerWrap.querySelectorAll('.bubble, .flame, .explosion-flash, .spark')
    .forEach(el => el.remove());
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
    const b    = document.createElement('div');
    b.className = 'bubble';
    const size  = 5 + Math.random() * 9;
    b.style.width             = size + 'px';
    b.style.height            = size + 'px';
    b.style.left              = (18 + Math.random() * 64) + '%';
    b.style.animationDelay    = (Math.random() * 0.9) + 's';
    b.style.animationDuration = (0.85 + Math.random() * 0.55) + 's';
    beakerWrap.appendChild(b);
  }
  setTimeout(() => beakerWrap.querySelectorAll('.bubble').forEach(el => el.remove()), 4500);
}

function spawnFlame(color) {
  const f   = document.createElement('div');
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
    const spark   = document.createElement('div');
    spark.className = 'spark';
    const angle   = (i / 6) * 2 * Math.PI;
    const dist    = 45 + Math.random() * 30;
    spark.style.setProperty('--sx', Math.cos(angle) * dist + 'px');
    spark.style.setProperty('--sy', Math.sin(angle) * dist + 'px');
    spark.style.animationDelay = (Math.random() * 0.08) + 's';
    beakerWrap.appendChild(spark);
  }
  setTimeout(() => beakerWrap.querySelectorAll('.spark').forEach(el => el.remove()), 750);
}

// ═══════════════════════════════════════════════════════════════════════════
// 9. RENDER HELPERS
// ═══════════════════════════════════════════════════════════════════════════

// ── Undo state ───────────────────────────────────────────────────────────
// Stores the last removed chemical id so the learner can restore it.
let lastRemovedId = null;

// Inject the undo button once, right after the contents row in the beaker panel.
// It stays hidden until a removal happens.
const undoBtn = document.createElement('button');
undoBtn.id          = 'undo-remove-btn';
undoBtn.textContent = '↩ Undo removal';
undoBtn.style.display = 'none';
undoBtn.setAttribute('aria-label', 'Undo last removal');
// Insert after the beaker-contents div
contentsEl.insertAdjacentElement('afterend', undoBtn);

undoBtn.addEventListener('click', () => {
  if (!lastRemovedId) return;
  addChemical(lastRemovedId);  // re-adds and re-runs engine
  lastRemovedId = null;
  undoBtn.style.display = 'none';
});

// ── Remove a single chemical from the beaker ─────────────────────────────
function removeChemical(id) {
  const idx = beakerContents.indexOf(id);
  if (idx === -1) return;

  // Store for undo before removing.
  lastRemovedId = id;
  undoBtn.style.display = '';

  beakerContents.splice(idx, 1);

  // Stop any running sound/effect immediately — the removed item may have
  // been the one that triggered them.
  stopSound();
  beakerWrap.querySelectorAll('.bubble, .flame, .explosion-flash, .spark')
    .forEach(el => el.remove());
  beakerWrap.classList.remove('fizzing', 'exploding', 'color-changing');

  // Re-evaluate what remains.
  renderContents();
  if (beakerContents.length === 0) {
    // Beaker is empty — reset display to placeholder state.
    liquidEl.setAttribute('fill', 'transparent');
    reactionName.style.display = 'none';
    obsListEl.style.display    = 'none';
    obsListEl.innerHTML        = '';
    const eqList = document.getElementById('eq-list');
    eqList.style.display = 'none';
    eqList.innerHTML     = '';
    document.querySelector('.reaction-placeholder').style.display = '';
  } else if (beakerContents.length === 1) {
    // Only one item — can't react yet, but keep the liquid colour if it was
    // set by a previous reaction so the UI doesn't jump jarringly.
    showNoReaction('Add another chemical to see a reaction.');
  } else {
    evaluateBeaker();
  }
}

// Render the beaker contents as tags with per-item X remove buttons.
function renderContents() {
  contentsEl.innerHTML = '';
  beakerContents.forEach(id => {
    const tag  = document.createElement('span');
    tag.className = 'chem-tag';

    // Chemical name text.
    const label = document.createElement('span');
    label.textContent = CHEM[id] ? CHEM[id].name : id;
    tag.appendChild(label);

    // X button — large enough to tap on a phone (min 44 × 44 px via CSS).
    const xBtn = document.createElement('button');
    xBtn.className   = 'chem-tag-remove';
    xBtn.textContent = '×';
    xBtn.setAttribute('aria-label', 'Remove ' + (CHEM[id] ? CHEM[id].name : id));
    xBtn.addEventListener('click', () => removeChemical(id));
    tag.appendChild(xBtn);

    contentsEl.appendChild(tag);
  });
}

// Build the equations section below the obs list.
// Each hit that has an `equation` field gets one .eq-block.
// If the hit also has an `ionic` field a Full/Ionic toggle appears.
// target: optional DOM element to render into (defaults to #eq-list)
function renderEquations(hits, target) {
  const eqList = target || document.getElementById('eq-list');
  eqList.innerHTML = '';

  const hitsWithEq = hits.filter(r => r.equation);
  if (!hitsWithEq.length) {
    eqList.style.display = 'none';
    return;
  }

  hitsWithEq.forEach(r => {
    const block = document.createElement('div');
    block.className = 'eq-block';

    // Word equation line
    if (r.word) {
      const wordLine = document.createElement('p');
      wordLine.className   = 'eq-word';
      wordLine.innerHTML   = r.word;   // safe — authored strings only
      block.appendChild(wordLine);
    }

    // Symbol equation line (starts as "Full" equation)
    const symLine = document.createElement('p');
    symLine.className = 'eq-symbol';
    symLine.innerHTML = r.equation;
    block.appendChild(symLine);

    // Full / Ionic toggle — only if ionic equation exists
    if (r.ionic) {
      const toggle = document.createElement('button');
      toggle.className   = 'eq-toggle';
      toggle.textContent = 'Show ionic';
      let showingIonic   = false;

      toggle.addEventListener('click', () => {
        showingIonic       = !showingIonic;
        symLine.innerHTML  = showingIonic ? r.ionic    : r.equation;
        toggle.textContent = showingIonic ? 'Show full' : 'Show ionic';
      });

      block.appendChild(toggle);
    }

    eqList.appendChild(block);
  });

  eqList.style.display = '';
}

// ═══════════════════════════════════════════════════════════════════════════
// 10. RESET
// ═══════════════════════════════════════════════════════════════════════════

function resetBeaker() {
  beakerContents = [];
  lastRemovedId  = null;
  undoBtn.style.display = 'none';
  stopSound();

  liquidEl.setAttribute('fill', 'transparent');
  beakerWrap.querySelectorAll('.bubble, .flame, .explosion-flash, .spark')
    .forEach(el => el.remove());
  beakerWrap.classList.remove('fizzing', 'exploding', 'color-changing');

  contentsEl.innerHTML = '';
  reactionName.style.display = 'none';
  obsListEl.style.display    = 'none';
  obsListEl.innerHTML        = '';

  const eqList = document.getElementById('eq-list');
  eqList.style.display = 'none';
  eqList.innerHTML     = '';

  document.querySelector('.reaction-placeholder').style.display = '';
}

resetBtn.addEventListener('click', resetBeaker);

// ═══════════════════════════════════════════════════════════════════════════
// 11. INIT
// ═══════════════════════════════════════════════════════════════════════════

reactionName.style.display = 'none';
obsListEl.style.display    = 'none';
document.getElementById('eq-list').style.display = 'none';
renderShelf(); // build the first tab (Metals) on load

// ═══════════════════════════════════════════════════════════════════════════
// EXPOSE TO GLOBAL (for mobile.js integration)
// ═══════════════════════════════════════════════════════════════════════════
window.beakerContents   = beakerContents;
window.addChemical      = addChemical;
window.renderContents   = renderContents;
window.evaluateBeaker   = evaluateBeaker;
window.removeChemical   = removeChemical;
window.resetBtn         = resetBtn;
window.resetBeaker      = resetBeaker;

