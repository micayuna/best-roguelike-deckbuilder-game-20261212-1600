// Enemy roster: 7 forest pests plus the final boss. Every enemy telegraphs
// its next move as an intent badge the player can plan around.
'use strict';
const ENEMY_LIBRARY = {
  brambleImp:  { name: 'Bramble Imp',   icon: 'I', color: '#65a30d', hp: 34, moves: [
    { kind: 'attack', label: 'Scratch', dmg: 7 }, { kind: 'attack', label: 'Scratch', dmg: 7 },
    { kind: 'debuff', label: 'Sap Spit', weak: 2 } ] },
  stumpBrute:  { name: 'Stump Brute',   icon: 'S', color: '#92400e', hp: 58, moves: [
    { kind: 'attack', label: 'Club Slam', dmg: 12 }, { kind: 'block', label: 'Bark Up', block: 10 },
    { kind: 'attack', label: 'Club Slam', dmg: 12 } ] },
  sporeWitch:  { name: 'Spore Witch',   icon: 'W', color: '#9333ea', hp: 42, moves: [
    { kind: 'debuff', label: 'Spore Hex', poison: 3 }, { kind: 'attack', label: 'Hex Bolt', dmg: 9 },
    { kind: 'buff', label: 'Dark Bloom', strength: 2 } ] },
  sawBeetle:   { name: 'Saw Beetle',    icon: 'B', color: '#dc2626', hp: 46, moves: [
    { kind: 'attack', label: 'Saw Bite', dmg: 6, hits: 2 }, { kind: 'attack', label: 'Saw Bite', dmg: 6, hits: 2 },
    { kind: 'buff', label: 'Sharpen', strength: 3 } ] },
  mossGolem:   { name: 'Moss Golem',    icon: 'G', color: '#059669', hp: 78, moves: [
    { kind: 'block', label: 'Moss Shell', block: 14 }, { kind: 'attack', label: 'Boulder Fist', dmg: 15 },
    { kind: 'attack', label: 'Boulder Fist', dmg: 15 } ] },
  emberFox:    { name: 'Ember Fox',     icon: 'F', color: '#ea580c', hp: 40, moves: [
    { kind: 'attack', label: 'Flame Nip', dmg: 8, burn: 1 }, { kind: 'attack', label: 'Flame Nip', dmg: 8, burn: 1 },
    { kind: 'debuff', label: 'Smoke Screen', weak: 2 } ] },
  thornQueen:  { name: 'Thorn Queen',   icon: 'Q', color: '#db2777', hp: 88, elite: true, moves: [
    { kind: 'attack', label: 'Thorn Lash', dmg: 11, hits: 2 }, { kind: 'debuff', label: 'Venom Kiss', poison: 4 },
    { kind: 'buff', label: 'Royal Bloom', strength: 3 }, { kind: 'attack', label: 'Thorn Lash', dmg: 11, hits: 2 } ] },
  ashLogger:   { name: 'Ash Logger',    icon: 'L', color: '#44403c', hp: 96, elite: true, moves: [
    { kind: 'attack', label: 'Axe Chop', dmg: 16 }, { kind: 'attack', label: 'Saw Spin', dmg: 7, hits: 3 },
    { kind: 'block', label: 'Iron Stance', block: 16 } ] },
  blightKing:  { name: 'THE BLIGHT KING', icon: 'K', color: '#111827', hp: 165, boss: true, moves: [
    { kind: 'attack', label: 'Rot Cleaver', dmg: 18 }, { kind: 'debuff', label: 'Blight Wave', poison: 4, weak: 2 },
    { kind: 'attack', label: 'Crown of Thorns', dmg: 9, hits: 3 }, { kind: 'buff', label: 'Feast on Roots', strength: 3, heal: 12 },
    { kind: 'attack', label: 'Rot Cleaver', dmg: 18 } ] },
};
const NORMAL_ENCOUNTERS = [
  ['brambleImp', 'emberFox'], ['stumpBrute'], ['sporeWitch', 'brambleImp'],
  ['sawBeetle', 'sawBeetle'], ['mossGolem'], ['emberFox', 'sporeWitch'],
  ['stumpBrute', 'brambleImp'], ['sawBeetle', 'emberFox'],
];
const ELITE_ENCOUNTERS = [['thornQueen'], ['ashLogger'], ['thornQueen', 'brambleImp']];

function spawnEnemy(enemyId, floorScale) {
  const def = ENEMY_LIBRARY[enemyId];
  const hp = Math.round(def.hp * (1 + Math.min(floorScale, 8) * 0.03));
  return {
    id: enemyId, name: def.name, icon: def.icon, color: def.color,
    hp, maxHp: hp, block: 0, poison: 0, burn: 0, weak: 0, vuln: 0, strength: 0,
    moves: def.moves, moveIndex: randomInt(0, def.moves.length - 1),
    boss: Boolean(def.boss), elite: Boolean(def.elite),
  };
}
function enemyIntent(enemy) { return enemy.moves[enemy.moveIndex % enemy.moves.length]; }
function intentBadgeText(enemy) {
  const move = enemyIntent(enemy);
  if (move.kind === 'attack') {
    const per = Math.max(0, move.dmg + enemy.strength - (enemy.weak > 0 ? 2 : 0));
    return 'Intent: ' + move.label + ' ' + per + (move.hits ? ' x' + move.hits : '') + ' dmg';
  }
  if (move.kind === 'block') return 'Intent: ' + move.label + ' +' + move.block + ' Block';
  if (move.kind === 'buff') return 'Intent: ' + move.label + ' +' + move.strength + ' Strength';
  return 'Intent: ' + move.label + (move.poison ? ' ' + move.poison + ' Poison' : '') + (move.weak ? ' Weak ' + move.weak : '');
}
