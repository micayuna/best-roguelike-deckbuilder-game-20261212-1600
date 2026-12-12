// Turn-based combat: draw a hand, spend energy, read enemy intents,
// end the turn, survive the enemy phase. Statuses: poison, burn, weak,
// vulnerable, strength, block (expires at the start of your turn).
'use strict';
let combat = null;

function startCombat(run, encounterIds, nodeKind) {
  combat = {
    run, nodeKind, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffleDeck(run.deck.map(c => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    enemies: encounterIds.map(id => spawnEnemy(id, run.roomsCleared)),
    heroBlock: relicTotal(run, 'startBlock'), heroPoison: 0, heroBurn: 0, heroWeak: 0,
    strength: 0, thorns: relicTotal(run, 'thorns'), energyPerTurn: 0,
    selectedCard: -1, busy: false, log: [],
  };
  logCombat('A wild ' + combat.enemies.map(e => e.name).join(' and ') + ' blocks the path!');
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
  combat.heroBlock = firstTurn ? combat.heroBlock : 0; // block expires each turn
  combat.maxEnergy = 3 + combat.energyPerTurn;
  combat.energy = combat.maxEnergy + (firstTurn ? relicTotal(combat.run, 'firstTurnEnergy') : 0);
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
  spawnFloaterOn(enemy, '-' + dmg, '#fde047');
  if (blocked) spawnFloaterOn(enemy, 'Blocked ' + blocked, '#93c5fd');
  logCombat(sourceLabel + ' hits ' + enemy.name + ' for ' + dmg + (blocked ? ' (' + blocked + ' blocked)' : '') + '.');
  sfxHit();
  return dmg;
}
function damageHero(amount, sourceLabel) {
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
    combat.selectedCard = handIndex; // wait for a target click
    renderCombat(); return;
  }
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.selectedCard = -1;
  sfxCardPlay();
  resolveCardEffects(card, targetEnemy);
  if (def.type === 'power') combat.exhaustPile.push(card); else combat.discardPile.push(card);
  renderCombat();
  checkCombatEnd();
}
function resolveCardEffects(card, targetEnemy) {
  const def = cardDef(card);
  const attackBonus = combat.strength + relicTotal(combat.run, 'attackBonus') - (combat.heroWeak > 0 ? 2 : 0);
  if (def.dmg && targetEnemy) {
    const hits = def.hits || 1;
    for (let h = 0; h < hits && targetEnemy.hp > 0; h++)
      damageEnemy(targetEnemy, Math.max(0, cardNumber(card, 'dmg') + attackBonus), def.name);
  }
  if (def.dmgAll) livingEnemies().forEach(e => damageEnemy(e, Math.max(0, cardNumber(card, 'dmgAll') + attackBonus), def.name));
  if (targetEnemy && targetEnemy.hp > 0) {
    if (def.poison) applyStatusEffect(targetEnemy, 'poison', cardNumber(card, 'poison'));
    if (def.burn) applyStatusEffect(targetEnemy, 'burn', cardNumber(card, 'burn'));
    if (def.weak) applyStatusEffect(targetEnemy, 'weak', def.weak);
    if (def.vuln) applyStatusEffect(targetEnemy, 'vuln', def.vuln);
  }
  if (def.poisonAll) livingEnemies().forEach(e => applyStatusEffect(e, 'poison', cardNumber(card, 'poisonAll')));
  if (def.burnAll) livingEnemies().forEach(e => applyStatusEffect(e, 'burn', cardNumber(card, 'burnAll')));
  if (def.block) { combat.heroBlock += cardNumber(card, 'block'); spawnFloaterOnHero('+' + cardNumber(card, 'block') + ' Block', '#93c5fd'); sfxBlock(); }
  if (def.heal) healHero(cardNumber(card, 'heal'));
  if (def.energy) combat.energy += def.energy;
  if (def.draw) drawCards(def.draw);
  if (def.thorns) combat.thorns += def.thorns;
  if (def.energyPerTurn) combat.energyPerTurn += def.energyPerTurn;
  if (def.strength) combat.strength += def.strength;
  logCombat('You play ' + cardDisplayName(card) + '.');
}
function endPlayerTurn() {
  if (combat.busy) return;
  combat.busy = true;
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
  enemy.block = 0; // enemy block expires on its turn
  if (enemy.poison > 0) { enemy.hp -= enemy.poison; spawnFloaterOn(enemy, 'Poison -' + enemy.poison, '#a3e635'); enemy.poison--; }
  if (enemy.burn > 0) { enemy.hp -= enemy.burn; spawnFloaterOn(enemy, 'Burn -' + enemy.burn, '#fb923c'); enemy.burn = Math.max(0, enemy.burn - 1); }
  if (enemy.hp <= 0) { logCombat(enemy.name + ' succumbs to its wounds.'); renderCombat(); return; }
  const move = enemyIntent(enemy);
  enemy.moveIndex++;
  if (move.kind === 'attack') {
    const per = Math.max(0, move.dmg + enemy.strength - (enemy.weak > 0 ? 2 : 0));
    for (let h = 0; h < (move.hits || 1); h++) {
      damageHero(per, enemy.name + ' (' + move.label + ')');
      if (combat.thorns > 0) { enemy.hp -= combat.thorns; spawnFloaterOn(enemy, 'Thorns -' + combat.thorns, '#f9a8d4'); }
    }
    if (move.burn) applyStatusEffect(combat, 'heroBurn', move.burn);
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
  sfxVictory(); sfxCoin(); updateHud();
  setTimeout(() => {
    if (combat.nodeKind === 'boss') return finishRun(true);
    showCardReward(gold, combat.nodeKind === 'elite');
  }, 650);
}

// ---------- Combat rendering ----------
function statusChips(fighter, isHero) {
  const chips = [];
  const block = isHero ? combat.heroBlock : fighter.block;
  if (block > 0) chips.push('<span class="status-chip st-block">Block ' + block + '</span>');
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
  return '<div class="card card-' + def.type + (card.upgraded ? ' upgraded' : '') +
    (playable ? '' : ' unplayable') + (selected ? ' selected' : '') + '"' +
    (handIndex >= 0 ? ' data-hand="' + handIndex + '"' : '') + '>' +
    '<div class="card-cost">' + def.cost + '</div>' +
    (handIndex >= 0 && handIndex < 9 ? '<div class="card-key">' + (handIndex + 1) + '</div>' : '') +
    '<div class="card-name">' + cardDisplayName(card) + '</div>' +
    '<div class="card-art">' + def.icon + '</div>' +
    '<div class="card-type">' + def.type + ' card</div>' +
    '<div class="card-text">' + cardRulesText(card) + '</div></div>';
}
function renderCombat() {
  if (!combat) return;
  const run = combat.run;
  const targeting = combat.selectedCard >= 0;
  const enemiesHtml = combat.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) return '';
    const move = enemyIntent(enemy);
    return '<div class="fighter' + (enemy.boss ? ' boss' : '') + (targeting ? ' targetable' : '') +
      '" data-enemy="' + i + '">' +
      '<div class="intent-badge ' + move.kind + '">' + intentBadgeText(enemy) + '</div>' +
      '<div class="fighter-art" style="background:radial-gradient(circle at 35% 30%, ' + enemy.color + 'cc, ' + enemy.color + ')">' + enemy.icon + '</div>' +
      '<div class="fighter-name">' + enemy.name + (enemy.elite ? ' (ELITE)' : '') + '</div>' +
      hpBarHtml(enemy.hp, enemy.maxHp) +
      '<div class="status-row">' + statusChips(enemy, false) + '</div></div>';
  }).join('');
  const handHtml = combat.hand.map((card, i) => cardHtml(card, i)).join('');
  stage.innerHTML =
    '<section class="screen" id="combat-screen">' +
    '<div id="combat-top"><div id="turn-banner">Turn ' + combat.turn + ' — ' +
      (targeting ? 'Choose a target!' : combat.busy ? 'Enemy turn...' : 'Your move, Warden') + '</div>' +
      '<div id="combat-log">' + combat.log.map(l => '<div>' + l + '</div>').join('') + '</div></div>' +
    '<div id="arena"><div id="hero-zone"><div class="fighter" id="hero-fighter">' +
      '<div class="fighter-art" style="background:radial-gradient(circle at 35% 30%, #4ade80, #15803d)">W</div>' +
      '<div class="fighter-name">Verdant Warden (You)</div>' +
      hpBarHtml(run.hp, run.maxHp) +
      '<div class="status-row">' + statusChips(null, true) + '</div>' +
    '</div></div><div id="enemy-zone">' + enemiesHtml + '</div></div>' +
    '<div id="hand-row">' +
      '<div class="pile" id="draw-pile"><div class="pile-count">' + combat.drawPile.length + '</div><div class="pile-label">DRAW PILE</div></div>' +
      '<div id="energy-orb"><div class="energy-num">' + combat.energy + '/' + combat.maxEnergy + '</div><div class="energy-label">ENERGY</div></div>' +
      '<div id="hand">' + handHtml + '</div>' +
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
  const endBtn = document.getElementById('end-turn-btn');
  if (endBtn) endBtn.addEventListener('click', () => { ensureAudio(); endPlayerTurn(); });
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
