// Game state, HUD, keyboard controls and boot. The game loads straight
// into a full, dense opening battle — no empty menu first.
'use strict';
const stage = document.getElementById('stage');
const game = { run: null, shopStock: null, paused: false };

function newRunState() {
  return {
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map(id => makeCardInstance(id)),
    relics: ['acornCharm'], potions: ['healPotion', 'bombPotion'],
    map: generateRoomMap(), currentNode: null,
    roomsCleared: 0, kills: 0,
  };
}
function startNewRun() {
  seedRandom((Date.now() % 2147483647) || 12345);
  game.run = newRunState();
  game.shopStock = null;
  combat = null;
  showRoomMap();
}
function updateHud() {
  const run = game.run;
  if (!run) return;
  document.getElementById('hud-hp').textContent = 'HP ' + Math.max(0, run.hp) + '/' + run.maxHp;
  document.getElementById('hud-gold').textContent = 'Gold ' + run.gold;
  document.getElementById('hud-floor').textContent = 'Room ' + Math.max(1, run.roomsCleared) + '/24';
  document.getElementById('hud-deck').textContent = 'Deck ' + run.deck.length + ' cards';
  document.getElementById('hud-potions').innerHTML = run.potions.map(id =>
    '<div class="hud-potion" title="' + POTION_LIBRARY[id].name + ': ' + POTION_LIBRARY[id].desc + '">' + potionSvg(id) + '</div>').join('') +
    Array.from({ length: POTION_SLOTS - run.potions.length }, () => '<div class="hud-potion empty"></div>').join('');
  document.getElementById('hud-relics').innerHTML = run.relics.map(id => {
    const relic = RELIC_LIBRARY[id];
    return '<div class="relic-chip" style="background:' + relic.color + '" title="' +
      relic.name + ': ' + relic.desc + '">' + relicSvg(id) + '</div>';
  }).join('');
}
function openOverlay(html) {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = '<div class="overlay-box">' + html + '</div>';
  overlay.classList.remove('hidden');
}
function closeOverlay() {
  document.getElementById('overlay').classList.add('hidden');
  game.paused = false;
}
function showPauseMenu() {
  game.paused = true;
  openOverlay('<h2>Paused</h2><p>Verdant Warden — 38 Cards, 24 Rooms, 18 Foes, 1 Boss.<br>' +
    'Click cards to play them, click a foe to target it, click a potion to drink it.<br>' +
    'Keys: 1-9 play a card, E end turn, M map, D deck, Esc pause.</p>' +
    '<button class="big-btn" id="resume-btn">Resume</button>' +
    '<button class="big-btn" id="pause-restart-btn">Abandon Run</button>');
  document.getElementById('resume-btn').addEventListener('click', closeOverlay);
  document.getElementById('pause-restart-btn').addEventListener('click', () => { closeOverlay(); showTitleScreen(); });
}
document.getElementById('btn-map').addEventListener('click', () => { if (game.run && !combat) showRoomMap(); });
document.getElementById('btn-deckview').addEventListener('click', () => { if (game.run) showDeckViewer(); });
document.getElementById('btn-mute').addEventListener('click', event => {
  event.target.textContent = toggleMute() ? 'Sound Off' : 'Sound On';
});
document.getElementById('btn-pause').addEventListener('click', showPauseMenu);
document.getElementById('btn-restart').addEventListener('click', () => { combat = null; showTitleScreen(); });
document.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (key === 'escape') { game.paused ? closeOverlay() : showPauseMenu(); return; }
  if (game.paused || !game.run) return;
  if (key === 'd') showDeckViewer();
  if (key === 'm' && !combat) showRoomMap();
  if (!combat || combat.busy) return;
  if (key === 'e') endPlayerTurn();
  const num = parseInt(key, 10);
  if (num >= 1 && num <= combat.hand.length) {
    ensureAudio();
    const foes = livingEnemies();
    playCard(num - 1, foes.length === 1 ? foes[0] : null);
  }
});
// Boot straight into the opening battle: hero, 3 foes, full hand, potions.
seedRandom(20261213);
game.run = newRunState();
game.run.currentNode = game.run.map[0][1];
game.run.currentNode.done = true;
game.run.roomsCleared = 1;
startCombat(game.run, ['shadowWolf', 'giantShroom', 'emberFox'], 'battle');
