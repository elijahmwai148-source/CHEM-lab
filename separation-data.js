// separation-data.js — Maabara
// Pure data. No logic here.
// Loaded before separation-ui.js.

// ═══════════════════════════════════════════════════════════════════════════
// 1. APPARATUS CATALOGUE
// ═══════════════════════════════════════════════════════════════════════════
// Each item has an SVG path/shape drawn inline by the UI,
// a short name, and a one-line use description shown on hover/tap.

const APPARATUS = [
  { id: 'beaker',        name: 'Beaker',             use: 'Holds and heats liquids. Has a spout for pouring.',           emoji: '🧪' },
  { id: 'conical-flask', name: 'Conical Flask',       use: 'Holds liquids; narrow neck reduces evaporation and spills.',  emoji: '⚗️' },
  { id: 'meas-cyl',      name: 'Measuring Cylinder',  use: 'Measures the volume of a liquid accurately.',                 emoji: '📏' },
  { id: 'filter-funnel', name: 'Filter Funnel',        use: 'Directs liquid through filter paper to separate a solid.',    emoji: '🔺' },
  { id: 'filter-paper',  name: 'Filter Paper',         use: 'Traps insoluble solid particles while liquid passes through.',emoji: '📄' },
  { id: 'evap-dish',     name: 'Evaporating Dish',     use: 'Holds solution during heating to evaporate solvent.',         emoji: '🫙' },
  { id: 'tripod',        name: 'Tripod & Gauze',       use: 'Supports apparatus above a Bunsen burner. Gauze spreads heat.',emoji: '🔱' },
  { id: 'bunsen',        name: 'Bunsen Burner',        use: 'Provides a hot flame for heating. Open air hole = blue flame.',emoji: '🔥' },
  { id: 'thermometer',   name: 'Thermometer',          use: 'Measures temperature. Used to identify boiling points.',      emoji: '🌡️' },
  { id: 'condenser',     name: 'Condenser',            use: 'Cools and condenses vapour back into liquid during distillation.', emoji: '🌀' },
  { id: 'sep-funnel',    name: 'Separating Funnel',    use: 'Separates immiscible liquids (e.g. oil and water) using a tap.', emoji: '⌛' },
  { id: 'fractionating', name: 'Fractionating Column', use: 'Separates liquids with close boiling points (fractional distillation).', emoji: '🗼' },
];

// Quick lookup.
const APP = {};
APPARATUS.forEach(a => { APP[a.id] = a; });

// ═══════════════════════════════════════════════════════════════════════════
// 2. PRACTICALS
// ═══════════════════════════════════════════════════════════════════════════
// Each practical has:
//   id, name, mixture, levels
//   steps  : ordered array the student must reproduce
//     Each step: { id, label, apparatus (id from APPARATUS), hint, safetyNote? }
//   animation : CSS class applied to the workspace when complete
//   result    : what the student observes at the end

