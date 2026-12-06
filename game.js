// Vitric Adventure: a small platform game drawn with the Canvas API.
const canvas = document.querySelector('#game-canvas');
const ctx = canvas.getContext('2d');
const shardCountLabel = document.querySelector('#shard-count');
const shardTotalLabel = document.querySelector('#shard-total');
const shardNameLabel = document.querySelector('#shard-label');
const crystalCountLabel = document.querySelector('#crystal-count');
const crystalTotalLabel = document.querySelector('#crystal-total');
const scoreCountLabel = document.querySelector('#score-count');
const soundToggles = document.querySelectorAll('.sound-toggle');
const message = document.querySelector('#game-message');
const messageText = document.querySelector('#message-text');
const restartButton = document.querySelector('#restart-button');
const pauseButton = document.querySelector('#pause-game');
const pauseScreen = document.querySelector('#pause-screen');
const resumeButton = document.querySelector('#resume-game');
const pausedRestartButton = document.querySelector('#restart-paused');
const mainMenuButton = document.querySelector('#main-menu-paused');
const winScreen = document.querySelector('#win-screen');
const winLevelLabel = document.querySelector('#win-level-label');
const winTitle = document.querySelector('#win-title');
const winMessage = document.querySelector('#win-message');
const winCrystalCount = document.querySelector('#win-crystal-count');
const winCrystalTotal = document.querySelector('#win-crystal-total');
const winScoreCount = document.querySelector('#win-score-count');
const continueButton = document.querySelector('#continue-game');
const loseScreen = document.querySelector('#lose-screen');
const tryAgainButton = document.querySelector('#try-again');
const loseMainMenuButton = document.querySelector('#lose-main-menu');
const levelLabel = document.querySelector('#level-label');
const levelTitle = document.querySelector('#level-title');
const touchButtons = document.querySelectorAll('.touch-button');
const touchInteractButton = document.querySelector('#touch-interact');
const touchDashButton = document.querySelector('#touch-dash');
const powerHud = document.querySelector('#power-hud');
const mechanismToggle = document.querySelector('#mechanism-toggle');
const mechanismToggleLabel = document.querySelector('#mechanism-toggle-label');
const mechanismStatus = document.querySelector('#mechanism-status');
const mechanismSlideButtons = document.querySelectorAll('[data-slide]');
const timingStatus = document.querySelector('#timing-status');
const timingSwitch = document.querySelector('#timing-switch');
const timingButtonLabel = document.querySelector('#timing-button-label');
const timingInstruction = document.querySelector('#timing-instruction');
const carriageInstruction = document.querySelector('#carriage-instruction');
const instructionScreen = document.querySelector('#instruction-screen');
const menuViews = document.querySelectorAll('.menu-view');
const selectedLevelLabel = document.querySelector('#selected-level-label');
const levelOptions = document.querySelectorAll('[data-select-level]');
const playButton = document.querySelector('#play-game');
const showInstructionsButton = document.querySelector('#show-instructions');
const showLevelsButton = document.querySelector('#show-levels');
const showSettingsButton = document.querySelector('#show-settings');
const gameShell = document.querySelector('.game-shell');
const fullscreenButton = document.querySelector('#fullscreen-button');
const fullscreenLabel = fullscreenButton.querySelector('.fullscreen-label');

const WIDTH = 960;
const HEIGHT = 540;
const FLOOR_Y = 480;
const GRAVITY = 0.55;
const MOVE_SPEED = 3.2;
const JUMP_SPEED = -11.8;
const backgroundCanvas = document.createElement('canvas');
backgroundCanvas.width = WIDTH;
backgroundCanvas.height = HEIGHT;
const backgroundContext = backgroundCanvas.getContext('2d');

let canvasPixelRatio = 0;

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(WIDTH * pixelRatio);
  const pixelHeight = Math.round(HEIGHT * pixelRatio);
  if (canvas.width === pixelWidth && canvas.height === pixelHeight && canvasPixelRatio === pixelRatio) return;

  canvasPixelRatio = pixelRatio;
  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function updateFullscreenButton() {
  const isFullscreen = document.fullscreenElement === gameShell;
  const isSupported = typeof gameShell.requestFullscreen === 'function'
    && typeof document.exitFullscreen === 'function'
    && document.fullscreenEnabled !== false;
  const label = isFullscreen ? 'Exit fullscreen' : isSupported ? 'Fullscreen' : 'Unavailable';

  fullscreenLabel.textContent = label;
  fullscreenButton.disabled = !isSupported;
  fullscreenButton.setAttribute('aria-label', label);
  fullscreenButton.title = isSupported ? label : 'Fullscreen is not available in this browser';
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement === gameShell) {
      await document.exitFullscreen();
      return;
    }

    if (typeof gameShell.requestFullscreen !== 'function' || document.fullscreenEnabled === false) {
      throw new Error('Fullscreen is not available in this browser.');
    }
    await gameShell.requestFullscreen();
  } catch (error) {
    console.error('Fullscreen operation failed:', error);
    messageText.textContent = error instanceof Error ? error.message : 'Fullscreen could not be changed.';
    message.classList.remove('is-hidden');
  }
}

resizeCanvas();
window.addEventListener('resize', () => {
  resizeCanvas();
  ensureGameFrame();
});
document.addEventListener('fullscreenchange', () => {
  updateFullscreenButton();
  resizeCanvas();
  ensureGameFrame();
});

const SOUND_EFFECTS = {
  click: [{ from: 680, to: 820, duration: 0.05, volume: 0.1 }],
  jump: [{ from: 260, to: 470, duration: 0.16, volume: 0.18, waveform: 'triangle' }],
  crystal: [
    { from: 650, to: 900, duration: 0.14, volume: 0.17 },
    { from: 900, to: 1220, duration: 0.2, volume: 0.14, delay: 0.075 },
  ],
  switch: [
    { from: 390, to: 560, duration: 0.14, volume: 0.16 },
    { from: 560, to: 820, duration: 0.2, volume: 0.14, delay: 0.09 },
  ],
  levelComplete: [
    { from: 523, to: 659, duration: 0.22, volume: 0.16 },
    { from: 659, to: 784, duration: 0.24, volume: 0.16, delay: 0.16 },
    { from: 784, to: 1047, duration: 0.4, volume: 0.18, delay: 0.33 },
  ],
  dash: [{ from: 340, to: 760, duration: 0.16, volume: 0.15, waveform: 'triangle' }],
};

const MUSIC_CHORDS = [
  [196, 293.66, 392],
  [174.61, 261.63, 349.23],
  [164.81, 246.94, 329.63],
  [174.61, 261.63, 392],
];

