(() => {
  const GAME_STATES = Object.freeze({
    MENU: 'MENU',
    INSTRUCTIONS: 'INSTRUCTIONS',
    LEVEL_SELECT: 'LEVEL_SELECT',
    CREDITS: 'CREDITS',
    LEVEL_1: 'LEVEL_1',
    LEVEL_2: 'LEVEL_2',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    VICTORY: 'VICTORY',
  });

  const GRAVITY_DIRECTIONS = Object.freeze(['DOWN', 'LEFT', 'UP', 'RIGHT']);

  const gameState = {
    current: GAME_STATES.MENU,
    previous: null,
    activeLevel: 1,
    maxUnlockedLevel: 1,
    moves: 0,
    actionsPerRotation: 5,
    actionsRemaining: 5,
    gravityIndex: 0,
    score: 0,
    timeRemaining: 60,
    tension: 100,
    sync: 0,
    listeners: new Set(),
  };

  function isPlayingState(state) {
    return state === GAME_STATES.LEVEL_1 || state === GAME_STATES.LEVEL_2;
  }

  function setState(nextState, options = {}) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }

    const prevState = gameState.current;
    gameState.previous = prevState;
    gameState.current = nextState;

    if (nextState === GAME_STATES.LEVEL_1) {
      gameState.activeLevel = 1;
    } else if (nextState === GAME_STATES.LEVEL_2) {
      gameState.activeLevel = 2;
    } else if (typeof options.level === 'number') {
      gameState.activeLevel = options.level;
    }

    if (options.resetStats) {
      gameState.moves = 0;
      gameState.actionsRemaining = gameState.actionsPerRotation;
      gameState.gravityIndex = 0;
      gameState.score = 0;
      gameState.timeRemaining = gameState.activeLevel === 2 ? 90 : 60;
      gameState.tension = 100;
      gameState.sync = 0;
    }

    gameState.listeners.forEach((fn) => fn(nextState, prevState, gameState));
  }

  function startLevel(levelNumber) {
    if (levelNumber > gameState.maxUnlockedLevel) return;
    const target = levelNumber === 2 ? GAME_STATES.LEVEL_2 : GAME_STATES.LEVEL_1;
    setState(target, { level: levelNumber, resetStats: true });
  }

  function pauseGame() {
    if (isPlayingState(gameState.current)) {
      setState(GAME_STATES.PAUSED);
    }
  }

  function resumeGame() {
    if (gameState.current === GAME_STATES.PAUSED) {
      const target = gameState.activeLevel === 2 ? GAME_STATES.LEVEL_2 : GAME_STATES.LEVEL_1;
      setState(target);
    }
  }

  function completeCurrentLevel() {
    if (gameState.activeLevel === 1) {
      gameState.maxUnlockedLevel = Math.max(gameState.maxUnlockedLevel, 2);
      setState(GAME_STATES.LEVEL_COMPLETE);
    } else {
      setState(GAME_STATES.VICTORY);
    }
  }

  function rotateGravityClockwise() {
    gameState.gravityIndex = (gameState.gravityIndex + 1) % GRAVITY_DIRECTIONS.length;
    gameState.actionsRemaining = gameState.actionsPerRotation;
    return GRAVITY_DIRECTIONS[gameState.gravityIndex];
  }

  function getGravityDirection() {
    return GRAVITY_DIRECTIONS[gameState.gravityIndex];
  }

  function subscribe(listener) {
    gameState.listeners.add(listener);
    return () => gameState.listeners.delete(listener);
  }

  window.HorologyState = {
    GAME_STATES,
    GRAVITY_DIRECTIONS,
    getState: () => gameState,
    isPlayingState,
    setState,
    startLevel,
    pauseGame,
    resumeGame,
    completeCurrentLevel,
    rotateGravityClockwise,
    getGravityDirection,
    subscribe,
  };
})();
