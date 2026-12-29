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
    shakeTime: 0,
    shakeIntensity: 0,
  };

  function triggerShake(duration = 0.4, intensity = 8) {
    engine.shakeTime = Math.max(engine.shakeTime, duration);
    engine.shakeIntensity = Math.max(engine.shakeIntensity, intensity);
  }

  window.HorologyEngine = {
    triggerShake,
    getDimensions: () => ({ width: engine.width, height: engine.height }),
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
    if (engine.shakeTime > 0) {
      engine.shakeTime = Math.max(0, engine.shakeTime - dt);
    }

    const currentState = window.HorologyState?.getState().current;
    if (currentState === window.HorologyState?.GAME_STATES.PAUSED) {
      return;
    }

    if (window.HorologyGears) {
      window.HorologyGears.update(dt);
    }
    if (window.HorologyCommutator) {
      window.HorologyCommutator.update(dt);
      const hudConn = document.getElementById('hud-connection');
      if (hudConn) {
        hudConn.textContent = window.HorologyCommutator.isCircuitActive() ? 'ACTIVE' : 'DISCONNECTED';
      }
    }
    if (window.HorologyEffects) {
      window.HorologyEffects.update(dt);
    }
    if (window.HorologyGravity) {
      window.HorologyGravity.update(dt);
    }
    if (window.HorologyCoils) {
      window.HorologyCoils.update(dt);
    }
    if (window.HorologyLevels) {
      window.HorologyLevels.update(dt);
    }
  }

  function render() {
    ctx.save();
    if (engine.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * 2 * engine.shakeIntensity;
      const sy = (Math.random() - 0.5) * 2 * engine.shakeIntensity;
      ctx.translate(sx, sy);
    }

    renderBackground(engine.elapsed);
    if (window.HorologyEnvironment) {
      window.HorologyEnvironment.render(ctx, engine.width, engine.height, engine.elapsed);
    }
    const cx = engine.width / 2;
    const cy = engine.height / 2;
    const watchRadius = Math.min(engine.width, engine.height) * 0.38;
    if (window.HorologyGears) {
      window.HorologyGears.render(ctx, cx, cy, watchRadius);
    }
    if (window.HorologyCommutator) {
      window.HorologyCommutator.render(ctx, cx, cy, watchRadius);
    }
    if (window.HorologyEffects && window.HorologyCommutator) {
      window.HorologyEffects.render(ctx, cx, cy, watchRadius, window.HorologyCommutator.getState());
    }
    if (window.HorologyGravity) {
      window.HorologyGravity.render(ctx, cx, cy, watchRadius);
    }
    if (window.HorologyCoils) {
      window.HorologyCoils.render(ctx, cx, cy, watchRadius);
    }
    if (window.HorologyLevels) {
      window.HorologyLevels.render(ctx, cx, cy, watchRadius);
    }

    ctx.restore();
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

  function syncUIWithState(currentState, _prevState, stateSnapshot) {
    const screens = {
      menu: document.getElementById('main-menu'),
      instructions: document.getElementById('instructions-screen'),
      levelSelect: document.getElementById('level-select-screen'),
      credits: document.getElementById('credits-screen'),
      pause: document.getElementById('pause-screen'),
      levelComplete: document.getElementById('level-complete-screen'),
      gameOver: document.getElementById('game-over-screen'),
      victory: document.getElementById('victory-screen'),
      hud: document.getElementById('gameplay-hud'),
    };

    const { GAME_STATES, isPlayingState } = window.HorologyState;

    if (screens.menu) screens.menu.hidden = currentState !== GAME_STATES.MENU;
    if (screens.instructions) screens.instructions.hidden = currentState !== GAME_STATES.INSTRUCTIONS;
    if (screens.levelSelect) screens.levelSelect.hidden = currentState !== GAME_STATES.LEVEL_SELECT;
    if (screens.credits) screens.credits.hidden = currentState !== GAME_STATES.CREDITS;
    if (screens.pause) screens.pause.hidden = currentState !== GAME_STATES.PAUSED;
    if (screens.levelComplete) screens.levelComplete.hidden = currentState !== GAME_STATES.LEVEL_COMPLETE;
    if (screens.gameOver) screens.gameOver.hidden = currentState !== GAME_STATES.GAME_OVER;
    if (screens.victory) screens.victory.hidden = currentState !== GAME_STATES.VICTORY;
    if (screens.hud) screens.hud.hidden = !isPlayingState(currentState);

    const completeScore = document.getElementById('complete-score');
    const gameoverScore = document.getElementById('gameover-score');
    const victoryScore = document.getElementById('victory-score');
    const formattedScore = String(Math.floor(stateSnapshot.score || 0));
    if (completeScore) completeScore.textContent = formattedScore;
    if (gameoverScore) gameoverScore.textContent = formattedScore;
    if (victoryScore) victoryScore.textContent = formattedScore;

    const lvl2Btn = document.getElementById('btn-select-level-2');
    if (lvl2Btn) {
      const unlocked = stateSnapshot.maxUnlockedLevel >= 2;
      lvl2Btn.disabled = !unlocked;
      lvl2Btn.textContent = unlocked ? 'Start Level 2' : 'Locked (Complete Level 1)';
    }

    const hudLevel = document.getElementById('hud-level');
    const hudMoves = document.getElementById('hud-moves');
    const hudGravityDir = document.getElementById('hud-gravity-dir');
    const hudGravityActions = document.getElementById('hud-gravity-actions');
    const hudTension = document.getElementById('hud-tension');
    const hudTimer = document.getElementById('hud-timer');
    const hudScore = document.getElementById('hud-score');
    const hudSync = document.getElementById('hud-sync');
    const hudMainspring = document.getElementById('hud-mainspring-warning');

    if (hudLevel) hudLevel.textContent = String(stateSnapshot.activeLevel);
    if (hudMoves) hudMoves.textContent = String(stateSnapshot.moves);
    if (hudGravityDir) hudGravityDir.textContent = window.HorologyState.getGravityDirection();
    if (hudGravityActions) hudGravityActions.textContent = String(stateSnapshot.actionsRemaining);
    if (hudTension) hudTension.textContent = `${Math.round(stateSnapshot.tension)}%`;
    if (hudTimer) hudTimer.textContent = `${Math.ceil(stateSnapshot.timeRemaining)}s`;
    if (hudScore) hudScore.textContent = String(Math.floor(stateSnapshot.score || 0));
    if (hudSync) hudSync.textContent = `${Math.round(stateSnapshot.sync)}%`;
    if (hudMainspring) hudMainspring.hidden = stateSnapshot.activeLevel !== 2;

    if (window.HorologyGravity) {
      window.HorologyGravity.setDirection(window.HorologyState.getGravityDirection());
    }
    if (window.HorologyLevels && isPlayingState(currentState) && _prevState !== GAME_STATES.PAUSED) {
      window.HorologyLevels.reset(stateSnapshot.activeLevel);
      window.HorologyCommutator?.reset();
      window.HorologyCoils?.reset();
      window.HorologyAudio?.startMusic();
    }
    if (currentState === GAME_STATES.GAME_OVER) {
      window.HorologyAudio?.playFailure();
    }
    if (currentState === GAME_STATES.MENU) {
      window.HorologyAudio?.stopMusic();
    }
  }

  function bindUIEvents() {
    const { GAME_STATES, setState, startLevel, pauseGame, resumeGame, getState } = window.HorologyState;

    document.getElementById('btn-play')?.addEventListener('click', () => startLevel(1));
    document.getElementById('btn-levels')?.addEventListener('click', () => setState(GAME_STATES.LEVEL_SELECT));
    document.getElementById('btn-instructions')?.addEventListener('click', () => setState(GAME_STATES.INSTRUCTIONS));
    document.getElementById('btn-instructions-back')?.addEventListener('click', () => setState(GAME_STATES.MENU));
    document.getElementById('btn-levels-back')?.addEventListener('click', () => setState(GAME_STATES.MENU));
    document.getElementById('btn-credits')?.addEventListener('click', () => setState(GAME_STATES.CREDITS));
    document.getElementById('btn-credits-back')?.addEventListener('click', () => setState(GAME_STATES.MENU));
    document.getElementById('btn-menu-sound')?.addEventListener('click', () => {
      if (!window.HorologyAudio) return;
      const isOn = window.HorologyAudio.toggle();
      const label = isOn ? 'Sound: ON' : 'Sound: OFF';
      const menuBtn = document.getElementById('btn-menu-sound');
      const hudBtn = document.getElementById('btn-sound-toggle');
      if (menuBtn) menuBtn.textContent = label;
      if (hudBtn) hudBtn.textContent = label;
    });
    document.getElementById('btn-pause')?.addEventListener('click', () => pauseGame());
    document.getElementById('btn-resume')?.addEventListener('click', () => resumeGame());
    document.getElementById('btn-pause-restart')?.addEventListener('click', () => startLevel(getState().activeLevel));
    document.getElementById('btn-pause-menu')?.addEventListener('click', () => setState(GAME_STATES.MENU));

    document.getElementById('btn-next-level')?.addEventListener('click', () => startLevel(2));
    document.getElementById('btn-complete-replay')?.addEventListener('click', () => startLevel(1));
    document.getElementById('btn-complete-menu')?.addEventListener('click', () => setState(GAME_STATES.MENU));

    document.getElementById('btn-gameover-retry')?.addEventListener('click', () => startLevel(getState().activeLevel));
    document.getElementById('btn-gameover-menu')?.addEventListener('click', () => setState(GAME_STATES.MENU));

    document.getElementById('btn-victory-replay')?.addEventListener('click', () => startLevel(1));
    document.getElementById('btn-victory-menu')?.addEventListener('click', () => setState(GAME_STATES.MENU));
    document.getElementById('btn-reset-level')?.addEventListener('click', () => {
      startLevel(getState().activeLevel);
    });
    document.getElementById('btn-sound-toggle')?.addEventListener('click', () => {
      if (!window.HorologyAudio) return;
      const isOn = window.HorologyAudio.toggle();
      const label = isOn ? 'Sound: ON' : 'Sound: OFF';
      const btn = document.getElementById('btn-sound-toggle');
      const menuBtn = document.getElementById('btn-menu-sound');
      if (btn) btn.textContent = label;
      if (menuBtn) menuBtn.textContent = label;
    });

    document.querySelectorAll('.btn-select-level').forEach((btn) => {
      btn.addEventListener('click', () => {
        const level = Number(btn.getAttribute('data-level')) || 1;
        startLevel(level);
      });
    });
  }

  function handleBrushFlip() {
    if (!window.HorologyState || !window.HorologyCommutator) return;
    const state = window.HorologyState.getState();
    if (!window.HorologyState.isPlayingState(state.current)) return;

    window.HorologyCommutator.flipBrush();
    window.HorologyAudio?.playSwitch();
    state.moves += 1;
    state.actionsRemaining -= 1;

    if (state.actionsRemaining <= 0) {
      const nextDir = window.HorologyState.rotateGravityClockwise();
      if (window.HorologyGravity) {
        window.HorologyGravity.setDirection(nextDir);
      }
      const hudGravityDir = document.getElementById('hud-gravity-dir');
      if (hudGravityDir) hudGravityDir.textContent = nextDir;
    }

    if (window.HorologyEffects) {
      const cx = engine.width / 2;
      const cy = engine.height / 2;
      window.HorologyEffects.spawnSparks(cx, cy, 14);
    }

    const hudMoves = document.getElementById('hud-moves');
    const hudGravityActions = document.getElementById('hud-gravity-actions');
    if (hudMoves) hudMoves.textContent = String(state.moves);
    if (hudGravityActions) hudGravityActions.textContent = String(state.actionsRemaining);
  }

  function bindInputControls() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        const current = window.HorologyState?.getState().current;
        if (window.HorologyState?.isPlayingState(current)) {
          window.HorologyState.pauseGame();
        } else if (current === window.HorologyState?.GAME_STATES.PAUSED) {
          window.HorologyState.resumeGame();
        }
        return;
      }
      if (e.code !== 'Space' || e.repeat) return;
      if (!window.HorologyState?.isPlayingState(window.HorologyState.getState().current)) return;
      e.preventDefault();
      handleBrushFlip();
    });

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      handleBrushFlip();
    });
  }

  function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    if (window.HorologyState) {
      window.HorologyState.subscribe(syncUIWithState);
      bindUIEvents();
      const snapshot = window.HorologyState.getState();
      syncUIWithState(snapshot.current, null, snapshot);
    }

    bindInputControls();
    engine.rafId = requestAnimationFrame(frame);
  }

  init();
})();
