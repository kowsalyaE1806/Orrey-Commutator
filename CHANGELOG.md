# Changelog

All notable changes to **Orrery Commutator** are documented in this file.

## [1.0.0] - 2026-12-09

### Added
- 2D steampunk-space mechanical sports gameplay rendered on HTML5 Canvas.
- Three progressive playable arenas:
  - Level 1: Orbital Training
  - Level 2: Mechanical Arena (timed chrono switches & moving gear hazards)
  - Level 3: Cosmic Championship (4 interconnected rings & Grand Vault seal)
- Sub-stepped circular arc collision and momentum transfer physics engine (`js/physics.js`).
- Procedural Web Audio API synthesizer and clockwork ambient music loop (`js/audio.js`).
- Persistent localStorage scoreboard, best times, and Gold/Silver/Bronze medals (`js/storage.js`).
- Automated Node.js verification suite (`tests/verify.js`).
- Accessibility support: keyboard `:focus-visible`, ARIA live announcements, `prefers-reduced-motion`, and tab-visibility auto-pause.
