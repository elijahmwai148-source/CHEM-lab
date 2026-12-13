# NEXORA Authentication Guide

## Overview
NEXORA now has production-ready authentication powered by Supabase. Users must sign up or log in before accessing the lab, games, or quizzes.

## User Flow

### 1. First Visit
- User lands on login page with Professor Nexora welcome
- Options: Sign in (if existing account) or Sign up (new user)

### 2. Sign Up
1. Enter email and password
2. Password requirements: 8+ chars with uppercase, lowercase, number, special char
3. Confirm password
4. Accept terms
5. Email verification link sent
6. User clicks link in email to verify
7. Redirected to character picker

### 3. Character Selection
- 5 cartoon avatars (boy, girl, 3 neutral characters)
- Each has distinct background color and emoji
- Selection saved to user profile
- Avatar shown in header after login

### 4. Log In
- Email and password
- Optional "Keep me signed in" checkbox:
  - **Checked (default)**: Session persists across browser closes
  - **Unchecked**: Session ends when browser closes
- Failed login shows clear error (rate-limited after multiple attempts)

### 5. Inside Lab
- User avatar and email shown in header
- Sign Out button to log out
- Full access to lab, games, and quizzes

## Security Features

### Authentication
- ✅ Passwords hashed with Argon2 (Supabase default)
- ✅ Email verification required before first login
- ✅ Secure session handling with JWT + refresh tokens
- ✅ Rate limiting: 15 attempts/hour per IP

### Session Management
- ✅ "Remember me" OFF: Browser session only (httpOnly cookie)
- ✅ "Remember me" ON: Persistent session via refresh token
- ✅ Automatic session expiry: 1 hour (JWT expiry)
- ✅ Optional manual logout

### Data Privacy
- ✅ Row Level Security (RLS): Users only see/edit their own profile
- ✅ Avatar choice stored in encrypted profiles table
- ✅ Email verified before account creation
- ✅ No passwords logged or exposed

### Frontend Security
- ✅ All inputs validated before sending
- ✅ Email format validation
- ✅ Password strength checking
- ✅ Sanitized error messages
- ✅ No passwords stored locally
- ✅ Only public Supabase key in frontend code

## Setup Completed

### What You Already Have
- Login/signup pages with Professor Nexora mascot
- Mobile-friendly authentication UI
- Character picker with 5 avatars
- Error handling and user feedback
- Session management (remember me)
- Logout functionality
- User profile display in header

### What You Need to Do
See `SUPABASE_SETUP.md` for step-by-step Supabase configuration:
1. Create Supabase project
2. Get API keys
3. Create profiles table with SQL
4. Enable email verification
5. Enable TOTP (2FA)
6. Configure redirect URLs
7. Update `js/auth-config.js` with your keys

## Configuration

### js/auth-config.js
```javascript
export const SUPABASE_CONFIG = {
  url: 'https://YOUR_PROJECT_ID.supabase.co',
  anonKey: 'YOUR_ANON_PUBLIC_KEY',
};

export const AVATARS = [
  // 5 avatars: boy (blue), girl (pink), neutral-green, neutral-yellow, neutral-purple
];
```

