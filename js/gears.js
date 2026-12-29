(() => {
  const PALETTES = {
    gold: { highlight: '#e5c158', mid: '#b8923a', shadow: '#4a3210', stroke: '#f3d97d' },
    copper: { highlight: '#e09b6b', mid: '#9b4d26', shadow: '#3d1a0a', stroke: '#f0b68d' },
    steel: { highlight: '#c2cad2', mid: '#6d7782', shadow: '#262b31', stroke: '#dce2e8' },
    bronze: { highlight: '#c98a4b', mid: '#8c5a2b', shadow: '#36200d', stroke: '#dfb07c' },
  };

  const components = [
    { id: 'main-rotor', type: 'rotor', ox: 0, oy: 0, radiusFactor: 0.44, blades: 4, speed: 0.45, direction: 1, angle: 0, palette: 'gold' },
    { id: 'gear-nw', type: 'gear', ox: -0.42, oy: -0.28, radiusFactor: 0.21, teeth: 16, speed: 0.85, direction: -1, angle: 0.2, palette: 'copper' },
    { id: 'gear-ne', type: 'gear', ox: 0.4, oy: -0.26, radiusFactor: 0.17, teeth: 12, speed: 1.15, direction: 1, angle: 0.6, palette: 'steel' },
    { id: 'gear-sw', type: 'gear', ox: -0.36, oy: 0.34, radiusFactor: 0.19, teeth: 14, speed: 0.72, direction: 1, angle: 1.1, palette: 'bronze' },
    { id: 'gear-se', type: 'gear', ox: 0.38, oy: 0.32, radiusFactor: 0.22, teeth: 18, speed: 0.6, direction: -1, angle: 0.4, palette: 'gold' },
  ];

  const level2Components = [
    { id: 'aux-rotor-l2', type: 'rotor', ox: 0, oy: 0.42, radiusFactor: 0.22, blades: 3, speed: 1.05, direction: -1, angle: 0.5, palette: 'copper' },
    { id: 'gear-l2-n', type: 'gear', ox: 0, oy: -0.48, radiusFactor: 0.14, teeth: 10, speed: 1.4, direction: 1, angle: 0.1, palette: 'steel' },
    { id: 'gear-l2-w', type: 'gear', ox: -0.56, oy: 0.04, radiusFactor: 0.13, teeth: 10, speed: 1.5, direction: -1, angle: 0.8, palette: 'gold' },
    { id: 'gear-l2-e', type: 'gear', ox: 0.56, oy: 0.04, radiusFactor: 0.13, teeth: 10, speed: 1.5, direction: 1, angle: 0.3, palette: 'bronze' },
  ];

  function drawGear(ctx, x, y, outerRadius, teeth, rotation, colors) {
    const innerRadius = outerRadius * 0.82;
    const hubRadius = outerRadius * 0.28;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.beginPath();
    for (let i = 0; i < teeth; i += 1) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.48;
      const a3 = a0 + step * 0.72;

      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * innerRadius, Math.sin(a0) * innerRadius);
      } else {
        ctx.lineTo(Math.cos(a0) * innerRadius, Math.sin(a0) * innerRadius);
      }
      ctx.lineTo(Math.cos(a1) * outerRadius, Math.sin(a1) * outerRadius);
      ctx.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
      ctx.lineTo(Math.cos(a3) * innerRadius, Math.sin(a3) * innerRadius);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(-outerRadius * 0.2, -outerRadius * 0.2, hubRadius * 0.3, 0, 0, outerRadius);
    grad.addColorStop(0, colors.highlight);
    grad.addColorStop(0.55, colors.mid);
    grad.addColorStop(1, colors.shadow);

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = colors.mid;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, hubRadius * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    ctx.restore();
  }

  function drawRotor(ctx, x, y, radius, blades, rotation, colors) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Outer rotor ring
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rotor blades
    for (let i = 0; i < blades; i += 1) {
      const a = (i * Math.PI * 2) / blades;
      ctx.save();
      ctx.rotate(a);

      ctx.beginPath();
      ctx.moveTo(radius * 0.16, -4);
      ctx.lineTo(radius * 0.94, -2);
      ctx.lineTo(radius * 0.94, 2);
      ctx.lineTo(radius * 0.16, 4);
      ctx.closePath();
      ctx.fillStyle = colors.mid;
      ctx.fill();
      ctx.strokeStyle = colors.highlight;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();
    }

    // Center electric-blue commutator core
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = colors.shadow;
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  function update(dt) {
    const isLevel2 = window.HorologyState && window.HorologyState.getState().activeLevel === 2;
    const speedMult = isLevel2 ? 1.35 : 1.0;

    for (let i = 0; i < components.length; i += 1) {
      const item = components[i];
      item.angle = (item.angle + item.speed * speedMult * item.direction * dt) % (Math.PI * 2);
    }

    if (isLevel2) {
      for (let i = 0; i < level2Components.length; i += 1) {
        const item = level2Components[i];
        item.angle = (item.angle + item.speed * item.direction * dt) % (Math.PI * 2);
      }
    }
  }

  function renderList(ctx, cx, cy, watchRadius, list) {
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      const x = cx + item.ox * watchRadius;
      const y = cy + item.oy * watchRadius;
      const r = item.radiusFactor * watchRadius;
      const colors = PALETTES[item.palette] || PALETTES.gold;

      if (item.type === 'rotor') {
        drawRotor(ctx, x, y, r, item.blades, item.angle, colors);
      } else {
        drawGear(ctx, x, y, r, item.teeth, item.angle, colors);
      }
    }
  }

  function render(ctx, cx, cy, watchRadius) {
    renderList(ctx, cx, cy, watchRadius, components);
    const isLevel2 = window.HorologyState && window.HorologyState.getState().activeLevel === 2;
    if (isLevel2) {
      renderList(ctx, cx, cy, watchRadius, level2Components);
    }
  }

  window.HorologyGears = {
    update,
    render,
    getComponents: () => components,
  };
})();
