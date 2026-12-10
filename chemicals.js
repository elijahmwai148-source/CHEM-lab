// chemicals.js — Maabara
// Pure chemical property data. No logic here.
// The engine (engine.js) reads these properties and derives reactions.
//
// Fields on every chemical:
//   id           : string   — key used everywhere
//   name         : string   — display name
//   formula      : string   — chemical formula (plain text, used in equations)
//   type         : 'metal' | 'acid' | 'base' | 'water' | 'salt-solution' | 'indicator'
//   ph           : number   — representative pH for the beaker pH estimator
//   color        : string   — bottle fill hex colour (UI only)
//   symbol       : string   — short SVG label (UI only)
//   levels       : string[] — 'basic' | 'intermediate' | 'advanced'
//
// Extra fields used by engine.js:
//   reactivity   : number   — metals only; higher = more reactive
//                             K=10 Na=9 Ca=8 Mg=7 Al=6 Zn=5 Fe=4 Pb=3 H≈2.5 Cu=2 Ag=1
//                             Li=11 (above K in group 1)
//   flameColor   : string?  — metal ion flame-test colour (hex); null if no colour
//   metalOxide   : string?  — formula of the metal's oxide (for combustion)
//   oxideSoluble : bool?    — true if the metal oxide dissolves in water to form a base
//   heatSign     : +1|-1    — +1 exothermic (releases heat), -1 endothermic (absorbs heat)
//                             Used for metal+acid and metal+water reactions.
//   ionId        : string?  — cation id key used in the solubility table (e.g. 'Cu2+')
//   anionId      : string?  — anion id key (salt-solutions only)
//   strongAcid   : bool?    — true if the acid fully dissociates (HCl, H2SO4)
//   weak         : bool?    — true if acid/base only partially dissociates

