(() => {
  function drawGear(ctx, x, y, outerRadius, teeth, rotation, colors) {
    const innerRadius = outerRadius * 0.82;
    const hubRadius = outerRadius * 0.28;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Gear teeth silhouette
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

    const grad = ctx.createRadialGradient(
      -outerRadius * 0.25,
      -outerRadius * 0.25,
      hubRadius * 0.4,
      0,
      0,
      outerRadius
    );
    grad.addColorStop(0, colors.highlight);
    grad.addColorStop(0.55, colors.mid);
    grad.addColorStop(1, colors.shadow);

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Spokes cutout look
    ctx.strokeStyle = colors.shadow;
    ctx.lineWidth = Math.max(2, outerRadius * 0.08);
    for (let s = 0; s < 5; s += 1) {
      const sa = (s * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * hubRadius, Math.sin(sa) * hubRadius);
      ctx.lineTo(Math.cos(sa) * (innerRadius * 0.78), Math.sin(sa) * (innerRadius * 0.78));
      ctx.stroke();
    }

    // Center hub & ruby/electric-blue jewel bearing
    ctx.beginPath();
    ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = colors.mid;
    ctx.fill();
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, hubRadius * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    ctx.restore();
  }

  function drawCopperBridge(ctx, cx, cy, watchRadius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Curved copper movement plate
    ctx.beginPath();
    ctx.arc(0, 0, watchRadius * 0.72, Math.PI * 0.12, Math.PI * 0.88);
    ctx.arc(0, 0, watchRadius * 0.42, Math.PI * 0.88, Math.PI * 0.12, true);
    ctx.closePath();

    const copperGrad = ctx.createLinearGradient(-watchRadius * 0.6, 0, watchRadius * 0.6, 0);
    copperGrad.addColorStop(0, '#5a2d18');
    copperGrad.addColorStop(0.5, '#b86b3d');
    copperGrad.addColorStop(1, '#5a2d18');

    ctx.fillStyle = copperGrad;
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#d48a57';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Copper rivets
    const rivetAngles = [Math.PI * 0.2, Math.PI * 0.5, Math.PI * 0.8];
    rivetAngles.forEach((angle) => {
      const rx = Math.cos(angle) * watchRadius * 0.57;
      const ry = Math.sin(angle) * watchRadius * 0.57;
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#e09b6b';
      ctx.fill();
      ctx.strokeStyle = '#3a1d0f';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawPocketWatchCase(ctx, cx, cy, watchRadius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Winding crown & bow at 12 o'clock
    ctx.fillStyle = '#8c5a2b';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-watchRadius * 0.09, -watchRadius * 1.14, watchRadius * 0.18, watchRadius * 0.12, 4);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -watchRadius * 1.18, watchRadius * 0.14, Math.PI, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#b8923a';
    ctx.stroke();

    // Outer antique gold / bronze bezel
    const bezelGrad = ctx.createRadialGradient(
      -watchRadius * 0.25,
      -watchRadius * 0.25,
      watchRadius * 0.7,
      0,
      0,
      watchRadius * 1.04
    );
    bezelGrad.addColorStop(0, '#e5c158');
    bezelGrad.addColorStop(0.7, '#8c5a2b');
    bezelGrad.addColorStop(1, '#3b2410');

    ctx.beginPath();
    ctx.arc(0, 0, watchRadius * 1.02, 0, Math.PI * 2);
    ctx.fillStyle = bezelGrad;
    ctx.fill();

    // Inner movement well
    const wellGrad = ctx.createRadialGradient(0, 0, watchRadius * 0.1, 0, 0, watchRadius * 0.92);
    wellGrad.addColorStop(0, '#1c140e');
    wellGrad.addColorStop(0.75, '#120d09');
    wellGrad.addColorStop(1, '#080605');

    ctx.beginPath();
    ctx.arc(0, 0, watchRadius * 0.92, 0, Math.PI * 2);
    ctx.fillStyle = wellGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Minute/tick chapter ring
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    for (let i = 0; i < 60; i += 1) {
      const angle = (i * Math.PI * 2) / 60;
      const isMajor = i % 5 === 0;
      const r1 = watchRadius * (isMajor ? 0.84 : 0.87);
      const r2 = watchRadius * 0.91;
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
      ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function render(ctx, width, height, timeSec) {
    const cx = width / 2;
    const cy = height / 2;
    const watchRadius = Math.min(width, height) * 0.38;

    drawPocketWatchCase(ctx, cx, cy, watchRadius);

    // Background metallic & copper gear train
    drawGear(ctx, cx - watchRadius * 0.36, cy - watchRadius * 0.24, watchRadius * 0.24, 16, timeSec * 0.35, {
      highlight: '#d4af37',
      mid: '#8c5a2b',
      shadow: '#3e2510',
      stroke: '#e5c158',
    });

    drawGear(ctx, cx + watchRadius * 0.34, cy - watchRadius * 0.2, watchRadius * 0.2, 14, -timeSec * 0.42, {
      highlight: '#d98a5b',
      mid: '#9b4d26',
      shadow: '#421d0c',
      stroke: '#e6a57e',
    });

    drawGear(ctx, cx, cy + watchRadius * 0.3, watchRadius * 0.26, 18, timeSec * 0.25, {
      highlight: '#b0b8c1',
      mid: '#646d75',
      shadow: '#272b30',
      stroke: '#cfd6de',
    });

    drawCopperBridge(ctx, cx, cy, watchRadius);
  }

  window.HorologyEnvironment = {
    render,
  };
})();
