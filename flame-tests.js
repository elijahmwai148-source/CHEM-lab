// flame-tests.js — Maabara
// Pure data for the Flame Tests & Burning in Air activity.
// Loaded after flameColors.js — flameColor and colorName are pulled
// from FLAME_COLORS via getFlameColor(symbol) so this file never
// needs updating when colours change.
//
// Each entry carries a `symbol` field (element symbol string) that
// getFlameColor() uses as the lookup key.
// noColor   : true  = no flame at all (hide wire flame, show info hint)
// weakColor : true  = faint / unclear, wet test preferred

// ── Helper: pull colour fields from the global table ─────────────────────
// Called at the bottom of this file to patch every entry after definition.
function applyFlameColor(entry) {
  const sym = entry.symbol;
  if (!sym) return;
  const fc = getFlameColor(sym);        // from flameColors.js
  entry.flameColor = fc.flameColor;     // overrides any hardcoded value
  entry.colorName  = fc.note;
  entry.known      = fc.known;
  // If the table says "no characteristic flame color", mark noColor.
  if (!fc.known && !entry.weakColor) entry.noColor = true;
}

// ── FLAME TEST DATA (metal ions in salts) ────────────────────────────────

const FLAME_TEST_DATA = [
  {
    id: 'li-salt', name: 'Lithium salt', ion: 'Li⁺', symbol: 'Li',
    wavelength: '670 nm',
    equation: 'Li<sup>+</sup> ions emit red light (670 nm) when heated.',
    word:     'lithium salt → crimson red flame',
    reason:   'Li⁺ ions are excited by heat and release energy as crimson-red light.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'na-salt', name: 'Sodium salt', ion: 'Na⁺', symbol: 'Na',
    wavelength: '589 nm',
    sodiumSalt: true,
    equation: 'Na<sup>+</sup> ions emit intense yellow light (589 nm) when heated.',
    word:     'sodium salt → golden yellow flame',
    reason:   'Na⁺ ions are very easily excited and produce an overwhelmingly intense yellow.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'k-salt', name: 'Potassium salt', ion: 'K⁺', symbol: 'K',
    wavelength: '766 nm',
    equation:   'K<sup>+</sup> ions emit violet light (766 nm) when heated.',
    word:       'potassium salt → lilac flame',
    reason:     'K⁺ ions emit lilac light — use cobalt blue glass to cut out sodium yellow.',
    cobaltNote: 'Cobalt blue glass absorbs yellow, making the lilac visible.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'ca-salt', name: 'Calcium salt', ion: 'Ca²⁺', symbol: 'Ca',
    wavelength: '622 nm',
    equation: 'Ca<sup>2+</sup> ions emit orange-red light (622 nm) when heated.',
    word:     'calcium salt → brick red flame',
    reason:   'Ca²⁺ ions produce a brick-red colour, duller than lithium\'s crimson.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'sr-salt', name: 'Strontium salt', ion: 'Sr²⁺', symbol: 'Sr',
    wavelength: '460 nm (and others)',
    equation: 'Sr<sup>2+</sup> ions emit scarlet-red light when heated.',
    word:     'strontium salt → scarlet red flame',
    reason:   'Sr²⁺ gives vivid scarlet, brighter and more crimson than calcium.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'ba-salt', name: 'Barium salt', ion: 'Ba²⁺', symbol: 'Ba',
    wavelength: '524 nm',
    equation: 'Ba<sup>2+</sup> ions emit yellow-green light (~524 nm) when heated.',
    word:     'barium salt → yellow-green flame',
    reason:   'Ba²⁺ ions produce a distinctive yellow-green colour.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'cu-salt', name: 'Copper salt', ion: 'Cu²⁺', symbol: 'Cu',
    wavelength: '515 nm',
    equation: 'Cu<sup>2+</sup> ions emit blue-green light (~515 nm) when heated.',
    word:     'copper salt → blue-green flame',
    reason:   'Cu²⁺ gives a striking blue-green. CuCl burns even more intensely green.',
    levels: ['intermediate', 'advanced'],
  },
  // ── Weak / unclear colours ───────────────────────────────────────────────
  {
    id: 'fe-salt', name: 'Iron salt', ion: 'Fe²⁺/Fe³⁺', symbol: 'Fe',
    weakColor: true,
    equation: 'Fe ions give a very faint orange colour — not diagnostic.',
    word:     'iron salt → no clear flame colour',
    reason:   'Iron gives no reliable flame colour. Use NaOH wet test: green ppt (Fe²⁺) or red-brown ppt (Fe³⁺).',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'zn-salt', name: 'Zinc salt', ion: 'Zn²⁺', symbol: 'Zn',
    weakColor: true,
    equation: 'Zn²⁺ ions give no reliable flame colour.',
    word:     'zinc salt → no clear flame colour',
    reason:   'Zinc gives no useful flame colour. Use NaOH wet test: white ppt dissolving in excess.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'pb-salt', name: 'Lead salt', ion: 'Pb²⁺', symbol: 'Pb',
    weakColor: true,
    equation: 'Pb²⁺ ions give no reliable flame colour.',
    word:     'lead salt → no clear flame colour',
    reason:   'Lead gives no useful flame colour. Use dilute H₂SO₄: white PbSO₄ precipitate.',
    levels: ['intermediate', 'advanced'],
  },
  // ── No colour at all ──────────────────────────────────────────────────────
  {
    id: 'au-salt', name: 'Gold salt', ion: 'Au³⁺', symbol: 'Au',
    equation: 'Gold ions produce no flame colour.',
    word:     'gold salt → no flame colour',
    reason:   'Gold is too noble — its ions are not excited by a Bunsen flame.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'ag-salt', name: 'Silver salt', ion: 'Ag⁺', symbol: 'Ag',
    equation: 'Silver ions produce no flame colour.',
    word:     'silver salt → no flame colour',
    reason:   'Ag⁺ gives no visible colour. Use dilute HCl: white AgCl precipitate.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'pt-salt', name: 'Platinum salt', ion: 'Pt²⁺/Pt⁴⁺', symbol: 'Pt',
    equation: 'Platinum ions produce no flame colour.',
    word:     'platinum salt → no flame colour',
    reason:   'Platinum is noble. It gives no flame colour — it is used for the wire loop itself.',
    levels: ['intermediate', 'advanced'],
  },
];

