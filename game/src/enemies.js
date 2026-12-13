// Enemy roster: 22 forest foes (4 of them elites) plus the Blight King
// boss. Every foe is drawn from code in art.js and telegraphs its next
// move as an intent badge the player can plan around.
'use strict';
const ENEMY_LIBRARY = {
  brambleImp:  { name: 'Bramble Imp',   color: '#65a30d', hp: 34, moves: [
    { kind: 'attack', label: 'Scratch', dmg: 7 }, { kind: 'attack', label: 'Scratch', dmg: 7 },
    { kind: 'debuff', label: 'Sap Spit', weak: 2 } ] },
  stumpBrute:  { name: 'Stump Brute',   color: '#92400e', hp: 58, moves: [
    { kind: 'attack', label: 'Club Slam', dmg: 12 }, { kind: 'block', label: 'Bark Up', block: 10 },
    { kind: 'attack', label: 'Club Slam', dmg: 12 } ] },
  sporeWitch:  { name: 'Spore Witch',   color: '#9333ea', hp: 42, moves: [
    { kind: 'debuff', label: 'Spore Hex', poison: 3 }, { kind: 'attack', label: 'Hex Bolt', dmg: 9 },
    { kind: 'buff', label: 'Dark Bloom', strength: 2 } ] },
  sawBeetle:   { name: 'Saw Beetle',    color: '#dc2626', hp: 46, moves: [
    { kind: 'attack', label: 'Saw Bite', dmg: 6, hits: 2 }, { kind: 'attack', label: 'Saw Bite', dmg: 6, hits: 2 },
    { kind: 'buff', label: 'Sharpen', strength: 3 } ] },
  mossGolem:   { name: 'Moss Golem',    color: '#059669', hp: 78, moves: [
    { kind: 'block', label: 'Moss Shell', block: 14 }, { kind: 'attack', label: 'Boulder Fist', dmg: 15 },
    { kind: 'attack', label: 'Boulder Fist', dmg: 15 } ] },
  emberFox:    { name: 'Ember Fox',     color: '#ea580c', hp: 40, moves: [
    { kind: 'attack', label: 'Flame Nip', dmg: 8, burn: 1 }, { kind: 'attack', label: 'Flame Nip', dmg: 8, burn: 1 },
    { kind: 'debuff', label: 'Smoke Screen', weak: 2 } ] },
  shadowWolf:  { name: 'Shadow Wolf',   color: '#334155', hp: 48, moves: [
    { kind: 'attack', label: 'Shadow Bite', dmg: 10 }, { kind: 'attack', label: 'Twin Fangs', dmg: 5, hits: 2 },
    { kind: 'buff', label: 'Moon Howl', strength: 2 } ] },
  giantShroom: { name: 'Giant Shroom',  color: '#7c3aed', hp: 62, moves: [
    { kind: 'debuff', label: 'Spore Puff', poison: 4 }, { kind: 'attack', label: 'Cap Slam', dmg: 11 },
    { kind: 'block', label: 'Spongy Cap', block: 12 } ] },
  webSpider:   { name: 'Web Spider',    color: '#db2777', hp: 44, moves: [
    { kind: 'attack', label: 'Venom Bite', dmg: 7, poison: 2 }, { kind: 'debuff', label: 'Web Wrap', weak: 2 },
    { kind: 'attack', label: 'Venom Bite', dmg: 7, poison: 2 } ] },
  nightOwl:    { name: 'Night Owl',     color: '#9a3412', hp: 38, moves: [
    { kind: 'attack', label: 'Talon Dive', dmg: 9 }, { kind: 'debuff', label: 'Hypno Stare', weak: 2 },
    { kind: 'attack', label: 'Talon Dive', dmg: 9 } ] },
  venomSnake:  { name: 'Venom Snake',   color: '#16a34a', hp: 36, moves: [
    { kind: 'attack', label: 'Fang Strike', dmg: 6, poison: 3 }, { kind: 'attack', label: 'Coil Crush', dmg: 11 },
    { kind: 'debuff', label: 'Venom Spit', poison: 4 } ] },
  darkFairy:   { name: 'Dark Fairy',    color: '#a21caf', hp: 40, moves: [
    { kind: 'attack', label: 'Hex Spark', dmg: 8 }, { kind: 'buff', label: 'Pixie Dust', strength: 3 },
    { kind: 'debuff', label: 'Gloom Curse', weak: 2, poison: 2 } ] },
  caveBat:     { name: 'Cave Bat',      color: '#4338ca', hp: 32, moves: [
    { kind: 'attack', label: 'Swoop', dmg: 6 }, { kind: 'attack', label: 'Screech Bite', dmg: 4, hits: 2 },
    { kind: 'attack', label: 'Swoop', dmg: 6 } ] },
  poisonSnail: { name: 'Poison Snail',  color: '#a855f7', hp: 66, moves: [
    { kind: 'block', label: 'Shell Guard', block: 16 }, { kind: 'debuff', label: 'Toxic Slime', poison: 4 },
    { kind: 'attack', label: 'Shell Ram', dmg: 10 } ] },
  livingTree:  { name: 'Living Tree',   color: '#15803d', hp: 84, moves: [
    { kind: 'attack', label: 'Branch Sweep', dmg: 13 }, { kind: 'buff', label: 'Photosynthesis', strength: 2, heal: 10 },
    { kind: 'attack', label: 'Root Slam', dmg: 16 } ] },
  thornQueen:  { name: 'Thorn Queen',   color: '#db2777', hp: 92, elite: true, moves: [
    { kind: 'attack', label: 'Thorn Lash', dmg: 11, hits: 2 }, { kind: 'debuff', label: 'Venom Kiss', poison: 4 },
    { kind: 'buff', label: 'Royal Bloom', strength: 3 }, { kind: 'attack', label: 'Thorn Lash', dmg: 11, hits: 2 } ] },
  ashLogger:   { name: 'Ash Logger',    color: '#44403c', hp: 100, elite: true, moves: [
    { kind: 'attack', label: 'Axe Chop', dmg: 16 }, { kind: 'attack', label: 'Saw Spin', dmg: 7, hits: 3 },
    { kind: 'block', label: 'Iron Stance', block: 16 } ] },
  blightKnight:{ name: 'Blight Knight', color: '#374151', hp: 108, elite: true, moves: [
    { kind: 'attack', label: 'Rot Blade', dmg: 15 }, { kind: 'block', label: 'Blight Aegis', block: 18 },
    { kind: 'debuff', label: 'Plague Breath', poison: 4, weak: 1 }, { kind: 'attack', label: 'Rot Blade', dmg: 15 } ] },
  crystalStag: { name: 'Crystal Stag',  color: '#0891b2', hp: 74, elite: true, moves: [
    { kind: 'attack', label: 'Crystal Charge', dmg: 14 }, { kind: 'block', label: 'Prism Hide', block: 16 },
    { kind: 'attack', label: 'Antler Nova', dmg: 8, hits: 2 }, { kind: 'buff', label: 'Moonlit Pride', strength: 2, heal: 8 } ] },
  bogTroll:    { name: 'Bog Troll',     color: '#4d7c0f', hp: 88, moves: [
    { kind: 'attack', label: 'Mud Club', dmg: 13 }, { kind: 'debuff', label: 'Bog Breath', poison: 3, weak: 1 },
    { kind: 'buff', label: 'Regrow', strength: 1, heal: 12 } ] },
  emberMoth:   { name: 'Ember Moth',    color: '#f97316', hp: 38, moves: [
    { kind: 'attack', label: 'Ember Dust', dmg: 6, burn: 2 }, { kind: 'attack', label: 'Flame Flutter', dmg: 5, hits: 2 },
    { kind: 'debuff', label: 'Ash Veil', weak: 2 } ] },
  frostSprite: { name: 'Frost Sprite',  color: '#0284c7', hp: 40, moves: [
    { kind: 'attack', label: 'Icicle Dart', dmg: 9 }, { kind: 'debuff', label: 'Chill Curse', weak: 2 },
    { kind: 'block', label: 'Ice Shell', block: 12 } ] },
  blightKing:  { name: 'THE BLIGHT KING', color: '#111827', hp: 175, boss: true, moves: [
    { kind: 'attack', label: 'Rot Cleaver', dmg: 18 }, { kind: 'debuff', label: 'Blight Wave', poison: 4, weak: 2 },
    { kind: 'attack', label: 'Crown of Thorns', dmg: 9, hits: 3 }, { kind: 'buff', label: 'Feast on Roots', strength: 3, heal: 12 },
    { kind: 'attack', label: 'Rot Cleaver', dmg: 18 } ] },
};
const NORMAL_ENCOUNTERS = [
  ['shadowWolf', 'giantShroom', 'emberFox'], ['brambleImp', 'caveBat', 'venomSnake'],
  ['stumpBrute', 'brambleImp'], ['sporeWitch', 'darkFairy'], ['sawBeetle', 'sawBeetle', 'caveBat'],
  ['mossGolem'], ['emberFox', 'nightOwl'], ['webSpider', 'poisonSnail'],
  ['livingTree'], ['shadowWolf', 'shadowWolf'], ['giantShroom', 'sporeWitch'],
  ['nightOwl', 'caveBat', 'darkFairy'], ['bogTroll', 'emberMoth'],
  ['frostSprite', 'emberMoth', 'caveBat'], ['bogTroll'], ['frostSprite', 'nightOwl'],
];
const ELITE_ENCOUNTERS = [['thornQueen'], ['ashLogger'], ['blightKnight'], ['crystalStag'], ['thornQueen', 'brambleImp'], ['ashLogger', 'caveBat'], ['crystalStag', 'frostSprite']];
const BOSS_ENCOUNTER = ['blightKing', 'darkFairy', 'venomSnake'];

function spawnEnemy(enemyId, floorScale) {
  const def = ENEMY_LIBRARY[enemyId];
  const hp = Math.round(def.hp * (1 + Math.min(floorScale, 8) * 0.03));
  return {
    id: enemyId, name: def.name, color: def.color,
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
    return 'Intent: ' + move.label + ' ' + per + (move.hits ? ' x' + move.hits : '') + ' dmg' +
      (move.poison ? ' +' + move.poison + ' Poison' : '') + (move.burn ? ' +' + move.burn + ' Burn' : '');
  }
  if (move.kind === 'block') return 'Intent: ' + move.label + ' +' + move.block + ' Block';
  if (move.kind === 'buff') return 'Intent: ' + move.label + ' +' + move.strength + ' Strength' + (move.heal ? ' heal ' + move.heal : '');
  return 'Intent: ' + move.label + (move.poison ? ' ' + move.poison + ' Poison' : '') + (move.weak ? ' Weak ' + move.weak : '');
}
