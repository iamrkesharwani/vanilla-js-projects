// Selectors: Difficulty Buttons
const easyBtn = document.getElementById('easy-btn');
const mediumBtn = document.getElementById('medium-btn');
const hardBtn = document.getElementById('hard-btn');

// Selectors: UI Labels
const difficultyLabel = document.getElementById('difficulty-label');
const difficultyLastNum = document.getElementById('difficulty-last-num');
const attemptsEl = document.getElementById('attempts');
const gamesWonEl = document.getElementById('games-won');
const bestScoreE1 = document.getElementById('best-score');
const guessHistory = document.getElementById('guess-history');

// Selectors: Form & Inputs
const guessForm = document.getElementById('guess-form');
const guessInput = document.getElementById('guess-input');
const feedbackSection = document.getElementById('feedback-section');
const feedbackMsg = document.getElementById('feedback-msg');

// Selectors: Modals & Actions
const successModal = document.getElementById('success-modal');
const attemptCount = document.getElementById('attempt-count');
const newGameBtn = document.getElementById('new-game-btn');

// Game State
let randomNum = '';
let level = '';
let levelNum = 50;
let currentCount = 0;
let guessList = [];

// Local Storage Initialization
let gamesWon = localStorage.getItem('gamesWon') || 0;
gamesWonEl.textContent = gamesWon;

let bestScore = localStorage.getItem('bestScore');
bestScoreE1.textContent = bestScore ? bestScore : '-';

// Difficulty Selection Events
easyBtn.addEventListener('click', () => {
  level = 'Easy';
  levelNum = 50;
  startGame();
});

mediumBtn.addEventListener('click', () => {
  level = 'Medium';
  levelNum = 100;
  startGame();
});

hardBtn.addEventListener('click', () => {
  level = 'Hard';
  levelNum = 500;
  startGame();
});

// Game Loop: Handle Guess Submission
guessForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = Number(guessInput.value.trim());

  if (!input) {
    feedbackMsg.textContent = 'Enter a number to start!';
    feedbackMsg.style.color = '#d45a5a';
    guessInput.focus();
    return;
  }

  checkAnswer(input);
  guessList.push(input);
  guessHistory.textContent = guessList.join(', ');

  currentCount++;
  attemptsEl.textContent = currentCount;

  guessInput.value = '';
  guessInput.focus();
});

// Action: Start New Game
newGameBtn.addEventListener('click', () => {
  startGame();
});

// Logic: Initialize Game State
function startGame() {
  randomNum = Math.floor(Math.random() * levelNum + 1);
  difficultyLabel.textContent = level;
  difficultyLastNum.textContent = levelNum;
  resetUI();
  console.log('Secret:', randomNum);
}

// Logic: Validate User Guess
function checkAnswer(input) {
  if (input > randomNum) {
    feedbackMsg.textContent = 'Try decreasing';
  } else if (input < randomNum) {
    feedbackMsg.textContent = 'Try increasing';
  } else {
    handleSuccess();
  }
}

// Logic: Handle Win Condition
function handleSuccess() {
  successModal.classList.remove('hidden');
  attemptCount.textContent = currentCount;
  guessForm.classList.add('hidden');
  feedbackSection.classList.add('hidden');

  if (!bestScore || currentCount < Number(bestScore)) {
    bestScore = currentCount;
    bestScoreE1.textContent = bestScore;
    localStorage.setItem('bestScore', bestScore);
  }

  gamesWon++;
  gamesWonEl.textContent = gamesWon;
  localStorage.setItem('gamesWon', gamesWon);
}

// UI Helper: Reset Interface
function resetUI() {
  currentCount = 0;
  attemptsEl.textContent = 0;

  feedbackMsg.textContent = 'Make your first guess to start playing!';
  feedbackMsg.style.color = '';

  guessInput.value = '';

  successModal.classList.add('hidden');
  guessForm.classList.remove('hidden');
  feedbackSection.classList.remove('hidden');

  guessList = [];
  guessHistory.textContent = '[]';

  guessInput.focus();
}