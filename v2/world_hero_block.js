/* Lina Siete Stories v2 — Clean Straight 16x16 SNES Hero Block
 * Zone 1 (exterior): 78-02 Post Office / 37th Ave (78th St -> 79th St)
 * Zone 2 (interior): 78-02 Post Office 1937 WPA Lobby
 */
(function (root) {
  const TILE = 16;

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Exterior Hero Block: 28 tiles wide x 18 tiles tall (448 x 288 px)
  const EXTERIOR = {
    id: 'hero_37th',
    cols: 28,
    rows: 18,
    w: 28 * TILE,
    h: 18 * TILE,
    spawn: { x: 14 * TILE, y: 12 * TILE + 8, dir: 0 },
    // Solid AABB colliders (buildings + large props)
    solids: [
      // Storefront West (37th Ave & 78th St corner shop)
      { x: 4 * TILE, y: 2 * TILE, w: 6 * TILE, h: 6 * TILE, id: 'shop_west' },
      // 78-02 Post Office WPA building
      { x: 11 * TILE, y: 1 * TILE, w: 9 * TILE, h: 7 * TILE, id: 'post_office' },
      // Storefront East (toward Parva / 79th St)
      { x: 21 * TILE, y: 2 * TILE, w: 6 * TILE, h: 6 * TILE, id: 'shop_east' },
      // Blue mailbox base
      { x: 11 * TILE + 2, y: 9 * TILE + 2, w: 12, h: 12, id: 'mailbox_solid' },
      // Wooden bench
      { x: 17 * TILE + 4, y: 9 * TILE + 4, w: 28, h: 10, id: 'bench_solid' },
    ],
    // Interactive triggers & hotspots
    hotspots: [
      { id: 'c1_mailbox', x: 11 * TILE + 8, y: 9 * TILE + 8, r: 22, label: 'MAILBOX' },
      { id: 'po_door',    x: 15 * TILE + 8, y: 8 * TILE + 4, r: 22, label: 'ENTER', interior: 'post_office_lobby' },
      { id: 'c1_folder',  x: 6 * TILE + 8,  y: 9 * TILE + 12, r: 22, label: 'FOLDER' },
      { id: 'c1_parva',   x: 24 * TILE,     y: 9 * TILE + 12, r: 26, label: 'ANDREA' },
    ],
    npcs: [
      { id: 'andrea', name: 'Andrea', x: 24 * TILE, y: 9 * TILE + 8, shirt: '#c95c78', hair: '#2e1d19', pants: '#2d3b59', skin: '#e0aa84' },
    ],
    drawGround(g) {
      // Top sky/courtyard grass strip behind buildings
      px(g, 0, 0, this.w, 12 * TILE, '#5da35a');
      for (let ty = 0; ty < 12; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          if ((tx + ty) % 2 === 0) px(g, tx * TILE, ty * TILE, TILE, TILE, 'rgba(255,245,200,0.06)');
        }
      }

      // 78th St vertical cross-street (west side: cols 0..3)
      for (let ty = 0; ty < this.rows; ty++) {
        for (let tx = 0; tx < 3; tx++) {
          px(g, tx * TILE, ty * TILE, TILE, TILE, '#44495e');
          px(g, tx * TILE + 4, ty * TILE + 6, 1, 1, '#555b73');
          px(g, tx * TILE + 11, ty * TILE + 12, 1, 1, '#363b4f');
        }
      }
      // 78th St yellow double centerline
      px(g, 23, 0, 1, 12 * TILE, '#f2c94c');
      px(g, 25, 0, 1, 12 * TILE, '#f2c94c');

      // Sidewalk concrete slab apron along 37th Ave (rows 8..11) + 78th St curb edge (col 3)
      for (let ty = 8; ty < 12; ty++) {
        for (let tx = 3; tx < this.cols; tx++) {
          const sx = tx * TILE, sy = ty * TILE;
          px(g, sx, sy, TILE, TILE, '#e8dcc3');
          px(g, sx, sy, TILE, 1, '#f7efdc');
          px(g, sx, sy, 1, TILE, '#f7efdc');
          px(g, sx, sy + TILE - 1, TILE, 1, '#c4b497');
          px(g, sx + TILE - 1, sy, 1, TILE, '#c4b497');
          if ((tx * 7 + ty * 3) % 4 === 0) px(g, sx + 5, sy + 9, 1, 1, '#d1c2a7');
        }
      }
      // West 78th St sidewalk strip north of 37th Ave
      for (let ty = 0; ty < 8; ty++) {
        px(g, 3 * TILE, ty * TILE, TILE, TILE, '#e8dcc3');
        px(g, 3 * TILE, ty * TILE, TILE, 1, '#f7efdc');
        px(g, 3 * TILE, ty * TILE + TILE - 1, TILE, 1, '#c4b497');
      }
      // Curb bevels separating sidewalk from asphalt
      px(g, 3 * TILE, 12 * TILE, this.w - 3 * TILE, 3, '#b5a488');
      px(g, 3 * TILE, 0, 3, 12 * TILE, '#b5a488');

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
      // 37th Ave dashed/double yellow centerline
      for (let tx = 4; tx < this.cols; tx++) {
        px(g, tx * TILE, 15 * TILE - 1, TILE, 1, '#f2c94c');
        px(g, tx * TILE, 15 * TILE + 1, TILE, 1, '#f2c94c');
      }

      // Crisp white NYC zebra crosswalk stripes at 37th Ave & 78th St
      for (let i = 0; i < 6; i++) {
        px(g, 4, 12 * TILE + 6 + i * 14, 34, 6, '#f7f4ec');
        px(g, 3 * TILE + 6, 8 * TILE + 8 + i * 10, 12, 4, '#f7f4ec');
      }

      // Tree pits on sidewalk
      for (const tx of [4, 21]) {
        px(g, tx * TILE, 10 * TILE + 2, 16, 12, '#9e8e74');
        px(g, tx * TILE + 2, 10 * TILE + 4, 12, 8, '#544234');
      }
    },
    drawBuildingsAndProps(g, ySort, elapsed) {
      // 1. West Storefront (Brick + Forest Green Striped Awning)
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 4 * TILE, by = 2 * TILE, bw = 6 * TILE, bh = 6 * TILE;
        px(g, bx + 4, by + bh, bw, 6, 'rgba(20,16,34,0.28)');
        px(g, bx, by, bw, bh, '#b85c4b');
        // Brick courses
        for (let r = 0; r < bh; r += 6) px(g, bx, by + r + 5, bw, 1, 'rgba(24,18,32,0.18)');
        // Rooftop parapet
        px(g, bx, by, bw, 8, '#5c6e7a');
        px(g, bx, by + 8, bw, 3, '#e8dac0');
        // Upper windows
        for (const wx of [bx + 12, bx + 42, bx + 72]) {
          px(g, wx, by + 18, 14, 16, '#181216');
          px(g, wx + 2, by + 20, 10, 12, '#8ec9eb');
          px(g, wx + 6, by + 20, 1, 12, '#f5ebd6');
          px(g, wx + 2, by + 25, 10, 1, '#f5ebd6');
          px(g, wx - 1, by + 34, 16, 2, '#d4c5aa');
        }
        // Forest-green striped awning
        for (let k = 0; k < 8; k++) {
          px(g, bx + 4 + k * 11, by + 50, 11, 10, k % 2 === 0 ? '#2f6e52' : '#f7ead2');
        }
        px(g, bx + 4, by + 60, bw - 8, 2, '#181216');
        // Lit shop window + doorway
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
        const bx = 11 * TILE, by = 1 * TILE, bw = 9 * TILE, bh = 7 * TILE;
        // Soft angled ground shadow
        px(g, bx + 6, by + bh, bw, 7, 'rgba(20,16,34,0.32)');
        // Main limestone wall + warm brick wainscot base
        px(g, bx, by, bw, bh, '#e6d6b5');
        for (let r = 14; r < bh - 18; r += 8) px(g, bx, by + r + 7, bw, 1, 'rgba(84,68,52,0.16)');
        px(g, bx, by + bh - 18, bw, 18, '#b56e52');
        // Roof parapet + stone cornice
        px(g, bx, by, bw, 12, '#645f7f');
        px(g, bx, by + 12, bw, 4, '#fff6de');
        px(g, bx, by + 16, bw, 2, '#998970');
        // Crisp navy-and-gold U.S. POST OFFICE facade plaque
        px(g, bx + 20, by + 22, bw - 40, 16, '#1a2d4f');
        g.strokeStyle = '#f5d27a'; g.lineWidth = 1.5;
        g.strokeRect(bx + 20.5, by + 22.5, bw - 41, 15);
        g.font = 'bold 8px "Courier New", monospace';
        g.textAlign = 'center';
        g.fillStyle = '#fff8dc';
        g.fillText('78-02 POST OFFICE', bx + bw / 2, by + 33);
        // Arched multi-pane windows flanking center doors
        for (const wx of [bx + 12, bx + 34, bx + bw - 48, bx + bw - 26]) {
          px(g, wx, by + 48, 14, 24, '#181216');
          px(g, wx + 2, by + 46, 10, 2, '#181216');
          px(g, wx + 2, by + 48, 10, 22, '#ffd98a');
          px(g, wx + 2, by + 48, 4, 8, '#fff6d6');
          px(g, wx + 6, by + 48, 1, 22, '#5e4632');
          px(g, wx + 2, by + 58, 10, 1, '#5e4632');
          px(g, wx - 1, by + 72, 16, 3, '#c4b497');
        }
        // Brass double entrance doors + stone steps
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
        // Welcome doormat trigger cue
        px(g, dx + 4, by + bh + 4, 20, 6, '#c73e4c');
        px(g, dx + 6, by + bh + 5, 16, 4, '#ffe27a');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // 3. East Storefront / Parva edge (Ochre brick + Red striped awning)
      ySort.push({ y: 8 * TILE, fn: () => {
        const bx = 21 * TILE, by = 2 * TILE, bw = 6 * TILE, bh = 6 * TILE;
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
        // Brick-red striped awning
        for (let k = 0; k < 8; k++) {
          px(g, bx + 4 + k * 11, by + 50, 11, 10, k % 2 === 0 ? '#c7463a' : '#f7ead2');
        }
        px(g, bx + 4, by + 60, bw - 8, 2, '#181216');
        px(g, bx + 12, by + 66, 36, 22, '#181216');
        px(g, bx + 14, by + 68, 32, 18, '#ffd98a');
        px(g, bx + 60, by + 64, 20, 32, '#181216');
        px(g, bx + 62, by + 66, 16, 30, '#4f3326');
        px(g, bx + 64, by + 68, 12, 12, '#ffe8a8');
        g.strokeStyle = '#181216'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      }});

      // 4. Street Props (with matching soft angled cast shadows)
      // Blue USPS Mailbox (c1_mailbox clue!)
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const mx = 11 * TILE + 2, my = 9 * TILE;
        px(g, mx + 3, my + 12, 12, 4, 'rgba(20,16,34,0.32)');
        px(g, mx, my, 12, 14, '#181216');
        px(g, mx + 1, my + 1, 10, 12, '#2c64b5');
        px(g, mx + 2, my + 2, 8, 2, '#5b96e6');
        px(g, mx + 2, my + 5, 8, 2, '#163a75');
        px(g, mx + 7, my + 9, 3, 2, '#fff4d2');
      }});

      // Yellow Folder Clue (c1_folder west sidewalk spot!)
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const fx = 6 * TILE + 2, fy = 9 * TILE + 6;
        const bob = Math.round(Math.sin(elapsed * 4) * 1);
        px(g, fx, fy + 6, 10, 3, 'rgba(20,16,34,0.28)');
        px(g, fx, fy + bob, 11, 7, '#181216');
        px(g, fx + 1, fy + 1 + bob, 9, 5, '#f2c94c');
        px(g, fx + 2, fy + 2 + bob, 4, 1, '#fff8dc');
      }});

      // Wooden Bench outside Post Office
      ySort.push({ y: 9 * TILE + 14, fn: () => {
        const wx = 17 * TILE + 4, wy = 9 * TILE + 2;
        px(g, wx + 2, wy + 11, 28, 4, 'rgba(20,16,34,0.28)');
        px(g, wx, wy, 28, 6, '#181216');
        px(g, wx + 1, wy + 1, 26, 4, '#a66b3c');
        px(g, wx + 1, wy + 6, 26, 4, '#7d4d2a');
        px(g, wx + 2, wy + 10, 3, 4, '#2f3242');
        px(g, wx + 23, wy + 10, 3, 4, '#2f3242');
      }});

      // Red Hydrant at corner curb
      ySort.push({ y: 11 * TILE + 10, fn: () => {
        const hx = 10 * TILE + 2, hy = 10 * TILE + 12;
        px(g, hx + 2, hy + 11, 8, 3, 'rgba(20,16,34,0.28)');
        px(g, hx, hy + 1, 8, 11, '#181216');
        px(g, hx + 1, hy + 2, 6, 9, '#cf3c3c');
        px(g, hx + 2, hy + 1, 4, 2, '#f06262');
        px(g, hx - 1, hy + 5, 10, 2, '#cf3c3c');
      }});

      // Layered Pixel Street Trees
      for (const tx of [4, 21]) {
        ySort.push({ y: 10 * TILE + 10, fn: () => {
          const cx = tx * TILE + 8, cy = 10 * TILE + 8;
          g.fillStyle = 'rgba(20,16,34,0.30)';
          g.beginPath(); g.ellipse(cx + 4, cy + 2, 13, 5, 0.12, 0, Math.PI * 2); g.fill();
          // Trunk
          px(g, cx - 3, cy - 12, 6, 14, '#181216');
          px(g, cx - 2, cy - 11, 4, 12, '#7d4b30');
          // Layered canopy
          px(g, cx - 14, cy - 30, 28, 19, '#181216');
          px(g, cx - 13, cy - 29, 26, 17, '#287a46');
          px(g, cx - 11, cy - 28, 22, 12, '#4db85c');
          px(g, cx - 8, cy - 27, 12, 7, '#9be876');
        }});
      }

      // Cast-iron Streetlamp + crisp 37 AVE / 78 ST sign blade
      ySort.push({ y: 11 * TILE + 6, fn: () => {
        const lx = 3 * TILE + 8, ly = 11 * TILE + 4;
        px(g, lx + 2, ly, 8, 3, 'rgba(20,16,34,0.28)');
        g.fillStyle = 'rgba(255, 226, 138, 0.22)';
        g.beginPath(); g.arc(lx, ly - 32, 12, 0, Math.PI * 2); g.fill();
        px(g, lx - 2, ly - 30, 4, 31, '#181216');
        px(g, lx - 1, ly - 29, 2, 29, '#2e5945');
        px(g, lx - 4, ly - 35, 8, 6, '#ffe599');
        // Crisp NYC green corner sign blade
        px(g, lx - 14, ly - 44, 52, 10, '#196b3f');
        g.strokeStyle = '#fffdf5'; g.lineWidth = 1;
        g.strokeRect(lx - 13.5, ly - 43.5, 51, 9);
        g.font = 'bold 6px "Courier New", monospace';
        g.textAlign = 'center';
        g.fillStyle = '#fffdf5';
        g.fillText('37 AVE / 78 ST', lx + 12, ly - 36.5);
      }});
    },
  };

  // Interior Lobby: 14 tiles wide x 11 tiles tall (224 x 176 px) — exact multiple of 16!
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
      // Clerk counter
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
      // Clip tightly so terrazzo tiles never spill outside the border!
      g.save();
      g.beginPath();
      g.rect(0, 0, this.w, this.h);
      g.clip();

      // Warm speckled terrazzo floor with brass divider strips (rows 3..10)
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
      // Oak wall wainscoting sides
      px(g, 0, 3 * TILE, 12, this.h - 3 * TILE, '#6e4934');
      px(g, this.w - 12, 3 * TILE, 12, this.h - 3 * TILE, '#6e4934');

      // Limestone upper wall + oak wainscot band
      px(g, 0, 0, this.w, 3 * TILE, '#cbbba0');
      px(g, 0, 2 * TILE + 6, this.w, 10, '#6b442d');
      px(g, 0, 2 * TILE + 5, this.w, 2, '#d4af5f');

      // 1940 WPA-style Jackson Heights Mural (sunset sky, pre-war apartments, 7 Train!)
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

      // Brass P.O. boxes on upper wall + both side walls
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

      // Diagonal golden window light beams
      g.fillStyle = 'rgba(255, 232, 160, 0.16)';
      g.beginPath(); g.moveTo(46, 48); g.lineTo(86, 48); g.lineTo(116, 152); g.lineTo(66, 152); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(128, 48); g.lineTo(164, 48); g.lineTo(192, 152); g.lineTo(144, 152); g.closePath(); g.fill();

      // Oak & marble clerk counter + brass teller grille
      px(g, 2 * TILE + 8, 4 * TILE + 4, 9 * TILE, 18, '#6e432c');
      px(g, 2 * TILE + 8, 4 * TILE, 9 * TILE, 5, '#f2e8d5');
      px(g, 2 * TILE + 8, 4 * TILE + 4, 9 * TILE, 2, '#d4af5f');
      for (let gx = 3 * TILE + 6; gx <= 10 * TILE + 12; gx += 12) px(g, gx, 3 * TILE + 6, 2, 10, '#d4af5f');
      px(g, 3 * TILE + 6, 3 * TILE + 6, 7 * TILE + 8, 2, '#d4af5f');
      // Brass service bell + stamped envelope
      px(g, 4 * TILE + 8, 4 * TILE - 3, 5, 3, '#ffd86b');
      px(g, 8 * TILE + 4, 4 * TILE - 2, 8, 3, '#fffdf5');
      px(g, 8 * TILE + 6, 4 * TILE - 1, 3, 1, '#c73e4c');

      // 37 AVE exit welcome mat
      px(g, this.exitX - 20, this.h - 14, 40, 12, '#1a2d4f');
      px(g, this.exitX - 17, this.h - 12, 34, 8, '#f5d27a');
      g.font = 'bold 6px "Courier New", monospace';
      g.textAlign = 'center';
      g.fillStyle = '#1a2d4f';
      g.fillText('37 AVE', this.exitX, this.h - 6);

      g.restore();
      g.strokeStyle = '#fffdf5';
      g.lineWidth = 2;
      g.strokeRect(0, 0, this.w, this.h);
    },
  };

  root.LinaWorldV2 = { TILE, EXTERIOR, LOBBY };
})(window);
