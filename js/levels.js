/**
 * Level 1 & Level 2 definitions for Orrery Commutator:
 * Level 1: Orbital Training
 * Level 2: Mechanical Arena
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
    {
      id: 2,
      name: 'Mechanical Arena',
      difficulty: 'Intermediate',
      subtitle: 'Multiple rings, moving gear obstacles, and timed chrono switches',
      timeLimit: 120,
      parTime: 58,
      gravity: 185,
      arenaRadius: 405,
      maxShields: 3,
      launcher: {
        radius: 356,
        angle: -Math.PI / 2,
        vx: 205,
        vy: 35,
      },
      target: {
        x: 0,
        y: 0,
        r: 38,
        locked: false,
        label: 'ARENA CORE',
      },
      rings: [
        {
          id: 1,
          name: 'Outer Gear Ring',
          radius: 320,
          wallHalf: 7,
          angle: 1.2,
          rotSpeed: 1.75,
          angularVel: 0,
          color: '#e0ad48',
          gaps: [
            { start: 0.35, end: 1.15 },
            { start: 3.55, end: 4.35 },
          ],
        },
        {
          id: 2,
          name: 'Middle Chrono Ring',
          radius: 222,
          wallHalf: 7,
          angle: 2.75,
          rotSpeed: 1.85,
          angularVel: 0,
          color: '#c98836',
          gaps: [
            { start: 5.15, end: 6.02, gateId: 'gate_l2_timed' },
          ],
        },
        {
          id: 3,
          name: 'Inner Vault Ring',
          radius: 126,
          wallHalf: 7,
          angle: 0.35,
          rotSpeed: 1.95,
          angularVel: 0,
          color: '#b8742b',
          gaps: [
            { start: 4.0, end: 4.82 },
          ],
        },
      ],
      gates: {
        gate_l2_timed: {
          id: 'gate_l2_timed',
          label: 'Chrono Gate',
          open: false,
          timed: true,
          remaining: 0,
          duration: 12.0,
        },
      },
      switches: [
        {
          id: 'sw_l2_chrono',
          label: 'Chrono τ',
          radius: 256,
          angle: -2.1,
          r: 23,
          gateId: 'gate_l2_timed',
          timed: true,
          duration: 12.0,
          active: false,
          flash: 0,
        },
      ],
      obstacles: [
        { kind: 'orbit', orbitRadius: 274, angle: 0.5, speed: 0.85, r: 15, hazard: false },
        { kind: 'orbit', orbitRadius: 274, angle: 3.6, speed: -0.7, r: 14, hazard: false },
        { kind: 'oscillate', orbitRadius: 170, minAngle: -1.1, maxAngle: 1.1, phase: 0, speed: 1.45, r: 14, hazard: true },
        { kind: 'orbit', orbitRadius: 78, angle: 1.8, speed: -1.25, r: 12, hazard: true },
      ],
      bumpers: [
        { x: 256, y: -256, r: 17, kick: 225, points: 75, flash: 0, cooldown: 0 },
        { x: -256, y: 256, r: 17, kick: 225, points: 75, flash: 0, cooldown: 0 },
        { x: -124, y: -124, r: 15, kick: 215, points: 75, flash: 0, cooldown: 0 },
      ],
      boosts: [
        { radius: 348, angle: 0.4, dirOffset: Math.PI / 2, power: 175, r: 24, flash: 0 },
        { radius: 252, angle: 1.45, dirOffset: Math.PI / 2, power: 175, r: 24, flash: 0 },
        { radius: 156, angle: 2.95, dirOffset: Math.PI / 2, power: 165, r: 22, flash: 0 },
      ],
      gems: [
        { radius: 348, angle: 1.1, collected: false },
        { radius: 348, angle: 3.9, collected: false },
        { radius: 254, angle: -0.5, collected: false },
        { radius: 254, angle: 2.5, collected: false },
        { radius: 158, angle: -2.4, collected: false },
        { radius: 78, angle: -0.6, collected: false },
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
