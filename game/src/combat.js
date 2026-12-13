// Turn-based combat: draw a hand, spend energy, read enemy intents,
// drink potions, end the turn, survive the enemy phase. Statuses:
// poison, burn, weak, vulnerable, strength, block, regen, thorns.
// v3 mechanics: arena WEATHER (rotates every fight, real effects),
// COMBO chain (alternate card types; at 3 a Combo Burst hits ALL foes),
// DODGE charges (button / cards / potions negate the next enemy hit),
// and elite/boss MODIFIERS (Armored / Frenzied / Venomous / Colossal).
'use strict';
let combat = null;
const WEATHERS = [
  { id: 'rain',  name: 'Verdant Rain', desc: 'Heal 3 HP at the start of your turn.' },
  { id: 'ember', name: 'Ember Wind',   desc: 'ALL attacks (yours and foes) deal +2 damage.' },
  { id: 'mist',  name: 'Moon Mist',    desc: 'Gain 5 Block at the start of your turn.' },
  { id: 'gale',  name: 'Thorn Gale',   desc: 'You have +3 Thorns this fight.' },
];
const ELITE_MODIFIERS = ['Armored', 'Frenzied', 'Venomous', 'Colossal'];

function startCombat(run, encounterIds, nodeKind) {
  combat = {
    run, nodeKind, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffleDeck(run.deck.map(c => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    enemies: encounterIds.map(id => spawnEnemy(id, run.roomsCleared)),
    heroBlock: relicTotal(run, 'startBlock'), heroPoison: 0, heroBurn: 0, heroWeak: 0,
    strength: relicTotal(run, 'startStrength'), thorns: relicTotal(run, 'thorns'),
    regen: relicTotal(run, 'regen'), energyPerTurn: 0, retainBlock: 0,
    selectedCard: -1, busy: false, log: [],
    weather: WEATHERS[nodeKind === 'boss' ? 1 : Math.max(0, run.roomsCleared - 1) % WEATHERS.length],
    combo: 0, lastCardType: null, dodge: relicTotal(run, 'startDodge'), dodgeUsedTurn: false,
    hitFx: null, heroFx: null, lungeFx: -1,
    bgVariant: nodeKind === 'boss' ? 'boss' : nodeKind === 'elite' ? 'elite' :
      ['forest', 'temple', 'river'][(run.roomsCleared + 2) % 3],
    bgSeed: 4000 + run.roomsCleared * 137,
  };
  if (combat.weather.id === 'gale') combat.thorns += 3;
  combat.enemies.forEach((enemy, i) => {
    if (!enemy.elite && !enemy.boss) return;
    enemy.modifier = ELITE_MODIFIERS[(run.roomsCleared + i) % ELITE_MODIFIERS.length];
    if (enemy.modifier === 'Armored') enemy.block += 14;
    if (enemy.modifier === 'Frenzied') enemy.strength += 2;
    if (enemy.modifier === 'Colossal') { enemy.maxHp = Math.round(enemy.maxHp * 1.25); enemy.hp = enemy.maxHp; }
  });
  logCombat('Weather: ' + combat.weather.name + ' — ' + combat.weather.desc);
  logCombat('A wild ' + combat.enemies.map(e => e.name).join(', ') + ' blocks the path!');
  beginPlayerTurn(true);
}
function logCombat(message) {
  combat.log.push(message);
  if (combat.log.length > 3) combat.log.shift();
}
function drawCards(count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffleDeck(combat.discardPile);
      combat.discardPile = [];
      logCombat('Discard pile shuffled back into the deck.');
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
  }
}
function beginPlayerTurn(firstTurn) {
  combat.turn++;
  combat.combo = 0; combat.lastCardType = null; combat.dodgeUsedTurn = false;
  combat.lungeFx = -1; combat.hitFx = null; combat.heroFx = null;
  if (!firstTurn) {
    combat.heroBlock = combat.retainBlock > 0 ? combat.heroBlock : 0;
    if (combat.retainBlock > 0) combat.retainBlock--;
  }
  combat.maxEnergy = 3 + combat.energyPerTurn;
  combat.energy = combat.maxEnergy +
    (firstTurn ? relicTotal(combat.run, 'firstTurnEnergy') : 0) +
    (combat.turn % 3 === 0 ? relicTotal(combat.run, 'energyEvery3') : 0);
  if (combat.weather.id === 'mist') { combat.heroBlock += 5; logCombat('Moon Mist wraps you: +5 Block.'); }
  if (combat.weather.id === 'rain' && combat.run.hp > 0 && combat.run.hp < combat.run.maxHp) {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + 3);
    logCombat('Verdant Rain heals you for 3 HP.');
  }
  if (combat.regen > 0 && combat.run.hp > 0) {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + combat.regen);
    logCombat('Regen restores ' + combat.regen + ' HP.');
  }
  if (combat.heroPoison > 0) { damageHero(combat.heroPoison, 'Poison'); combat.heroPoison--; }
  if (combat.heroBurn > 0) { damageHero(combat.heroBurn, 'Burn'); combat.heroBurn = Math.max(0, combat.heroBurn - 1); }
  drawCards(5 + (firstTurn ? relicTotal(combat.run, 'firstTurnDraw') : 0));
  renderCombat();
}
function applyStatusEffect(target, status, amount) {
  target[status] = (target[status] || 0) + amount;
}
function damageEnemy(enemy, amount, sourceLabel) {
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg;
  combat.hitFx = combat.enemies.indexOf(enemy);
  spawnFloaterOn(enemy, '-' + dmg, '#fde047');
  if (blocked) spawnFloaterOn(enemy, 'Blocked ' + blocked, '#93c5fd');
  logCombat(sourceLabel + ' hits ' + enemy.name + ' for ' + dmg + (blocked ? ' (' + blocked + ' blocked)' : '') + '.');
  sfxHit();
  return dmg;
}
function damageHero(amount, sourceLabel) {
  if (amount > 0 && combat.dodge > 0 && sourceLabel !== 'Poison' && sourceLabel !== 'Burn') {
    combat.dodge--;
    combat.heroFx = 'dodge';
    spawnFloaterOnHero('DODGED!', '#67e8f9');
    logCombat('You dodge ' + sourceLabel + ' completely! (' + combat.dodge + ' Dodge left)');
    sfxBlock(); updateHud();
    return 0;
  }
  combat.heroFx = 'hit';
  const blocked = Math.min(combat.heroBlock, amount);
  combat.heroBlock -= blocked;
  const dmg = amount - blocked;
  combat.run.hp -= dmg;
  spawnFloaterOnHero('-' + dmg, '#fca5a5');
  if (blocked) spawnFloaterOnHero('Blocked ' + blocked, '#93c5fd');
  logCombat(sourceLabel + ' hits you for ' + dmg + (blocked ? ' (' + blocked + ' blocked)' : '') + '.');
  sfxHit();
  updateHud();
  return dmg;
}
function healHero(amount) {
  const healed = Math.min(combat.run.maxHp - combat.run.hp, amount);
  combat.run.hp += healed;
  spawnFloaterOnHero('+' + healed + ' HP', '#86efac');
  logCombat('You recover ' + healed + ' HP.');
  sfxHeal(); updateHud();
}
function livingEnemies() { return combat.enemies.filter(e => e.hp > 0); }

