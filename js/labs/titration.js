// js/labs/titration.js — Acid–base titration with burette, flask, indicator
// SVG-based visual simulation. Learner picks reagents, drips acid or base,
// observes colour change at endpoint, records trials, calculates concentration.
// Nexora guides at each step.

(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────
  let state = {
    selectedAcid: null,
    selectedBase: null,
    selectedIndicator: null,
    stage: 'setup',          // setup, running, endpoint, trials, calculation
    buretteVolume: 50,       // cm³ (starts full)
    flaskVolume: 25,         // cm³ (25 mL of base)
    dropsAdded: 0,
    trials: [],
    activeTrialNum: 0,
  };

  // ── Data: titration reagents ───────────────────────────────────────────
  const ACIDS = [
    { id: 'hcl', name: 'HCl 0.1 M', molarity: 0.1, color: '#ffffcc' },
    { id: 'h2so4', name: 'H₂SO₄ 0.1 M', molarity: 0.1, color: '#ffffcc' },
  ];

  const BASES = [
    { id: 'naoh', name: 'NaOH 0.1 M', molarity: 0.1, color: '#ccffcc' },
    { id: 'na2co3', name: 'Na₂CO₃ 0.1 M', molarity: 0.1, color: '#ccffcc' },
  ];

  const INDICATORS = [
    { id: 'phenolph', name: 'Phenolphthalein', colorAcid: '#ffffff', colorBase: '#ff99cc', phRange: [8.2, 10] },
    { id: 'methyl-orange', name: 'Methyl Orange', colorAcid: '#ffcccc', colorBase: '#ffff99', phRange: [3.1, 4.4] },
  ];

  // ── DOM refs ───────────────────────────────────────────────────────────
  let panelEl, svgEl, nexoraEl, nexoraBubbleEl;

  // ── Helpers ────────────────────────────────────────────────────────────
  function getReagent(arr, id) { return arr.find(r => r.id === id); }

  function calculatePH(acMol, baMol) {
    // Simple: strong acid vs strong base. After equivalence, calculate pH.
    // This is a pedagogical simplification.
    if (acMol > baMol) return 1;         // Excess acid
    if (baMol > acMol) return 13;        // Excess base
    return 7;                             // Neutral
  }

  function speak(msg) {
    if (!nexoraBubbleEl) return;
    nexoraBubbleEl.textContent = msg;
  }

  // ── Render SVG apparatus ───────────────────────────────────────────────
  function renderApparatus() {
    if (!svgEl) return;
    
    const buretteReading = (50 - state.buretteVolume).toFixed(2);
    const flaskPH = calculatePH(
      (25 - state.buretteVolume) * 0.1,  // approx acid moles
      state.flaskVolume * 0.1             // base moles
    );
    const indicator = getReagent(INDICATORS, state.selectedIndicator);
    const flaskColor = flaskPH < (indicator?.phRange[0] ?? 7)
      ? indicator?.colorAcid
      : indicator?.colorBase;

    svgEl.innerHTML = `
      <svg viewBox="0 0 400 500" style="width:100%;height:400px;border:1px solid #ccc;border-radius:8px;background:#fafaf8">
        <!-- Burette stand -->
        <rect x="40" y="20" width="8" height="300" fill="#888" rx="2"/>
        
        <!-- Burette barrel -->
        <rect x="30" y="40" width="30" height="250" fill="#e0f2ff" stroke="#0d6e6e" stroke-width="2" rx="4"/>
        
        <!-- Burette liquid (acid) -->
        <rect x="32" y="${40 + (250 * (1 - state.buretteVolume / 50))}" width="26" height="${250 * state.buretteVolume / 50}" 
              fill="#ffffcc" stroke="none" rx="2"/>
        
        <!-- Burette scale -->
        <text x="65" y="150" font-size="11" fill="#666">${buretteReading} mL</text>
        
        <!-- Burette tap (clickable) -->
        <rect id="burette-tap" x="25" y="295" width="40" height="12" fill="#c8a06e" stroke="#999" stroke-width="1" rx="2" 
              style="cursor:pointer" data-action="tap"/>
        
        <!-- Conical flask (200 mL mark) -->
        <ellipse cx="280" cy="120" rx="50" ry="20" fill="none" stroke="#0d6e6e" stroke-width="2"/>
        <path d="M 230 120 L 250 300 Q 280 320 310 300 L 330 120" fill="${flaskColor || '#ffffff'}" 
              stroke="#0d6e6e" stroke-width="2" opacity="0.7"/>
        
        <!-- Flask volume indicator -->
        <text x="280" y="400" text-anchor="middle" font-size="12" fill="#666">${(25 + (25 - state.buretteVolume)).toFixed(1)} mL</text>
        
        <!-- Instructions -->
        <text x="200" y="480" text-anchor="middle" font-size="12" fill="#666">Hold tap to drip, tap once for single drop</text>
      </svg>
    `;
  }

  // ── Handle burette tap ─────────────────────────────────────────────────
  function handleTap() {
    if (state.stage !== 'running') return;
    if (state.buretteVolume <= 0) {
      speak('Burette is empty. Record your trial.');
      state.stage = 'trials';
      renderUI();
      return;
    }
    
    state.buretteVolume -= 0.5;  // 0.5 mL per drop
    state.dropsAdded += 1;
    const flaskPH = calculatePH((25 - state.buretteVolume) * 0.1, state.flaskVolume * 0.1);
    
    if (flaskPH >= 8) {
      speak('Endpoint! Flask turned pink. Record this volume.');
      state.stage = 'endpoint';
    }
    
    renderApparatus();
  }

  // ── Render UI ──────────────────────────────────────────────────────────
  function renderUI() {
    if (!panelEl) return;

    if (state.stage === 'setup') {
      panelEl.innerHTML = `
        <div class="panel" style="padding:1.5rem">
          <h2>Titration</h2>
          <p style="color:var(--text-soft);margin:0.5rem 0">Pick your reagents and start.</p>
          
          <div style="margin-top:1rem">
            <label style="display:block;margin:0.5rem 0;font-weight:600">Acid:</label>
            <select id="acid-select" style="width:100%;padding:0.4rem;border:1px solid var(--border);border-radius:4px">
              <option>Choose acid...</option>
              ${ACIDS.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}
            </select>
            
            <label style="display:block;margin:0.8rem 0 0.5rem;font-weight:600">Base (25 mL):</label>
            <select id="base-select" style="width:100%;padding:0.4rem;border:1px solid var(--border);border-radius:4px">
              <option>Choose base...</option>
              ${BASES.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}
            </select>
            
            <label style="display:block;margin:0.8rem 0 0.5rem;font-weight:600">Indicator:</label>
            <select id="indicator-select" style="width:100%;padding:0.4rem;border:1px solid var(--border);border-radius:4px">
              <option>Choose indicator...</option>
              ${INDICATORS.map(i => `<option value="${i.id}">${i.name}</option>`).join('')}
            </select>
            
            <button id="start-btn" style="width:100%;margin-top:1rem;padding:0.6rem;background:var(--primary);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer">Start Trial</button>
          </div>
        </div>
      `;
      
      document.getElementById('acid-select').addEventListener('change', e => { state.selectedAcid = e.target.value; });
      document.getElementById('base-select').addEventListener('change', e => { state.selectedBase = e.target.value; });
      document.getElementById('indicator-select').addEventListener('change', e => { state.selectedIndicator = e.target.value; });
      document.getElementById('start-btn').addEventListener('click', () => {
        if (state.selectedAcid && state.selectedBase && state.selectedIndicator) {
          state.stage = 'running';
          state.buretteVolume = 50;
          state.dropsAdded = 0;
          state.activeTrialNum = state.trials.length + 1;
          speak(`Trial ${state.activeTrialNum} started. Hold the tap to drip.`);
          renderUI();
        } else {
          speak('Please choose acid, base, and indicator.');
        }
      });
    } else if (state.stage === 'running' || state.stage === 'endpoint') {
      panelEl.innerHTML = `
        <div style="padding:1.5rem">
          <h3>Trial ${state.activeTrialNum}</h3>
          ${svgEl ? '' : '<div id="svg-container"></div>'}
          <div id="nexora-bubble" style="margin-top:1rem;padding:0.8rem;background:#e8f4f8;border-left:3px solid var(--primary);border-radius:4px;font-size:0.9rem;min-height:3rem"></div>
          <button id="record-btn" style="width:100%;margin-top:1rem;padding:0.6rem;background:var(--primary);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer" ${state.stage !== 'endpoint' ? 'disabled' : ''}>Record Trial</button>
        </div>
      `;
      nexoraBubbleEl = document.getElementById('nexora-bubble');
      svgEl = document.getElementById('svg-container') || svgEl;
      if (!svgEl) {
        svgEl = document.createElement('div');
        svgEl.id = 'svg-container';
        panelEl.insertBefore(svgEl, panelEl.firstChild);
      }
      renderApparatus();
      
      if (document.getElementById('record-btn')) {
        document.getElementById('record-btn').addEventListener('click', () => {
          state.trials.push({ num: state.activeTrialNum, volume: 25 - state.buretteVolume });
          speak(`Trial recorded: ${(25 - state.buretteVolume).toFixed(2)} mL`);
          state.stage = 'trials';
          renderUI();
        });
      }
    } else if (state.stage === 'trials') {
      const concordant = state.trials.filter(t => Math.abs(t.volume - state.trials[0].volume) < 0.5);
      const avg = concordant.length > 0 ? concordant.reduce((s, t) => s + t.volume, 0) / concordant.length : 0;
      
      panelEl.innerHTML = `
        <div style="padding:1.5rem">
          <h3>Trials</h3>
          <table style="width:100%;border-collapse:collapse;margin:1rem 0">
            <tr style="border-bottom:1px solid var(--border)">
              <th style="text-align:left;padding:0.4rem">Trial</th>
              <th style="text-align:left;padding:0.4rem">Volume (mL)</th>
              <th style="text-align:left;padding:0.4rem">Status</th>
            </tr>
            ${state.trials.map((t, i) => `
              <tr style="border-bottom:1px solid var(--border)">
                <td style="padding:0.4rem">${t.num}</td>
                <td style="padding:0.4rem">${t.volume.toFixed(2)}</td>
                <td style="padding:0.4rem">${Math.abs(t.volume - state.trials[0].volume) < 0.5 ? '✓ Concordant' : '✗ Outlier'}</td>
              </tr>
            `).join('')}
          </table>
          <p style="margin:1rem 0;padding:0.8rem;background:#e8f8e8;border-radius:4px">
            <strong>Average (concordant):</strong> ${avg.toFixed(2)} mL
          </p>
          <button id="next-btn" style="width:100%;padding:0.6rem;background:var(--primary);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer">Calculate Concentration</button>
        </div>
      `;
      
      document.getElementById('next-btn').addEventListener('click', () => {
        state.stage = 'calculation';
        renderUI();
      });
    } else if (state.stage === 'calculation') {
      const concordant = state.trials.filter(t => Math.abs(t.volume - state.trials[0].volume) < 0.5);
      const avgVol = concordant.length > 0 ? concordant.reduce((s, t) => s + t.volume, 0) / concordant.length : 0;
      const acid = getReagent(ACIDS, state.selectedAcid);
      const base = getReagent(BASES, state.selectedBase);
      const expectedConc = (base.molarity * state.flaskVolume) / avgVol;
      
      panelEl.innerHTML = `
        <div style="padding:1.5rem">
          <h3>Calculate Concentration</h3>
          <div style="background:#f0f0f0;padding:1rem;border-radius:4px;margin:1rem 0;font-size:0.9rem">
            <p><strong>Average volume of acid:</strong> ${avgVol.toFixed(2)} mL</p>
            <p><strong>Volume of base (flask):</strong> ${state.flaskVolume} mL</p>
            <p><strong>Concentration of base:</strong> ${base.molarity} M</p>
            <p style="margin-top:0.8rem;border-top:1px solid #ccc;padding-top:0.8rem">
              <strong>Expected concentration of acid:</strong> ${expectedConc.toFixed(4)} M
            </p>
          </div>
          
          <label style="display:block;margin:1rem 0 0.5rem;font-weight:600">Your answer (M):</label>
          <input id="conc-input" type="number" step="0.0001" style="width:100%;padding:0.4rem;border:1px solid var(--border);border-radius:4px" placeholder="e.g. 0.1234">
          
          <button id="check-btn" style="width:100%;margin-top:1rem;padding:0.6rem;background:var(--primary);color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer">Check Answer</button>
        </div>
      `;
      
      document.getElementById('check-btn').addEventListener('click', () => {
        const userAns = parseFloat(document.getElementById('conc-input').value);
        const tolerance = expectedConc * 0.1;  // 10% tolerance
        if (Math.abs(userAns - expectedConc) < tolerance) {
          speak(`Excellent! Your answer ${userAns.toFixed(4)} M is within 10% of the expected ${expectedConc.toFixed(4)} M.`);
        } else {
          speak(`Your answer ${userAns.toFixed(4)} M differs from ${expectedConc.toFixed(4)} M. Try again or start a new trial.`);
        }
      });
    }
  }

  // ── Mount / Unmount ────────────────────────────────────────────────────
  function mount(el) {
    panelEl = el;
    renderUI();
    
    // Event delegation for burette tap
    document.addEventListener('click', e => {
      if (e.target.id === 'burette-tap') handleTap();
    });
  }

  function unmount() {
    state = {
      selectedAcid: null,
      selectedBase: null,
      selectedIndicator: null,
      stage: 'setup',
      buretteVolume: 50,
      flaskVolume: 25,
      dropsAdded: 0,
      trials: [],
      activeTrialNum: 0,
    };
  }

  // ── Register with NAV ──────────────────────────────────────────────────
  NAV.register({ id: 'titration', title: '💧 Titration', mount, unmount });

})();
