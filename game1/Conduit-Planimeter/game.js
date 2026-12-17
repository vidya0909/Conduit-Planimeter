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
