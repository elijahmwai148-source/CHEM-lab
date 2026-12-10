// electro-data.js — Maabara
// Pure data for Electrolysis and Displacement Reactions.
// No logic here. Loaded before electro-ui.js.

// ═══════════════════════════════════════════════════════════════════════════
// 1. ELECTROLYTES
// ═══════════════════════════════════════════════════════════════════════════

const ELECTROLYTES = [
  { id: 'h2so4',  name: 'Dilute Sulfuric Acid',    color: '#f5f5c8', levels: ['intermediate','advanced'] },
  { id: 'cuso4',  name: 'Copper(II) Sulfate',       color: '#6ab0d8', levels: ['intermediate','advanced'] },
  { id: 'brine',  name: 'Brine (NaCl solution)',    color: '#e8f4ff', levels: ['intermediate','advanced'] },
  { id: 'acidwater', name: 'Acidified Water',       color: '#f0f8ff', levels: ['intermediate','advanced'] },
];

// ── ELECTRODE TYPES ────────────────────────────────────────────────────────
const ELECTRODE_TYPES = [
  { id: 'graphite', name: 'Graphite (inert)' },
  { id: 'copper',   name: 'Copper (active)'  },
];

// ═══════════════════════════════════════════════════════════════════════════
// 2. ELECTROLYSIS EXPERIMENTS
// ═══════════════════════════════════════════════════════════════════════════
// Key: electrolyte id + '_' + electrode type id
// Each entry:
//   cathode / anode:
//     product     : what forms
//     type        : 'gas' | 'deposit' | 'none'
//     gasColor    : CSS colour for bubble animation (gas only)
//     depositColor: CSS colour for deposit layer (deposit only)
//     halfEq      : half-equation (HTML sub/sup)
//     rxnType     : 'reduction' | 'oxidation'
//     observation : one sentence
//   volumeRatio : string e.g. '2:1 (H₂:O₂)' — null if not applicable
//   note        : extra context sentence
//   levels      : string[]

