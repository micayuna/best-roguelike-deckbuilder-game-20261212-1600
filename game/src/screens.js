// Non-combat screens: title, room map, card reward, shop, rest site,
// treasure, mystery events, deck viewer and the run summary. Every
// screen sits on a drawn forest background from art.js.
'use strict';
const EVENT_LIBRARY = [
  { id: 'moonWell', title: 'The Moon Well', variant: 'river',
    text: 'A stone well glows with moonlight. The water hums with old forest magic.',
    choices: [
      { label: 'Drink deep', desc: 'Heal 22 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 22); return 'Sweet water knits your wounds. +22 HP.'; } },
      { label: 'Bottle the glow', desc: 'Gain a random potion and 30 gold.', apply(run) { const ok = grantPotion(run, randomPotionId()); run.gold += 30; return ok ? 'You bottle the glow: +1 potion, +30 gold.' : 'Belt full! You take +30 gold instead.'; } },
      { label: 'Offer a card', desc: 'Lose a random card, gain a relic.', apply(run) { if (run.deck.length > 5) run.deck.splice(randomInt(0, run.deck.length - 1), 1); const id = sampleUnique(unownedRelicIds(run), 1)[0]; if (id) { grantRelic(run, id); return 'The well accepts your card and returns the ' + RELIC_LIBRARY[id].name + '.'; } run.gold += 60; return 'The well returns 60 gold.'; } },
    ] },
  { id: 'thornShrine', title: 'Shrine of Thorns', variant: 'temple',
    text: 'A shrine of woven thorns. Offerings of blood and gold glitter between the vines.',
    choices: [
      { label: 'Prick your thumb', desc: 'Lose 8 HP, upgrade a random card.', apply(run) { run.hp = Math.max(1, run.hp - 8); const c = randomPick(run.deck.filter(x => !x.upgraded)) || run.deck[0]; c.upgraded = true; return 'Thorns drink, then bloom: ' + cardDisplayName(c) + ' upgraded. -8 HP.'; } },
      { label: 'Leave 50 gold', desc: 'Pay 50 gold, heal 18 HP.', apply(run) { if (run.gold < 50) return 'You cannot afford the offering.'; run.gold -= 50; run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warm light washes over you. +18 HP.'; } },
      { label: 'Walk away', desc: 'Nothing happens.', apply() { return 'You leave the shrine in peace.'; } },
    ] },
  { id: 'lostCaravan', title: 'The Lost Caravan', variant: 'forest',
    text: 'An overturned merchant cart, crates spilled across the moss. Nobody is around... probably.',
    choices: [
      { label: 'Loot the crates', desc: 'Gain 70 gold. Maybe a curse.', apply(run) { run.gold += 70; if (nextRandom() < 0.4) { run.hp = Math.max(1, run.hp - 6); return 'A trap snaps! +70 gold, -6 HP.'; } return 'Clean haul: +70 gold.'; } },
      { label: 'Search carefully', desc: 'Gain a random card and a potion.', apply(run) { const id = randomPick(REWARD_POOL); run.deck.push(makeCardInstance(id)); const ok = grantPotion(run, randomPotionId()); return 'You find ' + CARD_LIBRARY[id].name + (ok ? ' and a potion.' : '. Belt full, potion left behind.'); } },
      { label: 'Leave it', desc: 'Nothing happens.', apply() { return 'Not your cart, not your problem.'; } },
    ] },
  { id: 'fairyRing', title: 'The Fairy Ring', variant: 'event',
    text: 'Glowing mushrooms form a perfect ring. Tiny laughter echoes from nowhere.',
    choices: [
      { label: 'Dance in the ring', desc: 'Heal 14 HP and gain 40 gold.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 14); run.gold += 40; return 'The fairies applaud: +14 HP, +40 gold.'; } },
      { label: 'Ask for power', desc: 'Max HP +8, lose 40 gold.', apply(run) { run.maxHp += 8; run.hp += 8; run.gold = Math.max(0, run.gold - 40); return 'Fairy magic toughens you: Max HP +8.'; } },
      { label: 'Step back slowly', desc: 'Nothing happens.', apply() { return 'Wise. Fairy rings are never free.'; } },
    ] },
  { id: 'ancientOak', title: 'The Ancient Oak', variant: 'forest',
    text: 'The oldest tree in the forest opens one slow eye. "Warden. Choose a gift."',
    choices: [
      { label: 'Gift of bark', desc: 'Gain a relic.', apply(run) { const id = sampleUnique(unownedRelicIds(run), 1)[0]; if (id) { grantRelic(run, id); return 'The Oak gives you the ' + RELIC_LIBRARY[id].name + '.'; } run.gold += 80; return 'The Oak shakes loose 80 gold.'; } },
      { label: 'Gift of sap', desc: 'Upgrade 2 random cards.', apply(run) { const pool = run.deck.filter(c => !c.upgraded); sampleUnique(pool, 2).forEach(c => { c.upgraded = true; }); return 'Golden sap hardens your deck: 2 cards upgraded.'; } },
      { label: 'Gift of rest', desc: 'Heal 26 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 26); return 'You nap in the roots. +26 HP.'; } },
    ] },
  { id: 'blightPool', title: 'Pool of Blight', variant: 'boss',
    text: 'Black water bubbles with rot. Something valuable glints at the bottom.',
    choices: [
      { label: 'Reach in', desc: 'Lose 10 HP, gain 110 gold.', apply(run) { run.hp = Math.max(1, run.hp - 10); run.gold += 110; return 'It burns, but the gold is real: +110 gold, -10 HP.'; } },
      { label: 'Purify it', desc: 'Gain a rare card.', apply(run) { const rares = REWARD_POOL.filter(id => CARD_LIBRARY[id].rarity !== 'common'); const id = randomPick(rares); run.deck.push(makeCardInstance(id)); return 'The pool clears. You learn ' + CARD_LIBRARY[id].name + '.'; } },
      { label: 'Walk away', desc: 'Nothing happens.', apply() { return 'Some pools should stay dark.'; } },
    ] },
  { id: 'crystalGrove', title: 'The Crystal Grove', variant: 'river',
    text: 'Crystal antlers grow from the moss, humming with stored moonlight. A stag watches from the mist.',
    choices: [
      { label: 'Take a crystal shard', desc: 'Gain a relic.', apply(run) { const id = sampleUnique(unownedRelicIds(run), 1)[0]; if (id) { grantRelic(run, id); return 'The shard becomes the ' + RELIC_LIBRARY[id].name + '.'; } run.gold += 80; return 'The shard sells for 80 gold.'; } },
      { label: 'Sharpen your deck', desc: 'Upgrade a random card, heal 8 HP.', apply(run) { const c = randomPick(run.deck.filter(x => !x.upgraded)) || run.deck[0]; c.upgraded = true; run.hp = Math.min(run.maxHp, run.hp + 8); return cardDisplayName(c) + ' gleams sharper. +8 HP.'; } },
      { label: 'Bow and leave', desc: 'Gain 45 gold.', apply(run) { run.gold += 45; return 'The stag stamps once. Coins glitter in the moss: +45 gold.'; } },
    ] },
  { id: 'stormTotem', title: 'The Storm Totem', variant: 'elite',
    text: 'A carved totem crackles with bottled lightning. Touch it and the storm answers — for a price.',
    choices: [
      { label: 'Grab the totem', desc: 'Lose 9 HP, gain an epic card.', apply(run) { run.hp = Math.max(1, run.hp - 9); const epics = REWARD_POOL.filter(id => CARD_LIBRARY[id].rarity === 'epic'); const id = randomPick(epics); run.deck.push(makeCardInstance(id)); return 'Lightning teaches you ' + CARD_LIBRARY[id].name + '. -9 HP.'; } },
      { label: 'Offer 60 gold', desc: 'Pay 60 gold, gain 2 potions.', apply(run) { if (run.gold < 60) return 'You cannot afford the storm.'; run.gold -= 60; const a = grantPotion(run, randomPotionId()); const b = grantPotion(run, randomPotionId()); return 'The totem rains brews: ' + (a && b ? '2 potions.' : 'your belt had room for fewer.'); } },
      { label: 'Walk away', desc: 'Nothing happens.', apply() { return 'Thunder grumbles behind you.'; } },
    ] },
  { id: 'bogWitch', title: 'The Bog Witch Hut', variant: 'event',
    text: 'A crooked hut on stilts. The Bog Witch stirs a green cauldron. "Trade, Warden?"',
    choices: [
      { label: 'Trade blood for brew', desc: 'Lose 7 HP, gain a potion and 50 gold.', apply(run) { run.hp = Math.max(1, run.hp - 7); const ok = grantPotion(run, randomPotionId()); run.gold += 50; return ok ? 'She cackles: +1 potion, +50 gold, -7 HP.' : 'Belt full! +50 gold, -7 HP.'; } },
      { label: 'Buy her secret', desc: 'Pay 70 gold, upgrade 2 random cards.', apply(run) { if (run.gold < 70) return 'She shakes her head at your empty purse.'; run.gold -= 70; const pool = run.deck.filter(c => !c.upgraded); sampleUnique(pool, 2).forEach(c => { c.upgraded = true; }); return 'Bog magic hardens 2 of your cards.'; } },
      { label: 'Ask for directions', desc: 'Heal 12 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 12); return 'She feeds you stew and points the way. +12 HP.'; } },
    ] },
];

function showTitleScreen() {
  const showcase = ['comboBloom', 'worldTreeWrath', 'moonShield', 'thornNova'].map(id => cardHtml(makeCardInstance(id), -1)).join('');
  stage.innerHTML =
    '<section class="screen" id="title-screen">' + forestBackground('forest', 777) +
    '<div id="title-logo">VERDANT WARDEN</div>' +
    '<div id="title-tag">48 Cards · 27 Rooms · 22 Foes · 1 Boss · 16 Relics · 9 Events — a 3D parallax roguelike deckbuilder. ' +
    'Alternate card types for Combo Bursts, fight through changing arena weather, dodge killing blows, ' +
    'read every enemy intent, and climb the branching room map to slay the Blight King.</div>' +
    '<div id="title-cards">' + showcase + '</div>' +
    '<div id="title-how">' +
      '<div class="how-box"><b>1. Build your deck</b><br>Win fights, pick 1 of 3 cards, buy relics and potions, upgrade at rest sites.</div>' +
      '<div class="how-box"><b>2. Read the intents</b><br>Every foe shows its next move. Block the slam, punish the buff, stack Poison and Burn.</div>' +
      '<div class="how-box"><b>3. End the run</b><br>Choose your road: battle, elite, shop, rest, treasure, event — the boss room ends it all.</div>' +
    '</div>' +
    '<button class="big-btn" id="start-run-btn">Start a New Run</button>' +
    '<div class="screen-sub">Mouse: click cards, foes, potions and rooms &nbsp;|&nbsp; Keys 1-9 play cards, E ends turn, M map, D deck</div>' +
    '</section>';
  document.getElementById('start-run-btn').addEventListener('click', () => { ensureAudio(); startForestMusic(); startNewRun(); });
  updateHud();
}
function showRoomMap() {
  combat = null;
  const run = game.run;
  const reachable = reachableNodes(run);
  let lines = '';
  run.map.forEach(row => row.forEach(node => {
    const from = nodePosition(node, run.map);
    node.next.forEach(col => {
      const to = nodePosition(run.map[node.row + 1][col], run.map);
      const hot = reachable.includes(run.map[node.row + 1][col]) && (run.currentNode === node || !run.currentNode);
      lines += '<line x1="' + from.x + '" y1="' + from.y + '" x2="' + to.x + '" y2="' + to.y +
        '" stroke="' + (hot ? '#16a34a' : '#a16207') + '" stroke-width="' + (hot ? 1.1 : 0.55) +
        '" stroke-dasharray="' + (hot ? '0' : '1.6 1.2') + '" opacity="0.9"/>';
    });
  }));
  const nodes = run.map.flat().map(node => {
    const pos = nodePosition(node, run.map);
    const cls = 'map-node ' + node.kind + (node.done ? ' done' : '') +
      (reachable.includes(node) ? ' reachable' : '') + (run.currentNode === node ? ' current' : '');
    return '<div class="' + cls + '" style="left:' + pos.x + '%;top:' + pos.y + '%" data-row="' + node.row +
      '" data-col="' + node.col + '" title="' + NODE_STYLE[node.kind].label + '">' + nodeIconSvg(node.kind) +
      '<div class="node-label">' + NODE_STYLE[node.kind].label + '</div></div>';
  }).join('');
  const legend = ['battle', 'elite', 'shop', 'rest', 'treasure', 'event', 'boss'].map(kind =>
    '<div class="legend-item"><span class="legend-dot ' + kind + '">' + nodeIconSvg(kind) + '</span>' + NODE_STYLE[kind].label + '</div>').join('');
  stage.innerHTML =
    '<section class="screen">' + forestBackground('map', 2024) +
    '<div class="screen-title">Choose Your Road — 27 Rooms to the Blight King</div>' +
    '<div class="screen-sub">Glowing rooms are reachable. Battles grow your deck, elites guard relics, events gamble, ' +
    'the boss room at the top ends the run. HP ' + run.hp + '/' + run.maxHp + ' · Gold ' + run.gold + ' · Deck ' + run.deck.length + ' cards · Potions ' + run.potions.length + '/3</div>' +
    '<div id="map-layout"><div id="map-legend"><div class="legend-title">ROOM GUIDE</div>' + legend +
    '<div class="legend-note">Elites drop relics. Rest heals OR upgrades. Shops sell cards, relics, potions and card removal.</div>' +
    '<div class="legend-stats">HP ' + run.hp + '/' + run.maxHp + '<br>Gold ' + run.gold + '<br>Deck ' + run.deck.length + ' cards<br>Relics ' + run.relics.length + '/16<br>Potions ' + run.potions.length + '/3<br>Kills ' + run.kills + '</div></div>' +
    '<div id="map-wrap"><svg id="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>' + nodes + '</div></div></section>';
  stage.querySelectorAll('.map-node.reachable').forEach(el => {
    el.addEventListener('click', () => enterRoom(run.map[Number(el.dataset.row)][Number(el.dataset.col)]));
  });
  updateHud();
}
function enterRoom(node) {
  const run = game.run;
  ensureAudio();
  run.currentNode = node;
  run.roomsCleared++;
  if (node.kind === 'battle') startCombat(run, randomPick(NORMAL_ENCOUNTERS), 'battle');
  else if (node.kind === 'elite') startCombat(run, randomPick(ELITE_ENCOUNTERS), 'elite');
  else if (node.kind === 'boss') startCombat(run, BOSS_ENCOUNTER, 'boss');
  else if (node.kind === 'shop') showShop();
  else if (node.kind === 'rest') showRestSite();
  else if (node.kind === 'treasure') showTreasure();
  else if (node.kind === 'event') showEvent();
  node.done = true;
}
function showCardReward(goldWon, wasElite, potionNote) {
  const run = game.run;
  const choices = sampleUnique(REWARD_POOL, 3).map(id => makeCardInstance(id));
  const relicChoices = wasElite ? sampleUnique(unownedRelicIds(run), 1) : [];
  stage.innerHTML =
    '<section class="screen">' + forestBackground('temple', 555) +
    '<div class="screen-title">Victory! +' + goldWon + ' Gold</div>' +
    '<div class="screen-sub">Choose 1 card to add to your deck (' + run.deck.length + ' cards) — or skip to keep it lean.' +
    (relicChoices.length ? ' The elite also dropped a relic: click it to claim.' : '') + (potionNote || '') + '</div>' +
    '<div class="center-col"><div class="choice-row">' +
    choices.map((card, i) => '<div class="shop-item" data-reward="' + i + '">' + cardHtml(card, -1) + '</div>').join('') +
    relicChoices.map(id => relicOfferHtml(id)).join('') +
    '</div><button class="big-btn" id="skip-reward-btn">Skip Card — Back to Map</button></div></section>';
  let relicClaimed = !relicChoices.length;
  stage.querySelectorAll('[data-reward]').forEach(el => {
    el.addEventListener('click', () => {
      run.deck.push(choices[Number(el.dataset.reward)]);
      sfxCoin(); updateHud();
      if (relicClaimed) showRoomMap(); else showCardReward(goldWon, false);
    });
  });
  const relicEl = stage.querySelector('[data-relic]');
  if (relicEl) relicEl.addEventListener('click', () => {
    grantRelic(run, relicEl.dataset.relic); relicClaimed = true; sfxVictory(); updateHud();
    relicEl.style.opacity = '0.35'; relicEl.style.pointerEvents = 'none';
  });
  document.getElementById('skip-reward-btn').addEventListener('click', showRoomMap);
  updateHud();
}
function relicOfferHtml(relicId, price) {
  const relic = RELIC_LIBRARY[relicId];
  return '<div class="relic-offer" data-relic="' + relicId + '">' +
    '<div class="relic-big">' + relicSvg(relicId) + '</div>' +
    '<div class="relic-name">' + relic.name + '</div><div class="relic-desc">' + relic.desc + '</div>' +
    (price ? '<div class="card-price">' + price + ' gold</div>' : '<div class="card-price">RELIC — click to claim</div>') + '</div>';
}
function potionOfferHtml(potionId, price) {
  const potion = POTION_LIBRARY[potionId];
  return '<div class="relic-offer potion-offer"><div class="relic-big">' + potionSvg(potionId) + '</div>' +
    '<div class="relic-name">' + potion.name + '</div><div class="relic-desc">' + potion.desc + '</div>' +
    '<div class="card-price">' + price + ' gold</div></div>';
}
function showShop() {
  const run = game.run;
  if (!game.shopStock) {
    game.shopStock = {
      cards: sampleUnique(REWARD_POOL, 3).map(id => ({ card: makeCardInstance(id), price: cardPrice(id), sold: false })),
      relic: sampleUnique(unownedRelicIds(run), 1).map(id => ({ id, price: randomInt(130, 180), sold: false }))[0] || null,
      potions: sampleUnique(Object.keys(POTION_LIBRARY), 2).map(id => ({ id, price: POTION_LIBRARY[id].price, sold: false })),
      removePrice: 75,
    };
  }
  const stock = game.shopStock;
  const cardItems = stock.cards.map((item, i) =>
    '<div class="shop-item">' + cardHtml(item.card, -1) +
    '<button class="big-btn shop-buy" data-buy-card="' + i + '"' + (item.sold || run.gold < item.price ? ' disabled' : '') + '>' +
    (item.sold ? 'SOLD' : 'Buy — ' + item.price + ' gold') + '</button></div>').join('');
  const relicItem = stock.relic
    ? '<div class="shop-item">' + relicOfferHtml(stock.relic.id, stock.relic.price) +
      '<button class="big-btn shop-buy" id="buy-relic-btn"' + (stock.relic.sold || run.gold < stock.relic.price ? ' disabled' : '') + '>' +
      (stock.relic.sold ? 'SOLD' : 'Buy Relic') + '</button></div>' : '';
  const potionItems = stock.potions.map((item, i) =>
    '<div class="shop-item">' + potionOfferHtml(item.id, item.price) +
    '<button class="big-btn shop-buy" data-buy-potion="' + i + '"' +
    (item.sold || run.gold < item.price || run.potions.length >= POTION_SLOTS ? ' disabled' : '') + '>' +
    (item.sold ? 'SOLD' : run.potions.length >= POTION_SLOTS ? 'Belt Full' : 'Buy Potion') + '</button></div>').join('');
  stage.innerHTML =
    '<section class="screen">' + forestBackground('shop', 888) +
    '<div class="screen-title">The Hedgehog Merchant</div>' +
    '<div class="screen-sub">You carry ' + run.gold + ' gold · potions ' + run.potions.length + '/3. Cards, a relic, potions, or pay ' +
    stock.removePrice + ' gold to remove a card from your deck forever.</div>' +
    '<div id="shop-layout"><div id="merchant-box">' + merchantSvg() +
    '<div class="merchant-say">"Fine wares, Warden! No refunds, all sales final, mind the thorns."</div></div>' +
    '<div class="center-col shop-col"><div class="shop-shelf">' + cardItems + relicItem + potionItems + '</div>' +
    '<div style="display:flex;gap:16px"><button class="big-btn" id="remove-card-btn"' +
    (run.gold < stock.removePrice ? ' disabled' : '') + '>Remove a Card — ' + stock.removePrice + ' gold</button>' +
    '<button class="big-btn" id="leave-shop-btn">Leave Shop</button></div></div></div></section>';
  stage.querySelectorAll('[data-buy-card]').forEach(btn => btn.addEventListener('click', () => {
    const item = stock.cards[Number(btn.dataset.buyCard)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true; run.deck.push(item.card); sfxCoin(); showShop();
  }));
  const relicBtn = document.getElementById('buy-relic-btn');
  if (relicBtn) relicBtn.addEventListener('click', () => {
    if (stock.relic.sold || run.gold < stock.relic.price) return;
    run.gold -= stock.relic.price; stock.relic.sold = true;
    grantRelic(run, stock.relic.id); sfxVictory(); showShop();
  });
  stage.querySelectorAll('[data-buy-potion]').forEach(btn => btn.addEventListener('click', () => {
    const item = stock.potions[Number(btn.dataset.buyPotion)];
    if (item.sold || run.gold < item.price || !grantPotion(run, item.id)) return;
    run.gold -= item.price; item.sold = true; sfxCoin(); showShop();
  }));
  document.getElementById('remove-card-btn').addEventListener('click', () => showDeckPicker('remove'));
  document.getElementById('leave-shop-btn').addEventListener('click', () => { game.shopStock = null; showRoomMap(); });
  updateHud();
}
function showRestSite() {
  const run = game.run;
  const healAmount = Math.round(run.maxHp * 0.3);
  stage.innerHTML =
    '<section class="screen">' + forestBackground('rest', 999) +
    '<div class="screen-title">A Quiet Clearing — Rest Site</div>' +
    '<div class="screen-sub">The forest lets you breathe. Choose one: rest and heal, or sharpen a card forever. ' +
    'You are at ' + run.hp + '/' + run.maxHp + ' HP with ' + run.deck.length + ' cards.</div>' +
    '<div class="center-col"><div class="rest-options">' +
    '<div class="rest-card" id="rest-heal"><div class="rest-art">' + campfireSvg() + '</div><h3>Rest by the Fire</h3>' +
    '<p>Heal ' + healAmount + ' HP (30% of max).</p></div>' +
    '<div class="rest-card" id="rest-upgrade"><div class="rest-art">' + heroSvg() + '</div><h3>Sharpen a Card</h3>' +
    '<p>Upgrade one card in your deck: more damage, block and healing, forever.</p></div>' +
    '</div></div></section>';
  document.getElementById('rest-heal').addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmount); sfxHeal(); updateHud(); showRoomMap();
  });
  document.getElementById('rest-upgrade').addEventListener('click', () => showDeckPicker('upgrade'));
  updateHud();
}
function showTreasure() {
  const run = game.run;
  const relicId = sampleUnique(unownedRelicIds(run), 1)[0];
  const gold = randomInt(40, 80);
  stage.innerHTML =
    '<section class="screen">' + forestBackground('treasure', 1111) +
    '<div class="screen-title">A Hollow Stump Full of Treasure!</div>' +
    '<div class="screen-sub">+' + gold + ' gold' + (relicId ? ' and a relic gleams inside. Click it to claim.' : '.') + '</div>' +
    '<div class="center-col"><div class="treasure-row"><div class="treasure-chest">' + chestSvg() + '</div>' +
    (relicId ? relicOfferHtml(relicId) : '') + '</div>' +
    '<button class="big-btn" id="treasure-leave-btn">Take the Gold and Go</button></div></section>';
  run.gold += gold; sfxCoin();
  const relicEl = stage.querySelector('[data-relic]');
  if (relicEl) relicEl.addEventListener('click', () => {
    grantRelic(run, relicId); sfxVictory(); updateHud();
    relicEl.style.opacity = '0.35'; relicEl.style.pointerEvents = 'none';
  });
  document.getElementById('treasure-leave-btn').addEventListener('click', showRoomMap);
  updateHud();
}
function showEvent() {
  const run = game.run;
  const event = randomPick(EVENT_LIBRARY);
  stage.innerHTML =
    '<section class="screen">' + forestBackground(event.variant, 3000 + run.roomsCleared * 71) +
    '<div class="screen-title">Mystery Event — ' + event.title + '</div>' +
    '<div class="screen-sub">' + event.text + '</div>' +
    '<div class="center-col"><div class="event-choices" id="event-choices">' +
    event.choices.map((choice, i) =>
      '<div class="rest-card event-card" data-event-choice="' + i + '"><h3>' + choice.label + '</h3><p>' + choice.desc + '</p></div>').join('') +
    '</div><div id="event-result"></div></div></section>';
  stage.querySelectorAll('[data-event-choice]').forEach(el => el.addEventListener('click', () => {
    const result = event.choices[Number(el.dataset.eventChoice)].apply(run);
    sfxVictory(); updateHud();
    document.getElementById('event-choices').style.display = 'none';
    document.getElementById('event-result').innerHTML =
      '<div class="stats-panel">' + result + '<br>HP ' + run.hp + '/' + run.maxHp + ' · Gold ' + run.gold +
      ' · Deck ' + run.deck.length + ' · Relics ' + run.relics.length + ' · Potions ' + run.potions.length + '/3</div>' +
      '<button class="big-btn" id="event-leave-btn" style="margin-top:14px">Back to the Map</button>';
    document.getElementById('event-leave-btn').addEventListener('click', showRoomMap);
  }));
  updateHud();
}
function showDeckPicker(mode) {
  const run = game.run;
  const title = mode === 'upgrade' ? 'Choose a Card to Upgrade' : 'Choose a Card to Remove';
  stage.innerHTML =
    '<section class="screen">' + forestBackground('rest', 1212) +
    '<div class="screen-title">' + title + '</div>' +
    '<div class="screen-sub">Your deck holds ' + run.deck.length + ' cards. Click one.</div>' +
    '<div class="deck-grid">' + run.deck.map((card, i) =>
      '<div data-pick="' + i + '">' + cardHtml(card, -1) + '</div>').join('') + '</div></section>';
  stage.querySelectorAll('[data-pick]').forEach(el => el.addEventListener('click', () => {
    const idx = Number(el.dataset.pick);
    if (mode === 'upgrade') { run.deck[idx].upgraded = true; sfxVictory(); showRoomMap(); }
    else {
      run.deck.splice(idx, 1);
      run.gold -= game.shopStock.removePrice;
      game.shopStock.removePrice += 25;
      sfxCoin(); showShop();
    }
    updateHud();
  }));
  updateHud();
}
function showDeckViewer() {
  const run = game.run;
  openOverlay('<h2>Your Deck — ' + run.deck.length + ' cards</h2>' +
    '<div class="deck-grid" style="padding:4px">' +
    run.deck.map(card => cardHtml(card, -1)).join('') + '</div>' +
    '<button class="big-btn" id="overlay-close-btn">Close</button>');
  document.getElementById('overlay-close-btn').addEventListener('click', closeOverlay);
}
function finishRun(won) {
  const run = game.run;
  combat = null;
  if (won) sfxVictory(); else sfxDefeat();
  const deckList = run.deck.map(c => cardDisplayName(c)).join(', ');
  stage.innerHTML =
    '<section class="screen">' + forestBackground(won ? 'forest' : 'boss', 4242) +
    '<div class="screen-title">' +
    (won ? 'THE BLIGHT KING FALLS — THE FOREST BREATHES AGAIN!' : 'THE WARDEN FALLS... THE BLIGHT SPREADS') + '</div>' +
    '<div class="screen-sub">' + (won ? 'You ended the run in the boss room and saved the Verdant Forest.'
      : 'Your deck returns to the soil. A new seed, a new run.') + '</div>' +
    '<div class="center-col"><div class="end-hero">' + (won ? heroSvg() : enemySvg('blightKing')) + '</div>' +
    '<div class="stats-panel">' +
    'Rooms cleared: <b>' + run.roomsCleared + '/27</b> &nbsp; Enemies defeated: <b>' + run.kills + '</b><br>' +
    'Gold gathered: <b>' + run.gold + '</b> &nbsp; Relics held: <b>' + run.relics.length + '/16</b> &nbsp; ' +
    'Final HP: <b>' + Math.max(0, run.hp) + '/' + run.maxHp + '</b><br>' +
    'Final deck (' + run.deck.length + ' cards): ' + deckList + '</div>' +
    '<button class="big-btn" id="again-btn">Start a New Run</button></div></section>';
  document.getElementById('again-btn').addEventListener('click', () => { ensureAudio(); startNewRun(); });
  updateHud();
}
