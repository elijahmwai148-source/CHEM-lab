# Supabase Setup Guide for NEXORA

## Step 1: Create a Supabase Project
1. Go to https://supabase.com and sign up / log in
2. Click "New Project"
3. Enter project name: `nexora-auth`
4. Create a strong database password (save it somewhere safe)
5. Choose a region close to your users
6. Click "Create new project" and wait 2-3 minutes

## Step 2: Get Your API Keys
1. In your Supabase project, go to **Settings** → **API**
2. Find these values (you'll need them):
   - **Project URL** (anon URL)
   - **Anon Public Key** (safe to put in frontend code)
   - **Service Role Key** (NEVER put in frontend - this is for backend only)
3. Save these in your environment variables or in `auth-config.js`

## Step 3: Create the Profiles Table
In Supabase SQL Editor, run this:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  avatar_id INTEGER NOT NULL DEFAULT 0, -- 0=boy, 1=girl, 2=green, 3=yellow, 4=purple
  avatar_name TEXT NOT NULL DEFAULT 'boy',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, avatar_id, avatar_name)
  VALUES (NEW.id, NEW.email, 0, 'boy');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## Step 4: Enable Email Verification
1. Go to **Authentication** → **Providers** → **Email**
2. Set "Confirm email" to **ON**
3. Set "Secure email change" to **ON** (optional but recommended)
4. Save changes

## Step 5: Configure Email Templates (Optional)
1. Go to **Authentication** → **Email Templates**
2. Customize the confirmation email if needed (uses default template by default)
3. The default confirmation link will work fine for development

## Step 6: Enable TOTP (Two-Factor Authentication)
1. Go to **Authentication** → **Providers** → **TOTP**
2. Toggle "Enable TOTP" to **ON**
3. Save changes

## Step 7: Configure Session Settings
1. Go to **Authentication** → **User Sessions**
2. Set "Session expiration" to your preference (default: 1 hour for JWT expiry)
3. For "Remember me" functionality:
   - Session with "Remember me" OFF: browser closes = logged out ✓
   - Session with "Remember me" ON: persistent session via refresh token ✓

## Step 8: Add Redirect URLs
1. Go to **Authentication** → **URL Configuration**
2. Add your frontend URL(s) to "Redirect URLs":
   - Local: `http://localhost:3000`
   - Production: `https://yourdomain.com`
3. Save changes

## Step 9: Set Up Rate Limiting (Already Built-In)
Supabase automatically provides:
- 15 login attempts per hour per IP
- 5 signup attempts per hour per IP
- 5 password reset attempts per hour per IP
- These are enforced automatically, no additional setup needed

## Step 10: Create Your Auth Config File
Create `js/auth-config.js` with these values (sample below):

```javascript
export const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_ANON_PUBLIC_KEY';
// NEVER put the service_role_key in frontend code!
```

Replace:
- `YOUR_PROJECT_ID` with your Supabase project ID (from URL)
- `YOUR_ANON_PUBLIC_KEY` with the anon public key from API settings

## Verification Checklist
- [ ] Supabase project created
- [ ] API keys obtained (URL and Anon Public Key)
- [ ] Profiles table created with SQL script above
- [ ] Email verification enabled
- [ ] TOTP enabled
- [ ] Redirect URLs configured
- [ ] Auth config file created with your keys
- [ ] Database verified in Supabase dashboard

## Security Notes
1. **Anon Public Key**: Safe to put in frontend code (limited permissions)
2. **Service Role Key**: NEVER expose in frontend (server-only)
3. **Row Level Security**: Automatically enforced by Supabase
4. **Passwords**: Never sent to frontend, hashed with argon2 by Supabase
5. **Sessions**: Managed securely with JWT tokens and refresh tokens
6. **Rate Limiting**: Built-in, no additional configuration needed

## Testing the Setup
After completing steps 1-10:
1. Load the app in browser
2. Try signing up with a test email
3. Check your email for verification link
4. Click link and verify
5. You should be redirected to character picker
6. Select avatar and proceed to lab
7. Test logout and login again
8. Check "Remember me" to test persistent session

## Production Deployment
Before going live:
1. Update redirect URLs to your production domain
2. Enable "Confirm email" if not already done
3. Set up custom email domain (optional, for professional emails)
4. Configure SMTP if using custom email
5. Test 2FA with authenticator app
6. Test password reset flow
7. Monitor dashboard for any errors
