// js/games-data.js — Quiz questions, ranks, badges, XP thresholds
// NOTE: Correct answers are NOT stored here - only on server in Supabase functions

// ═══════════════════════════════════════════════════════════════════════════
// RANK SYSTEM
// ═══════════════════════════════════════════════════════════════════════════

export const RANKS = [
  {
    id: 0,
    name: 'Novice',
    icon: '🌱',
    xpRequired: 0,
    description: 'Just starting your chemistry journey',
    color: '#90CAF9', // Light blue
  },
  {
    id: 1,
    name: 'Apprentice',
    icon: '📚',
    xpRequired: 100,
    description: 'Learning the fundamentals',
    color: '#81C784', // Light green
  },
  {
    id: 2,
    name: 'Scholar',
    icon: '🎓',
    xpRequired: 300,
    description: 'Solid grasp of core concepts',
    color: '#FFD54F', // Light yellow
  },
  {
    id: 3,
    name: 'Master',
    icon: '⚗️',
    xpRequired: 600,
    description: 'Expert-level understanding',
    color: '#FF8A65', // Light orange
  },
  {
    id: 4,
    name: 'Expert',
    icon: '🏆',
    xpRequired: 1000,
    description: 'Chemistry mastery achieved',
    color: '#CE93D8', // Light purple
  },
];

export function getRankById(rankId) {
  return RANKS[rankId] || RANKS[0];
}

export function getRankByXP(xp) {
  let rank = 0;
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].xpRequired) {
      rank = i;
      break;
    }
  }
  return RANKS[rank];
}

