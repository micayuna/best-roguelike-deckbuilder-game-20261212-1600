// The branching room map: 8 rows of choices that funnel into the boss room,
// which ends the run. Node kinds: battle, elite, shop, rest, treasure, boss.
'use strict';
const MAP_ROWS = 8;
const NODE_STYLE = {
  battle:   { icon: 'X', label: 'BATTLE' },
  elite:    { icon: 'E', label: 'ELITE' },
  shop:     { icon: '$', label: 'SHOP' },
  rest:     { icon: 'Z', label: 'REST' },
  treasure: { icon: 'T', label: 'TREASURE' },
  boss:     { icon: 'K', label: 'BOSS' },
};
function generateRoomMap() {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : randomInt(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) row.push({ row: r, col: i, kind: pickNodeKind(r), done: false, next: [] });
    rows.push(row);
  }
  const boss = { row: MAP_ROWS, col: 0, kind: 'boss', done: false, next: [] };
  rows.push([boss]);
  for (let r = 0; r < MAP_ROWS; r++) {
    const here = rows[r], below = rows[r + 1];
    here.forEach((node, i) => {
      const targets = new Set();
      const nearest = Math.round(i * (below.length - 1) / Math.max(1, here.length - 1));
      targets.add(Math.min(below.length - 1, Math.max(0, nearest)));
      if (nextRandom() < 0.55) targets.add(randomInt(0, below.length - 1));
      node.next = [...targets].sort((a, b) => a - b);
    });
    // guarantee every node below is reachable from somewhere
    below.forEach((node, j) => {
      if (!here.some(n => n.next.includes(j))) {
        const from = here[Math.min(here.length - 1, Math.round(j * (here.length - 1) / Math.max(1, below.length - 1)))];
        from.next = [...new Set([...from.next, j])].sort((a, b) => a - b);
      }
    });
  }
  return rows;
}
function pickNodeKind(row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return randomPick(['rest', 'rest', 'shop']);
  const roll = nextRandom();
  if (roll < 0.48) return 'battle';
  if (roll < 0.63) return 'elite';
  if (roll < 0.76) return 'shop';
  if (roll < 0.88) return 'rest';
  return 'treasure';
}
function nodePosition(node, rows) {
  const row = rows[node.row];
  const x = 50 + (node.col - (row.length - 1) / 2) * 23 + (node.row % 2 ? 3 : -3);
  const y = 90 - (82 * node.row) / MAP_ROWS;
  return { x, y };
}
function reachableNodes(run) {
  if (!run.currentNode) return run.map[0];
  return run.currentNode.next.map(col => run.map[run.currentNode.row + 1][col]);
}
