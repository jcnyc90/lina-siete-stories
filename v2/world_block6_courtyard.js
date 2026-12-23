/* Lina Siete Stories v2 — Block 6: Historic Garden Courtyard (81-10 37th Ave)
 * Standalone 16x16 px SNES tile-grid module.
 * Features arched brick entrance gate, landscaped inner lawn, brick stoops,
 * flower beds, cornice brackets, dappled shadows, and iron lamps.
 * Exported interface: window.LS_BLOCKS.block6_courtyard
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

  function drawCornice(g, x, y, w) {
    px(g, x - 2, y, w + 4, 4, '#e6d7bd');
    px(g, x - 2, y, w + 4, 1, '#f7ecd9');
    px(g, x - 1, y + 4, w + 2, 2, '#9e8d71');
    for (let bx = x + 3; bx < x + w - 3; bx += 10) {
      px(g, bx, y + 5, 4, 5, '#cfc0a5');
      px(g, bx + 1, y + 6, 2, 2, '#f2e6cf');
    }
  }

  function drawHistoricWindow(g, wx, wy, w, h, opts) {
    const o = opts || {};
    px(g, wx - 1, wy - 2, w + 2, 2, '#e3d5bc');
    px(g, wx, wy, w, h, '#1c1622');
    px(g, wx + 1, wy + 1, w - 2, h - 2, o.lit ? '#ffe299' : '#6c9ab8');
    px(g, wx + 1, wy + 1, Math.floor((w - 2) * 0.45), Math.floor((h - 2) * 0.4), o.lit ? '#fff6d6' : '#a8d5eb');
    if (o.curtains) {
      px(g, wx + 1, wy + 1, 2, h - 2, '#ded0b6');
      px(g, wx + w - 3, wy + 1, 2, h - 2, '#ded0b6');
    }
    px(g, wx + Math.floor(w / 2), wy + 1, 1, h - 2, '#efe5d0');
    px(g, wx + 1, wy + Math.floor(h / 2), w - 2, 1, '#efe5d0');
    px(g, wx - 1, wy + h, w + 2, 2, '#cfc0a5');
    if (o.flowers) {
      px(g, wx, wy + h + 1, w, 3, '#6e472d');
      px(g, wx + 1, wy + h - 1, w - 2, 2, '#3a8c4a');
      px(g, wx + 2, wy + h - 2, 2, 2, '#e85d75');
      px(g, wx + w - 4, wy + h - 2, 2, 2, '#f5c742');
    }
  }

  function drawDappledShadow(g, cx, cy, rx, ry) {
    const spots = [
      [-10, -2, 5, 3], [-4, -4, 7, 3], [3, -3, 6, 3], [9, -1, 5, 2],
      [-12, 1, 6, 2], [-5, 1, 8, 3], [4, 1, 7, 3], [11, 2, 4, 2],
      [-8, 4, 6, 2], [0, 4, 7, 2], [7, 4, 5, 2]
    ];
    g.fillStyle = 'rgba(20, 30, 22, 0.17)';
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      g.fillRect(Math.round(cx + s[0] * (rx / 14)), Math.round(cy + s[1] * (ry / 5)), s[2], s[3]);
    }
  }

  function drawFlowerBed(g, x, y, w, h) {
    px(g, x, y, w, h, '#4f3828');
    px(g, x + 1, y + 1, w - 2, h - 2, '#3a7d44');
    const palette = ['#e85d75', '#f5c742', '#a78bfa', '#f4a261', '#fff5dc'];
    for (let fy = y + 2; fy < y + h - 2; fy += 5) {
      for (let fx = x + 3; fx < x + w - 3; fx += 6) {
        const col = palette[Math.abs(fx * 3 + fy * 7) % palette.length];
        px(g, fx, fy, 2, 2, col);
        px(g, fx + 3, fy + 2, 2, 2, '#5ca85d');
      }
    }
  }

  function drawIronLamp(g, x, y, elapsed) {
    px(g, x - 3, y - 2, 6, 4, '#181d26');
    px(g, x - 1, y - 28, 2, 28, '#202630');
    px(g, x - 3, y - 34, 6, 6, '#ffe599');
    px(g, x - 2, y - 36, 4, 2, '#181d26');
    const alpha = 0.10 + 0.02 * Math.sin((elapsed || 0) * 2.2 + x);
    g.fillStyle = 'rgba(255, 224, 130, ' + alpha.toFixed(3) + ')';
    g.beginPath();
    g.arc(x, y - 31, 20, 0, Math.PI * 2);
    g.fill();
  }

  function drawBrickStoop(g, x, y) {
    // Three stepped brick stoop treads + black wrought-iron handrails
    px(g, x, y, 28, 18, '#8f4436');
    px(g, x + 2, y + 2, 24, 4, '#b55b48');
    px(g, x + 2, y + 7, 24, 4, '#c26955');
    px(g, x + 2, y + 12, 24, 4, '#cf7762');
    // Handrails
    px(g, x + 1, y, 2, 18, '#1f2430');
    px(g, x + 25, y, 2, 18, '#1f2430');
    // Recessed paneled door above stoop
    px(g, x + 5, y - 22, 18, 22, '#3d2419');
    px(g, x + 7, y - 20, 14, 18, '#5c3826');
    px(g, x + 9, y - 18, 10, 7, '#ffe299');
    px(g, x + 18, y - 9, 2, 2, '#e8b93a');
  }

  function drawCourtyardTree(g, cx, baseY, elapsed) {
    const sway = Math.round(Math.sin((elapsed || 0) * 1.1 + cx * 0.06));
    px(g, cx - 3, baseY - 24, 6, 26, '#5a3d2b');
    px(g, cx - 1, baseY - 22, 2, 23, '#75513a');
    const ly = baseY - 36;
    px(g, cx - 16 + sway, ly + 8, 32, 14, '#214f34');
    px(g, cx - 13 + sway, ly + 2, 26, 16, '#327345');
    px(g, cx - 10 + sway, ly - 4, 20, 12, '#4a944e');
    px(g, cx - 6 + sway, ly - 7, 12, 7, '#6ab55b');
  }

  const HISTORIC_BRICK = ['#9c4a3c', '#ab5646', '#8f4134', '#b86250', '#964638'];
  const TRIM_BRICK = ['#b56c4c', '#c27958', '#a35f42'];

  const COLS = 28;
  const ROWS = 20;

  const BLOCK6_COURTYARD = {
    id: 'block6_courtyard',
    name: 'Historic Garden Courtyard',
    address: '81-10 37th Ave',
    tileSize: TILE,
    cols: COLS,
    rows: ROWS,
    w: COLS * TILE,
    h: ROWS * TILE,
    spawn: { x: 14 * TILE, y: 15 * TILE + 6, dir: 2 },
    npcs: [],
    exitTo: { blockId: 'hero_37th', x: 916, y: 170, dir: 3 },

    solids: [
      // North, West, and East historic brick apartment wings
      { x: 2 * TILE, y: 1 * TILE, w: 24 * TILE, h: 4 * TILE + 8, id: 'ctyd_north_wing' },
      { x: 2 * TILE, y: 5 * TILE, w: 4 * TILE, h: 9 * TILE, id: 'ctyd_west_wing' },
      { x: 22 * TILE, y: 5 * TILE, w: 4 * TILE, h: 9 * TILE, id: 'ctyd_east_wing' },
      // South wrought-iron perimeter fence & gate piers (center arch stays walkable!)
      { x: 2 * TILE, y: 13 * TILE + 12, w: 10 * TILE, h: 12, id: 'ctyd_gate_w' },
      { x: 16 * TILE, y: 13 * TILE + 12, w: 10 * TILE, h: 12, id: 'ctyd_gate_e' },
      // Central stone birdbath / garden planter
      { x: 13 * TILE + 2, y: 8 * TILE + 10, w: 28, h: 20, id: 'ctyd_center_planter' },
      // Brick stoops
      { x: 7 * TILE + 6, y: 5 * TILE + 6, w: 28, h: 16, id: 'ctyd_stoop_nw' },
      { x: 18 * TILE + 14, y: 5 * TILE + 6, w: 28, h: 16, id: 'ctyd_stoop_ne' },
      // Flanking courtyard flower beds
      { x: 6 * TILE + 8, y: 9 * TILE + 8, w: 3 * TILE, h: 2 * TILE, id: 'ctyd_bed_w' },
      { x: 18 * TILE + 8, y: 9 * TILE + 8, w: 3 * TILE, h: 2 * TILE, id: 'ctyd_bed_e' }
    ],

    hotspots: [
      { id: 'ctyd_arch_gate', x: 14 * TILE, y: 14 * TILE + 4, r: 26, label: '81-10 GATE' },
      { id: 'ctyd_center_fountain', x: 14 * TILE, y: 9 * TILE + 8, r: 26, label: 'GARDEN PLANTER' },
      { id: 'ctyd_stoop_west', x: 8 * TILE + 4, y: 6 * TILE + 12, r: 22, label: 'WEST STOOP' },
      { id: 'ctyd_stoop_east', x: 19 * TILE + 12, y: 6 * TILE + 12, r: 22, label: 'EAST STOOP' }
    ],

    draw(g, elapsed) {
      const t = elapsed || 0;

      // Exterior sidewalk & 37th Ave roadway frame
      for (let ty = 0; ty < this.rows; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          if (ty >= 17 || tx < 1) {
            px(g, tx * TILE, ty * TILE, TILE, TILE, '#44495e');
            px(g, tx * TILE + 4, ty * TILE + 6, 1, 1, '#555b73');
          } else {
            px(g, tx * TILE, ty * TILE, TILE, TILE, (tx + ty) % 5 === 0 ? '#e3d6bc' : '#e8dcc3');
            px(g, tx * TILE, ty * TILE, TILE, 1, '#f7efdc');
            px(g, tx * TILE, ty * TILE, 1, TILE, '#f7efdc');
            px(g, tx * TILE, ty * TILE + TILE - 1, TILE, 1, '#c4b497');
          }
        }
      }

      // Curb bevels & double yellow centerline
      px(g, TILE, 17 * TILE, 27 * TILE, 3, '#b5a488');
      for (let tx = 1; tx < this.cols; tx++) {
        px(g, tx * TILE, 18 * TILE + 12, TILE, 1, '#f2c94c');
        px(g, tx * TILE, 18 * TILE + 14, TILE, 1, '#f2c94c');
      }

      // Tactile yellow ADA curb ramp at 81st St corner
      px(g, TILE + 2, 16 * TILE + 10, 12, 5, '#e8b93a');
      px(g, TILE + 10, 15 * TILE + 4, 5, 12, '#e8b93a');

      // Zebra crosswalk apron
      for (let i = 0; i < 4; i++) {
        px(g, 3, 13 * TILE + i * 11, 11, 5, '#f7f4ec');
      }

      // Storm drain grate
      px(g, 6 * TILE, 17 * TILE + 4, 14, 7, '#262936');
      for (let s = 2; s < 12; s += 3) px(g, 6 * TILE + s, 17 * TILE + 5, 1, 5, '#5b6075');

      // Landscaped inner garden lawn
      for (let ty = 5; ty < 14; ty++) {
        for (let tx = 6; tx < 22; tx++) {
          const even = (tx + ty) % 2 === 0;
          px(g, tx * TILE, ty * TILE, TILE, TILE, even ? '#599b52' : '#50904a');
          if ((tx * 9 + ty * 5) % 4 === 0) px(g, tx * TILE + 6, ty * TILE + 8, 2, 1, '#71b565');
        }
      }

      // Herringbone brick garden walkway from arched gate through center to stoops
      const drawBrickPath = (x, y, w, h) => {
        px(g, x, y, w, h, '#8c4c3a');
        for (let r = 0; r * 4 < h; r++) {
          for (let c = 0; c * 6 < w; c++) {
            const off = (r % 2) * 3;
            px(g, x + c * 6 + off % 3, y + r * 4 + 1, 4, 3, (r + c) % 2 === 0 ? '#b86850' : '#cc7d62');
          }
        }
      };
      drawBrickPath(13 * TILE, 6 * TILE, 2 * TILE, 9 * TILE);
      drawBrickPath(8 * TILE, 6 * TILE + 12, 12 * TILE, 18);

      // Central circular brick patio + stone garden planter / birdbath
      g.fillStyle = '#b86850';
      g.beginPath();
      g.arc(14 * TILE, 9 * TILE + 16, 28, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ded0b6';
      g.beginPath();
      g.arc(14 * TILE, 9 * TILE + 16, 15, 0, Math.PI * 2);
      g.fill();
      px(g, 14 * TILE - 8, 9 * TILE + 10, 16, 12, '#cfc0a5');
      px(g, 14 * TILE - 6, 9 * TILE + 12, 12, 8, '#3a8c4a');
      px(g, 14 * TILE - 4, 9 * TILE + 11, 3, 2, '#e85d75');
      px(g, 14 * TILE + 1, 9 * TILE + 11, 3, 2, '#f5c742');
      px(g, 14 * TILE - 1, 9 * TILE + 15, 3, 2, '#a78bfa');

      // Lush tiered flower beds
      drawFlowerBed(g, 6 * TILE + 8, 9 * TILE + 8, 3 * TILE, 2 * TILE);
      drawFlowerBed(g, 18 * TILE + 8, 9 * TILE + 8, 3 * TILE, 2 * TILE);
      drawFlowerBed(g, 6 * TILE + 4, 5 * TILE + 8, 22, 12);
      drawFlowerBed(g, 20 * TILE + 14, 5 * TILE + 8, 22, 12);

      // Dappled tree shadows on courtyard lawn
      drawDappledShadow(g, 7 * TILE + 12, 8 * TILE + 12, 20, 8);
      drawDappledShadow(g, 20 * TILE + 8, 8 * TILE + 12, 20, 8);

      // 2 animated pigeons near the front gate walkway
      const pigeons = [
        { x: 14 * TILE - 18, y: 15 * TILE + 4, phase: 0.7 },
        { x: 14 * TILE + 14, y: 15 * TILE + 8, phase: 3.1 }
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

      // === NORTH, WEST & EAST HISTORIC BRICK APARTMENT WINGS ===
      fillBrickWall(g, 2 * TILE, 1 * TILE, 24 * TILE, 4 * TILE + 8, HISTORIC_BRICK, '#6b3328');
      drawCornice(g, 2 * TILE, 1 * TILE - 4, 24 * TILE);
      // North wing windows
      for (let i = 0; i < 6; i++) {
        const wx = 3 * TILE + 6 + i * 62;
        drawHistoricWindow(g, wx, 1 * TILE + 14, 18, 24, {
          lit: i % 2 === 0,
          curtains: i % 3 !== 0,
          flowers: i % 2 === 1
        });
      }

      // West wing + roofline cornice cap & stone base sill
      fillBrickWall(g, 2 * TILE, 5 * TILE, 4 * TILE, 9 * TILE, TRIM_BRICK, '#7a442d');
      drawCornice(g, 2 * TILE, 5 * TILE - 4, 4 * TILE);
      px(g, 2 * TILE - 1, 14 * TILE - 2, 4 * TILE + 2, 4, '#d8c7a9');
      px(g, 2 * TILE - 1, 14 * TILE + 2, 4 * TILE + 2, 2, '#9e8d71');
      drawHistoricWindow(g, 3 * TILE, 6 * TILE + 8, 18, 24, { curtains: true, flowers: true });
      drawHistoricWindow(g, 3 * TILE, 10 * TILE + 4, 18, 24, { lit: true });

      // East wing + roofline cornice cap & stone base sill
      fillBrickWall(g, 22 * TILE, 5 * TILE, 4 * TILE, 9 * TILE, TRIM_BRICK, '#7a442d');
      drawCornice(g, 22 * TILE, 5 * TILE - 4, 4 * TILE);
      px(g, 22 * TILE - 1, 14 * TILE - 2, 4 * TILE + 2, 4, '#d8c7a9');
      px(g, 22 * TILE - 1, 14 * TILE + 2, 4 * TILE + 2, 2, '#9e8d71');
      drawHistoricWindow(g, 23 * TILE, 6 * TILE + 8, 18, 24, { lit: true, flowers: true });
      drawHistoricWindow(g, 23 * TILE, 10 * TILE + 4, 18, 24, { curtains: true });

      // Brick stoops flanking the north courtyard wall
      drawBrickStoop(g, 7 * TILE + 6, 5 * TILE + 6);
      drawBrickStoop(g, 18 * TILE + 14, 5 * TILE + 6);

      // South wrought-iron perimeter fence flanking the arched entrance
      const drawFrontFence = (x, w) => {
        px(g, x, 13 * TILE + 12, w, 12, '#242936');
        px(g, x, 13 * TILE + 14, w, 2, '#1b1f29');
        for (let fx = x; fx < x + w; fx += 5) {
          px(g, fx, 13 * TILE + 10, 2, 14, '#2d3344');
          px(g, fx, 13 * TILE + 9, 2, 1, '#5d6782');
        }
        // Low brick curb base
        px(g, x, 14 * TILE + 6, w, 6, '#9c4a3c');
      };
      drawFrontFence(6 * TILE, 6 * TILE);
      drawFrontFence(16 * TILE, 6 * TILE);

      // === ICONIC ARCHED BRICK ENTRANCE GATE (81-10 37th Ave) ===
      const gx = 12 * TILE;
      const gy = 13 * TILE + 2;
      // Brick gate piers
      fillBrickWall(g, gx - 10, gy - 18, 12, 34, HISTORIC_BRICK, '#6b3328');
      fillBrickWall(g, gx + 4 * TILE - 2, gy - 18, 12, 34, HISTORIC_BRICK, '#6b3328');
      // Pier limestone caps
      px(g, gx - 12, gy - 20, 16, 4, '#e6d7bd');
      px(g, gx + 4 * TILE - 4, gy - 20, 16, 4, '#e6d7bd');
      // Curved brick voussoir arch spanning the 4-tile opening
      px(g, gx, gy - 24, 4 * TILE, 8, '#a84e3d');
      px(g, gx + 6, gy - 28, 4 * TILE - 12, 6, '#b85b48');
      px(g, gx + 14, gy - 31, 4 * TILE - 28, 4, '#964638');
      // Limestone keystone plaque with "81-10"
      px(g, gx + 2 * TILE - 14, gy - 30, 28, 11, '#efe5d0');
      px(g, gx + 2 * TILE - 13, gy - 29, 26, 9, '#d8c7a9');
      g.fillStyle = '#33241c';
      g.font = 'bold 5px monospace';
      g.textAlign = 'center';
      g.fillText('81-10', gx + 2 * TILE, gy - 22);
      // Swung-open crisp barred wrought-iron gate leaves matching perimeter fence
      const drawGateLeaf = (lx, ly) => {
        // Horizontal rails
        px(g, lx, ly + 2, 12, 2, '#1b1f29');
        px(g, lx, ly + 13, 12, 2, '#1b1f29');
        px(g, lx, ly + 25, 12, 2, '#1b1f29');
        // Vertical pickets with pointed finials
        for (let bx = 0; bx <= 10; bx += 3) {
          px(g, lx + bx, ly, 2, 28, '#2d3344');
          px(g, lx + bx, ly - 2, 2, 2, '#5d6782');
        }
      };
      drawGateLeaf(gx + 2, gy - 13);
      drawGateLeaf(gx + 4 * TILE - 14, gy - 13);
      g.textAlign = 'left';

      // Vintage cast-iron courtyard lamps
      drawIronLamp(g, gx - 4, gy + 12, t);
      drawIronLamp(g, gx + 4 * TILE + 4, gy + 12, t);
      drawIronLamp(g, 12 * TILE + 4, 8 * TILE + 4, t);
      drawIronLamp(g, 16 * TILE - 4, 8 * TILE + 4, t);

      // Courtyard trees
      drawCourtyardTree(g, 7 * TILE + 8, 8 * TILE + 8, t);
      drawCourtyardTree(g, 20 * TILE + 4, 8 * TILE + 8, t);
    }
  };

  root.LS_BLOCKS = root.LS_BLOCKS || {};
  root.LS_BLOCKS.block6_courtyard = BLOCK6_COURTYARD;
})(typeof window !== 'undefined' ? window : globalThis);