export function xpToNextRank(currentXP) {
  const currentRank = getRankByXP(currentXP);
  const nextRankIndex = currentRank.id + 1;
  
  if (nextRankIndex >= RANKS.length) {
    return { current: currentXP, next: null, remaining: 0 };
  }

  const nextRank = RANKS[nextRankIndex];
  return {
    current: currentXP - currentRank.xpRequired,
    next: nextRank.xpRequired - currentRank.xpRequired,
    remaining: nextRank.xpRequired - currentXP,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// BADGES (achievements)
// ═══════════════════════════════════════════════════════════════════════════

export const BADGES = {
  'century_club': {
    id: 'century_club',
    name: '🏆 Century Club',
    description: 'Earned 100 XP',
    icon: '🏆',
    color: '#FFD700',
  },
  'perfect_streak': {
    id: 'perfect_streak',
    name: '🔥 Perfect Streak',
    description: 'Answer 5 questions correctly in a row',
    icon: '🔥',
    color: '#FF6B6B',
  },
  'daily_devotee': {
    id: 'daily_devotee',
    name: '📅 Daily Devotee',
    description: 'Complete 7 daily challenges',
    icon: '📅',
    color: '#4ECDC4',
  },
  'scholar_rank': {
    id: 'scholar_rank',
    name: '🎓 Scholar',
    description: 'Reach Scholar rank',
    icon: '🎓',
    color: '#95E1D3',
  },
  'master_rank': {
    id: 'master_rank',
    name: '⚗️ Master',
    description: 'Reach Master rank',
    icon: '⚗️',
    color: '#F38181',
  },
  'expert_rank': {
    id: 'expert_rank',
    name: '🌟 Expert',
    description: 'Reach Expert rank',
    icon: '🌟',
    color: '#AA96DA',
  },
};

export function getBadgeById(badgeId) {
  return BADGES[badgeId] || null;
}

// ═══════════════════════════════════════════════════════════════════════════
// QUIZ QUESTIONS
// ═══════════════════════════════════════════════════════════════════════════
// NOTE: Correct answers are ONLY stored in Supabase database function
// These questions only contain the question text and options

export const QUIZ_QUESTIONS = [
  // Rank 0-1 (Novice/Apprentice) - Easy questions
  {
    id: 'q1',
    rank: 0,
    text: 'What is the chemical symbol for oxygen?',
    options: [
      { id: 'option_a', text: 'Ox' },
      { id: 'option_b', text: 'O' },
      { id: 'option_c', text: 'Op' },
      { id: 'option_d', text: 'Og' },
    ],
    // Correct: option_b (see GAMES_SETUP.md function)
  },
  {
    id: 'q2',
    rank: 0,
    text: 'What does pH measure?',
    options: [
      { id: 'option_a', text: 'Temperature' },
      { id: 'option_b', text: 'Pressure' },
      { id: 'option_c', text: 'Acidity or alkalinity' },
      { id: 'option_d', text: 'Density' },
    ],
    // Correct: option_c
  },
  {
    id: 'q3',
    rank: 0,
    text: 'Which element has atomic number 1?',
    options: [
      { id: 'option_a', text: 'Hydrogen' },
      { id: 'option_b', text: 'Helium' },
      { id: 'option_c', text: 'Lithium' },
      { id: 'option_d', text: 'Carbon' },
    ],
    // Correct: option_a
  },

  // Rank 1-2 (Apprentice/Scholar) - Medium questions
  {
    id: 'q4',
    rank: 1,
    text: 'What is the name of the bond between two atoms that share electrons?',
    options: [
      { id: 'option_a', text: 'Ionic bond' },
      { id: 'option_b', text: 'Metallic bond' },
      { id: 'option_c', text: 'Covalent bond' },
      { id: 'option_d', text: 'Hydrogen bond' },
    ],
    // Correct: option_c
  },
  {
    id: 'q5',
    rank: 1,
    text: 'What is the name of the process where water changes from liquid to gas?',
    options: [
      { id: 'option_a', text: 'Condensation' },
      { id: 'option_b', text: 'Evaporation' },
      { id: 'option_c', text: 'Sublimation' },
      { id: 'option_d', text: 'Freezing' },
    ],
    // Correct: option_b
  },
  {
    id: 'q6',
    rank: 1,
    text: 'Which of these is a base?',
    options: [
      { id: 'option_a', text: 'Vinegar' },
      { id: 'option_b', text: 'Lemon juice' },
      { id: 'option_c', text: 'Baking soda' },
      { id: 'option_d', text: 'Stomach acid' },
    ],
    // Correct: option_c
  },

  // Rank 2-3 (Scholar/Master) - Hard questions
  {
    id: 'q7',
    rank: 2,
    text: 'What is the most abundant gas in Earth\'s atmosphere?',
    options: [
      { id: 'option_a', text: 'Oxygen' },
      { id: 'option_b', text: 'Nitrogen' },
      { id: 'option_c', text: 'Carbon dioxide' },
      { id: 'option_d', text: 'Argon' },
    ],
    // Correct: option_b
  },
  {
    id: 'q8',
    rank: 2,
    text: 'Which process describes atoms combining to form compounds?',
    options: [
      { id: 'option_a', text: 'Combustion' },
      { id: 'option_b', text: 'Synthesis' },
      { id: 'option_c', text: 'Decomposition' },
      { id: 'option_d', text: 'Displacement' },
    ],
    // Correct: option_b
  },
  {
    id: 'q9',
    rank: 2,
    text: 'What is the name of the number that tells us how many atoms are in a mole?',
    options: [
      { id: 'option_a', text: 'Avogadro\'s number' },
      { id: 'option_b', text: 'Bohr\'s number' },
      { id: 'option_c', text: 'Planck\'s constant' },
      { id: 'option_d', text: 'Faraday\'s constant' },
    ],
    // Correct: option_a
  },

  // Rank 3-4 (Master/Expert) - Very hard questions
  {
    id: 'q10',
    rank: 3,
    text: 'What is the name of the reaction where an acid and base neutralize each other?',
    options: [
      { id: 'option_a', text: 'Redox reaction' },
      { id: 'option_b', text: 'Neutralization reaction' },
      { id: 'option_c', text: 'Precipitation reaction' },
      { id: 'option_d', text: 'Combustion reaction' },
    ],
    // Correct: option_b
  },
  {
    id: 'q11',
    rank: 3,
    text: 'Which element is a metalloid?',
    options: [
      { id: 'option_a', text: 'Sodium' },
      { id: 'option_b', text: 'Oxygen' },
      { id: 'option_c', text: 'Silicon' },
      { id: 'option_d', text: 'Sulfur' },
    ],
    // Correct: option_c
  },
  {
    id: 'q12',
    rank: 3,
    text: 'What is the mathematical relationship between pressure, volume, and temperature in an ideal gas?',
    options: [
      { id: 'option_a', text: 'Boyle\'s Law' },
      { id: 'option_b', text: 'Charles\'s Law' },
      { id: 'option_c', text: 'Ideal Gas Law' },
      { id: 'option_d', text: 'Dalton\'s Law' },
    ],
    // Correct: option_c
  },
];

export function getQuestionById(questionId) {
  return QUIZ_QUESTIONS.find(q => q.id === questionId);
}

export function getQuestionsByRank(rankId) {
  return QUIZ_QUESTIONS.filter(q => q.rank <= rankId);
}

export function getRandomQuestion(rankId = null) {
  let questions = QUIZ_QUESTIONS;
  
  if (rankId !== null && rankId !== undefined) {
    questions = questions.filter(q => q.rank <= rankId);
  }

  if (questions.length === 0) return null;

  return questions[Math.floor(Math.random() * questions.length)];
}

// ═══════════════════════════════════════════════════════════════════════════
// DAILY CHALLENGE
// ═══════════════════════════════════════════════════════════════════════════

export const DAILY_CHALLENGE_XP_BONUS = 50;

export function getTodaysDailyChallenge() {
  // Use date as seed for consistent daily question
  const today = new Date().toISOString().split('T')[0];
  const seed = today.split('-').reduce((a, b) => a + parseInt(b), 0);
  const index = seed % QUIZ_QUESTIONS.length;
  
  return QUIZ_QUESTIONS[index];
}

// ═══════════════════════════════════════════════════════════════════════════
// LEADERBOARD
// ═══════════════════════════════════════════════════════════════════════════

export const LEADERBOARD_SIZE = 100;

// ═══════════════════════════════════════════════════════════════════════════
// XP CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════

export const XP_CONFIG = {
  CORRECT_ANSWER: 10,         // XP for correct answer
  INCORRECT_ANSWER: 0,        // XP for incorrect (no penalty)
  DAILY_CHALLENGE_BONUS: 50,  // Extra XP for daily challenge (if correct)
};
