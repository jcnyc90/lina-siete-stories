/* Lina Siete Stories v2 — True 3-Row Mirrored Sprite Loader & Fallback
 * Spec:
 *   Jusselia: assets/jusselia_16bit_3x3.png  (96x144, 32x48 cells, 3 rows x 3 cols)
 *   Spencer:  assets/spencer_16bit_3x3.png   (84x72,  28x24 cells, 3 rows x 3 cols)
 *   Rows: 0 = Down (front), 1 = Up (back), 2 = Side-Right (flipped L<->R in code for Left)
 */
(function (root) {
  function mkOffscreen(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    fn(g);
    return c;
  }

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Crisp fallback Jusselia sheet (96x144 = 3x3 of 32x48, #181216 ink outline, anchored crossbody bag)
  function buildJusseliaFallback() {
    const INK = '#181216', HAIR = '#3d281f', SKIN = '#d99e78', GLASS = '#e88b9c';
    const COAT = '#c98e3a', COAT_D = '#9c6a24', SHIRT = '#fff6e0';
    const JEANS = '#324d7a', SHOE = '#6b3e2b', BAG = '#6e3d28', BAG_L = '#9e5d3e';

    function drawFrame(g, ox, oy, row, frame) {
      const bob = frame === 1 ? -1 : 0;
      const stepL = frame === 1 ? -2 : (frame === 2 ? 2 : 0);
      const stepR = -stepL;
      const y0 = oy + bob;

      if (row === 0) {
        // DOWN (front)
        // Hair back mass
        px(g, ox + 9, y0 + 5, 14, 15, INK);
        px(g, ox + 10, y0 + 6, 12, 13, HAIR);
        // Face
        px(g, ox + 11, y0 + 9, 10, 9, SKIN);
        // Glasses + eyes
        px(g, ox + 11, y0 + 12, 4, 3, GLASS);
        px(g, ox + 17, y0 + 12, 4, 3, GLASS);
        px(g, ox + 15, y0 + 13, 2, 1, GLASS);
        px(g, ox + 13, y0 + 13, 1, 2, INK);
        px(g, ox + 18, y0 + 13, 1, 2, INK);
        // Hair bangs
        px(g, ox + 10, y0 + 6, 12, 4, HAIR);
        // Torso coat + shirt
        px(g, ox + 9, y0 + 19, 14, 14, INK);
        px(g, ox + 10, y0 + 20, 4, 12, COAT);
        px(g, ox + 18, y0 + 20, 4, 12, COAT);
        px(g, ox + 14, y0 + 20, 4, 11, SHIRT);
        // Arms
        px(g, ox + 7, y0 + 21, 3, 9, INK);
        px(g, ox + 8, y0 + 21, 2, 7, COAT_D);
        px(g, ox + 8, y0 + 28, 2, 2, SKIN);
        px(g, ox + 22, y0 + 21, 3, 9, INK);
        px(g, ox + 22, y0 + 21, 2, 7, COAT_D);
        px(g, ox + 22, y0 + 28, 2, 2, SKIN);
        // Anchored crossbody strap + bag (always left shoulder -> right hip)
        px(g, ox + 11, y0 + 20, 2, 3, BAG);
        px(g, ox + 13, y0 + 23, 2, 3, BAG);
        px(g, ox + 15, y0 + 26, 2, 3, BAG);
        px(g, ox + 17, y0 + 28, 2, 3, BAG);
        px(g, ox + 19, y0 + 29, 5, 6, INK);
        px(g, ox + 20, y0 + 30, 3, 4, BAG_L);
        // Jeans & boots
        px(g, ox + 10, y0 + 33, 5, 9 + Math.min(0, stepL), INK);
        px(g, ox + 11, y0 + 33, 3, 8 + Math.min(0, stepL), JEANS);
        px(g, ox + 17, y0 + 33, 5, 9 + Math.min(0, stepR), INK);
        px(g, ox + 18, y0 + 33, 3, 8 + Math.min(0, stepR), JEANS);
        px(g, ox + 10, y0 + 41 + Math.min(0, stepL), 5, 4, SHOE);
        px(g, ox + 17, y0 + 41 + Math.min(0, stepR), 5, 4, SHOE);
      } else if (row === 1) {
        // UP (back)
        px(g, ox + 9, y0 + 5, 14, 16, INK);
        px(g, ox + 10, y0 + 6, 12, 14, HAIR);
        px(g, ox + 9, y0 + 20, 14, 13, INK);
        px(g, ox + 10, y0 + 21, 12, 11, COAT);
        px(g, ox + 7, y0 + 21, 3, 9, INK);
        px(g, ox + 8, y0 + 21, 2, 7, COAT_D);
        px(g, ox + 22, y0 + 21, 3, 9, INK);
        px(g, ox + 22, y0 + 21, 2, 7, COAT_D);
        // Anchored back strap + bag
        px(g, ox + 19, y0 + 21, 2, 3, BAG);
        px(g, ox + 17, y0 + 24, 2, 3, BAG);
        px(g, ox + 15, y0 + 27, 2, 3, BAG);
        px(g, ox + 10, y0 + 29, 5, 6, INK);
        px(g, ox + 11, y0 + 30, 3, 4, BAG_L);
        // Jeans & boots
        px(g, ox + 10, y0 + 33, 5, 9 + Math.min(0, stepL), INK);
        px(g, ox + 11, y0 + 33, 3, 8 + Math.min(0, stepL), JEANS);
        px(g, ox + 17, y0 + 33, 5, 9 + Math.min(0, stepR), INK);
        px(g, ox + 18, y0 + 33, 3, 8 + Math.min(0, stepR), JEANS);
        px(g, ox + 10, y0 + 41 + Math.min(0, stepL), 5, 4, SHOE);
        px(g, ox + 17, y0 + 41 + Math.min(0, stepR), 5, 4, SHOE);
      } else {
        // SIDE-RIGHT (mirrored in code for Left)
        px(g, ox + 9, y0 + 5, 13, 15, INK);
        px(g, ox + 10, y0 + 6, 10, 13, HAIR);
        px(g, ox + 16, y0 + 9, 6, 9, SKIN);
        px(g, ox + 18, y0 + 12, 4, 3, GLASS);
        px(g, ox + 20, y0 + 13, 1, 2, INK);
        // Coat torso
        px(g, ox + 11, y0 + 19, 10, 14, INK);
        px(g, ox + 12, y0 + 20, 8, 12, COAT);
        px(g, ox + 18, y0 + 20, 2, 10, SHIRT);
        // Arm swing
        px(g, ox + 14 + Math.round(stepL * 0.5), y0 + 21, 4, 9, INK);
        px(g, ox + 15 + Math.round(stepL * 0.5), y0 + 21, 2, 7, COAT_D);
        // Anchored side crossbody bag + strap
        px(g, ox + 14, y0 + 20, 2, 9, BAG);
        px(g, ox + 10, y0 + 28, 6, 6, INK);
        px(g, ox + 11, y0 + 29, 4, 4, BAG_L);
        // Stride legs & boots
        px(g, ox + 12 + stepL, y0 + 33, 5, 9, INK);
        px(g, ox + 13 + stepL, y0 + 33, 3, 8, JEANS);
        px(g, ox + 12 + stepL, y0 + 41, 6, 4, SHOE);
        px(g, ox + 15 + stepR, y0 + 33, 5, 9, INK);
        px(g, ox + 16 + stepR, y0 + 33, 3, 8, JEANS);
        px(g, ox + 15 + stepR, y0 + 41, 6, 4, SHOE);
      }
    }

    return mkOffscreen(96, 144, (g) => {
      for (let r = 0; r < 3; r++) {
        for (let f = 0; f < 3; f++) drawFrame(g, f * 32, r * 48, r, f);
      }
    });
  }

  // Crisp fallback Spencer sheet (84x72 = 3x3 of 28x24, locked 16-18px height across all 3 views)
  function buildSpencerFallback() {
    const INK = '#181216', FUR = '#d49d62', FUR_L = '#ecc08a', FUR_D = '#9c6c3b', COLLAR = '#c73e4c';

    function drawDog(g, ox, oy, row, frame) {
      const bob = frame === 1 ? -1 : 0;
      const stride = frame === 1 ? -2 : (frame === 2 ? 2 : 0);
      const y0 = oy + bob;

      if (row === 0) {
        // DOWN (front) — 17px tall (y:5..22)
        px(g, ox + 7, y0 + 5, 14, 11, INK);
        px(g, ox + 8, y0 + 6, 12, 9, FUR);
        px(g, ox + 6, y0 + 7, 3, 7, FUR_D);
        px(g, ox + 19, y0 + 7, 3, 7, FUR_D);
        px(g, ox + 11, y0 + 9, 2, 2, INK);
        px(g, ox + 15, y0 + 9, 2, 2, INK);
        px(g, ox + 13, y0 + 11, 2, 2, INK);
        px(g, ox + 10, y0 + 14, 8, 2, COLLAR);
        px(g, ox + 9, y0 + 16, 10, 6, INK);
        px(g, ox + 10, y0 + 16, 8, 4, FUR_L);
        px(g, ox + 9, y0 + 20 + (frame === 1 ? -1 : 0), 3, 3, FUR);
        px(g, ox + 16, y0 + 20 + (frame === 2 ? -1 : 0), 3, 3, FUR);
      } else if (row === 1) {
        // UP (back) — 17px tall (y:5..22)
        px(g, ox + 7, y0 + 5, 14, 11, INK);
        px(g, ox + 8, y0 + 6, 12, 9, FUR);
        px(g, ox + 6, y0 + 7, 3, 6, FUR_D);
        px(g, ox + 19, y0 + 7, 3, 6, FUR_D);
        px(g, ox + 10, y0 + 14, 8, 2, COLLAR);
        px(g, ox + 9, y0 + 16, 10, 6, INK);
        px(g, ox + 10, y0 + 16, 8, 4, FUR);
        // Wagging tail
        px(g, ox + 13 + (frame === 1 ? -2 : (frame === 2 ? 2 : 0)), y0 + 12, 3, 4, FUR_L);
        px(g, ox + 9, y0 + 20, 3, 3, FUR);
        px(g, ox + 16, y0 + 20, 3, 3, FUR);
      } else {
        // SIDE-RIGHT — 17px tall (y:5..22)
        px(g, ox + 6, y0 + 10, 15, 9, INK);
        px(g, ox + 7, y0 + 11, 13, 7, FUR);
        // Head right
        px(g, ox + 16, y0 + 5, 9, 9, INK);
        px(g, ox + 17, y0 + 6, 7, 7, FUR_L);
        px(g, ox + 17, y0 + 7, 3, 5, FUR_D);
        px(g, ox + 22, y0 + 8, 1, 2, INK);
        px(g, ox + 24, y0 + 10, 1, 2, INK);
        // Collar
        px(g, ox + 16, y0 + 12, 3, 2, COLLAR);
        // Wagging tail left
        px(g, ox + 3, y0 + 8 + (frame === 1 ? -1 : 0), 4, 3, FUR_L);
        // Legs
        px(g, ox + 8 + stride, y0 + 18, 3, 4, INK);
        px(g, ox + 9 + stride, y0 + 18, 2, 3, FUR);
        px(g, ox + 16 - stride, y0 + 18, 3, 4, INK);
        px(g, ox + 17 - stride, y0 + 18, 2, 3, FUR);
      }
    }

    return mkOffscreen(84, 72, (g) => {
      for (let r = 0; r < 3; r++) {
        for (let f = 0; f < 3; f++) drawDog(g, f * 28, r * 24, r, f);
      }
    });
  }

  function createSpriteLoader() {
    const sheets = {
      jusselia: { img: buildJusseliaFallback(), cw: 32, ch: 48, isFallback: true },
      spencer:  { img: buildSpencerFallback(),  cw: 28, ch: 24, isFallback: true },
    };

    function tryLoadSheet(key, src, expectedW, expectedH) {
      const im = new Image();
      im.onload = () => {
        if (im.naturalWidth === expectedW && im.naturalHeight === expectedH) {
          sheets[key].img = im;
          sheets[key].isFallback = false;
        }
      };
      im.onerror = () => {
        // Keep crisp pixel fallback silently until PNG is synced
      };
      im.src = src;
    }

    tryLoadSheet('jusselia', 'assets/jusselia_16bit_3x3.png', 96, 144);
    tryLoadSheet('spencer',  'assets/spencer_16bit_3x3.png',  84, 72);

    /**
     * Draw a 3-row mirrored sprite snapped to bottom-2px foot baseline.
     * dir: 0=Down, 1=Up, 2=Right, 3=Left (Right flipped horizontally!)
     */
    function drawCharacter(g, key, x, y, dir, frame) {
      const s = sheets[key];
      if (!s || !s.img) return;
      const f = Math.max(0, Math.min(2, frame % 3));
      const row = dir === 3 ? 2 : Math.max(0, Math.min(2, dir));
      const flip = dir === 3;
      const drawX = Math.round(x);
      const drawY = Math.round(y);

      // Soft angled contact shadow (consistent upper-left sun)
      g.fillStyle = 'rgba(20, 16, 34, 0.34)';
      g.beginPath();
      g.ellipse(drawX + 2, drawY - 1, Math.round(s.cw * 0.28), 3, 0.12, 0, Math.PI * 2);
      g.fill();

      g.save();
      g.imageSmoothingEnabled = false;
      if (flip) {
        g.translate(drawX, 0);
        g.scale(-1, 1);
        g.drawImage(s.img, f * s.cw, row * s.ch, s.cw, s.ch, -Math.round(s.cw / 2), drawY - s.ch + 2, s.cw, s.ch);
      } else {
        g.drawImage(s.img, f * s.cw, row * s.ch, s.cw, s.ch, drawX - Math.round(s.cw / 2), drawY - s.ch + 2, s.cw, s.ch);
      }
      g.restore();
    }

    function drawNpc(g, x, y, opts, elapsed) {
      const bob = Math.sin(elapsed * 3.2 + x) > 0 ? 0 : -1;
      const dx = Math.round(x), dy = Math.round(y);
      g.fillStyle = 'rgba(20, 16, 34, 0.34)';
      g.beginPath();
      g.ellipse(dx + 2, dy - 1, 8, 3, 0.12, 0, Math.PI * 2);
      g.fill();

      const y0 = dy + bob;
      px(g, dx - 6, y0 - 26, 12, 10, '#181216');
      px(g, dx - 5, y0 - 25, 10, 8, opts.skin || '#e5b18c');
      px(g, dx - 5, y0 - 27, 10, 4, opts.hair || '#2f201d');
      px(g, dx - 3, y0 - 21, 1, 2, '#181216');
      px(g, dx + 2, y0 - 21, 1, 2, '#181216');
      px(g, dx - 6, y0 - 16, 12, 10, '#181216');
      px(g, dx - 5, y0 - 15, 10, 8, opts.shirt || '#4d7ec4');
      px(g, dx - 5, y0 - 6, 4, 6, opts.pants || '#25314d');
      px(g, dx + 1, y0 - 6, 4, 6, opts.pants || '#25314d');
    }

    return { sheets, drawCharacter, drawNpc };
  }

  root.LinaSprites = { createSpriteLoader };
})(window);
