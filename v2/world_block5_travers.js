/* Lina Siete Stories v2 — Block 5: Travers Park (34th Ave & 78th St)
 * Standalone 16x16 px SNES tile-grid module.
 * Features wrought-iron perimeter gates, diagonal walkways, benches, canopy trees,
 * dappled shadows, pigeon zone, and drinking fountain.
 * Exported interface: window.LS_BLOCKS.block5_travers
 */
(function (root) {
  'use strict';

  const TILE = 16;

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function fillBrickPier(g, x, y, w, h) {
    px(g, x, y, w, h, '#6e3428');
    const tones = ['#a84e3d', '#b55b48', '#994436'];
    for (let r = 0; r * 4 < h; r++) {
      for (let c = 0; c * 6 < w; c++) {
        px(g, x + c * 6 + 1, y + r * 4 + 1, Math.min(5, w - c * 6 - 1), 3, tones[(r + c) % tones.length]);
      }
    }
    px(g, x - 1, y - 2, w + 2, 3, '#ded0b6');
    px(g, x, y - 3, w, 1, '#f4e7cf');
  }

  function drawDappledShadow(g, cx, cy, rx, ry) {
    const spots = [
      [-10, -2, 5, 3], [-4, -4, 7, 3], [3, -3, 6, 3], [9, -1, 5, 2],
      [-12, 1, 6, 2], [-5, 1, 8, 3], [4, 1, 7, 3], [11, 2, 4, 2],
      [-8, 4, 6, 2], [0, 4, 7, 2], [7, 4, 5, 2]
    ];
    g.fillStyle = 'rgba(20, 34, 24, 0.18)';
    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      g.fillRect(Math.round(cx + s[0] * (rx / 14)), Math.round(cy + s[1] * (ry / 5)), s[2], s[3]);
    }
  }

  function drawIronFenceSegment(g, x, y, len, horizontal) {
    if (horizontal) {
      px(g, x, y + 3, len, 2, '#1a3d2f');
      px(g, x, y + 10, len, 2, '#1a3d2f');
      for (let fx = x; fx < x + len; fx += 5) {
        px(g, fx, y + 1, 2, 12, '#22523e');
        px(g, fx, y - 1, 2, 2, '#417d61');
      }
    } else {
      px(g, x + 2, y, 2, len, '#1a3d2f');
      px(g, x + 8, y, 2, len, '#1a3d2f');
      for (let fy = y; fy < y + len; fy += 5) {
        px(g, x + 1, fy, 10, 2, '#22523e');
      }
    }
  }

  function drawGateArch(g, cx, y, span) {
    const x0 = cx - span / 2;
    fillBrickPier(g, x0 - 10, y - 10, 10, 24);
    fillBrickPier(g, x0 + span, y - 10, 10, 24);
    // Wrought-iron overhead arch bars + high-contrast gold-rimmed nameplate
    px(g, x0, y - 8, span, 2, '#1a3d2f');
    px(g, x0 + 4, y - 12, span - 8, 2, '#22523e');
    px(g, x0 + 10, y - 15, span - 20, 2, '#417d61');
    px(g, cx - 28, y - 13, 56, 10, '#f2e4b8');
    px(g, cx - 27, y - 12, 54, 8, '#173628');
    g.fillStyle = '#fff5cf';
    g.font = 'bold 6px monospace';
    g.textAlign = 'center';
    g.fillText('TRAVERS PARK', cx, y - 6);
    g.textAlign = 'left';
  }

  function drawParkBench(g, x, y) {
    px(g, x, y + 10, 32, 3, 'rgba(20, 24, 18, 0.22)');
    // Backrest & seat slats
    px(g, x, y, 32, 3, '#6e4528');
    px(g, x, y + 4, 32, 4, '#915c36');
    px(g, x + 1, y + 5, 30, 1, '#ad7246');
    // Cast-iron legs & scrolled armrests
    px(g, x + 2, y - 1, 2, 13, '#1f2b26');
    px(g, x + 28, y - 1, 2, 13, '#1f2b26');
    px(g, x + 15, y + 6, 2, 6, '#1f2b26');
  }

  function drawCanopyTree(g, cx, baseY, scale, elapsed) {
    const s = scale || 1;
    const sway = Math.round(Math.sin((elapsed || 0) * 1.2 + cx * 0.04));
    // Root flare & trunk
    px(g, cx - 5 * s, baseY - 2, 10 * s, 5, '#4c3222');
    px(g, cx - 4 * s, baseY - 28 * s, 8 * s, 28 * s, '#5a3d2b');
    px(g, cx - 1 * s, baseY - 26 * s, 3 * s, 25 * s, '#75513a');
    px(g, cx + 2 * s, baseY - 24 * s, 2 * s, 23 * s, '#3d281b');
    // Layered Stardew-tier foliage puffs
    const ly = baseY - 40 * s;
    px(g, cx - 22 * s + sway, ly + 8 * s, 44 * s, 18 * s, '#1f4d32');
    px(g, cx - 18 * s + sway, ly + 1 * s, 36 * s, 20 * s, '#2e6e41');
    px(g, cx - 14 * s + sway, ly - 6 * s, 28 * s, 16 * s, '#458f4b');
    px(g, cx - 10 * s + sway, ly - 10 * s, 20 * s, 10 * s, '#63ad54');
    px(g, cx - 7 * s + sway, ly - 7 * s, 8 * s, 5 * s, '#8cd169');
    px(g, cx + 5 * s + sway, ly - 1 * s, 7 * s, 5 * s, '#7cc25d');
  }

  function drawDrinkingFountain(g, cx, cy, elapsed) {
    px(g, cx - 7, cy + 5, 14, 5, 'rgba(20,24,18,0.22)');
    // Pedestal
    px(g, cx - 3, cy - 8, 6, 15, '#2b5e46');
    px(g, cx - 2, cy - 7, 2, 13, '#468a6a');
    // Bowl
    px(g, cx - 6, cy - 11, 12, 4, '#244f3b');
    px(g, cx - 5, cy - 12, 10, 2, '#9fd5e8');
    // Chrome bubbler nozzle + sparkle droplet
    px(g, cx + 2, cy - 14, 2, 3, '#c8d1de');
    if (Math.sin((elapsed || 0) * 6) > 0.35) {
      px(g, cx + 1, cy - 16, 1, 2, '#e3f6fc');
    }
  }

  function drawParkLamp(g, x, y, elapsed) {
    px(g, x - 2, y - 34, 4, 34, '#202630');
    px(g, x - 4, y - 2, 8, 4, '#181d26');
    px(g, x - 4, y - 40, 8, 6, '#ffe599');
    px(g, x - 2, y - 42, 4, 2, '#181d26');
    const alpha = 0.08 + 0.02 * Math.sin((elapsed || 0) * 2.5 + x);
    g.fillStyle = 'rgba(255, 224, 130, ' + alpha.toFixed(3) + ')';
    g.beginPath();
    g.arc(x, y - 37, 18, 0, Math.PI * 2);
    g.fill();
  }

  const COLS = 32;
  const ROWS = 20;

  const BLOCK5_TRAVERS = {
    id: 'block5_travers',
    name: 'Travers Park',
    address: '34th Ave & 78th St',
    tileSize: TILE,
    cols: COLS,
    rows: ROWS,
    w: COLS * TILE,
    h: ROWS * TILE,
    spawn: { x: 16 * TILE, y: 15 * TILE, dir: 2 },
    npcs: [],
    exitTo: { blockId: 'hero_37th', x: 248, y: 56, dir: 0 },

    solids: [
      // Perimeter wrought-iron fence segments (leaving south/west/east gates open)
      { x: 2 * TILE, y: 2 * TILE, w: 28 * TILE, h: 12, id: 'park_fence_n' },
      { x: 2 * TILE, y: 15 * TILE + 2, w: 11 * TILE, h: 12, id: 'park_fence_sw' },
      { x: 19 * TILE, y: 15 * TILE + 2, w: 11 * TILE, h: 12, id: 'park_fence_se' },
      { x: 2 * TILE, y: 2 * TILE, w: 12, h: 5 * TILE, id: 'park_fence_wn' },
      { x: 2 * TILE, y: 11 * TILE, w: 12, h: 5 * TILE, id: 'park_fence_ws' },
      { x: 30 * TILE - 12, y: 2 * TILE, w: 12, h: 5 * TILE, id: 'park_fence_en' },
      { x: 30 * TILE - 12, y: 11 * TILE, w: 12, h: 5 * TILE, id: 'park_fence_es' },
      // Drinking fountain
      { x: 17 * TILE + 1, y: 8 * TILE + 2, w: 14, h: 12, id: 'park_fountain' },
      // Wooden benches
      { x: 10 * TILE + 4, y: 6 * TILE + 6, w: 32, h: 12, id: 'park_bench_nw' },
      { x: 20 * TILE + 4, y: 6 * TILE + 6, w: 32, h: 12, id: 'park_bench_ne' },
      { x: 10 * TILE + 4, y: 12 * TILE + 4, w: 32, h: 12, id: 'park_bench_sw' },
      { x: 20 * TILE + 4, y: 12 * TILE + 4, w: 32, h: 12, id: 'park_bench_se' },
      // Large tree trunks
      { x: 5 * TILE + 4, y: 4 * TILE + 8, w: 10, h: 10, id: 'park_tree_nw' },
      { x: 26 * TILE + 2, y: 4 * TILE + 8, w: 10, h: 10, id: 'park_tree_ne' },
      { x: 5 * TILE + 4, y: 13 * TILE + 4, w: 10, h: 10, id: 'park_tree_sw' },
      { x: 26 * TILE + 2, y: 13 * TILE + 4, w: 10, h: 10, id: 'park_tree_se' }
    ],

    hotspots: [
      { id: 'travers_south_gate', x: 16 * TILE, y: 15 * TILE + 8, r: 26, label: 'TRAVERS PARK' },
      { id: 'travers_fountain', x: 17 * TILE + 8, y: 9 * TILE, r: 24, label: 'DRINKING FOUNTAIN' },
      { id: 'travers_pigeon_zone', x: 8 * TILE + 8, y: 9 * TILE + 8, r: 30, label: 'PIGEON ZONE' },
      { id: 'travers_info_sign', x: 11 * TILE + 10, y: 14 * TILE + 8, r: 22, label: 'PARK BOARD' }
    ],

    draw(g, elapsed) {
      const t = elapsed || 0;

      // Surrounding streets (north/south/west/east)
      for (let ty = 0; ty < this.rows; ty++) {
        for (let tx = 0; tx < this.cols; tx++) {
          if (tx >= 2 && tx < 30 && ty >= 2 && ty < 16) continue;
          const isRoad = ty >= 17 || tx < 1 || tx >= 31;
          if (isRoad) {
            px(g, tx * TILE, ty * TILE, TILE, TILE, '#44495e');
            px(g, tx * TILE + 4, ty * TILE + 6, 1, 1, '#555b73');
          } else {
            // Sidewalk concrete slab
            px(g, tx * TILE, ty * TILE, TILE, TILE, (tx + ty) % 5 === 0 ? '#e3d6bc' : '#e8dcc3');
            px(g, tx * TILE, ty * TILE, TILE, 1, '#f7efdc');
            px(g, tx * TILE, ty * TILE, 1, TILE, '#f7efdc');
            px(g, tx * TILE, ty * TILE + TILE - 1, TILE, 1, '#c4b497');
          }
        }
      }

      // Curb bevels & double yellow street centerline
      px(g, TILE, 17 * TILE, 30 * TILE, 3, '#b5a488');
      for (let tx = 1; tx < 31; tx++) {
        px(g, tx * TILE, 18 * TILE + 12, TILE, 1, '#f2c94c');
        px(g, tx * TILE, 18 * TILE + 14, TILE, 1, '#f2c94c');
      }

      // Tactile yellow ADA curb ramps at south-west & south-east corners
      px(g, TILE + 2, 16 * TILE + 10, 12, 5, '#e8b93a');
      px(g, 30 * TILE + 2, 16 * TILE + 10, 12, 5, '#e8b93a');
      px(g, TILE + 10, 15 * TILE + 4, 5, 12, '#e8b93a');
      px(g, 30 * TILE + 1, 15 * TILE + 4, 5, 12, '#e8b93a');

      // Zebra crosswalks flanking the block
      for (let i = 0; i < 4; i++) {
        px(g, 3, 13 * TILE + i * 11, 12, 5, '#f7f4ec');
        px(g, 31 * TILE + 2, 13 * TILE + i * 11, 12, 5, '#f7f4ec');
      }

      // Storm drains
      for (const gx of [4 * TILE, 27 * TILE]) {
        px(g, gx, 17 * TILE + 4, 14, 7, '#262936');
        for (let s = 2; s < 12; s += 3) px(g, gx + s, 17 * TILE + 5, 1, 5, '#5b6075');
      }

      // Lush park lawn base (cols 2..29, rows 2..15)
      for (let ty = 2; ty < 16; ty++) {
        for (let tx = 2; tx < 30; tx++) {
          const alt = (tx + ty) % 2 === 0;
          px(g, tx * TILE, ty * TILE, TILE, TILE, alt ? '#5b9c54' : '#53914d');
          if ((tx * 11 + ty * 7) % 5 === 0) {
            px(g, tx * TILE + 4, ty * TILE + 5, 2, 1, '#71b565');
            px(g, tx * TILE + 11, ty * TILE + 10, 1, 2, '#447d3f');
          }
        }
      }

      // Paved diagonal walkways crossing at central plaza
      const drawPathTile = (x, y) => {
        px(g, x, y, 16, 16, '#dfd3bc');
        px(g, x, y, 16, 1, '#f2e8d5');
        px(g, x, y + 15, 16, 1, '#bfb096');
        px(g, x + 7, y + 7, 2, 1, '#cfc0a5');
      };
      // Straight N-S and E-W spines through center
      for (let ty = 2; ty < 16; ty++) {
        drawPathTile(15 * TILE, ty * TILE);
        drawPathTile(16 * TILE, ty * TILE);
      }
      for (let tx = 2; tx < 30; tx++) {
        drawPathTile(tx * TILE, 8 * TILE);
        drawPathTile(tx * TILE, 9 * TILE);
      }
      // Diagonal flagstone connectors (4 quadrants)
      for (let i = 0; i < 12; i++) {
        const dx = 15 * TILE - i * 14;
        const dyN = 8 * TILE - i * 9;
        const dyS = 9 * TILE + i * 9;
        if (dx > 2 * TILE && dyN > 2 * TILE) drawPathTile(dx, dyN);
        if (dx > 2 * TILE && dyS < 15 * TILE) drawPathTile(dx, dyS);
        const ex = 16 * TILE + i * 14;
        if (ex < 29 * TILE && dyN > 2 * TILE) drawPathTile(ex, dyN);
        if (ex < 29 * TILE && dyS < 15 * TILE) drawPathTile(ex, dyS);
      }

      // Central circular plaza with stone compass medallion
      g.fillStyle = '#dfd3bc';
      g.beginPath();
      g.arc(16 * TILE, 9 * TILE, 42, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#cfc0a5';
      g.beginPath();
      g.arc(16 * TILE, 9 * TILE, 26, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#e8dcc3';
      g.beginPath();
      g.arc(16 * TILE, 9 * TILE, 18, 0, Math.PI * 2);
      g.fill();
      px(g, 16 * TILE - 1, 9 * TILE - 12, 2, 24, '#b5a488');
      px(g, 16 * TILE - 12, 9 * TILE - 1, 24, 2, '#b5a488');

      // Flower borders along inner south fence
      const flowers = ['#e85d75', '#f5c742', '#a78bfa', '#ffffff'];
      for (let fx = 4 * TILE; fx < 12 * TILE; fx += 8) {
        px(g, fx, 14 * TILE + 8, 6, 4, '#3a7d44');
        px(g, fx + 2, 14 * TILE + 7, 2, 2, flowers[(fx / 8) % flowers.length]);
      }
      for (let fx = 20 * TILE; fx < 28 * TILE; fx += 8) {
        px(g, fx, 14 * TILE + 8, 6, 4, '#3a7d44');
        px(g, fx + 2, 14 * TILE + 7, 2, 2, flowers[(fx / 8) % flowers.length]);
      }

      // Dappled shadows under canopy trees
      drawDappledShadow(g, 5 * TILE + 12, 5 * TILE + 6, 26, 10);
      drawDappledShadow(g, 26 * TILE + 8, 5 * TILE + 6, 26, 10);
      drawDappledShadow(g, 5 * TILE + 12, 13 * TILE + 10, 26, 10);
      drawDappledShadow(g, 26 * TILE + 8, 13 * TILE + 10, 26, 10);

      // Pigeon zone breadcrumbs & 6 animated pecking pigeons
      const crumbs = [[118, 148], [132, 152], [140, 145], [150, 156], [126, 160]];
      for (let i = 0; i < crumbs.length; i++) px(g, crumbs[i][0], crumbs[i][1], 1, 1, '#f2d388');
      const pigeons = [
        { x: 112, y: 146, phase: 0.2 },
        { x: 128, y: 150, phase: 1.5 },
        { x: 144, y: 143, phase: 2.8 },
        { x: 156, y: 155, phase: 0.9 },
        { x: 122, y: 162, phase: 3.6 },
        { x: 242, y: 146, phase: 4.4 }
      ];
      for (let i = 0; i < pigeons.length; i++) {
        const p = pigeons[i];
        const peck = Math.sin(t * 5 + p.phase) > 0.65 ? 1 : 0;
        const hop = Math.sin(t * 3 + p.phase) > 0.9 ? -1 : 0;
        px(g, p.x, p.y + 3, 5, 2, 'rgba(20,16,34,0.22)');
        px(g, p.x, p.y + hop, 4, 3, '#7b8799');
        px(g, p.x + 1, p.y + 1 + hop, 2, 1, '#b6c1d1');
        px(g, p.x + 4, p.y - 1 + peck + hop, 2, 2, '#5a6678');
        px(g, p.x + 6, p.y + peck + hop, 1, 1, '#f2c94c');
      }

      // Park benches
      drawParkBench(g, 10 * TILE + 4, 6 * TILE + 6);
      drawParkBench(g, 20 * TILE + 4, 6 * TILE + 6);
      drawParkBench(g, 10 * TILE + 4, 12 * TILE + 4);
      drawParkBench(g, 20 * TILE + 4, 12 * TILE + 4);

      // Central drinking fountain
      drawDrinkingFountain(g, 17 * TILE + 8, 8 * TILE + 12, t);

      // Park bulletin board shifted clear of left brick gate pier
      px(g, 11 * TILE + 2, 14 * TILE, 16, 12, '#6e4528');
      px(g, 11 * TILE + 4, 14 * TILE + 2, 12, 8, '#f4ebd4');
      px(g, 11 * TILE + 6, 14 * TILE + 4, 4, 4, '#62ab56');
      px(g, 11 * TILE + 12, 14 * TILE + 4, 3, 2, '#e8b93a');
      px(g, 11 * TILE + 4, 14 * TILE + 12, 2, 4, '#4a2e1a');
      px(g, 11 * TILE + 14, 14 * TILE + 12, 2, 4, '#4a2e1a');

      // Wrought-iron perimeter fences & brick gate piers
      drawIronFenceSegment(g, 2 * TILE, 2 * TILE, 28 * TILE, true);
      drawIronFenceSegment(g, 2 * TILE, 15 * TILE + 2, 11 * TILE, true);
      drawIronFenceSegment(g, 19 * TILE, 15 * TILE + 2, 11 * TILE, true);
      drawIronFenceSegment(g, 2 * TILE, 2 * TILE, 5 * TILE, false);
      drawIronFenceSegment(g, 2 * TILE, 11 * TILE, 5 * TILE, false);
      drawIronFenceSegment(g, 30 * TILE - 12, 2 * TILE, 5 * TILE, false);
      drawIronFenceSegment(g, 30 * TILE - 12, 11 * TILE, 5 * TILE, false);
      // South main arched gate
      drawGateArch(g, 16 * TILE, 15 * TILE + 4, 6 * TILE);

      // Park acorn lamps
      drawParkLamp(g, 14 * TILE + 4, 7 * TILE + 12, t);
      drawParkLamp(g, 18 * TILE - 4, 10 * TILE + 8, t);

      // Lush canopy trees (drawn last for natural canopy overhang)
      drawCanopyTree(g, 5 * TILE + 9, 4 * TILE + 14, 1.0, t);
      drawCanopyTree(g, 26 * TILE + 7, 4 * TILE + 14, 1.0, t);
      drawCanopyTree(g, 5 * TILE + 9, 13 * TILE + 10, 0.95, t);
      drawCanopyTree(g, 26 * TILE + 7, 13 * TILE + 10, 0.95, t);

      // Gentle drifting leaf motes
      for (let i = 0; i < 4; i++) {
        const mx = 60 + ((i * 117 + t * 14) % 380);
        const my = 50 + ((i * 63 + Math.sin(t + i) * 14) % 180);
        px(g, mx, my, 2, 1, i % 2 === 0 ? '#a8db7d' : '#e8b93a');
      }
    }
  };

  root.LS_BLOCKS = root.LS_BLOCKS || {};
  root.LS_BLOCKS.block5_travers = BLOCK5_TRAVERS;
})(typeof window !== 'undefined' ? window : globalThis);
