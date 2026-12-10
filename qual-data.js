// qual-data.js — Maabara
// Pure data for the Qualitative Analysis activity.
// No logic here. Loaded before qual-ui.js.
//
// Structure:
//   REAGENTS      — dropper bottles on the shelf
//   CATION_TESTS  — results for each cation with NaOH and NH3
//   ANION_TESTS   — results for each anion with specific reagents
//   GAS_TESTS     — gas identification tests
//   QA_UNKNOWNS   — pool of unknowns for mystery mode

// ═══════════════════════════════════════════════════════════════════════════
// 1. REAGENTS (dropper shelf)
// ═══════════════════════════════════════════════════════════════════════════
// type: 'cation-reagent' | 'anion-reagent' | 'gas-reagent'

const REAGENTS = [
  { id: 'naoh',    name: 'NaOH(aq)',         color: '#d0eedd', type: 'cation-reagent',
    desc: 'Sodium hydroxide — used to test for cations by forming precipitates.' },
  { id: 'nh3',     name: 'NH₃(aq)',           color: '#e8f8e0', type: 'cation-reagent',
    desc: 'Ammonia solution — used to confirm cations; some precipitates dissolve in excess.' },
  { id: 'hcl',     name: 'Dil. HCl',          color: '#f5f0a0', type: 'anion-reagent',
    desc: 'Dilute hydrochloric acid — reacts with carbonates to produce CO₂.' },
  { id: 'hno3',    name: 'Dil. HNO₃',         color: '#f8f8c0', type: 'anion-reagent',
    desc: 'Dilute nitric acid — used before AgNO₃ to acidify the solution.' },
  { id: 'agno3',   name: 'AgNO₃(aq)',          color: '#f0f0f0', type: 'anion-reagent',
    desc: 'Silver nitrate — added after acidification to test for halide ions.' },
  { id: 'bacl2',   name: 'BaCl₂(aq)',          color: '#e8e8f8', type: 'anion-reagent',
    desc: 'Barium chloride — forms a white precipitate with sulfate ions.' },
  { id: 'k2cr2o7', name: 'Acidified K₂Cr₂O₇', color: '#ff9900', type: 'anion-reagent',
    desc: 'Acidified potassium dichromate — orange; turns green when reduced.' },
  { id: 'limewater',name: 'Limewater',          color: '#f0f8f0', type: 'gas-reagent',
    desc: 'Ca(OH)₂(aq) — turns milky white when CO₂ is bubbled through.' },
  { id: 'litmus-r', name: 'Damp Red Litmus',    color: '#e87070', type: 'gas-reagent',
    desc: 'Turns blue in the presence of alkaline gases (NH₃).' },
  { id: 'litmus-b', name: 'Damp Blue Litmus',   color: '#7070e8', type: 'gas-reagent',
    desc: 'Turns red / is bleached by acidic or oxidising gases (HCl, Cl₂).' },
  { id: 'splint',   name: 'Glowing Splint',     color: '#c8a06e', type: 'gas-reagent',
    desc: 'A just-extinguished splint — relights in pure oxygen.' },
  { id: 'lit-splint',name: 'Lighted Splint',    color: '#ff8020', type: 'gas-reagent',
    desc: 'A burning splint — gives a squeaky pop with hydrogen.' },
];

const REAGENT = {};
REAGENTS.forEach(r => { REAGENT[r.id] = r; });

// ═══════════════════════════════════════════════════════════════════════════
// 2. CATION TESTS
// ═══════════════════════════════════════════════════════════════════════════
// Each cation entry has results for two reagents: naoh and nh3.
// Each result:
//   pptColor    : CSS colour of the precipitate
//   observation : what the student sees
//   excess      : what happens when more reagent is added
//   inference   : what the colour tells us
//   ionic       : ionic equation (HTML sub/sup)
//   excessIonic : ionic equation for the excess reaction (if any)

