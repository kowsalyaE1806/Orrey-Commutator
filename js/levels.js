/**
 * Level 1 definition for Orrery Commutator:
 * Level 1: Orbital Training
 */
(function (global) {
  'use strict';

  const LEVELS = [
    {
      id: 1,
      name: 'Orbital Training',
      difficulty: 'Training',
      subtitle: 'Learn ring rotation, basic commutator switches, and core targeting',
      timeLimit: 95,
      parTime: 42,
      gravity: 175,
      arenaRadius: 405,
      maxShields: 3,
      launcher: {
        radius: 348,
        angle: -Math.PI / 2,
        vx: 195,
        vy: 30,
      },
      target: {
        x: 0,
        y: 0,
        r: 40,
        locked: false,
        label: 'SOLAR CORE',
      },
      rings: [
        {
          id: 1,
          name: 'Outer Brass Ring',
          radius: 305,
          wallHalf: 7,
          angle: 0.45,
          rotSpeed: 1.75,
          angularVel: 0,
          color: '#d9a441',
          gaps: [
            { start: 4.4, end: 5.35 },
          ],
        },
        {
          id: 2,
          name: 'Inner Astrolabe Ring',
          radius: 175,
          wallHalf: 7,
          angle: 2.1,
          rotSpeed: 1.85,
          angularVel: 0,
          color: '#c98836',
          gaps: [
            { start: 1.2, end: 2.15, gateId: 'gate_l1_core' },
          ],
        },
      ],
      gates: {
        gate_l1_core: {
          id: 'gate_l1_core',
          label: 'Core Shutter',
          open: false,
          timed: false,
          remaining: 0,
          duration: 0,
        },
      },
      switches: [
        {
          id: 'sw_l1_alpha',
          label: 'Relay α',
          radius: 214,
          angle: Math.PI * 0.62,
          r: 22,
          gateId: 'gate_l1_core',
          timed: false,
          active: false,
          flash: 0,
        },
      ],
      obstacles: [
        { kind: 'static', x: 235, y: 0, r: 15, hazard: false },
        { kind: 'static', x: 0, y: -235, r: 15, hazard: false },
      ],
      bumpers: [
        { x: -252, y: -252, r: 18, kick: 220, points: 50, flash: 0, cooldown: 0 },
        { x: 252, y: 252, r: 18, kick: 220, points: 50, flash: 0, cooldown: 0 },
      ],
      boosts: [
        { radius: 334, angle: 0.35, dirOffset: Math.PI / 2, power: 165, r: 24, flash: 0 },
        { radius: 205, angle: -0.55, dirOffset: Math.PI / 2, power: 165, r: 24, flash: 0 },
      ],
      gems: [
        { radius: 335, angle: 0.9, collected: false },
        { radius: 335, angle: 2.4, collected: false },
        { radius: 210, angle: 0.95, collected: false },
        { radius: 210, angle: 3.1, collected: false },
        { radius: 95, angle: 1.2, collected: false },
      ],
    },
  ];

  function createLevelState(levelId) {
    const template = LEVELS.find((l) => l.id === Number(levelId)) || LEVELS[0];
    const cloned = JSON.parse(JSON.stringify(template));
    return {
      levelId: cloned.id,
      name: cloned.name,
      difficulty: cloned.difficulty,
      subtitle: cloned.subtitle,
      timeLimit: cloned.timeLimit,
      timeRemaining: cloned.timeLimit,
      elapsedTime: 0,
      parTime: cloned.parTime,
      gravity: cloned.gravity,
      arenaRadius: cloned.arenaRadius,
      maxShields: cloned.maxShields,
      shields: cloned.maxShields,
      score: 0,
      multiplier: 1,
      comboTimer: 0,
      gemsCollected: 0,
      totalGems: cloned.gems.length,
      switchesTriggered: 0,
      selectedRingIndex: 0,
      pulseCooldown: 0,
      boostCooldown: 0,
      launcher: cloned.launcher,
      target: cloned.target,
      rings: cloned.rings,
      gates: cloned.gates,
      switches: cloned.switches,
      obstacles: cloned.obstacles,
      bumpers: cloned.bumpers,
      boosts: cloned.boosts,
      gems: cloned.gems,
      ball: {
        x: Math.cos(cloned.launcher.angle) * cloned.launcher.radius,
        y: Math.sin(cloned.launcher.angle) * cloned.launcher.radius,
        vx: 0,
        vy: 0,
        r: 12,
        launched: false,
        invuln: 0,
        trail: [],
      },
    };
  }

  global.OrreryLevels = {
    LEVELS,
    createLevelState,
  };
})(typeof window !== 'undefined' ? window : globalThis);
