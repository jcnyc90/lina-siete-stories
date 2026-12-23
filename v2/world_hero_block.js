/* Lina Siete Stories v2 — Eastward/Stardew-tier 16x16 NYC Pixel-Art Three-Block Slice
 * Block 2 (west): P.S. 69Q (77-02 37th Ave) + 78th St Crosswalk
 * Block 1 (mid):  78-02 Post Office / 37th Ave (78th St -> 79th St)
 * Block 3 (east): Parva Cafe (37th Ave & 79th St Corner)
 * Interiors:      78-02 Post Office Lobby + Parva Cafe Interior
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

  function fillLimestoneWall(g, x, y, w, h) {
    const tones = ['#e8dac0', '#dfd0b4', '#ede2cb', '#d8c7a9'];
    px(g, x, y, w, h, '#bfb096');
    const bh = 6, bw = 12;
    for (let r = 0; r * bh < h; r++) {
      const by = y + r * bh;
      const off = (r % 2) * 6;
      for (let c = -1; c * bw < w + 6; c++) {
        const bx = x + c * bw + off;
        const x0 = Math.max(x, bx + 1), x1 = Math.min(x + w, bx + bw);
        const y0 = by + 1, y1 = Math.min(y + h, by + bh);
        if (x1 <= x0 || y1 <= y0) continue;
        px(g, x0, y0, x1 - x0, y1 - y0, tones[Math.abs(r * 5 + c * 11) % tones.length]);
      }
    }
  }

  function drawNycWindow(g, wx, wy, w, h, opts = {}) {
    px(g, wx - 1, wy - 2, w + 2, 2, '#ded0b6');
    px(g, wx, wy, w, h, '#1c1622');
    px(g, wx + 1, wy + 1, w - 2, h - 2, opts.lit ? '#ffe299' : '#6c9ab8');
    px(g, wx + 1, wy + 1, Math.floor((w - 2) * 0.45), Math.floor((h - 2) * 0.4), opts.lit ? '#fff6d6' : '#a8d5eb');
    if (opts.curtains) {
      px(g, wx + 1, wy + 1, 2, h - 2, '#d8c8ae');
      px(g, wx + w - 3, wy + 1, 2, h - 2, '#d8c8ae');
    }
    px(g, wx + Math.floor(w / 2), wy + 1, 1, h - 2, '#efe5d0');
    px(g, wx + 1, wy + Math.floor(h / 2), w - 2, 1, '#efe5d0');
    if (opts.plant) {
      px(g, wx + 4, wy + h - 4, 3, 2, '#b85c42');
      px(g, wx + 3, wy + h - 6, 5, 2, '#3d994e');
    }
    if (opts.ac) {
      px(g, wx + 2, wy + h - 6, w - 4, 6, '#bfc6d1');
      px(g, wx + 3, wy + h - 5, w - 6, 2, '#e2e6ed');
      px(g, wx + 3, wy + h - 2, w - 6, 1, '#586073');
    }
    px(g, wx - 1, wy + h, w + 2, 2, '#cfc0a5');
    if (opts.flowers) {
      px(g, wx, wy + h + 1, w, 3, '#6e472d');
      px(g, wx + 1, wy + h - 1, w - 2, 2, '#3a8c4a');
      px(g, wx + 2, wy + h - 2, 2, 2, '#e85d75');
      px(g, wx + 6, wy + h - 2, 2, 2, '#f5c742');
      px(g, wx + w - 4, wy + h - 2, 2, 2, '#a78bfa');
    }
  }

  function drawDappledShadow(g, cx, cy, rx, ry) {
    const spots = [
      [-10,-2,5,3],[-4,-4,7,3],[3,-3,6,3],[9,-1,5,2],
      [-12,1,6,2],[-5,1,8,3],[4,1,7,3],[11,2,4,2],
      [-8,4,6,2],[0,4,7,2],[7,4,5,2],
    ];
    g.fillStyle = 'rgba(28, 32, 48, 0.16)';
    for (const [dx, dy, w, h] of spots) {
      g.fillRect(Math.round(cx + dx * (rx / 14)), Math.round(cy + dy * (ry / 5)), w, h);
    }
  }

  const RED_BRICK = ['#a84e3d', '#b55b48', '#994436', '#c06550', '#9f4a3b'];
  const TAN_BRICK = ['#c48a5b', '#cf9666', '#b37a4e', '#d9a16f', '#b87f52'];
  const SCH_BRICK = ['#9c4638', '#aa5242', '#8f3d30', '#b55c4a'];
  const PARVA_BRICK = ['#b56c4c', '#c27958', '#a15e41', '#cc8664'];

  // Three-block world: 60 tiles wide x 18 tiles tall (960 x 288 px)
  const EXTERIOR = {
    id: 'hero_37th_3blocks',
    cols: 60,
    rows: 18,
    w: 60 * TILE,
    h: 18 * TILE,
    spawn: { x: 29 * TILE + 8, y: 11 * TILE + 4, dir: 0 },
    solids: [
      { x: 3 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'ps69_bldg' },
      { x: 18 * TILE, y: 2 * TILE, w: 6 * TILE, h: 6 * TILE, id: 'shop_west' },
      { x: 25 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'post_office' },
      { x: 35 * TILE, y: 2 * TILE, w: 6 * TILE, h: 6 * TILE, id: 'shop_east' },
      { x: 47 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'parva_bldg' },
      { x: 24 * TILE + 12, y: 9 * TILE + 2, w: 26, h: 12, id: 'mailbox_solid' },
      { x: 31 * TILE + 4, y: 9 * TILE + 4, w: 28, h: 10, id: 'bench_solid' },
      // Parva sidewalk bistro table bases
      { x: 47 * TILE + 14, y: 9 * TILE + 6, w: 14, h: 12, id: 'bistro_1' },
      { x: 53 * TILE + 10, y: 9 * TILE + 6, w: 14, h: 12, id: 'bistro_2' },
    ],
    hotspots: [
      { id: 'c1_mailbox', x: 25 * TILE + 4, y: 9 * TILE + 10, r: 28, label: 'MAILBOX' },
      { id: 'po_door',    x: 29 * TILE + 8, y: 8 * TILE + 6, r: 24, label: 'ENTER', interior: 'post_office_lobby' },
      { id: 'c1_folder',  x: 11 * TILE + 8, y: 9 * TILE + 10, r: 26, label: 'FOLDER' },
      { id: 'ps69_sign',  x: 7 * TILE + 8,  y: 8 * TILE + 8, r: 24, label: 'P.S. 69Q' },
      { id: 'parva_door', x: 51 * TILE + 8, y: 8 * TILE + 6, r: 26, label: 'PARVA', interior: 'parva_cafe_interior' },
    ],
    npcs: [],
    drawGround(g, elapsed) {
      px(g, 0, 0, this.w, 12 * TILE, '#5d9e58');
      for (let ty = 0; ty < 12; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          if ((tx + ty) % 2 === 0) px(g, tx * TILE, ty * TILE, TILE, TILE, 'rgba(255,245,200,0.06)');
        }
      }
      // P.S. 69Q courtyard greenery
      px(g, 1 * TILE, 2 * TILE, 12 * TILE, 6 * TILE, '#6db05e');
      px(g, 6 * TILE + 8, 7 * TILE, 32, 16, '#dfd3bc');

      // Cross-streets: 78th St (cols 14..16) & 79th St (cols 42..44)
      for (const sxCol of [14, 42]) {
        for (let ty = 0; ty < this.rows; ty++) {
          for (let tx = sxCol; tx < sxCol + 3; tx++) {
            px(g, tx * TILE, ty * TILE, TILE, TILE, '#44495e');
            px(g, tx * TILE + 4, ty * TILE + 6, 1, 1, '#555b73');
            px(g, tx * TILE + 11, ty * TILE + 12, 1, 1, '#363b4f');
          }
        }
        px(g, (sxCol + 1) * TILE + 7, 0, 1, 12 * TILE, '#f2c94c');
        px(g, (sxCol + 1) * TILE + 9, 0, 1, 12 * TILE, '#f2c94c');
      }

      // Sidewalk concrete slabs along all 3 blocks (rows 8..11)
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
        for (let tx = 0; tx < 14; tx++) drawSlab(tx, ty);
        for (let tx = 17; tx < 42; tx++) drawSlab(tx, ty);
        for (let tx = 45; tx < this.cols; tx++) drawSlab(tx, ty);
      }
      for (let ty = 0; ty < 8; ty++) {
        drawSlab(13, ty); drawSlab(17, ty);
        drawSlab(41, ty); drawSlab(45, ty);
      }

      // Curb bevels
      px(g, 0, 12 * TILE, 14 * TILE, 3, '#b5a488');
      px(g, 17 * TILE, 12 * TILE, 25 * TILE, 3, '#b5a488');
      px(g, 45 * TILE, 12 * TILE, 15 * TILE, 3, '#b5a488');
      for (const cx of [14 * TILE - 3, 42 * TILE - 3]) px(g, cx, 0, 3, 12 * TILE, '#b5a488');
      for (const cx of [17 * TILE, 45 * TILE]) px(g, cx, 0, 3, 12 * TILE, '#b5a488');

      // Tactile yellow ADA curb ramps at BOTH 78th St and 79th St corners!
      for (const leftCol of [13, 41]) {
        const rightCol = leftCol + 4;
        px(g, leftCol * TILE + 2, 11 * TILE + 10, 12, 5, '#e8b93a');
        px(g, rightCol * TILE + 2, 11 * TILE + 10, 12, 5, '#e8b93a');
        px(g, leftCol * TILE + 10, 10 * TILE + 2, 5, 12, '#e8b93a');
        px(g, rightCol * TILE + 1, 10 * TILE + 2, 5, 12, '#e8b93a');
      }

      // 37th Ave horizontal roadway (rows 12..17)
      for (let ty = 12; ty < this.rows; ty++) {
        const py = ty * TILE + (ty === 12 ? 3 : 0);
        const ph = ty === 12 ? TILE - 3 : TILE;
        for (let tx = 0; tx < this.cols; tx++) {
          px(g, tx * TILE, py, TILE, ph, '#44495e');
          px(g, tx * TILE + 3, py + 4, 1, 1, '#555b73');
          px(g, tx * TILE + 12, py + 9, 1, 1, '#363b4f');
        }
      }
      for (let tx = 0; tx < this.cols; tx++) {
        if ((tx >= 14 && tx < 17) || (tx >= 42 && tx < 45)) continue;
        px(g, tx * TILE, 15 * TILE - 1, TILE, 1, '#f2c94c');
        px(g, tx * TILE, 15 * TILE + 1, TILE, 1, '#f2c94c');
      }

      // Storm drain grates
      for (const gx of [12 * TILE + 6, 20 * TILE + 4, 40 * TILE + 2, 46 * TILE + 2]) {
        const gy = 12 * TILE + 4;
        px(g, gx, gy, 14, 7, '#262936');
        for (let s = 2; s < 12; s += 3) px(g, gx + s, gy + 1, 1, 5, '#5b6075');
      }

      // Crisp white NYC zebra crosswalks at 78th St & 79th St
      for (const sxCol of [14, 42]) {
        for (let i = 0; i < 6; i++) {
          px(g, sxCol * TILE + 4, 8 * TILE + 6 + i * 10, 40, 5, '#f7f4ec');
          px(g, (sxCol - 2) * TILE + 6, 12 * TILE + 8 + i * 14, 18, 6, '#f7f4ec');
          px(g, (sxCol + 3) * TILE + 8, 12 * TILE + 8 + i * 14, 18, 6, '#f7f4ec');
        }
      }

      // Fallen autumn leaves
      const leaves = [
        [88,184],[144,178],[204,190],[292,188],[318,195],[360,180],[408,186],[520,184],[566,192],[610,180],
        [734,186],[778,192],[830,178],[890,188],
      ];
      for (let i = 0; i < leaves.length; i++) {
        const [lx, ly] = leaves[i];
        px(g, lx, ly, 2, 1, i % 2 === 0 ? '#d98a3c' : '#c95c38');
      }

      // Tree pits & dappled shadows across all 3 blocks
      for (const tx of [2, 12, 18, 35, 57]) {
        px(g, tx * TILE, 10 * TILE + 2, 16, 12, '#9e8e74');
        px(g, tx * TILE + 2, 10 * TILE + 4, 12, 8, '#544234');
        drawDappledShadow(g, tx * TILE + 20, 10 * TILE + 12, 18, 7);
      }

      // Animated pecking pigeons
      const pigeons = [
        { x: 96, y: 170, phase: 0 },
        { x: 342, y: 176, phase: 2.1 },
        { x: 540, y: 172, phase: 4.3 },
        { x: 808, y: 178, phase: 1.4 },
      ];
      for (const p of pigeons) {
        const peck = Math.sin(elapsed * 5 + p.phase) > 0.65 ? 1 : 0;
        px(g, p.x, p.y + 3, 5, 2, 'rgba(20,16,34,0.22)');
        px(g, p.x, p.y, 4, 3, '#7b8799');
        px(g, p.x + 1, p.y + 1, 2, 1, '#b6c1d1');
        px(g, p.x + 4, p.y - 1 + peck, 2, 2, '#5a6678');
        px(g, p.x + 6, p.y + peck, 1, 1, '#f2c94c');
      }
    },
    drawBuildingsAndProps(g, ySort, elapsed) {
      // === BLOCK 2: P.S. 69Q ===
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 3 * TILE, by = 1 * TILE, bw = 9 * TILE, bh = 7 * TILE;
        px(g, bx + 6, by + bh, bw, 7, 'rgba(20,16,34,0.32)');
        fillBrickWall(g, bx, by, bw, bh, SCH_BRICK, '#7a3529');
        px(g, bx, by, bw, 10, '#594f63');
        px(g, bx, by + 10, bw, 4, '#e6dac2');
        for (let cx = bx + 6; cx < bx + bw - 6; cx += 10) px(g, cx, by + 14, 3, 3, '#cbbba0');
        px(g, bx, by + 44, bw, 4, '#e6dac2');
        px(g, bx, by + bh - 14, bw, 14, '#cbbba0');
        px(g, bx + 24, by + 20, bw - 48, 16, '#1a2d4f');
        g.strokeStyle = '#f5d27a'; g.lineWidth = 1.5;
        g.strokeRect(bx + 24.5, by + 20.5, bw - 49, 15);
        g.font = 'bold 7.5px "Courier New", monospace';
        g.textAlign = 'center'; g.fillStyle = '#fff8dc';
        g.fillText('P.S. 69Q · 77-02', bx + bw / 2, by + 31);
        for (const wx of [bx + 12, bx + 34, bx + bw - 48, bx + bw - 26]) {
          drawNycWindow(g, wx, by + 52, 14, 18, { curtains: true, plant: true });
        }
        const dx = bx + bw / 2 - 14;
        px(g, dx - 3, by + bh - 3, 34, 5, '#dfd3bc');
        px(g, dx - 5, by + bh + 1, 38, 3, '#b5a488');
        px(g, dx, by + bh - 32, 28, 29, '#181216');
        px(g, dx + 2, by + bh - 30, 11, 27, '#2d5a47');
        px(g, dx + 15, by + bh - 30, 11, 27, '#2d5a47');
        px(g, dx + 4, by + bh - 26, 7, 10, '#ffe8a8');
        px(g, dx + 17, by + bh - 26, 7, 10, '#ffe8a8');
        px(g, dx + 11, by + bh - 14, 2, 4, '#ffd86b');
        px(g, dx + 15, by + bh - 14, 2, 4, '#ffd86b');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});
      ySort.push({ y: 8 * TILE + 2, fn: () => {
        for (const [fx, fw] of [[1 * TILE, 2 * TILE], [12 * TILE, 1 * TILE]]) {
          px(g, fx, 7 * TILE + 12, fw, 4, '#b56e52');
          for (let rx = fx + 2; rx < fx + fw; rx += 5) px(g, rx, 7 * TILE + 2, 2, 11, '#231f2e');
          px(g, fx, 7 * TILE + 2, fw, 2, '#231f2e');
          px(g, fx, 7 * TILE + 7, fw, 1, '#231f2e');
        }
        px(g, 1 * TILE + 3, 6 * TILE + 9, 24, 10, '#276e3f');
        px(g, 1 * TILE + 4, 6 * TILE + 9, 22, 5, '#4db05b');
        px(g, 1 * TILE + 6, 6 * TILE + 10, 8, 2, '#8be072');
      }});

      // === BLOCK 1: WEST CORNER STOREFRONT ===
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 18 * TILE, by = 2 * TILE, bw = 6 * TILE, bh = 6 * TILE;
        px(g, bx + 4, by + bh, bw, 6, 'rgba(20,16,34,0.28)');
        fillBrickWall(g, bx, by, bw, bh, RED_BRICK, '#7a3529');
        px(g, bx, by, bw, 8, '#5c6e7a');
        px(g, bx, by + 8, bw, 3, '#e8dac0');
        for (let cx = bx + 4; cx < bx + bw - 4; cx += 9) px(g, cx, by + 11, 3, 2, '#cbbba0');
        drawNycWindow(g, bx + 10, by + 18, 14, 16, { curtains: true, flowers: true });
        drawNycWindow(g, bx + 40, by + 18, 14, 16, { ac: true });
        drawNycWindow(g, bx + 70, by + 18, 14, 16, { plant: true, lit: true });
        px(g, bx + 8, by + 48, 40, 2, '#ded0b6');
        for (let k = 0; k < 8; k++) px(g, bx + 4 + k * 11, by + 50, 11, 9, k % 2 === 0 ? '#2f6e52' : '#f7ead2');
        px(g, bx + 4, by + 59, bw - 8, 2, '#181216');
        px(g, bx + 10, by + 65, 36, 22, '#181216');
        px(g, bx + 12, by + 67, 32, 18, '#ffe7a6');
        px(g, bx + 14, by + 69, 8, 6, '#fffdf2');
        px(g, bx + 58, by + bh - 3, 24, 5, '#cfc0a5');
        px(g, bx + 57, by + bh - 12, 2, 12, '#181216');
        px(g, bx + 81, by + bh - 12, 2, 12, '#181216');
        px(g, bx + 60, by + 64, 20, 31, '#181216');
        px(g, bx + 62, by + 66, 16, 29, '#593626');
        px(g, bx + 64, by + 68, 12, 12, '#ffd88a');
        px(g, bx + 62, by + 35, 28, 3, '#1c1824');
        for (let fx = bx + 64; fx < bx + 89; fx += 4) px(g, fx, by + 27, 1, 9, '#1c1824');
        px(g, bx + 62, by + 27, 28, 1, '#1c1824');
        g.strokeStyle = '#1c1824'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(bx + 70, by + 38); g.lineTo(bx + 54, by + 54); g.stroke();
        g.beginPath(); g.moveTo(bx + 73, by + 38); g.lineTo(bx + 57, by + 54); g.stroke();
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // === BLOCK 1: 78-02 POST OFFICE ===
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 25 * TILE, by = 1 * TILE, bw = 9 * TILE, bh = 7 * TILE;
        px(g, bx + 6, by + bh, bw, 7, 'rgba(20,16,34,0.32)');
        fillLimestoneWall(g, bx, by, bw, bh);
        fillBrickWall(g, bx, by + bh - 18, bw, 18, RED_BRICK, '#7a3529');
        px(g, bx, by, bw, 12, '#645f7f');
        px(g, bx, by + 12, bw, 4, '#fff6de');
        for (let cx = bx + 6; cx < bx + bw - 6; cx += 12) px(g, cx, by + 16, 4, 3, '#c4b497');
        px(g, bx + 20, by + 22, bw - 40, 16, '#1a2d4f');
        g.strokeStyle = '#f5d27a'; g.lineWidth = 1.5;
        g.strokeRect(bx + 20.5, by + 22.5, bw - 41, 15);
        g.font = 'bold 8px "Courier New", monospace';
        g.textAlign = 'center'; g.fillStyle = '#fff8dc';
        g.fillText('78-02 POST OFFICE', bx + bw / 2, by + 33);
        for (const wx of [bx + 12, bx + 34, bx + bw - 48, bx + bw - 26]) {
          drawNycWindow(g, wx, by + 48, 14, 24, { lit: true, curtains: true });
        }
        const dx = bx + bw / 2 - 14;
        px(g, dx - 3, by + bh - 4, 34, 6, '#cfc3ab');
        px(g, dx - 5, by + bh + 1, 38, 3, '#9e917a');
        px(g, dx, by + bh - 34, 28, 30, '#181216');
        px(g, dx + 2, by + bh - 32, 11, 28, '#7a472c');
        px(g, dx + 15, by + bh - 32, 11, 28, '#7a472c');
        px(g, dx + 4, by + bh - 29, 7, 11, '#ffe7a6');
        px(g, dx + 17, by + bh - 29, 7, 11, '#ffe7a6');
        px(g, dx + 11, by + bh - 16, 2, 5, '#ffd86b');
        px(g, dx + 15, by + bh - 16, 2, 5, '#ffd86b');
        px(g, dx + 4, by + bh + 4, 20, 6, '#c73e4c');
        px(g, dx + 6, by + bh + 5, 16, 4, '#ffe27a');
        for (const px0 of [dx - 16, dx + 34]) {
          px(g, px0, by + bh - 2, 9, 6, '#b85c42');
          px(g, px0 - 1, by + bh - 10, 11, 8, '#287a46');
          px(g, px0 + 1, by + bh - 9, 7, 4, '#59b864');
        }
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // === BLOCK 1: EAST STOREFRONT ===
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 35 * TILE, by = 2 * TILE, bw = 6 * TILE, bh = 6 * TILE;
        px(g, bx + 4, by + bh, bw, 6, 'rgba(20,16,34,0.28)');
        fillBrickWall(g, bx, by, bw, bh, TAN_BRICK, '#8f5e39');
        px(g, bx, by, bw, 8, '#5f7a68');
        px(g, bx, by + 8, bw, 3, '#f2e4c4');
        for (let cx = bx + 4; cx < bx + bw - 4; cx += 9) px(g, cx, by + 11, 3, 2, '#d4c5aa');
        px(g, bx + 36, by + 16, 22, 22, '#ebe0cc');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 36.5, by + 16.5, 21, 21);
        drawNycWindow(g, bx + 40, by + 19, 14, 15, { lit: true, plant: true });
        drawNycWindow(g, bx + 10, by + 18, 14, 16, { flowers: true, curtains: true });
        drawNycWindow(g, bx + 70, by + 18, 14, 16, { ac: true });
        for (let k = 0; k < 8; k++) px(g, bx + 4 + k * 11, by + 50, 11, 9, k % 2 === 0 ? '#c7463a' : '#f7ead2');
        px(g, bx + 4, by + 59, bw - 8, 2, '#181216');
        px(g, bx + 12, by + 65, 36, 22, '#181216');
        px(g, bx + 14, by + 67, 32, 18, '#ffd98a');
        px(g, bx + 60, by + 64, 20, 31, '#181216');
        px(g, bx + 62, by + 66, 16, 29, '#4f3326');
        px(g, bx + 64, by + 68, 12, 12, '#ffe8a8');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // === BLOCK 3 (EAST): PARVA CAFE CORNER (37TH AVE & 79TH ST) ===
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 47 * TILE, by = 1 * TILE, bw = 9 * TILE, bh = 7 * TILE;
        px(g, bx + 6, by + bh, bw, 7, 'rgba(20,16,34,0.32)');
        fillBrickWall(g, bx, by, bw, bh, PARVA_BRICK, '#7a412d');
        px(g, bx, by, bw, 10, '#2d4f3d');
        px(g, bx, by + 10, bw, 4, '#f5ebd6');
        for (let cx = bx + 6; cx < bx + bw - 6; cx += 11) px(g, cx, by + 14, 3, 3, '#ded0b6');
        // Upper windows with flower boxes
        drawNycWindow(g, bx + 14, by + 20, 14, 16, { lit: true, flowers: true });
        drawNycWindow(g, bx + 62, by + 20, 14, 16, { curtains: true, plant: true });
        drawNycWindow(g, bx + 114, by + 20, 14, 16, { lit: true, flowers: true });
        // Crisp legible PARVA CAFE sign
        px(g, bx + 28, by + 40, bw - 56, 16, '#1d4d38');
        g.strokeStyle = '#f5d27a'; g.lineWidth = 1.5;
        g.strokeRect(bx + 28.5, by + 40.5, bw - 57, 15);
        g.font = 'bold 8px "Courier New", monospace';
        g.textAlign = 'center'; g.fillStyle = '#fff6d6';
        g.fillText('PARVA CAFE', bx + bw / 2, by + 51);
        // Green-and-cream striped cafe awning
        for (let k = 0; k < 12; k++) px(g, bx + 4 + k * 11.3, by + 58, 11.5, 10, k % 2 === 0 ? '#2a6b4e' : '#f7ead2');
        px(g, bx + 4, by + 68, bw - 8, 2, '#181216');
        // Warm glowing bakery display window (left) + pastries/pandebono!
        px(g, bx + 10, by + 74, 42, 26, '#181216');
        px(g, bx + 12, by + 76, 38, 22, '#ffe69e');
        px(g, bx + 14, by + 78, 10, 6, '#fffdf2');
        // Tiny pixel pandebono & pastries on bakery shelf
        px(g, bx + 14, by + 91, 34, 2, '#7d4d2a');
        for (const px0 of [bx + 17, bx + 24, bx + 31, bx + 38]) {
          px(g, px0, by + 87, 5, 4, '#d99546');
          px(g, px0 + 1, by + 87, 3, 2, '#f7c873');
        }
        // Center cafe entrance door + welcome mat
        const dx = bx + 62;
        px(g, dx, by + 72, 24, 36, '#181216');
        px(g, dx + 2, by + 74, 20, 34, '#593626');
        px(g, dx + 4, by + 76, 16, 16, '#ffe7a6');
        px(g, dx + 17, by + 92, 2, 4, '#ffd86b');
        px(g, dx + 2, by + bh + 2, 20, 6, '#2a6b4e');
        px(g, dx + 4, by + bh + 3, 16, 4, '#ffe27a');
        // Right display window (coffee cups)
        px(g, bx + 94, by + 74, 40, 26, '#181216');
        px(g, bx + 96, by + 76, 36, 22, '#ffd98a');
        px(g, bx + 102, by + 89, 5, 5, '#fffdf5');
        px(g, bx + 114, by + 89, 5, 5, '#fffdf5');
        // Potted herbs flanking cafe entrance
        for (const hx of [dx - 11, dx + 26]) {
          px(g, hx, by + bh - 2, 8, 6, '#b85c42');
          px(g, hx - 1, by + bh - 9, 10, 7, '#348c50');
          px(g, hx + 1, by + bh - 8, 6, 3, '#7ad665');
        }
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // === PROPS: Mailbox + Relay Box, Yellow Folder, Bench, Hydrant, Bistro Tables ===
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const mx = 24 * TILE + 14, my = 9 * TILE;
        px(g, mx + 2, my + 12, 12, 4, 'rgba(20,16,34,0.32)');
        px(g, mx, my + 1, 11, 13, '#181216');
        px(g, mx + 1, my + 2, 9, 11, '#2f6e49');
        px(g, mx + 2, my + 3, 7, 2, '#5aa372');
        px(g, mx + 2, my + 7, 7, 1, '#1e4a31');
        const bx = mx + 13;
        px(g, bx + 2, my + 12, 12, 4, 'rgba(20,16,34,0.32)');
        px(g, bx, my, 12, 14, '#181216');
        px(g, bx + 1, my + 1, 10, 12, '#2c64b5');
        px(g, bx + 2, my + 2, 8, 2, '#5b96e6');
        px(g, bx + 2, my + 5, 8, 2, '#163a75');
        px(g, bx + 7, my + 9, 3, 2, '#fff4d2');
      }});
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const fx = 11 * TILE + 2, fy = 9 * TILE + 6;
        const bob = Math.round(Math.sin(elapsed * 4) * 1);
        px(g, fx, fy + 6, 12, 3, 'rgba(20,16,34,0.30)');
        px(g, fx, fy + bob, 12, 8, '#181216');
        px(g, fx + 1, fy + 1 + bob, 10, 6, '#f2c94c');
        px(g, fx + 2, fy + 2 + bob, 5, 1, '#fff8dc');
        px(g, fx + 7, fy + 4 + bob, 3, 1, '#c73e4c');
      }});
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const wx = 31 * TILE + 4, wy = 9 * TILE + 2;
        px(g, wx + 2, wy + 11, 28, 4, 'rgba(20,16,34,0.28)');
        px(g, wx, wy, 28, 6, '#181216');
        px(g, wx + 1, wy + 1, 26, 4, '#a66b3c');
        px(g, wx + 1, wy + 6, 26, 4, '#7d4d2a');
        px(g, wx + 2, wy + 10, 3, 4, '#2f3242');
        px(g, wx + 23, wy + 10, 3, 4, '#2f3242');
      }});
      // Sidewalk bistro tables & chairs outside Parva Cafe
      for (const tx of [47 * TILE + 14, 53 * TILE + 10]) {
        const ty = 9 * TILE + 6;
        ySort.push({ y: ty + 14, fn: () => {
          px(g, tx - 3, ty + 11, 22, 4, 'rgba(20,16,34,0.26)');
          // Chairs
          px(g, tx - 4, ty + 4, 4, 8, '#2a4a3a');
          px(g, tx + 16, ty + 4, 4, 8, '#2a4a3a');
          // Bistro tabletop + tiny coffee cup
          px(g, tx, ty, 16, 7, '#181216');
          px(g, tx + 1, ty + 1, 14, 5, '#f7f1e3');
          px(g, tx + 6, ty + 2, 3, 3, '#c7463a');
          px(g, tx + 7, ty + 7, 2, 6, '#231f2e');
        }});
      }
      ySort.push({ y: 11 * TILE + 10, fn: () => {
        const hx = 24 * TILE + 2, hy = 10 * TILE + 12;
        px(g, hx + 2, hy + 11, 8, 3, 'rgba(20,16,34,0.28)');
        px(g, hx, hy + 1, 8, 11, '#181216');
        px(g, hx + 1, hy + 2, 6, 9, '#cf3c3c');
        px(g, hx + 2, hy + 1, 4, 2, '#f06262');
        px(g, hx - 1, hy + 5, 10, 2, '#cf3c3c');
      }});

      // Parked pixel cars along 37th Ave
      const cars = [
        { x: 68,  y: 12 * TILE + 12, body: '#c4cdd9', top: '#e2e8f0', shade: '#7b8799' },
        { x: 356, y: 12 * TILE + 12, body: '#c4b497', top: '#ded1ba', shade: '#87785f' },
        { x: 540, y: 12 * TILE + 12, body: '#4f576b', top: '#6d7791', shade: '#313647' },
        { x: 800, y: 12 * TILE + 12, body: '#3d6e58', top: '#599478', shade: '#244737' },
      ];
      for (const c of cars) {
        ySort.push({ y: c.y + 18, fn: () => {
          px(g, c.x + 2, c.y + 15, 42, 4, 'rgba(18,16,28,0.38)');
          px(g, c.x, c.y + 5, 44, 11, '#181216');
          px(g, c.x + 1, c.y + 6, 42, 9, c.body);
          px(g, c.x + 1, c.y + 12, 42, 3, c.shade);
          px(g, c.x + 8, c.y, 26, 7, '#181216');
          px(g, c.x + 9, c.y + 1, 24, 5, c.top);
          px(g, c.x + 10, c.y + 2, 7, 4, '#6aa2c9');
          px(g, c.x + 20, c.y + 2, 11, 4, '#6aa2c9');
          px(g, c.x + 1, c.y + 8, 2, 2, '#ffe89c');
          px(g, c.x + 41, c.y + 8, 2, 2, '#e04f4f');
          for (const wx of [c.x + 6, c.x + 32]) {
            px(g, wx, c.y + 13, 6, 6, '#181216');
            px(g, wx + 2, c.y + 15, 2, 2, '#adb5bd');
          }
        }});
      }

      // Layered Pixel Street Trees
      for (const tx of [2, 12, 18, 35, 57]) {
        ySort.push({ y: 10 * TILE + 10, fn: () => {
          const cx = tx * TILE + 8, cy = 10 * TILE + 8;
          px(g, cx - 8, cy + 2, 16, 1, '#231f2e');
          for (let fx = cx - 8; fx <= cx + 8; fx += 4) px(g, fx, cy - 1, 1, 5, '#231f2e');
          px(g, cx - 3, cy - 12, 6, 14, '#181216');
          px(g, cx - 2, cy - 11, 4, 12, '#7d4b30');
          px(g, cx - 15, cy - 30, 30, 18, '#181216');
          px(g, cx - 11, cy - 34, 22, 6, '#181216');
          px(g, cx - 14, cy - 29, 28, 16, '#267342');
          px(g, cx - 10, cy - 33, 20, 6, '#3b9c52');
          px(g, cx - 12, cy - 29, 22, 11, '#4db85c');
          px(g, cx - 9, cy - 31, 14, 7, '#9be876');
          px(g, cx - 12, cy - 24, 5, 4, '#7ad665');
        }});
      }

      // Green NYC Corner Streetlamp Signs: 37 AVE / 78 ST & 37 AVE / 79 ST
      for (const [col, label] of [[17, '37 AVE / 78 ST'], [45, '37 AVE / 79 ST']]) {
        ySort.push({ y: 11 * TILE + 6, fn: () => {
          const lx = col * TILE + 8, ly = 11 * TILE + 4;
          px(g, lx + 2, ly, 8, 3, 'rgba(20,16,34,0.28)');
          g.fillStyle = 'rgba(255, 226, 138, 0.22)';
          g.beginPath(); g.arc(lx, ly - 32, 12, 0, Math.PI * 2); g.fill();
          px(g, lx - 2, ly - 30, 4, 31, '#181216');
          px(g, lx - 1, ly - 29, 2, 29, '#2e5945');
          px(g, lx - 4, ly - 35, 8, 6, '#ffe599');
          px(g, lx - 27, ly - 44, 56, 10, '#196b3f');
          g.strokeStyle = '#fffdf5'; g.lineWidth = 1;
          g.strokeRect(lx - 26.5, ly - 43.5, 55, 9);
          g.font = 'bold 6px "Courier New", monospace';
          g.textAlign = 'center'; g.fillStyle = '#fffdf5';
          g.fillText(label, lx + 1, ly - 36.5);
        }});
      }
    },
  };

  // Interior 1: 78-02 Post Office Lobby (14 x 11 tiles = 224 x 176 px)
  const LOBBY = {
    id: 'post_office_lobby',
    name: '78-02 Post Office Lobby',
    sub: '1937 WPA Interior',
    cols: 14, rows: 11, w: 14 * TILE, h: 11 * TILE,
    exitX: 7 * TILE, exitY: 10 * TILE + 8,
    exitTo: { x: 29 * TILE + 8, y: 10 * TILE + 10 },
    solids: [{ x: 2 * TILE + 8, y: 4 * TILE, w: 9 * TILE, h: TILE + 4, id: 'counter' }],
    hotspots: [
      { id: 'c1_clerk', x: 7 * TILE, y: 5 * TILE + 12, r: 26, label: 'CLERK' },
      { id: 'po_exit',  x: 7 * TILE, y: 10 * TILE + 8, r: 16, label: 'EXIT', exit: true },
    ],
    npcs: [{ id: 'clerk', name: 'Postal Clerk', x: 7 * TILE, y: 4 * TILE - 2, shirt: '#4d7ec4', hair: '#2a2230', pants: '#233252', skin: '#e8b996' }],
    drawRoom(g) {
      g.save();
      g.beginPath(); g.rect(0, 0, this.w, this.h); g.clip();
      for (let fy = 3 * TILE; fy < this.h; fy += TILE) {
        for (let fx = 0; fx < this.w; fx += TILE) {
          const alt = ((fx / TILE) + (fy / TILE)) % 2 === 0;
          px(g, fx, fy, TILE, TILE, alt ? '#e8dfd0' : '#d9ccb7');
          px(g, fx, fy, TILE, 1, 'rgba(184,154,88,0.38)');
          px(g, fx, fy, 1, TILE, 'rgba(184,154,88,0.38)');
          px(g, fx + 4, fy + 5, 1, 1, '#a69682');
          px(g, fx + 11, fy + 10, 1, 1, '#7a5c46');
          px(g, fx + 7, fy + 13, 1, 1, '#c9a66b');
        }
      }
      px(g, 0, 3 * TILE, 12, this.h - 3 * TILE, '#6e4934');
      px(g, this.w - 12, 3 * TILE, 12, this.h - 3 * TILE, '#6e4934');
      fillLimestoneWall(g, 0, 0, this.w, 3 * TILE);
      px(g, 0, 2 * TILE + 6, this.w, 10, '#6b442d');
      px(g, 0, 2 * TILE + 5, this.w, 2, '#d4af5f');
      // 1940 WPA Mural
      const mx = 54, my = 6, mw = this.w - 108, mh = 28;
      px(g, mx - 2, my - 2, mw + 4, mh + 4, '#593926');
      px(g, mx - 1, my - 1, mw + 2, mh + 2, '#e3be68');
      px(g, mx, my, mw, 10, '#f2b866');
      px(g, mx, my + 10, mw, 8, '#f7d68d');
      px(g, mx, my + 18, mw, 10, '#8ec2a3');
      px(g, mx + 8, my + 4, 16, 3, '#fff6db');
      px(g, mx + 68, my + 3, 22, 3, '#fff6db');
      px(g, mx + 8, my + 12, 18, 12, '#b55d47');
      px(g, mx + 32, my + 10, 16, 14, '#c97e57');
      px(g, mx + 82, my + 11, 20, 13, '#9c4e43');
      px(g, mx, my + 17, mw, 3, '#4f4a66');
      px(g, mx + 22, my + 20, 3, 8, '#38344a');
      px(g, mx + 62, my + 20, 3, 8, '#38344a');
      px(g, mx + 46, my + 14, 18, 3, '#3b73a8');
      px(g, mx + 48, my + 15, 3, 1, '#ffe599');
      px(g, mx + 53, my + 15, 3, 1, '#ffe599');
      px(g, mx + 58, my + 15, 3, 1, '#ffe599');
      for (const sx of [16, this.w - 46]) {
        px(g, sx - 1, 7, 30, 26, '#2a1d17');
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            px(g, sx + c * 7, 9 + r * 8, 6, 7, '#c79e4a');
            px(g, sx + c * 7 + 1, 10 + r * 8, 4, 2, '#5c4119');
            px(g, sx + c * 7 + 2, 13 + r * 8, 1, 1, '#ffe89c');
          }
        }
      }
      for (let r = 0; r < 6; r++) {
        px(g, 2, 54 + r * 16, 9, 12, '#c79e4a');
        px(g, 4, 56 + r * 16, 5, 5, '#4d3515');
        px(g, this.w - 11, 54 + r * 16, 9, 12, '#c79e4a');
        px(g, this.w - 9, 56 + r * 16, 5, 5, '#4d3515');
      }
      g.fillStyle = 'rgba(255, 232, 160, 0.16)';
      g.beginPath(); g.moveTo(46, 48); g.lineTo(86, 48); g.lineTo(116, 152); g.lineTo(66, 152); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(128, 48); g.lineTo(164, 48); g.lineTo(192, 152); g.lineTo(144, 152); g.closePath(); g.fill();
      px(g, 2 * TILE + 8, 4 * TILE + 4, 9 * TILE, 18, '#6e432c');
      px(g, 2 * TILE + 8, 4 * TILE, 9 * TILE, 5, '#f2e8d5');
      px(g, 2 * TILE + 8, 4 * TILE + 4, 9 * TILE, 2, '#d4af5f');
      for (let gx = 3 * TILE + 6; gx <= 10 * TILE + 12; gx += 12) px(g, gx, 3 * TILE + 6, 2, 10, '#d4af5f');
      px(g, 3 * TILE + 6, 3 * TILE + 6, 7 * TILE + 8, 2, '#d4af5f');
      px(g, 4 * TILE + 8, 4 * TILE - 3, 5, 3, '#ffd86b');
      px(g, 8 * TILE + 4, 4 * TILE - 2, 8, 3, '#fffdf5');
      px(g, 8 * TILE + 6, 4 * TILE - 1, 3, 1, '#c73e4c');
      px(g, this.exitX - 20, this.h - 14, 40, 12, '#1a2d4f');
      px(g, this.exitX - 17, this.h - 12, 34, 8, '#f5d27a');
      g.font = 'bold 6px "Courier New", monospace';
      g.textAlign = 'center'; g.fillStyle = '#1a2d4f';
      g.fillText('37 AVE', this.exitX, this.h - 6);
      g.restore();
      g.strokeStyle = '#fffdf5'; g.lineWidth = 2; g.strokeRect(0, 0, this.w, this.h);
    },
  };

  // Interior 2: Parva Cafe Bakery Interior (14 x 11 tiles = 224 x 176 px)
  const PARVA = {
    id: 'parva_cafe_interior',
    name: 'Parva Bakeshop & Cafe',
    sub: '37th Ave & 79th St',
    cols: 14, rows: 11, w: 14 * TILE, h: 11 * TILE,
    exitX: 7 * TILE, exitY: 10 * TILE + 8,
    exitTo: { x: 51 * TILE + 8, y: 10 * TILE + 10 },
    solids: [
      { x: 2 * TILE, y: 3 * TILE + 8, w: 10 * TILE, h: TILE + 8, id: 'parva_counter' },
      { x: 2 * TILE, y: 7 * TILE, w: 24, h: 16, id: 'cafe_tbl_1' },
      { x: 10 * TILE + 8, y: 7 * TILE, w: 24, h: 16, id: 'cafe_tbl_2' },
    ],
    hotspots: [
      { id: 'c1_parva',   x: 11 * TILE, y: 8 * TILE + 8, r: 28, label: 'ANDREA' },
      { id: 'parva_exit', x: 7 * TILE,  y: 10 * TILE + 8, r: 16, label: 'EXIT', exit: true },
    ],
    npcs: [
      { id: 'barista', name: 'Barista', x: 5 * TILE, y: 3 * TILE + 4, shirt: '#2a5a42', hair: '#3b2419', pants: '#232836', skin: '#dca079' },
      { id: 'andrea',  name: 'Andrea',  x: 11 * TILE, y: 7 * TILE + 2, shirt: '#c95c78', hair: '#2e1d19', pants: '#2d3b59', skin: '#e0aa84' },
    ],
    drawRoom(g) {
      g.save();
      g.beginPath(); g.rect(0, 0, this.w, this.h); g.clip();
      // Warm terracotta & cream checker cafe floor (clipped cleanly!)
      for (let fy = 3 * TILE; fy < this.h; fy += TILE) {
        for (let fx = 0; fx < this.w; fx += TILE) {
          const alt = ((fx / TILE) + (fy / TILE)) % 2 === 0;
          px(g, fx, fy, TILE, TILE, alt ? '#d6a47e' : '#efe3cd');
        }
      }
      // Sage green cafe walls + warm wood trim
      px(g, 0, 0, this.w, 3 * TILE, '#3d6e58');
      px(g, 0, 2 * TILE + 6, this.w, 10, '#6e432c');
      px(g, 0, 2 * TILE + 5, this.w, 2, '#f2c94c');
      // Chalkboard menu
      px(g, 74, 8, 76, 26, '#1f2924');
      g.strokeStyle = '#d9b566'; g.lineWidth = 1.5;
      g.strokeRect(74.5, 8.5, 75, 25);
      g.font = 'bold 6px "Courier New", monospace';
      g.textAlign = 'center'; g.fillStyle = '#fff5d6';
      g.fillText('PANDEBONO · $2', 112, 18);
      g.fillText('CORTADO   · $4', 112, 28);
      // Warm cafe sconces/windows
      for (const wx of [24, this.w - 50]) {
        px(g, wx, 10, 26, 20, '#181216');
        px(g, wx + 2, 12, 22, 16, '#ffe599');
        px(g, wx + 12, 12, 2, 16, '#fffdf5');
      }
      // Diagonal golden window light beams
      g.fillStyle = 'rgba(255, 232, 160, 0.16)';
      g.beginPath(); g.moveTo(28, 48); g.lineTo(68, 48); g.lineTo(100, 152); g.lineTo(52, 152); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(154, 48); g.lineTo(192, 48); g.lineTo(212, 152); g.lineTo(168, 152); g.closePath(); g.fill();
      // Oak counter + glass pastry display case + espresso machine
      px(g, 2 * TILE, 3 * TILE + 12, 10 * TILE, 18, '#6e432c');
      px(g, 2 * TILE, 3 * TILE + 8, 10 * TILE, 5, '#f2e8d5');
      // Espresso machine (left)
      px(g, 2 * TILE + 14, 3 * TILE - 4, 22, 14, '#c0c7d1');
      px(g, 2 * TILE + 16, 3 * TILE - 2, 18, 4, '#2a303c');
      px(g, 2 * TILE + 20, 3 * TILE + 5, 5, 4, '#fffdf5');
      // Glass pastry case (right) with tiny golden pandebono & pastries!
      px(g, 6 * TILE + 12, 3 * TILE + 2, 68, 16, '#c7e6f5');
      g.strokeStyle = '#d4af5f'; g.lineWidth = 1;
      g.strokeRect(6 * TILE + 12.5, 3 * TILE + 2.5, 67, 15);
      for (const bx0 of [116, 128, 140, 152, 164]) {
        px(g, bx0, 3 * TILE + 10, 8, 5, '#d99546');
        px(g, bx0 + 1, 3 * TILE + 10, 6, 2, '#f7c873');
      }
      // Cozy wooden corner tables + coffee cups
      for (const tx of [2 * TILE, 10 * TILE + 8]) {
        const ty = 7 * TILE;
        px(g, tx, ty, 24, 14, '#181216');
        px(g, tx + 1, ty + 1, 22, 12, '#a66b3c');
        px(g, tx + 5, ty + 4, 4, 4, '#fffdf5');
        px(g, tx + 14, ty + 5, 4, 4, '#fffdf5');
      }
      // Exit mat back to 37th Ave
      px(g, this.exitX - 20, this.h - 14, 40, 12, '#2a6b4e');
      px(g, this.exitX - 17, this.h - 12, 34, 8, '#ffe27a');
      g.font = 'bold 6px "Courier New", monospace';
      g.textAlign = 'center'; g.fillStyle = '#1d4d38';
      g.fillText('37 AVE', this.exitX, this.h - 6);
      g.restore();
      g.strokeStyle = '#fffdf5'; g.lineWidth = 2; g.strokeRect(0, 0, this.w, this.h);
    },
  };

  root.LinaWorldV2 = { TILE, EXTERIOR, LOBBY, PARVA };
})(window);
