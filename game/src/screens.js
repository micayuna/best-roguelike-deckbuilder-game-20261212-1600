// Non-combat screens: title, room map, card reward, shop, rest site,
// treasure, deck viewer and the run summary.
'use strict';
function showTitleScreen() {
  const showcase = ['thornSlash', 'sporeCloud', 'mightyOak', 'riverSong'].map(id => cardHtml(makeCardInstance(id), -1)).join('');
  stage.innerHTML =
    '<section class="screen" id="title-screen">' +
    '<div id="title-logo">VERDANT<br>WARDEN</div>' +
    '<div id="title-tag">A roguelike deckbuilder: grow a deck of thorns, venom and sunlight, ' +
    'read every enemy intent, and climb the branching room map to slay the Blight King.</div>' +
    '<div id="title-cards">' + showcase + '</div>' +
    '<div id="title-how">' +
      '<div class="how-box"><b>1. Build your deck</b><br>Win fights, pick 1 of 3 cards, buy relics, upgrade at rest sites.</div>' +
      '<div class="how-box"><b>2. Read the intents</b><br>Every enemy shows its next move. Block the slam, punish the buff.</div>' +
      '<div class="how-box"><b>3. End the run</b><br>Choose your road on the map. The boss room at the top ends it all.</div>' +
    '</div>' +
    '<button class="big-btn" id="start-run-btn">Start a New Run</button>' +
    '<div class="screen-sub">Mouse: click cards and rooms &nbsp;|&nbsp; Keys 1-9 play cards, E ends turn, M map, D deck</div>' +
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
        '" stroke-dasharray="' + (hot ? '0' : '1.6 1.2') + '" opacity="0.85"/>';
    });
  }));
  const nodes = run.map.flat().map(node => {
    const pos = nodePosition(node, run.map);
    const style = NODE_STYLE[node.kind];
    const cls = 'map-node ' + node.kind + (node.done ? ' done' : '') +
      (reachable.includes(node) ? ' reachable' : '') + (run.currentNode === node ? ' current' : '');
    return '<div class="' + cls + '" style="left:' + pos.x + '%;top:' + pos.y + '%" data-row="' + node.row +
      '" data-col="' + node.col + '" title="' + style.label + '"><div class="node-icon">' + style.icon +
      '</div><div class="node-label">' + style.label + '</div></div>';
  }).join('');
  stage.innerHTML =
    '<section class="screen"><div class="screen-title">Choose Your Road Through the Forest</div>' +
    '<div class="screen-sub">Glowing rooms are reachable. Battles grow your deck, elites guard relics, ' +
    'the Blight King waits in the boss room at the top — that room ends the run.</div>' +
    '<div id="map-wrap"><svg id="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>' + nodes + '</div></section>';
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
  else if (node.kind === 'boss') startCombat(run, ['blightKing'], 'boss');
  else if (node.kind === 'shop') showShop();
  else if (node.kind === 'rest') showRestSite();
  else if (node.kind === 'treasure') showTreasure();
  node.done = true;
}
function showCardReward(goldWon, wasElite) {
  const run = game.run;
  const choices = sampleUnique(REWARD_POOL, 3).map(id => makeCardInstance(id));
  const relicChoices = wasElite ? sampleUnique(unownedRelicIds(run), 1) : [];
  stage.innerHTML =
    '<section class="screen"><div class="screen-title">Victory! +' + goldWon + ' Gold</div>' +
    '<div class="screen-sub">Choose 1 card to add to your deck (' + run.deck.length + ' cards) — or skip to keep it lean.' +
    (relicChoices.length ? ' The elite also dropped a relic: click it to claim.' : '') + '</div>' +
    '<div class="center-col"><div class="choice-row">' +
    choices.map((card, i) => '<div class="shop-item" data-reward="' + i + '">' + cardHtml(card, -1) + '</div>').join('') +
    relicChoices.map(id => relicOfferHtml(id)).join('') +
    '</div><button class="big-btn" id="skip-reward-btn">Skip Card</button></div></section>';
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
    '<div class="relic-big" style="background:' + relic.color + '">' + relic.icon + '</div>' +
    '<div class="relic-name">' + relic.name + '</div><div class="relic-desc">' + relic.desc + '</div>' +
    (price ? '<div class="card-price">' + price + ' gold</div>' : '<div class="card-price">RELIC — click to claim</div>') + '</div>';
}
function showShop() {
  const run = game.run;
  if (!game.shopStock) {
    game.shopStock = {
      cards: sampleUnique(REWARD_POOL, 3).map(id => ({ card: makeCardInstance(id), price: cardPrice(id), sold: false })),
      relic: sampleUnique(unownedRelicIds(run), 1).map(id => ({ id, price: randomInt(130, 180), sold: false }))[0] || null,
      removePrice: 75,
    };
  }
  const stock = game.shopStock;
  const cardItems = stock.cards.map((item, i) =>
    '<div class="shop-item">' + cardHtml(item.card, -1) +
    '<button class="big-btn" data-buy-card="' + i + '"' + (item.sold || run.gold < item.price ? ' disabled' : '') + '>' +
    (item.sold ? 'SOLD' : 'Buy — ' + item.price + ' gold') + '</button></div>').join('');
  const relicItem = stock.relic
    ? '<div class="shop-item">' + relicOfferHtml(stock.relic.id, stock.relic.price) +
      '<button class="big-btn" id="buy-relic-btn"' + (stock.relic.sold || run.gold < stock.relic.price ? ' disabled' : '') + '>' +
      (stock.relic.sold ? 'SOLD' : 'Buy Relic') + '</button></div>' : '';
  stage.innerHTML =
    '<section class="screen"><div class="screen-title">The Hedgehog Merchant</div>' +
    '<div class="screen-sub">You carry ' + run.gold + ' gold. Cards, a relic, or pay ' + stock.removePrice +
    ' gold to remove a card from your deck forever.</div>' +
    '<div class="center-col"><div class="shop-shelf">' + cardItems + relicItem + '</div>' +
    '<div style="display:flex;gap:16px"><button class="big-btn" id="remove-card-btn"' +
    (run.gold < stock.removePrice ? ' disabled' : '') + '>Remove a Card — ' + stock.removePrice + ' gold</button>' +
    '<button class="big-btn" id="leave-shop-btn">Leave Shop</button></div></div></section>';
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
  document.getElementById('remove-card-btn').addEventListener('click', () => showDeckPicker('remove'));
  document.getElementById('leave-shop-btn').addEventListener('click', () => { game.shopStock = null; showRoomMap(); });
  updateHud();
}
function showRestSite() {
  const run = game.run;
  const healAmount = Math.round(run.maxHp * 0.3);
  stage.innerHTML =
    '<section class="screen"><div class="screen-title">A Quiet Clearing</div>' +
    '<div class="screen-sub">The forest lets you breathe. Choose one: rest and heal, or sharpen a card forever.</div>' +
    '<div class="center-col"><div class="rest-options">' +
    '<div class="rest-card" id="rest-heal"><div class="rest-icon">+</div><h3>Rest</h3>' +
    '<p>Heal ' + healAmount + ' HP (30% of max). You are at ' + run.hp + '/' + run.maxHp + ' HP.</p></div>' +
    '<div class="rest-card" id="rest-upgrade"><div class="rest-icon">^</div><h3>Sharpen</h3>' +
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
    '<section class="screen"><div class="screen-title">A Hollow Stump Full of Treasure!</div>' +
    '<div class="screen-sub">+' + gold + ' gold' + (relicId ? ' and a relic gleams inside. Click it to claim.' : '.') + '</div>' +
    '<div class="center-col">' + (relicId ? '<div class="choice-row">' + relicOfferHtml(relicId) + '</div>' : '') +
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
function showDeckPicker(mode) {
  const run = game.run;
  const title = mode === 'upgrade' ? 'Choose a Card to Upgrade' : 'Choose a Card to Remove';
  stage.innerHTML =
    '<section class="screen"><div class="screen-title">' + title + '</div>' +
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
  if (won) sfxVictory(); else sfxDefeat();
  const deckList = run.deck.map(c => cardDisplayName(c)).join(', ');
  stage.innerHTML =
    '<section class="screen"><div class="screen-title">' +
    (won ? 'THE BLIGHT KING FALLS — THE FOREST BREATHES AGAIN!' : 'THE WARDEN FALLS... THE BLIGHT SPREADS') + '</div>' +
    '<div class="screen-sub">' + (won ? 'You ended the run in the boss room and saved the Verdant Forest.'
      : 'Your deck returns to the soil. A new seed, a new run.') + '</div>' +
    '<div class="center-col"><div class="stats-panel">' +
    'Rooms cleared: <b>' + run.roomsCleared + '</b> &nbsp; Enemies defeated: <b>' + run.kills + '</b><br>' +
    'Gold gathered: <b>' + run.gold + '</b> &nbsp; Relics held: <b>' + run.relics.length + '</b> &nbsp; ' +
    'Final HP: <b>' + Math.max(0, run.hp) + '/' + run.maxHp + '</b><br>' +
    'Final deck (' + run.deck.length + ' cards): ' + deckList + '</div>' +
    '<button class="big-btn" id="again-btn">Start a New Run</button></div></section>';
  document.getElementById('again-btn').addEventListener('click', () => { ensureAudio(); startNewRun(); });
  updateHud();
}
