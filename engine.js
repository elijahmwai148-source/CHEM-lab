// engine.js — Maabara
// Derives reactions from chemical properties and reference data.
// Reads: CHEM (chemicals.js), REACT / SOLUBILITY / isSoluble / PPT_COLORS /
//        COMBUSTION / EQ_TEMPLATES / INDICATOR_TABLE (reactions.js).
//
// Public interface:
//   ENGINE.evaluate(beaker, pH) → { hits, noReactionReason }
//     beaker  : array of chemical ids in the beaker
//     pH      : estimated beaker pH (computed by script.js)
//     hits    : array of result objects ready for applyResult()
//     noReactionReason : string | null  (null means at least one hit)
//
// Each result object:
//   name, color, effect, flameColor?, sound, strength,
//   observations[], word?, equation?, ionic?, heat
//
// ── Strength scale (higher wins the visual slot) ─────────────────────────
//   10  violent reaction (K + water)
//   9   vigorous reaction (Na + water, Mg + strong acid)
//   8   moderate reaction
//   7   slow reaction / fizz
//   6   displacement
//   5   precipitation
//   4   neutralisation
//   3   indicator colour change
//   2   no-reaction placeholder (shown to explain why)

const ENGINE = (() => {

  // ── HELPERS ──────────────────────────────────────────────────────────────

  // Shorthand for chemical lookup.
  const C = id => CHEM[id];

  // Filter beaker by type.
  const pick = (beaker, type) => beaker.filter(id => C(id)?.type === type);

  // Most reactive metal in the beaker (or null).
  function topMetal(beaker) {
    const metals = pick(beaker, 'metal');
    if (!metals.length) return null;
    return metals.reduce((best, id) =>
      C(id).reactivity > C(best).reactivity ? id : best);
  }

  // Fill an equation template: replace {M} with metal symbol, {metal} with name.
  function fillTemplate(tmpl, metal) {
    if (!tmpl) return {};
    const sym  = metal ? C(metal)?.formula || '' : '';
    const name = metal ? C(metal)?.name.toLowerCase() || '' : '';
    const fill = s => s
      .replace(/\{M\}/g, sym)
      .replace(/\{metal\}/g, name);
    return {
      word:     tmpl.word     ? fill(tmpl.word)     : undefined,
      equation: tmpl.equation ? fill(tmpl.equation) : undefined,
      ionic:    tmpl.ionic    ? fill(tmpl.ionic)     : undefined,
    };
  }

  // Map acid id → template suffix key.
  const ACID_KEY = { hcl: 'hcl', h2so4: 'h2so4', ethanoic: 'ethanoic' };

  // Map (base id, acid id) → neutralisation template key.
  function neutralKey(baseId, acidId) {
    if (baseId === 'naoh')   return `naoh-${ACID_KEY[acidId] || 'hcl'}`;
    if (baseId === 'ammonia') return `nh3-${ACID_KEY[acidId] || 'hcl'}`;
    return null;
  }

  // Fizz speed label from reactivity rank.
  function fizzSpeed(r) {
    if (r >= 9)  return 'extremely vigorously';
    if (r >= 7)  return 'vigorously';
    if (r >= 5)  return 'steadily';
    return 'slowly';
  }

  // Heat description from heatSign.
  function heatNote(sign) {
    if (sign === +1) return 'The reaction releases heat (exothermic) — the beaker warms up.';
    if (sign === -1) return 'Heat is absorbed (endothermic) — temperature drops slightly.';
    return null;
  }

  // ── RULE HANDLERS ────────────────────────────────────────────────────────
  // Each returns a result object or null.

  // 1. METAL + WATER
  function metalWater(beaker) {
    if (!beaker.includes('water')) return null;
    const metal = topMetal(beaker);
    if (!metal) return null;
    const r = C(metal).reactivity;
    if (r < REACT.WATER_THRESHOLD) return null; // Mg and below: no cold-water reaction

    const name = C(metal).name;
    const sym  = C(metal).formula;

    // Strength and effect scale with reactivity
    let strength, effect, sound, flameColor;
    if (r >= 10) {       // K and Li (Li=11, K=10)
      strength   = r;    // 11 or 10
      effect     = r >= 10 ? 'flame' : 'fizz';
      sound      = r >= 10 ? 'pop'   : 'fizz';
      flameColor = C(metal).flameColor;
    } else if (r === 9) { // Na
      strength = 9; effect = 'fizz'; sound = 'fizz';
    } else {              // Ca (r=8)
      strength = 7; effect = 'fizz'; sound = 'fizz';
    }

    // Choose template
    const tmplKey = (r === 8) ? 'metal-water-ca' : 'metal-water-group1';
    const eq = fillTemplate(EQ_TEMPLATES[tmplKey], metal);

    const obs = [
      `${name} reacts ${fizzSpeed(r)} with water.`,
      'Hydrogen gas is released.',
      `The solution becomes alkaline — ${name.toLowerCase()} hydroxide forms.`,
    ];
    if (r >= 10 && C(metal).flameColor) {
      obs.splice(1, 0, `The hydrogen ignites with a ${
        metal === 'potassium' ? 'lilac' :
        metal === 'lithium'   ? 'crimson' : 'coloured'} flame.`);
    }

    const heat = heatNote(C(metal).heatSign);
    if (heat) obs.push(heat);

    return {
      name: `${name} + Water`,
      color: '#a8d8ea',
      effect, flameColor, sound, strength,
      observations: obs,
      heat: C(metal).heatSign,
      ...eq,
    };
  }

  // 2. METAL + DILUTE ACID
  function metalAcid(beaker) {
    const acids = pick(beaker, 'acid');
    if (!acids.length) return null;
    const metal = topMetal(beaker);
    if (!metal) return null;
    const r    = C(metal).reactivity;
    const name = C(metal).name;
    const acidId   = acids[0];
    const acidName = C(acidId).name;

    // Metals AT or BELOW hydrogen in the series do not react.
    if (r <= REACT.ACID_THRESHOLD) {
      return {
        name: `${name} + Acid — No Reaction`,
        color: '#f5f0e8', effect: 'none', sound: 'none', strength: 2,
        noReaction: true,
        observations: [
          `${name} is at or below hydrogen in the reactivity series.`,
          'It cannot displace hydrogen from dilute acid.',
          'No bubbles form — no visible reaction.',
        ],
        reason: `${name} is unreactive toward dilute acid.`,
      };
    }

    let strength;
    if (r >= 9)      strength = 9;
    else if (r >= 7) strength = 7;
    else if (r >= 5) strength = 5;
    else             strength = 3;

    // Choose the right equation template for this acid.
    const tmplKey = `metal-${ACID_KEY[acidId] || 'hcl'}`;
    const eq = fillTemplate(EQ_TEMPLATES[tmplKey], metal);

    const weakNote = C(acidId).weak
      ? 'Ethanoic acid is a weak acid — fewer H⁺ ions, so the reaction is slower.'
      : 'The strong acid supplies many H⁺ ions, driving the reaction.';

    const obs = [
      `${name} dissolves ${fizzSpeed(r)} in ${acidName}.`,
      'Hydrogen gas bubbles off — it gives a squeaky pop with a lighted splint.',
      'A salt solution forms.',
      weakNote,
    ];

    const heat = heatNote(C(metal).heatSign);
    if (heat) obs.push(heat);

    return {
      name: `${name} + ${acidName}`,
      color: '#e8f0d8', effect: 'fizz', sound: 'fizz', strength,
      observations: obs,
      heat: C(metal).heatSign,
      ...eq,
    };
  }

  // 3. ACID + BASE — NEUTRALISATION
  function acidBase(beaker) {
    const acids = pick(beaker, 'acid');
    const bases = pick(beaker, 'base');
    if (!acids.length || !bases.length) return null;

    const acidId = acids[0];
    const baseId = bases[0];
    const key    = neutralKey(baseId, acidId);
    const eq     = key ? EQ_TEMPLATES[key] : {};
    const weakNote = C(baseId).weak
      ? 'Ammonia is a weak base — neutralisation is less complete than with NaOH.'
      : 'Strong base fully neutralises the acid.';

    return {
      name: `${C(baseId).name} + ${C(acidId).name} — Neutralisation`,
      color: '#f0f0e8', effect: 'none', sound: 'bubble', strength: 4,
      observations: [
        'Acid and base react — neutralisation.',
        'A salt and water are produced.',
        'The mixture warms up slightly (exothermic).',
        'pH moves toward 7.',
        weakNote,
      ],
      heat: +1,   // neutralisation is always exothermic
      word:     eq.word,
      equation: eq.equation,
      ionic:    eq.ionic,
    };
  }

  // 4. DISPLACEMENT — metal in a salt solution
  // A metal displaces another if its reactivity is strictly higher than the
  // dissolved metal ion (looked up via the salt-solution's ionId in chemicals.js).
  function displacement(beaker) {
    const salts = pick(beaker, 'salt-solution');
    if (!salts.length) return null;
    const metal = topMetal(beaker);
    if (!metal) return null;

    const metalR = C(metal).reactivity;
    const salt   = salts[0];
    const saltC  = C(salt);

    // Find the reactivity of the dissolved metal cation.
    // We look for a metal whose ionId matches the salt's ionId.
    const dissolvedMetal = CHEMICALS.find(
      ch => ch.type === 'metal' && ch.ionId === saltC.ionId
    );
    if (!dissolvedMetal) return null;
    if (metalR <= dissolvedMetal.reactivity) return null; // can't displace

    const name     = C(metal).name;
    const sym      = C(metal).formula;
    const saltName = saltC.name;

    // Use the CuSO4 template if the salt is cuso4; otherwise build generically.
    const eq = saltC.anionId === 'SO42-'
      ? fillTemplate(EQ_TEMPLATES['displacement-cuso4'], metal)
      : {
          word:     `${name.toLowerCase()} + ${saltName.toLowerCase()} → ${name.toLowerCase()} salt + ${dissolvedMetal.name.toLowerCase()}`,
          equation: `${sym}(s) + ${saltC.formula}(aq) → ${sym}salt(aq) + ${dissolvedMetal.formula}(s)`,
          ionic:    `${sym}(s) + ${dissolvedMetal.ionId.replace('+','<sup>+</sup>').replace('2+','<sup>2+</sup>')}(aq) → ${sym}<sup>${C(metal).ionId?.replace(/[A-Za-z+]/g,'') || '2'}+</sup>(aq) + ${dissolvedMetal.formula}(s)`,
        };

    return {
      name: `${name} displaces ${dissolvedMetal.name}`,
      color: '#c0a060',   // brownish — metal deposit
      effect: 'color-change', sound: 'bubble', strength: 6,
      observations: [
        `${saltName} solution gradually turns paler as ${dissolvedMetal.name.toLowerCase()} ions are removed.`,
        `Brown/grey ${dissolvedMetal.name.toLowerCase()} metal deposits on the ${name.toLowerCase()} surface.`,
        `${name} is higher in the reactivity series than ${dissolvedMetal.name}.`,
      ],
      heat: 0,
      ...eq,
    };
  }

  // 5. PRECIPITATION — mixing two salt/base solutions
  // Checks whether mixing the cation of one solution with the anion of another
  // produces an insoluble salt according to the solubility rules.
  function precipitation(beaker) {
    // Collect all ion-bearing chemicals (salts, acids, bases).
    const sources = beaker.filter(id => {
      const t = C(id)?.type;
      return t === 'salt-solution' || t === 'acid' || t === 'base';
    });
    if (sources.length < 2) return null;

    // Try every pair of cation / anion.
    for (const a of sources) {
      for (const b of sources) {
        if (a === b) continue;
        const cation = C(a).ionId;
        const anion  = C(b).anionId;
        if (!cation || !anion) continue;
        // Skip: anion OH- from base is handled by acid+base rule.
        if (anion === 'OH-' && C(b).type === 'base' && beaker.some(id => C(id)?.type === 'acid')) continue;

        const { soluble, note } = isSoluble(cation, anion);
        if (soluble) continue;

        // A precipitate forms.
        const colorKey = `${cation}|${anion}`;
        const pptColor = PPT_COLORS[colorKey] || '#e8e8e8';
        const pptFormula = `${cation.replace(/\d+\+/g,'').replace('+','')}${anion.replace(/\d+-/g,'').replace('-','')}`;

        return {
          name: `Precipitation — ${pptFormula} formed`,
          color: pptColor,
          effect: 'color-change', sound: 'bubble', strength: 5,
          observations: [
            `A precipitate forms — ${note}`,
            `Ionic equation: ${cation}(aq) + ${anion}(aq) → ${pptFormula}(s)`,
          ],
          heat: 0,
          word:     `${C(a).name.toLowerCase()} + ${C(b).name.toLowerCase()} → ${pptFormula} + salt`,
          equation: `${C(a).ionId}(aq) + ${C(b).anionId}(aq) → ${pptFormula}(s)`,
        };
      }
    }
    return null;
  }

  // 6. INDICATOR colour
  function indicatorColor(beaker, pH) {
    const indicators = pick(beaker, 'indicator');
    if (!indicators.length) return null;

    // Use the last indicator added.
    const ind   = indicators[indicators.length - 1];
    const steps = INDICATOR_TABLE[ind];
    if (!steps) return null;

    const step = steps.find(s => pH <= s.maxPH) || steps[steps.length - 1];
    return {
      name: `${C(ind).name} — pH ${pH.toFixed(1)}`,
      color: step.color,
      effect: 'color-change', sound: 'bubble', strength: 3,
      observations: [
        `${C(ind).name} ${step.label}.`,
        `Estimated beaker pH: ${pH.toFixed(1)}`,
        'Indicators show pH by colour — they do not change the pH themselves.',
      ],
      heat: 0,
    };
  }

  // 7. COMBUSTION — metal + oxygen (simulated by putting a metal "in air")
  // Triggered when oxygen or just a metal is added in the flame-test context.
  // In the beaker lab this fires if the user adds a metal to an acid AND
  // the combustion data exists (burns in air scenario).
  // For now we expose this for future wiring; the flame-tests mode uses it directly.
  function combustion(metalId) {
    const data = COMBUSTION[metalId];
    if (!data) return null;
    const metal     = C(metalId);
    const flameColor = metal.flameColor;

    return {
      name: `${metal.name} burning in air`,
      color: flameColor || '#ffdd80',
      effect: flameColor ? 'flame' : 'fizz',
      flameColor,
      sound: 'pop',
      strength: 8,
      observations: [
        data.observation,
        `Product: ${data.product}`,
        ...(data.warning ? [data.warning] : []),
        'This is a combustion reaction — the metal reacts with oxygen in air.',
      ],
      heat: +1,   // combustion is always exothermic
      word:     `${metal.name.toLowerCase()} + oxygen → ${data.product}`,
      equation: `${metal.formula}(s) + O<sub>2</sub>(g) → ${metal.metalOxide}(s)`,
    };
  }

  // ── pH ESTIMATOR ─────────────────────────────────────────────────────────
  // Averages ph fields, clamped 1–14. Neutralisation pulls to 7.
  function computePH(beaker) {
    const active = beaker.filter(id => C(id)?.type !== 'indicator');
    if (!active.length) return 7;
    const hasAcid = active.some(id => C(id)?.type === 'acid');
    const hasBase = active.some(id => C(id)?.type === 'base' || C(id)?.type === 'water');
    if (hasAcid && active.some(id => C(id)?.type === 'base')) return 7;
    const avg = active.reduce((s, id) => s + (C(id)?.ph || 7), 0) / active.length;
    return Math.max(1, Math.min(14, avg));
  }

  // ── EVALUATE — public entry point ────────────────────────────────────────
  function evaluate(beaker, pH) {
    if (typeof pH === 'undefined') pH = computePH(beaker);

    // Run every handler. Collect non-null hits.
    const handlers = [metalWater, metalAcid, acidBase, displacement, precipitation,
                      b => indicatorColor(b, pH)];

    const hits = handlers
      .map(fn => fn(beaker))
      .filter(Boolean);

    // Separate "no-reaction" placeholders from real hits.
    const realHits = hits.filter(h => !h.noReaction);
    const noRxnHit = hits.find(h => h.noReaction);

    if (!realHits.length) {
      // Build a reason string from first no-reaction hit, or generic.
      let reason = null;
      if (noRxnHit) {
        reason = noRxnHit.reason || noRxnHit.observations[0];
      } else if (beaker.length >= 2) {
        reason = buildNoReactionReason(beaker);
      }
      return { hits: [], noReactionReason: reason };
    }

    return { hits: realHits, noReactionReason: null };
  }

  // Build a plain-English reason when no rule fires.
  function buildNoReactionReason(beaker) {
    const types = beaker.map(id => C(id)?.type);
    const metal = topMetal(beaker);

    if (metal && types.some(t => t === 'acid')) {
      return `${C(metal).name} is below hydrogen in the reactivity series — it does not react with dilute acid.`;
    }
    if (metal && types.some(t => t === 'salt-solution')) {
      const salt = beaker.find(id => C(id)?.type === 'salt-solution');
      const dissolved = CHEMICALS.find(ch => ch.type === 'metal' && ch.ionId === C(salt)?.ionId);
      if (dissolved && C(metal).reactivity <= dissolved.reactivity) {
        return `${C(metal).name} is less reactive than ${dissolved.name} — it cannot displace it from solution.`;
      }
    }
    if (types.every(t => t === 'metal')) {
      return 'Metals do not react with other metals.';
    }
    if (types.every(t => t === 'indicator' || t === 'water')) {
      return 'Indicators and water do not react with each other.';
    }
    return 'These substances do not react under normal lab conditions.';
  }

  // Expose combustion for use by flame-tests-ui.js
  return { evaluate, computePH, combustion };

})();
