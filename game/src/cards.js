// The card library: 24 unique cards. Types drive colour: attack orange,
// skill blue, power purple, heal green. Effects are resolved in combat.js.
'use strict';
const CARD_LIBRARY = {
  thornSlash:   { name: 'Thorn Slash',    type: 'attack', cost: 1, icon: 'T',  text: 'Deal 7 damage.', dmg: 7 },
  heavyBranch:  { name: 'Heavy Branch',   type: 'attack', cost: 2, icon: 'B',  text: 'Deal 14 damage.', dmg: 14 },
  twinAcorns:   { name: 'Twin Acorns',    type: 'attack', cost: 1, icon: 'A',  text: 'Deal 4 damage twice.', dmg: 4, hits: 2 },
  venomDart:    { name: 'Venom Dart',     type: 'attack', cost: 1, icon: 'V',  text: 'Deal 4 damage. Apply 3 Poison.', dmg: 4, poison: 3 },
  emberToss:    { name: 'Ember Toss',     type: 'attack', cost: 1, icon: 'E',  text: 'Deal 5 damage. Apply 2 Burn.', dmg: 5, burn: 2 },
  rootSnare:    { name: 'Root Snare',     type: 'attack', cost: 1, icon: 'R',  text: 'Deal 5 damage. Enemy Weak 2.', dmg: 5, weak: 2 },
  skyfallStone: { name: 'Skyfall Stone',  type: 'attack', cost: 3, icon: 'S',  text: 'Deal 24 damage.', dmg: 24 },
  waspSwarm:    { name: 'Wasp Swarm',     type: 'attack', cost: 2, icon: 'W',  text: 'Deal 3 damage 4 times.', dmg: 3, hits: 4 },
  barkShield:   { name: 'Bark Shield',    type: 'skill',  cost: 1, icon: 'K',  text: 'Gain 8 Block.', block: 8 },
  stoneWall:    { name: 'Stone Wall',     type: 'skill',  cost: 2, icon: 'M',  text: 'Gain 16 Block.', block: 16 },
  quickSap:     { name: 'Quick Sap',      type: 'skill',  cost: 0, icon: 'Q',  text: 'Draw 2 cards.', draw: 2 },
  sunburst:     { name: 'Sunburst',       type: 'skill',  cost: 0, icon: 'U',  text: 'Gain 2 Energy.', energy: 2 },
  leafVeil:     { name: 'Leaf Veil',      type: 'skill',  cost: 1, icon: 'L',  text: 'Gain 6 Block. Draw 1 card.', block: 6, draw: 1 },
  sporeCloud:   { name: 'Spore Cloud',    type: 'skill',  cost: 1, icon: 'C',  text: 'ALL enemies: 4 Poison.', poisonAll: 4 },
  wildfire:     { name: 'Wildfire',       type: 'skill',  cost: 2, icon: 'F',  text: 'ALL enemies: 8 damage, 2 Burn.', dmgAll: 8, burnAll: 2 },
  thornArmor:   { name: 'Thorn Armor',    type: 'power',  cost: 1, icon: 'H',  text: 'Power: attackers take 3 damage.', thorns: 3 },
  deepRoots:    { name: 'Deep Roots',     type: 'power',  cost: 1, icon: 'D',  text: 'Power: +1 Energy every turn.', energyPerTurn: 1 },
  mightyOak:    { name: 'Mighty Oak',     type: 'power',  cost: 2, icon: 'O',  text: 'Power: gain 3 Strength.', strength: 3 },
  riverSong:    { name: 'River Song',     type: 'heal',   cost: 1, icon: 'N',  text: 'Heal 9 HP.', heal: 9 },
  goldenApple:  { name: 'Golden Apple',   type: 'heal',   cost: 0, icon: 'G',  text: 'Heal 5 HP. Draw 1 card.', heal: 5, draw: 1 },
  secondWind:   { name: 'Second Wind',    type: 'heal',   cost: 2, icon: '2',  text: 'Heal 16 HP. Gain 8 Block.', heal: 16, block: 8 },
  moonPetal:    { name: 'Moon Petal',     type: 'skill',  cost: 1, icon: 'P',  text: 'Enemy Vulnerable 2. Draw 1.', vuln: 2, draw: 1 },
  sapTrap:      { name: 'Sap Trap',       type: 'skill',  cost: 1, icon: 'X',  text: 'Enemy Weak 3 and 3 Poison.', weak: 3, poison: 3 },
  acornBarrage: { name: 'Acorn Barrage',  type: 'attack', cost: 2, icon: 'Z',  text: 'Deal 6 damage to ALL enemies.', dmgAll: 6 },
};
const REWARD_POOL = Object.keys(CARD_LIBRARY).filter(id => !['thornSlash', 'barkShield'].includes(id));
const STARTER_DECK = ['thornSlash', 'thornSlash', 'thornSlash', 'thornSlash', 'barkShield', 'barkShield', 'barkShield', 'barkShield', 'venomDart', 'leafVeil'];

function makeCardInstance(cardId) { return { id: cardId, upgraded: false, uid: Math.random().toString(36).slice(2, 9) }; }
function cardDef(card) { return CARD_LIBRARY[card.id]; }
function cardDisplayName(card) { return cardDef(card).name + (card.upgraded ? '+' : ''); }
// Upgraded cards hit/block/heal harder and cost the same.
function cardNumber(card, key) {
  const base = cardDef(card)[key] || 0;
  if (!card.upgraded || !base) return base;
  if (key === 'dmg' || key === 'dmgAll') return base + 3;
  if (key === 'block' || key === 'heal') return base + 4;
  if (key === 'poison' || key === 'poisonAll' || key === 'burn' || key === 'burnAll') return base + 2;
  return base;
}
function cardRulesText(card) {
  if (!card.upgraded) return cardDef(card).text;
  return cardDef(card).text.replace(/\d+/g, n => String(Number(n) + (Number(n) >= 6 ? 4 : 2)));
}
function cardNeedsTarget(card) {
  const d = cardDef(card);
  return Boolean(d.dmg || d.poison || d.burn || d.weak || d.vuln) && !d.dmgAll && !d.poisonAll;
}
function cardPrice(cardId) {
  const d = CARD_LIBRARY[cardId];
  return 45 + d.cost * 35 + (d.type === 'power' ? 40 : 0) + randomInt(0, 20);
}
