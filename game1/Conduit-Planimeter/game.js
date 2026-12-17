/**
 * CONDUIT PLANIMETER
 * Phase 20: Complete five-level game integration
 */

const GAME_CONFIG = {
    title: "CONDUIT PLANIMETER",
    subtitle: "PLASMA CONDUIT CONTROL SYSTEM",
    logicalWidth: 1280,
    logicalHeight: 720,
    maxDeltaTime: 0.1,
    particleCount: 42
};

// Grid visibility state definitions
const VISIBILITY_STATES = {
    VISIBLE: "VISIBLE",
    DIMMED: "DIMMED",
    HIDDEN: "HIDDEN"
};

// Configurable darkness & visibility difficulty per level
const VISIBILITY_LEVEL_CONFIG = {
    1: { darknessEnabled: false, darknessAlpha: 0.0, personalRadius: 72, dimmedRevealAlpha: 0.0 },
    2: { darknessEnabled: false, darknessAlpha: 0.0, personalRadius: 72, dimmedRevealAlpha: 0.0 },
    3: { darknessEnabled: true, darknessAlpha: 0.88, personalRadius: 68, dimmedRevealAlpha: 0.34 },
    4: { darknessEnabled: true, darknessAlpha: 0.92, personalRadius: 58, dimmedRevealAlpha: 0.28 },
    5: { darknessEnabled: true, darknessAlpha: 0.95, personalRadius: 50, dimmedRevealAlpha: 0.22 }
};

// Visibility & fog-of-war runtime state
const visibilityState = {
    darknessEnabled: false,
    darknessAlpha: 0,
    personalRadius: 72,
    dimmedRevealAlpha: 0,
    intensity: 0,
    fogCanvas: null,
    fogCtx: null
};
// Grid cell type definitions
const CELL_TYPES = {
    EMPTY: "EMPTY",
    CAPTURED: "CAPTURED",
    WALL: "WALL",
    HAZARD: "HAZARD",
    PLAYER: "PLAYER",
    TRACE: "TRACE"
};

// Movement direction vectors
const DIRECTION_VECTORS = {
    UP: { dr: -1, dc: 0, angle: -Math.PI / 2 },
    DOWN: { dr: 1, dc: 0, angle: Math.PI / 2 },
    LEFT: { dr: 0, dc: -1, angle: Math.PI },
    RIGHT: { dr: 0, dc: 1, angle: 0 }
};

// Predefined substation wall barrier coordinates (leaves center spawn unobstructed)
const INITIAL_WALL_CELLS = [
    [5, 5], [5, 6],
    [5, 13], [5, 14],
    [14, 5], [14, 6],
    [14, 13], [14, 14]
];

const LEVEL4_OBSTACLES = [
    { row: 4, col: 8, type: "RELAY" },
    { row: 4, col: 9, type: "RELAY" },
    { row: 4, col: 10, type: "RELAY" },
    { row: 8, col: 3, type: "BARRIER" },
    { row: 9, col: 3, type: "BARRIER" },
    { row: 10, col: 3, type: "BARRIER" },
    { row: 8, col: 16, type: "POWER" },
    { row: 9, col: 16, type: "POWER" },
    { row: 10, col: 16, type: "POWER" },
    { row: 15, col: 8, type: "DAMAGED" },
    { row: 15, col: 9, type: "DAMAGED" },
    { row: 15, col: 10, type: "DAMAGED" }
];

// Minimal corner pylon walls for Level 1 Training Chamber (beginner-friendly open grid)
const LEVEL1_WALL_CELLS = [
    [3, 3],
    [3, 16],
    [16, 3],
    [16, 16]
];

// Level 1 Training Chamber metadata & settings
const LEVEL1_CONFIG = {
    levelNumber: 1,
    name: "TRAINING CHAMBER",
    difficulty: "EASY",
    description: "Welcome to the Conduit Training Chamber. Learn to control your plasma planimeter, trace boundaries and capture electrical territory.",
    targetPercentage: 20,
    startingLives: 3,
    playerSpeed: 6.0
};

// Level 1 UI & Tutorial state
const level1State = {
    showIntro: false,
    showComplete: false,
    startButtonBounds: { x: 0, y: 0, w: 200, h: 42 },
    nextButtonBounds: { x: 0, y: 0, w: 140, h: 36 },
    replayButtonBounds: { x: 0, y: 0, w: 140, h: 36 },
    menuButtonBounds: { x: 0, y: 0, w: 140, h: 36 }
};

// Level 2 Voltage Passage metadata & settings
const LEVEL2_CONFIG = {
    levelNumber: 2,
    name: "VOLTAGE PASSAGE",
    difficulty: "MEDIUM",
    description: "Enter the Voltage Passage, where unstable electrical energy moves through the substation. Avoid dangerous surges and capture enough territory to proceed.",
    targetPercentage: 30,
    targetCells: 120,
    startingLives: 3,
    playerSpeed: 8.5,
    surgeAlertRadius: 112
};

// Level 2 runtime UI & hazard proximity state
const level2State = {
    showIntro: false,
    showComplete: false,
    surgeAlertActive: false,
    nearestSurgeDist: Infinity,
    voltagePulse: 0,
    startButtonBounds: { x: 0, y: 0, w: 180, h: 40 },
    introMenuButtonBounds: { x: 0, y: 0, w: 180, h: 40 },
    nextButtonBounds: { x: 0, y: 0, w: 140, h: 36 },
    replayButtonBounds: { x: 0, y: 0, w: 140, h: 36 },
    menuButtonBounds: { x: 0, y: 0, w: 140, h: 36 }
};

// Level 3 Shadow Grid metadata & settings
const LEVEL3_CONFIG = {
    levelNumber: 3,
    name: "SHADOW GRID",
    difficulty: "HARD",
    description: "Enter the Shadow Grid, where rotating spotlights reveal only fragments of the substation. Navigate through darkness, avoid electrical surges and capture the required territory.",
    targetPercentage: 40,
    targetCells: 160,
    startingLives: 3,
    playerSpeed: 8.5,
    spotlightSpeed: 0.48,
    spotlightRadius: 370,
    spotlightConeWidth: Math.PI / 3.5,
    surgeAlertRadius: 118
};

// Level 4 Overload Sector metadata & settings
const LEVEL4_CONFIG = {
    levelNumber: 4,
    name: "OVERLOAD SECTOR",
    difficulty: "VERY HARD",
    description: "Welcome to the Overload Sector. The substation is reaching critical voltage. Avoid unstable electrical surges, navigate around obstacles and capture territory before the entire sector becomes uncontrollable.",
    targetPercentage: 50,
    targetCells: 200,
    startingLives: 3,
    playerSpeed: 8.5,
    spotlightSpeed: 0.72,
    spotlightRadius: 342,
    spotlightConeWidth: Math.PI / 5,
    surgeAlertRadius: 132
};

// Level 5 Plasma Core metadata & settings
const LEVEL5_CONFIG = {
    levelNumber: 5,
    name: "PLASMA CORE",
    difficulty: "EXTREME",
    description: "You have reached the Plasma Core, the heart of the unstable substation. Survive the reactor's energy pulses, avoid dangerous electrical surges, navigate the darkness and capture enough territory to stabilize the entire system.",
    targetPercentage: 65,
    targetCells: 260,
    startingLives: 3,
    playerSpeed: 8.5,
    playerSpawnRow: 10,
    playerSpawnCol: 3,
    spotlightSpeed: 1.55,
    spotlightRadius: 320,
    spotlightConeWidth: Math.PI / 6.2,
    surgeAlertRadius: 138,
    reactorPulseInterval: 6.2,
    reactorWarningDuration: 1.3,
    reactorPulseDuration: 1.05,
    reactorDangerRadius: 88
};

const LEVEL_CONFIGS = [
    LEVEL1_CONFIG,
    LEVEL2_CONFIG,
    LEVEL3_CONFIG,
    LEVEL4_CONFIG,
    LEVEL5_CONFIG
];

const LEVEL5_OBSTACLES = [
    { row: 3, col: 7, type: "RELAY" },
    { row: 3, col: 8, type: "RELAY" },
    { row: 3, col: 12, type: "RELAY" },
    { row: 3, col: 13, type: "RELAY" },
    { row: 8, col: 4, type: "BARRIER" },
    { row: 9, col: 4, type: "BARRIER" },
    { row: 10, col: 4, type: "BARRIER" },
    { row: 11, col: 4, type: "BARRIER" },
    { row: 15, col: 8, type: "DAMAGED" },
    { row: 15, col: 9, type: "DAMAGED" },
    { row: 15, col: 10, type: "DAMAGED" },
    { row: 15, col: 11, type: "DAMAGED" },
    { row: 8, col: 9, type: "REACTOR_GUARD" },
    { row: 8, col: 10, type: "REACTOR_GUARD" },
    { row: 12, col: 9, type: "REACTOR_GUARD" },
    { row: 12, col: 10, type: "REACTOR_GUARD" }
];

// Level 3 runtime UI, visibility telemetry & hazard proximity state
const level3State = {
    showIntro: false,
    showComplete: false,
    surgeAlertActive: false,
    nearestSurgeDist: Infinity,
    visibleCellCount: 0,
    discoveredCellCount: 0,
    shadowPulse: 0,
    startButtonBounds: { x: 0, y: 0, w: 172, h: 40 },
    introMenuButtonBounds: { x: 0, y: 0, w: 172, h: 40 },
    nextButtonBounds: { x: 0, y: 0, w: 132, h: 36 },
    replayButtonBounds: { x: 0, y: 0, w: 132, h: 36 },
    menuButtonBounds: { x: 0, y: 0, w: 132, h: 36 }
};

// Level 4 runtime UI, visibility telemetry & overload warning state
const level4State = {
    showIntro: false,
    showComplete: false,
    surgeAlertActive: false,
    nearestSurgeDist: Infinity,
    visibleCellCount: 0,
    discoveredCellCount: 0,
    overloadPulse: 0,
    startButtonBounds: { x: 0, y: 0, w: 172, h: 40 },
    introMenuButtonBounds: { x: 0, y: 0, w: 172, h: 40 },
    nextButtonBounds: { x: 0, y: 0, w: 132, h: 36 },
    replayButtonBounds: { x: 0, y: 0, w: 132, h: 36 },
    menuButtonBounds: { x: 0, y: 0, w: 132, h: 36 }
};

// Level 5 reactor, warning, visibility, and final victory state
const level5State = {
    showIntro: false,
    startButtonBounds: { x: 0, y: 0, w: 190, h: 42 },
    introMenuButtonBounds: { x: 0, y: 0, w: 190, h: 42 },
    playAgainButtonBounds: { x: 0, y: 0, w: 170, h: 40 },
    menuButtonBounds: { x: 0, y: 0, w: 170, h: 40 },
    surgeAlertActive: false,
    nearestSurgeDist: Infinity,
    visibleCellCount: 0,
    discoveredCellCount: 0,
    overloadPulse: 0,
    finalVictory: false,
    showFinalMessage: false,
    finalVictoryTimer: 0,
    finalVictoryStartDarkness: 0,
    victoryWavePhase: 0
};

const plasmaReactor = {
    created: false,
    enabled: false,
    x: 0,
    y: 0,
    coreRadius: 22,
    dangerRadius: LEVEL5_CONFIG.reactorDangerRadius,
    pulseTimer: 0,
    pulseRemaining: 0,
    pulseActive: false,
    warningActive: false,
    pulseCount: 0,
    animationPhase: 0,
    particles: []
};

const PROGRESS_STORAGE_KEY = "conduitPlanimeter.progress.v1";

const TUTORIAL_STEPS = [
    {
        step: 1,
        title: "MOVEMENT",
        instruction: "Use WASD or Arrow Keys to move your plasma core."
    },
    {
        step: 2,
        title: "BOUNDARY TRACING",
        instruction: "Move to a valid boundary position and press SPACE to begin tracing."
    },
    {
        step: 3,
        title: "TRACE YOUR PATH",
        instruction: "Move through the grid to create a closed boundary."
    },
    {
        step: 4,
        title: "CLOSE THE BOUNDARY",
        instruction: "Return to a valid safe boundary position to close your trace."
    },
    {
        step: 5,
        title: "CAPTURE TERRITORY",
        instruction: "Your enclosed area will be calculated and captured automatically."
    },
    {
        step: 6,
        title: "COMPLETE THE OBJECTIVE",
        instruction: "Capture at least 20% of the grid to complete this level."
    }
];

const tutorialState = {
    active: false,
    completed: false,
    skipped: false,
    currentStep: 1,
    totalSteps: 6,
    hasMoved: false,
    hasStartedTrace: false,
    hasTracedPath: false,
    hasClosedLoop: false,
    step5Timer: 0,
    demoTimer: 0,
    skipButtonBounds: { x: 0, y: 0, w: 120, h: 26 }
};

// Centered 20x20 square grid geometry (400 individually addressable cells)
const GRID_LAYOUT = {
    x: 380,
    y: 106,
    size: 520,
    rows: 20,
    cols: 20,
    cellSize: 26
};

// 2D array storing all 20x20 grid cells
let grid = [];

// Plasma-conduit planimeter player state
const player = {
    playerRow: 10,
    playerCol: 10,
    playerX: 0,
    playerY: 0,
    playerSpeed: 8.5, // Grid cells per second
    playerDirection: "IDLE",
    isMoving: false,
    mode: "NORMAL", // "NORMAL" | "TRACING"
    status: "ACTIVE",
    startX: 0,
    startY: 0,
    targetX: 0,
    targetY: 0,
    moveProgress: 1,
    ringAngle: 0,
    pulsePhase: 0,
    blockedTimer: 0,
    blockedDir: "IDLE",
    trail: [],
    plasmaParticles: []
};

// Configurable level surge presets (names & hazard parameters)
const SURGE_LEVEL_CONFIG = {
    1: {
        name: "Training Chamber",
        surges: []
    },
    2: {
        name: "Voltage Passage",
        surges: [
            {
                id: "surge-l2-h1",
                pattern: "HORIZONTAL",
                speed: 82,
                length: 44,
                width: 11,
                waypoints: [{ row: 3, col: 2 }, { row: 3, col: 17 }]
            },
            {
                id: "surge-l2-v1",
                pattern: "VERTICAL",
                speed: 82,
                length: 44,
                width: 11,
                waypoints: [{ row: 2, col: 16 }, { row: 17, col: 16 }]
            }
        ]
    },
    3: {
        name: "Shadow Grid",
        surges: [
            {
                id: "surge-l3-h1",
                pattern: "HORIZONTAL",
                speed: 112,
                length: 48,
                width: 12,
                waypoints: [{ row: 3, col: 1 }, { row: 3, col: 18 }]
            },
            {
                id: "surge-l3-v1",
                pattern: "VERTICAL",
                speed: 108,
                length: 46,
                width: 12,
                waypoints: [{ row: 2, col: 16 }, { row: 17, col: 16 }]
            },
            {
                id: "surge-l3-p1",
                pattern: "PATROL",
                speed: 114,
                length: 48,
                width: 12,
                waypoints: [
                    { row: 16, col: 17 },
                    { row: 16, col: 3 },
                    { row: 8, col: 3 }
                ]
            }
        ]
    },
    4: {
        name: "Overload Sector",
        surges: [
            {
                id: "surge-l4-h1",
                pattern: "HORIZONTAL",
                speed: 144,
                length: 50,
                width: 12,
                waypoints: [{ row: 2, col: 1 }, { row: 2, col: 18 }]
            },
            {
                id: "surge-l4-v1",
                pattern: "VERTICAL",
                speed: 144,
                length: 50,
                width: 12,
                waypoints: [{ row: 1, col: 17 }, { row: 18, col: 17 }]
            },
            {
                id: "surge-l4-p1",
                pattern: "PATROL",
                speed: 136,
                length: 46,
                width: 12,
                waypoints: [
                    { row: 7, col: 7 },
                    { row: 7, col: 12 },
                    { row: 12, col: 12 },
                    { row: 12, col: 7 }
                ]
            },
            {
                id: "surge-l4-h2",
                pattern: "HORIZONTAL",
                speed: 148,
                length: 50,
                width: 12,
                waypoints: [{ row: 17, col: 18 }, { row: 17, col: 1 }]
            }
        ]
    },
    5: {
        name: "Plasma Core",
        surges: [
            {
                id: "surge-l5-h1",
                pattern: "HORIZONTAL",
                speed: 176,
                length: 52,
                width: 13,
                waypoints: [{ row: 2, col: 1 }, { row: 2, col: 18 }]
            },
            {
                id: "surge-l5-h2",
                pattern: "HORIZONTAL",
                speed: 176,
                length: 52,
                width: 13,
                waypoints: [{ row: 17, col: 18 }, { row: 17, col: 1 }]
            },
            {
                id: "surge-l5-v1",
                pattern: "VERTICAL",
                speed: 172,
                length: 50,
                width: 13,
                waypoints: [{ row: 1, col: 2 }, { row: 18, col: 2 }]
            },
            {
                id: "surge-l5-v2",
                pattern: "VERTICAL",
                speed: 172,
                length: 50,
                width: 13,
                waypoints: [{ row: 18, col: 17 }, { row: 1, col: 17 }]
            },
            {
                id: "surge-l5-p1",
                pattern: "LOOP",
                speed: 168,
                length: 48,
                width: 13,
                waypoints: [
                    { row: 6, col: 6 },
                    { row: 6, col: 13 },
                    { row: 13, col: 13 },
                    { row: 13, col: 6 }
                ]
            }
        ]
    }
};

// Managed array of active moving electrical surges
let surges = [];
let nextSurgeCounter = 1;
// Player health, lives, invulnerability & damage effects state
const healthState = {
    playerLives: 3,
    maxPlayerLives: 3,
    playerHealth: 100,
    isPlayerDamaged: false,
    isPlayerInvulnerable: false,
    damageCooldown: 2.0, // Configurable invulnerability duration in seconds
    damageAnimationTimer: 0,
    invulnerabilityTimer: 0,
    screenFlashTimer: 0,
    screenShakeTimer: 0,
    lifeLossAnimTimer: 0,
    damageParticles: [],
    restartButtonBounds: { x: 0, y: 0, w: 160, h: 36 },
    menuButtonBounds: { x: 0, y: 0, w: 160, h: 36 }
};

// Configurable level territory completion targets (%)
const LEVEL_TARGETS = {
    1: 20,
    2: 30,
    3: 40,
    4: 50,
    5: 65
};

const SCORING_CONFIG = {
    pointsPerCell: 10,
    largeCaptureThreshold: 25,
    largeCaptureBonus: 50
};

// Configurable rotating spotlight settings per level
const SPOTLIGHT_LEVEL_CONFIG = {
    1: { enabled: false, speed: 0, direction: 1, radius: 370, coneWidth: Math.PI / 3.5 },
    2: { enabled: false, speed: 0, direction: 1, radius: 370, coneWidth: Math.PI / 3.5 },
    3: { enabled: true, speed: 0.45, direction: 1, radius: 370, coneWidth: Math.PI / 3.5 },
    4: { enabled: true, speed: 0.85, direction: -1, radius: 350, coneWidth: Math.PI / 4.2 },
    5: { enabled: true, speed: 1.55, direction: 1, radius: 320, coneWidth: Math.PI / 6.2 }
};

// Rotating spotlight state
const spotlight = {
    spotlightEnabled: false,
    spotlightAngle: 0,
    spotlightRotationSpeed: 0.45,
    spotlightRadius: 370,
    spotlightConeWidth: Math.PI / 3.5,
    spotlightDirection: 1, // 1 = clockwise, -1 = anticlockwise
    spotlightPositionX: GRID_LAYOUT.x + GRID_LAYOUT.size / 2,
    spotlightPositionY: GRID_LAYOUT.y + GRID_LAYOUT.size / 2,
    intensity: 0,
    pulsePhase: 0,
    beamParticles: []
};

// Core gameplay state variables
const gameState = {
    gameRunning: true,
    gamePaused: false,
    isGameOver: false,
    isVictory: false,
    soundEnabled: true,
    currentLevel: 1,
    unlockedLevel: 1,
    playerPosition: { x: 0, y: 0 },
    score: 0,
    territoryPercentage: 0,
    lives: 3,
    completedGame: false,
    lastCalculatedArea: null
};

const settingsState = {
    masterVolume: 0.8,
    musicVolume: 0.35,
    sfxVolume: 0.75,
    muted: false,
    tutorialHints: true,
    screenShake: true,
    visualEffects: true
};

const progressState = {
    completedLevels: [],
    bestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    totalScore: 0,
    achievements: []
};

const uiState = {
    screen: "MAIN_MENU",
    settingsReturnScreen: "MAIN_MENU",
    buttons: {},
    sliders: {},
    hoveredButton: "",
    focusedButton: "",
    menuPulse: 0,
    achievementQueue: [],
    activeAchievement: null,
    achievementTimer: 0
};

const audioState = {
    context: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    musicNodes: [],
    desiredTrack: "menu",
    activeTrack: "",
    audioWarningShown: false,
    lastMovementSoundAt: -Infinity
};

const ACHIEVEMENT_DEFINITIONS = {
    firstCapture: { title: "FIRST CAPTURE", description: "Capture your first territory." },
    gridMaster: { title: "GRID MASTER", description: "Capture 20% territory." },
    voltageSurvivor: { title: "VOLTAGE SURVIVOR", description: "Complete Voltage Passage." },
    shadowExplorer: { title: "SHADOW EXPLORER", description: "Complete Shadow Grid." },
    overloadBreaker: { title: "OVERLOAD BREAKER", description: "Complete Overload Sector." },
    plasmaChampion: { title: "PLASMA CHAMPION", description: "Complete Plasma Core." }
};

// Territory capture & scoring state
const territoryState = {
    totalGridCells: GRID_LAYOUT.rows * GRID_LAYOUT.cols,
    capturedCells: 0,
    capturedPercentage: 0,
    animatedPercentage: 0,
    currentScore: 0,
    newlyCapturedCells: 0,
    previousCapturedCells: 0,
    lastCapturedArea: 0,
    lastCaptureBonus: 0,
    recentCells: [],
    captureAnimTimer: 0,
    captureAnimDuration: 0.9,
    waveCenterX: 0,
    waveCenterY: 0,
    waveMaxRadius: 0,
    captureParticles: [],
    levelCompleted: false,
    victoryTimer: 0
};

// Exact polygon area calculation state & preview animation
const areaState = {
    area: 0,
    animatedArea: 0,
    perimeter: 0,
    vertexCount: 0,
    percentage: 0,
    status: "READY", // "READY" | "SUCCESS" | "INVALID"
    vertices: [],
    centerX: 0,
    centerY: 0,
    previewTimer: 0,
    previewDuration: 4.0
};

// Boundary tracing system state
const traceState = {
    isTracing: false,
    path: [],
    startPoint: null,
    safeOrigin: null,
    closingPoint: null,
    closingTimer: 0,
    completedPath: [],
    failedPath: [],
    failureTimer: 0,
    minLoopLength: 4,
    trailParticles: [],
    feedbackMessage: "",
    feedbackType: "INFO", // "INFO" | "SUCCESS" | "ERROR"
    feedbackTimer: 0
};

// Advanced input configuration and runtime state
const inputSettings = {
    keyboardEnabled: true,
    mouseEnabled: true,
    movementRepeatDelay: 0.14,
    movementAnimationSpeed: 8.5,
    currentInputMethod: "KEYBOARD"
};

// Rendering engine and animation state
const engine = {
    canvas: null,
    ctx: null,
    viewportWidth: 0,
    viewportHeight: 0,
    dpr: 1,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    lastTimestamp: 0,
    elapsedTime: 0,
    fadeAlpha: 0.2,
    animationFrameId: null,
    particles: [],
    sparks: [],
    sparkTimer: 0,
    hoveredCell: null,
    selectedCell: null,
    invalidCell: null,
    invalidCellTimer: 0,
    statusNotice: "",
    statusNoticeTimer: 0,
    titleFade: 0.16,
    activeKeys: [],
    repeatTimer: 0,
    inputInitialized: false
};

// Precomputed static substation machinery placements (avoids per-frame allocations)
const POWER_GENERATORS = [
    { x: 64, y: 78, w: 136, h: 128, phase: 0.0 },
    { x: 64, y: 506, w: 136, h: 128, phase: 1.4 },
    { x: 1080, y: 78, w: 136, h: 128, phase: 0.7 },
    { x: 1080, y: 506, w: 136, h: 128, phase: 2.1 }
];

const RELAY_MACHINES = [
    { x: 214, y: 92, w: 116, h: 110, phase: 0.2 },
    { x: 214, y: 510, w: 116, h: 110, phase: 1.7 },
    { x: 950, y: 92, w: 116, h: 110, phase: 0.9 },
    { x: 950, y: 510, w: 116, h: 110, phase: 2.5 }
];

const CONTROL_TERMINALS = [
    { x: 64, y: 268, w: 128, h: 176, label: "SYS-A1 // 480kV", phase: 0.0 },
    { x: 1088, y: 268, w: 128, h: 176, label: "SYS-B2 // 480kV", phase: 1.8 }
];

const MAINTENANCE_PANELS = [
    { x: 214, y: 278, w: 114, h: 156, side: "left" },
    { x: 952, y: 278, w: 114, h: 156, side: "right" }
];

const SUPPORT_PILLARS = [
    { x: 48, y: 54, w: 22, h: 28 },
    { x: 320, y: 54, w: 22, h: 28 },
    { x: 938, y: 54, w: 22, h: 28 },
    { x: 1210, y: 54, w: 22, h: 28 },
    { x: 48, y: 650, w: 22, h: 28 },
    { x: 320, y: 650, w: 22, h: 28 },
    { x: 938, y: 650, w: 22, h: 28 },
    { x: 1210, y: 650, w: 22, h: 28 }
];

// Plasma pipe routes feeding from generators and relay machines into the grid trench
const CONDUIT_ROUTES = [
    // Upper left generator -> relay -> trench
    [
        { x: 200, y: 142 },
        { x: 214, y: 142 }
    ],
    [
        { x: 272, y: 202 },
        { x: 272, y: 230 },
        { x: 356, y: 230 }
    ],
    // Lower left generator -> relay -> trench
    [
        { x: 200, y: 570 },
        { x: 214, y: 570 }
    ],
    [
        { x: 272, y: 510 },
        { x: 272, y: 482 },
        { x: 356, y: 482 }
    ],
    // Left center control busbar -> trench
    [
        { x: 192, y: 356 },
        { x: 214, y: 356 }
    ],
    [
        { x: 328, y: 356 },
        { x: 356, y: 356 }
    ],
    // Upper right generator -> relay -> trench
    [
        { x: 1080, y: 142 },
        { x: 1066, y: 142 }
    ],
    [
        { x: 1008, y: 202 },
        { x: 1008, y: 230 },
        { x: 924, y: 230 }
    ],
    // Lower right generator -> relay -> trench
    [
        { x: 1080, y: 570 },
        { x: 1066, y: 570 }
    ],
    [
        { x: 1008, y: 510 },
        { x: 1008, y: 482 },
        { x: 924, y: 482 }
    ],
    // Right center control busbar -> trench
    [
        { x: 1088, y: 356 },
        { x: 1066, y: 356 }
    ],
    [
        { x: 952, y: 356 },
        { x: 924, y: 356 }
    ],
    // Top and bottom vertical plasma feeders into the grid perimeter
    [
        { x: 512, y: 54 },
        { x: 512, y: 94 },
        { x: 640, y: 94 },
        { x: 640, y: 106 }
    ],
    [
        { x: 768, y: 54 },
        { x: 768, y: 94 },
        { x: 640, y: 94 },
        { x: 640, y: 106 }
    ],
    [
        { x: 512, y: 678 },
        { x: 512, y: 638 },
        { x: 640, y: 638 },
        { x: 640, y: 626 }
    ],
    [
        { x: 768, y: 678 },
        { x: 768, y: 638 },
        { x: 640, y: 638 },
        { x: 640, y: 626 }
    ]
];

// Secondary flexible power cables connecting floor bays
const CABLE_ROUTES = [
    [{ x: 128, y: 206 }, { x: 128, y: 268 }],
    [{ x: 128, y: 444 }, { x: 128, y: 506 }],
    [{ x: 1148, y: 206 }, { x: 1148, y: 268 }],
    [{ x: 1148, y: 444 }, { x: 1148, y: 506 }],
    [{ x: 272, y: 434 }, { x: 272, y: 462 }, { x: 356, y: 462 }],
    [{ x: 1008, y: 434 }, { x: 1008, y: 462 }, { x: 924, y: 462 }]
];

// Glowing power junctions & spark emission points
const SPARK_JUNCTIONS = [
    { x: 272, y: 230 },
    { x: 272, y: 482 },
    { x: 356, y: 356 },
    { x: 1008, y: 230 },
    { x: 1008, y: 482 },
    { x: 924, y: 356 },
    { x: 640, y: 94 },
    { x: 640, y: 638 }
];

// Warning & beacon light positions
const WARNING_LIGHTS = [
    { x: 59, y: 68, color: "249, 115, 22", radius: 4.0, phase: 0.0 },
    { x: 1221, y: 68, color: "249, 115, 22", radius: 4.0, phase: 1.6 },
    { x: 59, y: 664, color: "249, 115, 22", radius: 4.0, phase: 0.8 },
    { x: 1221, y: 664, color: "249, 115, 22", radius: 4.0, phase: 2.4 },
    { x: 331, y: 68, color: "245, 158, 11", radius: 3.2, phase: 1.1 },
    { x: 949, y: 68, color: "245, 158, 11", radius: 3.2, phase: 2.7 },
    { x: 356, y: 82, color: "56, 189, 248", radius: 3.5, phase: 0.4 },
    { x: 924, y: 82, color: "56, 189, 248", radius: 3.5, phase: 2.0 },
    { x: 356, y: 650, color: "56, 189, 248", radius: 3.5, phase: 1.2 },
    { x: 924, y: 650, color: "56, 189, 248", radius: 3.5, phase: 2.8 }
];

/**
 * Initializes the Canvas element, 2D context, environment particles,
 * resize listener, and continuous requestAnimationFrame game loop.
 */
function initGame() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
        console.error("Engine Error: Canvas element with ID 'gameCanvas' was not found.");
        return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        console.error("Engine Error: Unable to acquire 2D rendering context.");
        return;
    }

    engine.canvas = canvas;
    engine.ctx = ctx;

    loadGameProgress();
    createGrid();
    createPlayer();
    initializeHealthSystem();
    initializeSpotlight();
    initializeVisibilitySystem();
    initializeSurges();
    initParticles();

    window.removeEventListener("resize", resizeCanvas);
    window.addEventListener("resize", resizeCanvas);
    initializeInput();

    if (gameState.currentLevel === 1) {
        initializeLevel1();
    }
    level1State.showIntro = false;
    gameState.gameRunning = false;
    uiState.screen = "MAIN_MENU";
    setMusicScene("menu");

    resizeCanvas();

    engine.lastTimestamp = performance.now();
    engine.animationFrameId = window.requestAnimationFrame(gameLoop);
}

/**
 * Initializes Level 1 (Training Chamber) and shows the Level 1 introduction screen.
 */
function initializeLevel1() {
    gameState.currentLevel = 1;
    uiState.screen = "GAME";
    setMusicScene("level1");
    configureLevel1();
    level1State.showIntro = true;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    level4State.showIntro = false;
    level4State.showComplete = false;
    level5State.showIntro = false;
    level5State.finalVictory = false;
    gameState.gameRunning = false;
    player.status = "STANDBY";
}

/**
 * Applies Level 1 beginner-friendly settings: 20x20 grid, 20% target, 3 lives,
 * no electrical surges, no spotlight, no darkness, minimal walls, slower speed.
 */
function configureLevel1() {
    inputSettings.movementAnimationSpeed = LEVEL1_CONFIG.playerSpeed;
    player.playerSpeed = LEVEL1_CONFIG.playerSpeed;

    initializeHealthSystem();
    resetTerritoryState(true);
    createGrid();
    createPlayer();
    setSpotlightForLevel(1);
    resetSpotlight();
    setVisibilityForLevel(1);
    resetVisibility();
    configureSurgesForLevel(1);
    initializeTutorial();
}

/**
 * Starts Level 1 gameplay from the introduction screen and activates the tutorial.
 */
function startLevel1() {
    level1State.showIntro = false;
    level1State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";

    initializeTutorial();
    showStatusNotice("TRAINING CHAMBER ACTIVE");
}

/**
 * Restarts Level 1 cleanly (resets player, 3 lives, score for current attempt,
 * captured territory, active traces, tutorial progress, and keeps unlocked levels).
 */
function restartLevel1() {
    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;

    gameState.currentLevel = 1;
    configureLevel1();
    level1State.showIntro = false;
    level1State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";

    resizeGrid();
    showStatusNotice("LEVEL 01 RESTARTED");
}

/**
 * Initializes the step-by-step interactive tutorial state.
 */
function initializeTutorial() {
    if (!settingsState.tutorialHints) {
        tutorialState.active = false;
        tutorialState.completed = false;
        tutorialState.skipped = true;
        return;
    }
    tutorialState.active = true;
    tutorialState.completed = false;
    tutorialState.skipped = false;
    tutorialState.currentStep = 1;
    tutorialState.hasMoved = false;
    tutorialState.hasStartedTrace = false;
    tutorialState.hasTracedPath = false;
    tutorialState.hasClosedLoop = false;
    tutorialState.step5Timer = 0;
    tutorialState.demoTimer = 0;
}

/**
 * Advances the interactive tutorial to the next step (up to Step 6).
 */
function advanceTutorialStep() {
    if (!tutorialState.active || tutorialState.skipped) {
        return;
    }

    if (tutorialState.currentStep < tutorialState.totalSteps) {
        tutorialState.currentStep++;
        if (tutorialState.currentStep === 5) {
            tutorialState.step5Timer = 2.8;
        }
    } else {
        tutorialState.completed = true;
        tutorialState.active = false;
    }
}

/**
 * Skips the interactive tutorial while keeping Level 1 playable.
 */
function skipTutorial() {
    tutorialState.skipped = true;
    tutorialState.active = false;
    showStatusNotice("TUTORIAL SKIPPED");
}

/**
 * Updates interactive tutorial step progression based on live player actions.
 * @param {number} deltaTime
 */
function updateTutorial(deltaTime) {
    if (!settingsState.tutorialHints || !tutorialState.active || tutorialState.skipped || gameState.currentLevel !== 1 || level1State.showIntro) {
        return;
    }

    tutorialState.demoTimer += deltaTime;

    switch (tutorialState.currentStep) {
        case 1:
            if (tutorialState.hasMoved) {
                advanceTutorialStep();
            }
            break;
        case 2:
            if (traceState.isTracing || tutorialState.hasStartedTrace) {
                tutorialState.hasStartedTrace = true;
                advanceTutorialStep();
            }
            break;
        case 3:
            if (traceState.isTracing && traceState.path.length >= 3) {
                tutorialState.hasTracedPath = true;
                advanceTutorialStep();
            } else if (territoryState.capturedCells > 0) {
                // Player completed a full loop quickly; advance through to capture step
                tutorialState.hasTracedPath = true;
                tutorialState.hasClosedLoop = true;
                tutorialState.currentStep = 5;
                tutorialState.step5Timer = 2.8;
            }
            break;
        case 4:
            if (territoryState.capturedCells > 0 || tutorialState.hasClosedLoop) {
                tutorialState.hasClosedLoop = true;
                advanceTutorialStep();
            }
            break;
        case 5:
            tutorialState.step5Timer -= deltaTime;
            if (tutorialState.step5Timer <= 0) {
                advanceTutorialStep();
            }
            break;
        case 6:
            if (territoryState.capturedPercentage >= LEVEL1_CONFIG.targetPercentage) {
                tutorialState.completed = true;
                tutorialState.active = false;
            }
            break;
        default:
            break;
    }
}

/**
 * Checks Level 1 (20% = 80 cells) completion condition.
 * @returns {boolean}
 */
function checkLevel1Completion() {
    if (gameState.currentLevel !== 1) {
        return false;
    }
    return checkLevelCompletion();
}

/**
 * Initializes Level 2 (Voltage Passage) and displays its introduction screen.
 */
function initializeLevel2() {
    gameState.currentLevel = 2;
    uiState.screen = "GAME";
    setMusicScene("level2");
    configureLevel2();
    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = true;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    level4State.showIntro = false;
    level4State.showComplete = false;
    level5State.showIntro = false;
    level5State.finalVictory = false;
    gameState.gameRunning = false;
    player.status = "STANDBY";
}

/**
 * Configures Level 2 settings: 20x20 grid, 30% target, 3 lives,
 * normal player speed, electrical surges enabled, spotlight & darkness disabled.
 */
function configureLevel2() {
    inputSettings.movementAnimationSpeed = LEVEL2_CONFIG.playerSpeed;
    player.playerSpeed = LEVEL2_CONFIG.playerSpeed;

    tutorialState.active = false;
    level2State.surgeAlertActive = false;
    level2State.nearestSurgeDist = Infinity;

    initializeHealthSystem();
    resetTerritoryState(true);
    createGrid();
    createPlayer();
    setSpotlightForLevel(2);
    resetSpotlight();
    setVisibilityForLevel(2);
    resetVisibility();
    spawnLevel2Surges();
}

/**
 * Spawns Level 2 horizontal and vertical electrical surges using Phase 13 system.
 */
function spawnLevel2Surges() {
    configureSurgesForLevel(2);
}

/**
 * Starts Level 2 gameplay from the introduction screen.
 */
function startLevel2() {
    level2State.showIntro = false;
    level2State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";
    showStatusNotice("VOLTAGE PASSAGE ACTIVE");
}

/**
 * Restarts Level 2 cleanly (restores 3 lives, resets player, score, territory,
 * surges, active traces, and damage timers while preserving unlocked levels).
 */
function restartLevel2() {
    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;

    gameState.currentLevel = 2;
    configureLevel2();
    level2State.showIntro = false;
    level2State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";

    resizeGrid();
    showStatusNotice("LEVEL 02 RESTARTED");
}

/**
 * Updates Level 2 voltage proximity alert and animated electrical indicators.
 * @param {number} deltaTime
 */
function updateLevel2(deltaTime) {
    if (gameState.currentLevel !== 2 || level2State.showIntro) {
        return;
    }

    level2State.voltagePulse += deltaTime * 4.5;

    let minDist = Infinity;
    for (const surge of surges) {
        if (!surge.active) {
            continue;
        }
        const d = Math.hypot(player.playerX - surge.x, player.playerY - surge.y);
        if (d < minDist) {
            minDist = d;
        }
    }

    level2State.nearestSurgeDist = minDist;
    level2State.surgeAlertActive = minDist <= LEVEL2_CONFIG.surgeAlertRadius;
}

/**
 * Draws Level 2 glowing hazard patrol corridors, endpoint warning markers,
 * wing voltage meters, and subtle nearby-surge danger screen glow.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawLevel2(ctx = engine.ctx) {
    if (gameState.currentLevel !== 2) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(level2State.voltagePulse);

    ctx.save();

    // 1. Glowing hazard path rails and endpoint warning beacons inside the grid
    for (const surge of surges) {
        if (surge.path.length < 2) {
            continue;
        }

        ctx.strokeStyle = `rgba(59, 130, 246, ${0.18 + pulse * 0.1})`;
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -(engine.elapsedTime * 24);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(surge.path[0].x, surge.path[0].y);
        for (let i = 1; i < surge.path.length; i++) {
            ctx.lineTo(surge.path[i].x, surge.path[i].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Amber warning nodes at patrol endpoints
        for (const wp of surge.path) {
            ctx.fillStyle = `rgba(249, 115, 22, ${0.45 + pulse * 0.35})`;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 2. Animated voltage overload indicators on left & right substation wings
    const gaugeXLeft = 72;
    const gaugeXRight = 1094;
    const gaugeY = 226;
    const voltageRatio = level2State.surgeAlertActive ? 0.85 + pulse * 0.15 : 0.45 + pulse * 0.2;

    for (const gx of [gaugeXLeft, gaugeXRight]) {
        ctx.fillStyle = "rgba(8, 18, 38, 0.88)";
        ctx.fillRect(gx, gaugeY, 114, 24);
        ctx.strokeStyle = level2State.surgeAlertActive ? "rgba(249, 115, 22, 0.75)" : "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(gx, gaugeY, 114, 24);

        ctx.fillStyle = level2State.surgeAlertActive ? "rgba(249, 115, 22, 0.72)" : "rgba(34, 211, 238, 0.65)";
        ctx.fillRect(gx + 6, gaugeY + 14, 102 * voltageRatio, 5);

        ctx.font = '700 8.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = level2State.surgeAlertActive ? "#fdba74" : "#7dd3fc";
        ctx.fillText(level2State.surgeAlertActive ? "SURGE PROXIMITY!" : "BUS VOLTAGE: HIGH", gx + 6, gaugeY + 8);
    }

    // 3. Subtle nearby-surge proximity warning glow around grid border
    if (level2State.surgeAlertActive && !level2State.showIntro && !gameState.isGameOver) {
        const alertAlpha = 0.14 + pulse * 0.14;
        ctx.strokeStyle = `rgba(249, 115, 22, ${alertAlpha * 2.4})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(GRID_LAYOUT.x - 2, GRID_LAYOUT.y - 2, GRID_LAYOUT.size + 4, GRID_LAYOUT.size + 4);
    }

    ctx.restore();
}

/**
 * Renders the Level 2 (Voltage Passage) introduction screen before gameplay starts.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel2Introduction(ctx = engine.ctx) {
    if (!level2State.showIntro || gameState.currentLevel !== 2) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3.0);
    const cx = GAME_CONFIG.logicalWidth / 2;
    const cy = GAME_CONFIG.logicalHeight / 2;
    const boxW = 550;
    const boxH = 324;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;

    ctx.save();

    ctx.fillStyle = "rgba(2, 6, 16, 0.76)";
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);

    ctx.fillStyle = "rgba(5, 14, 34, 0.96)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.65 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.75)";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("LEVEL 02  â€¢  DIFFICULTY: MEDIUM", cx, boxY + 34);

    ctx.font = '700 30px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#f0f9ff";
    ctx.fillText(LEVEL2_CONFIG.name, cx, boxY + 68);

    ctx.font = '400 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#bae6fd";
    ctx.fillText("Enter the Voltage Passage, where unstable electrical energy moves", cx, boxY + 108);
    ctx.fillText("through the substation. Avoid dangerous surges and capture enough territory.", cx, boxY + 128);

    ctx.fillStyle = "rgba(10, 25, 54, 0.85)";
    ctx.fillRect(boxX + 44, boxY + 154, boxW - 88, 76);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 44, boxY + 154, boxW - 88, 76);

    ctx.font = '600 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`OBJECTIVE: Capture ${LEVEL2_CONFIG.targetPercentage}% of the grid (${LEVEL2_CONFIG.targetCells} / 400 cells)`, cx, boxY + 174);
    ctx.fillStyle = "#fb923c";
    ctx.fillText("HAZARD: Moving electrical surges", cx, boxY + 196);
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(`STARTING LIVES: ${LEVEL2_CONFIG.startingLives}`, cx, boxY + 218);

    // START LEVEL & MAIN MENU buttons
    const btnW = 172;
    const btnH = 40;
    const gap = 18;
    const startX = cx - btnW - gap / 2;
    const menuX = cx + gap / 2;
    const btnY = boxY + 254;

    level2State.startButtonBounds = { x: startX, y: btnY, w: btnW, h: btnH };
    level2State.introMenuButtonBounds = { x: menuX, y: btnY, w: btnW, h: btnH };

    ctx.fillStyle = `rgba(14, 116, 214, ${0.44 + pulse * 0.16})`;
    ctx.fillRect(startX, btnY, btnW, btnH);
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 + pulse * 0.15})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(startX, btnY, btnW, btnH);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(30, 41, 59, 0.8)";
    ctx.fillRect(menuX, btnY, btnW, btnH);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(menuX, btnY, btnW, btnH);

    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("START LEVEL", startX + btnW / 2, btnY + btnH / 2);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("MAIN MENU", menuX + btnW / 2, btnY + btnH / 2);

    ctx.restore();
}

/**
 * Checks Level 2 (30% = 120 cells) completion condition.
 * @returns {boolean}
 */
function checkLevel2Completion() {
    if (gameState.currentLevel !== 2) {
        return false;
    }
    return checkLevelCompletion();
}

/**
 * Renders the Level 2 Completion Screen with final score, territory %,
 * captured cell count, remaining lives, and NEXT/REPLAY/MENU buttons.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel2Complete(ctx = engine.ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(territoryState.victoryTimer * 4);
    const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    const boxW = 480;
    const boxH = 250;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;

    ctx.save();

    ctx.fillStyle = "rgba(3, 12, 28, 0.94)";
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = `rgba(52, 211, 153, ${0.7 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(52, 211, 153, 0.85)";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '700 26px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("LEVEL 02 COMPLETED!", cx, boxY + 40);

    ctx.font = '500 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#a7f3d0";
    ctx.fillText("Congratulations! Voltage Passage surge corridors stabilized.", cx, boxY + 70);

    ctx.font = '600 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText(
        `FINAL SCORE: ${territoryState.currentScore}   â€¢   TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}%`,
        cx,
        boxY + 106
    );
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(
        `CAPTURED CELLS: ${territoryState.capturedCells} / ${territoryState.totalGridCells}   â€¢   LIVES: ${healthState.playerLives} / ${healthState.maxPlayerLives}`,
        cx,
        boxY + 132
    );
    ctx.font = '600 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#34d399";
    ctx.fillText("LEVEL 3: SHADOW GRID UNLOCKED", cx, boxY + 156);

    const btnW = 132;
    const btnH = 36;
    const gap = 14;
    const startX = cx - (btnW * 3 + gap * 2) / 2;
    const btnY = boxY + 186;

    const buttons = [
        { label: "NEXT LEVEL", boundsKey: "nextButtonBounds", fill: "rgba(16, 185, 129, 0.35)", stroke: "#34d399" },
        { label: "REPLAY LEVEL", boundsKey: "replayButtonBounds", fill: "rgba(14, 116, 214, 0.35)", stroke: "#38bdf8" },
        { label: "MAIN MENU", boundsKey: "menuButtonBounds", fill: "rgba(30, 41, 59, 0.75)", stroke: "#94a3b8" }
    ];

    ctx.font = '700 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    for (let i = 0; i < buttons.length; i++) {
        const b = buttons[i];
        const bx = startX + i * (btnW + gap);
        level2State[b.boundsKey] = { x: bx, y: btnY, w: btnW, h: btnH };

        ctx.fillStyle = b.fill;
        ctx.fillRect(bx, btnY, btnW, btnH);
        ctx.strokeStyle = b.stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, btnY, btnW, btnH);

        ctx.fillStyle = "#f0f9ff";
        ctx.fillText(b.label, bx + btnW / 2, btnY + btnH / 2);
    }

    ctx.restore();
}

/**
 * Renders Level 2 surge warning badge inside the HUD when Level 2 is active.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function updateLevel2HUD(ctx = engine.ctx) {
    if (gameState.currentLevel !== 2 || level2State.showIntro) {
        return;
    }

    if (level2State.surgeAlertActive) {
        const pulse = 0.5 + 0.5 * Math.sin(level2State.voltagePulse * 2);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '700 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = `rgba(251, 146, 60, ${0.7 + pulse * 0.3})`;
        ctx.fillText("âš  ACTIVE SURGE WARNING â€” EVADE CONDUIT ARCS", GAME_CONFIG.logicalWidth / 2, 68);
        ctx.restore();
    }
}

/**
 * Initializes Level 3 (Shadow Grid) and displays its introduction screen.
 */
function initializeLevel3() {
    gameState.currentLevel = 3;
    uiState.screen = "GAME";
    setMusicScene("level3");
    configureLevel3();
    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level4State.showIntro = false;
    level4State.showComplete = false;
    level5State.showIntro = false;
    level5State.finalVictory = false;
    level3State.showIntro = true;
    level3State.showComplete = false;
    gameState.gameRunning = false;
    player.status = "STANDBY";
}

/**
 * Configures Level 3 settings: 20x20 grid, 40% target (160 cells), 3 lives,
 * normal player speed, rotating spotlight, darkness, fog of war, and 3 electrical surges.
 */
function configureLevel3() {
    inputSettings.movementAnimationSpeed = LEVEL3_CONFIG.playerSpeed;
    player.playerSpeed = LEVEL3_CONFIG.playerSpeed;

    tutorialState.active = false;
    level3State.surgeAlertActive = false;
    level3State.nearestSurgeDist = Infinity;
    level3State.visibleCellCount = 0;
    level3State.discoveredCellCount = 0;

    initializeHealthSystem();
    resetTerritoryState(true);
    createGrid();
    createPlayer();
    configureLevel3Spotlight();
    configureLevel3Visibility();
    configureLevel3Surges();
}

/**
 * Configures and resets the Phase 11 rotating spotlight system for Level 3.
 */
function configureLevel3Spotlight() {
    setSpotlightForLevel(3);
    spotlight.spotlightRotationSpeed = LEVEL3_CONFIG.spotlightSpeed;
    spotlight.spotlightRadius = LEVEL3_CONFIG.spotlightRadius;
    spotlight.spotlightConeWidth = LEVEL3_CONFIG.spotlightConeWidth;
    spotlight.spotlightAngle = 0;
    spotlight.pulsePhase = 0;
    spotlight.spotlightEnabled = true;
    spotlight.intensity = 1;
}

/**
 * Configures and resets the Phase 12 darkness and fog-of-war visibility system for Level 3.
 */
function configureLevel3Visibility() {
    setVisibilityForLevel(3);
    resetVisibility();
}

/**
 * Configures and spawns Level 3 horizontal, vertical, and patrol electrical surges.
 */
function configureLevel3Surges() {
    nextSurgeCounter = 1;
    configureSurgesForLevel(3);
}

/**
 * Starts Level 3 gameplay from the introduction screen.
 */
function startLevel3() {
    level3State.showIntro = false;
    level3State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";
    showStatusNotice("SHADOW GRID ACTIVE");
}

/**
 * Restarts Level 3 cleanly (restores 3 lives, resets player, score, captured territory,
 * spotlight angle, discovered visibility, electrical surges, active traces, and damage timers
 * while preserving previously unlocked levels).
 */
function restartLevel3() {
    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;

    gameState.currentLevel = 3;
    configureLevel3();
    level3State.showIntro = false;
    level3State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";

    resizeGrid();
    showStatusNotice("LEVEL 03 RESTARTED");
}

/**
 * Updates Level 3 proximity surge warning and live visibility cell counters.
 * @param {number} deltaTime
 */
function updateLevel3(deltaTime) {
    if (gameState.currentLevel !== 3 || level3State.showIntro) {
        return;
    }

    level3State.shadowPulse += deltaTime * 4.0;

    let minDist = Infinity;
    for (const surge of surges) {
        if (!surge.active) {
            continue;
        }
        const d = Math.hypot(player.playerX - surge.x, player.playerY - surge.y);
        if (d < minDist) {
            minDist = d;
        }
    }

    level3State.nearestSurgeDist = minDist;
    level3State.surgeAlertActive = minDist <= LEVEL3_CONFIG.surgeAlertRadius;

    let visibleCount = 0;
    let discoveredCount = 0;
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            if (grid[r][c].isCurrentlyVisible) {
                visibleCount++;
            }
            if (grid[r][c].isDiscovered) {
                discoveredCount++;
            }
        }
    }
    level3State.visibleCellCount = visibleCount;
    level3State.discoveredCellCount = discoveredCount;
}

/**
 * Draws Level 3 dark futuristic substation highlights: visible-only surge waypoint beacons,
 * illuminated plasma conduit shimmer, and localized electrical warning glow near active surges
 * without revealing hidden environmental details unfairly.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawLevel3(ctx = engine.ctx) {
    if (gameState.currentLevel !== 3) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(level3State.shadowPulse);
    const sx = spotlight.spotlightPositionX;
    const sy = spotlight.spotlightPositionY;

    ctx.save();

    // Subtle futuristic azimuth ring around spotlight emitter in the center of the Shadow Grid
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.12 + pulse * 0.08})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw patrol endpoint warning beacons ONLY when revealed by spotlight or player aura
    for (const surge of surges) {
        if (!surge.active || surge.path.length < 2) {
            continue;
        }

        for (const wp of surge.path) {
            const inSpotlight = isPointInsideSpotlight(wp.x, wp.y);
            const inAura = Math.hypot(wp.x - player.playerX, wp.y - player.playerY) <= visibilityState.personalRadius;
            if (inSpotlight || inAura) {
                ctx.fillStyle = `rgba(249, 115, 22, ${0.42 + pulse * 0.35})`;
                ctx.beginPath();
                ctx.arc(wp.x, wp.y, 3.0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Localized electrical static halo at the surge's own position so incoming arcs give a faint cue
        const surgeInSight =
            isPointInsideSpotlight(surge.x, surge.y) ||
            Math.hypot(surge.x - player.playerX, surge.y - player.playerY) <= visibilityState.personalRadius;
        if (surgeInSight) {
            ctx.strokeStyle = `rgba(103, 232, 249, ${0.35 + pulse * 0.25})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(surge.x, surge.y, 16 + pulse * 4, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // Subtle proximity warning edge flicker around grid when a surge is dangerously close
    if (level3State.surgeAlertActive && !level3State.showIntro && !gameState.isGameOver) {
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.28 + pulse * 0.26})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(GRID_LAYOUT.x - 2, GRID_LAYOUT.y - 2, GRID_LAYOUT.size + 4, GRID_LAYOUT.size + 4);
    }

    ctx.restore();
}

/**
 * Renders the Level 3 (Shadow Grid) introduction screen above the darkness layer.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel3Introduction(ctx = engine.ctx) {
    if (!level3State.showIntro || gameState.currentLevel !== 3) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3.0);
    const cx = GAME_CONFIG.logicalWidth / 2;
    const cy = GAME_CONFIG.logicalHeight / 2;
    const boxW = 564;
    const boxH = 362;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;

    ctx.save();

    ctx.fillStyle = "rgba(2, 5, 14, 0.80)";
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);

    ctx.fillStyle = "rgba(4, 12, 30, 0.97)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.65 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.78)";
    ctx.shadowBlur = 22;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#f97316";
    ctx.fillText("LEVEL 03  â€¢  DIFFICULTY: HARD", cx, boxY + 32);

    ctx.font = '700 30px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#f0f9ff";
    ctx.fillText(LEVEL3_CONFIG.name, cx, boxY + 66);

    ctx.font = '400 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#bae6fd";
    ctx.fillText("Enter the Shadow Grid, where rotating spotlights reveal only fragments", cx, boxY + 104);
    ctx.fillText("of the substation. Navigate darkness, evade surges, and capture territory.", cx, boxY + 124);

    ctx.fillStyle = "rgba(8, 22, 48, 0.88)";
    ctx.fillRect(boxX + 44, boxY + 148, boxW - 88, 118);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 44, boxY + 148, boxW - 88, 118);

    ctx.font = '600 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`OBJECTIVE: Capture ${LEVEL3_CONFIG.targetPercentage}% of the grid (${LEVEL3_CONFIG.targetCells} / 400 cells)`, cx, boxY + 168);

    ctx.font = '600 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#fb923c";
    ctx.fillText("HAZARDS: Moving electrical surges  â€¢  Rotating spotlight  â€¢  Restricted visibility", cx, boxY + 194);

    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("Discovered grid areas remain dimly visible under Fog of War", cx, boxY + 218);

    ctx.fillStyle = "#93c5fd";
    ctx.fillText(`STARTING LIVES: ${LEVEL3_CONFIG.startingLives}`, cx, boxY + 244);

    const btnW = 172;
    const btnH = 40;
    const gap = 18;
    const startX = cx - btnW - gap / 2;
    const menuX = cx + gap / 2;
    const btnY = boxY + 292;

    level3State.startButtonBounds = { x: startX, y: btnY, w: btnW, h: btnH };
    level3State.introMenuButtonBounds = { x: menuX, y: btnY, w: btnW, h: btnH };

    ctx.fillStyle = `rgba(14, 116, 214, ${0.46 + pulse * 0.16})`;
    ctx.fillRect(startX, btnY, btnW, btnH);
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 + pulse * 0.15})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(startX, btnY, btnW, btnH);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(30, 41, 59, 0.82)";
    ctx.fillRect(menuX, btnY, btnW, btnH);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(menuX, btnY, btnW, btnH);

    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("START LEVEL", startX + btnW / 2, btnY + btnH / 2);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("MAIN MENU", menuX + btnW / 2, btnY + btnH / 2);

    ctx.restore();
}

/**
 * Checks Level 3 (40% = 160 cells) completion condition.
 * @returns {boolean}
 */
function checkLevel3Completion() {
    if (gameState.currentLevel !== 3) {
        return false;
    }
    return checkLevelCompletion();
}

/**
 * Renders the Level 3 Completion Screen above darkness with final score,
 * captured territory %, captured cell count, remaining lives, and NEXT/REPLAY/MENU buttons.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel3Complete(ctx = engine.ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(territoryState.victoryTimer * 4);
    const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    const boxW = 480;
    const boxH = 250;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;

    ctx.save();

    ctx.fillStyle = "rgba(3, 12, 28, 0.95)";
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = `rgba(52, 211, 153, ${0.7 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(52, 211, 153, 0.85)";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '700 26px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("LEVEL 03 COMPLETED!", cx, boxY + 40);

    ctx.font = '500 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#a7f3d0";
    ctx.fillText("Shadow Grid stabilized through darkness and rotating searchlights!", cx, boxY + 70);

    ctx.font = '600 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText(
        `FINAL SCORE: ${territoryState.currentScore}   â€¢   TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}%`,
        cx,
        boxY + 106
    );
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(
        `CAPTURED CELLS: ${territoryState.capturedCells} / ${territoryState.totalGridCells}   â€¢   LIVES: ${healthState.playerLives} / ${healthState.maxPlayerLives}`,
        cx,
        boxY + 132
    );
    ctx.font = '600 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#34d399";
    ctx.fillText("LEVEL 4: OVERLOAD SECTOR UNLOCKED", cx, boxY + 156);

    const btnW = 132;
    const btnH = 36;
    const gap = 14;
    const startX = cx - (btnW * 3 + gap * 2) / 2;
    const btnY = boxY + 186;

    const buttons = [
        { label: "NEXT LEVEL", boundsKey: "nextButtonBounds", fill: "rgba(16, 185, 129, 0.35)", stroke: "#34d399" },
        { label: "REPLAY LEVEL", boundsKey: "replayButtonBounds", fill: "rgba(14, 116, 214, 0.35)", stroke: "#38bdf8" },
        { label: "MAIN MENU", boundsKey: "menuButtonBounds", fill: "rgba(30, 41, 59, 0.75)", stroke: "#94a3b8" }
    ];

    ctx.font = '700 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    for (let i = 0; i < buttons.length; i++) {
        const b = buttons[i];
        const bx = startX + i * (btnW + gap);
        level3State[b.boundsKey] = { x: bx, y: btnY, w: btnW, h: btnH };

        ctx.fillStyle = b.fill;
        ctx.fillRect(bx, btnY, btnW, btnH);
        ctx.strokeStyle = b.stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, btnY, btnW, btnH);

        ctx.fillStyle = "#f0f9ff";
        ctx.fillText(b.label, bx + btnW / 2, btnY + btnH / 2);
    }

    ctx.restore();
}

/**
 * Renders the Level 3 telemetry strip above darkness showing spotlight status,
 * visibility/fog-of-war status, and electrical surge proximity warnings.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function updateLevel3HUD(ctx = engine.ctx) {
    if (gameState.currentLevel !== 3 || level3State.showIntro) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(level3State.shadowPulse * 2);
    const angleDeg = Math.round((getSpotlightAngle() * 180) / Math.PI);
    const mappedPct = Math.round((level3State.discoveredCellCount / territoryState.totalGridCells) * 100);
    const spotStatus = spotlight.spotlightEnabled ? `SPOTLIGHT: ON (${String(angleDeg).padStart(3, "0")}Â°)` : "SPOTLIGHT: OFF";
    const visStatus = visibilityState.darknessEnabled ? `VISIBILITY: FOG OF WAR (${mappedPct}% MAPPED)` : "VISIBILITY: CLEAR";
    const surgeStatus = level3State.surgeAlertActive
        ? "âš  SURGE WARNING â€” PROXIMITY!"
        : `SURGES: ${surges.length} ACTIVE`;

    ctx.save();

    drawMetallicPanel(ctx, 220, 53, 840, 22, "rgba(7, 16, 36, 0.94)", "#1e3a63");

    ctx.textBaseline = "middle";
    ctx.font = '600 10.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    ctx.textAlign = "left";
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`LEVEL 03 â€“ SHADOW GRID   â€¢   ${spotStatus}`, 232, 64);

    ctx.textAlign = "center";
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(visStatus, 650, 64);

    ctx.textAlign = "right";
    ctx.fillStyle = level3State.surgeAlertActive
        ? `rgba(251, 146, 60, ${0.75 + pulse * 0.25})`
        : "#38bdf8";
    ctx.fillText(surgeStatus, 1048, 64);

    ctx.restore();
}

/**
 * Initializes Level 4 and displays the Overload Sector introduction.
 */
function initializeLevel4() {
    gameState.currentLevel = 4;
    uiState.screen = "GAME";
    setMusicScene("level4");
    configureLevel4();
    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    level4State.showIntro = true;
    level4State.showComplete = false;
    level5State.showIntro = false;
    level5State.finalVictory = false;
    gameState.gameRunning = false;
    player.status = "STANDBY";
}

/**
 * Applies Level 4 player, grid, hazard, spotlight, and visibility settings.
 */
function configureLevel4() {
    inputSettings.movementAnimationSpeed = LEVEL4_CONFIG.playerSpeed;
    player.playerSpeed = LEVEL4_CONFIG.playerSpeed;
    tutorialState.active = false;
    level4State.surgeAlertActive = false;
    level4State.nearestSurgeDist = Infinity;
    level4State.visibleCellCount = 0;
    level4State.discoveredCellCount = 0;
    level4State.overloadPulse = 0;

    initializeHealthSystem();
    resetTerritoryState(true);
    createGrid();
    createPlayer();
    configureLevel4Spotlight();
    configureLevel4Visibility();
    configureLevel4Surges();
}

/**
 * Starts Level 4 gameplay from its introduction screen.
 */
function startLevel4() {
    level4State.showIntro = false;
    level4State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";
    showStatusNotice("OVERLOAD SECTOR ACTIVE");
}

/**
 * Configures Level 4's rotating spotlight and resets its angle.
 */
function configureLevel4Spotlight() {
    setSpotlightForLevel(4);
    spotlight.spotlightRotationSpeed = LEVEL4_CONFIG.spotlightSpeed;
    spotlight.spotlightRadius = LEVEL4_CONFIG.spotlightRadius;
    spotlight.spotlightConeWidth = LEVEL4_CONFIG.spotlightConeWidth;
    spotlight.spotlightAngle = 0;
    spotlight.pulsePhase = 0;
    spotlight.spotlightEnabled = true;
    spotlight.intensity = 1;
}

/**
 * Enables Level 4 darkness and resets fog-of-war discovery.
 */
function configureLevel4Visibility() {
    setVisibilityForLevel(4);
    resetVisibility();
}

/**
 * Recreates Level 4's four fast electrical patrols from their original paths.
 */
function configureLevel4Surges() {
    nextSurgeCounter = 1;
    configureSurgesForLevel(4);
}

/**
 * Places predefined industrial obstacles without covering the player spawn.
 */
function createLevel4Obstacles() {
    for (const obstacle of LEVEL4_OBSTACLES) {
        const cell = grid[obstacle.row] && grid[obstacle.row][obstacle.col];
        if (!cell || (obstacle.row === player.playerRow && obstacle.col === player.playerCol)) {
            continue;
        }
        cell.type = CELL_TYPES.WALL;
        cell.isOccupied = true;
        cell.obstacleKind = obstacle.type;
    }
}

/**
 * Draws the active level's static obstacle variants with industrial treatments.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawGridObstacles(ctx = engine.ctx) {
    const obstacles = gameState.currentLevel === 4
        ? LEVEL4_OBSTACLES
        : gameState.currentLevel === 5
            ? LEVEL5_OBSTACLES
            : null;
    if (!obstacles) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 5);
    for (const obstacle of obstacles) {
        const cell = grid[obstacle.row] && grid[obstacle.row][obstacle.col];
        if (!cell || !cell.isVisible) {
            continue;
        }

        const inset = 2.5;
        const x = cell.x + inset;
        const y = cell.y + inset;
        const size = cell.width - inset * 2;
        ctx.save();
        ctx.shadowBlur = 7;

        if (obstacle.type === "REACTOR_GUARD") {
            ctx.fillStyle = "#10283b";
            ctx.fillRect(x, y, size, size);
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.72 + pulse * 0.25})`;
            ctx.shadowColor = "#22d3ee";
            ctx.beginPath();
            ctx.arc(x + size / 2, y + size / 2, size * 0.34, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.arc(x + size / 2, y + size / 2, 2.2, 0, Math.PI * 2);
            ctx.fill();
        } else if (obstacle.type === "BARRIER") {
            ctx.fillStyle = "rgba(8, 24, 38, 0.98)";
            ctx.fillRect(x, y, size, size);
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.72 + pulse * 0.25})`;
            ctx.shadowColor = "#22d3ee";
            ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
            ctx.fillStyle = "rgba(34, 211, 238, 0.78)";
            ctx.fillRect(x + 4, y + size / 2 - 1, size - 8, 2);
        } else if (obstacle.type === "POWER") {
            ctx.fillStyle = "#263342";
            ctx.fillRect(x, y, size, size);
            ctx.strokeStyle = `rgba(249, 115, 22, ${0.62 + pulse * 0.3})`;
            ctx.shadowColor = "#f97316";
            ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
            ctx.fillStyle = `rgba(249, 115, 22, ${0.5 + pulse * 0.35})`;
            ctx.fillRect(x + 5, y + 5, size - 10, 4);
            ctx.fillRect(x + 5, y + size - 9, size - 10, 4);
        } else if (obstacle.type === "DAMAGED") {
            ctx.fillStyle = "#182738";
            ctx.fillRect(x, y, size, size);
            ctx.strokeStyle = "rgba(248, 113, 113, 0.8)";
            ctx.shadowColor = "#f87171";
            ctx.setLineDash([3, 2]);
            ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(x + 6, y + 5);
            ctx.lineTo(x + size / 2 - 2, y + size / 2);
            ctx.lineTo(x + size / 2 + 2, y + size / 2 - 3);
            ctx.lineTo(x + size - 6, y + size - 5);
            ctx.stroke();
        } else {
            ctx.fillStyle = "#26384b";
            ctx.fillRect(x, y, size, size);
            ctx.strokeStyle = "rgba(148, 197, 255, 0.8)";
            ctx.shadowColor = "#38bdf8";
            ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
            ctx.fillStyle = "rgba(148, 197, 255, 0.45)";
            ctx.fillRect(x + 5, y + 5, size - 10, 3);
        }
        ctx.restore();
    }
}

/**
 * Restarts Level 4 while preserving the player's highest unlocked level.
 */
function restartLevel4() {
    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;
    gameState.currentLevel = 4;
    configureLevel4();
    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    level4State.showIntro = false;
    level4State.showComplete = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";
    resizeGrid();
    showStatusNotice("LEVEL 04 RESTARTED");
}

/**
 * Restarts Level 5 without clearing previously unlocked or completed progress.
 */
function restartLevel5() {
    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;
    gameState.currentLevel = 5;
    configureLevel5();
    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    level4State.showIntro = false;
    level4State.showComplete = false;
    level5State.showIntro = false;
    level5State.finalVictory = false;
    level5State.showFinalMessage = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";
    resizeGrid();
    showStatusNotice("LEVEL 05 RESTARTED");
}

/**
 * Updates Level 4 proximity warnings, visibility telemetry, and overload pulse.
 * @param {number} deltaTime
 */
function updateLevel4(deltaTime) {
    if (gameState.currentLevel !== 4 || level4State.showIntro) {
        return;
    }

    level4State.overloadPulse += deltaTime * 5;
    let minDist = Infinity;
    for (const surge of surges) {
        if (!surge.active) {
            continue;
        }
        minDist = Math.min(minDist, Math.hypot(player.playerX - surge.x, player.playerY - surge.y));
    }
    level4State.nearestSurgeDist = minDist;
    level4State.surgeAlertActive = minDist <= LEVEL4_CONFIG.surgeAlertRadius;

    let visibleCount = 0;
    let discoveredCount = 0;
    for (const row of grid) {
        for (const cell of row) {
            if (cell.isCurrentlyVisible) visibleCount++;
            if (cell.isDiscovered) discoveredCount++;
        }
    }
    level4State.visibleCellCount = visibleCount;
    level4State.discoveredCellCount = discoveredCount;
}

/**
 * Draws overload beacons, animated energy rails, and proximity warning effects.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawLevel4(ctx = engine.ctx) {
    if (gameState.currentLevel !== 4) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(level4State.overloadPulse);
    ctx.save();
    ctx.strokeStyle = `rgba(249, 115, 22, ${0.12 + pulse * 0.18})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 9]);
    ctx.lineDashOffset = -engine.elapsedTime * 28;
    ctx.strokeRect(GRID_LAYOUT.x + 5, GRID_LAYOUT.y + 5, GRID_LAYOUT.size - 10, GRID_LAYOUT.size - 10);
    ctx.setLineDash([]);

    for (const point of [{ x: 352, y: 112 }, { x: 928, y: 112 }, { x: 352, y: 620 }, { x: 928, y: 620 }]) {
        ctx.fillStyle = `rgba(249, 115, 22, ${0.42 + pulse * 0.45})`;
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3 + pulse * 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    if (level4State.surgeAlertActive && !gameState.isGameOver) {
        ctx.strokeStyle = `rgba(248, 113, 113, ${0.3 + pulse * 0.35})`;
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 4;
        ctx.strokeRect(GRID_LAYOUT.x - 3, GRID_LAYOUT.y - 3, GRID_LAYOUT.size + 6, GRID_LAYOUT.size + 6);
    }
    ctx.restore();
}

/**
 * Draws the Level 4 introduction panel, hazards, objective, and action buttons.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel4Introduction(ctx = engine.ctx) {
    if (!level4State.showIntro || gameState.currentLevel !== 4) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3);
    const cx = GAME_CONFIG.logicalWidth / 2;
    const boxW = 590;
    const boxH = 420;
    const boxX = cx - boxW / 2;
    const boxY = (GAME_CONFIG.logicalHeight - boxH) / 2;
    ctx.save();
    ctx.fillStyle = "rgba(2, 5, 14, 0.84)";
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
    ctx.fillStyle = "rgba(11, 12, 24, 0.98)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(249, 115, 22, ${0.65 + pulse * 0.3})`;
    ctx.shadowColor = "#f97316";
    ctx.shadowBlur = 22;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#fb923c";
    ctx.fillText("LEVEL 04  â€¢  DIFFICULTY: VERY HARD", cx, boxY + 32);
    ctx.font = '700 30px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#f0f9ff";
    ctx.fillText(LEVEL4_CONFIG.name, cx, boxY + 67);
    ctx.font = '400 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("Welcome to the Overload Sector. The substation is reaching critical voltage.", cx, boxY + 106);
    ctx.fillText("Avoid unstable electrical surges, navigate around obstacles and capture", cx, boxY + 126);
    ctx.fillText("territory before the entire sector becomes uncontrollable.", cx, boxY + 146);

    ctx.fillStyle = "rgba(20, 25, 42, 0.9)";
    ctx.fillRect(boxX + 46, boxY + 170, boxW - 92, 152);
    ctx.strokeStyle = "rgba(249, 115, 22, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 46, boxY + 170, boxW - 92, 152);
    ctx.textAlign = "left";
    ctx.font = '600 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText("OBJECTIVE: Capture 50% of the grid (200 / 400 cells)", cx - 250, boxY + 192);
    ctx.fillStyle = "#fdba74";
    ctx.fillText("HAZARDS: Four fast electrical surges and rotating spotlight", cx - 250, boxY + 216);
    ctx.fillStyle = "#c4b5fd";
    ctx.fillText("VISIBILITY: Darkness, narrow light cone and fog of war", cx - 250, boxY + 240);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("OBSTACLES: Metallic relays, barriers, power units and damaged conduits", cx - 250, boxY + 264);
    ctx.fillStyle = "#93c5fd";
    ctx.fillText("STARTING LIVES: 3", cx - 250, boxY + 292);

    const btnW = 172;
    const btnH = 40;
    const gap = 18;
    const startX = cx - btnW - gap / 2;
    const menuX = cx + gap / 2;
    const btnY = boxY + 350;
    level4State.startButtonBounds = { x: startX, y: btnY, w: btnW, h: btnH };
    level4State.introMenuButtonBounds = { x: menuX, y: btnY, w: btnW, h: btnH };
    ctx.fillStyle = `rgba(194, 65, 12, ${0.48 + pulse * 0.18})`;
    ctx.fillRect(startX, btnY, btnW, btnH);
    ctx.strokeStyle = "#fdba74";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(startX, btnY, btnW, btnH);
    ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
    ctx.fillRect(menuX, btnY, btnW, btnH);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(menuX, btnY, btnW, btnH);
    ctx.textAlign = "center";
    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#fff7ed";
    ctx.fillText("START LEVEL", startX + btnW / 2, btnY + btnH / 2);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("MAIN MENU", menuX + btnW / 2, btnY + btnH / 2);
    ctx.restore();
}

/**
 * Checks Level 4's 50% (200 cell) completion target.
 * @returns {boolean}
 */
function checkLevel4Completion() {
    return gameState.currentLevel === 4 && checkLevelCompletion();
}

/**
 * Renders Level 4's final results and replay, next, and menu actions.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel4Complete(ctx = engine.ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(territoryState.victoryTimer * 4);
    const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    const boxW = 500;
    const boxH = 272;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;
    ctx.save();
    ctx.fillStyle = "rgba(3, 12, 28, 0.97)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(52, 211, 153, ${0.7 + pulse * 0.25})`;
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 26px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("LEVEL 04 COMPLETED!", cx, boxY + 38);
    ctx.font = '600 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText(`FINAL SCORE: ${territoryState.currentScore}`, cx, boxY + 78);
    ctx.fillText(`TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}%   â€¢   CELLS: ${territoryState.capturedCells} / 400`, cx, boxY + 104);
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`LIVES REMAINING: ${healthState.playerLives} / ${healthState.maxPlayerLives}`, cx, boxY + 130);
    ctx.font = '600 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#34d399";
    ctx.fillText("LEVEL 5 UNLOCKED", cx, boxY + 154);

    const btnW = 132;
    const btnH = 36;
    const gap = 14;
    const startX = cx - (btnW * 3 + gap * 2) / 2;
    const btnY = boxY + 188;
    const buttons = [
        { label: "NEXT LEVEL", boundsKey: "nextButtonBounds", fill: "rgba(16, 185, 129, 0.35)", stroke: "#34d399" },
        { label: "REPLAY LEVEL", boundsKey: "replayButtonBounds", fill: "rgba(14, 116, 214, 0.35)", stroke: "#38bdf8" },
        { label: "MAIN MENU", boundsKey: "menuButtonBounds", fill: "rgba(30, 41, 59, 0.75)", stroke: "#94a3b8" }
    ];
    ctx.font = '700 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    for (let i = 0; i < buttons.length; i++) {
        const button = buttons[i];
        const x = startX + i * (btnW + gap);
        level4State[button.boundsKey] = { x, y: btnY, w: btnW, h: btnH };
        ctx.fillStyle = button.fill;
        ctx.fillRect(x, btnY, btnW, btnH);
        ctx.strokeStyle = button.stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, btnY, btnW, btnH);
        ctx.fillStyle = "#f0f9ff";
        ctx.fillText(button.label, x + btnW / 2, btnY + btnH / 2);
    }
    ctx.restore();
}

/**
 * Displays Level 4 status, visibility, surge count, and overload warning telemetry.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function updateLevel4HUD(ctx = engine.ctx) {
    if (gameState.currentLevel !== 4 || level4State.showIntro) {
        return;
    }
    const pulse = 0.5 + 0.5 * Math.sin(level4State.overloadPulse * 2);
    const angleDeg = Math.round((getSpotlightAngle() * 180) / Math.PI);
    const mappedPct = Math.round((level4State.discoveredCellCount / territoryState.totalGridCells) * 100);
    const warning = level4State.surgeAlertActive
        ? "âš  HAZARD APPROACHING"
        : "OVERLOAD: CRITICAL";
    ctx.save();
    drawMetallicPanel(ctx, 220, 53, 840, 22, "rgba(15, 13, 27, 0.96)", "#7c2d12");
    ctx.textBaseline = "middle";
    ctx.font = '600 10.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.textAlign = "left";
    ctx.fillStyle = "#fdba74";
    ctx.fillText(`LEVEL 04 â€“ OVERLOAD SECTOR  â€¢  SPOTLIGHT ${angleDeg}Â°`, 232, 64);
    ctx.textAlign = "center";
    ctx.fillStyle = "#a5f3fc";
    ctx.fillText(`FOG OF WAR: ${mappedPct}% MAPPED  â€¢  TRACE: ${traceState.isTracing ? "ACTIVE" : "READY"}`, 650, 64);
    ctx.textAlign = "right";
    ctx.fillStyle = level4State.surgeAlertActive
        ? `rgba(248, 113, 113, ${0.72 + pulse * 0.28})`
        : `rgba(251, 146, 60, ${0.72 + pulse * 0.28})`;
    ctx.fillText(`${surges.length} SURGES  â€¢  ${warning}`, 1048, 64);
    ctx.restore();
}

/**
 * Initializes Level 5 and displays the final-level introduction.
 */
function initializeLevel5() {
    gameState.currentLevel = 5;
    uiState.screen = "GAME";
    setMusicScene("level5");
    configureLevel5();
    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    level4State.showIntro = false;
    level4State.showComplete = false;
    level5State.showIntro = true;
    level5State.finalVictory = false;
    level5State.showFinalMessage = false;
    gameState.gameRunning = false;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "STANDBY";
}

/**
 * Applies final-level settings and verifies enough grid cells remain capturable.
 */
function configureLevel5() {
    inputSettings.movementAnimationSpeed = LEVEL5_CONFIG.playerSpeed;
    player.playerSpeed = LEVEL5_CONFIG.playerSpeed;
    tutorialState.active = false;
    level5State.surgeAlertActive = false;
    level5State.nearestSurgeDist = Infinity;
    level5State.visibleCellCount = 0;
    level5State.discoveredCellCount = 0;
    level5State.overloadPulse = 0;
    level5State.finalVictory = false;
    level5State.showFinalMessage = false;
    level5State.finalVictoryTimer = 0;
    level5State.finalVictoryStartDarkness = 0;
    level5State.victoryWavePhase = 0;

    initializeHealthSystem();
    resetTerritoryState(true);
    createGrid();
    configureLevel5Obstacles();
    const capturableCells = grid.reduce(
        (total, row) => total + row.filter((cell) => cell.type !== CELL_TYPES.WALL).length,
        0
    );
    if (capturableCells < LEVEL5_CONFIG.targetCells) {
        throw new Error(`Level 5 has ${capturableCells} capturable cells; ${LEVEL5_CONFIG.targetCells} are required.`);
    }

    createPlayer(LEVEL5_CONFIG.playerSpawnRow, LEVEL5_CONFIG.playerSpawnCol);
    createPlasmaReactor();
    configureLevel5Spotlight();
    configureLevel5Visibility();
    configureLevel5Surges();
}

/**
 * Starts the final level from its introduction.
 */
function startLevel5() {
    level5State.showIntro = false;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";
    showStatusNotice("PLASMA CORE ONLINE");
}

/**
 * Configures Level 5's fast, narrow rotating spotlight.
 */
function configureLevel5Spotlight() {
    setSpotlightForLevel(5);
    spotlight.spotlightRotationSpeed = LEVEL5_CONFIG.spotlightSpeed;
    spotlight.spotlightRadius = LEVEL5_CONFIG.spotlightRadius;
    spotlight.spotlightConeWidth = LEVEL5_CONFIG.spotlightConeWidth;
    spotlight.spotlightAngle = 0;
    spotlight.pulsePhase = 0;
    spotlight.spotlightEnabled = true;
    spotlight.intensity = 1;
}

/**
 * Configures darkness and fog-of-war discovery for Level 5.
 */
function configureLevel5Visibility() {
    setVisibilityForLevel(5);
    resetVisibility();
}

/**
 * Spawns the five fast Level 5 surges after the player spawn is established.
 */
function configureLevel5Surges() {
    nextSurgeCounter = 1;
    configureSurgesForLevel(5);
}

/**
 * Places final-level obstacle structures as solid, uncapturable grid cells.
 */
function configureLevel5Obstacles() {
    for (const obstacle of LEVEL5_OBSTACLES) {
        const cell = grid[obstacle.row] && grid[obstacle.row][obstacle.col];
        if (!cell) {
            continue;
        }
        cell.type = CELL_TYPES.WALL;
        cell.isOccupied = true;
        cell.obstacleKind = obstacle.type;
    }
}

/**
 * Creates and resets the central Plasma Reactor pulse cycle and visual particles.
 */
function createPlasmaReactor() {
    plasmaReactor.created = true;
    plasmaReactor.enabled = true;
    plasmaReactor.x = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    plasmaReactor.y = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    plasmaReactor.coreRadius = 22;
    plasmaReactor.dangerRadius = LEVEL5_CONFIG.reactorDangerRadius;
    plasmaReactor.pulseTimer = LEVEL5_CONFIG.reactorPulseInterval;
    plasmaReactor.pulseRemaining = 0;
    plasmaReactor.pulseActive = false;
    plasmaReactor.warningActive = false;
    plasmaReactor.pulseCount = 0;
    plasmaReactor.animationPhase = 0;
    plasmaReactor.particles = [];
}

/**
 * Advances reactor animation, particles, and pulse/warning phases.
 * @param {number} deltaTime
 */
function updatePlasmaReactor(deltaTime) {
    if (!plasmaReactor.created || !plasmaReactor.enabled) {
        return;
    }

    plasmaReactor.animationPhase += deltaTime * 2.2;
    updateReactorPulses(deltaTime);

    if (plasmaReactor.particles.length < 32 && Math.random() < deltaTime * 14) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 20 + Math.random() * 22;
        plasmaReactor.particles.push({
            x: plasmaReactor.x + Math.cos(angle) * radius,
            y: plasmaReactor.y + Math.sin(angle) * radius,
            vx: Math.cos(angle) * (8 + Math.random() * 20),
            vy: Math.sin(angle) * (8 + Math.random() * 20),
            life: 0.6 + Math.random() * 0.8,
            maxLife: 1.4,
            size: 1.2 + Math.random() * 2
        });
    }

    for (let i = plasmaReactor.particles.length - 1; i >= 0; i--) {
        const particle = plasmaReactor.particles[i];
        particle.x += particle.vx * deltaTime;
        particle.y += particle.vy * deltaTime;
        particle.life -= deltaTime;
        if (particle.life <= 0) {
            plasmaReactor.particles.splice(i, 1);
        }
    }
}

/**
 * Runs the reactor's timed warning and active pulse cycle.
 * @param {number} deltaTime
 */
function updateReactorPulses(deltaTime) {
    if (!plasmaReactor.enabled) {
        return;
    }

    if (plasmaReactor.pulseActive) {
        plasmaReactor.pulseRemaining = Math.max(0, plasmaReactor.pulseRemaining - deltaTime);
        if (plasmaReactor.pulseRemaining === 0) {
            plasmaReactor.pulseActive = false;
            plasmaReactor.pulseTimer = LEVEL5_CONFIG.reactorPulseInterval;
        }
        return;
    }

    const wasWarning = plasmaReactor.warningActive;
    plasmaReactor.pulseTimer = Math.max(0, plasmaReactor.pulseTimer - deltaTime);
    plasmaReactor.warningActive = plasmaReactor.pulseTimer <= LEVEL5_CONFIG.reactorWarningDuration;
    if (!wasWarning && plasmaReactor.warningActive) playSoundEffect("warning");
    if (plasmaReactor.pulseTimer === 0) {
        plasmaReactor.warningActive = false;
        plasmaReactor.pulseActive = true;
        plasmaReactor.pulseRemaining = LEVEL5_CONFIG.reactorPulseDuration;
        plasmaReactor.pulseCount++;
        playSoundEffect("reactor");
    }
}

/**
 * Draws the reactor core, rotating rings, energy arcs, warning radius, and sparks.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPlasmaReactor(ctx = engine.ctx) {
    if (gameState.currentLevel !== 5 || !plasmaReactor.created) {
        return;
    }

    const stabilized = level5State.finalVictory;
    const pulse = stabilized ? 0.5 : 0.5 + 0.5 * Math.sin(plasmaReactor.animationPhase * 2.4);
    ctx.save();

    if (plasmaReactor.pulseActive) {
        const pulseFade = Math.max(0.35, plasmaReactor.pulseRemaining / LEVEL5_CONFIG.reactorPulseDuration);
        ctx.fillStyle = `rgba(249, 115, 22, ${0.08 + pulseFade * 0.1})`;
        ctx.beginPath();
        ctx.arc(plasmaReactor.x, plasmaReactor.y, plasmaReactor.dangerRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.72 + pulse * 0.25})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(plasmaReactor.x, plasmaReactor.y, plasmaReactor.dangerRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    } else if (plasmaReactor.warningActive) {
        ctx.strokeStyle = `rgba(248, 113, 113, ${0.4 + pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(plasmaReactor.x, plasmaReactor.y, plasmaReactor.dangerRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    ctx.translate(plasmaReactor.x, plasmaReactor.y);
    ctx.rotate(stabilized ? 0 : plasmaReactor.animationPhase * 0.45);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.54 + pulse * 0.3})`;
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 12 + pulse * 10;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 43, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(stabilized ? 0 : -plasmaReactor.animationPhase * 0.9);
    ctx.strokeStyle = `rgba(96, 165, 250, ${0.52 + pulse * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 35, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    const coreGradient = ctx.createRadialGradient(0, 0, 2, 0, 0, plasmaReactor.coreRadius);
    coreGradient.addColorStop(0, stabilized ? "rgba(224, 255, 255, 0.95)" : "rgba(236, 254, 255, 0.98)");
    coreGradient.addColorStop(0.35, "rgba(34, 211, 238, 0.95)");
    coreGradient.addColorStop(1, "rgba(37, 99, 235, 0)");
    ctx.fillStyle = coreGradient;
    ctx.beginPath();
    ctx.arc(0, 0, plasmaReactor.coreRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = stabilized ? "#cffafe" : "#22d3ee";
    ctx.shadowBlur = stabilized ? 9 : 18 + pulse * 10;
    ctx.beginPath();
    ctx.arc(0, 0, stabilized ? 8 : 9 + pulse * 3, 0, Math.PI * 2);
    ctx.fill();

    if (!stabilized && plasmaReactor.enabled) {
        for (let arc = 0; arc < 4; arc++) {
            const angle = plasmaReactor.animationPhase * (arc % 2 ? -1 : 1) + arc * Math.PI / 2;
            const startX = Math.cos(angle) * 13;
            const startY = Math.sin(angle) * 13;
            const endX = Math.cos(angle + 0.24) * (28 + pulse * 5);
            const endY = Math.sin(angle + 0.24) * (28 + pulse * 5);
            ctx.strokeStyle = `rgba(103, 232, 249, ${0.45 + pulse * 0.45})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo((startX + endX) / 2 + Math.sin(angle * 3) * 4, (startY + endY) / 2);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }
    }
    ctx.restore();

    ctx.save();
    for (const particle of plasmaReactor.particles) {
        const alpha = Math.max(0, particle.life / particle.maxLife);
        ctx.fillStyle = `rgba(103, 232, 249, ${alpha})`;
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    }

    if (!stabilized) {
        for (const sign of [-1, 1]) {
            const x = plasmaReactor.x + sign * 54;
            ctx.fillStyle = plasmaReactor.warningActive || plasmaReactor.pulseActive
                ? `rgba(248, 113, 113, ${0.55 + pulse * 0.4})`
                : `rgba(249, 115, 22, ${0.35 + pulse * 0.3})`;
            ctx.shadowColor = "#f97316";
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(x, plasmaReactor.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

/**
 * Applies the shared damage and invulnerability system during an active reactor pulse.
 * @returns {boolean}
 */
function checkReactorCollision() {
    if (
        gameState.currentLevel !== 5 ||
        !plasmaReactor.pulseActive ||
        healthState.isPlayerInvulnerable ||
        !canAcceptGameplayInput()
    ) {
        return false;
    }

    const distance = Math.hypot(player.playerX - plasmaReactor.x, player.playerY - plasmaReactor.y);
    if (distance > plasmaReactor.dangerRadius) {
        return false;
    }
    return damagePlayer(plasmaReactor, "REACTOR PULSE");
}

/**
 * Updates Level 5 reactor, hazard warnings, visibility counters, and victory waves.
 * @param {number} deltaTime
 */
function updateLevel5(deltaTime) {
    if (gameState.currentLevel !== 5) {
        return;
    }

    if (level5State.finalVictory) {
        level5State.finalVictoryTimer += deltaTime;
        level5State.victoryWavePhase += deltaTime * 0.8;
        visibilityState.intensity = level5State.finalVictoryStartDarkness *
            Math.max(0, 1 - level5State.finalVictoryTimer / 2.4);
        if (level5State.finalVictoryTimer >= 2.4) {
            level5State.showFinalMessage = true;
            visibilityState.darknessEnabled = false;
            visibilityState.intensity = 0;
        }
        return;
    }
    if (level5State.showIntro) {
        return;
    }

    level5State.overloadPulse += deltaTime * 5;
    let minDist = Infinity;
    for (const surge of surges) {
        if (!surge.active) continue;
        minDist = Math.min(minDist, Math.hypot(player.playerX - surge.x, player.playerY - surge.y));
    }
    const wasSurgeAlertActive = level5State.surgeAlertActive;
    level5State.nearestSurgeDist = minDist;
    level5State.surgeAlertActive = minDist <= LEVEL5_CONFIG.surgeAlertRadius;
    if (!wasSurgeAlertActive && level5State.surgeAlertActive) playSoundEffect("warning");

    let visibleCount = 0;
    let discoveredCount = 0;
    for (const row of grid) {
        for (const cell of row) {
            if (cell.isCurrentlyVisible) visibleCount++;
            if (cell.isDiscovered) discoveredCount++;
        }
    }
    level5State.visibleCellCount = visibleCount;
    level5State.discoveredCellCount = discoveredCount;
    updatePlasmaReactor(deltaTime);
    checkReactorCollision();
}

/**
 * Draws Level 5's overload border and expanding final-stability energy waves.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawLevel5(ctx = engine.ctx) {
    if (gameState.currentLevel !== 5) {
        return;
    }

    ctx.save();
    if (level5State.finalVictory) {
        const maxRadius = Math.hypot(GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
        for (let i = 0; i < 3; i++) {
            const radius = (level5State.victoryWavePhase * 220 + i * maxRadius / 3) % maxRadius;
            const alpha = Math.max(0, 0.32 * (1 - radius / maxRadius));
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(plasmaReactor.x, plasmaReactor.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    } else if (level5State.surgeAlertActive || plasmaReactor.warningActive || plasmaReactor.pulseActive) {
        const pulse = 0.5 + 0.5 * Math.sin(level5State.overloadPulse * 2);
        const color = plasmaReactor.pulseActive ? "248, 113, 113" : "249, 115, 22";
        ctx.strokeStyle = `rgba(${color}, ${0.25 + pulse * 0.3})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(GRID_LAYOUT.x - 3, GRID_LAYOUT.y - 3, GRID_LAYOUT.size + 6, GRID_LAYOUT.size + 6);
    }
    ctx.restore();
}

/**
 * Draws the final-level introduction screen and its start/menu buttons.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel5Introduction(ctx = engine.ctx) {
    if (!level5State.showIntro || gameState.currentLevel !== 5) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3.2);
    const cx = GAME_CONFIG.logicalWidth / 2;
    const boxW = 620;
    const boxH = 446;
    const boxX = cx - boxW / 2;
    const boxY = (GAME_CONFIG.logicalHeight - boxH) / 2;
    ctx.save();
    ctx.fillStyle = "rgba(1, 4, 13, 0.86)";
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
    ctx.fillStyle = "rgba(8, 12, 30, 0.98)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.65 + pulse * 0.3})`;
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 24;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText("LEVEL 05  â€¢  DIFFICULTY: EXTREME", cx, boxY + 31);
    ctx.font = '700 31px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#f0f9ff";
    ctx.fillText(LEVEL5_CONFIG.name, cx, boxY + 66);

    ctx.font = '400 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("You have reached the Plasma Core, the heart of the unstable substation.", cx, boxY + 103);
    ctx.fillText("Survive reactor energy pulses, avoid electrical surges, navigate darkness", cx, boxY + 123);
    ctx.fillText("and capture enough territory to stabilize the entire system.", cx, boxY + 143);

    ctx.fillStyle = "rgba(10, 25, 50, 0.92)";
    ctx.fillRect(boxX + 42, boxY + 164, boxW - 84, 166);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 42, boxY + 164, boxW - 84, 166);
    ctx.textAlign = "left";
    ctx.font = '600 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText("OBJECTIVE: Capture 65% of the grid (260 / 400 cells)", cx - 250, boxY + 187);
    ctx.fillStyle = "#fdba74";
    ctx.fillText("HAZARDS: Five fast electrical surges and a rotating spotlight", cx - 250, boxY + 213);
    ctx.fillStyle = "#c4b5fd";
    ctx.fillText("VISIBILITY: Darkness, narrow light cone and fog of war", cx - 250, boxY + 239);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("OBSTACLES: Relays, electrical barriers and damaged conduits", cx - 250, boxY + 265);
    ctx.fillStyle = "#fca5a5";
    ctx.fillText("REACTOR: Central core emits warned, dangerous energy pulses", cx - 250, boxY + 291);
    ctx.fillStyle = "#93c5fd";
    ctx.fillText("STARTING LIVES: 3", cx - 250, boxY + 315);

    const btnW = 190;
    const btnH = 42;
    const gap = 18;
    const startX = cx - btnW - gap / 2;
    const menuX = cx + gap / 2;
    const btnY = boxY + 364;
    level5State.startButtonBounds = { x: startX, y: btnY, w: btnW, h: btnH };
    level5State.introMenuButtonBounds = { x: menuX, y: btnY, w: btnW, h: btnH };
    ctx.fillStyle = `rgba(8, 145, 178, ${0.46 + pulse * 0.2})`;
    ctx.fillRect(startX, btnY, btnW, btnH);
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(startX, btnY, btnW, btnH);
    ctx.fillStyle = "rgba(30, 41, 59, 0.92)";
    ctx.fillRect(menuX, btnY, btnW, btnH);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(menuX, btnY, btnW, btnH);
    ctx.textAlign = "center";
    ctx.font = '700 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("START FINAL LEVEL", startX + btnW / 2, btnY + btnH / 2);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("MAIN MENU", menuX + btnW / 2, btnY + btnH / 2);
    ctx.restore();
}

/**
 * Checks Level 5's 65% (260 cell) completion target.
 * @returns {boolean}
 */
function checkLevel5Completion() {
    return gameState.currentLevel === 5 && checkLevelCompletion();
}

/**
 * Begins the final stabilization animation and persists completed-game progress.
 * @returns {boolean}
 */
function triggerFinalVictory() {
    if (level5State.finalVictory) {
        return false;
    }

    level5State.finalVictory = true;
    level5State.showFinalMessage = false;
    level5State.finalVictoryTimer = 0;
    level5State.finalVictoryStartDarkness = Math.max(visibilityState.intensity, 0.01);
    level5State.victoryWavePhase = 0;
    playSoundEffect("victory");
    level5State.showIntro = false;
    plasmaReactor.enabled = false;
    plasmaReactor.pulseActive = false;
    plasmaReactor.warningActive = false;
    plasmaReactor.pulseRemaining = 0;
    surges = [];
    spotlight.spotlightEnabled = false;
    visibilityState.darknessEnabled = true;
    visibilityState.intensity = Math.max(visibilityState.intensity, 0.01);
    for (const row of grid) {
        for (const cell of row) {
            cell.isCurrentlyVisible = true;
            cell.isDiscovered = true;
            cell.visibilityState = VISIBILITY_STATES.VISIBLE;
        }
    }
    gameState.completedGame = true;
    gameState.unlockedLevel = Math.max(gameState.unlockedLevel, 5);
    gameState.isVictory = true;
    gameState.gameRunning = true;
    player.status = "VICTORY";
    player.isMoving = false;
    player.playerX = player.targetX;
    player.playerY = player.targetY;
    player.startX = player.playerX;
    player.startY = player.playerY;
    player.moveProgress = 1;
    clearInputState();
    saveGameProgress();
    showStatusNotice("PLASMA CORE STABILIZED");
    return true;
}

/**
 * Draws the final stabilization sequence and final game completion results.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showFinalVictoryScreen(ctx = engine.ctx) {
    if (!level5State.finalVictory) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(level5State.victoryWavePhase * 2.5);
    const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    if (!level5State.showFinalMessage) {
        ctx.save();
        ctx.fillStyle = `rgba(3, 12, 28, ${0.38 + pulse * 0.18})`;
        ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '700 40px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#a5f3fc";
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 24;
        ctx.fillText("PLASMA CORE STABILIZED!", cx, cy);
        ctx.restore();
        return;
    }

    const boxW = 610;
    const boxH = 410;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;
    ctx.save();
    ctx.fillStyle = "rgba(2, 10, 25, 0.96)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.7 + pulse * 0.25})`;
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 24;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 26px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#a5f3fc";
    ctx.fillText("PLASMA CORE STABILIZED!", cx, boxY + 34);
    ctx.font = '700 15px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("CONGRATULATIONS!", cx, boxY + 67);
    ctx.font = '700 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillText("YOU COMPLETED CONDUIT PLANIMETER!", cx, boxY + 90);
    ctx.font = '600 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#dbeafe";
    ctx.fillText(`TOTAL SCORE: ${progressState.totalScore}`, cx, boxY + 128);
    ctx.fillText(`FINAL TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}%  â€¢  CELLS: ${territoryState.capturedCells} / 400`, cx, boxY + 154);
    ctx.fillText(`LIVES REMAINING: ${healthState.playerLives} / ${healthState.maxPlayerLives}`, cx, boxY + 180);
    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#34d399";
    ctx.fillText("ALL FIVE LEVELS COMPLETED", cx, boxY + 208);
    ctx.font = '600 9px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#93c5fd";
    const bestScores = [1, 2, 3, 4, 5].map((level) => `L${level} ${progressState.bestScores[level]}`).join("   â€¢   ");
    ctx.fillText(`BEST SCORES  ${bestScores}`, cx, boxY + 236);

    const btnW = 170;
    const btnH = 40;
    const gap = 20;
    const startX = cx - btnW - gap / 2;
    const menuX = cx + gap / 2;
    const btnY = boxY + 276;
    level5State.playAgainButtonBounds = { x: startX, y: btnY, w: btnW, h: btnH };
    level5State.menuButtonBounds = { x: menuX, y: btnY, w: btnW, h: btnH };
    ctx.fillStyle = "rgba(8, 145, 178, 0.38)";
    ctx.fillRect(startX, btnY, btnW, btnH);
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(startX, btnY, btnW, btnH);
    ctx.fillStyle = "rgba(30, 41, 59, 0.86)";
    ctx.fillRect(menuX, btnY, btnW, btnH);
    ctx.strokeStyle = "#94a3b8";
    ctx.strokeRect(menuX, btnY, btnW, btnH);
    ctx.font = '700 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("PLAY AGAIN", startX + btnW / 2, btnY + btnH / 2);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("MAIN MENU", menuX + btnW / 2, btnY + btnH / 2);
    ctx.restore();
}

/**
 * Displays Level 5 surge, reactor, spotlight, visibility, and trace telemetry.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function updateLevel5HUD(ctx = engine.ctx) {
    if (gameState.currentLevel !== 5 || level5State.showIntro || level5State.finalVictory) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(level5State.overloadPulse * 2);
    const angleDeg = Math.round((getSpotlightAngle() * 180) / Math.PI);
    const spotlightStatus = spotlight.spotlightEnabled ? `SPOTLIGHT ON ${angleDeg}Â°` : "SPOTLIGHT OFF";
    const mappedPct = Math.round((level5State.discoveredCellCount / territoryState.totalGridCells) * 100);
    let reactorStatus = `NEXT PULSE ${plasmaReactor.pulseTimer.toFixed(1)}s`;
    if (plasmaReactor.warningActive) reactorStatus = "âš  REACTOR PULSE IMMINENT";
    if (plasmaReactor.pulseActive) reactorStatus = "REACTOR PULSE ACTIVE";
    const warning = level5State.surgeAlertActive || plasmaReactor.warningActive || plasmaReactor.pulseActive;

    ctx.save();
    drawMetallicPanel(ctx, 220, 53, 840, 22, "rgba(5, 16, 38, 0.96)", "#155e75");
    ctx.textBaseline = "middle";
    ctx.font = '600 10.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.textAlign = "left";
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`LEVEL 05 â€“ PLASMA CORE  â€¢  ${spotlightStatus}`, 232, 64);
    ctx.textAlign = "center";
    ctx.fillStyle = plasmaReactor.pulseActive ? "#fdba74" : "#a5f3fc";
    ctx.fillText(`${reactorStatus}  â€¢  FOG ${mappedPct}%  â€¢  TRACE ${traceState.isTracing ? "ACTIVE" : "READY"}`, 650, 64);
    ctx.textAlign = "right";
    ctx.fillStyle = warning ? `rgba(248, 113, 113, ${0.72 + pulse * 0.28})` : "#38bdf8";
    ctx.fillText(`${surges.length} SURGES  â€¢  ${warning ? "OVERLOAD WARNING" : "SYSTEM UNSTABLE"}`, 1048, 64);
    ctx.restore();
}

function clampSetting(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : fallback;
}

/**
 * Loads validated progress and preferences, while accepting Phase 19 save data.
 */
function loadGameProgress() {
    try {
        const stored = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
        if (!stored) return;

        const saved = JSON.parse(stored);
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
            throw new Error("Saved progress must be an object.");
        }

        const legacyUnlockedLevel = Number.isInteger(saved.unlockedLevel)
            ? Math.max(1, Math.min(5, saved.unlockedLevel))
            : 1;
        const hasCompletedLevels = Array.isArray(saved.completedLevels);
        const completed = hasCompletedLevels
            ? saved.completedLevels.filter((level) => Number.isInteger(level) && level >= 1 && level <= 5)
            : [];
        progressState.completedLevels = Array.from(new Set(completed)).sort((a, b) => a - b);
        if (!hasCompletedLevels) {
            for (let level = 1; level < legacyUnlockedLevel; level++) {
                progressState.completedLevels.push(level);
            }
        }
        if (saved.completedGame === true) {
            progressState.completedLevels = [1, 2, 3, 4, 5];
        }
        let derivedUnlockedLevel = 1;
        while (
            derivedUnlockedLevel < 5 &&
            progressState.completedLevels.includes(derivedUnlockedLevel)
        ) {
            derivedUnlockedLevel++;
        }
        gameState.unlockedLevel = derivedUnlockedLevel;
        progressState.bestScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        if (saved.bestScores && typeof saved.bestScores === "object") {
            for (let level = 1; level <= 5; level++) {
                const score = Number(saved.bestScores[level]);
                if (Number.isFinite(score) && score >= 0) {
                    progressState.bestScores[level] = Math.floor(score);
                }
            }
        }
        progressState.totalScore = Number.isFinite(Number(saved.totalScore))
            ? Math.max(0, Math.floor(Number(saved.totalScore)))
            : 0;
        if (Array.isArray(saved.achievements)) {
            progressState.achievements = Array.from(new Set(
                saved.achievements.filter((id) => Object.prototype.hasOwnProperty.call(ACHIEVEMENT_DEFINITIONS, id))
            ));
        }

        const preferences = saved.settings;
        if (preferences && typeof preferences === "object") {
            settingsState.masterVolume = clampSetting(preferences.masterVolume, settingsState.masterVolume);
            settingsState.musicVolume = clampSetting(preferences.musicVolume, settingsState.musicVolume);
            settingsState.sfxVolume = clampSetting(preferences.sfxVolume, settingsState.sfxVolume);
            settingsState.muted = typeof preferences.muted === "boolean" ? preferences.muted : settingsState.muted;
            settingsState.tutorialHints = typeof preferences.tutorialHints === "boolean"
                ? preferences.tutorialHints
                : settingsState.tutorialHints;
            settingsState.screenShake = typeof preferences.screenShake === "boolean"
                ? preferences.screenShake
                : settingsState.screenShake;
            settingsState.visualEffects = typeof preferences.visualEffects === "boolean"
                ? preferences.visualEffects
                : settingsState.visualEffects;
        }
        gameState.completedGame = progressState.completedLevels.includes(5);
        gameState.soundEnabled = !settingsState.muted;
    } catch (error) {
        console.warn("Saved Conduit Planimeter progress could not be loaded; defaults are active.", error);
    }
}

/**
 * Persists unlocks, completed levels, scores, achievements, and preferences.
 */
function saveGameProgress() {
    const progress = {
        unlockedLevel: Math.max(1, Math.min(5, gameState.unlockedLevel)),
        completedLevels: progressState.completedLevels.slice().sort((a, b) => a - b),
        bestScores: { ...progressState.bestScores },
        totalScore: progressState.totalScore,
        achievements: progressState.achievements.slice(),
        completedGame: progressState.completedLevels.includes(5),
        settings: {
            masterVolume: settingsState.masterVolume,
            musicVolume: settingsState.musicVolume,
            sfxVolume: settingsState.sfxVolume,
            muted: settingsState.muted,
            tutorialHints: settingsState.tutorialHints,
            screenShake: settingsState.screenShake,
            visualEffects: settingsState.visualEffects
        }
    };
    try {
        window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
        gameState.completedGame = progress.completedGame;
    } catch (error) {
        console.error("Unable to save Conduit Planimeter progress.", error);
        showStatusNotice("PROGRESS COULD NOT BE SAVED");
    }
}

function recordLevelCompletion(level) {
    if (!progressState.completedLevels.includes(level)) {
        progressState.completedLevels.push(level);
        progressState.completedLevels.sort((a, b) => a - b);
    }
    const score = Math.max(0, Math.floor(territoryState.currentScore));
    progressState.bestScores[level] = Math.max(progressState.bestScores[level] || 0, score);
    progressState.totalScore += score;
    gameState.unlockedLevel = Math.max(gameState.unlockedLevel, Math.min(5, level + 1));

    const achievementByLevel = {
        2: "voltageSurvivor",
        3: "shadowExplorer",
        4: "overloadBreaker",
        5: "plasmaChampion"
    };
    if (achievementByLevel[level]) unlockAchievement(achievementByLevel[level]);
    if (level === 5) gameState.completedGame = true;
    saveGameProgress();
}

function unlockAchievement(id) {
    if (!ACHIEVEMENT_DEFINITIONS[id] || progressState.achievements.includes(id)) {
        return false;
    }
    progressState.achievements.push(id);
    uiState.achievementQueue.push(id);
    saveGameProgress();
    playSoundEffect("achievement");
    return true;
}

function updateAchievementToast(deltaTime) {
    if (uiState.achievementTimer > 0) {
        uiState.achievementTimer = Math.max(0, uiState.achievementTimer - deltaTime);
        if (uiState.achievementTimer === 0) uiState.activeAchievement = null;
    }
    if (!uiState.activeAchievement && uiState.achievementQueue.length > 0) {
        uiState.activeAchievement = uiState.achievementQueue.shift();
        uiState.achievementTimer = 4;
    }
}

function drawAchievementToast(ctx = engine.ctx) {
    const definition = ACHIEVEMENT_DEFINITIONS[uiState.activeAchievement];
    if (!definition || uiState.achievementTimer <= 0) return;
    const x = GAME_CONFIG.logicalWidth - 360;
    const y = 82;
    const alpha = Math.min(1, uiState.achievementTimer, (4 - uiState.achievementTimer) * 4);
    ctx.save();
    ctx.globalAlpha *= Math.max(0.25, alpha);
    drawMetallicPanel(ctx, x, y, 330, 58, "rgba(5, 23, 43, 0.96)", "#22d3ee");
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '700 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`ACHIEVEMENT UNLOCKED: ${definition.title}`, x + 14, y + 20);
    ctx.font = '500 10px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#dbeafe";
    ctx.fillText(definition.description, x + 14, y + 41);
    ctx.restore();
}

/**
 * Creates the 20x20 2D grid array (400 individually addressable cells)
 * and places static metallic substation wall barriers.
 */
function createGrid() {
    const { x, y, rows, cols, cellSize } = GRID_LAYOUT;
    grid = [];

    for (let row = 0; row < rows; row++) {
        const rowCells = [];
        for (let col = 0; col < cols; col++) {
            rowCells.push({
                row,
                col,
                x: x + col * cellSize,
                y: y + row * cellSize,
                width: cellSize,
                height: cellSize,
                type: CELL_TYPES.EMPTY,
                obstacleKind: null,
                isVisible: true,
                isOccupied: false,
                isCaptured: false,
                visibilityState: VISIBILITY_STATES.VISIBLE,
                isDiscovered: false,
                isCurrentlyVisible: true
            });
        }
        grid.push(rowCells);
    }

    // Populate static metallic substation wall blocks (minimal set for Level 1 Training Chamber)
    const wallCoords = gameState.currentLevel === 1 ? LEVEL1_WALL_CELLS : INITIAL_WALL_CELLS;
    for (const [wRow, wCol] of wallCoords) {
        if (grid[wRow] && grid[wRow][wCol]) {
            grid[wRow][wCol].type = CELL_TYPES.WALL;
            grid[wRow][wCol].isOccupied = true;
        }
    }

    if (gameState.currentLevel === 4) {
        createLevel4Obstacles();
    }
}

/**
 * Initializes the plasma-conduit planimeter player near the center of the grid
 * and marks its starting grid cell.
 */
function createPlayer(startRow = 10, startCol = 10) {
    const startCell = grid[startRow][startCol];

    player.playerRow = startRow;
    player.playerCol = startCol;
    player.playerSpeed = inputSettings.movementAnimationSpeed;
    player.playerX = startCell.x + startCell.width / 2;
    player.playerY = startCell.y + startCell.height / 2;
    player.startX = player.playerX;
    player.startY = player.playerY;
    player.targetX = player.playerX;
    player.targetY = player.playerY;
    player.playerDirection = "IDLE";
    player.isMoving = false;
    player.mode = "NORMAL";
    player.moveProgress = 1;
    player.blockedTimer = 0;
    player.trail = [];

    resetTracePath();
    traceState.closingPoint = null;
    traceState.closingTimer = 0;
    traceState.completedPath = [];
    traceState.failedPath = [];
    traceState.failureTimer = 0;
    traceState.feedbackMessage = "";
    traceState.feedbackTimer = 0;

    resetAreaState();

    // Orbiting micro-plasma particles around the player core
    player.plasmaParticles = [];
    for (let i = 0; i < 6; i++) {
        player.plasmaParticles.push({
            angle: (Math.PI * 2 * i) / 6,
            radius: 10 + (i % 2) * 3,
            speed: 2.2 + (i % 3) * 0.6,
            size: 1.4 + (i % 2) * 0.6
        });
    }

    startCell.type = CELL_TYPES.PLAYER;
    startCell.isOccupied = true;

    gameState.playerPosition = {
        row: startRow,
        col: startCol,
        x: player.playerX,
        y: player.playerY
    };
}

/**
 * Checks if moving to (targetRow, targetCol) collides with grid boundaries or a WALL cell.
 * @param {number} targetRow
 * @param {number} targetCol
 * @returns {boolean} True if blocked, false if valid.
 */
function checkPlayerCollision(targetRow, targetCol) {
    if (
        targetRow < 0 ||
        targetRow >= GRID_LAYOUT.rows ||
        targetCol < 0 ||
        targetCol >= GRID_LAYOUT.cols
    ) {
        return true;
    }

    return checkObstacleCollision(targetRow, targetCol);
}

/**
 * Returns whether a grid position is occupied by a static obstacle.
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function checkObstacleCollision(row, col) {
    const cell = grid[row] && grid[row][col];
    return !cell || cell.type === CELL_TYPES.WALL;
}

/**
 * Checks if gameplay input is currently allowed (not paused, not game over/victory).
 * @returns {boolean}
 */
function canAcceptGameplayInput() {
    return (
        uiState.screen === "GAME" &&
        !level1State.showIntro &&
        !level2State.showIntro &&
        !level3State.showIntro &&
        !level4State.showIntro &&
        !level5State.showIntro &&
        gameState.gameRunning &&
        !gameState.gamePaused &&
        !gameState.isGameOver &&
        !gameState.isVictory
    );
}

/**
 * Registers keyboard and mouse event listeners safely without duplicates.
 */
function initializeInput() {
    const canvas = engine.canvas;
    if (!canvas) {
        return;
    }

    // Remove existing listeners first to prevent duplicate handlers
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
    window.removeEventListener("blur", clearInputState);
    canvas.removeEventListener("mousemove", handleMouseMove);
    canvas.removeEventListener("mouseleave", handleMouseLeave);
    canvas.removeEventListener("click", handleMouseClick);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearInputState);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    canvas.addEventListener("click", handleMouseClick);

    engine.inputInitialized = true;
}

/**
 * Clears held key states and temporary mouse hover/cursor state.
 */
function clearInputState() {
    engine.activeKeys.length = 0;
    engine.repeatTimer = 0;
    engine.hoveredCell = null;
    if (engine.canvas) {
        engine.canvas.style.cursor = "default";
    }
}

/**
 * Toggles pause/resume state via ESC shortcut.
 */
function togglePause() {
    if (uiState.screen === "PAUSE") {
        resumeGame();
        return;
    }
    if (uiState.screen !== "GAME" || !gameState.gameRunning || gameState.isGameOver || gameState.isVictory) return;
    gameState.gamePaused = true;
    uiState.screen = "PAUSE";
    clearInputState();
    player.status = "PAUSED";
    showStatusNotice("GAME PAUSED");
}

/**
 * Restarts the current level cleanly via R shortcut or Game Over Restart button.
 */
function restartLevel() {
    restartCurrentLevel();
}

/**
 * Restarts the current level, restoring 3 lives, clearing damage/invulnerability,
 * resetting player, traces, territory, and hazards while keeping unlocked levels.
 */
function restartCurrentLevel() {
    if (gameState.currentLevel === 1) {
        restartLevel1();
        return;
    }
    if (gameState.currentLevel === 2) {
        restartLevel2();
        return;
    }
    if (gameState.currentLevel === 3) {
        restartLevel3();
        return;
    }
    if (gameState.currentLevel === 4) {
        restartLevel4();
        return;
    }
    if (gameState.currentLevel === 5) {
        restartLevel5();
        return;
    }

    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;

    inputSettings.movementAnimationSpeed = 8.5;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";

    initializeHealthSystem();
    resetTerritoryState(true);
    createGrid();
    createPlayer();
    resetSpotlight();
    resetVisibility();
    resetSurges();
    resizeGrid();
    showStatusNotice(`LEVEL ${gameState.currentLevel} RESTARTED`);
}

/**
 * Advances to the next unlocked level after completing the current territory target.
 */
function advanceToNextLevel() {
    if (!territoryState.levelCompleted) {
        return;
    }

    if (gameState.currentLevel === 5) {
        return;
    }

    const maxDefinedLevel = 5;
    gameState.currentLevel = Math.min(maxDefinedLevel, gameState.currentLevel + 1);
    gameState.unlockedLevel = Math.max(gameState.unlockedLevel, gameState.currentLevel);

    if (gameState.currentLevel === 2) {
        clearInputState();
        engine.selectedCell = null;
        engine.invalidCell = null;
        engine.invalidCellTimer = 0;
        initializeLevel2();
        resizeGrid();
        return;
    }

    if (gameState.currentLevel === 3) {
        clearInputState();
        engine.selectedCell = null;
        engine.invalidCell = null;
        engine.invalidCellTimer = 0;
        initializeLevel3();
        resizeGrid();
        return;
    }
    if (gameState.currentLevel === 4) {
        clearInputState();
        engine.selectedCell = null;
        engine.invalidCell = null;
        engine.invalidCellTimer = 0;
        initializeLevel4();
        resizeGrid();
        return;
    }
    if (gameState.currentLevel === 5) {
        clearInputState();
        engine.selectedCell = null;
        engine.invalidCell = null;
        engine.invalidCellTimer = 0;
        initializeLevel5();
        resizeGrid();
        return;
    }

    clearInputState();
    engine.selectedCell = null;
    engine.invalidCell = null;
    engine.invalidCellTimer = 0;

    level1State.showIntro = false;
    level1State.showComplete = false;
    level2State.showIntro = false;
    level2State.showComplete = false;
    level3State.showIntro = false;
    level3State.showComplete = false;
    inputSettings.movementAnimationSpeed = gameState.currentLevel === 1 ? LEVEL1_CONFIG.playerSpeed : 8.5;
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    player.status = "ACTIVE";

    initializeHealthSystem();
    resetTerritoryState(false);
    createGrid();
    createPlayer();
    resetSpotlight();
    resetVisibility();
    resetSurges();
    resizeGrid();
    showStatusNotice(`LEVEL ${gameState.currentLevel} â€” TARGET ${getLevelTarget(gameState.currentLevel)}%`);
}

/**
 * Returns the required territory percentage for the given level.
 * @param {number} level
 * @returns {number}
 */
function getLevelTarget(level) {
    return LEVEL_TARGETS[level] || 65;
}

/**
 * Resets territory capture counters and animations (preserving score if advancing levels).
 * @param {boolean} resetScore
 */
function resetTerritoryState(resetScore) {
    territoryState.totalGridCells = GRID_LAYOUT.rows * GRID_LAYOUT.cols;
    territoryState.capturedCells = 0;
    territoryState.capturedPercentage = 0;
    territoryState.animatedPercentage = 0;
    territoryState.newlyCapturedCells = 0;
    territoryState.previousCapturedCells = 0;
    territoryState.lastCapturedArea = 0;
    territoryState.lastCaptureBonus = 0;
    territoryState.recentCells = [];
    territoryState.captureAnimTimer = 0;
    territoryState.captureParticles = [];
    territoryState.levelCompleted = false;
    territoryState.victoryTimer = 0;
    gameState.territoryPercentage = 0;

    if (resetScore) {
        territoryState.currentScore = 0;
        gameState.score = 0;
    }
}

/**
 * Toggles audio mute state via M shortcut.
 */
function toggleSound() {
    settingsState.muted = !settingsState.muted;
    gameState.soundEnabled = !settingsState.muted;
    updateAudioVolumes();
    saveGameProgress();
    showStatusNotice(gameState.soundEnabled ? "SOUND: ON" : "SOUND: MUTED");
    if (gameState.soundEnabled) playSoundEffect("ui");
}

/**
 * Shows a brief HUD notification message.
 * @param {string} message
 */
function showStatusNotice(message) {
    engine.statusNotice = message;
    engine.statusNoticeTimer = 1.6;
}

function goToMainMenu() {
    clearInputState();
    for (const state of [level1State, level2State, level3State, level4State, level5State]) {
        state.showIntro = false;
        state.showComplete = false;
    }
    gameState.gameRunning = false;
    gameState.gamePaused = false;
    gameState.isGameOver = false;
    gameState.isVictory = false;
    uiState.screen = "MAIN_MENU";
    uiState.focusedButton = "";
    uiState.hoveredButton = "";
    setMusicScene("menu");
}

function getNextUncompletedLevel() {
    for (let level = 1; level <= gameState.unlockedLevel; level++) {
        if (!progressState.completedLevels.includes(level)) return level;
    }
    return Math.max(1, Math.min(5, gameState.unlockedLevel));
}

function startSelectedLevel(level) {
    if (!Number.isInteger(level) || level < 1 || level > gameState.unlockedLevel) return false;
    const initializers = [initializeLevel1, initializeLevel2, initializeLevel3, initializeLevel4, initializeLevel5];
    initializers[level - 1]();
    clearInputState();
    return true;
}

function openSettings(returnScreen) {
    uiState.settingsReturnScreen = returnScreen;
    uiState.screen = "SETTINGS";
    uiState.focusedButton = "";
    uiState.hoveredButton = "";
}

function returnFromSettings() {
    uiState.screen = uiState.settingsReturnScreen || "MAIN_MENU";
    uiState.focusedButton = "";
    uiState.hoveredButton = "";
}

function resumeGame() {
    if (!gameState.gameRunning || gameState.isGameOver || gameState.isVictory) return;
    gameState.gamePaused = false;
    uiState.screen = "GAME";
    player.status = "ACTIVE";
    showStatusNotice("SYSTEM RESUMED");
}

function resetSavedProgress() {
    try {
        window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
        progressState.completedLevels = [];
        progressState.bestScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        progressState.totalScore = 0;
        progressState.achievements = [];
        uiState.achievementQueue = [];
        uiState.activeAchievement = null;
        uiState.achievementTimer = 0;
        gameState.unlockedLevel = 1;
        gameState.completedGame = false;
        saveGameProgress();
        showStatusNotice("PROGRESS RESET");
    } catch (error) {
        console.error("Unable to reset Conduit Planimeter progress.", error);
        showStatusNotice("PROGRESS COULD NOT BE RESET");
    }
}

function toggleFullscreen() {
    if (document.fullscreenElement) {
        document.exitFullscreen().catch((error) => {
            console.warn("Unable to leave fullscreen mode.", error);
            showStatusNotice("FULLSCREEN COULD NOT BE CLOSED");
        });
        return;
    }
    const target = document.documentElement;
    if (!target.requestFullscreen) {
        showStatusNotice("FULLSCREEN IS NOT AVAILABLE IN THIS BROWSER");
        return;
    }
    target.requestFullscreen().catch((error) => {
        console.warn("Unable to enter fullscreen mode.", error);
        showStatusNotice("FULLSCREEN COULD NOT BE OPENED");
    });
}

function drawGameButton(ctx, id, label, bounds, options = {}) {
    const hovered = (uiState.hoveredButton === id || uiState.focusedButton === id) && !options.disabled;
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3);
    uiState.buttons[id] = { ...bounds, enabled: !options.disabled };
    ctx.save();
    ctx.fillStyle = options.disabled
        ? "rgba(22, 32, 49, 0.78)"
        : hovered
            ? `rgba(8, 145, 178, ${0.42 + pulse * 0.16})`
            : options.secondary
                ? "rgba(23, 38, 62, 0.9)"
                : "rgba(5, 90, 133, 0.68)";
    ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
    ctx.strokeStyle = options.disabled ? "rgba(100, 116, 139, 0.45)" : hovered ? "#a5f3fc" : "#38bdf8";
    ctx.shadowColor = options.disabled ? "transparent" : "#0891b2";
    ctx.shadowBlur = hovered ? 17 : 6;
    ctx.lineWidth = hovered ? 2 : 1.3;
    ctx.strokeRect(bounds.x, bounds.y, bounds.w, bounds.h);
    ctx.shadowBlur = 0;
    ctx.fillStyle = options.disabled ? "#64748b" : "#e0f2fe";
    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bounds.x + bounds.w / 2, bounds.y + bounds.h / 2);
    ctx.restore();
}

function drawInterfaceBackdrop(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(2, 7, 18, 0.96)";
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
    const glow = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 0.7);
    const gradient = ctx.createRadialGradient(640, 280, 20, 640, 320, 620);
    gradient.addColorStop(0, `rgba(8, 47, 86, ${0.35 + glow * 0.09})`);
    gradient.addColorStop(1, "rgba(1, 5, 14, 0.05)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.12 + glow * 0.1})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 154);
    ctx.lineTo(320, 154);
    ctx.lineTo(370, 204);
    ctx.moveTo(1280, 154);
    ctx.lineTo(960, 154);
    ctx.lineTo(910, 204);
    ctx.moveTo(0, 628);
    ctx.lineTo(390, 628);
    ctx.lineTo(430, 588);
    ctx.moveTo(1280, 628);
    ctx.lineTo(890, 628);
    ctx.lineTo(850, 588);
    ctx.stroke();
    ctx.restore();
}

function drawMenuTitle(ctx, title, subtitle) {
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 2.2);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 43px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0faff";
    ctx.shadowColor = "#0891b2";
    ctx.shadowBlur = 18 + pulse * 14;
    ctx.fillText(title, 640, 104);
    ctx.shadowBlur = 0;
    ctx.font = '600 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(subtitle, 640, 145);
    ctx.restore();
}

function drawMainMenu(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "CONDUIT PLANIMETER", "MASTER THE ENERGY. CONTROL THE GRID.");
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '700 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText("SUBSTATION CONTROL", 160, 218);
    ctx.font = '500 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText("Five sectors. One unstable grid.", 160, 241);
    ctx.fillText("Trace boundaries, capture territory,", 160, 261);
    ctx.fillText("and stabilize the Plasma Core.", 160, 281);
    ctx.restore();

    const entries = [
        ["playGame", "PLAY GAME"],
        ["levelSelect", "LEVEL SELECT"],
        ["howToPlay", "HOW TO PLAY"],
        ["settings", "SETTINGS"],
        ["credits", "CREDITS"]
    ];
    entries.forEach(([id, label], index) => {
        drawGameButton(ctx, id, label, { x: 160, y: 318 + index * 54, w: 276, h: 42 });
    });

    drawMetallicPanel(ctx, 600, 222, 520, 342, "rgba(4, 17, 36, 0.82)", "#155e75");
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '700 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#bae6fd";
    ctx.fillText("ENERGY NETWORK STATUS", 628, 256);
    ctx.font = '500 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(`SECTORS UNLOCKED: ${gameState.unlockedLevel} / 5`, 628, 290);
    ctx.fillText(`SECTORS COMPLETED: ${progressState.completedLevels.length} / 5`, 628, 316);
    ctx.fillText(`TOTAL SCORE: ${progressState.totalScore}`, 628, 342);
    ctx.fillText(`ACHIEVEMENTS: ${progressState.achievements.length} / ${Object.keys(ACHIEVEMENT_DEFINITIONS).length}`, 628, 368);

    const barX = 628;
    const barY = 400;
    const barW = 450;
    ctx.fillStyle = "rgba(15, 35, 68, 0.9)";
    ctx.fillRect(barX, barY, barW, 8);
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(barX, barY, barW * gameState.unlockedLevel / 5, 8);
    ctx.strokeStyle = "rgba(103, 232, 249, 0.65)";
    ctx.strokeRect(barX, barY, barW, 8);
    ctx.font = '600 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText("CURRENT OBJECTIVE", 628, 444);
    ctx.fillStyle = "#e0f2fe";
    const nextLevel = getNextUncompletedLevel();
    ctx.fillText(`${String(nextLevel).padStart(2, "0")}  â€¢  ${LEVEL_CONFIGS[nextLevel - 1].name}`, 628, 469);
    ctx.fillStyle = "#64748b";
    ctx.fillText("ARROWS / WASD MOVE     SPACE TRACE     ESC PAUSE", 628, 525);
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = '500 10px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "rgba(148, 197, 255, 0.7)";
    ctx.fillText("A plasma planimeter challenge â€¢ Progress saves automatically in this browser", 640, 656);
    ctx.restore();
}

function drawLevelSelect(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "SECTOR SELECT", "CHOOSE AN UNLOCKED OPERATION");
    const cardW = 210;
    const cardH = 286;
    const gap = 16;
    const startX = (GAME_CONFIG.logicalWidth - (cardW * 5 + gap * 4)) / 2;
    const top = 220;
    for (let index = 0; index < LEVEL_CONFIGS.length; index++) {
        const level = index + 1;
        const config = LEVEL_CONFIGS[index];
        const unlocked = level <= gameState.unlockedLevel;
        const completed = progressState.completedLevels.includes(level);
        const x = startX + index * (cardW + gap);
        const y = top;
        ctx.save();
        ctx.fillStyle = unlocked ? "rgba(5, 22, 44, 0.92)" : "rgba(10, 15, 27, 0.88)";
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = unlocked ? (completed ? "#34d399" : "#22d3ee") : "rgba(71, 85, 105, 0.7)";
        ctx.lineWidth = uiState.hoveredButton === `level${level}` ? 2.4 : 1.2;
        ctx.shadowColor = unlocked ? "#0891b2" : "transparent";
        ctx.shadowBlur = uiState.hoveredButton === `level${level}` ? 18 : 6;
        ctx.strokeRect(x, y, cardW, cardH);
        ctx.shadowBlur = 0;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '700 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = unlocked ? "#67e8f9" : "#64748b";
        ctx.fillText(`LEVEL ${String(level).padStart(2, "0")}`, x + cardW / 2, y + 32);
        ctx.font = '700 17px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = unlocked ? "#e0f2fe" : "#64748b";
        const name = config.name.split(" ");
        ctx.fillText(name.slice(0, Math.ceil(name.length / 2)).join(" "), x + cardW / 2, y + 78);
        if (name.length > 1) ctx.fillText(name.slice(Math.ceil(name.length / 2)).join(" "), x + cardW / 2, y + 99);
        ctx.font = '600 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = unlocked ? "#c4b5fd" : "#475569";
        ctx.fillText(config.difficulty, x + cardW / 2, y + 137);
        ctx.fillStyle = unlocked ? "#7dd3fc" : "#475569";
        ctx.fillText(`TARGET  ${getLevelTarget(level)}%`, x + cardW / 2, y + 169);
        ctx.fillStyle = completed ? "#34d399" : unlocked ? "#fbbf24" : "#64748b";
        ctx.fillText(completed ? "COMPLETED" : unlocked ? "UNLOCKED" : "LOCKED", x + cardW / 2, y + 205);
        ctx.fillStyle = unlocked ? "#cbd5e1" : "#475569";
        ctx.fillText(completed ? `BEST SCORE  ${progressState.bestScores[level]}` : "BEST SCORE  â€”", x + cardW / 2, y + 232);
        ctx.restore();
        uiState.buttons[`level${level}`] = { x, y, w: cardW, h: cardH, enabled: unlocked };
    }
    drawGameButton(ctx, "back", "BACK TO MAIN MENU", { x: 500, y: 560, w: 280, h: 44 }, { secondary: true });
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = '500 10px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#64748b";
    ctx.fillText("Complete each sector to unlock the next operation.", 640, 625);
    ctx.restore();
}

function drawHowToPlay(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "HOW TO PLAY", "TRACE A SAFE LOOP TO CLAIM THE GRID");
    drawMetallicPanel(ctx, 300, 204, 680, 350, "rgba(4, 17, 36, 0.88)", "#155e75");
    const instructions = [
        ["MOVE", "Use Arrow Keys or WASD to move one cell at a time."],
        ["TRACE", "Press SPACE on a safe boundary, then move to draw a loop."],
        ["CAPTURE", "Close the loop at safe territory to claim enclosed empty cells."],
        ["SURVIVE", "Avoid electrical surges and level hazards; obstacles block movement."],
        ["PROGRESS", "Capture the target percentage. New territory scores points only once."]
    ];
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    instructions.forEach(([title, text], index) => {
        const y = 247 + index * 57;
        ctx.font = '700 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#67e8f9";
        ctx.fillText(title, 332, y);
        ctx.font = '500 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#dbeafe";
        ctx.fillText(text, 430, y);
    });
    ctx.restore();
    drawGameButton(ctx, "back", "BACK TO MAIN MENU", { x: 500, y: 588, w: 280, h: 44 }, { secondary: true });
}

function drawCredits(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "CREDITS", "A GRID-CAPTURE GAME BUILT FOR CONDUIT CONTROL");
    drawMetallicPanel(ctx, 360, 232, 560, 260, "rgba(4, 17, 36, 0.88)", "#155e75");
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 17px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText("CONDUIT PLANIMETER", 640, 286);
    ctx.font = '500 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#a5f3fc";
    ctx.fillText("Original canvas game and synthesized Web Audio soundtrack", 640, 326);
    ctx.fillText("No third-party audio or paid services required.", 640, 352);
    ctx.fillStyle = "#64748b";
    ctx.fillText("Five sectors â€¢ Procedural plasma effects â€¢ Local browser saves", 640, 408);
    ctx.restore();
    drawGameButton(ctx, "back", "BACK TO MAIN MENU", { x: 500, y: 558, w: 280, h: 44 }, { secondary: true });
}

function drawSlider(ctx, id, label, value, y) {
    const x = 520;
    const w = 330;
    uiState.sliders[id] = { x, y: y - 10, w, h: 22 };
    ctx.save();
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = '600 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(label, 300, y);
    ctx.fillStyle = "rgba(15, 35, 68, 0.95)";
    ctx.fillRect(x, y - 4, w, 8);
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(x, y - 4, w * value, 8);
    ctx.strokeStyle = "#67e8f9";
    ctx.beginPath();
    ctx.arc(x + w * value, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#cffafe";
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText(`${Math.round(value * 100)}%`, 900, y);
    ctx.restore();
}

function drawToggleRow(ctx, id, label, enabled, y) {
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '600 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(label, 300, y + 19);
    ctx.restore();
    drawGameButton(ctx, id, enabled ? "ON" : "OFF", { x: 820, y, w: 100, h: 38 }, { secondary: !enabled });
}

function drawSettingsMenu(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "SETTINGS", "ADJUST YOUR CONTROL ROOM");
    drawMetallicPanel(ctx, 240, 178, 800, 390, "rgba(4, 17, 36, 0.92)", "#155e75");
    uiState.sliders = {};
    drawSlider(ctx, "masterVolume", "MASTER VOLUME", settingsState.masterVolume, 220);
    drawSlider(ctx, "musicVolume", "MUSIC VOLUME", settingsState.musicVolume, 264);
    drawSlider(ctx, "sfxVolume", "SOUND EFFECTS", settingsState.sfxVolume, 308);
    drawToggleRow(ctx, "mute", "MUTE AUDIO", settingsState.muted, 340);
    drawToggleRow(ctx, "tutorialHints", "TUTORIAL HINTS", settingsState.tutorialHints, 384);
    drawToggleRow(ctx, "screenShake", "SCREEN SHAKE", settingsState.screenShake, 428);
    drawToggleRow(ctx, "visualEffects", "VISUAL EFFECTS", settingsState.visualEffects, 472);
    drawToggleRow(ctx, "fullscreen", "FULLSCREEN", Boolean(document.fullscreenElement), 516);
    drawGameButton(ctx, "resetProgress", "RESET ALL PROGRESS", { x: 300, y: 580, w: 250, h: 40 }, { secondary: true });
    drawGameButton(ctx, "back", "BACK", { x: 690, y: 580, w: 230, h: 40 }, { secondary: true });
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = '500 9px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#64748b";
    ctx.fillText("Changes save automatically. Fullscreen requires browser permission.", 640, 635);
    ctx.restore();
}

function drawPauseMenu(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "SYSTEM PAUSED", `LEVEL ${String(gameState.currentLevel).padStart(2, "0")}  â€¢  PROGRESS PRESERVED`);
    drawMetallicPanel(ctx, 425, 218, 430, 360, "rgba(4, 17, 36, 0.96)", "#155e75");
    const entries = [
        ["resume", "RESUME"],
        ["restart", "RESTART LEVEL"],
        ["settings", "SETTINGS"],
        ["mainMenu", "MAIN MENU"]
    ];
    entries.forEach(([id, label], index) => {
        drawGameButton(ctx, id, label, { x: 515, y: 266 + index * 66, w: 250, h: 46 }, { secondary: index === 3 });
    });
}

function drawResetConfirmation(ctx) {
    drawInterfaceBackdrop(ctx);
    drawMenuTitle(ctx, "RESET PROGRESS?", "THIS CANNOT BE UNDONE");
    drawMetallicPanel(ctx, 360, 240, 560, 250, "rgba(4, 17, 36, 0.96)", "#f97316");
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '500 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText("Completed sectors, best scores, and achievements will be cleared.", 640, 320);
    ctx.fillText("Your audio and display preferences will be kept.", 640, 350);
    ctx.restore();
    drawGameButton(ctx, "confirmReset", "RESET PROGRESS", { x: 420, y: 408, w: 200, h: 42 });
    drawGameButton(ctx, "cancelReset", "CANCEL", { x: 660, y: 408, w: 200, h: 42 }, { secondary: true });
}

function drawInterfaceScreen(ctx) {
    if (uiState.screen === "GAME") return;
    uiState.buttons = {};
    uiState.sliders = {};
    if (uiState.screen === "MAIN_MENU") drawMainMenu(ctx);
    else if (uiState.screen === "LEVEL_SELECT") drawLevelSelect(ctx);
    else if (uiState.screen === "HOW_TO_PLAY") drawHowToPlay(ctx);
    else if (uiState.screen === "SETTINGS") drawSettingsMenu(ctx);
    else if (uiState.screen === "CREDITS") drawCredits(ctx);
    else if (uiState.screen === "PAUSE") drawPauseMenu(ctx);
    else if (uiState.screen === "RESET_CONFIRM") drawResetConfirmation(ctx);
    if (!uiState.buttons[uiState.focusedButton] || !uiState.buttons[uiState.focusedButton].enabled) {
        uiState.focusedButton = "";
    }
    drawAchievementToast(ctx);
}

function setSettingSlider(name, value) {
    settingsState[name] = clampSetting(value, settingsState[name]);
    updateAudioVolumes();
    saveGameProgress();
}

function activateInterfaceButton(id) {
    if (/^level[1-5]$/.test(id)) {
        startSelectedLevel(Number(id.slice(5)));
        return;
    }
    switch (id) {
        case "playGame":
            startSelectedLevel(getNextUncompletedLevel());
            break;
        case "levelSelect":
            uiState.screen = "LEVEL_SELECT";
            break;
        case "howToPlay":
            uiState.screen = "HOW_TO_PLAY";
            break;
        case "settings":
            openSettings(uiState.screen);
            break;
        case "credits":
            uiState.screen = "CREDITS";
            break;
        case "back":
            if (uiState.screen === "SETTINGS") returnFromSettings();
            else uiState.screen = "MAIN_MENU";
            break;
        case "resume":
            resumeGame();
            break;
        case "restart":
            restartCurrentLevel();
            uiState.screen = "GAME";
            break;
        case "mainMenu":
            goToMainMenu();
            break;
        case "mute":
            toggleSound();
            break;
        case "tutorialHints":
            settingsState.tutorialHints = !settingsState.tutorialHints;
            saveGameProgress();
            break;
        case "screenShake":
            settingsState.screenShake = !settingsState.screenShake;
            saveGameProgress();
            break;
        case "visualEffects":
            settingsState.visualEffects = !settingsState.visualEffects;
            saveGameProgress();
            break;
        case "fullscreen":
            toggleFullscreen();
            break;
        case "resetProgress":
            uiState.screen = "RESET_CONFIRM";
            break;
        case "confirmReset":
            resetSavedProgress();
            uiState.screen = "SETTINGS";
            break;
        case "cancelReset":
            uiState.screen = "SETTINGS";
            break;
        default:
            break;
    }
}

function handleInterfaceClick(event) {
    const rect = engine.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - engine.offsetX) / engine.scale;
    const y = (event.clientY - rect.top - engine.offsetY) / engine.scale;
    for (const [name, bounds] of Object.entries(uiState.sliders)) {
        if (x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h) {
            setSettingSlider(name, (x - bounds.x) / bounds.w);
            playSoundEffect("ui");
            return;
        }
    }
    for (const [id, bounds] of Object.entries(uiState.buttons)) {
        if (bounds.enabled && x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h) {
            playSoundEffect("ui");
            activateInterfaceButton(id);
            return;
        }
    }
}

function handleInterfaceMove(event) {
    if (!engine.canvas || engine.scale <= 0) return;
    const rect = engine.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - engine.offsetX) / engine.scale;
    const y = (event.clientY - rect.top - engine.offsetY) / engine.scale;
    uiState.hoveredButton = "";
    for (const [id, bounds] of Object.entries(uiState.buttons)) {
        if (bounds.enabled && x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h) {
            uiState.hoveredButton = id;
            break;
        }
    }
    for (const bounds of Object.values(uiState.sliders)) {
        if (x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h) {
            uiState.hoveredButton = "slider";
            break;
        }
    }
    engine.canvas.style.cursor = uiState.hoveredButton ? "pointer" : "default";
}

/**
 * Checks whether a trace path contains the given grid cell.
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function isCellInTracePath(row, col) {
    for (const pt of traceState.path) {
        if (pt.row === row && pt.col === col) {
            return true;
        }
    }
    return false;
}

/**
 * Sets a short tracing feedback banner for HUD display.
 * @param {string} message
 * @param {"INFO"|"SUCCESS"|"ERROR"} [type="INFO"]
 * @param {number} [duration=2.0]
 */
function setTraceFeedback(message, type = "INFO", duration = 2.0) {
    traceState.feedbackMessage = message;
    traceState.feedbackType = type;
    traceState.feedbackTimer = duration;
}

/**
 * Starts plasma boundary tracing from the player's current safe cell.
 * Triggered by SPACE key.
 * @returns {boolean} True if tracing started, false if invalid.
 */
function startTracing() {
    if (!canAcceptGameplayInput() || player.isMoving || traceState.isTracing) {
        return false;
    }

    const row = player.playerRow;
    const col = player.playerCol;
    const cell = grid[row] && grid[row][col];

    // Validate starting position (must be inside grid and not WALL/HAZARD)
    if (!cell || cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
        setTraceFeedback("INVALID START POSITION", "ERROR", 1.8);
        player.blockedTimer = 0.24;
        return false;
    }

    resetTracePath();
    traceState.isTracing = true;
    player.mode = "TRACING";

    const centerX = cell.x + cell.width / 2;
    const centerY = cell.y + cell.height / 2;

    traceState.safeOrigin = { row, col };
    traceState.startPoint = { row, col, x: centerX, y: centerY };
    traceState.closingPoint = null;
    traceState.closingTimer = 0;
    traceState.failedPath = [];
    traceState.failureTimer = 0;

    addTracePoint(row, col);
    setTraceFeedback("TRACING ACTIVE â€” FORM CLOSED LOOP", "INFO", 2.2);
    playSoundEffect("trace");
    return true;
}

/**
 * Appends a validated grid cell to the ordered trace path,
 * preventing duplicate consecutive cells and spawning trail particles.
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function addTracePoint(row, col) {
    const cell = grid[row] && grid[row][col];
    if (!cell) {
        return false;
    }

    const lastPoint = traceState.path[traceState.path.length - 1];
    if (lastPoint && lastPoint.row === row && lastPoint.col === col) {
        return false;
    }

    const px = cell.x + cell.width / 2;
    const py = cell.y + cell.height / 2;

    traceState.path.push({ row, col, x: px, y: py });

    // Spawn a subtle plasma particle along the new trace segment
    if (traceState.trailParticles.length < 36) {
        traceState.trailParticles.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.5) * 18,
            life: 0.55,
            maxLife: 0.55,
            size: 1.5 + Math.random() * 1.4
        });
    }

    return true;
}

/**
 * Checks whether moving onto (nextRow, nextCol) closes the active trace loop
 * by returning to the starting cell (or an existing CAPTURED boundary cell).
 * @param {number} nextRow
 * @param {number} nextCol
 * @returns {boolean}
 */
function checkTraceClosure(nextRow, nextCol) {
    if (!traceState.isTracing || !traceState.startPoint) {
        return false;
    }

    if (nextRow === traceState.startPoint.row && nextCol === traceState.startPoint.col) {
        return true;
    }

    const cell = grid[nextRow] && grid[nextRow][nextCol];
    if (cell && (cell.isCaptured || cell.type === CELL_TYPES.CAPTURED) && traceState.path.length >= traceState.minLoopLength) {
        return true;
    }

    return false;
}

/**
 * Validates the next tracing move: enforces cardinal adjacency, bounds,
 * prevents self-intersections, and ensures closed loops have enough cells.
 * @param {number} nextRow
 * @param {number} nextCol
 * @returns {{ valid: boolean, isClosing: boolean, reason: string }}
 */
function validateTracePath(nextRow, nextCol) {
    if (!traceState.isTracing) {
        return { valid: true, isClosing: false, reason: "" };
    }

    // Enforce cardinal adjacency (no diagonal tracing)
    const dr = Math.abs(nextRow - player.playerRow);
    const dc = Math.abs(nextCol - player.playerCol);
    if (dr + dc !== 1) {
        return { valid: false, isClosing: false, reason: "CARDINAL MOVEMENT ONLY" };
    }

    // Check grid boundaries
    if (
        nextRow < 0 ||
        nextRow >= GRID_LAYOUT.rows ||
        nextCol < 0 ||
        nextCol >= GRID_LAYOUT.cols
    ) {
        return { valid: false, isClosing: false, reason: "GRID BOUNDARY REACHED" };
    }

    // Check closure back to starting point or captured boundary
    if (checkTraceClosure(nextRow, nextCol)) {
        if (traceState.path.length >= traceState.minLoopLength) {
            return { valid: true, isClosing: true, reason: "LOOP CLOSED" };
        }
        return { valid: false, isClosing: false, reason: "INCOMPLETE PATH â€” NEED 4+ CELLS" };
    }

    // Prevent self-intersection with already traced cells
    if (isCellInTracePath(nextRow, nextCol)) {
        return { valid: false, isClosing: false, reason: "SELF-INTERSECTION BLOCKED" };
    }

    return { valid: true, isClosing: false, reason: "" };
}

/**
 * Resets stored polygon area calculation display state.
 */
function resetAreaState() {
    areaState.area = 0;
    areaState.animatedArea = 0;
    areaState.perimeter = 0;
    areaState.vertexCount = 0;
    areaState.percentage = 0;
    areaState.status = "READY";
    areaState.vertices = [];
    areaState.previewTimer = 0;
    gameState.lastCalculatedArea = null;
}

/**
 * Normalizes a coordinate object into { x, y, row, col, screenX, screenY }.
 * @param {object} pt
 * @returns {object}
 */
function normalizePolygonPoint(pt) {
    const x = pt.x !== undefined && pt.col === undefined ? pt.x : (pt.col !== undefined ? pt.col : pt.x);
    const y = pt.y !== undefined && pt.row === undefined ? pt.y : (pt.row !== undefined ? pt.row : pt.y);
    const col = pt.col !== undefined ? pt.col : x;
    const row = pt.row !== undefined ? pt.row : y;
    const cell = grid[row] && grid[row][col];

    return {
        x,
        y,
        row,
        col,
        screenX: cell ? cell.x + cell.width / 2 : GRID_LAYOUT.x + (col + 0.5) * GRID_LAYOUT.cellSize,
        screenY: cell ? cell.y + cell.height / 2 : GRID_LAYOUT.y + (row + 0.5) * GRID_LAYOUT.cellSize
    };
}

/**
 * Converts an ordered array of grid coordinates into simplified polygon vertices,
 * stripping duplicate closing/consecutive points and collinear intermediates.
 * @param {Array<object>} path
 * @returns {Array<object>}
 */
function getPolygonVertices(path) {
    if (!Array.isArray(path) || path.length === 0) {
        return [];
    }

    // 1. Normalize and strip consecutive duplicates
    const raw = [];
    for (const pt of path) {
        const norm = normalizePolygonPoint(pt);
        const prev = raw[raw.length - 1];
        if (!prev || prev.x !== norm.x || prev.y !== norm.y) {
            raw.push(norm);
        }
    }

    // 2. Remove closing duplicate if last point equals first point
    if (raw.length > 1 && raw[raw.length - 1].x === raw[0].x && raw[raw.length - 1].y === raw[0].y) {
        raw.pop();
    }

    if (raw.length < 3) {
        return raw;
    }

    // 3. Simplify collinear vertices while keeping corners intact
    const vertices = [];
    const n = raw.length;
    for (let i = 0; i < n; i++) {
        const prev = raw[(i - 1 + n) % n];
        const curr = raw[i];
        const next = raw[(i + 1) % n];

        const dx1 = curr.x - prev.x;
        const dy1 = curr.y - prev.y;
        const dx2 = next.x - curr.x;
        const dy2 = next.y - curr.y;

        const cross = dx1 * dy2 - dy1 * dx2;
        const dot = dx1 * dx2 + dy1 * dy2;

        // Keep vertex if it turns (cross !== 0) or reverses back on itself (dot <= 0)
        if (cross !== 0 || dot <= 0) {
            vertices.push(curr);
        }
    }

    return vertices;
}

/**
 * Computes exact polygon area using the Shoelace Formula:
 * Area = 1/2 * |sum(x[i] * y[i+1] - x[i+1] * y[i])|
 * @param {Array<object>} vertices
 * @returns {number} Exact area in grid-cell units.
 */
function calculatePolygonArea(vertices) {
    if (!Array.isArray(vertices) || vertices.length < 3) {
        return 0;
    }

    const pts = vertices.map((v) =>
        v.col !== undefined && v.row !== undefined
            ? { x: v.col, y: v.row }
            : { x: v.x, y: v.y }
    );

    // Strip trailing duplicate if closed
    if (
        pts.length > 1 &&
        pts[pts.length - 1].x === pts[0].x &&
        pts[pts.length - 1].y === pts[0].y
    ) {
        pts.pop();
    }

    if (pts.length < 3) {
        return 0;
    }

    let shoelaceSum = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
        const curr = pts[i];
        const next = pts[(i + 1) % n];
        shoelaceSum += curr.x * next.y - next.x * curr.y;
    }

    // Avoid floating-point drift on integer grid coordinates
    return Math.round(Math.abs(shoelaceSum) * 500) / 1000;
}

/**
 * Calculates total perimeter of the polygon in grid units.
 * @param {Array<object>} vertices
 * @returns {number}
 */
function calculatePolygonPerimeter(vertices) {
    if (!Array.isArray(vertices) || vertices.length < 2) {
        return 0;
    }

    let perimeter = 0;
    const n = vertices.length;
    for (let i = 0; i < n; i++) {
        const curr = vertices[i];
        const next = vertices[(i + 1) % n];
        const cx = curr.col !== undefined ? curr.col : curr.x;
        const cy = curr.row !== undefined ? curr.row : curr.y;
        const nx = next.col !== undefined ? next.col : next.x;
        const ny = next.row !== undefined ? next.row : next.y;
        perimeter += Math.hypot(nx - cx, ny - cy);
    }

    return Math.round(perimeter * 1000) / 1000;
}

/**
 * Calculates the enclosed area as a percentage of the total 20x20 grid area.
 * @param {number} area
 * @returns {number}
 */
function calculateGridPercentage(area) {
    const totalArea = GRID_LAYOUT.rows * GRID_LAYOUT.cols;
    if (totalArea <= 0 || area <= 0) {
        return 0;
    }
    const pct = (area / totalArea) * 100;
    return Math.min(100, Math.round(pct * 100) / 100);
}

/**
 * Helper: orientation / 2D cross product of (b - a) x (c - a).
 */
function crossOrientation(a, b, c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

/**
 * Helper: checks if point q lies on closed segment [p, r].
 */
function isPointOnSegment(p, q, r) {
    return (
        q.x <= Math.max(p.x, r.x) &&
        q.x >= Math.min(p.x, r.x) &&
        q.y <= Math.max(p.y, r.y) &&
        q.y >= Math.min(p.y, r.y)
    );
}

/**
 * Helper: checks whether segments AB and CD intersect.
 */
function segmentsIntersect(a, b, c, d) {
    const o1 = crossOrientation(a, b, c);
    const o2 = crossOrientation(a, b, d);
    const o3 = crossOrientation(c, d, a);
    const o4 = crossOrientation(c, d, b);

    if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) {
        return true;
    }

    if (o1 === 0 && isPointOnSegment(a, c, b)) return true;
    if (o2 === 0 && isPointOnSegment(a, d, b)) return true;
    if (o3 === 0 && isPointOnSegment(c, a, d)) return true;
    if (o4 === 0 && isPointOnSegment(c, b, d)) return true;

    return false;
}

/**
 * Checks whether a polygon contains duplicate vertices, fold-backs,
 * or self-intersecting edges.
 * @param {Array<object>} vertices
 * @returns {boolean} True if self-intersecting or invalid overlap exists.
 */
function checkPolygonIntersection(vertices) {
    if (!Array.isArray(vertices) || vertices.length < 3) {
        return false;
    }

    const pts = vertices.map((v) => ({
        x: v.col !== undefined ? v.col : v.x,
        y: v.row !== undefined ? v.row : v.y
    }));

    const n = pts.length;

    // 1. Check duplicate vertices
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            if (pts[i].x === pts[j].x && pts[i].y === pts[j].y) {
                return true;
            }
        }
    }

    // 2. Check consecutive edges for 180-degree collinear fold-back
    for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const c = pts[(i + 2) % n];
        if (crossOrientation(a, b, c) === 0) {
            const dot = (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y);
            if (dot < 0) {
                return true;
            }
        }
    }

    // 3. Check all non-adjacent edge pairs for intersection
    for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];

        for (let j = i + 2; j < n; j++) {
            // Skip wrap-around adjacent pair (edge n-1 and edge 0)
            if (i === 0 && j === n - 1) {
                continue;
            }
            const c = pts[j];
            const d = pts[(j + 1) % n];
            if (segmentsIntersect(a, b, c, d)) {
                return true;
            }
        }
    }

    return false;
}

/**
 * Validates polygon vertex count, non-self-intersection, and non-zero area.
 * @param {Array<object>} vertices
 * @returns {{ valid: boolean, reason: string }}
 */
function validatePolygon(vertices) {
    if (!Array.isArray(vertices) || vertices.length < 3) {
        return { valid: false, reason: "INVALID POLYGON (< 3 VERTICES)" };
    }

    if (checkPolygonIntersection(vertices)) {
        return { valid: false, reason: "SELF-INTERSECTING POLYGON REJECTED" };
    }

    const area = calculatePolygonArea(vertices);
    if (area <= 0) {
        return { valid: false, reason: "ZERO-AREA POLYGON REJECTED" };
    }

    return { valid: true, reason: "AREA CALCULATED" };
}

/**
 * Stores calculated polygon area telemetry for HUD display and preview rendering,
 * keeping the data ready for the next territory capture phase.
 * @param {object} result
 */
function displayAreaResult(result) {
    areaState.area = result.area;
    areaState.animatedArea = 0;
    areaState.perimeter = result.perimeter;
    areaState.vertexCount = result.vertexCount;
    areaState.percentage = result.percentage;
    areaState.status = result.valid ? "SUCCESS" : "INVALID";
    areaState.vertices = result.vertices || [];
    areaState.previewTimer = result.valid ? areaState.previewDuration : 0;

    if (areaState.vertices.length > 0) {
        let sumX = 0;
        let sumY = 0;
        for (const v of areaState.vertices) {
            sumX += v.screenX;
            sumY += v.screenY;
        }
        areaState.centerX = sumX / areaState.vertices.length;
        areaState.centerY = sumY / areaState.vertices.length;
    }

    gameState.lastCalculatedArea = result.valid ? { ...result } : null;
}

/**
 * Finds the shortest orthogonal path along existing captured cells from a closing
 * captured cell back to the trace starting cell so open arcs anchored on captured
 * territory form clean closed polygons.
 * @param {{row: number, col: number}} fromCell
 * @param {{row: number, col: number}} toCell
 * @returns {Array<{row: number, col: number}>|null}
 */
function findCapturedBoundaryBridge(fromCell, toCell) {
    if (fromCell.row === toCell.row && fromCell.col === toCell.col) {
        return [];
    }

    const queue = [{ row: fromCell.row, col: fromCell.col }];
    const visited = new Set([`${fromCell.row},${fromCell.col}`]);
    const parent = new Map();
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (queue.length > 0) {
        const curr = queue.shift();
        if (curr.row === toCell.row && curr.col === toCell.col) {
            const bridge = [];
            let key = `${toCell.row},${toCell.col}`;
            while (key !== `${fromCell.row},${fromCell.col}`) {
                const [r, c] = key.split(",").map(Number);
                if (r !== toCell.row || c !== toCell.col) {
                    bridge.unshift({ row: r, col: c });
                }
                key = parent.get(key);
            }
            return bridge;
        }

        for (const [dr, dc] of dirs) {
            const nr = curr.row + dr;
            const nc = curr.col + dc;
            const key = `${nr},${nc}`;
            if (
                nr < 0 || nr >= GRID_LAYOUT.rows ||
                nc < 0 || nc >= GRID_LAYOUT.cols ||
                visited.has(key)
            ) {
                continue;
            }
            const nCell = grid[nr][nc];
            const isTarget = nr === toCell.row && nc === toCell.col;
            if (isTarget || nCell.isCaptured) {
                visited.add(key);
                parent.set(key, `${curr.row},${curr.col}`);
                queue.push({ row: nr, col: nc });
            }
        }
    }

    return null;
}

/**
 * Ray-casting point-in-polygon check that accurately treats horizontal/vertical
 * polygon boundary edges as inside the polygon.
 * @param {number} px - Test X coordinate (screen or polygon coordinate space).
 * @param {number} py - Test Y coordinate (screen or polygon coordinate space).
 * @param {Array<object>} polygon - Array of polygon vertices.
 * @returns {boolean}
 */
function isPointInsidePolygon(px, py, polygon) {
    if (!Array.isArray(polygon) || polygon.length < 3) {
        return false;
    }

    const eps = 1e-6;
    const n = polygon.length;
    const getXY = (v) => ({
        x: v.screenX !== undefined ? v.screenX : (v.col !== undefined ? v.col : v.x),
        y: v.screenY !== undefined ? v.screenY : (v.row !== undefined ? v.row : v.y)
    });

    // 1. Check if point lies directly on any horizontal, vertical, or angled edge
    for (let i = 0; i < n; i++) {
        const a = getXY(polygon[i]);
        const b = getXY(polygon[(i + 1) % n]);
        const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
        if (Math.abs(cross) <= eps) {
            const withinX = px >= Math.min(a.x, b.x) - eps && px <= Math.max(a.x, b.x) + eps;
            const withinY = py >= Math.min(a.y, b.y) - eps && py <= Math.max(a.y, b.y) + eps;
            if (withinX && withinY) {
                return true;
            }
        }
    }

    // 2. Ray-casting for strict interior points
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
        const pi = getXY(polygon[i]);
        const pj = getXY(polygon[j]);

        const intersect =
            (pi.y > py) !== (pj.y > py) &&
            px < ((pj.x - pi.x) * (py - pi.y)) / (pj.y - pi.y) + pi.x;

        if (intersect) {
            inside = !inside;
        }
    }

    return inside;
}

/**
 * Finds all valid grid cells whose center coordinates lie inside (or on) the polygon,
 * excluding WALL and HAZARD cells and avoiding duplicate entries.
 * @param {Array<object>} polygon
 * @returns {Array<object>}
 */
function findEnclosedCells(polygon) {
    if (!Array.isArray(polygon) || polygon.length < 3) {
        return [];
    }

    // Compute bounding box in grid coordinates for efficiency
    let minRow = GRID_LAYOUT.rows - 1;
    let maxRow = 0;
    let minCol = GRID_LAYOUT.cols - 1;
    let maxCol = 0;

    for (const v of polygon) {
        const r = v.row !== undefined ? v.row : v.y;
        const c = v.col !== undefined ? v.col : v.x;
        if (r < minRow) minRow = r;
        if (r > maxRow) maxRow = r;
        if (c < minCol) minCol = c;
        if (c > maxCol) maxCol = c;
    }

    minRow = Math.max(0, Math.floor(minRow));
    maxRow = Math.min(GRID_LAYOUT.rows - 1, Math.ceil(maxRow));
    minCol = Math.max(0, Math.floor(minCol));
    maxCol = Math.min(GRID_LAYOUT.cols - 1, Math.ceil(maxCol));

    const enclosed = [];
    for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
            const cell = grid[row][col];
            if (!cell || cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
                continue;
            }
            const cx = cell.x + cell.width / 2;
            const cy = cell.y + cell.height / 2;
            if (isPointInsidePolygon(cx, cy, polygon)) {
                enclosed.push(cell);
            }
        }
    }

    return enclosed;
}

/**
 * Converts newly enclosed uncaptured cells into CAPTURED cells while preserving
 * previously captured territory and returning the count of newly captured cells.
 * @param {Array<object>} enclosedCells
 * @returns {{ newCount: number, newlyCaptured: Array<object> }}
 */
function updateCapturedCells(enclosedCells) {
    territoryState.previousCapturedCells = territoryState.capturedCells;
    const newlyCaptured = [];

    for (const cell of enclosedCells) {
        if (cell.isCaptured || cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
            continue;
        }

        cell.isCaptured = true;
        if (cell.row !== player.playerRow || cell.col !== player.playerCol) {
            cell.type = CELL_TYPES.CAPTURED;
            cell.isOccupied = false;
        }
        newlyCaptured.push(cell);
    }

    // Recompute exact total captured count from grid to prevent any double-counting
    let totalCaptured = 0;
    for (let r = 0; r < GRID_LAYOUT.rows; r++) {
        for (let c = 0; c < GRID_LAYOUT.cols; c++) {
            if (grid[r][c].isCaptured) {
                totalCaptured++;
            }
        }
    }

    territoryState.capturedCells = totalCaptured;
    territoryState.newlyCapturedCells = newlyCaptured.length;

    return {
        newCount: newlyCaptured.length,
        newlyCaptured
    };
}

/**
 * Calculates total captured territory percentage (clamped 0..100%).
 * @returns {number}
 */
function calculateCapturedPercentage() {
    const total = territoryState.totalGridCells || (GRID_LAYOUT.rows * GRID_LAYOUT.cols);
    const pct = total > 0 ? (territoryState.capturedCells / total) * 100 : 0;
    const clamped = Math.min(100, Math.round(pct * 100) / 100);
    territoryState.capturedPercentage = clamped;
    gameState.territoryPercentage = clamped;
    return clamped;
}

/**
 * Awards 10 points per newly captured cell plus a +50 bonus for >= 25 new cells.
 * @param {number} newlyCapturedCount
 * @returns {{ basePoints: number, bonusPoints: number, totalAwarded: number }}
 */
function awardCapturePoints(newlyCapturedCount) {
    if (newlyCapturedCount <= 0) {
        territoryState.lastCaptureBonus = 0;
        return { basePoints: 0, bonusPoints: 0, totalAwarded: 0 };
    }

    const basePoints = newlyCapturedCount * SCORING_CONFIG.pointsPerCell;
    const bonusPoints = newlyCapturedCount >= SCORING_CONFIG.largeCaptureThreshold
        ? SCORING_CONFIG.largeCaptureBonus
        : 0;
    const totalAwarded = basePoints + bonusPoints;

    territoryState.lastCaptureBonus = bonusPoints;
    territoryState.currentScore += totalAwarded;
    gameState.score = territoryState.currentScore;

    return { basePoints, bonusPoints, totalAwarded };
}

/**
 * Triggers smooth capture wave, cell highlight fade, and plasma particle burst.
 * @param {Array<object>} newlyCaptured
 * @param {Array<object>} polygon
 */
function animateTerritoryCapture(newlyCaptured, polygon) {
    if (newlyCaptured.length === 0) {
        return;
    }

    territoryState.recentCells = newlyCaptured;
    territoryState.captureAnimTimer = territoryState.captureAnimDuration;

    let sumX = 0;
    let sumY = 0;
    for (const cell of newlyCaptured) {
        sumX += cell.x + cell.width / 2;
        sumY += cell.y + cell.height / 2;
    }
    territoryState.waveCenterX = sumX / newlyCaptured.length;
    territoryState.waveCenterY = sumY / newlyCaptured.length;

    let maxDist = 40;
    for (const v of polygon) {
        const vx = v.screenX !== undefined ? v.screenX : areaState.centerX;
        const vy = v.screenY !== undefined ? v.screenY : areaState.centerY;
        const d = Math.hypot(vx - territoryState.waveCenterX, vy - territoryState.waveCenterY);
        if (d > maxDist) maxDist = d;
    }
    territoryState.waveMaxRadius = maxDist + 36;

    // Spawn burst plasma particles over newly captured cells
    const sampleStep = Math.max(1, Math.floor(newlyCaptured.length / 18));
    for (let i = 0; i < newlyCaptured.length; i += sampleStep) {
        if (territoryState.captureParticles.length >= 48) {
            break;
        }
        const cell = newlyCaptured[i];
        territoryState.captureParticles.push({
            x: cell.x + cell.width / 2,
            y: cell.y + cell.height / 2,
            vx: (Math.random() - 0.5) * 32,
            vy: -(12 + Math.random() * 24),
            life: 0.75,
            maxLife: 0.75,
            size: 1.8 + Math.random() * 1.4
        });
    }
}

/**
 * Checks whether the current level's target territory percentage has been reached.
 * @returns {boolean}
 */
function checkLevelCompletion() {
    const target = getLevelTarget(gameState.currentLevel);
    if (territoryState.capturedPercentage >= target && !territoryState.levelCompleted) {
        territoryState.levelCompleted = true;
        territoryState.victoryTimer = 0;
        territoryState.animatedPercentage = territoryState.capturedPercentage;
        gameState.isVictory = true;
        gameState.unlockedLevel = Math.max(gameState.unlockedLevel, Math.min(5, gameState.currentLevel + 1));
        player.status = "VICTORY";
        if (gameState.currentLevel === 1) {
            level1State.showComplete = true;
            tutorialState.completed = true;
            tutorialState.active = false;
        } else if (gameState.currentLevel === 2) {
            level2State.showComplete = true;
        } else if (gameState.currentLevel === 3) {
            level3State.showComplete = true;
        } else if (gameState.currentLevel === 4) {
            level4State.showComplete = true;
        } else if (gameState.currentLevel === 5) {
            level5State.showIntro = false;
        }
        clearInputState();
        showStatusNotice(`LEVEL ${gameState.currentLevel} COMPLETE!`);
        playSoundEffect("level");
        recordLevelCompletion(gameState.currentLevel);
        if (gameState.currentLevel === 5) {
            triggerFinalVictory();
        }
        return true;
    }
    return false;
}

/**
 * Full territory capture pipeline triggered after valid polygon closure:
 * finds enclosed cells, converts EMPTY -> CAPTURED, calculates percentage,
 * awards points + bonus, triggers visual effects, and checks level target.
 * @param {Array<object>} polygon
 * @returns {object} Capture summary.
 */
function captureTerritory(polygon) {
    const enclosed = findEnclosedCells(polygon);
    const { newCount, newlyCaptured } = updateCapturedCells(enclosed);
    const percentage = calculateCapturedPercentage();
    const points = awardCapturePoints(newCount);

    territoryState.lastCapturedArea = newCount;
    animateTerritoryCapture(newlyCaptured, polygon);
    if (newCount > 0) {
        unlockAchievement("firstCapture");
        playSoundEffect("capture");
    }
    if (percentage >= 20) unlockAchievement("gridMaster");
    if (gameState.currentLevel === 5) {
        checkLevel5Completion();
    } else if (gameState.currentLevel === 4) {
        checkLevel4Completion();
    } else {
        checkLevelCompletion();
    }

    return {
        enclosedCount: enclosed.length,
        newlyCapturedCount: newCount,
        totalCaptured: territoryState.capturedCells,
        percentage,
        points
    };
}

/**
 * Completes a valid closed trace loop, computes Shoelace area,
 * executes territory capture & scoring, and returns player to NORMAL mode.
 * @param {object} closingCell
 */
function completeTracing(closingCell) {
    if (!traceState.isTracing) {
        return;
    }

    let rawPath = traceState.path.map((pt) => ({ row: pt.row, col: pt.col }));

    // If closing onto a different CAPTURED cell, bridge back along existing captured cells
    if (
        traceState.startPoint &&
        (closingCell.row !== traceState.startPoint.row || closingCell.col !== traceState.startPoint.col)
    ) {
        rawPath.push({ row: closingCell.row, col: closingCell.col });
        const bridge = findCapturedBoundaryBridge(closingCell, traceState.startPoint);
        if (!bridge) {
            areaState.status = "INVALID";
            cancelTracing("INVALID BOUNDARY CLOSURE");
            return;
        }
        rawPath = rawPath.concat(bridge);
    }

    const vertices = getPolygonVertices(rawPath);
    const validation = validatePolygon(vertices);

    if (!validation.valid) {
        areaState.status = "INVALID";
        cancelTracing(validation.reason);
        return;
    }

    const area = calculatePolygonArea(vertices);
    const perimeter = calculatePolygonPerimeter(vertices);
    const percentage = calculateGridPercentage(area);

    const cx = closingCell.x + closingCell.width / 2;
    const cy = closingCell.y + closingCell.height / 2;

    traceState.completedPath = traceState.path.map((pt) => ({ ...pt }));
    traceState.completedPath.push({ row: closingCell.row, col: closingCell.col, x: cx, y: cy });
    traceState.closingPoint = { row: closingCell.row, col: closingCell.col, x: cx, y: cy };
    traceState.closingTimer = 0.85;

    displayAreaResult({
        valid: true,
        area,
        perimeter,
        vertexCount: vertices.length,
        percentage,
        vertices
    });

    resetTracePath();
    player.mode = "NORMAL";

    const captureSummary = captureTerritory(vertices);
    const bonusTag = captureSummary.points.bonusPoints > 0
        ? ` (+${captureSummary.points.bonusPoints} BONUS!)`
        : "";

    setTraceFeedback(
        `CAPTURED ${captureSummary.newlyCapturedCount} CELLS (+${captureSummary.points.totalAwarded} PTS)${bonusTag}`,
        "SUCCESS",
        3.2
    );
}

/**
 * Cancels the active trace on wall collision or failure, triggers failure animation,
 * clears temporary path cells, and returns the player to a safe starting position.
 * @param {string} [reason="TRACE FAILED"]
 */
function cancelTracing(reason = "TRACE FAILED") {
    if (!traceState.isTracing) {
        return;
    }

    // Snapshot broken path for short failure flash animation
    traceState.failedPath = traceState.path.map((pt) => ({ ...pt }));
    traceState.failureTimer = 0.55;

    const safeOrigin = traceState.safeOrigin;
    resetTracePath();
    player.mode = "NORMAL";

    // Clear player's current cell before returning to safe origin
    const currCell = grid[player.playerRow] && grid[player.playerRow][player.playerCol];
    if (currCell && currCell.type === CELL_TYPES.PLAYER) {
        currCell.type = currCell.isCaptured ? CELL_TYPES.CAPTURED : CELL_TYPES.EMPTY;
        currCell.isOccupied = false;
    }

    // Return player to valid safe starting position
    if (safeOrigin && grid[safeOrigin.row] && grid[safeOrigin.row][safeOrigin.col]) {
        const safeCell = grid[safeOrigin.row][safeOrigin.col];
        safeCell.type = CELL_TYPES.PLAYER;
        safeCell.isOccupied = true;

        player.playerRow = safeOrigin.row;
        player.playerCol = safeOrigin.col;
        player.playerX = safeCell.x + safeCell.width / 2;
        player.playerY = safeCell.y + safeCell.height / 2;
        player.startX = player.playerX;
        player.startY = player.playerY;
        player.targetX = player.playerX;
        player.targetY = player.playerY;
        player.isMoving = false;
        player.moveProgress = 1;
        player.trail = [];

        gameState.playerPosition = {
            row: safeOrigin.row,
            col: safeOrigin.col,
            x: player.playerX,
            y: player.playerY
        };
    }

    player.blockedTimer = 0.32;
    setTraceFeedback(reason, "ERROR", 2.6);
}

/**
 * Clears the active trace array and restores any TRACE cells on the grid to EMPTY.
 */
function resetTracePath() {
    for (const pt of traceState.path) {
        const cell = grid[pt.row] && grid[pt.row][pt.col];
        if (cell && cell.type === CELL_TYPES.TRACE) {
            cell.type = cell.isCaptured ? CELL_TYPES.CAPTURED : CELL_TYPES.EMPTY;
            cell.isOccupied = false;
        }
    }

    // Safety sweep in case any stray TRACE cell exists
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            if (grid[r][c].type === CELL_TYPES.TRACE) {
                grid[r][c].type = grid[r][c].isCaptured ? CELL_TYPES.CAPTURED : CELL_TYPES.EMPTY;
                grid[r][c].isOccupied = false;
            }
        }
    }

    traceState.isTracing = false;
    traceState.path = [];
    traceState.startPoint = null;
    traceState.safeOrigin = null;
}

/**
 * Updates tracing animations, trail energy particles, and feedback timers.
 * @param {number} deltaTime
 */
function updateTracing(deltaTime) {
    if (traceState.closingTimer > 0) {
        traceState.closingTimer = Math.max(0, traceState.closingTimer - deltaTime);
        if (traceState.closingTimer === 0) {
            traceState.closingPoint = null;
            traceState.completedPath = [];
        }
    }

    if (traceState.failureTimer > 0) {
        traceState.failureTimer = Math.max(0, traceState.failureTimer - deltaTime);
        if (traceState.failureTimer === 0) {
            traceState.failedPath = [];
        }
    }

    if (traceState.feedbackTimer > 0) {
        traceState.feedbackTimer = Math.max(0, traceState.feedbackTimer - deltaTime);
        if (traceState.feedbackTimer === 0) {
            traceState.feedbackMessage = "";
        }
    }

    for (let i = traceState.trailParticles.length - 1; i >= 0; i--) {
        const p = traceState.trailParticles[i];
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        p.life -= deltaTime;
        if (p.life <= 0) {
            traceState.trailParticles.splice(i, 1);
        }
    }

    // Emit occasional ambient plasma sparks along active trace segments
    if (traceState.isTracing && traceState.path.length > 0 && traceState.trailParticles.length < 28) {
        if (Math.random() < deltaTime * 12) {
            const pt = traceState.path[Math.floor(Math.random() * traceState.path.length)];
            traceState.trailParticles.push({
                x: pt.x + (Math.random() - 0.5) * 8,
                y: pt.y + (Math.random() - 0.5) * 8,
                vx: (Math.random() - 0.5) * 14,
                vy: -(6 + Math.random() * 14),
                life: 0.45,
                maxLife: 0.45,
                size: 1.2 + Math.random() * 1.2
            });
        }
    }
}

/**
 * Initiates smooth grid-cell movement in the given direction if valid,
 * integrates boundary tracing validation, closure, and wall failure handling.
 * @param {"UP"|"DOWN"|"LEFT"|"RIGHT"} direction
 * @returns {boolean} True if movement started, false if blocked or busy.
 */
function movePlayer(direction) {
    if (!canAcceptGameplayInput() || player.isMoving) {
        return false;
    }

    const vec = DIRECTION_VECTORS[direction];
    if (!vec) {
        return false;
    }

    player.playerDirection = direction;
    const nextRow = player.playerRow + vec.dr;
    const nextCol = player.playerCol + vec.dc;

    // Handle wall or grid-boundary collisions
    if (checkPlayerCollision(nextRow, nextCol)) {
        const isOutOfBounds =
            nextRow < 0 ||
            nextRow >= GRID_LAYOUT.rows ||
            nextCol < 0 ||
            nextCol >= GRID_LAYOUT.cols;

        if (traceState.isTracing && !isOutOfBounds) {
            // Colliding with an invalid WALL cell cancels the active trace
            if (grid[nextRow] && grid[nextRow][nextCol]) {
                engine.invalidCell = grid[nextRow][nextCol];
                engine.invalidCellTimer = 0.35;
            }
            cancelTracing("WALL COLLISION â€” TRACE FAILED");
            return false;
        }

        player.blockedTimer = 0.24;
        player.blockedDir = direction;
        if (traceState.isTracing && isOutOfBounds) {
            setTraceFeedback("GRID BOUNDARY â€” STAY INSIDE GRID", "ERROR", 1.5);
        } else if (grid[nextRow] && grid[nextRow][nextCol]) {
            engine.invalidCell = grid[nextRow][nextCol];
            engine.invalidCellTimer = 0.28;
        }
        return false;
    }

    // Validate tracing path rules (adjacency, self-intersection, loop closure)
    let isClosingLoop = false;
    if (traceState.isTracing) {
        const validation = validateTracePath(nextRow, nextCol);
        if (!validation.valid) {
            player.blockedTimer = 0.24;
            player.blockedDir = direction;
            if (grid[nextRow] && grid[nextRow][nextCol]) {
                engine.invalidCell = grid[nextRow][nextCol];
                engine.invalidCellTimer = 0.3;
            }
            setTraceFeedback(validation.reason, "ERROR", 1.8);
            return false;
        }
        isClosingLoop = validation.isClosing;
    }

    // Update previous cell state (TRACE if tracing, preserve CAPTURED if captured, else EMPTY)
    const prevCell = grid[player.playerRow][player.playerCol];
    if (prevCell) {
        if (traceState.isTracing) {
            prevCell.type = CELL_TYPES.TRACE;
            prevCell.isOccupied = true;
        } else if (prevCell.isCaptured) {
            prevCell.type = CELL_TYPES.CAPTURED;
            prevCell.isOccupied = false;
        } else {
            prevCell.type = CELL_TYPES.EMPTY;
            prevCell.isOccupied = false;
        }
    }

    // Mark next cell as PLAYER
    const nextCell = grid[nextRow][nextCol];
    nextCell.type = CELL_TYPES.PLAYER;
    nextCell.isOccupied = true;

    player.playerRow = nextRow;
    player.playerCol = nextCol;
    player.playerSpeed = inputSettings.movementAnimationSpeed;
    player.startX = player.playerX;
    player.startY = player.playerY;
    player.targetX = nextCell.x + nextCell.width / 2;
    player.targetY = nextCell.y + nextCell.height / 2;
    player.moveProgress = 0;
    player.isMoving = true;
    const now = performance.now() / 1000;
    if (now - audioState.lastMovementSoundAt >= 0.13) {
        playSoundEffect("move");
        audioState.lastMovementSoundAt = now;
    }

    gameState.playerPosition = {
        row: nextRow,
        col: nextCol,
        x: player.playerX,
        y: player.playerY
    };

    if (traceState.isTracing) {
        if (isClosingLoop) {
            completeTracing(nextCell);
        } else {
            addTracePoint(nextRow, nextCol);
        }
    }

    if (tutorialState.active) {
        tutorialState.hasMoved = true;
    }

    return true;
}

/**
 * Maps a KeyboardEvent to a cardinal movement direction.
 * @param {KeyboardEvent} event
 * @returns {"UP"|"DOWN"|"LEFT"|"RIGHT"|null}
 */
function mapKeyToDirection(event) {
    switch (event.key) {
        case "ArrowUp":
        case "w":
        case "W":
            return "UP";
        case "ArrowDown":
        case "s":
        case "S":
            return "DOWN";
        case "ArrowLeft":
        case "a":
        case "A":
            return "LEFT";
        case "ArrowRight":
        case "d":
        case "D":
            return "RIGHT";
        default:
            return null;
    }
}

/**
 * Handles keyboard shortcuts (ESC, R, M) and Arrow/WASD movement input.
 * Prevents unwanted OS repeat floods and browser scrolling on arrow keys.
 * @param {KeyboardEvent} event
 */
function handleKeyDown(event) {
    if (event.isTrusted) {
        unlockAudioContext();
    }
    if (event.key.startsWith("Arrow") || event.code === "Space" || event.key === " ") {
        event.preventDefault();
    }

    // Ignore automatic OS key-repeat events to avoid duplicate movement triggers
    if (event.repeat) {
        return;
    }

    if (event.key === "Escape") {
        if (uiState.screen === "SETTINGS") {
            returnFromSettings();
        } else if (uiState.screen === "RESET_CONFIRM") {
            uiState.screen = "SETTINGS";
        } else if (uiState.screen === "LEVEL_SELECT" || uiState.screen === "HOW_TO_PLAY" || uiState.screen === "CREDITS") {
            goToMainMenu();
        } else if (uiState.screen === "GAME" && (
            level1State.showIntro || level2State.showIntro || level3State.showIntro ||
            level4State.showIntro || level5State.showIntro
        )) {
            goToMainMenu();
        } else {
            togglePause();
        }
        return;
    }

    if (uiState.screen !== "GAME") {
        const enabledButtons = Object.keys(uiState.buttons).filter((id) => uiState.buttons[id].enabled);
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (enabledButtons.length > 0) {
                let index = enabledButtons.indexOf(uiState.focusedButton);
                index = event.key === "ArrowDown"
                    ? (index + 1 + enabledButtons.length) % enabledButtons.length
                    : (index - 1 + enabledButtons.length) % enabledButtons.length;
                uiState.focusedButton = enabledButtons[index];
            }
            return;
        }
        if (event.key === "Enter" || event.code === "Space" || event.key === " ") {
            const id = uiState.focusedButton || enabledButtons[0];
            if (id) {
                playSoundEffect("ui");
                activateInterfaceButton(id);
            }
            return;
        }
        return;
    }

    if (event.key === "r" || event.key === "R") {
        if (uiState.screen !== "GAME") return;
        if (!level1State.showIntro && !level2State.showIntro && !level3State.showIntro && !level4State.showIntro && !level5State.showIntro) {
            restartCurrentLevel();
        }
        return;
    }

    if (level1State.showIntro && (event.key === "Enter" || event.code === "Space" || event.key === " ")) {
        startLevel1();
        return;
    }

    if (level2State.showIntro && (event.key === "Enter" || event.code === "Space" || event.key === " ")) {
        startLevel2();
        return;
    }

    if (level3State.showIntro && (event.key === "Enter" || event.code === "Space" || event.key === " ")) {
        startLevel3();
        return;
    }
    if (level4State.showIntro && (event.key === "Enter" || event.code === "Space" || event.key === " ")) {
        startLevel4();
        return;
    }
    if (level5State.showIntro && (event.key === "Enter" || event.code === "Space" || event.key === " ")) {
        startLevel5();
        return;
    }

    if ((event.key === "Enter" || event.key === "n" || event.key === "N") && territoryState.levelCompleted) {
        advanceToNextLevel();
        return;
    }

    if (event.key === "Enter" && gameState.isGameOver) {
        restartCurrentLevel();
        return;
    }

    if (event.key === "m" || event.key === "M") {
        toggleSound();
        return;
    }

    if (!inputSettings.keyboardEnabled || !canAcceptGameplayInput()) {
        return;
    }

    if (event.code === "Space" || event.key === " ") {
        inputSettings.currentInputMethod = "KEYBOARD";
        startTracing();
        return;
    }

    const direction = mapKeyToDirection(event);
    if (!direction) {
        return;
    }

    inputSettings.currentInputMethod = "KEYBOARD";

    if (!engine.activeKeys.includes(direction)) {
        engine.activeKeys.push(direction);
    }

    // Trigger immediate single-step move if ready
    if (!player.isMoving) {
        if (movePlayer(direction)) {
            engine.repeatTimer = inputSettings.movementRepeatDelay;
        }
    }
}

/**
 * Removes released movement keys from the active input queue.
 * @param {KeyboardEvent} event
 */
function handleKeyUp(event) {
    const direction = mapKeyToDirection(event);
    if (!direction) {
        return;
    }

    const index = engine.activeKeys.indexOf(direction);
    if (index !== -1) {
        engine.activeKeys.splice(index, 1);
    }

    if (engine.activeKeys.length === 0) {
        engine.repeatTimer = 0;
    }
}

/**
 * Preserved Phase 6 keyboard handler aliases.
 */
function handlePlayerInput(event) {
    handleKeyDown(event);
}

function handlePlayerKeyUp(event) {
    handleKeyUp(event);
}

/**
 * Processes held keyboard input with controlled repeat intervals and
 * enforces four-directional priority without conflicts.
 * @param {number} deltaTime
 */
function processPlayerInput(deltaTime) {
    if (!inputSettings.keyboardEnabled || !canAcceptGameplayInput()) {
        return;
    }

    if (engine.repeatTimer > 0) {
        engine.repeatTimer = Math.max(0, engine.repeatTimer - deltaTime);
    }

    if (!player.isMoving && engine.activeKeys.length > 0 && engine.repeatTimer <= 0) {
        inputSettings.currentInputMethod = "KEYBOARD";
        const nextDir = engine.activeKeys[engine.activeKeys.length - 1];
        if (movePlayer(nextDir)) {
            engine.repeatTimer = inputSettings.movementRepeatDelay;
        } else {
            engine.repeatTimer = inputSettings.movementRepeatDelay;
        }
    }
}

/**
 * Updates smooth player interpolation between grid cells and synchronizes coordinates.
 * @param {number} deltaTime
 */
function updatePlayerPosition(deltaTime) {
    if (player.isMoving) {
        player.moveProgress += deltaTime * player.playerSpeed;

        // Record glowing trail sample while moving
        player.trail.push({
            x: player.playerX,
            y: player.playerY,
            life: 0.24,
            maxLife: 0.24
        });
        if (player.trail.length > 16) {
            player.trail.shift();
        }

        if (player.moveProgress >= 1) {
            player.moveProgress = 1;
            player.playerX = player.targetX;
            player.playerY = player.targetY;
            player.isMoving = false;
        } else {
            // Smooth ease-out interpolation between adjacent cells
            const t = 1 - Math.pow(1 - player.moveProgress, 2);
            player.playerX = player.startX + (player.targetX - player.startX) * t;
            player.playerY = player.startY + (player.targetY - player.startY) * t;
        }

        gameState.playerPosition.x = player.playerX;
        gameState.playerPosition.y = player.playerY;
    }
}

/**
 * Updates player visual effects: rotating energy ring, plasma core pulse,
 * orbiting particles, trail fade, and blocked-collision animation.
 * @param {number} deltaTime
 */
function animatePlayerEffects(deltaTime) {
    player.ringAngle = (player.ringAngle + deltaTime * 2.4) % (Math.PI * 2);
    player.pulsePhase += deltaTime * 4.2;

    if (player.blockedTimer > 0) {
        player.blockedTimer = Math.max(0, player.blockedTimer - deltaTime);
    }

    for (const p of player.plasmaParticles) {
        p.angle = (p.angle + deltaTime * p.speed) % (Math.PI * 2);
    }

    for (let i = player.trail.length - 1; i >= 0; i--) {
        player.trail[i].life -= deltaTime;
        if (player.trail[i].life <= 0) {
            player.trail.splice(i, 1);
        }
    }
}

/**
 * Main per-frame player update processing input, movement, and visual animations.
 * @param {number} deltaTime
 */
function updatePlayer(deltaTime) {
    processPlayerInput(deltaTime);
    updatePlayerPosition(deltaTime);
    animatePlayerEffects(deltaTime);
}

/**
 * Updates grid cell coordinates and dimensions to stay aligned with GRID_LAYOUT
 * without recreating existing cell states.
 */
function updateGridLayout() {
    const { x, y, rows, cols, cellSize } = GRID_LAYOUT;
    if (grid.length !== rows) {
        createGrid();
        return;
    }

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const cell = grid[row][col];
            cell.x = x + col * cellSize;
            cell.y = y + row * cellSize;
            cell.width = cellSize;
            cell.height = cellSize;
        }
    }
}

/**
 * Synchronizes the grid, player coordinates, and trace points when the browser resizes.
 */
function resizeGrid() {
    updateGridLayout();

    if (grid[player.playerRow] && grid[player.playerRow][player.playerCol]) {
        const cell = grid[player.playerRow][player.playerCol];
        player.targetX = cell.x + cell.width / 2;
        player.targetY = cell.y + cell.height / 2;
        if (!player.isMoving) {
            player.playerX = player.targetX;
            player.playerY = player.targetY;
            player.startX = player.targetX;
            player.startY = player.targetY;
        }
    }

    for (const pt of traceState.path) {
        const cell = grid[pt.row] && grid[pt.row][pt.col];
        if (cell) {
            pt.x = cell.x + cell.width / 2;
            pt.y = cell.y + cell.height / 2;
        }
    }

    if (traceState.startPoint) {
        const sCell = grid[traceState.startPoint.row] && grid[traceState.startPoint.row][traceState.startPoint.col];
        if (sCell) {
            traceState.startPoint.x = sCell.x + sCell.width / 2;
            traceState.startPoint.y = sCell.y + sCell.height / 2;
        }
    }

    if (areaState.vertices.length > 0) {
        let sumX = 0;
        let sumY = 0;
        for (const v of areaState.vertices) {
            const cell = grid[v.row] && grid[v.row][v.col];
            if (cell) {
                v.screenX = cell.x + cell.width / 2;
                v.screenY = cell.y + cell.height / 2;
            }
            sumX += v.screenX;
            sumY += v.screenY;
        }
        areaState.centerX = sumX / areaState.vertices.length;
        areaState.centerY = sumY / areaState.vertices.length;
    }

    spotlight.spotlightPositionX = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    spotlight.spotlightPositionY = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;

    for (const surge of surges) {
        for (const wp of surge.path) {
            const cell = grid[wp.row] && grid[wp.row][wp.col];
            if (cell) {
                wp.x = cell.x + cell.width / 2;
                wp.y = cell.y + cell.height / 2;
            }
        }
        const sCell = grid[surge.startRow] && grid[surge.startRow][surge.startCol];
        if (sCell) {
            surge.startX = sCell.x + sCell.width / 2;
            surge.startY = sCell.y + sCell.height / 2;
        }
    }
}

/**
 * Converts browser screen coordinates into a grid cell object inside the 20x20 grid,
 * returning null if the coordinates lie outside the playable grid boundaries.
 * @param {number} mouseX - Mouse X coordinate relative to the viewport (clientX).
 * @param {number} mouseY - Mouse Y coordinate relative to the viewport (clientY).
 * @returns {object|null}
 */
function convertMouseToGrid(mouseX, mouseY) {
    if (!engine.canvas || engine.scale <= 0) {
        return null;
    }

    const rect = engine.canvas.getBoundingClientRect();
    const canvasX = mouseX - rect.left;
    const canvasY = mouseY - rect.top;

    const logicalX = (canvasX - engine.offsetX) / engine.scale;
    const logicalY = (canvasY - engine.offsetY) / engine.scale;

    const { x, y, size, rows, cols, cellSize } = GRID_LAYOUT;
    if (
        logicalX < x ||
        logicalX >= x + size ||
        logicalY < y ||
        logicalY >= y + size
    ) {
        return null;
    }

    const col = Math.floor((logicalX - x) / cellSize);
    const row = Math.floor((logicalY - y) / cellSize);

    if (row < 0 || row >= rows || col < 0 || col >= cols) {
        return null;
    }

    return grid[row][col];
}

/**
 * Preserved Phase 5 mouse-to-grid helper delegating to convertMouseToGrid().
 * @param {number} mouseX
 * @param {number} mouseY
 * @returns {object|null}
 */
function getCellFromMouse(mouseX, mouseY) {
    return convertMouseToGrid(mouseX, mouseY);
}

/**
 * Checks whether a target cell is a valid neighboring step for mouse movement,
 * including valid tracing moves and loop closure.
 * @param {object} cell
 * @returns {boolean}
 */
function isValidMouseNeighbor(cell) {
    if (!cell) {
        return false;
    }
    const dr = Math.abs(cell.row - player.playerRow);
    const dc = Math.abs(cell.col - player.playerCol);
    if (dr + dc !== 1 || cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
        return false;
    }
    if (traceState.isTracing) {
        return validateTracePath(cell.row, cell.col).valid;
    }
    return true;
}

/**
 * Updates hovered grid cell and cursor feedback on mouse movement.
 * @param {MouseEvent} event
 */
function handleMouseMove(event) {
    if (uiState.screen !== "GAME") {
        handleInterfaceMove(event);
        return;
    }
    if (!inputSettings.mouseEnabled || !canAcceptGameplayInput()) {
        engine.hoveredCell = null;
        if (engine.canvas) {
            engine.canvas.style.cursor = "default";
        }
        return;
    }

    const cell = convertMouseToGrid(event.clientX, event.clientY);
    engine.hoveredCell = cell;

    if (engine.canvas) {
        if (!cell) {
            engine.canvas.style.cursor = "default";
        } else if (cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
            engine.canvas.style.cursor = "not-allowed";
        } else {
            engine.canvas.style.cursor = "crosshair";
        }
    }
}

/**
 * Clears hovered cell highlight when the pointer leaves the canvas.
 */
function handleMouseLeave() {
    engine.hoveredCell = null;
    uiState.hoveredButton = "";
    if (engine.canvas) {
        engine.canvas.style.cursor = "default";
    }
}

/**
 * Handles mouse clicks inside the 20x20 grid: ignores out-of-bounds clicks,
 * defers to keyboard priority while keys are held, selects valid cells,
 * and moves the player onto valid neighboring cells.
 * @param {MouseEvent} event
 */
function handleMouseClick(event) {
    if (event.isTrusted) {
        unlockAudioContext();
    }
    if (uiState.screen !== "GAME") {
        handleInterfaceClick(event);
        return;
    }

    // Handle Level 1 Intro START LEVEL button click
    if (level1State.showIntro && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const btn = level1State.startButtonBounds;
        if (lx >= btn.x && lx <= btn.x + btn.w && ly >= btn.y && ly <= btn.y + btn.h) {
            startLevel1();
        }
        return;
    }

    // Handle Level 2 Intro buttons (START LEVEL, MAIN MENU)
    if (level2State.showIntro && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level2State.startButtonBounds)) {
            startLevel2();
            return;
        }
        if (isInside(level2State.introMenuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Level 3 Intro buttons (START LEVEL, MAIN MENU)
    if (level3State.showIntro && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level3State.startButtonBounds)) {
            startLevel3();
            return;
        }
        if (isInside(level3State.introMenuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Level 4 Intro buttons (START LEVEL, MAIN MENU)
    if (level4State.showIntro && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level4State.startButtonBounds)) {
            startLevel4();
            return;
        }
        if (isInside(level4State.introMenuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    if (level5State.showIntro && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level5State.startButtonBounds)) {
            startLevel5();
            return;
        }
        if (isInside(level5State.introMenuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Level 1 Completion screen buttons (NEXT LEVEL, REPLAY LEVEL, MAIN MENU)
    if (territoryState.levelCompleted && gameState.currentLevel === 1 && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level1State.nextButtonBounds)) {
            advanceToNextLevel();
            return;
        }
        if (isInside(level1State.replayButtonBounds)) {
            restartLevel1();
            return;
        }
        if (isInside(level1State.menuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Level 2 Completion screen buttons (NEXT LEVEL, REPLAY LEVEL, MAIN MENU)
    if (territoryState.levelCompleted && gameState.currentLevel === 2 && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level2State.nextButtonBounds)) {
            advanceToNextLevel();
            return;
        }
        if (isInside(level2State.replayButtonBounds)) {
            restartLevel2();
            return;
        }
        if (isInside(level2State.menuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Level 3 Completion screen buttons (NEXT LEVEL, REPLAY LEVEL, MAIN MENU)
    if (territoryState.levelCompleted && gameState.currentLevel === 3 && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level3State.nextButtonBounds)) {
            advanceToNextLevel();
            return;
        }
        if (isInside(level3State.replayButtonBounds)) {
            restartLevel3();
            return;
        }
        if (isInside(level3State.menuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Level 4 Completion screen buttons
    if (territoryState.levelCompleted && gameState.currentLevel === 4 && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level4State.nextButtonBounds)) {
            advanceToNextLevel();
            return;
        }
        if (isInside(level4State.replayButtonBounds)) {
            restartLevel4();
            return;
        }
        if (isInside(level4State.menuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    if (level5State.finalVictory && level5State.showFinalMessage && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const isInside = (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h;

        if (isInside(level5State.playAgainButtonBounds)) {
            restartLevel5();
            return;
        }
        if (isInside(level5State.menuButtonBounds)) {
            goToMainMenu();
            return;
        }
        return;
    }

    // Handle Tutorial SKIP TUTORIAL button click without blocking grid clicks
    if (tutorialState.active && !tutorialState.skipped && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const sb = tutorialState.skipButtonBounds;
        if (lx >= sb.x && lx <= sb.x + sb.w && ly >= sb.y && ly <= sb.y + sb.h) {
            skipTutorial();
            return;
        }
    }

    // Allow clicking the Restart Level button on the Game Over overlay
    if (gameState.isGameOver && engine.canvas && engine.scale > 0) {
        const rect = engine.canvas.getBoundingClientRect();
        const lx = (event.clientX - rect.left - engine.offsetX) / engine.scale;
        const ly = (event.clientY - rect.top - engine.offsetY) / engine.scale;
        const restart = healthState.restartButtonBounds;
        const menu = healthState.menuButtonBounds;
        if (lx >= restart.x && lx <= restart.x + restart.w && ly >= restart.y && ly <= restart.y + restart.h) {
            restartCurrentLevel();
        } else if (lx >= menu.x && lx <= menu.x + menu.w && ly >= menu.y && ly <= menu.y + menu.h) {
            goToMainMenu();
        }
        return;
    }

    if (!inputSettings.mouseEnabled || !canAcceptGameplayInput()) {
        return;
    }

    // Ignore clicks outside the grid boundaries
    const cell = convertMouseToGrid(event.clientX, event.clientY);
    if (!cell) {
        return;
    }

    // Give keyboard movement priority while keyboard keys are actively held
    if (engine.activeKeys.length > 0) {
        return;
    }

    inputSettings.currentInputMethod = "MOUSE";

    // Prevent interaction with blocked WALL or HAZARD cells
    if (cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
        engine.invalidCell = cell;
        engine.invalidCellTimer = 0.35;
        player.blockedTimer = 0.24;
        return;
    }

    engine.selectedCell = cell;

    // Move player if a valid neighboring cell was clicked
    const dr = cell.row - player.playerRow;
    const dc = cell.col - player.playerCol;
    if (Math.abs(dr) + Math.abs(dc) === 1 && !player.isMoving) {
        if (dr === -1) {
            movePlayer("UP");
        } else if (dr === 1) {
            movePlayer("DOWN");
        } else if (dc === -1) {
            movePlayer("LEFT");
        } else if (dc === 1) {
            movePlayer("RIGHT");
        }
    }
}

/**
 * Populates subtle floating ionized particles across the logical substation space.
 */
function initParticles() {
    engine.particles = [];
    for (let i = 0; i < GAME_CONFIG.particleCount; i++) {
        engine.particles.push({
            x: Math.random() * GAME_CONFIG.logicalWidth,
            y: Math.random() * GAME_CONFIG.logicalHeight,
            radius: 0.8 + Math.random() * 1.6,
            speedY: -(6 + Math.random() * 14),
            speedX: (Math.random() - 0.5) * 8,
            alpha: 0.15 + Math.random() * 0.35,
            phase: Math.random() * Math.PI * 2
        });
    }
}

/**
 * Resizes the canvas backing store to fit the browser window while keeping
 * crisp high-DPI pixel density and computing an aspect-ratio-preserving
 * transform for the logical 16:9 substation layout.
 */
function resizeCanvas() {
    const { canvas, ctx } = engine;
    if (!canvas || !ctx) {
        return;
    }

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    engine.dpr = dpr;
    engine.viewportWidth = width;
    engine.viewportHeight = height;

    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));

    const scaleX = width / GAME_CONFIG.logicalWidth;
    const scaleY = height / GAME_CONFIG.logicalHeight;
    engine.scale = Math.min(scaleX, scaleY);

    engine.offsetX = (width - GAME_CONFIG.logicalWidth * engine.scale) / 2;
    engine.offsetY = (height - GAME_CONFIG.logicalHeight * engine.scale) / 2;

    resizeGrid();
}

/**
 * Continuous requestAnimationFrame loop calculating delta time in seconds
 * and driving update() and render() every frame.
 * @param {number} timestamp - High-resolution timestamp from requestAnimationFrame.
 */
function gameLoop(timestamp) {
    const rawDelta = (timestamp - engine.lastTimestamp) / 1000;
    engine.lastTimestamp = timestamp;

    // Clamp delta time so tab-switching does not cause large animation jumps
    const deltaTime = Math.min(Math.max(rawDelta, 0), GAME_CONFIG.maxDeltaTime);

    update(deltaTime);
    render();

    engine.animationFrameId = window.requestAnimationFrame(gameLoop);
}

/**
 * Updates animation timers, floating particles, electrical sparks,
 * and smooth visual transitions.
 * @param {number} deltaTime - Elapsed time since the previous frame in seconds.
 */
function update(deltaTime) {
    updateAchievementToast(deltaTime);
    if (engine.statusNoticeTimer > 0) {
        engine.statusNoticeTimer = Math.max(0, engine.statusNoticeTimer - deltaTime);
        if (engine.statusNoticeTimer === 0) {
            engine.statusNotice = "";
        }
    }

    if (engine.invalidCellTimer > 0) {
        engine.invalidCellTimer = Math.max(0, engine.invalidCellTimer - deltaTime);
        if (engine.invalidCellTimer === 0) {
            engine.invalidCell = null;
        }
    }

    // Keep ambient substation animations alive on intro screens
    if (level1State.showIntro || level2State.showIntro || level3State.showIntro || level4State.showIntro || level5State.showIntro) {
        engine.elapsedTime += deltaTime;
        if (engine.fadeAlpha < 1) {
            engine.fadeAlpha = Math.min(1, engine.fadeAlpha + deltaTime * 2.5);
        }
        updateParticles(deltaTime);
        updateSparks(deltaTime);
        return;
    }

    if (uiState.screen !== "GAME" || !gameState.gameRunning || gameState.gamePaused) {
        engine.elapsedTime += deltaTime;
        if (engine.fadeAlpha < 1) {
            engine.fadeAlpha = Math.min(1, engine.fadeAlpha + deltaTime * 2.5);
        }
        if (settingsState.visualEffects) {
            updateParticles(deltaTime);
            updateSparks(deltaTime);
        }
        return;
    }

    engine.elapsedTime += deltaTime;

    if (engine.fadeAlpha < 1) {
        engine.fadeAlpha = Math.min(1, engine.fadeAlpha + deltaTime * 2.5);
    }

    // Keep centered title as a subtle watermark so the player marker at center stays clearly visible
    const targetTitleFade = (engine.hoveredCell || engine.selectedCell || player.isMoving || traceState.isTracing) ? 0.08 : 0.16;
    engine.titleFade += (targetTitleFade - engine.titleFade) * Math.min(1, deltaTime * 10);

    updatePlayer(deltaTime);
    updateTracing(deltaTime);
    updateAreaPreview(deltaTime);
    updateTerritoryEffects(deltaTime);
    updateSpotlight(deltaTime);
    updateVisibility(deltaTime);
    updateSurges(deltaTime);
    updateLevel2(deltaTime);
    updateLevel3(deltaTime);
    updateLevel4(deltaTime);
    updateLevel5(deltaTime);
    updateInvulnerability(deltaTime);
    checkPlayerSurgeCollision();
    updateTutorial(deltaTime);
    if (settingsState.visualEffects) {
        updateParticles(deltaTime);
        updateSparks(deltaTime);
    }
}

/**
 * Initializes or restores the player's health and 3-life shield system.
 */
function initializeHealthSystem() {
    healthState.maxPlayerLives = 3;
    healthState.playerLives = healthState.maxPlayerLives;
    healthState.playerHealth = 100;
    healthState.isPlayerDamaged = false;
    healthState.isPlayerInvulnerable = false;
    healthState.damageAnimationTimer = 0;
    healthState.invulnerabilityTimer = 0;
    healthState.screenFlashTimer = 0;
    healthState.screenShakeTimer = 0;
    healthState.lifeLossAnimTimer = 0;
    healthState.damageParticles = [];
    gameState.lives = healthState.playerLives;
}

/**
 * Unlocks Web Audio safely inside an explicit user gesture.
 */
function unlockAudioContext() {
    try {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextConstructor) {
            if (!audioState.audioWarningShown) {
                console.warn("Web Audio is unavailable; Conduit Planimeter will run without sound.");
                audioState.audioWarningShown = true;
            }
            return;
        }
        if (!engine.audioCtx) {
            engine.audioCtx = new AudioContextConstructor();
            audioState.context = engine.audioCtx;
            audioState.masterGain = engine.audioCtx.createGain();
            audioState.musicGain = engine.audioCtx.createGain();
            audioState.sfxGain = engine.audioCtx.createGain();
            audioState.musicGain.connect(audioState.masterGain);
            audioState.sfxGain.connect(audioState.masterGain);
            audioState.masterGain.connect(engine.audioCtx.destination);
            updateAudioVolumes();
        }
        if (engine.audioCtx.state === "suspended") {
            engine.audioCtx.resume().then(() => {
                startBackgroundMusic(audioState.desiredTrack);
            }).catch((error) => {
                console.warn("Audio playback could not be resumed.", error);
            });
        } else {
            startBackgroundMusic(audioState.desiredTrack);
        }
    } catch (error) {
        if (!audioState.audioWarningShown) {
            console.warn("Audio initialization failed; gameplay remains available without sound.", error);
            audioState.audioWarningShown = true;
        }
    }
}

function updateAudioVolumes() {
    if (!audioState.context || !audioState.masterGain) return;
    const now = audioState.context.currentTime;
    audioState.masterGain.gain.setTargetAtTime(settingsState.muted ? 0 : settingsState.masterVolume, now, 0.03);
    audioState.musicGain.gain.setTargetAtTime(settingsState.musicVolume, now, 0.03);
    audioState.sfxGain.gain.setTargetAtTime(settingsState.sfxVolume, now, 0.03);
    gameState.soundEnabled = !settingsState.muted;
}

function setMusicScene(track) {
    audioState.desiredTrack = track;
    if (audioState.context && audioState.context.state === "running") {
        startBackgroundMusic(track);
    }
}

function startBackgroundMusic(track) {
    if (!audioState.context || audioState.context.state !== "running" || audioState.activeTrack === track) return;
    stopBackgroundMusic();

    const roots = {
        menu: 55,
        level1: 65.41,
        level2: 73.42,
        level3: 58.27,
        level4: 49,
        level5: 41.2
    };
    const root = roots[track] || roots.menu;
    const now = audioState.context.currentTime;
    for (const [frequency, type, volume] of [
        [root, "sine", 0.34],
        [root * 1.5, "triangle", 0.12]
    ]) {
        const oscillator = audioState.context.createOscillator();
        const gain = audioState.context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 1.4);
        oscillator.connect(gain);
        gain.connect(audioState.musicGain);
        oscillator.start(now);
        audioState.musicNodes.push({ oscillator, gain });
    }
    audioState.activeTrack = track;
}

function stopBackgroundMusic() {
    if (!audioState.context) return;
    const now = audioState.context.currentTime;
    for (const node of audioState.musicNodes) {
        try {
            node.gain.gain.cancelScheduledValues(now);
            node.gain.gain.setTargetAtTime(0.0001, now, 0.05);
            node.oscillator.stop(now + 0.2);
        } catch (error) {
            console.warn("An ambient music voice could not be stopped cleanly.", error);
        }
    }
    audioState.musicNodes = [];
    audioState.activeTrack = "";
}

function playSoundEffect(effect) {
    if (!audioState.context || audioState.context.state !== "running" || settingsState.muted || settingsState.sfxVolume <= 0) return;
    const profiles = {
        move: { frequency: 520, endFrequency: 420, duration: 0.045, volume: 0.16, type: "sine" },
        trace: { frequency: 280, endFrequency: 680, duration: 0.15, volume: 0.24, type: "triangle" },
        capture: { frequency: 520, endFrequency: 920, duration: 0.42, volume: 0.3, type: "sine", harmony: 1.25 },
        damage: { frequency: 220, endFrequency: 75, duration: 0.2, volume: 0.3, type: "sawtooth" },
        warning: { frequency: 480, endFrequency: 720, duration: 0.18, volume: 0.17, type: "square" },
        surge: { frequency: 120, endFrequency: 260, duration: 0.22, volume: 0.2, type: "sawtooth" },
        reactor: { frequency: 110, endFrequency: 55, duration: 0.8, volume: 0.3, type: "sine", harmony: 1.5 },
        ui: { frequency: 650, endFrequency: 880, duration: 0.07, volume: 0.12, type: "sine" },
        level: { frequency: 440, endFrequency: 660, duration: 0.36, volume: 0.22, type: "triangle", harmony: 1.5 },
        gameover: { frequency: 260, endFrequency: 65, duration: 0.72, volume: 0.3, type: "sawtooth" },
        victory: { frequency: 523, endFrequency: 1046, duration: 1.15, volume: 0.32, type: "sine", harmony: 1.25 },
        achievement: { frequency: 740, endFrequency: 990, duration: 0.24, volume: 0.18, type: "triangle" }
    };
    const profile = profiles[effect];
    if (!profile) return;

    try {
        const now = audioState.context.currentTime;
        const voices = profile.harmony ? [1, profile.harmony] : [1];
        for (const multiplier of voices) {
            const oscillator = audioState.context.createOscillator();
            const gain = audioState.context.createGain();
            oscillator.type = profile.type;
            oscillator.frequency.setValueAtTime(profile.frequency * multiplier, now);
            oscillator.frequency.exponentialRampToValueAtTime(
                Math.max(1, profile.endFrequency * multiplier),
                now + profile.duration
            );
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(profile.volume / voices.length, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + profile.duration);
            oscillator.connect(gain);
            gain.connect(audioState.sfxGain);
            oscillator.start(now);
            oscillator.stop(now + profile.duration + 0.02);
        }
    } catch (error) {
        console.warn("A synthesized sound effect could not be played.", error);
    }
}

/**
 * Plays a short synthesized electrical shock sound effect if sound is enabled
 * and audio context is already unlocked by a user gesture.
 */
function playDamageSound() {
    playSoundEffect("damage");
}

/**
 * Checks collision between the player's plasma core and a single surge's solid core
 * (oriented capsule/box excluding outer visual glow).
 * @param {object} surge
 * @returns {boolean}
 */
function checkCollisionBetweenPlayerAndSurge(surge) {
    if (!surge || !surge.active) {
        return false;
    }

    const playerHitRadius = 7.5;
    const halfLen = (surge.length * 0.68) / 2;
    const halfWidth = (surge.width * 0.55) / 2;

    const dx = player.playerX - surge.x;
    const dy = player.playerY - surge.y;

    // Project onto surge local axes (along movement direction & perpendicular)
    const dirX = surge.direction.dx;
    const dirY = surge.direction.dy;
    const localAlong = dx * dirX + dy * dirY;
    const localPerp = -dx * dirY + dy * dirX;

    const clampedAlong = Math.max(-halfLen, Math.min(halfLen, localAlong));
    const clampedPerp = Math.max(-halfWidth, Math.min(halfWidth, localPerp));

    const distX = localAlong - clampedAlong;
    const distY = localPerp - clampedPerp;

    return distX * distX + distY * distY <= playerHitRadius * playerHitRadius;
}

/**
 * Checks all active surges for collision with the player.
 * @returns {object|null} First colliding surge, or null if clear.
 */
function checkAllSurgeCollisions() {
    if (!canAcceptGameplayInput() || healthState.isPlayerInvulnerable) {
        return null;
    }

    for (const surge of surges) {
        if (checkCollisionBetweenPlayerAndSurge(surge)) {
            return surge;
        }
    }

    return null;
}

/**
 * Runs surge collision detection and applies player damage on contact.
 * @returns {boolean} True if a collision triggered damage.
 */
function checkPlayerSurgeCollision() {
    const hitSurge = checkAllSurgeCollisions();
    if (!hitSurge) {
        return false;
    }

    playSoundEffect("surge");
    damagePlayer(hitSurge);
    return true;
}

/**
 * Activates temporary 2-second invulnerability with blinking visual feedback.
 */
function activateInvulnerability() {
    healthState.isPlayerInvulnerable = true;
    healthState.invulnerabilityTimer = healthState.damageCooldown;
}

/**
 * Updates invulnerability countdown, damage flash/shake timers, and spark particles.
 * @param {number} deltaTime
 */
function updateInvulnerability(deltaTime) {
    if (healthState.isPlayerInvulnerable) {
        healthState.invulnerabilityTimer = Math.max(0, healthState.invulnerabilityTimer - deltaTime);
        if (healthState.invulnerabilityTimer === 0) {
            healthState.isPlayerInvulnerable = false;
            healthState.isPlayerDamaged = false;
        }
    }

    if (healthState.damageAnimationTimer > 0) {
        healthState.damageAnimationTimer = Math.max(0, healthState.damageAnimationTimer - deltaTime);
        if (healthState.damageAnimationTimer === 0 && !healthState.isPlayerInvulnerable) {
            healthState.isPlayerDamaged = false;
        }
    }

    if (healthState.screenFlashTimer > 0) {
        healthState.screenFlashTimer = Math.max(0, healthState.screenFlashTimer - deltaTime);
    }

    if (settingsState.screenShake && healthState.screenShakeTimer > 0) {
        healthState.screenShakeTimer = Math.max(0, healthState.screenShakeTimer - deltaTime);
    }

    if (healthState.lifeLossAnimTimer > 0) {
        healthState.lifeLossAnimTimer = Math.max(0, healthState.lifeLossAnimTimer - deltaTime);
    }

    for (let i = healthState.damageParticles.length - 1; i >= 0; i--) {
        const p = healthState.damageParticles[i];
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        p.life -= deltaTime;
        if (p.life <= 0) {
            healthState.damageParticles.splice(i, 1);
        }
    }
}

/**
 * Pushes the player safely one grid cell away from the colliding surge,
 * respecting grid boundaries and WALL cells.
 * @param {object} surge
 * @returns {boolean} True if knockback stepped to a safe neighbor cell.
 */
function applyPlayerKnockback(surge) {
    const dx = surge ? player.playerX - surge.x : 0;
    const dy = surge ? player.playerY - surge.y : 0;

    // Build candidate cardinal push directions ordered away from the surge
    const candidates = [];
    if (Math.abs(dx) >= Math.abs(dy)) {
        candidates.push(dx >= 0 ? "RIGHT" : "LEFT");
        candidates.push(dy >= 0 ? "DOWN" : "UP");
        candidates.push(dy >= 0 ? "UP" : "DOWN");
        candidates.push(dx >= 0 ? "LEFT" : "RIGHT");
    } else {
        candidates.push(dy >= 0 ? "DOWN" : "UP");
        candidates.push(dx >= 0 ? "RIGHT" : "LEFT");
        candidates.push(dx >= 0 ? "LEFT" : "RIGHT");
        candidates.push(dy >= 0 ? "UP" : "DOWN");
    }

    for (const dir of candidates) {
        const vec = DIRECTION_VECTORS[dir];
        const nr = player.playerRow + vec.dr;
        const nc = player.playerCol + vec.dc;
        if (!checkPlayerCollision(nr, nc)) {
            const prevCell = grid[player.playerRow] && grid[player.playerRow][player.playerCol];
            if (prevCell) {
                prevCell.type = prevCell.isCaptured ? CELL_TYPES.CAPTURED : CELL_TYPES.EMPTY;
                prevCell.isOccupied = false;
            }

            const nextCell = grid[nr][nc];
            nextCell.type = CELL_TYPES.PLAYER;
            nextCell.isOccupied = true;

            player.playerRow = nr;
            player.playerCol = nc;
            player.playerDirection = dir;
            player.startX = player.playerX;
            player.startY = player.playerY;
            player.targetX = nextCell.x + nextCell.width / 2;
            player.targetY = nextCell.y + nextCell.height / 2;
            player.moveProgress = 0;
            player.isMoving = true;

            gameState.playerPosition = {
                row: nr,
                col: nc,
                x: player.playerX,
                y: player.playerY
            };
            return true;
        }
    }

    return false;
}

/**
 * Applies damage to the player upon surge collision: decrements 1 life,
 * cancels active tracing safely without altering captured territory/score,
 * spawns damage effects, activates 2s invulnerability, and applies knockback.
 * @param {object} surge - Surge or reactor hazard used for knockback direction.
 * @param {string} [damageSource="SURGE"]
 * @returns {boolean}
 */
function damagePlayer(surge, damageSource = "SURGE") {
    if (healthState.isPlayerInvulnerable || healthState.playerLives <= 0 || gameState.isGameOver) {
        return false;
    }

    healthState.playerLives = Math.max(0, healthState.playerLives - 1);
    gameState.lives = healthState.playerLives;
    healthState.playerHealth = Math.round((healthState.playerLives / healthState.maxPlayerLives) * 100);

    healthState.isPlayerDamaged = true;
    healthState.damageAnimationTimer = 0.45;
    healthState.screenFlashTimer = 0.35;
    healthState.screenShakeTimer = 0.28;
    healthState.lifeLossAnimTimer = 0.65;

    // Spawn red-orange, cyan, and white electrical damage sparks
    const colors = ["248, 113, 113", "251, 146, 60", "103, 232, 249", "255, 255, 255"];
    for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3;
        const spd = 45 + Math.random() * 85;
        healthState.damageParticles.push({
            x: player.playerX,
            y: player.playerY,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            life: 0.45 + Math.random() * 0.2,
            maxLife: 0.65,
            size: 1.6 + Math.random() * 1.8,
            color: colors[i % colors.length]
        });
    }

    playDamageSound();

    // Safely cancel active trace without altering captured territory or score
    if (traceState.isTracing) {
        traceState.failedPath = traceState.path.map((pt) => ({ ...pt }));
        traceState.failureTimer = 0.55;
        resetTracePath();
        player.mode = "NORMAL";
    }

    showStatusNotice(`${damageSource} HIT! ${healthState.playerLives} ${healthState.playerLives === 1 ? "LIFE" : "LIVES"} LEFT`);
    setTraceFeedback(`${damageSource} COLLISION â€” SHIELD DAMAGED`, "ERROR", 2.0);

    if (checkDefeatCondition()) {
        return true;
    }

    activateInvulnerability();
    applyPlayerKnockback(surge);
    return true;
}

/**
 * Checks whether playerLives has reached zero and triggers Game Over if so.
 * @returns {boolean}
 */
function checkDefeatCondition() {
    if (healthState.playerLives <= 0) {
        triggerGameOver();
        return true;
    }
    return false;
}

/**
 * Enters the Game Over state, halting movement, tracing, and updates.
 */
function triggerGameOver() {
    gameState.isGameOver = true;
    gameState.gameRunning = false;
    player.status = "OFFLINE";
    player.isMoving = false;
    player.mode = "NORMAL";
    territoryState.animatedPercentage = territoryState.capturedPercentage;
    resetTracePath();
    clearInputState();
    playSoundEffect("gameover");
    showStatusNotice("SYSTEM FAILURE â€” GAME OVER");
}

/**
 * Initializes the moving electrical surge system for the current level.
 */
function initializeSurges() {
    surges = [];
    nextSurgeCounter = 1;
    configureSurgesForLevel(gameState.currentLevel);
}

/**
 * Converts a grid waypoint { row, col } to logical pixel coordinates.
 * @param {{row: number, col: number}} wp
 * @returns {{row: number, col: number, x: number, y: number}}
 */
function resolveSurgeWaypoint(wp) {
    const clampedRow = Math.max(0, Math.min(GRID_LAYOUT.rows - 1, wp.row));
    const clampedCol = Math.max(0, Math.min(GRID_LAYOUT.cols - 1, wp.col));
    const cell = grid[clampedRow] && grid[clampedRow][clampedCol];
    return {
        row: clampedRow,
        col: clampedCol,
        x: cell ? cell.x + cell.width / 2 : GRID_LAYOUT.x + (clampedCol + 0.5) * GRID_LAYOUT.cellSize,
        y: cell ? cell.y + cell.height / 2 : GRID_LAYOUT.y + (clampedRow + 0.5) * GRID_LAYOUT.cellSize
    };
}

/**
 * Checks whether a grid cell is safe for spawning a surge (not a WALL,
 * not the player's current cell, and not overlapping an existing surge start).
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function isValidSurgeSpawnCell(row, col) {
    const cell = grid[row] && grid[row][col];
    if (!cell || cell.type === CELL_TYPES.WALL || cell.type === CELL_TYPES.HAZARD) {
        return false;
    }

    if (row === player.playerRow && col === player.playerCol) {
        return false;
    }

    for (const existing of surges) {
        if (existing.startRow === row && existing.startCol === col) {
            return false;
        }
    }

    return true;
}

/**
 * Creates a configured electrical surge object with validated waypoints and state.
 * @param {object} config
 * @returns {object|null}
 */
function createSurge(config) {
    if (!config || !Array.isArray(config.waypoints) || config.waypoints.length < 2) {
        return null;
    }

    const path = config.waypoints.map(resolveSurgeWaypoint);

    // Filter out invalid wall start or find first safe waypoint along the path
    let startIndex = 0;
    while (
        startIndex < path.length &&
        !isValidSurgeSpawnCell(path[startIndex].row, path[startIndex].col)
    ) {
        startIndex++;
    }
    if (startIndex >= path.length) {
        return null;
    }

    const startWp = path[startIndex];
    const nextIdx = (startIndex + 1) % path.length;
    const nextWp = path[nextIdx];
    const dx = nextWp.x - startWp.x;
    const dy = nextWp.y - startWp.y;
    const dist = Math.hypot(dx, dy) || 1;

    const surgeId = config.id || `surge-${nextSurgeCounter++}`;

    return {
        id: surgeId,
        x: startWp.x,
        y: startWp.y,
        startX: startWp.x,
        startY: startWp.y,
        startRow: startWp.row,
        startCol: startWp.col,
        direction: { dx: dx / dist, dy: dy / dist },
        speed: config.speed !== undefined ? config.speed : 100,
        length: config.length !== undefined ? config.length : 46,
        width: config.width !== undefined ? config.width : 12,
        active: config.active !== undefined ? config.active : true,
        animTimer: Math.random() * Math.PI * 2,
        pattern: config.pattern || "PATROL",
        path,
        waypointIndex: nextIdx,
        patrolDir: 1,
        particles: []
    };
}

/**
 * Spawns a new electrical surge from a provided config (or default patrol)
 * and registers it in the active surges array.
 * @param {object} [config]
 * @returns {object|null}
 */
function spawnSurge(config) {
    const surgeConfig = config || {
        pattern: "HORIZONTAL",
        speed: 105,
        length: 46,
        width: 12,
        waypoints: [{ row: 3, col: 2 }, { row: 3, col: 17 }]
    };

    const surge = createSurge(surgeConfig);
    if (!surge) {
        return null;
    }

    surges.push(surge);
    return surge;
}

/**
 * Configures and spawns all electrical surges defined for the given level.
 * @param {number} level
 */
function configureSurgesForLevel(level) {
    surges = [];
    const preset = SURGE_LEVEL_CONFIG[level] || SURGE_LEVEL_CONFIG[5];
    for (const cfg of preset.surges) {
        spawnSurge(cfg);
    }
}

/**
 * Resets all surges and reapplies the current level's surge configuration.
 */
function resetSurges() {
    nextSurgeCounter = 1;
    configureSurgesForLevel(gameState.currentLevel);
}

/**
 * Moves a single electrical surge smoothly along its waypoint path using deltaTime.
 * Handles horizontal, vertical, back-and-forth patrol, and closed-loop paths.
 * @param {object} surge
 * @param {number} deltaTime
 */
function updateSurgeMovement(surge, deltaTime) {
    if (!surge || !surge.active || surge.path.length < 2) {
        return;
    }

    let remaining = surge.speed * deltaTime;
    let guard = 0;

    while (remaining > 0 && guard < 4) {
        guard++;
        const target = surge.path[surge.waypointIndex];
        const dx = target.x - surge.x;
        const dy = target.y - surge.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 0.001 || remaining >= dist) {
            surge.x = target.x;
            surge.y = target.y;
            remaining -= dist;

            if (surge.pattern === "LOOP") {
                surge.waypointIndex = (surge.waypointIndex + 1) % surge.path.length;
            } else {
                // Back-and-forth patrol across waypoints (also handles 2-point H/V)
                let nextIndex = surge.waypointIndex + surge.patrolDir;
                if (nextIndex >= surge.path.length) {
                    surge.patrolDir = -1;
                    nextIndex = surge.path.length - 2;
                } else if (nextIndex < 0) {
                    surge.patrolDir = 1;
                    nextIndex = 1;
                }
                surge.waypointIndex = nextIndex;
            }

            const newTarget = surge.path[surge.waypointIndex];
            const ndx = newTarget.x - surge.x;
            const ndy = newTarget.y - surge.y;
            const nDist = Math.hypot(ndx, ndy) || 1;
            surge.direction.dx = ndx / nDist;
            surge.direction.dy = ndy / nDist;
        } else {
            surge.direction.dx = dx / dist;
            surge.direction.dy = dy / dist;
            surge.x += surge.direction.dx * remaining;
            surge.y += surge.direction.dy * remaining;
            remaining = 0;
        }
    }
}

/**
 * Updates movement, crackling animation timers, and electrical spark particles
 * for all active surges.
 * @param {number} deltaTime
 */
function updateSurges(deltaTime) {
    for (const surge of surges) {
        if (!surge.active) {
            continue;
        }

        surge.animTimer += deltaTime * (gameState.currentLevel === 5 ? 15 : gameState.currentLevel === 4 ? 12 : 8.5);
        updateSurgeMovement(surge, deltaTime);

        // Emit small crackling spark particles from surge body
        const sparkRate = gameState.currentLevel === 5 ? 34 : gameState.currentLevel === 4 ? 26 : 18;
        if (surge.particles.length < 10 && Math.random() < deltaTime * sparkRate) {
            const offsetAlong = (Math.random() - 0.5) * surge.length * 0.7;
            const perpX = -surge.direction.dy;
            const perpY = surge.direction.dx;
            const sideOffset = (Math.random() - 0.5) * surge.width;

            surge.particles.push({
                x: surge.x + surge.direction.dx * offsetAlong + perpX * sideOffset,
                y: surge.y + surge.direction.dy * offsetAlong + perpY * sideOffset,
                vx: (Math.random() - 0.5) * 42,
                vy: (Math.random() - 0.5) * 42,
                life: 0.22 + Math.random() * 0.16,
                maxLife: 0.38,
                size: 1.2 + Math.random() * 1.4
            });
        }

        for (let i = surge.particles.length - 1; i >= 0; i--) {
            const p = surge.particles[i];
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.life -= deltaTime;
            if (p.life <= 0) {
                surge.particles.splice(i, 1);
            }
        }
    }
}

/**
 * Draws all active moving electrical surges clipped cleanly to the playable grid.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSurges(ctx = engine.ctx) {
    if (surges.length === 0) {
        return;
    }

    ctx.save();
    // Clip surges cleanly inside the playable 20x20 grid bounds
    ctx.beginPath();
    ctx.rect(GRID_LAYOUT.x, GRID_LAYOUT.y, GRID_LAYOUT.size, GRID_LAYOUT.size);
    ctx.clip();

    for (const surge of surges) {
        if (!surge.active) {
            continue;
        }
        drawSurgeCore(surge, ctx);
        drawSurgeLightning(surge, ctx);
        drawSurgeParticles(surge, ctx);
    }

    ctx.restore();
}

/**
 * Draws the pulsating electric-blue core and glowing cyan outer aura of a surge.
 * @param {object} surge
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSurgeCore(surge, ctx = engine.ctx) {
    const halfLen = surge.length / 2;
    const angle = Math.atan2(surge.direction.dy, surge.direction.dx);
    const pulse = 0.5 + 0.5 * Math.sin(surge.animTimer * 1.4);

    ctx.save();
    ctx.translate(surge.x, surge.y);
    ctx.rotate(angle);

    // Outer cyan-blue dangerous aura
    const auraGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, halfLen * 1.15);
    auraGrad.addColorStop(0, `rgba(59, 130, 246, ${0.55 + pulse * 0.2})`);
    auraGrad.addColorStop(0.55, `rgba(34, 211, 238, ${0.28 + pulse * 0.12})`);
    auraGrad.addColorStop(1, "rgba(14, 116, 214, 0)");

    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfLen * 1.15, surge.width * 1.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright electric-blue elongated energy core
    ctx.strokeStyle = "#3b82f6";
    ctx.shadowColor = "rgba(56, 189, 248, 0.95)";
    ctx.shadowBlur = 14 + pulse * 6;
    ctx.lineCap = "round";
    ctx.lineWidth = surge.width * 0.65;
    ctx.beginPath();
    ctx.moveTo(-halfLen * 0.72, 0);
    ctx.lineTo(halfLen * 0.72, 0);
    ctx.stroke();

    // Cyan outer rim lines flanking the surge body
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.65 + pulse * 0.3})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfLen * 0.85, surge.width * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

/**
 * Draws flickering white lightning flashes and crackling electrical arcs along the surge.
 * @param {object} surge
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSurgeLightning(surge, ctx = engine.ctx) {
    const halfLen = surge.length / 2;
    const angle = Math.atan2(surge.direction.dy, surge.direction.dx);
    const flicker = 0.65 + 0.35 * Math.sin(surge.animTimer * 3.1);

    ctx.save();
    ctx.translate(surge.x, surge.y);
    ctx.rotate(angle);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Jagged white high-voltage lightning spine
    const segments = 6;
    ctx.strokeStyle = `rgba(255, 255, 255, ${flicker})`;
    ctx.shadowColor = "rgba(147, 197, 253, 0.95)";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const lx = -halfLen * 0.85 + t * (surge.length * 0.85);
        const jitter = (i === 0 || i === segments)
            ? 0
            : Math.sin(surge.animTimer * 4.5 + i * 2.7) * (surge.width * 0.42);
        if (i === 0) {
            ctx.moveTo(lx, jitter);
        } else {
            ctx.lineTo(lx, jitter);
        }
    }
    ctx.stroke();

    // Small crackling side electrical arcs
    ctx.strokeStyle = `rgba(186, 245, 255, ${0.6 * flicker})`;
    ctx.lineWidth = 1.2;
    for (let a = 0; a < 2; a++) {
        const sign = a === 0 ? 1 : -1;
        const baseX = Math.cos(surge.animTimer * 2.1 + a * 3) * (halfLen * 0.4);
        const midY = sign * (surge.width * 0.55);
        const tipX = baseX + Math.sin(surge.animTimer * 3.7 + a) * 6;
        const tipY = sign * (surge.width * 0.95);

        ctx.beginPath();
        ctx.moveTo(baseX, 0);
        ctx.lineTo(baseX + 3 * sign, midY);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
    }

    ctx.restore();
}

/**
 * Draws moving electrical spark particles around a surge.
 * @param {object} surge
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSurgeParticles(surge, ctx = engine.ctx) {
    ctx.save();
    for (const p of surge.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha})`;
        ctx.shadowColor = "rgba(59, 130, 246, 0.95)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

/**
 * Initializes the offscreen fog-of-war canvas and applies visibility config
 * for the starting level.
 */
function initializeVisibilitySystem() {
    if (!visibilityState.fogCanvas) {
        const fogCanvas = document.createElement("canvas");
        fogCanvas.width = GAME_CONFIG.logicalWidth;
        fogCanvas.height = GAME_CONFIG.logicalHeight;
        visibilityState.fogCanvas = fogCanvas;
        visibilityState.fogCtx = fogCanvas.getContext("2d");
    }

    setVisibilityForLevel(gameState.currentLevel);
    visibilityState.intensity = visibilityState.darknessEnabled ? 1 : 0;
    updateVisibleCells();
    updateDiscoveredCells();
}

/**
 * Configures darkness and personal visibility parameters for the given level.
 * @param {number} level
 */
function setVisibilityForLevel(level) {
    const config = VISIBILITY_LEVEL_CONFIG[level] || VISIBILITY_LEVEL_CONFIG[5];
    visibilityState.darknessEnabled = config.darknessEnabled;
    visibilityState.darknessAlpha = config.darknessAlpha;
    visibilityState.personalRadius = config.personalRadius;
    visibilityState.dimmedRevealAlpha = config.dimmedRevealAlpha;
}

/**
 * Resets cell discovery states and reapplies current level visibility settings.
 */
function resetVisibility() {
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            grid[r][c].isDiscovered = false;
            grid[r][c].isCurrentlyVisible = true;
            grid[r][c].visibilityState = VISIBILITY_STATES.VISIBLE;
        }
    }

    setVisibilityForLevel(gameState.currentLevel);
    visibilityState.intensity = visibilityState.darknessEnabled ? 1 : 0;
    updateVisibleCells();
    updateDiscoveredCells();
}

/**
 * Updates per-cell visibility state (VISIBLE, DIMMED, HIDDEN) based on
 * spotlight illumination and player's personal visibility radius.
 */
function updateVisibleCells() {
    if (grid.length !== GRID_LAYOUT.rows) {
        return;
    }

    const fullVis = !visibilityState.darknessEnabled;
    const px = player.playerX;
    const py = player.playerY;
    const pRadius = visibilityState.personalRadius;

    for (let r = 0; r < GRID_LAYOUT.rows; r++) {
        for (let c = 0; c < GRID_LAYOUT.cols; c++) {
            const cell = grid[r][c];
            if (fullVis) {
                cell.isCurrentlyVisible = true;
                cell.visibilityState = VISIBILITY_STATES.VISIBLE;
                continue;
            }

            const cx = cell.x + cell.width / 2;
            const cy = cell.y + cell.height / 2;
            const inSpotlight = isPointInsideSpotlight(cx, cy);
            const inPlayerAura = Math.hypot(cx - px, cy - py) <= pRadius;

            if (inSpotlight || inPlayerAura) {
                cell.isCurrentlyVisible = true;
                cell.visibilityState = VISIBILITY_STATES.VISIBLE;
            } else if (cell.isDiscovered) {
                cell.isCurrentlyVisible = false;
                cell.visibilityState = VISIBILITY_STATES.DIMMED;
            } else {
                cell.isCurrentlyVisible = false;
                cell.visibilityState = VISIBILITY_STATES.HIDDEN;
            }
        }
    }
}

/**
 * Permanently records currently visible cells as discovered for the active level.
 */
function updateDiscoveredCells() {
    if (!visibilityState.darknessEnabled || grid.length !== GRID_LAYOUT.rows) {
        return;
    }

    for (let r = 0; r < GRID_LAYOUT.rows; r++) {
        for (let c = 0; c < GRID_LAYOUT.cols; c++) {
            if (grid[r][c].isCurrentlyVisible) {
                grid[r][c].isDiscovered = true;
            }
        }
    }
}

/**
 * Returns whether the given grid cell is currently illuminated.
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function isCellVisible(row, col) {
    if (!grid[row] || !grid[row][col]) {
        return false;
    }
    if (!visibilityState.darknessEnabled) {
        return true;
    }
    return grid[row][col].visibilityState === VISIBILITY_STATES.VISIBLE;
}

/**
 * Returns whether the given grid cell has been discovered by the spotlight or player aura.
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function isCellDiscovered(row, col) {
    if (!grid[row] || !grid[row][col]) {
        return false;
    }
    if (!visibilityState.darknessEnabled) {
        return true;
    }
    return grid[row][col].isDiscovered;
}

/**
 * Updates smooth darkness fade transitions and refreshes grid cell visibility.
 * @param {number} deltaTime
 */
function updateVisibility(deltaTime) {
    const targetIntensity = visibilityState.darknessEnabled ? 1 : 0;
    if (visibilityState.intensity !== targetIntensity) {
        const dir = targetIntensity > visibilityState.intensity ? 1 : -1;
        visibilityState.intensity = Math.max(
            0,
            Math.min(1, visibilityState.intensity + dir * deltaTime * 3.0)
        );
    }

    updateVisibleCells();
    updateDiscoveredCells();
}

/**
 * Builds and renders the smooth fog-of-war darkness mask on the offscreen canvas,
 * punching soft feathered openings for the spotlight cone, personal player aura,
 * and faint visibility over previously discovered (DIMMED) grid cells.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawFogOfWar(ctx = engine.ctx) {
    const { fogCanvas, fogCtx, darknessAlpha, intensity, personalRadius, dimmedRevealAlpha } = visibilityState;
    if (!fogCanvas || !fogCtx || intensity <= 0.01) {
        return;
    }

    const w = GAME_CONFIG.logicalWidth;
    const h = GAME_CONFIG.logicalHeight;
    const effectiveDarkness = darknessAlpha * intensity;

    fogCtx.save();
    fogCtx.globalCompositeOperation = "source-over";
    fogCtx.clearRect(0, 0, w, h);

    // 1. Deep navy-black environmental darkness base
    fogCtx.fillStyle = `rgba(2, 5, 14, ${effectiveDarkness})`;
    fogCtx.fillRect(0, 0, w, h);

    // 2. Cut out visible & discovered areas smoothly using destination-out
    fogCtx.globalCompositeOperation = "destination-out";

    // 2a. Faintly reveal previously discovered (DIMMED) cells uniformly without circle-overlap scalloping
    if (dimmedRevealAlpha > 0 && grid.length === GRID_LAYOUT.rows) {
        fogCtx.fillStyle = `rgba(0, 0, 0, ${dimmedRevealAlpha * intensity})`;
        fogCtx.beginPath();
        for (let r = 0; r < GRID_LAYOUT.rows; r++) {
            for (let c = 0; c < GRID_LAYOUT.cols; c++) {
                const cell = grid[r][c];
                if (cell.visibilityState === VISIBILITY_STATES.DIMMED) {
                    fogCtx.rect(cell.x, cell.y, cell.width, cell.height);
                }
            }
        }
        fogCtx.fill();
    }

    // 2b. Cut out personal player visibility halo (soft radial falloff)
    const pGrad = fogCtx.createRadialGradient(
        player.playerX,
        player.playerY,
        personalRadius * 0.22,
        player.playerX,
        player.playerY,
        personalRadius * 1.25
    );
    pGrad.addColorStop(0, `rgba(0, 0, 0, ${0.96 * intensity})`);
    pGrad.addColorStop(0.55, `rgba(0, 0, 0, ${0.65 * intensity})`);
    pGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

    fogCtx.fillStyle = pGrad;
    fogCtx.beginPath();
    fogCtx.arc(player.playerX, player.playerY, personalRadius * 1.25, 0, Math.PI * 2);
    fogCtx.fill();

    // 2c. Cut out rotating spotlight cone beam with soft radial + angular transition
    if (spotlight.spotlightEnabled && spotlight.intensity > 0.01) {
        const sx = spotlight.spotlightPositionX;
        const sy = spotlight.spotlightPositionY;
        const angle = spotlight.spotlightAngle;
        const radius = spotlight.spotlightRadius;
        const halfCone = spotlight.spotlightConeWidth / 2;
        const featherAngle = halfCone * 1.22;

        // Soft outer angular feather cone
        const outerGrad = fogCtx.createRadialGradient(sx, sy, 6, sx, sy, radius);
        outerGrad.addColorStop(0, `rgba(0, 0, 0, ${0.95 * spotlight.intensity})`);
        outerGrad.addColorStop(0.6, `rgba(0, 0, 0, ${0.65 * spotlight.intensity})`);
        outerGrad.addColorStop(0.9, `rgba(0, 0, 0, ${0.25 * spotlight.intensity})`);
        outerGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

        fogCtx.fillStyle = outerGrad;
        fogCtx.beginPath();
        fogCtx.moveTo(sx, sy);
        fogCtx.arc(sx, sy, radius, angle - featherAngle, angle + featherAngle);
        fogCtx.closePath();
        fogCtx.fill();

        // Crisp full-clarity inner cone
        const innerGrad = fogCtx.createRadialGradient(sx, sy, 8, sx, sy, radius * 0.94);
        innerGrad.addColorStop(0, `rgba(0, 0, 0, ${1.0 * spotlight.intensity})`);
        innerGrad.addColorStop(0.72, `rgba(0, 0, 0, ${0.95 * spotlight.intensity})`);
        innerGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

        fogCtx.fillStyle = innerGrad;
        fogCtx.beginPath();
        fogCtx.moveTo(sx, sy);
        fogCtx.arc(sx, sy, radius * 0.94, angle - halfCone * 0.88, angle + halfCone * 0.88);
        fogCtx.closePath();
        fogCtx.fill();
    }

    fogCtx.restore();

    // Composite darkness & fog mask onto the main canvas
    ctx.drawImage(fogCanvas, 0, 0);
}

/**
 * Applies the darkness and restricted visibility mask when enabled for the level.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawDarknessOverlay(ctx = engine.ctx) {
    if (!visibilityState.darknessEnabled && visibilityState.intensity <= 0.01) {
        return;
    }

    drawFogOfWar(ctx);
}

/**
 * Draws a glowing personal visibility aura and subtle cyan outline around the player
 * above the darkness overlay so the player never becomes invisible.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPlayerVisibilityAura(ctx = engine.ctx) {
    const px = player.playerX;
    const py = player.playerY;
    const pulse = 0.5 + 0.5 * Math.sin(player.pulsePhase);
    const radius = visibilityState.darknessEnabled
        ? visibilityState.personalRadius * 0.85
        : 24;

    ctx.save();

    // Soft glowing cyan personal aura
    const auraGrad = ctx.createRadialGradient(px, py, 4, px, py, radius);
    auraGrad.addColorStop(0, visibilityState.darknessEnabled ? "rgba(34, 211, 238, 0.24)" : "rgba(34, 211, 238, 0.14)");
    auraGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.08)");
    auraGrad.addColorStop(1, "rgba(6, 18, 42, 0)");

    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle cyan outline ring keeping player position unmistakable in darkness
    ctx.strokeStyle = visibilityState.darknessEnabled
        ? `rgba(103, 232, 249, ${0.55 + pulse * 0.25})`
        : "rgba(56, 189, 248, 0.32)";
    ctx.lineWidth = visibilityState.darknessEnabled ? 1.5 : 1;
    ctx.beginPath();
    ctx.arc(px, py, 14 + pulse * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

/**
 * Initializes spotlight position, beam particles, and level configuration.
 */
function initializeSpotlight() {
    spotlight.spotlightPositionX = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    spotlight.spotlightPositionY = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    spotlight.spotlightAngle = 0;
    spotlight.pulsePhase = 0;

    spotlight.beamParticles = [];
    for (let i = 0; i < 18; i++) {
        spotlight.beamParticles.push({
            distFactor: 0.14 + Math.random() * 0.78,
            angleRatio: (Math.random() - 0.5) * 0.85,
            speed: 0.12 + Math.random() * 0.18,
            size: 1.0 + Math.random() * 1.5,
            phase: Math.random() * Math.PI * 2
        });
    }

    setSpotlightForLevel(gameState.currentLevel);
    spotlight.intensity = spotlight.spotlightEnabled ? 1 : 0;
}

/**
 * Applies configurable spotlight speed, direction, radius, and cone width for a level.
 * @param {number} level
 */
function setSpotlightForLevel(level) {
    const config = SPOTLIGHT_LEVEL_CONFIG[level] || SPOTLIGHT_LEVEL_CONFIG[5];
    spotlight.spotlightEnabled = config.enabled;
    spotlight.spotlightRotationSpeed = config.speed;
    spotlight.spotlightDirection = config.direction;
    spotlight.spotlightRadius = config.radius;
    spotlight.spotlightConeWidth = config.coneWidth;
}

/**
 * Resets spotlight rotation and reapplies current level settings.
 */
function resetSpotlight() {
    spotlight.spotlightAngle = 0;
    spotlight.pulsePhase = 0;
    setSpotlightForLevel(gameState.currentLevel);
    spotlight.intensity = spotlight.spotlightEnabled ? 1 : 0;
}

/**
 * Returns the current normalized spotlight angle in radians [0, 2Ï€).
 * @returns {number}
 */
function getSpotlightAngle() {
    const twoPi = Math.PI * 2;
    return ((spotlight.spotlightAngle % twoPi) + twoPi) % twoPi;
}

/**
 * Checks whether a point (x, y) in logical coordinates lies inside the spotlight cone.
 * Used for Phase 12 visibility mechanics without altering grid or territory data.
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
function isPointInsideSpotlight(x, y) {
    if (!spotlight.spotlightEnabled) {
        return false;
    }

    const dx = x - spotlight.spotlightPositionX;
    const dy = y - spotlight.spotlightPositionY;
    const dist = Math.hypot(dx, dy);

    if (dist > spotlight.spotlightRadius) {
        return false;
    }

    if (dist <= 12) {
        return true;
    }

    const pointAngle = Math.atan2(dy, dx);
    let diff = pointAngle - spotlight.spotlightAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    return Math.abs(diff) <= spotlight.spotlightConeWidth / 2;
}

/**
 * Smoothly rotates the spotlight and animates beam pulse and internal particles.
 * @param {number} deltaTime
 */
function updateSpotlight(deltaTime) {
    const targetIntensity = spotlight.spotlightEnabled ? 1 : 0;
    if (spotlight.intensity !== targetIntensity) {
        const dir = targetIntensity > spotlight.intensity ? 1 : -1;
        spotlight.intensity = Math.max(
            0,
            Math.min(1, spotlight.intensity + dir * deltaTime * 3.0)
        );
    }

    if (!spotlight.spotlightEnabled && spotlight.intensity <= 0.01) {
        return;
    }

    spotlight.pulsePhase += deltaTime * 3.0;

    const twoPi = Math.PI * 2;
    spotlight.spotlightAngle +=
        spotlight.spotlightRotationSpeed * spotlight.spotlightDirection * deltaTime;
    spotlight.spotlightAngle = ((spotlight.spotlightAngle % twoPi) + twoPi) % twoPi;

    for (const p of spotlight.beamParticles) {
        p.distFactor += p.speed * deltaTime;
        if (p.distFactor > 0.96) {
            p.distFactor = 0.12;
            p.angleRatio = (Math.random() - 0.5) * 0.85;
        }
    }
}

/**
 * Renders the rotating spotlight beam and futuristic circular emitter hub.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSpotlight(ctx = engine.ctx) {
    if (!spotlight.spotlightEnabled && spotlight.intensity <= 0.01) {
        return;
    }

    drawSpotlightBeam(ctx);
    drawSpotlightSource(ctx);
}

/**
 * Draws the transparent cyan/blue cone-shaped spotlight beam clipped cleanly
 * inside the grid & relay trench so HUD elements are never covered.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSpotlightBeam(ctx = engine.ctx) {
    const {
        spotlightPositionX: sx,
        spotlightPositionY: sy,
        spotlightAngle: angle,
        spotlightRadius: radius,
        spotlightConeWidth: coneWidth,
        intensity,
        pulsePhase
    } = spotlight;

    if (intensity <= 0.01 || radius <= 0 || coneWidth <= 0) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(pulsePhase);
    const halfCone = coneWidth / 2;
    const startAngle = angle - halfCone;
    const endAngle = angle + halfCone;

    ctx.save();

    // Clip beam inside the grid + relay trench bounds to keep HUD crisp
    const pad = 22;
    ctx.beginPath();
    ctx.rect(
        GRID_LAYOUT.x - pad,
        GRID_LAYOUT.y - pad,
        GRID_LAYOUT.size + pad * 2,
        GRID_LAYOUT.size + pad * 2
    );
    ctx.clip();

    // Soft outer electric-blue cone
    const outerGrad = ctx.createRadialGradient(sx, sy, 8, sx, sy, radius);
    outerGrad.addColorStop(0, `rgba(165, 243, 252, ${(0.34 + pulse * 0.06) * intensity})`);
    outerGrad.addColorStop(0.35, `rgba(34, 211, 238, ${(0.20 + pulse * 0.05) * intensity})`);
    outerGrad.addColorStop(0.75, `rgba(14, 116, 214, ${0.09 * intensity})`);
    outerGrad.addColorStop(1, "rgba(6, 24, 58, 0)");

    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.arc(sx, sy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();

    // Brighter inner cyan core cone
    const innerHalf = halfCone * 0.52;
    const innerGrad = ctx.createRadialGradient(sx, sy, 4, sx, sy, radius * 0.85);
    innerGrad.addColorStop(0, `rgba(224, 242, 254, ${0.26 * intensity})`);
    innerGrad.addColorStop(0.5, `rgba(56, 189, 248, ${0.12 * intensity})`);
    innerGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.arc(sx, sy, radius * 0.85, angle - innerHalf, angle + innerHalf);
    ctx.closePath();
    ctx.fill();

    // Subtle glowing cone edge rays
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.22 * intensity})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(startAngle) * radius, sy + Math.sin(startAngle) * radius);
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(endAngle) * radius, sy + Math.sin(endAngle) * radius);
    ctx.stroke();

    // Glowing dust/plasma motes suspended inside the spotlight cone
    for (const p of spotlight.beamParticles) {
        const pDist = p.distFactor * radius;
        const pAngle = angle + p.angleRatio * halfCone;
        const px = sx + Math.cos(pAngle) * pDist;
        const py = sy + Math.sin(pAngle) * pDist;
        const fade = (1 - p.distFactor) * (0.55 + 0.45 * Math.sin(pulsePhase + p.phase));

        ctx.fillStyle = `rgba(186, 245, 255, ${fade * 0.75 * intensity})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

/**
 * Draws the futuristic circular searchlight source housing and rotating emitter rim.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSpotlightSource(ctx = engine.ctx) {
    const {
        spotlightPositionX: sx,
        spotlightPositionY: sy,
        spotlightAngle: angle,
        spotlightConeWidth: coneWidth,
        intensity,
        pulsePhase
    } = spotlight;

    if (intensity <= 0.01) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(pulsePhase);

    ctx.save();
    ctx.globalAlpha *= intensity;

    // Outer metallic emitter bezel
    ctx.fillStyle = "rgba(6, 18, 40, 0.85)";
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.72 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(sx, sy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating directional aperture arc
    ctx.strokeStyle = "#a5f3fc";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 8, angle - coneWidth * 0.35, angle + coneWidth * 0.35);
    ctx.stroke();

    // Glowing searchlight lens core
    const lensGrad = ctx.createRadialGradient(sx, sy, 1, sx, sy, 6);
    lensGrad.addColorStop(0, "#ffffff");
    lensGrad.addColorStop(0.5, "#67e8f9");
    lensGrad.addColorStop(1, "rgba(34, 211, 238, 0)");

    ctx.fillStyle = lensGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

/**
 * Updates territory capture wave animation, particles, and percentage counter.
 * @param {number} deltaTime
 */
function updateTerritoryEffects(deltaTime) {
    if (territoryState.captureAnimTimer > 0) {
        territoryState.captureAnimTimer = Math.max(0, territoryState.captureAnimTimer - deltaTime);
        if (territoryState.captureAnimTimer === 0) {
            territoryState.recentCells = [];
        }
    }

    if (territoryState.animatedPercentage < territoryState.capturedPercentage) {
        const step = Math.max(8, (territoryState.capturedPercentage - territoryState.animatedPercentage) * 6) * deltaTime;
        territoryState.animatedPercentage = Math.min(
            territoryState.capturedPercentage,
            territoryState.animatedPercentage + step
        );
    }

    if (territoryState.levelCompleted) {
        territoryState.victoryTimer += deltaTime;
    }

    for (let i = territoryState.captureParticles.length - 1; i >= 0; i--) {
        const p = territoryState.captureParticles[i];
        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;
        p.life -= deltaTime;
        if (p.life <= 0) {
            territoryState.captureParticles.splice(i, 1);
        }
    }
}

/**
 * Animates the calculated polygon area readout and preview fade timer.
 * @param {number} deltaTime
 */
function updateAreaPreview(deltaTime) {
    if (areaState.previewTimer > 0) {
        areaState.previewTimer = Math.max(0, areaState.previewTimer - deltaTime);
    }
    if (areaState.animatedArea < areaState.area) {
        const step = Math.max(0.5, areaState.area * 3.2) * deltaTime;
        areaState.animatedArea = Math.min(areaState.area, areaState.animatedArea + step);
    }
}

/**
 * Advances floating ambient particles using delta time and wraps them seamlessly.
 * @param {number} deltaTime
 */
function updateParticles(deltaTime) {
    const { logicalWidth, logicalHeight } = GAME_CONFIG;

    for (const p of engine.particles) {
        p.x += p.speedX * deltaTime;
        p.y += p.speedY * deltaTime;

        if (p.y < -8) {
            p.y = logicalHeight + 8;
            p.x = Math.random() * logicalWidth;
        }
        if (p.x < -8) {
            p.x = logicalWidth + 8;
        } else if (p.x > logicalWidth + 8) {
            p.x = -8;
        }
    }
}

/**
 * Spawns and ages small electrical sparks at conduit junctions.
 * @param {number} deltaTime
 */
function updateSparks(deltaTime) {
    engine.sparkTimer -= deltaTime;

    if (engine.sparkTimer <= 0 && engine.sparks.length < 6) {
        const node = SPARK_JUNCTIONS[Math.floor(Math.random() * SPARK_JUNCTIONS.length)];
        const angle = Math.random() * Math.PI * 2;
        const length = 10 + Math.random() * 14;

        engine.sparks.push({
            x: node.x,
            y: node.y,
            midX: node.x + Math.cos(angle + 0.35) * (length * 0.5),
            midY: node.y + Math.sin(angle + 0.35) * (length * 0.5),
            endX: node.x + Math.cos(angle) * length,
            endY: node.y + Math.sin(angle) * length,
            life: 0.16 + Math.random() * 0.16,
            maxLife: 0.32
        });

        engine.sparkTimer = 0.25 + Math.random() * 0.4;
    }

    for (let i = engine.sparks.length - 1; i >= 0; i--) {
        engine.sparks[i].life -= deltaTime;
        if (engine.sparks[i].life <= 0) {
            engine.sparks.splice(i, 1);
        }
    }
}

/**
 * Clears the canvas and renders the full futuristic electrical substation scene.
 */
function render() {
    const { ctx, viewportWidth, viewportHeight, dpr } = engine;
    if (!ctx) {
        return;
    }

    // Clear the entire canvas in device-pixel coordinates
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportWidth, viewportHeight);

    // Fill outer viewport with deep navy/black so any window ratio stays seamless
    drawViewportBackdrop(ctx, viewportWidth, viewportHeight);

    // Render aspect-ratio-preserved 16:9 underground substation environment
    ctx.save();
    ctx.translate(engine.offsetX, engine.offsetY);
    ctx.scale(engine.scale, engine.scale);
    ctx.globalAlpha = engine.fadeAlpha;

    // Keep pause and menu layouts steady even if gameplay was interrupted by a hit.
    if (uiState.screen === "GAME" && !gameState.gamePaused && healthState.screenShakeTimer > 0) {
        const intensity = (healthState.screenShakeTimer / 0.28) * 5;
        const shakeX = (Math.random() - 0.5) * 2 * intensity;
        const shakeY = (Math.random() - 0.5) * 2 * intensity;
        ctx.translate(shakeX, shakeY);
    } else if (uiState.screen === "GAME" && !gameState.gamePaused && settingsState.screenShake && ((gameState.currentLevel === 4 && level4State.surgeAlertActive) || (gameState.currentLevel === 5 && level5State.surgeAlertActive))) {
        const alertRadius = gameState.currentLevel === 4 ? LEVEL4_CONFIG.surgeAlertRadius : LEVEL5_CONFIG.surgeAlertRadius;
        const nearestDistance = gameState.currentLevel === 4 ? level4State.nearestSurgeDist : level5State.nearestSurgeDist;
        const intensity = (1 - nearestDistance / alertRadius) * 1.4;
        ctx.translate((Math.random() - 0.5) * intensity, (Math.random() - 0.5) * intensity);
    }

    // 1. Background
    drawBackground(ctx);
    // 2. Substation environment
    drawIndustrialPanels(ctx);
    drawConduits(ctx);
    // 3. Grid and territory
    drawGrid(ctx);
    if (uiState.screen === "GAME") {
        drawCenteredTitle(ctx);
        drawPolygonPreview(ctx);
    }
    // 4. Spotlight, Level 2/3 hazard & visibility details, electrical surges, and lighting effects
    drawSpotlight(ctx);
    drawLevel2(ctx);
    drawLevel3(ctx);
    drawLevel4(ctx);
    drawLevel5(ctx);
    drawPlasmaReactor(ctx);
    drawSurges(ctx);
    if (settingsState.visualEffects) drawLightingEffects(ctx);
    // 5. Darkness and restricted visibility mask
    drawDarknessOverlay(ctx);
    // 6. Player and personal visibility aura
    drawPlayerVisibilityAura(ctx);
    drawPlayer(ctx);
    // 7. Active gameplay effects (tracing trail, capture wave, damage sparks, ambient particles)
    drawTracePath(ctx);
    drawTraceEffects(ctx);
    drawTerritoryCaptureEffects(ctx);
    if (settingsState.visualEffects) {
        drawDamageEffects(ctx);
        drawParticles(ctx);
    }
    // 8. HUD and interface above the darkness overlay
    if (uiState.screen === "GAME") {
        drawPlayerHUD(ctx);
        updateLivesHUD(ctx);
        updateLevel2HUD(ctx);
        updateLevel3HUD(ctx);
        updateLevel4HUD(ctx);
        updateLevel5HUD(ctx);
        drawTutorialInstructions(ctx);
        updateTerritoryHUD(ctx);
        showLevelIntroduction(ctx);
        showLevel2Introduction(ctx);
        showLevel3Introduction(ctx);
        showLevel4Introduction(ctx);
        showLevel5Introduction(ctx);
        drawAchievementToast(ctx);
    }
    drawInterfaceScreen(ctx);

    ctx.restore();
}

/**
 * Fills the full browser viewport behind the logical 16:9 playfield.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 */
function drawViewportBackdrop(ctx, width, height) {
    const bg = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.05,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.78
    );
    bg.addColorStop(0, "#08162c");
    bg.addColorStop(0.55, "#040a17");
    bg.addColorStop(1, "#010308");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
}

/**
 * Draws the underground substation chamber floor, metallic floor sections,
 * recessed relay trench, and delegates bulkhead walls to drawSubstationWalls().
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawBackground(ctx = engine.ctx) {
    const { logicalWidth: w, logicalHeight: h } = GAME_CONFIG;

    // Substation chamber floor gradient (blends smoothly at outer edges for non-16:9 screens)
    const floorGrad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62);
    floorGrad.addColorStop(0, "rgba(11, 29, 58, 0.92)");
    floorGrad.addColorStop(0.6, "rgba(6, 16, 34, 0.72)");
    floorGrad.addColorStop(1, "rgba(2, 6, 15, 0)");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 0, w, h);

    // Metallic floor sections & plating seams across the substation wings
    ctx.save();
    ctx.fillStyle = "rgba(10, 21, 41, 0.45)";
    ctx.fillRect(54, 62, 286, 598);
    ctx.fillRect(940, 62, 286, 598);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 64) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += 64) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Recessed relay trench channel framing the central 20x20 square grid
    const trenchPad = 24;
    const tx = GRID_LAYOUT.x - trenchPad;
    const ty = GRID_LAYOUT.y - trenchPad;
    const tSize = GRID_LAYOUT.size + trenchPad * 2;

    ctx.fillStyle = "#030814";
    ctx.fillRect(tx, ty, tSize, tSize);

    // Trench floor grating ribs along left and right relay channels
    ctx.strokeStyle = "rgba(56, 189, 248, 0.09)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let gy = ty + 8; gy < ty + tSize; gy += 12) {
        ctx.moveTo(tx + 4, gy);
        ctx.lineTo(GRID_LAYOUT.x - 4, gy);
        ctx.moveTo(GRID_LAYOUT.x + GRID_LAYOUT.size + 4, gy);
        ctx.lineTo(tx + tSize - 4, gy);
    }
    ctx.stroke();

    // Metallic perimeter trench border
    ctx.strokeStyle = "#1b365d";
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, tSize, tSize);
    ctx.restore();

    drawSubstationWalls(ctx);
}

/**
 * Draws large industrial metallic perimeter walls, bulkhead ribbing,
 * reserved HUD bays, and structural support pillars.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawSubstationWalls(ctx = engine.ctx) {
    const { logicalWidth: w, logicalHeight: h } = GAME_CONFIG;

    ctx.save();

    // Metallic underground bulkhead walls (top, bottom, left, right)
    ctx.fillStyle = "rgba(9, 19, 37, 0.92)";
    ctx.fillRect(0, 0, w, 54);          // Top wall / reserved HUD strip
    ctx.fillRect(0, h - 42, w, 42);     // Bottom wall / reserved status strip
    ctx.fillRect(0, 54, 48, h - 96);    // Left bulkhead
    ctx.fillRect(w - 48, 54, 48, h - 96); // Right bulkhead

    // Ribbed industrial armor plating along left and right walls
    ctx.strokeStyle = "rgba(56, 189, 248, 0.09)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let wy = 72; wy < h - 54; wy += 36) {
        ctx.moveTo(6, wy);
        ctx.lineTo(42, wy);
        ctx.moveTo(w - 42, wy);
        ctx.lineTo(w - 6, wy);
    }
    ctx.stroke();

    // Outer perimeter frame & inner beveled bulkhead trim
    ctx.strokeStyle = "rgba(28, 54, 93, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(1, 1, w - 2, h - 2);

    ctx.strokeStyle = "#224270";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 54, w - 96, h - 96);

    // Top & bottom HUD bay housings (widened to accommodate full territory & scoring HUD)
    drawMetallicPanel(ctx, 220, 5, 840, 44, "#0d1b33", "#1e3a63");
    drawMetallicPanel(ctx, 220, h - 42, 840, 38, "#0d1b33", "#1e3a63");

    // Subtle corner bracket accents framing the top HUD housing
    ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
    ctx.fillRect(226, 9, 14, 2);
    ctx.fillRect(1040, 9, 14, 2);
    ctx.fillRect(226, 43, 14, 2);
    ctx.fillRect(1040, 43, 14, 2);

    // Industrial structural support pillars at wall corners & trench wings
    for (const pillar of SUPPORT_PILLARS) {
        drawMetallicPanel(ctx, pillar.x, pillar.y, pillar.w, pillar.h, "#112442", "#294f82");
        ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
        ctx.fillRect(pillar.x + 5, pillar.y + 6, pillar.w - 10, 4);
        ctx.fillRect(pillar.x + 5, pillar.y + pillar.h - 10, pillar.w - 10, 4);
    }

    ctx.restore();
}

/**
 * Orchestrates all substation machinery, control terminals, industrial details,
 * and warning light indicators positioned safely outside the playable grid.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawIndustrialPanels(ctx = engine.ctx) {
    drawPowerGenerators(ctx);
    drawRelayMachines(ctx);
    drawControlTerminals(ctx);
    drawIndustrialDetails(ctx);
    drawWarningLights(ctx);
}

/**
 * Draws the four plasma energy generators with glowing cyan cores,
 * containment rings, and power switch indicators.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPowerGenerators(ctx = engine.ctx) {
    const t = engine.elapsedTime;

    ctx.save();
    for (const gen of POWER_GENERATORS) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + gen.phase);

        // Outer metallic generator housing
        drawMetallicPanel(ctx, gen.x, gen.y, gen.w, gen.h, "#0a172d", "#21426e");

        // Recessed plasma chamber window
        const chamberX = gen.x + 14;
        const chamberY = gen.y + 18;
        const chamberW = gen.w - 44;
        const chamberH = gen.h - 36;

        ctx.fillStyle = "#030b18";
        ctx.fillRect(chamberX, chamberY, chamberW, chamberH);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
        ctx.lineWidth = 1;
        ctx.strokeRect(chamberX, chamberY, chamberW, chamberH);

        // Glowing central plasma energy cylinder
        const coreX = chamberX + chamberW / 2;
        const coreY = chamberY + chamberH / 2;
        const coreGrad = ctx.createRadialGradient(coreX, coreY, 4, coreX, coreY, 36);
        coreGrad.addColorStop(0, `rgba(186, 245, 255, ${0.7 + pulse * 0.25})`);
        coreGrad.addColorStop(0.45, `rgba(34, 211, 238, ${0.38 + pulse * 0.2})`);
        coreGrad.addColorStop(1, "rgba(14, 116, 214, 0)");

        ctx.fillStyle = coreGrad;
        ctx.fillRect(chamberX + 2, chamberY + 2, chamberW - 4, chamberH - 4);

        // Magnetic containment rings around the core
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.45 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(coreX, coreY, 18, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(chamberX + 10, coreY - 26);
        ctx.lineTo(chamberX + chamberW - 10, coreY - 26);
        ctx.moveTo(chamberX + 10, coreY + 26);
        ctx.lineTo(chamberX + chamberW - 10, coreY + 26);
        ctx.stroke();

        // Side breaker status LEDs
        const ledX = gen.x + gen.w - 18;
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = i === 0
                ? `rgba(34, 211, 238, ${0.65 + pulse * 0.35})`
                : "rgba(56, 189, 248, 0.35)";
            ctx.beginPath();
            ctx.arc(ledX, gen.y + 32 + i * 24, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

/**
 * Draws high-voltage electrical relay machines and power distribution units
 * with induction coils, switches, and status indicators.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawRelayMachines(ctx = engine.ctx) {
    const t = engine.elapsedTime;

    ctx.save();
    for (const relay of RELAY_MACHINES) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + relay.phase);

        drawMetallicPanel(ctx, relay.x, relay.y, relay.w, relay.h, "#0b182e", "#1e3c66");

        // Three high-voltage induction transformer coils
        const coilW = 22;
        const coilH = relay.h - 34;
        const startX = relay.x + 14;
        const coilY = relay.y + 20;

        for (let i = 0; i < 3; i++) {
            const cx = startX + i * 32;
            const grad = ctx.createLinearGradient(cx, coilY, cx + coilW, coilY);
            grad.addColorStop(0, "#0f2240");
            grad.addColorStop(0.5, "#1b3a68");
            grad.addColorStop(1, "#0b182d");

            ctx.fillStyle = grad;
            ctx.fillRect(cx, coilY, coilW, coilH);
            ctx.strokeStyle = "#295287";
            ctx.lineWidth = 1;
            ctx.strokeRect(cx, coilY, coilW, coilH);

            // Glowing cyan relay ring
            ctx.fillStyle = `rgba(56, 189, 248, ${0.42 + pulse * 0.35})`;
            ctx.fillRect(cx + 3, coilY + coilH * 0.48, coilW - 6, 3);
        }

        // Top power switch bar
        ctx.fillStyle = "#162d4e";
        ctx.fillRect(relay.x + 14, relay.y + 7, relay.w - 28, 7);
        ctx.fillStyle = `rgba(34, 211, 238, ${0.5 + pulse * 0.4})`;
        ctx.fillRect(relay.x + 18, relay.y + 9, 18, 3);
    }
    ctx.restore();
}

/**
 * Draws relay control terminals featuring voltage monitoring screens,
 * animated waveforms, digital telemetry bars, power switches, and status LEDs.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawControlTerminals(ctx = engine.ctx) {
    const t = engine.elapsedTime;

    ctx.save();
    for (const term of CONTROL_TERMINALS) {
        drawMetallicPanel(ctx, term.x, term.y, term.w, term.h, "#0a172b", "#20406a");

        const sx = term.x + 10;
        const sy = term.y + 12;
        const sw = term.w - 20;
        const sh = term.h - 54;

        // Recessed digital monitor screen
        ctx.fillStyle = "#030b18";
        ctx.fillRect(sx, sy, sw, sh);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.38)";
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, sy, sw, sh);

        // Digital header label
        ctx.fillStyle = "rgba(125, 211, 252, 0.85)";
        ctx.font = '600 9px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(term.label, sx + 7, sy + 6);

        // Animated voltage monitoring oscilloscope waveform
        const waveY = sy + 34;
        ctx.strokeStyle = "rgba(34, 211, 238, 0.82)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let wx = 0; wx <= sw - 14; wx += 4) {
            const sample = Math.sin(t * 5.0 + term.phase + wx * 0.16) * 7;
            const px = sx + 7 + wx;
            const py = waveY + sample;
            if (wx === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.stroke();

        // Digital telemetry bar readouts below waveform
        for (let i = 0; i < 4; i++) {
            const ratio = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + term.phase + i * 0.95));
            const by = sy + 56 + i * 14;
            ctx.fillStyle = "rgba(34, 211, 238, 0.2)";
            ctx.fillRect(sx + 7, by, sw - 14, 6);
            ctx.fillStyle = "rgba(56, 189, 248, 0.78)";
            ctx.fillRect(sx + 7, by, (sw - 14) * ratio, 6);
        }

        // Physical power switches & status indicator lights at console base
        for (let i = 0; i < 3; i++) {
            const bx = term.x + 18 + i * 32;
            const by = term.y + term.h - 30;
            ctx.fillStyle = "#162c4a";
            ctx.fillRect(bx, by, 22, 12);
            ctx.strokeStyle = "#2b4f82";
            ctx.strokeRect(bx, by, 22, 12);

            const blink = 0.5 + 0.5 * Math.sin(t * 3.0 + term.phase + i * 1.1);
            ctx.fillStyle = i === 2
                ? `rgba(249, 115, 22, ${0.45 + blink * 0.45})`
                : `rgba(56, 189, 248, ${0.45 + blink * 0.45})`;
            ctx.beginPath();
            ctx.arc(bx + 11, by + 18, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

/**
 * Draws industrial maintenance panels, ventilation grilles, metal floor borders,
 * bolts, subtle hazard warning stripes, and secondary cable connections.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawIndustrialDetails(ctx = engine.ctx) {
    ctx.save();

    // Secondary insulated power cable connections
    ctx.strokeStyle = "#132947";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const cable of CABLE_ROUTES) {
        tracePolyline(ctx, cable);
        ctx.stroke();
    }

    // Metal floor borders framing left and right substation equipment bays
    ctx.strokeStyle = "rgba(41, 79, 130, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(54, 64, 286, 594);
    ctx.strokeRect(940, 64, 286, 594);

    // Maintenance panels with ventilation louvers and corner bolts
    for (const panel of MAINTENANCE_PANELS) {
        drawMetallicPanel(ctx, panel.x, panel.y, panel.w, panel.h, "#0b192f", "#1e3a63");

        // Ventilation louver slats
        ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let vy = panel.y + 24; vy <= panel.y + panel.h - 32; vy += 10) {
            ctx.moveTo(panel.x + 16, vy);
            ctx.lineTo(panel.x + panel.w - 16, vy);
        }
        ctx.stroke();

        // Subtle orange/navy hazard warning stripe trim at bottom of maintenance bay
        const stripeY = panel.y + panel.h - 18;
        ctx.fillStyle = "rgba(249, 115, 22, 0.32)";
        for (let sx = panel.x + 12; sx < panel.x + panel.w - 18; sx += 14) {
            ctx.fillRect(sx, stripeY, 7, 5);
        }

        // Corner mechanical bolts
        ctx.fillStyle = "rgba(148, 197, 255, 0.35)";
        const bx1 = panel.x + 6;
        const bx2 = panel.x + panel.w - 8;
        const by1 = panel.y + 6;
        const by2 = panel.y + panel.h - 8;
        ctx.fillRect(bx1, by1, 2, 2);
        ctx.fillRect(bx2, by1, 2, 2);
        ctx.fillRect(bx1, by2, 2, 2);
        ctx.fillRect(bx2, by2, 2, 2);
    }

    // Wall ventilation grilles on top & bottom bulkheads
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let vx = 140; vx <= 280; vx += 10) {
        ctx.moveTo(vx, 18);
        ctx.lineTo(vx, 36);
        ctx.moveTo(vx + 840, 18);
        ctx.lineTo(vx + 840, 36);
    }
    ctx.stroke();

    ctx.restore();
}

/**
 * Draws gently animated orange and cyan warning lights across bulkheads and trench corners.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawWarningLights(ctx = engine.ctx) {
    const t = engine.elapsedTime;

    ctx.save();
    for (const light of WARNING_LIGHTS) {
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + light.phase));
        ctx.shadowColor = `rgba(${light.color}, ${glow * 0.9})`;
        ctx.shadowBlur = 11;
        ctx.fillStyle = `rgba(${light.color}, ${0.38 + glow * 0.55})`;
        ctx.beginPath();
        ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

/**
 * Draws glowing cyan plasma pipes, energy distribution channels,
 * animated flowing energy pulses, power junctions, and small electrical sparks.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPlasmaPipes(ctx = engine.ctx) {
    const flowOffset = -(engine.elapsedTime * 62);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const route of CONDUIT_ROUTES) {
        // 1. Outer metallic conduit casing
        tracePolyline(ctx, route);
        ctx.strokeStyle = "#162d4e";
        ctx.lineWidth = 9;
        ctx.stroke();

        // 2. Recessed dark plasma channel
        tracePolyline(ctx, route);
        ctx.strokeStyle = "#040d1c";
        ctx.lineWidth = 5;
        ctx.stroke();

        // 3. Soft static cyan plasma base glow
        tracePolyline(ctx, route);
        ctx.strokeStyle = "rgba(34, 211, 238, 0.3)";
        ctx.lineWidth = 3;
        ctx.stroke();

        // 4. Animated flowing cyan energy pulses
        tracePolyline(ctx, route);
        ctx.save();
        ctx.setLineDash([18, 20]);
        ctx.lineDashOffset = flowOffset;
        ctx.strokeStyle = "rgba(103, 232, 249, 0.88)";
        ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
    }

    // Glowing power junction nodes
    for (const node of SPARK_JUNCTIONS) {
        ctx.fillStyle = "#1b3a66";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(186, 245, 255, 0.75)";
        ctx.beginPath();
        ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // Small electrical sparks at junctions
    for (const spark of engine.sparks) {
        const alpha = Math.max(0, spark.life / spark.maxLife);
        ctx.save();
        ctx.strokeStyle = `rgba(186, 245, 255, ${alpha})`;
        ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
        ctx.shadowBlur = 8;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(spark.x, spark.y);
        ctx.lineTo(spark.midX, spark.midY);
        ctx.lineTo(spark.endX, spark.endY);
        ctx.stroke();
        ctx.restore();
    }

    ctx.restore();
}

/**
 * Preserved Phase 3 conduit entry point delegating to drawPlasmaPipes().
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawConduits(ctx = engine.ctx) {
    drawPlasmaPipes(ctx);
}

/**
 * Helper to draw a beveled metallic substation panel.
 */
function drawMetallicPanel(ctx, x, y, w, h, fillColor, borderColor) {
    ctx.fillStyle = fillColor;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = "rgba(148, 197, 255, 0.14)";
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + w - 2, y + 2);
    ctx.stroke();
}

/**
 * Traces a polyline path on the canvas context.
 */
function tracePolyline(ctx, points) {
    if (points.length === 0) {
        return;
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
}

/**
 * Draws the centered 20x20 square substation grid, cell states, glowing cyan grid lines,
 * visible intersections, and interactive cell highlights.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawGrid(ctx = engine.ctx) {
    const { x, y, size } = GRID_LAYOUT;
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 1.6);

    ctx.save();

    // Subtle neon floor surface gradient beneath the 400 grid cells
    const floorGrad = ctx.createRadialGradient(
        x + size / 2,
        y + size / 2,
        24,
        x + size / 2,
        y + size / 2,
        size * 0.72
    );
    floorGrad.addColorStop(0, "rgba(14, 47, 94, 0.55)");
    floorGrad.addColorStop(0.65, "rgba(7, 22, 48, 0.78)");
    floorGrad.addColorStop(1, "rgba(4, 12, 28, 0.92)");

    ctx.fillStyle = floorGrad;
    ctx.fillRect(x, y, size, size);

    drawGridCells(ctx);
    drawGridLines(ctx);
    drawGridObstacles(ctx);
    highlightSelectedCell(ctx);

    // Glowing outer containment boundary around the 20x20 grid
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.72 + pulse * 0.22})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.7)";
    ctx.shadowBlur = 15;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, size, size);

    ctx.restore();
}

/**
 * Renders all visible cells in the 20x20 grid based on their cell type.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawGridCells(ctx = engine.ctx) {
    const { rows, cols } = GRID_LAYOUT;
    if (grid.length !== rows) {
        return;
    }

    ctx.save();

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const cell = grid[row][col];
            if (!cell.isVisible) {
                continue;
            }

            switch (cell.type) {
                case CELL_TYPES.CAPTURED:
                    ctx.fillStyle = "rgba(30, 96, 230, 0.44)";
                    ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(cell.x + 1.5, cell.y + 1.5, cell.width - 3, cell.height - 3);
                    break;
                case CELL_TYPES.WALL:
                    ctx.fillStyle = gameState.currentLevel >= 2 ? "#1e293b" : "#334155";
                    ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    ctx.strokeStyle = gameState.currentLevel >= 2 ? "#475569" : "#64748b";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(cell.x + 2.5, cell.y + 2.5, cell.width - 5, cell.height - 5);
                    ctx.fillStyle = gameState.currentLevel >= 2 ? "rgba(249, 115, 22, 0.45)" : "rgba(148, 163, 184, 0.45)";
                    ctx.fillRect(cell.x + 5, cell.y + 5, 2, 2);
                    ctx.fillRect(cell.x + cell.width - 7, cell.y + cell.height - 7, 2, 2);
                    break;
                case CELL_TYPES.HAZARD:
                    ctx.fillStyle = "rgba(239, 68, 68, 0.42)";
                    ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    break;
                case CELL_TYPES.PLAYER:
                    if (cell.isCaptured) {
                        ctx.fillStyle = "rgba(30, 96, 230, 0.44)";
                        ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    }
                    ctx.fillStyle = "rgba(34, 211, 238, 0.18)";
                    ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    ctx.strokeStyle = "rgba(103, 232, 249, 0.72)";
                    ctx.lineWidth = 1.2;
                    ctx.strokeRect(cell.x + 1.5, cell.y + 1.5, cell.width - 3, cell.height - 3);
                    break;
                case CELL_TYPES.TRACE:
                    ctx.fillStyle = "rgba(34, 211, 238, 0.48)";
                    ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    break;
                case CELL_TYPES.EMPTY:
                default:
                    // Subtle dark navy cell fill preserving neon floor gradient
                    ctx.fillStyle = "rgba(5, 16, 38, 0.35)";
                    ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
                    break;
            }
        }
    }

    ctx.restore();
}

/**
 * Draws glowing cyan grid lines and crisp visible intersections for the 20x20 grid.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawGridLines(ctx = engine.ctx) {
    const { x, y, size, rows, cols, cellSize } = GRID_LAYOUT;
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 1.6);

    ctx.save();

    // Thin glowing cyan grid lines (batched in one path for performance)
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.22 + pulse * 0.06})`;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let c = 1; c < cols; c++) {
        const gx = x + c * cellSize;
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + size);
    }

    for (let r = 1; r < rows; r++) {
        const gy = y + r * cellSize;
        ctx.moveTo(x, gy);
        ctx.lineTo(x + size, gy);
    }
    ctx.stroke();

    // Subtle quadrant center axes (row 10 / col 10)
    ctx.strokeStyle = "rgba(96, 165, 250, 0.28)";
    ctx.beginPath();
    ctx.moveTo(x + size / 2, y);
    ctx.lineTo(x + size / 2, y + size);
    ctx.moveTo(x, y + size / 2);
    ctx.lineTo(x + size, y + size / 2);
    ctx.stroke();

    // Clearly visible grid intersections
    ctx.fillStyle = `rgba(125, 211, 252, ${0.5 + pulse * 0.16})`;
    for (let row = 1; row < rows; row++) {
        const iy = y + row * cellSize;
        for (let col = 1; col < cols; col++) {
            const ix = x + col * cellSize;
            ctx.fillRect(ix - 1, iy - 1, 2, 2);
        }
    }

    ctx.restore();
}

/**
 * Highlights hovered and clicked cells and displays their row/column coordinates.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function highlightSelectedCell(ctx = engine.ctx) {
    const { hoveredCell, selectedCell, invalidCell, invalidCellTimer } = engine;

    ctx.save();

    // Highlight clicked/selected cell
    if (selectedCell) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
        ctx.fillRect(
            selectedCell.x + 1,
            selectedCell.y + 1,
            selectedCell.width - 2,
            selectedCell.height - 2
        );

        ctx.strokeStyle = "#67e8f9";
        ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2;
        ctx.strokeRect(
            selectedCell.x + 1,
            selectedCell.y + 1,
            selectedCell.width - 2,
            selectedCell.height - 2
        );
    }

    // Highlight hovered cell with valid/invalid movement cue
    if (hoveredCell) {
        const isInvalidHover =
            hoveredCell.type === CELL_TYPES.WALL || hoveredCell.type === CELL_TYPES.HAZARD;
        const isValidStep = isValidMouseNeighbor(hoveredCell);

        if (isInvalidHover) {
            ctx.shadowBlur = 8;
            ctx.shadowColor = "rgba(249, 115, 22, 0.85)";
            ctx.fillStyle = "rgba(249, 115, 22, 0.24)";
            ctx.strokeStyle = "#fb923c";
        } else if (isValidStep) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = "rgba(52, 211, 153, 0.85)";
            ctx.fillStyle = "rgba(52, 211, 153, 0.22)";
            ctx.strokeStyle = "#6ee7b7";
        } else {
            ctx.shadowBlur = 8;
            ctx.shadowColor = "rgba(125, 211, 252, 0.85)";
            ctx.fillStyle = "rgba(125, 211, 252, 0.2)";
            ctx.strokeStyle = "#bae6fd";
        }

        ctx.fillRect(
            hoveredCell.x + 1,
            hoveredCell.y + 1,
            hoveredCell.width - 2,
            hoveredCell.height - 2
        );
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
            hoveredCell.x + 0.5,
            hoveredCell.y + 0.5,
            hoveredCell.width - 1,
            hoveredCell.height - 1
        );
    }

    // Flash invalid movement indicator on blocked cell click/bump
    if (invalidCell && invalidCellTimer > 0) {
        const alpha = invalidCellTimer / 0.35;
        ctx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
        ctx.shadowColor = "rgba(239, 68, 68, 0.9)";
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2;
        ctx.strokeRect(
            invalidCell.x + 1,
            invalidCell.y + 1,
            invalidCell.width - 2,
            invalidCell.height - 2
        );
    }

    ctx.restore();
}

/**
 * Highlights the enclosed polygon with glowing cyan effects and displays
 * an animated temporary area label centered inside the polygon.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPolygonPreview(ctx = engine.ctx) {
    if (areaState.previewTimer <= 0 || areaState.vertices.length < 3) {
        return;
    }

    const fadeRatio = Math.min(1, areaState.previewTimer / 0.8);
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 4.5);
    const verts = areaState.vertices;

    ctx.save();

    // Build closed polygon path in screen coordinates
    ctx.beginPath();
    ctx.moveTo(verts[0].screenX, verts[0].screenY);
    for (let i = 1; i < verts.length; i++) {
        ctx.lineTo(verts[i].screenX, verts[i].screenY);
    }
    ctx.closePath();

    // Glowing cyan enclosed area fill
    ctx.fillStyle = `rgba(34, 211, 238, ${(0.16 + pulse * 0.08) * fadeRatio})`;
    ctx.fill();

    // Glowing cyan polygon perimeter stroke
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.88 * fadeRatio})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Highlight polygon corner vertices
    ctx.fillStyle = `rgba(224, 242, 254, ${0.95 * fadeRatio})`;
    for (const v of verts) {
        ctx.beginPath();
        ctx.arc(v.screenX, v.screenY, 3.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Animated temporary area label inside the polygon
    const displayVal = areaState.animatedArea >= areaState.area - 0.01
        ? areaState.area
        : Math.round(areaState.animatedArea);
    const labelText = `${displayVal} uÂ²`;
    const subText = `${areaState.percentage.toFixed(2)}%`;

    ctx.shadowBlur = 10;
    ctx.shadowColor = "rgba(6, 182, 212, 0.9)";
    ctx.fillStyle = `rgba(3, 12, 28, ${0.78 * fadeRatio})`;
    ctx.fillRect(areaState.centerX - 42, areaState.centerY - 17, 84, 34);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.75 * fadeRatio})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(areaState.centerX - 42, areaState.centerY - 17, 84, 34);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = `rgba(236, 254, 255, ${fadeRatio})`;
    ctx.fillText(labelText, areaState.centerX, areaState.centerY - 5);

    ctx.font = '600 10px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = `rgba(103, 232, 249, ${fadeRatio})`;
    ctx.fillText(subText, areaState.centerX, areaState.centerY + 9);

    ctx.restore();
}

/**
 * Draws the active bright cyan plasma trace line connecting visited cells
 * and smoothly extending to the moving player's live position.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawTracePath(ctx = engine.ctx) {
    const path = traceState.path;
    if (!traceState.isTracing || path.length === 0) {
        return;
    }

    const flowOffset = -(engine.elapsedTime * 48);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Build path from recorded cells up to the live player marker
    ctx.beginPath();
    ctx.moveTo(path[0].x, path[0].y);
    for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x, path[i].y);
    }
    if (player.isMoving) {
        ctx.lineTo(player.playerX, player.playerY);
    }

    // Outer cyan plasma glow
    ctx.strokeStyle = "rgba(34, 211, 238, 0.42)";
    ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Crisp bright cyan core line
    ctx.shadowBlur = 6;
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Animated flowing energy pulses along the trail
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = flowOffset;
    ctx.strokeStyle = "#ecfeff";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing connection nodes at each visited trace cell
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#a5f3fc";
    for (let i = 0; i < path.length; i++) {
        ctx.beginPath();
        ctx.arc(path[i].x, path[i].y, 3.2, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

/**
 * Renders starting-point beacon, trail energy particles, loop closure highlight,
 * and failed trace warning animation.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawTraceEffects(ctx = engine.ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 5.0);

    ctx.save();

    // 1. Highlight starting point while tracing
    if (traceState.isTracing && traceState.startPoint) {
        const sp = traceState.startPoint;
        const canCloseNow = traceState.path.length >= traceState.minLoopLength;

        ctx.strokeStyle = canCloseNow ? "#34d399" : "#38bdf8";
        ctx.shadowColor = canCloseNow ? "rgba(52, 211, 153, 0.9)" : "rgba(56, 189, 248, 0.9)";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 8 + pulse * 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = canCloseNow ? "#6ee7b7" : "#bae6fd";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // 2. Small plasma energy particles along the trail
    for (const p of traceState.trailParticles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = `rgba(165, 243, 252, ${alpha * 0.9})`;
        ctx.shadowColor = "rgba(34, 211, 238, 0.85)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // 3. Highlight completed closed loop & closing point
    if (traceState.closingTimer > 0 && traceState.completedPath.length > 0) {
        const alpha = traceState.closingTimer / 0.75;
        ctx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.9})`;
        ctx.shadowColor = "rgba(52, 211, 153, 0.95)";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(traceState.completedPath[0].x, traceState.completedPath[0].y);
        for (let i = 1; i < traceState.completedPath.length; i++) {
            ctx.lineTo(traceState.completedPath[i].x, traceState.completedPath[i].y);
        }
        ctx.stroke();

        if (traceState.closingPoint) {
            const cp = traceState.closingPoint;
            ctx.beginPath();
            ctx.arc(cp.x, cp.y, 10 + (1 - alpha) * 10, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // 4. Short failure animation when a trace collides with an invalid wall
    if (traceState.failureTimer > 0 && traceState.failedPath.length > 0) {
        const alpha = traceState.failureTimer / 0.55;
        ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.9})`;
        ctx.shadowColor = "rgba(249, 115, 22, 0.95)";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(traceState.failedPath[0].x, traceState.failedPath[0].y);
        for (let i = 1; i < traceState.failedPath.length; i++) {
            ctx.lineTo(traceState.failedPath[i].x, traceState.failedPath[i].y);
        }
        ctx.stroke();
    }

    ctx.restore();
}

/**
 * Renders the plasma-conduit planimeter player marker with glowing core,
 * rotating outer neon energy ring, orbiting particles, movement trail,
 * direction indicator, and blocked-collision pulse.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPlayer(ctx = engine.ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(player.pulsePhase);

    // Blinking transparency during temporary invulnerability
    const blinkAlpha = healthState.isPlayerInvulnerable
        ? (Math.sin(engine.elapsedTime * 28) > 0 ? 1.0 : 0.28)
        : 1.0;

    // Subtle directional nudge offset when blocked by wall or grid boundary
    let nudgeX = 0;
    let nudgeY = 0;
    if (player.blockedTimer > 0 && DIRECTION_VECTORS[player.blockedDir]) {
        const vec = DIRECTION_VECTORS[player.blockedDir];
        const bump = Math.sin((player.blockedTimer / 0.24) * Math.PI) * 3.5;
        nudgeX = vec.dc * bump;
        nudgeY = vec.dr * bump;
    }

    const px = player.playerX + nudgeX;
    const py = player.playerY + nudgeY;

    ctx.save();
    ctx.globalAlpha *= blinkAlpha;

    // 1. Glowing movement trail behind the player marker
    for (const point of player.trail) {
        const alpha = Math.max(0, point.life / point.maxLife);
        ctx.fillStyle = `rgba(34, 211, 238, ${alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3 + alpha * 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // 2. Blocked collision feedback ring (orange/amber flash)
    if (player.blockedTimer > 0) {
        const blockAlpha = player.blockedTimer / 0.24;
        ctx.strokeStyle = `rgba(249, 115, 22, ${blockAlpha * 0.9})`;
        ctx.shadowColor = "rgba(249, 115, 22, 0.9)";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 14 + (1 - blockAlpha) * 6, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 3. Orbiting plasma particles
    for (const p of player.plasmaParticles) {
        const ox = px + Math.cos(p.angle) * p.radius;
        const oy = py + Math.sin(p.angle) * p.radius;
        ctx.fillStyle = "rgba(186, 245, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(ox, oy, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // 4. Rotating outer neon energy ring (segmented arcs)
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(player.ringAngle);
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.75 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2;

    for (let i = 0; i < 2; i++) {
        const startAngle = i * Math.PI + 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, 10.5, startAngle, startAngle + Math.PI - 0.5);
        ctx.stroke();
    }
    ctx.restore();

    // 5. Direction indicator chevron when a direction is active
    const dirVec = DIRECTION_VECTORS[player.playerDirection];
    if (dirVec) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(dirVec.angle);
        ctx.fillStyle = "#e0f2fe";
        ctx.shadowColor = "rgba(56, 189, 248, 0.9)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(10, -3.5);
        ctx.lineTo(10, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    // 6. Bright cyan glowing circular plasma core
    const coreGrad = ctx.createRadialGradient(px, py, 1, px, py, 8.5 + pulse * 1.5);
    coreGrad.addColorStop(0, "#ffffff");
    coreGrad.addColorStop(0.45, "#67e8f9");
    coreGrad.addColorStop(0.85, "rgba(34, 211, 238, 0.65)");
    coreGrad.addColorStop(1, "rgba(34, 211, 238, 0)");

    ctx.fillStyle = coreGrad;
    ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(px, py, 8.5 + pulse * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

/**
 * Renders glowing territory capture wave, newly captured cell highlights,
 * and burst plasma particles (Step 7 active gameplay effects).
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawTerritoryCaptureEffects(ctx = engine.ctx) {
    ctx.save();

    // 1. Highlight newly captured cells & expanding cyan energy wave
    if (territoryState.captureAnimTimer > 0) {
        const progress = 1 - territoryState.captureAnimTimer / territoryState.captureAnimDuration;
        const fade = Math.max(0, 1 - progress);

        for (const cell of territoryState.recentCells) {
            ctx.fillStyle = `rgba(103, 232, 249, ${fade * 0.42})`;
            ctx.fillRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
        }

        const radius = progress * territoryState.waveMaxRadius;
        ctx.strokeStyle = `rgba(34, 211, 238, ${fade * 0.85})`;
        ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(territoryState.waveCenterX, territoryState.waveCenterY, radius, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 2. Capture burst plasma particles
    for (const p of territoryState.captureParticles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = `rgba(165, 243, 252, ${alpha})`;
        ctx.shadowColor = "rgba(34, 211, 238, 0.85)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

/**
 * Renders damage sparks, red-orange screen flash, and shockwave ring on hit.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawDamageEffects(ctx = engine.ctx) {
    ctx.save();

    // 1. Damage burst spark particles
    for (const p of healthState.damageParticles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.shadowColor = `rgba(${p.color}, 0.9)`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    // 2. Red-orange shockwave ring around player during damage animation
    if (healthState.damageAnimationTimer > 0) {
        const progress = 1 - healthState.damageAnimationTimer / 0.45;
        const alpha = Math.max(0, 1 - progress);
        ctx.strokeStyle = `rgba(249, 115, 22, ${alpha * 0.95})`;
        ctx.shadowColor = "rgba(239, 68, 68, 0.9)";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(player.playerX, player.playerY, 10 + progress * 26, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 3. Brief red-orange screen flash vignette over the arena
    if (healthState.screenFlashTimer > 0) {
        const flashAlpha = (healthState.screenFlashTimer / 0.35) * 0.28;
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(239, 68, 68, ${flashAlpha})`;
        ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);
    }

    ctx.restore();
}

/**
 * Draws futuristic energy life indicators in the top HUD and the GAME OVER overlay
 * with final score, territory percentage, and clickable Restart Level button.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function updateLivesHUD(ctx = engine.ctx) {
    const hudY = 18;
    const startX = 900;
    const spacing = 16;

    ctx.save();

    // Futuristic energy shield/heart diamond indicators for lives
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = '600 10.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#93c5fd";
    ctx.fillText("LIVES:", startX - 10, hudY);

    for (let i = 0; i < healthState.maxPlayerLives; i++) {
        const lx = startX + i * spacing;
        const isAlive = i < healthState.playerLives;
        const isRecentlyLost = !isAlive && i === healthState.playerLives && healthState.lifeLossAnimTimer > 0;

        ctx.save();
        ctx.translate(lx, hudY);

        if (isAlive) {
            ctx.fillStyle = "#38bdf8";
            ctx.strokeStyle = "#bae6fd";
            ctx.shadowColor = "rgba(56, 189, 248, 0.9)";
            ctx.shadowBlur = 8;
        } else if (isRecentlyLost) {
            const flash = 0.5 + 0.5 * Math.sin(healthState.lifeLossAnimTimer * 26);
            ctx.fillStyle = `rgba(239, 68, 68, ${flash})`;
            ctx.strokeStyle = "#fca5a5";
            ctx.shadowColor = "rgba(239, 68, 68, 0.95)";
            ctx.shadowBlur = 10;
        } else {
            ctx.fillStyle = "rgba(30, 41, 59, 0.7)";
            ctx.strokeStyle = "rgba(100, 116, 139, 0.5)";
            ctx.shadowBlur = 0;
        }

        // Futuristic energy diamond icon
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -5.5);
        ctx.lineTo(5.5, 0);
        ctx.lineTo(0, 5.5);
        ctx.lineTo(-5.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // GAME OVER overlay screen when playerLives reaches zero
    if (gameState.isGameOver) {
        const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
        const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
        const boxW = 460;
        const boxH = 220;

        ctx.fillStyle = "rgba(4, 8, 20, 0.92)";
        ctx.fillRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);

        ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
        ctx.shadowColor = "rgba(239, 68, 68, 0.85)";
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);

        ctx.shadowBlur = 0;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '700 28px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#fca5a5";
        ctx.fillText("GAME OVER", cx, cy - 72);

        ctx.font = '600 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#e0f2fe";
        ctx.fillText(
            `FINAL SCORE: ${territoryState.currentScore}   â€¢   TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}%`,
            cx,
            cy - 30
        );

        ctx.font = '500 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#94a3b8";
        ctx.fillText(`TERRITORY ${territoryState.capturedPercentage.toFixed(1)}%  â€¢  LIVES ${healthState.playerLives}`, cx, cy - 5);

        const btnW = 160;
        const btnH = 36;
        const btnY = cy + 27;
        const restartX = cx - btnW - 12;
        const menuX = cx + 12;
        healthState.restartButtonBounds = { x: restartX, y: btnY, w: btnW, h: btnH };
        healthState.menuButtonBounds = { x: menuX, y: btnY, w: btnW, h: btnH };

        ctx.fillStyle = "rgba(14, 116, 214, 0.35)";
        ctx.fillRect(restartX, btnY, btnW, btnH);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(restartX, btnY, btnW, btnH);
        ctx.fillStyle = "rgba(30, 41, 59, 0.82)";
        ctx.fillRect(menuX, btnY, btnW, btnH);
        ctx.strokeStyle = "#94a3b8";
        ctx.strokeRect(menuX, btnY, btnW, btnH);

        ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#e0f2fe";
        ctx.fillText("RETRY LEVEL", restartX + btnW / 2, btnY + btnH / 2);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText("MAIN MENU", menuX + btnW / 2, btnY + btnH / 2);
    }

    ctx.restore();
}

/**
 * Renders the Level 1 (Training Chamber) introduction screen before gameplay begins.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevelIntroduction(ctx = engine.ctx) {
    if (!level1State.showIntro) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3.0);
    const cx = GAME_CONFIG.logicalWidth / 2;
    const cy = GAME_CONFIG.logicalHeight / 2;
    const boxW = 540;
    const boxH = 310;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;

    ctx.save();

    // Subtle dimmed backdrop behind intro panel
    ctx.fillStyle = "rgba(2, 6, 16, 0.72)";
    ctx.fillRect(0, 0, GAME_CONFIG.logicalWidth, GAME_CONFIG.logicalHeight);

    // Holographic intro panel
    ctx.fillStyle = "rgba(5, 14, 34, 0.95)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.65 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.75)";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '700 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("LEVEL 01  â€¢  DIFFICULTY: EASY", cx, boxY + 34);

    ctx.font = '700 30px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#f0f9ff";
    ctx.fillText(LEVEL1_CONFIG.name, cx, boxY + 68);

    // Description lines
    ctx.font = '400 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#bae6fd";
    ctx.fillText("Welcome to the Conduit Training Chamber. Learn to control your", cx, boxY + 110);
    ctx.fillText("plasma planimeter, trace boundaries and capture electrical territory.", cx, boxY + 130);

    // Mission specs card
    ctx.fillStyle = "rgba(10, 25, 54, 0.85)";
    ctx.fillRect(boxX + 46, boxY + 156, boxW - 92, 62);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 46, boxY + 156, boxW - 92, 62);

    ctx.font = '600 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`OBJECTIVE: Capture ${LEVEL1_CONFIG.targetPercentage}% of the grid (80 / 400 cells)`, cx, boxY + 176);
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(`STARTING LIVES: ${LEVEL1_CONFIG.startingLives}   â€¢   HAZARDS: DISABLED`, cx, boxY + 199);

    // Glowing START LEVEL button
    const btnW = 200;
    const btnH = 42;
    const btnX = cx - btnW / 2;
    const btnY = boxY + 240;
    level1State.startButtonBounds = { x: btnX, y: btnY, w: btnW, h: btnH };

    ctx.fillStyle = `rgba(14, 116, 214, ${0.42 + pulse * 0.16})`;
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.8 + pulse * 0.2})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.9)";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(btnX, btnY, btnW, btnH);

    ctx.shadowBlur = 0;
    ctx.font = '700 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("START LEVEL", cx, btnY + btnH / 2);

    ctx.restore();
}

/**
 * Renders the non-blocking interactive tutorial hologram card on the left wing
 * and visual tutorial demonstration markers on the grid.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawTutorialInstructions(ctx = engine.ctx) {
    if (
        gameState.currentLevel !== 1 ||
        !settingsState.tutorialHints ||
        level1State.showIntro ||
        territoryState.levelCompleted ||
        !tutorialState.active ||
        tutorialState.skipped
    ) {
        return;
    }

    const stepInfo = TUTORIAL_STEPS[tutorialState.currentStep - 1];
    if (!stepInfo) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 3.8);

    ctx.save();

    // 1. Visual demonstration markers on the grid (non-blocking)
    if (tutorialState.currentStep === 3) {
        // Holographic closed-loop demonstration preview around (10,10)-(12,12)
        const demoPts = [
            grid[8][8],
            grid[8][12],
            grid[12][12],
            grid[12][8]
        ];
        if (demoPts[0] && demoPts[1] && demoPts[2] && demoPts[3]) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.35 + pulse * 0.25})`;
            ctx.setLineDash([6, 6]);
            ctx.lineDashOffset = -(engine.elapsedTime * 28);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(demoPts[0].x + 13, demoPts[0].y + 13);
            for (let i = 1; i < demoPts.length; i++) {
                ctx.lineTo(demoPts[i].x + 13, demoPts[i].y + 13);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.setLineDash([]);
        }
    } else if (tutorialState.currentStep === 4 && traceState.startPoint) {
        // Highlight closing start point clearly
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.55 + pulse * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(traceState.startPoint.x, traceState.startPoint.y, 15 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 2. Left-wing Training Hologram panel (outside the 20x20 grid so controls & cells stay 100% clear)
    const cardX = 56;
    const cardY = 236;
    const cardW = 284;
    const cardH = 240;

    ctx.fillStyle = "rgba(4, 14, 34, 0.92)";
    ctx.fillRect(cardX, cardY, cardW, cardH);

    ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(34, 211, 238, 0.55)";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    // Header & step badge
    ctx.font = '700 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`TRAINING HOLOGRAM  â€¢  STEP ${stepInfo.step}/${tutorialState.totalSteps}`, cardX + 14, cardY + 22);

    ctx.font = '700 15px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText(stepInfo.title, cardX + 14, cardY + 46);

    // Tutorial step progress bar
    const barX = cardX + 14;
    const barY = cardY + 64;
    const barW = cardW - 28;
    ctx.fillStyle = "rgba(30, 58, 99, 0.65)";
    ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(barX, barY, barW * (stepInfo.step / tutorialState.totalSteps), 5);

    // Wrap instruction text cleanly inside the hologram panel
    ctx.font = '500 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#bae6fd";
    const words = stepInfo.instruction.split(" ");
    let line = "";
    let lineY = cardY + 94;
    for (const word of words) {
        const testLine = line ? `${line} ${word}` : word;
        if (ctx.measureText(testLine).width > cardW - 28) {
            ctx.fillText(line, cardX + 14, lineY);
            line = word;
            lineY += 20;
        } else {
            line = testLine;
        }
    }
    if (line) {
        ctx.fillText(line, cardX + 14, lineY);
    }

    // Helpful control badge
    ctx.font = '600 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    const hintText = stepInfo.step === 1
        ? "ACTION: Press Arrow / WASD"
        : stepInfo.step === 2
            ? "ACTION: Press SPACE"
            : stepInfo.step === 3
                ? "ACTION: Trace 3+ cells"
                : stepInfo.step === 4
                    ? "ACTION: Return to green start node"
                    : stepInfo.step === 5
                        ? "SYSTEM: Territory scored!"
                        : `PROGRESS: ${territoryState.capturedPercentage.toFixed(1)}% / 20%`;
    ctx.fillText(hintText, cardX + 14, cardY + 174);

    // Clickable SKIP TUTORIAL button
    const sBtnW = 128;
    const sBtnH = 26;
    const sBtnX = cardX + 14;
    const sBtnY = cardY + cardH - 38;
    tutorialState.skipButtonBounds = { x: sBtnX, y: sBtnY, w: sBtnW, h: sBtnH };

    ctx.fillStyle = "rgba(15, 35, 68, 0.85)";
    ctx.fillRect(sBtnX, sBtnY, sBtnW, sBtnH);
    ctx.strokeStyle = "rgba(148, 197, 255, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(sBtnX, sBtnY, sBtnW, sBtnH);

    ctx.textAlign = "center";
    ctx.font = '600 10.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#93c5fd";
    ctx.fillText("SKIP TUTORIAL", sBtnX + sBtnW / 2, sBtnY + sBtnH / 2);

    ctx.restore();
}

/**
 * Renders the Level 01 Completion Screen with final stats and
 * NEXT LEVEL, REPLAY LEVEL, and MAIN MENU buttons.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function showLevel1Complete(ctx = engine.ctx) {
    const pulse = 0.5 + 0.5 * Math.sin(territoryState.victoryTimer * 4);
    const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    const boxW = 470;
    const boxH = 240;
    const boxX = cx - boxW / 2;
    const boxY = cy - boxH / 2;

    ctx.save();

    ctx.fillStyle = "rgba(3, 12, 28, 0.94)";
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = `rgba(52, 211, 153, ${0.7 + pulse * 0.25})`;
    ctx.shadowColor = "rgba(52, 211, 153, 0.85)";
    ctx.shadowBlur = 20;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = '700 26px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("LEVEL 01 COMPLETED!", cx, boxY + 42);

    ctx.font = '500 12.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#a7f3d0";
    ctx.fillText("Congratulations! Training Chamber calibration mastered.", cx, boxY + 72);

    ctx.font = '600 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText(
        `FINAL SCORE: ${territoryState.currentScore}   â€¢   TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}%`,
        cx,
        boxY + 110
    );
    ctx.fillStyle = "#67e8f9";
    ctx.fillText(
        `LIVES REMAINING: ${healthState.playerLives} / ${healthState.maxPlayerLives}   â€¢   LEVEL 2 UNLOCKED`,
        cx,
        boxY + 136
    );

    // Three action buttons: NEXT LEVEL, REPLAY LEVEL, MAIN MENU
    const btnW = 132;
    const btnH = 36;
    const gap = 14;
    const startX = cx - (btnW * 3 + gap * 2) / 2;
    const btnY = boxY + 178;

    const buttons = [
        { label: "NEXT LEVEL", boundsKey: "nextButtonBounds", fill: "rgba(16, 185, 129, 0.35)", stroke: "#34d399" },
        { label: "REPLAY LEVEL", boundsKey: "replayButtonBounds", fill: "rgba(14, 116, 214, 0.35)", stroke: "#38bdf8" },
        { label: "MAIN MENU", boundsKey: "menuButtonBounds", fill: "rgba(30, 41, 59, 0.75)", stroke: "#94a3b8" }
    ];

    ctx.font = '700 11.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    for (let i = 0; i < buttons.length; i++) {
        const b = buttons[i];
        const bx = startX + i * (btnW + gap);
        level1State[b.boundsKey] = { x: bx, y: btnY, w: btnW, h: btnH };

        ctx.fillStyle = b.fill;
        ctx.fillRect(bx, btnY, btnW, btnH);
        ctx.strokeStyle = b.stroke;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, btnY, btnW, btnH);

        ctx.fillStyle = "#f0f9ff";
        ctx.fillText(b.label, bx + btnW / 2, btnY + btnH / 2);
    }

    ctx.restore();
}

/**
 * Renders the level completion / victory overlay above the darkness mask.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function updateTerritoryHUD(ctx = engine.ctx) {
    if (!territoryState.levelCompleted) {
        return;
    }

    if (gameState.currentLevel === 1) {
        showLevel1Complete(ctx);
        return;
    }

    if (gameState.currentLevel === 2) {
        showLevel2Complete(ctx);
        return;
    }

    if (gameState.currentLevel === 3) {
        showLevel3Complete(ctx);
        return;
    }

    if (gameState.currentLevel === 4) {
        showLevel4Complete(ctx);
        return;
    }

    if (gameState.currentLevel === 5) {
        showFinalVictoryScreen(ctx);
        return;
    }

    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(territoryState.victoryTimer * 4);
    const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;

    ctx.fillStyle = "rgba(3, 12, 28, 0.88)";
    ctx.fillRect(cx - 210, cy - 76, 420, 152);

    ctx.strokeStyle = `rgba(52, 211, 153, ${0.65 + pulse * 0.3})`;
    ctx.shadowColor = "rgba(52, 211, 153, 0.85)";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 210, cy - 76, 420, 152);

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 24px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText(`SECTOR LEVEL ${gameState.currentLevel} CLEARED`, cx, cy - 38);

    ctx.font = '600 14px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#e0f2fe";
    ctx.fillText(
        `TERRITORY: ${territoryState.capturedPercentage.toFixed(1)}% / ${getLevelTarget(gameState.currentLevel)}%   â€¢   SCORE: ${territoryState.currentScore}`,
        cx,
        cy - 2
    );

    ctx.font = '600 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#67e8f9";
    const nextPrompt = gameState.currentLevel < 5
        ? "PRESS ENTER OR N FOR NEXT LEVEL  â€¢  R TO REPLAY"
        : "ALL SECTORS CONQUERED  â€¢  PRESS R TO REPLAY";
    ctx.fillText(nextPrompt, cx, cy + 36);

    ctx.restore();
}

/**
 * Displays player, tracing, territory capture, and scoring telemetry inside
 * the top and bottom HUD bays.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawPlayerHUD(ctx = engine.ctx) {
    const row1Y = 18;
    const row2Y = 36;
    const rowText = String(player.playerRow).padStart(2, "0");
    const colText = String(player.playerCol).padStart(2, "0");
    const dirText = player.playerDirection;
    const targetPct = getLevelTarget(gameState.currentLevel);
    const animPct = territoryState.animatedPercentage.toFixed(1);

    let inputStatus = "ACTIVE";
    let statusColor = "#34d399";
    let statusGlow = "rgba(52, 211, 153, 0.85)";

    if (level1State.showIntro || level2State.showIntro || level3State.showIntro || level4State.showIntro || level5State.showIntro) {
        inputStatus = "STANDBY";
        statusColor = "#38bdf8";
        statusGlow = "rgba(56, 189, 248, 0.85)";
    } else if (gameState.gamePaused) {
        inputStatus = "PAUSED";
        statusColor = "#fbbf24";
        statusGlow = "rgba(251, 191, 36, 0.85)";
    } else if (territoryState.levelCompleted || gameState.isVictory) {
        inputStatus = "VICTORY";
        statusColor = "#34d399";
        statusGlow = "rgba(52, 211, 153, 0.9)";
    } else if (gameState.isGameOver || !gameState.gameRunning) {
        inputStatus = "LOCKED";
        statusColor = "#f87171";
        statusGlow = "rgba(248, 113, 113, 0.85)";
    }

    ctx.save();

    // Draw crisp top & bottom HUD bay housings above the darkness overlay
    drawMetallicPanel(ctx, 220, 5, 840, 44, "rgba(10, 22, 44, 0.94)", "#1e3a63");
    drawMetallicPanel(ctx, 220, GAME_CONFIG.logicalHeight - 42, 840, 38, "rgba(10, 22, 44, 0.94)", "#1e3a63");
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.fillRect(226, 9, 14, 2);
    ctx.fillRect(1040, 9, 14, 2);
    ctx.fillRect(226, 43, 14, 2);
    ctx.fillRect(1040, 43, 14, 2);

    ctx.textBaseline = "middle";
    ctx.font = '600 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

    // Top HUD Row 1: Level/Target, Territory % + Progress Bar, Captured Cells, Score, Lives, Status
    ctx.textAlign = "left";
    ctx.fillStyle = "#7dd3fc";
    const lvlLabel = gameState.currentLevel === 1
        ? `LVL 01 â€” TRAINING (${targetPct}%)`
        : gameState.currentLevel === 2
            ? `LVL 02 â€” VOLTAGE (${targetPct}%)`
            : gameState.currentLevel === 3
                ? `LVL 03 â€” SHADOW (${targetPct}%)`
                    : gameState.currentLevel === 4
                        ? `LVL 04 â€” OVERLOAD (${targetPct}%)`
                        : gameState.currentLevel === 5
                            ? `LVL 05 â€” PLASMA CORE (${targetPct}%)`
                            : `LVL ${gameState.currentLevel} (${targetPct}%)`;
    ctx.fillText(lvlLabel, 232, row1Y);

    // Compact live Territory Progress Bar
    const barX = 398;
    const barY = row1Y - 4;
    const barW = 74;
    const barH = 8;
    const fillRatio = Math.min(1, territoryState.capturedPercentage / Math.max(1, targetPct));
    ctx.fillStyle = "rgba(15, 35, 68, 0.85)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = fillRatio >= 1 ? "#34d399" : "#22d3ee";
    ctx.fillRect(barX, barY, barW * fillRatio, barH);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.textAlign = "left";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`${animPct}%`, 478, row1Y);

    ctx.textAlign = "center";
    ctx.fillStyle = "#bae6fd";
    ctx.fillText(
        `CELLS: ${territoryState.capturedCells}/${territoryState.totalGridCells}`,
        594,
        row1Y
    );

    ctx.fillStyle = "#67e8f9";
    ctx.fillText(`SCORE: ${territoryState.currentScore}`, 736, row1Y);

    ctx.fillStyle = statusColor;
    ctx.shadowColor = statusGlow;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(964, row1Y, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.textAlign = "right";
    ctx.fillStyle = statusColor;
    ctx.fillText(`${inputStatus}`, 1044, row1Y);

    // Top HUD Row 2: Player Row/Col, Direction, Tracing/Tutorial, Last Capture / Feedback
    const traceStatus = traceState.isTracing ? "ACTIVE" : "INACTIVE";
    const traceColor = traceState.isTracing ? "#22d3ee" : "#64748b";
    const pathLen = String(traceState.path.length).padStart(2, "0");

    ctx.textAlign = "left";
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(`POS [${rowText}, ${colText}]  â€¢  DIR: ${dirText}`, 232, row2Y);

    ctx.textAlign = "center";
    ctx.fillStyle = traceColor;
    ctx.fillText(`TRACE: ${traceStatus} (${pathLen})`, 462, row2Y);

    ctx.fillStyle = "#93c5fd";
    const tutLabel = gameState.currentLevel === 1
        ? (tutorialState.skipped ? "TUT: SKIP" : tutorialState.completed ? "TUT: DONE" : `TUT: ${tutorialState.currentStep}/6`)
        : gameState.currentLevel === 2
            ? (level2State.surgeAlertActive ? "SURGES: ALERT!" : `SURGES: ${surges.length} ACTIVE`)
            : gameState.currentLevel === 3
                ? (level3State.surgeAlertActive ? "SURGES: ALERT!" : `SURGES: ${surges.length} ACTIVE`)
                : gameState.currentLevel === 4
                    ? `SURGES: ${surges.length}  â€¢  ${level4State.surgeAlertActive ? "ALERT" : "STABLE"}`
                    : `LAST: ${territoryState.lastCapturedArea} uÂ²`;
    ctx.fillText(
        gameState.currentLevel === 1
            ? `${tutLabel}  â€¢  AREA: ${territoryState.lastCapturedArea} uÂ²`
            : gameState.currentLevel === 2 || gameState.currentLevel === 3 || gameState.currentLevel === 4
                ? `${tutLabel}  â€¢  LAST: ${territoryState.lastCapturedArea} uÂ²`
                : `${tutLabel} (+${territoryState.lastCaptureBonus} BONUS)`,
        694,
        row2Y
    );

    ctx.textAlign = "right";
    if (traceState.feedbackMessage && traceState.feedbackTimer > 0) {
        ctx.fillStyle = traceState.feedbackType === "ERROR"
            ? "#fb7185"
            : traceState.feedbackType === "SUCCESS"
                ? "#34d399"
                : "#67e8f9";
        ctx.fillText(traceState.feedbackMessage, 1044, row2Y);
    } else {
        ctx.fillStyle = "rgba(148, 197, 255, 0.7)";
        ctx.fillText(traceState.isTracing ? "CLOSE LOOP TO CAPTURE" : "PRESS SPACE TO TRACE", 1044, row2Y);
    }

    // Optional brief general shortcut notice
    if (engine.statusNotice && engine.statusNoticeTimer > 0) {
        const alpha = Math.min(1, engine.statusNoticeTimer);
        ctx.textAlign = "center";
        ctx.font = '700 11px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = `rgba(103, 232, 249, ${alpha})`;
        const noticeY = (gameState.currentLevel === 3 && !level3State.showIntro) ||
            (gameState.currentLevel === 4 && !level4State.showIntro) ||
            (gameState.currentLevel === 5 && !level5State.showIntro) ? 90 : 68;
        ctx.fillText(engine.statusNotice, GAME_CONFIG.logicalWidth / 2, noticeY);
    }

    // Pause modal banner over the grid when paused via ESC
    if (level1State.showIntro || level2State.showIntro || level3State.showIntro || level4State.showIntro || level5State.showIntro) {
        inputStatus = "STANDBY";
        statusColor = "#38bdf8";
        statusGlow = "rgba(56, 189, 248, 0.85)";
    } else if (gameState.gamePaused) {
        const cx = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
        const cy = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
        ctx.fillStyle = "rgba(3, 10, 24, 0.84)";
        ctx.fillRect(cx - 190, cy - 48, 380, 96);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 190, cy - 48, 380, 96);

        ctx.textAlign = "center";
        ctx.font = '700 24px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#fde68a";
        ctx.fillText("SYSTEM PAUSED", cx, cy - 12);

        ctx.font = '600 12px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
        ctx.fillStyle = "#93c5fd";
        ctx.fillText("PRESS ESC TO RESUME  â€¢  R TO RESTART", cx, cy + 20);
    }

    // Bottom HUD Row 1: Polygon Area & Input Method Telemetry
    const areaHudY = GAME_CONFIG.logicalHeight - 31;
    const areaStatusColor = areaState.status === "SUCCESS"
        ? "#34d399"
        : areaState.status === "INVALID"
            ? "#fb7185"
            : "#93c5fd";

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.font = '600 10.5px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = areaStatusColor;
    ctx.fillText(
        `POLY AREA: ${areaState.area} uÂ²   |   PERIM: ${areaState.perimeter}   |   VERTICES: ${areaState.vertexCount}   |   CALC: ${areaState.status}   |   INPUT: ${inputSettings.currentInputMethod}`,
        GAME_CONFIG.logicalWidth / 2,
        areaHudY
    );

    // Bottom HUD Row 2: Cell Hover / Selection & Shortcuts (rendered above darkness)
    const { hoveredCell, selectedCell } = engine;
    const hoverText = hoveredCell
        ? `HOVER [R:${String(hoveredCell.row).padStart(2, "0")}, C:${String(hoveredCell.col).padStart(2, "0")}]`
        : "HOVER [--, --]";
    const selectText = selectedCell
        ? `SEL [R:${String(selectedCell.row).padStart(2, "0")}, C:${String(selectedCell.col).padStart(2, "0")} â€¢ ${selectedCell.type}]`
        : "SEL [NONE]";
    const soundText = gameState.soundEnabled ? "SND: ON" : "SND: OFF";

    ctx.fillStyle = "#93c5fd";
    ctx.fillText(
        `${hoverText}  |  ${selectText}  |  ${soundText}  |  [SPACE] Trace  [ESC] Pause  [R] Restart`,
        GAME_CONFIG.logicalWidth / 2,
        GAME_CONFIG.logicalHeight - 14
    );

    ctx.restore();
}

/**
 * Draws subtle ionized particles floating across the underground substation.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawParticles(ctx = engine.ctx) {
    const t = engine.elapsedTime;

    ctx.save();
    for (const p of engine.particles) {
        const twinkle = 0.65 + 0.35 * Math.sin(t * 2.0 + p.phase);
        ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

/**
 * Applies soft blue ambient lighting and subtle edge vignetting
 * so the substation feels atmospheric without washing out the grid.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawLightingEffects(ctx = engine.ctx) {
    const { logicalWidth: w, logicalHeight: h } = GAME_CONFIG;
    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 1.4);
    const centerX = w / 2;
    const centerY = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;

    ctx.save();

    // Soft central blue plasma ambient glow
    const centerGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        20,
        centerX,
        centerY,
        360 + pulse * 30
    );
    centerGlow.addColorStop(0, `rgba(34, 211, 238, ${0.09 + pulse * 0.04})`);
    centerGlow.addColorStop(0.55, "rgba(14, 116, 214, 0.04)");
    centerGlow.addColorStop(1, "rgba(2, 6, 16, 0)");

    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, w, h);

    // Subtle edge vignette to frame the chamber
    const vignette = ctx.createRadialGradient(
        centerX,
        h / 2,
        h * 0.42,
        centerX,
        h / 2,
        w * 0.68
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(1, 3, 10, 0.48)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
}

/**
 * Draws the preserved Phase 2/3 centered game title and subtitle
 * in a translucent housing so the glowing grid remains visible beneath.
 * @param {CanvasRenderingContext2D} [ctx=engine.ctx]
 */
function drawCenteredTitle(ctx = engine.ctx) {
    if (engine.titleFade <= 0.01) {
        return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(engine.elapsedTime * 1.8);
    const centerX = GRID_LAYOUT.x + GRID_LAYOUT.size / 2;
    const centerY = GRID_LAYOUT.y + GRID_LAYOUT.size / 2;
    const panelW = 456;
    const panelH = 124;
    const panelX = centerX - panelW / 2;
    const panelY = centerY - panelH / 2;

    ctx.save();
    ctx.globalAlpha *= engine.titleFade;

    // Translucent dark navy housing
    ctx.fillStyle = "rgba(3, 10, 24, 0.72)";
    ctx.fillRect(panelX, panelY, panelW, panelH);

    // Glowing cyan border
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.52 + pulse * 0.25})`;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = "rgba(56, 189, 248, 0.65)";
    ctx.shadowBlur = 16;
    ctx.strokeRect(panelX, panelY, panelW, panelH);

    // Centered Game Title
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 34px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.shadowColor = `rgba(56, 189, 248, ${0.65 + pulse * 0.25})`;
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#f0f9ff";
    ctx.fillText(GAME_CONFIG.title, centerX, centerY - 14);

    // Subtitle
    ctx.shadowBlur = 8;
    ctx.shadowColor = "rgba(56, 189, 248, 0.5)";
    ctx.font = '600 13px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(GAME_CONFIG.subtitle, centerX, centerY + 26);

    ctx.restore();
}

// Start the engine once the DOM is ready
window.addEventListener("DOMContentLoaded", initGame);
