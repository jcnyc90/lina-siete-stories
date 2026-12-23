/* Lina Siete Stories v2 — Procedural 16-Bit Pixel Liquid, Steam & Sparkle FX
 * Standalone zero-dependency module for crisp nearest-neighbor pixel overlays:
 *   - drawSteam(g, x, y, elapsed, opts)       -> rising coffee / pandebono wisps
 *   - drawPuddleRipple(g, x, y, elapsed, opts) -> expanding rain-puddle pixel rings
 *   - drawFountainSparkle(g, x, y, elapsed, opts) -> sunlit water glints & droplets
 */
(function (root) {
  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawSteam(g, x, y, elapsed, opts) {
    const o = opts || {};
    const count = o.count || 3;
    const height = o.height || 12;
    const speed = o.speed || 1.1;
    const col = o.color || '#fff8eb';
    const fadeCol = o.fadeColor || 'rgba(255, 248, 235, 0.55)';
    for (let i = 0; i < count; i++) {
      const p = (elapsed * speed + i / count) % 1;
      const sy = y - Math.floor(p * height);
      const sway = Math.round(Math.sin(elapsed * 3.4 + i * 2.1 + p * 4) * 1.4);
      const sx = x + sway + (i - 1) * 2;
      const size = p < 0.5 ? 2 : 1;
      px(g, sx, sy, size, size, p < 0.65 ? col : fadeCol);
    }
  }

  function drawPuddleRipple(g, x, y, elapsed, opts) {
    const o = opts || {};
    const baseW = o.w || 18;
    const baseH = o.h || 7;
    const period = o.period || 2.4;
    const puddleCol = o.puddleColor || '#4d7396';
    const edgeCol = o.edgeColor || '#334d6b';
    const ringCol = o.ringColor || '#bfe2ff';

    const cx = Math.round(x), cy = Math.round(y);
    px(g, cx - Math.floor(baseW / 2) + 1, cy - Math.floor(baseH / 2), baseW - 2, baseH, edgeCol);
    px(g, cx - Math.floor(baseW / 2), cy - Math.floor(baseH / 2) + 1, baseW, baseH - 2, puddleCol);
    // Crisp glint
    px(g, cx - 4, cy - 1, 3, 1, '#9ccbf2');

    // Stepped expanding pixel ring
    const p = (elapsed % period) / period;
    const rx = Math.round(1 + p * (baseW * 0.42));
    const ry = Math.round(p * (baseH * 0.36));
    if (p < 0.85) {
      px(g, cx - rx, cy - ry, 1, 1, ringCol);
      px(g, cx + rx, cy - ry, 1, 1, ringCol);
      px(g, cx - rx, cy + ry, 1, 1, ringCol);
      px(g, cx + rx, cy + ry, 1, 1, ringCol);
      if (rx > 2) {
        px(g, cx - Math.floor(rx / 2), cy - ry - 1, Math.max(1, rx - 1), 1, ringCol);
        px(g, cx - Math.floor(rx / 2), cy + ry + 1, Math.max(1, rx - 1), 1, ringCol);
      }
    }
  }

  function drawFountainSparkle(g, x, y, elapsed, opts) {
    const o = opts || {};
    const drops = o.drops || 5;
    const spread = o.spread || 12;
    const jetH = o.height || 10;
    const waterCol = o.waterColor || '#73c6f2';
    const foamCol = o.foamColor || '#f2fbff';

    const cx = Math.round(x), cy = Math.round(y);
    // Central jet bob
    const hNow = jetH + (Math.sin(elapsed * 8) > 0 ? 1 : 0);
    px(g, cx - 1, cy - hNow, 2, hNow, waterCol);
    px(g, cx - 1, cy - hNow - 1, 2, 2, foamCol);

    // Parabolic pixel droplets
    for (let i = 0; i < drops; i++) {
      const p = (elapsed * 1.45 + i / drops) % 1;
      const side = i % 2 === 0 ? 1 : -1;
      const dx = Math.round(side * p * spread);
      const dy = Math.round(-hNow + 4 * p * p * (hNow + 2) - 4 * p * 3);
      px(g, cx + dx, cy + dy, 1, 1, p < 0.45 ? foamCol : waterCol);
    }

    // Alternating sparkle glints on water surface
    for (let s = 0; s < 3; s++) {
      const on = Math.sin(elapsed * 5.2 + s * 2.4) > 0.45;
      if (!on) continue;
      const sx = cx + (s - 1) * 6;
      const sy = cy + (s % 2 === 0 ? 1 : -1);
      px(g, sx, sy, 2, 1, foamCol);
    }
  }

  root.LinaLiquidFX = { drawSteam, drawPuddleRipple, drawFountainSparkle };
})(window);
