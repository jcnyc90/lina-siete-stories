/* Lina Siete Stories v2 — Block 8: Northern Blvd & 82nd St Commercial Strip
 * Registers on window.LS_BLOCKS.northern_blvd
 * Features: textured brick & roofline cornice brackets, padded storefront neon signs,
 * K & L Deli, crosswalks, yellow tactile curb ramps, Q66/Citi Bike, street trees with
 * dappled shadows, green NYC streetlamps, parked cars, colliders, hotspots.
 */
(function (root) {
  const TILE = 16;

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function fillBrickWall(g, x, y, w, h, tones, mortar) {
    px(g, x, y, w, h, mortar);
    const bh = 4, bw = 8;
    for (let r = 0; r * bh < h; r++) {
      const by = y + r * bh;
      const off = (r % 2) * 4;
      for (let c = -1; c * bw < w + 4; c++) {
        const bx = x + c * bw + off;
        const x0 = Math.max(x, bx + 1), x1 = Math.min(x + w, bx + bw);
        const y0 = by + 1, y1 = Math.min(y + h, by + bh);
        if (x1 <= x0 || y1 <= y0) continue;
        px(g, x0, y0, x1 - x0, y1 - y0, tones[Math.abs(r * 7 + c * 13) % tones.length]);
      }
    }
  }

  function drawCornice(g, x, y, w, baseCol, trimCol, bracketCol) {
    px(g, x, y - 4, w, 4, baseCol);
    px(g, x, y - 5, w, 1, trimCol);
    px(g, x, y, w, 2, 'rgba(20,16,28,0.34)');
    // Ornate repeating cornice brackets along roofline
    for (let bx = x + 4; bx < x + w - 4; bx += 10) {
      px(g, bx, y, 3, 5, bracketCol);
      px(g, bx + 1, y, 1, 4, trimCol);
      px(g, bx, y + 4, 3, 1, '#1f1a24');
    }
  }

  function drawWindow(g, wx, wy, w, h, lit) {
    px(g, wx - 1, wy - 2, w + 2, 2, '#ded0b6');
    px(g, wx, wy, w, h, '#1c1622');
    px(g, wx + 1, wy + 1, w - 2, h - 2, lit ? '#ffe299' : '#6c9ab8');
    px(g, wx + 1, wy + 1, Math.floor((w - 2) * 0.45), Math.floor((h - 2) * 0.4), lit ? '#fff6d6' : '#a8d5eb');
    px(g, wx + Math.floor(w / 2), wy + 1, 1, h - 2, '#efe5d0');
    px(g, wx + 1, wy + Math.floor(h / 2), w - 2, 1, '#efe5d0');
    px(g, wx - 1, wy + h, w + 2, 2, '#cfc0a5');
  }

  function drawAwning(g, x, y, w, h, c1, c2) {
    const stripe = 6;
    for (let dx = 0; dx < w; dx += stripe) {
      const sw = Math.min(stripe, w - dx);
      px(g, x + dx, y, sw, h, Math.floor(dx / stripe) % 2 === 0 ? c1 : c2);
      px(g, x + dx, y + h, sw, 2, '#181216');
    }
    px(g, x, y, w, 1, 'rgba(255,255,255,0.28)');
  }

  function drawNeonSign(g, cx, y, minW, h, bg, glowColor, text, textColor, elapsed) {
    const pulse = 0.78 + 0.22 * Math.sin((elapsed || 0) * 3.8 + cx * 0.04);
    g.save();
    g.font = 'bold 6px "Courier New", monospace';
    const measured = Math.ceil(g.measureText(text).width);
    const w = Math.max(minW, measured + 16);
    const x = Math.round(cx - w / 2);

    g.fillStyle = glowColor;
    g.globalAlpha = 0.24 * pulse;
    g.fillRect(x - 3, Math.round(y - 2), w + 6, h + 4);
    g.globalAlpha = 1;
    px(g, x - 1, y - 1, w + 2, h + 2, '#181216');
    px(g, x, y, w, h, bg);
    g.strokeStyle = glowColor;
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = textColor;
    g.fillText(text, x + w / 2, y + h / 2 + 0.5);
    g.restore();
  }

  function drawStreetSign(g, poleX, poleTopY, poleBottomY, text) {
    px(g, poleX - 1, poleTopY, 2, poleBottomY - poleTopY, '#3a3f4a');
    px(g, poleX - 2, poleBottomY - 2, 4, 2, '#2a2f3a');
    g.save();
    g.font = 'bold 6px "Courier New", monospace';
    const tw = Math.ceil(g.measureText(text).width);
    const w = tw + 14;
    const h = 11;
    const x = Math.round(poleX - w / 2);
    const y = Math.round(poleTopY - h + 2);
    px(g, x - 1, y - 1, w + 2, h + 2, '#181216');
    px(g, x, y, w, h, '#1b6b3f');
    g.strokeStyle = '#f5f7f5';
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fffdf5';
    g.fillText(text, x + w / 2, y + h / 2 + 0.5);
    g.restore();
  }

  function drawCurbRamp(g, x, y, w, h) {
    px(g, x, y, w, h, '#e8b923');
    for (let dy = 2; dy < h - 1; dy += 3) {
      for (let dx = 2; dx < w - 1; dx += 3) {
        px(g, x + dx, y + dy, 1, 1, '#9e7808');
      }
    }
  }

  function drawDappledShadow(g, cx, cy, rx, ry) {
    const spots = [
      [-10, -2, 5, 3], [-4, -4, 7, 3], [3, -3, 6, 3], [9, -1, 5, 2],
      [-12, 1, 6, 2], [-5, 1, 8, 3], [4, 1, 7, 3], [11, 2, 4, 2],
      [-8, 4, 6, 2], [0, 4, 7, 2], [7, 4, 5, 2],
    ];
    g.fillStyle = 'rgba(24, 28, 44, 0.18)';
    for (const [dx, dy, w, h] of spots) {
      g.fillRect(Math.round(cx + dx * (rx / 14)), Math.round(cy + dy * (ry / 5)), w, h);
    }
  }

  function drawStreetTree(g, cx, cy) {
    // Brick-bordered tree pit
    px(g, cx - 10, cy - 3, 20, 8, '#7a7063');
    px(g, cx - 8, cy - 2, 16, 6, '#4d3a2c');
    px(g, cx - 5, cy - 1, 4, 2, '#5c4635');
    // Dappled foliage shadow across sidewalk
    drawDappledShadow(g, cx + 8, cy + 4, 16, 6);
    // Textured trunk
    px(g, cx - 3, cy - 22, 6, 22, '#573c28');
    px(g, cx - 2, cy - 22, 2, 22, '#755339');
    px(g, cx + 1, cy - 20, 1, 18, '#3d281a');
    // Multi-tone rounded canopy clusters
    px(g, cx - 13, cy - 34, 26, 15, '#265c36');
    px(g, cx - 11, cy - 38, 22, 17, '#327846');
    px(g, cx - 8, cy - 41, 16, 14, '#449957');
    px(g, cx - 6, cy - 39, 9, 6, '#66bf70');
    px(g, cx + 2, cy - 35, 6, 5, '#53ad61');
    // Tiny sunlit leaf highlights
    px(g, cx - 9, cy - 33, 3, 2, '#82d684');
    px(g, cx + 4, cy - 30, 3, 2, '#2d6b3e');
  }

  function drawStreetLamp(g, cx, cy) {
    // Subtle ground halo pool
    g.fillStyle = 'rgba(255, 228, 150, 0.14)';
    g.fillRect(Math.round(cx - 12), Math.round(cy - 2), 24, 9);
    // Cast-iron green base & pole
    px(g, cx - 4, cy - 3, 8, 5, '#1d382c');
    px(g, cx - 3, cy - 6, 6, 3, '#294f3e');
    px(g, cx - 1, cy - 42, 3, 36, '#1f4031');
    px(g, cx - 1, cy - 42, 1, 36, '#396b54');
    // Curved decorative arm + lantern
    px(g, cx - 2, cy - 44, 9, 2, '#294f3e');
    px(g, cx + 4, cy - 42, 4, 2, '#1a2e25');
    px(g, cx + 3, cy - 40, 6, 6, '#ffe599');
    px(g, cx + 4, cy - 39, 4, 4, '#fff8dc');
    px(g, cx + 2, cy - 41, 8, 1, '#181216');
  }

  function drawParkedCar(g, x, y, bodyCol, roofCol) {
    // Contact shadow
    g.fillStyle = 'rgba(18, 16, 30, 0.34)';
    g.fillRect(Math.round(x + 2), Math.round(y + 18), 44, 6);
    // Wheels
    px(g, x + 6, y + 17, 9, 5, '#16161c');
    px(g, x + 8, y + 18, 5, 3, '#9aa0ad');
    px(g, x + 31, y + 17, 9, 5, '#16161c');
    px(g, x + 33, y + 18, 5, 3, '#9aa0ad');
    // Lower body
    px(g, x, y + 7, 46, 11, '#181216');
    px(g, x + 1, y + 8, 44, 9, bodyCol);
    px(g, x + 1, y + 8, 44, 2, 'rgba(255,255,255,0.28)');
    // Cabin & windows
    px(g, x + 9, y + 1, 26, 7, '#181216');
    px(g, x + 10, y + 2, 24, 5, roofCol);
    px(g, x + 12, y + 3, 9, 4, '#92bfd6');
    px(g, x + 23, y + 3, 9, 4, '#92bfd6');
    // Headlight & taillight
    px(g, x + 1, y + 11, 2, 3, '#ffe98a');
    px(g, x + 43, y + 11, 2, 3, '#e84a4a');
  }

  function drawBusSign(g, x, y) {
    const w = 24, h = 13;
    const sx = Math.round(x - w / 2);
    const sy = Math.round(y - h);
    px(g, x - 1, y, 2, 24, '#505663');
    px(g, sx - 1, sy - 1, w + 2, h + 2, '#181216');
    px(g, sx, sy, w, h, '#2466b5');
    g.save();
    g.strokeStyle = '#f2f7ff';
    g.lineWidth = 1;
    g.strokeRect(sx + 0.5, sy + 0.5, w - 1, h - 1);
    g.font = 'bold 6px "Courier New", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fffdf5';
    g.fillText('Q66', sx + w / 2, sy + h / 2 + 0.5);
    g.restore();
  }

  function drawCitiBikeDock(g, x, y) {
    px(g, x, y + 10, 44, 4, '#6e7582');
    for (let i = 0; i < 3; i++) {
      const bx = x + 4 + i * 14;
      px(g, bx, y + 4, 8, 8, '#181216');
      px(g, bx + 1, y + 5, 6, 6, '#1f6fb2');
      px(g, bx + 2, y + 2, 4, 2, '#d8dde6');
    }
  }

  const WARM_BRICK = ['#b56248', '#c26f55', '#a3563d', '#cc7a60'];
  const CREAM_BRICK = ['#c99e70', '#d4aa7b', '#b88d60', '#ddb587'];
  const DARK_BRICK = ['#824c44', '#8f574e', '#734039', '#996057'];

  // 48 tiles wide x 18 tiles tall (768 x 288 px)
  const BLOCK = {
    id: 'northern_blvd',
    name: 'Northern Blvd & 82nd St',
    address: '82-00 Northern Blvd (East Elmhurst / Corona Border)',
    title: 'Northern Blvd & 82nd St',
    subtitle: 'East Elmhurst / Corona Border',
    tileSize: TILE,
    exitTo: { blockId: 'block6_courtyard', x: 402, y: 246, dir: 3 },
    cols: 48,
    rows: 18,
    w: 48 * TILE,
    h: 18 * TILE,
    spawn: { x: 24 * TILE, y: 11 * TILE + 6, dir: 0 },
    solids: [
      // North side commercial storefronts
      { x: 1 * TILE, y: 1 * TILE, w: 10 * TILE, h: 7 * TILE, id: 'diner_bldg' },
      { x: 12 * TILE, y: 2 * TILE, w: 8 * TILE, h: 6 * TILE, id: 'bakery_shop_bldg' },
      { x: 26 * TILE, y: 1 * TILE, w: 10 * TILE, h: 7 * TILE, id: 'kl_deli_bldg' },
      { x: 37 * TILE, y: 2 * TILE, w: 10 * TILE, h: 6 * TILE, id: 'hardware_bldg' },
      // Street tree pits
      { x: 1 * TILE, y: 10 * TILE + 5, w: 16, h: 8, id: 'tree_pit_1' },
      { x: 11 * TILE, y: 10 * TILE + 5, w: 16, h: 8, id: 'tree_pit_2' },
      { x: 28 * TILE + 4, y: 10 * TILE + 5, w: 16, h: 8, id: 'tree_pit_3' },
      { x: 36 * TILE, y: 10 * TILE + 5, w: 16, h: 8, id: 'tree_pit_4' },
      { x: 45 * TILE, y: 10 * TILE + 5, w: 16, h: 8, id: 'tree_pit_5' },
      // Citi Bike dock
      { x: 39 * TILE, y: 10 * TILE + 4, w: 44, h: 12, id: 'citibike_solid' },
      // Parked cars along Northern Blvd curb
      { x: 4 * TILE, y: 12 * TILE + 6, w: 46, h: 18, id: 'car_1' },
      { x: 14 * TILE, y: 12 * TILE + 6, w: 46, h: 18, id: 'car_2' },
      { x: 31 * TILE, y: 12 * TILE + 6, w: 46, h: 18, id: 'car_3' },
    ],
    hotspots: [
      { id: 'c5_diner', x: 6 * TILE, y: 8 * TILE + 12, r: 28, label: 'DINER' },
      { id: 'c5_kl_deli', x: 31 * TILE, y: 8 * TILE + 12, r: 28, label: 'K & L DELI' },
      { id: 'c5_q66_stop', x: 18 * TILE + 8, y: 11 * TILE + 2, r: 24, label: 'Q66 BUS' },
      { id: 'c5_citibike', x: 40 * TILE + 6, y: 10 * TILE + 10, r: 26, label: 'CITI BIKE' },
      { id: 'northern_sign', x: 25 * TILE + 10, y: 11 * TILE + 2, r: 24, label: 'NORTHERN · 82' },
    ],
    npcs: [
      { id: 'lizzy_npc', name: 'Lizzy', x: 31 * TILE + 4, y: 8 * TILE + 12, dir: 0 },
    ],

    drawGround(g, elapsed) {
      // Soft sky/roofline backdrop behind buildings
      px(g, 0, 0, this.w, 8 * TILE, '#353a4c');

      // Base asphalt road (Northern Blvd + 82nd St)
      for (let ty = 0; ty < this.rows; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          const isRoad = ty >= 12 || (tx >= 21 && tx <= 24);
          if (!isRoad) continue;
          const sx = tx * TILE, sy = ty * TILE;
          px(g, sx, sy, TILE, TILE, '#44495e');
          if ((tx * 7 + ty * 3) % 4 === 0) px(g, sx + 4, sy + 6, 1, 1, '#555b73');
          if ((tx * 9 + ty * 5) % 5 === 0) px(g, sx + 11, sy + 12, 1, 1, '#34384a');
        }
      }
      // Double yellow center line along Northern Blvd
      px(g, 0, 15 * TILE - 1, this.w, 1, '#f2c94c');
      px(g, 0, 15 * TILE + 1, this.w, 1, '#f2c94c');
      // 82nd St vertical double yellow line
      px(g, 23 * TILE - 1, 0, 1, 12 * TILE, '#f2c94c');
      px(g, 23 * TILE + 1, 0, 1, 12 * TILE, '#f2c94c');

      // Zebra crosswalk across 82nd St (north sidewalk corridor)
      for (let ty = 8; ty < 12; ty++) {
        px(g, 21 * TILE + 2, ty * TILE + 4, 60, 8, '#e3e6eb');
      }
      // Zebra crosswalk across Northern Blvd (west & east of 82nd)
      for (let ty = 12; ty < this.rows; ty++) {
        px(g, 21 * TILE + 6, ty * TILE + 3, 20, 7, '#e3e6eb');
        px(g, 23 * TILE + 6, ty * TILE + 3, 20, 7, '#e3e6eb');
      }

      // Sidewalk concrete slabs (rows 8..11, west and east of 82nd St)
      const drawSlab = (tx, ty) => {
        const sx = tx * TILE, sy = ty * TILE;
        px(g, sx, sy, TILE, TILE, (tx + ty) % 5 === 0 ? '#e3d6bc' : '#e8dcc3');
        px(g, sx, sy, TILE, 1, '#f7efdc');
        px(g, sx, sy, 1, TILE, '#f7efdc');
        px(g, sx, sy + TILE - 1, TILE, 1, '#c4b497');
        px(g, sx + TILE - 1, sy, 1, TILE, '#c4b497');
        if ((tx * 7 + ty * 3) % 4 === 0) px(g, sx + 5, sy + 9, 1, 1, '#d1c2a7');
      };
      for (let ty = 8; ty < 12; ty++) {
        for (let tx = 0; tx < 21; tx++) drawSlab(tx, ty);
        for (let tx = 25; tx < this.cols; tx++) drawSlab(tx, ty);
      }

      // Curb lip
      px(g, 0, 12 * TILE - 2, 21 * TILE, 2, '#b0a28a');
      px(g, 25 * TILE, 12 * TILE - 2, (this.cols - 25) * TILE, 2, '#b0a28a');
      px(g, 0, 12 * TILE, this.w, 2, '#2d3140');

      // Yellow tactile curb ramps at 82nd St corners
      drawCurbRamp(g, 20 * TILE + 4, 11 * TILE + 8, 12, 6);
      drawCurbRamp(g, 25 * TILE + 1, 11 * TILE + 8, 12, 6);

      // Buildings with ornate roofline cornice brackets
      // 1) Northern Star Diner (classic retro neon)
      fillBrickWall(g, 1 * TILE, 1 * TILE, 10 * TILE, 7 * TILE, CREAM_BRICK, '#8f6c47');
      drawCornice(g, 1 * TILE, 1 * TILE, 10 * TILE, '#4a3d33', '#efe2c6', '#6e5c4e');
      drawWindow(g, 2 * TILE, 2 * TILE, 18, 20, true);
      drawWindow(g, 5 * TILE, 2 * TILE, 18, 20, true);
      drawWindow(g, 8 * TILE, 2 * TILE, 18, 20, false);
      drawAwning(g, 1 * TILE + 2, 5 * TILE + 4, 10 * TILE - 4, 9, '#d93848', '#fff7e6');
      px(g, 2 * TILE + 4, 6 * TILE + 2, 34, 24, '#181216');
      px(g, 2 * TILE + 6, 6 * TILE + 4, 30, 20, '#ffe49e');
      px(g, 6 * TILE + 10, 6 * TILE + 2, 22, 30, '#181216');
      px(g, 6 * TILE + 12, 6 * TILE + 4, 18, 28, '#2d4759');
      drawNeonSign(g, 6 * TILE, 4 * TILE + 4, 78, 13, '#1e132b', '#ff4f87', '82ND DINER', '#fff0f5', elapsed);

      // 2) Neighboring corner shop
      fillBrickWall(g, 12 * TILE, 2 * TILE, 8 * TILE, 6 * TILE, WARM_BRICK, '#753c2b');
      drawCornice(g, 12 * TILE, 2 * TILE, 8 * TILE, '#3d302b', '#e6d3b3', '#614c44');
      drawWindow(g, 13 * TILE, 2 * TILE + 8, 18, 16, false);
      drawWindow(g, 17 * TILE, 2 * TILE + 8, 18, 16, true);
      drawAwning(g, 12 * TILE + 2, 5 * TILE + 6, 8 * TILE - 4, 8, '#367554', '#fff5d9');
      px(g, 15 * TILE, 6 * TILE + 4, 22, 28, '#181216');
      px(g, 15 * TILE + 2, 6 * TILE + 6, 18, 26, '#39525e');

      // 3) K & L Deli (Story Bible Ch. 5 & Ch. 7 landmark)
      fillBrickWall(g, 26 * TILE, 1 * TILE, 10 * TILE, 7 * TILE, WARM_BRICK, '#703a2b');
      drawCornice(g, 26 * TILE, 1 * TILE, 10 * TILE, '#3b2e33', '#ebdcc0', '#634d56');
      drawWindow(g, 27 * TILE, 2 * TILE, 18, 20, true);
      drawWindow(g, 30 * TILE, 2 * TILE, 18, 20, false);
      drawWindow(g, 33 * TILE, 2 * TILE, 18, 20, true);
      drawAwning(g, 26 * TILE + 2, 5 * TILE + 4, 10 * TILE - 4, 9, '#2a6cb8', '#fff5dc');
      px(g, 27 * TILE + 6, 6 * TILE + 2, 32, 24, '#181216');
      px(g, 27 * TILE + 8, 6 * TILE + 4, 28, 20, '#9cc4de');
      px(g, 31 * TILE + 4, 6 * TILE + 2, 22, 30, '#181216');
      px(g, 31 * TILE + 6, 6 * TILE + 4, 18, 28, '#324854');
      drawNeonSign(g, 31 * TILE, 4 * TILE + 5, 78, 13, '#142033', '#52b8ff', 'K & L DELI', '#eaf6ff', elapsed);

      // 4) East Hardware / Pharmacy strip
      fillBrickWall(g, 37 * TILE, 2 * TILE, 10 * TILE, 6 * TILE, DARK_BRICK, '#4f2d28');
      drawCornice(g, 37 * TILE, 2 * TILE, 10 * TILE, '#30282b', '#d9cab0', '#54464b');
      drawWindow(g, 38 * TILE, 2 * TILE + 8, 18, 16, false);
      drawWindow(g, 41 * TILE, 2 * TILE + 8, 18, 16, true);
      drawWindow(g, 44 * TILE, 2 * TILE + 8, 18, 16, false);
      drawAwning(g, 37 * TILE + 2, 5 * TILE + 6, 10 * TILE - 4, 8, '#c98828', '#fff4dc');
      px(g, 41 * TILE, 6 * TILE + 4, 22, 28, '#181216');
      px(g, 41 * TILE + 2, 6 * TILE + 6, 18, 26, '#384654');

      // Street trees with dappled shadows
      for (const tx of [1 * TILE + 8, 11 * TILE + 8, 28 * TILE + 12, 36 * TILE + 8, 45 * TILE + 8]) {
        drawStreetTree(g, tx, 10 * TILE + 8);
      }

      // Green NYC cast-iron streetlamps
      for (const lx of [9 * TILE + 6, 19 * TILE + 12, 30 * TILE + 2, 34 * TILE + 4, 43 * TILE + 8]) {
        drawStreetLamp(g, lx, 11 * TILE + 8);
      }

      // Q66 bus stop sign & Citi Bike dock
      drawBusSign(g, 18 * TILE + 8, 10 * TILE + 2);
      drawCitiBikeDock(g, 39 * TILE, 10 * TILE);

      // Street sign post: NORTHERN · 82 (clear of trees & lamps)
      drawStreetSign(g, 25 * TILE + 10, 10 * TILE + 2, 11 * TILE + 12, 'NORTHERN · 82');

      // Parked cars along Northern Blvd
      drawParkedCar(g, 4 * TILE, 12 * TILE + 2, '#c94949', '#b03a3a');
      drawParkedCar(g, 14 * TILE, 12 * TILE + 2, '#3d78a8', '#2f608a');
      drawParkedCar(g, 31 * TILE, 12 * TILE + 2, '#e3e6ed', '#c5cbd6');
    },

    drawForeground() {},

    draw(g, t) {
      this.drawGround(g, t);
      this.drawForeground(g, t);
    },
  };

  root.LS_BLOCKS = root.LS_BLOCKS || {};
  root.LS_BLOCKS.northern_blvd = BLOCK;
})(window);
