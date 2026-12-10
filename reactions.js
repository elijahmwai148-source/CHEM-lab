// reactions.js — Maabara
// Pure chemistry reference data. No logic here.
// engine.js reads every table in this file to derive reactions.

// ═══════════════════════════════════════════════════════════════════════════
// 1. REACTIVITY SERIES
// ═══════════════════════════════════════════════════════════════════════════
// Ordered most → least reactive. The engine compares reactivity numbers
// (stored on each metal in chemicals.js) against these thresholds:
//   rank ≥ 8  : reacts with cold water
//   rank > 2.5: displaces H₂ from dilute acid (above hydrogen in series)
//   rank > target metal's rank: displaces that metal from its salt solution

// Reference thresholds (not an array — just named constants for readability).
const REACT = {
  WATER_THRESHOLD: 8,   // minimum reactivity to react with cold water
  ACID_THRESHOLD:  2.5, // minimum reactivity to displace H₂ from dilute acid
};

// ═══════════════════════════════════════════════════════════════════════════
// 2. SOLUBILITY RULES
// ═══════════════════════════════════════════════════════════════════════════
// Used by the engine to decide whether a potential ionic product precipitates.
// Rules are checked in order; first match wins.
//
// Format: { cation, anion, soluble, note }
//   cation / anion : ion id string, or '*' for "any"
//   soluble        : true = stays in solution, false = precipitates
//   note           : reason shown to learner

const SOLUBILITY = [
  // ── Nitrates: ALL soluble ───────────────────────────────────────────────
  { cation: '*',    anion: 'NO3-',   soluble: true,
    note: 'All nitrates are soluble.' },

  // ── Chlorides: soluble EXCEPT Ag⁺ and Pb²⁺ ─────────────────────────────
  { cation: 'Ag+',  anion: 'Cl-',   soluble: false,
    note: 'Silver chloride is insoluble — white precipitate.' },
  { cation: 'Pb2+', anion: 'Cl-',   soluble: false,
    note: 'Lead(II) chloride is insoluble — white precipitate.' },
  { cation: '*',    anion: 'Cl-',   soluble: true,
    note: 'Most chlorides are soluble.' },

  // ── Sulfates: soluble EXCEPT Ba²⁺, Ca²⁺, Pb²⁺ ──────────────────────────
  { cation: 'Ba2+', anion: 'SO42-', soluble: false,
    note: 'Barium sulfate is insoluble — dense white precipitate.' },
  { cation: 'Ca2+', anion: 'SO42-', soluble: false,
    note: 'Calcium sulfate is sparingly soluble — slight white precipitate.' },
  { cation: 'Pb2+', anion: 'SO42-', soluble: false,
    note: 'Lead(II) sulfate is insoluble — white precipitate.' },
  { cation: '*',    anion: 'SO42-', soluble: true,
    note: 'Most sulfates are soluble.' },

  // ── Carbonates: insoluble EXCEPT Na⁺, K⁺, Li⁺, NH₄⁺ ───────────────────
  { cation: 'Na+',  anion: 'CO32-', soluble: true,
    note: 'Sodium carbonate is soluble.' },
  { cation: 'K+',   anion: 'CO32-', soluble: true,
    note: 'Potassium carbonate is soluble.' },
  { cation: 'Li+',  anion: 'CO32-', soluble: true,
    note: 'Lithium carbonate is soluble.' },
  { cation: 'NH4+', anion: 'CO32-', soluble: true,
    note: 'Ammonium carbonate is soluble.' },
  { cation: '*',    anion: 'CO32-', soluble: false,
    note: 'Most carbonates are insoluble — white precipitate.' },

  // ── Hydroxides: soluble ONLY Na⁺, K⁺, Li⁺, NH₄⁺, Ba²⁺ ─────────────────
  { cation: 'Na+',  anion: 'OH-',   soluble: true,
    note: 'Sodium hydroxide is soluble.' },
  { cation: 'K+',   anion: 'OH-',   soluble: true,
    note: 'Potassium hydroxide is soluble.' },
  { cation: 'Li+',  anion: 'OH-',   soluble: true,
    note: 'Lithium hydroxide is soluble.' },
  { cation: 'NH4+', anion: 'OH-',   soluble: true,
    note: 'Ammonium hydroxide (ammonia solution) is soluble.' },
  { cation: 'Ba2+', anion: 'OH-',   soluble: true,
    note: 'Barium hydroxide is soluble.' },
  { cation: 'Ca2+', anion: 'OH-',   soluble: false,
    note: 'Calcium hydroxide is sparingly soluble — slight white precipitate.' },
  { cation: '*',    anion: 'OH-',   soluble: false,
    note: 'Most metal hydroxides are insoluble.' },
];

