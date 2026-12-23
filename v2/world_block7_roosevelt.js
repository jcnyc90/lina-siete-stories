/* Lina Siete Stories v2 — Block 7: Roosevelt Ave / Elevated 7 Train (74th St–Broadway)
 * Registers on window.LS_BLOCKS.roosevelt_7train
 * Features: full elevated steel track deck/girder with framed 7-Train car, riveted green
 * steel columns aligned clear of doors & windows, station stairs, corner bodegas with
 * padded neon signs, Mango Rico, sidewalk vendors, colliders, hotspots.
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
    px(g, x, y - 3, w, 3, baseCol);
    px(g, x, y - 4, w, 1, trimCol);
    px(g, x, y, w, 2, 'rgba(20,16,28,0.35)');
    for (let bx = x + 4; bx < x + w - 4; bx += 10) {
      px(g, bx, y, 3, 4, bracketCol);
      px(g, bx + 1, y, 1, 3, trimCol);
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

  function drawNeonSign(g, cx, y, minW, h, bg, glowColor, text, textColor, elapsed) {
    const pulse = 0.78 + 0.22 * Math.sin((elapsed || 0) * 4.0 + cx * 0.04);
    g.save();
    g.font = 'bold 6px "Courier New", monospace';
    const measured = Math.ceil(g.measureText(text).width);
    const w = Math.max(minW, measured + 16);
    const x = Math.round(cx - w / 2);

    g.fillStyle = glowColor;
    g.globalAlpha = 0.22 * pulse;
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
    // Post
    px(g, poleX - 1, poleTopY, 2, poleBottomY - poleTopY, '#3a3f4a');
    px(g, poleX - 2, poleBottomY - 2, 4, 2, '#2a2f3a');
    // Sign plaque sized cleanly from text width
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

  function drawElevatedColumn(g, cx, cy, deckBottomY) {
    // Ground contact shadow
    g.fillStyle = 'rgba(18, 16, 30, 0.34)';
    g.fillRect(Math.round(cx - 9), Math.round(cy + 2), 24, 8);
    // Concrete footing
    px(g, cx - 7, cy - 2, 14, 7, '#8a8d96');
    px(g, cx - 6, cy - 1, 12, 2, '#b0b4bd');
    px(g, cx - 5, cy + 3, 10, 2, '#5c5f69');
    // Riveted steel I-beam rising seamlessly to the elevated deck girder
    const colTop = deckBottomY;
    const colH = Math.max(8, cy - 2 - colTop);
    px(g, cx - 4, colTop, 8, colH, '#2b4744');
    px(g, cx - 3, colTop, 2, colH, '#47706c');
    px(g, cx + 2, colTop, 2, colH, '#1b2e2c');
    for (let ry = colTop + 6; ry < cy - 6; ry += 12) {
      px(g, cx - 2, ry, 1, 1, '#7ea39e');
      px(g, cx + 1, ry, 1, 1, '#7ea39e');
    }
    // Gusset / capital plate where column meets the girder
    px(g, cx - 8, colTop, 16, 7, '#223836');
    px(g, cx - 7, colTop + 1, 14, 2, '#4f7a76');
    px(g, cx - 5, colTop + 4, 2, 1, '#8cb0ac');
    px(g, cx + 3, colTop + 4, 2, 1, '#8cb0ac');
  }

  function drawElevatedDeck(g, w, deckTopY) {
    const deckH = 12;
    // Track ballast / dark recessed underside
    px(g, 0, deckTopY - 2, w, 3, '#1f2829');
    // Continuous riveted green-steel girder beam
    px(g, 0, deckTopY, w, deckH, '#243d3b');
    // Upper and lower steel flanges
    px(g, 0, deckTopY, w, 2, '#4f7d78');
    px(g, 0, deckTopY + deckH - 2, w, 2, '#162625');
    // Repeating diagonal truss / vertical web stiffeners + rivets
    for (let sx = 0; sx < w; sx += 16) {
      px(g, sx, deckTopY + 2, 2, deckH - 4, '#365c58');
      px(g, sx + 1, deckTopY + 2, 1, deckH - 4, '#54827d');
      px(g, sx + 5, deckTopY + 4, 1, 1, '#7ea6a1');
      px(g, sx + 11, deckTopY + 7, 1, 1, '#7ea6a1');
    }
    // Soft underside drop shadow onto building roofs below
    g.fillStyle = 'rgba(14, 16, 26, 0.30)';
    g.fillRect(0, deckTopY + deckH, w, 4);
  }

  function drawSevenTrain(g, w, deckTopY, elapsed) {
    // 3 connected R188 stainless steel 7-Train cars clearly framed above the deck
    const carW = 92;
    const carH = 16;
    const gap = 4;
    const totalW = carW * 3 + gap * 2;
    const trainY = deckTopY - carH - 1; // sits cleanly on rails (y=7..23) — NOT cropped!
    const startX = Math.round(((elapsed || 0) * 32 + 240) % (w + totalW + 60) - totalW - 30);

    for (let i = 0; i < 3; i++) {
      const cx = startX + i * (carW + gap);
      if (cx + carW < -4 || cx > w + 4) continue;
      // Wheels / bogies resting on rail line
      px(g, cx + 10, deckTopY - 2, 12, 3, '#1a1c24');
      px(g, cx + carW - 22, deckTopY - 2, 12, 3, '#1a1c24');
      // Outer shell & roof
      px(g, cx, trainY, carW, carH, '#181216');
      px(g, cx + 1, trainY + 1, carW - 2, 2, '#f0f3f7');
      px(g, cx + 1, trainY + 3, carW - 2, carH - 4, '#c7ced9');
      // Rooftop AC pods
      px(g, cx + 14, trainY - 2, 18, 2, '#9aa2b0');
      px(g, cx + carW - 32, trainY - 2, 18, 2, '#9aa2b0');
      // Purple 7-line stripe
      px(g, cx + 1, trainY + carH - 4, carW - 2, 2, '#9c3fa3');
      // Passenger windows with warm interior light
      for (let wx = 6; wx < carW - 10; wx += 14) {
        px(g, cx + wx, trainY + 5, 10, 6, '#1f2633');
        px(g, cx + wx + 1, trainY + 6, 8, 4, '#ffe599');
        px(g, cx + wx + 1, trainY + 6, 3, 2, '#fff8dc');
      }
      // Purple (7) bullet emblem near center
      px(g, cx + Math.floor(carW / 2) - 4, trainY + carH - 7, 8, 6, '#9c3fa3');
      g.save();
      g.font = 'bold 5px "Courier New", monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#fffdf5';
      g.fillText('7', cx + Math.floor(carW / 2), trainY + carH - 4);
      g.restore();
      // Coupler between cars
      if (i < 2) px(g, cx + carW, trainY + 10, gap, 4, '#2f3440');
      // Headlight on lead (rightmost) car
      if (i === 2) {
        px(g, cx + carW - 2, trainY + 11, 2, 3, '#fff6a6');
      }
    }
  }

  function drawVendorCart(g, x, y, canopyA, canopyB, label) {
    // Ground shadow
    g.fillStyle = 'rgba(18, 16, 30, 0.25)';
    g.fillRect(Math.round(x + 2), Math.round(y + 18), 34, 6);
    // Cart wheels
    px(g, x + 5, y + 17, 5, 5, '#181216');
    px(g, x + 6, y + 18, 3, 3, '#7b808c');
    px(g, x + 26, y + 17, 5, 5, '#181216');
    px(g, x + 27, y + 18, 3, 3, '#7b808c');
    // Metal cart body (widened for clean label padding)
    px(g, x + 2, y + 6, 34, 12, '#181216');
    px(g, x + 3, y + 7, 32, 10, '#c8cfd9');
    px(g, x + 3, y + 7, 32, 3, '#ebeff5');
    // Display fruit / snacks
    px(g, x + 7, y + 3, 5, 4, '#f5a623');
    px(g, x + 14, y + 3, 5, 4, '#e85d75');
    px(g, x + 21, y + 3, 5, 4, '#7bd959');
    px(g, x + 28, y + 4, 3, 3, '#ffd94a');
    // Support poles
    px(g, x + 4, y - 10, 2, 16, '#5c616e');
    px(g, x + 32, y - 10, 2, 16, '#5c616e');
    // Striped umbrella/canopy
    drawAwning(g, x - 1, y - 14, 40, 7, canopyA, canopyB);
    if (label) {
      g.save();
      g.font = 'bold 5px "Courier New", monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#1d2430';
      g.fillText(label, x + 19, y + 13);
      g.restore();
    }
  }

  function drawStationStairs(g, x, y) {
    // Grounded frame for 74th St–Broadway elevated mezzanine staircase
    px(g, x - 2, y - 36, 52, 58, '#181216');
    px(g, x, y - 34, 48, 54, '#2d4745');
    // Green-painted steel canopy roof
    px(g, x - 4, y - 42, 56, 8, '#1f3634');
    px(g, x - 3, y - 41, 54, 2, '#4a7a74');
    // Stairway header sign with comfortable padding
    px(g, x + 2, y - 32, 44, 12, '#162426');
    g.save();
    g.strokeStyle = '#6f9c96';
    g.lineWidth = 1;
    g.strokeRect(x + 2.5, y - 31.5, 43, 11);
    px(g, x + 5, y - 29, 7, 6, '#9c3fa3'); // 7 train purple bullet
    g.font = 'bold 5px "Courier New", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fffdf5';
    g.fillText('7', x + 8.5, y - 25.5);
    g.fillStyle = '#ffe27a';
    g.fillText('74 ST', x + 29, y - 25.5);
    g.restore();
    // Ascending concrete steps
    for (let i = 0; i < 8; i++) {
      const sy = y - 18 + i * 5;
      px(g, x + 5, sy, 38, 4, i % 2 === 0 ? '#b7bcc4' : '#9aa0a8');
      px(g, x + 5, sy, 38, 1, '#dce0e6');
      px(g, x + 5, sy + 3, 38, 1, '#686e78');
    }
    // Handrails
    px(g, x + 3, y - 19, 2, 41, '#d4d9e0');
    px(g, x + 43, y - 19, 2, 41, '#d4d9e0');
    px(g, x + 23, y - 19, 2, 41, '#d4d9e0');
  }

  function drawCurbRamp(g, x, y, w, h) {
    px(g, x, y, w, h, '#e8b923');
    for (let dy = 2; dy < h - 1; dy += 3) {
      for (let dx = 2; dx < w - 1; dx += 3) {
        px(g, x + dx, y + dy, 1, 1, '#9e7808');
      }
    }
  }

  const DECK_TOP_Y = 24;
  const DECK_BOTTOM_Y = DECK_TOP_Y + 12;

  const BODEGA_BRICK = ['#9e4c3a', '#ab5744', '#8f4131', '#b5614d'];
  const MANGO_BRICK = ['#c98744', '#d6944e', '#b57638', '#dea05a'];
  const ANNEX_BRICK = ['#7d6f62', '#8a7c6e', '#6e6155', '#968779'];

  // Columns aligned cleanly in gaps between storefronts & clear of doors/windows
  const COL_XS = [10, 11 * TILE + 8, 21 * TILE + 14, 27 * TILE + 6, 36 * TILE + 8, 47 * TILE + 6];

  // 48 tiles wide x 18 tiles tall (768 x 288 px)
  const BLOCK = {
    id: 'roosevelt_7train',
    name: 'Roosevelt Ave / Elevated 7 Train',
    address: '74th St–Broadway & Roosevelt Ave',
    title: 'Roosevelt Ave · 74th St–Broadway',
    subtitle: 'Elevated 7 Train Corridor',
    tileSize: TILE,
    exitTo: { blockId: 'hero_37th', x: 248, y: 244, dir: 1 },
    cols: 48,
    rows: 18,
    w: 48 * TILE,
    h: 18 * TILE,
    spawn: { x: 24 * TILE, y: 11 * TILE + 6, dir: 0 },
    solids: [
      // Buildings along north side of Roosevelt Ave (below elevated deck)
      { x: 1 * TILE, y: 2 * TILE + 6, w: 10 * TILE, h: 6 * TILE - 6, id: 'bodega_west_bldg' },
      { x: 12 * TILE, y: 2 * TILE + 6, w: 9 * TILE, h: 6 * TILE - 6, id: 'mango_rico_bldg' },
      { x: 23 * TILE, y: 2 * TILE + 6, w: 3 * TILE + 4, h: 5 * TILE + 10, id: 'station_stairs_solid' },
      { x: 28 * TILE, y: 2 * TILE + 6, w: 8 * TILE, h: 6 * TILE - 6, id: 'annex_bldg' },
      { x: 37 * TILE, y: 2 * TILE + 6, w: 10 * TILE, h: 6 * TILE - 6, id: 'bodega_east_bldg' },
      // Elevated 7 Train steel support columns aligned in storefront gaps
      ...COL_XS.map((cx, i) => ({
        x: cx - 7,
        y: 11 * TILE + 8,
        w: 14,
        h: 8,
        id: 'el_col_' + (i + 1),
      })),
      // Sidewalk vendor carts
      { x: 7 * TILE + 6, y: 9 * TILE + 6, w: 34, h: 14, id: 'vendor_mango_solid' },
      { x: 33 * TILE + 2, y: 9 * TILE + 6, w: 34, h: 14, id: 'vendor_churro_solid' },
    ],
    hotspots: [
      { id: 'c2_timetable', x: 24 * TILE + 10, y: 8 * TILE + 14, r: 28, label: '7:14 STAIRS' },
      { id: 'c2_mango_rico', x: 16 * TILE + 8, y: 8 * TILE + 12, r: 28, label: 'MANGO RICO' },
      { id: 'c2_annex_box', x: 31 * TILE + 8, y: 8 * TILE + 12, r: 26, label: 'ANNEX DROP' },
      { id: 'c2_bodega_west', x: 6 * TILE, y: 8 * TILE + 12, r: 26, label: 'BODEGA' },
      { id: 'c2_vendor_churro', x: 34 * TILE + 4, y: 9 * TILE + 16, r: 26, label: 'VENDOR' },
      { id: 'roosevelt_sign', x: 18 * TILE + 2, y: 11 * TILE + 2, r: 24, label: '74 ST · ROOSEVELT' },
    ],
    npcs: [
      { id: 'mango_vendor', name: 'Tío Héctor', x: 16 * TILE + 8, y: 8 * TILE + 10, dir: 0 },
      { id: 'churro_vendor', name: 'Vendor', x: 34 * TILE + 4, y: 9 * TILE + 12, dir: 0 },
    ],

    drawGround(g, elapsed) {
      // Sky band behind elevated 7-Train so the cars read crisply with zero cropping
      px(g, 0, 0, this.w, DECK_TOP_Y + 12, '#6ea4c9');
      px(g, 0, 0, this.w, 12, '#5a90b8');
      px(g, 0, 20, this.w, 6, '#96c2de');

      // Base asphalt road (Roosevelt Ave)
      px(g, 0, 12 * TILE, this.w, 6 * TILE, '#373b4a');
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

      // Back alleyway behind gaps between buildings (below deck)
      px(g, 0, DECK_BOTTOM_Y, this.w, 8 * TILE - DECK_BOTTOM_Y, '#2f3240');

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
      g.fillStyle = 'rgba(16, 18, 30, 0.22)';
      g.fillRect(0, 10 * TILE + 6, this.w, 5 * TILE);
      g.fillStyle = 'rgba(255, 232, 180, 0.11)';
      for (let sx = -16; sx < this.w + 16; sx += 18) {
        g.fillRect(Math.round(sx + shift), 10 * TILE + 8, 6, 4 * TILE + 12);
      }

      // Buildings (north facade band neatly below the elevated deck girder)
      const bTop = DECK_BOTTOM_Y + 4; // y = 40
      const bH = 8 * TILE - bTop; // 88 px

      // 1) West Corner Bodega (x: 1..11 tiles)
      fillBrickWall(g, 1 * TILE, bTop, 10 * TILE, bH, BODEGA_BRICK, '#6b3126');
      drawCornice(g, 1 * TILE, bTop, 10 * TILE, '#40343a', '#c9baa0', '#5e4c54');
      drawWindow(g, 2 * TILE, bTop + 10, 18, 16, false);
      drawWindow(g, 5 * TILE, bTop + 10, 18, 16, true);
      drawWindow(g, 8 * TILE, bTop + 10, 18, 16, false);
      drawAwning(g, 1 * TILE + 2, 5 * TILE + 8, 10 * TILE - 4, 8, '#c93c3c', '#fff4dc');
      px(g, 2 * TILE + 4, 6 * TILE + 4, 34, 22, '#181216');
      px(g, 2 * TILE + 6, 6 * TILE + 6, 30, 18, '#3a5766');
      px(g, 6 * TILE + 8, 6 * TILE + 4, 22, 28, '#181216');
      px(g, 6 * TILE + 10, 6 * TILE + 6, 18, 26, '#2b3e4a');
      drawNeonSign(g, 6 * TILE, 4 * TILE + 10, 74, 13, '#1d1629', '#ff5277', 'DELI · OPEN', '#ffe6ef', elapsed);

      // 2) Mango Rico (x: 12..21 tiles)
      fillBrickWall(g, 12 * TILE, bTop, 9 * TILE, bH, MANGO_BRICK, '#805024');
      drawCornice(g, 12 * TILE, bTop, 9 * TILE, '#4a3826', '#ebd7b0', '#70563b');
      drawWindow(g, 13 * TILE, bTop + 10, 18, 16, true);
      drawWindow(g, 17 * TILE, bTop + 10, 18, 16, true);
      drawAwning(g, 12 * TILE + 2, 5 * TILE + 8, 9 * TILE - 4, 8, '#f29f05', '#1d8a4e');
      px(g, 15 * TILE + 4, 6 * TILE + 4, 26, 28, '#181216');
      px(g, 15 * TILE + 6, 6 * TILE + 6, 22, 26, '#ffe599');
      drawNeonSign(g, 16 * TILE + 8, 4 * TILE + 10, 78, 13, '#182b1e', '#ffc833', 'MANGO RICO', '#fff7d1', elapsed);

      // 3) 74th St–Broadway Station Stairs (x: 23..26 tiles)
      drawStationStairs(g, 23 * TILE, 6 * TILE + 10);

      // 4) 78-02 Annex Drop / Print Shop (x: 28..36 tiles)
      fillBrickWall(g, 28 * TILE, bTop, 8 * TILE, bH, ANNEX_BRICK, '#473e36');
      drawCornice(g, 28 * TILE, bTop, 8 * TILE, '#332e2b', '#c7bfb5', '#524b46');
      drawWindow(g, 29 * TILE, bTop + 10, 20, 16, false);
      drawWindow(g, 33 * TILE, bTop + 10, 20, 16, true);
      drawAwning(g, 28 * TILE + 2, 5 * TILE + 8, 8 * TILE - 4, 8, '#305478', '#e6edf5');
      px(g, 30 * TILE + 8, 6 * TILE + 4, 22, 28, '#181216');
      px(g, 30 * TILE + 10, 6 * TILE + 6, 18, 26, '#2f3d4f');
      // Blue Annex drop chute
      px(g, 31 * TILE + 4, 7 * TILE + 2, 12, 16, '#181216');
      px(g, 31 * TILE + 5, 7 * TILE + 3, 10, 14, '#2957a3');
      px(g, 31 * TILE + 6, 7 * TILE + 5, 8, 2, '#9ec4ff');

      // 5) East Corner Bodega (x: 37..47 tiles)
      fillBrickWall(g, 37 * TILE, bTop, 10 * TILE, bH, BODEGA_BRICK, '#6b3126');
      drawCornice(g, 37 * TILE, bTop, 10 * TILE, '#40343a', '#c9baa0', '#5e4c54');
      drawWindow(g, 38 * TILE, bTop + 10, 18, 16, true);
      drawWindow(g, 41 * TILE, bTop + 10, 18, 16, false);
      drawWindow(g, 44 * TILE, bTop + 10, 18, 16, true);
      drawAwning(g, 37 * TILE + 2, 5 * TILE + 8, 10 * TILE - 4, 8, '#26784e', '#fff5d9');
      px(g, 39 * TILE + 4, 6 * TILE + 4, 24, 28, '#181216');
      px(g, 39 * TILE + 6, 6 * TILE + 6, 20, 26, '#2f4552');
      drawNeonSign(g, 42 * TILE, 4 * TILE + 10, 74, 13, '#14241c', '#5ee389', 'BODEGA 24H', '#e6fff0', elapsed);

      // Elevated 7 Train steel support columns in storefront gaps (clear of doors/windows)
      for (const cx of COL_XS) {
        drawElevatedColumn(g, cx, 11 * TILE + 10, DECK_BOTTOM_Y);
      }

      // Street sign post: 74 ST · ROOSEVELT (drawn clear of columns & crosswalk)
      drawStreetSign(g, 18 * TILE + 2, 10 * TILE + 2, 11 * TILE + 12, '74 ST · ROOSEVELT');

      // Sidewalk vendors (clear of doors & columns)
      drawVendorCart(g, 7 * TILE + 4, 9 * TILE + 2, '#f29f05', '#fff4dc', 'FRUTA');
      drawVendorCart(g, 33 * TILE, 9 * TILE + 2, '#3b78b8', '#fff4dc', 'CHURROS');
    },

    drawForeground(g, elapsed) {
      // Framed 7-Train car sitting cleanly on top of the continuous steel deck/girder
      drawSevenTrain(g, this.w, DECK_TOP_Y, elapsed);
      drawElevatedDeck(g, this.w, DECK_TOP_Y);
    },

    draw(g, t) {
      this.drawGround(g, t);
      this.drawForeground(g, t);
    },
  };

  root.LS_BLOCKS = root.LS_BLOCKS || {};
  root.LS_BLOCKS.roosevelt_7train = BLOCK;
})(window);