const ELECTROLYSIS = {

  // ── Dilute H₂SO₄ with graphite ─────────────────────────────────────────
  'h2so4_graphite': {
    cathode: {
      product: 'Hydrogen gas (H₂)',
      type: 'gas', gasColor: '#c8e8ff',
      halfEq: '2H<sup>+</sup>(aq) + 2e<sup>−</sup> → H<sub>2</sub>(g)',
      rxnType: 'reduction',
      observation: 'Colourless gas collects — twice the volume as at the anode.',
    },
    anode: {
      product: 'Oxygen gas (O₂)',
      type: 'gas', gasColor: '#fff8c0',
      halfEq: '2H<sub>2</sub>O(l) → O<sub>2</sub>(g) + 4H<sup>+</sup>(aq) + 4e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Colourless gas collects — half the volume of hydrogen.',
    },
    volumeRatio: '2 : 1  (H₂ : O₂)',
    note: 'Overall: 2H₂O → 2H₂ + O₂. The acid is a carrier — its concentration rises as water is used up.',
    levels: ['intermediate','advanced'],
  },

  // ── Acidified water with graphite (same as dilute H₂SO₄) ───────────────
  'acidwater_graphite': {
    cathode: {
      product: 'Hydrogen gas (H₂)',
      type: 'gas', gasColor: '#c8e8ff',
      halfEq: '2H<sup>+</sup>(aq) + 2e<sup>−</sup> → H<sub>2</sub>(g)',
      rxnType: 'reduction',
      observation: 'Colourless gas — twice the volume at the anode.',
    },
    anode: {
      product: 'Oxygen gas (O₂)',
      type: 'gas', gasColor: '#fff8c0',
      halfEq: '2H<sub>2</sub>O(l) → O<sub>2</sub>(g) + 4H<sup>+</sup>(aq) + 4e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Colourless gas — half the volume of hydrogen.',
    },
    volumeRatio: '2 : 1  (H₂ : O₂)',
    note: 'The acid is added only to increase conductivity — water itself is electrolysed.',
    levels: ['intermediate','advanced'],
  },

  // ── CuSO₄ with graphite (inert) electrodes ─────────────────────────────
  'cuso4_graphite': {
    cathode: {
      product: 'Copper deposit',
      type: 'deposit', depositColor: '#c87030',
      halfEq: 'Cu<sup>2+</sup>(aq) + 2e<sup>−</sup> → Cu(s)',
      rxnType: 'reduction',
      observation: 'Pink-brown copper metal coats the cathode.',
    },
    anode: {
      product: 'Oxygen gas (O₂)',
      type: 'gas', gasColor: '#fff8c0',
      halfEq: '2H<sub>2</sub>O(l) → O<sub>2</sub>(g) + 4H<sup>+</sup>(aq) + 4e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Colourless gas bubbles off; solution gradually turns paler.',
    },
    volumeRatio: null,
    note: 'Cu²⁺ ions are preferentially discharged at the cathode. The blue colour fades as Cu²⁺ is used up.',
    levels: ['intermediate','advanced'],
  },

  // ── CuSO₄ with copper electrodes (active) ──────────────────────────────
  'cuso4_copper': {
    cathode: {
      product: 'Copper deposit (grows)',
      type: 'deposit', depositColor: '#c87030',
      halfEq: 'Cu<sup>2+</sup>(aq) + 2e<sup>−</sup> → Cu(s)',
      rxnType: 'reduction',
      observation: 'Cathode grows heavier — copper deposits on it.',
    },
    anode: {
      product: 'Copper dissolves (shrinks)',
      type: 'deposit', depositColor: '#6ab0d8',  // anode shrinks — shown as fading
      halfEq: 'Cu(s) → Cu<sup>2+</sup>(aq) + 2e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Anode slowly dissolves — copper atoms leave as Cu²⁺.',
    },
    volumeRatio: null,
    note: 'The Cu²⁺ concentration stays constant — this is used in copper purification and electroplating.',
    levels: ['intermediate','advanced'],
  },

  // ── Brine with graphite ─────────────────────────────────────────────────
  'brine_graphite': {
    cathode: {
      product: 'Hydrogen gas (H₂)',
      type: 'gas', gasColor: '#c8e8ff',
      halfEq: '2H<sup>+</sup>(aq) + 2e<sup>−</sup> → H<sub>2</sub>(g)',
      rxnType: 'reduction',
      observation: 'Colourless gas — squeaky pop with a lighted splint.',
    },
    anode: {
      product: 'Chlorine gas (Cl₂)',
      type: 'gas', gasColor: '#c8f0a0',
      halfEq: '2Cl<sup>−</sup>(aq) → Cl<sub>2</sub>(g) + 2e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Yellow-green gas — bleaches damp litmus paper.',
    },
    volumeRatio: '1 : 1  (H₂ : Cl₂)',
    note: 'NaOH solution remains. Products: H₂ (fuel), Cl₂ (disinfectant/bleach), NaOH (caustic soda) — the chlor-alkali process.',
    levels: ['intermediate','advanced'],
  },

  // ── Brine with copper (rarely done but included for completeness) ────────
  'brine_copper': {
    cathode: {
      product: 'Hydrogen gas (H₂)',
      type: 'gas', gasColor: '#c8e8ff',
      halfEq: '2H<sup>+</sup>(aq) + 2e<sup>−</sup> → H<sub>2</sub>(g)',
      rxnType: 'reduction',
      observation: 'Colourless gas at the cathode.',
    },
    anode: {
      product: 'Chlorine gas (Cl₂)',
      type: 'gas', gasColor: '#c8f0a0',
      halfEq: '2Cl<sup>−</sup>(aq) → Cl<sub>2</sub>(g) + 2e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Yellow-green gas; copper anode also corrodes slightly.',
    },
    volumeRatio: '1 : 1  (H₂ : Cl₂)',
    note: 'Cl⁻ is preferentially discharged over OH⁻ when concentration is high.',
    levels: ['intermediate','advanced'],
  },

  // ── H₂SO₄ with copper electrodes ───────────────────────────────────────
  'h2so4_copper': {
    cathode: {
      product: 'Hydrogen gas (H₂)',
      type: 'gas', gasColor: '#c8e8ff',
      halfEq: '2H<sup>+</sup>(aq) + 2e<sup>−</sup> → H<sub>2</sub>(g)',
      rxnType: 'reduction',
      observation: 'Hydrogen gas at the cathode.',
    },
    anode: {
      product: 'Copper dissolves',
      type: 'deposit', depositColor: '#6ab0d8',
      halfEq: 'Cu(s) → Cu<sup>2+</sup>(aq) + 2e<sup>−</sup>',
      rxnType: 'oxidation',
      observation: 'Copper anode dissolves; solution turns blue as Cu²⁺ forms.',
    },
    volumeRatio: null,
    note: 'Active copper anode dissolves preferentially over water oxidation.',
    levels: ['intermediate','advanced'],
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 3. ELECTROPLATING SCENARIO
// ═══════════════════════════════════════════════════════════════════════════

const ELECTROPLATING = {
  title:    'Electroplating: Copper-plate a Spoon',
  object:   'Steel spoon (cathode)',
  anode:    'Copper block (anode)',
  solution: 'Copper(II) sulfate solution',
  steps: [
    'Connect the spoon to the negative terminal (cathode).',
    'Connect the copper block to the positive terminal (anode).',
    'Immerse both in copper sulfate solution.',
    'Switch on — copper from the anode dissolves and deposits on the spoon.',
  ],
  cathodeEq: 'Cu<sup>2+</sup>(aq) + 2e<sup>−</sup> → Cu(s)   [deposits on spoon]',
  anodeEq:   'Cu(s) → Cu<sup>2+</sup>(aq) + 2e<sup>−</sup>   [anode dissolves]',
  result:    'The spoon gains a uniform pink-copper coating. The copper block shrinks.',
  levels:    ['intermediate','advanced'],
};

// ═══════════════════════════════════════════════════════════════════════════
// 4. DISPLACEMENT REACTIONS
// ═══════════════════════════════════════════════════════════════════════════
// Each pair: metal dropped into a salt solution.
// reacts: bool — does a reaction occur?

const DISPLACEMENT_PAIRS = [
  {
    metal: 'zinc', metalName: 'Zinc', metalSym: 'Zn',
    solution: 'cuso4', solutionName: 'Copper(II) Sulfate', solutionColor: '#6ab0d8',
    reacts: true,
    depositColor: '#c87030',       // copper brown
    finalColor:   '#d0e8f0',       // paler blue — less Cu²⁺
    observation:  'Blue solution turns paler. Brown copper deposits on the zinc.',
    inference:    'Zinc is higher than copper in the reactivity series — it displaces Cu²⁺.',
    word:    'zinc + copper sulfate → zinc sulfate + copper',
    equation:'Zn(s) + CuSO<sub>4</sub>(aq) → ZnSO<sub>4</sub>(aq) + Cu(s)',
    ionic:   'Zn(s) + Cu<sup>2+</sup>(aq) → Zn<sup>2+</sup>(aq) + Cu(s)',
    levels:  ['intermediate','advanced'],
  },
  {
    metal: 'iron', metalName: 'Iron', metalSym: 'Fe',
    solution: 'cuso4', solutionName: 'Copper(II) Sulfate', solutionColor: '#6ab0d8',
    reacts: true,
    depositColor: '#c87030',
    finalColor:   '#c0d8e8',
    observation:  'Blue solution turns paler. Brown copper coats the iron.',
    inference:    'Iron is above copper in the reactivity series.',
    word:    'iron + copper sulfate → iron sulfate + copper',
    equation:'Fe(s) + CuSO<sub>4</sub>(aq) → FeSO<sub>4</sub>(aq) + Cu(s)',
    ionic:   'Fe(s) + Cu<sup>2+</sup>(aq) → Fe<sup>2+</sup>(aq) + Cu(s)',
    levels:  ['intermediate','advanced'],
  },
  {
    metal: 'copper', metalName: 'Copper', metalSym: 'Cu',
    solution: 'znso4', solutionName: 'Zinc Sulfate', solutionColor: '#e8f8f0',
    reacts: false,
    depositColor: null,
    finalColor:   '#e8f8f0',       // unchanged
    observation:  'No visible change. Solution stays colourless.',
    inference:    'Copper is below zinc — it cannot displace Zn²⁺.',
    word:    'copper + zinc sulfate → no reaction',
    equation:'Cu(s) + ZnSO<sub>4</sub>(aq) → no reaction',
    ionic:   'Cu cannot displace Zn<sup>2+</sup> — Cu is less reactive than Zn.',
    levels:  ['intermediate','advanced'],
  },
  {
    metal: 'zinc', metalName: 'Zinc', metalSym: 'Zn',
    solution: 'feso4', solutionName: 'Iron(II) Sulfate', solutionColor: '#d0e8d0',
    reacts: true,
    depositColor: '#a08060',       // dull grey-brown iron
    finalColor:   '#e0f0e0',
    observation:  'Green solution fades. Grey iron deposits on the zinc.',
    inference:    'Zinc is above iron in the reactivity series.',
    word:    'zinc + iron sulfate → zinc sulfate + iron',
    equation:'Zn(s) + FeSO<sub>4</sub>(aq) → ZnSO<sub>4</sub>(aq) + Fe(s)',
    ionic:   'Zn(s) + Fe<sup>2+</sup>(aq) → Zn<sup>2+</sup>(aq) + Fe(s)',
    levels:  ['intermediate','advanced'],
  },
  {
    metal: 'copper', metalName: 'Copper', metalSym: 'Cu',
    solution: 'feso4', solutionName: 'Iron(II) Sulfate', solutionColor: '#d0e8d0',
    reacts: false,
    depositColor: null,
    finalColor:   '#d0e8d0',
    observation:  'No change.',
    inference:    'Copper is below iron — no displacement.',
    word:    'copper + iron sulfate → no reaction',
    equation:'Cu(s) + FeSO<sub>4</sub>(aq) → no reaction',
    ionic:   'Cu cannot displace Fe<sup>2+</sup>.',
    levels:  ['intermediate','advanced'],
  },
];

// ── REACTIVITY SERIES (for the draggable ranking strip) ───────────────────
// Ordered most reactive → least reactive.
const REACTIVITY_SERIES = [
  { sym: 'K',  name: 'Potassium'  },
  { sym: 'Na', name: 'Sodium'     },
  { sym: 'Ca', name: 'Calcium'    },
  { sym: 'Mg', name: 'Magnesium'  },
  { sym: 'Al', name: 'Aluminium'  },
  { sym: 'Zn', name: 'Zinc'       },
  { sym: 'Fe', name: 'Iron'       },
  { sym: 'Pb', name: 'Lead'       },
  { sym: 'H',  name: 'Hydrogen'   },   // reference point
  { sym: 'Cu', name: 'Copper'     },
  { sym: 'Ag', name: 'Silver'     },
  { sym: 'Au', name: 'Gold'       },
];

// Salt solutions available for displacement workspace
const DISP_SOLUTIONS = [
  { id: 'cuso4', name: 'CuSO₄(aq)', color: '#6ab0d8' },
  { id: 'znso4', name: 'ZnSO₄(aq)', color: '#e8f8f0' },
  { id: 'feso4', name: 'FeSO₄(aq)', color: '#d0e8d0' },
];

// Metals available to drop into the solution
const DISP_METALS = [
  { id: 'zinc',   name: 'Zinc',   sym: 'Zn', color: '#e8e8d8' },
  { id: 'iron',   name: 'Iron',   sym: 'Fe', color: '#c8b8a0' },
  { id: 'copper', name: 'Copper', sym: 'Cu', color: '#f0c880' },
];