// ── isSoluble(cationId, anionId) ─────────────────────────────────────────
// Helper used by engine.js. Returns { soluble: bool, note: string }.
function isSoluble(cation, anion) {
  for (const rule of SOLUBILITY) {
    const cMatch = rule.cation === '*' || rule.cation === cation;
    const aMatch = rule.anion  === anion;
    if (cMatch && aMatch) return { soluble: rule.soluble, note: rule.note };
  }
  // Default: assume soluble if no rule found.
  return { soluble: true, note: 'No solubility rule found — assumed soluble.' };
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. PRECIPITATE COLOURS
// ═══════════════════════════════════════════════════════════════════════════
// Keyed by "cation|anion". Engine looks this up when a precipitate forms.
// If not found, the engine falls back to '#e8e8e8' (generic white).

const PPT_COLORS = {
  'Cu2+|OH-':   '#5b8ff5',  // blue — Cu(OH)₂
  'Fe2+|OH-':   '#7ab87a',  // dirty green — Fe(OH)₂
  'Fe3+|OH-':   '#c05010',  // red-brown — Fe(OH)₃
  'Al3+|OH-':   '#e8e8e8',  // white — Al(OH)₃
  'Zn2+|OH-':   '#e8e8e8',  // white — Zn(OH)₂
  'Pb2+|OH-':   '#e8e8e8',  // white — Pb(OH)₂
  'Ca2+|OH-':   '#e8e8e8',  // white — Ca(OH)₂
  'Mg2+|OH-':   '#e8e8e8',  // white — Mg(OH)₂
  'Ag+|Cl-':    '#f0f0f0',  // white — AgCl
  'Pb2+|Cl-':   '#f0f0f0',  // white — PbCl₂
  'Ba2+|SO42-': '#f0f0e8',  // white — BaSO₄
  'Ca2+|SO42-': '#f0f0e8',  // white — CaSO₄
  'Pb2+|SO42-': '#f0f0e8',  // white — PbSO₄
};

// ═══════════════════════════════════════════════════════════════════════════
// 4. COMBUSTION PRODUCTS
// ═══════════════════════════════════════════════════════════════════════════
// What each metal produces when it burns in air/oxygen.
// The engine uses metalOxide from chemicals.js for the formula.

const COMBUSTION = {
  // metal id → { observation, flameDesc, warning?, product }
  'lithium':   { observation: 'Burns with a crimson-red flame.',
                 flameDesc: 'crimson', product: 'lithium oxide (Li₂O)' },
  'potassium': { observation: 'Burns vigorously with a lilac flame.',
                 flameDesc: 'lilac',   product: 'potassium oxide (K₂O)' },
  'sodium':    { observation: 'Burns with an intense golden-yellow flame.',
                 flameDesc: 'yellow',  product: 'sodium oxide (Na₂O)' },
  'calcium':   { observation: 'Burns with a brick-red flame.',
                 flameDesc: 'brick red', product: 'calcium oxide (CaO)' },
  'magnesium': { observation: 'Burns with a dazzling white flame — very bright.',
                 flameDesc: 'white',
                 warning: '⚠ Never look directly at burning magnesium.',
                 product: 'magnesium oxide (MgO) — white powder' },
  'aluminium': { observation: 'Burns with a white flame (powder or ribbon).',
                 flameDesc: 'white',   product: 'aluminium oxide (Al₂O₃)' },
  'zinc':      { observation: 'Burns with a blue-green flame, leaving white woolly oxide.',
                 flameDesc: 'blue-green', product: 'zinc oxide (ZnO)' },
  'iron':      { observation: 'Iron wool glows and throws off bright sparks.',
                 flameDesc: 'orange sparks', product: 'iron(III) oxide (Fe₂O₃)' },
  'copper':    { observation: 'Glows and forms a black coating.',
                 flameDesc: 'none', product: 'copper(II) oxide (CuO) — black' },
};

// ═══════════════════════════════════════════════════════════════════════════
// 5. BALANCED EQUATION TEMPLATES
// ═══════════════════════════════════════════════════════════════════════════
// The engine builds equations algebraically where possible. For reactions
// that need a fixed template (e.g. water formation), store them here.
// Keys are reaction type codes the engine assigns.
// HTML sub/sup tags are allowed; engine injects metal symbol where {M} appears.

const EQ_TEMPLATES = {
  // Metal + water → metal hydroxide + hydrogen
  'metal-water-group1': {
    word:     '{metal} + water → {metal} hydroxide + hydrogen',
    equation: '2{M}(s) + 2H<sub>2</sub>O(l) → 2{M}OH(aq) + H<sub>2</sub>(g)',
  },
  'metal-water-ca': {
    word:     'calcium + water → calcium hydroxide + hydrogen',
    equation: 'Ca(s) + 2H<sub>2</sub>O(l) → Ca(OH)<sub>2</sub>(aq) + H<sub>2</sub>(g)',
  },

  // Metal + dilute HCl → metal chloride + hydrogen
  'metal-hcl': {
    word:     '{metal} + hydrochloric acid → {metal} chloride + hydrogen',
    equation: '{M}(s) + 2HCl(aq) → {M}Cl<sub>2</sub>(aq) + H<sub>2</sub>(g)',
    ionic:    '{M}(s) + 2H<sup>+</sup>(aq) → {M}<sup>2+</sup>(aq) + H<sub>2</sub>(g)',
  },
  // Metal + dilute H₂SO₄ → metal sulfate + hydrogen
  'metal-h2so4': {
    word:     '{metal} + sulfuric acid → {metal} sulfate + hydrogen',
    equation: '{M}(s) + H<sub>2</sub>SO<sub>4</sub>(aq) → {M}SO<sub>4</sub>(aq) + H<sub>2</sub>(g)',
    ionic:    '{M}(s) + 2H<sup>+</sup>(aq) → {M}<sup>2+</sup>(aq) + H<sub>2</sub>(g)',
  },
  // Metal + ethanoic acid → metal ethanoate + hydrogen
  'metal-ethanoic': {
    word:     '{metal} + ethanoic acid → {metal} ethanoate + hydrogen',
    equation: '{M}(s) + 2CH<sub>3</sub>COOH(aq) → (CH<sub>3</sub>COO)<sub>2</sub>{M}(aq) + H<sub>2</sub>(g)',
    ionic:    '{M}(s) + 2H<sup>+</sup>(aq) → {M}<sup>2+</sup>(aq) + H<sub>2</sub>(g)',
  },

  // Neutralisation
  'naoh-hcl': {
    word:     'sodium hydroxide + hydrochloric acid → sodium chloride + water',
    equation: 'NaOH(aq) + HCl(aq) → NaCl(aq) + H<sub>2</sub>O(l)',
    ionic:    'H<sup>+</sup>(aq) + OH<sup>−</sup>(aq) → H<sub>2</sub>O(l)',
  },
  'naoh-h2so4': {
    word:     'sodium hydroxide + sulfuric acid → sodium sulfate + water',
    equation: '2NaOH(aq) + H<sub>2</sub>SO<sub>4</sub>(aq) → Na<sub>2</sub>SO<sub>4</sub>(aq) + 2H<sub>2</sub>O(l)',
    ionic:    'H<sup>+</sup>(aq) + OH<sup>−</sup>(aq) → H<sub>2</sub>O(l)',
  },
  'naoh-ethanoic': {
    word:     'sodium hydroxide + ethanoic acid → sodium ethanoate + water',
    equation: 'NaOH(aq) + CH<sub>3</sub>COOH(aq) → CH<sub>3</sub>COONa(aq) + H<sub>2</sub>O(l)',
    ionic:    'OH<sup>−</sup>(aq) + CH<sub>3</sub>COOH(aq) → CH<sub>3</sub>COO<sup>−</sup>(aq) + H<sub>2</sub>O(l)',
  },
  'nh3-hcl': {
    word:     'ammonia + hydrochloric acid → ammonium chloride',
    equation: 'NH<sub>3</sub>(aq) + HCl(aq) → NH<sub>4</sub>Cl(aq)',
    ionic:    'NH<sub>3</sub>(aq) + H<sup>+</sup>(aq) → NH<sub>4</sub><sup>+</sup>(aq)',
  },
  'nh3-h2so4': {
    word:     'ammonia + sulfuric acid → ammonium sulfate',
    equation: '2NH<sub>3</sub>(aq) + H<sub>2</sub>SO<sub>4</sub>(aq) → (NH<sub>4</sub>)<sub>2</sub>SO<sub>4</sub>(aq)',
    ionic:    'NH<sub>3</sub>(aq) + H<sup>+</sup>(aq) → NH<sub>4</sub><sup>+</sup>(aq)',
  },

  // Displacement: metal + copper sulfate
  'displacement-cuso4': {
    word:     '{metal} + copper sulfate → {metal} sulfate + copper',
    equation: '{M}(s) + CuSO<sub>4</sub>(aq) → {M}SO<sub>4</sub>(aq) + Cu(s)',
    ionic:    '{M}(s) + Cu<sup>2+</sup>(aq) → {M}<sup>2+</sup>(aq) + Cu(s)',
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 6. INDICATOR COLOUR TABLE
// ═══════════════════════════════════════════════════════════════════════════
// Each entry: array of { maxPH, color, label } walked in order.
// The engine finds the first entry where beakerPH ≤ maxPH.

const INDICATOR_TABLE = {
  'litmus-red': [
    { maxPH: 7,  color: '#e06060', label: 'stays red — acidic or neutral' },
    { maxPH: 14, color: '#7070e8', label: 'turns blue — alkaline' },
  ],
  'litmus-blue': [
    { maxPH: 7,  color: '#e06060', label: 'turns red — acidic' },
    { maxPH: 14, color: '#7070e8', label: 'stays blue — alkaline or neutral' },
  ],
  'phenolph': [
    { maxPH: 8,  color: '#f8f4f0', label: 'colourless — acidic or neutral' },
    { maxPH: 14, color: '#f060c0', label: 'turns pink — alkaline' },
  ],
  'methyl-orange': [
    { maxPH: 4,  color: '#e84020', label: 'turns red — strongly acidic' },
    { maxPH: 6,  color: '#f0a020', label: 'turns orange — weakly acidic' },
    { maxPH: 14, color: '#e8d820', label: 'turns yellow — alkaline or neutral' },
  ],
  'universal': [
    { maxPH: 3,  color: '#e02020', label: 'red — strongly acidic (pH 1–3)' },
    { maxPH: 5,  color: '#e08020', label: 'orange — acidic (pH 4–5)' },
    { maxPH: 7,  color: '#80c820', label: 'green — neutral (pH 6–7)' },
    { maxPH: 9,  color: '#40a040', label: 'dark green — slightly alkaline (pH 8–9)' },
    { maxPH: 11, color: '#5060d0', label: 'blue — alkaline (pH 10–11)' },
    { maxPH: 14, color: '#8040c0', label: 'violet — strongly alkaline (pH 12–14)' },
  ],
  'bromothymol': [
    { maxPH: 6,  color: '#e8d820', label: 'turns yellow — acidic' },
    { maxPH: 7,  color: '#90c840', label: 'turns green — neutral' },
    { maxPH: 14, color: '#4080d0', label: 'turns blue — alkaline' },
  ],
  'red-cabbage': [
    { maxPH: 3,  color: '#e02060', label: 'red — strongly acidic' },
    { maxPH: 6,  color: '#d04080', label: 'pink — weakly acidic' },
    { maxPH: 8,  color: '#7040a0', label: 'purple — neutral' },
    { maxPH: 10, color: '#4060b0', label: 'blue — alkaline' },
    { maxPH: 14, color: '#40a060', label: 'green — strongly alkaline' },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// 7. EQUATION BALANCE CHECKER
// ═══════════════════════════════════════════════════════════════════════════
// Validates that every entry in EQ_TEMPLATES has matching atom counts on
// both sides. Called once at startup; logs warnings to the console.
// This is a CHECKER, not a balancer — it flags mistakes in the data.
//
// Strategy: parse a simple subset of chemical formulas.
// Handles: element symbols, subscripts, brackets with subscripts, coefficients.
// Does NOT handle: state symbols (s), (aq), (l), (g) — stripped before parsing.
// HTML sub/sup tags are stripped before parsing.

function parseFormula(formula) {
  // Returns { 'C': 2, 'H': 6, 'O': 1, ... } atom count map.
  // Handles: H2O, Ca(OH)2, Al2(SO4)3, etc.
  // Strips HTML tags and state symbols first.
  const clean = formula
    .replace(/<[^>]+>/g, '')     // strip HTML
    .replace(/\([slgaq]+\)/g, '') // strip state symbols
    .trim();

  const counts = {};
  let i = 0;

  function parseGroup(mult) {
    while (i < clean.length) {
      if (clean[i] === '(') {
        i++; // skip '('
        parseGroup(1);
        // now read subscript after ')'
        let sub = '';
        while (i < clean.length && /\d/.test(clean[i])) sub += clean[i++];
        const m = sub ? parseInt(sub) : 1;
        // apply multiplier to what was parsed inside
        // (implemented by re-running with mult*m — simpler: use a stack)
        // We'll use a simpler recursive approach below.
      } else if (clean[i] === ')') {
        i++; // skip ')'
        return;
      } else if (/[A-Z]/.test(clean[i])) {
        // Element symbol: one uppercase + optional lowercase
        let sym = clean[i++];
        while (i < clean.length && /[a-z]/.test(clean[i])) sym += clean[i++];
        // subscript
        let sub = '';
        while (i < clean.length && /\d/.test(clean[i])) sub += clean[i++];
        const n = (sub ? parseInt(sub) : 1) * mult;
        counts[sym] = (counts[sym] || 0) + n;
      } else {
        i++;
      }
    }
  }

  // Better approach: handle parentheses with a stack.
  const stack = [{}];
  i = 0;
  while (i < clean.length) {
    if (clean[i] === '(') {
      stack.push({});
      i++;
    } else if (clean[i] === ')') {
      i++;
      let sub = '';
      while (i < clean.length && /\d/.test(clean[i])) sub += clean[i++];
      const n = sub ? parseInt(sub) : 1;
      const top = stack.pop();
      const cur = stack[stack.length - 1];
      for (const el in top) cur[el] = (cur[el] || 0) + top[el] * n;
    } else if (/[A-Z]/.test(clean[i])) {
      let sym = clean[i++];
      while (i < clean.length && /[a-z]/.test(clean[i])) sym += clean[i++];
      let sub = '';
      while (i < clean.length && /\d/.test(clean[i])) sub += clean[i++];
      const n = sub ? parseInt(sub) : 1;
      const cur = stack[stack.length - 1];
      cur[sym] = (cur[sym] || 0) + n;
    } else {
      i++;
    }
  }
  return stack[0];
}

function mergeCounts(a, b, coeff) {
  // Adds coeff * b into a.
  for (const el in b) a[el] = (a[el] || 0) + b[el] * coeff;
}

function checkEquation(label, equationHTML) {
  // Split on → (HTML entity or plain arrow).
  const plain = equationHTML.replace(/→|→/g, '→');
  const sides = plain.split('→');
  if (sides.length !== 2) return; // can't parse

  function parseSide(side) {
    // Split on '+' but not inside parentheses (simple split is OK for our data).
    const totals = {};
    const terms  = side.split('+');
    for (const term of terms) {
      const t = term.trim();
      // Extract leading coefficient
      const coefMatch = t.match(/^(\d+)\s*([A-Z(].*)$/);
      const coef      = coefMatch ? parseInt(coefMatch[1]) : 1;
      const formula   = coefMatch ? coefMatch[2] : t;
      mergeCounts(totals, parseFormula(formula), coef);
    }
    return totals;
  }

  const lhs = parseSide(sides[0]);
  const rhs = parseSide(sides[1]);

  // Compare element by element.
  const allEls = new Set([...Object.keys(lhs), ...Object.keys(rhs)]);
  let balanced = true;
  for (const el of allEls) {
    if ((lhs[el] || 0) !== (rhs[el] || 0)) { balanced = false; break; }
  }

  if (!balanced) {
    console.warn(`[Maabara balance check] UNBALANCED: ${label}`);
    console.warn('  LHS:', lhs, '  RHS:', rhs);
  }
}

// Run the checker on every template equation at startup.
// Warnings appear in the browser console — safe to ignore in production.
(function runBalanceCheck() {
  for (const [key, tmpl] of Object.entries(EQ_TEMPLATES)) {
    if (!tmpl.equation) continue;
    // Replace {M} placeholder with a dummy element 'XX' so parsing works.
    const eq = tmpl.equation.replace(/\{M\}/g, 'Zn'); // Zn as generic divalent metal
    checkEquation(key, eq);
  }
})();
