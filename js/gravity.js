(() => {
  const VECTORS = {
    DOWN: { x: 0, y: 1, angle: 0 },
    LEFT: { x: -1, y: 0, angle: Math.PI * 0.5 },
    UP: { x: 0, y: -1, angle: Math.PI },
    RIGHT: { x: 1, y: 0, angle: Math.PI * 1.5 },
  };

  const gravity = {
    direction: 'DOWN',
    visualAngle: 0,
    targetAngle: 0,
  };

  function setDirection(dir) {
    if (!VECTORS[dir]) return;
    gravity.direction = dir;
    gravity.targetAngle = VECTORS[dir].angle;
  }

  function getVector() {
    return VECTORS[gravity.direction] || VECTORS.DOWN;
  }

  function update(dt) {
    // Shortest-path angular interpolation for smooth 90-degree clockwise rotation
    let diff = gravity.targetAngle - gravity.visualAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    gravity.visualAngle += diff * Math.min(1, dt * 8);
  }

  function render(ctx, cx, cy, watchRadius) {
    // Draw a gravity-sensitive brass plumb-bob indicator on the outer dial
    const orbitR = watchRadius * 0.78;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(gravity.visualAngle);

    // Plumb-bob pointer at the bottom (0 rad = DOWN)
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, orbitR * 0.45);
    ctx.lineTo(0, orbitR);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, orbitR, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#d4af37';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  window.HorologyGravity = {
    setDirection,
    getVector,
    update,
    render,
  };
})();
