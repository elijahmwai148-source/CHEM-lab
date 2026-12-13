# NEXORA Games System Guide

## Overview

The Games system in NEXORA includes:
- **Quiz Mode**: Answer general chemistry questions, earn XP, rank up
- **Daily Challenge**: Special bonus XP challenge (once per day)
- **Badges**: Achievements unlocked by reaching milestones
- **Leaderboard**: Compete with other players
- **5 Rank System**: Progression from Novice to Expert

## Security Architecture

### Anti-Cheating Design

All security is enforced **server-side in Supabase database functions**. The frontend NEVER sees correct answers.

```
User submits answer → Frontend sends to Supabase function
                   → Function verifies answer (secrets in DB)
                   → Function awards XP/badges (via UPDATE)
                   → Function returns result only
                   → Frontend displays result (can't fake it)
```

### What's Protected
✅ Correct answers stored only in database function  
✅ XP/rank updates blocked by RLS (can't edit directly)  
✅ Badges only awarded by function (can't add manually)  
✅ All attempts logged for audit trail  
✅ Each user can only read/write their own data  

### What Users Can't Do
❌ See correct answers  
❌ Modify XP directly (RLS blocks UPDATE)  
❌ Fake quiz submissions  
❌ Add badges manually  
❌ View other users' progress  

## Rank System

### 5 Ranks (0-4)

| Rank | Icon | Name | XP Required | Description |
|------|------|------|-------------|-------------|
| 0 | 🌱 | Novice | 0 | Just starting your chemistry journey |
| 1 | 📚 | Apprentice | 100 | Learning the fundamentals |
| 2 | 🎓 | Scholar | 300 | Solid grasp of core concepts |
| 3 | ⚗️ | Master | 600 | Expert-level understanding |
| 4 | 🏆 | Expert | 1000 | Chemistry mastery achieved |

### XP & Progression
- **10 XP** per correct quiz answer
- **50 bonus XP** for daily challenge (if correct)
- **0 XP** for incorrect answers (no penalty)
- **Instant rank-up** when XP threshold reached
- **XP never decreases** (no way to lose progress)

## Badges

Badges are unlocked by achievements:

| Badge | Requirement | Icon |
|-------|-------------|------|
| Century Club | 100 XP | 🏆 |
| Perfect Streak | 5 correct answers in a row | 🔥 |
| Daily Devotee | Complete 7 daily challenges | 📅 |
| Scholar Rank | Reach Scholar (Rank 2) | 🎓 |
| Master Rank | Reach Master (Rank 3) | ⚗️ |
| Expert Rank | Reach Expert (Rank 4) | 🌟 |

Badges are awarded automatically by database functions when conditions are met.

## Questions

### Question Bank
- 12 general chemistry questions
- Difficulty increases by rank
- Topics: atoms, bonding, reactions, states of matter, pH, elements
- **No exam names** - questions are general knowledge

### Daily Challenge
- One question per day (same for all users)
- Chosen by date hash (consistent daily)
- Bonus 50 XP if correct
- Can only complete once per day
- Resets at midnight UTC

### Quiz Modes
1. **Regular Quiz**: Any question up to your rank
2. **Daily Challenge**: Specific question of the day with bonus XP

## User Flow

1. **Start Quiz** → Random question for your rank
2. **Select Answer** → Four options (a, b, c, d)
3. **Submit** → Sent to Supabase function
4. **Server Verifies** → Function checks answer (secrets in DB)
5. **Result Shows** → XP, rank, new badges displayed
6. **Stats Update** → User's rank/XP updated in DB

## Data Structure

### Tables (Created by GAMES_SETUP.md SQL)

#### `user_stats`
```sql
id: UUID (user ID)
rank: INTEGER (0-4)
xp: INTEGER (total XP)
badges: TEXT[] (array of badge IDs)
daily_challenge_completed: TIMESTAMP
```

#### `user_quiz_progress`
```sql
user_id: UUID
question_id: TEXT
answer_submitted: TEXT
is_correct: BOOLEAN
xp_awarded: INTEGER
attempted_at: TIMESTAMP
```

#### `user_badges`
```sql
user_id: UUID
badge_id: TEXT
badge_name: TEXT
earned_at: TIMESTAMP
```

### RLS Policies
- Users can READ their own stats
- Users can't directly UPDATE stats (function only)
- Users can READ their own progress
- Users can't directly INSERT progress (function only)
- Users can't modify other users' data

## Mobile Design

### Touch-Friendly
- All buttons ≥ 48px height (tap target size)
- Proper spacing between options
- Large text (readable on small screens)
- Minimal unnecessary animations

### Single Column
- Quiz panel stacks vertically
- Options full width
- Buttons full width
- Profile info on top
- Leaderboard below

### Performance
- Short answer animations (0.3-0.6s)
- Minimal visual effects
- Fast form submission feedback
- No heavy graphics

## Files

### New Files
- `js/games-data.js` - Questions, ranks, badges definitions
- `js/games-api.js` - Supabase integration (verify answers server-side)
- `js/games-ui.js` - UI controller (quiz flow, displays)
- `css/games.css` - Responsive games styles
- `GAMES_SETUP.md` - Database setup instructions

### Configuration
- Questions IDs: q1-q12 (match in database function)
- Ranks: 0-4 (defined in RANKS array)
- Badges: defined in BADGES object
- XP values: in XP_CONFIG

## Security Checklist

- [ ] Database function created: `verify_quiz_answer()`
- [ ] Database function created: `complete_daily_challenge()`
- [ ] RLS policies enabled on all tables
- [ ] Correct answers stored ONLY in function (not in frontend)
- [ ] Frontend never sees correct answers
- [ ] XP updates only via function (direct UPDATE blocked)
- [ ] Badges only awarded by function
- [ ] All submissions logged in user_quiz_progress
- [ ] Rate limiting enabled in Supabase
- [ ] Tested that XP can't be edited directly

## Testing

### Manual Testing
1. Create account → Play quiz → Check XP increases
2. Get 5 correct → Check for Perfect Streak badge
3. Try to edit XP directly → Should fail (RLS blocked)
4. Check another user's stats → Should fail (RLS blocked)
5. Complete daily challenge → Check bonus XP
6. Try again today → Should say "already completed"
7. Wait until tomorrow → Should allow it

### SQL Testing
```sql
-- Check if user got points
SELECT * FROM user_stats WHERE id = 'your-user-id';

-- Check quiz history
SELECT * FROM user_quiz_progress WHERE user_id = 'your-user-id';

-- Check if badge was awarded
SELECT * FROM user_badges WHERE user_id = 'your-user-id';

-- Try to cheat (should fail)
UPDATE user_stats SET xp = 9999 WHERE id = 'your-user-id';
-- Error: new row violates row-level security policy "Users can update their own stats..."
```

## Configuration

### Add More Questions
1. Add to QUIZ_QUESTIONS in `js/games-data.js`
2. Add answer to database function in GAMES_SETUP.md
3. Update question count

### Change XP Values
Edit in `js/games-data.js`:
```javascript
export const XP_CONFIG = {
  CORRECT_ANSWER: 10,         // Change this
  INCORRECT_ANSWER: 0,
  DAILY_CHALLENGE_BONUS: 50,  // Or this
};
```

### Add More Badges
1. Add to BADGES object in `js/games-data.js`
2. Add logic to database function (in GAMES_SETUP.md)
3. Create trigger or check on answer submission

### Change Rank Thresholds
Edit RANKS array in `js/games-data.js`:
```javascript
{ xpRequired: 100 },  // Change these values
{ xpRequired: 300 },
// etc
```

## Performance Notes

- Questions loaded client-side (no network delay)
- Answer submission is single API call
- Results displayed instantly
- No polling (stateless)
- Minimal animations (0.3-0.6s)
- Mobile-optimized layout

## Troubleshooting

### "Too many submissions" Error
- User is rate-limited
- Wait 1-5 minutes before trying again
- Supabase built-in protection

### XP didn't increase
- Answer was incorrect
- Check in `user_quiz_progress` to verify
- Correct answers only in database function

### Badge didn't appear
- Condition not yet met
- Check `user_badges` table
- May need to verify achievement was triggered

### Can't see leaderboard
- Leaderboard view might not be created
- Run SQL for leaderboard view (in GAMES_SETUP.md)
- Check database permissions

## Future Enhancements

- Streak tracking (consecutive correct answers)
- Timed quiz mode (questions with time limits)
- Difficulty multipliers (harder questions = more XP)
- Weekly challenges (special limited-time events)
- Cooperative leaderboards (teams)
- Quiz replay (review past answers)
- User settings (difficulty preference)
