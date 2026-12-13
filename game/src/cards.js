// The card library: 48 unique cards with rarity frames (common / rare /
// epic), illustrated art, synergy effects and upgraded (+) versions.
// v3 adds combo fuel, dodge, cleanse and weather-era finishers.
// Types drive colour: attack orange, skill blue, power purple, heal green.
'use strict';
const CARD_LIBRARY = {
  thornSlash:   { name: 'Thorn Slash',    type: 'attack', rarity: 'common', cost: 1, text: 'Deal 7 damage.', dmg: 7 },
  heavyBranch:  { name: 'Heavy Branch',   type: 'attack', rarity: 'common', cost: 2, text: 'Deal 14 damage.', dmg: 14 },
  twinAcorns:   { name: 'Twin Acorns',    type: 'attack', rarity: 'common', cost: 1, text: 'Deal 4 damage twice.', dmg: 4, hits: 2 },
  venomDart:    { name: 'Venom Dart',     type: 'attack', rarity: 'common', cost: 1, text: 'Deal 4 damage. Apply 3 Poison.', dmg: 4, poison: 3 },
  emberToss:    { name: 'Ember Toss',     type: 'attack', rarity: 'common', cost: 1, text: 'Deal 5 damage. Apply 2 Burn.', dmg: 5, burn: 2 },
  rootSnare:    { name: 'Root Snare',     type: 'attack', rarity: 'common', cost: 1, text: 'Deal 5 damage. Enemy Weak 2.', dmg: 5, weak: 2 },
  skyfallStone: { name: 'Skyfall Stone',  type: 'attack', rarity: 'rare',   cost: 3, text: 'Deal 24 damage.', dmg: 24 },
  waspSwarm:    { name: 'Wasp Swarm',     type: 'attack', rarity: 'rare',   cost: 2, text: 'Deal 3 damage 4 times.', dmg: 3, hits: 4 },
  barkShield:   { name: 'Bark Shield',    type: 'skill',  rarity: 'common', cost: 1, text: 'Gain 8 Block.', block: 8 },
  stoneWall:    { name: 'Stone Wall',     type: 'skill',  rarity: 'common', cost: 2, text: 'Gain 16 Block.', block: 16 },
  quickSap:     { name: 'Quick Sap',      type: 'skill',  rarity: 'common', cost: 0, text: 'Draw 2 cards.', draw: 2 },
  sunburst:     { name: 'Sunburst',       type: 'skill',  rarity: 'rare',   cost: 0, text: 'Gain 2 Energy. Exhaust.', energy: 2, exhaust: true },
  leafVeil:     { name: 'Leaf Veil',      type: 'skill',  rarity: 'common', cost: 1, text: 'Gain 6 Block. Draw 1 card.', block: 6, draw: 1 },
  sporeCloud:   { name: 'Spore Cloud',    type: 'skill',  rarity: 'rare',   cost: 1, text: 'ALL enemies: 4 Poison.', poisonAll: 4 },
  wildfire:     { name: 'Wildfire',       type: 'skill',  rarity: 'rare',   cost: 2, text: 'ALL enemies: 8 damage, 2 Burn.', dmgAll: 8, burnAll: 2 },
  thornArmor:   { name: 'Thorn Armor',    type: 'power',  rarity: 'rare',   cost: 1, text: 'Power: attackers take 3 damage.', thorns: 3 },
  deepRoots:    { name: 'Deep Roots',     type: 'power',  rarity: 'epic',   cost: 1, text: 'Power: +1 Energy every turn.', energyPerTurn: 1 },
  mightyOak:    { name: 'Mighty Oak',     type: 'power',  rarity: 'rare',   cost: 2, text: 'Power: gain 3 Strength.', strength: 3 },
  riverSong:    { name: 'River Song',     type: 'heal',   rarity: 'common', cost: 1, text: 'Heal 9 HP.', heal: 9 },
  goldenApple:  { name: 'Golden Apple',   type: 'heal',   rarity: 'common', cost: 0, text: 'Heal 5 HP. Draw 1 card.', heal: 5, draw: 1 },
  secondWind:   { name: 'Second Wind',    type: 'heal',   rarity: 'rare',   cost: 2, text: 'Heal 16 HP. Gain 8 Block.', heal: 16, block: 8 },
  moonPetal:    { name: 'Moon Petal',     type: 'skill',  rarity: 'common', cost: 1, text: 'Enemy Vulnerable 2. Draw 1.', vuln: 2, draw: 1 },
  sapTrap:      { name: 'Sap Trap',       type: 'skill',  rarity: 'common', cost: 1, text: 'Enemy Weak 3 and 3 Poison.', weak: 3, poison: 3 },
  acornBarrage: { name: 'Acorn Barrage',  type: 'attack', rarity: 'rare',   cost: 2, text: 'Deal 6 damage to ALL enemies.', dmgAll: 6 },
  venomFang:    { name: 'Venom Fang',     type: 'attack', rarity: 'rare',   cost: 1, text: 'Deal 6 damage. +8 if enemy Poisoned.', dmg: 6, bonusPoisoned: 8 },
  infernoBloom: { name: 'Inferno Bloom',  type: 'attack', rarity: 'rare',   cost: 2, text: 'Deal 10 damage. +10 if enemy Burning.', dmg: 10, bonusBurning: 10 },
  thornVolley:  { name: 'Thorn Volley',   type: 'attack', rarity: 'rare',   cost: 2, text: 'Deal 3 damage to ALL, 3 times.', dmgAll: 3, hitsAll: 3 },
  rootWall:     { name: 'Root Wall',      type: 'skill',  rarity: 'rare',   cost: 2, text: 'Gain 12 Block. Block is Retained next turn.', block: 12, retain: 1 },
  dewCycle:     { name: 'Dew Cycle',      type: 'skill',  rarity: 'common', cost: 0, text: 'Draw 1. Gain 1 Energy. Exhaust.', draw: 1, energy: 1, exhaust: true },
  petalDance:   { name: 'Petal Dance',    type: 'skill',  rarity: 'common', cost: 1, text: 'Draw 3 cards. Gain 4 Block.', draw: 3, block: 4 },
  ironBark:     { name: 'Iron Bark',      type: 'power',  rarity: 'rare',   cost: 1, text: 'Power: +2 Thorns, Regen 2 each turn.', thorns: 2, regen: 2 },
  starfall:     { name: 'Starfall',       type: 'attack', rarity: 'epic',   cost: 3, text: 'Deal 13 damage to ALL. Vulnerable 1 to ALL.', dmgAll: 13, vulnAll: 1 },
  bloodSap:     { name: 'Blood Sap',      type: 'attack', rarity: 'rare',   cost: 1, text: 'Deal 8 damage. Heal 4 HP.', dmg: 8, heal: 4 },
  sporeBurst:   { name: 'Spore Burst',    type: 'attack', rarity: 'epic',   cost: 2, text: 'Deal 5 + 3 per Poison on enemy.', dmg: 5, perPoison: 3 },
  phoenixPetal: { name: 'Phoenix Petal',  type: 'heal',   rarity: 'epic',   cost: 2, text: 'Heal 20 HP. Gain 10 Block. Exhaust.', heal: 20, block: 10, exhaust: true },
  vineLash:     { name: 'Vine Lash',      type: 'attack', rarity: 'common', cost: 1, text: 'Deal 6 damage. Enemy Vulnerable 2.', dmg: 6, vuln: 2 },
  frostMoss:    { name: 'Frost Moss',     type: 'skill',  rarity: 'rare',   cost: 1, text: 'ALL enemies Weak 2. Gain 7 Block.', weakAll: 2, block: 7 },
  goldenHarvest:{ name: 'Golden Harvest', type: 'skill',  rarity: 'rare',   cost: 1, text: 'Gain 35 Gold. Draw 1. Exhaust.', gold: 35, draw: 1, exhaust: true },
  crescentSlash:{ name: 'Crescent Slash', type: 'attack', rarity: 'common', cost: 1, text: 'Deal 6 damage. Draw 1 card.', dmg: 6, draw: 1 },
  stormAcorns: { name: 'Storm Acorns',   type: 'attack', rarity: 'rare',   cost: 2, text: 'Deal 5 damage 3 times.', dmg: 5, hits: 3 },
  thornNova:   { name: 'Thorn Nova',     type: 'attack', rarity: 'rare',   cost: 2, text: 'ALL enemies: 7 damage, 2 Poison.', dmgAll: 7, poisonAll: 2 },
  moonShield:  { name: 'Moon Shield',    type: 'skill',  rarity: 'rare',   cost: 1, text: 'Gain 10 Block and 1 Dodge.', block: 10, dodge: 1 },
  cleansingRain:{ name: 'Cleansing Rain',type: 'heal',   rarity: 'rare',   cost: 1, text: 'Heal 7 HP. Cleanse Poison/Burn/Weak. Draw 1.', heal: 7, cleanse: 1, draw: 1 },
  comboBloom:  { name: 'Combo Bloom',    type: 'skill',  rarity: 'common', cost: 0, text: 'Gain 2 Combo. Draw 2. Exhaust.', comboGain: 2, draw: 2, exhaust: true },
  dragonflyDance:{ name: 'Dragonfly Dance', type: 'skill', rarity: 'common', cost: 1, text: 'Gain 5 Block. Draw 2 cards.', block: 5, draw: 2 },
  ancientHeart:{ name: 'Ancient Heart',  type: 'power',  rarity: 'epic',   cost: 2, text: 'Power: Regen 3, Thorns +2.', regen: 3, thorns: 2 },
  sunbladeVine:{ name: 'Sunblade Vine',  type: 'attack', rarity: 'common', cost: 1, text: 'Deal 9 damage. Enemy Vulnerable 1.', dmg: 9, vuln: 1 },
  worldTreeWrath:{ name: 'World-Tree Wrath', type: 'attack', rarity: 'epic', cost: 3, text: 'Deal 16 damage to ALL. Heal 8 HP.', dmgAll: 16, heal: 8 },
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
  if (key === 'dmg' || key === 'dmgAll' || key === 'bonusPoisoned' || key === 'bonusBurning') return base + 3;
  if (key === 'block' || key === 'heal') return base + 4;
  if (key === 'poison' || key === 'poisonAll' || key === 'burn' || key === 'burnAll' || key === 'perPoison') return base + 2;
  if (key === 'gold') return base + 15;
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
  const rarityBonus = d.rarity === 'epic' ? 70 : d.rarity === 'rare' ? 35 : 0;
  return 45 + d.cost * 35 + (d.type === 'power' ? 40 : 0) + rarityBonus + randomInt(0, 20);
}
