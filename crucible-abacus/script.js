const LOGICAL_WIDTH = 800;
const LOGICAL_HEIGHT = 450;

const gameState = {
  initialized: false,
  status: 'standby',
  canvas: null,
  ctx: null,
  gearSprite: null,
  gearAngle: 0,
  embers: [],
  level: 1,
  targetValue: 42,
  moves: 0,
  maxMoves: 12,
  score: 0,
  abacus: {
    x: 150,
    y: 72,
    width: 500,
    height: 290,
    selectedRod: 3,
    draggingRod: null,
    rods: [
      { label: '1000s', place: 1000, count: 9, active: 0, visualActive: 0 },
      { label: '100s', place: 100, count: 9, active: 0, visualActive: 0 },
      { label: '10s', place: 10, count: 9, active: 4, visualActive: 4 },
      { label: '1s', place: 1, count: 9, active: 2, visualActive: 2 },
    ],
  },
};

function createGearSprite(radius, teeth, color) {
  const size = (radius + 10) * 2;
  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const octx = offscreen.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  octx.fillStyle = color;
  octx.strokeStyle = '#3b4459';
  octx.lineWidth = 2;

  // Gear teeth
  for (let i = 0; i < teeth; i++) {
    const angle = (i / teeth) * Math.PI * 2;
    octx.save();
    octx.translate(cx, cy);
    octx.rotate(angle);
    octx.fillRect(-5, -radius - 6, 10, 10);
    octx.restore();
  }

  // Outer ring
  octx.beginPath();
  octx.arc(cx, cy, radius, 0, Math.PI * 2);
  octx.fill();
  octx.stroke();

  // Inner hub
  octx.fillStyle = '#0f131c';
  octx.beginPath();
  octx.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);
  octx.fill();
  octx.stroke();

  return offscreen;
}

function initEmbers() {
  gameState.embers = Array.from({ length: 24 }, () => ({
    x: 120 + Math.random() * (LOGICAL_WIDTH - 240),
    y: 120 + Math.random() * (LOGICAL_HEIGHT - 160),
    r: 1.2 + Math.random() * 2.2,
    vy: 0.25 + Math.random() * 0.55,
    alpha: 0.35 + Math.random() * 0.65,
  }));
}

function configureCanvas() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return null;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = LOGICAL_WIDTH * dpr;
  canvas.height = LOGICAL_HEIGHT * dpr;

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  gameState.canvas = canvas;
  gameState.ctx = ctx;
  return ctx;
}