const CATION_TESTS = [
  {
    id: 'cu2+', name: 'Cu²⁺', fullName: 'Copper(II)',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#5b8ff5',
      observation: 'Blue gelatinous precipitate forms.',
      excess:      'Precipitate remains — insoluble in excess NaOH.',
      inference:   'Cu²⁺ ions present.',
      ionic:       'Cu<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq) → Cu(OH)<sub>2</sub>(s)',
      excessIonic: null,
    },
    nh3: {
      pptColor:    '#5b8ff5',
      observation: 'Blue precipitate forms.',
      excess:      'Precipitate dissolves to give a deep blue solution (tetraamminecopper(II)).',
      inference:   'Cu²⁺ confirmed.',
      ionic:       'Cu<sup>2+</sup>(aq) + 2NH<sub>3</sub>(aq) + 2H<sub>2</sub>O(l) → Cu(OH)<sub>2</sub>(s) + 2NH<sub>4</sub><sup>+</sup>(aq)',
      excessIonic: 'Cu(OH)<sub>2</sub>(s) + 4NH<sub>3</sub>(aq) → [Cu(NH<sub>3</sub>)<sub>4</sub>]<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq)',
      excessColor: '#1a3a8f',   // deep blue solution
      excessObs:   'Deep royal-blue solution forms.',
    },
  },
  {
    id: 'fe2+', name: 'Fe²⁺', fullName: 'Iron(II)',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#7ab87a',
      observation: 'Dirty green precipitate forms, turning brown on standing (oxidation).',
      excess:      'Precipitate remains — insoluble in excess NaOH.',
      inference:   'Fe²⁺ ions present.',
      ionic:       'Fe<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq) → Fe(OH)<sub>2</sub>(s)',
      excessIonic: null,
    },
    nh3: {
      pptColor:    '#7ab87a',
      observation: 'Dirty green precipitate forms.',
      excess:      'Precipitate remains insoluble in excess NH₃.',
      inference:   'Fe²⁺ present (not dissolved by excess NH₃, unlike Cu²⁺).',
      ionic:       'Fe<sup>2+</sup>(aq) + 2NH<sub>3</sub>(aq) + 2H<sub>2</sub>O(l) → Fe(OH)<sub>2</sub>(s) + 2NH<sub>4</sub><sup>+</sup>(aq)',
      excessIonic: null,
    },
  },
  {
    id: 'fe3+', name: 'Fe³⁺', fullName: 'Iron(III)',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#c05010',
      observation: 'Red-brown gelatinous precipitate forms.',
      excess:      'Precipitate remains — insoluble in excess NaOH.',
      inference:   'Fe³⁺ ions present.',
      ionic:       'Fe<sup>3+</sup>(aq) + 3OH<sup>−</sup>(aq) → Fe(OH)<sub>3</sub>(s)',
      excessIonic: null,
    },
    nh3: {
      pptColor:    '#c05010',
      observation: 'Red-brown precipitate forms.',
      excess:      'Precipitate remains insoluble in excess NH₃.',
      inference:   'Fe³⁺ confirmed.',
      ionic:       'Fe<sup>3+</sup>(aq) + 3NH<sub>3</sub>(aq) + 3H<sub>2</sub>O(l) → Fe(OH)<sub>3</sub>(s) + 3NH<sub>4</sub><sup>+</sup>(aq)',
      excessIonic: null,
    },
  },
  {
    id: 'zn2+', name: 'Zn²⁺', fullName: 'Zinc',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#e8e8e8',
      observation: 'White precipitate forms.',
      excess:      'Precipitate dissolves in excess NaOH — amphoteric hydroxide.',
      inference:   'Zn²⁺ (or Al³⁺ or Pb²⁺) present.',
      ionic:       'Zn<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq) → Zn(OH)<sub>2</sub>(s)',
      excessIonic: 'Zn(OH)<sub>2</sub>(s) + 2OH<sup>−</sup>(aq) → [Zn(OH)<sub>4</sub>]<sup>2−</sup>(aq)',
      excessColor: '#f0f8ff',
      excessObs:   'White precipitate dissolves — colourless solution.',
    },
    nh3: {
      pptColor:    '#e8e8e8',
      observation: 'White precipitate forms.',
      excess:      'Precipitate dissolves in excess NH₃ — forms tetraamminezinc complex.',
      inference:   'Zn²⁺ confirmed (dissolves in excess NH₃, distinguishing it from Al³⁺).',
      ionic:       'Zn<sup>2+</sup>(aq) + 2NH<sub>3</sub>(aq) + 2H<sub>2</sub>O(l) → Zn(OH)<sub>2</sub>(s) + 2NH<sub>4</sub><sup>+</sup>(aq)',
      excessIonic: 'Zn(OH)<sub>2</sub>(s) + 4NH<sub>3</sub>(aq) → [Zn(NH<sub>3</sub>)<sub>4</sub>]<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq)',
      excessColor: '#f0f8ff',
      excessObs:   'White precipitate dissolves — colourless solution.',
    },
  },
  {
    id: 'al3+', name: 'Al³⁺', fullName: 'Aluminium',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#e8e8e8',
      observation: 'White gelatinous precipitate forms.',
      excess:      'Precipitate dissolves in excess NaOH — amphoteric.',
      inference:   'Al³⁺ (or Zn²⁺ or Pb²⁺) present.',
      ionic:       'Al<sup>3+</sup>(aq) + 3OH<sup>−</sup>(aq) → Al(OH)<sub>3</sub>(s)',
      excessIonic: 'Al(OH)<sub>3</sub>(s) + OH<sup>−</sup>(aq) → [Al(OH)<sub>4</sub>]<sup>−</sup>(aq)',
      excessColor: '#f0f8ff',
      excessObs:   'White precipitate dissolves — colourless solution.',
    },
    nh3: {
      pptColor:    '#e8e8e8',
      observation: 'White precipitate forms.',
      excess:      'Precipitate remains insoluble in excess NH₃ — distinguishes Al³⁺ from Zn²⁺.',
      inference:   'Al³⁺ likely (does not dissolve in excess NH₃).',
      ionic:       'Al<sup>3+</sup>(aq) + 3NH<sub>3</sub>(aq) + 3H<sub>2</sub>O(l) → Al(OH)<sub>3</sub>(s) + 3NH<sub>4</sub><sup>+</sup>(aq)',
      excessIonic: null,
    },
  },
  {
    id: 'pb2+', name: 'Pb²⁺', fullName: 'Lead(II)',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#e8e8e8',
      observation: 'White precipitate forms.',
      excess:      'Precipitate dissolves in excess NaOH — amphoteric.',
      inference:   'Pb²⁺ (or Zn²⁺ or Al³⁺) present.',
      ionic:       'Pb<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq) → Pb(OH)<sub>2</sub>(s)',
      excessIonic: 'Pb(OH)<sub>2</sub>(s) + 2OH<sup>−</sup>(aq) → [Pb(OH)<sub>4</sub>]<sup>2−</sup>(aq)',
      excessColor: '#f0f8ff',
      excessObs:   'White precipitate dissolves — colourless solution.',
    },
    nh3: {
      pptColor:    '#e8e8e8',
      observation: 'White precipitate forms.',
      excess:      'Precipitate remains insoluble in excess NH₃.',
      inference:   'Pb²⁺ possible (insoluble in excess NH₃).',
      ionic:       'Pb<sup>2+</sup>(aq) + 2NH<sub>3</sub>(aq) + 2H<sub>2</sub>O(l) → Pb(OH)<sub>2</sub>(s) + 2NH<sub>4</sub><sup>+</sup>(aq)',
      excessIonic: null,
    },
  },
  {
    id: 'ca2+', name: 'Ca²⁺', fullName: 'Calcium',
    levels: ['intermediate', 'advanced'],
    naoh: {
      pptColor:    '#e8e8e8',
      observation: 'White precipitate forms (slight — Ca(OH)₂ is sparingly soluble).',
      excess:      'Precipitate remains — Ca(OH)₂ is insoluble in excess NaOH.',
      inference:   'Ca²⁺ possibly present.',
      ionic:       'Ca<sup>2+</sup>(aq) + 2OH<sup>−</sup>(aq) → Ca(OH)<sub>2</sub>(s)',
      excessIonic: null,
    },
    nh3: {
      pptColor:    null,
      observation: 'Little or no precipitate (Ca(OH)₂ too soluble).',
      excess:      'No change.',
      inference:   'Ca²⁺ not confirmed by NH₃ — use flame test (brick red).',
      ionic:       '— (no significant precipitate)',
      excessIonic: null,
    },
  },
];