const LEVELS = {
  1: {
    label: 'LEVEL 1 · TUTORIAL',
    title: 'Your first steps through the cavern.',
    startMessage: 'Step 1: Move right and jump onto the first ledge.',
    timingPrompt: 'Activate when the moving platform lines up with the glowing marker.',
    carriagePrompt: 'Optional: activate the track and slide the swinging crystal.',
    timingTolerance: 10,
    requiresCarriageSwitch: false,
    pendulum: { pivotX: 625, trackMinX: 530, trackMaxX: 720, switchTargetX: null },
    platforms: [
      { x: 0, y: FLOOR_Y, width: WIDTH, height: 60 },
      { x: 155, y: 400, width: 145, height: 18 },
      { x: 365, y: 335, width: 135, height: 18 },
      { x: 545, y: 400, width: 145, height: 18 },
      { x: 715, y: 315, width: 130, height: 18 },
      { x: 430, y: 430, width: 90, height: 16, moving: true, timingTarget: true, baseX: 430, travel: 40, speed: 0.0008, phase: 0.7, targetOffset: -0.55 },
      { x: 805, y: 240, width: 92, height: 16 },
    ],
    shards: [{ x: 225, y: 365 }],
    crystals: [{ x: 185, y: 378 }, { x: 470, y: 405 }, { x: 770, y: 282 }],
  },
  2: {
    label: 'LEVEL 2 · ECHOING CHAMBER',
    title: 'Two currents. One perfect moment.',
    startMessage: 'Level 2: Find both shards. Set the timing and carriage switches.',
    timingPrompt: 'Switch 1: activate when the moving platform lines up with the gold marker.',
    carriagePrompt: 'Switch 2: activate the carriage and slide it to the gold marker.',
    timingTolerance: 12,
    requiresCarriageSwitch: true,
    pendulum: { pivotX: 620, trackMinX: 510, trackMaxX: 760, switchTargetX: 710 },
    platforms: [
      { x: 0, y: FLOOR_Y, width: WIDTH, height: 60 },
      { x: 125, y: 410, width: 120, height: 18 },
      { x: 300, y: 340, width: 115, height: 18 },
      { x: 575, y: 300, width: 110, height: 18 },
      { x: 815, y: 390, width: 100, height: 18 },
      { x: 430, y: 375, width: 100, height: 16, moving: true, timingTarget: true, baseX: 430, travel: 40, speed: 0.0011, phase: 0.7, targetOffset: -0.55 },
      { x: 685, y: 350, width: 92, height: 16, moving: true, baseX: 685, travel: 30, speed: 0.0018, phase: 2.1 },
    ],
    shards: [{ x: 185, y: 375 }, { x: 620, y: 265 }],
    crystals: [
      { x: 235, y: 388 },
      { x: 360, y: 322 },
      { x: 470, y: 353 },
      { x: 665, y: 282 },
      { x: 860, y: 368 },
    ],
  },
  3: {
    label: 'LEVEL 3 · PRISM RIFT',
    title: 'Awaken the power within.',
    startMessage: 'Prism Rift: double-jump in midair and dash across the wide gaps!',
    timingPrompt: 'Switch 1: activate when the moving platform aligns with the gold marker.',
    carriagePrompt: 'Switch 2: activate the carriage and slide it to the gold marker.',
    timingTolerance: 12,
    requiresCarriageSwitch: true,
    hasPowers: true,
    pendulum: { pivotX: 620, trackMinX: 500, trackMaxX: 760, switchTargetX: 710 },
    platforms: [
      { x: 0, y: FLOOR_Y, width: WIDTH, height: 60 },
      { x: 130, y: 405, width: 105, height: 18 },
      { x: 300, y: 320, width: 95, height: 18 },
      { x: 550, y: 345, width: 100, height: 18 },
      { x: 650, y: 280, width: 105, height: 18 },
      { x: 815, y: 390, width: 100, height: 18 },
      { x: 435, y: 380, width: 90, height: 16, moving: true, timingTarget: true, baseX: 435, travel: 50, speed: 0.0012, phase: 1.1, targetOffset: -0.5 },
      { x: 705, y: 350, width: 86, height: 16, moving: true, baseX: 705, travel: 38, speed: 0.0017, phase: 2.4 },
    ],
    shards: [{ x: 185, y: 370 }, { x: 690, y: 245 }],
    crystals: [
      { x: 165, y: 382 },
      { x: 342, y: 298 },
      { x: 470, y: 358 },
      { x: 610, y: 322 },
      { x: 700, y: 258 },
      { x: 860, y: 368 },
    ],
  },
};

let currentLevelNumber = 1;
let currentLevel = LEVELS[currentLevelNumber];
let platforms = [];
let startingShards = [];
let startingCrystals = [];
let timingPlatform;
let timingTargetX = 0;
let timingTolerance = currentLevel.timingTolerance;

const pendulum = {
  pivotX: 625,
  pivotY: 72,
  length: 148,
  angle: 0.58,
  angularVelocity: 0.1,
  gravity: 1100,
  damping: 0.08,
  trackMinX: 530,
  trackMaxX: 720,
  targetPivotX: 625,
  switchTargetX: null,
};

let mechanismActive = false;
let timingPuzzleComplete = false;
let carriageSwitchComplete = false;
let timingFeedback = '';
let timingFeedbackUntil = 0;

const keys = new Set();
const fogBanks = [
  { x: 180, y: 330, width: 440, height: 92, speed: 0.00018, phase: 0.4, drift: 42, opacity: 0.48 },
  { x: 690, y: 360, width: 500, height: 112, speed: 0.00015, phase: 2.1, drift: 48, opacity: 0.52 },
  { x: 390, y: 445, width: 720, height: 120, speed: 0.00012, phase: 4.2, drift: 56, opacity: 0.62 },
];
const embers = Array.from({ length: 28 }, (_, index) => ({
  x: (index * 137 + 43) % WIDTH,
  y: (index * 83 + 17) % HEIGHT,
  radius: 1 + (index % 3) * 0.45,
  speed: 0.25 + (index % 4) * 0.12,
  phase: index * 1.7,
}));

let player;
let shards;
let collectedShards;
let crystals;
let collectedCrystals;
let score = 0;
let levelStartScore = 0;
let won;
let lost = false;
let gameStarted = false;
let selectedLevelNumber = 1;
let soundEnabled = true;
let audioContext;
let masterGain;
let musicTimer = null;
let musicStep = 0;
let tutorialStep = 0;
let lastTime = 0;
let elapsed = 0;
let gamePaused = false;
let frameRequestId = null;
let mouseJumpPending = false;

function updateSoundControl() {
  soundToggles.forEach((toggle) => {
    toggle.setAttribute('aria-pressed', String(soundEnabled));
    toggle.setAttribute('aria-label', soundEnabled ? 'Turn sound off' : 'Turn sound on');
    toggle.querySelector('.sound-toggle-label').textContent = soundEnabled ? 'Sound on' : 'Sound off';
  });
}

function stopMusic() {
  if (musicTimer === null) return;
  window.clearInterval(musicTimer);
  musicTimer = null;
}

function markAudioUnavailable() {
  soundEnabled = false;
  stopMusic();
  if (masterGain && audioContext && audioContext.state !== 'closed') {
    masterGain.gain.value = 0;
  }
  soundToggles.forEach((toggle) => {
    toggle.disabled = true;
    toggle.setAttribute('aria-pressed', 'false');
    toggle.setAttribute('aria-label', 'Sound unavailable in this browser');
    toggle.querySelector('.sound-toggle-label').textContent = 'Sound unavailable';
  });
}

function ensureAudioContext() {
  if (audioContext) return true;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    markAudioUnavailable();
    return false;
  }

  audioContext = new AudioContextConstructor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.28;
  masterGain.connect(audioContext.destination);
  return true;
}

function runWithAudio(callback) {
  if (!soundEnabled || !ensureAudioContext()) return;
  if (audioContext.state !== 'running') {
    audioContext.resume().then(() => {
      if (soundEnabled) callback();
    }).catch(markAudioUnavailable);
    return;
  }
  callback();
}

function playTone({ from, to, duration, volume, waveform = 'sine', delay = 0 }) {
  if (!audioContext || !masterGain || !soundEnabled) return;
  const startTime = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(from, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(to, startTime + duration * 0.75);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.025, duration / 4));
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function playSoundEffect(effectName) {
  if (!soundEnabled) return;
  runWithAudio(() => SOUND_EFFECTS[effectName].forEach(playTone));
}

function playMusicChord() {
  if (!soundEnabled) return;
  const chord = MUSIC_CHORDS[musicStep % MUSIC_CHORDS.length];
  chord.forEach((frequency, index) => {
    playTone({
      from: frequency,
      to: frequency,
      duration: 1.65,
      volume: index === 0 ? 0.07 : 0.035,
      delay: index * 0.025,
    });
  });
  musicStep += 1;
}

function startMusic() {
  if (!soundEnabled || !gameStarted || gamePaused || musicTimer !== null) return;
  runWithAudio(() => {
    if (!soundEnabled || !gameStarted || gamePaused || musicTimer !== null) return;
    playMusicChord();
    musicTimer = window.setInterval(playMusicChord, 1700);
  });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  updateSoundControl();
  if (!soundEnabled) {
    stopMusic();
    if (masterGain && audioContext && audioContext.state !== 'closed') {
      masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.015);
    }
    return;
  }

  runWithAudio(() => {
    masterGain.gain.setTargetAtTime(0.28, audioContext.currentTime, 0.015);
    playSoundEffect('click');
    startMusic();
  });
}

