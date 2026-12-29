(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hudTop = document.getElementById("hudTop");
  const hudBottom = document.getElementById("hudBottom");
  const stageBanner = document.getElementById("stageBanner");
  const eggNameLabel = document.getElementById("eggNameLabel");
  const stageLabel = document.getElementById("stageLabel");
  const warmthBar = document.getElementById("warmthBar");
  const bondBar = document.getElementById("bondBar");
  const hatchBar = document.getElementById("hatchBar");
  const warmthVal = document.getElementById("warmthVal");
  const bondVal = document.getElementById("bondVal");
  const hatchVal = document.getElementById("hatchVal");
  const essenceBadge = document.getElementById("essenceBadge");
  const muteBtn = document.getElementById("muteBtn");
  const toastEl = document.getElementById("toast");

  const titleOverlay = document.getElementById("titleOverlay");
  const hatchOverlay = document.getElementById("hatchOverlay");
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

  // Game state
  let width = 1280;
  let height = 720;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let mode = "title"; // "title" | "playing" | "hatching" | "hatched"
  let selectedElement = "ember";
  let time = 0;
  let elapsedPlayTime = 0;

  const state = {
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
  };

  // Ambient stars, fireflies, particles, wisps, shell shards
  let stars = [];
  let fireflies = [];
  let particles = [];
  let floatingTexts = [];
  let wisps = [];
  let shards = [];
  let toastTimer = null;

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
  }

  function getEggCenter() {
    return {
      x: width * 0.5,
      y: height * 0.57,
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
    elapsedPlayTime = 0;
    wisps = [];
    shards = [];
    particles = [];
    floatingTexts = [];
    eggNameLabel.textContent = ELEMENTS[selectedElement].name;
    stageLabel.textContent = "Dormant";
    updateHud();
  }

  function updateHud() {
    const w = Math.round(state.warmth);
    const b = Math.round(state.bond);
    const h = Math.min(100, Math.round(state.hatch));
    warmthBar.style.width = `${w}%`;
    bondBar.style.width = `${b}%`;
    hatchBar.style.width = `${h}%`;
    warmthVal.textContent = `${w}%`;
    bondVal.textContent = `${b}%`;
    hatchVal.textContent = `${h}%`;
    essenceBadge.textContent = `✨ ${state.essence}`;
    stageLabel.textContent = getStageName(state.hatch);

    btnWarm.classList.toggle("cooldown", state.cooldownWarm > 0);
    btnSing.classList.toggle("cooldown", state.cooldownSing > 0);
    btnPolish.classList.toggle("cooldown", state.cooldownPolish > 0);
  }

  // Player actions
  function actionWarm() {
    if (mode !== "playing" || state.cooldownWarm > 0) return;
    state.cooldownWarm = 0.7;
    state.warmth = Math.min(100, state.warmth + 16);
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
    wisps.push({
      x,
      y,
      r: 22,
      speed: 48 + Math.random() * 34,
      wobble: Math.random() * Math.PI * 2,
    });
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
      for (let i = wisps.length - 1; i >= 0; i--) {
        const w = wisps[i];
        w.wobble += dt * 4;
        const dx = egg.x - w.x;
        const dy = egg.y - w.y;
        const dist = Math.hypot(dx, dy) || 1;
        w.x += (dx / dist) * w.speed * dt;
        w.y += (dy / dist) * w.speed * dt + Math.sin(w.wobble) * 20 * dt;

        if (dist < egg.radiusX * 0.9) {
          state.warmth = Math.max(0, state.warmth - 12);
          state.bond = Math.max(0, state.bond - 6);
          state.eggWobbleVel += (dx > 0 ? 1 : -1) * 8;
          spawnParticles(w.x, w.y, "#74c0fc", 12, 120, 40);
          spawnFloatingText(egg.x, egg.y - 60, "Brr! -12 Warmth", "#9bd1ff");
          showToast("A frost wisp chilled the nest!");
          playTone(170, 0.25, "sine", 0.07, 90);
          wisps.splice(i, 1);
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
    sky.addColorStop(0, "#0b1026");
    sky.addColorStop(0.52, "#192145");
    sky.addColorStop(1, "#2a2342");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Moon glow
    const moonX = width * 0.78;
    const moonY = height * 0.2;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 150);
    moonGlow.addColorStop(0, "rgba(255, 244, 214, 0.92)");
    moonGlow.addColorStop(0.22, "rgba(255, 228, 178, 0.3)");
    moonGlow.addColorStop(1, "rgba(255, 228, 178, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff5d9";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Stars
    for (const s of stars) {
      const alpha = 0.35 + 0.6 * Math.abs(Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 248, 228, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant mountain silhouettes
    ctx.fillStyle = "#121731";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.72);
    ctx.lineTo(width * 0.14, height * 0.5);
    ctx.lineTo(width * 0.28, height * 0.63);
    ctx.lineTo(width * 0.48, height * 0.44);
    ctx.lineTo(width * 0.68, height * 0.61);
    ctx.lineTo(width * 0.85, height * 0.47);
    ctx.lineTo(width, height * 0.66);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Sanctuary ground
    const groundY = height * 0.72;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
    groundGrad.addColorStop(0, "#24223d");
    groundGrad.addColorStop(1, "#121122");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, width, height - groundY);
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
  }

  function drawEgg(egg) {
    const el = ELEMENTS[selectedElement];
    ctx.save();
    ctx.translate(egg.x, egg.y + egg.radiusY * 0.72);
    ctx.rotate(state.eggWobble * 0.08);
    ctx.scale(state.eggScalePulse, 2 - state.eggScalePulse);
    ctx.translate(0, -egg.radiusY * 0.72);

    // Aura glow
    const glowSize = egg.radiusY * (1.55 + Math.sin(time * 2.8) * 0.08 + (state.hatch / 100) * 0.25);
    const aura = ctx.createRadialGradient(0, 0, egg.radiusX * 0.3, 0, 0, glowSize);
    aura.addColorStop(0, el.glow);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
    ctx.fill();

    // Egg silhouette
    const rx = egg.radiusX;
    const ry = egg.radiusY;
    ctx.beginPath();
    ctx.moveTo(0, -ry);
    ctx.bezierCurveTo(rx * 0.9, -ry * 0.95, rx * 1.15, ry * 0.2, rx * 0.88, ry * 0.72);
    ctx.bezierCurveTo(rx * 0.65, ry * 1.04, -rx * 0.65, ry * 1.04, -rx * 0.88, ry * 0.72);
    ctx.bezierCurveTo(-rx * 1.15, ry * 0.2, -rx * 0.9, -ry * 0.95, 0, -ry);
    ctx.closePath();

    const shellGrad = ctx.createRadialGradient(-rx * 0.32, -ry * 0.38, rx * 0.1, 0, 0, ry * 1.15);
    shellGrad.addColorStop(0, el.shellLight);
    shellGrad.addColorStop(0.5, el.shellMid);
    shellGrad.addColorStop(1, el.shellDark);
    ctx.fillStyle = shellGrad;
    ctx.fill();

    // Clip to egg for scales and cracks
    ctx.save();
    ctx.clip();

    // Subtle dragon scale arcs
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    for (let row = -2; row <= 3; row++) {
      for (let col = -3; col <= 3; col++) {
        const sx = col * 24 + (row % 2 === 0 ? 0 : 12);
        const sy = row * 24;
        ctx.beginPath();
        ctx.arc(sx, sy, 12, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }

    // Gloss highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    ctx.beginPath();
    ctx.ellipse(-rx * 0.3, -ry * 0.36, rx * 0.22, ry * 0.34, 0.32, 0, Math.PI * 2);
    ctx.fill();

    // Progressive glowing cracks
    if (state.hatch >= 30 || mode === "hatching") {
      ctx.strokeStyle = el.crack;
      ctx.shadowColor = el.crack;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, -28);
      ctx.lineTo(-4, -10);
      ctx.lineTo(-14, 12);
      ctx.stroke();
    }
    if (state.hatch >= 62 || mode === "hatching") {
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(18, -22);
      ctx.lineTo(28, -2);
      ctx.stroke();
    }
    if (state.hatch >= 84 || mode === "hatching") {
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.lineTo(8, 22);
      ctx.lineTo(2, 46);
      ctx.moveTo(18, -22);
      ctx.lineTo(6, -54);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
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
  }

  function drawWisps() {
    for (const w of wisps) {
      const g = ctx.createRadialGradient(w.x, w.y, 4, w.x, w.y, w.r * 1.9);
      g.addColorStop(0, "rgba(214, 244, 255, 0.95)");
      g.addColorStop(0.45, "rgba(77, 171, 247, 0.65)");
      g.addColorStop(1, "rgba(77, 171, 247, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e8f8ff";
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r * 0.48, 0, Math.PI * 2);
      ctx.fill();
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
    drawSkyAndMountains();
    const egg = getEggCenter();
    drawAltarAndBraziers(egg);
    drawRuneWave(egg);
    if (mode === "hatched") {
      drawBabyDragon(egg);
    } else {
      drawEgg(egg);
    }
    drawWisps();
    drawEffects();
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

    // Check wisps first
    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i];
      if (Math.hypot(x - w.x, y - w.y) <= w.r * 1.9) {
        wisps.splice(i, 1);
        state.essence += 12;
        state.banished += 1;
        state.hatch = Math.min(100, state.hatch + 2.5);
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

  window.addEventListener("keydown", (e) => {
    if (e.key === "1") actionWarm();
    if (e.key === "2") actionSing();
    if (e.key === "3") actionPolish();
  });

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "🔇" : "🔊";
  });

  eggChoices.forEach((btn) => {
    btn.addEventListener("click", () => {
      eggChoices.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedElement = btn.dataset.element;
    });
  });

  startBtn.addEventListener("click", () => {
    ensureAudio();
    resetGame();
    mode = "playing";
    titleOverlay.classList.add("hidden");
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
    stageBanner.classList.remove("hidden");
    showToast("Keep the egg warm and watch for frost wisps!");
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
    mode = "title";
    titleOverlay.classList.remove("hidden");
  });

  window.addEventListener("resize", resize);
  resize();
  updateHud();
  requestAnimationFrame(loop);
})();
