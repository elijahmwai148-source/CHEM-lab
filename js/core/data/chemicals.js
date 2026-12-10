// js/core/data/chemicals.js — Maabara
// Pure chemical property data. No logic here.
// Identical content to the root chemicals.js — this is the canonical location.

const CHEMICALS = [
  { id: 'lithium',   name: 'Lithium',   formula: 'Li',       type: 'metal',
    ph: 7, color: '#d0e8ff', symbol: 'Li',       levels: ['intermediate','advanced'],
    reactivity: 11, flameColor: '#e8203a', metalOxide: 'Li2O', oxideSoluble: true,  heatSign: +1, ionId: 'Li+',  molarMass: 6.94, maxAmount: 10 },
  { id: 'potassium', name: 'Potassium', formula: 'K',        type: 'metal',
    ph: 7, color: '#d4b8e0', symbol: 'K',        levels: ['intermediate','advanced'],
    reactivity: 10, flameColor: '#c97de8', metalOxide: 'K2O',  oxideSoluble: true,  heatSign: +1, ionId: 'K+',   molarMass: 39.10, maxAmount: 10 },
  { id: 'sodium',    name: 'Sodium',    formula: 'Na',       type: 'metal',
    ph: 7, color: '#c8e6f5', symbol: 'Na',       levels: ['intermediate','advanced'],
    reactivity: 9,  flameColor: '#ffd700', metalOxide: 'Na2O', oxideSoluble: true,  heatSign: +1, ionId: 'Na+',  molarMass: 22.99, maxAmount: 10 },
  { id: 'calcium',   name: 'Calcium',   formula: 'Ca',       type: 'metal',
    ph: 7, color: '#e8e0d0', symbol: 'Ca',       levels: ['intermediate','advanced'],
    reactivity: 8,  flameColor: '#c84820', metalOxide: 'CaO',  oxideSoluble: true,  heatSign: +1, ionId: 'Ca2+', molarMass: 40.08, maxAmount: 10 },
  { id: 'magnesium', name: 'Magnesium', formula: 'Mg',       type: 'metal',
    ph: 7, color: '#e0ede0', symbol: 'Mg',       levels: ['basic','intermediate','advanced'],
    reactivity: 7,  flameColor: '#ffffff', metalOxide: 'MgO',  oxideSoluble: false, heatSign: +1, ionId: 'Mg2+', molarMass: 24.31, maxAmount: 10 },
  { id: 'aluminium', name: 'Aluminium', formula: 'Al',       type: 'metal',
    ph: 7, color: '#dde8ee', symbol: 'Al',       levels: ['intermediate','advanced'],
    reactivity: 6,  flameColor: null,      metalOxide: 'Al2O3',oxideSoluble: false, heatSign: +1, ionId: 'Al3+', molarMass: 26.98, maxAmount: 10 },
  { id: 'zinc',      name: 'Zinc',      formula: 'Zn',       type: 'metal',
    ph: 7, color: '#e8e8d8', symbol: 'Zn',       levels: ['basic','intermediate','advanced'],
    reactivity: 5,  flameColor: null,      metalOxide: 'ZnO',  oxideSoluble: false, heatSign: +1, ionId: 'Zn2+', molarMass: 65.38, maxAmount: 10 },
  { id: 'iron',      name: 'Iron',      formula: 'Fe',       type: 'metal',
    ph: 7, color: '#e0d8d0', symbol: 'Fe',       levels: ['basic','intermediate','advanced'],
    reactivity: 4,  flameColor: null,      metalOxide: 'Fe2O3',oxideSoluble: false, heatSign: +1, ionId: 'Fe3+', molarMass: 55.85, maxAmount: 10 },
  { id: 'lead',      name: 'Lead',      formula: 'Pb',       type: 'metal',
    ph: 7, color: '#d8d8d8', symbol: 'Pb',       levels: ['intermediate','advanced'],
    reactivity: 3,  flameColor: null,      metalOxide: 'PbO',  oxideSoluble: false, heatSign: +1, ionId: 'Pb2+', molarMass: 207.20, maxAmount: 10 },
  { id: 'copper',    name: 'Copper',    formula: 'Cu',       type: 'metal',
    ph: 7, color: '#f0d0a0', symbol: 'Cu',       levels: ['basic','intermediate','advanced'],
    reactivity: 2,  flameColor: '#20c8c0', metalOxide: 'CuO',  oxideSoluble: false, heatSign: +1, ionId: 'Cu2+', molarMass: 63.55, maxAmount: 10 },
  { id: 'silver',    name: 'Silver',    formula: 'Ag',       type: 'metal',
    ph: 7, color: '#e8e8e8', symbol: 'Ag',       levels: ['intermediate','advanced'],
    reactivity: 1,  flameColor: null,      metalOxide: 'Ag2O', oxideSoluble: false, heatSign: +1, ionId: 'Ag+',  molarMass: 107.87, maxAmount: 10 },

  { id: 'hcl',      name: 'Dil. Hydrochloric Acid', formula: 'HCl',      type: 'acid',
    ph: 1,  color: '#f5f0a0', symbol: 'HCl',      levels: ['basic','intermediate','advanced'], strongAcid: true,  anionId: 'Cl-',      heatSign: -1, molarMass: 36.46, maxAmount: 50 },
  { id: 'h2so4',    name: 'Dil. Sulfuric Acid',     formula: 'H2SO4',    type: 'acid',
    ph: 1,  color: '#f0f0c0', symbol: 'H₂SO₄',    levels: ['intermediate','advanced'],          strongAcid: true,  anionId: 'SO42-',    heatSign: -1, molarMass: 98.08, maxAmount: 50 },
  { id: 'ethanoic', name: 'Ethanoic Acid',           formula: 'CH3COOH', type: 'acid',
    ph: 3,  color: '#f8f4d8', symbol: 'CH₃COOH',  levels: ['intermediate','advanced'],          strongAcid: false, weak: true, anionId: 'CH3COO-', heatSign: -1, molarMass: 60.05, maxAmount: 50 },

  { id: 'naoh',    name: 'Sodium Hydroxide', formula: 'NaOH', type: 'base',
    ph: 13, color: '#d0eedd', symbol: 'NaOH', levels: ['basic','intermediate','advanced'], ionId: 'Na+',  anionId: 'OH-', heatSign: -1, molarMass: 40.00, maxAmount: 50 },
  { id: 'ammonia', name: 'Ammonia Solution', formula: 'NH3',  type: 'base',
    ph: 11, color: '#e8f8e0', symbol: 'NH₃',  levels: ['intermediate','advanced'],          weak: true, ionId: 'NH4+', anionId: 'OH-', heatSign: -1, molarMass: 17.03, maxAmount: 50 },

  { id: 'water', name: 'Water', formula: 'H2O', type: 'water',
    ph: 7, color: '#a8d8f0', symbol: 'H₂O', levels: ['basic','intermediate','advanced'], heatSign: 0, molarMass: 18.02, maxAmount: 100 },

  { id: 'cuso4', name: 'Copper(II) Sulfate', formula: 'CuSO4', type: 'salt-solution',
    ph: 6, color: '#6ab0d8', symbol: 'CuSO₄', levels: ['intermediate','advanced'], ionId: 'Cu2+', anionId: 'SO42-', heatSign: 0, molarMass: 159.61, maxAmount: 50 },

  { id: 'litmus-red',    name: 'Litmus (red)',        formula: null, type: 'indicator', ph: 7, color: '#e87070', symbol: 'Lit-R', levels: ['basic','intermediate','advanced'], molarMass: null, maxAmount: 5, noAmount: true },
  { id: 'litmus-blue',   name: 'Litmus (blue)',       formula: null, type: 'indicator', ph: 7, color: '#7070e8', symbol: 'Lit-B', levels: ['basic','intermediate','advanced'], molarMass: null, maxAmount: 5, noAmount: true },
  { id: 'phenolph',      name: 'Phenolphthalein',     formula: null, type: 'indicator', ph: 7, color: '#f0e8f8', symbol: 'PhPh',  levels: ['intermediate','advanced'],         molarMass: null, maxAmount: 5 },
  { id: 'methyl-orange', name: 'Methyl Orange',       formula: null, type: 'indicator', ph: 7, color: '#f0a840', symbol: 'MO',    levels: ['intermediate','advanced'],         molarMass: null, maxAmount: 5 },
  { id: 'universal',     name: 'Universal Indicator', formula: null, type: 'indicator', ph: 7, color: '#80c860', symbol: 'UI',    levels: ['basic','intermediate','advanced'], molarMass: null, maxAmount: 5 },
  { id: 'bromothymol',   name: 'Bromothymol Blue',    formula: null, type: 'indicator', ph: 7, color: '#50a8d0', symbol: 'BTB',   levels: ['intermediate','advanced'],         molarMass: null, maxAmount: 5 },
  { id: 'red-cabbage',   name: 'Red Cabbage Extract', formula: null, type: 'indicator', ph: 7, color: '#8858a8', symbol: 'RC',    levels: ['basic','intermediate','advanced'], molarMass: null, maxAmount: 5 },
];

