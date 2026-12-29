(() => {
  const sparks = [];
  const flowParticles = [
    { t: 0.0, speed: 0.85 },
    { t: 0.33, speed: 0.85 },
    { t: 0.66, speed: 0.85 },
  ];

  function spawnSparks(x, y, count = 12) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 110;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.28 + Math.random() * 0.25,
        maxLife: 0.53,
        size: 1.5 + Math.random() * 2,
      });
    }
  }

  function update(dt) {
    for (let i = 0; i < flowParticles.length; i += 1) {
      flowParticles[i].t = (flowParticles[i].t + flowParticles[i].speed * dt) % 1;
    }

    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.92;
      s.vy *= 0.92;
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
      }
    }
  }

  function render(ctx, cx, cy, watchRadius, commutatorState) {
    if (!commutatorState) return;
    const ringRadius = watchRadius * 0.56;

    // Glowing blue current pathways & moving particles
    if (commutatorState.circuitActive) {
      commutatorState.nodes.forEach((node) => {
        if (!node.connected) return;
        const nx = cx + Math.cos(node.angle) * ringRadius;
        const ny = cy + Math.sin(node.angle) * ringRadius;

        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // Moving particles along the pathway
        flowParticles.forEach((p) => {
          const px = cx + (nx - cx) * p.t;
          const py = cy + (ny - cy) * p.t;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#e0f2fe';
          ctx.fill();
        });
        ctx.restore();
      });
    } else {
      // Electrical warning effect when circuit is disconnected
      const flicker = 0.25 + 0.25 * Math.sin(commutatorState.pulsePhase * 3);
      ctx.save();
      ctx.strokeStyle = `rgba(245, 158, 11, ${flicker})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Render sparks
    ctx.save();
    for (let i = 0; i < sparks.length; i += 1) {
      const s = sparks[i];
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = `rgba(125, 211, 252, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  window.HorologyEffects = {
    spawnSparks,
    update,
    render,
  };
})();
