const gameState = {
  initialized: false,
  status: 'idle',
};

function initGame() {
  const statusEl = document.getElementById('status-text');
  const boardEl = document.getElementById('game-board');

  if (!statusEl || !boardEl) {
    console.error('Required game DOM elements not found.');
    return;
  }

  gameState.initialized = true;
  gameState.status = 'ready';

  statusEl.textContent = 'Environment Ready';
  boardEl.textContent = 'Crucible Abacus environment initialized.';
  console.log('Crucible Abacus initialized:', gameState);
}

document.addEventListener('DOMContentLoaded', initGame);
