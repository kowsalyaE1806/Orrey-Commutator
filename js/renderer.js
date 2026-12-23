/**
 * Steampunk & Deep-Space 2D Canvas Renderer for G0707 Orrery Commutator.
 * Renders spinning split-ring DC rotors, flip-driven epicycle commutator arms,
 * cycling retrograde planetary arms, live DC plasma conduits, and the tilting crystal payload beam.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;

  class OrreryRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.logicalSize = 900;
      this.particles = [];
      this.floatingTexts = [];
      this.stars = this.createStars(140);
      this.bgGearAngle = 0;
    }

    createStars(count) {
      const stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * 900,
          y: Math.random() * 900,
          r: 0.6 + Math.random() * 1.7,
          alpha: 0.25 + Math.random() * 0.65,
          phase: Math.random() * TAU,
          speed: 0.8 + Math.random() * 1.8,
        });
      }
      return stars;
    }

    spawnParticles(x, y, color, count = 16, speed = 160) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * TAU;
        const spd = (0.3 + Math.random() * 0.9) * speed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.45,
          maxLife: 0.75,
          r: 1.5 + Math.random() * 2.8,
          color,
        });
      }
    }

    spawnFloatingText(x, y, text, color = '#ffd166') {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.0,
        maxLife: 1.0,
      });
    }

    clearEffects() {
      this.particles = [];
      this.floatingTexts = [];
    }

    updateEffects(dt) {
      this.bgGearAngle += dt * 0.14;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 32 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    render(state, timeSec) {
      const ctx = this.ctx;
      const size = this.logicalSize;
      ctx.clearRect(0, 0, size, size);

      this.drawSpaceBackground(ctx, timeSec);
      this.drawConduitsAndCapacitor(ctx, state, timeSec);
      this.drawRotorsAndEpicycleArms(ctx, state, timeSec);
      this.drawRetrogradeArms(ctx, state, timeSec);
      this.drawTiltingBeamAndCrystal(ctx, state, timeSec);
      this.drawParticles(ctx);
      this.drawFloatingTexts(ctx);
    }

    drawSpaceBackground(ctx, timeSec) {
      const grad = ctx.createRadialGradient(450, 420, 40, 450, 420, 520);
      grad.addColorStop(0, '#12264a');
      grad.addColorStop(0.55, '#081226');
      grad.addColorStop(1, '#03060f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 900);

      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const a = s.alpha * (0.65 + 0.35 * Math.sin(timeSec * s.speed + s.phase));
        ctx.fillStyle = `rgba(210, 236, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
      }

      // Subtle decorative astrolabe gear behind the orrery
      ctx.save();
      ctx.translate(450, 320);
      ctx.rotate(this.bgGearAngle);
      ctx.strokeStyle = 'rgba(217, 160, 59, 0.1)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 260, 0, TAU);
      ctx.stroke();
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 252, Math.sin(a) * 252);
        ctx.lineTo(Math.cos(a) * 268, Math.sin(a) * 268);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawConduitsAndCapacitor(ctx, state, timeSec) {
      const targetX = 450;
      const targetY = 540;

      state.rotors.forEach((rotor) => {
        ctx.save();
        ctx.strokeStyle = rotor.dcFlowing ? 'rgba(72, 232, 255, 0.7)' : 'rgba(255, 85, 85, 0.55)';
        ctx.lineWidth = rotor.dcFlowing ? 4 : 2.5;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = rotor.dcFlowing ? -timeSec * 65 : timeSec * 25;
        ctx.beginPath();
        ctx.moveTo(rotor.x, rotor.y + rotor.r + 16);
        ctx.quadraticCurveTo(rotor.x, 470, targetX, targetY);
        ctx.stroke();
        ctx.restore();
      });

      // Central DC Capacitor Gauge Ring
      const pct = Math.max(0, Math.min(1, state.dcCharge / state.targetCharge));
      ctx.save();
      ctx.translate(targetX, targetY - 26);

      ctx.fillStyle = '#09142b';
      ctx.strokeStyle = '#d9a03b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, TAU);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#48e8ff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 35, -Math.PI / 2, -Math.PI / 2 + TAU * pct);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(pct * 100)}%`, 0, -4);
      ctx.fillStyle = '#9eb4d4';
      ctx.font = 'bold 9px "Segoe UI", sans-serif';
      ctx.fillText('DC CHARGE', 0, 14);
      ctx.restore();
    }

    drawRotorsAndEpicycleArms(ctx, state, timeSec) {
      const Physics = global.OrreryPhysics;

      state.rotors.forEach((rotor, idx) => {
        const isSelected = idx === state.selectedRotorIndex;
        const info = Physics.getRotorPolarityInfo(rotor);
        const blockingArm = Physics.getBlockingRetrogradeArm(state, idx);
        const needsFlip = !rotor.dcFlowing && !info.inTransition;
        const flipSoon = info.inTransition && rotor.armPolarity !== info.polarity;

        ctx.save();
        ctx.translate(rotor.x, rotor.y);

        // Selection ring
        if (isSelected) {
          ctx.strokeStyle = 'rgba(72, 232, 255, 0.32)';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(0, 0, rotor.r + 22, 0, TAU);
          ctx.stroke();
        }

        // Outer brass housing
        ctx.strokeStyle = '#6f4716';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, rotor.r + 12, 0, TAU);
        ctx.stroke();

        // Spinning Split-Ring Commutator (+ gold/cyan half vs - bronze/red half)
        ctx.save();
        ctx.rotate(rotor.angle);

        // Positive half [-PI/2, +PI/2]
        ctx.fillStyle = 'rgba(72, 224, 255, 0.25)';
        ctx.strokeStyle = '#48e8ff';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, rotor.r - 8, -Math.PI / 2 + 0.14, Math.PI / 2 - 0.14);
        ctx.stroke();

        // Negative half [PI/2, 3PI/2]
        ctx.strokeStyle = '#d99838';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, rotor.r - 8, Math.PI / 2 + 0.14, (Math.PI * 3) / 2 - 0.14);
        ctx.stroke();

        // Inner gear spokes
        ctx.strokeStyle = 'rgba(255, 226, 154, 0.45)';
        ctx.lineWidth = 2;
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * TAU;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * (rotor.r - 16), Math.sin(a) * (rotor.r - 16));
          ctx.stroke();
        }

        // + and - markings on the spinning rotor halves
        ctx.fillStyle = '#7ce8ff';
        ctx.font = 'bold 16px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', rotor.r - 26, 0);

        ctx.fillStyle = '#ffe29a';
        ctx.fillText('−', -(rotor.r - 26), 0);
        ctx.restore();

        // Epicycle-Arm Commutator Brushes on Right (0) and Left (PI)
        const rightSign = rotor.armPolarity === 1 ? '+' : '−';
        const leftSign = rotor.armPolarity === 1 ? '−' : '+';
        const flashBoost = rotor.flipFlash * 6;

        [
          { angle: 0, sign: rightSign, isPos: rotor.armPolarity === 1 },
          { angle: Math.PI, sign: leftSign, isPos: rotor.armPolarity === -1 },
        ].forEach((brush) => {
          const bx = Math.cos(brush.angle) * (rotor.r + 12);
          const by = Math.sin(brush.angle) * (rotor.r + 12);
          ctx.fillStyle = brush.isPos ? '#0d4e73' : '#4a2b09';
          ctx.strokeStyle = rotor.dcFlowing ? '#48e8ff' : '#ff5555';
          ctx.lineWidth = 2.5 + flashBoost * 0.25;
          ctx.beginPath();
          ctx.arc(bx, by, 15 + flashBoost * 0.4, 0, TAU);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 14px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(brush.sign, bx, by);
        });

        // Hub cap & Status prompt
        ctx.fillStyle = '#1b1104';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, TAU);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffe59c';
        ctx.font = 'bold 12px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`R${rotor.id}`, 0, 0);

        // Status banner above rotor
        let statusLabel = 'DC FLOWING';
        let statusColor = '#7df5c3';
        if (blockingArm) {
          statusLabel = 'RETROGRADE PASS!';
          statusColor = '#ff6b6b';
        } else if (needsFlip || flipSoon) {
          statusLabel = Math.floor(timeSec * 8) % 2 === 0 ? 'FLIP NOW!' : 'POLARITY SHIFT';
          statusColor = '#ffd166';
        }

        ctx.fillStyle = statusColor;
        ctx.font = 'bold 12px "Segoe UI", sans-serif';
        ctx.fillText(`${rotor.label} • ${statusLabel}`, 0, -(rotor.r + 36));

        ctx.restore();
      });
    }

    drawRetrogradeArms(ctx, state, timeSec) {
      const Physics = global.OrreryPhysics;

      state.retrogradeArms.forEach((arm) => {
        const rotor = state.rotors[arm.rotorIndex];
        if (!rotor) return;
        const pos = Physics.getRetrogradeArmState(arm, state.rotors);

        // Draw retrograde orbital track & brush danger arcs at 0 and PI
        ctx.save();
        ctx.translate(rotor.x, rotor.y);

        ctx.strokeStyle = 'rgba(255, 85, 85, 0.2)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, arm.orbitRadius, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);

        // Danger arcs over brush contacts
        [0, Math.PI].forEach((centerA) => {
          ctx.strokeStyle = pos.blockingBrush ? 'rgba(255, 72, 72, 0.85)' : 'rgba(255, 120, 80, 0.35)';
          ctx.lineWidth = pos.blockingBrush ? 6 : 3;
          ctx.beginPath();
          ctx.arc(0, 0, arm.orbitRadius, centerA - arm.dangerHalfArc, centerA + arm.dangerHalfArc);
          ctx.stroke();
        });

        // Connecting epicycle strut from hub to retrograde planetary head
        ctx.strokeStyle = '#9c3626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(arm.angle) * 26, Math.sin(arm.angle) * 26);
        ctx.lineTo(Math.cos(arm.angle) * arm.orbitRadius, Math.sin(arm.angle) * arm.orbitRadius);
        ctx.stroke();
        ctx.restore();

        // Retrograde planetary gear head
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(-timeSec * 3.5);

        const teeth = 8;
        ctx.fillStyle = arm.hitFlash > 0.1 ? '#ffffff' : '#ff4646';
        for (let i = 0; i < teeth; i++) {
          const a = (i / teeth) * TAU;
          ctx.save();
          ctx.rotate(a);
          ctx.fillRect(-2.5, arm.armRadius - 3, 5, 6);
          ctx.restore();
        }

        const g = ctx.createRadialGradient(-3, -3, 2, 0, 0, arm.armRadius);
        g.addColorStop(0, '#ffd4d4');
        g.addColorStop(0.55, '#ff3d3d');
        g.addColorStop(1, '#6b0a0a');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, arm.armRadius, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    drawTiltingBeamAndCrystal(ctx, state, timeSec) {
      const { beam, crystal } = state;
      const half = state.beamHalfLen;
      const cz = state.centerZoneHalf;

      // Pedestal stand
      ctx.save();
      ctx.fillStyle = '#3a2308';
      ctx.strokeStyle = '#d9a03b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(beam.x - 36, beam.y + 72);
      ctx.lineTo(beam.x + 36, beam.y + 72);
      ctx.lineTo(beam.x + 12, beam.y + 6);
      ctx.lineTo(beam.x - 12, beam.y + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tilting Beam Group
      ctx.translate(beam.x, beam.y);
      ctx.rotate(beam.angle);

      // Center safe zone highlight
      ctx.fillStyle = crystal.centered ? 'rgba(72, 232, 255, 0.28)' : 'rgba(255, 209, 102, 0.14)';
      ctx.fillRect(-cz, -16, cz * 2, 14);

      ctx.strokeStyle = crystal.centered ? '#48e8ff' : '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-cz, -18);
      ctx.lineTo(-cz, -4);
      ctx.moveTo(cz, -18);
      ctx.lineTo(cz, -4);
      ctx.stroke();

      // Main brass balance beam
      const beamGrad = ctx.createLinearGradient(-half, -10, half, 10);
      beamGrad.addColorStop(0, '#8f5b19');
      beamGrad.addColorStop(0.5, '#f2ca6d');
      beamGrad.addColorStop(1, '#8f5b19');
      ctx.fillStyle = beamGrad;
      ctx.strokeStyle = '#2d1a05';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-half, -8, half * 2, 16, 6);
      ctx.fill();
      ctx.stroke();

      // Warning edge markers
      ctx.fillStyle = '#ff5555';
      ctx.fillRect(-half + 4, -8, 12, 16);
      ctx.fillRect(half - 16, -8, 12, 16);

      // Fragile Crystal Payload
      if (!crystal.shattered) {
        ctx.save();
        ctx.translate(crystal.pos, -crystal.r - 8);
        if (state.invuln > 0 && Math.floor(timeSec * 16) % 2 === 0) {
          ctx.globalAlpha = 0.45;
        }

        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, crystal.r * 2);
        glow.addColorStop(0, crystal.centered ? 'rgba(130, 248, 255, 0.78)' : 'rgba(255, 209, 102, 0.6)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, crystal.r * 2, 0, TAU);
        ctx.fill();

        const cGrad = ctx.createLinearGradient(-crystal.r, -crystal.r, crystal.r, crystal.r);
        cGrad.addColorStop(0, '#ffffff');
        cGrad.addColorStop(0.5, crystal.centered ? '#48e8ff' : '#ffd166');
        cGrad.addColorStop(1, '#1462b8');
        ctx.fillStyle = cGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -crystal.r - 4);
        ctx.lineTo(crystal.r * 0.85, 0);
        ctx.lineTo(0, crystal.r + 2);
        ctx.lineTo(-crystal.r * 0.85, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Fracture cracks if integrity < maxIntegrity
        if (state.integrity < state.maxIntegrity) {
          ctx.strokeStyle = '#ff5555';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-4, -8);
          ctx.lineTo(2, -1);
          ctx.lineTo(-3, 6);
          if (state.integrity === 1) {
            ctx.moveTo(5, -6);
            ctx.lineTo(0, 2);
            ctx.lineTo(6, 9);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Fulcrum pin
      ctx.fillStyle = '#ffe59c';
      ctx.strokeStyle = '#3b2208';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, TAU);
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      // Label under beam
      ctx.fillStyle = crystal.centered ? '#7df5c3' : '#ffd166';
      ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        crystal.centered ? 'CRYSTAL CENTERED • FAST CHARGE' : 'TILT BEAM (A/D) TO CENTER CRYSTAL',
        beam.x,
        beam.y + 92
      );
    }

    drawParticles(ctx) {
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const a = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * a + 0.5, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }

    drawFloatingTexts(ctx) {
      for (let i = 0; i < this.floatingTexts.length; i++) {
        const ft = this.floatingTexts[i];
        const a = Math.max(0, ft.life / ft.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = ft.color;
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }
  }

  global.OrreryRenderer = OrreryRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
