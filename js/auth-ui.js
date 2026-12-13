// js/auth-ui.js — Authentication UI controller
// Handles: form switching, error display, character selection, logout

import { 
  signUp, 
  logIn, 
  logOut, 
  getCurrentUser,
  getUserProfile,
  saveAvatarChoice,
  resetPassword,
  initAuth,
} from './auth.js';

import { AVATARS } from './auth-config.js';

// ═══════════════════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════════════════

let selectedAvatarId = null;
let isAuthenticating = false;

// ═══════════════════════════════════════════════════════════════════════════
// FORM SWITCHING
// ═══════════════════════════════════════════════════════════════════════════

function switchForm(formName) {
  document.querySelectorAll('.auth-form').forEach(form => {
    form.classList.remove('active');
  });

  const form = document.getElementById(`${formName}-form`);
  if (form) {
    form.classList.add('active');
  }

  // Clear errors when switching
  clearAllErrors();
}

function showLoginForm() {
  switchForm('login');
}

function showSignupForm() {
  switchForm('signup');
}

function showResetForm() {
  switchForm('reset');
}

function clearAllErrors() {
  document.querySelectorAll('.auth-error').forEach(el => {
    el.style.display = 'none';
    el.textContent = '';
  });
  document.querySelectorAll('.auth-success').forEach(el => {
    el.style.display = 'none';
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// LOGIN
// ═══════════════════════════════════════════════════════════════════════════

async function handleLogin(e) {
  e.preventDefault();
  if (isAuthenticating) return;

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const rememberMe = document.getElementById('remember-me').checked;

  if (!email || !password) {
    showLoginError('Email and password are required');
    return;
  }

  isAuthenticating = true;
  setLoginButtonLoading(true);

  const result = await logIn(email, password, rememberMe);

  if (result.error) {
    showLoginError(result.error);
    isAuthenticating = false;
    setLoginButtonLoading(false);
    return;
  }

  // Successful login - check if profile exists and if avatar was selected
  const profile = await getUserProfile();
  
  if (!profile || profile.avatar_id === null) {
    // First time login - show character selection
    showCharacterSelection();
  } else {
    // Already has avatar - go to lab
    goToLab();
  }

  isAuthenticating = false;
  setLoginButtonLoading(false);
}

function showLoginError(message) {
  const errorEl = document.getElementById('login-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

function setLoginButtonLoading(loading) {
  const btn = document.getElementById('login-btn');
  if (loading) {
    btn.disabled = true;
    btn.textContent = 'Signing in...';
  } else {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// SIGNUP
// ═══════════════════════════════════════════════════════════════════════════

async function handleSignup(e) {
  e.preventDefault();
  if (isAuthenticating) return;

  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  const confirm = document.getElementById('signup-confirm').value;
  const termsAccepted = document.getElementById('terms-accept').checked;

  // Validate
  if (!email || !password || !confirm) {
    showSignupError('All fields are required');
    return;
  }

  if (password !== confirm) {
    showSignupError('Passwords do not match');
    return;
  }

  if (!termsAccepted) {
    showSignupError('You must agree to the terms of service');
    return;
  }

  isAuthenticating = true;
  setSignupButtonLoading(true);

  const result = await signUp(email, password);

  if (result.error) {
    showSignupError(result.error);
    isAuthenticating = false;
    setSignupButtonLoading(false);
    return;
  }

  // Successful signup - show verification message and go to character selection
  showCharacterSelection();

  isAuthenticating = false;
  setSignupButtonLoading(false);
}

function showSignupError(message) {
  const errorEl = document.getElementById('signup-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

function setSignupButtonLoading(loading) {
  const btn = document.getElementById('signup-btn');
  if (loading) {
    btn.disabled = true;
    btn.textContent = 'Creating account...';
  } else {
    btn.disabled = false;
    btn.textContent = 'Create Account';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PASSWORD RESET
// ═══════════════════════════════════════════════════════════════════════════

async function handleReset(e) {
  e.preventDefault();
  if (isAuthenticating) return;

  const email = document.getElementById('reset-email').value.trim();

  if (!email) {
    showResetError('Email is required');
    return;
  }

  isAuthenticating = true;
  setResetButtonLoading(true);

  const result = await resetPassword(email);

  if (result.error) {
    showResetError(result.error);
  } else {
    document.getElementById('reset-success').style.display = 'block';
    setTimeout(() => {
      showLoginForm();
    }, 3000);
  }

  isAuthenticating = false;
  setResetButtonLoading(false);
}

function showResetError(message) {
  const errorEl = document.getElementById('reset-error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

function setResetButtonLoading(loading) {
  const btn = document.getElementById('reset-btn');
  if (loading) {
    btn.disabled = true;
    btn.textContent = 'Sending...';
  } else {
    btn.disabled = false;
    btn.textContent = 'Send Reset Link';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// CHARACTER SELECTION
// ═══════════════════════════════════════════════════════════════════════════

function showCharacterSelection() {
  document.getElementById('auth-container').style.display = 'none';
  document.getElementById('character-select-container').style.display = 'flex';
  renderAvatarGrid();
}

function renderAvatarGrid() {
  const grid = document.getElementById('avatar-grid');
  grid.innerHTML = '';

  AVATARS.forEach(avatar => {
    const card = document.createElement('div');
    card.className = 'avatar-card';
    card.style.backgroundColor = avatar.bgColor;
    card.dataset.avatarId = avatar.id;

    const emoji = document.createElement('div');
    emoji.className = 'avatar-emoji';
    emoji.textContent = avatar.emoji;

    card.appendChild(emoji);
    card.addEventListener('click', () => selectAvatar(avatar.id, card));

    grid.appendChild(card);
  });
}

function selectAvatar(avatarId, cardElement) {
  selectedAvatarId = avatarId;

  // Update visual selection
  document.querySelectorAll('.avatar-card').forEach(card => {
    card.classList.remove('selected');
  });
  cardElement.classList.add('selected');

  // Enable continue button
  document.getElementById('char-continue-btn').disabled = false;
}

async function handleCharacterContinue() {
  if (selectedAvatarId === null) {
    return;
  }

  isAuthenticating = true;
  document.getElementById('char-continue-btn').disabled = true;

  const result = await saveAvatarChoice(selectedAvatarId);

  if (result.error) {
    document.getElementById('char-error').textContent = result.error;
    document.getElementById('char-error').style.display = 'block';
    isAuthenticating = false;
    document.getElementById('char-continue-btn').disabled = false;
    return;
  }

  // Success - go to lab
  goToLab();
}

// ═══════════════════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════════════════

function goToLab() {
  document.getElementById('auth-container').style.display = 'none';
  document.getElementById('character-select-container').style.display = 'none';
  document.getElementById('main-app').style.display = 'flex';
  updateAuthHeader();
}

function goToLogin() {
  logOut();
  document.getElementById('main-app').style.display = 'none';
  document.getElementById('character-select-container').style.display = 'none';
  document.getElementById('auth-container').style.display = 'flex';
  showLoginForm();
}

export async function checkAuthStatus() {
  const user = await getCurrentUser();
  
  if (!user) {
    // Not logged in - show auth page
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('character-select-container').style.display = 'none';
    document.getElementById('auth-container').style.display = 'flex';
    showLoginForm();
    return false;
  }

  // Logged in - show lab
  document.getElementById('auth-container').style.display = 'none';
  document.getElementById('character-select-container').style.display = 'none';
  document.getElementById('main-app').style.display = 'flex';
  updateAuthHeader();
  return true;
}

export async function updateAuthHeader() {
  const user = await getCurrentUser();
  const profile = await getUserProfile();

  if (!user) return;

  // Find or create user info element in header
  let userInfo = document.getElementById('user-info-header');
  if (!userInfo) {
    userInfo = document.createElement('div');
    userInfo.id = 'user-info-header';
    userInfo.className = 'user-info-header';
    document.querySelector('header')?.appendChild(userInfo);
  }

  const avatarId = profile?.avatar_id || 0;
  const avatar = AVATARS.find(a => a.id === avatarId) || AVATARS[0];

  userInfo.innerHTML = `
    <div class="user-avatar" style="background: ${avatar.bgColor}">
      ${avatar.emoji}
    </div>
    <span class="user-email">${user.email}</span>
    <button id="logout-btn" class="logout-btn">Sign Out</button>
  `;

  // Add logout handler
  document.getElementById('logout-btn').addEventListener('click', goToLogin);
}

// ═══════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════

export async function initAuthUI() {
  // Initialize Supabase
  const authReady = await initAuth();
  if (!authReady) {
    console.error('Failed to initialize auth');
    return;
  }

  // Wire up form handlers
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const resetForm = document.getElementById('reset-form');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (signupForm) signupForm.addEventListener('submit', handleSignup);
  if (resetForm) resetForm.addEventListener('submit', handleReset);

  // Wire up navigation buttons
  document.getElementById('show-signup-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    showSignupForm();
  });

  document.getElementById('show-login-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    showLoginForm();
  });

  document.getElementById('forgot-password-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    showResetForm();
  });

  document.getElementById('back-to-login-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    showLoginForm();
  });

  // Wire up character selection
  document.getElementById('char-continue-btn')?.addEventListener('click', handleCharacterContinue);

  // Check auth status and show appropriate page
  await checkAuthStatus();
}
