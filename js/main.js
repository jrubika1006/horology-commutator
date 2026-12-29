(() => {
  const canvas = document.getElementById('horology-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const engine = {
    width: 0,
    height: 0,
    dpr: 1,
    lastTime: 0,
    elapsed: 0,
    rafId: null,
  };

  function resizeCanvas() {
    engine.dpr = Math.min(window.devicePixelRatio || 1, 2);
    engine.width = window.innerWidth;
    engine.height = window.innerHeight;

    canvas.width = Math.floor(engine.width * engine.dpr);
    canvas.height = Math.floor(engine.height * engine.dpr);
    ctx.setTransform(engine.dpr, 0, 0, engine.dpr, 0, 0);
  }

  function renderBackground(timeSec) {
    const { width, height } = engine;
    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.hypot(cx, cy);

    // Deep dark-brown to black radial backdrop
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, maxRadius);
    bgGrad.addColorStop(0, '#1f150f');
    bgGrad.addColorStop(0.6, '#110c09');
    bgGrad.addColorStop(1, '#070504');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle concentric horological dial rings
    const baseRadius = Math.min(width, height) * 0.32;
    ctx.save();
    ctx.translate(cx, cy);

    ctx.strokeStyle = 'rgba(140, 90, 43, 0.22)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * (i * 0.45), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Slow rotating antique-gold reference ring
    ctx.rotate(timeSec * 0.08);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Faint electric-blue inner commutator pulse
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.18 + 0.08 * Math.sin(timeSec * 2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 0.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function update(dt) {
    engine.elapsed += dt;
  }

  function render() {
    renderBackground(engine.elapsed);
  }

  function frame(timestamp) {
    if (!engine.lastTime) {
      engine.lastTime = timestamp;
    }
    const rawDt = (timestamp - engine.lastTime) / 1000;
    const dt = Math.min(rawDt, 0.05);
    engine.lastTime = timestamp;

    update(dt);
    render();

    engine.rafId = requestAnimationFrame(frame);
  }

  function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    engine.rafId = requestAnimationFrame(frame);
  }

  init();
})();