const PRACTICALS = [

  // ── 1. FILTRATION ───────────────────────────────────────────────────────
  {
    id: 'filtration',
    name: 'Filtration',
    mixture: 'Sand and water',
    levels: ['basic', 'intermediate', 'advanced'],
    intro: 'Separate an insoluble solid (sand) from a liquid (water).',
    steps: [
      { id: 's1', label: 'Set up the tripod and gauze.',
        apparatus: 'tripod',
        hint: 'The tripod supports everything above it — place it first.' },
      { id: 's2', label: 'Place the beaker under the funnel to collect filtrate.',
        apparatus: 'beaker',
        hint: 'The beaker goes below the funnel to catch the liquid that passes through.' },
      { id: 's3', label: 'Fold and place filter paper inside the funnel.',
        apparatus: 'filter-paper',
        hint: 'Fold the filter paper into a cone so it sits snugly in the funnel.' },
      { id: 's4', label: 'Rest the filter funnel in the conical flask.',
        apparatus: 'filter-funnel',
        hint: 'The funnel sits on top of the beaker — make sure it doesn\'t touch the filtrate.' },
      { id: 's5', label: 'Pour the sand-and-water mixture through the funnel.',
        apparatus: 'conical-flask',
        hint: 'Pour slowly down a glass rod to avoid splashing.',
        safetyNote: 'Pour carefully — sharp sand can scratch skin.' },
    ],
    result: 'Sand stays on the filter paper (residue). Clean water collects in the beaker (filtrate).',
    animation: 'anim-drip',
  },

  // ── 2. EVAPORATION & CRYSTALLISATION ────────────────────────────────────
  {
    id: 'evaporation',
    name: 'Evaporation & Crystallisation',
    mixture: 'Salt solution (brine)',
    levels: ['basic', 'intermediate', 'advanced'],
    intro: 'Recover dissolved salt from water by heating until crystals form.',
    steps: [
      { id: 's1', label: 'Set up the tripod and gauze.',
        apparatus: 'tripod',
        hint: 'Support comes first.' },
      { id: 's2', label: 'Light the Bunsen burner and place it under the tripod.',
        apparatus: 'bunsen',
        hint: 'Open the air hole for a blue non-luminous flame — hotter and cleaner.',
        safetyNote: 'Tie back hair and do not lean over the flame.' },
      { id: 's3', label: 'Pour the salt solution into the evaporating dish.',
        apparatus: 'evap-dish',
        hint: 'Only fill the dish halfway — the solution will spit as it concentrates.' },
      { id: 's4', label: 'Heat gently, stirring occasionally. Stop when crystals appear.',
        apparatus: 'thermometer',
        hint: 'Remove from heat before the dish goes dry to get large, clean crystals.',
        safetyNote: 'Hot evaporating dish looks the same as a cold one — use tongs.' },
    ],
    result: 'Water evaporates; white salt crystals remain in the dish.',
    animation: 'anim-steam',
  },

  // ── 3. SIMPLE DISTILLATION ───────────────────────────────────────────────
  {
    id: 'distillation',
    name: 'Simple Distillation',
    mixture: 'Salt water',
    levels: ['intermediate', 'advanced'],
    intro: 'Obtain pure water from salt water by boiling and condensing the vapour.',
    steps: [
      { id: 's1', label: 'Set up tripod and gauze.',
        apparatus: 'tripod',
        hint: 'Support first.' },
      { id: 's2', label: 'Place the Bunsen burner under the tripod.',
        apparatus: 'bunsen',
        hint: 'Blue flame for steady heating.',
        safetyNote: 'Never heat a sealed flask — pressure build-up is dangerous.' },
      { id: 's3', label: 'Add salt water to the conical flask.',
        apparatus: 'conical-flask',
        hint: 'The flask is heated — it must sit firmly on the gauze.' },
      { id: 's4', label: 'Attach the condenser to the flask outlet.',
        apparatus: 'condenser',
        hint: 'Cold water flows through the condenser jacket to cool the vapour.' },
      { id: 's5', label: 'Insert the thermometer into the flask stopper.',
        apparatus: 'thermometer',
        hint: 'The thermometer bulb should be level with the side-arm outlet, not in the liquid.' },
      { id: 's6', label: 'Collect distillate in a clean beaker at the condenser outlet.',
        apparatus: 'beaker',
        hint: 'Pure water condenses and drips into the beaker — salt stays behind.' },
    ],
    result: 'Pure water (distillate) collects in the beaker. Salt remains in the flask.',
    animation: 'anim-drip',
  },

  // ── 4. FRACTIONAL DISTILLATION ──────────────────────────────────────────
  {
    id: 'fractional-distillation',
    name: 'Fractional Distillation',
    mixture: 'Ethanol and water',
    levels: ['intermediate', 'advanced'],
    intro: 'Separate two miscible liquids with different boiling points (ethanol 78 °C, water 100 °C).',
    steps: [
      { id: 's1', label: 'Set up tripod and gauze.',
        apparatus: 'tripod', hint: 'Support first.' },
      { id: 's2', label: 'Place the Bunsen burner under the tripod.',
        apparatus: 'bunsen',
        hint: 'Gentle, steady heat is essential for good separation.',
        safetyNote: 'Ethanol is highly flammable — keep flames away from the liquid.' },
      { id: 's3', label: 'Add ethanol-water mixture to the flask.',
        apparatus: 'conical-flask',
        hint: 'Add a few anti-bumping granules to prevent sudden boiling.' },
      { id: 's4', label: 'Attach the fractionating column above the flask.',
        apparatus: 'fractionating',
        hint: 'The column allows repeated condensation and re-evaporation, improving separation.' },
      { id: 's5', label: 'Insert the thermometer at the top of the column.',
        apparatus: 'thermometer',
        hint: 'Watch the temperature — ethanol distils first at ~78 °C, then water at 100 °C.' },
      { id: 's6', label: 'Connect the condenser and collect fractions.',
        apparatus: 'condenser',
        hint: 'Collect in separate beakers as the temperature rises.',
        safetyNote: 'Ethanol vapour is flammable — no naked flames near the outlet.' },
    ],
    result: 'Ethanol (bp 78 °C) distils first. Water (bp 100 °C) distils later. Thermometer shows each fraction.',
    animation: 'anim-steam',
  },

  // ── 5. CHROMATOGRAPHY ───────────────────────────────────────────────────
  {
    id: 'chromatography',
    name: 'Paper Chromatography',
    mixture: 'Ink (mixed dyes)',
    levels: ['basic', 'intermediate', 'advanced'],
    intro: 'Separate the coloured dyes in ink as solvent travels up the paper.',
    steps: [
      { id: 's1', label: 'Draw a pencil baseline near the bottom of the chromatography paper.',
        apparatus: 'filter-paper',
        hint: 'Use pencil, not pen — pen ink would run too! Mark a dot of ink on the baseline.' },
      { id: 's2', label: 'Pour a little solvent (water) into the beaker.',
        apparatus: 'beaker',
        hint: 'The solvent level must stay below the ink dot — if it touches the dot, the dyes wash away directly.' },
      { id: 's3', label: 'Hang the paper so the baseline dips just into the solvent.',
        apparatus: 'conical-flask',
        hint: 'Cover the beaker to keep the atmosphere saturated — this gives cleaner separation.' },
    ],
    result: 'Different dyes travel different distances up the paper, forming coloured spots. Rf = distance of spot ÷ distance of solvent front.',
    animation: 'anim-chroma',
  },

  // ── 6. SEPARATING FUNNEL ────────────────────────────────────────────────
  {
    id: 'sep-funnel',
    name: 'Separating Funnel',
    mixture: 'Oil and water',
    levels: ['basic', 'intermediate', 'advanced'],
    intro: 'Separate two immiscible liquids that form distinct layers.',
    steps: [
      { id: 's1', label: 'Pour the oil-and-water mixture into the separating funnel.',
        apparatus: 'sep-funnel',
        hint: 'Make sure the tap is closed first! Oil floats on top of water.' },
      { id: 's2', label: 'Allow the layers to settle.',
        apparatus: 'beaker',
        hint: 'The denser liquid (water) sinks to the bottom; oil floats on top.' },
      { id: 's3', label: 'Open the tap slowly to run the bottom layer (water) into a beaker.',
        apparatus: 'conical-flask',
        hint: 'Close the tap before the oil layer starts to drain — watch the interface carefully.' },
    ],
    result: 'Water drains into the beaker; oil remains in the funnel. Each layer is now pure.',
    animation: 'anim-drip',
  },

  // ── 7. SUBLIMATION ───────────────────────────────────────────────────────
  {
    id: 'sublimation',
    name: 'Sublimation',
    mixture: 'Ammonium chloride and sand',
    levels: ['intermediate', 'advanced'],
    intro: 'Separate a substance that sublimes (turns directly from solid to gas) from one that does not.',
    steps: [
      { id: 's1', label: 'Place the mixture in an evaporating dish.',
        apparatus: 'evap-dish',
        hint: 'Spread the mixture evenly at the bottom of the dish.' },
      { id: 's2', label: 'Invert a cold conical flask (filled with cold water) on top of the dish.',
        apparatus: 'conical-flask',
        hint: 'The cold flask acts as a cold surface — ammonium chloride vapour will deposit on it.' },
      { id: 's3', label: 'Heat the dish gently with the Bunsen burner.',
        apparatus: 'bunsen',
        hint: 'NH₄Cl sublimes — it turns to vapour without melting. Sand stays in the dish.',
        safetyNote: 'Ammonium chloride vapour irritates the throat — work in a well-ventilated area.' },
    ],
    result: 'White ammonium chloride crystals collect on the cold flask. Sandy residue stays in the dish.',
    animation: 'anim-steam',
  },

  // ── 8. DECANTATION ───────────────────────────────────────────────────────
  {
    id: 'decantation',
    name: 'Decantation',
    mixture: 'Sand and water',
    levels: ['basic', 'intermediate', 'advanced'],
    intro: 'Pour off a liquid from a settled solid without disturbing the sediment.',
    steps: [
      { id: 's1', label: 'Allow the sand to settle to the bottom of the beaker.',
        apparatus: 'beaker',
        hint: 'Wait until all the sand has sunk — do not stir.' },
      { id: 's2', label: 'Slowly tilt and pour the clear liquid into the measuring cylinder.',
        apparatus: 'meas-cyl',
        hint: 'Pour gently down a glass rod to avoid disturbing the sediment.',
        safetyNote: 'Measure the volume collected — good lab practice.' },
    ],
    result: 'Clear water collects in the measuring cylinder. Sand stays in the beaker.',
    animation: 'anim-drip',
  },
];

