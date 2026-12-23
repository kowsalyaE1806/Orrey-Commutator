# Verification Suite (G0707 Orrery Commutator)

Run from the repository root with:

```bash
npm test
```

## Checks Covered (`tests/verify.js`)
1. Presence of all required HTML, CSS, JS, and SVG files.
2. Exact 2-level G0707 specification (Level 1 without cycling retrograde arms; Level 2 with cycling retrograde planetary arms).
3. Simulated 60 Hz winning clears for both Level 1 and Level 2 reaching 100% DC Charge with full crystal integrity.
4. Tilting beam fall-off lose state verification.
5. Retrograde planetary arm brush collision and integrity loss verification.
6. LocalStorage 2-level scoreboard and medal calculation persistence.
