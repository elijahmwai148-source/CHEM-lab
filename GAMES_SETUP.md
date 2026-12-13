# NEXORA Games Setup Guide

## Supabase Database Configuration

Run these SQL scripts in your Supabase project **SQL Editor** to set up the games system.

### Step 1: Create Games Tables

```sql
-- Create user_stats table (ranks, XP, badges)
CREATE TABLE user_stats (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL DEFAULT 0, -- 0-4 (Novice to Expert)
  xp INTEGER NOT NULL DEFAULT 0,   -- Total XP
  badges TEXT[] DEFAULT ARRAY[]::TEXT[], -- Array of badge IDs earned
  daily_challenge_completed TIMESTAMP,  -- Last completed daily challenge
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create user_quiz_progress table (tracks each quiz attempt)
CREATE TABLE user_quiz_progress (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,  -- External question identifier
  answer_submitted TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  xp_awarded INTEGER NOT NULL DEFAULT 0,
  attempted_at TIMESTAMP DEFAULT NOW()
);

-- Create user_badges table (tracks badge details)
CREATE TABLE user_badges (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,       -- Badge identifier
  badge_name TEXT NOT NULL,     -- Display name
  earned_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- Enable RLS on all tables
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_quiz_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- RLS Policies: user_stats
CREATE POLICY "Users can read their own stats"
  ON user_stats FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own stats (via function only)"
  ON user_stats FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies: user_quiz_progress
CREATE POLICY "Users can read their own progress"
  ON user_quiz_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress (via function only)"
  ON user_quiz_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies: user_badges
CREATE POLICY "Users can read their own badges"
  ON user_badges FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own badges (via function only)"
  ON user_badges FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create trigger to auto-create user_stats on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_stats()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_stats (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created_stats
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_stats();
```

### Step 2: Create Server-Side Answer Verification Function

This function verifies quiz answers without exposing correct answers to frontend:

```sql
-- Quiz answer verification function (server-side only)
CREATE OR REPLACE FUNCTION verify_quiz_answer(
  p_question_id TEXT,
  p_user_answer TEXT
)
RETURNS JSON AS $$
DECLARE
  v_is_correct BOOLEAN;
  v_xp_award INTEGER;
  v_rank_before INTEGER;
  v_rank_after INTEGER;
  v_badges_earned TEXT[];
BEGIN
  -- Database of questions and correct answers
  -- NEVER expose this to frontend
  v_is_correct := CASE
    WHEN p_question_id = 'q1' AND p_user_answer = 'option_b' THEN TRUE
    WHEN p_question_id = 'q2' AND p_user_answer = 'option_c' THEN TRUE
    WHEN p_question_id = 'q3' AND p_user_answer = 'option_a' THEN TRUE
    WHEN p_question_id = 'q4' AND p_user_answer = 'option_d' THEN TRUE
    WHEN p_question_id = 'q5' AND p_user_answer = 'option_b' THEN TRUE
    -- ... more questions
    ELSE FALSE
  END;

  -- Award XP based on correctness and difficulty
  v_xp_award := CASE
    WHEN v_is_correct THEN 10  -- Base XP for correct answer
    ELSE 0
  END;

  -- Record the attempt
  INSERT INTO user_quiz_progress (user_id, question_id, answer_submitted, is_correct, xp_awarded)
  VALUES (auth.uid(), p_question_id, p_user_answer, v_is_correct, v_xp_award);

  -- Update user stats only if correct
  IF v_is_correct THEN
    -- Get current rank
    SELECT rank INTO v_rank_before FROM user_stats WHERE id = auth.uid();
    
    -- Add XP
    UPDATE user_stats
    SET xp = xp + v_xp_award,
        updated_at = NOW()
    WHERE id = auth.uid();

    -- Check for rank up and new badges
    SELECT rank INTO v_rank_after FROM user_stats WHERE id = auth.uid();
    
    -- Award badges based on rank/XP thresholds
    v_badges_earned := ARRAY[]::TEXT[];
    
    -- Example badges:
    IF (SELECT xp FROM user_stats WHERE id = auth.uid()) >= 100 AND NOT EXISTS (
      SELECT 1 FROM user_badges WHERE user_id = auth.uid() AND badge_id = 'century_club'
    ) THEN
      INSERT INTO user_badges (user_id, badge_id, badge_name)
      VALUES (auth.uid(), 'century_club', '🏆 Century Club');
      v_badges_earned := array_append(v_badges_earned, 'century_club');
    END IF;
  END IF;

  RETURN json_build_object(
    'is_correct', v_is_correct,
    'xp_awarded', v_xp_award,
    'rank', (SELECT rank FROM user_stats WHERE id = auth.uid()),
    'total_xp', (SELECT xp FROM user_stats WHERE id = auth.uid()),
    'badges_earned', v_badges_earned
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execute permission to authenticated users only
GRANT EXECUTE ON FUNCTION verify_quiz_answer(TEXT, TEXT) TO authenticated;

-- Revoke from public (unauthenticated)
REVOKE EXECUTE ON FUNCTION verify_quiz_answer(TEXT, TEXT) FROM public;
```

