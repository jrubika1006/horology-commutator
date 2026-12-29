(() => {
  const COMMUTATOR_STATES = Object.freeze({
    DISCONNECTED: 'DISCONNECTED',
    NODE_A: 'NODE_A',
    NODE_B: 'NODE_B',
    SYNCHRONIZED: 'SYNCHRONIZED',
  });

  const commutator = {
    state: COMMUTATOR_STATES.NODE_A,
    palletAngle: -0.26,
    targetAngle: -0.26,
    pulsePhase: 0,
    circuitActive: true,
    nodes: [
      { id: 'A', label: 'N-A', angle: -Math.PI * 0.72, connected: true },
      { id: 'B', label: 'N-B', angle: -Math.PI * 0.28, connected: false },
    ],
  };

  function setConnectionState(nextState) {
    if (!Object.values(COMMUTATOR_STATES).includes(nextState)) return;
    commutator.state = nextState;

    if (nextState === COMMUTATOR_STATES.NODE_A) {
      commutator.nodes[0].connected = true;
      commutator.nodes[1].connected = false;
      commutator.targetAngle = -0.26;
    } else if (nextState === COMMUTATOR_STATES.NODE_B) {
      commutator.nodes[0].connected = false;
      commutator.nodes[1].connected = true;
      commutator.targetAngle = 0.26;
    } else if (nextState === COMMUTATOR_STATES.SYNCHRONIZED) {
      commutator.nodes[0].connected = true;
      commutator.nodes[1].connected = true;
      commutator.targetAngle = 0;
    } else {
      commutator.nodes[0].connected = false;
      commutator.nodes[1].connected = false;
      commutator.targetAngle = 0;
    }
  }

  function update(dt) {
    commutator.pulsePhase += dt * 4;
    commutator.palletAngle += (commutator.targetAngle - commutator.palletAngle) * Math.min(1, dt * 10);

    const hasConnectedNode = commutator.nodes.some((n) => n.connected);
    const isAligned = Math.abs(commutator.palletAngle - commutator.targetAngle) < 0.08;
    commutator.circuitActive = hasConnectedNode && isAligned;
  }

  function drawContactNode(ctx, x, y, node, pulse) {
    ctx.save();
    ctx.translate(x, y);

    // Outer insulating collar
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#1a120d';
    ctx.fill();
    ctx.strokeStyle = node.connected ? '#38bdf8' : '#8c5a2b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Electric-blue glow when connected
    if (node.connected) {
      ctx.beginPath();
      ctx.arc(0, 0, 18 + Math.sin(pulse) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Copper terminal core
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = node.connected ? '#38bdf8' : '#b86b3d';
    ctx.fill();

    ctx.restore();
  }

  function drawBrushContact(ctx, x, y, angle, active) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Spring-loaded copper brush arm
    ctx.strokeStyle = active ? '#e5c158' : '#8c5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -4);
    ctx.stroke();

    // Carbon/copper brush tip
    ctx.fillStyle = active ? '#38bdf8' : '#6e4726';
    ctx.fillRect(-5, -5, 10, 8);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -5, 10, 8);

    ctx.restore();
  }

  function drawEscapementPallet(ctx, cx, cy, watchRadius) {
    const pivotY = cy - watchRadius * 0.18;
    const armLen = watchRadius * 0.32;

    ctx.save();
    ctx.translate(cx, pivotY);
    ctx.rotate(commutator.palletAngle);

    // Pallet fork / anchor arms
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-armLen * 0.65, -armLen * 0.45);
    ctx.lineTo(0, 0);
    ctx.lineTo(armLen * 0.65, -armLen * 0.45);
    ctx.stroke();

    // Pallet jewel tips
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-armLen * 0.65, -armLen * 0.45, 4.5, 0, Math.PI * 2);
    ctx.arc(armLen * 0.65, -armLen * 0.45, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Pivot hub
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#8c5a2b';
    ctx.fill();
    ctx.strokeStyle = '#e5c158';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  function render(ctx, cx, cy, watchRadius) {
    const isLevel2 = window.HorologyState && window.HorologyState.getState().activeLevel === 2;
    commutator.nodes[0].angle = isLevel2 ? -Math.PI * 0.82 : -Math.PI * 0.72;
    commutator.nodes[1].angle = isLevel2 ? -Math.PI * 0.18 : -Math.PI * 0.28;

    const ringRadius = watchRadius * 0.56;

    // Draw escapement-pallet mechanism
    drawEscapementPallet(ctx, cx, cy, watchRadius);

    // Draw the two electrical contact nodes & visible brush contacts
    commutator.nodes.forEach((node) => {
      const nx = cx + Math.cos(node.angle) * ringRadius;
      const ny = cy + Math.sin(node.angle) * ringRadius;

      if (node.connected) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.restore();
      }

      drawContactNode(ctx, nx, ny, node, commutator.pulsePhase);
      drawBrushContact(ctx, nx, ny, node.angle + Math.PI / 2, node.connected && commutator.circuitActive);
    });

    // DC Connection Status Indicator (ACTIVE / DISCONNECTED)
    const badgeY = cy + watchRadius * 0.72;
    const isActive = commutator.circuitActive;
    const label = isActive ? 'ACTIVE' : 'DISCONNECTED';

    ctx.save();
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const pillW = 128;
    const pillH = 26;
    ctx.fillStyle = isActive ? 'rgba(12, 32, 46, 0.9)' : 'rgba(32, 18, 12, 0.9)';
    ctx.strokeStyle = isActive ? '#38bdf8' : '#8c5a2b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - pillW / 2, badgeY - pillH / 2, pillW, pillH, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActive ? '#38bdf8' : '#b7a48a';
    ctx.fillText(label, cx, badgeY);
    ctx.restore();
  }

  function flipBrush() {
    const next =
      commutator.state === COMMUTATOR_STATES.NODE_A
        ? COMMUTATOR_STATES.NODE_B
        : COMMUTATOR_STATES.NODE_A;
    setConnectionState(next);
    return next;
  }

  function reset() {
    setConnectionState(COMMUTATOR_STATES.NODE_A);
    commutator.palletAngle = -0.26;
    commutator.targetAngle = -0.26;
    commutator.pulsePhase = 0;
    commutator.circuitActive = true;
  }

  window.HorologyCommutator = {
    COMMUTATOR_STATES,
    setConnectionState,
    flipBrush,
    reset,
    isCircuitActive: () => commutator.circuitActive,
    update,
    render,
    getState: () => commutator,
  };
})();
