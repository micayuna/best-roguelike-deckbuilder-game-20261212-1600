// Seeded randomness so every run differs but stays reproducible per seed.
'use strict';
let rngState = 1;
function seedRandom(seed) { rngState = (seed >>> 0) || 1; }
function nextRandom() {
  rngState ^= rngState << 13; rngState ^= rngState >>> 17; rngState ^= rngState << 5;
  return ((rngState >>> 0) % 100000) / 100000;
}
function randomInt(min, max) { return min + Math.floor(nextRandom() * (max - min + 1)); }
function randomPick(list) { return list[Math.floor(nextRandom() * list.length)]; }
function shuffleDeck(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom() * (i + 1));
    const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
  }
  return deck;
}
function sampleUnique(list, count) {
  const pool = list.slice(); const out = [];
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(nextRandom() * pool.length), 1)[0]);
  return out;
}