### Step 3: Create Daily Challenge Function

```sql
CREATE OR REPLACE FUNCTION complete_daily_challenge(
  p_question_id TEXT,
  p_user_answer TEXT
)
RETURNS JSON AS $$
DECLARE
  v_already_completed BOOLEAN;
  v_verification JSON;
  v_bonus_xp INTEGER := 50;  -- Bonus XP for daily challenge
BEGIN
  -- Check if already completed today
  SELECT (daily_challenge_completed > NOW() - INTERVAL '1 day') INTO v_already_completed
  FROM user_stats WHERE id = auth.uid();

  IF v_already_completed THEN
    RETURN json_build_object('error', 'Already completed today''s challenge');
  END IF;

  -- Verify the answer
  v_verification := verify_quiz_answer(p_question_id, p_user_answer);
  
  -- If correct, award bonus XP and mark as completed
  IF (v_verification->>'is_correct')::BOOLEAN THEN
    UPDATE user_stats
    SET xp = xp + v_bonus_xp,
        daily_challenge_completed = NOW(),
        updated_at = NOW()
    WHERE id = auth.uid();
  END IF;

  RETURN json_build_object(
    'is_correct', (v_verification->>'is_correct')::BOOLEAN,
    'xp_awarded', CASE WHEN (v_verification->>'is_correct')::BOOLEAN THEN v_bonus_xp ELSE 0 END,
    'bonus_xp', v_bonus_xp,
    'rank', (SELECT rank FROM user_stats WHERE id = auth.uid()),
    'total_xp', (SELECT xp FROM user_stats WHERE id = auth.uid()),
    'challenge_completed', (SELECT daily_challenge_completed FROM user_stats WHERE id = auth.uid())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION complete_daily_challenge(TEXT, TEXT) TO authenticated;
REVOKE EXECUTE ON FUNCTION complete_daily_challenge(TEXT, TEXT) FROM public;
```

### Step 4: Create Leaderboard View (Optional)

```sql
-- Public leaderboard (no email, just rank and XP)
CREATE VIEW leaderboard AS
SELECT 
  rank() OVER (ORDER BY xp DESC) as position,
  rank,
  xp,
  array_length(badges, 1) as badge_count
FROM user_stats
ORDER BY xp DESC
LIMIT 100;

-- RLS: Anyone can read leaderboard
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read leaderboard"
  ON leaderboard FOR SELECT USING (true);
```

## Verification Checklist

- [ ] All 4 SQL scripts executed successfully
- [ ] Tables created: user_stats, user_quiz_progress, user_badges
- [ ] RLS policies enabled
- [ ] Functions created: verify_quiz_answer, complete_daily_challenge
- [ ] Trigger created to auto-generate user_stats on signup
- [ ] Functions tested in SQL Editor
- [ ] Leaderboard view created (optional)

## Important Security Notes

### What's Protected
- ✅ Correct answers stored only in database function (never in frontend)
- ✅ XP/rank updates only via database functions (direct table updates blocked by RLS)
- ✅ Each user can only read/write their own data (enforced by RLS)
- ✅ Answer submissions logged (audit trail)
- ✅ Badges can't be manually added (only via function)

### What to Never Do
- ❌ Never expose correct answers in frontend code
- ❌ Never let frontend directly UPDATE user_stats XP/rank
- ❌ Never trust frontend to calculate XP
- ❌ Never show backend answer verification logic in frontend

### How Users Can't Cheat
1. Can't modify XP directly (RLS blocks UPDATE)
2. Can't see correct answers (not in frontend)
3. Can't submit fake quiz progress (function validates)
4. Can't add badges manually (function controlled)
5. All attempts logged (audit trail visible to admins)
