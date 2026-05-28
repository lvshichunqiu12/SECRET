const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const hud = document.getElementById("hud");
const memoryStrip = document.getElementById("memoryStrip");
const openedCount = document.getElementById("openedCount");
const nearChest = document.getElementById("nearChest");
const openChestButton = document.getElementById("openChestButton");
const memoryModal = document.getElementById("memoryModal");
const memoryPhoto = document.getElementById("memoryPhoto");
const memoryStep = document.getElementById("memoryStep");
const memoryTitle = document.getElementById("memoryTitle");
const memoryCopy = document.getElementById("memoryCopy");
const continueButton = document.getElementById("continueButton");
const finale = document.getElementById("finale");
const heartStage = document.getElementById("heartStage");
const restartButton = document.getElementById("restartButton");
const finaleMusic = document.getElementById("finaleMusic");

const wifeSprite = new Image();
wifeSprite.src = "./assets/wife-chibi.png";
const componentSheet = new Image();
componentSheet.src = "./assets/game-components.png";
const loveLanternSheet = new Image();
loveLanternSheet.src = "./assets/love-lanterns.png";

const sprites = {
  chestClosed: { x: 46, y: 45, width: 330, height: 220 },
  chestOpen: { x: 432, y: 20, width: 340, height: 265 },
  chestLocked: { x: 815, y: 58, width: 330, height: 225 },
  grassPlatform: { x: 35, y: 335, width: 350, height: 150 },
  heartPlatform: { x: 455, y: 330, width: 315, height: 155 },
  cloudPlatform: { x: 810, y: 335, width: 340, height: 150 },
  waterPit: { x: 45, y: 535, width: 340, height: 175 },
  cloudPit: { x: 430, y: 535, width: 340, height: 190 },
  flowerWall: { x: 840, y: 548, width: 325, height: 170 },
  giftWall: { x: 45, y: 735, width: 360, height: 220 },
  flash: { x: 468, y: 785, width: 300, height: 180 },
  spring: { x: 885, y: 740, width: 270, height: 230 },
  ring: { x: 75, y: 985, width: 220, height: 235 },
  light: { x: 365, y: 990, width: 230, height: 230 },
  star: { x: 625, y: 1015, width: 220, height: 190 },
  sign: { x: 895, y: 1000, width: 290, height: 220 }
};

const memories = [
  {
    title: "初识",
    image: "01.jpg",
    copy: "那时候的我们还不知道，\n这一张普通的合影，\n会成为我后来无数次想起你的开始。"
  },
  {
    title: "表白",
    image: "02.jpg",
    copy: "那天我把喜欢说出口，\n也把未来悄悄交给了你。\n谢谢你，愿意从那一刻开始，站在我身边。"
  },
  {
    title: "迪士尼约会",
    image: "03.jpg",
    copy: "童话里的城堡很漂亮，\n可我那天最想记住的，\n是你在我身边笑起来的样子。"
  },
  {
    title: "生日照相馆",
    image: "04.jpg",
    copy: "那是我的生日，\n但最好的礼物不是蛋糕、不是照片，\n是你陪我一起，把日子过成了纪念。"
  },
  {
    title: "订婚宴",
    image: "05.jpg",
    copy: "从这一天起，\n我们不再只是相爱的人，\n也是彼此认真选择的家人。"
  },
  {
    title: "守护",
    image: "06.jpg",
    copy: "那时你带着我们的宝宝，\n也带着我这一生最深的牵挂。\n我想再对你表白一次：辛苦了，我爱你。"
  },
  {
    title: "一家三口",
    image: "07.jpg",
    copy: "你刚经历了那么辛苦的一切，\n却给了我世界上最珍贵的画面：\n你、宝宝，和终于完整的我们。"
  },
  {
    title: "婚礼",
    image: "08.jpg",
    copy: "这一天，我牵着你的手，\n不是走向一场仪式，\n而是走向以后每一个平凡又珍贵的明天。"
  }
];

const previewMode = new URLSearchParams(window.location.search).get("preview");
const previewFinale = previewMode === "finale";
const previewLevel = /^level[1-8]$/.test(previewMode || "") ? Number(previewMode.replace("level", "")) - 1 : -1;
const chestPositions = [990, 2200, 3650, 5050, 6500, 8050, 9770, 10950];
const chestYOffsets = [0, 0, -152, 0, 0, -150, -334, -294];
const checkpointPositions = [95, 1250, 2700, 4100, 5550, 7050, 8650, 10000];
const signPositions = [210, 1290, 2720, 4130, 5570, 7080, 8680, 10030];
const world = {
  width: 11500,
  ground: 0
};

const state = {
  started: false,
  paused: true,
  finale: false,
  cameraX: 0,
  nearChestIndex: -1,
  lastTime: 0,
  checkpointX: 95,
  respawnUntil: 0,
  hasRingKey: false,
  weddingLights: 0,
  keys: new Set(),
  touched: new Set(),
  player: {
    x: 95,
    y: 0,
    vx: 0,
    vy: 0,
    width: 42,
    height: 72,
    grounded: false,
    facing: 1,
    previousX: 0,
    previousY: 0
  },
  chests: memories.map((memory, index) => ({
    x: chestPositions[index],
    yOffset: chestYOffsets[index],
    opened: false,
    memory,
    required: index === 4 ? "ring" : index === 7 ? "lights" : null
  })),
  platforms: [],
  solidBlocks: [],
  hazards: [],
  springs: [],
  collectibles: []
};

