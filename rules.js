// rules.js — Maabara
// Pure data: each rule is a match() function that inspects the beaker
// and returns a result object, or null if the rule does not apply.
//
// Result fields:
//   name         : string        — reaction title
//   color        : string        — hex liquid colour
//   effect       : 'none' | 'fizz' | 'flame' | 'explosion' | 'color-change'
//   flameColor   : string?
//   sound        : 'none' | 'fizz' | 'pop' | 'bubble'
//   strength     : number        — higher wins when several rules fire
//   observations : string[]      — bullet points
//   word         : string        — word equation, e.g. "sodium + water → sodium hydroxide + hydrogen"
//   equation     : string        — symbol equation with HTML sub/sup tags, balanced
//   ionic        : string?       — ionic equation (optional); triggers Full/Ionic toggle
//   noReaction   : bool?
//   levels       : string[]
//
// HTML tags allowed in equation/ionic/word: <sub>, <sup>
// Use → (HTML arrow entity) as the reaction arrow.

// ── HELPERS ───────────────────────────────────────────────────────────────

function get(id)            { return CHEM[id]; }
function pick(beaker, type) { return beaker.filter(id => get(id) && get(id).type === type); }

function topMetal(beaker) {
  const metals = pick(beaker, 'metal');
  if (!metals.length) return null;
  return metals.reduce((best, id) =>
    get(id).reactivity > get(best).reactivity ? id : best
  );
}

// ── RULES ─────────────────────────────────────────────────────────────────