// Apply colour fields from FLAME_COLORS to every flame test entry.
FLAME_TEST_DATA.forEach(applyFlameColor);

// Quick lookup by id.
const FLAME_DATA = {};
FLAME_TEST_DATA.forEach(d => { FLAME_DATA[d.id] = d; });

// ── BURNING IN AIR DATA ───────────────────────────────────────────────────
// ventilation : true = show fume-cupboard warning.

const BURNING_DATA = [
  {
    id: 'magnesium', name: 'Magnesium ribbon', symbol: 'Mg',
    product:     'Magnesium oxide (MgO) — white powder',
    observation: 'Burns with an intensely bright white flame. White powder collects.',
    warning:     '⚠ Never look directly at burning magnesium — UV light causes eye damage.',
    word:        'magnesium + oxygen → magnesium oxide',
    equation:    '2Mg(s) + O<sub>2</sub>(g) → 2MgO(s)',
    reason:      'Magnesium reacts vigorously with oxygen, releasing intense white light and heat.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'sulfur', name: 'Sulfur powder', symbol: 'S',
    product:     'Sulfur dioxide (SO₂) — choking gas',
    observation: 'Burns with a pale blue flame. Pungent, choking gas is produced.',
    warning:     '⚠ Carry out in a fume cupboard — SO₂ is toxic.',
    ventilation: true,
    word:        'sulfur + oxygen → sulfur dioxide',
    equation:    'S(s) + O<sub>2</sub>(g) → SO<sub>2</sub>(g)',
    reason:      'Sulfur burns to form sulfur dioxide, a toxic acidic gas.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'carbon', name: 'Carbon (charcoal)', symbol: 'C',
    product:     'Carbon dioxide (CO₂)',
    observation: 'Glows red-orange and smoulders. No visible open flame.',
    warning:     null,
    word:        'carbon + oxygen → carbon dioxide',
    equation:    'C(s) + O<sub>2</sub>(g) → CO<sub>2</sub>(g)',
    reason:      'Carbon smoulders rather than flaming. CO₂ turns limewater milky.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'iron-wool', name: 'Iron wool', symbol: 'Fe',
    product:     'Iron(III) oxide (Fe₂O₃) — black/dark solid',
    observation: 'Glows and throws off bright orange sparks. Black iron oxide coats the fibres.',
    warning:     '⚠ Keep away from flammable materials — sparks travel.',
    word:        'iron + oxygen → iron(III) oxide',
    equation:    '4Fe(s) + 3O<sub>2</sub>(g) → 2Fe<sub>2</sub>O<sub>3</sub>(s)',
    reason:      'Iron wool has large surface area; fibres oxidise rapidly, producing sparks.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'zinc', name: 'Zinc powder', symbol: 'Zn',
    product:     'Zinc oxide (ZnO) — yellow when hot, white when cool',
    observation: 'Burns with a bluish-white flame. Oxide is yellow in flame, white on cooling.',
    warning:     null,
    word:        'zinc + oxygen → zinc oxide',
    equation:    '2Zn(s) + O<sub>2</sub>(g) → 2ZnO(s)',
    reason:      'ZnO is thermochromic — yellow hot, white cool.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'copper-burn', name: 'Copper (heated)', symbol: 'Cu',
    product:     'Copper(II) oxide (CuO) — black solid',
    observation: 'No flame. The surface turns black as CuO forms.',
    warning:     null,
    word:        'copper + oxygen → copper(II) oxide',
    equation:    '2Cu(s) + O<sub>2</sub>(g) → 2CuO(s)',
    reason:      'Copper oxidises slowly without flaming. Black coating is CuO.',
    levels: ['intermediate', 'advanced'],
  },
  {
    id: 'hydrogen', name: 'Hydrogen gas', symbol: 'H',
    product:     'Water (H₂O) — steam',
    observation: 'Burns with a squeaky pop; pale blue flame almost invisible in daylight.',
    warning:     '⚠ Hydrogen is highly flammable. Never ignite large volumes.',
    word:        'hydrogen + oxygen → water',
    equation:    '2H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2H<sub>2</sub>O(l)',
    reason:      'Hydrogen burns cleanly to form water. Squeaky pop confirms H₂.',
    levels: ['intermediate', 'advanced'],
  },
];

// Apply colour fields from FLAME_COLORS to every burning entry.
BURNING_DATA.forEach(applyFlameColor);

// Quick lookup by id.
const BURN_DATA = {};
BURNING_DATA.forEach(d => { BURN_DATA[d.id] = d; });

// Mystery mode: only salts with clearly distinct colours.
const MYSTERY_POOL = ['li-salt', 'na-salt', 'k-salt', 'ca-salt',
                      'sr-salt', 'ba-salt', 'cu-salt'];
