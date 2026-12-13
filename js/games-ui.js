// js/games-ui.js — Games UI controller (quiz, daily challenge, leaderboard)
// Mobile-first, tap-friendly, security-focused

import {
  submitQuizAnswer,
  completeDailyChallenge,
  getUserStats,
  getUserBadges,
  getQuizHistory,
  getLeaderboard,
  refreshUserStats,
  refreshUserBadges,
  formatGameError,
} from './games-api.js';

import {
  RANKS,
  BADGES,
  QUIZ_QUESTIONS,
  getRandomQuestion,
  getTodaysDailyChallenge,
  getRankById,
  getRankByXP,
  xpToNextRank,
  getQuestionById,
} from './games-data.js';

// ═══════════════════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════════════════

let currentUserStats = null;
let currentQuestion = null;
let isSubmitting = false;

// ═══════════════════════════════════════════════════════════════════════════
// INITIALIZE GAMES
// ═══════════════════════════════════════════════════════════════════════════

export async function initGamesUI() {
  // Load user stats
  await refreshStatsDisplay();

  // Wire up event handlers
  setupQuizHandlers();
  setupDailyChallengeHandlers();

  console.log('✓ Games UI initialized');
}

// ═══════════════════════════════════════════════════════════════════════════
// STATS DISPLAY
// ═══════════════════════════════════════════════════════════════════════════

async function refreshStatsDisplay() {
  currentUserStats = await getUserStats();

  if (!currentUserStats) {
    console.error('Failed to load user stats');
    return;
  }

  updateStatsPanel(currentUserStats);
  updateBadgesDisplay();
}

function updateStatsPanel(stats) {
  const rank = getRankById(stats.rank);
  const nextRankInfo = xpToNextRank(stats.xp);

  // Update rank display
  const rankEl = document.getElementById('profile-rank');
  if (rankEl) {
    rankEl.innerHTML = `
      <div class="rank-badge" style="background: ${rank.color}">
        ${rank.icon}
      </div>
      <div>
        <div class="rank-name">${rank.name}</div>
        <div class="rank-desc">${rank.description}</div>
      </div>
    `;
  }

  // Update XP bar
  const xpBarEl = document.getElementById('xp-bar');
  const xpTextEl = document.getElementById('xp-text');

  if (xpBarEl && nextRankInfo.next !== null) {
    const percent = (nextRankInfo.current / nextRankInfo.next) * 100;
    xpBarEl.style.width = Math.min(percent, 100) + '%';

    if (xpTextEl) {
      xpTextEl.textContent = `${nextRankInfo.current} / ${nextRankInfo.next} XP`;
    }
  }

  // Update total XP
  const totalXpEl = document.getElementById('total-xp');
  if (totalXpEl) {
    totalXpEl.textContent = `Total XP: ${stats.xp}`;
  }

  // Update badge count
  const badgeCountEl = document.getElementById('badge-count');
  if (badgeCountEl && stats.badges && stats.badges.length > 0) {
    badgeCountEl.textContent = `${stats.badges.length} badges`;
  }
}

async function updateBadgesDisplay() {
  const badges = await getUserBadges();
  const badgesGridEl = document.getElementById('badges-grid');

  if (!badgesGridEl) return;

  badgesGridEl.innerHTML = '';

  if (badges.length === 0) {
    badgesGridEl.innerHTML = '<p class="no-badges">Complete challenges to earn badges</p>';
    return;
  }

  badges.forEach(badgeRecord => {
    const badgeInfo = BADGES[badgeRecord.badge_id];
    if (!badgeInfo) return;

    const badgeEl = document.createElement('div');
    badgeEl.className = 'badge-item';
    badgeEl.style.background = badgeInfo.color;
    badgeEl.title = badgeInfo.description;
    badgeEl.innerHTML = `
      <div class="badge-icon">${badgeInfo.icon}</div>
      <div class="badge-name">${badgeInfo.name}</div>
    `;

    badgesGridEl.appendChild(badgeEl);
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// QUIZ MODE
// ═══════════════════════════════════════════════════════════════════════════

function setupQuizHandlers() {
  const startQuizBtn = document.getElementById('start-quiz-btn');
  if (startQuizBtn) {
    startQuizBtn.addEventListener('click', startQuiz);
  }
}

async function startQuiz() {
  if (!currentUserStats) return;

  currentQuestion = getRandomQuestion(currentUserStats.rank);

  if (!currentQuestion) {
    showError('No questions available for your rank');
    return;
  }

  displayQuestion(currentQuestion, false); // false = not daily challenge
}

function displayQuestion(question, isDailyChallenge = false) {
  const quizEl = document.getElementById('quiz-container');
  if (!quizEl) return;

  const rank = getRankById(question.rank);

  quizEl.innerHTML = `
    <div class="quiz-panel">
      <div class="quiz-header">
        <div class="quiz-difficulty" style="background: ${rank.color}">
          ${rank.icon} ${rank.name}
        </div>
        ${isDailyChallenge ? '<div class="daily-badge">📅 Daily Challenge</div>' : ''}
      </div>

      <div class="quiz-question">
        <h3>${question.text}</h3>
      </div>

      <div class="quiz-options" id="quiz-options">
        ${question.options
          .map(
            opt => `
          <button class="quiz-option" data-option="${opt.id}">
            <span class="option-label">${opt.text}</span>
          </button>
        `
          )
          .join('')}
      </div>

      <div id="quiz-result" class="quiz-result" style="display:none;"></div>

      <button id="submit-quiz-btn" class="quiz-btn primary" disabled>
        Submit Answer
      </button>

      <button id="skip-quiz-btn" class="quiz-btn secondary">
        Skip Question
      </button>
    </div>
  `;

  // Wire up option selection
  document.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => selectQuizOption(btn));
  });

  // Wire up submit button
  const submitBtn = document.getElementById('submit-quiz-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', () =>
      submitQuestion(question.id, isDailyChallenge)
    );
  }

  // Wire up skip button
  const skipBtn = document.getElementById('skip-quiz-btn');
  if (skipBtn) {
    skipBtn.addEventListener('click', startQuiz);
  }
}