const CATION = {};
CATION_TESTS.forEach(c => { CATION[c.id] = c; });

// ═══════════════════════════════════════════════════════════════════════════
// 3. ANION TESTS
// ═══════════════════════════════════════════════════════════════════════════

const ANION_TESTS = [
  {
    id: 'cl-', name: 'Cl⁻', fullName: 'Chloride',
    levels: ['intermediate', 'advanced'],
    reagent: 'agno3',      // reagent id — acidify with HNO₃ first
    pptColor: '#f0f0f0',
    observation: 'White precipitate forms (insoluble in dilute HNO₃, soluble in NH₃).',
    inference:   'Cl⁻ ions present.',
    ionic:       'Ag<sup>+</sup>(aq) + Cl<sup>−</sup>(aq) → AgCl(s)',
    note:        'Acidify with dilute HNO₃ first to remove carbonate/sulfate interference.',
  },
  {
    id: 'so42-', name: 'SO₄²⁻', fullName: 'Sulfate',
    levels: ['intermediate', 'advanced'],
    reagent: 'bacl2',
    pptColor: '#f0f0e8',
    observation: 'Dense white precipitate forms — insoluble in dilute HCl.',
    inference:   'SO₄²⁻ ions present.',
    ionic:       'Ba<sup>2+</sup>(aq) + SO<sub>4</sub><sup>2−</sup>(aq) → BaSO<sub>4</sub>(s)',
    note:        'Acidify with dilute HCl first to remove carbonate interference.',
  },
  {
    id: 'co32-', name: 'CO₃²⁻', fullName: 'Carbonate',
    levels: ['basic', 'intermediate', 'advanced'],
    reagent: 'hcl',
    pptColor: null,         // no precipitate — gas evolved
    observation: 'Fizzing — colourless gas produced. Limewater turns milky.',
    inference:   'CO₃²⁻ ions present.',
    ionic:       'CO<sub>3</sub><sup>2−</sup>(aq) + 2H<sup>+</sup>(aq) → H<sub>2</sub>O(l) + CO<sub>2</sub>(g)',
    note:        'Bubble the gas through limewater to confirm CO₂.',
  },
];

