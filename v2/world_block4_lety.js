/* Lina Siete Stories v2 — Block 4: Lety's Bakery (77-07 37th Ave)
 * Standalone 16x16 px SNES tile-grid module (exterior + enterable pastry interior).
 * Exported interface: window.LS_BLOCKS.block4_lety
 */
(function (root) {
  'use strict';

  const TILE = 16;

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function fillBrickWall(g, x, y, w, h, tones, mortar) {
    px(g, x, y, w, h, mortar);
    const bh = 4;
    const bw = 8;
    for (let r = 0; r * bh < h; r++) {
      const by = y + r * bh;
      const off = (r % 2) * 4;
      for (let c = -1; c * bw < w + 4; c++) {
        const bx = x + c * bw + off;
        const x0 = Math.max(x, bx + 1);
        const x1 = Math.min(x + w, bx + bw);
        const y0 = by + 1;
        const y1 = Math.min(y + h, by + bh);
        if (x1 <= x0 || y1 <= y0) continue;
        px(g, x0, y0, x1 - x0, y1 - y0, tones[Math.abs(r * 7 + c * 13) % tones.length]);
      }
    }
  }

  function drawCornice(g, x, y, w, baseCol, shadowCol, bracketCol) {
    px(g, x - 2, y, w + 4, 4, baseCol);
    px(g, x - 2, y, w + 4, 1, '#f4e7cf');
    px(g, x - 1, y + 4, w + 2, 2, shadowCol);
    for (let bx = x + 3; bx < x + w - 3; bx += 10) {
      px(g, bx, y + 5, 4, 5, bracketCol);
      px(g, bx + 1, y + 6, 2, 2, '#ede0c8');
    }
  }

  function drawNycWindow(g, wx, wy, w, h, opts) {
    const o = opts || {};
    px(g, wx - 1, wy - 2, w + 2, 2, '#dfd0b5');
    px(g, wx, wy, w, h, '#1c1622');
    px(g, wx + 1, wy + 1, w - 2, h - 2, o.lit ? '#ffe299' : '#6c9ab8');
    px(g, wx + 1, wy + 1, Math.floor((w - 2) * 0.45), Math.floor((h - 2) * 0.42), o.lit ? '#fff6d6' : '#a8d5eb');
    if (o.curtains) {
      px(g, wx + 1, wy + 1, 2, h - 2, '#e8d7bc');
      px(g, wx + w - 3, wy + 1, 2, h - 2, '#e8d7bc');
    }
    px(g, wx + Math.floor(w / 2), wy + 1, 1, h - 2, '#efe5d0');
    px(g, wx + 1, wy + Math.floor(h / 2), w - 2, 1, '#efe5d0');
    if (o.ac) {
      px(g, wx + 2, wy + h - 6, w - 4, 6, '#bfc6d1');
      px(g, wx + 3, wy + h - 5, w - 6, 2, '#e2e6ed');
      px(g, wx + 3, wy + h - 2, w - 6, 1, '#586073');
    }
    px(g, wx - 1, wy + h, w + 2, 2, '#cfc0a5');
    if (o.flowers) {
      px(g, wx, wy + h + 1, w, 3, '#6e472d');
      px(g, wx + 1, wy + h - 1, w - 2, 2, '#3a8c4a');
      px(g, wx + 2, wy + h - 2, 2, 2, '#e85d75');
      px(g, wx + 6, wy + h - 2, 2, 2, '#f5c742');
      px(g, wx + w - 4, wy + h - 2, 2, 2, '#f4a261');
    }
  }

  function drawDappledShadow(g, cx, cy, rx, ry) {
    const spots = [
      [-10, -2, 5, 3], [-4, -4, 7, 3], [3, -3, 6, 3], [9, -1, 5, 2],
      [-12, 1, 6, 2], [-5, 1, 8, 3], [4, 1, 7, 3], [11, 2, 4, 2],
      [-8, 4, 6, 2], [0, 4, 7, 2], [7, 4, 5, 2]
    ];
    g.fillStyle = 'rgba(28, 32, 48, 0.16)';
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      g.fillRect(Math.round(cx + s[0] * (rx / 14)), Math.round(cy + s[1] * (ry / 5)), s[2], s[3]);
    }
  }

  function drawStreetTree(g, cx, baseY, elapsed) {
    const sway = Math.round(Math.sin((elapsed || 0) * 1.4 + cx * 0.05));
    // Wrought-iron tree pit guard
    px(g, cx - 10, baseY - 2, 20, 12, '#9e8e74');
    px(g, cx - 8, baseY, 16, 8, '#544234');
    px(g, cx - 9, baseY - 3, 18, 1, '#262936');
    px(g, cx - 9, baseY + 8, 18, 1, '#262936');
    px(g, cx - 9, baseY - 3, 1, 12, '#262936');
    px(g, cx + 8, baseY - 3, 1, 12, '#262936');
    // Trunk
    px(g, cx - 3, baseY - 26, 6, 30, '#5a3d2b');
    px(g, cx - 1, baseY - 24, 2, 26, '#74513b');
    px(g, cx + 2, baseY - 22, 1, 24, '#3e291c');
    // Multi-shade canopy
    const ly = baseY - 40;
    px(g, cx - 18 + sway, ly + 8, 36, 16, '#234f35');
    px(g, cx - 15 + sway, ly + 2, 30, 18, '#327044');
    px(g, cx - 12 + sway, ly - 4, 24, 14, '#478f4f');
    px(g, cx - 8 + sway, ly - 7, 16, 9, '#62ab56');
    px(g, cx - 6 + sway, ly - 5, 6, 4, '#88cc68');
    px(g, cx + 4 + sway, ly + 1, 5, 4, '#79bd5e');
  }

  function drawWroughtIronFence(g, x, y, w) {
    px(g, x, y + 3, w, 1, '#1c1f29');
    px(g, x, y + 10, w, 1, '#1c1f29');
    for (let fx = x; fx <= x + w; fx += 4) {
      px(g, fx, y + 1, 1, 11, '#2b3040');
      px(g, fx, y, 1, 1, '#525b73');
    }
  }

  function drawAwning(g, x, y, w, h) {
    // Cast shadow on brick/glass below
    g.fillStyle = 'rgba(20, 14, 24, 0.24)';
    g.fillRect(Math.round(x + 2), Math.round(y + h), Math.round(w - 2), 6);
    const stripeW = 8;
    for (let sx = 0; sx < w; sx += stripeW) {
      const sw = Math.min(stripeW, w - sx);
      const isRed = Math.floor(sx / stripeW) % 2 === 0;
      px(g, x + sx, y, sw, h - 3, isRed ? '#c84b3a' : '#fdf1d6');
      px(g, x + sx, y, sw, 2, isRed ? '#e06753' : '#ffffff');
      px(g, x + sx, y + h - 5, sw, 2, isRed ? '#a83a2c' : '#e6d5b2');
      // Scalloped fringe
      px(g, x + sx + 1, y + h - 3, Math.max(1, sw - 2), 3, isRed ? '#b33f30' : '#f2e4c4');
      px(g, x + sx + 2, y + h, Math.max(1, sw - 4), 1, isRed ? '#8f2e22' : '#d6c39c');
    }
    px(g, x, y, 1, h, '#7d281d');
    px(g, x + w - 1, y, 1, h, '#7d281d');
  }

  const BAKERY_BRICK = ['#c27955', '#cf8661', '#b36b49', '#d8926c', '#b8724e'];
  const WEST_BRICK = ['#9f5646', '#ad6251', '#914b3c', '#b86d5b'];
  const EAST_BRICK = ['#b58d5c', '#c29a68', '#a37c4d', '#cca573'];

  const COLS = 24;
  const ROWS = 18;
  const INT_COLS = 18;
  const INT_ROWS = 12;

  const BLOCK4_LETY = {
    id: 'block4_lety',
    name: "Lety's Bakery",
    address: '77-07 37th Ave',
    tileSize: TILE,
    cols: COLS,
    rows: ROWS,
    w: COLS * TILE,
    h: ROWS * TILE,
    spawn: { x: 12 * TILE + 8, y: 10 * TILE + 6, dir: 0 },
    door: { x: 12 * TILE + 8, y: 8 * TILE + 6, target: 'lety_bakery_interior' },
    exit: { x: 9 * TILE, y: 11 * TILE, target: 'block4_lety' },
    npcs: [],
    exitTo: { blockId: 'hero_37th', x: 44, y: 170, dir: 2 },

    solids: [
      // West neighbor storefront
      { x: 3 * TILE, y: 2 * TILE, w: 5 * TILE, h: 6 * TILE, id: 'lety_west_bldg' },
      // Lety's Bakery main building (leaves doorway recess clear)
      { x: 8 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'lety_bakery_bldg' },
      // East neighbor apartment/shop
      { x: 17 * TILE, y: 2 * TILE, w: 5 * TILE, h: 6 * TILE, id: 'lety_east_bldg' },
      // Sidewalk planter boxes flanking Lety's entrance
      { x: 10 * TILE + 2, y: 8 * TILE + 4, w: 14, h: 10, id: 'lety_planter_w' },
      { x: 14 * TILE, y: 8 * TILE + 4, w: 14, h: 10, id: 'lety_planter_e' },
      // Sidewalk bench & street tree pits
      { x: 18 * TILE + 4, y: 9 * TILE + 4, w: 28, h: 10, id: 'lety_bench' },
      { x: 5 * TILE, y: 10 * TILE + 2, w: 16, h: 12, id: 'lety_tree_pit_w' },
      { x: 21 * TILE, y: 10 * TILE + 2, w: 16, h: 12, id: 'lety_tree_pit_e' },
      // Corner wrought-iron fence & trash bin
      { x: 3 * TILE, y: 8 * TILE + 2, w: 12, h: 12, id: 'lety_trash_bin' }
    ],

    hotspots: [
      { id: 'lety_door', x: 12 * TILE + 8, y: 8 * TILE + 8, r: 24, label: "LETY'S BAKERY", interior: 'lety_bakery_interior' },
      { id: 'lety_window_case', x: 10 * TILE + 12, y: 8 * TILE + 8, r: 22, label: 'PAN DULCE' },
      { id: 'lety_sign_plaque', x: 14 * TILE + 8, y: 8 * TILE + 8, r: 20, label: '77-07 37TH AVE' },
      { id: 'lety_bench_spot', x: 19 * TILE + 2, y: 9 * TILE + 12, r: 22, label: 'BENCH' }
    ],

    interior: {
      id: 'lety_bakery_interior',
      name: "Lety's Bakery (Interior)",
      tileSize: TILE,
      cols: INT_COLS,
      rows: INT_ROWS,
      w: INT_COLS * TILE,
      h: INT_ROWS * TILE,
      spawn: { x: 9 * TILE, y: 9 * TILE + 10, dir: 2 },
      exit: { x: 9 * TILE, y: 11 * TILE, r: 22, target: 'block4_lety' },
      solids: [
        // Perimeter walls
        { x: 0, y: 0, w: INT_COLS * TILE, h: 3 * TILE, id: 'int_back_wall' },
        { x: 0, y: 0, w: TILE, h: INT_ROWS * TILE, id: 'int_left_wall' },
        { x: (INT_COLS - 1) * TILE, y: 0, w: TILE, h: INT_ROWS * TILE, id: 'int_right_wall' },
        { x: 0, y: (INT_ROWS - 1) * TILE, w: 8 * TILE, h: TILE, id: 'int_bottom_w' },
        { x: 10 * TILE, y: (INT_ROWS - 1) * TILE, w: 8 * TILE, h: TILE, id: 'int_bottom_e' },
        // Glass concha / pan dulce display case + service counter
        { x: 3 * TILE, y: 4 * TILE + 6, w: 8 * TILE, h: 2 * TILE - 4, id: 'display_case' },
        { x: 11 * TILE, y: 4 * TILE + 6, w: 4 * TILE, h: 2 * TILE - 4, id: 'cash_counter' },
        // Cozy cafe tables
        { x: 3 * TILE + 4, y: 8 * TILE + 4, w: 24, h: 18, id: 'table_west' },
        { x: 13 * TILE + 4, y: 8 * TILE + 4, w: 24, h: 18, id: 'table_east' },
        // Shelving / bread rack on left wall
        { x: TILE, y: 3 * TILE, w: 20, h: 2 * TILE, id: 'bread_rack' }
      ],
      hotspots: [
        { id: 'lety_concha_case', x: 7 * TILE, y: 6 * TILE + 10, r: 28, label: 'CONCHAS' },
        { id: 'lety_register', x: 13 * TILE, y: 6 * TILE + 10, r: 24, label: 'ORDER' },
        { id: 'lety_bread_rack', x: 2 * TILE + 10, y: 4 * TILE + 8, r: 22, label: 'BOLILLOS' },
        { id: 'lety_exit_door', x: 9 * TILE, y: 11 * TILE - 2, r: 24, label: 'EXIT' }
      ]
    },

    draw(g, elapsed) {
      const t = elapsed || 0;

      // Sky / rear garden strip
      px(g, 0, 0, this.w, 12 * TILE, '#5d9e58');
      for (let ty = 0; ty < 12; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          if ((tx + ty) % 2 === 0) px(g, tx * TILE, ty * TILE, TILE, TILE, 'rgba(255,245,200,0.06)');
        }
      }

      // 77th St west cross-street apron (cols 0..2)
      for (let ty = 0; ty < this.rows; ty++) {
        for (let tx = 0; tx < 2; tx++) {
          px(g, tx * TILE, ty * TILE, TILE, TILE, '#44495e');
          px(g, tx * TILE + 4, ty * TILE + 6, 1, 1, '#555b73');
          px(g, tx * TILE + 11, ty * TILE + 12, 1, 1, '#363b4f');
        }
      }
      px(g, TILE - 1, 0, 1, 12 * TILE, '#f2c94c');
      px(g, TILE + 1, 0, 1, 12 * TILE, '#f2c94c');

      // Sidewalk concrete slabs (rows 8..11, cols 2..23)
      const drawSlab = (tx, ty) => {
        const sx = tx * TILE;
        const sy = ty * TILE;
        px(g, sx, sy, TILE, TILE, (tx + ty) % 5 === 0 ? '#e3d6bc' : '#e8dcc3');
        px(g, sx, sy, TILE, 1, '#f7efdc');
        px(g, sx, sy, 1, TILE, '#f7efdc');
        px(g, sx, sy + TILE - 1, TILE, 1, '#c4b497');
        px(g, sx + TILE - 1, sy, 1, TILE, '#c4b497');
        if ((tx * 7 + ty * 3) % 4 === 0) px(g, sx + 5, sy + 9, 1, 1, '#d1c2a7');
      };
      for (let ty = 8; ty < 12; ty++) {
        for (let tx = 2; tx < this.cols; tx++) drawSlab(tx, ty);
      }
      for (let ty = 0; ty < 8; ty++) drawSlab(2, ty);

      // Curb bevels
      px(g, 2 * TILE, 12 * TILE, 22 * TILE, 3, '#b5a488');
      px(g, 2 * TILE, 0, 3, 12 * TILE, '#b5a488');

      // Tactile yellow ADA curb ramps at 77th St & 37th Ave corner
      px(g, 2 * TILE + 2, 11 * TILE + 10, 12, 5, '#e8b93a');
      px(g, 2 * TILE + 1, 10 * TILE + 2, 5, 12, '#e8b93a');
      for (let d = 0; d < 4; d++) {
        px(g, 2 * TILE + 3 + d * 3, 11 * TILE + 12, 1, 1, '#b5861b');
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
      for (let tx = 2; tx < this.cols; tx++) {
        px(g, tx * TILE, 15 * TILE - 1, TILE, 1, '#f2c94c');
        px(g, tx * TILE, 15 * TILE + 1, TILE, 1, '#f2c94c');
      }

      // Zebra crosswalk at 77th St
      for (let i = 0; i < 6; i++) {
        px(g, 3, 8 * TILE + 6 + i * 10, 26, 5, '#f7f4ec');
        px(g, 2 * TILE + 12, 12 * TILE + 8 + i * 14, 18, 6, '#f7f4ec');
      }

      // Storm drain grate
      px(g, 7 * TILE + 4, 12 * TILE + 4, 14, 7, '#262936');
      for (let s = 2; s < 12; s += 3) px(g, 7 * TILE + 4 + s, 12 * TILE + 5, 1, 5, '#5b6075');

      // Fallen autumn leaves
      const leaves = [[84, 178], [136, 186], [234, 180], [310, 188], [344, 176]];
      for (let i = 0; i < leaves.length; i++) {
        px(g, leaves[i][0], leaves[i][1], 2, 1, i % 2 === 0 ? '#d98a3c' : '#c95c38');
      }

      // Dappled tree shadows
      drawDappledShadow(g, 5 * TILE + 18, 10 * TILE + 12, 18, 7);
      drawDappledShadow(g, 21 * TILE + 16, 10 * TILE + 12, 18, 7);

      // Animated pecking pigeons
      const pigeons = [
        { x: 112, y: 174, phase: 0.4 },
        { x: 266, y: 179, phase: 2.6 }
      ];
      for (let i = 0; i < pigeons.length; i++) {
        const p = pigeons[i];
        const peck = Math.sin(t * 5 + p.phase) > 0.65 ? 1 : 0;
        px(g, p.x, p.y + 3, 5, 2, 'rgba(20,16,34,0.22)');
        px(g, p.x, p.y, 4, 3, '#7b8799');
        px(g, p.x + 1, p.y + 1, 2, 1, '#b6c1d1');
        px(g, p.x + 4, p.y - 1 + peck, 2, 2, '#5a6678');
        px(g, p.x + 6, p.y + peck, 1, 1, '#f2c94c');
      }

      // === WEST NEIGHBOR BUILDING ===
      const wx = 3 * TILE;
      const wy = 2 * TILE;
      const ww = 5 * TILE;
      const wh = 6 * TILE;
      fillBrickWall(g, wx, wy, ww, wh, WEST_BRICK, '#7a3d30');
      drawCornice(g, wx, wy - 4, ww, '#dfd0b5', '#9e8d71', '#c7b799');
      drawNycWindow(g, wx + 12, wy + 12, 18, 22, { curtains: true, flowers: true });
      drawNycWindow(g, wx + 48, wy + 12, 18, 22, { ac: true });
      // Ground floor storefront trim
      px(g, wx + 4, wy + 52, ww - 8, 44, '#364d47');
      px(g, wx + 8, wy + 58, 34, 30, '#6a9ab0');
      px(g, wx + 48, wy + 58, 20, 38, '#543828');
      px(g, wx + 62, wy + 76, 2, 3, '#e8b93a');
      drawWroughtIronFence(g, wx - 4, wy + wh - 12, 4);

      // === EAST NEIGHBOR BUILDING ===
      const ex = 17 * TILE;
      const ey = 2 * TILE;
      const ew = 5 * TILE;
      const eh = 6 * TILE;
      fillBrickWall(g, ex, ey, ew, eh, EAST_BRICK, '#87633c');
      drawCornice(g, ex, ey - 4, ew, '#e8dac0', '#a89678', '#cfc0a5');
      drawNycWindow(g, ex + 12, ey + 12, 18, 22, { lit: true, flowers: true });
      drawNycWindow(g, ex + 48, ey + 12, 18, 22, { curtains: true });
      px(g, ex + 6, ey + 52, ew - 12, 44, '#4e392d');
      px(g, ex + 12, ey + 60, 26, 28, '#ffe299');
      px(g, ex + 44, ey + 60, 22, 36, '#6e472d');
      drawWroughtIronFence(g, ex + ew, ey + eh - 12, 24);

      // === HERO: LETY'S BAKERY (77-07 37th Ave) ===
      const bx = 8 * TILE;
      const by = 1 * TILE;
      const bw = 9 * TILE;
      const bh = 7 * TILE;
      fillBrickWall(g, bx, by, bw, bh, BAKERY_BRICK, '#8f4f33');
      // Subtle limestone belt course above storefront
      px(g, bx, by + 56, bw, 4, '#e6d8be');
      px(g, bx, by + 60, bw, 1, '#b8a586');
      // Roof cornice & brackets
      drawCornice(g, bx, by - 5, bw, '#ede0c8', '#a39175', '#cfc0a5');

      // Second-floor windows
      drawNycWindow(g, bx + 14, by + 16, 20, 26, { lit: true, curtains: true, flowers: true });
      drawNycWindow(g, bx + 62, by + 16, 20, 26, { curtains: true, plant: true });
      drawNycWindow(g, bx + 110, by + 16, 20, 26, { ac: true, flowers: true });

      // Storefront wooden wainscoting & brass frame
      px(g, bx + 4, by + 62, bw - 8, bh - 62, '#5e3624');
      px(g, bx + 6, by + 64, bw - 12, bh - 66, '#7a4830');

      // Signage board above awning
      px(g, bx + 12, by + 48, bw - 24, 15, '#2d1c16');
      px(g, bx + 13, by + 49, bw - 26, 13, '#fff3d6');
      px(g, bx + 14, by + 50, bw - 28, 11, '#c84b3a');
      g.fillStyle = '#fff5dc';
      g.font = 'bold 8px monospace';
      g.textAlign = 'center';
      g.fillText("LETY'S BAKERY", bx + bw / 2, by + 59);

      // Warm lit bakery glass windows with miniature pastry trays
      const winL = bx + 10;
      const winR = bx + 94;
      const winY = by + 76;
      const winW = 42;
      const winH = 26;
      for (let i = 0; i < 2; i++) {
        const vx = i === 0 ? winL : winR;
        px(g, vx, winY, winW, winH, '#2e1b13');
        px(g, vx + 2, winY + 2, winW - 4, winH - 4, '#ffe6a8');
        px(g, vx + 2, winY + 2, winW - 4, 8, '#fff7dc');
        // Pastry display silhouettes behind glass
        px(g, vx + 4, winY + 14, winW - 8, 2, '#9e623c');
        for (let p = 0; p < 5; p++) {
          px(g, vx + 5 + p * 7, winY + 10, 5, 4, p % 2 === 0 ? '#f09ca9' : '#d68c45');
          px(g, vx + 5 + p * 7, winY + 18, 5, 4, p % 2 === 0 ? '#c9783a' : '#f2d388');
        }
        px(g, vx + 4, winY + 22, winW - 8, 2, '#9e623c');
      }

      // Recessed entrance doorway
      const dx = bx + 58;
      const dy = by + 76;
      px(g, dx, dy, 28, 36, '#361f15');
      px(g, dx + 2, dy + 2, 24, 34, '#6b3c25');
      px(g, dx + 5, dy + 5, 18, 16, '#ffe6a8');
      // OPEN sign hanging in door glass
      px(g, dx + 9, dy + 9, 10, 5, '#c84b3a');
      px(g, dx + 11, dy + 11, 6, 1, '#fff5dc');
      px(g, dx + 22, dy + 23, 2, 4, '#e8b93a');
      // Welcome mat
      px(g, dx + 4, by + bh, 20, 6, '#9c523b');
      px(g, dx + 6, by + bh + 1, 16, 4, '#b8684d');

      // Warm striped awning spanning storefront
      drawAwning(g, bx + 4, by + 63, bw - 8, 15);

      // House number plaque
      px(g, bx + 116, by + 62, 22, 8, '#1e2430');
      g.fillStyle = '#f7e5b7';
      g.font = 'bold 5px monospace';
      g.textAlign = 'center';
      g.fillText('77-07', bx + 127, by + 68);

      // Flanking sidewalk planter boxes
      for (const pbx of [10 * TILE + 2, 14 * TILE]) {
        px(g, pbx, 8 * TILE + 4, 14, 10, '#6e472d');
        px(g, pbx + 1, 8 * TILE + 2, 12, 4, '#3a8c4a');
        px(g, pbx + 3, 8 * TILE + 1, 2, 2, '#e85d75');
        px(g, pbx + 7, 8 * TILE + 1, 2, 2, '#f5c742');
        px(g, pbx + 10, 8 * TILE + 2, 2, 2, '#fdf1d6');
      }

      // Wooden sidewalk bench
      px(g, 18 * TILE + 4, 9 * TILE + 4, 28, 3, '#7a4b2a');
      px(g, 18 * TILE + 4, 9 * TILE + 8, 28, 4, '#9c6239');
      px(g, 18 * TILE + 6, 9 * TILE + 12, 3, 4, '#2b3040');
      px(g, 18 * TILE + 27, 9 * TILE + 12, 3, 4, '#2b3040');

      // Trash bin
      px(g, 3 * TILE, 8 * TILE + 2, 12, 12, '#2d4a3a');
      px(g, 3 * TILE + 2, 8 * TILE + 4, 8, 8, '#3f6951');
      px(g, 3 * TILE + 1, 8 * TILE + 1, 10, 2, '#1f3328');

      // Street trees
      drawStreetTree(g, 5 * TILE + 8, 10 * TILE + 4, t);
      drawStreetTree(g, 21 * TILE + 8, 10 * TILE + 4, t);

      g.textAlign = 'left';
    },

    drawInterior(g, elapsed) {
      const t = elapsed || 0;
      const w = INT_COLS * TILE;
      const h = INT_ROWS * TILE;

      // Cozy checkered terracotta tile floor
      for (let ty = 3; ty < INT_ROWS; ty++) {
        for (let tx = 0; tx < INT_COLS; tx++) {
          const sx = tx * TILE;
          const sy = ty * TILE;
          const even = (tx + ty) % 2 === 0;
          px(g, sx, sy, TILE, TILE, even ? '#c96f4b' : '#b85f3d');
          px(g, sx, sy, TILE, 1, '#e3a87d');
          px(g, sx, sy, 1, TILE, '#e3a87d');
          px(g, sx + 1, sy + 1, TILE - 2, 1, even ? '#d98460' : '#c9714d');
        }
      }

      // Warm cream plaster back wall + wooden wainscoting
      px(g, 0, 0, w, 3 * TILE, '#f7e9cf');
      px(g, 0, 0, w, 6, '#5c3422');
      px(g, 0, 2 * TILE, w, TILE, '#7a462d');
      px(g, 0, 2 * TILE, w, 2, '#a36442');
      for (let x = 8; x < w; x += 16) {
        px(g, x, 2 * TILE + 4, 1, TILE - 6, '#5c3422');
      }

      // Side walls
      px(g, 0, 0, TILE, h, '#5c3422');
      px(g, w - TILE, 0, TILE, h, '#5c3422');
      px(g, 0, h - TILE, 8 * TILE, TILE, '#4a291a');
      px(g, 10 * TILE, h - TILE, 8 * TILE, TILE, '#4a291a');

      // Warm interior window light along left-center back wall
      px(g, 2 * TILE, 9, 28, 20, '#6e4028');
      px(g, 2 * TILE + 2, 11, 24, 16, '#ffe8a8');
      px(g, 2 * TILE + 2, 11, 11, 7, '#fff7dc');
      px(g, 2 * TILE + 13, 11, 2, 16, '#6e4028');
      px(g, 2 * TILE + 2, 18, 24, 2, '#6e4028');
      // Soft diagonal sunbeam onto terracotta floor
      g.fillStyle = 'rgba(255, 236, 170, 0.14)';
      g.fillRect(2 * TILE + 4, 3 * TILE, 24, 26);

      // Chalk menu board on back wall (shifted clean of lamp cords!)
      px(g, 4 * TILE + 6, 9, 6 * TILE - 2, 21, '#6e4028');
      px(g, 4 * TILE + 8, 11, 6 * TILE - 6, 17, '#21332b');
      g.fillStyle = '#fff5dc';
      g.font = 'bold 5px monospace';
      g.textAlign = 'left';
      g.fillText('CONCHAS  $1.50', 4 * TILE + 12, 18);
      g.fillText('TRES LECHES $4', 4 * TILE + 12, 25);

      // Cozy floating wooden shelves with flour/spice jars & golden bread loaves
      px(g, 10 * TILE + 12, 14, 42, 3, '#7a462d');
      px(g, 10 * TILE + 14, 9, 6, 5, '#fdf1d6');   // ceramic jar
      px(g, 10 * TILE + 15, 8, 4, 1, '#c84b3a');   // lid
      px(g, 10 * TILE + 23, 10, 6, 4, '#d99e52');  // loaf
      px(g, 10 * TILE + 32, 9, 5, 5, '#e8b93a');   // honey jar
      px(g, 10 * TILE + 40, 10, 10, 4, '#c9783a'); // baguette

      px(g, 10 * TILE + 12, 24, 42, 3, '#7a462d');
      px(g, 10 * TILE + 14, 20, 8, 4, '#f299a9');  // stacked boxes
      px(g, 10 * TILE + 25, 20, 7, 4, '#e3ad64');  // pan dulce tray
      px(g, 10 * TILE + 35, 19, 6, 5, '#8a5a3c');  // coffee tin
      px(g, 10 * TILE + 44, 19, 6, 5, '#fdf1d6');  // mug

      // Framed vintage bakery print on right-back wall
      px(g, 14 * TILE + 4, 9, 28, 20, '#6e4028');
      px(g, 14 * TILE + 6, 11, 24, 16, '#f2d388');
      px(g, 14 * TILE + 14, 14, 8, 9, '#c84b3a');
      px(g, 14 * TILE + 16, 16, 4, 5, '#fff5dc');

      // Small hanging potted plant on left corner beam
      px(g, 1 * TILE + 9, 0, 1, 9, '#2b1e16');
      px(g, 1 * TILE + 6, 9, 7, 5, '#b85c42');
      px(g, 1 * TILE + 4, 11, 11, 4, '#3a8c4a');
      px(g, 1 * TILE + 5, 15, 2, 3, '#5ca85d');
      px(g, 1 * TILE + 12, 15, 2, 4, '#5ca85d');

      // Hanging pendant Edison lamps placed CLEAR of the chalk menu board!
      for (const lx of [3 * TILE + 10, 11 * TILE + 10, 15 * TILE + 12]) {
        const pulse = 0.08 + 0.02 * Math.sin(t * 2 + lx);
        px(g, lx, 0, 1, 8, '#241812');
        px(g, lx - 3, 8, 7, 3, '#c87e3c');
        px(g, lx - 1, 11, 3, 2, '#fff5c2');
        g.fillStyle = 'rgba(255, 224, 130, ' + pulse.toFixed(3) + ')';
        g.beginPath();
        g.arc(lx, 18, 24, 0, Math.PI * 2);
        g.fill();
      }

      // Bread rack along left wall
      px(g, TILE, 3 * TILE, 20, 2 * TILE, '#6e4028');
      px(g, TILE + 2, 3 * TILE + 4, 16, 4, '#d99e52');
      px(g, TILE + 2, 3 * TILE + 14, 16, 4, '#e3ad64');
      px(g, TILE + 2, 3 * TILE + 24, 16, 4, '#cc8b3f');

      // Glass concha & pan dulce display case
      const cx = 3 * TILE;
      const cy = 4 * TILE + 6;
      const cw = 8 * TILE;
      const ch = 2 * TILE - 4;
      px(g, cx, cy, cw, ch, '#5c3422');
      px(g, cx + 2, cy + 2, cw - 4, ch - 8, '#cdebf5');
      px(g, cx + 2, cy + 2, cw - 4, 5, '#eaf8fc');
      // Shelves of pink, chocolate, and vanilla conchas
      const conchaCols = ['#f299a9', '#6e442c', '#f5dca8', '#f299a9', '#d98a3c', '#f5dca8', '#6e442c', '#f299a9'];
      for (let i = 0; i < conchaCols.length; i++) {
        const pxX = cx + 8 + i * 14;
        px(g, pxX, cy + 8, 9, 5, conchaCols[i]);
        px(g, pxX + 2, cy + 9, 5, 1, 'rgba(255,255,255,0.45)');
        px(g, pxX, cy + 16, 9, 5, conchaCols[(i + 3) % conchaCols.length]);
        px(g, pxX + 2, cy + 17, 5, 1, 'rgba(255,255,255,0.45)');
      }
      // Diagonal glass shine
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillRect(cx + 12, cy + 3, 2, ch - 12);
      g.fillRect(cx + 16, cy + 3, 1, ch - 12);
      g.fillRect(cx + 76, cy + 3, 2, ch - 12);

      // Wooden service counter with brass cash register & pink bakery boxes
      const rx = 11 * TILE;
      const ry = 4 * TILE + 6;
      px(g, rx, ry, 4 * TILE, ch, '#6e4028');
      px(g, rx + 2, ry + 2, 4 * TILE - 4, 8, '#9c6239');
      // Cash register
      px(g, rx + 10, ry - 4, 14, 10, '#c79a38');
      px(g, rx + 12, ry - 2, 10, 4, '#2d3b38');
      px(g, rx + 13, ry + 4, 8, 2, '#f7e5b7');
      // Stacked pink bakery boxes
      px(g, rx + 36, ry - 6, 18, 8, '#f5b8c5');
      px(g, rx + 36, ry - 3, 18, 1, '#fff5f7');
      px(g, rx + 44, ry - 6, 1, 8, '#fff5f7');

      // Two cozy corner cafe tables
      for (const tx of [3 * TILE + 4, 13 * TILE + 4]) {
        const ty = 8 * TILE + 4;
        px(g, tx - 5, ty + 4, 5, 10, '#6e4028');
        px(g, tx + 24, ty + 4, 5, 10, '#6e4028');
        px(g, tx, ty, 24, 18, '#5c3422');
        px(g, tx + 2, ty + 2, 20, 14, '#e3be8a');
        px(g, tx + 8, ty + 6, 4, 3, '#fff5dc');
        px(g, tx + 14, ty + 7, 4, 3, '#f299a9');
      }

      // Exit doormat
      px(g, 8 * TILE, 11 * TILE, 2 * TILE, TILE, '#9c523b');
      px(g, 8 * TILE + 2, 11 * TILE + 2, 2 * TILE - 4, TILE - 4, '#b8684d');
      g.fillStyle = '#fff5dc';
      g.font = 'bold 5px monospace';
      g.textAlign = 'center';
      g.fillText('EXIT', 9 * TILE, 11 * TILE + 10);
      g.textAlign = 'left';
    }
  };

  root.LS_BLOCKS = root.LS_BLOCKS || {};
  root.LS_BLOCKS.block4_lety = BLOCK4_LETY;
})(typeof window !== 'undefined' ? window : globalThis);