function showMenuView(viewId) {
  menuViews.forEach((view) => {
    view.hidden = view.id !== viewId;
  });
  const activeView = document.querySelector(`#${viewId}`);
  const heading = activeView.querySelector('h2');
  instructionScreen.setAttribute('aria-labelledby', heading.id);
  heading.focus();
}

function updateSelectedLevel() {
  selectedLevelLabel.textContent = `Selected: ${LEVELS[selectedLevelNumber].label}`;
  levelOptions.forEach((option) => {
    const selected = Number(option.dataset.selectLevel) === selectedLevelNumber;
    option.classList.toggle('is-selected', selected);
    option.setAttribute('aria-pressed', String(selected));
    option.querySelector('.level-option-state').textContent = selected ? 'Selected' : 'Select level';
  });
}

function updatePowerHud() {
  const hasPowers = Boolean(currentLevel.hasPowers && player);
  powerHud.hidden = !hasPowers;
  touchDashButton.hidden = !hasPowers;
  if (!hasPowers) return;

  const jumpStatus = player.grounded
    ? 'DOUBLE JUMP READY'
    : player.jumpsRemaining > 0 ? 'MID-AIR JUMP READY' : 'JUMP SPENT';
  const dashStatus = player.grounded
    ? 'DASH READY IN AIR' : player.dashUsed ? 'DASH SPENT' : 'DASH READY';
  const status = `${jumpStatus} · ${dashStatus}`;
  if (powerHud.textContent !== status) powerHud.textContent = status;
  touchDashButton.disabled = !gameStarted || gamePaused || player.grounded || player.dashUsed || lost || won;
  touchDashButton.setAttribute('aria-label', player.dashUsed ? 'Crystal dash used until landing' : 'Crystal dash');
}

function selectLevel(levelNumber) {
  selectedLevelNumber = levelNumber;
  updateSelectedLevel();
  showMenuView('menu-home-view');
}

function resetGame(startImmediately = false) {
  gameStarted = startImmediately;
  gamePaused = false;
  lastTime = performance.now();
  tutorialStep = 0;
  instructionScreen.hidden = startImmediately;
  pauseScreen.hidden = true;
  winScreen.hidden = true;
  loseScreen.hidden = true;
  pauseButton.hidden = !startImmediately;
  document.body.classList.toggle('instructions-open', !startImmediately);
  document.body.classList.toggle('game-active', startImmediately);
  document.documentElement.classList.toggle('game-active', startImmediately);
  keys.clear();
  mouseJumpPending = false;
  touchButtons.forEach((button) => button.classList.remove('is-pressed'));
  mechanismActive = false;
  timingPuzzleComplete = false;
  carriageSwitchComplete = false;
  timingFeedback = '';
  timingFeedbackUntil = 0;
  pendulum.pivotX = currentLevel.pendulum.pivotX;
  pendulum.targetPivotX = currentLevel.pendulum.pivotX;
  pendulum.trackMinX = currentLevel.pendulum.trackMinX;
  pendulum.trackMaxX = currentLevel.pendulum.trackMaxX;
  pendulum.switchTargetX = currentLevel.pendulum.switchTargetX;
  pendulum.angle = 0.58;
  pendulum.angularVelocity = 0.1;
  updateMechanismControls();
  player = {
    x: 55,
    y: FLOOR_Y - 40,
    width: 30,
    height: 40,
    velocityX: 0,
    velocityY: 0,
    grounded: true,
    facing: 1,
    platform: platforms[0],
    jumpKeyWasDown: false,
    jumpsRemaining: currentLevel.hasPowers ? 2 : 1,
    dashUsed: false,
    dashTimer: 0,
    dashDirection: 1,
  };
  platforms.forEach((platform) => {
    if (!platform.moving) return;
    platform.x = platform.baseX + Math.sin(elapsed * platform.speed + platform.phase) * platform.travel;
    platform.previousX = platform.x;
    platform.deltaX = 0;
  });
  updateTimingUI();
  shards = startingShards.map((shard) => ({ ...shard, collected: false }));
  crystals = startingCrystals.map((crystal) => ({ ...crystal, collected: false }));
  collectedShards = 0;
  collectedCrystals = 0;
  score = levelStartScore;
  won = false;
  lost = false;
  shardCountLabel.textContent = collectedShards;
  shardTotalLabel.textContent = startingShards.length;
  crystalCountLabel.textContent = collectedCrystals;
  crystalTotalLabel.textContent = startingCrystals.length;
  scoreCountLabel.textContent = score.toLocaleString();
  messageText.textContent = currentLevel.startMessage;
  message.classList.remove('is-hidden');
  updatePowerHud();
}

function loadLevel(levelNumber, startImmediately = true, carryScore = false) {
  if (!carryScore) score = 0;
  levelStartScore = score;
  currentLevelNumber = levelNumber;
  currentLevel = LEVELS[levelNumber];
  platforms = currentLevel.platforms.map((platform) => ({ ...platform }));
  startingShards = currentLevel.shards.map((shard) => ({ ...shard }));
  startingCrystals = currentLevel.crystals.map((crystal) => ({ ...crystal }));
  timingPlatform = platforms.find((platform) => platform.timingTarget);
  timingTargetX = timingPlatform.baseX + timingPlatform.width / 2
    + timingPlatform.travel * timingPlatform.targetOffset;
  timingTolerance = currentLevel.timingTolerance;
  levelLabel.textContent = currentLevel.label;
  levelTitle.textContent = currentLevel.title;
  timingInstruction.textContent = currentLevel.timingPrompt;
  carriageInstruction.textContent = currentLevel.carriagePrompt;
  shardNameLabel.textContent = startingShards.length === 1 ? 'GLASS SHARD' : 'GLASS SHARDS';
  shardTotalLabel.textContent = startingShards.length;
  resetGame(startImmediately);
}

function updateMechanismControls() {
  mechanismToggle.setAttribute('aria-pressed', String(mechanismActive));
  mechanismToggleLabel.textContent = mechanismActive ? 'Deactivate' : 'Activate';
  let status = mechanismActive ? 'Active' : 'Offline';
  if (currentLevel.requiresCarriageSwitch) {
    status = carriageSwitchComplete ? 'Switch 2 complete' : mechanismActive ? 'Slide to gold marker' : 'Switch 2 offline';
  }
  mechanismStatus.textContent = status;
  mechanismStatus.classList.toggle('is-active', mechanismActive || carriageSwitchComplete);
  mechanismSlideButtons.forEach((button) => {
    button.disabled = !mechanismActive || (currentLevel.requiresCarriageSwitch && carriageSwitchComplete);
  });
}

function collectCrystals() {
  crystals.forEach((crystal) => {
    const closeX = player.x + player.width > crystal.x - 10 && player.x < crystal.x + 10;
    const closeY = player.y + player.height > crystal.y - 14 && player.y < crystal.y + 14;
    if (!crystal.collected && closeX && closeY) {
      crystal.collected = true;
      collectedCrystals += 1;
      score += 100;
      playSoundEffect('crystal');
      crystalCountLabel.textContent = collectedCrystals;
      scoreCountLabel.textContent = score.toLocaleString();
      messageText.textContent = `Crystal collected! +100 points (${collectedCrystals}/${startingCrystals.length})`;
      message.classList.remove('is-hidden');
    }
  });
}

function startGame() {
  loadLevel(selectedLevelNumber, true);
  startMusic();
  canvas.focus();
  ensureGameFrame();
}

function pauseGame() {
  if (!gameStarted || gamePaused || won || lost) return;
  gamePaused = true;
  keys.clear();
  mouseJumpPending = false;
  touchButtons.forEach((button) => button.classList.remove('is-pressed'));
  stopMusic();
  if (masterGain && audioContext && audioContext.state !== 'closed') {
    masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.015);
  }
  lastTime = 0;
  pauseScreen.hidden = false;
  resumeButton.focus();
  stopGameFrame();
}

