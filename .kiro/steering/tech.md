# Tech — Maabara

## Stack
- Plain HTML, CSS, and JavaScript only.
- No frameworks (no React, Vue, etc.), no build tools (no webpack, Vite, etc.), no 3D libraries.

## UI techniques
- CSS animations for visual effects (fizz, flame, explosion).
- Inline SVG for icons and apparatus illustrations.
- Pointer events and touch events for drag and drop — support both mouse and touch so it works on phones.

## Code style
- Mobile-first CSS.
- Keep files small and lightweight.
- Comment the code clearly so a beginner can follow the logic.

## Data
- All reaction data lives in `reactions.js` as a plain JavaScript array/object.
- Reaction logic in `script.js` reads from that data — nothing is hardcoded in the logic layer.