const CHEM = {};
CHEMICALS.forEach(c => { CHEM[c.id] = c; });

// ── AMOUNT VALIDATION ────────────────────────────────────────────────────
// Clamp an amount to the chemical's max. Return { amount, clamped, message }.
// clamped=true if the original was over the max.
// message is a friendly user-facing string (or empty string if not clamped).
function validateAmount(id, inputAmount) {
  const chem = CHEM[id];
  if (!chem || chem.maxAmount == null) {
    return { amount: inputAmount, clamped: false, message: '' };
  }
  if (inputAmount <= chem.maxAmount) {
    return { amount: inputAmount, clamped: false, message: '' };
  }
  const unit = chem.type === 'water' || chem.type === 'acid' || chem.type === 'base' || chem.type === 'salt-solution' || chem.type === 'indicator'
    ? 'mL'
    : 'g';
  return {
    amount: chem.maxAmount,
    clamped: true,
    message: `That's too much for a school lab. Using ${chem.maxAmount} ${unit}.`,
  };
}

// ── pH CALCULATOR ────────────────────────────────────────────────────────
// Compute beaker pH from chemical contents (entries with id and amount).
// Simple model: acids lower pH, bases raise it. Unused amounts matter.
function calculateBeakerPH(entries) {
  if (!entries || !entries.length) return 7;
  
  let acids = [], bases = [], netH = 0, netOH = 0;
  
  entries.forEach(e => {
    if (!e || !e.id) return;
    const chem = CHEM[e.id];
    if (!chem) return;
    
    // Ignore indicators
    if (chem.type === 'indicator') return;
    
    const amount = e.amount || 1;
    const molarity = chem.molarMass ? amount / chem.molarMass : 1;
    
    if (chem.type === 'acid') {
      netH += molarity;
    } else if (chem.type === 'base') {
      netOH += molarity;
    }
  });
  
  const netHPlus = Math.max(0, netH - netOH);
  const netOHMinus = Math.max(0, netOH - netH);
  
  if (netHPlus > 0) {
    return Math.max(1, 7 - Math.log10(netHPlus));
  } else if (netOHMinus > 0) {
    return Math.min(14, 7 + Math.log10(netOHMinus));
  }
  return 7;
}

