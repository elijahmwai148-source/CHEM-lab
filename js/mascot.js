// js/mascot.js — Prof. NEXORA mascot + guided tour
// Tour runs once per browser session (sessionStorage flag).
// The only triggers are: first load, and the "Need help?" button.
// Clicking the mascot does nothing — no quips, no pop-ups mid-experiment.

(function () {
  'use strict';

  const SESSION_KEY = 'nexora-tour-shown';

  // ── Tour step definitions ─────────────────────────────────────────────────
  const TOUR_STEPS = [
    {
      selector: 'header h1',
      state: 'wave',
      text: "Hi! I'm Prof. NEXORA — your virtual lab guide. Welcome to NEXORA Virtual Chemistry Lab! Let me show you around."
    },
    {
      selector: '.mode-group',
      state: 'idle',
      text: "These are your lab sections — Lab, Flame Tests, Separation, Qual Analysis and Electrolysis. Click any to switch activity."
    },
    {
      selector: '#panel-lab',
      state: 'thumbsup',
      text: "The main Lab: drag chemicals from the shelf into the beaker and watch reactions happen in real time."
    },
    {
      selector: '.filter-group',
      state: 'idle',
      text: "Filter chemicals by level — Basic, Intermediate or Advanced — to focus on what you're studying."
    },
    {
      selector: '#mute-btn',
      state: 'surprised',
      text: "Toggle sound effects on or off. Reactions have matching sounds — fizzing, pops and bubbles!"
    },
    {
      selector: null,
      state: 'thumbsup',
      text: "That's the full tour! Use 'Need help?' any time to replay it. Happy experimenting! 🧪"
    }
  ];

  // ── DOM refs ──────────────────────────────────────────────────────────────
  const prof      = document.getElementById('prof-nexora');
  const overlay   = document.getElementById('tour-overlay');
  const spotlight = document.getElementById('tour-spotlight');
  const helpBtn   = document.getElementById('prof-help-btn');

  if (!prof) return;

  // ── State ─────────────────────────────────────────────────────────────────
  let currentStep = -1;
  let bubbleEl    = null;

  // ── Helpers ───────────────────────────────────────────────────────────────

  function setState(name) {
    prof.classList.remove('state-wave', 'state-surprised', 'state-thumbsup');
    if (name && name !== 'idle') prof.classList.add('state-' + name);
    if (name === 'wave')       setTimeout(() => prof.classList.remove('state-wave'),      1300);
    if (name === 'surprised')  setTimeout(() => prof.classList.remove('state-surprised'),  700);
    if (name === 'thumbsup')   setTimeout(() => prof.classList.remove('state-thumbsup'),  1100);
  }

  function showBubble(text, buttons) {
    removeBubble();
    const el = document.createElement('div');
    el.className = 'mascot-bubble';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Prof. NEXORA says');
    el.innerHTML = `<p class="bubble-name">Prof. NEXORA</p><p>${text}</p>`;

    if (buttons && buttons.length) {
      const row = document.createElement('div');
      row.className = 'bubble-actions';
      buttons.forEach(b => {
        const btn = document.createElement('button');
        btn.className = 'bubble-btn ' + (b.primary ? 'bubble-btn-primary' : 'bubble-btn-skip');
        btn.textContent = b.label;
        btn.addEventListener('click', b.action);
        row.appendChild(btn);
      });
      el.appendChild(row);
    }

    prof.insertBefore(el, prof.firstChild);
    bubbleEl = el;
  }

  function removeBubble() {
    if (bubbleEl) { bubbleEl.remove(); bubbleEl = null; }
  }

  function spotlightEl(selector) {
    if (!selector) { spotlight.style.display = 'none'; return; }
    const target = document.querySelector(selector);
    if (!target)  { spotlight.style.display = 'none'; return; }
    const r = target.getBoundingClientRect();
    const pad = 6;
    spotlight.style.display = 'block';
    spotlight.style.top     = (r.top    - pad) + 'px';
    spotlight.style.left    = (r.left   - pad) + 'px';
    spotlight.style.width   = (r.width  + pad * 2) + 'px';
    spotlight.style.height  = (r.height + pad * 2) + 'px';
  }

  // ── Tour control ──────────────────────────────────────────────────────────

  function showStep(index) {
    if (index >= TOUR_STEPS.length) { endTour(); return; }
    currentStep = index;

    const step   = TOUR_STEPS[index];
    const isLast = index === TOUR_STEPS.length - 1;

    overlay.classList.add('visible');
    spotlightEl(step.selector);
    setState(step.state || 'idle');

    const buttons = [];
    if (!isLast) {
      buttons.push({ label: 'Skip tour', primary: false, action: endTour });
    }
    buttons.push({
      label:  isLast ? 'Got it! 🎉' : 'Next →',
      primary: true,
      action: () => showStep(index + 1)
    });

    showBubble(step.text, buttons);
  }

  function endTour() {
    currentStep = -1;
    overlay.classList.remove('visible');
    spotlight.style.display = 'none';
    removeBubble();
    setState('idle');
    // Mark tour as shown for this session so it won't auto-start again
    sessionStorage.setItem(SESSION_KEY, '1');
  }

  function startTour() {
    showStep(0);
  }

  // ── Help button — only manual trigger ────────────────────────────────────
  if (helpBtn) {
    helpBtn.addEventListener('click', () => {
      removeBubble();
      startTour();
    });
  }

  // ── Auto-start once per session ───────────────────────────────────────────
  // Uses sessionStorage so the tour shows once when the tab is opened,
  // but not again if the user navigates between experiments.
  if (!sessionStorage.getItem(SESSION_KEY)) {
    setTimeout(startTour, 800);
  }

})();
