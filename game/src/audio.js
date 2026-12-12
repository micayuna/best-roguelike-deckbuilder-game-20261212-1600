// Procedural WebAudio: card snaps, hits, coins and a gentle forest loop.
// No audio files, everything is synthesised in the browser.
'use strict';
let audioCtx = null, muted = false, musicTimer = null;
function ensureAudio() {
  if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; } }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playTone(freq, dur, type, gain, slideTo) {
  if (muted || !ensureAudio()) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator(), amp = audioCtx.createGain();
  osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain || 0.12, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function sfxCardPlay() { playTone(660, 0.12, 'triangle', 0.14, 990); }
function sfxHit() { playTone(180, 0.16, 'sawtooth', 0.16, 70); }
function sfxBlock() { playTone(320, 0.14, 'square', 0.08, 240); }
function sfxHeal() { playTone(523, 0.25, 'sine', 0.12, 784); }
function sfxCoin() { playTone(1180, 0.1, 'square', 0.07); setTimeout(() => playTone(1560, 0.14, 'square', 0.07), 70); }
function sfxVictory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'triangle', 0.14), i * 130)); }
function sfxDefeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => playTone(f, 0.35, 'triangle', 0.14), i * 170)); }
function startForestMusic() {
  if (musicTimer) return;
  const notes = [392, 440, 523, 587, 523, 440, 349, 440];
  let step = 0;
  musicTimer = setInterval(() => { if (!muted) playTone(notes[step++ % notes.length], 0.55, 'sine', 0.035); }, 620);
}
function toggleMute() { muted = !muted; return muted; }