const palette = [
  ["#93dcff", "#ffe3cf"],
  ["#ffbdd0", "#fff0b7"],
  ["#83c7ff", "#f6d984"],
  ["#f9c78f", "#ffe9c8"],
  ["#d9b7ff", "#ffd6e0"],
  ["#1f235a", "#805f9f"],
  ["#66506e", "#ffc5bb"],
  ["#f7e5cf", "#f9a7be"]
];

function resize() {
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  world.ground = Math.min(window.innerHeight - 96, window.innerHeight * 0.76);
  buildPlatforms();
  if (state.player.y === 0) {
    state.player.y = world.ground - state.player.height;
  }
}

function buildPlatforms() {
  const g = world.ground;
  state.platforms = [
    { x: 1450, y: g - 76, width: 128, height: 18, kind: "heart" },
    { x: 1605, y: g - 122, width: 132, height: 18, kind: "heart" },
    { x: 1780, y: g - 96, width: 132, height: 18, kind: "heart" },
    { x: 3000, y: g - 84, width: 122, height: 18, kind: "cloud" },
    { x: 3270, y: g - 128, width: 136, height: 18, kind: "cloud" },
    { x: 3560, y: g - 152, width: 220, height: 18, kind: "cloud" },
    { x: 4380, y: g - 96, width: 130, height: 18, kind: "studio" },
    { x: 4620, y: g - 132, width: 138, height: 18, kind: "studio" },
    { x: 6005, y: g - 82, width: 124, height: 18, kind: "petal" },
    { x: 6180, y: g - 135, width: 134, height: 18, kind: "petal" },
    { x: 7425, baseX: 7425, y: g - 92, width: 134, height: 18, kind: "star", moveRange: 70, speed: 0.9, phase: 0 },
    { x: 7670, baseX: 7670, y: g - 142, width: 140, height: 18, kind: "star", moveRange: 80, speed: 0.82, phase: 1.8 },
    { x: 7955, y: g - 150, width: 210, height: 18, kind: "star" },
    { x: 8790, y: g - 68, width: 148, height: 18, kind: "home" },
    { x: 8975, y: g - 118, width: 148, height: 18, kind: "home" },
    { x: 9160, y: g - 168, width: 148, height: 18, kind: "home" },
    { x: 9345, y: g - 218, width: 190, height: 18, kind: "home" },
    { x: 9625, y: g - 350, width: 310, height: 18, kind: "home" },
    { x: 10250, y: g - 58, width: 130, height: 18, kind: "wedding" },
    { x: 10445, y: g - 102, width: 140, height: 18, kind: "wedding" },
    { x: 10645, y: g - 126, width: 150, height: 18, kind: "wedding" },
    { x: 10820, y: g - 310, width: 300, height: 18, kind: "wedding" }
  ];
  state.solidBlocks = [
    { x: 545, y: g - 46, width: 122, height: 46, kind: "grass" },
    { x: 675, y: g - 92, width: 122, height: 92, kind: "grass" },
    { x: 1650, y: g - 58, width: 250, height: 58, kind: "flower" },
    { x: 5750, y: g - 70, width: 250, height: 70, kind: "gift" },
    { x: 10510, y: g - 50, width: 110, height: 50, kind: "heart" }
  ];
  state.hazards = [
    { x: 315, y: g - 8, width: 90, height: 30, kind: "water" },
    { x: 2925, y: g - 8, width: 118, height: 30, kind: "cloudPit" },
    { x: 3215, y: g - 8, width: 175, height: 30, kind: "cloudPit" },
    { x: 3522, y: g - 8, width: 124, height: 30, kind: "cloudPit" },
    { x: 4250, y: g - 8, width: 92, height: 28, kind: "flash", phase: 0 },
    { x: 4490, y: g - 8, width: 92, height: 28, kind: "flash", phase: 1.2 },
    { x: 4730, y: g - 8, width: 92, height: 28, kind: "flash", phase: 2.4 },
    { x: 4930, y: g - 8, width: 92, height: 28, kind: "flash", phase: 0.6 },
    { x: 7270, y: g - 8, width: 360, height: 30, kind: "cloudPit" },
    { x: 7700, y: g - 8, width: 190, height: 30, kind: "cloudPit" },
    { x: 9545, y: g - 8, width: 120, height: 30, kind: "cloudPit" }
  ];
  state.springs = [
    { x: 9468, y: g - 242, width: 48, height: 24, power: 900, visualLift: 10 },
    { x: 10700, y: g - 150, width: 48, height: 24, power: 900, visualLift: 10 }
  ];
  state.collectibles = [
    { id: "star-1", x: 3045, y: g - 134, kind: "star", collected: preserveCollected("star-1") },
    { id: "star-2", x: 3336, y: g - 178, kind: "star", collected: preserveCollected("star-2") },
    { id: "star-3", x: 3650, y: g - 202, kind: "star", collected: preserveCollected("star-3") },
    { id: "ring-key", x: 6238, y: g - 188, kind: "ring", collected: state.hasRingKey || preserveCollected("ring-key") },
    { id: "light-1", x: 10190, y: g - 96, kind: "light", lanternIndex: 0, collected: preserveCollected("light-1") },
    { id: "light-2", x: 10345, y: g - 132, kind: "light", lanternIndex: 1, collected: preserveCollected("light-2") },
    { id: "light-3", x: 10712, y: g - 182, kind: "light", lanternIndex: 2, collected: preserveCollected("light-3") }
  ];
}

