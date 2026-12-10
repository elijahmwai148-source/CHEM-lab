// flameColors.js — Maabara
// Single source of truth for flame colours for all 118 elements.
// Loaded before flame-tests.js so both data files can read from it.
//
// Each entry:
//   name       : element name
//   flameColor : hex CSS colour of the flame (Bunsen blue #7FB2FF when unknown)
//   note       : plain-words colour description shown under the flame
//   known      : true = distinctive, teachable colour; false = no reliable colour

const FLAME_COLORS = {

  // ── Period 1 ──────────────────────────────────────────────────────────────
  H:  { name: 'Hydrogen',   flameColor: '#9CC9FF', note: 'very pale blue (almost invisible)', known: true  },
  He: { name: 'Helium',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },

  // ── Period 2 ──────────────────────────────────────────────────────────────
  Li: { name: 'Lithium',    flameColor: '#DC143C', note: 'crimson red',                        known: true  },
  Be: { name: 'Beryllium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  B:  { name: 'Boron',      flameColor: '#7CFC00', note: 'bright green',                       known: true  },
  C:  { name: 'Carbon',     flameColor: '#FF7F11', note: 'yellow-orange glow',                 known: true  },
  N:  { name: 'Nitrogen',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  O:  { name: 'Oxygen',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  F:  { name: 'Fluorine',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ne: { name: 'Neon',       flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },

  // ── Period 3 ──────────────────────────────────────────────────────────────
  Na: { name: 'Sodium',     flameColor: '#FFD21F', note: 'golden yellow (intense)',            known: true  },
  Mg: { name: 'Magnesium',  flameColor: '#FFFFFF', note: 'dazzling white',                     known: true  },
  Al: { name: 'Aluminium',  flameColor: '#F5F5FF', note: 'white sparks',                       known: true  },
  Si: { name: 'Silicon',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  P:  { name: 'Phosphorus', flameColor: '#90EE90', note: 'pale green',                         known: true  },
  S:  { name: 'Sulfur',     flameColor: '#4A90E2', note: 'pale blue',                          known: true  },
  Cl: { name: 'Chlorine',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ar: { name: 'Argon',      flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },

  // ── Period 4 ──────────────────────────────────────────────────────────────
  K:  { name: 'Potassium',  flameColor: '#C8A2C8', note: 'lilac',                              known: true  },
  Ca: { name: 'Calcium',    flameColor: '#E2562B', note: 'orange-red (brick red)',              known: true  },
  Sc: { name: 'Scandium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ti: { name: 'Titanium',   flameColor: '#F0F0FF', note: 'white sparks',                       known: true  },
  V:  { name: 'Vanadium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Cr: { name: 'Chromium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Mn: { name: 'Manganese',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Fe: { name: 'Iron',       flameColor: '#E8A33D', note: 'gold-orange sparks (faint)',         known: true  },
  Co: { name: 'Cobalt',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ni: { name: 'Nickel',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Cu: { name: 'Copper',     flameColor: '#1CB5A0', note: 'blue-green',                         known: true  },
  Zn: { name: 'Zinc',       flameColor: '#B0D8E0', note: 'pale blue-green',                    known: true  },
  Ga: { name: 'Gallium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ge: { name: 'Germanium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  As: { name: 'Arsenic',    flameColor: '#87CEEB', note: 'pale blue',                          known: true  },
  Se: { name: 'Selenium',   flameColor: '#5BC8D0', note: 'azure blue',                         known: true  },
  Br: { name: 'Bromine',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Kr: { name: 'Krypton',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },

  // ── Period 5 ──────────────────────────────────────────────────────────────
  Rb: { name: 'Rubidium',   flameColor: '#B5527A', note: 'red-violet',                         known: true  },
  Sr: { name: 'Strontium',  flameColor: '#FF2400', note: 'scarlet red',                        known: true  },
  Y:  { name: 'Yttrium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Zr: { name: 'Zirconium',  flameColor: '#F0F0FF', note: 'white sparks',                       known: true  },
  Nb: { name: 'Niobium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Mo: { name: 'Molybdenum', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Tc: { name: 'Technetium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ru: { name: 'Ruthenium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Rh: { name: 'Rhodium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Pd: { name: 'Palladium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ag: { name: 'Silver',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Cd: { name: 'Cadmium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  In: { name: 'Indium',     flameColor: '#4169E1', note: 'indigo blue',                        known: true  },
  Sn: { name: 'Tin',        flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Sb: { name: 'Antimony',   flameColor: '#98FB98', note: 'pale green',                         known: true  },
  Te: { name: 'Tellurium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  I:  { name: 'Iodine',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Xe: { name: 'Xenon',      flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },

  // ── Period 6 ──────────────────────────────────────────────────────────────
  Cs: { name: 'Caesium',    flameColor: '#7B68EE', note: 'blue-violet',                        known: true  },
  Ba: { name: 'Barium',     flameColor: '#9ACD32', note: 'yellow-green',                       known: true  },
  La: { name: 'Lanthanum',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ce: { name: 'Cerium',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Pr: { name: 'Praseodymium',flameColor:'#7FB2FF', note: 'no characteristic flame color',     known: false },
  Nd: { name: 'Neodymium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Pm: { name: 'Promethium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Sm: { name: 'Samarium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Eu: { name: 'Europium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Gd: { name: 'Gadolinium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Tb: { name: 'Terbium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Dy: { name: 'Dysprosium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ho: { name: 'Holmium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Er: { name: 'Erbium',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Tm: { name: 'Thulium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Yb: { name: 'Ytterbium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Lu: { name: 'Lutetium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Hf: { name: 'Hafnium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ta: { name: 'Tantalum',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  W:  { name: 'Tungsten',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Re: { name: 'Rhenium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Os: { name: 'Osmium',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ir: { name: 'Iridium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Pt: { name: 'Platinum',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Au: { name: 'Gold',       flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Hg: { name: 'Mercury',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Tl: { name: 'Thallium',   flameColor: '#6BBF59', note: 'green',                              known: true  },
  Pb: { name: 'Lead',       flameColor: '#C8D8F0', note: 'pale blue-white',                    known: true  },
  Bi: { name: 'Bismuth',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Po: { name: 'Polonium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  At: { name: 'Astatine',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Rn: { name: 'Radon',      flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },

  // ── Period 7 ──────────────────────────────────────────────────────────────
  Fr: { name: 'Francium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ra: { name: 'Radium',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ac: { name: 'Actinium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Th: { name: 'Thorium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Pa: { name: 'Protactinium',flameColor:'#7FB2FF', note: 'no characteristic flame color',     known: false },
  U:  { name: 'Uranium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Np: { name: 'Neptunium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Pu: { name: 'Plutonium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Am: { name: 'Americium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Cm: { name: 'Curium',     flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Bk: { name: 'Berkelium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Cf: { name: 'Californium',flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Es: { name: 'Einsteinium',flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Fm: { name: 'Fermium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Md: { name: 'Mendelevium',flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  No: { name: 'Nobelium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Lr: { name: 'Lawrencium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Rf: { name: 'Rutherfordium',flameColor:'#7FB2FF',note: 'no characteristic flame color',     known: false },
  Db: { name: 'Dubnium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Sg: { name: 'Seaborgium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Bh: { name: 'Bohrium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Hs: { name: 'Hassium',    flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Mt: { name: 'Meitnerium', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ds: { name: 'Darmstadtium',flameColor:'#7FB2FF', note: 'no characteristic flame color',     known: false },
  Rg: { name: 'Roentgenium',flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Cn: { name: 'Copernicium',flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Nh: { name: 'Nihonium',   flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Fl: { name: 'Flerovium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Mc: { name: 'Moscovium',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Lv: { name: 'Livermorium',flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Ts: { name: 'Tennessine', flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
  Og: { name: 'Oganesson',  flameColor: '#7FB2FF', note: 'no characteristic flame color',     known: false },
};

// Helper: look up by element symbol. Returns the entry or a safe default.
function getFlameColor(symbol) {
  return FLAME_COLORS[symbol] || {
    flameColor: '#7FB2FF',
    note: 'no characteristic flame color',
    known: false,
  };
}

// ── Public API (also callable from flameColors.js directly) ───────────────
// These are thin wrappers that delegate to js/ui/flame.js, which must be
// loaded before this file's callers run.  They give a single call site
// for ion-based flame colour changes.

// setFlameColor(symbol)  — colour the wire flame to the ion's colour
// (Delegates to js/ui/flame.js setFlameColor which looks up FLAME_COLORS.)
// This name is intentionally re-exported here so callers that import this
// data file can also trigger the visual without knowing about flame.js.
// If flame.js is not yet loaded, the call is silently ignored.
function setFlameColorByIon(symbol) {
  if (typeof setFlameColor === 'function') setFlameColor(symbol);
}

// setAirHole(open) — toggle Bunsen air hole (blue / yellow flame)
function setAirHole(open) {
  if (typeof setBunsenMode === 'function') setBunsenMode(open);
}

// resetFlame() — hide wire flame, restore Bunsen colour
function resetFlame() {
  if (typeof clearFlame === 'function') clearFlame();
}