function selectQuizOption(element) {
  document.querySelectorAll('.quiz-option').forEach(btn => {
    btn.classList.remove('selected');
  });
  element.classList.add('selected');

  const submitBtn = document.getElementById('submit-quiz-btn');
  if (submitBtn) {
    submitBtn.disabled = false;
  }
}

async function submitQuestion(questionId, isDailyChallenge = false) {
  if (isSubmitting) return;

  const selectedEl = document.querySelector('.quiz-option.selected');
  if (!selectedEl) return;

  const selectedOption = selectedEl.dataset.option;
  isSubmitting = true;

  const submitBtn = document.getElementById('submit-quiz-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Checking...';
  }

  let result;
  if (isDailyChallenge) {
    result = await completeDailyChallenge(questionId, selectedOption);
  } else {
    result = await submitQuizAnswer(questionId, selectedOption);
  }

  isSubmitting = false;

  if (result.error) {
    showQuizError(result.error);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Answer';
    }
    return;
  }

  // Show result
  displayQuizResult(result, isDailyChallenge);

  // Update stats
  await refreshStatsDisplay();

  // Re-enable skip button after short delay
  setTimeout(() => {
    const skipBtn = document.getElementById('skip-quiz-btn');
    if (skipBtn) {
      skipBtn.disabled = false;
    }
  }, 2000);
}

function displayQuizResult(result, isDailyChallenge) {
  const resultEl = document.getElementById('quiz-result');
  if (!resultEl) return;

  const isCorrect = result.isCorrect;
  const xpText = result.xpAwarded > 0 ? `+${result.xpAwarded} XP` : 'No XP';

  let bonusText = '';
  if (isDailyChallenge && result.bonusXp) {
    bonusText = `<div class="bonus-xp">🎁 +${result.bonusXp} Bonus XP!</div>`;
  }

  let newBadgesText = '';
  if (result.badgesEarned && result.badgesEarned.length > 0) {
    const badges = result.badgesEarned
      .map(bid => BADGES[bid]?.name || '')
      .filter(Boolean);
    if (badges.length > 0) {
      newBadgesText = `<div class="new-badges">🏆 New: ${badges.join(', ')}</div>`;
    }
  }

  resultEl.className = `quiz-result ${isCorrect ? 'correct' : 'incorrect'}`;
  resultEl.innerHTML = `
    <div class="result-header">
      ${isCorrect ? '✅ Correct!' : '❌ Incorrect'}
    </div>
    <div class="result-xp">${xpText}</div>
    ${bonusText}
    ${newBadgesText}
    <div class="result-rank">
      Rank: ${RANKS[result.rank]?.name || 'Unknown'}
    </div>
  `;
  resultEl.style.display = 'block';

  // Disable options after submission
  document.querySelectorAll('.quiz-option').forEach(btn => {
    btn.disabled = true;
  });
}

function showQuizError(message) {
  const resultEl = document.getElementById('quiz-result');
  if (!resultEl) return;

  resultEl.className = 'quiz-result error';
  resultEl.innerHTML = `<div class="error-message">${message}</div>`;
  resultEl.style.display = 'block';
}

// ═══════════════════════════════════════════════════════════════════════════
// DAILY CHALLENGE MODE
// ═══════════════════════════════════════════════════════════════════════════

function setupDailyChallengeHandlers() {
  const startDailyBtn = document.getElementById('start-daily-btn');
  if (startDailyBtn) {
    startDailyBtn.addEventListener('click', startDailyChallenge);
  }
}

async function startDailyChallenge() {
  const dailyQuestion = getTodaysDailyChallenge();
  displayQuestion(dailyQuestion, true); // true = daily challenge
}

// ═══════════════════════════════════════════════════════════════════════════
// ERROR HANDLING
// ═══════════════════════════════════════════════════════════════════════════

function showError(message) {
  const errorEl = document.getElementById('games-error');
  if (!errorEl) return;

  errorEl.textContent = message;
  errorEl.style.display = 'block';

  setTimeout(() => {
    errorEl.style.display = 'none';
  }, 5000);
}

// ═══════════════════════════════════════════════════════════════════════════
// LEADERBOARD
// ═══════════════════════════════════════════════════════════════════════════

export async function displayLeaderboard() {
  const leaderboardEl = document.getElementById('leaderboard-list');
  if (!leaderboardEl) return;

  leaderboardEl.innerHTML = '<p>Loading leaderboard...</p>';

  const leaderboard = await getLeaderboard(100);

  if (leaderboard.length === 0) {
    leaderboardEl.innerHTML = '<p>No data yet</p>';
    return;
  }

  leaderboardEl.innerHTML = leaderboard
    .map(
      (entry, idx) => `
    <div class="leaderboard-entry">
      <div class="entry-position">#${entry.position}</div>
      <div class="entry-rank">
        ${RANKS[entry.rank]?.icon || '?'} ${RANKS[entry.rank]?.name || 'Unknown'}
      </div>
      <div class="entry-xp">${entry.xp} XP</div>
      ${entry.badge_count ? `<div class="entry-badges">🏆 ${entry.badge_count}</div>` : ''}
    </div>
  `
    )
    .join('');
}

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT FOR INTEGRATION
// ═══════════════════════════════════════════════════════════════════════════

export function getGameState() {
  return {
    currentUserStats,
    currentQuestion,
    isSubmitting,
  };
}
