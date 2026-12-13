// The branching room map: 27 rooms in 9 rows of choices that funnel into
// the boss room, which ends the run. Node kinds: battle, elite, shop,
// rest, treasure, event, boss.
'use strict';
const MAP_ROWS = 9;
const MAP_ROW_COUNTS = [3, 3, 3, 3, 3, 3, 3, 3, 2]; // 26 rooms + boss = 27
const NODE_STYLE = {
  battle:   { label: 'BATTLE' },
  elite:    { label: 'ELITE' },
  shop:     { label: 'SHOP' },
  rest:     { label: 'REST' },
  treasure: { label: 'TREASURE' },
  event:    { label: 'EVENT' },
  boss:     { label: 'BOSS' },
};
function generateRoomMap() {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row = [];
    for (let i = 0; i < MAP_ROW_COUNTS[r]; i++) row.push({ row: r, col: i, kind: pickNodeKind(r, i), done: false, next: [] });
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
    below.forEach((node, j) => {
      if (!here.some(n => n.next.includes(j))) {
        const from = here[Math.min(here.length - 1, Math.round(j * (here.length - 1) / Math.max(1, below.length - 1)))];
        from.next = [...new Set([...from.next, j])].sort((a, b) => a - b);
      }
    });
  }
  return rows;
}
function pickNodeKind(row, col) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return col === 0 ? 'rest' : 'shop';
  if (row === 2 && col === 1) return 'event';
  if (row === 4 && col === 1) return 'treasure';
  if (row === 5 && col === 0) return 'event';
  const roll = nextRandom();
  if (roll < 0.42) return 'battle';
  if (roll < 0.56) return 'elite';
  if (roll < 0.68) return 'shop';
  if (roll < 0.80) return 'rest';
  if (roll < 0.90) return 'event';
  return 'treasure';
}
function nodePosition(node, rows) {
  const row = rows[node.row];
  const x = 50 + (node.col - (row.length - 1) / 2) * 27 + (node.row % 2 ? 3 : -3);
  const y = 90 - (79 * node.row) / MAP_ROWS;
  return { x, y };
}
function reachableNodes(run) {
  if (!run.currentNode) return run.map[0];
  return run.currentNode.next.map(col => run.map[run.currentNode.row + 1][col]);
}
