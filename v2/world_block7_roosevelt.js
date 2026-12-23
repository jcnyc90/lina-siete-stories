/* Lina Siete Stories v2 — Block 7: Roosevelt Ave / Elevated 7 Train (74th St–Broadway)
 * Registers on window.LS_BLOCKS.roosevelt_7train
 * Features: steel elevated trestle shadow & columns, station stairs, corner bodegas
 * with neon glow, Mango Rico smoothie stand, sidewalk vendors, colliders, hotspots.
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

  function drawWindow(g, wx, wy, w, h, lit) {
    px(g, wx - 1, wy - 2, w + 2, 2, '#d6ccb8');
    px(g, wx, wy, w, h, '#181216');
    px(g, wx + 1, wy + 1, w - 2, h - 2, lit ? '#ffe299' : '#58829e');
    px(g, wx + 1, wy + 1, Math.floor((w - 2) * 0.45), Math.floor((h - 2) * 0.4), lit ? '#fff6d6' : '#96c2de');
    px(g, wx + Math.floor(w / 2), wy + 1, 1, h - 2, '#e8e0cf');
    px(g, wx + 1, wy + Math.floor(h / 2), w - 2, 1, '#e8e0cf');
    px(g, wx - 1, wy + h, w + 2, 2, '#b8ae99');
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

  function drawNeonSign(g, x, y, w, h, bg, glowColor, text, textColor, elapsed) {
    const pulse = 0.72 + 0.28 * Math.sin((elapsed || 0) * 4.2 + x * 0.05);
    g.save();
    g.fillStyle = glowColor;
    g.globalAlpha = 0.22 * pulse;
    g.fillRect(Math.round(x - 4), Math.round(y - 3), w + 8, h + 6);
    g.globalAlpha = 1;
    px(g, x - 1, y - 1, w + 2, h + 2, '#181216');
    px(g, x, y, w, h, bg);
    g.strokeStyle = glowColor;
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    g.font = 'bold 6px "Courier New", monospace';
    g.textAlign = 'center';
    g.fillStyle = textColor;
    g.fillText(text, x + Math.floor(w / 2), y + h - 3);
    g.restore();
  }

  function drawElevatedColumn(g, cx, cy) {
    // Ground contact shadow
    g.fillStyle = 'rgba(18, 16, 30, 0.34)';
    g.fillRect(Math.round(cx - 10), Math.round(cy + 2), 26, 9);
    // Concrete footing + bolts
    px(g, cx - 8, cy - 2, 16, 8, '#8a8d96');
    px(g, cx - 7, cy - 1, 14, 2, '#b0b4bd');
    px(g, cx - 6, cy + 4, 12, 2, '#5c5f69');
    // Riveted steel I-beam column (elevated 7 train green-gray steel)
    px(g, cx - 5, cy - 92, 10, 92, '#2d4745');
    px(g, cx - 4, cy - 92, 3, 92, '#436966');
    px(g, cx + 2, cy - 92, 2, 92, '#1f3331');
    for (let ry = cy - 86; ry < cy - 4; ry += 10) {
      px(g, cx - 3, ry, 1, 1, '#6f9691');
      px(g, cx + 2, ry, 1, 1, '#6f9691');
    }
    // Cross-brace plate near top
    px(g, cx - 9, cy - 92, 18, 8, '#283f3d');
    px(g, cx - 8, cy - 91, 16, 2, '#4e7874');
  }

  function drawVendorCart(g, x, y, canopyA, canopyB, label) {
    // Ground shadow
    g.fillStyle = 'rgba(18, 16, 30, 0.25)';
    g.fillRect(Math.round(x + 2), Math.round(y + 18), 30, 6);
    // Cart wheels
    px(g, x + 5, y + 17, 5, 5, '#181216');
    px(g, x + 6, y + 18, 3, 3, '#7b808c');
    px(g, x + 22, y + 17, 5, 5, '#181216');
    px(g, x + 23, y + 18, 3, 3, '#7b808c');
    // Metal cart body
    px(g, x + 2, y + 6, 28, 12, '#181216');
    px(g, x + 3, y + 7, 26, 10, '#c8cfd9');
    px(g, x + 3, y + 7, 26, 3, '#ebeff5');
    // Display items (mangos, fruit cups, pastries)
    px(g, x + 6, y + 3, 5, 4, '#f5a623');
    px(g, x + 12, y + 3, 5, 4, '#e85d75');
    px(g, x + 18, y + 3, 5, 4, '#7bd959');
    px(g, x + 24, y + 4, 3, 3, '#ffd94a');
    // Support poles
    px(g, x + 3, y - 10, 2, 16, '#5c616e');
    px(g, x + 27, y - 10, 2, 16, '#5c616e');
    // Striped umbrella/canopy
    drawAwning(g, x - 2, y - 14, 36, 7, canopyA, canopyB);
    if (label) {
      g.font = 'bold 5px "Courier New", monospace';
      g.textAlign = 'center';
      g.fillStyle = '#fffdf5';
      g.fillText(label, x + 16, y + 15);
    }
  }

  function drawStationStairs(g, x, y) {
    // Grounded frame for 74th St-Broadway elevated mezzanine staircase
    px(g, x - 2, y - 34, 48, 56, '#181216');
    px(g, x, y - 32, 44, 52, '#2d4745');
    // Green-painted steel canopy roof
    px(g, x - 4, y - 40, 52, 8, '#1f3634');
    px(g, x - 3, y - 39, 50, 2, '#4a7a74');
    // Stairway header sign
    px(g, x + 2, y - 30, 40, 10, '#162426');
    px(g, x + 4, y - 28, 7, 6, '#9c3fa3'); // 7 train purple bullet
    g.font = 'bold 5px "Courier New", monospace';
    g.textAlign = 'center';
    g.fillStyle = '#fffdf5';
    g.fillText('7', x + 7.5, y - 23);
    g.fillStyle = '#ffe27a';
    g.fillText('74 ST', x + 27, y - 23);
    // Ascending concrete steps
    for (let i = 0; i < 8; i++) {
      const sy = y - 18 + i * 5;
      px(g, x + 5, sy, 34, 4, i % 2 === 0 ? '#b7bcc4' : '#9aa0a8');
      px(g, x + 5, sy, 34, 1, '#dce0e6');
      px(g, x + 5, sy + 3, 34, 1, '#686e78');
    }
    // Handrails
    px(g, x + 3, y - 19, 2, 41, '#d4d9e0');
    px(g, x + 39, y - 19, 2, 41, '#d4d9e0');
    px(g, x + 21, y - 19, 2, 41, '#d4d9e0');
  }

  function drawCurbRamp(g, x, y, w, h) {
    px(g, x, y, w, h, '#e8b923');
    for (let dy = 2; dy < h - 1; dy += 3) {
      for (let dx = 2; dx < w - 1; dx += 3) {
        px(g, x + dx, y + dy, 1, 1, '#9e7808');
      }
    }
  }

  const BODEGA_BRICK = ['#9e4c3a', '#ab5744', '#8f4131', '#b5614d'];
  const MANGO_BRICK = ['#c98744', '#d6944e', '#b57638', '#dea05a'];
  const ANNEX_BRICK = ['#7d6f62', '#8a7c6e', '#6e6155', '#968779'];

  // 48 tiles wide x 18 tiles tall (768 x 288 px)
  const BLOCK = {
    id: 'roosevelt_7train',
    title: 'Roosevelt Ave · 74th St–Broadway',
    subtitle: 'Elevated 7 Train Corridor',
    cols: 48,
    rows: 18,
    w: 48 * TILE,
    h: 18 * TILE,
    spawn: { x: 24 * TILE, y: 11 * TILE + 6, dir: 0 },
    solids: [
      // Buildings along north side of Roosevelt Ave
      { x: 1 * TILE, y: 1 * TILE, w: 10 * TILE, h: 7 * TILE, id: 'bodega_west_bldg' },
      { x: 12 * TILE, y: 2 * TILE, w: 9 * TILE, h: 6 * TILE, id: 'mango_rico_bldg' },
      { x: 23 * TILE, y: 1 * TILE + 4, w: 3 * TILE, h: 6 * TILE + 12, id: 'station_stairs_solid' },
      { x: 28 * TILE, y: 2 * TILE, w: 8 * TILE, h: 6 * TILE, id: 'annex_bldg' },
      { x: 37 * TILE, y: 1 * TILE, w: 10 * TILE, h: 7 * TILE, id: 'bodega_east_bldg' },
      // Elevated 7 Train steel support columns on sidewalk edge
      { x: 6 * TILE - 8, y: 11 * TILE + 10, w: 16, h: 8, id: 'el_col_1' },
      { x: 18 * TILE - 8, y: 11 * TILE + 10, w: 16, h: 8, id: 'el_col_2' },
      { x: 30 * TILE - 8, y: 11 * TILE + 10, w: 16, h: 8, id: 'el_col_3' },
      { x: 42 * TILE - 8, y: 11 * TILE + 10, w: 16, h: 8, id: 'el_col_4' },
      // Sidewalk vendor carts
      { x: 8 * TILE + 6, y: 9 * TILE + 6, w: 30, h: 14, id: 'vendor_mango_solid' },
      { x: 33 * TILE + 4, y: 9 * TILE + 6, w: 30, h: 14, id: 'vendor_churro_solid' },
    ],
    hotspots: [
      { id: 'c2_timetable', x: 24 * TILE + 8, y: 8 * TILE + 14, r: 28, label: '7:14 STAIRS' },
      { id: 'c2_mango_rico', x: 16 * TILE + 8, y: 8 * TILE + 12, r: 28, label: 'MANGO RICO' },
      { id: 'c2_annex_box', x: 31 * TILE + 8, y: 8 * TILE + 12, r: 26, label: 'ANNEX DROP' },
      { id: 'c2_bodega_west', x: 6 * TILE, y: 8 * TILE + 12, r: 26, label: 'BODEGA' },
      { id: 'c2_vendor_churro', x: 34 * TILE + 4, y: 9 * TILE + 16, r: 26, label: 'VENDOR' },
      { id: 'roosevelt_sign', x: 21 * TILE + 8, y: 11 * TILE + 2, r: 22, label: '74 ST / ROOSEVELT' },
    ],
    npcs: [
      { id: 'mango_vendor', name: 'Tío Héctor', x: 16 * TILE + 8, y: 8 * TILE + 10, dir: 0 },
      { id: 'churro_vendor', name: 'Vendor', x: 34 * TILE + 4, y: 9 * TILE + 12, dir: 0 },
    ],

    drawGround(g, elapsed) {
      // Base asphalt road (Roosevelt Ave)
      px(g, 0, 0, this.w, this.h, '#373b4a');
      for (let ty = 12; ty < this.rows; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          const sx = tx * TILE, sy = ty * TILE;
          px(g, sx, sy, TILE, TILE, '#3d4254');
          if ((tx * 5 + ty * 3) % 4 === 0) px(g, sx + 4, sy + 7, 1, 1, '#4f556b');
          if ((tx * 11 + ty * 7) % 5 === 0) px(g, sx + 11, sy + 12, 1, 1, '#2b2f3d');
        }
      }
      // Double yellow center line on Roosevelt Ave
      px(g, 0, 15 * TILE - 1, this.w, 1, '#f2c94c');
      px(g, 0, 15 * TILE + 1, this.w, 1, '#f2c94c');

      // Cross-street 74th St crosswalk at cols 20..22
      for (let ty = 12; ty < this.rows; ty++) {
        px(g, 20 * TILE + 2, ty * TILE + 3, 22, 7, '#d9dce0');
      }

      // Sidewalk concrete slabs (rows 8..11)
      for (let ty = 8; ty < 12; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          const sx = tx * TILE, sy = ty * TILE;
          px(g, sx, sy, TILE, TILE, (tx + ty) % 5 === 0 ? '#cfc7b8' : '#d8d0c0');
          px(g, sx, sy, TILE, 1, '#e8e0d0');
          px(g, sx, sy, 1, TILE, '#e8e0d0');
          px(g, sx, sy + TILE - 1, TILE, 1, '#b0a898');
          px(g, sx + TILE - 1, sy, 1, TILE, '#b0a898');
          if ((tx * 7 + ty * 3) % 4 === 0) px(g, sx + 6, sy + 10, 1, 1, '#bfb7a6');
        }
      }
      // Curb lip
      px(g, 0, 12 * TILE - 2, this.w, 2, '#999284');
      px(g, 0, 12 * TILE, this.w, 2, '#242733');
      // Tactile yellow curb ramp at 74th St crosswalk
      drawCurbRamp(g, 20 * TILE + 3, 11 * TILE + 8, 20, 6);

      // Steel elevated 7 Train trestle shadow band across sidewalk & road
      const shift = Math.sin((elapsed || 0) * 0.4) * 2;
      g.fillStyle = 'rgba(16, 18, 30, 0.24)';
      g.fillRect(0, 10 * TILE + 6, this.w, 5 * TILE);
      // Tie-slat light streaks filtering through the tracks
      g.fillStyle = 'rgba(255, 232, 180, 0.11)';
      for (let sx = -16; sx < this.w + 16; sx += 18) {
        g.fillRect(Math.round(sx + shift), 10 * TILE + 8, 6, 4 * TILE + 12);
      }

      // Buildings (north facade band)
      // 1) West Corner Bodega
      fillBrickWall(g, 1 * TILE, 1 * TILE, 10 * TILE, 7 * TILE, BODEGA_BRICK, '#6b3126');
      px(g, 1 * TILE, 1 * TILE - 3, 10 * TILE, 4, '#2f2936');
      drawWindow(g, 2 * TILE, 2 * TILE, 18, 20, false);
      drawWindow(g, 5 * TILE, 2 * TILE, 18, 20, true);
      drawWindow(g, 8 * TILE, 2 * TILE, 18, 20, false);
      drawAwning(g, 1 * TILE + 2, 5 * TILE + 6, 10 * TILE - 4, 8, '#c93c3c', '#fff4dc');
      px(g, 2 * TILE + 4, 6 * TILE + 2, 34, 24, '#181216');
      px(g, 2 * TILE + 6, 6 * TILE + 4, 30, 20, '#3a5766');
      px(g, 6 * TILE + 8, 6 * TILE + 2, 22, 30, '#181216');
      px(g, 6 * TILE + 10, 6 * TILE + 4, 18, 28, '#2b3e4a');
      drawNeonSign(g, 2 * TILE + 10, 4 * TILE + 8, 64, 12, '#1d1629', '#ff5277', 'DELI · OPEN', '#ffe6ef', elapsed);

      // 2) Mango Rico (key Chapter 2 landmark)
      fillBrickWall(g, 12 * TILE, 2 * TILE, 9 * TILE, 6 * TILE, MANGO_BRICK, '#805024');
      px(g, 12 * TILE, 2 * TILE - 3, 9 * TILE, 4, '#3a2b1c');
      drawWindow(g, 13 * TILE, 2 * TILE + 8, 18, 16, true);
      drawWindow(g, 17 * TILE, 2 * TILE + 8, 18, 16, true);
      drawAwning(g, 12 * TILE + 2, 5 * TILE + 4, 9 * TILE - 4, 9, '#f29f05', '#1d8a4e');
      px(g, 15 * TILE + 4, 6 * TILE + 4, 26, 28, '#181216');
      px(g, 15 * TILE + 6, 6 * TILE + 6, 22, 26, '#ffe599');
      drawNeonSign(g, 13 * TILE + 6, 4 * TILE + 6, 78, 12, '#182b1e', '#ffc833', 'MANGO RICO', '#fff7d1', elapsed);

      // 3) 74th St–Broadway Station Stairs
      drawStationStairs(g, 23 * TILE + 2, 6 * TILE + 10);

      // 4) 78-02 Annex Drop / Print Shop
      fillBrickWall(g, 28 * TILE, 2 * TILE, 8 * TILE, 6 * TILE, ANNEX_BRICK, '#473e36');
      px(g, 28 * TILE, 2 * TILE - 3, 8 * TILE, 4, '#2d2824');
      drawWindow(g, 29 * TILE, 2 * TILE + 8, 20, 16, false);
      drawWindow(g, 33 * TILE, 2 * TILE + 8, 20, 16, true);
      drawAwning(g, 28 * TILE + 2, 5 * TILE + 6, 8 * TILE - 4, 8, '#305478', '#e6edf5');
      px(g, 30 * TILE + 8, 6 * TILE + 4, 22, 28, '#181216');
      px(g, 30 * TILE + 10, 6 * TILE + 6, 18, 26, '#2f3d4f');
      // Blue Annex drop chute
      px(g, 31 * TILE + 4, 7 * TILE + 2, 12, 16, '#181216');
      px(g, 31 * TILE + 5, 7 * TILE + 3, 10, 14, '#2957a3');
      px(g, 31 * TILE + 6, 7 * TILE + 5, 8, 2, '#9ec4ff');

      // 5) East Corner Bodega
      fillBrickWall(g, 37 * TILE, 1 * TILE, 10 * TILE, 7 * TILE, BODEGA_BRICK, '#6b3126');
      px(g, 37 * TILE, 1 * TILE - 3, 10 * TILE, 4, '#2f2936');
      drawWindow(g, 38 * TILE, 2 * TILE, 18, 20, true);
      drawWindow(g, 41 * TILE, 2 * TILE, 18, 20, false);
      drawWindow(g, 44 * TILE, 2 * TILE, 18, 20, true);
      drawAwning(g, 37 * TILE + 2, 5 * TILE + 6, 10 * TILE - 4, 8, '#26784e', '#fff5d9');
      px(g, 39 * TILE + 4, 6 * TILE + 2, 24, 30, '#181216');
      px(g, 39 * TILE + 6, 6 * TILE + 4, 20, 28, '#2f4552');
      drawNeonSign(g, 38 * TILE + 12, 4 * TILE + 8, 66, 12, '#14241c', '#5ee389', 'BODEGA 24H', '#e6fff0', elapsed);

      // Street sign post: 74 ST / ROOSEVELT
      px(g, 21 * TILE + 8, 10 * TILE + 4, 2, 20, '#3a3f4a');
      px(g, 20 * TILE + 10, 10 * TILE + 1, 28, 7, '#1e6e42');
      g.font = 'bold 4.5px "Courier New", monospace';
      g.textAlign = 'center';
      g.fillStyle = '#fffdf5';
      g.fillText('74 ST · ROOS', 21 * TILE + 8, 10 * TILE + 6);

      // Elevated 7 Train steel support columns
      for (const cx of [6 * TILE, 18 * TILE, 30 * TILE, 42 * TILE]) {
        drawElevatedColumn(g, cx, 11 * TILE + 10);
      }

      // Sidewalk vendors
      drawVendorCart(g, 8 * TILE + 4, 9 * TILE + 2, '#f29f05', '#fff4dc', 'FRUTA');
      drawVendorCart(g, 33 * TILE + 2, 9 * TILE + 2, '#3b78b8', '#fff4dc', 'CHURROS');
    },

    drawForeground(g, elapsed) {
      // Subtle animated overhead 7 train passing glint every ~9 seconds
      const cycle = ((elapsed || 0) % 9);
      if (cycle < 2.2) {
        const tx = -120 + (cycle / 2.2) * (this.w + 260);
        g.save();
        g.fillStyle = 'rgba(156, 63, 163, 0.22)';
        g.fillRect(Math.round(tx), 0, 110, 14);
        g.fillStyle = 'rgba(255, 240, 170, 0.45)';
        for (let wx = 8; wx < 104; wx += 18) {
          g.fillRect(Math.round(tx + wx), 4, 10, 6);
        }
        g.restore();
      }
    },
  };

  root.LS_BLOCKS = root.LS_BLOCKS || {};
  root.LS_BLOCKS.roosevelt_7train = BLOCK;
})(window);
