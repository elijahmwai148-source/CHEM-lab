# Structure — Maabara

## Files
| File | Purpose |
|------|---------|
| `index.html` | Markup and layout |
| `style.css` | All styles and animations |
| `script.js` | Drag-and-drop logic and reaction engine |
| `reactions.js` | Reaction data only — no logic |

## Layout (desktop)
Three columns side by side:
1. **Shelf** (left) — draggable chemical bottles
2. **Beaker** (centre) — the drop zone; shows liquid colour and effect
3. **Explanation panel** (right) — reaction name, what happened, why

## Layout (mobile)
Stack all three sections vertically: shelf → beaker → explanation.

## Reaction entry shape
Each entry in `reactions.js` must have:
```js
{
  chemicals: ['chemical-a', 'chemical-b'], // order-independent pair
  color: '#hexcode',                        // liquid colour in beaker
  effect: 'none' | 'fizz' | 'flame' | 'explosion',
  name: 'Reaction name',
  explanation: 'Short plain-English explanation.',
  levels: ['junior', 'senior', 'kcse']     // which curricula see this
}
```