function initHud() {
  memoryStrip.innerHTML = "";
  memories.forEach((_, index) => {
    const dot = document.createElement("div");
    dot.className = "memory-dot";
    dot.dataset.index = String(index);
    memoryStrip.appendChild(dot);
  });
}

function resetGame() {
  state.paused = false;
  state.finale = false;
  state.cameraX = 0;
  state.nearChestIndex = -1;
  state.checkpointX = 95;
  state.respawnUntil = 0;
  state.hasRingKey = false;
  state.weddingLights = 0;
  state.keys.clear();
  state.touched.clear();
  state.player.x = 95;
  state.player.y = world.ground - state.player.height;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.facing = 1;
  state.player.previousX = state.player.x;
  state.player.previousY = state.player.y;
  state.chests.forEach((chest) => {
    chest.opened = false;
  });
  state.collectibles.forEach((item) => {
    item.collected = false;
  });
  finale.classList.remove("active");
  heartStage.innerHTML = "";
  updateHud();
}

async function startJourneyMusic() {
  try {
    finaleMusic.loop = true;
    finaleMusic.volume = 0.5;
    await finaleMusic.play();
  } catch {
    finaleMusic.volume = 0.5;
    finaleMusic.controls = true;
  }
}

function updateHud() {
  const total = state.chests.filter((chest) => chest.opened).length;
  openedCount.textContent = String(total);
  document.querySelectorAll(".memory-dot").forEach((dot, index) => {
    dot.classList.toggle("opened", state.chests[index].opened);
  });
}

function preserveCollected(id) {
  return state.collectibles.find((item) => item.id === id)?.collected || false;
}

function activePlatform(platform) {
  if (!platform.moveRange) {
    return platform;
  }
  const time = performance.now() / 1000;
  const baseX = platform.baseX ?? platform.x;
  return {
    ...platform,
    x: baseX + Math.sin(time * platform.speed + platform.phase) * platform.moveRange
  };
}

function playerRect() {
  const p = state.player;
  return { x: p.x, y: p.y, width: p.width, height: p.height };
}

function intersects(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function setCheckpointByProgress() {
  const pCenter = state.player.x + state.player.width / 2;
  for (let i = checkpointPositions.length - 1; i >= 0; i -= 1) {
    const requiredMemoriesOpened = state.chests.slice(0, i).every((chest) => chest.opened);
    if (requiredMemoriesOpened && pCenter >= checkpointPositions[i]) {
      state.checkpointX = checkpointPositions[i];
      return;
    }
  }
}

function respawnPlayer() {
  const p = state.player;
  p.x = state.checkpointX;
  p.y = world.ground - p.height;
  p.previousX = p.x;
  p.previousY = p.y;
  p.vx = 0;
  p.vy = 0;
  p.grounded = true;
  state.respawnUntil = performance.now() + 720;
}

function chestAnchorY(chest) {
  return world.ground - 44 + (chest.yOffset || 0);
}

function drawBackground(width, height) {
  const segmentWidth = world.width / palette.length;
  const segment = Math.min(7, Math.max(0, Math.floor((state.cameraX + width * 0.5) / segmentWidth)));
  const colors = palette[segment];
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.62, colors[1]);
  gradient.addColorStop(1, "#80c477");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  drawSunMoon(segment, width);
  drawClouds(width);
  drawDistantShapes(segment, width, height);
}

function drawSunMoon(segment, width) {
  ctx.save();
  ctx.globalAlpha = segment >= 5 ? 0.78 : 0.85;
  ctx.fillStyle = segment >= 5 ? "#fff4b8" : "#fff0a7";
  ctx.beginPath();
  ctx.arc(width - 100, 96, segment >= 5 ? 28 : 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawClouds(width) {
  const offset = -state.cameraX * 0.18;
  ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
  for (let i = 0; i < 11; i += 1) {
    const x = ((i * 240 + offset) % (width + 260)) - 120;
    const y = 70 + (i % 3) * 42;
    roundedRect(x, y, 92, 28, 14);
  }
}

function drawDistantShapes(segment, width, height) {
  const base = world.ground + 18;
  const offset = -state.cameraX * 0.42;
  ctx.save();
  ctx.translate(offset, 0);
  for (let i = -1; i < 12; i += 1) {
    const x = i * 420;
    if (segment === 2) {
      drawCastle(x + 100, base - 170);
    } else if (segment === 6) {
      drawHouse(x + 120, base - 120);
    } else if (segment === 7) {
      drawArch(x + 130, base - 146);
    } else {
      drawHill(x, height, segment);
    }
  }
  ctx.restore();
}

function drawHill(x, height, segment) {
  ctx.fillStyle = segment >= 5 ? "rgba(75, 63, 112, 0.28)" : "rgba(83, 154, 100, 0.24)";
  ctx.beginPath();
  ctx.moveTo(x, height);
  ctx.quadraticCurveTo(x + 160, world.ground - 95, x + 340, height);
  ctx.closePath();
  ctx.fill();
}

function drawCastle(x, y) {
  ctx.fillStyle = "rgba(116, 88, 160, 0.34)";
  ctx.fillRect(x, y + 56, 170, 118);
  ctx.fillRect(x + 24, y + 16, 42, 158);
  ctx.fillRect(x + 104, y, 42, 174);
  ctx.fillStyle = "rgba(255, 246, 220, 0.56)";
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 16);
  ctx.lineTo(x + 45, y - 26);
  ctx.lineTo(x + 66, y + 16);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 104, y);
  ctx.lineTo(x + 125, y - 42);
  ctx.lineTo(x + 146, y);
  ctx.fill();
}

