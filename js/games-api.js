// js/games-api.js — Games API layer (Supabase integration)
// All quiz verification happens on server - frontend never sees correct answers

import { getSupabaseClient } from './auth.js';

// ═══════════════════════════════════════════════════════════════════════════
// USER STATS
// ═══════════════════════════════════════════════════════════════════════════

export async function getUserStats() {
  const client = await getSupabaseClient();
  
  const { data, error } = await client
    .from('user_stats')
    .select('*')
    .single();

  if (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }

  return data;
}

export async function getUserBadges() {
  const client = await getSupabaseClient();
  
  const { data, error } = await client
    .from('user_badges')
    .select('*')
    .order('earned_at', { ascending: false });

  if (error) {
    console.error('Error fetching badges:', error);
    return [];
  }

  return data || [];
}

// ═══════════════════════════════════════════════════════════════════════════
// QUIZ SUBMISSION (Server-Side Verification)
// ═══════════════════════════════════════════════════════════════════════════

export async function submitQuizAnswer(questionId, selectedOption) {
  const client = await getSupabaseClient();

  // Validate inputs
  if (!questionId || typeof questionId !== 'string') {
    return { error: 'Invalid question ID' };
  }

  if (!selectedOption || typeof selectedOption !== 'string') {
    return { error: 'Invalid option selected' };
  }

  // Call Supabase function that verifies answer server-side
  const { data, error } = await client.rpc('verify_quiz_answer', {
    p_question_id: questionId,
    p_user_answer: selectedOption,
  });

  if (error) {
    console.error('Error submitting quiz answer:', error);
    return { error: 'Failed to submit answer. Please try again.' };
  }

  return {
    success: true,
    isCorrect: data.is_correct,
    xpAwarded: data.xp_awarded,
    rank: data.rank,
    totalXp: data.total_xp,
    badgesEarned: data.badges_earned || [],
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DAILY CHALLENGE (Server-Side Verification + Bonus XP)
// ═══════════════════════════════════════════════════════════════════════════

export async function completeDailyChallenge(questionId, selectedOption) {
  const client = await getSupabaseClient();

  // Validate inputs
  if (!questionId || typeof questionId !== 'string') {
    return { error: 'Invalid question ID' };
  }

  if (!selectedOption || typeof selectedOption !== 'string') {
    return { error: 'Invalid option selected' };
  }

  // Call Supabase function for daily challenge
  const { data, error } = await client.rpc('complete_daily_challenge', {
    p_question_id: questionId,
    p_user_answer: selectedOption,
  });

  if (error) {
    // Check if it's already completed today
    if (error.message && error.message.includes('Already completed')) {
      return { error: 'You already completed today\'s challenge. Come back tomorrow!' };
    }
    console.error('Error completing daily challenge:', error);
    return { error: 'Failed to submit challenge. Please try again.' };
  }

  return {
    success: true,
    isCorrect: data.is_correct,
    xpAwarded: data.xp_awarded,
    bonusXp: data.bonus_xp,
    rank: data.rank,
    totalXp: data.total_xp,
    challengeCompleted: data.challenge_completed,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// QUIZ HISTORY
// ═══════════════════════════════════════════════════════════════════════════

export async function getQuizHistory(limit = 20) {
  const client = await getSupabaseClient();

  const { data, error } = await client
    .from('user_quiz_progress')
    .select('*')
    .order('attempted_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching quiz history:', error);
    return [];
  }

  return data || [];
}

export async function getCorrectAnswerCount() {
  const client = await getSupabaseClient();

  const { data, error } = await client
    .from('user_quiz_progress')
    .select('is_correct')
    .eq('is_correct', true);

  if (error) {
    console.error('Error fetching correct answers:', error);
    return 0;
  }

  return data ? data.length : 0;
}

// ═══════════════════════════════════════════════════════════════════════════
// LEADERBOARD (Read-Only Public View)
// ═══════════════════════════════════════════════════════════════════════════

export async function getLeaderboard(limit = 100) {
  const client = await getSupabaseClient();

  const { data, error } = await client
    .from('leaderboard')
    .select('*')
    .limit(limit);

  if (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }

  return data || [];
}

// ═══════════════════════════════════════════════════════════════════════════
// STATS UPDATE (For UI only - actual updates via functions)
// ═══════════════════════════════════════════════════════════════════════════

export async function refreshUserStats() {
  return getUserStats();
}

export async function refreshUserBadges() {
  return getUserBadges();
}

// ═══════════════════════════════════════════════════════════════════════════
// ERROR HANDLING
// ═══════════════════════════════════════════════════════════════════════════

export function formatGameError(error) {
  if (!error) return 'An error occurred';

  const errorMap = {
    'over_request_rate_limit': 'Too many submissions. Please wait a moment.',
    'too_many_requests': 'Too many submissions. Please wait a moment.',
    'timeout': 'Request timed out. Please try again.',
    'network_error': 'Network error. Please check your connection.',
  };

  return errorMap[error] || error;
}