const CHEMICALS = [

  // ══ ALKALI METALS (Group 1) ═════════════════════════════════════════════
  {
    id: 'lithium', name: 'Lithium', formula: 'Li', type: 'metal',
    ph: 7, color: '#d0e8ff', symbol: 'Li', levels: ['intermediate','advanced'],
    reactivity: 11, flameColor: '#e8203a',  // crimson
    metalOxide: 'Li2O', oxideSoluble: true, heatSign: +1, ionId: 'Li+',
  },
  {
    id: 'potassium', name: 'Potassium', formula: 'K', type: 'metal',
    ph: 7, color: '#d4b8e0', symbol: 'K', levels: ['intermediate','advanced'],
    reactivity: 10, flameColor: '#c97de8',  // lilac
    metalOxide: 'K2O', oxideSoluble: true, heatSign: +1, ionId: 'K+',
  },
  {
    id: 'sodium', name: 'Sodium', formula: 'Na', type: 'metal',
    ph: 7, color: '#c8e6f5', symbol: 'Na', levels: ['intermediate','advanced'],
    reactivity: 9, flameColor: '#ffd700',   // golden yellow
    metalOxide: 'Na2O', oxideSoluble: true, heatSign: +1, ionId: 'Na+',
  },
  {
    id: 'calcium', name: 'Calcium', formula: 'Ca', type: 'metal',
    ph: 7, color: '#e8e0d0', symbol: 'Ca', levels: ['intermediate','advanced'],
    reactivity: 8, flameColor: '#c84820',   // brick red
    metalOxide: 'CaO', oxideSoluble: true, heatSign: +1, ionId: 'Ca2+',
  },
  {
    id: 'magnesium', name: 'Magnesium', formula: 'Mg', type: 'metal',
    ph: 7, color: '#e0ede0', symbol: 'Mg', levels: ['basic','intermediate','advanced'],
    reactivity: 7, flameColor: '#ffffff',   // dazzling white (combustion)
    metalOxide: 'MgO', oxideSoluble: false, heatSign: +1, ionId: 'Mg2+',
  },
  {
    id: 'aluminium', name: 'Aluminium', formula: 'Al', type: 'metal',
    ph: 7, color: '#dde8ee', symbol: 'Al', levels: ['intermediate','advanced'],
    reactivity: 6, flameColor: null,
    metalOxide: 'Al2O3', oxideSoluble: false, heatSign: +1, ionId: 'Al3+',
  },
  {
    id: 'zinc', name: 'Zinc', formula: 'Zn', type: 'metal',
    ph: 7, color: '#e8e8d8', symbol: 'Zn', levels: ['basic','intermediate','advanced'],
    reactivity: 5, flameColor: null,
    metalOxide: 'ZnO', oxideSoluble: false, heatSign: +1, ionId: 'Zn2+',
  },
  {
    id: 'iron', name: 'Iron', formula: 'Fe', type: 'metal',
    ph: 7, color: '#e0d8d0', symbol: 'Fe', levels: ['basic','intermediate','advanced'],
    reactivity: 4, flameColor: null,
    metalOxide: 'Fe2O3', oxideSoluble: false, heatSign: +1, ionId: 'Fe3+',
  },
  {
    id: 'lead', name: 'Lead', formula: 'Pb', type: 'metal',
    ph: 7, color: '#d8d8d8', symbol: 'Pb', levels: ['intermediate','advanced'],
    reactivity: 3, flameColor: null,
    metalOxide: 'PbO', oxideSoluble: false, heatSign: +1, ionId: 'Pb2+',
  },
  {
    id: 'copper', name: 'Copper', formula: 'Cu', type: 'metal',
    ph: 7, color: '#f0d0a0', symbol: 'Cu', levels: ['basic','intermediate','advanced'],
    reactivity: 2, flameColor: '#20c8c0',   // blue-green (flame test)
    metalOxide: 'CuO', oxideSoluble: false, heatSign: +1, ionId: 'Cu2+',
  },
  {
    id: 'silver', name: 'Silver', formula: 'Ag', type: 'metal',
    ph: 7, color: '#e8e8e8', symbol: 'Ag', levels: ['intermediate','advanced'],
    reactivity: 1, flameColor: null,
    metalOxide: 'Ag2O', oxideSoluble: false, heatSign: +1, ionId: 'Ag+',
  },

  // ══ ACIDS ════════════════════════════════════════════════════════════════
  {
    id: 'hcl', name: 'Dil. Hydrochloric Acid', formula: 'HCl', type: 'acid',
    ph: 2, color: '#f5f0a0', symbol: 'HCl', levels: ['basic','intermediate','advanced'],
    strongAcid: true, anionId: 'Cl-', heatSign: -1,
  },
  {
    id: 'h2so4', name: 'Dil. Sulfuric Acid', formula: 'H2SO4', type: 'acid',
    ph: 2, color: '#f0f0c0', symbol: 'H₂SO₄', levels: ['intermediate','advanced'],
    strongAcid: true, anionId: 'SO42-', heatSign: -1,
  },
  {
    id: 'ethanoic', name: 'Ethanoic Acid', formula: 'CH3COOH', type: 'acid',
    ph: 4, color: '#f8f4d8', symbol: 'CH₃COOH', levels: ['intermediate','advanced'],
    strongAcid: false, weak: true, anionId: 'CH3COO-', heatSign: -1,
  },

  // ══ BASES ════════════════════════════════════════════════════════════════
  {
    id: 'naoh', name: 'Sodium Hydroxide', formula: 'NaOH', type: 'base',
    ph: 13, color: '#d0eedd', symbol: 'NaOH', levels: ['basic','intermediate','advanced'],
    strongAcid: false, ionId: 'Na+', anionId: 'OH-', heatSign: -1,
  },
  {
    id: 'ammonia', name: 'Ammonia Solution', formula: 'NH3', type: 'base',
    ph: 11, color: '#e8f8e0', symbol: 'NH₃', levels: ['intermediate','advanced'],
    weak: true, ionId: 'NH4+', anionId: 'OH-', heatSign: -1,
  },

  // ══ WATER ════════════════════════════════════════════════════════════════
  {
    id: 'water', name: 'Water', formula: 'H2O', type: 'water',
    ph: 7, color: '#a8d8f0', symbol: 'H₂O', levels: ['basic','intermediate','advanced'],
    heatSign: 0,
  },

  // ══ SALT SOLUTIONS ═══════════════════════════════════════════════════════
  // ionId = cation, anionId = anion — the engine uses these for displacement
  // and precipitation lookups.
  {
    id: 'cuso4', name: 'Copper(II) Sulfate', formula: 'CuSO4', type: 'salt-solution',
    ph: 6, color: '#6ab0d8', symbol: 'CuSO₄', levels: ['intermediate','advanced'],
    ionId: 'Cu2+', anionId: 'SO42-', heatSign: 0,
  },

  // ══ INDICATORS (inert — pH 7, no shift to beaker pH) ════════════════════
  {
    id: 'litmus-red',    name: 'Litmus (red)',        formula: null, type: 'indicator',
    ph: 7, color: '#e87070', symbol: 'Lit-R', levels: ['basic','intermediate','advanced'],
  },
  {
    id: 'litmus-blue',   name: 'Litmus (blue)',       formula: null, type: 'indicator',
    ph: 7, color: '#7070e8', symbol: 'Lit-B', levels: ['basic','intermediate','advanced'],
  },
  {
    id: 'phenolph',      name: 'Phenolphthalein',     formula: null, type: 'indicator',
    ph: 7, color: '#f0e8f8', symbol: 'PhPh',  levels: ['intermediate','advanced'],
  },
  {
    id: 'methyl-orange', name: 'Methyl Orange',       formula: null, type: 'indicator',
    ph: 7, color: '#f0a840', symbol: 'MO',    levels: ['intermediate','advanced'],
  },
  {
    id: 'universal',     name: 'Universal Indicator', formula: null, type: 'indicator',
    ph: 7, color: '#80c860', symbol: 'UI',    levels: ['basic','intermediate','advanced'],
  },
  {
    id: 'bromothymol',   name: 'Bromothymol Blue',    formula: null, type: 'indicator',
    ph: 7, color: '#50a8d0', symbol: 'BTB',   levels: ['intermediate','advanced'],
  },
  {
    id: 'red-cabbage',   name: 'Red Cabbage Extract', formula: null, type: 'indicator',
    ph: 7, color: '#8858a8', symbol: 'RC',    levels: ['basic','intermediate','advanced'],
  },
];

// Quick O(1) lookup by id.
const CHEM = {};
CHEMICALS.forEach(c => { CHEM[c.id] = c; });
