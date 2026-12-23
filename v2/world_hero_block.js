/* Lina Siete Stories v2 — Clean Straight 16x16 SNES Two-Block Slice
 * Block 2 (west): P.S. 69Q (77-02 37th Ave) + Fenced Schoolyard + 78th St Crosswalk
 * Block 1 (east): 78-02 Post Office / 37th Ave (78th St -> 79th St)
 * Interior:       78-02 Post Office 1937 WPA Lobby
 */
(function (root) {
  const TILE = 16;

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Two-block world: 44 tiles wide x 18 tiles tall (704 x 288 px)
  // Offset shift: 78th St sits cleanly at cols 14..16
  const EXTERIOR = {
    id: 'hero_37th_2blocks',
    cols: 44,
    rows: 18,
    w: 44 * TILE,
    h: 18 * TILE,
    // Spawn squarely in front of 78-02 Post Office (cols 25..33, center = 29.5)
    spawn: { x: 29 * TILE + 8, y: 11 * TILE + 4, dir: 0 },
    solids: [
      // Block 2: P.S. 69Q school building & low courtyard fence walls
      { x: 3 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'ps69_bldg' },
      // Block 1: West corner storefront (78th St corner)
      { x: 18 * TILE, y: 2 * TILE, w: 6 * TILE, h: 6 * TILE, id: 'shop_west' },
      // Block 1: 78-02 Post Office WPA building
      { x: 25 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'post_office' },
      // Block 1: East storefront (toward Parva / 79th St)
      { x: 35 * TILE, y: 2 * TILE, w: 6 * TILE, h: 6 * TILE, id: 'shop_east' },
      // Blue mailbox base
      { x: 25 * TILE + 2, y: 9 * TILE + 2, w: 12, h: 12, id: 'mailbox_solid' },
      // Wooden bench outside Post Office
      { x: 31 * TILE + 4, y: 9 * TILE + 4, w: 28, h: 10, id: 'bench_solid' },
    ],
    hotspots: [
      { id: 'c1_mailbox', x: 25 * TILE + 8, y: 9 * TILE + 8, r: 24, label: 'MAILBOX' },
      { id: 'po_door',    x: 29 * TILE + 8, y: 8 * TILE + 4, r: 24, label: 'ENTER', interior: 'post_office_lobby' },
      { id: 'c1_folder',  x: 11 * TILE + 8, y: 9 * TILE + 10, r: 26, label: 'FOLDER' },
      { id: 'ps69_sign',  x: 7 * TILE + 8,  y: 8 * TILE + 8, r: 24, label: 'P.S. 69Q' },
      { id: 'c1_parva',   x: 38 * TILE,     y: 9 * TILE + 12, r: 26, label: 'ANDREA' },
    ],
    npcs: [
      { id: 'andrea', name: 'Andrea', x: 38 * TILE, y: 9 * TILE + 8, shirt: '#c95c78', hair: '#2e1d19', pants: '#2d3b59', skin: '#e0aa84' },
    ],
    drawGround(g) {
      // Soft golden-hour neighborhood ground behind buildings
      px(g, 0, 0, this.w, 12 * TILE, '#5da35a');
      for (let ty = 0; ty < 12; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          if ((tx + ty) % 2 === 0) px(g, tx * TILE, ty * TILE, TILE, TILE, 'rgba(255,245,200,0.06)');
        }
      }

      // Fenced P.S. 69Q schoolyard/courtyard greenery flanking the schoolhouse (cols 1..13, rows 1..7)
      px(g, 1 * TILE, 2 * TILE, 12 * TILE, 6 * TILE, '#6db05e');
      // Subtle courtyard path tiles to P.S. 69Q entrance
      px(g, 6 * TILE + 8, 7 * TILE, 32, 16, '#dfd3bc');

      // 78th St vertical cross-street (cols 14..16)
      for (let ty = 0; ty < this.rows; ty++) {
        for (let tx = 14; tx < 17; tx++) {
          px(g, tx * TILE, ty * TILE, TILE, TILE, '#44495e');
          px(g, tx * TILE + 4, ty * TILE + 6, 1, 1, '#555b73');
          px(g, tx * TILE + 11, ty * TILE + 12, 1, 1, '#363b4f');
        }
      }
      // 78th St yellow double centerline
      px(g, 15 * TILE + 7, 0, 1, 12 * TILE, '#f2c94c');
      px(g, 15 * TILE + 9, 0, 1, 12 * TILE, '#f2c94c');

      // Sidewalk concrete slab apron along 37th Ave (both Block 2 & Block 1: rows 8..11)
      const drawSlab = (tx, ty) => {
        const sx = tx * TILE, sy = ty * TILE;
        px(g, sx, sy, TILE, TILE, '#e8dcc3');
        px(g, sx, sy, TILE, 1, '#f7efdc');
        px(g, sx, sy, 1, TILE, '#f7efdc');
        px(g, sx, sy + TILE - 1, TILE, 1, '#c4b497');
        px(g, sx + TILE - 1, sy, 1, TILE, '#c4b497');
        if ((tx * 7 + ty * 3) % 4 === 0) px(g, sx + 5, sy + 9, 1, 1, '#d1c2a7');
      };
      for (let ty = 8; ty < 12; ty++) {
        for (let tx = 0; tx < 14; tx++) drawSlab(tx, ty);
        for (let tx = 17; tx < this.cols; tx++) drawSlab(tx, ty);
      }
      // Northbound 78th St sidewalks flanking the cross-street (col 13 & col 17)
      for (let ty = 0; ty < 8; ty++) {
        drawSlab(13, ty);
        drawSlab(17, ty);
      }
      // Curb bevels separating sidewalks from 37th Ave & 78th St asphalt
      px(g, 0, 12 * TILE, 14 * TILE, 3, '#b5a488');
      px(g, 17 * TILE, 12 * TILE, this.w - 17 * TILE, 3, '#b5a488');
      px(g, 14 * TILE - 3, 0, 3, 12 * TILE, '#b5a488');
      px(g, 17 * TILE, 0, 3, 12 * TILE, '#b5a488');

      // Tactile yellow ADA curb ramps on BOTH 78th St corners (inspired by style ref!)
      px(g, 13 * TILE + 2, 11 * TILE + 10, 12, 5, '#e8b93a');
      px(g, 17 * TILE + 2, 11 * TILE + 10, 12, 5, '#e8b93a');
      px(g, 13 * TILE + 10, 10 * TILE + 2, 5, 12, '#e8b93a');
      px(g, 17 * TILE + 1, 10 * TILE + 2, 5, 12, '#e8b93a');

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
      // 37th Ave yellow double centerline
      for (let tx = 0; tx < this.cols; tx++) {
        if (tx >= 14 && tx < 17) continue;
        px(g, tx * TILE, 15 * TILE - 1, TILE, 1, '#f2c94c');
        px(g, tx * TILE, 15 * TILE + 1, TILE, 1, '#f2c94c');
      }

      // Crisp white NYC zebra crosswalks across 78th St & 37th Ave
      for (let i = 0; i < 6; i++) {
        px(g, 14 * TILE + 4, 8 * TILE + 6 + i * 10, 40, 5, '#f7f4ec');
        px(g, 12 * TILE + 6, 12 * TILE + 8 + i * 14, 18, 6, '#f7f4ec');
        px(g, 17 * TILE + 8, 12 * TILE + 8 + i * 14, 18, 6, '#f7f4ec');
      }

      // Sidewalk tree pits (both Block 2 & Block 1)
      for (const tx of [2, 12, 18, 35]) {
        px(g, tx * TILE, 10 * TILE + 2, 16, 12, '#9e8e74');
        px(g, tx * TILE + 2, 10 * TILE + 4, 12, 8, '#544234');
      }
    },
    drawBuildingsAndProps(g, ySort, elapsed) {
      // === BLOCK 2 (WEST): P.S. 69Q HISTORIC RED-BRICK SCHOOLHOUSE ===
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 3 * TILE, by = 1 * TILE, bw = 9 * TILE, bh = 7 * TILE;
        // Soft angled ground shadow
        px(g, bx + 6, by + bh, bw, 7, 'rgba(20,16,34,0.32)');
        // Warm red-brick school facade + limestone belt courses
        px(g, bx, by, bw, bh, '#a84f3f');
        for (let r = 12; r < bh - 10; r += 6) px(g, bx, by + r + 5, bw, 1, 'rgba(24,16,28,0.20)');
        px(g, bx, by, bw, 10, '#594f63'); // slate parapet
        px(g, bx, by + 10, bw, 4, '#e6dac2'); // limestone cornice
        px(g, bx, by + 44, bw, 4, '#e6dac2'); // belt course
        px(g, bx, by + bh - 14, bw, 14, '#cbbba0'); // stone base plinth
        // P.S. 69Q Navy & Gold Entrance Plaque
        px(g, bx + 24, by + 20, bw - 48, 16, '#1a2d4f');
        g.strokeStyle = '#f5d27a'; g.lineWidth = 1.5;
        g.strokeRect(bx + 24.5, by + 20.5, bw - 49, 15);
        g.font = 'bold 7.5px "Courier New", monospace';
        g.textAlign = 'center';
        g.fillStyle = '#fff8dc';
        g.fillText('P.S. 69Q · 77-02', bx + bw / 2, by + 31);
        // Classroom arched multi-pane windows (2 rows)
        for (const wx of [bx + 12, bx + 34, bx + bw - 48, bx + bw - 26]) {
          // Upper floor
          px(g, wx, by + 52, 14, 18, '#181216');
          px(g, wx + 2, by + 54, 10, 14, '#8dc8e8');
          px(g, wx + 6, by + 54, 1, 14, '#f5ebd6');
          px(g, wx + 2, by + 61, 10, 1, '#f5ebd6');
          px(g, wx - 1, by + 70, 16, 2, '#ded0b6');
        }
        // Central recessed double school doors + stone steps
        const dx = bx + bw / 2 - 14;
        px(g, dx - 3, by + bh - 3, 34, 5, '#dfd3bc');
        px(g, dx, by + bh - 32, 28, 29, '#181216');
        px(g, dx + 2, by + bh - 30, 11, 27, '#2d5a47');
        px(g, dx + 15, by + bh - 30, 11, 27, '#2d5a47');
        px(g, dx + 4, by + bh - 26, 7, 10, '#ffe8a8');
        px(g, dx + 17, by + bh - 26, 7, 10, '#ffe8a8');
        px(g, dx + 11, by + bh - 14, 2, 4, '#ffd86b');
        px(g, dx + 15, by + bh - 14, 2, 4, '#ffd86b');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // Wrought-iron schoolyard fence flanking P.S. 69Q
      ySort.push({ y: 8 * TILE + 2, fn: () => {
        for (const [fx, fw] of [[1 * TILE, 2 * TILE], [12 * TILE, 1 * TILE]]) {
          px(g, fx, 7 * TILE + 12, fw, 4, '#b56e52'); // brick base
          for (let rx = fx + 2; rx < fx + fw; rx += 5) px(g, rx, 7 * TILE + 2, 2, 11, '#231f2e');
          px(g, fx, 7 * TILE + 2, fw, 2, '#231f2e');
          px(g, fx, 7 * TILE + 7, fw, 1, '#231f2e');
        }
        // Small schoolyard shrubs behind iron fence
        px(g, 1 * TILE + 4, 6 * TILE + 10, 20, 10, '#2e7d47');
        px(g, 1 * TILE + 6, 6 * TILE + 11, 12, 5, '#59b864');
      }});

      // === BLOCK 1 (EAST): WEST STOREFRONT, 78-02 POST OFFICE, EAST STOREFRONT ===
      // 1. West Storefront (Brick + Forest Green Striped Awning)
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 18 * TILE, by = 2 * TILE, bw = 6 * TILE, bh = 6 * TILE;
        px(g, bx + 4, by + bh, bw, 6, 'rgba(20,16,34,0.28)');
        px(g, bx, by, bw, bh, '#b85c4b');
        for (let r = 0; r < bh; r += 6) px(g, bx, by + r + 5, bw, 1, 'rgba(24,18,32,0.18)');
        px(g, bx, by, bw, 8, '#5c6e7a');
        px(g, bx, by + 8, bw, 3, '#e8dac0');
        for (const wx of [bx + 12, bx + 42, bx + 72]) {
          px(g, wx, by + 18, 14, 16, '#181216');
          px(g, wx + 2, by + 20, 10, 12, '#8ec9eb');
          px(g, wx + 6, by + 20, 1, 12, '#f5ebd6');
          px(g, wx + 2, by + 25, 10, 1, '#f5ebd6');
          px(g, wx - 1, by + 34, 16, 2, '#d4c5aa');
        }
        for (let k = 0; k < 8; k++) px(g, bx + 4 + k * 11, by + 50, 11, 10, k % 2 === 0 ? '#2f6e52' : '#f7ead2');
        px(g, bx + 4, by + 60, bw - 8, 2, '#181216');
        px(g, bx + 10, by + 66, 36, 22, '#181216');
        px(g, bx + 12, by + 68, 32, 18, '#ffe7a6');
        px(g, bx + 14, by + 70, 8, 6, '#fffdf2');
        px(g, bx + 60, by + 64, 20, 32, '#181216');
        px(g, bx + 62, by + 66, 16, 30, '#593626');
        px(g, bx + 64, by + 68, 12, 12, '#ffd88a');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // 2. Hero 78-02 Post Office (1937 WPA Brick & Limestone + Brass Doors + Crisp Plaque)
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 25 * TILE, by = 1 * TILE, bw = 9 * TILE, bh = 7 * TILE;
        px(g, bx + 6, by + bh, bw, 7, 'rgba(20,16,34,0.32)');
        px(g, bx, by, bw, bh, '#e6d6b5');
        for (let r = 14; r < bh - 18; r += 8) px(g, bx, by + r + 7, bw, 1, 'rgba(84,68,52,0.16)');
        px(g, bx, by + bh - 18, bw, 18, '#b56e52');
        px(g, bx, by, bw, 12, '#645f7f');
        px(g, bx, by + 12, bw, 4, '#fff6de');
        px(g, bx, by + 16, bw, 2, '#998970');
        // Crisp navy-and-gold plaque
        px(g, bx + 20, by + 22, bw - 40, 16, '#1a2d4f');
        g.strokeStyle = '#f5d27a'; g.lineWidth = 1.5;
        g.strokeRect(bx + 20.5, by + 22.5, bw - 41, 15);
        g.font = 'bold 8px "Courier New", monospace';
        g.textAlign = 'center';
        g.fillStyle = '#fff8dc';
        g.fillText('78-02 POST OFFICE', bx + bw / 2, by + 33);
        // Arched multi-pane windows
        for (const wx of [bx + 12, bx + 34, bx + bw - 48, bx + bw - 26]) {
          px(g, wx, by + 48, 14, 24, '#181216');
          px(g, wx + 2, by + 46, 10, 2, '#181216');
          px(g, wx + 2, by + 48, 10, 22, '#ffd98a');
          px(g, wx + 2, by + 48, 4, 8, '#fff6d6');
          px(g, wx + 6, by + 48, 1, 22, '#5e4632');
          px(g, wx + 2, by + 58, 10, 1, '#5e4632');
          px(g, wx - 1, by + 72, 16, 3, '#c4b497');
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
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // 3. East Storefront / Parva edge (Ochre brick + Red striped awning)
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 35 * TILE, by = 2 * TILE, bw = 6 * TILE, bh = 6 * TILE;
        px(g, bx + 4, by + bh, bw, 6, 'rgba(20,16,34,0.28)');
        px(g, bx, by, bw, bh, '#d9955e');
        for (let r = 0; r < bh; r += 6) px(g, bx, by + r + 5, bw, 1, 'rgba(24,18,32,0.16)');
        px(g, bx, by, bw, 8, '#5f7a68');
        px(g, bx, by + 8, bw, 3, '#f2e4c4');
        for (const wx of [bx + 12, bx + 42, bx + 72]) {
          px(g, wx, by + 18, 14, 16, '#181216');
          px(g, wx + 2, by + 20, 10, 12, '#ffe694');
          px(g, wx + 6, by + 20, 1, 12, '#f5ebd6');
          px(g, wx - 1, by + 34, 16, 2, '#d4c5aa');
        }
        for (let k = 0; k < 8; k++) px(g, bx + 4 + k * 11, by + 50, 11, 10, k % 2 === 0 ? '#c7463a' : '#f7ead2');
        px(g, bx + 4, by + 60, bw - 8, 2, '#181216');
        px(g, bx + 12, by + 66, 36, 22, '#181216');
        px(g, bx + 14, by + 68, 32, 18, '#ffd98a');
        px(g, bx + 60, by + 64, 20, 32, '#181216');
        px(g, bx + 62, by + 66, 16, 30, '#4f3326');
        px(g, bx + 64, by + 68, 12, 12, '#ffe8a8');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // === PROPS ===
      // Blue USPS Mailbox (c1_mailbox)
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const mx = 25 * TILE + 2, my = 9 * TILE;
        px(g, mx + 3, my + 12, 12, 4, 'rgba(20,16,34,0.32)');
        px(g, mx, my, 12, 14, '#181216');
        px(g, mx + 1, my + 1, 10, 12, '#2c64b5');
        px(g, mx + 2, my + 2, 8, 2, '#5b96e6');
        px(g, mx + 2, my + 5, 8, 2, '#163a75');
        px(g, mx + 7, my + 9, 3, 2, '#fff4d2');
      }});

      // Dropped Yellow Folder Clue outside P.S. 69Q (c1_folder)
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const fx = 11 * TILE + 2, fy = 9 * TILE + 6;
        const bob = Math.round(Math.sin(elapsed * 4) * 1);
        px(g, fx, fy + 6, 12, 3, 'rgba(20,16,34,0.30)');
        px(g, fx, fy + bob, 12, 8, '#181216');
        px(g, fx + 1, fy + 1 + bob, 10, 6, '#f2c94c');
        px(g, fx + 2, fy + 2 + bob, 5, 1, '#fff8dc');
        px(g, fx + 7, fy + 4 + bob, 3, 1, '#c73e4c');
      }});

      // Wooden Bench outside Post Office
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const wx = 31 * TILE + 4, wy = 9 * TILE + 2;
        px(g, wx + 2, wy + 11, 28, 4, 'rgba(20,16,34,0.28)');
        px(g, wx, wy, 28, 6, '#181216');
        px(g, wx + 1, wy + 1, 26, 4, '#a66b3c');
        px(g, wx + 1, wy + 6, 26, 4, '#7d4d2a');
        px(g, wx + 2, wy + 10, 3, 4, '#2f3242');
        px(g, wx + 23, wy + 10, 3, 4, '#2f3242');
      }});

      // Red Hydrant at corner curb
      ySort.push({ y: 11 * TILE + 10, fn: () => {
        const hx = 24 * TILE + 2, hy = 10 * TILE + 12;
        px(g, hx + 2, hy + 11, 8, 3, 'rgba(20,16,34,0.28)');
        px(g, hx, hy + 1, 8, 11, '#181216');
        px(g, hx + 1, hy + 2, 6, 9, '#cf3c3c');
        px(g, hx + 2, hy + 1, 4, 2, '#f06262');
        px(g, hx - 1, hy + 5, 10, 2, '#cf3c3c');
      }});

      // Layered Pixel Street Trees inside fenced tree pits
      for (const tx of [2, 12, 18, 35]) {
        ySort.push({ y: 10 * TILE + 10, fn: () => {
          const cx = tx * TILE + 8, cy = 10 * TILE + 8;
          g.fillStyle = 'rgba(20,16,34,0.28)';
          g.beginPath(); g.ellipse(cx + 4, cy + 2, 13, 5, 0.12, 0, Math.PI * 2); g.fill();
          // Iron pit fence (inspired by style ref!)
          px(g, cx - 8, cy + 2, 16, 1, '#231f2e');
          for (let fx = cx - 8; fx <= cx + 8; fx += 4) px(g, fx, cy - 1, 1, 5, '#231f2e');
          px(g, cx - 3, cy - 12, 6, 14, '#181216');
          px(g, cx - 2, cy - 11, 4, 12, '#7d4b30');
          px(g, cx - 14, cy - 30, 28, 19, '#181216');
          px(g, cx - 13, cy - 29, 26, 17, '#287a46');
          px(g, cx - 11, cy - 28, 22, 12, '#4db85c');
          px(g, cx - 8, cy - 27, 12, 7, '#9be876');
        }});
      }

      // Cast-iron Streetlamp at 37th Ave & 78th St corner + crisp sign blade
      ySort.push({ y: 11 * TILE + 6, fn: () => {
        const lx = 17 * TILE + 8, ly = 11 * TILE + 4;
        px(g, lx + 2, ly, 8, 3, 'rgba(20,16,34,0.28)');
        g.fillStyle = 'rgba(255, 226, 138, 0.22)';
        g.beginPath(); g.arc(lx, ly - 32, 12, 0, Math.PI * 2); g.fill();
        px(g, lx - 2, ly - 30, 4, 31, '#181216');
        px(g, lx - 1, ly - 29, 2, 29, '#2e5945');
        px(g, lx - 4, ly - 35, 8, 6, '#ffe599');
        px(g, lx - 26, ly - 44, 54, 10, '#196b3f');
        g.strokeStyle = '#fffdf5'; g.lineWidth = 1;
        g.strokeRect(lx - 25.5, ly - 43.5, 53, 9);
        g.font = 'bold 6px "Courier New", monospace';
        g.textAlign = 'center';
        g.fillStyle = '#fffdf5';
        g.fillText('37 AVE / 78 ST', lx + 1, ly - 36.5);
      }});
    },
  };

  // Interior Lobby: 14 x 11 tiles (224 x 176 px)
  const LOBBY = {
    id: 'post_office_lobby',
    name: '78-02 Post Office Lobby',
    sub: '1937 WPA Interior',
    cols: 14,
    rows: 11,
    w: 14 * TILE,
    h: 11 * TILE,
    exitX: 7 * TILE,
    exitY: 10 * TILE + 8,
    solids: [
      { x: 2 * TILE + 8, y: 4 * TILE, w: 9 * TILE, h: TILE + 4, id: 'counter' },
    ],
    hotspots: [
      { id: 'c1_clerk', x: 7 * TILE, y: 5 * TILE + 12, r: 26, label: 'CLERK' },
      { id: 'po_exit',  x: 7 * TILE, y: 10 * TILE + 8, r: 16, label: 'EXIT', exit: true },
    ],
    npcs: [
      { id: 'clerk', name: 'Postal Clerk', x: 7 * TILE, y: 4 * TILE - 2, shirt: '#4d7ec4', hair: '#2a2230', pants: '#233252', skin: '#e8b996' },
    ],
    drawRoom(g) {
      g.save();
      g.beginPath();
      g.rect(0, 0, this.w, this.h);
      g.clip();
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
      px(g, 0, 0, this.w, 3 * TILE, '#cbbba0');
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
      g.textAlign = 'center';
      g.fillStyle = '#1a2d4f';
      g.fillText('37 AVE', this.exitX, this.h - 6);
      g.restore();
      g.strokeStyle = '#fffdf5'; g.lineWidth = 2; g.strokeRect(0, 0, this.w, this.h);
    },
  };

  root.LinaWorldV2 = { TILE, EXTERIOR, LOBBY };
})(window);