// Quick lookup.
const PRAC = {};
PRACTICALS.forEach(p => { PRAC[p.id] = p; });

// ═══════════════════════════════════════════════════════════════════════════
// 3. HAZARD SIGNS
// ═══════════════════════════════════════════════════════════════════════════

const HAZARDS = [
  {
    id:     'flammable',
    symbol: '🔥',
    name:   'Flammable',
    color:  '#ff9020',
    desc:   'The substance catches fire easily. Keep away from flames and sparks.',
  },
  {
    id:     'corrosive',
    symbol: '⚗️',
    name:   'Corrosive',
    color:  '#a04000',
    desc:   'Burns skin and eyes on contact. Wear gloves and goggles.',
  },
  {
    id:     'toxic',
    symbol: '☠️',
    name:   'Toxic',
    color:  '#204020',
    desc:   'Poisonous — harmful if swallowed, inhaled or absorbed through skin.',
  },
  {
    id:     'irritant',
    symbol: '⚠️',
    name:   'Irritant',
    color:  '#a08000',
    desc:   'Causes redness or irritation to skin, eyes or airways.',
  },
  {
    id:     'oxidising',
    symbol: '🔶',
    name:   'Oxidising',
    color:  '#c06000',
    desc:   'Provides oxygen to other substances, making fires burn more fiercely.',
  },
  {
    id:     'harmful',
    symbol: '❗',
    name:   'Harmful',
    color:  '#806000',
    desc:   'Lower hazard than toxic — still avoid contact and ingestion.',
  },
];

// ── LAB RULES ──────────────────────────────────────────────────────────────
const LAB_RULES = [
  'Always wear safety goggles and a lab coat.',
  'Never eat, drink or smell chemicals directly.',
  'Tie back long hair before using a Bunsen burner.',
  'Report all spills and accidents to your teacher immediately.',
  'Read the hazard label before using any chemical.',
  'Never point a heated test tube at another person.',
  'Know where the fire extinguisher and eye-wash station are.',
  'Wash hands thoroughly before leaving the laboratory.',
];