// ── STOICHIOMETRY — mole ratios and effect thresholds per reaction type ──
// All numbers live here, none hardcoded in engine.js logic.
//
// coefficients : moles of each reagent consumed per "one event"
//   key = chemical id used in the beaker
//   value = stoichiometric coefficient (moles consumed per mol of product)
//
// effectThresholds : limiting-reagent moles → visual strength modifier
//   Each entry: [minMoles, strengthBonus]
//   The engine sums bonuses onto the base strength, then clamps to known effects.

const STOICHIOMETRY = {
  // 2 M + 2 H2O → 2 MOH + H2  (group 1 metals, 1:1 ratio M:H2O)
  'metal-water': {
    coefficients: { metal: 1, water: 1 },
    // limiting moles of the metal (amounts are typically tiny for demos)
    effectThresholds: [
      [0,    0],   // < 0.01 mol → no bonus
      [0.01, 1],   // 0.01–0.05 mol → gentle: strength +1
      [0.05, 2],   // 0.05–0.2 mol → moderate: strength +2
      [0.2,  3],   // ≥ 0.2 mol → vigorous: strength +3 (may push into explosion)
    ],
  },
  // M + 2 HCl → MCl2 + H2  (1 mol metal : 2 mol acid)
  'metal-acid': {
    coefficients: { metal: 1, acid: 2 },
    effectThresholds: [
      [0,    0],
      [0.01, 1],
      [0.05, 2],
      [0.2,  3],
    ],
  },
  // NaOH + HCl → NaCl + H2O  (1:1)
  'acid-base': {
    coefficients: { acid: 1, base: 1 },
    effectThresholds: [
      [0,    0],
      [0.01, 0],
      [0.1,  1],
    ],
  },
  // M + CuSO4 → MSO4 + Cu  (1:1)
  'displacement': {
    coefficients: { metal: 1, salt: 1 },
    effectThresholds: [
      [0,    0],
      [0.01, 0],
      [0.05, 1],
    ],
  },
};
