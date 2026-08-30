(() => {
  "use strict";

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const startScreen = document.querySelector("#startScreen");
  const lobbyScreen = document.querySelector("#lobbyScreen");
  const selectionScreen = document.querySelector("#selectionScreen");
  const briefingScreen = document.querySelector("#briefingScreen");
  const stageIntroScreen = document.querySelector("#stageIntroScreen");
  const skillShopScreen = document.querySelector("#skillShopScreen");
  const skillReminderScreen = document.querySelector("#skillReminderScreen");
  const pauseScreen = document.querySelector("#pauseScreen");
  const endScreen = document.querySelector("#endScreen");
  const startButton = document.querySelector("#startButton");
  const homeOptionsButton = document.querySelector("#homeOptionsButton");
  const homeQuitButton = document.querySelector("#homeQuitButton");
  const homeHelp = document.querySelector("#homeHelp");
  const lobbySeats = document.querySelector("#lobbySeats");
  const lobbyMaps = document.querySelector("#lobbyMaps");
  const lobbyCharacters = document.querySelector("#lobbyCharacters");
  const lobbyPlayerCount = document.querySelector("#lobbyPlayerCount");
  const activePlayerLabel = document.querySelector("#activePlayerLabel");
  const lobbyStatusTitle = document.querySelector("#lobbyStatusTitle");
  const lobbyStatusText = document.querySelector("#lobbyStatusText");
  const lobbyStartButton = document.querySelector("#lobbyStartButton");
  const lobbyBackButton = document.querySelector("#lobbyBackButton");
  const networkPanel = document.querySelector("#networkPanel");
  const networkName = document.querySelector("#networkName");
  const networkRoomCode = document.querySelector("#networkRoomCode");
  const networkStatus = document.querySelector("#networkStatus");
  const networkCreateButton = document.querySelector("#networkCreateButton");
  const networkJoinButton = document.querySelector("#networkJoinButton");
  const briefingPlayerTabs = document.querySelector("#briefingPlayerTabs");
  const briefingSkillContent = document.querySelector("#briefingSkillContent");
  const briefingLevelContent = document.querySelector("#briefingLevelContent");
  const briefingStartButton = document.querySelector("#briefingStartButton");
  const stageIntroNumber = document.querySelector("#stageIntroNumber");
  const stageIntroIcon = document.querySelector("#stageIntroIcon");
  const stageIntroTitle = document.querySelector("#stageIntroTitle");
  const stageIntroDescription = document.querySelector("#stageIntroDescription");
  const stageIntroStats = document.querySelector("#stageIntroStats");
  const stageIntroTips = document.querySelector("#stageIntroTips");
  const stageIntroStartButton = document.querySelector("#stageIntroStartButton");
  const skillShopGold = document.querySelector("#skillShopGold");
  const skillShopTabs = document.querySelector("#skillShopTabs");
  const skillShopContent = document.querySelector("#skillShopContent");
  const skillShopCloseButton = document.querySelector("#skillShopCloseButton");
  const skillReminderTitle = document.querySelector("#skillReminderTitle");
  const skillReminderText = document.querySelector("#skillReminderText");
  const skillReminderBuyButton = document.querySelector("#skillReminderBuyButton");
  const skillReminderExitButton = document.querySelector("#skillReminderExitButton");
  const gameKeyGuide = document.querySelector("#gameKeyGuide");
  const gameKeyGuideContent = document.querySelector("#gameKeyGuideContent");
  const gameKeyGuideToggle = document.querySelector("#gameKeyGuideToggle");
  const gameStageGuide = document.querySelector("#gameStageGuide");
  const gameSessionButton = document.querySelector("#gameSessionButton");
  const pauseEyebrow = document.querySelector("#pauseEyebrow");
  const pauseTitle = document.querySelector("#pauseTitle");
  const pauseHint = document.querySelector("#pauseHint");
  const pauseResumeButton = document.querySelector("#pauseResumeButton");
  const pauseRoomButton = document.querySelector("#pauseRoomButton");
  const pauseExitButton = document.querySelector("#pauseExitButton");
  const pauseNetworkNote = document.querySelector("#pauseNetworkNote");
  const replayButton = document.querySelector("#replayButton");
  const menuButton = document.querySelector("#menuButton");
  const selectionStep = document.querySelector("#selectionStep");
  const selectionBadge = document.querySelector("#selectionTimer");
  const selectionTitle = document.querySelector("#selectionTitle");
  const selectionSubtitle = document.querySelector("#selectionSubtitle");
  const selectionContent = document.querySelector("#selectionContent");
  const selectionHint = document.querySelector("#selectionHint");
  const toastEl = document.querySelector("#toast");
  const winnerTitle = document.querySelector("#winnerTitle");
  const winnerSubtitle = document.querySelector("#winnerSubtitle");
  const scoreboard = document.querySelector("#scoreboard");

  const CONFIG = Object.freeze({
    WIDTH: 1000,
    HEIGHT: 700,
    MAX_HP: 100,
    PLAYER_SPEED: 170,
    PLAYER_RADIUS: 20,
    JUMP_DURATION: 0.35,
    JUMP_COOLDOWN: 0.5,
    JUMP_HEIGHT: 70,
    DASH_DURATION: 3,
    DASH_MULTIPLIER: 1.5,
    DASH_COOLDOWN: 10,
    THROW_CHARGE_MAX: 1,
    THROW_SPEED_MIN: 280,
    THROW_SPEED_MAX: 520,
    THROW_COOLDOWN: 0.8,
    HOT_BOMB_FUSE: 8,
    HOT_BOMB_CRITICAL: 2,
    HOT_BOMB_RADIUS: 14,
    HOT_BOMB_EXPLOSION_RADIUS: 90,
    HOT_BOMB_HOLDER_DAMAGE: 20,
    HOT_BOMB_SPLASH_DAMAGE: 14,
    HOT_BOMB_DIRECT_DAMAGE: 5,
    HOT_BOMB_SPAWN_INTERVAL: 4,
    GOLD_DROP_ON_HIT: 3,
    SKILL_UNLOCK_GOLD: 10,
    SKILL_UPGRADE_COST: 25,
    FORM_THRESHOLDS: [5, 12, 20],
    MAX_SKILL_LEVEL: 3,
    COUNTDOWN_TIME: 3.2,
    ROUND_RESULT_TIME: 3,
    TOTAL_LEVELS: 5,
    SAME_HIT_PROTECTION: 0.25,
    FREEZE_IMMUNITY: 1.5
  });

  const W = CONFIG.WIDTH;
  const H = CONFIG.HEIGHT;
  const RENDER_SCALE = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  const TAU = Math.PI * 2;
  const ARENA = { x: 38, y: 106, w: 924, h: 538, radius: 28 };
  const SIMULATION_SPEED = Math.max(1, Math.min(10, Number(new URLSearchParams(location.search).get("speed")) || 1));
  canvas.width = Math.round(W * RENDER_SCALE);
  canvas.height = Math.round(H * RENDER_SCALE);

  const CHARACTERS = [
    { id: "goblet", name: "高脚杯", icon: "♜", color: "#b62f63", dark: "#641637", light: "#ffd28d", names: { ballroom: "高脚杯", garden: "向日葵", kitchen: "辣椒" } },
    { id: "candle", name: "烛台", icon: "♨", color: "#e8a933", dark: "#7f4b13", light: "#fff0a6", names: { ballroom: "烛台", garden: "蘑菇", kitchen: "平底锅" } },
    { id: "teapot", name: "茶壶", icon: "♨", color: "#4d84bd", dark: "#24476d", light: "#d7eaff", names: { ballroom: "茶壶", garden: "洒水壶", kitchen: "土豆" } },
    { id: "watch", name: "怀表", icon: "◷", color: "#dfab35", dark: "#795416", light: "#ffed9d", names: { ballroom: "怀表", garden: "瓢虫", kitchen: "擀面杖" } },
    { id: "card", name: "扑克牌", icon: "♥", color: "#e94747", dark: "#7c1e29", light: "#ffc5b8", names: { ballroom: "扑克牌", garden: "草莓", kitchen: "番茄" } },
    { id: "bell", name: "铃铛", icon: "♢", color: "#d8a12d", dark: "#715015", light: "#fff0a4", names: { ballroom: "铃铛", garden: "树桩", kitchen: "打蛋器" } }
  ];

  const MAPS = [
    { id: "ballroom", name: "皇家宴会厅", icon: "♛", desc: "柱廊与餐桌形成反弹角度", colors: ["#351f45", "#6e2f4a", "#d7ad48"], outfit: "宫廷器物" },
    { id: "garden", name: "贪吃蛇花园", icon: "❀", desc: "树篱迷宫与减速花坛", colors: ["#153d32", "#26704b", "#dfc748"], outfit: "花园生灵" },
    { id: "kitchen", name: "熔岩厨房", icon: "♨", desc: "安全平台之间抢夺金币", colors: ["#482019", "#a13920", "#ff9c31"], outfit: "厨房伙伴" }
  ];

  const ASSET_PATHS = {
    ui: { home: "assets/ui/tavern-home.webp" },
    maps: {
      ballroom: "assets/maps/ballroom.webp",
      garden: "assets/maps/garden.webp",
      kitchen: "assets/maps/kitchen.webp"
    },
    characters: {
      ballroom: {
        goblet: "assets/characters/ballroom/goblet.png", candle: "assets/characters/ballroom/candle.png",
        teapot: "assets/characters/ballroom/teapot.png", watch: "assets/characters/ballroom/watch.png",
        card: "assets/characters/ballroom/card.png", bell: "assets/characters/ballroom/bell.png"
      },
      garden: {
        goblet: "assets/characters/garden/goblet.png", candle: "assets/characters/garden/candle.png",
        teapot: "assets/characters/garden/teapot.png", watch: "assets/characters/garden/watch.png",
        card: "assets/characters/garden/card.png", bell: "assets/characters/garden/bell.png"
      },
      kitchen: {
        goblet: "assets/characters/kitchen/goblet.png", candle: "assets/characters/kitchen/candle.png",
        teapot: "assets/characters/kitchen/teapot.png", watch: "assets/characters/kitchen/watch.png",
        card: "assets/characters/kitchen/card.png", bell: "assets/characters/kitchen/bell.png"
      }
    }
  };

  const LEVELS = [
    { id: "lava_floor", name: "熔岩地板", icon: "♨", duration: 60, subtitle: "黄格预警0.8秒 · 红格每秒8伤害", coinCap: 20, coinRate: 6, coinBatch: 4 },
    { id: "bomb_rain", name: "炸弹雨", icon: "●", duration: 60, subtitle: "预警圈越来越快 · 跳跃减伤", coinCap: 7, coinRate: 3.5, coinBatch: 2 },
    { id: "gravity", name: "重力反转", icon: "↔", duration: 60, subtitle: "每15秒在左右与上下反转间切换", coinCap: 8, coinRate: 3, coinBatch: 2 },
    { id: "echo", name: "回声定位", icon: "◉", duration: 60, subtitle: "隐藏名字 · 自动声波暴露位置", coinCap: 9, coinRate: 2.5, coinBatch: 2 },
    { id: "ultimate", name: "终极混战", icon: "◆", duration: 90, subtitle: "四种机制同时生效 · 强度减半", coinCap: 10, coinRate: 2.5, coinBatch: 2 }
  ];

  const LEVEL_GUIDES = [
    { goal: "看黄格，离开将要变红的区域", tip: "跳跃可以短暂避开熔岩伤害；不要为了最后一枚金币站在红格里。", mechanics: "8×6熔岩格 · 0.8秒预警 · 每秒8伤害" },
    { goal: "观察地面预警圈，爆炸前跳出", tip: "炸弹雨会越来越密。预警圈重叠时先离开中心，再考虑抢金币。", mechanics: "空投炸弹 · 三档密度 · 跳跃减伤" },
    { goal: "每15秒适应一次方向轴反转", tip: "屏幕会提示左右或上下反转。短按确认方向后再冲刺，避免撞进障碍。", mechanics: "左右反转 ↔ 上下反转 · 15秒切换" },
    { goal: "名字隐藏时利用声波判断对手", tip: "全场保持可见；自动脉冲和技能声波会暴露身份，别盲目追错人。", mechanics: "隐藏名字 · 自动脉冲 · 全屏可见" },
    { goal: "同时处理四种机制并活到最后", tip: "机制强度减半但会相互叠加。优先保命，保留冲刺应对重力切换和炸弹雨。", mechanics: "熔岩 + 炸弹雨 + 重力反转 + 回声" }
  ];

  const SKILLS = {
    goblet: [
      { id: "wine_splash", name: "红酒飞溅", icon: "🍷", tier: "简单", cost: 10, cooldown: 4, desc: ["扇形3颗酒滴，每颗8伤害", "扇形4颗，每颗14伤害", "扇形5颗，每颗22伤害"] },
      { id: "wine_trap", name: "酒渍陷阱", icon: "◌", tier: "中等", cost: 25, cooldown: 8, desc: ["减速30%，持续4秒", "减速50%，持续5秒", "减速60%，持续6秒并额外5伤害"] },
      { id: "tipsy_blink", name: "微醺迷踪", icon: "✦", tier: "困难", cost: 40, cooldown: 7, desc: ["闪现150px", "闪现200px并留下酒渍", "闪现260px并隐身1秒"] }
    ],
    candle: [
      { id: "flame_spray", name: "烛焰喷射", icon: "♨", tier: "简单", cost: 10, cooldown: 6, desc: ["喷射1.5秒，每秒10伤害", "喷射2.5秒，每秒16伤害", "喷射3.5秒，每秒24伤害"] },
      { id: "wax_trap", name: "蜡油陷阱", icon: "●", tier: "中等", cost: 25, cooldown: 8, desc: ["减速40%，持续4秒", "减速60%，持续5秒并额外5伤害", "减速70%，持续6秒并定身0.5秒"] },
      { id: "flame_burst", name: "烈焰爆发", icon: "✹", tier: "困难", cost: 40, cooldown: 12, desc: ["半径80，伤害18", "半径100，伤害28", "半径120，伤害38并击退"] }
    ],
    teapot: [
      { id: "steam_burst", name: "蒸汽爆发", icon: "☁", tier: "简单", cost: 10, cooldown: 6, desc: ["半径70，伤害12", "半径90，伤害20", "半径110，伤害30并击退"] },
      { id: "mist_zone", name: "云雾迷阵", icon: "≈", tier: "中等", cost: 25, cooldown: 8, desc: ["减速20%，持续4秒", "减速30%，持续6秒", "减速40%，持续6秒并阻断AI锁定"] },
      { id: "boiling_wave", name: "沸水浪潮", icon: "≋", tier: "困难", cost: 40, cooldown: 10, desc: ["扇形15伤害，击退150px", "扇形25伤害，击退200px", "扇形35伤害，击退280px"] }
    ],
    watch: [
      { id: "clock_wheel", name: "时针飞轮", icon: "◷", tier: "简单", cost: 10, cooldown: 5, desc: ["伤害10，弹射1次", "伤害18，弹射2次", "伤害28，弹射3次"] },
      { id: "time_slow", name: "时间减速", icon: "⌛", tier: "中等", cost: 25, cooldown: 10, desc: ["减速30%，持续3秒", "减速50%，持续4秒", "减速60%，持续5秒"] },
      { id: "time_stop", name: "时间暂停", icon: "◫", tier: "困难", cost: 40, cooldown: 15, desc: ["半径100，冻结0.8秒", "半径120，冻结1.2秒", "半径150，冻结1.8秒"] }
    ],
    card: [
      { id: "cards", name: "致命飞牌", icon: "♥", tier: "简单", cost: 10, cooldown: 4, desc: ["扇形3张，每张6伤害", "扇形4张，每张10伤害", "扇形5张，每张16伤害"] },
      { id: "gambler", name: "赌徒直觉", icon: "♠", tier: "中等", cost: 25, cooldown: 12, desc: ["闪避下一次攻击", "闪避并回复5生命", "闪避并回复15生命"] },
      { id: "straight_flush", name: "同花顺", icon: "♦", tier: "困难", cost: 40, cooldown: 8, desc: ["扇形5张，每张10伤害", "每张16伤害并减速20%", "每张24伤害并减速40%"] }
    ],
    bell: [
      { id: "sound_wave", name: "音波冲击", icon: "♫", tier: "简单", cost: 10, cooldown: 5, desc: ["半径80，伤害10", "半径100，伤害18", "半径120，伤害28"] },
      { id: "echo_scan", name: "回音定位", icon: "◎", tier: "中等", cost: 25, cooldown: 8, desc: ["半径130，显示敌人3秒", "半径180，显示敌人5秒", "显示5秒并施加20%易伤"] },
      { id: "sonic_boom", name: "音爆冲击", icon: "◉", tier: "困难", cost: 40, cooldown: 12, desc: ["半径130，伤害18", "半径160，伤害28", "半径200，伤害38并击退"] }
    ]
  };

  const BOMB_META = {
    bomb: { name: "普通炸弹", icon: "●", color: "#ff544d" },
    slow: { name: "减速炸弹", icon: "◆", color: "#50bfff" },
    freeze: { name: "冻结炸弹", icon: "✦", color: "#e4fbff" }
  };

  const CONTROLS = [
    { type: "keyboard", up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", throw: "KeyF", dash: "KeyQ", skills: ["KeyG", "KeyH", "KeyY"], label: "WASD · 空格跳 · F投 · Q冲刺 · G/H/Y技能" },
    { type: "keyboard", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", jump: "Numpad0", throw: "Enter", dash: "Numpad1", skills: ["Numpad4", "Numpad5", "Numpad6"], label: "方向键 · Num0跳 · Enter投 · Num1冲刺 · Num4/5/6技能" },
    { type: "keyboard", up: "KeyI", down: "KeyK", left: "KeyJ", right: "KeyL", jump: "KeyP", throw: "KeyO", dash: "Digit3", skills: ["KeyU", "KeyN", "KeyM"], label: "IJKL · P跳 · O投 · 3冲刺 · U/N/M技能" },
    { type: "gamepad", gamepadIndex: 0, label: "手柄 · A跳 · RT投 · LB冲刺 · X/Y/B技能" }
  ];

  const MAP_SPAWNS = {
    ballroom: [{ x: 145, y: 220 }, { x: 855, y: 220 }, { x: 145, y: 535 }, { x: 855, y: 535 }],
    garden: [{ x: 385, y: 190 }, { x: 615, y: 190 }, { x: 385, y: 555 }, { x: 615, y: 555 }],
    kitchen: [{ x: 190, y: 240 }, { x: 810, y: 240 }, { x: 190, y: 430 }, { x: 810, y: 430 }]
  };

  const MAP_WALKABLE_POINTS = {
    ballroom: [
      { x: 145, y: 220 }, { x: 855, y: 220 }, { x: 500, y: 180 }, { x: 380, y: 250 },
      { x: 620, y: 250 }, { x: 500, y: 330 }, { x: 340, y: 410 }, { x: 660, y: 410 },
      { x: 145, y: 535 }, { x: 855, y: 535 }, { x: 500, y: 500 }, { x: 500, y: 590 }
    ],
    garden: [
      { x: 385, y: 190 }, { x: 615, y: 190 }, { x: 500, y: 170 }, { x: 500, y: 245 },
      { x: 365, y: 335 }, { x: 635, y: 335 }, { x: 350, y: 455 }, { x: 650, y: 455 },
      { x: 385, y: 555 }, { x: 615, y: 555 }, { x: 500, y: 505 }, { x: 500, y: 575 }
    ],
    kitchen: [
      { x: 190, y: 240 }, { x: 500, y: 225 }, { x: 810, y: 240 }, { x: 190, y: 430 },
      { x: 500, y: 405 }, { x: 810, y: 430 }, { x: 500, y: 565 }
    ]
  };

  const keys = new Set();
  const loadedAssets = new Map();
  let humanCount = 1;
  let lastFrame = performance.now();
  let toastTimer = 0;
  let audioContext = null;
  let obstacles = [];

  const state = {
    phase: "menu",
    previousPhase: null,
    pauseReturnPhase: null,
    phaseTimer: 0,
    elapsed: 0,
    lobbyMode: "ai",
    lobbyActivePlayer: 0,
    lobbyReady: [false, false, false, false],
    skillShopPlayerId: 0,
    skillReminderPlayerId: null,
    briefingPlayerId: 0,
    keyGuideCollapsed: false,
    remoteInputs: {},
    networkWorldPhase: null,
    networkSnapshotTimer: 0,
    mapChoice: 0,
    currentMapId: 0,
    characterChoices: [0, 1, 2, 3],
    characterConfirmed: [false, false, false, false],
    players: [],
    currentStage: 0,
    roundTimer: 60,
    roundElapsed: 0,
    roundWinnerId: null,
    tiebreakerIds: null,
    isTiebreaker: false,
    isSuddenDeath: false,
    suddenZone: null,
    bombs: [],
    coins: [],
    projectiles: [],
    zones: [],
    echoes: [],
    bombWarnings: [],
    particles: [],
    floaters: [],
    nextId: 1,
    nextCastId: 1,
    bombSpawnTimer: 1,
    coinSpawnTimer: 0.2,
    coinCap: 0,
    coinBatch: 0,
    coinRate: 4,
    lavaCells: [],
    lavaRefreshTimer: 0.4,
    echoPulseTimer: 0.8,
    bombRainTimer: 0,
    gravityMode: "normal",
    gravityFlipped: false,
    mechanicNotice: "",
    mechanicNoticeTimer: 0,
    platforms: [],
    slowZones: [],
    hidingZones: [],
    pushables: [],
    screenShake: 0,
    flash: 0,
    matchWinnerId: null
  };

  const network = {
    socket: null,
    connected: false,
    room: null,
    localSlot: null,
    isHost: false,
    inputTimer: 0,
    lastInput: "",
    lastRemoteAction: null,
    pendingMatchConfig: null
  };

  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const normalizeOrZero = (x, y) => {
    const length = Math.hypot(x, y);
    return length > 0.001 ? { x: x / length, y: y / length } : { x: 0, y: 0 };
  };
  const normalize = (x, y) => {
    const result = normalizeOrZero(x, y);
    return result.x || result.y ? result : { x: 1, y: 0 };
  };

  function roundedRect(context, x, y, w, h, r) {
    context.beginPath();
    context.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.min(r, Math.max(0, w) / 2, Math.max(0, h) / 2));
  }

  function insideRect(point, rect, padding = 0) {
    return point.x >= rect.x - padding && point.x <= rect.x + rect.w + padding && point.y >= rect.y - padding && point.y <= rect.y + rect.h + padding;
  }

  function currentMap() { return MAPS[state.currentMapId] || MAPS[0]; }
  function currentLevel() { return LEVELS[state.currentStage] || LEVELS[0]; }
  function getPlayer(id) { return state.players.find(player => player.id === id) || null; }
  function alivePlayers() { return state.players.filter(player => !player.isEliminated && (!state.isTiebreaker || state.tiebreakerIds.includes(player.id))); }
  function characterSkills(player) { return SKILLS[player.characterId] || SKILLS.goblet; }
  function getSkill(player, slotIndex) { return characterSkills(player)[slotIndex] || null; }
  function setScreen(element, visible) { element.classList.toggle("screen--visible", visible); }
  function setGameplayGuides(visible) {
    gameKeyGuide.hidden = !visible;
    gameStageGuide.hidden = !visible;
    document.querySelector(".corner-help").hidden = !visible;
    if (visible) renderGameGuides();
  }

  function loadAsset(path, priority = "auto") {
    if (!path || loadedAssets.has(path)) return;
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = priority;
      image.src = path;
      loadedAssets.set(path, image);
  }

  function preloadAssets() {
    loadAsset(ASSET_PATHS.ui.home, "high");
    startScreen.style.backgroundImage = `url("${ASSET_PATHS.ui.home}")`;

    const preloadGameArt = () => {
      const paths = [...Object.values(ASSET_PATHS.maps), ...Object.values(ASSET_PATHS.characters).flatMap(roster => Object.values(roster))];
      paths.forEach(path => loadAsset(path, "low"));
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(preloadGameArt, { timeout: 2500 });
    else window.setTimeout(preloadGameArt, 800);
  }

  function getAsset(path) {
    const image = path ? loadedAssets.get(path) : null;
    return image?.complete && image.naturalWidth > 0 ? image : null;
  }

  function getCharacterAssetPath(characterId, mapId = currentMap().id) {
    return ASSET_PATHS.characters[mapId]?.[characterId] || null;
  }

  function getCharacterDisplayName(character, mapId = currentMap().id) {
    return character.names?.[mapId] || character.name;
  }

  function initAudio() {
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) audioContext = new AudioCtor();
    }
    if (audioContext?.state === "suspended") audioContext.resume();
  }

  function tone(frequency, duration = 0.08, type = "sine", volume = 0.035, delay = 0) {
    if (!audioContext) return;
    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function sound(name) {
    if (name === "coin") { tone(700, 0.06, "square"); tone(980, 0.07, "square", 0.02, 0.04); }
    else if (name === "throw") { tone(180, 0.12, "sawtooth"); tone(320, 0.08, "triangle", 0.025, 0.03); }
    else if (name === "hit") { tone(90, 0.18, "square", 0.055); tone(160, 0.12, "sawtooth", 0.035); }
    else if (name === "jump") { tone(320, 0.1); tone(600, 0.08, "triangle", 0.02, 0.05); }
    else if (name === "select") { tone(620, 0.06, "square", 0.025); tone(820, 0.07, "square", 0.02, 0.04); }
    else if (name === "evolve") { [420, 620, 860].forEach((frequency, index) => tone(frequency, 0.16, "triangle", 0.03, index * 0.07)); }
    else if (name === "warning") { tone(210, 0.12, "square", 0.04); }
    else if (name === "win") { [392, 523, 659, 784].forEach((frequency, index) => tone(frequency, 0.24, "triangle", 0.04, index * 0.12)); }
  }

  function showToast(text, color = "#ffffff", duration = 1.4) {
    toastEl.textContent = text;
    toastEl.style.background = color;
    toastEl.classList.add("toast--visible");
    toastTimer = duration;
  }

  function addFloater(x, y, text, color = "white", size = 20) {
    state.floaters.push({ x, y, text, color, size, life: 1, maxLife: 1 });
  }

  function burst(x, y, color, amount = 14, speed = 130, size = null) {
    for (let i = 0; i < amount; i++) {
      const angle = rand(0, TAU);
      const velocity = rand(speed * 0.35, speed);
      const life = rand(0.25, 0.75);
      state.particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity,
        color, size: size || rand(3, 8), life, maxLife: life, gravity: rand(20, 90) });
    }
  }

  preloadAssets();

  function setupMap() {
    const map = currentMap();
    state.platforms = [];
    state.slowZones = [];
    state.hidingZones = [];
    state.pushables = [];
    if (map.id === "ballroom") {
      obstacles = [
        { type: "circle", x: 250, y: 260, r: 31, label: "柱" }, { type: "circle", x: 750, y: 260, r: 31, label: "柱" },
        { type: "circle", x: 250, y: 500, r: 31, label: "柱" }, { type: "circle", x: 750, y: 500, r: 31, label: "柱" },
        { type: "rect", x: 72, y: 285, w: 118, h: 132, radius: 12, label: "左宴会桌" },
        { type: "rect", x: 810, y: 285, w: 118, h: 132, radius: 12, label: "右宴会桌" },
        { type: "rect", x: 95, y: 485, w: 135, h: 92, radius: 12, label: "左餐桌" },
        { type: "rect", x: 770, y: 485, w: 135, h: 92, radius: 12, label: "右餐桌" }
      ];
      state.hidingZones = [{ x: 70, y: 345, w: 118, h: 105 }, { x: 812, y: 345, w: 118, h: 105 }];
    } else if (map.id === "garden") {
      obstacles = [
        { type: "rect", x: 230, y: 135, w: 28, h: 155, radius: 8, label: "树篱" },
        { type: "rect", x: 230, y: 420, w: 28, h: 165, radius: 8, label: "树篱" },
        { type: "rect", x: 742, y: 135, w: 28, h: 155, radius: 8, label: "树篱" },
        { type: "rect", x: 742, y: 420, w: 28, h: 165, radius: 8, label: "树篱" },
        { type: "rect", x: 80, y: 315, w: 205, h: 28, radius: 8, label: "树篱" },
        { type: "rect", x: 715, y: 315, w: 205, h: 28, radius: 8, label: "树篱" },
        { type: "circle", x: 500, y: 360, r: 50, label: "喷泉" }
      ];
      state.slowZones = [{ x: 420, y: 145, w: 160, h: 70 }, { x: 420, y: 510, w: 160, h: 70 }];
      state.hidingZones = [{ x: 315, y: 245, w: 70, h: 48 }, { x: 615, y: 425, w: 70, h: 48 }];
    } else {
      obstacles = [
        { type: "rect", x: 265, y: 170, w: 105, h: 34, radius: 8, label: "料理台" },
        { type: "rect", x: 630, y: 170, w: 105, h: 34, radius: 8, label: "料理台" },
        { type: "rect", x: 430, y: 285, w: 140, h: 40, radius: 9, label: "炉灶" },
        { type: "rect", x: 215, y: 425, w: 105, h: 34, radius: 8, label: "铁柜" },
        { type: "rect", x: 680, y: 425, w: 105, h: 34, radius: 8, label: "铁柜" },
        { type: "rect", x: 440, y: 535, w: 120, h: 34, radius: 8, label: "烤箱" }
      ];
      state.platforms = [
        { x: 190, y: 240, r: 105 }, { x: 500, y: 225, r: 105 }, { x: 810, y: 240, r: 105 },
        { x: 190, y: 430, r: 100 }, { x: 500, y: 405, r: 98 }, { x: 810, y: 430, r: 100 },
        { x: 500, y: 565, r: 130 }
      ];
      state.slowZones = [{ x: 55, y: 340, w: 125, h: 55 }, { x: 820, y: 340, w: 125, h: 55 }];
      state.hidingZones = [{ x: 445, y: 225, w: 110, h: 48 }];
      state.pushables = [
        { x: 325, y: 530, r: 25, vx: 0, vy: 0, label: "锅盖" },
        { x: 675, y: 530, r: 25, vx: 0, vy: 0, label: "锅盖" }
      ];
    }
  }

  function pointBlocked(point, padding = 0) {
    const outside = point.x < ARENA.x + padding || point.x > ARENA.x + ARENA.w - padding ||
      point.y < ARENA.y + padding || point.y > ARENA.y + ARENA.h - padding;
    if (outside) return true;
    if (obstacles.some(obstacle => obstacle.type === "circle"
      ? dist(point, obstacle) < obstacle.r + padding
      : insideRect(point, obstacle, padding))) return true;
    if (currentMap().id === "kitchen" && !state.platforms.some(platform => dist(point, platform) < platform.r - padding)) return true;
    return false;
  }

  function randomPoint(margin = 30, preferCenter = false) {
    const walkable = MAP_WALKABLE_POINTS[currentMap().id] || MAP_WALKABLE_POINTS.ballroom;
    const ordered = preferCenter ? [...walkable].sort((a, b) => dist(a, { x: W / 2, y: ARENA.y + ARENA.h / 2 }) - dist(b, { x: W / 2, y: ARENA.y + ARENA.h / 2 })) : walkable;
    for (let attempt = 0; attempt < 80; attempt++) {
      const anchor = ordered[Math.floor(Math.random() * Math.min(ordered.length, preferCenter ? 5 : ordered.length))];
      const jitter = currentMap().id === "garden" ? 24 : currentMap().id === "kitchen" ? 26 : 42;
      const point = { x: anchor.x + rand(-jitter, jitter), y: anchor.y + rand(-jitter, jitter) };
      if (!pointBlocked(point, margin)) return point;
    }
    return ordered.find(point => !pointBlocked(point, margin)) || { x: W / 2, y: ARENA.y + 70 };
  }

  function solveWorld(entity) {
    const radius = entity.radius;
    entity.x = clamp(entity.x, ARENA.x + radius, ARENA.x + ARENA.w - radius);
    entity.y = clamp(entity.y, ARENA.y + radius, ARENA.y + ARENA.h - radius);
    obstacles.forEach(obstacle => {
      if (obstacle.type === "circle") {
        const dx = entity.x - obstacle.x;
        const dy = entity.y - obstacle.y;
        const distance = Math.hypot(dx, dy) || 1;
        const minimum = obstacle.r + radius + 2;
        if (distance < minimum) {
          entity.x = obstacle.x + dx / distance * minimum;
          entity.y = obstacle.y + dy / distance * minimum;
        }
      } else {
        const nearestX = clamp(entity.x, obstacle.x, obstacle.x + obstacle.w);
        const nearestY = clamp(entity.y, obstacle.y, obstacle.y + obstacle.h);
        let dx = entity.x - nearestX;
        let dy = entity.y - nearestY;
        let distance = Math.hypot(dx, dy);
        if (distance < radius + 2) {
          if (distance < 0.001) {
            const left = Math.abs(entity.x - obstacle.x);
            const right = Math.abs(entity.x - obstacle.x - obstacle.w);
            const top = Math.abs(entity.y - obstacle.y);
            const bottom = Math.abs(entity.y - obstacle.y - obstacle.h);
            const minimum = Math.min(left, right, top, bottom);
            if (minimum === left) { dx = -1; dy = 0; }
            else if (minimum === right) { dx = 1; dy = 0; }
            else if (minimum === top) { dx = 0; dy = -1; }
            else { dx = 0; dy = 1; }
            distance = 1;
          }
          entity.x += dx / distance * (radius + 2 - distance);
          entity.y += dy / distance * (radius + 2 - distance);
        }
      }
    });
    if (currentMap().id === "kitchen" && !state.platforms.some(platform => dist(entity, platform) < platform.r - radius * 0.2)) {
      const platform = [...state.platforms].sort((a, b) => dist(entity, a) - dist(entity, b))[0];
      if (platform) {
        const direction = normalize(platform.x - entity.x, platform.y - entity.y);
        entity.x += direction.x * 2;
        entity.y += direction.y * 2;
      }
    }
  }

  function connectedGamepads() {
    return Array.from(navigator.getGamepads?.() || []).filter(Boolean);
  }

  function startGame() {
    initAudio();
    state.phase = "lobby";
    state.lobbyReady = [false, false, false, false];
    state.lobbyActivePlayer = 0;
    state.characterConfirmed = [false, false, false, false];
    setScreen(startScreen, false);
    setScreen(lobbyScreen, true);
    setScreen(selectionScreen, false);
    setScreen(briefingScreen, false);
    setScreen(stageIntroScreen, false);
    setScreen(skillShopScreen, false);
    setScreen(skillReminderScreen, false);
    setScreen(endScreen, false);
    setScreen(pauseScreen, false);
    setGameplayGuides(false);
    gameSessionButton.hidden = true;
    renderLobby();
    sound("select");
  }

  function lobbyParticipantCount() {
    if (state.lobbyMode === "network") return network.room?.players?.length || 0;
    return state.lobbyMode === "ai" ? 4 : humanCount;
  }

  function lobbyCharacterChoices() {
    const participantCount = lobbyParticipantCount();
    const choices = state.characterChoices.slice(0, Math.max(humanCount, participantCount));
    const occupied = new Set(choices.slice(0, humanCount));
    let next = 0;
    for (let index = humanCount; index < participantCount; index++) {
      while (occupied.has(next)) next++;
      choices[index] = next % CHARACTERS.length;
      occupied.add(choices[index]);
    }
    return choices;
  }

  function lobbyCanStart() {
    if (state.lobbyMode === "network") {
      const players = network.room?.players || [];
      return network.connected && network.isHost && players.length >= 2 && players.every(player => player.ready);
    }
    const ready = state.lobbyReady.slice(0, humanCount).every(Boolean);
    const hasPad = humanCount < 4 || connectedGamepads().length >= 1;
    const unique = new Set(state.characterChoices.slice(0, humanCount)).size === humanCount;
    return ready && hasPad && unique;
  }

  function renderLobby() {
    if (state.phase !== "lobby") return;
    document.querySelectorAll("[data-mode]").forEach(button => button.classList.toggle("lobby-choice--active", button.dataset.mode === state.lobbyMode));
    const countPicker = document.querySelector("#humanPicker");
    countPicker.hidden = state.lobbyMode !== "local";
    networkPanel.hidden = state.lobbyMode !== "network";
    if (state.lobbyMode === "network") { renderNetworkLobby(); return; }
    const participantCount = lobbyParticipantCount();
    const previewChoices = lobbyCharacterChoices();
    const map = MAPS[state.mapChoice];
    lobbyPlayerCount.textContent = `玩家 ${participantCount}/4`;
    activePlayerLabel.textContent = `正在为 P${state.lobbyActivePlayer + 1} 选择`;
    countPicker.querySelectorAll("[data-count]").forEach(button => button.classList.toggle("count-button--active", Number(button.dataset.count) === humanCount));

    lobbySeats.innerHTML = Array.from({ length: 4 }, (_, index) => {
      const occupied = index < participantCount;
      const human = index < humanCount;
      if (!occupied) return `<article class="lobby-seat lobby-seat--empty"><div class="lobby-seat-head"><span>P${index + 1}</span><span>空位</span></div><div class="lobby-seat-art"></div><b class="lobby-seat-name">等待玩家</b><button class="lobby-ready-button" disabled>未加入</button></article>`;
      const character = CHARACTERS[previewChoices[index]];
      const displayName = getCharacterDisplayName(character, map.id);
      const art = ASSET_PATHS.characters[map.id][character.id];
      const ready = human ? state.lobbyReady[index] : true;
      const active = human && state.lobbyActivePlayer === index;
      return `<article class="lobby-seat ${active ? "lobby-seat--active" : ""} ${ready ? "lobby-seat--ready" : ""}" data-seat="${index}" style="--seat-color:${character.color}"><div class="lobby-seat-head"><span>P${index + 1}</span><span>${human ? "本地玩家" : "AI 对手"}</span></div><div class="lobby-seat-art"><img src="${art}" alt="${displayName}"></div><b class="lobby-seat-name">${displayName}</b>${human ? `<button class="lobby-ready-button ${ready ? "lobby-ready-button--ready" : ""}" data-ready="${index}">${ready ? "✓ 已准备" : "点击准备"}</button>` : `<button class="lobby-ready-button lobby-ready-button--ready" disabled>✓ AI就绪</button>`}</article>`;
    }).join("");

    lobbyMaps.innerHTML = MAPS.map((item, index) => `<button class="lobby-map-card ${index === state.mapChoice ? "lobby-map-card--active" : ""}" data-lobby-map="${index}"><img src="${ASSET_PATHS.maps[item.id]}" alt="${item.name}"><span>${item.name}</span></button>`).join("");

    const activeChoice = state.characterChoices[state.lobbyActivePlayer];
    lobbyCharacters.innerHTML = CHARACTERS.map((character, index) => {
      const owner = state.characterChoices.slice(0, humanCount).findIndex(choice => choice === index);
      const occupiedByOther = owner >= 0 && owner !== state.lobbyActivePlayer;
      const displayName = getCharacterDisplayName(character, map.id);
      return `<button class="lobby-character-card ${activeChoice === index ? "lobby-character-card--selected" : ""} ${occupiedByOther ? "lobby-character-card--occupied" : ""}" data-lobby-character="${index}" style="--character-color:${character.color}" ${occupiedByOther ? "disabled" : ""}><img src="${ASSET_PATHS.characters[map.id][character.id]}" alt="${displayName}"><b>${displayName}</b><small>${occupiedByOther ? `P${owner + 1} 已占用` : activeChoice === index ? "当前选择" : "点击选择"}</small></button>`;
    }).join("");

    const pending = state.lobbyReady.slice(0, humanCount).filter(Boolean).length;
    const missing = humanCount - pending;
    const missingPad = humanCount === 4 && connectedGamepads().length < 1;
    if (missingPad) {
      lobbyStatusTitle.textContent = "4P 需要连接 1 个手柄";
      lobbyStatusText.textContent = "P1–P3 使用键盘，P4 使用手柄";
    } else if (missing > 0) {
      lobbyStatusTitle.textContent = `还差 ${missing} 名玩家准备`;
      lobbyStatusText.textContent = "先点左侧席位，再选择角色并点击准备";
    } else {
      lobbyStatusTitle.textContent = "全员准备完毕！";
      lobbyStatusText.textContent = `${map.name} · ${state.lobbyMode === "ai" ? "1P + 3AI" : `${humanCount}人本地混战`}`;
    }
    lobbyStartButton.disabled = !lobbyCanStart();
    lobbyStartButton.textContent = lobbyCanStart() ? "开始游戏 ▶" : "等待准备";
  }

  function renderNetworkLobby() {
    const room = network.room;
    const joined = Boolean(room);
    const players = room?.players || [];
    const mapChoice = room?.mapChoice ?? state.mapChoice;
    state.mapChoice = mapChoice;
    lobbyPlayerCount.textContent = `联机 ${players.length}/4`;
    activePlayerLabel.textContent = joined ? `你是 P${(network.localSlot ?? 0) + 1}${network.isHost ? " · 房主" : ""}` : "等待创建或加入房间";
    networkPanel.classList.toggle("network-panel--connected", joined);
    networkRoomCode.value = room?.code || networkRoomCode.value;
    networkStatus.textContent = joined
      ? `已连接房间 ${room.code} · ${network.isHost ? "你是房主，可选择地图并开始" : "等待房主开始"}`
      : network.connected
        ? "服务器已连接，可以创建或加入房间。"
        : (location.protocol === "file:" ? "请运行“启动联机服务器.bat”，再用浏览器打开服务器显示的地址。" : "点击创建或加入时会自动连接服务器。");

    lobbySeats.innerHTML = Array.from({ length: 4 }, (_, slot) => {
      const member = players.find(player => player.slot === slot);
      if (!member) return `<article class="lobby-seat lobby-seat--empty"><div class="lobby-seat-head"><span>P${slot + 1}</span><span>空位</span></div><div class="lobby-seat-art"></div><b class="lobby-seat-name">等待电脑加入</b><button class="lobby-ready-button" disabled>未连接</button></article>`;
      const character = CHARACTERS[member.character];
      const displayName = getCharacterDisplayName(character, MAPS[mapChoice].id);
      const local = slot === network.localSlot;
      return `<article class="lobby-seat ${local ? "lobby-seat--active" : ""} ${member.ready ? "lobby-seat--ready" : ""}" style="--seat-color:${character.color}"><div class="lobby-seat-head"><span>P${slot + 1}</span><span>${local ? "本机" : member.isHost ? "房主" : "远端玩家"}</span></div><div class="lobby-seat-art"><img src="${ASSET_PATHS.characters[MAPS[mapChoice].id][character.id]}" alt="${displayName}"></div><b class="lobby-seat-name">${member.name} · ${displayName}</b><button class="lobby-ready-button ${member.ready ? "lobby-ready-button--ready" : ""}" ${local ? `data-network-ready="${slot}"` : "disabled"}>${member.ready ? "✓ 已准备" : local ? "点击准备" : "等待准备"}</button></article>`;
    }).join("");

    lobbyMaps.innerHTML = MAPS.map((item, index) => `<button class="lobby-map-card ${index === mapChoice ? "lobby-map-card--active" : ""}" data-network-map="${index}" ${network.isHost ? "" : "disabled"}><img src="${ASSET_PATHS.maps[item.id]}" alt="${item.name}"><span>${item.name}</span></button>`).join("");
    const localMember = players.find(player => player.slot === network.localSlot);
    lobbyCharacters.innerHTML = CHARACTERS.map((character, index) => {
      const owner = players.find(player => player.character === index);
      const occupiedByOther = owner && owner.slot !== network.localSlot;
      const selected = localMember?.character === index;
      const displayName = getCharacterDisplayName(character, MAPS[mapChoice].id);
      return `<button class="lobby-character-card ${selected ? "lobby-character-card--selected" : ""} ${occupiedByOther ? "lobby-character-card--occupied" : ""}" data-network-character="${index}" style="--character-color:${character.color}" ${!joined || occupiedByOther ? "disabled" : ""}><img src="${ASSET_PATHS.characters[MAPS[mapChoice].id][character.id]}" alt="${displayName}"><b>${displayName}</b><small>${occupiedByOther ? `P${owner.slot + 1} 已占用` : selected ? "你的角色" : "点击选择"}</small></button>`;
    }).join("");

    if (!joined) {
      lobbyStatusTitle.textContent = "尚未加入联机房间";
      lobbyStatusText.textContent = network.connected ? "创建房间后，把地址和房间码告诉其他玩家" : "输入昵称后创建房间，或输入四位房间码加入";
    } else if (players.length < 2) {
      lobbyStatusTitle.textContent = "等待至少1台电脑加入";
      lobbyStatusText.textContent = `房间码 ${room.code}`;
    } else if (!players.every(player => player.ready)) {
      lobbyStatusTitle.textContent = `还有 ${players.filter(player => !player.ready).length} 名玩家未准备`;
      lobbyStatusText.textContent = "每台电脑都需要点击自己的准备按钮";
    } else if (!network.isHost) {
      lobbyStatusTitle.textContent = "全员准备，等待房主开始";
      lobbyStatusText.textContent = `${MAPS[mapChoice].name} · ${players.length}台电脑`;
    } else {
      lobbyStatusTitle.textContent = "联机玩家全部就绪！";
      lobbyStatusText.textContent = `${MAPS[mapChoice].name} · ${players.length}台电脑`;
    }
    lobbyStartButton.disabled = !lobbyCanStart();
    lobbyStartButton.textContent = network.isHost ? (lobbyCanStart() ? "开始联机游戏 ▶" : "等待联机准备") : "等待房主开始";
  }

  function launchFromLobby() {
    if (state.lobbyMode === "network") {
      if (!lobbyCanStart()) { showToast(network.isHost ? "至少2人并全部准备后才能开始" : "等待房主开始", "#ff887e", 2); return; }
      networkSend({ type: "room_action", action: "start" });
      return;
    }
    if (!lobbyCanStart()) {
      showToast(humanCount === 4 && connectedGamepads().length < 1 ? "请先连接P4手柄" : "请让所有真人玩家准备", "#ff776f", 2);
      return;
    }
    state.characterConfirmed = state.characterConfirmed.map((_, index) => index < humanCount);
    setScreen(lobbyScreen, false);
    prepareMatch();
  }

  function clearLocalNetworkRoom() {
    network.room = null;
    network.localSlot = null;
    network.isHost = false;
    network.pendingMatchConfig = null;
    network.lastInput = "";
    state.remoteInputs = {};
    state.networkWorldPhase = null;
  }

  function leaveCurrentNetworkRoom() {
    if (network.room) networkSend({ type: "leave_room" });
    clearLocalNetworkRoom();
  }

  function returnToMenu(options = {}) {
    if (options.leaveNetwork !== false && state.lobbyMode === "network") leaveCurrentNetworkRoom();
    state.phase = "menu";
    state.previousPhase = null;
    state.pauseReturnPhase = null;
    keys.clear();
    setScreen(startScreen, true);
    setScreen(lobbyScreen, false);
    setScreen(selectionScreen, false);
    setScreen(briefingScreen, false);
    setScreen(stageIntroScreen, false);
    setScreen(skillShopScreen, false);
    setScreen(skillReminderScreen, false);
    setScreen(endScreen, false);
    setScreen(pauseScreen, false);
    setGameplayGuides(false);
    gameSessionButton.hidden = true;
  }

  function enterLobbyAfterMatch(notice = "") {
    state.phase = "lobby";
    state.previousPhase = null;
    state.pauseReturnPhase = null;
    state.lobbyReady = [false, false, false, false];
    state.characterConfirmed = [false, false, false, false];
    state.remoteInputs = {};
    state.networkWorldPhase = null;
    network.pendingMatchConfig = null;
    network.lastInput = "";
    keys.clear();
    setScreen(startScreen, false);
    setScreen(lobbyScreen, true);
    setScreen(selectionScreen, false);
    setScreen(briefingScreen, false);
    setScreen(stageIntroScreen, false);
    setScreen(skillShopScreen, false);
    setScreen(skillReminderScreen, false);
    setScreen(endScreen, false);
    setScreen(pauseScreen, false);
    setGameplayGuides(false);
    gameSessionButton.hidden = true;
    renderLobby();
    if (notice) showToast(notice, "#ffd36a", 3);
  }

  function requestReturnToRoom() {
    if (state.lobbyMode === "network" && network.room) {
      pauseRoomButton.disabled = true;
      pauseRoomButton.textContent = "正在同步房间…";
      networkSend({ type: "return_to_room" });
      return;
    }
    enterLobbyAfterMatch("已返回准备大厅");
  }

  function networkSend(payload) {
    if (network.socket?.readyState === WebSocket.OPEN) network.socket.send(JSON.stringify(payload));
  }

  function connectNetwork() {
    if (network.socket?.readyState === WebSocket.OPEN) return Promise.resolve();
    if (location.protocol === "file:") {
      const message = "联机模式必须通过“启动联机服务器.bat”打开，不能直接双击HTML";
      networkStatus.textContent = message;
      showToast(message, "#ff8a79", 3);
      return Promise.reject(new Error(message));
    }
    return new Promise((resolve, reject) => {
      const scheme = location.protocol === "https:" ? "wss:" : "ws:";
      const socket = new WebSocket(`${scheme}//${location.host}/ws`);
      network.socket = socket;
      networkStatus.textContent = "正在连接局域网服务器…";
      socket.addEventListener("open", () => {
        network.connected = true;
        networkStatus.textContent = "服务器已连接，可以创建或加入房间。";
        renderLobby();
        resolve();
      }, { once: true });
      socket.addEventListener("message", event => {
        try { handleNetworkMessage(JSON.parse(event.data)); }
        catch (error) { console.error("联机消息解析失败", error); }
      });
      socket.addEventListener("close", () => {
        const interruptedMatch = state.lobbyMode === "network" && !["menu", "lobby", "ended"].includes(state.phase);
        network.connected = false;
        clearLocalNetworkRoom();
        networkStatus.textContent = "服务器连接已断开，请刷新页面重试。";
        if (state.phase === "lobby") renderLobby();
        else if (interruptedMatch) {
          returnToMenu({ leaveNetwork: false });
          showToast("联机服务器连接已断开，已安全退出本局", "#ff6f67", 3);
        } else showToast("联机服务器连接已断开", "#ff6f67", 3);
      });
      socket.addEventListener("error", () => {
        networkStatus.textContent = "连接失败：请确认联机服务器已经启动。";
        reject(new Error("WebSocket connection failed"));
      }, { once: true });
    });
  }

  async function createNetworkRoom() {
    try {
      await connectNetwork();
      networkSend({ type: "create_room", name: networkName.value.trim() || "玩家" });
    } catch {}
  }

  async function joinNetworkRoom() {
    const code = networkRoomCode.value.trim().toUpperCase();
    if (!code) { showToast("请先输入房间码", "#ffcb5e", 1.8); return; }
    try {
      await connectNetwork();
      networkSend({ type: "join_room", code, name: networkName.value.trim() || "玩家" });
    } catch {}
  }

  function handleNetworkMessage(message) {
    if (message.type === "room_joined") {
      network.connected = true;
      network.localSlot = message.slot;
      network.isHost = Boolean(message.isHost);
      network.room = message.room;
      networkRoomCode.value = message.room.code;
      state.lobbyActivePlayer = message.slot;
      sound("select");
      renderLobby();
      return;
    }
    if (message.type === "room_state") {
      network.room = message.room;
      const local = message.room.players.find(player => player.clientId === message.clientId || player.slot === network.localSlot);
      if (local) network.localSlot = local.slot;
      network.isHost = message.room.hostSlot === network.localSlot;
      if (state.phase === "lobby") renderLobby();
      return;
    }
    if (message.type === "match_returned_to_room") {
      network.room = message.room;
      const local = message.room.players.find(player => player.clientId === message.clientId);
      if (local) network.localSlot = local.slot;
      network.isHost = message.room.hostSlot === network.localSlot;
      networkRoomCode.value = message.room.code;
      enterLobbyAfterMatch(message.notice || "本局已结束，所有玩家已返回房间");
      return;
    }
    if (message.type === "match_start") {
      initializeNetworkMatch(message.config);
      return;
    }
    if (message.type === "remote_input" && network.isHost) {
      state.remoteInputs[message.slot] = message.input || { x: 0, y: 0 };
      return;
    }
    if (message.type === "remote_action" && network.isHost) {
      network.lastRemoteAction = { slot: message.slot, action: message.action, value: message.value };
      handleRemoteNetworkAction(message.slot, message.action, message.value);
      return;
    }
    if (message.type === "world_state" && !network.isHost) {
      applyNetworkSnapshot(message.snapshot);
      return;
    }
    if (message.type === "host_event" && !network.isHost) {
      if (message.event === "begin_match") confirmBriefing(true);
      else if (message.event === "stage_intro") {
        if (!(state.phase === "stage_intro" && state.currentStage === message.stage)) startRound(message.stage, { tiebreaker: message.tiebreaker, tiebreakerIds: message.tiebreakerIds, networkRemote: true });
      } else if (message.event === "stage_go") beginStageFromIntro(true);
      return;
    }
    if (message.type === "error") {
      networkStatus.textContent = message.message;
      showToast(message.message, "#ff8377", 2.5);
    }
  }

  function initializeNetworkMatch(config) {
    state.lobbyMode = "network";
    network.pendingMatchConfig = config;
    state.mapChoice = config.mapChoice;
    state.currentMapId = config.mapChoice;
    state.characterChoices = [0, 1, 2, 3];
    config.players.forEach(member => { state.characterChoices[member.slot] = member.character; });
    setupMap();
    state.players = config.players.sort((a, b) => a.slot - b.slot).map(member => {
      const player = makePlayer(member.slot, true);
      player.name = member.name;
      player.isHuman = true;
      player.isLocal = member.slot === network.localSlot;
      player.controls = player.isLocal ? CONTROLS[0] : { type: "remote", label: "远端电脑" };
      return player;
    });
    humanCount = state.players.length;
    state.currentStage = 0;
    state.isTiebreaker = false;
    state.tiebreakerIds = null;
    state.matchWinnerId = null;
    state.remoteInputs = {};
    setScreen(lobbyScreen, false);
    showBriefing();
  }

  function handleRemoteNetworkAction(slot, action, value) {
    const player = getPlayer(slot);
    if (!player || player.isEliminated) return;
    if (action === "begin_throw") beginCharge(player);
    else if (action === "throw") throwBomb(player);
    else if (action === "jump") attemptJump(player);
    else if (action === "dash") activateDash(player);
    else if (action === "skill") useSkill(player, clamp(Number(value) || 0, 0, 2));
    else if (action === "purchase") purchaseOrUpgradeSkill(player, clamp(Number(value) || 0, 0, 2));
  }

  function networkPlayerSnapshot(player) {
    const fields = ["id", "name", "baseName", "characterId", "icon", "color", "dark", "light", "x", "y", "vx", "vy", "knockX", "knockY", "radius", "facing", "hp", "maxHp", "spendableGold", "earnedGold", "currentForm", "moveSpeedModifier", "damageReduction", "crowns", "isEliminated", "heldBomb", "charging", "charge", "throwCooldown", "isJumping", "jumpTimer", "jumpYOffset", "jumpCooldown", "dashTimer", "dashCooldown", "slowTimer", "slowAmount", "freezeTimer", "stunned", "invisibleTimer", "revealedTimer", "vulnerableTimer", "dodgeReady", "skillSlots", "emote", "emoteTimer", "squash", "lastMove", "damageTaken", "eliminations", "throws", "hits", "skillReminderDismissed", "skillReminderPrompted"];
    return Object.fromEntries(fields.map(field => [field, player[field]]));
  }

  function makeNetworkSnapshot() {
    const pausedFrom = state.pauseReturnPhase;
    const overlayBase = ["skill_shop", "skill_reminder"].includes(pausedFrom) ? state.previousPhase : pausedFrom;
    const worldPhase = state.phase === "paused"
      ? overlayBase || state.networkWorldPhase || "playing"
      : ["skill_shop", "skill_reminder"].includes(state.phase) ? state.previousPhase || "playing" : state.phase;
    return {
      phase: worldPhase, phaseTimer: state.phaseTimer, currentStage: state.currentStage, roundTimer: state.roundTimer, roundElapsed: state.roundElapsed,
      roundWinnerId: state.roundWinnerId, isTiebreaker: state.isTiebreaker, tiebreakerIds: state.tiebreakerIds, isSuddenDeath: state.isSuddenDeath,
      suddenZone: state.suddenZone, gravityMode: state.gravityMode, gravityFlipped: state.gravityFlipped, mechanicNotice: state.mechanicNotice,
      mechanicNoticeColor: state.mechanicNoticeColor, mechanicNoticeTimer: state.mechanicNoticeTimer, screenShake: state.screenShake, flash: state.flash,
      matchWinnerId: state.matchWinnerId, players: state.players.map(networkPlayerSnapshot), bombs: state.bombs, coins: state.coins,
      projectiles: state.projectiles, zones: state.zones, echoes: state.echoes, bombWarnings: state.bombWarnings, lavaCells: state.lavaCells, pushables: state.pushables
    };
  }

  function broadcastNetworkState(dt) {
    if (state.lobbyMode !== "network" || !network.isHost || !network.connected || !network.room?.started) return;
    state.networkSnapshotTimer -= dt;
    if (state.networkSnapshotTimer > 0) return;
    state.networkSnapshotTimer = 0.05;
    networkSend({ type: "host_state", snapshot: makeNetworkSnapshot() });
  }

  function applyNetworkSnapshot(snapshot) {
    if (!snapshot || state.lobbyMode !== "network" || state.phase === "lobby") return;
    const previousLocalPhase = state.phase;
    const overlayOpen = ["skill_shop", "skill_reminder", "paused"].includes(state.phase);
    state.networkWorldPhase = snapshot.phase;
    if (!overlayOpen && !["briefing", "stage_intro"].includes(state.phase)) state.phase = snapshot.phase;
    const scalarFields = ["phaseTimer", "currentStage", "roundTimer", "roundElapsed", "roundWinnerId", "isTiebreaker", "tiebreakerIds", "isSuddenDeath", "suddenZone", "gravityMode", "gravityFlipped", "mechanicNotice", "mechanicNoticeColor", "mechanicNoticeTimer", "screenShake", "flash", "matchWinnerId"];
    scalarFields.forEach(field => { state[field] = snapshot[field]; });
    for (const incoming of snapshot.players || []) {
      let player = getPlayer(incoming.id);
      if (!player) continue;
      const controls = player.controls;
      const hitProtection = player.hitProtection;
      const localReminder = player.id === network.localSlot ? { dismissed: player.skillReminderDismissed, prompted: player.skillReminderPrompted } : null;
      Object.assign(player, incoming);
      player.controls = controls;
      player.hitProtection = hitProtection;
      player.isHuman = true;
      player.isLocal = player.id === network.localSlot;
      if (localReminder) {
        player.skillReminderDismissed = localReminder.dismissed;
        player.skillReminderPrompted = localReminder.prompted;
      }
    }
    ["bombs", "coins", "projectiles", "zones", "echoes", "bombWarnings", "lavaCells", "pushables"].forEach(field => { state[field] = snapshot[field] || []; });
    if (["countdown", "playing", "sudden_death", "round_result"].includes(snapshot.phase)) setGameplayGuides(true);
    if (snapshot.phase === "ended" && previousLocalPhase !== "ended") {
      setScreen(skillShopScreen, false);
      setScreen(skillReminderScreen, false);
      finishMatch(snapshot.matchWinnerId);
    }
    if (!overlayOpen) checkSkillPurchaseReminder();
  }

  function sendNetworkInput(dt) {
    if (state.lobbyMode !== "network" || network.isHost || !network.connected || !network.room?.started) return;
    network.inputTimer -= dt;
    if (network.inputTimer > 0) return;
    network.inputTimer = 0.05;
    const active = ["playing", "sudden_death"].includes(state.networkWorldPhase || state.phase) && !["skill_shop", "skill_reminder", "paused"].includes(state.phase);
    const input = active ? normalizeOrZero((keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0), (keys.has("KeyS") ? 1 : 0) - (keys.has("KeyW") ? 1 : 0)) : { x: 0, y: 0 };
    const serialized = `${input.x.toFixed(2)},${input.y.toFixed(2)}`;
    if (serialized !== network.lastInput || active) {
      network.lastInput = serialized;
      networkSend({ type: "input", input });
    }
  }

  function setCharacterChoice(playerIndex, nextChoice) {
    const oldChoice = state.characterChoices[playerIndex];
    const occupiedBy = state.characterChoices.findIndex((choice, index) => index !== playerIndex && index < humanCount && choice === nextChoice);
    if (occupiedBy >= 0) {
      if (state.characterConfirmed[occupiedBy]) return false;
      state.characterChoices[occupiedBy] = oldChoice;
    }
    state.characterChoices[playerIndex] = nextChoice;
    return true;
  }

  function currentCharacterPlayerIndex() {
    const next = state.characterConfirmed.slice(0, humanCount).findIndex(confirmed => !confirmed);
    return next >= 0 ? next : Math.max(0, humanCount - 1);
  }

  function confirmCharacterPlayer(playerIndex = currentCharacterPlayerIndex()) {
    if (state.phase !== "character_select" || playerIndex < 0 || playerIndex >= humanCount || state.characterConfirmed[playerIndex]) return false;
    state.characterConfirmed[playerIndex] = true;
    sound("select");
    if (state.characterConfirmed.slice(0, humanCount).every(Boolean)) prepareMatch();
    else renderSelection();
    return true;
  }

  function renderSelection() {
    selectionContent.className = "selection-content";
    if (state.phase === "map_select") {
      selectionBadge.textContent = "手动确认";
      selectionStep.textContent = "第一步 · 地图";
      selectionTitle.textContent = "选择五关作案地图";
      selectionSubtitle.textContent = "整场比赛固定使用一张地图；大厅不展示技能";
      selectionContent.classList.add("selection-content--maps");
      selectionContent.innerHTML = MAPS.map((map, index) => `<div class="choice-card map-card ${state.mapChoice === index ? "choice-card--active" : ""}" data-map="${index}"><img class="map-preview" src="${ASSET_PATHS.maps[map.id]}" alt="${map.name}"><b>${index + 1}. ${map.name}</b><p>${map.desc}</p><small>${map.outfit}</small></div>`).join("");
      selectionHint.innerHTML = `<button type="button" class="selection-confirm-button" data-confirm-map>确认地图 · 选择角色</button><span class="selection-key-help"><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>选择　<kbd>空格</kbd>确认</span>`;
      return;
    }
    if (state.phase === "character_select") {
      selectionBadge.textContent = "角色不可重复";
      selectionStep.textContent = "第二步 · 角色";
      const currentPlayer = currentCharacterPlayerIndex();
      selectionTitle.textContent = "认领你的卡通英雄";
      selectionSubtitle.textContent = `现在请 ${currentPlayer + 1}P 选择并确认；确认后先阅读技能与关卡说明`;
      selectionContent.classList.add("selection-content--characters");
      selectionContent.innerHTML = CHARACTERS.map((character, index) => {
        const owner = state.characterChoices.findIndex((choice, playerIndex) => choice === index && playerIndex < humanCount);
        const spritePath = ASSET_PATHS.characters[MAPS[state.mapChoice].id]?.[character.id];
        const displayName = getCharacterDisplayName(character, MAPS[state.mapChoice].id);
        return `<div class="choice-card character-card ${owner >= 0 ? "choice-card--active" : ""}" data-character="${index}" style="border-color:${owner >= 0 ? character.color : ""}"><div class="character-art"><img src="${spritePath}" alt="${displayName}"><span class="character-icon" style="color:${character.color}">${character.icon}</span></div><b>${displayName}</b><p>${character.name}系列 · ${MAPS[state.mapChoice].outfit}</p><div class="character-locks">${owner >= 0 ? `${owner + 1}P${state.characterConfirmed[owner] ? " ✓" : " · 正在选择"}` : "点击选择"}</div></div>`;
      }).join("");
      selectionHint.innerHTML = `<button type="button" class="selection-confirm-button" data-confirm-character>确认 ${currentPlayer + 1}P · ${currentPlayer + 1 < humanCount ? "下一位" : "开始比赛"}</button><span class="selection-key-help">P1空格 · P2 Enter · 手柄A确认</span>`;
      return;
    }
  }

  function makePlayer(index, isHuman) {
    const character = CHARACTERS[state.characterChoices[index]];
    const spawn = MAP_SPAWNS[currentMap().id][index];
    return {
      id: index,
      name: getCharacterDisplayName(character),
      baseName: character.name,
      characterId: character.id,
      icon: character.icon,
      color: character.color,
      dark: character.dark,
      light: character.light,
      isHuman,
      controls: CONTROLS[index],
      x: spawn.x, y: spawn.y, vx: 0, vy: 0, knockX: 0, knockY: 0,
      radius: CONFIG.PLAYER_RADIUS,
      facing: normalize(W / 2 - spawn.x, H / 2 - spawn.y),
      hp: CONFIG.MAX_HP, maxHp: CONFIG.MAX_HP,
      spendableGold: 0, earnedGold: 0, currentForm: 1, moveSpeedModifier: 1, damageReduction: 0,
      crowns: 0, isEliminated: false,
      heldBomb: null, charging: false, charge: 0, throwCooldown: 0,
      isJumping: false, jumpTimer: 0, jumpYOffset: 0, jumpCooldown: 0,
      dashTimer: 0, dashCooldown: 0,
      slowTimer: 0, slowAmount: 0, freezeTimer: 0, freezeImmunity: 0, stunned: 0,
      invisibleTimer: 0, revealedTimer: 0, vulnerableTimer: 0, vulnerableAmount: 0, dodgeReady: false,
      hitProtection: new Map(), goldDropCooldown: 0, envTick: 0, hazardCooldown: 0,
      skillSlots: [{ level: 0, cooldown: 0 }, { level: 0, cooldown: 0 }, { level: 0, cooldown: 0 }],
      skillReminderDismissed: false, skillReminderPrompted: false,
      aiTimer: rand(0.12, 0.4), aiWanderTimer: 0, aiWander: { x: 1, y: 0 }, aiDifficulty: 2,
      padPrev: [], gamepadThrowHeld: false,
      emote: "", emoteTimer: 0, squash: 0, lastMove: { x: 0, y: 0 }, echoMoveTimer: 0,
      damageTaken: 0, eliminations: 0, throws: 0, hits: 0
    };
  }

  function prepareMatch() {
    state.currentMapId = state.mapChoice;
    setupMap();
    const participantCount = humanCount === 1 ? 4 : humanCount;
    const occupied = new Set(state.characterChoices.slice(0, humanCount));
    let nextCharacter = 0;
    for (let index = humanCount; index < participantCount; index++) {
      while (occupied.has(nextCharacter)) nextCharacter++;
      state.characterChoices[index] = nextCharacter % CHARACTERS.length;
      occupied.add(state.characterChoices[index]);
    }
    state.players = Array.from({ length: participantCount }, (_, index) => makePlayer(index, index < humanCount));
    state.currentStage = 0;
    state.isTiebreaker = false;
    state.tiebreakerIds = null;
    state.matchWinnerId = null;
    showBriefing();
  }

  function readableKey(code) {
    const labels = {
      Space: "空格", Enter: "Enter", Numpad0: "Num0", Numpad1: "Num1", Numpad4: "Num4", Numpad5: "Num5", Numpad6: "Num6",
      ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Digit3: "3"
    };
    return labels[code] || String(code || "").replace(/^Key/, "");
  }

  function playerSkillKeys(player) {
    if (state.lobbyMode === "network" && player.id !== network.localSlot) return ["远端", "远端", "远端"];
    const controls = state.lobbyMode === "network" ? CONTROLS[0] : player.controls;
    if (controls?.type === "gamepad") return ["X", "Y", "B"];
    return controls?.skills?.map(readableKey) || ["—", "—", "—"];
  }

  function showBriefing() {
    state.phase = "briefing";
    state.briefingPlayerId = state.lobbyMode === "network" ? network.localSlot ?? 0 : state.players.find(player => player.isHuman)?.id ?? 0;
    setScreen(lobbyScreen, false);
    setScreen(briefingScreen, true);
    setScreen(stageIntroScreen, false);
    setScreen(skillShopScreen, false);
    setScreen(skillReminderScreen, false);
    setGameplayGuides(false);
    gameSessionButton.hidden = false;
    renderBriefing();
  }

  function renderBriefing() {
    const candidates = state.players.filter(player => player.isHuman);
    const player = candidates.find(item => item.id === state.briefingPlayerId) || candidates[0] || state.players[0];
    if (!player) return;
    state.briefingPlayerId = player.id;
    briefingPlayerTabs.innerHTML = candidates.map(item => `<button class="skill-player-tab ${item.id === player.id ? "skill-player-tab--active" : ""}" data-briefing-player="${item.id}" style="--tab-color:${item.color}">${item.id + 1}P ${item.name}${state.lobbyMode === "network" && item.id !== network.localSlot ? " · 远端" : ""}</button>`).join("");
    const keysForSkills = playerSkillKeys(player);
    briefingSkillContent.innerHTML = characterSkills(player).map((skill, index) => `<article class="briefing-skill-card"><header><span>${skill.icon}</span><h3>${skill.name}</h3></header><span class="skill-key">按 ${keysForSkills[index]}</span><p>${skill.desc[0]}<br>升级后：${skill.desc[2]}</p><small>${skill.tier}技能 · ${skill.cost}金币 · 冷却${skill.cooldown}秒</small></article>`).join("");
    briefingLevelContent.innerHTML = LEVELS.map((level, index) => `<article class="briefing-level-card"><span>${level.icon}</span><div><b>第${index + 1}关 · ${level.name}</b><small>${LEVEL_GUIDES[index].goal}<br>${LEVEL_GUIDES[index].mechanics}</small></div><em>${level.duration}秒</em></article>`).join("");
    const waitingForHost = state.lobbyMode === "network" && !network.isHost;
    briefingStartButton.disabled = waitingForHost;
    briefingStartButton.textContent = waitingForHost ? "等待房主开始" : "我已了解 · 进入第1关";
  }

  function confirmBriefing(remote = false) {
    if (state.lobbyMode === "network" && !network.isHost && !remote) return;
    if (state.lobbyMode === "network" && network.isHost && !remote) networkSend({ type: "host_event", event: "begin_match" });
    setScreen(briefingScreen, false);
    startRound(0, { networkRemote: remote });
  }

  function clearTransientEntities() {
    state.bombs = [];
    state.coins = [];
    state.projectiles = [];
    state.zones = [];
    state.echoes = [];
    state.bombWarnings = [];
    state.particles = [];
    state.floaters = [];
    state.suddenZone = null;
    state.lavaCells = [];
    state.screenShake = 0;
    state.flash = 0;
    state.skillHitCounts = new Map();
  }

  function resetPlayerForRound(player, index, active) {
    const spawn = MAP_SPAWNS[currentMap().id][index % MAP_SPAWNS[currentMap().id].length];
    player.x = spawn.x;
    player.y = spawn.y;
    player.vx = 0; player.vy = 0; player.knockX = 0; player.knockY = 0;
    player.radius = CONFIG.PLAYER_RADIUS;
    player.hp = CONFIG.MAX_HP;
    player.isEliminated = !active;
    player.spendableGold = 0;
    player.earnedGold = 0;
    player.currentForm = 1;
    player.moveSpeedModifier = 1;
    player.damageReduction = 0;
    player.heldBomb = null;
    player.charging = false;
    player.charge = 0;
    player.throwCooldown = 0;
    player.isJumping = false;
    player.jumpTimer = 0;
    player.jumpYOffset = 0;
    player.jumpCooldown = 0;
    player.dashTimer = 0;
    player.dashCooldown = 0;
    player.slowTimer = 0;
    player.slowAmount = 0;
    player.freezeTimer = 0;
    player.freezeImmunity = 0;
    player.stunned = 0;
    player.invisibleTimer = 0;
    player.revealedTimer = 0;
    player.vulnerableTimer = 0;
    player.vulnerableAmount = 0;
    player.dodgeReady = false;
    player.hitProtection.clear();
    player.goldDropCooldown = 0;
    player.skillSlots = [{ level: 0, cooldown: 0 }, { level: 0, cooldown: 0 }, { level: 0, cooldown: 0 }];
    player.skillReminderDismissed = false;
    player.skillReminderPrompted = false;
    player.echoMoveTimer = 0;
    player.emote = "";
    player.emoteTimer = 0;
  }

  function startRound(stageIndex, options = {}) {
    state.currentStage = clamp(stageIndex, 0, LEVELS.length - 1);
    state.isTiebreaker = Boolean(options.tiebreaker);
    state.tiebreakerIds = options.tiebreakerIds || state.tiebreakerIds;
    clearTransientEntities();
    const contestantIds = state.isTiebreaker ? state.tiebreakerIds : state.players.map(player => player.id);
    state.players.forEach((player, index) => resetPlayerForRound(player, index, contestantIds.includes(player.id)));
    state.roundTimer = state.isTiebreaker ? 30 : currentLevel().duration;
    state.roundElapsed = 0;
    state.roundWinnerId = null;
    state.isSuddenDeath = false;
    state.phaseTimer = 0;
    state.bombSpawnTimer = 0.6;
    state.coinSpawnTimer = 0.2;
    const activeCount = contestantIds.length;
    state.coinCap = state.isTiebreaker ? 0 : state.currentStage === 0 ? currentLevel().coinCap : currentLevel().coinCap * activeCount;
    state.coinRate = currentLevel().coinRate;
    state.coinBatch = state.currentStage === 0 ? currentLevel().coinBatch : currentLevel().coinBatch * activeCount;
    state.lavaRefreshTimer = 0.4;
    state.echoPulseTimer = 0.8;
    state.bombRainTimer = 0.7;
    state.gravityMode = "normal";
    state.gravityFlipped = false;
    state.mechanicNotice = "";
    state.mechanicNoticeTimer = 0;
    state.phase = "stage_intro";
    state.phaseTimer = 0;
    setScreen(selectionScreen, false);
    setScreen(endScreen, false);
    setScreen(pauseScreen, false);
    setScreen(skillShopScreen, false);
    setScreen(skillReminderScreen, false);
    keys.clear();
    showStageIntro(options);
  }

  function showStageIntro(options = {}) {
    const level = currentLevel();
    const guide = LEVEL_GUIDES[state.currentStage];
    stageIntroNumber.textContent = state.isTiebreaker ? "最终加赛" : `第 ${state.currentStage + 1} 关`;
    stageIntroIcon.textContent = level.icon;
    stageIntroTitle.textContent = level.name;
    stageIntroDescription.textContent = guide.goal;
    stageIntroStats.innerHTML = `<span>时长 ${state.isTiebreaker ? 30 : level.duration}秒</span><span>最后存活者拿皇冠</span><span>金币与技能本关重置</span>`;
    stageIntroTips.innerHTML = `<b>本关机制：</b>${guide.mechanics}<br><b>生存提示：</b>${guide.tip}`;
    const waitingForHost = state.lobbyMode === "network" && !network.isHost;
    stageIntroStartButton.disabled = waitingForHost;
    stageIntroStartButton.textContent = waitingForHost ? "等待房主开始本关" : "开始本关 ▶";
    setScreen(stageIntroScreen, true);
    setGameplayGuides(false);
    if (state.lobbyMode === "network" && network.isHost && !options.networkRemote) {
      networkSend({ type: "host_event", event: "stage_intro", stage: state.currentStage, tiebreaker: state.isTiebreaker, tiebreakerIds: state.tiebreakerIds });
    }
  }

  function beginStageFromIntro(remote = false) {
    if (state.phase !== "stage_intro") return;
    if (state.lobbyMode === "network" && !network.isHost && !remote) return;
    if (state.lobbyMode === "network" && network.isHost && !remote) networkSend({ type: "host_event", event: "stage_go", stage: state.currentStage });
    state.phase = "countdown";
    state.phaseTimer = CONFIG.COUNTDOWN_TIME;
    setScreen(stageIntroScreen, false);
    setGameplayGuides(true);
    keys.clear();
    showToast(`${state.isTiebreaker ? "最终加赛" : `第${state.currentStage + 1}关`} · ${currentLevel().name}`, "#ffe166", 2);
  }

  function openSkillShop(playerId = null) {
    if (!["playing", "sudden_death"].includes(state.phase)) return false;
    const humans = state.players.filter(player => player.isHuman && !player.isEliminated && (state.lobbyMode !== "network" || player.id === network.localSlot));
    if (!humans.length) return false;
    const requested = humans.find(player => player.id === playerId);
    state.skillShopPlayerId = (requested || humans.find(player => player.id === state.skillShopPlayerId) || humans[0]).id;
    state.previousPhase = state.phase;
    state.phase = "skill_shop";
    keys.clear();
    setScreen(skillShopScreen, true);
    renderSkillShop();
    sound("select");
    return true;
  }

  function closeSkillShop() {
    if (state.phase !== "skill_shop") return false;
    const fallback = state.lobbyMode === "network" && !network.isHost ? state.networkWorldPhase : "playing";
    state.phase = ["playing", "sudden_death"].includes(state.previousPhase) ? state.previousPhase : fallback || "playing";
    setScreen(skillShopScreen, false);
    keys.clear();
    sound("select");
    return true;
  }

  function renderSkillShop() {
    const humans = state.players.filter(player => player.isHuman && !player.isEliminated && (state.lobbyMode !== "network" || player.id === network.localSlot));
    let player = humans.find(item => item.id === state.skillShopPlayerId) || humans[0];
    if (!player) return;
    state.skillShopPlayerId = player.id;
    skillShopTabs.innerHTML = humans.map(item => `<button class="skill-player-tab ${item.id === player.id ? "skill-player-tab--active" : ""}" data-shop-player="${item.id}" style="--tab-color:${item.color}">${item.id + 1}P ${item.name} · ${item.spendableGold}金</button>`).join("");
    skillShopGold.textContent = player.spendableGold;
    const skills = characterSkills(player);
    skillShopContent.innerHTML = skills.map((skill, index) => {
      const slot = player.skillSlots[index];
      const cost = slot.level === 0 ? skill.cost : CONFIG.SKILL_UPGRADE_COST;
      const maxed = slot.level >= CONFIG.MAX_SKILL_LEVEL;
      const affordable = player.spendableGold >= cost;
      const nextDescription = skill.desc[Math.min(slot.level, skill.desc.length - 1)];
      const pips = "★".repeat(slot.level) + "☆".repeat(CONFIG.MAX_SKILL_LEVEL - slot.level);
      const buttonLabel = maxed ? "已满级" : slot.level === 0 ? `购买 · ${cost}金币` : `升级至 Lv${slot.level + 1} · ${cost}金币`;
      return `<article class="skill-purchase-card ${slot.level ? "skill-purchase-card--owned" : ""} ${maxed ? "skill-purchase-card--max" : ""}" style="--skill-color:${player.color}"><div class="skill-purchase-head"><span>${skill.icon}</span><div><b>${index + 1}. ${skill.name}</b><small>${skill.tier} · 冷却${skill.cooldown}秒</small></div></div><div class="skill-level-pips">${pips}　${slot.level ? `Lv${slot.level}` : "未购买"}</div><p>${nextDescription}</p><button class="skill-buy-button" data-shop-slot="${index}" ${maxed || !affordable ? "disabled" : ""}>${!maxed && !affordable ? `还差 ${cost - player.spendableGold} 金币` : buttonLabel}</button></article>`;
    }).join("");
  }

  function affordableSkill(player) {
    if (!player || player.isEliminated) return null;
    return player.skillSlots.map((slot, index) => ({ index, cost: slot.level === 0 ? getSkill(player, index).cost : CONFIG.SKILL_UPGRADE_COST, slot }))
      .find(item => item.slot.level < CONFIG.MAX_SKILL_LEVEL && player.spendableGold >= item.cost) || null;
  }

  function checkSkillPurchaseReminder() {
    if (!["playing", "sudden_death"].includes(state.phase)) return;
    const candidates = state.players.filter(player => player.isHuman && !player.isEliminated && !player.skillReminderDismissed && !player.skillReminderPrompted && (state.lobbyMode !== "network" || player.id === network.localSlot));
    const player = candidates.find(item => affordableSkill(item));
    if (!player) return;
    const offer = affordableSkill(player);
    player.skillReminderPrompted = true;
    state.skillReminderPlayerId = player.id;
    state.previousPhase = state.phase;
    state.phase = "skill_reminder";
    skillReminderTitle.textContent = `${player.id + 1}P ${player.name} 可以购买技能了！`;
    skillReminderText.textContent = `当前 ${player.spendableGold} 金币，可购买「${getSkill(player, offer.index).name}」或查看其他技能。`;
    setScreen(skillReminderScreen, true);
    keys.clear();
    sound("evolve");
  }

  function closeSkillReminder(dismissForRound = true) {
    if (state.phase !== "skill_reminder") return false;
    const player = getPlayer(state.skillReminderPlayerId);
    if (player && dismissForRound) player.skillReminderDismissed = true;
    const fallback = state.lobbyMode === "network" && !network.isHost ? state.networkWorldPhase : "playing";
    state.phase = ["playing", "sudden_death"].includes(state.previousPhase) ? state.previousPhase : fallback || "playing";
    setScreen(skillReminderScreen, false);
    keys.clear();
    return true;
  }

  function acceptSkillReminder() {
    const playerId = state.skillReminderPlayerId;
    closeSkillReminder(false);
    openSkillShop(playerId);
  }

  function beginPlaying() {
    state.phase = "playing";
    state.phaseTimer = 0;
    const initialBombs = Math.max(1, Math.ceil(alivePlayers().length / 2));
    for (let i = 0; i < initialBombs; i++) spawnBomb();
    for (let i = 0; i < state.coinCap; i++) spawnCoin(true);
    showToast(`${currentLevel().icon} ${currentLevel().name}开始！最后存活者拿皇冠`, "#ffe05c", 2.1);
  }

  function dropCoins(player, amount, ownerLock = null) {
    const count = Math.min(player.spendableGold, Math.max(0, Math.floor(amount)));
    player.spendableGold -= count;
    for (let index = 0; index < count; index++) {
      spawnCoin(true, { x: player.x + rand(-9, 9), y: player.y + rand(-9, 9), ownerLock, countsTowardEarned: false });
    }
    return count;
  }

  function applyDamage(player, amount, options = {}) {
    if (!player || player.isEliminated || amount <= 0) return 0;
    const damageType = options.damageType || "environment";
    const canJumpMitigate = ["bomb", "bomb_rain", "explosion"].includes(damageType);
    if (player.isJumping && !options.ignoreJump && !canJumpMitigate) return 0;
    if (options.hitId) {
      const protectedUntil = player.hitProtection.get(options.hitId) || 0;
      if (protectedUntil > state.elapsed) return 0;
      player.hitProtection.set(options.hitId, state.elapsed + CONFIG.SAME_HIT_PROTECTION);
    }
    const dodgeable = ["skill", "direct_bomb", "bomb"].includes(damageType);
    if (player.dodgeReady && dodgeable) {
      player.dodgeReady = false;
      addFloater(player.x, player.y - 45, "闪避！", "#8ff6ff", 20);
      burst(player.x, player.y, "#8ff6ff", 12, 100, 5);
      return 0;
    }
    let damage = amount;
    if (player.isJumping && canJumpMitigate) damage *= 0.5;
    if (["skill", "direct_bomb", "bomb"].includes(damageType)) damage *= 1 - player.damageReduction;
    if (player.vulnerableTimer > 0 && ["skill", "direct_bomb", "bomb"].includes(damageType)) damage *= 1 + player.vulnerableAmount;
    const dealt = Math.max(1, Math.round(damage));
    player.hp = Math.max(0, player.hp - dealt);
    player.damageTaken += dealt;
    let dropped = 0;
    if (options.dropGold && player.goldDropCooldown <= 0) {
      dropped = dropCoins(player, CONFIG.GOLD_DROP_ON_HIT, options.sourceId);
      player.goldDropCooldown = 0.75;
    }
    if (options.knockback) {
      player.knockX += options.knockback.x;
      player.knockY += options.knockback.y;
    }
    addFloater(player.x, player.y - 42, `-${dealt} HP${dropped ? ` · -${dropped}◉` : ""}`, options.color || "#ff716c", 18);
    player.emote = options.label || "受击";
    player.emoteTimer = 0.7;
    if (player.hp <= 0) eliminatePlayer(player, options.sourceId);
    return dealt;
  }

  function eliminatePlayer(player, sourceId = null) {
    if (player.isEliminated) return;
    player.isEliminated = true;
    player.hp = 0;
    player.charging = false;
    const dropped = dropCoins(player, player.spendableGold, sourceId);
    if (player.heldBomb) {
      spawnBomb(player.heldBomb.type, { x: player.x, y: player.y }, true, Math.max(2, player.heldBomb.fuse));
      player.heldBomb = null;
    }
    state.zones = state.zones.filter(zone => zone.ownerId !== player.id);
    const killer = getPlayer(sourceId);
    if (killer && killer.id !== player.id) killer.eliminations++;
    addFloater(player.x, player.y - 62, `OUT! 散落${dropped}金币`, "#ff5360", 23);
    showToast(`${player.name} 被淘汰！`, "#ff5360");
    burst(player.x, player.y, player.color, 34, 230, 7);
    state.screenShake = Math.max(state.screenShake, 12);
  }

  function spawnCoin(quiet = false, source = null) {
    const position = source || randomPoint(24);
    const coin = {
      id: state.nextId++,
      x: position.x,
      y: position.y,
      vx: source ? rand(-155, 155) : 0,
      vy: source ? rand(-155, 155) : 0,
      radius: 9,
      value: 1,
      bob: rand(0, TAU),
      age: 0,
      ownerLock: source?.ownerLock ?? null,
      ownerLockTimer: source?.ownerLock != null ? 0.6 : 0,
      countsTowardEarned: source?.countsTowardEarned ?? true,
      isMapCoin: !source
    };
    state.coins.push(coin);
    if (!quiet && !source) burst(coin.x, coin.y, "#ffd84d", 6, 55, 4);
    return coin;
  }

  function updateCoins(dt) {
    for (let index = state.coins.length - 1; index >= 0; index--) {
      const coin = state.coins[index];
      coin.age += dt;
      coin.ownerLockTimer = Math.max(0, coin.ownerLockTimer - dt);
      coin.x += coin.vx * dt;
      coin.y += coin.vy * dt;
      coin.vx *= Math.pow(0.04, dt);
      coin.vy *= Math.pow(0.04, dt);
      if (pointBlocked(coin, coin.radius)) {
        const safe = randomPoint(coin.radius + 8);
        coin.x = safe.x; coin.y = safe.y; coin.vx = 0; coin.vy = 0;
      }
      const collector = alivePlayers().find(player => !(coin.ownerLock === player.id && coin.ownerLockTimer > 0) && dist(player, coin) < player.radius + coin.radius);
      if (!collector) continue;
      collector.spendableGold += coin.value;
      if (coin.countsTowardEarned) collector.earnedGold += coin.value;
      collector.squash = 0.12;
      addFloater(coin.x, coin.y - 8, "+1", "#ffe66a", 16);
      burst(coin.x, coin.y, "#ffe66a", 7, 65, 4);
      state.coins.splice(index, 1);
      sound("coin");
    }
  }

  function activeMapCoinCount() {
    return state.coins.filter(coin => coin.isMapCoin).length;
  }

  function maintainSpawns(dt) {
    const totalBombs = state.bombs.length + alivePlayers().filter(player => player.heldBomb).length;
    state.bombSpawnTimer -= dt;
    if (state.bombSpawnTimer <= 0) {
      state.bombSpawnTimer = CONFIG.HOT_BOMB_SPAWN_INTERVAL;
      if (totalBombs < Math.max(2, alivePlayers().length)) spawnBomb();
    }
    if (state.isSuddenDeath || state.isTiebreaker || state.coinCap <= 0) return;
    state.coinSpawnTimer -= dt;
    if (state.coinSpawnTimer <= 0) {
      state.coinSpawnTimer = state.coinRate;
      const needed = Math.max(0, state.coinCap - activeMapCoinCount());
      for (let index = 0; index < Math.min(needed, state.coinBatch); index++) spawnCoin(true);
    }
  }

  function weightedBombType() {
    const roll = Math.random();
    return roll < 0.65 ? "bomb" : roll < 0.9 ? "slow" : "freeze";
  }

  function spawnBomb(type = null, point = null, active = false, fuse = CONFIG.HOT_BOMB_FUSE) {
    const position = point || randomPoint(34);
    const bomb = {
      id: state.nextId++,
      type: type || weightedBombType(),
      x: position.x,
      y: position.y,
      vx: 0,
      vy: 0,
      radius: CONFIG.HOT_BOMB_RADIUS,
      isFlying: false,
      active,
      fuse,
      ownerId: null,
      flightLife: 0,
      immunity: 0,
      bounces: 0,
      bob: rand(0, TAU),
      spin: rand(-6, 6)
    };
    state.bombs.push(bomb);
    burst(bomb.x, bomb.y, BOMB_META[bomb.type].color, 9, 70, 4);
    return bomb;
  }

  function beginCharge(player) {
    if (!["playing", "sudden_death"].includes(state.phase) || player.isEliminated || !player.heldBomb || player.throwCooldown > 0 || player.freezeTimer > 0 || player.stunned > 0) return;
    player.charging = true;
    player.charge = 0;
  }

  function throwBomb(player) {
    if (!player.charging || !player.heldBomb || player.isEliminated) return;
    const speed = CONFIG.THROW_SPEED_MIN + (CONFIG.THROW_SPEED_MAX - CONFIG.THROW_SPEED_MIN) * player.charge;
    const direction = player.facing;
    state.bombs.push({
      id: state.nextId++, type: player.heldBomb.type,
      x: player.x + direction.x * 31, y: player.y + direction.y * 31,
      vx: direction.x * speed, vy: direction.y * speed,
      radius: CONFIG.HOT_BOMB_RADIUS, isFlying: true, active: true,
      fuse: player.heldBomb.fuse, ownerId: player.id, flightLife: 2.2,
      immunity: 0.2, bounces: 0, bob: 0, spin: rand(-8, 8)
    });
    emitEcho(player.x, player.y, 200, player.id);
    player.heldBomb = null;
    player.charging = false;
    player.charge = 0;
    player.throwCooldown = CONFIG.THROW_COOLDOWN;
    player.throws++;
    player.invisibleTimer = 0;
    player.squash = 0.18;
    sound("throw");
  }

  function attemptJump(player) {
    if (!["playing", "sudden_death"].includes(state.phase) || player.isEliminated || player.isJumping || player.jumpCooldown > 0 || player.freezeTimer > 0 || player.stunned > 0) return;
    player.isJumping = true;
    player.jumpTimer = 0;
    player.jumpCooldown = CONFIG.JUMP_COOLDOWN;
    player.emote = "HOP!";
    player.emoteTimer = 0.35;
    sound("jump");
  }

  function activateDash(player) {
    if (!["playing", "sudden_death"].includes(state.phase) || player.isEliminated || player.dashCooldown > 0 || player.freezeTimer > 0 || player.stunned > 0) return;
    player.dashTimer = CONFIG.DASH_DURATION;
    player.dashCooldown = CONFIG.DASH_COOLDOWN;
    player.emote = "ZOOM!";
    player.emoteTimer = 0.7;
    burst(player.x, player.y, player.light, 16, 140, 5);
  }

  function obstacleBombCollision(bomb, obstacle) {
    if (obstacle.type === "circle") {
      const dx = bomb.x - obstacle.x;
      const dy = bomb.y - obstacle.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance >= obstacle.r + bomb.radius) return false;
      const nx = dx / distance;
      const ny = dy / distance;
      bomb.x = obstacle.x + nx * (obstacle.r + bomb.radius);
      bomb.y = obstacle.y + ny * (obstacle.r + bomb.radius);
      const dot = bomb.vx * nx + bomb.vy * ny;
      bomb.vx -= 2 * dot * nx;
      bomb.vy -= 2 * dot * ny;
      return true;
    }
    const nearestX = clamp(bomb.x, obstacle.x, obstacle.x + obstacle.w);
    const nearestY = clamp(bomb.y, obstacle.y, obstacle.y + obstacle.h);
    const dx = bomb.x - nearestX;
    const dy = bomb.y - nearestY;
    const distance = Math.hypot(dx, dy);
    if (distance >= bomb.radius) return false;
    const nx = distance > 0.01 ? dx / distance : (bomb.x < obstacle.x + obstacle.w / 2 ? -1 : 1);
    const ny = distance > 0.01 ? dy / distance : 0;
    const dot = bomb.vx * nx + bomb.vy * ny;
    bomb.vx -= 2 * dot * nx;
    bomb.vy -= 2 * dot * ny;
    return true;
  }

  function applyBombStatus(type, player) {
    if (type === "slow") {
      player.slowTimer = Math.max(player.slowTimer, 2);
      player.slowAmount = Math.max(player.slowAmount, 0.5);
    } else if (type === "freeze" && player.freezeImmunity <= 0) {
      player.freezeTimer = Math.max(player.freezeTimer, 1.2);
    }
  }

  function explodeBomb(bomb, holderId = null) {
    const position = { x: bomb.x, y: bomb.y };
    for (const player of alivePlayers()) {
      const distance = dist(player, position);
      if (distance > CONFIG.HOT_BOMB_EXPLOSION_RADIUS) continue;
      const holder = holderId === player.id;
      const amount = holder ? CONFIG.HOT_BOMB_HOLDER_DAMAGE : Math.max(2, CONFIG.HOT_BOMB_SPLASH_DAMAGE * (1 - distance / CONFIG.HOT_BOMB_EXPLOSION_RADIUS));
      const direction = normalize(player.x - position.x, player.y - position.y);
      const dealt = applyDamage(player, amount, {
        sourceId: bomb.ownerId,
        damageType: "bomb",
        dropGold: bomb.ownerId != null,
        label: holder ? "烫手爆炸！" : "BOOM!",
        color: BOMB_META[bomb.type].color,
        knockback: { x: direction.x * 180, y: direction.y * 180 }
      });
      if (dealt) applyBombStatus(bomb.type, player);
    }
    emitEcho(position.x, position.y, 220, bomb.ownerId);
    burst(position.x, position.y, BOMB_META[bomb.type].color, 34, 260, 8);
    state.screenShake = Math.max(state.screenShake, 14);
    state.flash = Math.max(state.flash, 0.16);
    sound("hit");
  }

  function updateBombs(dt) {
    const remove = new Set();
    for (const bomb of state.bombs) {
      if (bomb.active) {
        bomb.fuse -= dt;
        if (bomb.fuse <= 0) {
          explodeBomb(bomb);
          remove.add(bomb.id);
          continue;
        }
      }
      if (!bomb.isFlying) {
        const collector = alivePlayers().find(player => !player.heldBomb && !player.isJumping && dist(player, bomb) < player.radius + bomb.radius);
        if (collector) {
          collector.heldBomb = { type: bomb.type, fuse: bomb.active ? bomb.fuse : CONFIG.HOT_BOMB_FUSE, ownerId: bomb.ownerId };
          collector.emote = `${BOMB_META[bomb.type].name}！`;
          collector.emoteTimer = 0.7;
          remove.add(bomb.id);
          sound("select");
        }
        continue;
      }
      bomb.flightLife -= dt;
      bomb.immunity = Math.max(0, bomb.immunity - dt);
      bomb.x += bomb.vx * dt;
      bomb.y += bomb.vy * dt;
      let collided = false;
      const minX = ARENA.x + bomb.radius;
      const maxX = ARENA.x + ARENA.w - bomb.radius;
      const minY = ARENA.y + bomb.radius;
      const maxY = ARENA.y + ARENA.h - bomb.radius;
      if (bomb.x < minX || bomb.x > maxX) { bomb.x = clamp(bomb.x, minX, maxX); bomb.vx *= -1; collided = true; }
      if (bomb.y < minY || bomb.y > maxY) { bomb.y = clamp(bomb.y, minY, maxY); bomb.vy *= -1; collided = true; }
      for (const obstacle of obstacles) if (obstacleBombCollision(bomb, obstacle)) { collided = true; break; }
      if (collided) {
        bomb.bounces++;
        bomb.vx *= 0.86;
        bomb.vy *= 0.86;
        burst(bomb.x, bomb.y, BOMB_META[bomb.type].color, 6, 65, 4);
        if (bomb.bounces > 2) bomb.flightLife = 0;
      }
      const target = alivePlayers().find(player => !player.isJumping && !(bomb.immunity > 0 && player.id === bomb.ownerId) && dist(player, bomb) < player.radius + bomb.radius);
      if (target) {
        if (target.heldBomb) {
          const direction = normalize(bomb.x - target.x, bomb.y - target.y);
          const reflectedSpeed = Math.max(260, Math.hypot(bomb.vx, bomb.vy));
          bomb.vx = direction.x * reflectedSpeed;
          bomb.vy = direction.y * reflectedSpeed;
          bomb.immunity = 0.22;
          bomb.bounces++;
          addFloater(target.x, target.y - 50, "双弹反弹！", "#ffe166", 17);
        } else {
          const direction = normalize(target.x - bomb.x, target.y - bomb.y);
          applyDamage(target, CONFIG.HOT_BOMB_DIRECT_DAMAGE, {
            sourceId: bomb.ownerId,
            damageType: "direct_bomb",
            dropGold: true,
            label: "接住！",
            knockback: { x: direction.x * 70, y: direction.y * 70 }
          });
          target.heldBomb = { type: bomb.type, fuse: CONFIG.HOT_BOMB_FUSE, ownerId: bomb.ownerId };
          remove.add(bomb.id);
          const owner = getPlayer(bomb.ownerId);
          if (owner) owner.hits++;
        }
      }
      if (bomb.flightLife <= 0 && !remove.has(bomb.id)) {
        bomb.isFlying = false;
        bomb.vx = 0; bomb.vy = 0; bomb.ownerId = null; bomb.immunity = 0;
      }
    }
    if (remove.size) state.bombs = state.bombs.filter(bomb => !remove.has(bomb.id));
  }

  function emitEcho(x, y, range, sourceId = null) {
    if (!isEchoActive()) return;
    state.echoes.push({ x, y, radius: 18, maxRadius: range, life: 1, maxLife: 1, sourceId });
  }

  function purchaseOrUpgradeSkill(player, slotIndex) {
    if (!player || player.isEliminated || !["playing", "sudden_death", "skill_shop", "skill_reminder"].includes(state.phase)) return false;
    const slot = player.skillSlots[slotIndex];
    const skill = getSkill(player, slotIndex);
    if (!slot || !skill) return false;
    if (slot.level >= CONFIG.MAX_SKILL_LEVEL) {
      addFloater(player.x, player.y - 55, "已满级", "#ffe166", 16);
      return false;
    }
    const cost = slot.level === 0 ? skill.cost : CONFIG.SKILL_UPGRADE_COST;
    if (player.spendableGold < cost) {
      addFloater(player.x, player.y - 55, `还差${cost - player.spendableGold}金币`, "#ff8a7d", 16);
      return false;
    }
    player.spendableGold -= cost;
    slot.level++;
    player.skillReminderPrompted = false;
    player.emote = `${skill.name} Lv${slot.level}`;
    player.emoteTimer = 1;
    addFloater(player.x, player.y - 58, `${slot.level === 1 ? "解锁" : "升级"} ${skill.name}`, "#73eda2", 18);
    sound("evolve");
    return true;
  }

  function skillCastKey(castId, targetId) { return `${castId}:${targetId}`; }

  function canHitCast(castId, targetId, maximum = 1) {
    if (!state.skillHitCounts) state.skillHitCounts = new Map();
    const key = skillCastKey(castId, targetId);
    const count = state.skillHitCounts.get(key) || 0;
    if (count >= maximum) return false;
    state.skillHitCounts.set(key, count + 1);
    return true;
  }

  function damageInRadius(owner, radius, damage, options = {}) {
    const castId = options.castId || `cast-${state.nextCastId++}`;
    for (const target of alivePlayers()) {
      if (target.id === owner.id || dist(owner, target) > radius || !canHitCast(castId, target.id, 1)) continue;
      const direction = normalize(target.x - owner.x, target.y - owner.y);
      const dealt = applyDamage(target, damage, {
        sourceId: owner.id,
        damageType: "skill",
        dropGold: true,
        hitId: castId,
        label: options.label || "技能命中！",
        color: options.color || owner.light,
        knockback: options.knockback ? { x: direction.x * options.knockback, y: direction.y * options.knockback } : null
      });
      if (dealt) owner.hits++;
      if (options.freeze && target.freezeImmunity <= 0) target.freezeTimer = Math.max(target.freezeTimer, options.freeze);
      if (options.slow) {
        target.slowTimer = Math.max(target.slowTimer, options.slow.duration);
        target.slowAmount = Math.max(target.slowAmount, options.slow.amount);
      }
    }
    burst(owner.x, owner.y, options.color || owner.light, 20, radius * 1.7, 6);
    emitEcho(owner.x, owner.y, Math.max(200, radius), owner.id);
  }

  function damageInCone(owner, range, damage, options = {}) {
    const castId = options.castId || `cast-${state.nextCastId++}`;
    const halfAngle = options.halfAngle || Math.PI / 4;
    for (const target of alivePlayers()) {
      if (target.id === owner.id || dist(owner, target) > range) continue;
      const direction = normalize(target.x - owner.x, target.y - owner.y);
      const dot = direction.x * owner.facing.x + direction.y * owner.facing.y;
      if (dot < Math.cos(halfAngle) || !canHitCast(castId, target.id, 1)) continue;
      const dealt = applyDamage(target, damage, {
        sourceId: owner.id,
        damageType: "skill",
        dropGold: true,
        hitId: castId,
        label: options.label || "技能命中！",
        color: options.color || owner.light,
        knockback: options.knockback ? { x: direction.x * options.knockback, y: direction.y * options.knockback } : null
      });
      if (dealt) owner.hits++;
      if (options.slow) {
        target.slowTimer = Math.max(target.slowTimer, options.slow.duration);
        target.slowAmount = Math.max(target.slowAmount, options.slow.amount);
      }
    }
    emitEcho(owner.x, owner.y, Math.max(200, range), owner.id);
  }

  function spawnFan(owner, options) {
    const count = options.count;
    const spread = options.spread ?? 0.72;
    const baseAngle = Math.atan2(owner.facing.y, owner.facing.x);
    const castId = `cast-${state.nextCastId++}`;
    for (let index = 0; index < count; index++) {
      const ratio = count === 1 ? 0.5 : index / (count - 1);
      const angle = baseAngle - spread / 2 + spread * ratio;
      state.projectiles.push({
        id: state.nextId++, kind: options.kind || "projectile", ownerId: owner.id,
        x: owner.x + Math.cos(angle) * 28, y: owner.y + Math.sin(angle) * 28,
        vx: Math.cos(angle) * (options.speed || 370), vy: Math.sin(angle) * (options.speed || 370),
        radius: options.radius || 7, damage: options.damage, life: options.life || 1.35,
        color: options.color || owner.light, castId, maxHitsPerTarget: 2,
        slow: options.slow || null, remainingBounces: options.remainingBounces || 0,
        hitTargets: new Set()
      });
    }
    emitEcho(owner.x, owner.y, 200, owner.id);
  }

  function placeZone(owner, options) {
    state.zones = state.zones.filter(zone => !(zone.ownerId === owner.id && zone.group === options.group));
    state.zones.push({
      id: state.nextId++, ownerId: owner.id, group: options.group,
      x: options.x ?? owner.x, y: options.y ?? owner.y,
      radius: options.radius, life: options.life, maxLife: options.life,
      kind: options.kind || "slow", slow: options.slow || 0, damage: options.damage || 0,
      freeze: options.freeze || 0, triggerOnce: Boolean(options.triggerOnce),
      triggered: new Set(), color: options.color || owner.color,
      blocksAITarget: Boolean(options.blocksAITarget), tick: 0
    });
  }

  function legalBlinkTarget(player, distance) {
    let best = { x: player.x, y: player.y };
    for (let step = 20; step <= distance; step += 20) {
      const point = { x: player.x + player.facing.x * step, y: player.y + player.facing.y * step };
      if (pointBlocked(point, player.radius)) break;
      best = point;
    }
    return best;
  }

  function useSkill(player, slotIndex) {
    if (!player || player.isEliminated || !["playing", "sudden_death"].includes(state.phase)) return false;
    const slot = player.skillSlots[slotIndex];
    const skill = getSkill(player, slotIndex);
    if (!slot || !skill || slot.level <= 0 || slot.cooldown > 0 || player.freezeTimer > 0 || player.stunned > 0) return false;
    const level = slot.level;
    slot.cooldown = skill.cooldown;
    player.invisibleTimer = 0;
    player.emote = skill.name;
    player.emoteTimer = 0.8;
    const castId = `cast-${state.nextCastId++}`;

    switch (skill.id) {
      case "wine_splash":
        spawnFan(player, { count: [3, 4, 5][level - 1], damage: [8, 14, 22][level - 1], color: "#be4b7a", kind: "wine" });
        break;
      case "wine_trap":
        placeZone(player, { group: "wine_trap", radius: 56, life: [4, 5, 6][level - 1], slow: [0.3, 0.5, 0.6][level - 1], damage: level === 3 ? 5 : 0, triggerOnce: true, color: "#9d315f" });
        break;
      case "tipsy_blink": { 
        const old = { x: player.x, y: player.y };
        const target = legalBlinkTarget(player, [150, 200, 260][level - 1]);
        player.x = target.x; player.y = target.y;
        if (level >= 2) placeZone(player, { group: "blink_wine", x: old.x, y: old.y, radius: 50, life: 3, slow: 0.4, color: "#9d315f" });
        if (level === 3) player.invisibleTimer = 1;
        burst(old.x, old.y, "#d86a9b", 18, 130, 5); burst(player.x, player.y, "#ffd1e6", 18, 130, 5);
        break;
      }
      case "flame_spray":
        state.zones.push({ id: state.nextId++, ownerId: player.id, group: "flame_channel", kind: "channel", life: [1.5, 2.5, 3.5][level - 1], maxLife: [1.5, 2.5, 3.5][level - 1], radius: 175, damage: [10, 16, 24][level - 1], tick: 0, castId, color: "#ff9e39" });
        break;
      case "wax_trap":
        placeZone(player, { group: "wax_trap", radius: 58, life: [4, 5, 6][level - 1], slow: [0.4, 0.6, 0.7][level - 1], damage: level >= 2 ? 5 : 0, freeze: level === 3 ? 0.5 : 0, triggerOnce: true, color: "#f3b83f" });
        break;
      case "flame_burst":
        damageInRadius(player, [80, 100, 120][level - 1], [18, 28, 38][level - 1], { castId, label: "烈焰！", color: "#ff7c36", knockback: level === 3 ? 190 : 0 });
        break;
      case "steam_burst":
        damageInRadius(player, [70, 90, 110][level - 1], [12, 20, 30][level - 1], { castId, label: "蒸汽！", color: "#b9f4ff", knockback: level === 3 ? 180 : 0 });
        break;
      case "mist_zone":
        placeZone(player, { group: "mist_zone", radius: 90, life: [4, 6, 6][level - 1], slow: [0.2, 0.3, 0.4][level - 1], blocksAITarget: level === 3, color: "#d8f6ff" });
        break;
      case "boiling_wave":
        damageInCone(player, 190, [15, 25, 35][level - 1], { castId, label: "沸水浪潮！", color: "#e6fbff", knockback: [150, 200, 280][level - 1] });
        break;
      case "clock_wheel":
        spawnFan(player, { count: 1, damage: [10, 18, 28][level - 1], color: "#ffd86a", kind: "wheel", speed: 410, radius: 11, remainingBounces: level });
        break;
      case "time_slow":
        placeZone(player, { group: "time_slow", radius: 105, life: [3, 4, 5][level - 1], slow: [0.3, 0.5, 0.6][level - 1], color: "#c993ff" });
        break;
      case "time_stop":
        for (const target of alivePlayers()) {
          if (target.id === player.id || dist(player, target) > [100, 120, 150][level - 1] || target.freezeImmunity > 0) continue;
          target.freezeTimer = Math.max(target.freezeTimer, [0.8, 1.2, 1.8][level - 1]);
          addFloater(target.x, target.y - 45, "时间暂停！", "#d8b9ff", 17);
        }
        emitEcho(player.x, player.y, [100, 120, 150][level - 1], player.id);
        break;
      case "cards":
        spawnFan(player, { count: [3, 4, 5][level - 1], damage: [6, 10, 16][level - 1], color: "#ff6e78", kind: "card" });
        break;
      case "gambler":
        player.dodgeReady = true;
        player.dodgeTimer = 6;
        if (level >= 2) player.hp = Math.min(player.maxHp, player.hp + (level === 2 ? 5 : 15));
        addFloater(player.x, player.y - 52, "下一击闪避", "#8ff6ff", 18);
        break;
      case "straight_flush":
        spawnFan(player, { count: 5, damage: [10, 16, 24][level - 1], color: "#ff5268", kind: "card", spread: 0.9, slow: level >= 2 ? { amount: level === 2 ? 0.2 : 0.4, duration: 2 } : null });
        break;
      case "sound_wave":
        damageInRadius(player, [80, 100, 120][level - 1], [10, 18, 28][level - 1], { castId, label: "音波！", color: "#8ff4ff" });
        break;
      case "echo_scan": {
        const radius = [130, 180, 180][level - 1];
        for (const target of alivePlayers()) {
          if (target.id === player.id || dist(player, target) > radius) continue;
          target.revealedTimer = Math.max(target.revealedTimer, level === 1 ? 3 : 5);
          if (level === 3) { target.vulnerableTimer = Math.max(target.vulnerableTimer, 5); target.vulnerableAmount = Math.max(target.vulnerableAmount, 0.2); }
        }
        emitEcho(player.x, player.y, radius, player.id);
        break;
      }
      case "sonic_boom":
        damageInRadius(player, [130, 160, 200][level - 1], [18, 28, 38][level - 1], { castId, label: "音爆！", color: "#70eaff", knockback: level === 3 ? 220 : 0 });
        break;
      default:
        slot.cooldown = 0;
        return false;
    }
    emitEcho(player.x, player.y, 200, player.id);
    burst(player.x, player.y, player.light, 12, 95, 5);
    sound("select");
    return true;
  }

  function projectileBlocked(projectile) {
    if (projectile.x < ARENA.x || projectile.x > ARENA.x + ARENA.w || projectile.y < ARENA.y || projectile.y > ARENA.y + ARENA.h) return true;
    return obstacles.some(obstacle => obstacle.type === "circle"
      ? dist(projectile, obstacle) < projectile.radius + obstacle.r
      : insideRect(projectile, obstacle, projectile.radius));
  }

  function updateProjectiles(dt) {
    for (let index = state.projectiles.length - 1; index >= 0; index--) {
      const projectile = state.projectiles[index];
      projectile.life -= dt;
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      if (projectile.life <= 0 || projectileBlocked(projectile)) {
        state.projectiles.splice(index, 1);
        continue;
      }
      const target = alivePlayers().find(player => player.id !== projectile.ownerId && !projectile.hitTargets.has(player.id) && !player.isJumping && dist(player, projectile) < player.radius + projectile.radius && canHitCast(projectile.castId, player.id, projectile.maxHitsPerTarget));
      if (!target) continue;
      projectile.hitTargets.add(target.id);
      const direction = normalize(target.x - projectile.x, target.y - projectile.y);
      const owner = getPlayer(projectile.ownerId);
      const dealt = applyDamage(target, projectile.damage, {
        sourceId: projectile.ownerId,
        damageType: "skill",
        dropGold: true,
        hitId: `${projectile.id}:${target.id}`,
        label: projectile.kind === "wheel" ? "飞轮！" : "命中！",
        color: projectile.color,
        knockback: { x: direction.x * 55, y: direction.y * 55 }
      });
      if (dealt && owner) owner.hits++;
      if (projectile.slow) {
        target.slowTimer = Math.max(target.slowTimer, projectile.slow.duration);
        target.slowAmount = Math.max(target.slowAmount, projectile.slow.amount);
      }
      burst(projectile.x, projectile.y, projectile.color, 9, 100, 4);
      if (projectile.kind === "wheel" && projectile.remainingBounces > 0) {
        const next = alivePlayers().filter(player => player.id !== projectile.ownerId && !projectile.hitTargets.has(player.id) && dist(player, target) <= 180).sort((a, b) => dist(a, target) - dist(b, target))[0];
        if (next) {
          const nextDirection = normalize(next.x - target.x, next.y - target.y);
          const speed = Math.max(360, Math.hypot(projectile.vx, projectile.vy));
          projectile.x = target.x; projectile.y = target.y;
          projectile.vx = nextDirection.x * speed; projectile.vy = nextDirection.y * speed;
          projectile.remainingBounces--;
          continue;
        }
      }
      state.projectiles.splice(index, 1);
    }
  }

  function updateZones(dt) {
    for (let index = state.zones.length - 1; index >= 0; index--) {
      const zone = state.zones[index];
      zone.life -= dt;
      zone.tick = Math.max(0, (zone.tick || 0) - dt);
      const owner = getPlayer(zone.ownerId);
      if (!owner || owner.isEliminated || zone.life <= 0) {
        state.zones.splice(index, 1);
        continue;
      }
      if (zone.kind === "channel") {
        zone.x = owner.x; zone.y = owner.y;
        if (zone.tick <= 0) {
          zone.tick = 0.25;
          damageInCone(owner, zone.radius, zone.damage * 0.25, { castId: `${zone.castId}:${Math.ceil(zone.life * 4)}`, label: "烛焰！", color: zone.color });
        }
        continue;
      }
      for (const target of alivePlayers()) {
        if (target.id === zone.ownerId || target.isJumping || dist(target, zone) > target.radius + zone.radius) continue;
        target.slowTimer = Math.max(target.slowTimer, 0.18);
        target.slowAmount = Math.max(target.slowAmount, zone.slow || 0);
        if (zone.triggerOnce && !zone.triggered.has(target.id)) {
          zone.triggered.add(target.id);
          if (zone.damage) applyDamage(target, zone.damage, { sourceId: zone.ownerId, damageType: "skill", dropGold: true, label: "陷阱！", color: zone.color, hitId: `zone-${zone.id}-${target.id}` });
          if (zone.freeze && target.freezeImmunity <= 0) target.freezeTimer = Math.max(target.freezeTimer, zone.freeze);
          if (zone.triggerOnce) zone.life = Math.min(zone.life, 0.35);
        }
      }
    }
  }

  function isLavaActive() {
    return state.isTiebreaker || state.currentStage === 0 || state.currentStage === 4;
  }

  function isBombRainActive() {
    return state.isTiebreaker || state.currentStage === 1 || state.currentStage === 4;
  }

  function isGravityActive() {
    return state.isTiebreaker || state.currentStage === 2 || state.currentStage === 4;
  }

  function isEchoActive() {
    return state.isTiebreaker || state.currentStage === 3 || state.currentStage === 4;
  }

  function setMechanicNotice(text, color = "#ffffff") {
    state.mechanicNotice = text;
    state.mechanicNoticeColor = color;
    state.mechanicNoticeTimer = 2;
    showToast(text, color, 1.8);
  }

  function lavaProfile() {
    if (state.currentStage === 4 && !state.isTiebreaker) return { interval: 4.5, count: 2, damage: 4, warning: 0.8, duration: 1.5 };
    if (state.isTiebreaker) return { interval: 2.6, count: 4, damage: 8, warning: 0.7, duration: 3 };
    return { interval: 3, count: 4, damage: 8, warning: 0.8, duration: 3 };
  }

  function updateLavaFloor(dt) {
    if (!isLavaActive()) return;
    const profile = lavaProfile();
    for (let index = state.lavaCells.length - 1; index >= 0; index--) {
      const cell = state.lavaCells[index];
      cell.timer -= dt;
      if (cell.phase === "warning" && cell.timer <= 0) {
        cell.phase = "active";
        cell.timer = profile.duration;
        burst(ARENA.x + (cell.col + .5) * ARENA.w / 8, ARENA.y + (cell.row + .5) * ARENA.h / 6, "#ff6b22", 8, 70, 5);
      } else if (cell.phase === "active" && cell.timer <= 0) state.lavaCells.splice(index, 1);
    }
    const activeCells = state.lavaCells.filter(cell => cell.phase === "active");
    for (const player of alivePlayers()) {
      if (player.isJumping || player.hazardCooldown > 0) continue;
      const col = Math.floor((player.x - ARENA.x) / (ARENA.w / 8));
      const row = Math.floor((player.y - ARENA.y) / (ARENA.h / 6));
      if (!activeCells.some(cell => cell.col === col && cell.row === row)) continue;
      player.hazardCooldown = .25;
      applyDamage(player, profile.damage * .25, { damageType: "environment", ignoreJump: true, dropGold: false, label: "熔岩！", color: "#ff6028" });
    }
    state.lavaRefreshTimer -= dt;
    if (state.lavaRefreshTimer > 0) return;
    state.lavaRefreshTimer = profile.interval;
    const occupied = new Set(state.lavaCells.map(cell => `${cell.col},${cell.row}`));
    const available = [];
    for (let row = 0; row < 6; row++) for (let col = 0; col < 8; col++) if (!occupied.has(`${col},${row}`)) available.push({ col, row });
    for (let index = 0; index < Math.min(profile.count, available.length); index++) {
      const choice = available.splice(Math.floor(Math.random() * available.length), 1)[0];
      state.lavaCells.push({ ...choice, phase: "warning", timer: profile.warning, maxTimer: profile.warning });
    }
    sound("warning");
  }

  function updateAutoEchoPulse(dt) {
    if (!isEchoActive()) return;
    state.echoPulseTimer -= dt;
    if (state.echoPulseTimer > 0) return;
    state.echoPulseTimer = state.currentStage === 4 ? 3.4 : 2.5;
    for (const player of alivePlayers()) {
      emitEcho(player.x, player.y, state.currentStage === 4 ? 140 : 190, player.id);
      player.revealedTimer = Math.max(player.revealedTimer, .9);
    }
    sound("warning");
  }

  function bombRainProfile() {
    if (state.isTiebreaker) return { interval: 1.5, count: 2, radius: 75, damage: 24 };
    if (state.currentStage === 1) {
      const phase = Math.min(2, Math.floor(state.roundElapsed / 20));
      return [
        { interval: 3, count: 1, radius: 50, damage: 20 },
        { interval: 2, count: 2, radius: 65, damage: 22 },
        { interval: 1.5, count: 3, radius: 80, damage: 24 }
      ][phase];
    }
    const phase = Math.min(2, Math.floor(state.roundElapsed / 30));
    return [
      { interval: 4.5, count: 1, radius: 45, damage: 10 },
      { interval: 4, count: 1, radius: 52, damage: 11 },
      { interval: 3.5, count: 1, radius: 60, damage: 12 }
    ][phase];
  }

  function updateBombRain(dt) {
    if (!isBombRainActive()) return;
    const profile = bombRainProfile();
    state.bombRainTimer -= dt;
    if (state.bombRainTimer <= 0) {
      state.bombRainTimer = profile.interval;
      for (let index = 0; index < profile.count; index++) {
        const point = randomPoint(18);
        state.bombWarnings.push({ id: state.nextId++, x: point.x, y: point.y, radius: profile.radius, damage: profile.damage, timer: 1.4, maxTimer: 1.4 });
      }
      sound("warning");
    }
    for (let index = state.bombWarnings.length - 1; index >= 0; index--) {
      const warning = state.bombWarnings[index];
      warning.timer -= dt;
      if (warning.timer > 0) continue;
      for (const player of alivePlayers()) {
        const distance = dist(player, warning);
        if (distance > warning.radius) continue;
        const amount = Math.max(4, warning.damage * (1 - distance / warning.radius));
        const direction = normalize(player.x - warning.x, player.y - warning.y);
        applyDamage(player, amount, {
          damageType: "bomb_rain",
          dropGold: false,
          label: "炸弹雨！",
          color: "#ff7447",
          knockback: { x: direction.x * 140, y: direction.y * 140 }
        });
      }
      emitEcho(warning.x, warning.y, 220, null);
      burst(warning.x, warning.y, "#ff643f", 30, 260, 8);
      state.screenShake = Math.max(state.screenShake, 12);
      state.bombWarnings.splice(index, 1);
      sound("hit");
    }
  }

  function updateGravity() {
    if (!isGravityActive()) {
      state.gravityFlipped = false;
      state.gravityMode = "normal";
      return;
    }
    const switchEvery = state.currentStage === 4 && !state.isTiebreaker ? 30 : 15;
    const segment = Math.floor(state.roundElapsed / switchEvery);
    const mode = segment % 2 === 0 ? "flip_horizontal" : "flip_vertical";
    if (mode !== state.gravityMode) {
      state.gravityMode = mode;
      setMechanicNotice(mode === "flip_horizontal" ? "↔ 左右方向反转！" : "↕ 上下方向反转！", "#d68cff");
    }
    state.gravityFlipped = true;
  }

  function updateEchoes(dt) {
    for (let index = state.echoes.length - 1; index >= 0; index--) {
      const echo = state.echoes[index];
      echo.life -= dt;
      echo.radius = Math.min(echo.maxRadius, echo.radius + 300 * dt);
      if (echo.life <= 0) state.echoes.splice(index, 1);
    }
  }

  function startSuddenDeath() {
    if (state.isSuddenDeath) return;
    state.isSuddenDeath = true;
    state.phase = "sudden_death";
    const center = randomPoint(70, true);
    state.suddenZone = {
      x: center.x, y: center.y,
      radius: Math.min(ARENA.w, ARENA.h) * 0.42,
      initial: Math.min(ARENA.w, ARENA.h) * 0.42,
      target: 45,
      elapsed: 0,
      tick: 0,
      maxTime: 35
    };
    setMechanicNotice("🔥 突然死亡！35秒内强制决出胜负", "#ff5d55");
  }

  function updateSuddenDeath(dt) {
    if (!state.isSuddenDeath || !state.suddenZone) return;
    const zone = state.suddenZone;
    zone.elapsed += dt;
    zone.radius = zone.initial + (zone.target - zone.initial) * clamp(zone.elapsed / 15, 0, 1);
    if (zone.elapsed >= zone.maxTime) {
      const winner = [...alivePlayers()].sort((a, b) => b.hp - a.hp || b.spendableGold - a.spendableGold || a.damageTaken - b.damageTaken || a.id - b.id)[0];
      if (winner) {
        addFloater(winner.x, winner.y - 62, "决胜判定！", "#ffe166", 24);
        finishRound(winner.id);
      }
      return;
    }
    zone.tick -= dt;
    if (zone.tick > 0) return;
    zone.tick = 0.5;
    const outsideDamage = zone.elapsed <= 5 ? 5 : 8;
    const pressureDamage = zone.elapsed < 15 ? 0 : Math.min(12, 2 + (zone.elapsed - 15) * 0.55);
    for (const player of alivePlayers()) {
      if (dist(player, zone) > zone.radius) applyDamage(player, outsideDamage, { damageType: "sudden", ignoreJump: true, dropGold: false, label: "决胜圈！", color: "#ff544d" });
      if (pressureDamage > 0 && !player.isEliminated) applyDamage(player, pressureDamage, { damageType: "sudden", ignoreJump: true, dropGold: false, label: "决胜灼烧！", color: "#ff8b4d" });
    }
  }

  function updateMechanics(dt) {
    updateLavaFloor(dt);
    updateBombRain(dt);
    updateGravity();
    updateEchoes(dt);
    updateAutoEchoPulse(dt);
    updateSuddenDeath(dt);
  }

  function finishRound(winnerId) {
    if (state.phase === "round_result") return;
    state.roundWinnerId = winnerId;
    state.phase = "round_result";
    state.phaseTimer = CONFIG.ROUND_RESULT_TIME;
    keys.clear();
    state.players.forEach(player => { player.charging = false; });
    if (winnerId != null) {
      const winner = getPlayer(winnerId);
      if (state.isTiebreaker) {
        state.matchWinnerId = winnerId;
        setMechanicNotice(`♛ ${winner.name} 赢得最终加赛！`, winner.color);
      } else {
        winner.crowns++;
        setMechanicNotice(`♛ ${winner.name} 赢得第${state.currentStage + 1}关 · 皇冠+1`, winner.color);
      }
      sound("win");
    } else {
      setMechanicNotice("全员同时淘汰，本关重开！", "#ff5d64");
    }
  }

  function checkRoundEnd() {
    const alive = alivePlayers();
    if (alive.length === 0) {
      finishRound(null);
      return;
    }
    if (alive.length === 1) {
      finishRound(alive[0].id);
      return;
    }
    if (state.roundTimer <= 0 && !state.isSuddenDeath) startSuddenDeath();
  }

  function advanceAfterRound() {
    if (state.isTiebreaker) {
      if (state.matchWinnerId != null) finishMatch(state.matchWinnerId);
      else startRound(4, { tiebreaker: true, tiebreakerIds: state.tiebreakerIds });
      return;
    }
    if (state.roundWinnerId == null) {
      startRound(state.currentStage);
      return;
    }
    if (state.currentStage < LEVELS.length - 1) {
      startRound(state.currentStage + 1);
      return;
    }
    const topCrowns = Math.max(...state.players.map(player => player.crowns));
    const leaders = state.players.filter(player => player.crowns === topCrowns);
    if (leaders.length === 1) finishMatch(leaders[0].id);
    else {
      state.tiebreakerIds = leaders.map(player => player.id);
      startRound(4, { tiebreaker: true, tiebreakerIds: state.tiebreakerIds });
    }
  }

  function finishMatch(winnerId) {
    state.phase = "ended";
    setGameplayGuides(false);
    gameSessionButton.hidden = true;
    state.matchWinnerId = winnerId;
    const winner = getPlayer(winnerId);
    const ranked = [...state.players].sort((a, b) => b.crowns - a.crowns || b.eliminations - a.eliminations || a.damageTaken - b.damageTaken);
    winnerTitle.textContent = `${winner?.name || "冠军"} 拿下大劫案！`;
    winnerTitle.style.color = winner?.color || "#ffe166";
    winnerSubtitle.textContent = `${currentMap().name} · 五关皇冠赛完成${state.isTiebreaker ? " · 经最终加赛决胜" : ""}`;
    scoreboard.innerHTML = ranked.map((player, index) => `<div class="score-row ${player.id === winnerId ? "score-row--winner" : ""}"><span class="score-rank">${player.id === winnerId ? "♛" : index + 1}</span><span class="score-name"><i class="player-dot" style="background:${player.color}"></i>${player.name}${player.isHuman ? "" : " · BOT"}<small>淘汰${player.eliminations} · 承伤${player.damageTaken}</small></span><span class="score-coins">${"♛".repeat(player.crowns) || "—"}</span></div>`).join("");
    setScreen(endScreen, true);
    sound("win");
  }

  function gamepadFor(player) {
    if (player.controls.type !== "gamepad") return null;
    return connectedGamepads()[player.controls.gamepadIndex] || null;
  }

  function gamepadButton(gamepad, index) {
    const button = gamepad?.buttons?.[index];
    return Boolean(button && (button.pressed || button.value > 0.35));
  }

  function processGamepadActions(player) {
    const gamepad = gamepadFor(player);
    if (!gamepad) return;
    const current = gamepad.buttons.map((_, index) => gamepadButton(gamepad, index));
    const pressed = index => current[index] && !player.padPrev[index];
    const released = index => !current[index] && player.padPrev[index];
    if (pressed(8)) {
      player.padPrev = current;
      state.skillShopPadPrev = true;
      openSkillShop(player.id);
      return;
    }
    if (pressed(0)) attemptJump(player);
    if (pressed(4)) activateDash(player);
    [2, 3, 1].forEach((buttonIndex, slotIndex) => {
      if (!pressed(buttonIndex)) return;
      useSkill(player, slotIndex);
    });
    if (pressed(7)) beginCharge(player);
    if (released(7)) throwBomb(player);
    player.padPrev = current;
  }

  function humanMovement(player) {
    const applyReversal = movement => {
      if (state.gravityMode === "flip_horizontal") return { x: -movement.x, y: movement.y };
      if (state.gravityMode === "flip_vertical") return { x: movement.x, y: -movement.y };
      return movement;
    };
    if (player.controls.type === "remote") return applyReversal(normalizeOrZero(state.remoteInputs[player.id]?.x || 0, state.remoteInputs[player.id]?.y || 0));
    if (player.controls.type === "gamepad") {
      const gamepad = gamepadFor(player);
      if (!gamepad) return { x: 0, y: 0 };
      const x = Math.abs(gamepad.axes[0] || 0) > 0.22 ? gamepad.axes[0] : 0;
      const y = Math.abs(gamepad.axes[1] || 0) > 0.22 ? gamepad.axes[1] : 0;
      const dpadX = (gamepadButton(gamepad, 15) ? 1 : 0) - (gamepadButton(gamepad, 14) ? 1 : 0);
      const dpadY = (gamepadButton(gamepad, 13) ? 1 : 0) - (gamepadButton(gamepad, 12) ? 1 : 0);
      const movement = normalizeOrZero(x || dpadX, y || dpadY);
      return applyReversal(movement);
    }
    const movement = normalizeOrZero(
      (keys.has(player.controls.right) ? 1 : 0) - (keys.has(player.controls.left) ? 1 : 0),
      (keys.has(player.controls.down) ? 1 : 0) - (keys.has(player.controls.up) ? 1 : 0)
    );
    return applyReversal(movement);
  }

  function targetVisibleToAI(viewer, target) {
    if (!isEchoActive()) return true;
    if (target.revealedTimer > 0 || dist(viewer, target) <= 90) return true;
    return state.echoes.some(echo => dist(target, echo) <= echo.radius);
  }

  function nearestOpponent(player, requireVisible = false) {
    return alivePlayers().filter(other => other.id !== player.id && (!requireVisible || targetVisibleToAI(player, other)))
      .sort((a, b) => dist(player, a) - dist(player, b) || b.spendableGold - a.spendableGold)[0] || null;
  }

  function aiTryPurchase(player) {
    const affordable = player.skillSlots.map((slot, index) => ({ slot, index, skill: getSkill(player, index), cost: slot.level === 0 ? getSkill(player, index).cost : CONFIG.SKILL_UPGRADE_COST }))
      .filter(item => item.slot.level < 3 && player.spendableGold >= item.cost)
      .sort((a, b) => (a.slot.level === 0 ? 1 : 0) - (b.slot.level === 0 ? 1 : 0) || a.cost - b.cost);
    if (affordable.length) purchaseOrUpgradeSkill(player, affordable[0].index);
  }

  function aiTrySkill(player, target) {
    if (!target) return;
    const available = player.skillSlots.map((slot, index) => ({ slot, index })).filter(item => item.slot.level > 0 && item.slot.cooldown <= 0);
    if (!available.length || Math.random() > 0.45) return;
    player.facing = normalize(target.x - player.x, target.y - player.y);
    useSkill(player, available[Math.floor(Math.random() * available.length)].index);
  }

  function botMovement(player, dt) {
    player.aiTimer -= dt;
    player.aiWanderTimer -= dt;
    if (player.aiWanderTimer <= 0) {
      player.aiWanderTimer = rand(0.7, 1.7);
      player.aiWander = normalize(rand(-1, 1), rand(-1, 1));
    }
    const warning = state.bombWarnings.filter(item => dist(player, item) < item.radius + 65).sort((a, b) => dist(player, a) - dist(player, b))[0];
    if (warning) return normalize(player.x - warning.x, player.y - warning.y);
    const survivalZone = state.isSuddenDeath ? state.suddenZone : null;
    if (survivalZone && dist(player, survivalZone) > survivalZone.radius - player.radius - 18) return normalize(survivalZone.x - player.x, survivalZone.y - player.y);
    if (currentMap().id === "kitchen" && !state.platforms.some(platform => dist(player, platform) < platform.r - player.radius)) {
      const platform = [...state.platforms].sort((a, b) => dist(player, a) - dist(player, b))[0];
      if (platform) return normalize(platform.x - player.x, platform.y - player.y);
    }
    const target = nearestOpponent(player, isEchoActive());
    if (player.heldBomb && target) {
      const direction = normalize(target.x - player.x, target.y - player.y);
      player.facing = direction;
      if (!player.charging && player.aiTimer <= 0) {
        beginCharge(player);
        player.aiTimer = rand(0.3, 0.65);
      }
      if (player.charging && (player.charge > rand(0.55, 0.9) || dist(player, target) < 165 || player.heldBomb.fuse < 2.2)) throwBomb(player);
      return dist(player, target) > 145 ? direction : { x: -direction.x * 0.55, y: -direction.y * 0.55 };
    }
    if (player.heldBomb && player.heldBomb.fuse < 2.1) {
      if (!player.charging) beginCharge(player);
      if (player.charge > 0.45) throwBomb(player);
      return { x: -player.facing.y, y: player.facing.x };
    }
    const incoming = state.bombs.find(bomb => bomb.isFlying && bomb.ownerId !== player.id && dist(player, bomb) < 120 && (player.x - bomb.x) * bomb.vx + (player.y - bomb.y) * bomb.vy > 0);
    if (incoming && player.jumpCooldown <= 0) attemptJump(player);
    const looseBomb = state.bombs.filter(bomb => !bomb.isFlying).sort((a, b) => dist(player, a) - dist(player, b))[0];
    if (!player.heldBomb && looseBomb && dist(player, looseBomb) < 260) return normalize(looseBomb.x - player.x, looseBomb.y - player.y);
    const coin = state.coins.filter(item => item.ownerLock !== player.id || item.ownerLockTimer <= 0).sort((a, b) => dist(player, a) - dist(player, b))[0];
    if (player.aiTimer <= 0) {
      player.aiTimer = 0.25;
      aiTryPurchase(player);
      if (target && dist(player, target) < 240) aiTrySkill(player, target);
    }
    if (coin && dist(player, coin) < 300) return normalize(coin.x - player.x, coin.y - player.y);
    if (target) return normalize(target.x - player.x, target.y - player.y);
    return player.aiWander;
  }

  function moveWithCollision(player, dx, dy) {
    const oldY = player.y;
    player.x += dx;
    solveWorld(player);
    player.y = oldY;
    player.y += dy;
    solveWorld(player);
  }

  function updatePushables(dt) {
    for (const lid of state.pushables) {
      lid.x += lid.vx * dt;
      lid.y += lid.vy * dt;
      lid.vx *= Math.pow(0.035, dt);
      lid.vy *= Math.pow(0.035, dt);
      lid.x = clamp(lid.x, ARENA.x + lid.r, ARENA.x + ARENA.w - lid.r);
      lid.y = clamp(lid.y, ARENA.y + lid.r, ARENA.y + ARENA.h - lid.r);
    }
  }

  function updatePlayers(dt) {
    for (const player of state.players) {
      player.throwCooldown = Math.max(0, player.throwCooldown - dt);
      player.jumpCooldown = Math.max(0, player.jumpCooldown - dt);
      player.dashTimer = Math.max(0, player.dashTimer - dt);
      player.dashCooldown = Math.max(0, player.dashCooldown - dt);
      const wasFrozen = player.freezeTimer > 0;
      player.freezeTimer = Math.max(0, player.freezeTimer - dt);
      if (wasFrozen && player.freezeTimer <= 0) player.freezeImmunity = CONFIG.FREEZE_IMMUNITY;
      player.freezeImmunity = Math.max(0, player.freezeImmunity - dt);
      player.slowTimer = Math.max(0, player.slowTimer - dt);
      if (player.slowTimer <= 0) player.slowAmount = 0;
      player.stunned = Math.max(0, player.stunned - dt);
      player.invisibleTimer = Math.max(0, player.invisibleTimer - dt);
      player.revealedTimer = Math.max(0, player.revealedTimer - dt);
      player.vulnerableTimer = Math.max(0, player.vulnerableTimer - dt);
      if (player.vulnerableTimer <= 0) player.vulnerableAmount = 0;
      player.goldDropCooldown = Math.max(0, player.goldDropCooldown - dt);
      player.hazardCooldown = Math.max(0, player.hazardCooldown - dt);
      player.emoteTimer = Math.max(0, player.emoteTimer - dt);
      player.squash *= Math.pow(0.02, dt);
      if (player.dodgeReady) {
        player.dodgeTimer = Math.max(0, (player.dodgeTimer || 0) - dt);
        if (player.dodgeTimer <= 0) player.dodgeReady = false;
      }
      player.skillSlots.forEach(slot => { slot.cooldown = Math.max(0, slot.cooldown - dt); });
      for (const [hitId, expiry] of player.hitProtection) if (expiry <= state.elapsed) player.hitProtection.delete(hitId);
      if (player.isEliminated) continue;

      if (player.isHuman && player.controls.type === "gamepad") processGamepadActions(player);
      if (player.heldBomb) {
        player.heldBomb.fuse -= dt;
        if (player.heldBomb.fuse <= 0) {
          const bomb = { type: player.heldBomb.type, x: player.x, y: player.y, ownerId: player.heldBomb.ownerId };
          player.heldBomb = null;
          player.charging = false;
          explodeBomb(bomb, player.id);
          if (player.isEliminated) continue;
        }
      }

      if (player.isJumping) {
        const duration = CONFIG.JUMP_DURATION * (state.gravityFlipped ? 2 : 1);
        const height = CONFIG.JUMP_HEIGHT * (state.gravityFlipped ? 0.5 : 1);
        player.jumpTimer += dt;
        const progress = player.jumpTimer / duration;
        if (progress >= 1) { player.isJumping = false; player.jumpYOffset = 0; }
        else player.jumpYOffset = -height * Math.sin(Math.PI * progress);
      }

      let movement = { x: 0, y: 0 };
      if (player.freezeTimer <= 0 && player.stunned <= 0) movement = player.isHuman ? humanMovement(player) : botMovement(player, dt);
      if (Math.hypot(movement.x, movement.y) > 0.01) {
        player.facing = normalize(movement.x, movement.y);
        player.lastMove = player.facing;
      }
      let speed = CONFIG.PLAYER_SPEED * player.moveSpeedModifier;
      if (player.charging) speed *= 0.65;
      if (player.heldBomb && player.heldBomb.fuse < CONFIG.HOT_BOMB_CRITICAL) speed *= 0.7;
      if (player.dashTimer > 0) speed *= CONFIG.DASH_MULTIPLIER;
      if (player.slowTimer > 0) speed *= 1 - clamp(player.slowAmount, 0, 0.7);
      if (state.slowZones.some(zone => insideRect(player, zone, player.radius * 0.2))) speed *= 0.65;
      if (player.freezeTimer > 0 || player.stunned > 0) speed = 0;
      player.vx = movement.x * speed;
      player.vy = movement.y * speed;
      moveWithCollision(player, (player.vx + player.knockX) * dt, (player.vy + player.knockY) * dt);
      player.knockX *= Math.pow(0.02, dt);
      player.knockY *= Math.pow(0.02, dt);
      if (player.charging) player.charge = Math.min(CONFIG.THROW_CHARGE_MAX, player.charge + dt);

      if (isEchoActive() && Math.hypot(player.vx, player.vy) > 20) {
        player.echoMoveTimer -= dt;
        if (player.echoMoveTimer <= 0) {
          player.echoMoveTimer = 0.65;
          emitEcho(player.x, player.y, state.currentStage === 4 ? 80 : 70, player.id);
        }
      }

      if (currentMap().id === "kitchen" && !player.isJumping) {
        const safe = state.platforms.some(platform => dist(player, platform) < platform.r - player.radius * 0.3);
        if (!safe && player.hazardCooldown <= 0) {
          player.hazardCooldown = 0.5;
          applyDamage(player, 3, { damageType: "environment", ignoreJump: true, dropGold: false, label: "HOT!", color: "#ff723c" });
        }
      }
      if (player.dashTimer > 0 && Math.hypot(player.vx, player.vy) > 30 && Math.random() < dt * 24) {
        const life = 0.35;
        state.particles.push({ x: player.x - player.facing.x * 18, y: player.y - player.facing.y * 18,
          vx: -player.facing.x * 50, vy: -player.facing.y * 50, color: player.light, size: 5, life, maxLife: life, gravity: 0 });
      }
    }

    for (let first = 0; first < state.players.length; first++) for (let second = first + 1; second < state.players.length; second++) {
      const a = state.players[first];
      const b = state.players[second];
      if (a.isEliminated || b.isEliminated || a.isJumping || b.isJumping) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || 1;
      const minimum = a.radius + b.radius - 2;
      if (distance >= minimum) continue;
      const push = (minimum - distance) / 2;
      a.x -= dx / distance * push; a.y -= dy / distance * push;
      b.x += dx / distance * push; b.y += dy / distance * push;
      solveWorld(a); solveWorld(b);
    }
  }

  function updateForms() {
    for (const player of alivePlayers()) {
      const oldForm = player.currentForm;
      const [form2, form3, form4] = CONFIG.FORM_THRESHOLDS;
      const form = player.earnedGold >= form4 ? 4 : player.earnedGold >= form3 ? 3 : player.earnedGold >= form2 ? 2 : 1;
      player.currentForm = form;
      if (form === 4) { player.radius = CONFIG.PLAYER_RADIUS * 1.4; player.moveSpeedModifier = 1.15; player.damageReduction = 0.3; }
      else if (form === 3) { player.radius = CONFIG.PLAYER_RADIUS * 1.25; player.moveSpeedModifier = 1.1; player.damageReduction = 0.15; }
      else if (form === 2) { player.radius = CONFIG.PLAYER_RADIUS * 1.1; player.moveSpeedModifier = 1.05; player.damageReduction = 0.05; }
      else { player.radius = CONFIG.PLAYER_RADIUS; player.moveSpeedModifier = 1; player.damageReduction = 0; }
      if (form > oldForm) {
        player.emote = `FORM ${form}!`;
        player.emoteTimer = 1;
        addFloater(player.x, player.y - 58, `形态${form}升级！`, "#ffe66a", 21);
        burst(player.x, player.y, "#ffe66a", 22, 160, 6);
        sound("evolve");
      }
    }
  }

  function updateParticles(dt) {
    for (let index = state.particles.length - 1; index >= 0; index--) {
      const particle = state.particles[index];
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += particle.gravity * dt;
      particle.vx *= Math.pow(0.16, dt);
      if (particle.life <= 0) state.particles.splice(index, 1);
    }
    for (let index = state.floaters.length - 1; index >= 0; index--) {
      const floater = state.floaters[index];
      floater.life -= dt;
      floater.y -= 40 * dt;
      if (floater.life <= 0) state.floaters.splice(index, 1);
    }
  }

  function updateWorld(dt) {
    state.elapsed += dt;
    if (!state.isSuddenDeath) {
      state.roundTimer = Math.max(0, state.roundTimer - dt);
      state.roundElapsed += dt;
    } else {
      state.roundElapsed += dt;
    }
    state.mechanicNoticeTimer = Math.max(0, state.mechanicNoticeTimer - dt);
    updateMechanics(dt);
    if (state.phase === "round_result") { updateParticles(dt); return; }
    updatePlayers(dt);
    updatePushables(dt);
    updateBombs(dt);
    updateProjectiles(dt);
    updateZones(dt);
    updateCoins(dt);
    updateForms();
    checkSkillPurchaseReminder();
    maintainSpawns(dt);
    updateParticles(dt);
    state.screenShake *= Math.pow(0.04, dt);
    state.flash = Math.max(0, state.flash - dt * 2);
    checkRoundEnd();
  }

  function drawBackdrop() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#272039");
    gradient.addColorStop(1, "#100d1d");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let index = 0; index < 150; index++) {
      const x = index * 73 % W;
      const y = index * 137 % H;
      ctx.fillStyle = index % 3 ? "#f2d7a1" : "#ff6f61";
      ctx.fillRect(x, y, 1 + index % 3, 1 + index * 2 % 3);
    }
    ctx.restore();
  }

  function drawArena() {
    const map = currentMap();
    const image = getAsset(ASSET_PATHS.maps[map.id]);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.62)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 16;
    roundedRect(ctx, ARENA.x, ARENA.y, ARENA.w, ARENA.h, ARENA.radius);
    ctx.fillStyle = map.colors[0];
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundedRect(ctx, ARENA.x + 6, ARENA.y + 6, ARENA.w - 12, ARENA.h - 12, ARENA.radius - 6);
    ctx.clip();
    if (image) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(image, ARENA.x + 6, ARENA.y + 6, ARENA.w - 12, ARENA.h - 12);
      const depth = ctx.createLinearGradient(0, ARENA.y, 0, ARENA.y + ARENA.h);
      depth.addColorStop(0, "rgba(255,245,205,.13)");
      depth.addColorStop(0.52, "rgba(255,255,255,0)");
      depth.addColorStop(1, "rgba(10,4,18,.25)");
      ctx.fillStyle = depth;
      ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
    } else {
      const fallback = ctx.createLinearGradient(ARENA.x, ARENA.y, ARENA.x + ARENA.w, ARENA.y + ARENA.h);
      fallback.addColorStop(0, map.colors[1]);
      fallback.addColorStop(1, map.colors[0]);
      ctx.fillStyle = fallback;
      ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
    }
    ctx.restore();
    ctx.strokeStyle = map.colors[2];
    ctx.lineWidth = 6;
    roundedRect(ctx, ARENA.x + 3, ARENA.y + 3, ARENA.w - 6, ARENA.h - 6, ARENA.radius - 3);
    ctx.stroke();
  }

  function drawMapFeatures() {
    const map = currentMap();
    for (const zone of state.slowZones) {
      ctx.save();
      ctx.globalAlpha = getAsset(ASSET_PATHS.maps[map.id]) ? 0.14 : 0.34;
      ctx.fillStyle = map.id === "garden" ? "#d95e9d" : "#d8a133";
      roundedRect(ctx, zone.x, zone.y, zone.w, zone.h, 17);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,244,193,.42)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    for (const zone of state.hidingZones) {
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = map.id === "ballroom" ? "#10101d" : map.id === "garden" ? "#48b66c" : "#e8e4dd";
      roundedRect(ctx, zone.x, zone.y, zone.w, zone.h, 18);
      ctx.fill();
      ctx.restore();
    }
    if (map.id === "kitchen") {
      ctx.save();
      ctx.fillStyle = "rgba(255,74,25,.24)";
      for (let index = 0; index < 24; index++) {
        const x = ARENA.x + 20 + index * 157 % (ARENA.w - 40);
        const y = ARENA.y + 20 + index * 83 % (ARENA.h - 40);
        ctx.beginPath();
        ctx.arc(x, y, 6 + Math.sin(state.elapsed * 4 + index) * 2, 0, TAU);
        ctx.fill();
      }
      for (const platform of state.platforms) {
        ctx.beginPath();
        ctx.arc(platform.x, platform.y, platform.r, 0, TAU);
        ctx.strokeStyle = "rgba(255,230,174,.25)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  function drawObstacle(obstacle) {
    const hasArt = Boolean(getAsset(ASSET_PATHS.maps[currentMap().id]));
    ctx.save();
    ctx.globalAlpha = hasArt ? 0.16 : 1;
    ctx.shadowColor = hasArt ? "transparent" : "rgba(0,0,0,.45)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 7;
    if (obstacle.type === "circle") {
      ctx.fillStyle = currentMap().id === "garden" ? "#3f8061" : "#557b8c";
      ctx.strokeStyle = "rgba(255,255,255,.28)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(obstacle.x, obstacle.y, obstacle.r, 0, TAU);
      ctx.fill(); ctx.stroke();
    } else {
      roundedRect(ctx, obstacle.x, obstacle.y, obstacle.w, obstacle.h, obstacle.radius);
      ctx.fillStyle = currentMap().id === "garden" ? "#39734a" : currentMap().id === "kitchen" ? "#665d55" : "#6a4c8f";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,245,215,.38)";
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPushable(lid) {
    ctx.save();
    ctx.translate(lid.x, lid.y);
    ctx.rotate(state.elapsed * 0.25 + lid.x * 0.01);
    ctx.fillStyle = "#928b83";
    ctx.strokeStyle = "#24202a";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, lid.r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#d8d0c3"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, lid.r * 0.62, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function drawCoverOverlays() {
    const map = currentMap();
    for (const zone of state.hidingZones) {
      ctx.save();
      ctx.globalAlpha = map.id === "garden" ? 0.28 : map.id === "kitchen" ? 0.26 + Math.sin(state.elapsed * 4) * 0.04 : 0.24;
      ctx.fillStyle = map.id === "ballroom" ? "#241631" : map.id === "garden" ? "#2f9b57" : "#eee8de";
      roundedRect(ctx, zone.x, zone.y + zone.h * 0.45, zone.w, zone.h * 0.55, 14);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawArenaFrontRim() {
    const y = ARENA.y + ARENA.h - 13;
    const rim = ctx.createLinearGradient(0, y, 0, y + 22);
    rim.addColorStop(0, "rgba(255,240,183,.24)");
    rim.addColorStop(0.2, "rgba(45,25,36,.48)");
    rim.addColorStop(1, "rgba(8,5,15,.82)");
    ctx.fillStyle = rim;
    roundedRect(ctx, ARENA.x + 8, y, ARENA.w - 16, 19, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,226,145,.45)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ARENA.x + 24, y); ctx.lineTo(ARENA.x + ARENA.w - 24, y); ctx.stroke();
  }

  function drawCoin(coin) {
    const bob = Math.sin(state.elapsed * 5 + coin.bob) * 3;
    ctx.save();
    ctx.translate(coin.x, coin.y + bob);
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath(); ctx.ellipse(0, 10, 10, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = coin.countsTowardEarned ? "#ffd84d" : "#ffbf45";
    ctx.strokeStyle = "#fff1a1";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#a86f1d";
    ctx.font = "1000 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 1);
    ctx.restore();
  }

  function drawBomb(bomb) {
    const meta = BOMB_META[bomb.type];
    const bob = bomb.isFlying ? 0 : Math.sin(state.elapsed * 5 + bomb.bob) * 4;
    const critical = bomb.active && bomb.fuse <= CONFIG.HOT_BOMB_CRITICAL;
    ctx.save();
    ctx.translate(bomb.x, bomb.y + bob);
    ctx.rotate(bomb.isFlying ? state.elapsed * bomb.spin : 0);
    ctx.shadowColor = critical ? "#fff56d" : meta.color;
    ctx.shadowBlur = critical ? 28 : bomb.isFlying ? 14 : 20;
    ctx.fillStyle = critical && Math.sin(state.elapsed * 24) > 0 ? "#fff06b" : meta.color;
    ctx.strokeStyle = "#1e1930";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, bomb.radius, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#242034";
    ctx.beginPath(); ctx.moveTo(7, -10); ctx.quadraticCurveTo(13, -23, 21, -19); ctx.stroke();
    ctx.fillStyle = Math.sin(state.elapsed * 18) > 0 ? "#fff36b" : "#ff784e";
    ctx.beginPath(); ctx.arc(22, -20, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawProjectile(projectile) {
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.rotate(Math.atan2(projectile.vy, projectile.vx));
    ctx.shadowColor = projectile.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = projectile.color;
    ctx.strokeStyle = "#21162d";
    ctx.lineWidth = 2;
    if (projectile.kind === "card") {
      roundedRect(ctx, -10, -6, 20, 12, 3); ctx.fill(); ctx.stroke();
    } else if (projectile.kind === "wheel") {
      ctx.beginPath(); ctx.arc(0, 0, projectile.radius, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "white"; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, projectile.radius, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawZones() {
    for (const zone of state.zones) {
      const owner = getPlayer(zone.ownerId);
      const x = zone.kind === "channel" ? owner?.x ?? zone.x : zone.x;
      const y = zone.kind === "channel" ? owner?.y ?? zone.y : zone.y;
      ctx.save();
      ctx.globalAlpha = 0.18 + 0.12 * Math.sin(state.elapsed * 7 + zone.id);
      ctx.fillStyle = zone.color;
      ctx.strokeStyle = zone.color;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(x, y, zone.radius, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function drawBombWarnings() {
    for (const warning of state.bombWarnings) {
      const progress = 1 - warning.timer / warning.maxTimer;
      const pulse = 0.45 + progress * 0.4 + Math.sin(state.elapsed * (9 + progress * 20)) * 0.12;
      ctx.save();
      ctx.fillStyle = `rgba(255,45,35,${0.12 + progress * 0.2})`;
      ctx.strokeStyle = `rgba(255,235,130,${clamp(pulse, 0.2, 1)})`;
      ctx.lineWidth = 3 + progress * 4;
      ctx.beginPath(); ctx.arc(warning.x, warning.y, warning.radius * (1 - progress * 0.15), 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffef9a";
      ctx.beginPath(); ctx.arc(warning.x, warning.y, 5 + progress * 6, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  function drawAim(player) {
    if (!player.charging) return;
    const length = 60 + player.charge * 90;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.78)";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(player.x, player.y + player.jumpYOffset);
    ctx.lineTo(player.x + player.facing.x * length, player.y + player.jumpYOffset + player.facing.y * length);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = player.charge >= 1 ? "#ff5d64" : "#ffe66a";
    ctx.beginPath();
    ctx.arc(player.x + player.facing.x * length, player.y + player.jumpYOffset + player.facing.y * length, 6, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawCooldownIcon(x, y, radius, label, cooldown, maximum, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = cooldown <= 0 ? color : "#4f4b58";
    ctx.strokeStyle = "#17131f";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.fill(); ctx.stroke();
    if (cooldown > 0) {
      const progress = clamp(cooldown / Math.max(0.01, maximum), 0, 1);
      ctx.fillStyle = "rgba(10,8,16,.72)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + progress * TAU); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "white"; ctx.font = "1000 8px ui-monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(Math.ceil(cooldown), 0, 1);
    } else {
      ctx.fillStyle = "white"; ctx.font = "1000 10px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, 0, 1);
    }
    ctx.restore();
  }

  function drawPlayer(player) {
    if (player.isEliminated) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.translate(player.x, player.y);
      ctx.fillStyle = "#272336";
      roundedRect(ctx, -25, -28, 50, 56, 13); ctx.fill();
      ctx.strokeStyle = player.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(12, 11); ctx.moveTo(12, -11); ctx.lineTo(-12, 11); ctx.stroke();
      ctx.fillStyle = "white"; ctx.font = "900 10px Microsoft YaHei"; ctx.textAlign = "center"; ctx.fillText("旁观", 0, 43);
      ctx.restore();
      return;
    }
    const y = player.y + player.jumpYOffset;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#000";
    const shadowScale = 1 - Math.min(0.45, Math.abs(player.jumpYOffset) / 180);
    ctx.beginPath(); ctx.ellipse(player.x, player.y + player.radius, (player.radius + 4) * shadowScale, 8 * shadowScale, 0, 0, TAU); ctx.fill();
    ctx.restore();
    if (player.currentForm >= 2) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = player.currentForm === 4 ? "#ffe66a" : player.light;
      ctx.lineWidth = player.currentForm === 4 ? 9 : 6;
      ctx.beginPath(); ctx.arc(player.x, y, player.radius + 8, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = player.invisibleTimer > 0 ? 0.16 : 1;
    ctx.translate(player.x, y);
    ctx.scale(1 + player.squash, 1 - player.squash * 0.5);
    ctx.shadowColor = player.freezeTimer > 0 ? "#dffcff" : player.color;
    ctx.shadowBlur = player.freezeTimer > 0 ? 18 : 8;
    const sprite = getAsset(getCharacterAssetPath(player.characterId));
    if (sprite) {
      const spriteSize = player.radius * 3.65;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprite, -spriteSize / 2, -spriteSize * 0.58, spriteSize, spriteSize);
    } else {
      ctx.fillStyle = player.color;
      ctx.strokeStyle = player.dark;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "white";
      ctx.font = `900 ${Math.max(15, player.radius)}px Georgia`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(player.icon, 0, 1);
    }
    if (player.freezeTimer > 0) {
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#bdeeff";
      ctx.beginPath(); ctx.arc(0, 0, player.radius * 1.25, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.fillStyle = "rgba(12,10,26,.84)";
    roundedRect(ctx, player.x - 27, y - player.radius - 16, 54, 6, 3); ctx.fill();
    ctx.fillStyle = player.hp > 45 ? "#6fe58c" : player.hp > 20 ? "#ffd456" : "#ff5864";
    roundedRect(ctx, player.x - 27, y - player.radius - 16, 54 * player.hp / player.maxHp, 6, 3); ctx.fill();
    ctx.fillStyle = "rgba(11,9,24,.84)";
    roundedRect(ctx, player.x - 35, y + player.radius + 5, 70, 18, 9); ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "900 11px Microsoft YaHei";
    ctx.textAlign = "center";
    ctx.fillText(isEchoActive() ? `P${player.id + 1} · ???` : player.name, player.x, y + player.radius + 18);
    if (player.emoteTimer > 0) {
      ctx.globalAlpha = clamp(player.emoteTimer * 3, 0, 1);
      ctx.font = "1000 14px Microsoft YaHei";
      const width = Math.max(48, ctx.measureText(player.emote).width + 18);
      ctx.fillStyle = "white";
      roundedRect(ctx, player.x - width / 2, y - player.radius - 48, width, 27, 12); ctx.fill();
      ctx.fillStyle = "#211a34";
      ctx.fillText(player.emote, player.x, y - player.radius - 29);
    }
    ctx.restore();
    if (player.heldBomb) {
      const meta = BOMB_META[player.heldBomb.type];
      const critical = player.heldBomb.fuse <= CONFIG.HOT_BOMB_CRITICAL;
      ctx.save();
      ctx.translate(player.x + player.radius + 9, y - player.radius - 5);
      ctx.shadowColor = critical ? "#fff36b" : meta.color;
      ctx.shadowBlur = critical ? 18 : 7;
      ctx.fillStyle = critical && Math.sin(state.elapsed * 24) > 0 ? "#fff36b" : meta.color;
      ctx.strokeStyle = "#201a31"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "white"; ctx.font = "1000 9px ui-monospace"; ctx.textAlign = "center"; ctx.fillText(player.heldBomb.fuse.toFixed(1), 0, -16);
      ctx.restore();
    }
    if (player.charging) {
      ctx.fillStyle = "rgba(12,10,26,.85)";
      roundedRect(ctx, player.x - 30, y + player.radius + 28, 60, 8, 4); ctx.fill();
      ctx.fillStyle = player.charge >= 1 ? "#ff5864" : "#ffe66a";
      roundedRect(ctx, player.x - 28, y + player.radius + 30, 56 * player.charge, 4, 2); ctx.fill();
    }
  }

  function drawParticles(includeFloaters = true) {
    if (!includeFloaters) {
      for (const particle of state.particles) {
        ctx.save();
        ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
        ctx.fillStyle = particle.color;
        ctx.translate(particle.x, particle.y);
        ctx.rotate((particle.x + particle.y) * 0.03);
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
        ctx.restore();
      }
      return;
    }
    for (const floater of state.floaters) {
      ctx.save();
      ctx.globalAlpha = clamp(floater.life / floater.maxLife, 0, 1);
      ctx.font = `1000 ${floater.size}px Microsoft YaHei`;
      ctx.textAlign = "center";
      ctx.strokeStyle = "#17122b";
      ctx.lineWidth = 5;
      ctx.strokeText(floater.text, floater.x, floater.y);
      ctx.fillStyle = floater.color;
      ctx.fillText(floater.text, floater.x, floater.y);
      ctx.restore();
    }
  }

  function drawLavaFloor() {
    if (!isLavaActive() || !state.lavaCells.length) return;
    const cellWidth = ARENA.w / 8;
    const cellHeight = ARENA.h / 6;
    ctx.save();
    for (const cell of state.lavaCells) {
      const x = ARENA.x + cell.col * cellWidth;
      const y = ARENA.y + cell.row * cellHeight;
      if (cell.phase === "warning") {
        const pulse = .22 + Math.abs(Math.sin(state.elapsed * 13)) * .3;
        ctx.fillStyle = `rgba(255,205,32,${pulse})`;
        ctx.fillRect(x + 2, y + 2, cellWidth - 4, cellHeight - 4);
        ctx.strokeStyle = "rgba(255,242,92,.95)";
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]);
        ctx.strokeRect(x + 5, y + 5, cellWidth - 10, cellHeight - 10);
        ctx.setLineDash([]);
      } else {
        const gradient = ctx.createLinearGradient(x, y, x, y + cellHeight);
        gradient.addColorStop(0, "rgba(255,76,20,.72)");
        gradient.addColorStop(1, "rgba(129,16,8,.82)");
        ctx.fillStyle = gradient;
        ctx.fillRect(x + 1, y + 1, cellWidth - 2, cellHeight - 2);
        ctx.strokeStyle = "rgba(255,157,38,.9)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, cellWidth - 6, cellHeight - 6);
        ctx.fillStyle = "rgba(255,224,78,.7)";
        for (let spark = 0; spark < 3; spark++) {
          const sx = x + ((cell.col * 37 + cell.row * 19 + spark * 29) % 83) / 83 * cellWidth;
          const sy = y + ((cell.row * 31 + cell.col * 23 + spark * 17) % 71) / 71 * cellHeight;
          ctx.beginPath(); ctx.arc(sx, sy, 3 + spark, 0, TAU); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawSuddenOverlay() {
    if (!state.suddenZone) return;
    const zone = state.suddenZone;
    ctx.save();
    ctx.fillStyle = "rgba(125,18,22,.18)";
    ctx.beginPath();
    ctx.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
    ctx.arc(zone.x, zone.y, zone.radius, 0, TAU, true);
    ctx.fill("evenodd");
    ctx.strokeStyle = "#ff5a52";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(zone.x, zone.y, zone.radius, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function drawGravityOverlay() {
    if (!isGravityActive()) return;
    if (state.gravityFlipped) {
      ctx.fillStyle = "rgba(146,55,255,.11)";
      ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
    } else if (state.gravityMode.startsWith("warning")) {
      ctx.fillStyle = `rgba(255,180,75,${0.06 + Math.sin(state.elapsed * 12) * 0.035})`;
      ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
    }
  }

  function drawEchoOverlay() {
    if (!isEchoActive()) return;
    ctx.save();
    for (const echo of state.echoes) {
      const alpha = clamp(echo.life / echo.maxLife, 0, 1);
      ctx.strokeStyle = `rgba(102,235,255,${alpha * .72})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(echo.x, echo.y, echo.radius, 0, TAU); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${alpha * .28})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(echo.x, echo.y, Math.max(4, echo.radius - 8), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  function renderGameGuides() {
    const humans = state.players.filter(player => player.isHuman && (state.lobbyMode !== "network" || player.id === network.localSlot));
    gameKeyGuide.classList.toggle("game-key-guide--collapsed", state.keyGuideCollapsed);
    gameKeyGuideToggle.textContent = state.keyGuideCollapsed ? "键位 +" : "键位 −";
    gameKeyGuideContent.innerHTML = humans.map(player => {
      const control = state.lobbyMode === "network" ? CONTROLS[0] : player.controls;
      const skills = characterSkills(player);
      if (control.type === "gamepad") return `<div class="guide-player" style="--guide-color:${player.color}"><b>${player.id + 1}P ${player.name}</b><span>移动 左摇杆　跳 A　投 RT</span><span>冲刺 LB　技能 X / Y / B</span><span>购技 View/Select 或 Tab</span></div>`;
      const movement = control === CONTROLS[0] ? "WASD" : control === CONTROLS[1] ? "方向键" : "IJKL";
      return `<div class="guide-player" style="--guide-color:${player.color}"><b>${player.id + 1}P ${player.name}</b><span>移动 ${movement}　跳 ${readableKey(control.jump)}</span><span>投 ${readableKey(control.throw)}　冲刺 ${readableKey(control.dash)}</span><span>${readableKey(control.skills[0])} ${skills[0].name}</span><span>${readableKey(control.skills[1])} ${skills[1].name}</span><span>${readableKey(control.skills[2])} ${skills[2].name}</span><span>Tab 打开技能工坊</span></div>`;
    }).join("");
    const level = currentLevel();
    const guide = LEVEL_GUIDES[state.currentStage];
    gameStageGuide.innerHTML = `<b>${level.icon} 第${state.currentStage + 1}关 · ${level.name}</b><span>${guide.goal}</span><span>${guide.mechanics}</span>`;
  }

  function drawHUD() {
    if (!state.players.length || state.phase === "menu") return;
    const count = state.players.length;
    const gap = 8;
    const boxW = Math.min(232, (W - 24 - gap * (count - 1)) / count);
    const startX = (W - (boxW * count + gap * (count - 1))) / 2;
    state.players.forEach((player, index) => {
      const x = startX + index * (boxW + gap);
      ctx.save();
      ctx.globalAlpha = player.isEliminated ? 0.48 : 1;
      ctx.fillStyle = "rgba(20,17,41,.95)";
      roundedRect(ctx, x, 8, boxW, 82, 14); ctx.fill();
      ctx.strokeStyle = player.isEliminated ? "#625d73" : player.color;
      ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = player.color;
      ctx.beginPath(); ctx.arc(x + 22, 31, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = "white"; ctx.font = "900 11px Microsoft YaHei"; ctx.textAlign = "left";
      ctx.fillText(`${index + 1}P ${player.name}${player.isHuman ? "" : " BOT"}`, x + 42, 26);
      ctx.fillStyle = "#ffe166"; ctx.font = "1000 14px Microsoft YaHei";
      ctx.fillText(`◉${player.spendableGold}  Σ${player.earnedGold}  ${"♛".repeat(player.crowns) || "♛0"}`, x + 42, 45);
      ctx.fillStyle = "rgba(255,255,255,.12)"; roundedRect(ctx, x + 11, 52, boxW - 22, 8, 4); ctx.fill();
      ctx.fillStyle = player.hp > 45 ? "#72e98f" : player.hp > 20 ? "#ffd456" : "#ff5964";
      roundedRect(ctx, x + 11, 52, (boxW - 22) * player.hp / player.maxHp, 8, 4); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "800 8px ui-monospace"; ctx.fillText(player.isEliminated ? "旁观" : `${player.hp} HP · FORM ${player.currentForm}`, x + 12, 73);
      const skills = characterSkills(player);
      player.skillSlots.forEach((slot, slotIndex) => {
        const iconX = x + boxW - 58 + slotIndex * 20;
        drawCooldownIcon(iconX, 70, 8, slot.level ? skills[slotIndex].icon : "×", slot.cooldown, skills[slotIndex].cooldown, slot.level ? player.color : "#55505f");
        ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = "800 7px ui-monospace"; ctx.textAlign = "center";
        ctx.fillText(slot.level ? `L${slot.level}` : "--", iconX, 86);
      });
      ctx.restore();
    });

    const settled = state.phase === "round_result";
    const phaseName = settled ? "本关已结算" : state.isSuddenDeath ? "突然死亡" : state.isTiebreaker ? "最终加赛" : `第 ${state.currentStage + 1} / ${LEVELS.length} 关`;
    const phaseTime = settled ? "即将进入下一关" : state.isSuddenDeath ? formatTime(Math.max(0, (state.suddenZone?.maxTime || 35) - (state.suddenZone?.elapsed || 0))) : formatTime(state.roundTimer);
    ctx.textAlign = "center";
    ctx.font = "1000 22px Microsoft YaHei";
    ctx.strokeStyle = "#14102a";
    ctx.lineWidth = 8;
    ctx.strokeText(`${phaseName} · ${phaseTime}`, W / 2, 115);
    ctx.fillStyle = state.isSuddenDeath && !settled ? "#ff6259" : "white";
    ctx.fillText(`${phaseName} · ${phaseTime}`, W / 2, 115);
    ctx.fillStyle = "rgba(255,255,255,.76)";
    ctx.font = "800 10px Microsoft YaHei";
    ctx.fillText(`${currentLevel().icon} ${currentLevel().name} · ${currentLevel().subtitle} · ${alivePlayers().length}人存活`, W / 2, 131);
    ctx.fillStyle = "rgba(255,238,151,.82)";
    ctx.fillText("按 Tab 打开技能工坊并手动购买/升级　形态看Σ累计金币　普通烫手炸弹五关常驻", W / 2, 674);
    const humans = state.players.filter(player => player.isHuman);
    ctx.textAlign = "left";
    ctx.font = "800 8px Microsoft YaHei";
    humans.forEach((player, index) => {
      ctx.fillStyle = player.color;
      ctx.fillText(`${player.id + 1}P`, 30 + index * 245, 695);
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.fillText(player.controls.label, 52 + index * 245, 695);
    });
  }

  function formatTime(seconds) {
    const whole = Math.max(0, Math.ceil(seconds));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  }

  function drawCountdown() {
    if (state.phase !== "countdown") return;
    const value = Math.ceil(state.phaseTimer - 0.2);
    const text = value > 0 ? String(value) : "GO!";
    ctx.save();
    ctx.fillStyle = "rgba(10,8,28,.42)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "#251a4c";
    ctx.lineWidth = 17;
    ctx.font = `1000 ${value > 0 ? 140 : 92}px Microsoft YaHei`;
    ctx.strokeText(text, W / 2, H / 2);
    ctx.fillStyle = value > 0 ? "#ffe15a" : "white";
    ctx.fillText(text, W / 2, H / 2);
    ctx.restore();
  }

  function drawRoundResult() {
    if (state.phase !== "round_result") return;
    const winner = getPlayer(state.roundWinnerId);
    ctx.save();
    ctx.fillStyle = "rgba(10,7,24,.7)";
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.strokeStyle = "#22143f";
    ctx.lineWidth = 12;
    ctx.font = "1000 54px Microsoft YaHei";
    const title = winner ? `${winner.name} 赢得${state.isTiebreaker ? "加赛" : `第${state.currentStage + 1}关`}！` : "全员淘汰 · 本关重开";
    ctx.strokeText(title, W / 2, 300);
    ctx.fillStyle = winner?.color || "#ff6570";
    ctx.fillText(title, W / 2, 300);
    ctx.font = "1000 28px Microsoft YaHei";
    ctx.fillStyle = "#ffe166";
    ctx.fillText(state.isTiebreaker && winner ? "总冠军诞生" : winner ? `皇冠 +1　当前 ${winner.crowns} 枚` : "皇冠保持不变", W / 2, 350);
    ctx.font = "800 18px Microsoft YaHei";
    ctx.fillStyle = "rgba(255,255,255,.82)";
    ctx.fillText(state.players.map(player => `${player.id + 1}P ${"♛".repeat(player.crowns) || "0"}`).join("　"), W / 2, 392);
    ctx.restore();
  }

  function drawMechanicNotice() {
    if (state.mechanicNoticeTimer <= 0 || state.phase === "round_result") return;
    ctx.save();
    ctx.globalAlpha = clamp(state.mechanicNoticeTimer, 0, 1);
    ctx.font = "1000 25px Microsoft YaHei";
    ctx.textAlign = "center";
    const width = ctx.measureText(state.mechanicNotice).width + 44;
    ctx.fillStyle = "rgba(18,12,35,.86)";
    roundedRect(ctx, W / 2 - width / 2, 142, width, 44, 20); ctx.fill();
    ctx.strokeStyle = state.mechanicNoticeColor || "white"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = state.mechanicNoticeColor || "white";
    ctx.fillText(state.mechanicNotice, W / 2, 173);
    ctx.restore();
  }

  function render() {
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    ctx.globalAlpha = 1;
    drawBackdrop();
    const shakeX = state.screenShake > 0.2 ? rand(-state.screenShake, state.screenShake) : 0;
    const shakeY = state.screenShake > 0.2 ? rand(-state.screenShake, state.screenShake) : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawArena();
    drawMapFeatures();
    drawLavaFloor();
    state.coins.forEach(drawCoin);
    drawZones();
    drawBombWarnings();
    obstacles.forEach(drawObstacle);
    state.pushables.forEach(drawPushable);
    state.bombs.forEach(drawBomb);
    state.projectiles.forEach(drawProjectile);
    state.players.forEach(drawAim);
    [...state.players].sort((a, b) => a.y - b.y).forEach(drawPlayer);
    drawCoverOverlays();
    drawParticles(false);
    drawArenaFrontRim();
    drawSuddenOverlay();
    drawGravityOverlay();
    drawEchoOverlay();
    drawParticles(true);
    ctx.restore();
    drawHUD();
    drawMechanicNotice();
    drawCountdown();
    drawRoundResult();
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255,245,215,${state.flash})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function pollSelectionGamepads() {
    if (!state.selectionPadPrev) state.selectionPadPrev = [[], []];
    if (state.phase === "character_select") {
      const playerIndex = currentCharacterPlayerIndex();
      if (playerIndex < 2) return;
      const control = CONTROLS[playerIndex];
      const gamepad = connectedGamepads()[control.gamepadIndex];
      if (!gamepad) return;
      const current = gamepad.buttons.map((_, index) => gamepadButton(gamepad, index));
      const previous = state.selectionPadPrev[control.gamepadIndex] || [];
      const left = gamepadButton(gamepad, 14);
      const right = gamepadButton(gamepad, 15);
      if (left && !previous[14]) setCharacterChoice(playerIndex, (state.characterChoices[playerIndex] + CHARACTERS.length - 1) % CHARACTERS.length);
      if (right && !previous[15]) setCharacterChoice(playerIndex, (state.characterChoices[playerIndex] + 1) % CHARACTERS.length);
      if (current[0] && !previous[0]) confirmCharacterPlayer(playerIndex);
      state.selectionPadPrev[control.gamepadIndex] = current;
      if ((left && !previous[14]) || (right && !previous[15])) renderSelection();
    }
  }

  function frame(now) {
    const dt = Math.min(0.033, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.remove("toast--visible");
    }
    if (state.phase === "skill_shop") {
      const gamepad = connectedGamepads()[0];
      const pressed = gamepadButton(gamepad, 8);
      if (pressed && !state.skillShopPadPrev) closeSkillShop();
      state.skillShopPadPrev = pressed;
    } else state.skillShopPadPrev = false;
    pollSelectionGamepads();
    sendNetworkInput(dt);
    if (state.phase === "countdown") {
      if (!(state.lobbyMode === "network" && !network.isHost)) {
        state.phaseTimer -= dt;
        updateParticles(dt);
        if (state.phaseTimer <= 0) beginPlaying();
      }
    } else if (["playing", "sudden_death"].includes(state.phase)) {
      if (!(state.lobbyMode === "network" && !network.isHost)) {
        let remaining = dt * SIMULATION_SPEED;
        while (remaining > 0 && ["playing", "sudden_death"].includes(state.phase)) {
          const step = Math.min(0.033, remaining);
          updateWorld(step);
          remaining -= step;
        }
      }
    } else if (state.phase === "round_result") {
      if (!(state.lobbyMode === "network" && !network.isHost)) {
        state.phaseTimer -= dt;
        updateParticles(dt);
        if (state.phaseTimer <= 0) advanceAfterRound();
      }
    } else if (state.phase === "ended") updateParticles(dt);
    broadcastNetworkState(dt);
    render();
    requestAnimationFrame(frame);
  }

  function handleSelectionInput(code) {
    if (state.phase === "map_select") {
      if (["Digit1", "Numpad1"].includes(code)) state.mapChoice = 0;
      else if (["Digit2", "Numpad2"].includes(code)) state.mapChoice = 1;
      else if (["Digit3", "Numpad3"].includes(code)) state.mapChoice = 2;
      else if (code === "Space" || code === "Enter") { state.phase = "character_select"; sound("select"); }
      else return false;
      renderSelection();
      return true;
    }
    if (state.phase === "character_select") {
      let handled = false;
      for (let index = 0; index < Math.min(2, humanCount); index++) {
        const control = CONTROLS[index];
        if (!state.characterConfirmed[index] && (code === control.left || code === control.right)) {
          const delta = code === control.left ? -1 : 1;
          setCharacterChoice(index, (state.characterChoices[index] + delta + CHARACTERS.length) % CHARACTERS.length);
          handled = true;
        }
        const confirmCode = index === 0 ? "Space" : "Enter";
        if (code === confirmCode && !state.characterConfirmed[index]) return confirmCharacterPlayer(index);
      }
      if (handled) renderSelection();
      return handled;
    }
    return false;
  }

  function openGameMenu() {
    const allowed = ["briefing", "stage_intro", "countdown", "playing", "sudden_death", "round_result", "skill_shop", "skill_reminder"];
    if (!allowed.includes(state.phase)) return false;
    state.pauseReturnPhase = state.phase;
    state.phase = "paused";
    keys.clear();
    pauseEyebrow.textContent = state.lobbyMode === "network" ? "联机游戏菜单" : "游戏菜单";
    pauseTitle.textContent = "要继续，还是先返回？";
    pauseHint.textContent = "返回准备大厅会放弃当前这局，但不会刷新网页或改变访问链接。";
    pauseRoomButton.textContent = state.lobbyMode === "network" && network.room ? "返回当前房间" : "返回准备大厅";
    pauseRoomButton.disabled = false;
    pauseExitButton.disabled = false;
    pauseNetworkNote.hidden = !(state.lobbyMode === "network" && network.room);
    setScreen(pauseScreen, true);
    gameSessionButton.hidden = true;
    return true;
  }

  function resumeFromGameMenu() {
    if (state.phase !== "paused") return false;
    const fallback = state.lobbyMode === "network" && !network.isHost ? state.networkWorldPhase : "playing";
    state.phase = state.pauseReturnPhase || fallback || "playing";
    state.pauseReturnPhase = null;
    setScreen(pauseScreen, false);
    gameSessionButton.hidden = false;
    keys.clear();
    return true;
  }

  function togglePause() {
    if (state.phase === "paused") return resumeFromGameMenu();
    return openGameMenu();
  }

  document.querySelectorAll("#humanPicker .count-button").forEach(button => button.addEventListener("click", () => {
    humanCount = Number(button.dataset.count);
    state.lobbyMode = "local";
    state.lobbyActivePlayer = Math.min(state.lobbyActivePlayer, humanCount - 1);
    state.lobbyReady = [false, false, false, false];
    state.characterChoices = [0, 1, 2, 3];
    renderLobby();
  }));

  startButton.addEventListener("click", startGame);
  replayButton.addEventListener("click", () => state.lobbyMode === "network" && network.room ? requestReturnToRoom() : startGame());
  menuButton.addEventListener("click", returnToMenu);
  homeOptionsButton.addEventListener("click", () => { homeHelp.hidden = !homeHelp.hidden; sound("select"); });
  homeQuitButton.addEventListener("click", () => showToast("浏览器版请直接关闭页面；进度不会写入本地", "#ffd36a", 2.4));
  lobbyBackButton.addEventListener("click", returnToMenu);
  gameSessionButton.addEventListener("click", openGameMenu);
  pauseResumeButton.addEventListener("click", resumeFromGameMenu);
  pauseRoomButton.addEventListener("click", requestReturnToRoom);
  pauseExitButton.addEventListener("click", returnToMenu);
  lobbyStartButton.addEventListener("click", launchFromLobby);
  skillShopCloseButton.addEventListener("click", closeSkillShop);
  networkCreateButton.addEventListener("click", createNetworkRoom);
  networkJoinButton.addEventListener("click", joinNetworkRoom);
  briefingStartButton.addEventListener("click", () => confirmBriefing());
  stageIntroStartButton.addEventListener("click", () => beginStageFromIntro());
  skillReminderBuyButton.addEventListener("click", acceptSkillReminder);
  skillReminderExitButton.addEventListener("click", () => closeSkillReminder(true));
  gameKeyGuideToggle.addEventListener("click", () => { state.keyGuideCollapsed = !state.keyGuideCollapsed; renderGameGuides(); });
  briefingPlayerTabs.addEventListener("click", event => {
    const button = event.target.closest("[data-briefing-player]");
    if (!button) return;
    state.briefingPlayerId = Number(button.dataset.briefingPlayer);
    sound("select");
    renderBriefing();
  });

  document.querySelector("#modePicker").addEventListener("click", event => {
    const button = event.target.closest("[data-mode]");
    if (!button || state.phase !== "lobby") return;
    if (state.lobbyMode === "network" && button.dataset.mode !== "network") leaveCurrentNetworkRoom();
    state.lobbyMode = button.dataset.mode;
    humanCount = state.lobbyMode === "ai" || state.lobbyMode === "network" ? 1 : Math.max(2, humanCount);
    state.lobbyActivePlayer = 0;
    state.lobbyReady = [false, false, false, false];
    state.characterChoices = [0, 1, 2, 3];
    sound("select");
    renderLobby();
  });

  lobbyScreen.addEventListener("click", event => {
    if (state.phase !== "lobby") return;
    if (state.lobbyMode === "network") {
      const readyButton = event.target.closest("[data-network-ready]");
      if (readyButton) {
        const member = network.room?.players?.find(player => player.slot === network.localSlot);
        networkSend({ type: "room_action", action: "ready", value: !member?.ready });
        return;
      }
      const mapButton = event.target.closest("[data-network-map]");
      if (mapButton && network.isHost) { networkSend({ type: "room_action", action: "map", value: Number(mapButton.dataset.networkMap) }); return; }
      const characterButton = event.target.closest("[data-network-character]");
      if (characterButton && !characterButton.disabled) { networkSend({ type: "room_action", action: "character", value: Number(characterButton.dataset.networkCharacter) }); return; }
      return;
    }
    const readyButton = event.target.closest("[data-ready]");
    if (readyButton) {
      const index = Number(readyButton.dataset.ready);
      state.lobbyReady[index] = !state.lobbyReady[index];
      state.lobbyActivePlayer = index;
      sound("select");
      renderLobby();
      return;
    }
    const seat = event.target.closest("[data-seat]");
    if (seat) {
      const index = Number(seat.dataset.seat);
      if (index < humanCount) { state.lobbyActivePlayer = index; sound("select"); renderLobby(); }
      return;
    }
    const mapButton = event.target.closest("[data-lobby-map]");
    if (mapButton) {
      state.mapChoice = Number(mapButton.dataset.lobbyMap);
      state.lobbyReady = [false, false, false, false];
      sound("select");
      renderLobby();
      return;
    }
    const characterButton = event.target.closest("[data-lobby-character]");
    if (characterButton && !characterButton.disabled) {
      const index = Number(characterButton.dataset.lobbyCharacter);
      const owner = state.characterChoices.slice(0, humanCount).findIndex(choice => choice === index);
      if (owner >= 0 && owner !== state.lobbyActivePlayer) {
        showToast(`该角色已被 P${owner + 1} 占用`, "#ff887e", 1.5);
        return;
      }
      state.characterChoices[state.lobbyActivePlayer] = index;
      state.lobbyReady[state.lobbyActivePlayer] = false;
      sound("select");
      renderLobby();
    }
  });

  skillShopScreen.addEventListener("click", event => {
    const playerButton = event.target.closest("[data-shop-player]");
    if (playerButton) {
      state.skillShopPlayerId = Number(playerButton.dataset.shopPlayer);
      sound("select");
      renderSkillShop();
      return;
    }
    const skillButton = event.target.closest("[data-shop-slot]");
    if (!skillButton || skillButton.disabled) return;
    const player = getPlayer(state.skillShopPlayerId);
    const slot = Number(skillButton.dataset.shopSlot);
    if (state.lobbyMode === "network" && !network.isHost) {
      networkSend({ type: "action", action: "purchase", value: slot });
      skillButton.disabled = true;
      skillButton.textContent = "等待房主确认…";
    } else if (purchaseOrUpgradeSkill(player, slot)) renderSkillShop();
  });

  selectionContent.addEventListener("click", event => {
    const mapCard = event.target.closest("[data-map]");
    if (mapCard && state.phase === "map_select") {
      state.mapChoice = Number(mapCard.dataset.map);
      sound("select"); renderSelection(); return;
    }
    const characterCard = event.target.closest("[data-character]");
    if (characterCard && state.phase === "character_select") {
      setCharacterChoice(currentCharacterPlayerIndex(), Number(characterCard.dataset.character));
      sound("select"); renderSelection(); return;
    }
  });

  selectionHint.addEventListener("click", event => {
    if (event.target.closest("[data-confirm-map]") && state.phase === "map_select") {
      state.phase = "character_select";
      sound("select");
      renderSelection();
    } else if (event.target.closest("[data-confirm-character]") && state.phase === "character_select") {
      confirmCharacterPlayer();
    }
  });

  window.addEventListener("keydown", event => {
    const gameCodes = CONTROLS.flatMap(control => control.type === "keyboard" ? [control.up, control.down, control.left, control.right, control.jump, control.throw, control.dash, ...control.skills] : []);
    if (gameCodes.includes(event.code) || ["Space", "Tab"].includes(event.code)) event.preventDefault();
    if (event.code === "Tab" && !event.repeat) {
      if (state.phase === "skill_shop") closeSkillShop();
      else openSkillShop();
      return;
    }
    if (event.code === "Slash" && event.shiftKey && !event.repeat) {
      state.keyGuideCollapsed = !state.keyGuideCollapsed;
      renderGameGuides();
      return;
    }
    if (event.code === "Escape") {
      if (event.repeat) return;
      if (state.phase === "lobby") returnToMenu();
      else if (state.phase === "skill_shop") closeSkillShop();
      else if (state.phase === "skill_reminder") closeSkillReminder(true);
      else togglePause();
      return;
    }
    if (event.code === "KeyR" && state.phase === "ended" && !event.repeat) { returnToMenu(); return; }
    if ((event.code === "Enter" || event.code === "Space") && state.phase === "menu" && !event.repeat) { startGame(); return; }
    if (state.phase === "lobby") {
      if (!event.repeat && event.code === "Enter") launchFromLobby();
      return;
    }
    if (state.phase === "briefing") {
      if (!event.repeat && (event.code === "Enter" || event.code === "Space")) confirmBriefing();
      return;
    }
    if (state.phase === "stage_intro") {
      if (!event.repeat && (event.code === "Enter" || event.code === "Space")) beginStageFromIntro();
      return;
    }
    if (["map_select", "character_select"].includes(state.phase)) {
      if (!event.repeat) handleSelectionInput(event.code);
      return;
    }
    keys.add(event.code);
    if (state.lobbyMode === "network" && !network.isHost) {
      if (!["playing", "sudden_death"].includes(state.networkWorldPhase || state.phase) || event.repeat) return;
      const controls = CONTROLS[0];
      if (event.code === controls.throw) networkSend({ type: "action", action: "begin_throw" });
      else if (event.code === controls.jump) networkSend({ type: "action", action: "jump" });
      else if (event.code === controls.dash) networkSend({ type: "action", action: "dash" });
      else {
        const slot = controls.skills.indexOf(event.code);
        if (slot >= 0) networkSend({ type: "action", action: "skill", value: slot });
      }
      return;
    }
    if (!["playing", "sudden_death"].includes(state.phase) || event.repeat) return;
    state.players.filter(player => player.isHuman && player.controls.type === "keyboard" && !player.isEliminated).forEach(player => {
      if (event.code === player.controls.throw) beginCharge(player);
      if (event.code === player.controls.jump) attemptJump(player);
      if (event.code === player.controls.dash) activateDash(player);
      const slot = player.controls.skills.indexOf(event.code);
      if (slot >= 0) useSkill(player, slot);
    });
  }, { passive: false });

  window.addEventListener("keyup", event => {
    keys.delete(event.code);
    if (state.lobbyMode === "network" && !network.isHost) {
      if (event.code === CONTROLS[0].throw) networkSend({ type: "action", action: "throw" });
      return;
    }
    if (!["playing", "sudden_death"].includes(state.phase)) return;
    state.players.filter(player => player.isHuman && player.controls.type === "keyboard").forEach(player => {
      if (event.code === player.controls.throw) throwBomb(player);
    });
  });

  window.addEventListener("blur", () => {
    keys.clear();
    if (state.lobbyMode === "network") {
      if (!network.isHost) networkSend({ type: "input", input: { x: 0, y: 0 } });
      return;
    }
    if (["playing", "sudden_death"].includes(state.phase)) togglePause();
  });

  window.addEventListener("gamepadconnected", event => {
    showToast(`手柄已连接：${event.gamepad.id}`, "#73eda2", 1.8);
    if (state.phase === "lobby") renderLobby();
  });

  if (new URLSearchParams(location.search).get("debug") === "1") {
    window.__HEIST_DEBUG__ = {
      snapshot: () => ({
        phase: state.phase,
        stage: state.currentStage + 1,
        timer: state.roundTimer,
        gravityFlipped: state.gravityFlipped,
        gravityMode: state.gravityMode,
        mechanics: { lava: isLavaActive(), bombRain: isBombRainActive(), gravity: isGravityActive(), echo: isEchoActive() },
        lavaCells: state.lavaCells.map(cell => ({ col: cell.col, row: cell.row, phase: cell.phase, timer: cell.timer })),
        echoes: state.echoes.length,
        players: state.players.map(player => ({ id: player.id, name: player.name, isHuman: player.isHuman, isLocal: player.isLocal, x: player.x, y: player.y, hp: player.hp, crowns: player.crowns, gold: player.spendableGold, earned: player.earnedGold, form: player.currentForm, skillLevels: player.skillSlots.map(slot => slot.level) })),
        bombs: state.bombs.length,
        coins: state.coins.length,
        warnings: state.bombWarnings.length,
        network: {
          mode: state.lobbyMode,
          connected: network.connected,
          isHost: network.isHost,
          localSlot: network.localSlot,
          roomCode: network.room?.code || null,
          socketReady: network.socket?.readyState ?? null,
          lastInput: network.lastInput,
          lastRemoteAction: network.lastRemoteAction,
          pressedKeys: [...keys],
          remoteInputs: { ...state.remoteInputs },
          players: (network.room?.players || []).map(player => ({
            slot: player.slot,
            name: player.name,
            ready: player.ready,
            isHost: player.isHost,
          })),
        }
      }),
      grantGold: (playerId, amount) => {
        const player = getPlayer(playerId);
        if (player) { const value = Math.max(0, Number(amount) || 0); player.spendableGold += value; player.earnedGold += value; }
      },
      setStage: stage => startRound(clamp(Number(stage) - 1, 0, 4)),
      setTimer: seconds => { state.roundTimer = Math.max(0, Number(seconds) || 0); },
      setSuddenElapsed: seconds => { if (state.suddenZone) state.suddenZone.elapsed = Math.max(0, Number(seconds) || 0); },
      setRoundElapsed: seconds => { state.roundElapsed = Math.max(0, Number(seconds) || 0); },
      eliminate: playerId => eliminatePlayer(getPlayer(playerId)),
      heal: playerId => {
        const player = getPlayer(playerId);
        if (player && !player.isEliminated) player.hp = player.maxHp;
      },
      giveBomb: (playerId, type = "bomb") => {
        const player = getPlayer(playerId);
        if (player && !player.isEliminated) player.heldBomb = { type: BOMB_META[type] ? type : "bomb", fuse: CONFIG.HOT_BOMB_FUSE, ownerId: player.id };
      },
      startSuddenDeath,
      sendNetwork: payload => networkSend(payload),
    };
  }

  render();
  requestAnimationFrame(frame);
})();
