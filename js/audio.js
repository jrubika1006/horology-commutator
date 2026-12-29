(() => {
  let audioCtx = null;
  let musicOsc = null;
  let musicGain = null;
  let enabled = true;

  function ensureContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSwitch() {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function playGearTick() {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  function playFailure() {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.45);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  function startMusic() {
    if (!enabled || musicOsc) return;
    const ctx = ensureContext();
    if (!ctx) return;

    musicOsc = ctx.createOscillator();
    musicGain = ctx.createGain();
    musicOsc.type = 'sine';
    musicOsc.frequency.setValueAtTime(65.4, ctx.currentTime); // Low C2 clockwork drone
    musicGain.gain.setValueAtTime(0.025, ctx.currentTime);

    musicOsc.connect(musicGain);
    musicGain.connect(ctx.destination);
    musicOsc.start();
  }

  function stopMusic() {
    if (musicOsc) {
      try {
        musicOsc.stop();
        musicOsc.disconnect();
      } catch (_) {}
      musicOsc = null;
      musicGain = null;
    }
  }

  function toggle() {
    enabled = !enabled;
    if (!enabled) {
      stopMusic();
    } else {
      startMusic();
    }
    return enabled;
  }

  window.HorologyAudio = {
    playSwitch,
    playGearTick,
    playFailure,
    startMusic,
    stopMusic,
    toggle,
    isEnabled: () => enabled,
  };
})();