function resumeGame() {
  if (!gameStarted || !gamePaused) return;
  gamePaused = false;
  pauseScreen.hidden = true;
  lastTime = performance.now();
  if (soundEnabled && masterGain && audioContext && audioContext.state !== 'closed') {
    masterGain.gain.setTargetAtTime(0.28, audioContext.currentTime, 0.015);
  }
  startMusic();
  canvas.focus();
  ensureGameFrame();
}

function restartCurrentLevel() {
  resetGame(true);
  if (soundEnabled && masterGain && audioContext && audioContext.state !== 'closed') {
    masterGain.gain.setTargetAtTime(0.28, audioContext.currentTime, 0.015);
  }
  startMusic();
  canvas.focus();
  ensureGameFrame();
}

function returnToMainMenu() {
  selectedLevelNumber = currentLevelNumber;
  updateSelectedLevel();
  stopMusic();
  if (soundEnabled && masterGain && audioContext && audioContext.state !== 'closed') {
    masterGain.gain.setTargetAtTime(0.28, audioContext.currentTime, 0.015);
  }
  loadLevel(selectedLevelNumber, false);
  showMenuView('menu-home-view');
  ensureGameFrame();
}

function continueFromWin() {
  winScreen.hidden = true;
  if (currentLevelNumber < Object.keys(LEVELS).length) {
    selectedLevelNumber = currentLevelNumber + 1;
    updateSelectedLevel();
    loadLevel(selectedLevelNumber, true, true);
    startMusic();
    canvas.focus();
    ensureGameFrame();
    return;
  }
  returnToMainMenu();
}

function showLoseScreen() {
  if (lost || won) return;
  lost = true;
  pauseButton.hidden = true;
  keys.clear();
  mouseJumpPending = false;
  touchButtons.forEach((button) => button.classList.remove('is-pressed'));
  stopMusic();
  if (masterGain && audioContext && audioContext.state !== 'closed') {
    masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.015);
  }
  message.classList.add('is-hidden');
  loseScreen.hidden = false;
  tryAgainButton.focus();
  stopGameFrame();
}

function ensureGameFrame() {
  if (frameRequestId === null) frameRequestId = requestAnimationFrame(drawFrame);
}

function stopGameFrame() {
  if (frameRequestId === null) return;
  cancelAnimationFrame(frameRequestId);
  frameRequestId = null;
}

function setMechanismActive(active) {
  const wasActive = mechanismActive;
  mechanismActive = active;
  updateMechanismControls();
  if (active && !wasActive) playSoundEffect('switch');
}

function interactWithPuzzle() {
  if (!gameStarted || gamePaused || won || lost) return;
  if (!timingPuzzleComplete) {
    activateTimingSwitch();
    return;
  }
  if (!carriageSwitchComplete) setMechanismActive(!mechanismActive);
}

function activateDash() {
  if (!currentLevel.hasPowers || !gameStarted || gamePaused || won || lost
    || player.grounded || player.dashUsed) return;

  player.dashUsed = true;
  player.dashTimer = 150;
  player.dashDirection = player.facing;
  playSoundEffect('dash');
  updatePowerHud();
}

function slidePendulum(direction) {
  if (!mechanismActive) return;
  pendulum.targetPivotX = Math.max(
    pendulum.trackMinX,
    Math.min(pendulum.trackMaxX, pendulum.targetPivotX + direction * 30),
  );
}

function isTimingPlatformInRange() {
  const platformCenter = timingPlatform.x + timingPlatform.width / 2;
  return Math.abs(platformCenter - timingTargetX) <= timingTolerance;
}

function updateTimingUI() {
  const inRange = isTimingPlatformInRange();
  const showingFeedback = !timingPuzzleComplete && elapsed < timingFeedbackUntil;
  let statusText = 'Wait for the gold marker';

  if (timingPuzzleComplete) {
    statusText = currentLevel.requiresCarriageSwitch
      ? 'Switch 1 set — activate Switch 2'
      : 'Switch activated — exit powered';
  } else if (showingFeedback) {
    statusText = timingFeedback;
  } else if (inRange) {
    statusText = 'In range — activate now!';
  }

  if (timingStatus.textContent !== statusText) timingStatus.textContent = statusText;
  timingStatus.classList.toggle('is-ready', inRange && !timingPuzzleComplete && !showingFeedback);
  timingStatus.classList.toggle('is-success', timingPuzzleComplete);
  timingStatus.classList.toggle('is-missed', showingFeedback);
  timingSwitch.classList.toggle('is-ready', inRange && !timingPuzzleComplete);
  timingSwitch.classList.toggle('is-complete', timingPuzzleComplete);
  timingSwitch.disabled = timingPuzzleComplete;
  timingButtonLabel.textContent = timingPuzzleComplete ? 'Switch activated' : 'Activate switch';
}

function activateTimingSwitch() {
  if (timingPuzzleComplete) return;

  if (isTimingPlatformInRange()) {
    timingPuzzleComplete = true;
    timingFeedback = '';
    playSoundEffect('switch');
    messageText.textContent = currentLevel.requiresCarriageSwitch
      ? 'Switch 1 set — activate and align the pendulum for Switch 2!'
      : 'Timing switch activated — the exit is powered!';
    message.classList.remove('is-hidden');
  } else {
    timingFeedback = 'Not in position — try again';
    timingFeedbackUntil = elapsed + 1100;
  }

  updateTimingUI();
}

function updateTutorial() {
  if (!gameStarted || won) return;

  if (currentLevelNumber === 3) {
    if (tutorialStep === 0 && player.platform === platforms[1]) {
      tutorialStep = 1;
      messageText.textContent = 'Power tip: jump again in midair, then dash with Shift to cross a wide gap.';
      message.classList.remove('is-hidden');
    }

    if (tutorialStep < 2 && collectedShards === startingShards.length) {
      tutorialStep = 2;
      messageText.textContent = 'Both shards found. Watch for the gold marker to set Switch 1.';
      message.classList.remove('is-hidden');
    }

    if (tutorialStep === 2 && timingPuzzleComplete) {
      tutorialStep = 3;
      messageText.textContent = 'Activate the crystal carriage and slide it to the gold marker.';
      message.classList.remove('is-hidden');
    }

    if (tutorialStep === 3 && carriageSwitchComplete) {
      tutorialStep = 4;
      messageText.textContent = 'Both switches are set. Use your powers to reach the glowing exit!';
      message.classList.remove('is-hidden');
    }
    return;
  }

  if (currentLevelNumber === 2) {
    if (tutorialStep === 0 && player.platform === platforms[1]) {
      tutorialStep = 1;
      messageText.textContent = 'Good landing. Collect both shards across the moving platforms.';
      message.classList.remove('is-hidden');
    }

    if (tutorialStep < 2 && collectedShards === startingShards.length) {
      tutorialStep = 2;
      messageText.textContent = 'Switch 1: Press F when the timing platform reaches the gold marker.';
      message.classList.remove('is-hidden');
    }

    if (tutorialStep === 2 && timingPuzzleComplete) {
      tutorialStep = 3;
      messageText.textContent = 'Switch 2: Press E, then slide the pendulum carriage to its gold marker.';
      message.classList.remove('is-hidden');
    }

    if (tutorialStep === 3 && carriageSwitchComplete) {
      tutorialStep = 4;
      messageText.textContent = 'Both switches are set. Reach the glowing exit!';
      message.classList.remove('is-hidden');
    }
    return;
  }

  if (tutorialStep === 0 && player.platform === platforms[1]) {
    tutorialStep = 1;
    messageText.textContent = 'Step 2: Collect the glowing shard just ahead.';
    message.classList.remove('is-hidden');
  }

  if (tutorialStep < 2 && collectedShards > 0) {
    tutorialStep = 2;
    messageText.textContent = 'Step 3: Watch the gold marker. Press F when the moving platform turns green.';
    message.classList.remove('is-hidden');
  }

  if (tutorialStep === 2 && timingPuzzleComplete) {
    tutorialStep = 3;
    messageText.textContent = 'Final step: Follow the platforms to the glowing exit.';
    message.classList.remove('is-hidden');
  }
}

