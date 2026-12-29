(() => {
  const INITIAL_COILS = [
    { id: 'coil-1', orbitR: 0.56, angle: 0.4, speed: 0.75, direction: 1, radius: 16, phase: 0 },
    { id: 'coil-2', orbitR: 0.42, angle: Math.PI + 0.8, speed: -0.95, direction: -1, radius: 14, phase: 1.5 },
  ];

  const coils = INITIAL_COILS.map((c) => ({ ...c }));

  function reset() {
    for (let i = 0; i < INITIAL_COILS.length; i += 1) {
      Object.assign(coils[i], INITIAL_COILS[i]);
    }
  }

  function isLevel2Active() {
    if (!window.HorologyState) return false;
    const state = window.HorologyState.getState();
    return state.activeLevel === 2 && window.HorologyState.isPlayingState(state.current);
  }

  function update(dt) {
    if (!isLevel2Active()) return;
    for (let i = 0; i < coils.length; i += 1) {
      const c = coils[i];
      c.angle = (c.angle + c.speed * dt) % (Math.PI * 2);
      c.phase += dt * 6;
    }
  }

  function getCoilPositions(cx, cy, watchRadius) {
    return coils.map((c) => ({
      id: c.id,
      x: cx + Math.cos(c.angle) * watchRadius * c.orbitR,
      y: cy + Math.sin(c.angle) * watchRadius * c.orbitR,
      radius: c.radius,
    }));
  }

  function drawSpiralCoil(ctx, x, y, radius, phase) {
    ctx.save();
    ctx.translate(x, y);

    // Pulsing danger indicator halo
    const pulse = 0.45 + 0.35 * Math.sin(phase);
    ctx.beginPath();
    ctx.arc(0, 0, radius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner dark housing
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(26, 12, 10, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Spiral mainspring coil
    ctx.beginPath();
    const turns = 2.5;
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const a = t * Math.PI * 2 * turns + phase * 0.25;
      const r = t * (radius * 0.78);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#e09b6b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  function render(ctx, cx, cy, watchRadius) {
    if (!isLevel2Active()) return;

    // Draw predefined orbital paths
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    coils.forEach((c) => {
      ctx.beginPath();
      ctx.arc(cx, cy, watchRadius * c.orbitR, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    const positions = getCoilPositions(cx, cy, watchRadius);
    for (let i = 0; i < positions.length; i += 1) {
      drawSpiralCoil(ctx, positions[i].x, positions[i].y, positions[i].radius, coils[i].phase);
    }
  }

  window.HorologyCoils = {
    reset,
    update,
    render,
    getCoilPositions,
  };
})();
