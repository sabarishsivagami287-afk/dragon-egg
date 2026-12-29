(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hudTop = document.getElementById("hudTop");
  const hudBottom = document.getElementById("hudBottom");
  const stageBanner = document.getElementById("stageBanner");
  const objectivePill = document.getElementById("objectivePill");
  const objectiveTag = document.getElementById("objectiveTag");
  const objectiveText = document.getElementById("objectiveText");
  const eggNameLabel = document.getElementById("eggNameLabel");
  const stageLabel = document.getElementById("stageLabel");
  const healthBar = document.getElementById("healthBar");
  const healthVal = document.getElementById("healthVal");
  const warmthBar = document.getElementById("warmthBar");
  const bondBar = document.getElementById("bondBar");
  const hatchBar = document.getElementById("hatchBar");
  const warmthVal = document.getElementById("warmthVal");
  const bondVal = document.getElementById("bondVal");
  const hatchVal = document.getElementById("hatchVal");
  const timerBadge = document.getElementById("timerBadge");
  const scoreBadge = document.getElementById("scoreBadge");
  const essenceBadge = document.getElementById("essenceBadge");
  const muteBtn = document.getElementById("muteBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const resumeBtn = document.getElementById("resumeBtn");
  const restartBtn = document.getElementById("restartBtn");
  const pauseMenuBtn = document.getElementById("pauseMenuBtn");
  const toastEl = document.getElementById("toast");

  const titleOverlay = document.getElementById("titleOverlay");
  const instructionsOverlay = document.getElementById("instructionsOverlay");
  const settingsOverlay = document.getElementById("settingsOverlay");
  const instructionsBtn = document.getElementById("instructionsBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const settingsMuteBtn = document.getElementById("settingsMuteBtn");
  const difficultySelect = document.getElementById("difficultySelect");
  const hatchOverlay = document.getElementById("hatchOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const retryBtn = document.getElementById("retryBtn");
  const startBtn = document.getElementById("startBtn");
  const replayBtn = document.getElementById("replayBtn");
  const petDragonBtn = document.getElementById("petDragonBtn");
  const hatchTitle = document.getElementById("hatchTitle");
  const hatchSubtitle = document.getElementById("hatchSubtitle");
  const finalTime = document.getElementById("finalTime");
  const finalEssence = document.getElementById("finalEssence");
  const finalBanished = document.getElementById("finalBanished");

  const btnWarm = document.getElementById("btnWarm");
  const btnSing = document.getElementById("btnSing");
  const btnPolish = document.getElementById("btnPolish");
  const eggChoices = Array.from(document.querySelectorAll(".egg-choice"));

  const ELEMENTS = {
    ember: {
      name: "Ember Egg",
      dragonTitle: "A Baby Ember Dragon!",
      dragonDesc: "It blinks up at you with warm golden eyes and puffs a cheerful ring of sparks.",
      shellLight: "#ffd68a",
      shellMid: "#e3542d",
      shellDark: "#5d1725",
      glow: "rgba(255, 130, 62, 0.55)",
      crack: "#fff1b8",
      scale: "#ffae63",
      dragonBody: "#d94a2b",
      dragonBelly: "#ffd187",
      dragonWing: "#8f241f",
      spark: "#ffb347",
      eye: "#fff2a8",
    },
    frost: {
      name: "Frost Egg",
      dragonTitle: "A Baby Frost Dragon!",
      dragonDesc: "Its crystalline wings shimmer in the starlight as it lets out a gentle snowy chirp.",
      shellLight: "#eaffff",
      shellMid: "#47c4e8",
      shellDark: "#193e6b",
      glow: "rgba(92, 220, 255, 0.55)",
      crack: "#ffffff",
      scale: "#9ceeff",
      dragonBody: "#39a9d6",
      dragonBelly: "#dffaff",
      dragonWing: "#1f618d",
      spark: "#9cf6ff",
      eye: "#e6ffff",
    },
    storm: {
      name: "Storm Egg",
      dragonTitle: "A Baby Storm Dragon!",
      dragonDesc: "Tiny arcs of violet lightning dance across its horns as it happily hops in the nest.",
      shellLight: "#efe0ff",
      shellMid: "#8c5cf6",
      shellDark: "#241957",
      glow: "rgba(164, 112, 255, 0.55)",
      crack: "#f6e8ff",
      scale: "#c8a7ff",
      dragonBody: "#7548d9",
      dragonBelly: "#dfd0ff",
      dragonWing: "#43258c",
      spark: "#d6a4ff",
      eye: "#fff0b3",
    },
  };

  // Audio (procedural Web Audio)
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.22, type = "sine", gainPeak = 0.08, endFreq = null) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playChime() {
    playTone(523.25, 0.35, "triangle", 0.07);
    setTimeout(() => playTone(659.25, 0.35, "triangle", 0.06), 70);
    setTimeout(() => playTone(783.99, 0.45, "sine", 0.06), 140);
  }

  function playHatchFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => playTone(n, 0.55, "triangle", 0.085), i * 110);
    });
  }

  // Gentle procedural fantasy background music (harp arpeggio + soft pad)
  let musicTimer = null;
  let musicStep = 0;
  const FANTASY_MELODY = [
    261.63, 329.63, 392.0, 523.25, 392.0, 329.63,
    293.66, 349.23, 440.0, 587.33, 440.0, 349.23,
    220.0, 261.63, 329.63, 440.0, 329.63, 261.63,
    196.0, 246.94, 392.0, 493.88, 392.0, 293.66,
  ];
  const PAD_BASS = [130.81, 146.83, 110.0, 98.0];

  function startMusic() {
    if (musicTimer || muted) return;
    ensureAudio();
    musicTimer = setInterval(() => {
      if (muted) return;
      const ac = ensureAudio();
      if (!ac) return;
      const freq = FANTASY_MELODY[musicStep % FANTASY_MELODY.length];
      playTone(freq, 0.72, "triangle", 0.032);
      if (musicStep % 6 === 0) {
        const bass = PAD_BASS[Math.floor(musicStep / 6) % PAD_BASS.length];
        playTone(bass, 2.2, "sine", 0.028);
      }
      musicStep += 1;
    }, 360);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  // Game state
  let width = 1280;
  let height = 720;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let mode = "title"; // "title" | "playing" | "hatching" | "hatched"
  let selectedElement = "ember";
  let time = 0;
  let elapsedPlayTime = 0;

  const state = {
    health: 100,
    warmth: 72,
    bond: 54,
    hatch: 0,
    essence: 0,
    banished: 0,
    eggWobble: 0,
    eggWobbleVel: 0,
    eggScalePulse: 1,
    fireBoost: 0,
    runeWave: 0,
    hatchTimer: 0,
    wispTimer: 3.5,
    dragonHappy: 0,
    dragonBlink: 0,
    cooldownWarm: 0,
    cooldownSing: 0,
    cooldownPolish: 0,
    level1Step: 1, // 1 = charge barriers, 2 = banish 3 wisps, 3 = done
    barriersCharged: 0,
    level1WispsDefeated: 0,
    level: 1,
    level2Enemies: 0,
    level2Orbs: 0,
    level2Done: false,
    hazardHitCooldown: 0,
    timeLeft: 120,
    score: 0,
    powerUpTimer: 9.0,
    shieldTimer: 0,
    freezeTimer: 0,
    screenShake: 0,
  };

  // Ambient stars, fireflies, particles, wisps, shell shards
  let stars = [];
  let fireflies = [];
  let particles = [];
  let floatingTexts = [];
  let wisps = [];
  let shards = [];
  let guardianBolts = [];
  let obstacles = [];
  let movingHazards = [];
  let level2OrbsList = [];
  let powerUps = [];
  let toastTimer = null;

  const guardian = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    attackCooldown: 1.5,
    flash: 0,
  };

  // Player keyboard state
  const keys = new Set();
  let playerControlTimer = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initBackdrop();
  }

  function initBackdrop() {
    stars = Array.from({ length: 95 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.68,
      r: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.8,
    }));

    fireflies = Array.from({ length: 22 }, () => ({
      x: Math.random() * width,
      y: height * 0.35 + Math.random() * height * 0.52,
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.5) * 12,
      phase: Math.random() * Math.PI * 2,
      r: 1.5 + Math.random() * 2,
    }));

    buildObstacles();
  }

  function buildObstacles() {
    const egg = getEggCenter();
    const gy = egg.y + egg.radiusY * 0.88;
    obstacles = [
      // Inner left & right mossy sanctuary rocks
      { type: "rock", x: egg.x - 230, y: gy + 18, r: 30 },
      { type: "rock", x: egg.x + 235, y: gy + 20, r: 32 },
      { type: "rock", x: egg.x - 165, y: gy + 44, r: 20 },
      { type: "rock", x: egg.x + 170, y: gy + 42, r: 22 },

      // Extra lower/outer rocks framing the center egg
      { type: "rock", x: egg.x - 320, y: gy + 36, r: 26 },
      { type: "rock", x: egg.x + 325, y: gy + 36, r: 26 },
      { type: "rock", x: egg.x - 115, y: gy + 64, r: 16 },
      { type: "rock", x: egg.x + 115, y: gy + 64, r: 16 },

      // Protective runed stone barriers flanking the nest
      { type: "barrier", x: egg.x - 195, y: gy - 54, r: 24, w: 30, h: 72, charged: false },
      { type: "barrier", x: egg.x + 195, y: gy - 54, r: 24, w: 30, h: 72, charged: false },

      // Upper-side sanctuary pillar rocks
      { type: "rock", x: egg.x - 270, y: egg.y - 35, r: 20 },
      { type: "rock", x: egg.x + 270, y: egg.y - 35, r: 20 },

      // Outer sanctuary mini-trees framing the egg
      { type: "tree", x: egg.x - 285, y: gy + 6, r: 28 },
      { type: "tree", x: egg.x + 290, y: gy + 6, r: 28 },
      { type: "tree", x: egg.x - 365, y: gy + 12, r: 26 },
      { type: "tree", x: egg.x + 370, y: gy + 12, r: 26 },
    ];
  }

  function getEggCenter() {
    return {
      x: width * 0.5,
      y: height * 0.5,
      radiusX: Math.min(76, Math.max(54, width * 0.068)),
      radiusY: Math.min(98, Math.max(70, width * 0.088)),
    };
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
  }

  function spawnParticles(x, y, color, count = 12, speed = 130, gravity = 80) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.75) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 25,
        life: 0.55 + Math.random() * 0.55,
        maxLife: 1.1,
        r: 2 + Math.random() * 3.5,
        color,
        gravity,
      });
    }
  }

  function spawnFloatingText(x, y, text, color = "#ffd982") {
    floatingTexts.push({ x, y, text, color, life: 1.0, vy: -42 });
  }

  function getStageName(pct) {
    if (pct < 22) return "Dormant";
    if (pct < 48) return "Warming";
    if (pct < 74) return "Stirring";
    if (pct < 99.5) return "Cracking";
    return "Hatching!";
  }

  function resetGame() {
    state.health = 100;
    state.warmth = 72;
    state.bond = 54;
    state.hatch = 0;
    state.essence = 0;
    state.banished = 0;
    state.eggWobble = 0;
    state.eggWobbleVel = 0;
    state.eggScalePulse = 1;
    state.fireBoost = 0;
    state.runeWave = 0;
    state.hatchTimer = 0;
    state.wispTimer = 4.0;
    state.dragonHappy = 0;
    state.cooldownWarm = 0;
    state.cooldownSing = 0;
    state.cooldownPolish = 0;
    state.level1Step = 1;
    state.barriersCharged = 0;
    state.level1WispsDefeated = 0;
    state.level = 1;
    state.level2Enemies = 0;
    state.level2Orbs = 0;
    state.level2Done = false;
    state.hazardHitCooldown = 0;
    state.timeLeft = 120;
    state.score = 0;
    state.powerUpTimer = 8.5;
    state.shieldTimer = 0;
    state.freezeTimer = 0;
    elapsedPlayTime = 0;
    wisps = [];
    shards = [];
    particles = [];
    floatingTexts = [];
    guardianBolts = [];
    movingHazards = [];
    level2OrbsList = [];
    powerUps = [];
    buildObstacles();
    const egg = getEggCenter();
    guardian.x = egg.x - 160;
    guardian.y = egg.y - 120;
    guardian.vx = 0;
    guardian.vy = 0;
    guardian.facing = 1;
    guardian.attackCooldown = 1.2;
    guardian.flash = 0;
    eggNameLabel.textContent = ELEMENTS[selectedElement].name;
    stageLabel.textContent = "Dormant";
    updateHud();
  }

  function updateHud() {
    const hp = Math.max(0, Math.round(state.health));
    const w = Math.round(state.warmth);
    const b = Math.round(state.bond);
    const h = Math.min(100, Math.round(state.hatch));
    healthBar.style.width = `${hp}%`;
    healthVal.textContent = `${hp}%`;
    healthBar.style.background = hp > 55
      ? "linear-gradient(90deg, #2ecc9c, #7cf5c7)"
      : hp > 28
      ? "linear-gradient(90deg, #f59e0b, #fde047)"
      : "linear-gradient(90deg, #e11d48, #ff6b81)";
    warmthBar.style.width = `${w}%`;
    bondBar.style.width = `${b}%`;
    hatchBar.style.width = `${h}%`;
    warmthVal.textContent = `${w}%`;
    bondVal.textContent = `${b}%`;
    hatchVal.textContent = `${h}%`;
    const mins = Math.floor(Math.max(0, state.timeLeft) / 60);
    const secs = Math.floor(Math.max(0, state.timeLeft) % 60).toString().padStart(2, "0");
    timerBadge.textContent = `⏱ ${mins}:${secs}`;
    timerBadge.style.color = state.timeLeft <= 20 ? "#ff6b81" : "";
    scoreBadge.textContent = `🏆 ${state.score}`;
    essenceBadge.textContent = `✨ ${state.essence}`;
    stageLabel.textContent = getStageName(state.hatch);

    btnWarm.classList.toggle("cooldown", state.cooldownWarm > 0);
    btnSing.classList.toggle("cooldown", state.cooldownSing > 0);
    btnPolish.classList.toggle("cooldown", state.cooldownPolish > 0);

    if (state.level === 1) {
      objectiveTag.textContent = "Level 1";
      if (state.level1Step === 1) {
        objectiveText.textContent = `Step 1/2: Fly near both stone barriers (${state.barriersCharged}/2)`;
      } else {
        objectiveText.textContent = `Step 2/2: Banish 3 enemies (${state.level1WispsDefeated}/3)`;
      }
    } else if (state.level === 2 && !state.level2Done) {
      objectiveTag.textContent = "Level 2";
      objectiveText.textContent = `Enemies (${state.level2Enemies}/4)  •  Orbs (${state.level2Orbs}/3) — Dodge Hazards!`;
    } else {
      objectiveTag.textContent = "Sanctuary";
      objectiveText.textContent = "All Levels Complete! Keep hatching your dragon";
    }
  }

  // Player actions
  function actionWarm() {
    if (mode !== "playing" || state.cooldownWarm > 0) return;
    state.cooldownWarm = 0.7;
    state.warmth = Math.min(100, state.warmth + 16);
    state.health = Math.min(100, state.health + 4);
    state.score += 25;
    state.hatch = Math.min(100, state.hatch + 3.2);
    state.fireBoost = 1.0;
    state.eggWobbleVel += (Math.random() > 0.5 ? 1 : -1) * 4.5;
    const egg = getEggCenter();
    spawnParticles(egg.x - 135, egg.y + 40, "#ff9f43", 10, 95, -50);
    spawnParticles(egg.x + 135, egg.y + 40, "#ff9f43", 10, 95, -50);
    spawnFloatingText(egg.x, egg.y - egg.radiusY - 12, "+Warmth", "#ffae63");
    playTone(210, 0.25, "sawtooth", 0.04, 340);
    checkHatch();
  }

  function actionSing() {
    if (mode !== "playing" || state.cooldownSing > 0) return;
    state.cooldownSing = 1.0;
    state.bond = Math.min(100, state.bond + 18);
    state.health = Math.min(100, state.health + 6);
    state.score += 30;
    state.hatch = Math.min(100, state.hatch + 3.8);
    state.runeWave = 1.0;
    state.eggScalePulse = 1.07;
    const egg = getEggCenter();
    spawnParticles(egg.x, egg.y - 10, ELEMENTS[selectedElement].spark, 14, 110, -20);
    spawnFloatingText(egg.x, egg.y - egg.radiusY - 12, "+Bond", "#cfa8ff");
    playChime();
    checkHatch();
  }

  function actionPolish() {
    if (mode !== "playing" || state.cooldownPolish > 0) return;
    state.cooldownPolish = 0.5;
    state.essence += 5;
    state.score += 40;
    state.bond = Math.min(100, state.bond + 6);
    state.hatch = Math.min(100, state.hatch + 4.5);
    state.eggWobbleVel += (Math.random() > 0.5 ? 1 : -1) * 6.5;
    state.eggScalePulse = 1.06;
    const egg = getEggCenter();
    spawnParticles(egg.x, egg.y - 8, "#fff2b2", 14, 145, 90);
    spawnFloatingText(egg.x, egg.y - egg.radiusY - 12, "+5 ✨", "#ffe382");
    playTone(680, 0.16, "sine", 0.06, 980);
    checkHatch();
  }

  function tapEgg(x, y) {
    if (mode === "hatched") {
      state.dragonHappy = 1.0;
      spawnParticles(x, y, ELEMENTS[selectedElement].spark, 16, 150, 40);
      spawnFloatingText(x, y - 24, "Chirp!", ELEMENTS[selectedElement].shellLight);
      playTone(620, 0.18, "triangle", 0.07, 920);
      return;
    }
    if (mode !== "playing") return;
    state.essence += 3;
    state.hatch = Math.min(100, state.hatch + 2.8);
    state.bond = Math.min(100, state.bond + 3);
    state.eggWobbleVel += (Math.random() > 0.5 ? 1 : -1) * 7.2;
    state.eggScalePulse = 1.08;
    spawnParticles(x, y, ELEMENTS[selectedElement].spark, 10, 130, 80);
    spawnFloatingText(x, y - 20, "+3 ✨", "#ffe382");
    playTone(540 + Math.random() * 140, 0.12, "triangle", 0.055, 760);
    checkHatch();
  }

  function spawnWisp() {
    const fromLeft = Math.random() > 0.5;
    const x = fromLeft ? -30 : width + 30;
    const y = 110 + Math.random() * (height * 0.34);
    const kind = Math.random() > 0.45 ? "imp" : "frost";
    wisps.push({
      x,
      y,
      r: kind === "imp" ? 23 : 22,
      speed: kind === "imp" ? 56 + Math.random() * 28 : 44 + Math.random() * 24,
      wobble: Math.random() * Math.PI * 2,
      kind,
      damage: kind === "imp" ? 10 : 14,
      label: kind === "imp" ? "Imp Strike!" : "Frost Chill!",
    });
  }

  function startLevel2() {
    state.level = 2;
    state.level2Enemies = 0;
    state.level2Orbs = 0;
    state.level2Done = false;
    state.hazardHitCooldown = 0;
    movingHazards = [
      // Easy: Horizontal Void Saw
      {
        pattern: "horizontal",
        difficulty: "easy",
        x: width * 0.22,
        y: height * 0.26,
        vx: 140,
        r: 22,
        angle: 0,
        damage: 8,
        color: "#ff5c7c",
      },
      // Medium: Sine-Wave Ember Hazard
      {
        pattern: "wave",
        difficulty: "medium",
        x: width * 0.78,
        baseY: height * 0.39,
        y: height * 0.39,
        vx: -175,
        amp: 48,
        freq: 3.1,
        phase: 0,
        r: 23,
        angle: 0,
        damage: 11,
        color: "#ff9f43",
      },
      // Hard: Orbital Arcane Spinner
      {
        pattern: "orbit",
        difficulty: "hard",
        centerX: width * 0.5,
        centerY: height * 0.31,
        orbitR: Math.min(115, width * 0.12),
        orbitSpeed: 2.35,
        phase: 0,
        x: width * 0.5,
        y: height * 0.31,
        r: 25,
        angle: 0,
        damage: 14,
        color: "#c084fc",
      },
    ];
    level2OrbsList = [];
    for (let i = 0; i < 3; i++) {
      level2OrbsList.push({
        x: width * (0.24 + i * 0.26),
        y: height * (0.22 + (i % 2) * 0.16),
        r: 16,
        phase: i * 1.9,
      });
    }
    showToast("Level 2! Banish 4 enemies & collect 3 orbs while dodging hazards!");
  }

  function registerEnemyDefeat() {
    if (state.level === 1 && state.level1Step === 2) {
      state.level1WispsDefeated += 1;
      if (state.level1WispsDefeated >= 3) {
      state.level1Step = 3;
      state.essence += 35;
      state.score += 300;
      state.hatch = Math.min(100, state.hatch + 15);
        playHatchFanfare();
        startLevel2();
      }
    } else if (state.level === 2 && !state.level2Done) {
      state.level2Enemies = Math.min(4, state.level2Enemies + 1);
      checkLevel2Complete();
    }
  }

  function checkLevel2Complete() {
    if (state.level === 2 && !state.level2Done && state.level2Enemies >= 4 && state.level2Orbs >= 3) {
      state.level2Done = true;
      movingHazards = [];
      state.essence += 60;
      state.score += 500;
      state.hatch = Math.min(100, state.hatch + 20);
      showToast("Level 2 Complete! +60 Essence & +20% Hatch!");
      playHatchFanfare();
    }
  }

  function activatePowerUp(p, py) {
    state.score += 75;
    if (p.kind === "shield") {
      state.shieldTimer = 8.0;
      spawnParticles(p.x, py, "#7ae8ff", 18, 160, 20);
      spawnFloatingText(p.x, py - 18, "Aegis Shield (8s)!", "#8ce8ff");
      showToast("Aegis Shield activated around the dragon egg!");
    } else if (p.kind === "heal") {
      state.health = Math.min(100, state.health + 25);
      state.warmth = Math.min(100, state.warmth + 20);
      spawnParticles(p.x, py, "#59e3b5", 18, 160, 20);
      spawnFloatingText(p.x, py - 18, "+25 HP & +20 Warmth!", "#7cf5c7");
      showToast("Phoenix Heal restored the dragon egg!");
    } else {
      state.freezeTimer = 5.0;
      spawnParticles(p.x, py, "#d0a2ff", 18, 160, 20);
      spawnFloatingText(p.x, py - 18, "Time Freeze (5s)!", "#e0c2ff");
      showToast("Enemies & hazards frozen for 5 seconds!");
    }
    playChime();
  }

  function checkHatch() {
    if (mode === "playing" && state.hatch >= 100) {
      state.hatch = 100;
      mode = "hatching";
      state.hatchTimer = 1.8;
      wisps = [];
      showToast("The egg is cracking open!");
      playChime();
    }
  }

  function triggerShellBurst() {
    const egg = getEggCenter();
    const el = ELEMENTS[selectedElement];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const sp = 140 + Math.random() * 190;
      shards.push({
        x: egg.x + Math.cos(a) * 18,
        y: egg.y + Math.sin(a) * 22,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 110,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        size: 14 + Math.random() * 16,
        color: i % 2 === 0 ? el.shellMid : el.shellLight,
        life: 1.8,
      });
    }
    spawnParticles(egg.x, egg.y, el.spark, 42, 260, 120);
    spawnParticles(egg.x, egg.y, "#fff5cc", 24, 210, 80);

    mode = "hatched";
    state.dragonHappy = 1.2;
    playHatchFanfare();

    const mins = Math.floor(elapsedPlayTime / 60);
    const secs = Math.floor(elapsedPlayTime % 60).toString().padStart(2, "0");
    hatchTitle.textContent = el.dragonTitle;
    hatchSubtitle.textContent = el.dragonDesc;
    finalTime.textContent = `${mins}:${secs}`;
    finalEssence.textContent = state.essence;
    finalBanished.textContent = state.banished;

    hudBottom.classList.add("hidden");
    stageBanner.classList.add("hidden");
    setTimeout(() => {
      if (mode === "hatched") {
        hatchOverlay.classList.remove("hidden");
      }
    }, 900);
  }

  // Update loop
  function update(dt) {
    time += dt;

    // Ambient fireflies
    for (const f of fireflies) {
      f.x += f.vx * dt;
      f.y += f.vy * dt + Math.sin(time * 1.4 + f.phase) * 8 * dt;
      if (f.x < -20) f.x = width + 20;
      if (f.x > width + 20) f.x = -20;
      if (f.y < height * 0.25) f.vy = Math.abs(f.vy);
      if (f.y > height * 0.9) f.vy = -Math.abs(f.vy);
    }

    // Spring wobble for the egg
    const spring = -42 * state.eggWobble - 5.2 * state.eggWobbleVel;
    state.eggWobbleVel += spring * dt;
    state.eggWobble += state.eggWobbleVel * dt;
    state.eggScalePulse += (1 - state.eggScalePulse) * Math.min(1, dt * 8);
    state.fireBoost = Math.max(0, state.fireBoost - dt * 0.8);
    state.runeWave = Math.max(0, state.runeWave - dt * 0.9);
    state.dragonHappy = Math.max(0, state.dragonHappy - dt * 0.9);

    if (mode === "playing") {
      elapsedPlayTime += dt;
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      if (state.timeLeft <= 0 && mode === "playing") {
        mode = "gameover";
        hudBottom.classList.add("hidden");
        objectivePill.classList.add("hidden");
        gameOverOverlay.classList.remove("hidden");
        return;
      }
      state.cooldownWarm = Math.max(0, state.cooldownWarm - dt);
      state.cooldownSing = Math.max(0, state.cooldownSing - dt);
      state.cooldownPolish = Math.max(0, state.cooldownPolish - dt);

      // Gentle stat decay
      state.warmth = Math.max(0, state.warmth - dt * 2.1);
      state.bond = Math.max(0, state.bond - dt * 1.3);

      // Passive hatch speed based on warmth & bond sweet spots
      let rate = 1.6;
      if (state.warmth >= 55 && state.warmth <= 95) rate += 1.4;
      if (state.bond >= 50) rate += 1.0;
      if (state.warmth < 25) rate *= 0.45;
      state.hatch = Math.min(100, state.hatch + rate * dt);

      // Random lively egg wiggle at higher hatch %
      if (state.hatch > 45 && Math.random() < dt * (state.hatch / 120)) {
        state.eggWobbleVel += (Math.random() > 0.5 ? 1 : -1) * 3.8;
      }

      // Spawn shadow wisps
      state.wispTimer -= dt;
      if (state.wispTimer <= 0 && wisps.length < 3) {
        spawnWisp();
        state.wispTimer = Math.max(3.2, 6.2 - state.hatch * 0.025);
      }

      const egg = getEggCenter();

      // Update Dragon Guardian (player WASD/Arrows movement + auto-patrol fallback)
      guardian.attackCooldown = Math.max(0, guardian.attackCooldown - dt);
      guardian.flash = Math.max(0, guardian.flash - dt * 3);

      let moveX = 0;
      let moveY = 0;
      if (keys.has("ArrowLeft") || keys.has("a")) moveX -= 1;
      if (keys.has("ArrowRight") || keys.has("d")) moveX += 1;
      if (keys.has("ArrowUp") || keys.has("w")) moveY -= 1;
      if (keys.has("ArrowDown") || keys.has("s")) moveY += 1;

      let targetWisp = null;
      let closestDist = Infinity;
      for (const w of wisps) {
        const d = Math.hypot(w.x - egg.x, w.y - egg.y);
        if (d < closestDist) {
          closestDist = d;
          targetWisp = w;
        }
      }

      if (moveX !== 0 || moveY !== 0) {
        playerControlTimer = 2.0;
        const mag = Math.hypot(moveX, moveY) || 1;
        const speed = 320;
        guardian.vx += ((moveX / mag) * speed - guardian.vx) * Math.min(1, dt * 10);
        guardian.vy += ((moveY / mag) * speed - guardian.vy) * Math.min(1, dt * 10);
        if (moveX !== 0) guardian.facing = moveX > 0 ? 1 : -1;
      } else if (playerControlTimer > 0) {
        playerControlTimer -= dt;
        guardian.vx *= Math.pow(0.08, dt);
        guardian.vy *= Math.pow(0.08, dt);
      } else {
        let targetX = egg.x + Math.cos(time * 0.8) * 165;
        let targetY = egg.y - 135 + Math.sin(time * 1.6) * 28;
        if (targetWisp && closestDist < 320) {
          targetX = targetWisp.x + (targetWisp.x < egg.x ? 75 : -75);
          targetY = targetWisp.y - 36;
        }
        const gdx = targetX - guardian.x;
        const gdy = targetY - guardian.y;
        guardian.vx += (gdx * 2.8 - guardian.vx) * Math.min(1, dt * 4);
        guardian.vy += (gdy * 2.8 - guardian.vy) * Math.min(1, dt * 4);
        guardian.facing = targetWisp ? (targetWisp.x >= guardian.x ? 1 : -1) : (guardian.vx >= -5 ? 1 : -1);
      }

      guardian.x = Math.max(48, Math.min(width - 48, guardian.x + guardian.vx * dt));
      guardian.y = Math.max(96, Math.min(height * 0.72, guardian.y + guardian.vy * dt));
      state.screenShake = Math.max(0, state.screenShake - dt * 18);

      // Silky sparkle trail following the Dragon Guardian
      if (Math.hypot(guardian.vx, guardian.vy) > 45 && Math.random() < 0.48) {
        particles.push({
          x: guardian.x - guardian.facing * 18 + (Math.random() - 0.5) * 8,
          y: guardian.y + (Math.random() - 0.5) * 10,
          vx: -guardian.vx * 0.12 + (Math.random() - 0.5) * 18,
          vy: -12 - Math.random() * 18,
          life: 0.42,
          maxLife: 0.42,
          r: 1.8 + Math.random() * 2.2,
          color: ELEMENTS[selectedElement].spark,
          gravity: 10,
        });
      }

      // Keep Dragon Guardian smoothly colliding around static obstacles & charging barriers
      for (const ob of obstacles) {
        const dx = guardian.x - ob.x;
        const dy = guardian.y - ob.y;
        const minDist = ob.r + 22;
        const dist = Math.hypot(dx, dy) || 0.001;
        if (ob.type === "barrier" && !ob.charged && state.level1Step === 1 && dist < ob.r + 62) {
          ob.charged = true;
          state.barriersCharged += 1;
          state.score += 100;
          spawnParticles(ob.x, ob.y, "#8ce8ff", 16, 130, -20);
          spawnFloatingText(ob.x, ob.y - 44, "Barrier Charged!", "#8ce8ff");
          playChime();
          if (state.barriersCharged >= 2) {
            state.level1Step = 2;
            showToast("Step 2/2: Banish 3 frost wisps to complete Level 1!");
          }
        }
        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          guardian.x = ob.x + nx * minDist;
          guardian.y = ob.y + ny * minDist;
          const vn = guardian.vx * nx + guardian.vy * ny;
          if (vn < 0) {
            guardian.vx -= 1.35 * vn * nx;
            guardian.vy -= 1.35 * vn * ny;
          }
        }
      }

      // Auto-fire elemental bolt when idle and a wisp is close
      if (playerControlTimer <= 0 && targetWisp && closestDist < 260 && guardian.attackCooldown <= 0) {
        fireGuardianBolt(targetWisp);
      }

      // Update guardian bolts
      for (let i = guardianBolts.length - 1; i >= 0; i--) {
        const b = guardianBolts[i];
        b.life -= dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        let hit = false;
        for (let j = wisps.length - 1; j >= 0; j--) {
          const w = wisps[j];
          if (Math.hypot(b.x - w.x, b.y - w.y) < w.r + 14) {
            spawnParticles(w.x, w.y, ELEMENTS[selectedElement].spark, 16, 150, 40);
            spawnFloatingText(w.x, w.y - 14, "Protected! +8 ✨", ELEMENTS[selectedElement].shellLight);
            state.essence += 8;
            state.score += 80;
            state.banished += 1;
            state.hatch = Math.min(100, state.hatch + 1.6);
            registerEnemyDefeat();
            wisps.splice(j, 1);
            hit = true;
            playTone(720, 0.12, "triangle", 0.05, 1080);
            break;
          }
        }
        if (hit || b.life <= 0) guardianBolts.splice(i, 1);
      }

      // Magical Power-Ups spawning & timers
      state.shieldTimer = Math.max(0, state.shieldTimer - dt);
      state.freezeTimer = Math.max(0, state.freezeTimer - dt);
      state.powerUpTimer -= dt;
      if (state.powerUpTimer <= 0 && powerUps.length < 2) {
        const types = ["shield", "heal", "freeze"];
        const kind = types[Math.floor(Math.random() * types.length)];
        powerUps.push({
          x: width * (0.18 + Math.random() * 0.64),
          y: height * (0.2 + Math.random() * 0.28),
          r: 18,
          kind,
          life: 14,
          phase: Math.random() * Math.PI * 2,
        });
        state.powerUpTimer = 11 + Math.random() * 5;
      }

      for (let i = powerUps.length - 1; i >= 0; i--) {
        const p = powerUps[i];
        p.life -= dt;
        const py = p.y + Math.sin(time * 3 + p.phase) * 9;
        if (Math.hypot(guardian.x - p.x, guardian.y - py) < p.r + 28) {
          activatePowerUp(p, py);
          powerUps.splice(i, 1);
          continue;
        }
        if (p.life <= 0) powerUps.splice(i, 1);
      }

      // Level 2: Update moving hazards & simultaneous target orbs
      if (state.level === 2 && !state.level2Done) {
        state.hazardHitCooldown = Math.max(0, state.hazardHitCooldown - dt);
        const moveDt = state.freezeTimer > 0 ? 0 : dt;
        for (const h of movingHazards) {
          h.angle += moveDt * (h.difficulty === "hard" ? 7.5 : h.difficulty === "medium" ? 6.0 : 4.8);
          if (h.pattern === "horizontal") {
            h.x += h.vx * moveDt;
            if (h.x < 60) {
              h.x = 60;
              h.vx = Math.abs(h.vx);
            } else if (h.x > width - 60) {
              h.x = width - 60;
              h.vx = -Math.abs(h.vx);
            }
          } else if (h.pattern === "wave") {
            h.phase += moveDt * h.freq;
            h.x += h.vx * moveDt;
            h.y = h.baseY + Math.sin(h.phase) * h.amp;
            if (h.x < 60) {
              h.x = 60;
              h.vx = Math.abs(h.vx);
            } else if (h.x > width - 60) {
              h.x = width - 60;
              h.vx = -Math.abs(h.vx);
            }
          } else if (h.pattern === "orbit") {
            h.phase += moveDt * h.orbitSpeed;
            h.x = h.centerX + Math.cos(h.phase) * h.orbitR;
            h.y = h.centerY + Math.sin(h.phase) * (h.orbitR * 0.62);
          }

          const hd = Math.hypot(guardian.x - h.x, guardian.y - h.y);
          if (hd < h.r + 22 && state.hazardHitCooldown <= 0) {
            const dmg = h.damage || 8;
            state.hazardHitCooldown = 1.1;
            state.warmth = Math.max(0, state.warmth - dmg);
            const nx = (guardian.x - h.x) / (hd || 1);
            const ny = (guardian.y - h.y) / (hd || 1);
            guardian.vx = nx * 260;
            guardian.vy = ny * 260;
            spawnParticles(guardian.x, guardian.y, h.color || "#ff5c7c", 16, 150, 40);
            spawnFloatingText(guardian.x, guardian.y - 26, `-${dmg} Warmth`, h.color || "#ff8da3");
            playTone(150, 0.2, "sawtooth", 0.06, 80);
          }
        }

        for (let i = level2OrbsList.length - 1; i >= 0; i--) {
          const o = level2OrbsList[i];
          const oy = o.y + Math.sin(time * 2.4 + o.phase) * 10;
          if (Math.hypot(guardian.x - o.x, guardian.y - oy) < o.r + 28) {
            level2OrbsList.splice(i, 1);
            state.level2Orbs += 1;
            state.essence += 15;
            spawnParticles(o.x, oy, "#ffe066", 16, 150, 20);
            spawnFloatingText(o.x, oy - 16, "Orb Collected! +15 ✨", "#ffe066");
            playChime();
            checkLevel2Complete();
          }
        }
      }

      for (let i = wisps.length - 1; i >= 0; i--) {
        const w = wisps[i];
        const enemyDt = state.freezeTimer > 0 ? dt * 0.08 : dt;
        w.wobble += enemyDt * 4;
        const dx = egg.x - w.x;
        const dy = egg.y - w.y;
        const dist = Math.hypot(dx, dy) || 1;
        w.x += (dx / dist) * w.speed * enemyDt;
        w.y += (dy / dist) * w.speed * enemyDt + Math.sin(w.wobble) * 20 * enemyDt;

        // Aegis Shield auto-vaporizes enemies near the egg
        if (state.shieldTimer > 0 && dist < egg.radiusY * 1.28) {
          spawnParticles(w.x, w.y, "#7ae8ff", 16, 155, 30);
          spawnFloatingText(w.x, w.y - 12, "Shield Blocked! +80", "#8ce8ff");
          state.score += 80;
          state.banished += 1;
          registerEnemyDefeat();
          playTone(760, 0.12, "sine", 0.05, 1120);
          wisps.splice(i, 1);
          continue;
        }

        // Collision: Player (Dragon Guardian) vs Dangerous Object (Frost Wisp)
        const gDist = Math.hypot(guardian.x - w.x, guardian.y - w.y);
        if (gDist < w.r + 24) {
          spawnParticles(w.x, w.y, ELEMENTS[selectedElement].spark, 16, 155, 40);
          spawnFloatingText(w.x, w.y - 14, "Blocked! +10 ✨", ELEMENTS[selectedElement].shellLight);
          guardian.vx += ((guardian.x - w.x) / (gDist || 1)) * 120;
          guardian.vy += ((guardian.y - w.y) / (gDist || 1)) * 120;
          state.essence += 10;
          state.score += 80;
          state.banished += 1;
          state.hatch = Math.min(100, state.hatch + 1.8);
          registerEnemyDefeat();
          playTone(620, 0.14, "triangle", 0.06, 980);
          wisps.splice(i, 1);
          continue;
        }

        // Collision: Static Obstacles vs Dangerous Object (Frost Wisp)
        let wispDestroyed = false;
        for (const ob of obstacles) {
          const odx = w.x - ob.x;
          const ody = w.y - ob.y;
          const oDist = Math.hypot(odx, ody) || 0.001;
          if (oDist < ob.r + w.r) {
            if (ob.type === "barrier" && ob.charged) {
              spawnParticles(w.x, w.y, "#fff09c", 14, 140, 30);
              spawnFloatingText(ob.x, ob.y - 44, "Shield Deflect!", "#fff09c");
              state.essence += 6;
              state.banished += 1;
              registerEnemyDefeat();
              playTone(540, 0.14, "sine", 0.05, 860);
              wisps.splice(i, 1);
              wispDestroyed = true;
              break;
            } else {
              // Bounce wisp smoothly around uncharged barrier / rock / tree
              w.x = ob.x + (odx / oDist) * (ob.r + w.r);
              w.y = ob.y + (ody / oDist) * (ob.r + w.r);
            }
          }
        }
        if (wispDestroyed) continue;

        if (dist < egg.radiusX * 0.9) {
          const dmg = w.damage || 12;
          const hpDmg = w.kind === "imp" ? 12 : 16;
          state.health = Math.max(0, state.health - hpDmg);
          state.screenShake = 8;
          state.warmth = Math.max(0, state.warmth - dmg);
          state.bond = Math.max(0, state.bond - 6);
          state.eggWobbleVel += (dx > 0 ? 1 : -1) * 9;
          spawnParticles(w.x, w.y, w.kind === "imp" ? "#c084fc" : "#74c0fc", 14, 130, 40);
          spawnFloatingText(egg.x, egg.y - 60, `${w.label || "Hit!"} -${hpDmg} HP`, "#ff6b81");
          showToast(w.kind === "imp" ? "A Shadow Imp damaged the egg!" : "A Frost Sprite damaged the egg!");
          playTone(170, 0.25, "sine", 0.07, 90);
          wisps.splice(i, 1);
          if (state.health <= 0 && mode === "playing") {
            mode = "gameover";
            hudBottom.classList.add("hidden");
            objectivePill.classList.add("hidden");
            gameOverOverlay.classList.remove("hidden");
          }
        }
      }

      checkHatch();
      updateHud();
    } else if (mode === "hatching") {
      state.hatchTimer -= dt;
      state.eggWobbleVel += (Math.random() - 0.5) * 40 * dt;
      state.eggScalePulse = 1 + Math.sin(time * 26) * 0.05;
      if (Math.random() < 0.45) {
        const egg = getEggCenter();
        spawnParticles(egg.x, egg.y, ELEMENTS[selectedElement].spark, 2, 140, 20);
      }
      if (state.hatchTimer <= 0) {
        triggerShellBurst();
      }
    } else if (mode === "hatched") {
      state.dragonBlink -= dt;
      if (state.dragonBlink < -3.2) state.dragonBlink = 0.16;
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update shell shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 320 * dt;
      s.rot += s.vrot * dt;
      if (s.life <= 0) shards.splice(i, 1);
    }

    // Update floating texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.life -= dt;
      t.y += t.vy * dt;
      if (t.life <= 0) floatingTexts.splice(i, 1);
    }
  }

  // Rendering
  function drawSkyAndMountains() {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#080b1f");
    sky.addColorStop(0.32, "#131c42");
    sky.addColorStop(0.62, "#242856");
    sky.addColorStop(1, "#33284d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Subtle magical aurora ribbons
    ctx.save();
    for (let band = 0; band < 2; band++) {
      const baseY = height * (0.16 + band * 0.11);
      const auroraGrad = ctx.createLinearGradient(0, baseY - 45, 0, baseY + 65);
      if (band === 0) {
        auroraGrad.addColorStop(0, "rgba(72, 239, 189, 0)");
        auroraGrad.addColorStop(0.5, "rgba(72, 239, 189, 0.14)");
        auroraGrad.addColorStop(1, "rgba(116, 152, 255, 0)");
      } else {
        auroraGrad.addColorStop(0, "rgba(182, 128, 255, 0)");
        auroraGrad.addColorStop(0.5, "rgba(182, 128, 255, 0.11)");
        auroraGrad.addColorStop(1, "rgba(92, 220, 255, 0)");
      }
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 60);
      for (let x = 0; x <= width; x += 60) {
        const wave = Math.sin(x * 0.004 + time * (0.45 + band * 0.18) + band) * 28;
        ctx.lineTo(x, baseY + wave);
      }
      ctx.lineTo(width, baseY + 95);
      ctx.lineTo(0, baseY + 95);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Moon glow
    const moonX = width * 0.78;
    const moonY = height * 0.18;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 190);
    moonGlow.addColorStop(0, "rgba(255, 246, 218, 0.95)");
    moonGlow.addColorStop(0.2, "rgba(255, 228, 178, 0.34)");
    moonGlow.addColorStop(0.55, "rgba(170, 195, 255, 0.08)");
    moonGlow.addColorStop(1, "rgba(255, 228, 178, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff6de";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 36, 0, Math.PI * 2);
    ctx.fill();

    // Stars
    for (const s of stars) {
      const alpha = 0.35 + 0.6 * Math.abs(Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 248, 228, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far snow-capped mountain range
    const peaks = [
      [0, 0.68], [0.1, 0.42], [0.22, 0.56], [0.36, 0.34],
      [0.5, 0.52], [0.64, 0.31], [0.76, 0.49], [0.89, 0.37], [1, 0.6]
    ];
    ctx.fillStyle = "#192147";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.78);
    peaks.forEach(([px, py]) => ctx.lineTo(width * px, height * py));
    ctx.lineTo(width, height * 0.78);
    ctx.closePath();
    ctx.fill();

    // Snow caps & moonlit rims
    peaks.forEach(([px, py], i) => {
      if (i % 2 === 1) {
        const cx = width * px;
        const cy = height * py;
        ctx.fillStyle = "rgba(220, 232, 255, 0.22)";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx - width * 0.04, cy + height * 0.08);
        ctx.lineTo(cx - width * 0.008, cy + height * 0.06);
        ctx.lineTo(cx + width * 0.015, cy + height * 0.09);
        ctx.lineTo(cx + width * 0.042, cy + height * 0.07);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Valley mist band
    const mistGrad = ctx.createLinearGradient(0, height * 0.48, 0, height * 0.74);
    mistGrad.addColorStop(0, "rgba(130, 155, 225, 0)");
    mistGrad.addColorStop(0.55, "rgba(130, 155, 225, 0.14)");
    mistGrad.addColorStop(1, "rgba(42, 34, 68, 0)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, height * 0.48, width, height * 0.28);

    // Midground cliffs with glowing fantasy caves
    drawCaveCliff(width * 0.15, height * 0.74, 175, 195, "rgba(86, 232, 255, 0.65)", "#66e8ff");
    drawCaveCliff(width * 0.85, height * 0.74, 185, 205, "rgba(255, 168, 86, 0.62)", "#ffb35c");

    // Ancient sanctuary ruined arch behind the egg
    const archX = width * 0.5;
    const archBaseY = height * 0.73;
    ctx.save();
    ctx.fillStyle = "#2b2847";
    ctx.fillRect(archX - 150, archBaseY - 190, 26, 190);
    ctx.fillRect(archX + 124, archBaseY - 190, 26, 190);
    ctx.strokeStyle = "#3a355c";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(archX, archBaseY - 190, 137, Math.PI, 0);
    ctx.stroke();

    // Glowing carved runes on pillars
    const runePulse = 0.45 + 0.4 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(148, 228, 255, ${runePulse.toFixed(2)})`;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(archX - 137, archBaseY - 45 - i * 36, 3.5, 0, Math.PI * 2);
      ctx.arc(archX + 137, archBaseY - 45 - i * 36, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Sanctuary ground
    const groundY = height * 0.72;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
    groundGrad.addColorStop(0, "#23213f");
    groundGrad.addColorStop(0.45, "#191830");
    groundGrad.addColorStop(1, "#0e0e1e");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, width, height - groundY);

    // Subtle mossy grass ridge
    ctx.fillStyle = "#213245";
    ctx.beginPath();
    ctx.moveTo(0, groundY + 10);
    for (let x = 0; x <= width; x += 80) {
      ctx.quadraticCurveTo(x + 40, groundY - 8 + Math.sin(x * 0.05) * 6, x + 80, groundY + 10);
    }
    ctx.lineTo(width, groundY + 26);
    ctx.lineTo(0, groundY + 26);
    ctx.closePath();
    ctx.fill();

    // Floating magical crystals near the cliffs
    drawFloatingCrystal(width * 0.27, height * 0.48 + Math.sin(time * 1.9) * 8, 12, "#6ee7ff");
    drawFloatingCrystal(width * 0.73, height * 0.45 + Math.cos(time * 1.7) * 9, 13, "#d2a2ff");
    drawFloatingCrystal(width * 0.35, height * 0.37 + Math.sin(time * 2.3 + 1) * 6, 8, "#ffd27a");

    // Foreground framing fantasy trees (left & right)
    drawFantasyTree(width * 0.05, groundY + 24, 1.08, "#163547", "#59e8d2");
    drawFantasyTree(width * 0.12, groundY + 16, 0.78, "#1b2e47", "#7cc6ff");
    drawFantasyTree(width * 0.88, groundY + 18, 0.82, "#24264a", "#c79bff");
    drawFantasyTree(width * 0.95, groundY + 26, 1.12, "#193042", "#ffb86b");
  }

  function drawCaveCliff(cx, baseY, w, h, glowColor, coreColor) {
    ctx.save();
    // Cliff rock silhouette
    ctx.fillStyle = "#1a1a35";
    ctx.beginPath();
    ctx.moveTo(cx - w, baseY);
    ctx.lineTo(cx - w * 0.65, baseY - h * 0.72);
    ctx.lineTo(cx - w * 0.18, baseY - h);
    ctx.lineTo(cx + w * 0.42, baseY - h * 0.84);
    ctx.lineTo(cx + w, baseY);
    ctx.closePath();
    ctx.fill();

    // Highlighted rock facet
    ctx.fillStyle = "rgba(115, 132, 196, 0.12)";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.18, baseY - h);
    ctx.lineTo(cx + w * 0.1, baseY - h * 0.45);
    ctx.lineTo(cx + w * 0.42, baseY - h * 0.84);
    ctx.closePath();
    ctx.fill();

    // Glowing cave mouth
    const caveW = w * 0.34;
    const caveH = h * 0.36;
    const caveGlow = ctx.createRadialGradient(cx, baseY - caveH * 0.4, 4, cx, baseY - caveH * 0.4, caveW * 1.65);
    caveGlow.addColorStop(0, glowColor);
    caveGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = caveGlow;
    ctx.beginPath();
    ctx.arc(cx, baseY - caveH * 0.4, caveW * 1.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b0b18";
    ctx.beginPath();
    ctx.moveTo(cx - caveW, baseY);
    ctx.quadraticCurveTo(cx - caveW, baseY - caveH, cx, baseY - caveH * 1.1);
    ctx.quadraticCurveTo(cx + caveW, baseY - caveH, cx + caveW, baseY);
    ctx.closePath();
    ctx.fill();

    // Tiny crystal clusters glowing inside cave
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.8 + cx * 0.01);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY - 2);
    ctx.lineTo(cx - 4, baseY - 24);
    ctx.lineTo(cx + 2, baseY - 2);
    ctx.moveTo(cx + 4, baseY - 2);
    ctx.lineTo(cx + 12, baseY - 18);
    ctx.lineTo(cx + 18, baseY - 2);
    ctx.fill();
    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFantasyTree(x, baseY, scale, foliageColor, glowDotColor) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    const sway = Math.sin(time * 1.2 + x * 0.02) * 4;

    // Trunk
    ctx.fillStyle = "#2b2030";
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-5, -90);
    ctx.lineTo(5, -90);
    ctx.lineTo(10, 0);
    ctx.closePath();
    ctx.fill();

    // Layered pine/fantasy canopy
    ctx.fillStyle = foliageColor;
    for (let i = 0; i < 3; i++) {
      const tierY = -58 - i * 44;
      const tierW = 54 - i * 11;
      const tierH = 66 - i * 6;
      ctx.beginPath();
      ctx.moveTo(sway * (i * 0.5 + 0.4), tierY - tierH);
      ctx.lineTo(-tierW + sway * 0.2, tierY);
      ctx.lineTo(tierW + sway * 0.2, tierY);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing magical blossoms/orbs on the tree
    ctx.fillStyle = glowDotColor;
    const spots = [[-18, -74], [14, -68], [-8, -112], [12, -102], [2, -142]];
    spots.forEach(([sx, sy], i) => {
      const a = 0.5 + 0.5 * Math.sin(time * 2.5 + i + x * 0.01);
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(sx + sway * 0.4, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFloatingCrystal(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 1.3 + x) * 0.12);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 2.6);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.92;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size * 1.4);
    ctx.lineTo(size * 0.75, 0);
    ctx.lineTo(0, size * 1.4);
    ctx.lineTo(-size * 0.75, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawAltarAndBraziers(egg) {
    const altarY = egg.y + egg.radiusY * 0.88;

    // Warm sanctuary floor glow
    const warmthFactor = 0.25 + (state.warmth / 100) * 0.35 + state.fireBoost * 0.2;
    const floorGlow = ctx.createRadialGradient(egg.x, altarY, 18, egg.x, altarY, 260);
    floorGlow.addColorStop(0, `rgba(255, 166, 77, ${warmthFactor.toFixed(2)})`);
    floorGlow.addColorStop(1, "rgba(255, 166, 77, 0)");
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.ellipse(egg.x, altarY + 12, 260, 74, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone pedestal
    ctx.fillStyle = "#3a3954";
    ctx.beginPath();
    ctx.roundRect(egg.x - 165, altarY + 6, 330, 34, 12);
    ctx.fill();

    ctx.fillStyle = "#2b2a42";
    ctx.beginPath();
    ctx.roundRect(egg.x - 195, altarY + 34, 390, 26, 10);
    ctx.fill();

    // Left & right braziers
    [-135, 135].forEach((offset, idx) => {
      const bx = egg.x + offset;
      const by = altarY + 4;
      ctx.fillStyle = "#4b4561";
      ctx.fillRect(bx - 12, by - 34, 24, 34);
      ctx.fillStyle = "#625a7a";
      ctx.beginPath();
      ctx.moveTo(bx - 24, by - 34);
      ctx.lineTo(bx + 24, by - 34);
      ctx.lineTo(bx + 15, by - 20);
      ctx.lineTo(bx - 15, by - 20);
      ctx.closePath();
      ctx.fill();

      // Flickering flame
      const flameH = (18 + (state.warmth / 100) * 20 + state.fireBoost * 18) *
        (0.88 + Math.sin(time * 9 + idx * 2) * 0.14);
      const flameGrad = ctx.createRadialGradient(bx, by - 40, 2, bx, by - 42, flameH * 1.4);
      flameGrad.addColorStop(0, "#fff5b8");
      flameGrad.addColorStop(0.5, "#ff9233");
      flameGrad.addColorStop(1, "rgba(255, 70, 20, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.arc(bx, by - 42, flameH * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffaa44";
      ctx.beginPath();
      ctx.moveTo(bx - 12, by - 34);
      ctx.quadraticCurveTo(bx - 4, by - 34 - flameH, bx, by - 38 - flameH);
      ctx.quadraticCurveTo(bx + 4, by - 34 - flameH, bx + 12, by - 34);
      ctx.closePath();
      ctx.fill();
    });

    // Woven nest
    ctx.save();
    ctx.fillStyle = "#5c3d28";
    ctx.beginPath();
    ctx.ellipse(egg.x, altarY + 4, egg.radiusX * 1.28, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a5e3c";
    ctx.lineWidth = 4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(egg.x + i * 20, altarY + 4, 24, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawObstacles() {
    for (const ob of obstacles) {
      ctx.save();
      if (ob.type === "rock") {
        // Soft ground shadow
        ctx.fillStyle = "rgba(8, 6, 18, 0.42)";
        ctx.beginPath();
        ctx.ellipse(ob.x, ob.y + ob.r * 0.55, ob.r * 1.15, ob.r * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

        // Main stone boulder
        const rg = ctx.createRadialGradient(ob.x - ob.r * 0.3, ob.y - ob.r * 0.3, 4, ob.x, ob.y, ob.r * 1.1);
        rg.addColorStop(0, "#5c5b7c");
        rg.addColorStop(0.65, "#393754");
        rg.addColorStop(1, "#222036");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(ob.x - ob.r, ob.y + ob.r * 0.42);
        ctx.quadraticCurveTo(ob.x - ob.r * 0.9, ob.y - ob.r * 0.72, ob.x, ob.y - ob.r * 0.78);
        ctx.quadraticCurveTo(ob.x + ob.r * 0.95, ob.y - ob.r * 0.65, ob.x + ob.r, ob.y + ob.r * 0.42);
        ctx.closePath();
        ctx.fill();

        // Moss cap
        ctx.fillStyle = "rgba(74, 158, 134, 0.55)";
        ctx.beginPath();
        ctx.ellipse(ob.x - ob.r * 0.15, ob.y - ob.r * 0.48, ob.r * 0.55, ob.r * 0.22, -0.18, 0, Math.PI * 2);
        ctx.fill();
      } else if (ob.type === "barrier") {
        // Protective runed stone barrier pillar
        const bw = ob.w;
        const bh = ob.h;
        ctx.fillStyle = "rgba(8, 6, 18, 0.45)";
        ctx.beginPath();
        ctx.ellipse(ob.x, ob.y + bh * 0.52, bw * 0.9, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#3e3a5c";
        ctx.beginPath();
        ctx.roundRect(ob.x - bw / 2, ob.y - bh / 2, bw, bh, 8);
        ctx.fill();

        ctx.fillStyle = "#524c75";
        ctx.beginPath();
        ctx.roundRect(ob.x - bw * 0.62, ob.y - bh / 2 - 8, bw * 1.24, 14, 5);
        ctx.fill();

        // Glowing carved rune line (brighter gold/cyan when charged)
        const pulse = 0.55 + 0.4 * Math.sin(time * 2.6 + ob.x * 0.02);
        ctx.strokeStyle = ob.charged
          ? "#fff09c"
          : `rgba(148, 228, 255, ${pulse.toFixed(2)})`;
        ctx.lineWidth = ob.charged ? 4 : 2.5;
        ctx.shadowColor = ob.charged ? "#ffd466" : "#7adfff";
        ctx.shadowBlur = ob.charged ? 18 : 10;
        ctx.beginPath();
        ctx.moveTo(ob.x, ob.y - bh * 0.28);
        ctx.lineTo(ob.x, ob.y + bh * 0.26);
        ctx.stroke();

        if (ob.charged) {
          ctx.beginPath();
          ctx.arc(ob.x, ob.y - bh * 0.48, 8 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
          ctx.fillStyle = "#fff4bd";
          ctx.fill();
        }
      } else if (ob.type === "tree") {
        drawFantasyTree(ob.x, ob.y + 18, 0.62, "#193a4d", "#6ef2d6");
      }
      ctx.restore();
    }
  }

  function drawRuneWave(egg) {
    if (state.runeWave <= 0) return;
    const p = 1 - state.runeWave;
    const r = 65 + p * 170;
    ctx.save();
    ctx.strokeStyle = `rgba(218, 178, 255, ${(state.runeWave * 0.75).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(egg.x, egg.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawEgg(egg) {
    const el = ELEMENTS[selectedElement];
    const hatchRatio = state.hatch / 100;
    const heartbeat = Math.pow(Math.max(0, Math.sin(time * (2.6 + hatchRatio * 4.5))), 4);
    const breathScale = 1 + Math.sin(time * 2.2) * 0.018 + heartbeat * (0.025 + hatchRatio * 0.02);
    const hoverY = Math.sin(time * 2.0) * (3 + hatchRatio * 3.5);

    ctx.save();
    ctx.translate(egg.x, egg.y + egg.radiusY * 0.72 + hoverY);
    ctx.rotate(state.eggWobble * 0.08);
    ctx.scale(state.eggScalePulse * breathScale, (2 - state.eggScalePulse) * breathScale);
    ctx.translate(0, -egg.radiusY * 0.72);

    const rx = egg.radiusX;
    const ry = egg.radiusY;

    // Grounded soft shadow on nest
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#0b0714";
    ctx.beginPath();
    ctx.ellipse(0, ry * 0.78 - hoverY * 0.5, rx * 0.85, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Multi-layered pulsing elemental aura
    const glowSize = ry * (1.75 + heartbeat * 0.25 + hatchRatio * 0.35);
    const aura = ctx.createRadialGradient(0, -ry * 0.05, rx * 0.2, 0, -ry * 0.05, glowSize);
    aura.addColorStop(0, el.glow);
    aura.addColorStop(0.45, el.glow.replace(/0\.\d+\)/, "0.18)"));
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -ry * 0.05, glowSize, 0, Math.PI * 2);
    ctx.fill();

    // Subtle rotating arcane halo behind the egg
    ctx.save();
    ctx.translate(0, -ry * 0.06);
    ctx.rotate(time * 0.35);
    ctx.strokeStyle = el.crack;
    ctx.globalAlpha = 0.2 + heartbeat * 0.16 + hatchRatio * 0.2;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([14, 12, 4, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, ry * 1.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Back orbiting elemental motes
    for (let i = 0; i < 4; i++) {
      const a = time * (1.1 + i * 0.15) + i * (Math.PI / 2);
      if (Math.sin(a) < 0) {
        const mx = Math.cos(a) * (rx * 1.48);
        const my = Math.sin(a) * 26 - 8;
        ctx.fillStyle = el.spark;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Egg silhouette path
    const traceEgg = () => {
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.bezierCurveTo(rx * 0.92, -ry * 0.96, rx * 1.16, ry * 0.18, rx * 0.9, ry * 0.72);
      ctx.bezierCurveTo(rx * 0.65, ry * 1.04, -rx * 0.65, ry * 1.04, -rx * 0.9, ry * 0.72);
      ctx.bezierCurveTo(-rx * 1.16, ry * 0.18, -rx * 0.92, -ry * 0.96, 0, -ry);
      ctx.closePath();
    };

    // Outer rim bloom stroke
    ctx.save();
    traceEgg();
    ctx.shadowColor = el.spark;
    ctx.shadowBlur = 18 + heartbeat * 14;
    const shellGrad = ctx.createRadialGradient(-rx * 0.34, -ry * 0.4, rx * 0.08, 0, ry * 0.1, ry * 1.2);
    shellGrad.addColorStop(0, el.shellLight);
    shellGrad.addColorStop(0.45, el.shellMid);
    shellGrad.addColorStop(0.88, el.shellDark);
    shellGrad.addColorStop(1, "#12091c");
    ctx.fillStyle = shellGrad;
    ctx.fill();
    ctx.restore();

    // Clip to egg for detailed sprite layers
    ctx.save();
    traceEgg();
    ctx.clip();

    // Inner heartbeat core glow
    const coreGlow = ctx.createRadialGradient(0, ry * 0.1, 4, 0, ry * 0.1, rx * 0.95);
    coreGlow.addColorStop(0, el.crack);
    coreGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.08 + heartbeat * 0.24 + hatchRatio * 0.18;
    ctx.fillStyle = coreGlow;
    ctx.fillRect(-rx * 1.4, -ry * 1.2, rx * 2.8, ry * 2.4);
    ctx.globalAlpha = 1;

    // Overlapping ornate dragon scales
    for (let row = -4; row <= 4; row++) {
      for (let col = -4; col <= 4; col++) {
        const sx = col * 24 + (row % 2 === 0 ? 0 : 12);
        const sy = row * 20;
        ctx.fillStyle = row % 2 === 0 ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.09)";
        ctx.beginPath();
        ctx.arc(sx, sy, 13, 0, Math.PI);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, 12.5, 0.18, Math.PI - 0.18);
        ctx.stroke();
      }
    }

    // Subtle decorative rune band around the equator
    ctx.strokeStyle = el.crack;
    ctx.globalAlpha = 0.28 + heartbeat * 0.2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, ry * 0.12, rx * 1.05, 16, 0, 0, Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Sweeping specular shimmer band
    const shimmerX = ((time * 0.42) % 2.4 - 1.2) * rx * 1.5;
    const shimGrad = ctx.createLinearGradient(shimmerX - 24, -ry, shimmerX + 24, ry);
    shimGrad.addColorStop(0, "rgba(255,255,255,0)");
    shimGrad.addColorStop(0.5, "rgba(255,255,255,0.22)");
    shimGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shimGrad;
    ctx.fillRect(-rx * 1.4, -ry * 1.2, rx * 2.8, ry * 2.4);

    // Curved gloss highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.beginPath();
    ctx.ellipse(-rx * 0.32, -ry * 0.38, rx * 0.2, ry * 0.34, 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.ellipse(-rx * 0.38, -ry * 0.56, rx * 0.08, ry * 0.11, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Progressive glowing cracks with bloom
    if (state.hatch >= 30 || mode === "hatching") {
      ctx.strokeStyle = el.crack;
      ctx.shadowColor = el.spark;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-20, -30);
      ctx.lineTo(-4, -10);
      ctx.lineTo(-14, 14);
      ctx.stroke();
    }
    if (state.hatch >= 62 || mode === "hatching") {
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(18, -24);
      ctx.lineTo(30, -2);
      ctx.stroke();
    }
    if (state.hatch >= 84 || mode === "hatching") {
      ctx.beginPath();
      ctx.moveTo(-14, 14);
      ctx.lineTo(8, 24);
      ctx.lineTo(2, 50);
      ctx.moveTo(18, -24);
      ctx.lineTo(6, -58);
      ctx.stroke();
    }

    ctx.restore();

    // Crisp luminous outer rim highlight
    traceEgg();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Front orbiting elemental motes
    for (let i = 0; i < 4; i++) {
      const a = time * (1.1 + i * 0.15) + i * (Math.PI / 2);
      if (Math.sin(a) >= 0) {
        const mx = Math.cos(a) * (rx * 1.48);
        const my = Math.sin(a) * 26 - 8;
        ctx.save();
        ctx.fillStyle = el.spark;
        ctx.shadowColor = el.spark;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBabyDragon(egg) {
    const el = ELEMENTS[selectedElement];
    const bounce = Math.abs(Math.sin(time * (state.dragonHappy > 0 ? 11 : 3.2))) *
      (state.dragonHappy > 0 ? 22 : 7);
    const dx = egg.x;
    const dy = egg.y + 8 - bounce;
    const wingFlap = Math.sin(time * 9) * 0.35;

    ctx.save();
    ctx.translate(dx, dy);

    // Aura
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 120);
    aura.addColorStop(0, el.glow);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 120, 0, Math.PI * 2);
    ctx.fill();

    // Wings
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * 24, -6);
      ctx.rotate(side * (0.4 + wingFlap));
      ctx.fillStyle = el.dragonWing;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 54, -46, side * 66, -4);
      ctx.quadraticCurveTo(side * 42, 10, side * 28, 20);
      ctx.quadraticCurveTo(side * 12, 14, 0, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Tail
    ctx.strokeStyle = el.dragonBody;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(22, 34);
    ctx.quadraticCurveTo(58, 36 + Math.sin(time * 5) * 8, 66, 10);
    ctx.stroke();

    // Body
    ctx.fillStyle = el.dragonBody;
    ctx.beginPath();
    ctx.ellipse(0, 20, 34, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly
    ctx.fillStyle = el.dragonBelly;
    ctx.beginPath();
    ctx.ellipse(0, 24, 21, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = el.dragonBody;
    ctx.beginPath();
    ctx.ellipse(0, -24, 30, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Horns
    ctx.fillStyle = "#f2dfb5";
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 14, -42);
      ctx.lineTo(side * 26, -64);
      ctx.lineTo(side * 6, -47);
      ctx.closePath();
      ctx.fill();
    });

    // Eyes
    const blinking = state.dragonBlink > 0;
    [-12, 12].forEach((ex) => {
      if (blinking) {
        ctx.strokeStyle = "#1b1429";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex - 6, -24);
        ctx.lineTo(ex + 6, -24);
        ctx.stroke();
      } else {
        ctx.fillStyle = el.eye;
        ctx.beginPath();
        ctx.arc(ex, -24, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1a1428";
        ctx.beginPath();
        ctx.arc(ex + 1, -24, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex - 1, -26, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Little smile
    ctx.strokeStyle = "#2b1620";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -14, 8, 0.25, Math.PI - 0.25);
    ctx.stroke();

    ctx.restore();

    // Visible floating egg health bar beneath the egg
    if (mode === "playing" || mode === "hatching") {
      const hpRatio = Math.max(0, Math.min(1, state.health / 100));
      const bw = 112;
      const bh = 9;
      const bx = egg.x - bw / 2;
      const by = egg.y + egg.radiusY + 34;

      ctx.save();
      ctx.fillStyle = "rgba(10, 12, 26, 0.82)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hpRatio > 0.55 ? "#59e3b5" : hpRatio > 0.28 ? "#fbbf24" : "#ff4f64";
      ctx.beginPath();
      ctx.roundRect(bx + 1.5, by + 1.5, Math.max(0, (bw - 3) * hpRatio), bh - 3, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawGuardian() {
    const el = ELEMENTS[selectedElement];
    const flap = Math.sin(time * 8.5) * 0.42;

    ctx.save();
    ctx.translate(guardian.x, guardian.y);
    ctx.scale(guardian.facing, 1);

    // Subtle guardian aura
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
    aura.addColorStop(0, el.glow.replace(/0\.\d+\)/, "0.35)"));
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    // Flowing tail
    ctx.strokeStyle = el.dragonBody;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-16, 6);
    ctx.quadraticCurveTo(-40, 12 + Math.sin(time * 6) * 8, -54, 0 + Math.cos(time * 5) * 8);
    ctx.stroke();

    // Back wing
    ctx.save();
    ctx.translate(-4, -4);
    ctx.rotate(-0.45 - flap * 0.9);
    ctx.fillStyle = el.dragonWing;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-22, -38, -42, -16);
    ctx.quadraticCurveTo(-22, -4, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Sleek body
    ctx.fillStyle = el.dragonBody;
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Belly highlight
    ctx.fillStyle = el.dragonBelly;
    ctx.beginPath();
    ctx.ellipse(2, 8, 13, 5, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Front wing
    ctx.save();
    ctx.translate(2, -2);
    ctx.rotate(-0.2 + flap);
    ctx.fillStyle = el.dragonWing;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-18, -44, -46, -24);
    ctx.quadraticCurveTo(-24, -6, 2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Neck & head
    ctx.fillStyle = el.dragonBody;
    ctx.beginPath();
    ctx.ellipse(20, -6, 12, 9, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Horns
    ctx.fillStyle = "#f2dfb5";
    ctx.beginPath();
    ctx.moveTo(15, -13);
    ctx.lineTo(6, -26);
    ctx.lineTo(20, -14);
    ctx.closePath();
    ctx.fill();

    // Glowing eye
    ctx.fillStyle = el.eye;
    ctx.beginPath();
    ctx.arc(24, -8, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Breath charge flash
    if (guardian.flash > 0.1) {
      ctx.fillStyle = el.spark;
      ctx.globalAlpha = guardian.flash * 0.8;
      ctx.beginPath();
      ctx.arc(32, -4, 10 * guardian.flash, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Draw elemental bolts
    for (const b of guardianBolts) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLevel2Elements() {
    if (state.level !== 2 || state.level2Done) return;

    // Collectible Sanctuary Orbs
    for (const o of level2OrbsList) {
      const oy = o.y + Math.sin(time * 2.4 + o.phase) * 10;
      const og = ctx.createRadialGradient(o.x, oy, 3, o.x, oy, o.r * 2.4);
      og.addColorStop(0, "rgba(255, 240, 140, 0.95)");
      og.addColorStop(0.5, "rgba(255, 196, 61, 0.35)");
      og.addColorStop(1, "rgba(255, 196, 61, 0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(o.x, oy, o.r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff5b8";
      ctx.beginPath();
      ctx.arc(o.x, oy, o.r * 0.68, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic Obstacles (horizontal, sine-wave, and orbital patterns)
    for (const h of movingHazards) {
      const col = h.color || "#ff5c7c";
      const blades = h.difficulty === "hard" ? 8 : h.difficulty === "medium" ? 6 : 5;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.angle);

      const hg = ctx.createRadialGradient(0, 0, 4, 0, 0, h.r * 1.9);
      hg.addColorStop(0, col);
      hg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = "#1b1024";
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      for (let i = 0; i < blades; i++) {
        const a = (i / blades) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * h.r * 0.55, Math.sin(a) * h.r * 0.55);
        ctx.lineTo(Math.cos(a + 0.28) * h.r * 1.28, Math.sin(a + 0.28) * h.r * 1.28);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPowerUps(egg) {
    // Shimmering Aegis Shield dome around the egg when active
    if (state.shieldTimer > 0 && (mode === "playing" || mode === "hatching")) {
      const pulse = 0.72 + 0.25 * Math.sin(time * 6);
      ctx.save();
      ctx.strokeStyle = `rgba(122, 232, 255, ${pulse.toFixed(2)})`;
      ctx.fillStyle = "rgba(122, 232, 255, 0.12)";
      ctx.lineWidth = 3.5;
      ctx.shadowColor = "#7ae8ff";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(egg.x, egg.y - 4, egg.radiusY * 1.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (const p of powerUps) {
      const py = p.y + Math.sin(time * 3 + p.phase) * 9;
      const color = p.kind === "shield" ? "#7ae8ff" : p.kind === "heal" ? "#59e3b5" : "#c084fc";
      const icon = p.kind === "shield" ? "🛡️" : p.kind === "heal" ? "💚" : "❄️";

      ctx.save();
      const g = ctx.createRadialGradient(p.x, py, 3, p.x, py, p.r * 2.2);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, py, p.r * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(16, 20, 40, 0.85)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = "16px 'Segoe UI Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icon, p.x, py + 1);
      ctx.restore();
    }
  }

  function drawWisps() {
    const egg = getEggCenter();
    for (const w of wisps) {
      const facing = egg.x >= w.x ? 1 : -1;
      const flap = Math.sin(time * 12 + w.wobble) * 0.45;
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.scale(facing, 1);

      if (w.kind === "imp") {
        // Shadow Imp aura
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, w.r * 1.9);
        g.addColorStop(0, "rgba(186, 114, 255, 0.42)");
        g.addColorStop(1, "rgba(186, 114, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, w.r * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Bat wings
        ctx.save();
        ctx.rotate(-0.3 + flap);
        ctx.fillStyle = "#3a1e5c";
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.quadraticCurveTo(-24, -28, -32, -8);
        ctx.quadraticCurveTo(-18, -2, -6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Body
        ctx.fillStyle = "#26143d";
        ctx.beginPath();
        ctx.ellipse(0, 2, 16, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Horns
        ctx.fillStyle = "#a855f7";
        ctx.beginPath();
        ctx.moveTo(-6, -9);
        ctx.lineTo(-14, -22);
        ctx.lineTo(-1, -11);
        ctx.moveTo(4, -9);
        ctx.lineTo(12, -22);
        ctx.lineTo(9, -10);
        ctx.fill();

        // Glowing angry eyes
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.arc(4, -2, 3.2, 0, Math.PI * 2);
        ctx.arc(11, -1, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Spiky tail
        ctx.strokeStyle = "#5b2a86";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-14, 6);
        ctx.quadraticCurveTo(-24, 14 + Math.sin(time * 8 + w.wobble) * 5, -28, 2);
        ctx.stroke();
      } else {
        // Frost Sprite aura
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, w.r * 2.0);
        g.addColorStop(0, "rgba(180, 240, 255, 0.78)");
        g.addColorStop(0.5, "rgba(77, 171, 247, 0.42)");
        g.addColorStop(1, "rgba(77, 171, 247, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, w.r * 2.0, 0, Math.PI * 2);
        ctx.fill();

        // Trailing icy cape
        ctx.fillStyle = "rgba(116, 192, 252, 0.78)";
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(-18, 4, -22, 16 + Math.sin(time * 7 + w.wobble) * 4);
        ctx.lineTo(-4, 12);
        ctx.lineTo(10, 16);
        ctx.quadraticCurveTo(14, -4, 0, -14);
        ctx.closePath();
        ctx.fill();

        // Hooded head & glowing core
        ctx.fillStyle = "#e8f8ff";
        ctx.beginPath();
        ctx.arc(2, -3, 10, 0, Math.PI * 2);
        ctx.fill();

        // Ice crown spikes
        ctx.fillStyle = "#74c0fc";
        ctx.beginPath();
        ctx.moveTo(-5, -10);
        ctx.lineTo(-2, -22);
        ctx.lineTo(2, -12);
        ctx.lineTo(7, -20);
        ctx.lineTo(9, -10);
        ctx.closePath();
        ctx.fill();

        // Piercing cyan eyes
        ctx.fillStyle = "#0b3d66";
        ctx.beginPath();
        ctx.arc(5, -3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawEffects() {
    // Fireflies
    for (const f of fireflies) {
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 2.2 + f.phase));
      ctx.fillStyle = `rgba(255, 224, 130, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shell shards
    for (const s of shards) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(0, -s.size * 0.6);
      ctx.lineTo(s.size * 0.6, s.size * 0.4);
      ctx.lineTo(-s.size * 0.5, s.size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Particles
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating texts
    ctx.font = "700 15px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const t of floatingTexts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life));
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.save();
    if (state.screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * state.screenShake * 1.4;
      const sy = (Math.random() - 0.5) * state.screenShake * 1.4;
      ctx.translate(sx, sy);
    }
    drawSkyAndMountains();
    const egg = getEggCenter();
    drawAltarAndBraziers(egg);
    drawObstacles();
    drawRuneWave(egg);
    if (mode === "hatched") {
      drawBabyDragon(egg);
    } else {
      drawEgg(egg);
    }
    if (mode === "playing" || mode === "hatching") {
      drawGuardian();
    }
    drawLevel2Elements();
    drawPowerUps(egg);
    drawWisps();
    drawEffects();
    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Events
  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check magical power-ups first
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const p = powerUps[i];
      const py = p.y + Math.sin(time * 3 + p.phase) * 9;
      if (Math.hypot(x - p.x, y - py) <= p.r * 1.8) {
        activatePowerUp(p, py);
        powerUps.splice(i, 1);
        return;
      }
    }

    // Check Level 2 collectible orbs first
    if (state.level === 2 && !state.level2Done) {
      for (let i = level2OrbsList.length - 1; i >= 0; i--) {
        const o = level2OrbsList[i];
        const oy = o.y + Math.sin(time * 2.4 + o.phase) * 10;
        if (Math.hypot(x - o.x, y - oy) <= o.r * 1.9) {
          level2OrbsList.splice(i, 1);
          state.level2Orbs += 1;
          state.essence += 15;
          state.score += 150;
          spawnParticles(o.x, oy, "#ffe066", 16, 150, 20);
          spawnFloatingText(o.x, oy - 16, "Orb Collected! +15 ✨", "#ffe066");
          playChime();
          checkLevel2Complete();
          return;
        }
      }
    }

    // Check wisps first
    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i];
      if (Math.hypot(x - w.x, y - w.y) <= w.r * 1.9) {
        wisps.splice(i, 1);
        state.essence += 12;
        state.score += 100;
        state.banished += 1;
        state.hatch = Math.min(100, state.hatch + 2.5);
        registerEnemyDefeat();
        spawnParticles(w.x, w.y, "#74c0fc", 16, 160, 40);
        spawnFloatingText(w.x, w.y - 12, "Banished! +12 ✨", "#9bd1ff");
        playTone(760, 0.14, "sine", 0.06, 1180);
        checkHatch();
        return;
      }
    }

    // Check egg / dragon click
    const egg = getEggCenter();
    const dist = Math.hypot((x - egg.x) / egg.radiusX, (y - egg.y) / egg.radiusY);
    if (dist <= 1.25) {
      tapEgg(x, y);
    }
  });

  btnWarm.addEventListener("click", actionWarm);
  btnSing.addEventListener("click", actionSing);
  btnPolish.addEventListener("click", actionPolish);

  function fireGuardianBolt(targetWisp = null) {
    if (mode !== "playing" || guardian.attackCooldown > 0) return;
    guardian.attackCooldown = 0.55;
    guardian.flash = 1.0;
    let dx = guardian.facing;
    let dy = 0;
    if (targetWisp) {
      dx = targetWisp.x - guardian.x;
      dy = targetWisp.y - guardian.y;
      guardian.facing = dx >= 0 ? 1 : -1;
    }
    const dist = Math.hypot(dx, dy) || 1;
    guardianBolts.push({
      x: guardian.x + guardian.facing * 24,
      y: guardian.y - 4,
      vx: (dx / dist) * 500,
      vy: (dy / dist) * 500,
      life: 1.1,
      color: ELEMENTS[selectedElement].spark,
    });
    playTone(420, 0.14, "sawtooth", 0.04, 680);
  }

  window.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }
    keys.add(key);

    if (e.key === "1") actionWarm();
    if (e.key === "2") actionSing();
    if (e.key === "3") actionPolish();
    if (e.key === "Escape" || key === "p") {
      togglePause();
      return;
    }
    if (e.key === " " && mode === "playing") {
      // Aim at nearest wisp if any, otherwise shoot straight ahead
      let nearest = null;
      let best = Infinity;
      for (const w of wisps) {
        const d = Math.hypot(w.x - guardian.x, w.y - guardian.y);
        if (d < best) {
          best = d;
          nearest = w;
        }
      }
      fireGuardianBolt(nearest);
    }
  });

  window.addEventListener("keyup", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys.delete(key);
  });

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "🔇" : "🔊";
    if (settingsMuteBtn) settingsMuteBtn.textContent = muted ? "Off 🔇" : "On 🔊";
    if (muted) {
      stopMusic();
    } else if (mode === "playing" || mode === "hatching") {
      startMusic();
    }
  });

  function togglePause() {
    if (mode === "playing") {
      mode = "paused";
      pauseOverlay.classList.remove("hidden");
      pauseBtn.textContent = "▶";
    } else if (mode === "paused") {
      mode = "playing";
      pauseOverlay.classList.add("hidden");
      pauseBtn.textContent = "⏸";
    }
  }

  if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
  if (resumeBtn) resumeBtn.addEventListener("click", togglePause);
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      pauseOverlay.classList.add("hidden");
      pauseBtn.textContent = "⏸";
      resetGame();
      mode = "playing";
      startMusic();
      showToast("Game restarted! Level 1 ready.");
    });
  }
  if (pauseMenuBtn) {
    pauseMenuBtn.addEventListener("click", () => {
      pauseOverlay.classList.add("hidden");
      pauseBtn.textContent = "⏸";
      hudTop.classList.add("hidden");
      hudBottom.classList.add("hidden");
      stageBanner.classList.add("hidden");
      objectivePill.classList.add("hidden");
      mode = "title";
      titleOverlay.classList.remove("hidden");
    });
  }

  if (instructionsBtn) {
    instructionsBtn.addEventListener("click", () => {
      titleOverlay.classList.add("hidden");
      instructionsOverlay.classList.remove("hidden");
    });
  }
  if (closeInstructionsBtn) {
    closeInstructionsBtn.addEventListener("click", () => {
      instructionsOverlay.classList.add("hidden");
      titleOverlay.classList.remove("hidden");
    });
  }
  if (settingsBtn) {
    settingsBtn.addEventListener("click", () => {
      titleOverlay.classList.add("hidden");
      settingsOverlay.classList.remove("hidden");
    });
  }
  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener("click", () => {
      settingsOverlay.classList.add("hidden");
      titleOverlay.classList.remove("hidden");
    });
  }
  if (settingsMuteBtn) {
    settingsMuteBtn.addEventListener("click", () => {
      muteBtn.click();
    });
  }
  if (difficultySelect) {
    difficultySelect.addEventListener("change", () => {
      showToast(`Difficulty set to ${difficultySelect.value}`);
    });
  }

  eggChoices.forEach((btn) => {
    btn.addEventListener("click", () => {
      eggChoices.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedElement = btn.dataset.element;
    });
  });

  startBtn.addEventListener("click", () => {
    ensureAudio();
    startMusic();
    resetGame();
    mode = "playing";
    titleOverlay.classList.add("hidden");
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
    stageBanner.classList.remove("hidden");
    objectivePill.classList.remove("hidden");
    showToast("Level 1: Fly near both stone barriers to charge them!");
  });

  petDragonBtn.addEventListener("click", () => {
    const egg = getEggCenter();
    tapEgg(egg.x, egg.y - 12);
  });

  replayBtn.addEventListener("click", () => {
    hatchOverlay.classList.add("hidden");
    hudTop.classList.add("hidden");
    hudBottom.classList.add("hidden");
    stageBanner.classList.add("hidden");
    objectivePill.classList.add("hidden");
    mode = "title";
    titleOverlay.classList.remove("hidden");
  });

  retryBtn.addEventListener("click", () => {
    gameOverOverlay.classList.add("hidden");
    resetGame();
    mode = "playing";
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
    stageBanner.classList.remove("hidden");
    objectivePill.classList.remove("hidden");
    showToast("Level 1: Fly near both stone barriers to charge them!");
  });

  window.addEventListener("resize", resize);
  resize();
  updateHud();
  requestAnimationFrame(loop);
})();
