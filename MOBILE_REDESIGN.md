# NEXORA Mobile-First Redesign

## Overview
This document describes the mobile-friendly updates added to NEXORA for screens under 768px.

## Key Changes

### 1. Mobile Detection & Responsive Layout
- **Breakpoint**: 768px (mobile < 768px, desktop ≥ 768px)
- **Layout**: Single-column on mobile, three-column on desktop
- **Body Padding**: Added on mobile to accommodate fixed bottom nav (68px)

### 2. Bottom Navigation (Mobile Only)
- Fixed navigation bar at bottom with three modes:
  - **🧪 Lab** - Main chemical reactions
  - **🛠️ Bench** - Free Bench (experimental setup)
  - **❓ Quiz** - Identification challenges
- Min height: 68px (accommodates 48px buttons + padding)
- Styled with dark primary color, accent highlight on active mode
- Integrates with existing NAV system

### 3. Tap-to-Add Interface (Mobile Only)
Replaces drag-and-drop for the main Lab on mobile:

#### Flow:
1. Learner taps a chemical bottle from the shelf
2. Modal appears asking for amount: **Small**, **Medium**, or **Large**
3. Special case: Litmus has no "Large" option (hides that button)
4. Learner taps "Add to beaker"
5. Reaction animation plays
6. Professor Nexora's explanation appears with equation
7. Action buttons appear: **Test with litmus** and **Empty beaker**

#### Components:
- **Quantity Modal**: Centered overlay with touch-friendly buttons (min 48px)
- **Action Buttons**: After reaction, options to test with litmus or empty
- **Reaction Display**: Full explanation, observations, and equations shown below

### 4. Desktop Drag-and-Drop Preserved
- On desktop (≥ 768px): Original drag-and-drop interaction still works
- Mode switcher buttons visible in header
- Three-column layout (shelf | beaker | explanation)
- Bottom nav hidden

### 5. Mobile-Friendly Details
- **Touch Targets**: All buttons ≥ 48px height (WCAG compliant)
- **Font Sizes**: Readable on small screens (0.85rem for labels, 1rem for body)
- **Spacing**: Generous padding (1rem on mobile, 1.5rem on desktop)
- **Colors**: Design system colors preserved (primary teal #0d6e6e, accent amber #e8933a)
- **Smooth Transitions**: CSS transitions for all interactive elements

### 6. Free Bench on Mobile (Simplified)
On mobile, the Free Bench includes:
- **Apparatus Tray**: 2-column grid of apparatus buttons (each ≥ 60px tall)
- **Tab Buttons**: Switch between apparatus types (Bench, Quiz) - each ≥ 48px
- **Tap-to-Place**: 
  1. Tap an apparatus piece in the tray
  2. Piece is highlighted/selected
  3. Tap on the bench to place it
  4. Piece appears where placed
- **Undo Button**: Remove last placed piece
- **Check Setup Button**: Verify apparatus arrangement
- **Professor Hidden**: Saves screen space

### 7. Files Added/Modified

#### New Files:
- `css/mobile.css` - All mobile-responsive styles and layouts
- `js/ui/mobile.js` - Mobile interaction logic (tap-to-add, quantity modal, bottom nav)

#### Modified Files:
- `index.html` - Added mobile.css link, added mobile.js script tag before NAV.init()
- `script.js` - Exposed global functions for mobile.js integration:
  - `window.beakerContents`
  - `window.addChemical`
  - `window.renderContents`
  - `window.evaluateBeaker`
  - `window.removeChemical`
  - `window.resetBtn`
  - `window.resetBeaker`

## Reaction Logic Preserved
- No changes to reaction engine or logic
- Existing rules and equations unchanged
- Same chemical data and effects as desktop
- All validation and calculations identical

## Browser Compatibility
- Works on all modern browsers (Chrome, Firefox, Safari, Edge)
- Touch events supported on iOS, Android, Windows touch devices
- Fallback to click events for desktop testing

## Testing Checklist
- [ ] Mobile view on Chrome DevTools
- [ ] iOS Safari on iPhone
- [ ] Android Chrome on tablet
- [ ] Desktop drag-and-drop still works
- [ ] Bottom nav switches modes
- [ ] Quantity modal appears on tap
- [ ] Reactions display correctly
- [ ] Litmus modal hides "Large" option
- [ ] Free Bench tap-to-place works
- [ ] Buttons are touchable (48px+ minimum)

## Future Enhancements
1. Flame Tests on mobile: tap-to-hold (count-down timer)
2. Separation practicals: step-by-step wizard on mobile
3. Qual analysis: simplified mystery mode with fewer options
4. Electrolysis: simplified voltage controls for mobile
5. Swipe gestures to navigate between modes
6. Haptic feedback on successful reactions (if device supports)

## Notes for Developers
- Mobile detection uses `window.innerWidth < 768`
- All global functions prefixed with `window.` for mobile.js access
- CSS uses mobile-first approach (@media for desktop overrides)
- Modal system is reusable for future features
- Bottom nav can be extended with additional modes as needed