const ANION = {};
ANION_TESTS.forEach(a => { ANION[a.id] = a; });

// ═══════════════════════════════════════════════════════════════════════════
// 4. GAS TESTS
// ═══════════════════════════════════════════════════════════════════════════

const GAS_TESTS = [
  {
    id:          'h2',
    name:        'Hydrogen (H₂)',
    reagent:     'lit-splint',
    observation: 'Lighted splint gives a squeaky pop.',
    inference:   'Hydrogen gas present.',
    ionic:       '2H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2H<sub>2</sub>O(g)',
    levels:      ['basic', 'intermediate', 'advanced'],
  },
  {
    id:          'o2',
    name:        'Oxygen (O₂)',
    reagent:     'splint',
    observation: 'Glowing splint relights.',
    inference:   'Oxygen gas present.',
    ionic:       '— (element, no ionic equation)',
    levels:      ['basic', 'intermediate', 'advanced'],
  },
  {
    id:          'co2',
    name:        'Carbon dioxide (CO₂)',
    reagent:     'limewater',
    observation: 'Limewater turns milky white.',
    inference:   'Carbon dioxide gas present.',
    ionic:       'Ca(OH)<sub>2</sub>(aq) + CO<sub>2</sub>(g) → CaCO<sub>3</sub>(s) + H<sub>2</sub>O(l)',
    levels:      ['basic', 'intermediate', 'advanced'],
  },
  {
    id:          'nh3',
    name:        'Ammonia (NH₃)',
    reagent:     'litmus-r',
    observation: 'Damp red litmus paper turns blue.',
    inference:   'Ammonia gas present — alkaline gas.',
    ionic:       'NH<sub>3</sub>(g) + H<sub>2</sub>O(l) → NH<sub>4</sub><sup>+</sup>(aq) + OH<sup>−</sup>(aq)',
    levels:      ['intermediate', 'advanced'],
  },
  {
    id:          'cl2',
    name:        'Chlorine (Cl₂)',
    reagent:     'litmus-b',
    observation: 'Damp blue litmus paper is first turned red, then bleached white.',
    inference:   'Chlorine gas present — acidic and oxidising.',
    ionic:       'Cl<sub>2</sub>(g) + H<sub>2</sub>O(l) ⇌ HCl(aq) + HClO(aq)',
    levels:      ['intermediate', 'advanced'],
  },
];

const GAS = {};
GAS_TESTS.forEach(g => { GAS[g.id] = g; });

// ═══════════════════════════════════════════════════════════════════════════
// 5. MYSTERY UNKNOWNS POOL
// ═══════════════════════════════════════════════════════════════════════════
// Each unknown has a cation, an anion, and a display label.
// The mystery engine reveals behaviour step by step as the student tests.

const QA_UNKNOWNS = [
  { id: 'u1', label: 'Solution A', cation: 'cu2+',  anion: 'so42-' },
  { id: 'u2', label: 'Solution B', cation: 'fe3+',  anion: 'cl-'   },
  { id: 'u3', label: 'Solution C', cation: 'zn2+',  anion: 'so42-' },
  { id: 'u4', label: 'Solution D', cation: 'al3+',  anion: 'cl-'   },
  { id: 'u5', label: 'Solution E', cation: 'ca2+',  anion: 'co32-' },
  { id: 'u6', label: 'Solution F', cation: 'fe2+',  anion: 'so42-' },
  { id: 'u7', label: 'Solution G', cation: 'pb2+',  anion: 'cl-'   },
];
