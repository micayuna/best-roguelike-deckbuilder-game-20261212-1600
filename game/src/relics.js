// Relics: permanent passives won from elites, treasure rooms and the shop.
'use strict';
const RELIC_LIBRARY = {
  acornCharm:  { name: 'Acorn Charm',   icon: 'A', color: '#b45309', desc: 'Start each fight with 8 Block.', startBlock: 8 },
  sunSeed:     { name: 'Sun Seed',      icon: 'S', color: '#ea580c', desc: '+1 Energy on turn 1 of each fight.', firstTurnEnergy: 1 },
  wolfFang:    { name: 'Wolf Fang',     icon: 'W', color: '#475569', desc: 'Your attacks deal +2 damage.', attackBonus: 2 },
  honeycomb:   { name: 'Honeycomb',     icon: 'H', color: '#ca8a04', desc: 'Heal 6 HP after every fight.', healAfterFight: 6 },
  luckyClover: { name: 'Lucky Clover',  icon: 'C', color: '#16a34a', desc: 'Gain 25% more gold.', goldBonus: 0.25 },
  thornCrown:  { name: 'Thorn Crown',   icon: 'T', color: '#db2777', desc: 'Attackers take 4 damage.', thorns: 4 },
  riverStone:  { name: 'River Stone',   icon: 'R', color: '#0284c7', desc: 'Draw +1 card on turn 1.', firstTurnDraw: 1 },
  emberHeart:  { name: 'Ember Heart',   icon: 'E', color: '#dc2626', desc: 'Max HP +15 and heal 15 now.', maxHp: 15 },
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
