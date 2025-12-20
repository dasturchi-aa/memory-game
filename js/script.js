const settings = { theme: 'numbers', players: 1, grid: '4x4' };

let first = null, second = null, lock = false;
let moves = 0, time = 0, timer = null;
let currentPlayer = 0, playerScores = [];

const icons = [
  '🍎','🚗','🐶','🎮','⭐','🎵','⚽','📚','🚀',
  '🎁','🔥','🍕','👑','🧠','🎯','💎','🌟','🎨'
];

document.querySelectorAll('[data-theme]').forEach(b =>
  b.onclick = () => setActive(b, 'theme')
);
document.querySelectorAll('[data-player]').forEach(b =>
  b.onclick = () => setActive(b, 'players')
);
document.querySelectorAll('[data-grid]').forEach(b =>
  b.onclick = () => setActive(b, 'grid')
);

document.getElementById('start-game').onclick = () => {
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('game').classList.remove('hidden');
  startGame();
};

document.querySelectorAll('.restart').forEach(btn => {
  btn.onclick = startGame;

})
function setActive(btn, key) {
  btn.parentElement.querySelectorAll('.btn')
    .forEach(b => b.classList.remove('active'));

  btn.classList.add('active');

  if (key === 'players') {
    settings.players = parseInt(btn.dataset.player);
  } else {
    settings[key] = btn.dataset[key];
  }
}

function startGame() {
  document.getElementById('modal').classList.add('hidden');
  resetAll();
  createBoard();

  if (settings.players === 1) {
    document.getElementById('solo-stats').style.display = 'flex';
    document.getElementById('players-container').style.display = 'none';
    startTimer();
  } else {
    document.getElementById('solo-stats').style.display = 'none';
    document.getElementById('players-container').style.display = 'grid';
    setupMultiplayer();
  }
}

function createBoard() {
  const board = document.getElementById('board');
  board.innerHTML = '';
  board.className = settings.grid === '4x4' ? 'grid-4x4' : 'grid-6x6';

  const size = settings.grid === '4x4' ? 16 : 36;
  let values = [];

  if (settings.theme === 'numbers') {
    const used = new Set();
    while (values.length < size) {
      let n = Math.floor(Math.random() * 99) + 1;
      if (!used.has(n)) {
        used.add(n);
        values.push(n, n);
      }
    }
  } else {
    values = icons.slice(0, size / 2).flatMap(i => [i, i]);
  }

  shuffle(values);

  values.forEach(v => {
    const c = document.createElement('div');
    c.className = 'card';
    c.dataset.value = v;
    c.onclick = () => openCard(c);
    board.appendChild(c);
  });
}

function openCard(card) {
  if (lock || card === first || card.classList.contains('matched')) return;

  card.classList.add('open');
  card.textContent = card.dataset.value;

  if (!first) {
    first = card;
    return;
  }

  second = card;
  lock = true;
  moves++;
  document.getElementById('moves').textContent = moves;

  checkMatch();
}

function checkMatch() {
  const match = first.dataset.value === second.dataset.value;

  if (match) {
    first.classList.add('matched');
    second.classList.add('matched');

    if (settings.players > 1) {
      playerScores[currentPlayer]++;
      updatePlayerScores();
    }

    resetTurn();
    checkEnd();
  } else {
    setTimeout(() => {
      first.classList.remove('open');
      second.classList.remove('open');
      first.textContent = '';
      second.textContent = '';
      resetTurn();
      if (settings.players > 1) nextPlayer();
    }, 1000);
  }
}

function resetTurn() {
  first = null;
  second = null;
  lock = false;
}

function setupMultiplayer() {
  currentPlayer = 0;

  settings.players = Number(settings.players);
  if (settings.players < 2) settings.players = 2;
  if (settings.players > 4) settings.players = 4;

  playerScores = Array(settings.players).fill(0);

  const container = document.getElementById('players-container');
  container.innerHTML = '';

  for (let i = 0; i < settings.players; i++) {
    const card = document.createElement('div');
    card.className = 'player-card';
    card.id = `player-${i}`;
    if (i === 0) card.classList.add('active');
    card.innerHTML = `Player ${i + 1} <span>0</span>`;
    container.appendChild(card);
  }
}

function updatePlayerScores() {
  for (let i = 0; i < settings.players; i++) {
    document.querySelector(`#player-${i} span`).textContent =
      playerScores[i] ;
  }
}

function nextPlayer() {
  document.getElementById(`player-${currentPlayer}`)
    .classList.remove('active');

  currentPlayer = (currentPlayer + 1) % settings.players;

  document.getElementById(`player-${currentPlayer}`)
    .classList.add('active');
}

function checkEnd() {
  const total = document.getElementById('board').children.length;
  const matched = document.querySelectorAll('.card.matched').length;

  if (matched === total) {
    if (settings.players === 1) stopTimer();

    setTimeout(() => {
      const modal = document.getElementById('modal');
      modal.classList.remove('hidden');

      const title = document.getElementById('modal-title');
      const subtitle = document.getElementById('modal-subtitle');
      const results = document.getElementById('results');
      const solo = document.getElementById('solo-results');

      results.innerHTML = '';
      solo.classList.add('hidden');

      if (settings.players === 1) {
        title.textContent = 'You did it!';
        subtitle.textContent = 'Game over! Here’s how you got on…';

        solo.classList.remove('hidden');
        document.getElementById('final-time').textContent = time + 's';
        document.getElementById('final-moves').textContent = moves;
      } else {
        const max = Math.max(...playerScores);
        const winners = playerScores
          .map((s, i) => s === max ? i + 1 : null)
          .filter(Boolean);

        title.textContent =
          winners.length === 1
            ? `Player ${winners[0]} Wins!`
            : `It's a tie!`;

        subtitle.textContent = 'Game over! Here are the results…';

        playerScores.forEach((s, i) => {
          const row = document.createElement('div');
          row.className = 'row';
          if (winners.includes(i + 1)) {
            row.style.backgroundColor = '#304859';
            row.style.color = '#FCFCFC';
            row.style.borderRadius = '8px';
            row.style.padding = '12px 20px';
          }
          row.innerHTML = `<span>Player ${i + 1} ${winners.includes(i + 1) ? '(Winner!)' : ''}</span><strong>${s} Pairs</strong>`;
          results.appendChild(row);
        });
      }
    }, 400);
  }
}


function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function startTimer() {
  stopTimer();
  time = 0;
  document.getElementById('timer').textContent = 'Time: 0s';

  timer = setInterval(() => {
    time++;
    document.getElementById('timer').textContent = `Time: ${time}s`;
  }, 1000);
}

function stopTimer() {
  if (timer) clearInterval(timer);
}

function resetAll() {
  moves = 0;
  time = 0;
  currentPlayer = 0;
  playerScores = [];
  document.getElementById('moves').textContent = 0;
  stopTimer();
  first = null;
  second = null;
  lock = false;
}
