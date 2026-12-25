/**
 * Automated Node.js verification suite for G0707 Orrery Commutator (5 levels).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');

function loadModule(relPath, sandbox) {
  const fullPath = path.join(rootDir, relPath);
  const code = fs.readFileSync(fullPath, 'utf8');
  vm.runInContext(code, sandbox, { filename: relPath });
}

function createSandbox() {
  const store = {};
  const sandbox = {
    window: null,
    globalThis: null,
    Math,
    JSON,
    Number,
    Boolean,
    Array,
    Date,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    AudioContext: null,
    performance: { now: () => Date.now() },
    document: { addEventListener: () => {} },
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  return vm.createContext(sandbox);
}

function runSuite() {
  console.log('=== G0707 Orrery Commutator Verification (5 Levels) ===');

  const requiredFiles = [
    'index.html',
    'walkthrough.html',
    'css/style.css',
    'js/storage.js',
    'js/audio.js',
    'js/levels.js',
    'js/physics.js',
    'js/renderer.js',
    'js/main.js',
    'js/walkthrough.js',
    'assets/favicon.svg',
    'assets/orrery-emblem.svg',
  ];
  requiredFiles.forEach((f) => {
    assert(fs.existsSync(path.join(rootDir, f)), `Missing required file: ${f}`);
  });
  console.log('[PASS] Required project files present');

  const sandbox = createSandbox();
  loadModule('js/storage.js', sandbox);
  loadModule('js/audio.js', sandbox);
  loadModule('js/levels.js', sandbox);
  loadModule('js/physics.js', sandbox);

  const { OrreryLevels, OrreryPhysics, OrreryStorage } = sandbox;

  assert.strictEqual(OrreryLevels.LEVELS.length, 5, 'Expected 5 playable levels');
  const lvl1 = OrreryLevels.createLevelState(1);
  const lvl2 = OrreryLevels.createLevelState(2);
  const lvl3 = OrreryLevels.createLevelState(3);
  const lvl4 = OrreryLevels.createLevelState(4);
  const lvl5 = OrreryLevels.createLevelState(5);
  assert.strictEqual(lvl1.retrogradeArms.length, 0, 'Level 1 must not have retrograde arms cycling');
  assert.strictEqual(lvl2.rotors.length, 2, 'Level 2 must have 2 rotors');
  assert.strictEqual(lvl3.rotors.length, 3, 'Level 3 must have 3 rotors');
  assert.strictEqual(lvl4.rotors.length, 3, 'Level 4 must have 3 rotors');
  assert.strictEqual(lvl4.retrogradeArms.length, 3, 'Level 4 must have 3 planetary arms');
  assert.strictEqual(lvl5.rotors.length, 4, 'Level 5 finale must have 4 rotors');
  assert.strictEqual(lvl5.retrogradeArms.length, 4, 'Level 5 finale must have 4 planetary arms');
  console.log('[PASS] All 5 levels structure verified');

  [1, 2, 3, 4, 5].forEach((levelId) => {
    const state = OrreryLevels.createLevelState(levelId);
    let won = false;
    let lost = null;
    const dt = 1 / 60;
    const maxSteps = 60 * 65;

    for (let step = 0; step < maxSteps && !won && !lost; step++) {
      state.elapsedTime += dt;
      state.timeRemaining -= dt;

      const desiredAngle = Math.max(-0.22, Math.min(0.22, -(state.crystal.pos * 0.004 + state.crystal.vel * 0.0025)));
      state.beam.tiltInput = desiredAngle > state.beam.angle ? 1 : -1;

      state.rotors.forEach((rotor, idx) => {
        const info = OrreryPhysics.getRotorPolarityInfo(rotor);
        const blocking = OrreryPhysics.getBlockingRetrogradeArm(state, idx);
        if (rotor.armPolarity !== info.polarity && !blocking) {
          OrreryPhysics.flipEpicycleArm(state, idx, {
            onCrystalShattered: (reason) => { lost = reason; },
          });
        }
      });

      OrreryPhysics.stepSimulation(state, dt, {
        onCrystalFall: (reason) => { lost = reason; },
        onCrystalShattered: (reason) => { lost = reason; },
        onLevelWon: () => { won = true; },
      });
    }

    assert(!lost, `Level ${levelId} unexpectedly lost during simulated clear: ${lost}`);
    assert(won, `Level ${levelId} failed to reach 100% DC Charge within simulation window`);
    assert(state.integrity === state.maxIntegrity, `Level ${levelId} lost crystal integrity during optimal play`);
    console.log(`[PASS] Level ${levelId} simulated clear verified (${state.elapsedTime.toFixed(1)}s, score ${Math.round(state.score)})`);
  });

  const fallState = OrreryLevels.createLevelState(1);
  let fell = false;
  for (let i = 0; i < 60 * 6 && !fell; i++) {
    fallState.elapsedTime += 1 / 60;
    fallState.beam.tiltInput = 1;
    OrreryPhysics.stepSimulation(fallState, 1 / 60, {
      onCrystalFall: () => { fell = true; },
    });
  }
  assert(fell && fallState.crystal.shattered, 'Steep beam tilt must cause crystal payload fall-off lose state');
  console.log('[PASS] Crystal beam fall-off lose state verified');

  const retroState = OrreryLevels.createLevelState(2);
  retroState.retrogradeArms[0].angle = 0;
  let retroHit = false;
  OrreryPhysics.flipEpicycleArm(retroState, 0, {
    onRetrogradeCollision: () => { retroHit = true; },
  });
  assert(retroHit, 'Flipping while retrograde arm obstructs brush must trigger collision');
  assert.strictEqual(retroState.integrity, 2, 'Retrograde collision must reduce crystal integrity by 1');
  console.log('[PASS] Retrograde planetary arm collision verified');

  OrreryStorage.clearRecords();
  [1, 2, 3, 4, 5].forEach((id) => {
    const res = OrreryStorage.recordLevelResult(id, `Level ${id}`, 2200 + id * 400, 28 + id, 36 + id * 6);
    assert.strictEqual(res.medal, 'GOLD');
  });
  const stats = OrreryStorage.getSummaryStats();
  assert.strictEqual(stats.completedCount, 5);
  assert.strictEqual(stats.goldCount, 5);
  console.log('[PASS] 5-level storage & medal summary verified');

  console.log('ALL G0707 VERIFICATION CHECKS PASSED!');
}

runSuite();