function playCard(handIndex, targetEnemy) {
  if (combat.busy) return;
  const card = combat.hand[handIndex];
  if (!card) return;
  const def = cardDef(card);
  if (def.cost > combat.energy) { logCombat('Not enough Energy for ' + def.name + '.'); renderCombat(); return; }
  if (cardNeedsTarget(card) && !targetEnemy) {
    combat.selectedCard = handIndex;
    renderCombat(); return;
  }
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.selectedCard = -1;
  combat.heroFx = def.type === 'attack' ? 'attack' : null;
  combat.hitFx = null;
  sfxCardPlay();
  resolveCardEffects(card, targetEnemy);
  if (def.type === 'power' || def.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  renderCombat();
  checkCombatEnd();
}
function resolveCardEffects(card, targetEnemy) {
  const def = cardDef(card);
  const attackBonus = combat.strength + relicTotal(combat.run, 'attackBonus') -
    (combat.heroWeak > 0 ? 2 : 0) + (combat.weather.id === 'ember' ? 2 : 0);
  const poisonOnAttack = relicTotal(combat.run, 'poisonOnAttack');
  if (def.dmg && targetEnemy) {
    let per = cardNumber(card, 'dmg');
    if (def.bonusPoisoned && targetEnemy.poison > 0) per += cardNumber(card, 'bonusPoisoned');
    if (def.bonusBurning && targetEnemy.burn > 0) per += cardNumber(card, 'bonusBurning');
    if (def.perPoison) per += cardNumber(card, 'perPoison') * targetEnemy.poison;
    const hits = def.hits || 1;
    for (let h = 0; h < hits && targetEnemy.hp > 0; h++) {
      damageEnemy(targetEnemy, Math.max(0, per + attackBonus), def.name);
      if (poisonOnAttack && targetEnemy.hp > 0) applyStatusEffect(targetEnemy, 'poison', poisonOnAttack);
    }
  }
  if (def.dmgAll) {
    const hits = def.hitsAll || 1;
    for (let h = 0; h < hits; h++)
      livingEnemies().forEach(e => {
        damageEnemy(e, Math.max(0, cardNumber(card, 'dmgAll') + attackBonus), def.name);
        if (poisonOnAttack && e.hp > 0) applyStatusEffect(e, 'poison', poisonOnAttack);
      });
  }
  if (targetEnemy && targetEnemy.hp > 0) {
    if (def.poison) applyStatusEffect(targetEnemy, 'poison', cardNumber(card, 'poison'));
    if (def.burn) applyStatusEffect(targetEnemy, 'burn', cardNumber(card, 'burn'));
    if (def.weak) applyStatusEffect(targetEnemy, 'weak', def.weak);
    if (def.vuln) applyStatusEffect(targetEnemy, 'vuln', def.vuln);
  }
  if (def.poisonAll) livingEnemies().forEach(e => applyStatusEffect(e, 'poison', cardNumber(card, 'poisonAll')));
  if (def.burnAll) livingEnemies().forEach(e => applyStatusEffect(e, 'burn', cardNumber(card, 'burnAll')));
  if (def.weakAll) livingEnemies().forEach(e => applyStatusEffect(e, 'weak', def.weakAll));
  if (def.vulnAll) livingEnemies().forEach(e => applyStatusEffect(e, 'vuln', def.vulnAll));
  if (def.block) { combat.heroBlock += cardNumber(card, 'block'); spawnFloaterOnHero('+' + cardNumber(card, 'block') + ' Block', '#93c5fd'); sfxBlock(); }
  if (def.retain) combat.retainBlock += def.retain;
  if (def.heal) healHero(cardNumber(card, 'heal'));
  if (def.energy) combat.energy += def.energy;
  if (def.draw) drawCards(def.draw);
  if (def.gold) { combat.run.gold += cardNumber(card, 'gold'); spawnFloaterOnHero('+' + cardNumber(card, 'gold') + ' Gold', '#fde047'); sfxCoin(); }
  if (def.thorns) combat.thorns += def.thorns;
  if (def.regen) combat.regen += def.regen;
  if (def.energyPerTurn) combat.energyPerTurn += def.energyPerTurn;
  if (def.strength) combat.strength += def.strength;
  if (def.dodge) { combat.dodge += def.dodge; spawnFloaterOnHero('+' + def.dodge + ' Dodge', '#67e8f9'); }
  if (def.cleanse) {
    combat.heroPoison = 0; combat.heroBurn = 0; combat.heroWeak = 0;
    spawnFloaterOnHero('Cleansed!', '#a5f3fc');
  }
  if (def.comboGain) combat.combo += def.comboGain;
  logCombat('You play ' + cardDisplayName(card) + '.');
  // COMBO chain: alternate card types to build toward a burst at 3.
  if (!combat.lastCardType) combat.combo = Math.max(combat.combo, 1);
  else if (combat.lastCardType !== def.type) combat.combo++;
  else combat.combo = 1;
  combat.lastCardType = def.type;
  if (combat.combo >= 3) {
    const burst = 8 + relicTotal(combat.run, 'comboBurst');
    combat.combo = 0; combat.lastCardType = null;
    spawnFloaterOnHero('COMBO BURST ' + burst + '!', '#f0abfc');
    logCombat('COMBO BURST! ' + burst + ' damage to ALL enemies.');
    sfxVictory();
    livingEnemies().forEach(e => damageEnemy(e, burst, 'Combo Burst'));
  }
}
function useDodge() {
  if (!combat || combat.busy || combat.dodgeUsedTurn || combat.energy < 1) return;
  combat.energy -= 1;
  combat.dodge += 1;
  combat.dodgeUsedTurn = true;
  combat.heroFx = 'dodge';
  spawnFloaterOnHero('+1 Dodge', '#67e8f9');
  logCombat('You ready a Dodge: the next enemy hit will miss completely.');
  sfxBlock();
  renderCombat();
}
function drinkPotion(slotIndex) {
  if (!combat || combat.busy) return;
  const run = combat.run;
  const potionId = run.potions[slotIndex];
  if (!potionId) return;
  run.potions.splice(slotIndex, 1);
  const name = POTION_LIBRARY[potionId].name;
  if (potionId === 'healPotion') healHero(18);
  else if (potionId === 'energyPotion') { combat.energy += 2; drawCards(2); spawnFloaterOnHero('+2 Energy', '#fde047'); }
  else if (potionId === 'bombPotion') livingEnemies().forEach(e => damageEnemy(e, 14, name));
  else if (potionId === 'strengthPotion') { combat.strength += 2; spawnFloaterOnHero('+2 Strength', '#f9a8d4'); }
  else if (potionId === 'dodgePotion') { combat.dodge += 1; combat.heroBlock += 10; spawnFloaterOnHero('+1 Dodge, +10 Block', '#67e8f9'); }
  else if (potionId === 'cleansePotion') { combat.heroPoison = 0; combat.heroBurn = 0; combat.heroWeak = 0; healHero(10); spawnFloaterOnHero('Cleansed!', '#a5f3fc'); }
  logCombat('You drink ' + name + '.');
  sfxHeal();
  renderCombat();
  checkCombatEnd();
}
function endPlayerTurn() {
  if (combat.busy) return;
  combat.busy = true;
  combat.heroFx = null; combat.hitFx = null;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  combat.selectedCard = -1;
  renderCombat();
  setTimeout(enemyPhase, 420);
}
function enemyPhase() {
  const foes = livingEnemies();
  let delay = 0;
  foes.forEach(enemy => {
    setTimeout(() => enemyTakeTurn(enemy), delay);
    delay += 620;
  });
  setTimeout(() => {
    combat.busy = false;
    if (combat.run.hp <= 0) return finishRun(false);
    if (!livingEnemies().length) return checkCombatEnd();
    beginPlayerTurn(false);
  }, delay + 250);
}
function enemyTakeTurn(enemy) {
  if (enemy.hp <= 0 || combat.run.hp <= 0) return;
  enemy.block = 0;
  if (enemy.poison > 0) { enemy.hp -= enemy.poison; spawnFloaterOn(enemy, 'Poison -' + enemy.poison, '#a3e635'); enemy.poison--; }
  if (enemy.burn > 0) { enemy.hp -= enemy.burn; spawnFloaterOn(enemy, 'Burn -' + enemy.burn, '#fb923c'); enemy.burn = Math.max(0, enemy.burn - 1); }
  if (enemy.hp <= 0) { logCombat(enemy.name + ' succumbs to its wounds.'); renderCombat(); return; }
  const move = enemyIntent(enemy);
  enemy.moveIndex++;
  combat.lungeFx = combat.enemies.indexOf(enemy);
  combat.hitFx = null;
  if (move.kind === 'attack') {
    const per = Math.max(0, move.dmg + enemy.strength - (enemy.weak > 0 ? 2 : 0) +
      (combat.weather.id === 'ember' ? 2 : 0));
    for (let h = 0; h < (move.hits || 1); h++) {
      damageHero(per, enemy.name + ' (' + move.label + ')');
      if (combat.thorns > 0) { enemy.hp -= combat.thorns; spawnFloaterOn(enemy, 'Thorns -' + combat.thorns, '#f9a8d4'); }
    }
    if (move.burn) applyStatusEffect(combat, 'heroBurn', move.burn);
    if (move.poison) applyStatusEffect(combat, 'heroPoison', move.poison);
    if (enemy.modifier === 'Venomous') { applyStatusEffect(combat, 'heroPoison', 2); logCombat(enemy.name + ' is Venomous: +2 Poison on you.'); }
  } else if (move.kind === 'block') {
    enemy.block += move.block; spawnFloaterOn(enemy, '+' + move.block + ' Block', '#93c5fd'); sfxBlock();
  } else if (move.kind === 'buff') {
    enemy.strength += move.strength;
    if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
    spawnFloaterOn(enemy, '+' + move.strength + ' Strength', '#f9a8d4');
  } else if (move.kind === 'debuff') {
    if (move.poison) applyStatusEffect(combat, 'heroPoison', move.poison);
    if (move.weak) applyStatusEffect(combat, 'heroWeak', move.weak);
    spawnFloaterOnHero(move.label + '!', '#67e8f9');
    logCombat(enemy.name + ' uses ' + move.label + ' on you.');
  }
  if (enemy.weak > 0) enemy.weak--;
  if (enemy.vuln > 0) enemy.vuln--;
  if (combat.heroWeak > 0) combat.heroWeak--;
  renderCombat();
}
function checkCombatEnd() {
  if (combat.run.hp <= 0) return finishRun(false);
  if (livingEnemies().length) return;
  combat.busy = true;
  const run = combat.run;
  run.kills += combat.enemies.length;
  const baseGold = combat.nodeKind === 'boss' ? 150 : combat.nodeKind === 'elite' ? randomInt(45, 70) : randomInt(18, 34);
  const gold = Math.round(baseGold * (1 + relicTotal(run, 'goldBonus')));
  run.gold += gold;
  const heal = relicTotal(run, 'healAfterFight');
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  let potionNote = '';
  if (combat.nodeKind !== 'boss' && nextRandom() < 0.4) {
    const pid = randomPotionId();
    if (grantPotion(run, pid)) potionNote = ' A ' + POTION_LIBRARY[pid].name + ' potion drops into your belt!';
  }
  sfxVictory(); sfxCoin(); updateHud();
  setTimeout(() => {
    if (combat.nodeKind === 'boss') return finishRun(true);
    showCardReward(gold, combat.nodeKind === 'elite', potionNote);
  }, 650);
}

// ---------- Combat rendering ----------
function statusChips(fighter, isHero) {
  const chips = [];
  const block = isHero ? combat.heroBlock : fighter.block;
  if (block > 0) chips.push('<span class="status-chip st-block">Block ' + block + (isHero && combat.retainBlock > 0 ? ' (kept)' : '') + '</span>');
  const poison = isHero ? combat.heroPoison : fighter.poison;
  const burn = isHero ? combat.heroBurn : fighter.burn;
  const weak = isHero ? combat.heroWeak : fighter.weak;
  if (poison > 0) chips.push('<span class="status-chip st-poison">Poison ' + poison + '</span>');
  if (burn > 0) chips.push('<span class="status-chip st-burn">Burn ' + burn + '</span>');
  if (weak > 0) chips.push('<span class="status-chip st-weak">Weak ' + weak + '</span>');
  if (!isHero && fighter.vuln > 0) chips.push('<span class="status-chip st-vuln">Vulnerable ' + fighter.vuln + '</span>');
  const strength = isHero ? combat.strength : fighter.strength;
  if (strength > 0) chips.push('<span class="status-chip st-strong">Strength +' + strength + '</span>');
  if (isHero && combat.thorns > 0) chips.push('<span class="status-chip st-strong">Thorns ' + combat.thorns + '</span>');
  if (isHero && combat.regen > 0) chips.push('<span class="status-chip st-regen">Regen ' + combat.regen + '</span>');
  if (isHero && combat.dodge > 0) chips.push('<span class="status-chip st-dodge">Dodge x' + combat.dodge + '</span>');
  if (!isHero && fighter.modifier) chips.push('<span class="status-chip st-modifier">' + fighter.modifier + '</span>');
  return chips.join('');
}
function hpBarHtml(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, Math.round(100 * hp / maxHp)));
  return '<div class="hpbar"><div class="hpbar-fill" style="width:' + pct + '%"></div>' +
    '<div class="hpbar-text">' + Math.max(0, hp) + ' / ' + maxHp + ' HP</div></div>';
}
function cardHtml(card, handIndex) {
  const def = cardDef(card);
  const playable = !combat || def.cost <= combat.energy;
  const selected = combat && combat.selectedCard === handIndex;
  return '<div class="card card-' + def.type + ' rarity-' + def.rarity + (card.upgraded ? ' upgraded' : '') +
    (playable ? '' : ' unplayable') + (selected ? ' selected' : '') + '"' +
    (handIndex >= 0 ? ' data-hand="' + handIndex + '"' : '') + ' title="' + def.rarity + ' ' + def.type + '">' +
    '<div class="card-cost">' + def.cost + '</div>' +
    (handIndex >= 0 && handIndex < 9 ? '<div class="card-key">' + (handIndex + 1) + '</div>' : '') +
    '<div class="card-name">' + cardDisplayName(card) + '</div>' +
    '<div class="card-art">' + cardArtSvg(card.id, def.type) + '</div>' +
    '<div class="card-type">' + def.rarity + ' ' + def.type + (def.exhaust ? ' · exhaust' : '') + '</div>' +
    '<div class="card-text">' + cardRulesText(card) + '</div></div>';
}
function potionBeltHtml(run, clickable) {
  let slots = '';
  for (let i = 0; i < POTION_SLOTS; i++) {
    const pid = run.potions[i];
    slots += pid
      ? '<div class="potion-slot filled" data-potion="' + i + '" title="' + POTION_LIBRARY[pid].name + ': ' + POTION_LIBRARY[pid].desc + (clickable ? ' Click to drink!' : '') + '">' + potionSvg(pid) + '<div class="potion-name">' + POTION_LIBRARY[pid].name + '</div></div>'
      : '<div class="potion-slot empty" title="Empty potion slot"><div class="potion-empty">empty</div></div>';
  }
  return '<div id="potion-belt"><div class="belt-label">POTIONS</div>' + slots + '</div>';
}
function renderCombat() {
  if (!combat) return;
  const run = combat.run;
  const targeting = combat.selectedCard >= 0;
  const depthClass = i => combat.enemies.length === 3
    ? ['depth-front', 'depth-back', 'depth-front'][i]
    : combat.enemies.length === 2 ? ['depth-back', 'depth-front'][i] : 'depth-front';
  const enemiesHtml = combat.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return '';
    const move = enemyIntent(enemy);
    return '<div class="fighter ' + depthClass(i) + (enemy.boss ? ' boss' : '') + (enemy.elite ? ' elite' : '') +
      (targeting ? ' targetable' : '') + (combat.hitFx === i ? ' hit' : '') +
      (combat.lungeFx === i ? ' lunge' : '') +
      '" data-enemy="' + i + '">' +
      '<div class="intent-badge ' + move.kind + '">' + intentBadgeText(enemy) + '</div>' +
      '<div class="fighter-art">' + enemySvg(enemy.id) +
      (combat.hitFx === i ? '<span class="slash-fx"></span>' : '') + '</div>' +
      '<div class="fighter-name">' + enemy.name + (enemy.elite ? ' (ELITE)' : '') + '</div>' +
      hpBarHtml(enemy.hp, enemy.maxHp) +
      '<div class="status-row">' + statusChips(enemy, false) + '</div></div>';
  }).join('');
  const handHtml = combat.hand.map((card, i) => cardHtml(card, i)).join('');
  const roomLabel = combat.nodeKind === 'boss' ? 'BOSS ROOM' : combat.nodeKind === 'elite' ? 'ELITE ROOM' : 'FOREST BATTLE';
  const weatherFx = '<div class="weather-fx weather-' + combat.weather.id + '" aria-hidden="true">' +
    Array.from({ length: 30 }, (_, i) =>
      '<span style="left:' + ((i * 37) % 100) + '%;animation-delay:' + ((i % 10) * 0.37) +
      's;animation-duration:' + (1.6 + (i % 5) * 0.45) + 's"></span>').join('') + '</div>';
  const comboPips = '●'.repeat(combat.combo) + '○'.repeat(Math.max(0, 3 - combat.combo));
  stage.innerHTML =
    '<section class="screen" id="combat-screen">' + forestBackground(combat.bgVariant, combat.bgSeed) + weatherFx +
    '<div id="combat-top"><div id="turn-banner">' + roomLabel + ' · Turn ' + combat.turn + ' — ' +
      (targeting ? 'Choose a target!' : combat.busy ? 'Enemy turn...' : 'Your move, Warden') + '</div>' +
      '<div id="combat-log">' + combat.log.map(l => '<div>' + l + '</div>').join('') + '</div></div>' +
    '<div id="arena"><div id="hero-zone"><div class="fighter depth-front' +
      (combat.heroFx === 'hit' ? ' hit' : '') + (combat.heroFx === 'attack' ? ' hero-attack' : '') +
      (combat.heroFx === 'dodge' ? ' hero-dodge' : '') + '" id="hero-fighter">' +
      '<div class="intent-badge hero-badge">You · Block ' + combat.heroBlock + ' · Energy ' + combat.energy + '/' + combat.maxEnergy + '</div>' +
      '<div class="fighter-art">' + heroSvg() + '</div>' +
      '<div class="fighter-name">Verdant Warden (You)</div>' +
      hpBarHtml(run.hp, run.maxHp) +
      '<div class="status-row">' + statusChips(null, true) + '</div>' +
    '</div></div>' +
    '<div id="arena-centre"><div class="centre-totem"><div class="totem-title">48 Cards · 27 Rooms · 22 Foes</div>' +
      '<div class="totem-weather">' + combat.weather.name + ': ' + combat.weather.desc + '</div>' +
      '<div class="totem-combo">COMBO ' + comboPips + ' ' + combat.combo + '/3 — alternate card types!</div>' +
      '<button class="dodge-btn" id="dodge-btn"' +
      (combat.busy || combat.dodgeUsedTurn || combat.energy < 1 ? ' disabled' : '') +
      '>DODGE — 1 Energy (negate next hit)</button>' +
      '<div class="totem-line">1 Boss · 16 Relics · Exhaust ' + combat.exhaustPile.length + ' · Kills ' + run.kills + '</div></div></div>' +
    '<div id="enemy-zone">' + enemiesHtml + '</div></div>' +
    '<div id="hand-row">' +
      '<div class="pile" id="draw-pile"><div class="pile-count">' + combat.drawPile.length + '</div><div class="pile-label">DRAW PILE</div></div>' +
      '<div id="energy-orb"><div class="energy-num">' + combat.energy + '/' + combat.maxEnergy + '</div><div class="energy-label">ENERGY</div></div>' +
      '<div id="hand">' + handHtml + '</div>' +
      potionBeltHtml(run, true) +
      '<button class="big-btn" id="end-turn-btn"' + (combat.busy ? ' disabled' : '') + '>End Turn (E)</button>' +
      '<div class="pile" id="discard-pile"><div class="pile-count">' + combat.discardPile.length + '</div><div class="pile-label">DISCARD</div></div>' +
    '</div></section>';
  stage.querySelectorAll('[data-hand]').forEach(el => {
    el.addEventListener('click', () => {
      ensureAudio();
      const idx = Number(el.dataset.hand);
      if (combat.selectedCard === idx) { combat.selectedCard = -1; renderCombat(); return; }
      const foes = livingEnemies();
      playCard(idx, foes.length === 1 ? foes[0] : null);
    });
  });
  stage.querySelectorAll('[data-enemy]').forEach(el => {
    el.addEventListener('click', () => {
      if (combat.selectedCard >= 0) playCard(combat.selectedCard, combat.enemies[Number(el.dataset.enemy)]);
    });
  });
  stage.querySelectorAll('[data-potion]').forEach(el => {
    el.addEventListener('click', () => { ensureAudio(); drinkPotion(Number(el.dataset.potion)); });
  });
  const endBtn = document.getElementById('end-turn-btn');
  if (endBtn) endBtn.addEventListener('click', () => { ensureAudio(); endPlayerTurn(); });
  const dodgeBtn = document.getElementById('dodge-btn');
  if (dodgeBtn) dodgeBtn.addEventListener('click', () => { ensureAudio(); useDodge(); });
  updateHud();
}
function floaterAt(element, text, color) {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'floater'; el.textContent = text; el.style.color = color;
  el.style.left = (rect.left + rect.width / 2) + 'px';
  el.style.top = (rect.top + 24) + 'px';
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function spawnFloaterOn(enemy, text, color) {
  const idx = combat.enemies.indexOf(enemy);
  floaterAt(stage.querySelector('[data-enemy="' + idx + '"] .fighter-art'), text, color);
}
function spawnFloaterOnHero(text, color) {
  floaterAt(document.querySelector('#hero-fighter .fighter-art'), text, color);
}
