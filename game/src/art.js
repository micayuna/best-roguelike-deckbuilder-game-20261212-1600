// All artwork is drawn from code as inline SVG: FIVE parallax depth
// layers per room variant (sky/moon, far ruins, mid canopy, ground/river,
// foreground framing) that drift at different speeds with the mouse,
// hand-shaped hero/enemy characters with outlines and rim light, card
// illustrations, relic/potion/node icons. No images, no emoji, no letters.
'use strict';
function artRng(seed) { let s = (seed >>> 0) || 7; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const BG_PALETTES = {
  forest:  { sky: ['#1e3a8a', '#0ea5e9', '#a7f3d0'], far: '#14532d', mid: '#166534', near: '#052e16', ground: '#14532d', accent: '#fde047', moon: '#fef9c3', fog: '#d9f99d' },
  temple:  { sky: ['#312e81', '#7c3aed', '#fda4af'], far: '#3b0764', mid: '#581c87', near: '#1e1b4b', ground: '#365314', accent: '#fbbf24', moon: '#fef3c7', fog: '#e9d5ff' },
  river:   { sky: ['#0c4a6e', '#0284c7', '#99f6e4'], far: '#134e4a', mid: '#0f766e', near: '#042f2e', ground: '#115e59', accent: '#67e8f9', moon: '#ecfeff', fog: '#a5f3fc' },
  elite:   { sky: ['#4a044e', '#a21caf', '#f0abfc'], far: '#581c87', mid: '#701a75', near: '#2e1065', ground: '#3b0764', accent: '#f0abfc', moon: '#fae8ff', fog: '#f5d0fe' },
  boss:    { sky: ['#1a0505', '#7f1d1d', '#ea580c'], far: '#450a0a', mid: '#7f1d1d', near: '#180202', ground: '#292524', accent: '#fb923c', moon: '#fecaca', fog: '#fca5a5' },
  shop:    { sky: ['#78350f', '#f59e0b', '#fef3c7'], far: '#713f12', mid: '#92400e', near: '#451a03', ground: '#365314', accent: '#fde047', moon: '#fff7ed', fog: '#fde68a' },
  rest:    { sky: ['#042f2e', '#0d9488', '#ccfbf1'], far: '#134e4a', mid: '#115e59', near: '#022c22', ground: '#14532d', accent: '#5eead4', moon: '#f0fdfa', fog: '#99f6e4' },
  event:   { sky: ['#1e1b4b', '#6d28d9', '#c4b5fd'], far: '#312e81', mid: '#4c1d95', near: '#170f33', ground: '#1a2e05', accent: '#c4b5fd', moon: '#ede9fe', fog: '#ddd6fe' },
  treasure:{ sky: ['#713f12', '#eab308', '#fef9c3'], far: '#854d0e', mid: '#a16207', near: '#422006', ground: '#365314', accent: '#fde047', moon: '#fefce8', fog: '#fde68a' },
  map:     { sky: ['#0b3d20', '#16a34a', '#bbf7d0'], far: '#14532d', mid: '#15803d', near: '#052e16', ground: '#166534', accent: '#fde047', moon: '#fef9c3', fog: '#bbf7d0' },
};
function treeSvg(x, y, s, color, rnd) {
  let leaves = '';
  for (let i = 0; i < 7; i++) leaves += '<circle cx="' + (x + (rnd() - .5) * 90 * s) + '" cy="' + (y - 120 * s + (rnd() - .5) * 70 * s) + '" r="' + ((26 + rnd() * 30) * s) + '" fill="' + color + '" opacity="' + (0.75 + rnd() * 0.25) + '"/>';
  return '<path d="M' + (x - 13 * s) + ' ' + y + ' Q' + (x - 6 * s) + ' ' + (y - 90 * s) + ' ' + (x - 34 * s) + ' ' + (y - 150 * s) +
    ' L' + (x - 8 * s) + ' ' + (y - 108 * s) + ' L' + x + ' ' + (y - 168 * s) + ' L' + (x + 10 * s) + ' ' + (y - 106 * s) +
    ' L' + (x + 38 * s) + ' ' + (y - 146 * s) + ' Q' + (x + 8 * s) + ' ' + (y - 84 * s) + ' ' + (x + 14 * s) + ' ' + y + ' Z" fill="' + color + '"/>' + leaves;
}
function mushroomSvg(x, y, s, cap) {
  return '<g><ellipse cx="' + x + '" cy="' + (y - 16 * s) + '" rx="' + 30 * s + '" ry="' + 22 * s + '" fill="' + cap + '" opacity="0.28"/>' +
    '<path d="M' + (x - 7 * s) + ' ' + y + ' L' + (x - 5 * s) + ' ' + (y - 22 * s) + ' L' + (x + 5 * s) + ' ' + (y - 22 * s) + ' L' + (x + 7 * s) + ' ' + y + ' Z" fill="#fef3c7"/>' +
    '<path d="M' + (x - 26 * s) + ' ' + (y - 20 * s) + ' Q' + x + ' ' + (y - 52 * s) + ' ' + (x + 26 * s) + ' ' + (y - 20 * s) + ' Q' + x + ' ' + (y - 12 * s) + ' ' + (x - 26 * s) + ' ' + (y - 20 * s) + ' Z" fill="' + cap + '"/>' +
    '<circle cx="' + (x - 11 * s) + '" cy="' + (y - 30 * s) + '" r="' + 4 * s + '" fill="#fff7ed"/><circle cx="' + (x + 8 * s) + '" cy="' + (y - 36 * s) + '" r="' + 3.4 * s + '" fill="#fff7ed"/>' +
    '<circle cx="' + (x + 15 * s) + '" cy="' + (y - 25 * s) + '" r="' + 2.6 * s + '" fill="#fff7ed"/></g>';
}
function torchSvg(x, y, s) {
  return '<g><rect x="' + (x - 4 * s) + '" y="' + y + '" width="' + 8 * s + '" height="' + 74 * s + '" rx="' + 3 * s + '" fill="#713f12"/>' +
    '<path d="M' + (x - 13 * s) + ' ' + y + ' L' + (x + 13 * s) + ' ' + y + ' L' + (x + 8 * s) + ' ' + (y + 16 * s) + ' L' + (x - 8 * s) + ' ' + (y + 16 * s) + ' Z" fill="#44403c"/>' +
    '<ellipse cx="' + x + '" cy="' + (y - 22 * s) + '" rx="' + 34 * s + '" ry="' + 40 * s + '" fill="#f59e0b" opacity="0.30"/>' +
    '<path class="flame" d="M' + x + ' ' + (y - 52 * s) + ' Q' + (x + 16 * s) + ' ' + (y - 24 * s) + ' ' + (x + 9 * s) + ' ' + (y - 4 * s) + ' Q' + x + ' ' + (y + 4 * s) + ' ' + (x - 9 * s) + ' ' + (y - 4 * s) + ' Q' + (x - 16 * s) + ' ' + (y - 26 * s) + ' ' + x + ' ' + (y - 52 * s) + ' Z" fill="#f97316"/>' +
    '<path class="flame f2" d="M' + x + ' ' + (y - 36 * s) + ' Q' + (x + 9 * s) + ' ' + (y - 18 * s) + ' ' + (x + 5 * s) + ' ' + (y - 4 * s) + ' Q' + x + ' ' + (y + 1 * s) + ' ' + (x - 5 * s) + ' ' + (y - 4 * s) + ' Q' + (x - 9 * s) + ' ' + (y - 20 * s) + ' ' + x + ' ' + (y - 36 * s) + ' Z" fill="#fde047"/></g>';
}
function forestBackground(variant, seed) {
  const p = BG_PALETTES[variant] || BG_PALETTES.forest;
  const rnd = artRng(seed || 1234);
  const gid = variant + '-' + (seed || 0);
  const DEFS = '<defs>' +
    '<linearGradient id="sky' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky[0] + '"/><stop offset="0.55" stop-color="' + p.sky[1] + '"/><stop offset="1" stop-color="' + p.sky[2] + '"/></linearGradient>' +
    '<radialGradient id="glow' + gid + '"><stop offset="0" stop-color="' + p.moon + '" stop-opacity="0.95"/><stop offset="0.45" stop-color="' + p.moon + '" stop-opacity="0.35"/><stop offset="1" stop-color="' + p.moon + '" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="vig' + gid + '" cx="0.5" cy="0.42" r="0.85"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.42"/></radialGradient>' +
    '<linearGradient id="river' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0369a1"/><stop offset="0.5" stop-color="#38bdf8"/><stop offset="1" stop-color="#075985"/></linearGradient></defs>';
  const L = { sky: '', far: '', mid: '', ground: '', fore: '' };
  let s = '';
  s += '<rect width="1280" height="720" fill="url(#sky' + gid + ')"/>';
  for (let i = 0; i < 90; i++) s += '<circle class="star" cx="' + (rnd() * 1280) + '" cy="' + (rnd() * 330) + '" r="' + (0.8 + rnd() * 2.1) + '" fill="#fff" opacity="' + (0.35 + rnd() * 0.65) + '" style="animation-delay:' + (rnd() * 3) + 's"/>';
  const moonX = variant === 'boss' ? 640 : 1010, moonY = variant === 'boss' ? 128 : 112;
  s += '<circle cx="' + moonX + '" cy="' + moonY + '" r="150" fill="url(#glow' + gid + ')"/>' +
    '<circle cx="' + moonX + '" cy="' + moonY + '" r="58" fill="' + p.moon + '"/>' +
    '<circle cx="' + (moonX - 20) + '" cy="' + (moonY - 14) + '" r="11" fill="#00000018"/><circle cx="' + (moonX + 24) + '" cy="' + (moonY + 18) + '" r="8" fill="#00000018"/><circle cx="' + (moonX + 6) + '" cy="' + (moonY - 30) + '" r="6" fill="#00000014"/>';
  for (let i = 0; i < 7; i++) { const cx = rnd() * 1280, cy = 40 + rnd() * 170, w = 90 + rnd() * 150;
    s += '<g fill="#ffffff" opacity="' + (0.16 + rnd() * 0.2) + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + w + '" ry="' + (15 + rnd() * 13) + '"/><ellipse cx="' + (cx + w * .45) + '" cy="' + (cy - 12) + '" rx="' + w * .55 + '" ry="17"/><ellipse cx="' + (cx - w * .45) + '" cy="' + (cy - 6) + '" rx="' + w * .5 + '" ry="14"/></g>'; }
  // god rays slanting from the moon through the canopy
  for (let i = 0; i < 5; i++) {
    const rx = moonX - 340 + i * 150;
    s += '<polygon class="godray" points="' + rx + ',0 ' + (rx + 62) + ',0 ' + (rx + 300) + ',720 ' + (rx + 150) + ',720" fill="' + p.moon + '" opacity="' + (0.05 + (i % 3) * 0.025) + '" style="animation-delay:' + (i * 1.3) + 's"/>';
  }
  L.sky = s; s = '';
  // distant peaks + far tree line
  s += '<path d="M0 430 L150 300 L300 415 L470 285 L640 420 L810 295 L980 418 L1130 310 L1280 425 L1280 720 L0 720 Z" fill="' + p.far + '" opacity="0.72"/>';
  for (let i = 0; i < 11; i++) s += treeSvg(40 + i * 122 + rnd() * 40, 500, 0.85 + rnd() * 0.5, p.far, rnd);
  // temple ruins, centre stage
  const stone = variant === 'boss' ? '#44403c' : '#a8a29e', stoneD = variant === 'boss' ? '#292524' : '#78716c';
  s += '<g><path d="M430 500 L850 500 L890 545 L390 545 Z" fill="' + stoneD + '"/>' +
    '<path d="M465 470 L815 470 L845 502 L435 502 Z" fill="' + stone + '"/>' +
    '<path d="M500 442 L780 442 L805 472 L475 472 Z" fill="' + stoneD + '"/>';
  [520, 590, 690, 760].forEach((px, i) => {
    const h = i === 1 ? 118 : 168;
    s += '<rect x="' + (px - 17) + '" y="' + (442 - h) + '" width="34" height="' + h + '" fill="' + stone + '"/>' +
      '<rect x="' + (px - 22) + '" y="' + (442 - h - 12) + '" width="44" height="14" fill="' + stoneD + '"/>' +
      '<rect x="' + (px - 22) + '" y="430" width="44" height="14" fill="' + stoneD + '"/>' +
      '<path d="M' + (px - 8) + ' ' + (442 - h) + ' L' + (px - 8) + ' 442 M' + (px + 8) + ' ' + (442 - h) + ' L' + (px + 8) + ' 442" stroke="' + stoneD + '" stroke-width="3" opacity="0.6"/>' +
      '<path d="M' + (px - 17) + ' ' + (442 - h + 26) + ' Q' + (px + 20) + ' ' + (442 - h + 60) + ' ' + (px - 12) + ' ' + (442 - h + 104) + '" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="' + (px + 14) + '" cy="' + (442 - h + 58) + '" r="8" fill="#22c55e"/><circle cx="' + (px - 14) + '" cy="' + (442 - h + 96) + '" r="7" fill="#4ade80"/>';
  });
  s += '<path d="M478 262 L802 262 L828 292 L452 292 Z" fill="' + stoneD + '"/>' +
    '<path d="M505 262 L640 196 L775 262 Z" fill="' + stone + '"/>' +
    '<circle cx="640" cy="238" r="17" fill="' + p.accent + '"/><circle cx="640" cy="238" r="26" fill="none" stroke="' + p.accent + '" stroke-width="4" opacity="0.7"/>' +
    '<path d="M600 442 L600 340 Q640 308 680 340 L680 442 Z" fill="#0c0a09"/>' +
    '<path d="M612 442 L612 352 Q640 328 668 352 L668 442 Z" fill="' + p.accent + '" opacity="0.85"/>' +
    '<path d="M640 352 L640 442 M612 392 L668 392" stroke="#0c0a09" stroke-width="6" opacity="0.55"/>' +
    '<rect x="330" y="368" width="30" height="128" fill="' + stone + '" transform="rotate(-5 345 432)"/><rect x="920" y="392" width="30" height="104" fill="' + stone + '" transform="rotate(6 935 444)"/>' +
    '<rect x="300" y="478" width="74" height="26" rx="8" fill="' + stoneD + '" transform="rotate(-9 337 491)"/><rect x="905" y="486" width="66" height="24" rx="8" fill="' + stoneD + '" transform="rotate(7 938 498)"/></g>';
  L.far = s; s = '';
  // mid trees framing + canopy
  s += treeSvg(88, 585, 1.65, p.mid, rnd) + treeSvg(1195, 590, 1.75, p.mid, rnd) + treeSvg(262, 560, 1.15, p.mid, rnd) + treeSvg(1028, 555, 1.2, p.mid, rnd);
  for (let i = 0; i < 34; i++) { const edge = rnd(); const cx = edge < 0.5 ? rnd() * 1280 : (rnd() < 0.5 ? rnd() * 210 : 1070 + rnd() * 210);
    const cy = edge < 0.5 ? -24 + rnd() * 92 : rnd() * 300;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (30 + rnd() * 52) + '" fill="' + (rnd() < 0.5 ? p.mid : p.near) + '" opacity="' + (0.8 + rnd() * 0.2) + '"/>'; }
  for (let i = 0; i < 46; i++) { const cx = rnd() * 1280, cy = rnd() * 130;
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (9 + rnd() * 15) + '" ry="' + (5 + rnd() * 8) + '" fill="' + ['#22c55e', '#4ade80', '#86efac', '#16a34a'][i % 4] + '" opacity="0.9" transform="rotate(' + (rnd() * 90 - 45) + ' ' + cx + ' ' + cy + ')"/>'; }
  // hanging lanterns
  [180, 420, 640, 860, 1100].forEach((lx, i) => { const ly = 118 + (i % 3) * 34;
    s += '<path d="M' + lx + ' 0 L' + lx + ' ' + ly + '" stroke="#292524" stroke-width="3"/>' +
      '<ellipse cx="' + lx + '" cy="' + (ly + 20) + '" rx="30" ry="34" fill="#f59e0b" opacity="0.30"/>' +
      '<rect x="' + (lx - 13) + '" y="' + ly + '" width="26" height="38" rx="9" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>' +
      '<rect x="' + (lx - 7) + '" y="' + (ly + 7) + '" width="14" height="24" rx="6" fill="#fef3c7"/>'; });
  L.mid = s; s = '';
  // ground + river (perspective arena floor: stone rings shrink with depth)
  s += '<path d="M0 540 Q320 505 640 532 Q960 558 1280 528 L1280 720 L0 720 Z" fill="' + p.ground + '"/>' +
    '<ellipse cx="640" cy="612" rx="520" ry="72" fill="#000" opacity="0.16"/>' +
    '<ellipse cx="640" cy="608" rx="470" ry="62" fill="none" stroke="' + p.accent + '" stroke-width="4" opacity="0.35"/>' +
    '<ellipse cx="640" cy="606" rx="360" ry="46" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.22"/>' +
    '<ellipse cx="640" cy="604" rx="245" ry="31" fill="none" stroke="' + p.accent + '" stroke-width="3" opacity="0.28"/>' +
    '<path d="M170 720 L520 548 M1110 720 L760 548 M640 720 L640 552" stroke="#000" stroke-width="5" opacity="0.14"/>' +
    '<path d="M0 648 Q240 618 470 642 Q700 666 930 640 Q1110 622 1280 644 L1280 720 L0 720 Z" fill="url(#river' + gid + ')" opacity="0.92"/>';
  for (let i = 0; i < 30; i++) { const rx = rnd() * 1240, ry = 648 + rnd() * 58;
    s += '<path d="M' + rx + ' ' + ry + ' q' + (18 + rnd() * 42) + ' ' + (rnd() * 6 - 3) + ' ' + (44 + rnd() * 70) + ' 0" stroke="#e0f2fe" stroke-width="' + (2 + rnd() * 2.5) + '" fill="none" opacity="' + (0.35 + rnd() * 0.5) + '" stroke-linecap="round"/>'; }
  s += '<ellipse cx="' + moonX + '" cy="682" rx="90" ry="13" fill="' + p.moon + '" opacity="0.35"/>';
  for (let i = 0; i < 44; i++) { const gx = rnd() * 1280, gy = 548 + rnd() * 96;
    s += '<ellipse cx="' + gx + '" cy="' + gy + '" rx="' + (7 + rnd() * 20) + '" ry="' + (4 + rnd() * 8) + '" fill="' + (rnd() < 0.5 ? '#57534e' : '#78716c') + '" opacity="0.85"/>'; }
  for (let i = 0; i < 70; i++) { const gx = rnd() * 1280, gy = 556 + rnd() * 100, h = 12 + rnd() * 22;
    s += '<path d="M' + gx + ' ' + gy + ' q-5 -' + h + ' -11 -' + (h + 4) + ' M' + gx + ' ' + gy + ' q0 -' + h + ' 2 -' + (h + 7) + ' M' + gx + ' ' + gy + ' q6 -' + h + ' 12 -' + (h + 3) + '" stroke="' + ['#22c55e', '#4ade80', '#16a34a'][i % 3] + '" stroke-width="3" fill="none" stroke-linecap="round"/>'; }
  for (let i = 0; i < 42; i++) { const fx = rnd() * 1280, fy = 560 + rnd() * 92;
    s += '<circle cx="' + fx + '" cy="' + fy + '" r="' + (3 + rnd() * 3.4) + '" fill="' + ['#f472b6', '#facc15', '#fb923c', '#c084fc', '#f8fafc'][i % 5] + '"/><circle cx="' + fx + '" cy="' + fy + '" r="1.6" fill="#fff7ed"/>'; }
  for (let i = 0; i < 9; i++) { const rx = 60 + rnd() * 1160, ry = 585 + rnd() * 55;
    s += '<path d="M' + rx + ' ' + ry + ' q' + (40 + rnd() * 70) + ' ' + (8 + rnd() * 16) + ' ' + (95 + rnd() * 90) + ' ' + (rnd() * 10 - 2) + '" stroke="#451a03" stroke-width="' + (5 + rnd() * 5) + '" fill="none" stroke-linecap="round" opacity="0.75"/>'; }
  const caps = ['#ef4444', '#a855f7', '#06b6d4', '#f97316', '#ec4899'];
  for (let i = 0; i < 16; i++) s += mushroomSvg(30 + rnd() * 1220, 578 + rnd() * 72, 0.55 + rnd() * 0.95, caps[i % 5]);
  s += torchSvg(352, 520, 1) + torchSvg(928, 520, 1) + torchSvg(120, 566, 0.8) + torchSvg(1162, 566, 0.8);
  L.ground = s; s = '';
  // FOREGROUND layer (fastest parallax): giant framing trees, blurred
  // corner leaves, fog, fireflies at mixed depths, falling leaves.
  s += treeSvg(-30, 720, 2.1, p.near, rnd) + treeSvg(1312, 720, 2.15, p.near, rnd);
  for (let i = 0; i < 26; i++) {
    const leftSide = i % 2 === 0;
    const lx = leftSide ? rnd() * 190 - 40 : 1130 + rnd() * 190;
    const ly = rnd() < 0.6 ? rnd() * 240 - 30 : 520 + rnd() * 220;
    s += '<ellipse cx="' + lx + '" cy="' + ly + '" rx="' + (34 + rnd() * 58) + '" ry="' + (16 + rnd() * 26) +
      '" fill="' + p.near + '" opacity="' + (0.55 + rnd() * 0.4) + '" transform="rotate(' + (rnd() * 80 - 40) + ' ' + lx + ' ' + ly + ')"/>';
  }
  for (let i = 0; i < 7; i++) s += '<ellipse class="fogbank" cx="' + (120 + i * 175) + '" cy="' + (492 + (i % 3) * 44) + '" rx="' + (150 + rnd() * 90) + '" ry="' + (17 + rnd() * 13) + '" fill="' + p.fog + '" opacity="' + (0.13 + rnd() * 0.13) + '" style="animation-delay:' + (i * 1.7) + 's"/>';
  for (let i = 0; i < 34; i++) s += '<circle class="firefly" cx="' + (rnd() * 1280) + '" cy="' + (190 + rnd() * 430) + '" r="' + (1.6 + rnd() * 4.2) + '" fill="#fde047" opacity="' + (0.5 + rnd() * 0.5) + '" style="animation-delay:' + (rnd() * 4) + 's;animation-duration:' + (2.6 + rnd() * 2.6) + 's"/>';
  for (let i = 0; i < 18; i++) {
    const lx = rnd() * 1280, ly = rnd() * 620;
    s += '<path class="fall-leaf" d="M' + lx + ' ' + ly + ' q' + (10 + rnd() * 12) + ' ' + (4 + rnd() * 8) + ' ' + (16 + rnd() * 14) + ' ' + (16 + rnd() * 14) +
      ' q-' + (14 + rnd() * 10) + ' -2 -' + (16 + rnd() * 14) + ' -' + (16 + rnd() * 14) + 'Z" fill="' +
      ['#4ade80', '#facc15', '#fb923c', '#a3e635'][i % 4] + '" opacity="0.85" style="animation-delay:' + (rnd() * 6) +
      's;animation-duration:' + (5 + rnd() * 5) + 's"/>';
  }
  s += '<rect width="1280" height="720" fill="url(#vig' + gid + ')"/>';
  L.fore = s;
  const layer = (name, depth, content) =>
    '<div class="parallax-layer pl-' + name + '" style="--depth:' + depth + '">' +
    '<svg class="bg-svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    DEFS + content + '</svg></div>';
  return '<div class="scene-bg">' +
    layer('sky', 5, L.sky) + layer('far', 11, L.far) + layer('mid', 19, L.mid) +
    layer('ground', 29, L.ground) + layer('fore', 44, L.fore) + '</div>';
}

// ---------- Characters ----------
function shadowEllipse() {
  return '<ellipse cx="100" cy="184" rx="68" ry="14" fill="#000" opacity="0.28"/>' +
    '<ellipse cx="100" cy="182" rx="48" ry="10" fill="#000" opacity="0.38"/>';
}
// Soft top-left light + rim glow so every character reads as a shaded 3D form.
function charLight() {
  return '<ellipse cx="72" cy="52" rx="58" ry="66" fill="#ffffff" opacity="0.13"/>' +
    '<path d="M148 34 Q172 92 156 164" stroke="#fef9c3" stroke-width="5" fill="none" opacity="0.35" stroke-linecap="round"/>';
}
function eyes(x1, x2, y, color, r) {
  return '<circle cx="' + x1 + '" cy="' + y + '" r="' + (r || 5) + '" fill="' + color + '"/><circle cx="' + x2 + '" cy="' + y + '" r="' + (r || 5) + '" fill="' + color + '"/>' +
    '<circle cx="' + (x1 + 1.6) + '" cy="' + (y - 1.6) + '" r="1.7" fill="#fff"/><circle cx="' + (x2 + 1.6) + '" cy="' + (y - 1.6) + '" r="1.7" fill="#fff"/>';
}
function heroSvg() {
  return '<svg viewBox="0 0 200 200" class="char-svg">' + shadowEllipse() +
    // flowing layered cape behind the body (depth + motion)
    '<path class="cape-sway" d="M78 58 Q30 84 26 168 Q52 150 66 176 Q58 104 82 70Z" fill="#14532d"/>' +
    '<path class="cape-sway" d="M84 66 Q46 96 44 160 Q62 146 72 168 Q66 108 88 78Z" fill="#166534" opacity="0.9"/>' +
    '<path d="M62 178 Q56 96 78 62 Q100 44 122 62 Q144 96 138 178 Q118 166 100 178 Q82 166 62 178 Z" fill="#15803d"/>' +
    '<path d="M72 178 Q70 108 86 76 L114 76 Q130 108 128 178 Q114 168 100 178 Q86 168 72 178 Z" fill="#16a34a"/>' +
    '<path d="M84 178 L92 104 L108 104 L116 178 Q100 168 84 178 Z" fill="#fef3c7"/>' +
    '<rect x="82" y="122" width="36" height="11" rx="4" fill="#92400e"/><rect x="95" y="123" width="11" height="9" fill="#fbbf24"/>' +
    '<circle cx="100" cy="60" r="27" fill="#fcd9b8"/>' +
    '<path d="M70 66 Q66 26 100 22 Q134 26 130 66 Q122 40 100 40 Q78 40 70 66 Z" fill="#14532d"/>' +
    '<path d="M100 22 Q112 4 128 10 Q122 26 104 28 Z" fill="#22c55e"/><path d="M96 24 Q84 6 68 12 Q76 28 92 28 Z" fill="#4ade80"/>' +
    '<circle cx="76" cy="34" r="6" fill="#f472b6"/><circle cx="124" cy="34" r="6" fill="#facc15"/><circle cx="100" cy="24" r="5" fill="#fb923c"/>' +
    eyes(90, 110, 60, '#1c1917', 4.4) +
    '<path d="M91 74 Q100 80 109 74" stroke="#9a3412" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="80" cy="70" r="5" fill="#fda4af" opacity="0.8"/><circle cx="120" cy="70" r="5" fill="#fda4af" opacity="0.8"/>' +
    '<path d="M74 92 Q48 108 44 136" stroke="#15803d" stroke-width="17" fill="none" stroke-linecap="round"/>' +
    '<circle cx="44" cy="140" r="10" fill="#fcd9b8"/>' +
    '<path d="M126 92 Q148 104 152 128" stroke="#15803d" stroke-width="17" fill="none" stroke-linecap="round"/>' +
    '<path d="M154 186 L146 62" stroke="#713f12" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M146 62 Q128 44 138 26 Q156 34 152 54 Q166 40 178 50 Q170 70 152 66" fill="#22c55e"/>' +
    '<circle cx="150" cy="48" r="13" fill="#fde047"/><circle cx="150" cy="48" r="6" fill="#f59e0b"/>' +
    '<circle cx="134" cy="36" r="7" fill="#f472b6"/><circle cx="168" cy="58" r="7" fill="#c084fc"/>' +
    '<path d="M70 96 Q100 112 130 96 L126 82 Q100 94 74 82 Z" fill="#f59e0b"/>' +
    '<circle cx="100" cy="102" r="8" fill="#22c55e" stroke="#fde047" stroke-width="3"/>' +
    // v3 detail pass: face, hair, armor, gear, boots, glowing staff crystal
    '<path d="M82 50 Q90 45 96 50 M104 50 Q110 45 118 50" stroke="#14532d" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M100 62 Q97 68 101 70" stroke="#d97706" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M76 44 Q82 62 78 78 M124 44 Q118 62 122 78" stroke="#14532d" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M84 108 L116 108 L112 122 L88 122Z" fill="#b45309"/><path d="M88 136 L112 136 L110 150 L90 150Z" fill="#92400e"/>' +
    '<circle cx="100" cy="115" r="4.6" fill="#fde047"/><rect x="72" y="128" width="15" height="17" rx="4" fill="#713f12"/><rect x="114" y="128" width="15" height="17" rx="4" fill="#713f12"/>' +
    '<circle cx="79" cy="136" r="3.4" fill="#f472b6"/><circle cx="121" cy="136" r="3.4" fill="#38bdf8"/>' +
    '<path d="M78 172 L96 172 L98 186 L72 186 Q72 176 78 172Z M104 172 L122 172 Q128 176 128 186 L102 186Z" fill="#451a03"/>' +
    '<circle cx="150" cy="48" r="24" fill="#fde047" opacity="0.28"/><path d="M150 30 L160 48 L150 66 L140 48Z" fill="#fef08a" stroke="#f59e0b" stroke-width="2.6"/>' +
    '<path d="M126 92 Q146 84 158 96 Q144 104 130 102Z" fill="#f97316"/>' +
    charLight() + '</svg>';
}
function enemySvg(id) {
  const inner = {
    brambleImp: '<path d="M55 170 Q48 92 78 66 Q100 52 122 66 Q152 92 145 170 Q122 156 100 170 Q78 156 55 170Z" fill="#65a30d"/>' +
      '<path d="M64 84 L34 44 L74 58 M136 84 L166 44 L126 58" stroke="#365314" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      '<path d="M70 130 L44 158 M130 130 L156 158" stroke="#365314" stroke-width="13" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="132" rx="30" ry="34" fill="#a3e635"/>' + eyes(84, 116, 92, '#fef08a', 7) +
      '<path d="M78 116 Q100 130 122 116 L114 128 L104 118 L96 130 L86 118Z" fill="#fff"/>' +
      '<path d="M60 70 Q80 44 100 66 Q120 44 140 70" stroke="#365314" stroke-width="8" fill="none"/><circle cx="70" cy="58" r="7" fill="#db2777"/><circle cx="130" cy="58" r="7" fill="#db2777"/>',
    stumpBrute: '<path d="M52 178 L60 84 Q100 62 140 84 L148 178 Q124 164 100 178 Q76 164 52 178Z" fill="#92400e"/>' +
      '<path d="M66 92 L62 168 M86 80 L84 170 M114 80 L116 170 M134 92 L138 168" stroke="#713f12" stroke-width="6"/>' +
      '<ellipse cx="100" cy="76" rx="46" ry="17" fill="#d6a35c"/><ellipse cx="100" cy="76" rx="30" ry="10" fill="none" stroke="#92400e" stroke-width="4"/><ellipse cx="100" cy="76" rx="15" ry="5" fill="none" stroke="#92400e" stroke-width="3"/>' +
      '<path d="M58 108 Q24 122 22 154 M142 108 Q176 122 178 154" stroke="#713f12" stroke-width="19" fill="none" stroke-linecap="round"/>' +
      '<circle cx="22" cy="158" r="14" fill="#92400e"/><circle cx="178" cy="158" r="14" fill="#92400e"/>' + eyes(84, 116, 112, '#fde047', 6) +
      '<path d="M76 140 Q100 128 124 140" stroke="#451a03" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M100 62 Q104 38 124 34 Q126 56 106 62Z" fill="#22c55e"/><circle cx="66" cy="64" r="9" fill="#4ade80"/><circle cx="140" cy="66" r="8" fill="#16a34a"/>',
    sporeWitch: '<path d="M58 180 Q66 104 84 82 L116 82 Q134 104 142 180 Q120 168 100 180 Q80 168 58 180Z" fill="#6d28d9"/>' +
      '<circle cx="100" cy="66" r="25" fill="#e9d5ff"/>' + eyes(90, 110, 64, '#7c3aed', 4.6) +
      '<path d="M92 80 Q100 86 108 80" stroke="#581c87" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M34 58 Q100 16 166 58 Q100 76 34 58Z" fill="#9333ea"/><path d="M62 48 Q78 6 116 14 Q132 30 124 50 Q92 60 62 48Z" fill="#a855f7"/>' +
      '<circle cx="86" cy="32" r="7" fill="#f5d0fe"/><circle cx="112" cy="26" r="5" fill="#f5d0fe"/><circle cx="70" cy="46" r="4.6" fill="#f5d0fe"/>' +
      '<path d="M72 104 Q44 116 38 142 M128 104 Q154 94 162 70" stroke="#6d28d9" stroke-width="15" fill="none" stroke-linecap="round"/>' +
      '<path d="M164 128 L158 58" stroke="#713f12" stroke-width="7" stroke-linecap="round"/><circle cx="157" cy="48" r="15" fill="#c084fc"/><circle cx="157" cy="48" r="7" fill="#f5d0fe"/>' +
      '<circle cx="52" cy="150" r="6" fill="#a3e635" opacity="0.9"/><circle cx="140" cy="140" r="5" fill="#a3e635"/><circle cx="100" cy="128" r="7" fill="#f0abfc"/>',
    sawBeetle: '<ellipse cx="100" cy="122" rx="58" ry="50" fill="#b91c1c"/><path d="M100 74 L100 172" stroke="#450a0a" stroke-width="6"/>' +
      '<path d="M52 100 Q100 78 148 100 M48 132 Q100 112 152 132" stroke="#7f1d1d" stroke-width="7" fill="none"/>' +
      '<circle cx="72" cy="108" r="9" fill="#450a0a"/><circle cx="128" cy="108" r="9" fill="#450a0a"/><circle cx="84" cy="146" r="7" fill="#450a0a"/><circle cx="120" cy="146" r="7" fill="#450a0a"/>' +
      '<circle cx="100" cy="66" r="27" fill="#7f1d1d"/>' + eyes(88, 112, 62, '#fde047', 6) +
      '<path d="M76 80 Q52 96 40 84 Q56 70 76 70 M124 80 Q148 96 160 84 Q144 70 124 70" fill="#d6d3d1"/>' +
      '<path d="M84 44 Q70 16 48 12 M116 44 Q130 16 152 12" stroke="#450a0a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="46" cy="12" r="7" fill="#ef4444"/><circle cx="154" cy="12" r="7" fill="#ef4444"/>' +
      '<path d="M52 150 L24 172 M66 164 L46 186 M148 150 L176 172 M134 164 L154 186" stroke="#450a0a" stroke-width="9" stroke-linecap="round"/>',
    mossGolem: '<path d="M48 178 L56 96 Q58 62 100 58 Q142 62 144 96 L152 178Z" fill="#57534e"/>' +
      '<path d="M56 96 L100 82 L144 96 L140 130 L100 118 L60 130Z" fill="#78716c"/><path d="M64 178 L74 132 L126 132 L136 178Z" fill="#44403c"/>' +
      '<circle cx="100" cy="52" r="27" fill="#78716c"/><path d="M74 44 Q100 20 126 44 Q112 32 100 42 Q88 32 74 44Z" fill="#16a34a"/>' + eyes(89, 111, 54, '#a3e635', 5.4) +
      '<path d="M86 70 L114 70" stroke="#292524" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M54 102 Q18 118 20 156 M146 102 Q182 118 180 156" stroke="#57534e" stroke-width="26" fill="none" stroke-linecap="round"/>' +
      '<circle cx="21" cy="160" r="19" fill="#78716c"/><circle cx="179" cy="160" r="19" fill="#78716c"/>' +
      '<circle cx="66" cy="92" r="15" fill="#22c55e"/><circle cx="136" cy="86" r="12" fill="#4ade80"/><circle cx="100" cy="104" r="10" fill="#16a34a"/>' +
      '<circle cx="82" cy="146" r="6" fill="#f472b6"/><circle cx="122" cy="152" r="5" fill="#facc15"/><path d="M100 118 L100 140" stroke="#a3e635" stroke-width="5"/>',
    emberFox: '<path d="M132 128 Q186 118 182 66 Q196 128 150 156Z" fill="#ea580c"/><path d="M168 84 Q186 96 180 122 Q164 112 164 92Z" fill="#fef3c7"/>' +
      '<ellipse cx="96" cy="138" rx="54" ry="38" fill="#f97316"/><ellipse cx="88" cy="150" rx="34" ry="24" fill="#ffedd5"/>' +
      '<path d="M62 164 L56 186 M122 164 L128 186" stroke="#c2410c" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="66" cy="92" r="34" fill="#f97316"/>' +
      '<path d="M42 72 L30 30 L62 54 M90 72 L102 30 L72 54" fill="#ea580c"/><path d="M44 64 L38 42 L56 56 M88 64 L94 42 L76 56" fill="#7c2d12"/>' +
      '<path d="M40 104 Q66 128 92 104 Q84 132 66 132 Q48 132 40 104Z" fill="#ffedd5"/>' + eyes(54, 80, 90, '#431407', 5) +
      '<circle cx="66" cy="112" r="6" fill="#431407"/><path d="M66 118 Q66 126 58 128 M66 118 Q66 126 74 128" stroke="#431407" stroke-width="3" fill="none"/>' +
      '<path d="M96 104 Q116 84 108 62 Q128 82 120 108Z" fill="#fbbf24"/><path d="M122 122 Q140 106 134 88 Q150 106 142 128Z" fill="#ef4444"/>',
    shadowWolf: '<path d="M138 120 Q188 104 184 58 Q200 116 152 148Z" fill="#1e293b"/>' +
      '<ellipse cx="98" cy="136" rx="56" ry="38" fill="#334155"/><path d="M56 118 Q98 96 140 118 L132 150 Q98 134 64 150Z" fill="#475569"/>' +
      '<path d="M64 162 L58 188 M128 162 L134 188" stroke="#1e293b" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M44 96 L20 116 L46 124 L30 140 L62 134 Q78 104 62 78Z" fill="#1e293b"/>' +
      '<circle cx="66" cy="92" r="32" fill="#334155"/>' +
      '<path d="M44 72 L34 32 L64 54 M88 72 L98 32 L70 54" fill="#1e293b"/><path d="M46 64 L42 44 L58 56 M86 64 L90 44 L74 56" fill="#7c3aed"/>' +
      '<path d="M38 106 Q64 130 92 106 Q84 134 65 134 Q46 134 38 106Z" fill="#64748b"/>' + eyes(54, 80, 90, '#c084fc', 5.4) +
      '<circle cx="65" cy="114" r="6.4" fill="#0f172a"/><path d="M48 124 L54 136 L60 125 M72 125 L78 136 L84 124" fill="#f8fafc"/>' +
      '<path d="M104 104 Q124 88 118 66 Q136 86 128 112Z" fill="#7c3aed" opacity="0.85"/>',
    giantShroom: '<path d="M76 180 Q72 118 84 96 L116 96 Q128 118 124 180Z" fill="#fef3c7"/>' +
      '<path d="M22 98 Q100 6 178 98 Q100 122 22 98Z" fill="#7c3aed"/>' +
      '<circle cx="66" cy="62" r="13" fill="#f5d0fe"/><circle cx="118" cy="44" r="10" fill="#f5d0fe"/><circle cx="142" cy="76" r="8" fill="#f5d0fe"/><circle cx="44" cy="84" r="7" fill="#f5d0fe"/>' +
      eyes(86, 114, 128, '#581c87', 6) + '<path d="M84 152 Q100 142 116 152" stroke="#581c87" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M80 140 Q48 148 40 172 M120 140 Q152 148 160 172" stroke="#fde68a" stroke-width="15" fill="none" stroke-linecap="round"/>' +
      '<circle cx="52" cy="112" r="7" fill="#a3e635"/><circle cx="152" cy="118" r="6" fill="#a3e635"/><circle cx="100" cy="166" r="8" fill="#c084fc"/>',
    webSpider: '<path d="M58 108 L16 74 M54 130 L10 128 M60 150 L24 182 M142 108 L184 74 M146 130 L190 128 M140 150 L176 182" stroke="#1c1917" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M66 92 L34 40 M134 92 L166 40" stroke="#1c1917" stroke-width="9" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="134" rx="50" ry="44" fill="#292524"/><path d="M58 118 Q100 100 142 118 M56 146 Q100 130 144 146" stroke="#db2777" stroke-width="8" fill="none"/>' +
      '<circle cx="100" cy="82" r="30" fill="#44403c"/>' +
      '<circle cx="86" cy="78" r="7" fill="#ef4444"/><circle cx="114" cy="78" r="7" fill="#ef4444"/><circle cx="74" cy="92" r="5" fill="#f97316"/><circle cx="126" cy="92" r="5" fill="#f97316"/><circle cx="100" cy="66" r="5" fill="#facc15"/>' +
      '<path d="M82 102 L88 118 L96 104 M104 104 L112 118 L118 102" fill="#f8fafc"/>' +
      '<circle cx="100" cy="134" r="13" fill="#db2777"/><path d="M100 122 L100 146 M88 134 L112 134" stroke="#831843" stroke-width="4"/>',
    nightOwl: '<ellipse cx="100" cy="124" rx="52" ry="58" fill="#7c2d12"/><ellipse cx="100" cy="140" rx="34" ry="40" fill="#fed7aa"/>' +
      '<path d="M52 102 Q22 130 40 168 Q62 140 62 112Z M148 102 Q178 130 160 168 Q138 140 138 112Z" fill="#9a3412"/>' +
      '<path d="M58 58 L46 24 L78 42 M142 58 L154 24 L122 42" fill="#7c2d12"/>' +
      '<circle cx="78" cy="82" r="21" fill="#fef3c7"/><circle cx="122" cy="82" r="21" fill="#fef3c7"/>' + eyes(78, 122, 82, '#1c1917', 8) +
      '<path d="M88 104 L112 104 L100 120Z" fill="#f59e0b"/>' +
      '<path d="M74 140 q8 8 16 0 M96 152 q8 8 16 0 M74 162 q8 8 16 0" stroke="#9a3412" stroke-width="4" fill="none"/>' +
      '<path d="M78 182 L72 192 M122 182 L128 192" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="100" cy="44" r="7" fill="#38bdf8"/><path d="M60 52 Q100 34 140 52" stroke="#38bdf8" stroke-width="5" fill="none"/>',
    venomSnake: '<path d="M34 176 Q30 140 78 140 Q126 140 122 112 Q118 86 76 88 Q44 90 52 64" stroke="#16a34a" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<path d="M34 176 Q30 140 78 140 Q126 140 122 112" stroke="#4ade80" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.8"/>' +
      '<ellipse cx="62" cy="56" rx="34" ry="27" fill="#22c55e"/><path d="M34 44 Q62 22 92 44 Q62 34 34 44Z" fill="#15803d"/>' + eyes(50, 76, 52, '#fef08a', 6) +
      '<path d="M40 72 Q62 84 86 72" stroke="#14532d" stroke-width="5" fill="none"/><path d="M52 76 L56 90 L62 77 M70 77 L76 90 L80 76" fill="#fff"/>' +
      '<path d="M62 84 L62 104 M62 104 L50 116 M62 104 L74 116" stroke="#ef4444" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="96" cy="104" r="8" fill="#a3e635"/><circle cx="66" cy="140" r="8" fill="#a3e635"/><circle cx="118" cy="146" r="7" fill="#65a30d"/>',
    darkFairy: '<path d="M84 96 Q28 60 22 112 Q52 132 84 118Z M116 96 Q172 60 178 112 Q148 132 116 118Z" fill="#c084fc" opacity="0.75"/>' +
      '<path d="M84 120 Q44 128 40 162 Q70 158 86 138Z M116 120 Q156 128 160 162 Q130 158 114 138Z" fill="#f0abfc" opacity="0.7"/>' +
      '<path d="M78 180 Q82 118 90 94 L110 94 Q118 118 122 180 Q100 168 78 180Z" fill="#581c87"/>' +
      '<circle cx="100" cy="70" r="25" fill="#f5d0fe"/><path d="M74 68 Q72 34 100 32 Q128 34 126 68 Q118 46 100 46 Q82 46 74 68Z" fill="#1e1b4b"/>' + eyes(90, 110, 70, '#a21caf', 4.6) +
      '<path d="M92 84 Q100 79 108 84" stroke="#701a75" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M84 40 L70 14 L92 30 M116 40 L130 14 L108 30" fill="#f0abfc"/>' +
      '<path d="M86 110 Q60 122 54 146 M114 110 Q140 100 148 78" stroke="#f5d0fe" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<path d="M150 126 L146 66" stroke="#451a03" stroke-width="6" stroke-linecap="round"/><path d="M146 44 l5 14 14 2 -11 9 4 14 -12 -8 -12 8 4 -14 -11 -9 14 -2Z" fill="#fde047"/>',
    caveBat: '<path d="M84 96 Q34 56 12 96 Q34 104 30 128 Q56 118 66 140 Q76 116 88 118Z M116 96 Q166 56 188 96 Q166 104 170 128 Q144 118 134 140 Q124 116 112 118Z" fill="#312e81"/>' +
      '<ellipse cx="100" cy="126" rx="34" ry="44" fill="#4338ca"/><ellipse cx="100" cy="140" rx="20" ry="28" fill="#818cf8"/>' +
      '<circle cx="100" cy="82" r="27" fill="#4338ca"/><path d="M80 64 L70 30 L94 52 M120 64 L130 30 L106 52" fill="#312e81"/><path d="M82 58 L78 42 L90 52 M118 58 L122 42 L110 52" fill="#f0abfc"/>' + eyes(89, 111, 80, '#fde047', 5.6) +
      '<path d="M86 98 Q100 108 114 98 L108 112 L100 100 L92 112Z" fill="#fff"/>' +
      '<path d="M88 170 L82 186 M112 170 L118 186" stroke="#312e81" stroke-width="7" stroke-linecap="round"/>',
    poisonSnail: '<path d="M30 178 Q28 146 66 142 L140 142 Q168 142 168 162 Q168 180 140 180Z" fill="#84cc16"/>' +
      '<path d="M138 144 Q150 108 142 78" stroke="#65a30d" stroke-width="24" fill="none" stroke-linecap="round"/>' +
      '<circle cx="140" cy="70" r="21" fill="#a3e635"/>' +
      '<path d="M128 54 Q112 30 96 34 M150 52 Q150 26 166 20" stroke="#65a30d" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="94" cy="34" r="8" fill="#bef264"/><circle cx="168" cy="19" r="8" fill="#bef264"/>' + eyes(132, 150, 68, '#365314', 4.6) +
      '<path d="M130 84 Q141 90 152 84" stroke="#365314" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="84" cy="104" r="52" fill="#a855f7"/><path d="M84 104 m-36 0 a36 36 0 1 1 36 36 a25 25 0 1 0 -25 -25 a14 14 0 1 1 14 14" stroke="#f5d0fe" stroke-width="9" fill="none"/>' +
      '<circle cx="52" cy="76" r="8" fill="#f0abfc"/><circle cx="116" cy="70" r="7" fill="#f0abfc"/><circle cx="104" cy="132" r="6" fill="#bef264"/>',
    livingTree: '<path d="M66 182 L76 92 L124 92 L134 182 Q116 168 100 182 Q84 168 66 182Z" fill="#713f12"/>' +
      '<path d="M84 100 L82 168 M100 96 L100 172 M116 100 L118 168" stroke="#451a03" stroke-width="6"/>' +
      '<path d="M78 104 Q36 92 26 56 M122 104 Q164 92 174 56" stroke="#713f12" stroke-width="19" fill="none" stroke-linecap="round"/>' +
      '<path d="M26 56 L12 34 M26 56 L40 32 M174 56 L188 34 M174 56 L160 32" stroke="#713f12" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="58" cy="52" r="34" fill="#15803d"/><circle cx="100" cy="36" r="40" fill="#16a34a"/><circle cx="142" cy="52" r="34" fill="#15803d"/><circle cx="78" cy="66" r="26" fill="#22c55e"/><circle cx="124" cy="66" r="26" fill="#4ade80"/>' + eyes(86, 114, 118, '#fde047', 6) +
      '<path d="M80 146 Q100 134 120 146" stroke="#451a03" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="66" cy="40" r="7" fill="#ef4444"/><circle cx="132" cy="34" r="7" fill="#f97316"/><circle cx="104" cy="58" r="6" fill="#facc15"/>' +
      '<path d="M70 182 Q52 190 38 186 M130 182 Q148 190 162 186" stroke="#451a03" stroke-width="9" fill="none" stroke-linecap="round"/>',
    thornQueen: '<path d="M58 182 Q66 106 84 84 L116 84 Q134 106 142 182 Q120 168 100 182 Q80 168 58 182Z" fill="#9d174d"/>' +
      '<path d="M72 182 Q78 120 88 98 L112 98 Q122 120 128 182 Q100 170 72 182Z" fill="#db2777"/>' +
      '<circle cx="100" cy="66" r="26" fill="#fbcfe8"/><path d="M72 66 Q70 30 100 28 Q130 30 128 66 Q120 42 100 42 Q80 42 72 66Z" fill="#831843"/>' + eyes(90, 110, 64, '#831843', 4.8) +
      '<path d="M92 80 Q100 86 108 80" stroke="#9d174d" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M74 34 L82 10 L94 28 L100 6 L106 28 L118 10 L126 34 Q100 24 74 34Z" fill="#fbbf24"/>' +
      '<path d="M78 106 Q48 118 42 148 M122 106 Q152 118 158 148" stroke="#9d174d" stroke-width="15" fill="none" stroke-linecap="round"/>' +
      '<path d="M42 148 Q24 128 34 104 M158 148 Q176 128 166 104" stroke="#166534" stroke-width="7" fill="none"/><circle cx="34" cy="100" r="10" fill="#e11d48"/><circle cx="166" cy="100" r="10" fill="#e11d48"/>' +
      '<circle cx="100" cy="124" r="11" fill="#e11d48"/><circle cx="84" cy="146" r="8" fill="#f472b6"/><circle cx="118" cy="150" r="8" fill="#f472b6"/>',
    ashLogger: '<path d="M62 182 L68 96 L132 96 L138 182Z" fill="#44403c"/><path d="M68 96 L100 84 L132 96 L128 140 L72 140Z" fill="#78716c"/>' +
      '<rect x="70" y="136" width="60" height="13" fill="#292524"/><rect x="93" y="137" width="14" height="11" fill="#fbbf24"/>' +
      '<circle cx="100" cy="62" r="27" fill="#e7c39a"/><path d="M72 58 Q74 28 100 28 Q126 28 128 58 L118 46 L100 52 L82 46Z" fill="#292524"/>' + eyes(90, 110, 60, '#1c1917', 4.6) +
      '<path d="M80 78 Q100 94 120 78 L114 96 Q100 104 86 96Z" fill="#57534e"/>' +
      '<path d="M70 104 Q42 118 38 148 M130 104 Q156 92 162 64" stroke="#44403c" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<path d="M164 150 L158 52" stroke="#713f12" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M158 40 Q196 48 192 88 Q172 74 156 78Z" fill="#d6d3d1"/><path d="M158 40 Q188 52 186 80" stroke="#78716c" stroke-width="5" fill="none"/>' +
      '<circle cx="84" cy="116" r="6" fill="#f97316"/><circle cx="116" cy="122" r="5" fill="#fb923c"/>',
    blightKnight: '<path d="M60 182 L66 92 L134 92 L140 182Z" fill="#1f2937"/><path d="M66 92 L100 78 L134 92 L128 142 L72 142Z" fill="#374151"/>' +
      '<path d="M100 84 L100 142 M72 112 L128 112" stroke="#111827" stroke-width="6"/>' +
      '<circle cx="100" cy="118" r="13" fill="#65a30d"/><path d="M100 106 L100 130 M88 118 L112 118" stroke="#365314" stroke-width="4"/>' +
      '<path d="M70 60 Q72 26 100 24 Q128 26 130 60 L126 86 Q100 96 74 86Z" fill="#4b5563"/>' +
      '<path d="M78 58 L122 58" stroke="#111827" stroke-width="9" stroke-linecap="round"/>' + eyes(88, 112, 58, '#a3e635', 4.6) +
      '<path d="M84 76 L116 76 M90 76 L90 86 M100 76 L100 88 M110 76 L110 86" stroke="#111827" stroke-width="4"/>' +
      '<path d="M72 36 Q44 22 36 44 Q56 52 72 50 M128 36 Q156 22 164 44 Q144 52 128 50" fill="#65a30d"/>' +
      '<path d="M64 104 Q36 120 34 152 M136 104 Q160 94 166 70" stroke="#374151" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<path d="M168 150 L162 44" stroke="#9ca3af" stroke-width="8" stroke-linecap="round"/><path d="M162 44 L154 22 L172 30Z" fill="#d1d5db"/>' +
      '<path d="M34 118 Q14 132 20 162 Q44 164 50 140Z" fill="#365314"/><circle cx="35" cy="140" r="8" fill="#a3e635"/>',
    crystalStag: '<path d="M138 118 Q182 104 186 66 Q198 122 152 150Z" fill="#164e63"/>' +
      '<ellipse cx="98" cy="134" rx="56" ry="40" fill="#0e7490"/><path d="M52 116 Q98 92 144 116 L134 152 Q98 132 62 152Z" fill="#22d3ee" opacity="0.55"/>' +
      '<path d="M64 160 L56 188 M128 160 L136 188" stroke="#155e75" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M52 176 L66 176 L68 188 L48 188Z M124 176 L138 176 L142 188 L122 188Z" fill="#083344"/>' +
      '<circle cx="62" cy="88" r="33" fill="#0891b2"/><path d="M36 104 Q62 130 90 104 Q82 134 62 134 Q42 134 36 104Z" fill="#cffafe"/>' + eyes(50, 76, 86, '#083344', 5.4) +
      '<path d="M82 50 Q90 45 96 50" stroke="#083344" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="62" cy="112" r="6.4" fill="#083344"/><path d="M62 118 Q62 126 54 128 M62 118 Q62 126 70 128" stroke="#083344" stroke-width="3" fill="none"/>' +
      '<path d="M44 64 Q24 30 6 34 Q26 44 30 62 M44 64 Q34 34 48 16 Q50 40 56 56 M82 64 Q96 28 116 30 Q96 42 94 60 M82 64 Q92 36 80 14 Q76 40 70 56" stroke="#a5f3fc" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M100 96 L112 70 L124 96 L112 112Z M128 108 L140 88 L150 110 L138 124Z M74 104 L84 84 L94 106 L84 118Z" fill="#67e8f9" stroke="#ecfeff" stroke-width="2.4"/>' +
      '<circle cx="112" cy="88" r="6" fill="#f0abfc"/><circle cx="86" cy="128" r="5" fill="#fde047"/>',
    bogTroll: '<path d="M50 182 Q44 100 72 74 Q100 58 128 74 Q156 100 150 182 Q124 166 100 182 Q76 166 50 182Z" fill="#4d7c0f"/>' +
      '<ellipse cx="100" cy="140" rx="36" ry="38" fill="#a3b18a"/><path d="M66 96 Q100 82 134 96 L128 118 Q100 106 72 118Z" fill="#365314"/>' +
      '<circle cx="100" cy="64" r="30" fill="#65a30d"/><path d="M72 52 Q100 30 128 52 Q112 40 100 50 Q88 40 72 52Z" fill="#365314"/>' + eyes(86, 114, 62, '#fef08a', 6) +
      '<path d="M76 48 Q86 42 94 47 M106 47 Q114 42 124 48" stroke="#1a2e05" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="76" rx="10" ry="7" fill="#4d7c0f"/><path d="M78 90 Q100 102 122 90 L114 104 L104 93 L96 106 L86 93Z" fill="#fef3c7"/>' +
      '<path d="M58 108 Q22 122 20 156 M142 108 Q176 96 182 62" stroke="#4d7c0f" stroke-width="21" fill="none" stroke-linecap="round"/>' +
      '<circle cx="20" cy="160" r="15" fill="#65a30d"/><path d="M184 148 L178 52" stroke="#713f12" stroke-width="11" stroke-linecap="round"/><circle cx="177" cy="44" r="17" fill="#92400e"/>' +
      '<circle cx="66" cy="84" r="10" fill="#84cc16"/><circle cx="136" cy="88" r="9" fill="#a3e635"/><circle cx="84" cy="158" r="6" fill="#365314"/><circle cx="120" cy="166" r="5" fill="#365314"/>' +
      '<path d="M100 34 Q104 14 124 10 Q126 30 106 36Z" fill="#22c55e"/><circle cx="70" cy="40" r="7" fill="#f472b6"/>',
    emberMoth: '<path d="M86 92 Q28 44 16 96 Q44 124 84 116Z M114 92 Q172 44 184 96 Q156 124 116 116Z" fill="#f97316"/>' +
      '<path d="M86 118 Q44 126 42 160 Q72 156 88 136Z M114 118 Q156 126 158 160 Q128 156 112 136Z" fill="#fbbf24"/>' +
      '<circle cx="48" cy="88" r="13" fill="#7c2d12"/><circle cx="152" cy="88" r="13" fill="#7c2d12"/><circle cx="48" cy="88" r="6" fill="#fde047"/><circle cx="152" cy="88" r="6" fill="#fde047"/>' +
      '<ellipse cx="100" cy="128" rx="27" ry="48" fill="#9a3412"/><path d="M78 108 Q100 98 122 108 M76 132 Q100 122 124 132 M80 156 Q100 147 120 156" stroke="#431407" stroke-width="6" fill="none"/>' +
      '<circle cx="100" cy="72" r="26" fill="#c2410c"/>' + eyes(89, 111, 70, '#fef08a', 6) +
      '<path d="M86 52 Q70 24 48 22 M114 52 Q130 24 152 22" stroke="#431407" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="46" cy="22" r="8" fill="#fbbf24"/><circle cx="154" cy="22" r="8" fill="#fbbf24"/>' +
      '<path d="M88 90 Q100 98 112 90" stroke="#431407" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M100 104 Q112 88 104 70 Q122 88 114 110Z" fill="#fde047"/><circle cx="66" cy="140" r="6" fill="#ef4444"/><circle cx="136" cy="142" r="6" fill="#ef4444"/>',
    frostSprite: '<path d="M84 94 Q30 58 24 108 Q52 128 84 116Z M116 94 Q170 58 176 108 Q148 128 116 116Z" fill="#bae6fd" opacity="0.85"/>' +
      '<path d="M78 182 Q82 118 90 94 L110 94 Q118 118 122 182 Q100 168 78 182Z" fill="#0369a1"/>' +
      '<path d="M86 182 Q90 130 96 108 L104 108 Q110 130 114 182Z" fill="#38bdf8"/>' +
      '<circle cx="100" cy="70" r="26" fill="#e0f2fe"/><path d="M73 68 Q72 32 100 30 Q128 32 127 68 Q119 44 100 44 Q81 44 73 68Z" fill="#0284c7"/>' + eyes(90, 110, 70, '#075985', 4.8) +
      '<path d="M82 58 Q89 53 95 57 M105 57 Q111 53 118 58" stroke="#075985" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M92 84 Q100 89 108 84" stroke="#0369a1" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="80" cy="80" r="5" fill="#fda4af" opacity="0.85"/><circle cx="120" cy="80" r="5" fill="#fda4af" opacity="0.85"/>' +
      '<path d="M100 30 L106 8 L112 30 L100 38 L88 30 L94 8Z" fill="#bae6fd" stroke="#fff" stroke-width="2"/>' +
      '<path d="M86 110 Q58 122 52 148 M114 110 Q142 100 150 76" stroke="#e0f2fe" stroke-width="12" fill="none" stroke-linecap="round"/>' +
      '<path d="M152 128 L148 62" stroke="#075985" stroke-width="6" stroke-linecap="round"/><path d="M148 38 l5 14 14 2 -11 9 4 14 -12 -8 -12 8 4 -14 -11 -9 14 -2Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.4"/>' +
      '<circle cx="100" cy="126" r="8" fill="#bae6fd"/><circle cx="62" cy="158" r="5" fill="#fff"/><circle cx="140" cy="150" r="5" fill="#fff"/>',
    blightKing: '<path d="M64 84 Q8 60 4 128 Q36 112 52 140 Q44 100 70 96Z M136 84 Q192 60 196 128 Q164 112 148 140 Q156 100 130 96Z" fill="#1f2937"/>' +
      '<path d="M44 186 Q40 92 72 62 L128 62 Q160 92 156 186 Q128 170 100 186 Q72 170 44 186Z" fill="#111827"/>' +
      '<path d="M60 186 Q62 110 80 80 L120 80 Q138 110 140 186 Q100 172 60 186Z" fill="#1f2937"/>' +
      '<path d="M84 186 L90 112 L110 112 L116 186Z" fill="#365314"/><circle cx="100" cy="128" r="14" fill="#65a30d"/><circle cx="100" cy="128" r="7" fill="#bef264"/>' +
      '<circle cx="100" cy="56" r="31" fill="#d6d3d1"/><path d="M70 52 Q72 22 100 20 Q128 22 130 52 Q118 34 100 34 Q82 34 70 52Z" fill="#292524"/>' + eyes(87, 113, 54, '#84cc16', 6) +
      '<path d="M82 76 Q100 66 118 76 L110 88 L102 78 L96 90 L88 78Z" fill="#44403c"/>' +
      '<path d="M66 30 L76 2 L90 24 L100 -4 L110 24 L124 2 L134 30 Q100 18 66 30Z" fill="#f59e0b" transform="translate(0 8)"/>' +
      '<circle cx="100" cy="24" r="7" fill="#dc2626"/><circle cx="78" cy="28" r="5" fill="#65a30d"/><circle cx="122" cy="28" r="5" fill="#7c3aed"/>' +
      '<path d="M62 96 Q24 112 20 150 M138 96 Q172 84 178 52" stroke="#111827" stroke-width="22" fill="none" stroke-linecap="round"/>' +
      '<path d="M180 158 L172 34" stroke="#78716c" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M172 30 Q204 44 196 84 Q178 66 168 70Z" fill="#a8a29e"/>' +
      '<path d="M52 120 Q30 100 40 76 M148 124 Q170 106 160 82" stroke="#365314" stroke-width="8" fill="none"/><circle cx="40" cy="72" r="9" fill="#65a30d"/><circle cx="160" cy="78" r="9" fill="#65a30d"/>' +
      '<circle cx="76" cy="150" r="7" fill="#84cc16"/><circle cx="126" cy="156" r="6" fill="#a3e635"/>',
  };
  return '<svg viewBox="0 0 200 200" class="char-svg">' + shadowEllipse() +
    '<g stroke="rgba(10,20,10,0.30)" stroke-width="2.4" stroke-linejoin="round">' +
    (inner[id] || inner.brambleImp) + '</g>' + charLight() + '</svg>';
}
function merchantSvg() {
  return '<svg viewBox="0 0 200 200" class="char-svg">' + shadowEllipse() +
    '<path d="M46 168 Q34 84 84 58 Q140 40 158 92 Q168 140 146 168Z" fill="#713f12"/>' +
    '<path d="M58 96 L34 70 M72 76 L56 44 M96 66 L90 32 M122 68 L128 36 M142 88 L162 64" stroke="#451a03" stroke-width="10" stroke-linecap="round"/>' +
    '<ellipse cx="104" cy="128" rx="42" ry="42" fill="#fde68a"/><circle cx="112" cy="96" r="30" fill="#fcd9b8"/>' +
    '<path d="M140 96 Q166 102 164 116 Q150 126 134 116Z" fill="#fcd9b8"/><circle cx="162" cy="110" r="7" fill="#1c1917"/>' + eyes(104, 126, 92, '#1c1917', 4.6) +
    '<path d="M104 112 Q116 120 128 112" stroke="#9a3412" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M82 70 Q112 48 140 70 L132 56 Q108 44 90 56Z" fill="#dc2626"/><circle cx="112" cy="50" r="9" fill="#fbbf24"/>' +
    '<circle cx="104" cy="140" r="13" fill="#f59e0b"/><path d="M104 130 L104 150 M94 140 L114 140" stroke="#92400e" stroke-width="4"/></svg>';
}
function chestSvg() {
  return '<svg viewBox="0 0 220 170" class="char-svg"><ellipse cx="110" cy="156" rx="86" ry="12" fill="#000" opacity="0.35"/>' +
    '<path d="M28 78 Q110 8 192 78 L192 92 L28 92Z" fill="#92400e"/><path d="M28 78 Q110 8 192 78" stroke="#713f12" stroke-width="8" fill="none"/>' +
    '<rect x="28" y="90" width="164" height="62" rx="8" fill="#b45309"/><path d="M28 112 L192 112 M28 134 L192 134" stroke="#713f12" stroke-width="6"/>' +
    '<rect x="98" y="34" width="24" height="118" fill="#f59e0b"/><rect x="28" y="86" width="164" height="13" fill="#f59e0b"/>' +
    '<rect x="92" y="88" width="36" height="38" rx="8" fill="#fbbf24" stroke="#92400e" stroke-width="4"/><circle cx="110" cy="103" r="7" fill="#451a03"/><rect x="106" y="103" width="8" height="13" fill="#451a03"/>' +
    '<circle cx="58" cy="52" r="9" fill="#fde047"/><circle cx="162" cy="52" r="9" fill="#fde047"/><circle cx="110" cy="30" r="8" fill="#fef08a"/></svg>';
}
function campfireSvg() {
  return '<svg viewBox="0 0 220 170" class="char-svg"><ellipse cx="110" cy="152" rx="88" ry="13" fill="#000" opacity="0.35"/>' +
    '<circle cx="42" cy="140" r="15" fill="#78716c"/><circle cx="76" cy="150" r="13" fill="#57534e"/><circle cx="146" cy="150" r="13" fill="#78716c"/><circle cx="180" cy="140" r="15" fill="#57534e"/>' +
    '<path d="M58 146 L162 122 M58 122 L162 146" stroke="#713f12" stroke-width="15" stroke-linecap="round"/>' +
    '<ellipse cx="110" cy="86" rx="62" ry="66" fill="#f59e0b" opacity="0.28"/>' +
    '<path class="flame" d="M110 14 Q146 62 134 106 Q126 132 110 132 Q94 132 86 106 Q74 62 110 14Z" fill="#f97316"/>' +
    '<path class="flame f2" d="M110 48 Q132 80 124 110 Q118 126 110 126 Q102 126 96 110 Q88 80 110 48Z" fill="#fbbf24"/>' +
    '<path class="flame" d="M110 82 Q122 100 116 118 Q110 126 104 118 Q98 100 110 82Z" fill="#fef3c7"/></svg>';
}
// ---------- Card / relic / potion / node icons ----------
const CARD_ART = { thornSlash:'thorn', heavyBranch:'branch', twinAcorns:'acorn', venomDart:'dart', emberToss:'ember', rootSnare:'root', skyfallStone:'stone', waspSwarm:'wasp', barkShield:'shield', stoneWall:'wall', quickSap:'sap', sunburst:'sun', leafVeil:'leaf', sporeCloud:'spore', wildfire:'fire', thornArmor:'armor', deepRoots:'roots', mightyOak:'oak', riverSong:'river', goldenApple:'apple', secondWind:'wind', moonPetal:'petal', sapTrap:'trap', acornBarrage:'barrage', venomFang:'fang', infernoBloom:'bloom', thornVolley:'volley', rootWall:'wall', dewCycle:'dew', petalDance:'petal', ironBark:'armor', starfall:'star', bloodSap:'sap', sporeBurst:'spore', phoenixPetal:'phoenix', vineLash:'vine', frostMoss:'frost', goldenHarvest:'harvest',
  crescentSlash:'thorn', stormAcorns:'barrage', thornNova:'volley', moonShield:'shield',
  cleansingRain:'dew', comboBloom:'bloom', dragonflyDance:'wind', ancientHeart:'oak',
  sunbladeVine:'vine', worldTreeWrath:'roots' };
function motifSvg(m) {
  const M = {
    thorn: '<path d="M18 66 Q58 30 102 14 Q66 58 30 72Z" fill="#16a34a"/><path d="M30 64 L96 20" stroke="#14532d" stroke-width="5"/><path d="M48 52 L42 34 M66 42 L62 24 M82 32 L80 16" stroke="#a3e635" stroke-width="6" stroke-linecap="round"/>',
    branch: '<path d="M22 70 L88 22" stroke="#713f12" stroke-width="15" stroke-linecap="round"/><circle cx="92" cy="20" r="15" fill="#92400e"/><path d="M60 42 L78 30 M48 54 L34 40" stroke="#713f12" stroke-width="8" stroke-linecap="round"/><circle cx="82" cy="26" r="7" fill="#22c55e"/>',
    acorn: '<path d="M38 34 Q60 20 82 34 L76 48 L44 48Z" fill="#713f12"/><path d="M44 48 Q46 74 60 80 Q74 74 76 48Z" fill="#d97706"/><path d="M60 26 Q66 12 80 12" stroke="#365314" stroke-width="5" fill="none"/><circle cx="34" cy="58" r="11" fill="#b45309"/><circle cx="88" cy="60" r="10" fill="#92400e"/>',
    dart: '<path d="M24 68 L84 24" stroke="#65a30d" stroke-width="7" stroke-linecap="round"/><path d="M84 24 L100 12 L94 32Z" fill="#a3e635"/><path d="M24 68 L12 54 L32 56 M24 68 L34 80 L38 60" fill="#db2777"/><circle cx="70" cy="58" r="7" fill="#84cc16"/><circle cx="88" cy="68" r="5" fill="#a3e635"/>',
    ember: '<circle cx="60" cy="46" r="24" fill="#f97316"/><path d="M60 12 Q78 36 70 56 Q64 68 56 60 Q44 44 60 12Z" fill="#fbbf24"/><circle cx="34" cy="64" r="8" fill="#ef4444"/><circle cx="90" cy="66" r="7" fill="#fb923c"/>',
    root: '<path d="M14 74 Q40 40 62 66 Q84 40 106 72" stroke="#713f12" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M38 58 Q34 34 20 28 M82 58 Q88 32 102 26" stroke="#92400e" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="20" cy="26" r="8" fill="#22c55e"/><circle cx="104" cy="24" r="8" fill="#4ade80"/>',
    stone: '<path d="M34 66 L44 30 L78 18 L98 44 L88 70Z" fill="#78716c"/><path d="M44 30 L66 46 L88 70 M66 46 L98 44" stroke="#44403c" stroke-width="5" fill="none"/><path d="M28 18 L40 30 M88 10 L84 24" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>',
    wasp: '<ellipse cx="52" cy="48" rx="24" ry="17" fill="#facc15"/><path d="M44 33 L48 64 M60 32 L62 65" stroke="#1c1917" stroke-width="7"/><ellipse cx="44" cy="28" rx="18" ry="9" fill="#e0f2fe" opacity="0.9"/><circle cx="80" cy="44" r="11" fill="#1c1917"/><path d="M28 50 L12 56 L27 60Z" fill="#1c1917"/><ellipse cx="92" cy="66" rx="15" ry="11" fill="#eab308"/>',
    shield: '<path d="M60 10 L96 22 L92 54 Q84 76 60 84 Q36 76 28 54 L24 22Z" fill="#92400e"/><path d="M60 18 L86 27 L83 52 Q77 68 60 75 Q43 68 37 52 L34 27Z" fill="#b45309"/><path d="M60 24 L60 70 M40 34 Q60 44 80 34" stroke="#713f12" stroke-width="5" fill="none"/><circle cx="60" cy="46" r="9" fill="#22c55e"/>',
    wall: '<rect x="18" y="26" width="84" height="48" rx="6" fill="#78716c"/><path d="M18 42 L102 42 M18 58 L102 58 M42 26 L42 42 M74 26 L74 42 M58 42 L58 58 M88 42 L88 58 M42 58 L42 74 M74 58 L74 74" stroke="#44403c" stroke-width="5"/><circle cx="34" cy="22" r="9" fill="#22c55e"/><circle cx="88" cy="20" r="8" fill="#4ade80"/>',
    sap: '<path d="M60 10 Q88 42 88 58 Q88 80 60 80 Q32 80 32 58 Q32 42 60 10Z" fill="#f59e0b"/><path d="M46 58 Q46 70 58 72" stroke="#fef3c7" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="96" cy="66" r="7" fill="#fbbf24"/>',
    sun: '<circle cx="60" cy="46" r="24" fill="#fde047"/><g stroke="#f59e0b" stroke-width="7" stroke-linecap="round"><path d="M60 6 L60 16 M60 76 L60 86 M20 46 L30 46 M90 46 L100 46 M32 18 L39 25 M81 67 L88 74 M88 18 L81 25 M39 67 L32 74"/></g><circle cx="52" cy="42" r="3.4" fill="#92400e"/><circle cx="68" cy="42" r="3.4" fill="#92400e"/><path d="M50 54 Q60 61 70 54" stroke="#92400e" stroke-width="4" fill="none"/>',
    leaf: '<path d="M24 72 Q22 26 96 14 Q100 70 44 78 Q30 78 24 72Z" fill="#22c55e"/><path d="M30 70 Q58 44 90 20" stroke="#14532d" stroke-width="5" fill="none"/><path d="M48 56 L46 40 M66 42 L66 26" stroke="#86efac" stroke-width="4"/>',
    spore: '<circle cx="46" cy="50" r="24" fill="#a855f7" opacity="0.85"/><circle cx="76" cy="40" r="19" fill="#c084fc" opacity="0.9"/><circle cx="70" cy="64" r="16" fill="#9333ea" opacity="0.85"/><circle cx="40" cy="44" r="5" fill="#f5d0fe"/><circle cx="80" cy="34" r="4" fill="#f5d0fe"/><circle cx="96" cy="70" r="5" fill="#a3e635"/>',
    fire: '<path d="M34 78 Q22 46 42 28 Q44 48 54 52 Q52 26 72 12 Q70 38 84 48 Q96 34 92 58 Q100 78 78 84 L46 84 Q36 84 34 78Z" fill="#ea580c"/><path d="M50 80 Q46 58 60 46 Q62 62 70 64 Q80 52 78 70 Q74 82 60 82Z" fill="#fbbf24"/>',
    armor: '<path d="M38 82 L42 34 Q60 22 78 34 L82 82Z" fill="#57534e"/><path d="M42 48 L78 48 M44 64 L76 64" stroke="#292524" stroke-width="5"/><path d="M42 40 L24 30 M78 40 L96 30 M44 62 L26 56 M76 62 L94 56" stroke="#a3e635" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="56" r="9" fill="#22c55e"/>',
    roots: '<path d="M60 12 L60 44 M60 44 Q40 52 30 78 M60 44 Q60 64 52 82 M60 44 Q82 52 92 78 M60 44 Q46 62 44 80 M60 44 Q76 62 78 80" stroke="#713f12" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="60" cy="18" r="17" fill="#16a34a"/><circle cx="42" cy="28" r="12" fill="#22c55e"/><circle cx="78" cy="28" r="12" fill="#4ade80"/>',
    oak: '<path d="M54 84 L58 50 L62 50 L66 84Z" fill="#713f12"/><circle cx="60" cy="34" r="27" fill="#15803d"/><circle cx="36" cy="46" r="18" fill="#22c55e"/><circle cx="84" cy="46" r="18" fill="#16a34a"/><circle cx="50" cy="30" r="6" fill="#facc15"/><circle cx="74" cy="42" r="5" fill="#f472b6"/>',
    river: '<path d="M8 34 Q34 22 60 34 Q86 46 112 34 L112 52 Q86 64 60 52 Q34 40 8 52Z" fill="#38bdf8"/><path d="M8 62 Q34 50 60 62 Q86 74 112 62 L112 78 Q86 88 60 78 Q34 68 8 78Z" fill="#0284c7"/><circle cx="92" cy="20" r="10" fill="#fef9c3"/>',
    apple: '<circle cx="48" cy="54" r="24" fill="#f59e0b"/><circle cx="74" cy="54" r="24" fill="#eab308"/><path d="M61 34 Q62 18 76 12" stroke="#713f12" stroke-width="6" fill="none"/><path d="M64 24 Q84 8 96 20 Q84 36 66 32Z" fill="#22c55e"/><ellipse cx="46" cy="46" rx="8" ry="12" fill="#fef08a" opacity="0.8"/>',
    wind: '<path d="M14 34 Q56 18 84 34 Q98 44 88 56 Q78 64 70 54 M10 58 Q48 46 76 58 M22 76 Q52 66 72 74" stroke="#e0f2fe" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="96" cy="24" r="8" fill="#4ade80"/>',
    petal: '<path d="M60 12 Q86 38 60 72 Q34 38 60 12Z" fill="#f472b6"/><path d="M60 22 L60 64" stroke="#be185d" stroke-width="4"/><path d="M28 66 Q48 52 58 74 Q38 84 28 66Z M92 66 Q72 52 62 74 Q82 84 92 66Z" fill="#f9a8d4"/><circle cx="60" cy="80" r="6" fill="#fde047"/>',
    trap: '<path d="M20 76 Q60 30 100 76" stroke="#713f12" stroke-width="8" fill="none"/><path d="M30 66 L24 48 M50 54 L48 34 M72 54 L76 34 M92 66 L98 48" stroke="#a3e635" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="72" r="13" fill="#f59e0b"/>',
    barrage: '<circle cx="34" cy="34" r="14" fill="#b45309"/><circle cx="64" cy="24" r="13" fill="#92400e"/><circle cx="90" cy="42" r="14" fill="#d97706"/><circle cx="48" cy="62" r="13" fill="#92400e"/><circle cx="80" cy="70" r="12" fill="#b45309"/><path d="M20 76 L34 50 M52 82 L64 40 M96 80 L90 56" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>',
    fang: '<path d="M38 14 Q46 52 60 78 Q66 48 62 16Z" fill="#f8fafc"/><path d="M72 18 Q76 48 86 66 Q90 42 86 18Z" fill="#e2e8f0"/><circle cx="58" cy="82" r="7" fill="#65a30d"/><circle cx="86" cy="74" r="5" fill="#a3e635"/>',
    bloom: '<circle cx="60" cy="48" r="15" fill="#fbbf24"/><path d="M60 10 Q76 30 60 44 Q44 30 60 10Z M22 34 Q44 36 50 52 Q30 56 22 34Z M98 34 Q76 36 70 52 Q90 56 98 34Z M34 78 Q48 60 58 66 Q50 84 34 78Z M86 78 Q72 60 62 66 Q70 84 86 78Z" fill="#f97316"/>',
    volley: '<path d="M16 78 L52 30 M38 82 L66 26 M62 84 L82 30 M86 82 L98 38" stroke="#16a34a" stroke-width="7" stroke-linecap="round"/><path d="M52 30 L44 44 L60 42 M66 26 L58 40 L74 38 M82 30 L74 44 L90 42" fill="#a3e635"/>',
    dew: '<path d="M40 16 Q62 44 62 58 Q62 76 42 76 Q22 76 22 58 Q22 44 40 16Z" fill="#38bdf8"/><path d="M84 34 Q100 54 100 64 Q100 78 84 78 Q68 78 68 64 Q68 54 84 34Z" fill="#67e8f9"/><circle cx="34" cy="58" r="5" fill="#e0f2fe"/>',
    star: '<path d="M60 8 l9 26 27 2 -21 17 7 27 -22 -15 -22 15 7 -27 -21 -17 27 -2Z" fill="#fde047" stroke="#f59e0b" stroke-width="4"/><circle cx="24" cy="70" r="6" fill="#c084fc"/><circle cx="98" cy="72" r="5" fill="#67e8f9"/>',
    phoenix: '<path d="M60 84 Q34 66 40 38 Q52 52 56 44 Q52 20 72 8 Q70 32 84 42 Q96 30 92 54 Q88 78 60 84Z" fill="#ef4444"/><circle cx="66" cy="34" r="9" fill="#fbbf24"/><path d="M74 32 L88 36 L74 42Z" fill="#f59e0b"/>',
    vine: '<path d="M18 80 Q40 30 66 52 Q92 74 102 24" stroke="#16a34a" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="42" cy="48" r="10" fill="#4ade80"/><circle cx="84" cy="58" r="9" fill="#22c55e"/><circle cx="102" cy="22" r="8" fill="#f472b6"/>',
    frost: '<g stroke="#bae6fd" stroke-width="7" stroke-linecap="round"><path d="M60 10 L60 82 M24 28 L96 68 M96 28 L24 68"/></g><circle cx="60" cy="46" r="11" fill="#e0f2fe"/><circle cx="60" cy="46" r="5" fill="#38bdf8"/>',
    harvest: '<path d="M60 84 L60 34 M60 44 Q38 40 32 20 Q54 22 60 40 M60 44 Q82 40 88 20 Q66 22 60 40 M60 62 Q40 60 34 44 Q54 44 60 58 M60 62 Q80 60 86 44 Q66 44 60 58" stroke="#eab308" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="60" cy="26" r="10" fill="#fde047"/>',
  };
  return M[m] || M.leaf;
}
function cardArtSvg(cardId, type) {
  const sky = { attack: ['#7c2d12', '#f97316'], skill: ['#1e3a8a', '#38bdf8'], power: ['#581c87', '#c084fc'], heal: ['#14532d', '#4ade80'], curse: ['#111827', '#6b7280'] }[type] || ['#14532d', '#4ade80'];
  const gid = 'ca-' + cardId;
  return '<svg viewBox="0 0 120 92" preserveAspectRatio="xMidYMid slice" class="card-art-svg"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs>' +
    '<rect width="120" height="92" fill="url(#' + gid + ')"/>' +
    '<circle cx="98" cy="16" r="11" fill="#fef9c3" opacity="0.9"/><circle cx="18" cy="14" r="2.4" fill="#fff"/><circle cx="38" cy="9" r="1.8" fill="#fff"/><circle cx="74" cy="11" r="2" fill="#fff"/>' +
    '<path d="M0 74 Q30 58 60 70 Q90 82 120 68 L120 92 L0 92Z" fill="#14532d" opacity="0.85"/>' +
    '<path d="M0 84 Q40 74 80 82 Q104 87 120 82 L120 92 L0 92Z" fill="#052e16"/>' +
    motifSvg(CARD_ART[cardId]) + '</svg>';
}
function relicSvg(id) {
  const c = (RELIC_LIBRARY[id] || {}).color || '#f59e0b';
  const shapes = {
    acornCharm: motifSvg('acorn'), sunSeed: motifSvg('sun'), wolfFang: motifSvg('fang'), honeycomb: '<path d="M60 14 L92 32 L92 66 L60 84 L28 66 L28 32Z" fill="#f59e0b"/><path d="M60 30 L78 41 L78 61 L60 71 L42 61 L42 41Z" fill="#fbbf24"/><circle cx="60" cy="51" r="9" fill="#fef3c7"/>',
    luckyClover: '<circle cx="44" cy="36" r="18" fill="#22c55e"/><circle cx="76" cy="36" r="18" fill="#16a34a"/><circle cx="44" cy="64" r="18" fill="#16a34a"/><circle cx="76" cy="64" r="18" fill="#4ade80"/><path d="M60 56 Q64 76 78 84" stroke="#14532d" stroke-width="6" fill="none"/>',
    thornCrown: '<path d="M24 70 L30 30 L48 54 L60 22 L72 54 L90 30 L96 70Z" fill="#fbbf24"/><circle cx="60" cy="62" r="8" fill="#db2777"/><circle cx="38" cy="64" r="6" fill="#65a30d"/><circle cx="82" cy="64" r="6" fill="#7c3aed"/>',
    riverStone: '<ellipse cx="60" cy="54" rx="38" ry="27" fill="#0284c7"/><path d="M30 50 Q60 36 90 50" stroke="#bae6fd" stroke-width="7" fill="none"/><circle cx="48" cy="62" r="6" fill="#e0f2fe"/>',
    emberHeart: '<path d="M60 82 Q22 56 28 32 Q34 14 52 20 Q60 24 60 34 Q60 24 68 20 Q86 14 92 32 Q98 56 60 82Z" fill="#dc2626"/><path d="M44 34 Q52 26 60 34" stroke="#fecaca" stroke-width="6" fill="none" stroke-linecap="round"/>',
    moonCharm: '<path d="M76 14 Q44 26 44 50 Q44 76 78 84 Q52 88 36 68 Q20 46 34 28 Q50 10 76 14Z" fill="#e2e8f0"/><path d="M88 22 l3 9 9 1 -7 6 2 9 -7 -5 -7 5 2 -9 -7 -6 9 -1Z" fill="#fde047"/>',
    venomVial: '<rect x="48" y="14" width="24" height="12" rx="4" fill="#713f12"/><path d="M50 26 L50 44 Q32 56 36 72 Q40 86 60 86 Q80 86 84 72 Q88 56 70 44 L70 26Z" fill="#65a30d"/><circle cx="52" cy="66" r="6" fill="#bef264"/><circle cx="68" cy="56" r="4.6" fill="#d9f99d"/>',
    fireflyJar: '<rect x="36" y="22" width="48" height="60" rx="12" fill="#bae6fd" opacity="0.75"/><rect x="42" y="12" width="36" height="13" rx="5" fill="#92400e"/><circle cx="52" cy="48" r="7" fill="#fde047"/><circle cx="70" cy="62" r="6" fill="#facc15"/><circle cx="62" cy="38" r="4.6" fill="#fef08a"/>',
    elderBark: motifSvg('shield'),
    dewPrism: '<path d="M60 10 L92 46 L60 86 L28 46Z" fill="#22d3ee"/><path d="M28 46 L92 46 M60 10 L44 46 L60 86 M60 10 L76 46 L60 86" stroke="#ecfeff" stroke-width="4" fill="none"/>',
    stormFeather: '<path d="M84 8 Q40 22 30 78 Q70 74 88 34Z" fill="#a78bfa"/><path d="M82 14 Q54 44 36 74" stroke="#ede9fe" stroke-width="5" fill="none"/><path d="M62 34 L46 36 M54 50 L38 54" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/>',
    moonstoneHeart: '<path d="M60 84 Q20 56 28 30 Q36 12 54 20 Q60 24 60 34 Q60 24 66 20 Q84 12 92 30 Q100 56 60 84Z" fill="#ec4899"/><path d="M78 20 Q58 30 58 50 Q58 68 76 76 Q56 78 44 62 Q32 44 44 30 Q58 16 78 20Z" fill="#fbcfe8" opacity="0.85"/>',
    thornBoots: '<path d="M36 14 L58 14 L58 52 L86 62 L86 80 L36 80Z" fill="#65a30d"/><path d="M36 64 L86 64" stroke="#365314" stroke-width="6"/><path d="M44 30 L28 22 M46 46 L30 42" stroke="#a3e635" stroke-width="7" stroke-linecap="round"/>',
  };
  return '<svg viewBox="0 0 120 96" class="relic-svg"><circle cx="60" cy="48" r="44" fill="' + c + '" opacity="0.28"/>' + (shapes[id] || motifSvg('star')) + '</svg>';
}
function potionSvg(id) {
  const p = POTION_LIBRARY[id] || { color: '#38bdf8' };
  return '<svg viewBox="0 0 80 96" class="potion-svg"><rect x="30" y="6" width="20" height="14" rx="4" fill="#92400e"/>' +
    '<path d="M32 20 L32 38 Q12 52 16 72 Q20 90 40 90 Q60 90 64 72 Q68 52 48 38 L48 20Z" fill="' + p.color + '"/>' +
    '<path d="M22 66 Q40 56 58 66 Q56 84 40 84 Q24 84 22 66Z" fill="#ffffff" opacity="0.35"/>' +
    '<circle cx="32" cy="62" r="5" fill="#fff" opacity="0.85"/><circle cx="48" cy="52" r="4" fill="#fff" opacity="0.8"/>' +
    '<path d="M40 44 l3.4 7 7.6 1 -5.5 5.2 1.4 7.6 -6.9 -3.7 -6.9 3.7 1.4 -7.6 -5.5 -5.2 7.6 -1Z" fill="#fef9c3"/></svg>';
}
function nodeIconSvg(kind) {
  const icons = {
    battle: '<path d="M18 66 L58 18 M58 66 L18 18" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M58 18 L50 30 M58 18 L46 20 M18 18 L26 30 M18 18 L30 20" stroke="#fde047" stroke-width="7" stroke-linecap="round"/>',
    elite: '<path d="M38 8 l7 20 21 2 -16 14 5 21 -17 -11 -17 11 5 -21 -16 -14 21 -2Z" fill="#fde047" stroke="#fff" stroke-width="3"/>',
    shop: '<path d="M14 30 L62 30 L56 62 L20 62Z" fill="#fff"/><path d="M26 30 Q38 10 50 30" stroke="#fff" stroke-width="7" fill="none"/><circle cx="38" cy="46" r="10" fill="#f59e0b"/>',
    rest: '<path d="M38 8 Q56 30 48 50 Q44 60 38 60 Q32 60 28 50 Q20 30 38 8Z" fill="#f97316"/><path d="M38 30 Q47 42 42 54 Q38 58 34 54 Q29 42 38 30Z" fill="#fde047"/><path d="M16 68 L60 58 M16 58 L60 68" stroke="#713f12" stroke-width="8" stroke-linecap="round"/>',
    treasure: '<rect x="10" y="34" width="56" height="34" rx="6" fill="#92400e"/><path d="M10 38 Q38 12 66 38Z" fill="#b45309"/><rect x="33" y="20" width="10" height="48" fill="#fbbf24"/><circle cx="38" cy="46" r="7" fill="#451a03"/>',
    event: '<circle cx="38" cy="38" r="30" fill="#ede9fe"/><text x="38" y="54" font-size="42" font-weight="900" text-anchor="middle" fill="#6d28d9">?</text>',
    boss: '<path d="M14 58 L20 22 L32 42 L38 14 L44 42 L56 22 L62 58Z" fill="#f59e0b"/><circle cx="38" cy="50" r="7" fill="#dc2626"/>',
  };
  return '<svg viewBox="0 0 76 76" class="node-svg">' + (icons[kind] || icons.battle) + '</svg>';
}
