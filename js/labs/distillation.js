// js/labs/distillation.js — Fractional distillation apparatus
// Flask on heat, thermometer, condenser, collecting beaker.
// Learner picks a mixture, adjusts heat, observes separation based on boiling points.
// Real-time temperature graph, bubble animation, droplet collection.

(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────
  let state = {
    selectedMixture: null,
    stage: 'setup',           // setup, running, complete
    temperature: 20,
    heatSetting: 0,           // 0–100
    timeElapsed: 0,
    condenserWater: { in: false, out: false },  // direction warning
    collectedVolume: 0,
    temperatureHistory: [],
  };

  // ── Data: distillation mixtures ────────────────────────────────────────
  const MIXTURES = [
    {
      id: 'saltwater',
      name: 'Salt water (NaCl + H₂O)',
      components: [
        { name: 'Water', bpC: 100, fraction: 0.95 },
        { name: 'Salt', bpC: 1413, fraction: 0.05, nonVolatile: true },
      ],
      description: 'Water boils away; salt remains.',
    },
    {
      id: 'ethanol-water',
      name: 'Ethanol + Water',
      components: [
        { name: 'Ethanol', bpC: 78, fraction: 0.5 },
        { name: 'Water', bpC: 100, fraction: 0.5 },
      ],
      description: 'Ethanol distils first (lower boiling point).',
    },
    {
      id: 'ink-water',
      name: 'Ink + Water',
      components: [
        { name: 'Water', bpC: 100, fraction: 0.98 },
        { name: 'Dye', bpC: 180, fraction: 0.02, nonVolatile: true },
      ],
      description: 'Water evaporates; dye stays behind.',
    },
  ];

  // ── DOM refs ───────────────────────────────────────────────────────────
  let panelEl, svgEl, nexoraBubbleEl, graphEl;

  // ── Helpers ────────────────────────────────────────────────────────────
  function getMixture(id) { return MIXTURES.find(m => m.id === id); }

  function calculateTemperature(heatSetting, time) {
    // Heat rises over time, plateaus at mixture's boiling point
    const mix = getMixture(state.selectedMixture);
    if (!mix) return 20;
    
    const lowestBP = Math.min(...mix.components.map(c => c.bpC));
    const maxTemp = lowestBP + 20;  // Slightly above BP for safety
    const riseRate = (heatSetting / 100) * 2;  // degrees per second
    const newTemp = Math.min(20 + time * riseRate, maxTemp);
    
    return Math.round(newTemp * 10) / 10;
  }

  function speak(msg) {
    if (!nexoraBubbleEl) return;
    nexoraBubbleEl.textContent = msg;
  }

  // ── Render SVG apparatus ───────────────────────────────────────────────
  function renderApparatus() {
    if (!svgEl) return;

    const mix = getMixture(state.selectedMixture);
    if (!mix) return;

    const lowestBP = Math.min(...mix.components.map(c => c.bpC));
    const isBubbling = state.temperature > lowestBP - 10;
    const isCondensing = state.temperature > lowestBP;

    let svg = `
      <svg viewBox="0 0 500 600" style="width:100%;height:500px;border:1px solid #ccc;border-radius:8px;background:#fafaf8">
        <!-- Heat source (Bunsen burner / hot plate) -->
        <rect x="80" y="480" width="80" height="40" fill="#c8a06e" stroke="#999" stroke-width="2" rx="4"/>
        <text x="120" y="505" text-anchor="middle" font-size="12" fill="#fff" font-weight="600">Heat</text>
        
        <!-- Heat indicator bar -->
        <rect x="80" y="450" width="80" height="20" fill="#f0f0f0" stroke="#999" stroke-width="1" rx="2"/>
        <rect x="80" y="450" width="${80 * (state.heatSetting / 100)}" height="20" fill="#ff6600" rx="2"/>
        <text x="175" y="462" font-size="11" fill="#666">${state.heatSetting}%</text>
        
        <!-- Flask on heat -->
        <circle cx="120" cy="380" r="50" fill="#f5e6d3" stroke="#0d6e6e" stroke-width="2.5"/>
        <ellipse cx="120" cy="380" rx="45" ry="30" fill="none" stroke="#0d6e6e" stroke-width="2"/>
        
        <!-- Liquid in flask (changes colour at BP) -->
        <ellipse cx="120" cy="400" rx="40" ry="25" fill="${state.temperature > lowestBP - 5 ? '#ccffff' : '#99ddff'}" opacity="0.6"/>
        
        <!-- Flask neck -->
        <line x1="90" y1="330" x2="80" y2="300" stroke="#0d6e6e" stroke-width="2"/>
        <line x1="150" y1="330" x2="160" y2="300" stroke="#0d6e6e" stroke-width="2"/>
        <ellipse cx="120" cy="300" rx="40" ry="12" fill="none" stroke="#0d6e6e" stroke-width="2"/>
        
        <!-- Bubbles if heating -->
        ${isBubbling ? `
          <circle cx="${100 + Math.random() * 40}" cy="${360 + Math.random() * 40}" r="3" fill="#fff" opacity="0.7"/>
          <circle cx="${100 + Math.random() * 40}" cy="${360 + Math.random() * 40}" r="2" fill="#fff" opacity="0.6"/>
        ` : ''}
        
        <!-- Thermometer -->
        <line x1="250" y1="280" x2="250" y2="400" stroke="#888" stroke-width="3"/>
        <circle cx="250" cy="410" r="8" fill="#ff6666"/>
        <text x="265" y="345" font-size="13" fill="#666" font-weight="600">${state.temperature}°C</text>
        
        <!-- Condenser (cooling tube) -->
        <rect x="300" y="250" width="100" height="40" fill="none" stroke="#0d6e6e" stroke-width="2.5" rx="4"/>
        <text x="350" y="275" text-anchor="middle" font-size="10" fill="#666">Condenser</text>
        
        <!-- Water flow arrows (warn if reversed) -->
        ${state.condenserWater.in && state.condenserWater.out ? `
          <path d="M 295 280 L 280 280" stroke="#66ccff" stroke-width="2" marker-end="url(#arrowhead)"/>
          <path d="M 405 280 L 420 280" stroke="#ff9999" stroke-width="2" marker-end="url(#arrowhead-warn)"/>
          <text x="260" y="295" font-size="9" fill="#ff6600" font-weight="600">⚠ Check flow</text>
        ` : `
          <path d="M 295 280 L 280 280" stroke="#66ccff" stroke-width="2"/>
          <path d="M 405 280 L 420 280" stroke="#66ccff" stroke-width="2"/>
        `}
        
        <!-- Collecting beaker -->
        <path d="M 360 360 L 350 450 L 410 450 L 400 360 Z" fill="#b8d4ff" stroke="#0d6e6e" stroke-width="2"/>
        <line x1="350" y1="450" x2="410" y2="450" stroke="#0d6e6e" stroke-width="2"/>
        <text x="380" y="475" text-anchor="middle" font-size="11" fill="#666">${state.collectedVolume.toFixed(1)} mL</text>
        
        <!-- Vapour/Distillate drops -->
        ${isCondensing ? `
          <circle cx="380" cy="${330 + Math.random() * 20}" r="2" fill="#99ddff" opacity="0.8"/>
        ` : ''}
        
        <!-- Warning if too hot -->
        ${state.heatSetting > 80 ? `
          <text x="250" y="50" text-anchor="middle" font-size="13" fill="#ff6600" font-weight="600">⚠ Danger: Heat too high!</text>
        ` : ''}
        
        <!-- Arrow markers for SVG -->
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="#66ccff"/>
          </marker>
          <marker id="arrowhead-warn" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="#ff9999"/>
          </marker>
        </defs>
      </svg>
    `;

    svgEl.innerHTML = svg;
  }

  // ── Render temperature graph ───────────────────────────────────────────
  function renderGraph() {
    if (!graphEl || state.temperatureHistory.length < 2) return;

    const max = Math.max(...state.temperatureHistory, 110);
    const h = 150;
    const w = Math.min(state.temperatureHistory.length * 3, 300);

    let points = state.temperatureHistory
      .map((t, i) => `${i * 3},${h - (t / max) * h}`)
      .join(' ');

    graphEl.innerHTML = `
      <svg viewBox="0 0 ${w} ${h + 30}" style="width:100%;height:150px;margin-top:1rem">
        <line x1="30" y1="${h}" x2="${w}" y2="${h}" stroke="#ccc" stroke-width="1"/>
        <polyline points="${points}" fill="none" stroke="#ff6666" stroke-width="2" vector-effect="non-scaling-stroke"/>
        <text x="5" y="20" font-size="10" fill="#666">°C</text>
        <text x="5" y="${h + 15}" font-size="10" fill="#666">0</text>
      </svg>
    `;
  }

  // ── Tick / Animation loop ──────────────────────────────────────────────
  function tick() {
    if (state.stage !== 'running') return;

    state.timeElapsed += 1;
    const newTemp = calculateTemperature(state.heatSetting, state.timeElapsed);
    state.temperature = newTemp;
    state.temperatureHistory.push(newTemp);

    const mix = getMixture(state.selectedMixture);
    const lowestBP = Math.min(...mix.components.map(c => c.bpC));

    if (newTemp > lowestBP) {
      state.collectedVolume = Math.min((newTemp - lowestBP) * 0.3, 50);  // Progressive collection
    }

    renderApparatus();
    renderGraph();

    if (state.collectedVolume >= 30 || state.temperature > lowestBP + 50) {
      state.stage = 'complete';
      speak('Distillation complete! The separated liquid is in the beaker.');
    }
  }

  // ── Render UI ──────────────────────────────────────────────────────────
  function renderUI() {
    if (!panelEl) return;

    if (state.stage === 'setup') {
      panelEl.innerHTML = `
        <div class="panel" style="padding:1.5rem">
          <h2>Distillation</h2>
          <p style="color:var(--text-soft);margin:0.5rem 0">Choose a mixture and heat to separate it.</p>
          
          <div style="margin-top:1rem">
            <label style="display:block;margin:0.5rem 0;font-weight:600">Mixture:</label>
            <select id="mixture-select" style="width:100%;padding:0.4rem;border:1px solid var(--border);border-radius:4px">
              <option>Choose mixture...</option>
              ${MIXTURES.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
            </select>
            
            <div id="mixture-desc" style="margin-top:0.8rem;padding:0.6rem;background:#f0f0f0;border-radius:4px;font-size:0.9rem;min-height:2rem;color:var(--text-soft)"></div>
            
            <div style="margin-top:1rem">
              <label style="display:block;margin:0.3rem 0;font-size:0.85rem">
                <input type="checkbox" id="condenser-in"> Water IN at bottom
              </label>
              <label style="display:block;margin:0.3rem 0;font-size:0.85rem">
                <input type="checkbox" id="condenser-out"> Water OUT at top
              </label>
            </div>
            
            <button id="start-btn" style="width:100%;margin-top:1rem;padding:0.6rem;background:var(--primary);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer">Start Distillation</button>
          </div>
        </div>
      `;
      
      const mixSelect = document.getElementById('mixture-select');
      const descEl = document.getElementById('mixture-desc');
      const inCheck = document.getElementById('condenser-in');
      const outCheck = document.getElementById('condenser-out');
      
      mixSelect.addEventListener('change', e => {
        state.selectedMixture = e.target.value;
        const mix = getMixture(state.selectedMixture);
        descEl.textContent = mix ? mix.description : '';
      });
      
      inCheck.addEventListener('change', e => { state.condenserWater.in = e.target.checked; });
      outCheck.addEventListener('change', e => { state.condenserWater.out = e.target.checked; });
      
      document.getElementById('start-btn').addEventListener('click', () => {
        if (state.selectedMixture) {
          if (!state.condenserWater.in || !state.condenserWater.out) {
            speak('⚠ Set up the condenser water flow: in at bottom, out at top.');
            return;
          }
          state.stage = 'running';
          state.temperature = 20;
          state.timeElapsed = 0;
          state.collectedVolume = 0;
          state.temperatureHistory = [];
          state.heatSetting = 50;  // Start at medium heat
          speak('Distillation started. Adjust heat with the heat slider.');
          renderUI();
        } else {
          speak('Please choose a mixture.');
        }
      });
    } else if (state.stage === 'running') {
      panelEl.innerHTML = `
        <div style="padding:1.5rem">
          <h3>Distillation in Progress</h3>
          
          <div id="svg-container" style="margin:1rem 0"></div>
          
          <div id="graph-container" style="margin:1rem 0;padding:0.8rem;background:#f9f9f9;border-radius:4px"></div>
          
          <div style="margin:1rem 0">
            <label style="display:block;margin:0.5rem 0;font-weight:600">Heat: <span id="heat-val">${state.heatSetting}%</span></label>
            <input id="heat-slider" type="range" min="0" max="100" value="${state.heatSetting}" 
                   style="width:100%;cursor:pointer">
          </div>
          
          <div id="nexora-bubble" style="padding:0.8rem;background:#e8f4f8;border-left:3px solid var(--primary);border-radius:4px;font-size:0.9rem;min-height:3rem;margin-top:1rem"></div>
          
          <button id="stop-btn" style="width:100%;margin-top:1rem;padding:0.6rem;background:var(--accent);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer">Stop & Record</button>
        </div>
      `;
      
      svgEl = document.getElementById('svg-container');
      graphEl = document.getElementById('graph-container');
      nexoraBubbleEl = document.getElementById('nexora-bubble');
      
      document.getElementById('heat-slider').addEventListener('input', e => {
        state.heatSetting = parseInt(e.target.value);
        document.getElementById('heat-val').textContent = state.heatSetting + '%';
        renderApparatus();
      });
      
      document.getElementById('stop-btn').addEventListener('click', () => {
        state.stage = 'complete';
        renderUI();
      });
      
      renderApparatus();
      renderGraph();
    } else if (state.stage === 'complete') {
      const mix = getMixture(state.selectedMixture);
      panelEl.innerHTML = `
        <div style="padding:1.5rem">
          <h3>Distillation Complete</h3>
          <div style="background:#e8f8e8;padding:1rem;border-radius:4px;margin:1rem 0">
            <p><strong>Final temperature:</strong> ${state.temperature}°C</p>
            <p><strong>Collected volume:</strong> ${state.collectedVolume.toFixed(1)} mL</p>
            <p style="margin-top:0.8rem;font-size:0.9rem;color:var(--text-soft)">
              ${mix?.components.length === 2 ? `The ${mix.components[1].nonVolatile ? 'non-volatile' : 'second'} component remained in the flask.` : 'Separation by boiling point complete.'}
            </p>
          </div>
          <button id="restart-btn" style="width:100%;padding:0.6rem;background:var(--primary);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer">Try Another Mixture</button>
        </div>
      `;
      
      document.getElementById('restart-btn').addEventListener('click', () => {
        state = {
          selectedMixture: null,
          stage: 'setup',
          temperature: 20,
          heatSetting: 0,
          timeElapsed: 0,
          condenserWater: { in: false, out: false },
          collectedVolume: 0,
          temperatureHistory: [],
        };
        renderUI();
      });
    }
  }

  // ── Mount / Unmount ────────────────────────────────────────────────────
  function mount(el) {
    panelEl = el;
    renderUI();
    
    // Animation loop
    const intervalId = setInterval(() => {
      if (state.stage === 'running') {
        tick();
      }
    }, 1000);  // Update every second
    
    el.addEventListener('unmount', () => clearInterval(intervalId));
  }

  function unmount() {
    state = {
      selectedMixture: null,
      stage: 'setup',
      temperature: 20,
      heatSetting: 0,
      timeElapsed: 0,
      condenserWater: { in: false, out: false },
      collectedVolume: 0,
      temperatureHistory: [],
    };
  }

  // ── Register with NAV ──────────────────────────────────────────────────
  NAV.register({ id: 'distillation', title: '🌡️ Distillation', mount, unmount });

})();