function drawStaticBackground(context) {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#100f1c');
  sky.addColorStop(0.38, '#21192f');
  sky.addColorStop(0.72, '#382235');
  sky.addColorStop(1, '#542938');
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  // Layered obsidian peaks give the cavern a sense of depth.
  drawRidge(context, '#191726', [
    [0, 310], [92, 250], [156, 294], [248, 203], [326, 274],
    [426, 221], [512, 289], [624, 190], [708, 251], [806, 212],
    [884, 278], [960, 228],
  ]);
  drawRidge(context, '#252032', [
    [0, 390], [95, 335], [177, 367], [263, 309], [344, 373],
    [430, 329], [512, 385], [610, 314], [699, 364], [786, 310],
    [870, 368], [960, 318],
  ]);

  const glow = context.createRadialGradient(725, 435, 8, 725, 435, 330);
  glow.addColorStop(0, 'rgba(255, 103, 73, 0.28)');
  glow.addColorStop(1, 'rgba(255, 83, 49, 0)');
  context.fillStyle = glow;
  context.fillRect(350, 130, 610, 410);

  drawCrystalCluster(context, 54, 479, 0.82);
  drawCrystalCluster(context, 926, 478, 0.9);
  drawCrystalCluster(context, 622, 477, 0.48);

  [190, 748].forEach((x, index) => {
    const lavaGlow = context.createRadialGradient(x, 469, 2, x, 469, 125);
    lavaGlow.addColorStop(0, index === 0 ? 'rgba(255, 117, 80, 0.22)' : 'rgba(255, 97, 71, 0.25)');
    lavaGlow.addColorStop(1, 'rgba(255, 90, 62, 0)');
    context.fillStyle = lavaGlow;
    context.fillRect(x - 125, 344, 250, 136);
  });
}

function drawBackground() {
  ctx.drawImage(backgroundCanvas, 0, 0, WIDTH, HEIGHT);
  fogBanks.forEach((bank) => drawFog(bank));
  embers.forEach((ember) => {
    const flicker = 0.45 + Math.sin(elapsed * 0.0015 + ember.phase) * 0.25;
    ctx.beginPath();
    ctx.fillStyle = `rgba(255, 174, 126, ${flicker})`;
    ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
    ctx.fill();
    if (gameStarted && !gamePaused && !won && !lost) {
      ember.y -= ember.speed;
      ember.x += Math.sin(elapsed * 0.0007 + ember.phase) * 0.12;
      if (ember.y < 75) {
        ember.y = HEIGHT - 20;
        ember.x = (ember.x + 113) % WIDTH;
      }
    }
  });
}

