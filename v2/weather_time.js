/* Lina Siete Stories v2 — Weather & Time-of-Day Lighting Helper (Task #10)
 * Standalone ES/global module: Day -> Golden-Hour -> Dusk tint palettes,
 * smooth phase transitions, warm glowing-window / streetlamp overlay helpers,
 * and localStorage-friendly state persistence.
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'lina_siete_v2_time_phase';
  var PHASE_ORDER = ['day', 'golden', 'dusk'];

  var PALETTES = {
    day: {
      id: 'day',
      label: 'Day',
      shortLabel: 'DAY',
      tint: [255, 250, 235, 0.0],
      gradientTop: [148, 204, 245, 0.0],
      gradientBottom: [255, 245, 214, 0.0],
      vignette: [24, 34, 48, 0.04],
      windowGlow: [255, 224, 145],
      windowStrength: 0.0,
      lampGlow: [255, 202, 110],
      lampStrength: 0.0,
      ambientLight: 1.0,
      badgeBg: '#2d6a9f',
      badgeFg: '#fff8e7',
    },
    golden: {
      id: 'golden',
      label: 'Golden Hour',
      shortLabel: 'GOLD',
      tint: [255, 168, 76, 0.16],
      gradientTop: [255, 132, 72, 0.14],
      gradientBottom: [255, 210, 118, 0.08],
      vignette: [84, 34, 18, 0.16],
      windowGlow: [255, 214, 128],
      windowStrength: 0.42,
      lampGlow: [255, 188, 92],
      lampStrength: 0.48,
      ambientLight: 0.88,
      badgeBg: '#c96f28',
      badgeFg: '#fff6e0',
    },
    dusk: {
      id: 'dusk',
      label: 'Dusk',
      shortLabel: 'DUSK',
      tint: [44, 52, 108, 0.34],
      gradientTop: [24, 26, 72, 0.36],
      gradientBottom: [110, 68, 108, 0.18],
      vignette: [12, 14, 36, 0.38],
      windowGlow: [255, 206, 112],
      windowStrength: 0.92,
      lampGlow: [255, 196, 102],
      lampStrength: 0.95,
      ambientLight: 0.62,
      badgeBg: '#373b78',
      badgeFg: '#ffe4a8',
    },
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    var out = [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t)),
    ];
    if (c1.length > 3 || c2.length > 3) {
      out.push(Number(lerp(c1[3] || 0, c2[3] || 0, t).toFixed(4)));
    }
    return out;
  }

  function rgba(arr, alphaOverride) {
    var a = typeof alphaOverride === 'number' ? alphaOverride : (arr.length > 3 ? arr[3] : 1);
    return 'rgba(' + arr[0] + ',' + arr[1] + ',' + arr[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')';
  }

  function clonePalette(p) {
    return {
      id: p.id,
      label: p.label,
      shortLabel: p.shortLabel,
      tint: p.tint.slice(),
      gradientTop: p.gradientTop.slice(),
      gradientBottom: p.gradientBottom.slice(),
      vignette: p.vignette.slice(),
      windowGlow: p.windowGlow.slice(),
      windowStrength: p.windowStrength,
      lampGlow: p.lampGlow.slice(),
      lampStrength: p.lampStrength,
      ambientLight: p.ambientLight,
      badgeBg: p.badgeBg,
      badgeFg: p.badgeFg,
    };
  }

  function safeStorageGet(key) {
    try {
      if (root && root.localStorage) {
        return root.localStorage.getItem(key);
      }
    } catch (_e) {
      // Ignore storage access errors (private browsing / restricted context).
    }
    return null;
  }

  function safeStorageSet(key, val) {
    try {
      if (root && root.localStorage) {
        root.localStorage.setItem(key, val);
        return true;
      }
    } catch (_e) {
      // Ignore storage access errors.
    }
    return false;
  }

  function normalizePhase(phase) {
    if (typeof phase === 'string') {
      var key = phase.trim().toLowerCase();
      if (key === 'golden-hour' || key === 'goldenhour' || key === 'sunset') return 'golden';
      if (key === 'night' || key === 'evening' || key === 'twilight') return 'dusk';
      if (PALETTES[key]) return key;
    }
    return 'day';
  }

  var state = {
    phase: 'day',
    fromPhase: 'day',
    blend: 1,
    transitionDuration: 0.75,
    weather: 'clear', // optional hook: 'clear' | 'breezy'
  };

  var saved = safeStorageGet(STORAGE_KEY);
  if (saved && PALETTES[saved]) {
    state.phase = saved;
    state.fromPhase = saved;
    state.blend = 1;
  }

  function getCurrentPalette() {
    var target = PALETTES[state.phase] || PALETTES.day;
    if (state.blend >= 1 || state.fromPhase === state.phase) {
      return clonePalette(target);
    }
    var from = PALETTES[state.fromPhase] || PALETTES.day;
    var t = clamp(state.blend, 0, 1);
    // Smoothstep curve for gentle transition.
    var eased = t * t * (3 - 2 * t);
    return {
      id: target.id,
      label: target.label,
      shortLabel: target.shortLabel,
      tint: lerpColor(from.tint, target.tint, eased),
      gradientTop: lerpColor(from.gradientTop, target.gradientTop, eased),
      gradientBottom: lerpColor(from.gradientBottom, target.gradientBottom, eased),
      vignette: lerpColor(from.vignette, target.vignette, eased),
      windowGlow: lerpColor(from.windowGlow, target.windowGlow, eased),
      windowStrength: lerp(from.windowStrength, target.windowStrength, eased),
      lampGlow: lerpColor(from.lampGlow, target.lampGlow, eased),
      lampStrength: lerp(from.lampStrength, target.lampStrength, eased),
      ambientLight: lerp(from.ambientLight, target.ambientLight, eased),
      badgeBg: target.badgeBg,
      badgeFg: target.badgeFg,
    };
  }

  function setPhase(phase, instant) {
    var next = normalizePhase(phase);
    if (next === state.phase && instant) {
      state.blend = 1;
      return next;
    }
    state.fromPhase = state.phase;
    state.phase = next;
    state.blend = instant ? 1 : 0;
    safeStorageSet(STORAGE_KEY, next);
    return next;
  }

  function cyclePhase(instant) {
    var idx = PHASE_ORDER.indexOf(state.phase);
    var next = PHASE_ORDER[(idx + 1) % PHASE_ORDER.length];
    return setPhase(next, instant);
  }

  function update(dt) {
    if (state.blend >= 1) return false;
    var step = (typeof dt === 'number' && dt > 0 ? dt : 0.016) / Math.max(0.05, state.transitionDuration);
    state.blend = clamp(state.blend + step, 0, 1);
    return true;
  }

  function getPhase() {
    return state.phase;
  }

  function getBadgeLabel() {
    return (PALETTES[state.phase] || PALETTES.day).shortLabel;
  }

  function isWarmLightingActive() {
    return getCurrentPalette().lampStrength > 0.05;
  }

  /**
   * Draws the ambient tint wash, sky-to-street gradient, and soft vignette.
   */
  function drawOverlay(ctx, width, height, opts) {
    if (!ctx || !width || !height) return;
    var options = opts || {};
    var p = getCurrentPalette();
    var intensity = typeof options.intensity === 'number' ? clamp(options.intensity, 0, 1.5) : 1;

    ctx.save();

    if (p.tint[3] > 0.002) {
      ctx.fillStyle = rgba(p.tint, p.tint[3] * intensity);
      ctx.fillRect(0, 0, width, height);
    }

    if ((p.gradientTop[3] > 0.002 || p.gradientBottom[3] > 0.002) && ctx.createLinearGradient) {
      var grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, rgba(p.gradientTop, p.gradientTop[3] * intensity));
      grad.addColorStop(1, rgba(p.gradientBottom, p.gradientBottom[3] * intensity));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    if (options.vignette !== false && p.vignette[3] > 0.005 && ctx.createRadialGradient) {
      var cx = width * 0.5;
      var cy = height * 0.5;
      var rInner = Math.min(width, height) * 0.28;
      var rOuter = Math.max(width, height) * 0.72;
      var vig = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, rgba(p.vignette, p.vignette[3] * intensity));
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  /**
   * Draws a warm glowing window pane + soft pixel-friendly halo.
   * rect = { x, y, w, h } in screen space.
   */
  function drawWindowGlow(ctx, rect, strengthOverride) {
    if (!ctx || !rect) return;
    var p = getCurrentPalette();
    var strength = typeof strengthOverride === 'number' ? strengthOverride : p.windowStrength;
    if (strength <= 0.02) return;

    var x = Math.round(rect.x);
    var y = Math.round(rect.y);
    var w = Math.round(rect.w);
    var h = Math.round(rect.h);
    var cx = x + w * 0.5;
    var cy = y + h * 0.5;
    var haloR = Math.max(w, h) * 1.4;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (ctx.createRadialGradient) {
      var halo = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.2, cx, cy, haloR);
      halo.addColorStop(0, rgba(p.windowGlow, 0.34 * strength));
      halo.addColorStop(1, rgba(p.windowGlow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(Math.round(cx - haloR), Math.round(cy - haloR), Math.round(haloR * 2), Math.round(haloR * 2));
    }

    ctx.fillStyle = rgba(p.windowGlow, 0.52 * strength);
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /**
   * Draws a warm streetlamp pool and bulb halo in screen space.
   */
  function drawStreetlampGlow(ctx, x, y, radius, timeSec, seed) {
    if (!ctx) return;
    var p = getCurrentPalette();
    if (p.lampStrength <= 0.02) return;

    var r = radius || 36;
    var flicker = 1;
    if (typeof timeSec === 'number') {
      var offset = typeof seed === 'number' ? seed : 0;
      flicker = 0.96 + 0.04 * Math.sin(timeSec * 3.1 + offset);
    }
    var strength = p.lampStrength * flicker;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (ctx.createRadialGradient) {
      var pool = ctx.createRadialGradient(x, y, 2, x, y, r);
      pool.addColorStop(0, rgba(p.lampGlow, 0.48 * strength));
      pool.addColorStop(0.45, rgba(p.lampGlow, 0.20 * strength));
      pool.addColorStop(1, rgba(p.lampGlow, 0));
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(Math.round(x), Math.round(y), Math.round(r), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = rgba(p.lampGlow, 0.24 * strength);
      ctx.beginPath();
      ctx.arc(Math.round(x), Math.round(y), Math.round(r * 0.65), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp bright bulb core
    ctx.fillStyle = rgba([255, 242, 198], 0.78 * strength);
    ctx.fillRect(Math.round(x - 2), Math.round(y - 2), 4, 4);
    ctx.restore();
  }

  /**
   * Batch helper to render world-space window and streetlamp glows with camera offset.
   * anchors = { windows: [{x,y,w,h}], lamps: [{x,y,radius}] }
   */
  function drawGlows(ctx, anchors, camera, timeSec) {
    if (!ctx || !anchors) return;
    if (!isWarmLightingActive()) return;
    var camX = (camera && typeof camera.x === 'number') ? camera.x : 0;
    var camY = (camera && typeof camera.y === 'number') ? camera.y : 0;

    var windows = anchors.windows || [];
    for (var i = 0; i < windows.length; i++) {
      var w = windows[i];
      drawWindowGlow(ctx, { x: w.x - camX, y: w.y - camY, w: w.w, h: w.h }, w.strength);
    }

    var lamps = anchors.lamps || [];
    for (var j = 0; j < lamps.length; j++) {
      var l = lamps[j];
      drawStreetlampGlow(ctx, l.x - camX, l.y - camY, l.radius, timeSec, j * 1.7);
    }
  }

  function serialize() {
    return {
      phase: state.phase,
      weather: state.weather,
    };
  }

  function restore(data) {
    if (!data || typeof data !== 'object') return getPhase();
    if (data.phase) setPhase(data.phase, true);
    if (typeof data.weather === 'string') state.weather = data.weather;
    return getPhase();
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    PHASE_ORDER: PHASE_ORDER,
    PALETTES: PALETTES,
    getPhase: getPhase,
    setPhase: setPhase,
    cyclePhase: cyclePhase,
    update: update,
    getConfig: getCurrentPalette,
    getBadgeLabel: getBadgeLabel,
    isWarmLightingActive: isWarmLightingActive,
    drawOverlay: drawOverlay,
    drawWindowGlow: drawWindowGlow,
    drawStreetlampGlow: drawStreetlampGlow,
    drawGlows: drawGlows,
    serialize: serialize,
    restore: restore,
  };

  root.LinaWeatherTime = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
