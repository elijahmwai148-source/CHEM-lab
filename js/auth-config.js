// js/auth-config.js — Supabase authentication configuration
// Get these values from Supabase dashboard: Settings → API
// IMPORTANT: Only the anon_key (public) goes here. Never expose the service_role_key!

export const SUPABASE_CONFIG = {
  // Replace these with your actual Supabase project values
  // Get them from: https://app.supabase.com/project/[YOUR_PROJECT]/settings/api
  
  url: 'https://YOUR_PROJECT_ID.supabase.co',
  anonKey: 'YOUR_ANON_PUBLIC_KEY',
  
  // These are configured in Supabase dashboard, no changes needed here
  auth: {
    // Session expires after 1 hour (JWT expiry)
    // Refresh token lasts 7 days
    // "Remember me" uses refresh token for persistent login
    redirectTo: window.location.origin,
  },
};

// Validate configuration on load
if (!SUPABASE_CONFIG.url.includes('supabase.co')) {
  console.error('⚠️  SUPABASE_CONFIG not configured! Please update js/auth-config.js with your Supabase project details.');
  console.error('Get values from: https://app.supabase.com/project/YOUR_PROJECT/settings/api');
}

// Avatar configuration (must match backend)
export const AVATARS = [
  {
    id: 0,
    name: 'boy',
    label: 'Boy',
    bgColor: '#1E88E5', // Blue
    emoji: '👦',
  },
  {
    id: 1,
    name: 'girl',
    label: 'Girl',
    bgColor: '#E91E63', // Pink
    emoji: '👧',
  },
  {
    id: 2,
    name: 'neutral-green',
    label: 'Green Character',
    bgColor: '#43A047', // Green
    emoji: '🧑',
  },
  {
    id: 3,
    name: 'neutral-yellow',
    label: 'Yellow Character',
    bgColor: '#FDD835', // Yellow
    emoji: '🧑',
  },
  {
    id: 4,
    name: 'neutral-purple',
    label: 'Purple Character',
    bgColor: '#8E24AA', // Purple
    emoji: '🧑',
  },
];

export function getAvatarById(id) {
  return AVATARS.find(a => a.id === id) || AVATARS[0];
}

export function getAvatarByName(name) {
  return AVATARS.find(a => a.name === name) || AVATARS[0];
}