function drawRidge(context, color, points) {
  context.beginPath();
  context.moveTo(points[0][0], HEIGHT);
  context.lineTo(points[0][0], points[0][1]);
  points.forEach(([x, y]) => context.lineTo(x, y));
  context.lineTo(WIDTH, HEIGHT);
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

function drawCrystalCluster(context, x, baseY, scale) {
  const crystals = [
    { offset: 0, width: 15, height: 45 },
    { offset: 11, width: 19, height: 69 },
    { offset: 27, width: 13, height: 39 },
    { offset: 37, width: 18, height: 55 },
    { offset: 51, width: 11, height: 31 },
  ];

  context.save();
  context.translate(x, baseY);
  context.scale(scale, scale);
  crystals.forEach((crystal, index) => {
    const left = crystal.offset;
    const top = -crystal.height;
    const middle = left + crystal.width / 2;
    const gradient = context.createLinearGradient(left, top, left + crystal.width, 0);
    gradient.addColorStop(0, 'rgba(61, 119, 191, 0.3)');
    gradient.addColorStop(0.48, 'rgba(117, 190, 240, 0.72)');
    gradient.addColorStop(1, 'rgba(53, 91, 166, 0.38)');

    context.save();
    context.shadowColor = '#55b9ff';
    context.shadowBlur = index % 2 === 0 ? 13 : 7;
    context.beginPath();
    context.moveTo(left, 0);
    context.lineTo(left + 2, top + 8);
    context.lineTo(middle, top);
    context.lineTo(left + crystal.width - 2, top + 10);
    context.lineTo(left + crystal.width, 0);
    context.closePath();
    context.fillStyle = gradient;
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.moveTo(middle, top + 2);
    context.lineTo(middle - 2, -3);
    context.lineTo(left + crystal.width * 0.44, -3);
    context.closePath();
    context.fillStyle = 'rgba(191, 235, 255, 0.75)';
    context.fill();
    context.restore();
  });
  context.restore();
}

function drawCrystal(crystal, index) {
  if (crystal.collected) return;
  const pulse = 0.7 + Math.sin(elapsed * 0.006 + index * 1.8) * 0.2;
  const bob = Math.sin(elapsed * 0.003 + index * 2.4) * 3;

  ctx.save();
  ctx.translate(crystal.x, crystal.y + bob);
  ctx.rotate(Math.sin(elapsed * 0.002 + index) * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, 14 + pulse * 2, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(129, 226, 255, ${0.22 + pulse * 0.16})`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.shadowColor = '#72dfff';
  ctx.shadowBlur = 12 + pulse * 8;
  const gem = ctx.createLinearGradient(-8, -12, 8, 12);
  gem.addColorStop(0, '#f2ffff');
  gem.addColorStop(0.42, '#8eeaff');
  gem.addColorStop(1, '#4e9fe0');
  ctx.fillStyle = gem;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(8, -4);
  ctx.lineTo(5, 9);
  ctx.lineTo(0, 13);
  ctx.lineTo(-5, 9);
  ctx.lineTo(-8, -4);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(-2, 4);
  ctx.lineTo(-5, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFog(bank) {
  const drift = Math.sin(elapsed * bank.speed + bank.phase) * bank.drift;
  ctx.save();
  ctx.globalAlpha = bank.opacity;
  ctx.translate(bank.x + drift, bank.y + Math.sin(elapsed * bank.speed * 0.7 + bank.phase) * 5);
  ctx.scale(bank.width, bank.height);
  const fog = ctx.createRadialGradient(0, 0, 0.04, 0, 0, 0.5);
  fog.addColorStop(0, 'rgba(190, 197, 223, 0.2)');
  fog.addColorStop(0.58, 'rgba(148, 157, 193, 0.11)');
  fog.addColorStop(1, 'rgba(120, 130, 170, 0)');
  ctx.fillStyle = fog;
  ctx.beginPath();
  ctx.arc(0, 0, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlatforms() {
  platforms.forEach((platform, index) => {
    const isFloor = index === 0;
    if (isFloor) {
      const floorGradient = ctx.createLinearGradient(0, platform.y, 0, HEIGHT);
      floorGradient.addColorStop(0, '#393344');
      floorGradient.addColorStop(1, '#201d2b');
      ctx.fillStyle = floorGradient;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.fillStyle = '#a58dc0';
      ctx.fillRect(platform.x, platform.y, platform.width, 3);
      return;
    }

    if (platform.moving) {
      const trackStart = platform.baseX - platform.travel;
      const trackEnd = platform.baseX + platform.travel + platform.width;
      const trackY = platform.y + platform.height + 7;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(116, 218, 243, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trackStart, trackY);
      ctx.lineTo(trackEnd, trackY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(161, 230, 246, 0.65)';
      ctx.lineWidth = 1;
      [trackStart, trackEnd].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, trackY - 4);
        ctx.lineTo(x, trackY + 4);
        ctx.stroke();
      });
      if (platform.timingTarget) {
        const inRange = isTimingPlatformInRange();
        ctx.shadowColor = inRange ? '#a7ffc8' : '#f5d875';
        ctx.shadowBlur = inRange ? 15 : 8;
        ctx.fillStyle = inRange ? 'rgba(126, 255, 184, 0.88)' : 'rgba(246, 208, 105, 0.78)';
        ctx.beginPath();
        ctx.roundRect(timingTargetX - 9, trackY - 5, 18, 10, 4, 4);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = inRange ? '#c8ffdc' : '#ffe9a0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(timingTargetX, platform.y - 15);
        ctx.lineTo(timingTargetX, trackY + 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    const accent = platform.moving ? '#7ce8ff' : '#c3a9ff';
    const pulse = platform.moving ? 0.82 + Math.sin(elapsed * 0.004 + platform.phase) * 0.18 : 1;
    const glass = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
    glass.addColorStop(0, platform.moving ? '#387d91' : '#655583');
    glass.addColorStop(0.35, platform.moving ? '#30475e' : '#463d60');
    glass.addColorStop(1, '#252334');

    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = platform.moving ? 18 : 9;
    ctx.beginPath();
    ctx.moveTo(platform.x + 7, platform.y);
    ctx.lineTo(platform.x + platform.width - 9, platform.y);
    ctx.lineTo(platform.x + platform.width, platform.y + 6);
    ctx.lineTo(platform.x + platform.width - 5, platform.y + platform.height);
    ctx.lineTo(platform.x + 7, platform.y + platform.height);
    ctx.lineTo(platform.x, platform.y + 6);
    ctx.closePath();
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = platform.moving ? `rgba(124, 232, 255, ${pulse})` : '#a990d5';
    ctx.lineWidth = platform.moving ? 1.8 : 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.moveTo(platform.x + 7, platform.y + 1);
    ctx.lineTo(platform.x + platform.width - 9, platform.y + 1);
    ctx.lineTo(platform.x + platform.width - 3, platform.y + 5);
    ctx.lineTo(platform.x + 3, platform.y + 5);
    ctx.closePath();
    ctx.fillStyle = platform.moving ? 'rgba(177, 248, 255, 0.72)' : 'rgba(224, 206, 255, 0.58)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(platform.x + 14, platform.y + 7);
    ctx.lineTo(platform.x + 31, platform.y + 7);
    ctx.lineTo(platform.x + 22, platform.y + platform.height - 1);
    ctx.closePath();
    ctx.fillStyle = platform.moving ? 'rgba(99, 215, 241, 0.24)' : 'rgba(183, 153, 239, 0.22)';
    ctx.fill();
    ctx.restore();
  });

  // Glowing seams in the volcanic floor.
  for (let x = 25; x < WIDTH; x += 103) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 18);
    ctx.lineTo(x + 13, FLOOR_Y + 31);
    ctx.lineTo(x + 9, FLOOR_Y + 43);
    ctx.strokeStyle = 'rgba(255, 111, 77, 0.36)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function updatePlatforms() {
  platforms.forEach((platform) => {
    platform.deltaX = 0;
    if (!platform.moving) return;

    const previousX = platform.x;
    platform.previousX = previousX;
    platform.x = platform.baseX + Math.sin(elapsed * platform.speed + platform.phase) * platform.travel;
    platform.deltaX = platform.x - previousX;
  });
}

function updatePendulum(delta) {
  const slideEase = 1 - Math.exp(-delta / 120);
  pendulum.pivotX += (pendulum.targetPivotX - pendulum.pivotX) * slideEase;
  if (Math.abs(pendulum.targetPivotX - pendulum.pivotX) < 0.05) {
    pendulum.pivotX = pendulum.targetPivotX;
  }

  const steps = Math.max(1, Math.ceil(delta / 16.667));
  const step = delta / 1000 / steps;

  for (let index = 0; index < steps; index += 1) {
    const angularAcceleration = -(pendulum.gravity / pendulum.length) * Math.sin(pendulum.angle)
      - pendulum.damping * pendulum.angularVelocity;
    pendulum.angularVelocity += angularAcceleration * step;
    pendulum.angle += pendulum.angularVelocity * step;
  }

  if (currentLevel.requiresCarriageSwitch && mechanismActive && !carriageSwitchComplete
    && Math.abs(pendulum.targetPivotX - pendulum.switchTargetX) < 1
    && Math.abs(pendulum.pivotX - pendulum.switchTargetX) < 1) {
    carriageSwitchComplete = true;
    updateMechanismControls();
    playSoundEffect('switch');
    messageText.textContent = 'Switch 2 aligned — the pendulum mechanism is set!';
    message.classList.remove('is-hidden');
  }
}

function drawPendulum() {
  const weightX = pendulum.pivotX + Math.sin(pendulum.angle) * pendulum.length;
  const weightY = pendulum.pivotY + Math.cos(pendulum.angle) * pendulum.length;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = '#77dfff';
  ctx.shadowBlur = mechanismActive ? 13 : 7;
  ctx.strokeStyle = mechanismActive ? 'rgba(110, 229, 255, 0.9)' : 'rgba(110, 195, 220, 0.58)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(pendulum.trackMinX, pendulum.pivotY - 18);
  ctx.lineTo(pendulum.trackMaxX, pendulum.pivotY - 18);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(223, 249, 255, 0.72)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pendulum.trackMinX, pendulum.pivotY - 20);
  ctx.lineTo(pendulum.trackMaxX, pendulum.pivotY - 20);
  ctx.stroke();

  if (currentLevel.requiresCarriageSwitch) {
    ctx.strokeStyle = carriageSwitchComplete ? '#a9f3cb' : '#f5d875';
    ctx.lineWidth = 2;
    ctx.strokeRect(pendulum.switchTargetX - 18, pendulum.pivotY - 27, 36, 18);
  }

  ctx.fillStyle = '#786b91';
  ctx.fillRect(pendulum.trackMinX - 6, pendulum.pivotY - 24, 6, 12);
  ctx.fillRect(pendulum.trackMaxX, pendulum.pivotY - 24, 6, 12);
  ctx.fillStyle = mechanismActive ? '#a5f2ff' : '#b7a1e5';
  ctx.beginPath();
  ctx.roundRect(pendulum.pivotX - 15, pendulum.pivotY - 24, 30, 12, 4, 4);
  ctx.fill();
  ctx.fillStyle = '#5c4c74';
  ctx.beginPath();
  ctx.arc(pendulum.pivotX - 8, pendulum.pivotY - 12, 3, 0, Math.PI * 2);
  ctx.arc(pendulum.pivotX + 8, pendulum.pivotY - 12, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.shadowColor = '#79dcff';
  ctx.shadowBlur = 13;
  ctx.strokeStyle = 'rgba(107, 218, 255, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pendulum.pivotX, pendulum.pivotY);
  ctx.lineTo(weightX, weightY - 5);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(219, 251, 255, 0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pendulum.pivotX, pendulum.pivotY);
  ctx.lineTo(weightX, weightY - 5);
  ctx.stroke();

  ctx.fillStyle = '#6e5f87';
  ctx.beginPath();
  ctx.roundRect(pendulum.pivotX - 18, pendulum.pivotY - 7, 36, 12, 4, 4);
  ctx.fill();
  ctx.fillStyle = '#b7a1e5';
  ctx.beginPath();
  ctx.arc(pendulum.pivotX, pendulum.pivotY, 5, 0, Math.PI * 2);
  ctx.fill();

  const glow = ctx.createRadialGradient(weightX, weightY + 8, 2, weightX, weightY + 8, 43);
  glow.addColorStop(0, 'rgba(108, 218, 255, 0.34)');
  glow.addColorStop(1, 'rgba(75, 156, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(weightX - 43, weightY - 35, 86, 86);

  ctx.translate(weightX, weightY);
  ctx.rotate(Math.sin(elapsed * 0.0018) * 0.08);
  ctx.shadowColor = '#74dfff';
  ctx.shadowBlur = 20;
  const crystal = ctx.createLinearGradient(-13, -2, 13, 27);
  crystal.addColorStop(0, '#d6fbff');
  crystal.addColorStop(0.38, '#70d7f4');
  crystal.addColorStop(1, '#596bd0');
  ctx.fillStyle = crystal;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(12, 1);
  ctx.lineTo(8, 20);
  ctx.lineTo(0, 29);
  ctx.lineTo(-8, 20);
  ctx.lineTo(-12, 1);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(241, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(3, 5);
  ctx.lineTo(0, 20);
  ctx.lineTo(-3, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function findLandingPlatform(previousX, previousBottom, currentX, currentBottom) {
  const fallDistance = currentBottom - previousBottom;
  if (fallDistance <= 0) return null;

  return platforms.reduce((nearest, platform) => {
    const crossedTop = previousBottom <= platform.y && currentBottom >= platform.y;
    if (!crossedTop) return nearest;

    const impactTime = (platform.y - previousBottom) / fallDistance;
    const platformStartX = platform.previousX === undefined ? platform.x : platform.previousX;
    const playerAtImpactX = previousX + (currentX - previousX) * impactTime;
    const platformAtImpactX = platformStartX + (platform.x - platformStartX) * impactTime;
    const overlapsAtImpact = playerAtImpactX + player.width > platformAtImpactX
      && playerAtImpactX < platformAtImpactX + platform.width;
    const overlapsAtEnd = currentX + player.width > platform.x && currentX < platform.x + platform.width;

    if (!overlapsAtImpact || !overlapsAtEnd) return nearest;
    return !nearest || platform.y < nearest.y ? platform : nearest;
  }, null);
}

function drawShard(shard, index) {
  if (shard.collected) return;
  const bob = Math.sin(elapsed * 0.003 + index * 2) * 4;
  const x = shard.x;
  const y = shard.y + bob;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.shadowColor = '#c9a8ff';
  ctx.shadowBlur = 17;
  ctx.fillStyle = '#d5c1ff';
  ctx.fillRect(-7, -7, 14, 14);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#a787ec';
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();
}

function drawExit() {
  const ready = collectedShards === startingShards.length && allSwitchesActivated();
  const pulse = 0.55 + Math.sin(elapsed * 0.004) * 0.12;
  ctx.save();
  ctx.shadowColor = ready ? '#a8ffd4' : '#a584d7';
  ctx.shadowBlur = ready ? 24 : 14;
  ctx.fillStyle = ready ? `rgba(151, 255, 208, ${pulse})` : 'rgba(175, 142, 223, 0.65)';
  ctx.beginPath();
  ctx.roundRect(888, 414, 42, 66, 20, 20);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#292033';
  ctx.beginPath();
  ctx.roundRect(895, 421, 28, 59, 15, 15);
  ctx.fill();
  ctx.fillStyle = ready ? '#bdffe0' : '#b89de2';
  ctx.beginPath();
  ctx.arc(917, 450, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function allSwitchesActivated() {
  return timingPuzzleComplete && (!currentLevel.requiresCarriageSwitch || carriageSwitchComplete);
}

function drawPlayer() {
  const isWalking = player.grounded && Math.abs(player.velocityX) > 0.35;
  const pose = player.grounded ? (isWalking ? 'walk' : 'idle') : 'jump';
  const walkPhase = elapsed * 0.015;
  const idleBob = pose === 'idle' ? Math.sin(elapsed * 0.004) * 1.1 : 0;
  const walkBounce = pose === 'walk' ? Math.abs(Math.sin(walkPhase)) * 1.5 : 0;
  const legSwing = pose === 'walk' ? Math.sin(walkPhase) * 3 : 0;
  const jumpTilt = pose === 'jump' ? Math.max(-0.18, Math.min(0.18, player.velocityX * 0.035)) : 0;
  const idleTilt = pose === 'idle' ? Math.sin(elapsed * 0.002) * 0.025 : 0;
  const facing = player.velocityX < -0.1 ? -1 : player.velocityX > 0.1 ? 1 : player.facing;

  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height / 2 + idleBob + walkBounce);
  ctx.scale(facing, 1);
  ctx.rotate(jumpTilt + idleTilt);

  if (player.dashTimer > 0) {
    ctx.fillStyle = 'rgba(116, 225, 255, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-player.dashDirection * 15, 2, 19, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 248, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(-player.dashDirection * 27, 2, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft shadow under the little explorer.
  ctx.fillStyle = 'rgba(11, 10, 20, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 17, pose === 'jump' ? 8 : 10, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const armLift = pose === 'jump' ? -8 : -1;
  const armSwing = pose === 'walk' ? legSwing * 0.55 : 0;
  ctx.fillStyle = '#82c6d2';
  ctx.beginPath();
  ctx.ellipse(-11, armLift - armSwing, 3.5, 5.5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(11, armLift + armSwing, 3.5, 5.5, 0.35, 0, Math.PI * 2);
  ctx.fill();

  const leftFootY = pose === 'jump' ? 12 : 13 + legSwing * 0.45;
  const rightFootY = pose === 'jump' ? 12 : 13 - legSwing * 0.45;
  const leftFootX = pose === 'walk' ? -9 + legSwing : -9;
  const rightFootX = pose === 'walk' ? 2 - legSwing : 2;
  ctx.fillStyle = '#55466e';
  ctx.beginPath();
  ctx.roundRect(leftFootX, leftFootY, 8, 5, 2, 2);
  ctx.roundRect(rightFootX, rightFootY, 8, 5, 2, 2);
  ctx.fill();

  // A tiny glass-spirit cloak and its bright violet sash.
  ctx.shadowColor = 'rgba(126, 202, 228, 0.32)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#9bd8df';
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.quadraticCurveTo(-13, 4, -10, 13);
  ctx.quadraticCurveTo(0, 17, 10, 13);
  ctx.quadraticCurveTo(13, 4, 10, -5);
  ctx.quadraticCurveTo(0, -10, -10, -5);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#9b81d8';
  ctx.beginPath();
  ctx.roundRect(-10, 2, 20, 5, 2, 2);
  ctx.fill();
  ctx.fillStyle = '#d4c2ff';
  ctx.beginPath();
  ctx.moveTo(6, 4);
  ctx.lineTo(13, 7);
  ctx.lineTo(7, 9);
  ctx.closePath();
  ctx.fill();

  // Rounded face, little eyes, and warm cheeks.
  ctx.fillStyle = '#fff0d9';
  ctx.beginPath();
  ctx.arc(0, -9, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#403550';
  ctx.beginPath();
  ctx.arc(-3.6, -9, 1.25, 0, Math.PI * 2);
  ctx.arc(3.6, -9, 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 139, 151, 0.62)';
  ctx.beginPath();
  ctx.ellipse(-6, -5.5, 1.8, 1, 0, 0, Math.PI * 2);
  ctx.ellipse(6, -5.5, 1.8, 1, 0, 0, Math.PI * 2);
  ctx.fill();

  // A small crystal tucked into the explorer's hood.
  ctx.fillStyle = '#b9f1ff';
  ctx.beginPath();
  ctx.moveTo(-2, -18);
  ctx.lineTo(0, -24);
  ctx.lineTo(3, -18);
  ctx.lineTo(0, -15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function movePlayer(frameScale) {
  if (won || lost) return;

  const previousX = player.x;
  if (player.grounded && player.platform && player.platform.moving) {
    player.x += player.platform.deltaX;
  }

  const movingLeft = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
  const movingRight = keys.has('ArrowRight') || keys.has('d') || keys.has('D');
  const targetVelocityX = (Number(movingRight) - Number(movingLeft)) * MOVE_SPEED;
  const easing = 1 - Math.pow(movingLeft || movingRight ? 0.76 : 0.82, frameScale);
  if (targetVelocityX !== 0) player.facing = Math.sign(targetVelocityX);

  const jumpKeyDown = mouseJumpPending || keys.has('ArrowUp') || keys.has('w') || keys.has('W') || keys.has(' ');
  if (jumpKeyDown && !player.jumpKeyWasDown
    && (player.grounded || (currentLevel.hasPowers && player.jumpsRemaining > 0))) {
    player.velocityY = JUMP_SPEED;
    player.grounded = false;
    player.platform = null;
    player.jumpsRemaining = Math.max(0, player.jumpsRemaining - 1);
    playSoundEffect('jump');
  }
  mouseJumpPending = false;
  player.jumpKeyWasDown = jumpKeyDown;

  const dashing = player.dashTimer > 0;
  if (dashing) {
    player.velocityX = player.dashDirection * 9.5;
    player.velocityY = 0;
    player.x += player.velocityX * frameScale;
    player.dashTimer = Math.max(0, player.dashTimer - frameScale * 16.667);
  } else {
    player.velocityX += (targetVelocityX - player.velocityX) * easing;
    if (!movingLeft && !movingRight && Math.abs(player.velocityX) < 0.04) player.velocityX = 0;
    player.x += player.velocityX * frameScale;
  }
  player.x = Math.max(0, Math.min(WIDTH - player.width, player.x));

  const previousBottom = player.y + player.height;
  if (!dashing) {
    player.velocityY += GRAVITY * frameScale;
    player.y += player.velocityY * frameScale;
  }
  player.grounded = false;
  player.platform = null;

  if (player.velocityY >= 0) {
    const currentBottom = player.y + player.height;
    const landingPlatform = findLandingPlatform(previousX, previousBottom, player.x, currentBottom);

    if (landingPlatform) {
      player.y = landingPlatform.y - player.height;
      player.velocityY = 0;
      player.grounded = true;
      player.platform = landingPlatform;
      player.jumpsRemaining = currentLevel.hasPowers ? 2 : 1;
      player.dashUsed = false;
      player.dashTimer = 0;
    }
  }

  updatePowerHud();
  if (player.y > HEIGHT) {
    showLoseScreen();
    return;
  }

  collectShards();
  collectCrystals();
  checkExit();
  updateTutorial();
}

function collectShards() {
  shards.forEach((shard) => {
    const closeX = player.x + player.width > shard.x - 12 && player.x < shard.x + 12;
    const closeY = player.y + player.height > shard.y - 12 && player.y < shard.y + 12;
    if (!shard.collected && closeX && closeY) {
      shard.collected = true;
      collectedShards += 1;
      shardCountLabel.textContent = collectedShards;
      messageText.textContent = collectedShards === startingShards.length
        ? 'Shard found — watch for the timing platform!'
        : 'A glass shard found!';
      message.classList.remove('is-hidden');
    }
  });
}

function checkExit() {
  const touchingExit = player.x + player.width > 888 && player.x < 930
    && player.y + player.height > 414;
  if (touchingExit && collectedShards === startingShards.length && allSwitchesActivated()) {
    won = true;
    pauseButton.hidden = true;
    playSoundEffect('levelComplete');
    winLevelLabel.textContent = `LEVEL ${currentLevelNumber} COMPLETE`;
    winTitle.textContent = currentLevelNumber < Object.keys(LEVELS).length
      ? 'The next chamber awaits.' : 'You mastered the cavern!';
    winMessage.textContent = currentLevelNumber < Object.keys(LEVELS).length
      ? 'Your crystal trail leads onward. The next level is ready.'
      : 'Every chamber conquered. Continue to the main menu whenever you are ready.';
    winCrystalCount.textContent = collectedCrystals;
    winCrystalTotal.textContent = startingCrystals.length;
    winScoreCount.textContent = score.toLocaleString();
    message.classList.add('is-hidden');
    winScreen.hidden = false;
    continueButton.focus();
  } else if (touchingExit && collectedShards < startingShards.length) {
    messageText.textContent = startingShards.length === 1
      ? 'Find the shard before leaving.'
      : `Find all ${startingShards.length} shards before leaving.`;
    message.classList.remove('is-hidden');
  } else if (touchingExit && !timingPuzzleComplete) {
    messageText.textContent = 'The exit needs the timing switch.';
    message.classList.remove('is-hidden');
  } else if (touchingExit && currentLevel.requiresCarriageSwitch && !carriageSwitchComplete) {
    messageText.textContent = 'The exit needs Switch 2: align the pendulum carriage.';
    message.classList.remove('is-hidden');
  }
}

function drawFrame(timestamp) {
  frameRequestId = null;
  const delta = Math.min(Math.max(timestamp - lastTime, 0) || 16, 32);
  lastTime = timestamp;
  if (gameStarted && !gamePaused && !won && !lost) {
    elapsed += delta;
    updatePlatforms();
    updateTimingUI();
    updatePendulum(delta);
    movePlayer(delta / 16.667);
  }

  drawBackground();
  drawPendulum();
  drawPlatforms();
  drawExit();
  shards.forEach(drawShard);
  crystals.forEach(drawCrystal);
  drawPlayer();

  if (gameStarted && !gamePaused && !won && !lost) ensureGameFrame();
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape' && document.fullscreenElement === gameShell) {
    document.exitFullscreen().catch((error) => {
      console.error('Fullscreen exit failed:', error);
      messageText.textContent = 'Fullscreen could not be exited.';
      message.classList.remove('is-hidden');
    });
    return;
  }
  if (gameStarted && !event.repeat && (key === 'escape' || key === 'p')) {
    event.preventDefault();
    if (gamePaused) resumeGame();
    else pauseGame();
    return;
  }
  if (!gameStarted || gamePaused || won || lost) return;
  if (key === 'e' && !event.repeat) {
    setMechanismActive(!mechanismActive);
    return;
  }
  if (key === 'f' && !event.repeat) {
    activateTimingSwitch();
    return;
  }
  if (key === 'shift' && !event.repeat) {
    activateDash();
    return;
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(event.key)) event.preventDefault();
  keys.add(event.key);
});

window.addEventListener('keyup', (event) => keys.delete(event.key));
window.addEventListener('blur', () => {
  keys.clear();
  mouseJumpPending = false;
  touchButtons.forEach((button) => button.classList.remove('is-pressed'));
});

canvas.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || !gameStarted || gamePaused || won || lost) return;
  mouseJumpPending = true;
});

touchButtons.forEach((button) => {
  const controlKeys = { left: 'a', right: 'd', jump: ' ' };
  const key = controlKeys[button.dataset.control];
  if (!key) return;

  const release = () => {
    keys.delete(key);
    button.classList.remove('is-pressed');
  };

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (key === ' ') mouseJumpPending = true;
    keys.add(key);
    button.classList.add('is-pressed');
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

mechanismToggle.addEventListener('click', () => setMechanismActive(!mechanismActive));
touchInteractButton.addEventListener('click', interactWithPuzzle);
touchDashButton.addEventListener('click', activateDash);
timingSwitch.addEventListener('click', activateTimingSwitch);
mechanismSlideButtons.forEach((button) => {
  button.addEventListener('click', () => slidePendulum(Number(button.dataset.slide)));
});

restartButton.addEventListener('click', restartCurrentLevel);
pauseButton.addEventListener('click', pauseGame);
resumeButton.addEventListener('click', resumeGame);
pausedRestartButton.addEventListener('click', restartCurrentLevel);
mainMenuButton.addEventListener('click', returnToMainMenu);
continueButton.addEventListener('click', continueFromWin);
tryAgainButton.addEventListener('click', restartCurrentLevel);
loseMainMenuButton.addEventListener('click', returnToMainMenu);
playButton.addEventListener('click', startGame);
showInstructionsButton.addEventListener('click', () => showMenuView('menu-instructions-view'));
showLevelsButton.addEventListener('click', () => showMenuView('menu-levels-view'));
showSettingsButton.addEventListener('click', () => showMenuView('menu-settings-view'));
document.querySelectorAll('[data-menu-back]').forEach((button) => {
  button.addEventListener('click', () => showMenuView('menu-home-view'));
});
levelOptions.forEach((option) => {
  option.addEventListener('click', () => selectLevel(Number(option.dataset.selectLevel)));
});
soundToggles.forEach((toggle) => toggle.addEventListener('click', toggleSound));
fullscreenButton.addEventListener('click', toggleFullscreen);
document.querySelectorAll('button').forEach((button) => {
  if (!button.classList.contains('sound-toggle')) {
    button.addEventListener('click', () => playSoundEffect('click'));
  }
});

updateSoundControl();
updateSelectedLevel();
updateFullscreenButton();
loadLevel(1, false);
drawStaticBackground(backgroundContext);
ensureGameFrame();