### Environment Variables (Never Commit)
- **SUPABASE_URL**: Project URL (can be in code, it's public)
- **SUPABASE_ANON_KEY**: Public key (can be in code)
- **SUPABASE_SERVICE_ROLE_KEY**: NEVER in frontend (server-only)

## File Structure

```
js/
  auth.js              # Supabase integration & auth logic
  auth-config.js       # Configuration & avatar definitions
  auth-ui.js          # UI controller (forms, navigation, errors)
css/
  auth.css            # Login/signup/character picker styles
  user-header.css     # User info in header styles
pages/
  login.html          # HTML for auth pages (included in index.html)
SUPABASE_SETUP.md     # Supabase dashboard configuration steps
AUTH_GUIDE.md         # This file
```

## Functions

### Authentication (js/auth.js)
```javascript
// Sign up with email/password
signUp(email, password) → { data, error, success }

// Log in with email/password
logIn(email, password, rememberMe) → { data, error, success }

// Log out current user
logOut() → { error, success }

// Get current logged-in user
getCurrentUser() → user || null

// Get user profile (avatar, etc)
getUserProfile() → profile || null

// Save avatar choice
saveAvatarChoice(avatarId) → { error, success }

// Send password reset email
resetPassword(email) → { error, success }

// Update password after reset
updatePassword(newPassword) → { error, success }
```

### UI (js/auth-ui.js)
```javascript
// Initialize auth UI on page load
initAuthUI() → void

// Check if user is logged in, show appropriate page
checkAuthStatus() → boolean

// Update header with user info
updateAuthHeader() → void
```

## Customization

### Change Avatar Characters
Edit `js/auth-config.js` AVATARS array:
```javascript
export const AVATARS = [
  {
    id: 0,
    name: 'boy',
    label: 'Boy',
    bgColor: '#1E88E5',  // Blue
    emoji: '👦',
  },
  // ... more avatars
];
```

### Modify Login Page Text
Edit HTML in `index.html` sections with class `auth-welcome`, `auth-greeting`

### Change Password Requirements
Edit password validation in:
- `isStrongPassword()` in `js/auth.js`
- `.password-hint` text in HTML
- Supabase auth policies

### Change Session Duration
In Supabase dashboard:
- **Settings** → **Authentication** → **User Sessions**
- Adjust JWT expiry time (default 1 hour)
- Adjust refresh token lifetime (default 7 days)

## Error Handling

### Common Errors & Fixes

**"Invalid login credentials"**
- User entered wrong email or password
- Account not verified yet

**"User already registered"**
- Email already has an account
- Suggest password reset instead

**"Too many attempts"**
- Rate limited (15 attempts/hour per IP)
- Wait before trying again

**"Email not confirmed"**
- User hasn't clicked verification email
- Resend verification link (via settings)

**"Config not set"**
- `js/auth-config.js` not updated with Supabase keys
- See SUPABASE_SETUP.md

## Testing

### Test Sign Up
1. Create account with new email
2. Check email for verification link
3. Click link (redirects to app)
4. Pick character
5. See avatar in header

### Test Login
1. Log out
2. Log in with same account
3. Click "Remember me" ON
4. Close browser
5. Reopen app - should still be logged in
6. Log out
7. Log in without "Remember me"
8. Close browser
9. Reopen app - should need to log in again

### Test Session
- JWT expires after 1 hour → will silently refresh
- If refresh fails → user logged out automatically
- Refresh token lasts 7 days

### Test Rate Limiting
- Try logging in with wrong password 16 times
- 15th attempt succeeds (or fails with real password)
- 16th+ shows "Too many attempts" error

## Two-Factor Authentication (Future)

Currently available but not wired up in UI:
```javascript
// Set up TOTP (authenticator app)
setupTOTP() → { qr_code, secret }

// List enrolled 2FA factors
list2FAFactors() → [factors]
```

To enable 2FA UI:
1. Add 2FA setup button in user profile area
2. Show QR code for authenticator app
3. Add code verification on login after password

## Production Checklist

- [ ] Supabase project created
- [ ] API keys configured in `js/auth-config.js`
- [ ] Email verification enabled in Supabase
- [ ] Redirect URLs added for production domain
- [ ] HTTPS enabled on production server
- [ ] Tested signup flow end-to-end
- [ ] Tested login with "Remember me" on/off
- [ ] Tested password reset
- [ ] Tested logout
- [ ] Tested avatar picker
- [ ] Tested rate limiting
- [ ] Verified no secrets in frontend code
- [ ] Verified RLS policies in Supabase
- [ ] Database backups configured
- [ ] Monitoring/logging set up

## Support

### Debug Mode
Add to browser console:
```javascript
// See current user
(await import('./js/auth.js')).then(m => m.getCurrentUser())

// See user profile
(await import('./js/auth.js')).then(m => m.getUserProfile())

// See Supabase client
(await import('./js/auth.js')).then(m => m.getSupabaseClient())
```

### Supabase Dashboard
- Monitor auth attempts: **Authentication** → **Users**
- Check database: **SQL Editor**
- View logs: **Logs** → **Auth logs**
- Configure email: **Settings** → **Email** → **Email templates**

### Common Issues
1. **User can't sign up**: Check email templates enabled in Supabase
2. **User can't verify**: Check redirect URLs in Supabase match your domain
3. **Avatar not saving**: Check RLS policies in profiles table
4. **Sessions not persistent**: Check "Remember me" checkbox value
5. **Lots of auth errors**: Likely rate limiting - wait or check IP
