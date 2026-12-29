const LOGICAL_WIDTH = 800;
const LOGICAL_HEIGHT = 450;

const gameState = {
  initialized: false,
  status: 'standby',
  canvas: null,
  ctx: null,
};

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

function drawSmeltingHall(ctx) {
  const w = LOGICAL_WIDTH;
  const h = LOGICAL_HEIGHT;

  // 1. Dark industrial hall background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#0a0c12');
  bgGrad.addColorStop(0.65, '#131722');
  bgGrad.addColorStop(1, '#1a120d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Ambient molten glow from the furnace
  const glow = ctx.createRadialGradient(w / 2, h - 60, 20, w / 2, h - 60, 280);
  glow.addColorStop(0, 'rgba(255, 110, 30, 0.35)');
  glow.addColorStop(0.5, 'rgba(255, 94, 26, 0.12)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // 3. Structural steel pillars & overhead girder
  ctx.fillStyle = '#1c212e';
  ctx.fillRect(0, 0, w, 28); // top beam
  ctx.fillRect(36, 28, 28, h - 78); // left pillar
  ctx.fillRect(w - 64, 28, 28, h - 78); // right pillar

  // Rivets on top beam
  ctx.fillStyle = '#333c4f';
  for (let x = 24; x < w; x += 48) {
    ctx.beginPath();
    ctx.arc(x, 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Furnace arch in the center background
  ctx.fillStyle = '#10131b';
  ctx.strokeStyle = '#2d3548';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, h - 50, 120, Math.PI, 0);
  ctx.lineTo(w / 2 + 120, h - 50);
  ctx.lineTo(w / 2 - 120, h - 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Molten pool inside furnace
  const poolGrad = ctx.createLinearGradient(w / 2 - 90, h - 90, w / 2 + 90, h - 50);
  poolGrad.addColorStop(0, '#ff5e1a');
  poolGrad.addColorStop(0.5, '#ffd166');
  poolGrad.addColorStop(1, '#ff5e1a');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.arc(w / 2, h - 50, 88, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // 5. Foundry floor platform
  ctx.fillStyle = '#181c26';
  ctx.fillRect(0, h - 50, w, 50);
  ctx.strokeStyle = '#ff9a1f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h - 50);
  ctx.lineTo(w, h - 50);
  ctx.stroke();
}

function render() {
  if (!gameState.ctx) return;
  drawSmeltingHall(gameState.ctx);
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

  gameState.initialized = true;
  render();

  window.addEventListener('resize', handleResize);

  if (startBtn && statusEl) {
    startBtn.addEventListener('click', () => {
      gameState.status = 'active';
      statusEl.textContent = 'FURNACE ACTIVE';
      render();
    });
  }
}

document.addEventListener('DOMContentLoaded', initGame);