function drawHouse(x, y) {
  ctx.fillStyle = "rgba(255, 248, 221, 0.34)";
  ctx.fillRect(x, y + 48, 190, 126);
  ctx.fillStyle = "rgba(117, 69, 96, 0.35)";
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 55);
  ctx.lineTo(x + 95, y - 20);
  ctx.lineTo(x + 204, y + 55);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 235, 132, 0.68)";
  ctx.fillRect(x + 78, y + 94, 36, 44);
}

function drawArch(x, y) {
  ctx.strokeStyle = "rgba(255, 248, 243, 0.58)";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(x + 90, y + 92, 90, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 213, 226, 0.68)";
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.arc(x + i * 26, y + 85 - Math.sin(i) * 24, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWorld() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  drawBackground(width, height);

  ctx.save();
  ctx.translate(-state.cameraX, 0);
  drawGround(width, height);
  drawDecorations(height);
  drawHazards();
  drawSprings();
  drawSolidBlocks();
  drawPlatforms();
  drawCollectibles();
  drawChests();
  drawPlayer();
  drawRespawnSparkle();
  ctx.restore();
}

function canUseComponentSheet() {
  return componentSheet.complete && componentSheet.naturalWidth > 0;
}

function canUseLanternSheet() {
  return loveLanternSheet.complete && loveLanternSheet.naturalWidth > 0;
}

function drawComponent(name, x, y, width, height, options = {}) {
  const sprite = sprites[name];
  if (!sprite || !canUseComponentSheet()) {
    return false;
  }
  ctx.save();
  if (options.alpha !== undefined) {
    ctx.globalAlpha = options.alpha;
  }
  if (options.flip) {
    ctx.translate(x + width / 2, y);
    ctx.scale(-1, 1);
    ctx.drawImage(componentSheet, sprite.x, sprite.y, sprite.width, sprite.height, -width / 2, 0, width, height);
  } else {
    ctx.drawImage(componentSheet, sprite.x, sprite.y, sprite.width, sprite.height, x, y, width, height);
  }
  ctx.restore();
  return true;
}

function drawLoveLantern(index, x, y, bob) {
  if (!canUseLanternSheet()) {
    return false;
  }
  const sw = loveLanternSheet.naturalWidth / 3;
  const sh = loveLanternSheet.naturalHeight;
  const sx = Math.max(0, Math.min(2, index)) * sw;
  const width = 58;
  const height = width * (sh / sw);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = "#ffe799";
  ctx.beginPath();
  ctx.arc(0, 0, 34 + Math.sin(performance.now() / 260 + index) * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.drawImage(loveLanternSheet, sx, 0, sw, sh, -width / 2, -height / 2, width, height);
  ctx.restore();
  return true;
}

function drawGround(width, height) {
  const start = Math.floor(state.cameraX / 120) * 120 - 240;
  ctx.fillStyle = "#78bd6b";
  ctx.fillRect(state.cameraX - 40, world.ground, width + 80, height - world.ground);
  ctx.fillStyle = "rgba(255, 248, 243, 0.32)";
  for (let x = start; x < state.cameraX + width + 240; x += 120) {
    roundedRect(x + 20, world.ground + 18, 56, 10, 5);
  }
}

function drawDecorations(height) {
  for (let i = 0; i < memories.length; i += 1) {
    const x = signPositions[i];
    drawSign(x, world.ground - 68, i + 1);
    drawFlowers(x + 112, world.ground - 18, i);
  }
  drawFinish(world.width - 390, world.ground - 166);
  if (height > 0) {
    drawSmallHearts();
  }
}

function drawSign(x, y, number) {
  if (drawComponent("sign", x - 4, y - 38, 92, 72)) {
    ctx.font = "900 18px sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#fff8f3";
    ctx.strokeText(String(number).padStart(2, "0"), x + 39, y + 19);
    ctx.fillStyle = "#b92f5a";
    ctx.fillText(String(number).padStart(2, "0"), x + 39, y + 21);
    return;
  }
  ctx.fillStyle = "#8d6548";
  ctx.fillRect(x + 34, y + 30, 10, 38);
  ctx.fillStyle = "#fff8f3";
  roundedRect(x, y, 78, 36, 8);
  ctx.fillStyle = "#b92f5a";
  ctx.font = "800 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(String(number).padStart(2, "0"), x + 39, y + 24);
}

function drawFlowers(x, y, index) {
  const colors = ["#f2577d", "#ffd76e", "#8bd3ff"];
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = colors[(index + i) % colors.length];
    ctx.beginPath();
    ctx.arc(x + i * 18, y - (i % 2) * 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSmallHearts() {
  ctx.fillStyle = "rgba(233, 85, 126, 0.32)";
  for (let i = 0; i < Math.ceil(world.width / 360); i += 1) {
    const x = 360 + i * 360;
    const y = world.ground - 130 - (i % 4) * 24;
    drawHeart(x, y, 7);
  }
}

function drawFinish(x, y) {
  ctx.fillStyle = "rgba(255, 248, 243, 0.8)";
  roundedRect(x, y, 190, 18, 9);
  ctx.fillRect(x + 18, y + 18, 14, 148);
  ctx.fillRect(x + 158, y + 18, 14, 148);
}

function drawPlatforms() {
  state.platforms.forEach((rawPlatform) => {
    const platform = activePlatform(rawPlatform);
    const component = {
      grass: "grassPlatform",
      heart: "heartPlatform",
      cloud: "cloudPlatform",
      studio: "grassPlatform",
      petal: "heartPlatform",
      star: "cloudPlatform",
      home: "grassPlatform",
      wedding: "heartPlatform"
    }[platform.kind];
    const visualHeight = platform.kind === "cloud" || platform.kind === "star" ? 48 : 54;
    if (component && drawComponent(component, platform.x - 8, platform.y + platform.height - visualHeight, platform.width + 16, visualHeight)) {
      return;
    }
    const fill = {
      grass: "#c9e986",
      heart: "#ffd7e3",
      cloud: "#fff8f3",
      studio: "#ffe4a8",
      petal: "#ffc8d7",
      star: "#fff3a5",
      home: "#f8dfbd",
      wedding: "#fffaf4"
    }[platform.kind] || "#fff2c8";
    ctx.fillStyle = fill;
    roundedRect(platform.x, platform.y, platform.width, platform.height, 8);
    ctx.fillStyle = "rgba(185, 47, 90, 0.2)";
    ctx.fillRect(platform.x + 8, platform.y + platform.height - 4, platform.width - 16, 4);
    if (platform.kind === "heart") {
      ctx.fillStyle = "rgba(233, 85, 126, 0.42)";
      drawHeart(platform.x + platform.width / 2, platform.y + 7, 5);
    }
    if (platform.kind === "star") {
      ctx.fillStyle = "rgba(255, 194, 64, 0.65)";
      drawStar(platform.x + platform.width / 2, platform.y + 8, 8);
    }
  });
}

function drawSolidBlocks() {
  state.solidBlocks.forEach((block) => {
    const component = {
      flower: "flowerWall",
      gift: "giftWall",
      grass: "grassPlatform",
      heart: "heartPlatform"
    }[block.kind] || "grassPlatform";
    const visualPad = block.kind === "flower" || block.kind === "gift" ? 10 : 8;
    if (drawComponent(component, block.x - visualPad, block.y - visualPad, block.width + visualPad * 2, block.height + visualPad * 1.6)) {
      return;
    }
    ctx.fillStyle = "#c9e986";
    roundedRect(block.x, block.y, block.width, block.height, 8);
  });
}

function drawHazards() {
  state.hazards.forEach((hazard) => {
    if (hazard.kind === "flash") {
      const active = flashIsActive(hazard);
      if (drawComponent("flash", hazard.x - 52, hazard.y - 68, hazard.width + 104, 92, { alpha: active ? 0.92 : 0.42 })) {
        return;
      }
      ctx.save();
      ctx.globalAlpha = active ? 0.74 : 0.28;
      ctx.fillStyle = active ? "#ffe079" : "#fff4c6";
      ctx.beginPath();
      ctx.ellipse(hazard.x + hazard.width / 2, hazard.y + 18, hazard.width / 2, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = active ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      return;
    }
    const spriteName = hazard.kind === "water" ? "waterPit" : "cloudPit";
    if (drawComponent(spriteName, hazard.x - 22, hazard.y - 44, hazard.width + 44, 70)) {
      return;
    }
    ctx.fillStyle = hazard.kind === "water" ? "#74c8ef" : "#e8f5ff";
    ctx.beginPath();
    ctx.ellipse(hazard.x + hazard.width / 2, hazard.y + 20, hazard.width / 2, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hazard.kind === "water" ? "rgba(255, 255, 255, 0.62)" : "rgba(142, 215, 255, 0.7)";
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(hazard.x + 22 + i * 26, hazard.y + 15 + Math.sin(performance.now() / 260 + i) * 3, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawSprings() {
  state.springs.forEach((spring) => {
    const visualY = spring.y - (spring.visualLift || 0);
    if (drawComponent("spring", spring.x - 12, visualY - 32, spring.width + 24, 58)) {
      return;
    }
    ctx.fillStyle = "#e9557e";
    roundedRect(spring.x, visualY + 8, spring.width, 16, 7);
    ctx.fillStyle = "#fff8f3";
    roundedRect(spring.x + 5, visualY, spring.width - 10, 10, 5);
    ctx.fillStyle = "rgba(255, 248, 243, 0.9)";
    drawHeart(spring.x + spring.width / 2, visualY - 10 + Math.sin(performance.now() / 180) * 3, 6);
  });
}

function drawCollectibles() {
  state.collectibles.forEach((item) => {
    if (item.collected) {
      return;
    }
    const bob = Math.sin(performance.now() / 260 + item.x) * 4;
    if (item.kind === "light" && drawLoveLantern(item.lanternIndex || 0, item.x, item.y, bob)) {
      return;
    }
    ctx.save();
    ctx.translate(item.x, item.y + bob);
    if (canUseComponentSheet()) {
      ctx.restore();
      const spriteName = item.kind === "ring" ? "ring" : item.kind === "light" ? "light" : "star";
      const size = item.kind === "ring" ? 42 : item.kind === "light" ? 38 : 34;
      drawComponent(spriteName, item.x - size / 2, item.y + bob - size / 2, size, size);
      return;
    }
    if (item.kind === "ring") {
      ctx.strokeStyle = "#ffd76e";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fff8f3";
      drawStar(0, -20, 8);
    } else if (item.kind === "light") {
      ctx.fillStyle = "#fff8b7";
      drawStar(0, 0, 13);
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#ffd76e";
      drawStar(0, 0, 12);
    }
    ctx.restore();
  });
}

function drawRespawnSparkle() {
  const remaining = state.respawnUntil - performance.now();
  if (remaining <= 0) {
    return;
  }
  const p = state.player;
  ctx.save();
  ctx.globalAlpha = Math.min(0.9, remaining / 720);
  ctx.fillStyle = "#fff8f3";
  drawHeart(p.x + p.width / 2, p.y - 18, 10);
  ctx.fillStyle = "rgba(233, 85, 126, 0.62)";
  drawHeart(p.x + p.width / 2 + 24, p.y - 3, 6);
  ctx.restore();
}

function drawChests() {
  state.chests.forEach((chest, index) => {
    const y = chestAnchorY(chest);
    const locked = !chest.opened && !canOpenChest(chest);
    ctx.save();
    ctx.translate(chest.x, y);
    if (canUseComponentSheet()) {
      const spriteName = chest.opened ? "chestOpen" : locked ? "chestLocked" : "chestClosed";
      const chestHeight = chest.opened ? 84 : 74;
      drawComponent(spriteName, -55, -chestHeight + 28, 110, chestHeight);
      if (!chest.opened && !locked) {
        ctx.fillStyle = "rgba(255, 248, 243, 0.52)";
        ctx.beginPath();
        ctx.arc(0, -52 + Math.sin(performance.now() / 300 + index) * 4, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = chest.opened ? "#ffe0a5" : locked ? "#8f6f72" : "#a96738";
    roundedRect(-28, -2, 56, 36, 8);
    ctx.fillStyle = chest.opened ? "#fff6d1" : "#f2b441";
    ctx.fillRect(-30, 8, 60, 8);
    ctx.fillStyle = "#5d3c2a";
    ctx.fillRect(-5, 14, 10, 12);
    if (locked) {
      ctx.fillStyle = "#fff8f3";
      ctx.font = "800 19px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("锁", 0, 0);
    }
    if (!chest.opened) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.beginPath();
      ctx.arc(0, -14 + Math.sin(performance.now() / 300 + index) * 4, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(-0.18);
      ctx.fillStyle = "#fff8f3";
      roundedRect(-20, -34, 40, 28, 5);
    }
    ctx.restore();
  });
}

function drawPlayer() {
  const p = state.player;
  if (wifeSprite.complete && wifeSprite.naturalWidth > 0) {
    drawWifeSprite(p);
    return;
  }
  drawFallbackPlayer(p);
}

function drawWifeSprite(p) {
  const moving = Math.abs(p.vx) > 35;
  const sprite = !p.grounded
    ? { x: 790, y: 500, width: 470, height: 500, drawWidth: 68, drawHeight: 78 }
    : moving
      ? { x: 790, y: 0, width: 470, height: 480, drawWidth: 68, drawHeight: 74 }
      : { x: 205, y: 0, width: 540, height: 1000, drawWidth: 58, drawHeight: 106 };
  const centerX = p.x + p.width / 2;
  const drawY = p.y + p.height - sprite.drawHeight + 4;

  ctx.save();
  ctx.fillStyle = "rgba(46, 38, 53, 0.16)";
  ctx.beginPath();
  ctx.ellipse(centerX, world.ground + 8, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(centerX, 0);
  ctx.scale(p.facing, 1);
  ctx.drawImage(
    wifeSprite,
    sprite.x,
    sprite.y,
    sprite.width,
    sprite.height,
    -sprite.drawWidth / 2,
    drawY,
    sprite.drawWidth,
    sprite.drawHeight
  );
  ctx.restore();
}

function drawFallbackPlayer(p) {
  ctx.save();
  ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
  ctx.scale(p.facing, 1);
  ctx.fillStyle = "#32506f";
  roundedRect(-13, -2, 26, 26, 8);
  ctx.fillStyle = "#ffd0b9";
  roundedRect(-13, -26, 26, 26, 12);
  ctx.fillStyle = "#392f3a";
  ctx.fillRect(-10, -30, 20, 9);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(5, -14, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d44f72";
  ctx.fillRect(-12, 24, 9, 16);
  ctx.fillRect(3, 24, 9, 16);
  ctx.restore();
}

function roundedRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.fill();
}

function drawHeart(x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.bezierCurveTo(-size * 2, -size * 0.3, -size, -size * 1.7, 0, -size * 0.7);
  ctx.bezierCurveTo(size, -size * 1.7, size * 2, -size * 0.3, 0, size);
  ctx.fill();
  ctx.restore();
}

function drawStar(x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? size : size * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function flashIsActive(hazard) {
  return Math.sin(performance.now() / 420 + hazard.phase) > 0.35;
}

function update(dt) {
  if (state.paused || state.finale) {
    return;
  }

  const p = state.player;
  const moveLeft = state.keys.has("ArrowLeft") || state.keys.has("a") || state.touched.has("left");
  const moveRight = state.keys.has("ArrowRight") || state.keys.has("d") || state.touched.has("right");
  const wantJump = state.keys.has(" ") || state.keys.has("ArrowUp") || state.keys.has("w") || state.touched.has("jump");

  const speed = 320;
  if (moveLeft && !moveRight) {
    p.vx = -speed;
    p.facing = -1;
  } else if (moveRight && !moveLeft) {
    p.vx = speed;
    p.facing = 1;
  } else {
    p.vx *= Math.pow(0.001, dt);
  }

  if (wantJump && p.grounded) {
    p.vy = -620;
    p.grounded = false;
  }

  p.previousX = p.x;
  p.previousY = p.y;
  p.vy += 1600 * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.x = Math.max(24, Math.min(world.width - 160, p.x));

  resolveCollisions();
  updateCollectibles();
  updateHazards();
  setCheckpointByProgress();
  updateCamera();
  updateNearChest();
}

function resolveCollisions() {
  const p = state.player;
  p.grounded = false;
  if (p.y + p.height >= world.ground) {
    p.y = world.ground - p.height;
    p.vy = 0;
    p.grounded = true;
  }

  state.platforms.forEach((rawPlatform) => {
    const platform = activePlatform(rawPlatform);
    const wasAbove = p.previousY + p.height <= platform.y + 4;
    const withinX = p.x + p.width > platform.x && p.x < platform.x + platform.width;
    const hitsY = p.y + p.height >= platform.y && p.y + p.height <= platform.y + platform.height + 16;
    if (p.vy >= 0 && wasAbove && withinX && hitsY) {
      p.y = platform.y - p.height;
      p.vy = 0;
      p.grounded = true;
    }
  });

  state.solidBlocks.forEach((block) => {
    resolveSolidBlock(block);
  });

  state.springs.forEach((spring) => {
    const feet = { x: p.x + 8, y: p.y + p.height - 12, width: p.width - 16, height: 18 };
    if (p.vy >= 0 && intersects(feet, spring)) {
      p.y = spring.y - p.height;
      p.vy = -spring.power;
      p.grounded = false;
    }
  });
}

function resolveSolidBlock(block) {
  const p = state.player;
  const current = playerRect();
  if (!intersects(current, block)) {
    return;
  }

  const previous = {
    x: p.previousX,
    y: p.previousY,
    width: p.width,
    height: p.height
  };

  if (previous.y + previous.height <= block.y + 4) {
    p.y = block.y - p.height;
    p.vy = 0;
    p.grounded = true;
    return;
  }

  if (previous.x + previous.width <= block.x + 4) {
    p.x = block.x - p.width;
    p.vx = 0;
    return;
  }

  if (previous.x >= block.x + block.width - 4) {
    p.x = block.x + block.width;
    p.vx = 0;
    return;
  }

  if (previous.y >= block.y + block.height - 4) {
    p.y = block.y + block.height;
    p.vy = Math.max(0, p.vy);
  }
}

function updateCollectibles() {
  const rect = playerRect();
  state.collectibles.forEach((item) => {
    if (item.collected) {
      return;
    }
    const targetSize = item.kind === "light" ? 62 : 36;
    const target = { x: item.x - targetSize / 2, y: item.y - targetSize / 2, width: targetSize, height: targetSize };
    if (!intersects(rect, target)) {
      return;
    }
    item.collected = true;
    if (item.kind === "ring") {
      state.hasRingKey = true;
    }
    if (item.kind === "light") {
      state.weddingLights += 1;
    }
  });
}

function updateHazards() {
  if (performance.now() < state.respawnUntil) {
    return;
  }
  const p = state.player;
  const feet = { x: p.x + 7, y: p.y + p.height - 12, width: p.width - 14, height: 14 };
  for (const hazard of state.hazards) {
    if (!intersects(feet, hazard)) {
      continue;
    }
    if (hazard.kind === "flash" && !flashIsActive(hazard)) {
      continue;
    }
    if (hazard.kind === "flash") {
      p.x -= p.facing * 88;
      p.vx = -p.facing * 170;
      p.vy = Math.min(p.vy, -260);
      state.respawnUntil = performance.now() + 360;
      return;
    }
    respawnPlayer();
    return;
  }
}

function updateCamera() {
  const target = state.player.x - window.innerWidth * 0.38;
  const maxCamera = Math.max(0, world.width - window.innerWidth);
  state.cameraX += (Math.max(0, Math.min(maxCamera, target)) - state.cameraX) * 0.12;
}

function updateNearChest() {
  const pCenter = state.player.x + state.player.width / 2;
  const pMiddleY = state.player.y + state.player.height / 2;
  const index = state.chests.findIndex((chest, i) => {
    const previousOpened = i === 0 || state.chests[i - 1].opened;
    const nearX = Math.abs(pCenter - chest.x) < 82;
    const nearY = Math.abs(pMiddleY - chestAnchorY(chest)) < 92;
    return previousOpened && !chest.opened && nearX && nearY;
  });
  state.nearChestIndex = index;
  nearChest.classList.toggle("visible", index !== -1);
  if (index !== -1) {
    const chest = state.chests[index];
    const canOpen = canOpenChest(chest);
    openChestButton.textContent = canOpen ? "打开" : chestRequirementLabel(chest);
    openChestButton.classList.toggle("locked", !canOpen);
  }
}

function openNearbyChest() {
  const index = state.nearChestIndex;
  if (index === -1 || state.paused) {
    return;
  }
  const chest = state.chests[index];
  if (!canOpenChest(chest)) {
    return;
  }
  chest.opened = true;
  updateHud();
  state.paused = true;
  nearChest.classList.remove("visible");
  memoryStep.textContent = `回忆 ${String(index + 1).padStart(2, "0")} / 08`;
  memoryTitle.textContent = chest.memory.title;
  memoryCopy.textContent = chest.memory.copy;
  memoryPhoto.src = `./${chest.memory.image}`;
  memoryPhoto.alt = chest.memory.title;
  memoryModal.classList.add("active");
}

function canOpenChest(chest) {
  if (chest.required === "ring") {
    return state.hasRingKey;
  }
  if (chest.required === "lights") {
    return state.weddingLights >= 3;
  }
  return true;
}

function chestRequirementLabel(chest) {
  if (chest.required === "ring") {
    return "需要戒指";
  }
  if (chest.required === "lights") {
    return `${state.weddingLights}/3 光点`;
  }
  return "打开";
}

function closeMemory() {
  memoryModal.classList.remove("active");
  const allOpened = state.chests.every((chest) => chest.opened);
  if (allOpened) {
    setTimeout(startFinale, 450);
    return;
  }
  state.paused = false;
}

function startFinale() {
  state.finale = true;
  state.paused = true;
  finale.classList.add("active");
  buildHeart();
  playFinaleMusic();
}

async function playFinaleMusic() {
  try {
    if (finaleMusic.paused) {
      await finaleMusic.play();
    }
    const fade = setInterval(() => {
      finaleMusic.volume = Math.min(0.72, finaleMusic.volume + 0.05);
      if (finaleMusic.volume >= 0.72) {
        clearInterval(fade);
      }
    }, 120);
  } catch {
    finaleMusic.controls = true;
  }
}

function buildHeart() {
  heartStage.innerHTML = "";
  const positions = heartPositions();
  memories.forEach((memory, index) => {
    const img = document.createElement("img");
    img.className = "heart-photo";
    img.src = `./${memory.image}`;
    img.alt = memory.title;
    img.style.transitionDelay = `${index * 130}ms`;
    img.style.left = `${positions[index].x}px`;
    img.style.top = `${positions[index].y}px`;
    heartStage.appendChild(img);
    requestAnimationFrame(() => {
      img.style.transform = `translate(-50%, -50%) rotate(${positions[index].r}deg) scale(1)`;
      img.classList.add("placed");
    });
  });
}

function heartPositions() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cx = w / 2;
  const cy = h * (w < 760 ? 0.34 : 0.33);
  const rx = Math.min(w * 0.36, h * 0.52);
  const ry = Math.min(h * 0.3, w * 0.31);
  const points = [
    [-0.72, -0.22],
    [-0.36, -0.62],
    [0.36, -0.62],
    [0.72, -0.22],
    [0.66, 0.2],
    [0.28, 0.58],
    [-0.28, 0.58],
    [-0.66, 0.2]
  ];
  return points.map(([x, y], index) => ({
    x: cx + x * rx,
    y: cy + y * ry,
    r: [-8, 6, -5, 8, -7, 5, -5, 7][index]
  }));
}

function tick(time) {
  const dt = Math.min(0.032, (time - state.lastTime) / 1000 || 0);
  state.lastTime = time;
  update(dt);
  drawWorld();
  requestAnimationFrame(tick);
}

startButton.addEventListener("click", async () => {
  await startJourneyMusic();
  state.started = true;
  startScreen.classList.add("hidden");
  startScreen.setAttribute("aria-hidden", "true");
  resetGame();
  if (previewFinale) {
    state.chests.forEach((chest) => {
      chest.opened = true;
    });
    updateHud();
    startFinale();
  } else if (previewLevel !== -1) {
    state.chests.forEach((chest, index) => {
      chest.opened = index < previewLevel;
    });
    state.checkpointX = checkpointPositions[previewLevel];
    state.player.x = checkpointPositions[previewLevel];
    state.player.y = world.ground - state.player.height;
    state.player.previousX = state.player.x;
    state.player.previousY = state.player.y;
    state.hasRingKey = previewLevel > 4;
    state.weddingLights = previewLevel > 7 ? 3 : 0;
    updateHud();
  }
});

openChestButton.addEventListener("click", openNearbyChest);
continueButton.addEventListener("click", closeMemory);
restartButton.addEventListener("click", () => {
  finaleMusic.pause();
  finaleMusic.currentTime = 0;
  resetGame();
});

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "a", "d", "w", "e"].includes(event.key)) {
    event.preventDefault();
  }
  if (event.key === "e" || event.key === "Enter") {
    openNearbyChest();
    return;
  }
  state.keys.add(event.key);
});

window.addEventListener("keyup", (event) => {
  state.keys.delete(event.key);
});

document.querySelectorAll("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  const press = (event) => {
    event.preventDefault();
    state.touched.add(control);
  };
  const release = (event) => {
    event.preventDefault();
    state.touched.delete(control);
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
});

canvas.addEventListener("click", () => {
  openNearbyChest();
});

window.addEventListener("resize", resize);

initHud();
resize();
requestAnimationFrame(tick);
