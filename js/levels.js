(() => {
  const LEVEL_CONFIGS = {
    1: {
      id: 1,
      name: 'Introductory Pocketwatch',
      targetSurvivalSec: 60,
      hasSlippingCoils: false,
      rotorCount: 1,
    },
    2: {
      id: 2,
      name: 'Dual-Train Commutator',
      targetSurvivalSec: 60,
      hasSlippingCoils: true,
      rotorCount: 2,
    },
  };

  const levelRuntime = {
    activeLevel: 1,
    survivalTime: 0,
    disconnectTimer: 0,
    maxDisconnectSec: 3.0,
  };

  function reset(levelNumber) {
    levelRuntime.activeLevel = levelNumber === 2 ? 2 : 1;
    levelRuntime.survivalTime = 0;
    levelRuntime.disconnectTimer = 0;
  }

  function getConfig() {
    return LEVEL_CONFIGS[levelRuntime.activeLevel] || LEVEL_CONFIGS[1];
  }

  function update(dt) {
    if (!window.HorologyState || !window.HorologyCommutator) return;
    const state = window.HorologyState.getState();
    if (!window.HorologyState.isPlayingState(state.current)) return;

    const config = getConfig();

    // Level 2: Check collision between dangerous coils and active brush contact
    if (state.activeLevel === 2 && window.HorologyCoils && window.HorologyEngine) {
      const { width, height } = window.HorologyEngine.getDimensions();
      const cx = width / 2;
      const cy = height / 2;
      const watchRadius = Math.min(width, height) * 0.38;
      const ringRadius = watchRadius * 0.56;
      const commState = window.HorologyCommutator.getState();
      const coilPositions = window.HorologyCoils.getCoilPositions(cx, cy, watchRadius);

      for (let n = 0; n < commState.nodes.length; n += 1) {
        const node = commState.nodes[n];
        if (!node.connected) continue;
        const bx = cx + Math.cos(node.angle) * ringRadius;
        const by = cy + Math.sin(node.angle) * ringRadius;

        for (let c = 0; c < coilPositions.length; c += 1) {
          const coil = coilPositions[c];
          if (Math.hypot(bx - coil.x, by - coil.y) < coil.radius + 10) {
            window.HorologyEffects?.spawnSparks(bx, by, 26);
            window.HorologyEngine.triggerShake(0.45, 10);
            window.HorologyState.setState(window.HorologyState.GAME_STATES.GAME_OVER);
            return;
          }
        }
      }
    }

    const isFlowing = window.HorologyCommutator.isCircuitActive();

    if (isFlowing) {
      levelRuntime.disconnectTimer = 0;
      levelRuntime.survivalTime = Math.min(config.targetSurvivalSec, levelRuntime.survivalTime + dt);
      state.score += 15 * dt;
    } else {
      levelRuntime.disconnectTimer += dt;
      if (levelRuntime.disconnectTimer > levelRuntime.maxDisconnectSec) {
        window.HorologyState.setState(window.HorologyState.GAME_STATES.GAME_OVER);
        return;
      }
    }

    state.timeRemaining = Math.max(0, config.targetSurvivalSec - levelRuntime.survivalTime);
    state.sync = (levelRuntime.survivalTime / config.targetSurvivalSec) * 100;

    const hudTimer = document.getElementById('hud-timer');
    const hudScore = document.getElementById('hud-score');
    const hudSync = document.getElementById('hud-sync');
    if (hudTimer) hudTimer.textContent = `${Math.ceil(state.timeRemaining)}s`;
    if (hudScore) hudScore.textContent = String(Math.floor(state.score));
    if (hudSync) hudSync.textContent = `${Math.round(state.sync)}%`;

    if (levelRuntime.survivalTime >= config.targetSurvivalSec) {
      window.HorologyState.completeCurrentLevel();
    }
  }

  function render(ctx, cx, cy, watchRadius) {
    if (!window.HorologyState) return;
    const state = window.HorologyState.getState();
    if (!window.HorologyState.isPlayingState(state.current)) return;

    const config = getConfig();
    const progress = Math.min(1, levelRuntime.survivalTime / config.targetSurvivalSec);

    // 60-second survival progress arc around the watch dial
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, watchRadius * 0.96, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ctx.stroke();

    if (levelRuntime.disconnectTimer > 0) {
      ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#f59e0b';
      ctx.textAlign = 'center';
      ctx.fillText(
        `POWER LOSS: ${(levelRuntime.maxDisconnectSec - levelRuntime.disconnectTimer).toFixed(1)}s`,
        0,
        watchRadius * 0.85
      );
    }
    ctx.restore();
  }

  window.HorologyLevels = {
    LEVEL_CONFIGS,
    reset,
    getConfig,
    update,
    render,
    getRuntime: () => levelRuntime,
  };
})();