const RULES = [

  // ── 1. ALKALI METAL + WATER ────────────────────────────────────────────
  {
    levels: ['intermediate', 'advanced'],
    match(beaker) {
      if (!beaker.includes('water')) return null;
      const metal = topMetal(beaker);
      if (!metal) return null;
      const r = get(metal).reactivity;
      if (r < 8) return null;

      if (r === 11) { // Lithium
        return {
          name: 'Lithium + Water',
          color: '#c8e8ff',
          effect: 'fizz', sound: 'fizz', strength: 8,
          levels: ['intermediate', 'advanced'],
          observations: [
            'Lithium floats and fizzes gently.',
            'Hydrogen gas is released slowly.',
            'Solution becomes alkaline — lithium hydroxide (LiOH) forms.',
            'Least vigorous of the Group 1 reactions with water.',
          ],
          word:     'lithium + water → lithium hydroxide + hydrogen',
          equation: '2Li(s) + 2H<sub>2</sub>O(l) → 2LiOH(aq) + H<sub>2</sub>(g)',
        };
      }
      if (r === 10) { // Potassium
        return {
          name: 'Potassium + Water',
          color: '#d4b8e0',
          effect: 'flame', flameColor: '#c97de8', sound: 'pop', strength: 10,
          levels: ['intermediate', 'advanced'],
          observations: [
            'Potassium reacts very vigorously.',
            'Hydrogen ignites immediately with a lilac flame.',
            'The beaker may crack — reaction is violent.',
            'Potassium hydroxide (KOH) solution forms.',
          ],
          word:     'potassium + water → potassium hydroxide + hydrogen',
          equation: '2K(s) + 2H<sub>2</sub>O(l) → 2KOH(aq) + H<sub>2</sub>(g)',
        };
      }
      if (r === 9) { // Sodium
        return {
          name: 'Sodium + Water',
          color: '#a8d8ea',
          effect: 'fizz', sound: 'fizz', strength: 9,
          levels: ['intermediate', 'advanced'],
          observations: [
            'Sodium skates on the surface and fizzes vigorously.',
            'Hydrogen gas is released rapidly.',
            'Solution turns alkaline — sodium hydroxide (NaOH) forms.',
            'More vigorous than lithium, less dramatic than potassium.',
          ],
          word:     'sodium + water → sodium hydroxide + hydrogen',
          equation: '2Na(s) + 2H<sub>2</sub>O(l) → 2NaOH(aq) + H<sub>2</sub>(g)',
        };
      }
      // Calcium
      return {
        name: 'Calcium + Water',
        color: '#e8f4f8',
        effect: 'fizz', sound: 'fizz', strength: 7,
        levels: ['intermediate', 'advanced'],
        observations: [
          'Steady stream of hydrogen gas bubbles.',
          'Milky white suspension forms — calcium hydroxide (Ca(OH)<sub>2</sub>).',
          'Solution is alkaline but not as strongly as NaOH.',
        ],
        word:     'calcium + water → calcium hydroxide + hydrogen',
        equation: 'Ca(s) + 2H<sub>2</sub>O(l) → Ca(OH)<sub>2</sub>(aq) + H<sub>2</sub>(g)',
      };
    },
  },

  // ── 2. REACTIVE METAL + DILUTE ACID ───────────────────────────────────
  {
    levels: ['basic', 'intermediate', 'advanced'],
    match(beaker) {
      const acids = pick(beaker, 'acid');
      if (!acids.length) return null;
      const metal = topMetal(beaker);
      if (!metal) return null;
      const r         = get(metal).reactivity;
      const metalName = get(metal).name;
      const metalSym  = get(metal).symbol;
      const acidId    = acids[0];
      const acidName  = get(acidId).name;

      // Cu and Ag — no reaction
      if (r <= 2) {
        return {
          name: `${metalName} + Acid — No Reaction`,
          color: '#f5f0e8',
          effect: 'none', sound: 'none', strength: 1,
          noReaction: true,
          levels: ['intermediate', 'advanced'],
          observations: [
            `${metalName} is below hydrogen in the reactivity series.`,
            'It cannot displace hydrogen from dilute acid.',
            'No bubbles, no dissolving — no visible reaction.',
          ],
          word:     `${metalName.toLowerCase()} + ${acidName.toLowerCase()} → no reaction`,
          equation: `${metalSym}(s) + acid → no reaction`,
        };
      }

      // Rate varies by reactivity rank
      let speed, strength;
      if (r >= 9)      { speed = 'extremely vigorously'; strength = 9; }
      else if (r >= 7) { speed = 'vigorously';           strength = 7; }
      else if (r >= 5) { speed = 'steadily';             strength = 5; }
      else             { speed = 'slowly';               strength = 3; }

      const isWeak   = acidId === 'ethanoic';
      const acidNote = isWeak
        ? 'Ethanoic acid is a weak acid — fewer H⁺ ions, so the reaction is slower.'
        : 'Strong acid provides many H⁺ ions, driving the reaction faster.';

      // Build the balanced equation based on acid type.
      // For simplicity we show the HCl equation; H₂SO₄ and CH₃COOH variants noted.
      let eq, ionicEq, wordEq;
      if (acidId === 'h2so4') {
        // M + H₂SO₄ → MSO₄ + H₂  (using generic M for the metal)
        eq      = `${metalSym}(s) + H<sub>2</sub>SO<sub>4</sub>(aq) → ${metalSym}SO<sub>4</sub>(aq) + H<sub>2</sub>(g)`;
        ionicEq = `${metalSym}(s) + 2H<sup>+</sup>(aq) → ${metalSym}<sup>2+</sup>(aq) + H<sub>2</sub>(g)`;
        wordEq  = `${metalName.toLowerCase()} + sulfuric acid → ${metalName.toLowerCase()} sulfate + hydrogen`;
      } else if (acidId === 'ethanoic') {
        eq      = `${metalSym}(s) + 2CH<sub>3</sub>COOH(aq) → (CH<sub>3</sub>COO)<sub>2</sub>${metalSym}(aq) + H<sub>2</sub>(g)`;
        ionicEq = `${metalSym}(s) + 2H<sup>+</sup>(aq) → ${metalSym}<sup>2+</sup>(aq) + H<sub>2</sub>(g)`;
        wordEq  = `${metalName.toLowerCase()} + ethanoic acid → ${metalName.toLowerCase()} ethanoate + hydrogen`;
      } else {
        // Default: HCl
        eq      = `${metalSym}(s) + 2HCl(aq) → ${metalSym}Cl<sub>2</sub>(aq) + H<sub>2</sub>(g)`;
        ionicEq = `${metalSym}(s) + 2H<sup>+</sup>(aq) → ${metalSym}<sup>2+</sup>(aq) + H<sub>2</sub>(g)`;
        wordEq  = `${metalName.toLowerCase()} + hydrochloric acid → ${metalName.toLowerCase()} chloride + hydrogen`;
      }

      return {
        name: `${metalName} + ${acidName}`,
        color: '#e8f0d8',
        effect: 'fizz', sound: 'fizz', strength,
        levels: ['basic', 'intermediate', 'advanced'],
        observations: [
          `${metalName} dissolves ${speed} in ${acidName}.`,
          'Hydrogen gas bubbles off — squeaky pop test confirms H₂.',
          'A salt solution forms.',
          acidNote,
        ],
        word:     wordEq,
        equation: eq,
        ionic:    ionicEq,
      };
    },
  },

  // ── 3. METAL + COPPER SULFATE ─────────────────────────────────────────
  {
    levels: ['intermediate', 'advanced'],
    match(beaker) {
      if (!beaker.includes('cuso4')) return null;
      const metal = topMetal(beaker);
      if (!metal) return null;
      if (get(metal).reactivity <= 2) return null;

      const metalName = get(metal).name;
      const metalSym  = get(metal).symbol;
      return {
        name: `${metalName} displaces Copper`,
        color: '#c0a060',
        effect: 'color-change', sound: 'bubble', strength: 6,
        levels: ['intermediate', 'advanced'],
        observations: [
          'Blue copper sulfate solution slowly fades.',
          `Brown copper metal deposits on the ${metalName} surface.`,
          `${metalName} sulfate solution forms.`,
          `${metalName} is higher in the reactivity series than copper.`,
        ],
        word:     `${metalName.toLowerCase()} + copper sulfate → ${metalName.toLowerCase()} sulfate + copper`,
        equation: `${metalSym}(s) + CuSO<sub>4</sub>(aq) → ${metalSym}SO<sub>4</sub>(aq) + Cu(s)`,
        ionic:    `${metalSym}(s) + Cu<sup>2+</sup>(aq) → ${metalSym}<sup>2+</sup>(aq) + Cu(s)`,
      };
    },
  },

  // ── 4. ACID + BASE — NEUTRALISATION ──────────────────────────────────
  {
    levels: ['basic', 'intermediate', 'advanced'],
    match(beaker) {
      const acids = pick(beaker, 'acid');
      const bases = pick(beaker, 'base');
      if (!acids.length || !bases.length) return null;

      const hasAmmonia = bases.includes('ammonia');
      const acidId     = acids[0];
      const baseNote   = hasAmmonia
        ? 'Ammonia is a weak base — neutralisation is less complete than with NaOH.'
        : 'Strong base fully neutralises the acid.';

      // Pick the right balanced equation
      let eq, ionicEq, wordEq;
      if (hasAmmonia && acidId === 'hcl') {
        eq      = 'NH<sub>3</sub>(aq) + HCl(aq) → NH<sub>4</sub>Cl(aq)';
        ionicEq = 'NH<sub>3</sub>(aq) + H<sup>+</sup>(aq) → NH<sub>4</sub><sup>+</sup>(aq)';
        wordEq  = 'ammonia + hydrochloric acid → ammonium chloride';
      } else if (hasAmmonia && acidId === 'h2so4') {
        eq      = '2NH<sub>3</sub>(aq) + H<sub>2</sub>SO<sub>4</sub>(aq) → (NH<sub>4</sub>)<sub>2</sub>SO<sub>4</sub>(aq)';
        ionicEq = 'NH<sub>3</sub>(aq) + H<sup>+</sup>(aq) → NH<sub>4</sub><sup>+</sup>(aq)';
        wordEq  = 'ammonia + sulfuric acid → ammonium sulfate';
      } else if (acidId === 'h2so4') {
        eq      = '2NaOH(aq) + H<sub>2</sub>SO<sub>4</sub>(aq) → Na<sub>2</sub>SO<sub>4</sub>(aq) + 2H<sub>2</sub>O(l)';
        ionicEq = 'H<sup>+</sup>(aq) + OH<sup>−</sup>(aq) → H<sub>2</sub>O(l)';
        wordEq  = 'sodium hydroxide + sulfuric acid → sodium sulfate + water';
      } else if (acidId === 'ethanoic') {
        eq      = 'NaOH(aq) + CH<sub>3</sub>COOH(aq) → CH<sub>3</sub>COONa(aq) + H<sub>2</sub>O(l)';
        ionicEq = 'OH<sup>−</sup>(aq) + CH<sub>3</sub>COOH(aq) → CH<sub>3</sub>COO<sup>−</sup>(aq) + H<sub>2</sub>O(l)';
        wordEq  = 'sodium hydroxide + ethanoic acid → sodium ethanoate + water';
      } else {
        // Default: NaOH + HCl
        eq      = 'NaOH(aq) + HCl(aq) → NaCl(aq) + H<sub>2</sub>O(l)';
        ionicEq = 'H<sup>+</sup>(aq) + OH<sup>−</sup>(aq) → H<sub>2</sub>O(l)';
        wordEq  = 'sodium hydroxide + hydrochloric acid → sodium chloride + water';
      }

      return {
        name: 'Acid + Base — Neutralisation',
        color: '#f0f0e8',
        effect: 'none', sound: 'bubble', strength: 4,
        levels: ['basic', 'intermediate', 'advanced'],
        observations: [
          'Acid and base react together — neutralisation.',
          'A salt and water are produced.',
          'The mixture warms up slightly (exothermic reaction).',
          'pH moves toward 7.',
          baseNote,
        ],
        word:     wordEq,
        equation: eq,
        ionic:    ionicEq,
      };
    },
  },

  // ── 5. INDICATOR — colour follows current beaker pH ───────────────────
  {
    levels: ['basic', 'intermediate', 'advanced'],
    match(beaker, pH) {
      const indicators = pick(beaker, 'indicator');
      if (!indicators.length) return null;

      const ind  = indicators[indicators.length - 1];
      const name = get(ind).name;

      // pH → colour/label table for each indicator
      const TABLE = {
        'litmus-red': [
          { maxPH: 7,  color: '#e06060', label: 'stays red — acidic' },
          { maxPH: 14, color: '#7070e8', label: 'turns blue — alkaline' },
        ],
        'litmus-blue': [
          { maxPH: 7,  color: '#e06060', label: 'turns red — acidic' },
          { maxPH: 14, color: '#7070e8', label: 'stays blue — alkaline' },
        ],
        'phenolph': [
          { maxPH: 8,  color: '#f8f4f0', label: 'colourless — acidic or neutral' },
          { maxPH: 14, color: '#f060c0', label: 'turns pink/magenta — alkaline' },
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
          { maxPH: 9,  color: '#40a040', label: 'dark green/blue — slightly alkaline (pH 8–9)' },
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

      const steps = TABLE[ind];
      if (!steps) return null;
      const step = steps.find(s => pH <= s.maxPH) || steps[steps.length - 1];

      return {
        name: `${name} — pH indicator`,
        color: step.color,
        effect: 'color-change', sound: 'bubble', strength: 3,
        levels: ['basic', 'intermediate', 'advanced'],
        observations: [
          `${name} ${step.label}.`,
          `Estimated beaker pH: ${pH.toFixed(1)}`,
          'Indicators show pH by changing colour, but do not change the pH themselves.',
        ],
        // Indicators don't have a reaction equation — omit word/equation fields.
      };
    },
  },

];

// Effect priority: higher index = stronger visual.
const EFFECT_RANK = { 'none': 0, 'color-change': 1, 'fizz': 2, 'flame': 3, 'explosion': 4 };