function drawGlowingBackground(ctx) {
  const w = LOGICAL_WIDTH;
  const h = LOGICAL_HEIGHT;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#080a0f');
  bgGrad.addColorStop(0.6, '#121622');
  bgGrad.addColorStop(1, '#1d120c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Central furnace heat glow
  const glow = ctx.createRadialGradient(w / 2, h - 85, 25, w / 2, h - 85, 340);
  glow.addColorStop(0, 'rgba(255, 110, 30, 0.42)');
  glow.addColorStop(0.45, 'rgba(255, 94, 26, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function drawMachinery(ctx) {
  const w = LOGICAL_WIDTH;

  // Overhead steel girder
  ctx.fillStyle = '#1b202d';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillStyle = '#313a4d';
  for (let x = 24; x < w; x += 48) {
    ctx.beginPath();
    ctx.arc(x, 13, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Left & right industrial pipes
  ctx.fillStyle = '#222838';
  ctx.fillRect(72, 26, 16, 220);
  ctx.fillRect(w - 88, 26, 16, 220);

  // Rotating gear sprites
  if (gameState.gearSprite) {
    const sprite = gameState.gearSprite;
    const drawGear = (x, y, dir) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(gameState.gearAngle * dir);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    };
    drawGear(115, 95, 1);
    drawGear(165, 130, -1);
    drawGear(w - 115, 95, -1);
  }
}

function drawFurnace(ctx) {
  const cx = LOGICAL_WIDTH / 2;
  const baseY = LOGICAL_HEIGHT - 64;

  // Chimney exhaust
  ctx.fillStyle = '#191e2a';
  ctx.fillRect(cx - 48, 26, 96, 130);
  ctx.strokeStyle = '#2e374b';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 48, 26, 96, 130);

  // Main furnace housing
  ctx.fillStyle = '#151924';
  ctx.beginPath();
  ctx.moveTo(cx - 140, baseY);
  ctx.lineTo(cx - 115, 156);
  ctx.lineTo(cx + 115, 156);
  ctx.lineTo(cx + 140, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing furnace arch
  ctx.fillStyle = '#0c0e14';
  ctx.beginPath();
  ctx.arc(cx, baseY, 82, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ff9a1f';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Molten core inside arch
  const coreGrad = ctx.createRadialGradient(cx, baseY - 12, 8, cx, baseY - 12, 72);
  coreGrad.addColorStop(0, '#fff3b0');
  coreGrad.addColorStop(0.45, '#ff9a1f');
  coreGrad.addColorStop(1, '#ff5e1a');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, baseY, 68, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
}

function drawMetalPlatforms(ctx) {
  const w = LOGICAL_WIDTH;
  const h = LOGICAL_HEIGHT;

  // Left & right elevated catwalks
  ctx.fillStyle = '#202636';
  ctx.fillRect(0, 210, 210, 14);
  ctx.fillRect(w - 210, 210, 210, 14);

  // Catwalk railings
  ctx.strokeStyle = '#3b4459';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 188);
  ctx.lineTo(205, 188);
  ctx.moveTo(w - 205, 188);
  ctx.lineTo(w, 188);
  ctx.stroke();

  // Main foundry floor
  ctx.fillStyle = '#181c26';
  ctx.fillRect(0, h - 64, w, 64);
  ctx.strokeStyle = '#313a4d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h - 64);
  ctx.lineTo(w, h - 64);
  ctx.stroke();
}

function drawSlagChannels(ctx) {
  const w = LOGICAL_WIDTH;
  const h = LOGICAL_HEIGHT;
  const channelY = h - 36;

  // Recessed iron trench
  ctx.fillStyle = '#0c0e14';
  ctx.fillRect(40, channelY - 4, w - 80, 18);

  // Glowing molten slag stream
  const slagGrad = ctx.createLinearGradient(40, channelY, w - 40, channelY);
  slagGrad.addColorStop(0, '#ff5e1a');
  slagGrad.addColorStop(0.5, '#ffd166');
  slagGrad.addColorStop(1, '#ff5e1a');
  ctx.fillStyle = slagGrad;
  ctx.fillRect(46, channelY, w - 92, 10);
}

function drawEmbers(ctx) {
  for (const ember of gameState.embers) {
    ctx.fillStyle = `rgba(255, 180, 70, ${ember.alpha})`;
    ctx.beginPath();
    ctx.arc(ember.x, ember.y, ember.r, 0, Math.PI * 2);
    ctx.fill();

    ember.y -= ember.vy;
    if (ember.y < 36) {
      ember.y = LOGICAL_HEIGHT - 70;
      ember.x = 120 + Math.random() * (LOGICAL_WIDTH - 240);
    }
  }
}

function calculateAbacusTotal() {
  return gameState.abacus.rods.reduce((sum, rod) => sum + rod.active * rod.place, 0);
}

function generateTargetSum(level) {
  const min = level === 1 ? 12 : level === 2 ? 120 : 1200;
  const max = level === 1 ? 89 : level === 2 ? 899 : 8999;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function resetAbacusBeads() {
  for (const rod of gameState.abacus.rods) {
    rod.active = 0;
  }
}

function startLevel(level) {
  gameState.level = level;
  gameState.targetValue = generateTargetSum(level);
  gameState.moves = 0;
  gameState.maxMoves = 10 + level * 4;
  resetAbacusBeads();
  updateLevelHUD();
}

function checkLevelCompletion() {
  if (gameState.status !== 'active') return;
  if (calculateAbacusTotal() === gameState.targetValue) {
    gameState.score += 100 * gameState.level;
    startLevel(gameState.level + 1);
  }
}

function updateLevelHUD() {
  const levelEl = document.getElementById('level-number');
  const movesEl = document.getElementById('level-moves');
  const scoreEl = document.getElementById('level-score');
  const targetEl = document.getElementById('level-target');
  const statusEl = document.getElementById('status-text');
  const total = calculateAbacusTotal();

  if (levelEl) {
    const tier = gameState.level === 1 ? 'IRON INGOT' : gameState.level === 2 ? 'STEEL ALLOY' : 'TITANIUM CORE';
    levelEl.textContent = `${String(gameState.level).padStart(2, '0')} — ${tier}`;
  }
  if (movesEl) movesEl.textContent = `${gameState.moves} / ${gameState.maxMoves}`;
  if (targetEl) targetEl.textContent = `${gameState.targetValue}`;
  if (scoreEl) scoreEl.textContent = String(gameState.score).padStart(4, '0');

  if (statusEl && gameState.status === 'active') {
    statusEl.textContent = total === gameState.targetValue ? 'ALLOY BALANCED' : 'FURNACE ACTIVE';
  }
}

function drawAbacus(ctx) {
  const { x, y, width, height, rods } = gameState.abacus;
  const padX = 56;
  const rodStartX = x + padX;
  const rodEndX = x + width - 26;
  const rodWidth = rodEndX - rodStartX;
  const rowStep = height / (rods.length + 0.6);

  // Cast-iron abacus frame
  ctx.fillStyle = 'rgba(15, 18, 26, 0.88)';
  ctx.strokeStyle = '#3c465c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();

  // Inner molten rim
  ctx.strokeStyle = 'rgba(255, 154, 31, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 6, y + 6, width - 12, height - 12);

  // Vertical separator between place-value labels and bead rods
  ctx.strokeStyle = '#2d3548';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rodStartX - 12, y + 12);
  ctx.lineTo(rodStartX - 12, y + height - 12);
  ctx.stroke();

  rods.forEach((rod, idx) => {
    const ry = y + 36 + idx * rowStep;
    const isSelected = idx === gameState.abacus.selectedRod;

    // Highlight selected rod
    if (isSelected) {
      ctx.fillStyle = 'rgba(255, 154, 31, 0.08)';
      ctx.fillRect(x + 10, ry - 18, width - 20, 36);
    }

    // Column/place-value label
    ctx.fillStyle = isSelected ? '#ffffff' : '#ffd166';
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(rod.label, rodStartX - 20, ry);

    // Horizontal iron rod
    ctx.strokeStyle = isSelected ? '#8b95a8' : '#525e78';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rodStartX, ry);
    ctx.lineTo(rodEndX, ry);
    ctx.stroke();

    // Draw 9 movable molten-slag beads with smooth sliding alignment
    const beadR = 11;
    const spacing = 26;
    const activeSpan = rodEndX - rodStartX - 32 - (rod.count - 1) * spacing;
    for (let b = 0; b < rod.count; b++) {
      const isActive = b < rod.active;
      const leftX = rodStartX + 16 + b * spacing;
      const rightX = leftX + activeSpan;
      const targetT = Math.max(0, Math.min(1, rod.visualActive - b));
      const bx = leftX + (rightX - leftX) * targetT;

      const grad = ctx.createRadialGradient(bx - 3, ry - 3, 2, bx, ry, beadR);
      if (isActive) {
        grad.addColorStop(0, '#fff3b0');
        grad.addColorStop(0.5, '#ff9a1f');
        grad.addColorStop(1, '#ff5e1a');
      } else {
        grad.addColorStop(0, '#4a5368');
        grad.addColorStop(1, '#1d222e');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, ry, beadR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isActive ? '#ffd166' : '#2e3648';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Column sum readout
    const colSum = rod.active * rod.place;
    ctx.fillStyle = colSum > 0 ? '#ffd166' : '#647087';
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`= ${colSum}`, rodEndX + 8, ry);
  });

  // Total sum & balance status bar
  const total = calculateAbacusTotal();
  const isBalanced = total === gameState.targetValue;
  ctx.fillStyle = isBalanced ? '#ffd166' : '#f4f1ea';
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `CRUCIBLE SUM: ${total}   |   TARGET: ${gameState.targetValue}   ${isBalanced ? '[BALANCED]' : ''}`,
    x + width / 2,
    y + height - 16
  );
}

function render() {
  const ctx = gameState.ctx;
  if (!ctx) return;

  drawGlowingBackground(ctx);
  drawMachinery(ctx);
  drawFurnace(ctx);
  drawMetalPlatforms(ctx);
  drawSlagChannels(ctx);
  drawEmbers(ctx);
  drawAbacus(ctx);
}

function animate() {
  const speed = gameState.status === 'active' ? 0.015 : 0.004;
  gameState.gearAngle += speed;

  for (const rod of gameState.abacus.rods) {
    rod.visualActive += (rod.active - rod.visualActive) * 0.22;
  }

  render();
  requestAnimationFrame(animate);
}

function handleResize() {
  configureCanvas();
  render();
}

function initGame() {
  const statusEl = document.getElementById('status-text');
  const startBtn = document.getElementById('start-btn');

  const ctx = configureCanvas();
  if (!ctx) {
    console.error('Canvas element #game-canvas not found.');
    return;
  }

  gameState.gearSprite = createGearSprite(26, 10, '#272e3f');
  initEmbers();
  gameState.initialized = true;

  window.addEventListener('resize', handleResize);

  if (startBtn && statusEl) {
    startBtn.addEventListener('click', () => {
      gameState.status = 'active';
      gameState.score = 0;
      startLevel(1);
      statusEl.textContent = 'FURNACE ACTIVE';
    });
  }

  gameState.canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('keydown', handleKeyDown);

  requestAnimationFrame(animate);
}

function getLogicalCoords(event) {
  const rect = gameState.canvas.getBoundingClientRect();
  return {
    mx: ((event.clientX - rect.left) * LOGICAL_WIDTH) / rect.width,
    my: ((event.clientY - rect.top) * LOGICAL_HEIGHT) / rect.height,
  };
}

function updateRodFromX(rodIdx, mx) {
  const { x, width, rods } = gameState.abacus;
  const rodStartX = x + 56;
  const rodEndX = x + width - 26;
  const rod = rods[rodIdx];
  const prev = rod.active;
  const ratio = (mx - rodStartX) / (rodEndX - rodStartX);
  rod.active = Math.max(0, Math.min(rod.count, Math.round(ratio * rod.count)));
  if (rod.active !== prev) {
    gameState.moves += 1;
    updateLevelHUD();
    checkLevelCompletion();
  }
}

function handlePointerDown(event) {
  const { mx, my } = getLogicalCoords(event);
  const { x, y, width, height, rods } = gameState.abacus;
  const rodStartX = x + 56;
  const rodEndX = x + width - 26;
  const rowStep = height / (rods.length + 0.6);

  rods.forEach((_, idx) => {
    const ry = y + 36 + idx * rowStep;
    if (Math.abs(my - ry) <= 18 && mx >= rodStartX && mx <= rodEndX) {
      gameState.abacus.selectedRod = idx;
      gameState.abacus.draggingRod = idx;
      updateRodFromX(idx, mx);
    }
  });
}

function handlePointerMove(event) {
  if (gameState.abacus.draggingRod === null) return;
  const { mx } = getLogicalCoords(event);
  updateRodFromX(gameState.abacus.draggingRod, mx);
}

function handlePointerUp() {
  gameState.abacus.draggingRod = null;
}

function handleKeyDown(event) {
  const abacus = gameState.abacus;
  const rod = abacus.rods[abacus.selectedRod];

  if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
    event.preventDefault();
    abacus.selectedRod = (abacus.selectedRod - 1 + abacus.rods.length) % abacus.rods.length;
  } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
    event.preventDefault();
    abacus.selectedRod = (abacus.selectedRod + 1) % abacus.rods.length;
  } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
    event.preventDefault();
    if (rod.active < rod.count) {
      rod.active += 1;
      gameState.moves += 1;
      updateLevelHUD();
      checkLevelCompletion();
    }
  } else if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
    event.preventDefault();
    if (rod.active > 0) {
      rod.active -= 1;
      gameState.moves += 1;
      updateLevelHUD();
      checkLevelCompletion();
    }
  }
}

document.addEventListener('DOMContentLoaded', initGame);
