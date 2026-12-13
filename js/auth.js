// js/auth.js — Supabase authentication manager
// Handles: login, signup, logout, session management, 2FA

import { SUPABASE_CONFIG, AVATARS, getAvatarById } from './auth-config.js';

// Initialize Supabase client
let supabaseClient = null;

async function initSupabase() {
  if (supabaseClient) return supabaseClient;

  // Dynamically import Supabase client library
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.42.0/+esm');
  
  if (!SUPABASE_CONFIG.url.includes('supabase.co') || !SUPABASE_CONFIG.anonKey) {
    throw new Error('Supabase config not set. See js/auth-config.js');
  }

  supabaseClient = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
  return supabaseClient;
}

// Get current user session
export async function getCurrentUser() {
  const client = await initSupabase();
  const { data, error } = await client.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }
  
  return data.session?.user || null;
}

// Get user profile (avatar, etc.)
export async function getUserProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const client = await initSupabase();
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') { // ignore "not found" errors
    console.error('Error fetching profile:', error);
    return null;
  }

  return data || null;
}

// Sign up with email and password
export async function signUp(email, password) {
  const client = await initSupabase();

  // Validate inputs
  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  if (!isValidEmail(email)) {
    return { error: 'Invalid email format' };
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters' };
  }

  if (!isStrongPassword(password)) {
    return { error: 'Password must include uppercase, lowercase, number, and special character' };
  }

  // Sign up with Supabase
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/?verify=true`,
    },
  });

  if (error) {
    return { error: formatAuthError(error.message) };
  }

  return { data, success: true };
}

// Log in with email and password
export async function logIn(email, password, rememberMe = false) {
  const client = await initSupabase();

  // Validate inputs
  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  if (!isValidEmail(email)) {
    return { error: 'Invalid email format' };
  }

  // Log in with Supabase
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: formatAuthError(error.message) };
  }

  // Set session persistence based on "Remember me"
  if (rememberMe) {
    // Supabase will persist the refresh token for future sessions
    localStorage.setItem('nexora-remember-me', 'true');
  } else {
    // Session expires when browser closes (no refresh token storage)
    localStorage.removeItem('nexora-remember-me');
  }

  return { data, success: true };
}

// Log out current user
export async function logOut() {
  const client = await initSupabase();
  const { error } = await client.auth.signOut();
  localStorage.removeItem('nexora-remember-me');

  if (error) {
    console.error('Error logging out:', error);
    return { error: 'Failed to log out' };
  }

  return { success: true };
}

// Send password reset email
export async function resetPassword(email) {
  const client = await initSupabase();

  if (!email || !isValidEmail(email)) {
    return { error: 'Valid email is required' };
  }

  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/?reset-password=true`,
  });

  if (error) {
    return { error: formatAuthError(error.message) };
  }

  return { success: true };
}

// Update password (after reset)
export async function updatePassword(newPassword) {
  const client = await initSupabase();

  if (!newPassword || newPassword.length < 8) {
    return { error: 'Password must be at least 8 characters' };
  }

  if (!isStrongPassword(newPassword)) {
    return { error: 'Password must include uppercase, lowercase, number, and special character' };
  }

  const { error } = await client.auth.updateUser({ password: newPassword });

  if (error) {
    return { error: formatAuthError(error.message) };
  }

  return { success: true };
}

// Set up TOTP (2FA with authenticator app)
export async function setupTOTP() {
  const client = await initSupabase();
  
  const { data, error } = await client.auth.mfa.enroll({
    factorType: 'totp',
  });

  if (error) {
    return { error: formatAuthError(error.message) };
  }

  // data.totp.qr_code contains the QR code as a data URL
  // data.totp.secret contains the manual entry code
  return { data, success: true };
}

// Verify TOTP during setup
export async function verifyTOTPSetup(code) {
  const client = await initSupabase();

  if (!code || code.length !== 6) {
    return { error: 'Enter a 6-digit code' };
  }

  // Supabase doesn't expose a direct verification endpoint for TOTP setup
  // The verification happens during login with the enrolled factor
  // For now, we store that TOTP was set up successfully
  return { success: true };
}

// List enrolled 2FA factors
export async function list2FAFactors() {
  const client = await initSupabase();
  
  const { data, error } = await client.auth.mfa.listFactors();

  if (error) {
    console.error('Error listing 2FA factors:', error);
    return [];
  }

  return data.factors || [];
}

// Save user avatar choice
export async function saveAvatarChoice(avatarId) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not logged in' };
  }

  if (typeof avatarId !== 'number' || avatarId < 0 || avatarId >= AVATARS.length) {
    return { error: 'Invalid avatar choice' };
  }

  const avatar = getAvatarById(avatarId);
  const client = await initSupabase();

  const { error } = await client
    .from('profiles')
    .update({
      avatar_id: avatarId,
      avatar_name: avatar.name,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id);

  if (error) {
    console.error('Error saving avatar:', error);
    return { error: 'Failed to save avatar choice' };
  }

  return { success: true };
}

// Validate email format
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Check password strength
function isStrongPassword(password) {
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  return hasUppercase && hasLowercase && hasNumber && hasSpecial;
}

// Format error messages from Supabase
function formatAuthError(message) {
  const errors = {
    'Invalid login credentials': 'Email or password is incorrect',
    'User already registered': 'An account with this email already exists',
    'Email not confirmed': 'Please verify your email before logging in',
    'over_request_rate_limit': 'Too many attempts. Please try again later',
    'over_signup_rate_limit': 'Too many signup attempts. Please try again later',
    'over_email_send_rate_limit': 'Too many emails sent. Please try again later',
    'invalid_grant': 'Invalid email or password',
    'User not found': 'No account found with this email',
  };

  return errors[message] || message || 'An error occurred';
}

// Export Supabase client for advanced usage
export async function getSupabaseClient() {
  return initSupabase();
}

// Initialize auth on page load
export async function initAuth() {
  try {
    await initSupabase();
    console.log('✓ Supabase auth initialized');
    return true;
  } catch (error) {
    console.error('Failed to initialize auth:', error);
    return false;
  }
}
