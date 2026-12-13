// Relics: 16 permanent passives won from elites, treasure, events and the
// shop. Potions: 6 one-use brews carried in 3 slots, clicked in combat.
'use strict';
const RELIC_LIBRARY = {
  acornCharm:  { name: 'Acorn Charm',   color: '#b45309', desc: 'Start each fight with 8 Block.', startBlock: 8 },
  sunSeed:     { name: 'Sun Seed',      color: '#ea580c', desc: '+1 Energy on turn 1 of each fight.', firstTurnEnergy: 1 },
  wolfFang:    { name: 'Wolf Fang',     color: '#475569', desc: 'Your attacks deal +2 damage.', attackBonus: 2 },
  honeycomb:   { name: 'Honeycomb',     color: '#ca8a04', desc: 'Heal 6 HP after every fight.', healAfterFight: 6 },
  luckyClover: { name: 'Lucky Clover',  color: '#16a34a', desc: 'Gain 25% more gold.', goldBonus: 0.25 },
  thornCrown:  { name: 'Thorn Crown',   color: '#db2777', desc: 'Attackers take 4 damage.', thorns: 4 },
  riverStone:  { name: 'River Stone',   color: '#0284c7', desc: 'Draw +1 card on turn 1.', firstTurnDraw: 1 },
  emberHeart:  { name: 'Ember Heart',   color: '#dc2626', desc: 'Max HP +15 and heal 15 now.', maxHp: 15 },
  moonCharm:   { name: 'Moon Charm',    color: '#64748b', desc: 'Start each fight with +1 Strength.', startStrength: 1 },
  venomVial:   { name: 'Venom Vial',    color: '#65a30d', desc: 'Your attacks apply 1 Poison.', poisonOnAttack: 1 },
  fireflyJar:  { name: 'Firefly Jar',   color: '#eab308', desc: '+1 Energy every 3rd turn.', energyEvery3: 1 },
  elderBark:   { name: 'Elder Bark',    color: '#92400e', desc: 'Regen 2 HP at the start of your turn.', regen: 2 },
  dewPrism:    { name: 'Dew Prism',     color: '#06b6d4', desc: 'Draw +1 card on turn 1 of each fight.', firstTurnDraw: 1 },
  stormFeather:{ name: 'Storm Feather', color: '#7c3aed', desc: 'Combo Burst deals +5 damage.', comboBurst: 5 },
  moonstoneHeart:{ name: 'Moonstone Heart', color: '#db2777', desc: 'Max HP +10 and heal 10 now.', maxHp: 10 },
  thornBoots:  { name: 'Thorn Boots',   color: '#65a30d', desc: 'Start each fight with 1 Dodge charge.', startDodge: 1 },
};
function unownedRelicIds(run) { return Object.keys(RELIC_LIBRARY).filter(id => !run.relics.includes(id)); }
function relicTotal(run, key) {
  return run.relics.reduce((sum, id) => sum + (RELIC_LIBRARY[id][key] || 0), 0);
}
function grantRelic(run, relicId) {
  run.relics.push(relicId);
  if (RELIC_LIBRARY[relicId].maxHp) {
    run.maxHp += RELIC_LIBRARY[relicId].maxHp;
    run.hp = Math.min(run.maxHp, run.hp + RELIC_LIBRARY[relicId].maxHp);
  }
}

const POTION_LIBRARY = {
  healPotion:    { name: 'Berry Brew',    color: '#e11d48', desc: 'Heal 18 HP.', price: 55 },
  energyPotion:  { name: 'Sunshine Sip',  color: '#f59e0b', desc: '+2 Energy and draw 2.', price: 60 },
  bombPotion:    { name: 'Spore Bomb',    color: '#7c3aed', desc: 'Deal 14 damage to ALL enemies.', price: 65 },
  strengthPotion:{ name: 'Oak Draught',   color: '#16a34a', desc: 'Gain 2 Strength this fight.', price: 60 },
  dodgePotion:   { name: 'Dragonfly Dew', color: '#0891b2', desc: 'Gain 1 Dodge and 10 Block.', price: 60 },
  cleansePotion: { name: 'Moonwater',     color: '#38bdf8', desc: 'Cleanse Poison/Burn/Weak. Heal 10 HP.', price: 55 },
};
const POTION_SLOTS = 3;
function grantPotion(run, potionId) {
  if (run.potions.length >= POTION_SLOTS) return false;
  run.potions.push(potionId);
  return true;
}
function randomPotionId() { return randomPick(Object.keys(POTION_LIBRARY)); }
