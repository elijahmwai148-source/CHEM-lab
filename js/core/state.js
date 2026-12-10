// js/core/state.js — Maabara
// Shared runtime API consumed by every lab.
// Defines: playSound(), stopSound(), getAudioCtx(), muted state.
// Labs call these by name — they are plain globals (no module system).

// ── Audio context (created lazily on first user gesture) ─────────────────
let _audioCtx    = null;
let _activeSound = null;

function getAudioCtx() {
  if (!_audioCtx)
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (_audioCtx.state === 'suspended') _audioCtx.resume();
  return _audioCtx;
}

// ── Mute state (persisted to localStorage) ───────────────────────────────
let muted = localStorage.getItem('maabara-muted') === 'true';

// Called once by index.html after the DOM is ready to sync the button icon.
function initMuteBtn() {
  const btn = document.getElementById('mute-btn');
  if (!btn) return;
  _syncMuteBtn(btn);
  btn.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem('maabara-muted', muted);
    _syncMuteBtn(btn);
    if (muted) stopSound();
  });
}

function _syncMuteBtn(btn) {
  btn.textContent = muted ? '🔇' : '🔊';
  btn.classList.toggle('muted', muted);
  btn.setAttribute('aria-label', muted ? 'Unmute sounds' : 'Mute sounds');
}

// ── Stop any looping sound ────────────────────────────────────────────────
function stopSound() {
  if (_activeSound) {
    try { _activeSound.stop(); } catch (_) {}
    _activeSound = null;
  }
}

// ── Sound generators ─────────────────────────────────────────────────────

function _playFizz(ctx) {
  const size = ctx.sampleRate * 2;
  const buf  = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;

  const src    = ctx.createBufferSource();
  src.buffer   = buf;
  src.loop     = true;

  const filt   = ctx.createBiquadFilter();
  filt.type    = 'bandpass';
  filt.frequency.value = 2200;
  filt.Q.value = 0.8;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.15);

  src.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
  src.start();
  return src; // stored so stopSound() can call .stop()
}

function _playPop(ctx) {
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type   = 'sine';
  osc.frequency.setValueAtTime(320, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.18);
  gain.gain.setValueAtTime(0.6, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + 0.25);
}

function _playBubble(ctx) {
  for (let i = 0; i < 4; i++) {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    const t    = ctx.currentTime + i * 0.12;
    osc.type   = 'sine';
    osc.frequency.setValueAtTime(300 + i * 40, t);
    osc.frequency.linearRampToValueAtTime(500 + i * 40, t + 0.08);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.12);
  }
}

// ── Public entry point ───────────────────────────────────────────────────
function playSound(type) {
  if (muted) return;
  const ctx = getAudioCtx();
  stopSound();
  if      (type === 'fizz')   _activeSound = _playFizz(ctx);
  else if (type === 'pop')    _playPop(ctx);
  else if (type === 'bubble') _playBubble(ctx);
  // 'none' or unknown → silence
}
