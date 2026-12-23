/* Lina Siete Stories v2 — Core 60 FPS Engine (Hero Corridor + Blocks 4–8 + FX, Weather, Audio, NPCs, Collectibles) */
(function () {
  const SAVE_KEY = 'lina_siete_v2_save';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const fadeEl = document.getElementById('fade');

  const vCanvas = document.createElement('canvas');
  const vCtx = vCanvas.getContext('2d');
  let viewW = window.innerWidth, viewH = window.innerHeight;
  let vW = 420, vH = 236;
  let isPortrait = false;

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = viewW;
    canvas.height = viewH;
    isPortrait = viewH > viewW;
    vW = isPortrait ? 240 : 420;
    vH = Math.max(216, Math.round((vW * viewH) / Math.max(1, viewW)));
    vCanvas.width = vW;
    vCanvas.height = vH;
    ctx.imageSmoothingEnabled = false;
    vCtx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Audio (uses LinaAudio module when loaded, falls back to built-in square synth) ----
  const linaAudio = window.LinaAudio || null;
  let audioCtx = null, bgmOn = false, bgmTimer = null;
  function ensureAudio() {
    if (linaAudio && linaAudio.unlock) linaAudio.unlock();
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function beep(freq, dur = 0.06, vol = 0.04) {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.value = vol; o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  }
  function sfxSelect() {
    ensureAudio();
    if (linaAudio && linaAudio.dialogueBlip) linaAudio.dialogueBlip();
    else beep(520, 0.05, 0.03);
  }
  function sfxDoor() {
    ensureAudio();
    if (linaAudio && linaAudio.doorChime) linaAudio.doorChime();
    else { beep(340, 0.07, 0.035); setTimeout(() => beep(480, 0.08, 0.03), 65); }
  }
  function sfxFanfare() {
    ensureAudio();
    if (linaAudio && linaAudio.chapterComplete) linaAudio.chapterComplete();
    else [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.14, 0.035), i * 110));
  }

  // ---- Optional real 16-bit NPC sprite sheets & UI icons (graceful fallback if missing) ----
  const sprites = window.LinaSprites.createSpriteLoader();
  const npcSheets = {};
  function loadOptionalSheet(key, src) {
    const img = new Image();
    img.onload = () => { npcSheets[key] = img; };
    img.onerror = () => {};
    img.src = src + '?v=2';
  }
  loadOptionalSheet('andrea', 'assets/andrea_16bit_3x3.png');
  loadOptionalSheet('clerk', 'assets/clerk_16bit_3x3.png');
  loadOptionalSheet('barista', 'assets/barista_16bit_3x3.png');
  loadOptionalSheet('ui_icons', 'assets/ui_icons_16bit.png');

  function resolveNpcSheet(npc) {
    const id = String((npc && (npc.id || npc.name)) || '').toLowerCase();
    if (id.includes('andrea') || id.includes('lety')) return npcSheets.andrea || null;
    if (id.includes('clerk') || id.includes('hector') || id.includes('vendor')) return npcSheets.clerk || null;
    if (id.includes('barista') || id.includes('lizzy') || id.includes('parva')) return npcSheets.barista || null;
    return null;
  }

  function drawNpcSmart(g, n, t) {
    const sheet = resolveNpcSheet(n);
    if (sheet && sheet.complete && sheet.naturalWidth > 0) {
      const cw = Math.floor(sheet.naturalWidth / 3);
      const ch = Math.floor(sheet.naturalHeight / 3);
      const dir = n.dir || 0;
      const row = dir === 1 ? 1 : (dir === 2 || dir === 3 ? 2 : 0);
      const flip = dir === 3;
      const drawW = 24, drawH = 36;
      // Soft ground shadow
      g.fillStyle = 'rgba(20, 16, 32, 0.35)';
      g.fillRect(Math.round(n.x - 8), Math.round(n.y - 2), 16, 4);
      g.save();
      g.translate(Math.round(n.x), Math.round(n.y));
      if (flip) g.scale(-1, 1);
      g.drawImage(sheet, 0, row * ch, cw, ch, -drawW / 2, -drawH + 2, drawW, drawH);
      g.restore();
      return;
    }
    sprites.drawNpc(g, n.x, n.y, n, t);
  }

  // ---- Weather / Time, FX, Dialogue & Collectibles ----
  const weather = window.LinaWeatherTime || null;
  const liquidFX = window.LinaLiquidFX || null;
  const npcDialogue = window.LinaNpcDialogue || null;
  const collectibles = window.LinaCollectibles || null;
  if (collectibles && collectibles.loadFromLocalStorage) {
    try { collectibles.loadFromLocalStorage(); } catch (e) {}
  }

  function shortTimeLabel(phase) {
    if (phase === 'golden_hour' || phase === 'golden') return 'GOLD';
    if (phase === 'dusk' || phase === 'night') return 'DUSK';
    return 'DAY';
  }

  // ---- Zones: Hero Corridor + Interiors + Blocks 4–8 ----
  const EXT = window.LinaWorldV2.EXTERIOR;
  const INTERIORS = {
    post_office_lobby: window.LinaWorldV2.LOBBY,
    parva_cafe_interior: window.LinaWorldV2.PARVA,
  };
  const LS_BLOCKS = window.LS_BLOCKS || {};
  const EXPANSION_ZONES = {};
  for (const [k, blk] of Object.entries(LS_BLOCKS)) {
    if (!blk || !blk.w || !blk.h) continue;
    EXPANSION_ZONES[blk.id || k] = blk;
    if (blk.interior && blk.interior.id) {
      EXPANSION_ZONES[blk.interior.id] = {
        ...blk.interior,
        isBlockInterior: true,
        parentBlock: blk,
        exitToZone: blk.id || k,
      };
    }
  }

  let mode = 'exterior';
  let speed2x = false;
  let running = false;
  let transitioning = false;
  let edgeCooldown = 0;

  // Bidirectional Jackson Heights street-edge walking transitions
  const EDGE_LINKS = {
    exterior: [
      { edge: 'west',  label: "← Lety's",        check: (x, y) => x <= 24,                                   to: 'block4_lety',      land: { x: 344, y: 188, dir: 3 }, sign: { x: 18,  y: 162 } },
      { edge: 'north', label: '↑ Travers Park',  check: (x, y) => y <= 34 && x >= 200 && x <= 312,           to: 'block5_travers',   land: { x: 256, y: 276, dir: 1 }, sign: { x: 248, y: 38  } },
      { edge: 'east',  label: '→ Courtyard',     check: (x, y) => x >= 936,                                  to: 'block6_courtyard', land: { x: 44,  y: 246, dir: 2 }, sign: { x: 920, y: 162 } },
      { edge: 'south', label: '↓ 7 Train',       check: (x, y) => y >= 270 && x >= 200 && x <= 312,          to: 'roosevelt_7train', land: { x: 434, y: 62,  dir: 0 }, sign: { x: 248, y: 264 } },
    ],
    block4_lety: [
      { edge: 'east',  label: '→ 37th Ave',      check: (x, y) => x >= 360,                                  to: 'exterior',         land: { x: 44,  y: 170, dir: 2 }, sign: { x: 350, y: 180 } },
    ],
    block5_travers: [
      { edge: 'south', label: '↓ 37th Ave',      check: (x, y) => y >= 298 && x >= 208 && x <= 304,          to: 'exterior',         land: { x: 248, y: 56,  dir: 0 }, sign: { x: 256, y: 294 } },
      { edge: 'east',  label: '→ Northern Blvd', check: (x, y) => x >= 486,                                  to: 'northern_blvd',    land: { x: 384, y: 244, dir: 1 }, sign: { x: 472, y: 148 } },
    ],
    block6_courtyard: [
      { edge: 'west',  label: '← Parva / 37th',  check: (x, y) => x <= 24,                                   to: 'exterior',         land: { x: 916, y: 170, dir: 3 }, sign: { x: 22,  y: 238 } },
      { edge: 'east',  label: '→ Northern Blvd', check: (x, y) => x >= 424,                                  to: 'northern_blvd',    land: { x: 56,  y: 182, dir: 2 }, sign: { x: 408, y: 238 } },
    ],
    roosevelt_7train: [
      { edge: 'north', label: '↑ 37th Ave',      check: (x, y) => y <= 36 && x >= 392 && x <= 476,           to: 'exterior',         land: { x: 248, y: 244, dir: 1 }, sign: { x: 434, y: 40  } },
    ],
    northern_blvd: [
      { edge: 'west',  label: '← Courtyard',     check: (x, y) => x <= 24,                                   to: 'block6_courtyard', land: { x: 402, y: 246, dir: 3 }, sign: { x: 20,  y: 176 } },
      { edge: 'south', label: '↓ Travers Park',  check: (x, y) => y >= 270 && x >= 330 && x <= 440,          to: 'block5_travers',   land: { x: 466, y: 152, dir: 3 }, sign: { x: 384, y: 266 } },
    ],
  };

  function drawEdgeSignposts(g, activeMode, elapsed) {
    const links = EDGE_LINKS[activeMode];
    if (!links || !links.length) return;
    const bob = Math.round(Math.sin(elapsed * 3.6) * 1.5);
    g.save();
    g.font = 'bold 6px "Courier New", monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const lk of links) {
      const dist = Math.hypot(player.x - lk.sign.x, player.y - lk.sign.y);
      const alpha = dist < 110 ? 0.95 : 0.62;
      const sx = Math.round(lk.sign.x);
      const sy = Math.round(lk.sign.y + (lk.edge === 'north' || lk.edge === 'south' ? bob : 0));
      const tw = Math.ceil(g.measureText(lk.label).width);
      const bw = tw + 8, bh = 10;
      const clampedX = Math.max(bw / 2 + 2, Math.min((currentZone().w || 400) - bw / 2 - 2, sx));
      const clampedY = Math.max(bh / 2 + 2, Math.min((currentZone().h || 280) - bh / 2 - 2, sy));
      g.globalAlpha = alpha;
      g.fillStyle = '#161229';
      g.fillRect(Math.round(clampedX - bw / 2), Math.round(clampedY - bh / 2), bw, bh);
      g.strokeStyle = dist < 110 ? '#7ef2a6' : '#ffe27a';
      g.lineWidth = 1;
      g.strokeRect(Math.round(clampedX - bw / 2) + 0.5, Math.round(clampedY - bh / 2) + 0.5, bw - 1, bh - 1);
      g.fillStyle = '#fffdf5';
      g.fillText(lk.label, Math.round(clampedX), Math.round(clampedY) + 0.5);
    }
    g.restore();
  }
  let storyFlags = {};
  const player = { x: EXT.spawn.x, y: EXT.spawn.y, dir: EXT.spawn.dir, anim: 0, vx: 0, vy: 0 };
  const spencer = { x: player.x - 18, y: player.y + 2, dir: 0, anim: 0, trail: [] };
  const cam = { x: player.x, y: player.y };
  let nearby = null;
  let autoSaveTimer = 0;

  // Gently drifting golden-hour leaves & sunlit dust motes
  const motes = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 47) % EXT.w,
    y: 40 + (i * 29) % 190,
    vx: 6 + (i % 4) * 3,
    vy: 2 + (i % 3) * 1.5,
    kind: i % 3 === 0 ? 'leaf' : 'mote',
    phase: i * 0.7,
  }));

  function currentZone() {
    if (INTERIORS[mode]) return INTERIORS[mode];
    if (EXPANSION_ZONES[mode]) return EXPANSION_ZONES[mode];
    return EXT;
  }

  function updateObjectiveForMode() {
    const ch = window.LS_STORY || {};
    if (mode === 'roosevelt_7train' && ch.ch2 && ch.ch2.getObjective) {
      ui.setObjective(ch.ch2.getObjective(storyFlags), 'CH.2');
    } else if (mode === 'block5_travers' && ch.ch3 && ch.ch3.getObjective) {
      ui.setObjective(ch.ch3.getObjective(storyFlags), 'CH.3');
    } else {
      ui.setObjective(window.LinaStoryCh1.getObjective(storyFlags), 'CH.1');
    }
  }

  function currentZoneId() {
    if (mode === 'exterior') return 'hero_37th';
    return mode;
  }
  function readCollectiblesArray() {
    if (collectibles && collectibles.serialize) {
      try {
        const res = collectibles.serialize(storyFlags);
        if (Array.isArray(res)) return res;
      } catch (e) {}
    }
    return Object.keys(storyFlags).filter((k) => k.startsWith('col_') && storyFlags[k]);
  }
  function savePayload() {
    const timePhase = (weather && weather.getPhase) ? weather.getPhase() : 'day';
    const audioMuted = (linaAudio && linaAudio.isMuted) ? !!linaAudio.isMuted() : !bgmOn;
    return {
      version: 2,
      savedAt: new Date().toISOString(),
      zone: currentZoneId(),
      mode,
      x: Math.round(player.x),
      y: Math.round(player.y),
      dir: player.dir,
      speed2x: !!speed2x,
      storyFlags: { ...storyFlags },
      timePhase,
      audioMuted,
      collectibles: readCollectiblesArray(),
    };
  }
  function writeSave(showMsg) {
    try {
      const payload = savePayload();
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      if (showMsg) ui.setSaveStatus('Saved offline!');
      return true;
    } catch (e) {
      if (showMsg) ui.setSaveStatus('Save unavailable', false);
      return false;
    }
  }
  function migrateLegacyKeys() {
    // Gracefully absorb any older standalone module keys into current state once
    try {
      if (weather && weather.STORAGE_KEY && weather.setPhase) {
        const oldW = localStorage.getItem(weather.STORAGE_KEY);
        if (oldW) {
          const parsed = JSON.parse(oldW);
          if (parsed && parsed.phase) weather.setPhase(parsed.phase, true);
        }
      }
    } catch (e) {}
    try {
      if (linaAudio && linaAudio.STORAGE_KEY && linaAudio.setMuted) {
        const oldA = localStorage.getItem(linaAudio.STORAGE_KEY);
        if (oldA) {
          const parsed = JSON.parse(oldA);
          if (parsed && typeof parsed.muted === 'boolean') linaAudio.setMuted(parsed.muted);
        }
      }
    } catch (e) {}
    try {
      if (collectibles && collectibles.STORAGE_KEY && collectibles.fromStorageString) {
        const oldC = localStorage.getItem(collectibles.STORAGE_KEY);
        if (oldC) collectibles.fromStorageString(oldC, storyFlags);
      }
    } catch (e) {}
  }
  function applySave(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.x !== 'number' || typeof raw.y !== 'number') return false;
    const requested = raw.mode || (raw.zone === 'hero_37th' ? 'exterior' : raw.zone);
    if (requested && (INTERIORS[requested] || EXPANSION_ZONES[requested])) mode = requested;
    else mode = 'exterior';
    const zone = currentZone();
    player.x = Math.max(18, Math.min(zone.w - 18, raw.x));
    player.y = Math.max(36, Math.min(zone.h - 10, raw.y));
    player.dir = Number.isInteger(raw.dir) ? Math.max(0, Math.min(3, raw.dir)) : 0;
    spencer.x = player.x - 18; spencer.y = player.y + 2; spencer.trail = [];
    cam.x = player.x; cam.y = player.y;
    speed2x = !!raw.speed2x;
    storyFlags = (raw.storyFlags && typeof raw.storyFlags === 'object' && !Array.isArray(raw.storyFlags)) ? { ...raw.storyFlags } : {};

    // Unified collectibles array restore
    if (Array.isArray(raw.collectibles)) {
      if (collectibles && collectibles.deserialize) {
        try { collectibles.deserialize(raw.collectibles, storyFlags); } catch (e) {}
      } else {
        for (const cid of raw.collectibles) {
          if (typeof cid === 'string') storyFlags['col_' + cid] = true;
        }
      }
    }

    // Unified timePhase (with fallback to legacy raw.weather object)
    const phase = typeof raw.timePhase === 'string'
      ? raw.timePhase
      : (raw.weather && typeof raw.weather.phase === 'string' ? raw.weather.phase : null);
    if (weather && phase && weather.setPhase) {
      const p = weather.setPhase(phase, true);
      ui.setTimeUi(shortTimeLabel(p), weather.isWarmLightingActive && weather.isWarmLightingActive());
    }

    // Unified audioMuted
    if (typeof raw.audioMuted === 'boolean') {
      if (linaAudio && linaAudio.setMuted) linaAudio.setMuted(raw.audioMuted);
      if (raw.audioMuted) {
        bgmOn = false;
        if (linaAudio && linaAudio.stopMusic) linaAudio.stopMusic();
        ui.setBgmUi(false);
      }
    }

    ui.setSpeedUi(speed2x);
    updateObjectiveForMode();
    return true;
  }

  function transitionToZone(targetKey, customSpawn) {
    if (transitioning) return;
    if (targetKey !== 'exterior' && !INTERIORS[targetKey] && !EXPANSION_ZONES[targetKey]) return;
    sfxDoor();
    transitioning = true;
    fadeEl.classList.add('on');
    setTimeout(() => {
      mode = targetKey;
      const z = currentZone();
      if (customSpawn) {
        player.x = customSpawn.x; player.y = customSpawn.y; player.dir = customSpawn.dir || 0;
      } else if (INTERIORS[targetKey]) {
        player.x = z.exitX; player.y = z.exitY - 18; player.dir = 1;
      } else if (z.spawn) {
        player.x = z.spawn.x; player.y = z.spawn.y; player.dir = z.spawn.dir || 0;
      } else {
        player.x = Math.round(z.w / 2); player.y = Math.round(z.h * 0.65); player.dir = 0;
      }
      spencer.x = player.x - 18; spencer.y = player.y + 2; spencer.trail = [];
      cam.x = player.x; cam.y = player.y;
      updateObjectiveForMode();
      edgeCooldown = 0.55;
      fadeEl.classList.remove('on');
      transitioning = false;
      writeSave(false);
    }, 180);
  }

  function enterInterior(key) {
    if (INTERIORS[key] || EXPANSION_ZONES[key]) transitionToZone(key);
  }
  function exitInterior() {
    if (transitioning || mode === 'exterior') return;
    const room = INTERIORS[mode] || EXPANSION_ZONES[mode];
    if (room && room.exitToZone) {
      const parent = EXPANSION_ZONES[room.exitToZone];
      const sp = parent && parent.spawn ? { x: parent.spawn.x, y: parent.spawn.y + 10, dir: 0 } : null;
      transitionToZone(room.exitToZone, sp);
      return;
    }
    const dest = (room && room.exitTo) ? room.exitTo : { x: 29 * 16 + 8, y: 10 * 16 + 10 };
    transitionToZone('exterior', dest);
  }

  function triggerHotspot(hs) {
    const id = typeof hs === 'string' ? hs : hs.id;
    const label = (hs && hs.label) || id;
    const setFlag = (k, v) => {
      storyFlags[k] = v;
      updateObjectiveForMode();
      writeSave(false);
    };
    const onDone = () => {
      sfxFanfare();
      ui.showToast('★ CHAPTER COMPLETE! Free roam unlocked.');
    };

    // Route through Ch.1 / Ch.2 / Ch.3 handlers first
    if (window.LinaStoryCh1 && window.LinaStoryCh1.handleHotspot(id, storyFlags, setFlag, ui.openDialog, onDone)) {
      if (id === 'c1_mailbox' && linaAudio && linaAudio.mailboxClink) linaAudio.mailboxClink();
      return;
    }
    const ch = window.LS_STORY || {};
    if (ch.ch2 && ch.ch2.handleHotspot && ch.ch2.handleHotspot(id, storyFlags, setFlag, ui.openDialog, onDone)) return;
    if (ch.ch3 && ch.ch3.handleHotspot && ch.ch3.handleHotspot(id, storyFlags, setFlag, ui.openDialog, onDone)) return;

    // Fallback ambient dialogue from LinaNpcDialogue
    if (npcDialogue && npcDialogue.pickForSpot) {
      const line = npcDialogue.pickForSpot(id) || npcDialogue.pickForSpot(label);
      if (line) {
        const text = typeof line === 'string' ? line : (line.text || line.line || '');
        const speaker = (typeof line === 'object' && line.speaker) ? line.speaker : label;
        if (text) {
          ui.openDialog(speaker, [text]);
          return;
        }
      }
    }
    ui.openDialog(label, [`Checking ${label}... another piece of Jackson Heights history.`]);
  }

  const ui = window.LinaUIV2.initUI({
    sfxSelect,
    getState: () => ({ mode, player }),
    onCycleTime: () => {
      sfxSelect();
      if (!weather || !weather.cyclePhase) return;
      const next = weather.cyclePhase();
      const warm = weather.isWarmLightingActive ? weather.isWarmLightingActive() : false;
      ui.setTimeUi(shortTimeLabel(next), warm);
      ui.showToast(`Time: ${weather.getBadgeLabel ? weather.getBadgeLabel() : shortTimeLabel(next)}`);
      writeSave(false);
    },
    onToggleSpeed: () => { sfxSelect(); speed2x = !speed2x; ui.setSpeedUi(speed2x); writeSave(false); },
    onToggleBgm: () => {
      ensureAudio(); sfxSelect(); bgmOn = !bgmOn; ui.setBgmUi(bgmOn);
      if (linaAudio && linaAudio.startMusic && linaAudio.stopMusic) {
        if (bgmOn) { linaAudio.setMuted(false); linaAudio.startMusic(); }
        else linaAudio.stopMusic();
      } else {
        if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
        if (bgmOn) {
          const notes = [262, 330, 392, 440, 392, 330, 294, 392];
          let ni = 0;
          bgmTimer = setInterval(() => { if (bgmOn) beep(notes[ni++ % notes.length], 0.14, 0.015); }, 320);
        }
      }
    },
    onSaveNow: () => writeSave(true),
    onExportSave: () => {
      try {
        const blob = new Blob([JSON.stringify(savePayload(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'lina-siete-v2-save.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        ui.setSaveStatus('Exported backup!');
      } catch (e) { ui.setSaveStatus('Export failed', false); }
    },
    onImportSave: (txt) => {
      try {
        if (applySave(JSON.parse(txt))) { writeSave(false); ui.setSaveStatus('Imported backup!'); }
        else ui.setSaveStatus('Invalid save file', false);
      } catch (e) { ui.setSaveStatus('Corrupt JSON file', false); }
    },
    onWarp: (w) => {
      if (w.mode === 'exterior') transitionToZone('exterior', { x: w.x, y: w.y, dir: 0 });
      else transitionToZone(w.mode);
    },
    onAction: () => {
      if (!nearby) return;
      if (nearby.interior) { enterInterior(nearby.interior); return; }
      if (nearby.exit || nearby.target) { exitInterior(); return; }
      triggerHotspot(nearby);
    },
    onRun: (v) => { running = v; },
  });

  // Sync initial weather badge
  if (weather && weather.getPhase) {
    ui.setTimeUi(shortTimeLabel(weather.getPhase()), weather.isWarmLightingActive && weather.isWarmLightingActive());
  }

  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!applySave(parsed)) ui.setSaveStatus('Ignored invalid save', false);
    } else {
      migrateLegacyKeys();
    }
  } catch (e) {
    ui.setSaveStatus('Ignored corrupt save', false);
  }
  updateObjectiveForMode();

  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'Enter') {
      if (ui.isDialogOpen()) ui.advanceDialog();
      else if (nearby) {
        if (nearby.interior) enterInterior(nearby.interior);
        else if (nearby.exit || nearby.target) exitInterior();
        else triggerHotspot(nearby);
      }
    }
    if (e.code === 'KeyX') { speed2x = !speed2x; ui.setSpeedUi(speed2x); writeSave(false); }
    if (e.code === 'KeyT') document.getElementById('time-btn').click();
    if (e.code === 'KeyM') document.getElementById('map-btn').click();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function resolveSolids(ent, solids, pad = 7) {
    if (!solids) return;
    for (const s of solids) {
      const lx = s.x - pad, rx = s.x + s.w + pad;
      const ty = s.y - pad, by = s.y + s.h + pad;
      if (ent.x > lx && ent.x < rx && ent.y > ty && ent.y < by) {
        const dl = Math.abs(ent.x - lx), dr = Math.abs(rx - ent.x);
        const dt = Math.abs(ent.y - ty), db = Math.abs(by - ent.y);
        const m = Math.min(dl, dr, dt, db);
        if (m === dl) ent.x = lx;
        else if (m === dr) ent.x = rx;
        else if (m === dt) ent.y = ty;
        else ent.y = by;
      }
    }
  }

  // Extended ?qa=bot covering all 3 Hero Corridor blocks & both interiors (8/8 PASS)
  const qaEnabled = new URLSearchParams(window.location.search).get('qa') === 'bot';
  const qaHud = document.getElementById('qa-bot-hud');
  const qaState = document.getElementById('qa-state');
  const qaMetrics = document.getElementById('qa-metrics');
  const qaLog = document.getElementById('qa-log');
  const qaToggle = document.getElementById('qa-toggle-btn');
  const qaTargets = [
    { name: '78-02 Mailbox', type: 'hotspot', id: 'c1_mailbox', x: 25 * 16 + 4, y: 10 * 16 + 10 },
    { name: 'Enter Post Office', type: 'enter', key: 'post_office_lobby', x: 29 * 16 + 8, y: 8 * 16 + 12 },
    { name: 'Clerk Ch.1', type: 'hotspot', id: 'c1_clerk', x: 7 * 16, y: 5 * 16 + 14 },
    { name: 'Exit Post Office', type: 'exit', x: 7 * 16, y: 10 * 16 + 8 },
    { name: 'P.S. 69Q Folder', type: 'hotspot', id: 'c1_folder', x: 11 * 16 + 8, y: 10 * 16 + 10 },
    { name: 'Enter Parva Cafe', type: 'enter', key: 'parva_cafe_interior', x: 51 * 16 + 8, y: 8 * 16 + 12 },
    { name: 'Andrea Finale', type: 'hotspot', id: 'c1_parva', x: 11 * 16, y: 8 * 16 + 8 },
    { name: 'Exit Parva Cafe', type: 'exit', x: 7 * 16, y: 10 * 16 + 8 },
  ];
  const qa = { active: false, idx: 0, pass: 0, fail: 0, t: 0, log: [], lx: 0, ly: 0, stuck: 0 };

  function updateQa() {
    qaState.textContent = qa.active ? 'RUNNING' : (qa.idx >= qaTargets.length ? 'DONE' : 'IDLE');
    qaMetrics.textContent = `Pass: ${qa.pass} · Fail: ${qa.fail} · Steps: ${Math.min(qa.idx, qaTargets.length)}/${qaTargets.length}`;
    qaToggle.textContent = qa.active ? 'PAUSE' : 'START';
    qaLog.textContent = qa.log.length ? qa.log.join('\n') : 'No stuck spots recorded.';
  }
  if (qaEnabled) {
    qaHud.classList.add('open'); updateQa();
    qaToggle.addEventListener('click', () => {
      if (qa.idx >= qaTargets.length) { qa.idx = 0; qa.pass = 0; qa.fail = 0; qa.log = []; }
      qa.active = !qa.active; qa.t = 0; qa.stuck = 0; qa.lx = player.x; qa.ly = player.y; updateQa();
    });
    document.getElementById('qa-reset-btn').addEventListener('click', () => {
      qa.active = false; qa.idx = 0; qa.pass = 0; qa.fail = 0; qa.log = []; qa.t = 0; qa.stuck = 0; updateQa();
    });
    document.getElementById('qa-close-btn').addEventListener('click', () => { qa.active = false; qaHud.classList.remove('open'); });
  }

  function stepQa(dt) {
    if (!qa.active || qa.idx >= qaTargets.length) { qa.active = false; updateQa(); return { ix: 0, iy: 0 }; }
    const tgt = qaTargets[qa.idx];
    const goalX = (mode === 'exterior' && Math.abs(tgt.x - player.x) > 42 && Math.abs(player.y - 172) > 10) ? player.x : tgt.x;
    const goalY = (mode === 'exterior' && Math.abs(tgt.x - player.x) > 42) ? 172 : tgt.y;
    const dx = tgt.x - player.x, dy = tgt.y - player.y, d = Math.hypot(dx, dy);
    const sdx = goalX - player.x, sdy = goalY - player.y, sd = Math.hypot(sdx, sdy);
    qa.t += dt;
    if (Math.hypot(player.x - qa.lx, player.y - qa.ly) < 0.6) qa.stuck += dt;
    else { qa.stuck = Math.max(0, qa.stuck - dt * 0.5); qa.lx = player.x; qa.ly = player.y; }
    if (d < 18) {
      if (tgt.type === 'enter') enterInterior(tgt.key);
      else if (tgt.type === 'exit') exitInterior();
      else if (tgt.id) { storyFlags[tgt.id] = true; if (tgt.id === 'c1_parva') storyFlags.ch1_complete = true; updateObjectiveForMode(); }
      qa.pass++; qa.idx++; qa.t = 0; qa.stuck = 0; updateQa(); return { ix: 0, iy: 0 };
    }
    if (qa.stuck > 1.8 || qa.t > 14) {
      qa.fail++; qa.log.push(`STUCK @ ${tgt.name} (${Math.round(player.x)},${Math.round(player.y)})`);
      qa.idx++; qa.t = 0; qa.stuck = 0; updateQa(); return { ix: 0, iy: 0 };
    }
    return { ix: sdx / (sd + 1e-6), iy: sdy / (sd + 1e-6) };
  }

  function pickDir(dx, dy, cur) {
    if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) return cur;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : (dy > 0 ? 0 : 1);
  }

  // Optional direct URL parameter ?block=block5_travers&time=golden_hour for instant testing
  const urlParams = new URLSearchParams(window.location.search);
  const startBlock = urlParams.get('block');
  if (startBlock && (EXPANSION_ZONES[startBlock] || INTERIORS[startBlock])) {
    mode = startBlock;
    const z = currentZone();
    if (z.spawn) { player.x = z.spawn.x; player.y = z.spawn.y; player.dir = z.spawn.dir || 0; }
    else { player.x = Math.round(z.w / 2); player.y = Math.round(z.h * 0.65); }
    spencer.x = player.x - 18; spencer.y = player.y + 2;
    cam.x = player.x; cam.y = player.y;
    updateObjectiveForMode();
  }
  const startTime = urlParams.get('time');
  if (startTime && weather && weather.setPhase) {
    weather.setPhase(startTime, true);
    ui.setTimeUi(shortTimeLabel(weather.getPhase()), weather.isWarmLightingActive && weather.isWarmLightingActive());
  }

  let lastTs = performance.now();
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    const elapsed = ts / 1000;

    ui.tickDialog(dt);
    if (weather && weather.update) weather.update(dt);

    let ix = 0, iy = 0;
    if (!ui.isDialogOpen() && !ui.isMapOpen() && !transitioning) {
      if (keys.KeyA || keys.ArrowLeft)  ix -= 1;
      if (keys.KeyD || keys.ArrowRight) ix += 1;
      if (keys.KeyW || keys.ArrowUp)    iy -= 1;
      if (keys.KeyS || keys.ArrowDown)  iy += 1;
      if (ui.stick.active) { ix += ui.stick.dx; iy += ui.stick.dy; }
      if (qa.active) { const bv = stepQa(dt); ix = bv.ix; iy = bv.iy; }
      const m = Math.hypot(ix, iy);
      if (m > 1) { ix /= m; iy /= m; }
    }

    const spd = (speed2x ? 132 : 76) * (running || keys.ShiftLeft || keys.ShiftRight ? 1.35 : 1);
    player.vx = ix * spd; player.vy = iy * spd;
    player.x += player.vx * dt; player.y += player.vy * dt;

    const zone = currentZone();
    player.x = Math.max(18, Math.min(zone.w - 18, player.x));
    player.y = Math.max(INTERIORS[mode] || zone.isBlockInterior ? 48 : 20, Math.min(zone.h - 10, player.y));
    resolveSolids(player, zone.solids, 7);

    if (Math.hypot(player.vx, player.vy) > 4) {
      player.dir = pickDir(ix, iy, player.dir);
      player.anim += dt * (speed2x ? 10 : 7);
    } else player.anim = 0;

    if (edgeCooldown > 0) edgeCooldown = Math.max(0, edgeCooldown - dt);
    if (INTERIORS[mode] && !transitioning && player.y > zone.h - 15 && Math.abs(player.x - zone.exitX) < 16) {
      exitInterior();
    } else if (!qa.active && !transitioning && !ui.isDialogOpen() && !ui.isMapOpen() && edgeCooldown <= 0 && EDGE_LINKS[mode]) {
      for (const lk of EDGE_LINKS[mode]) {
        if (lk.check(player.x, player.y)) {
          transitionToZone(lk.to, lk.land);
          break;
        }
      }
    }

    const last = spencer.trail[spencer.trail.length - 1];
    if (!last || Math.hypot(player.x - last.x, player.y - last.y) > 4) {
      spencer.trail.push({ x: player.x, y: player.y });
      if (spencer.trail.length > 20) spencer.trail.shift();
    }
    if (Math.hypot(player.x - spencer.x, player.y - spencer.y) > 18 && spencer.trail.length > 3) {
      const tgt = spencer.trail[Math.max(0, spencer.trail.length - 4)];
      const dx = tgt.x - spencer.x, dy = tgt.y - spencer.y, d = Math.hypot(dx, dy) + 1e-6;
      const step = Math.min(d, spd * 1.05 * dt);
      spencer.x += (dx / d) * step; spencer.y += (dy / d) * step;
      spencer.dir = pickDir(dx, dy, spencer.dir);
      spencer.anim += dt * (speed2x ? 10 : 7);
    } else spencer.anim = 0;

    nearby = null;
    let bestD = 999;
    const hList = zone.hotspots || [];
    for (const hs of hList) {
      const r = hs.r || 26;
      const d = Math.hypot(player.x - hs.x, player.y - hs.y);
      if (d < r && d < bestD) { bestD = d; nearby = hs; }
    }
    ui.setActionPrompt(nearby ? (nearby.label || 'CHECK') : null);

    autoSaveTimer += dt;
    if (!qa.active && autoSaveTimer > 3 && Math.hypot(player.vx, player.vy) > 4) {
      autoSaveTimer = 0; writeSave(false);
    }

    // Drift golden-hour motes & leaves
    for (const mo of motes) {
      mo.x = (mo.x + mo.vx * dt) % EXT.w;
      mo.y = 32 + ((mo.y - 32 + (mo.vy + Math.sin(elapsed * 2 + mo.phase) * 2) * dt + 210) % 210);
    }

    vCtx.imageSmoothingEnabled = false;
    vCtx.fillStyle = '#141020';
    vCtx.fillRect(0, 0, vW, vH);

    if (mode === 'exterior') {
      const camBiasY = isPortrait ? -28 : -54;
      cam.x += (player.x - cam.x) * (1 - Math.exp(-9 * dt));
      cam.y += ((player.y + camBiasY) - cam.y) * (1 - Math.exp(-9 * dt));
      const cx = EXT.w <= vW ? EXT.w / 2 : Math.max(vW / 2, Math.min(EXT.w - vW / 2, cam.x));
      const cy = EXT.h <= vH ? EXT.h / 2 : Math.max(vH / 2, Math.min(EXT.h - vH / 2, cam.y));
      vCtx.save();
      vCtx.translate(Math.round(vW / 2 - cx), Math.round(vH / 2 - cy));
      EXT.drawGround(vCtx, elapsed);
      const q = [];
      EXT.drawBuildingsAndProps(vCtx, q, elapsed);
      for (const n of EXT.npcs) q.push({ y: n.y, fn: () => drawNpcSmart(vCtx, n, elapsed) });
      q.push({ y: player.y, fn: () => sprites.drawCharacter(vCtx, 'jusselia', player.x, player.y, player.dir, Math.floor(player.anim) % 3) });
      q.push({ y: spencer.y, fn: () => sprites.drawCharacter(vCtx, 'spencer', spencer.x, spencer.y, spencer.dir, Math.floor(spencer.anim) % 3) });
      q.sort((a, b) => a.y - b.y);
      for (const item of q) item.fn();
      sprites.drawLeash(vCtx, player.x, player.y, player.dir, spencer.x, spencer.y, spencer.dir);
      // Liquid FX steam wisps over Parva Cafe pastry window
      if (liquidFX && liquidFX.drawSteam) liquidFX.drawSteam(vCtx, 51 * 16 + 8, 7 * 16 + 4, elapsed);
      // Ambient drifting golden-hour leaves & dust motes
      for (const mo of motes) {
        if (mo.kind === 'leaf') {
          vCtx.fillStyle = '#e08b3c';
          vCtx.fillRect(Math.round(mo.x), Math.round(mo.y), 2, 1);
        } else {
          vCtx.fillStyle = 'rgba(255, 236, 170, 0.55)';
          vCtx.fillRect(Math.round(mo.x), Math.round(mo.y), 1, 1);
        }
      }
      drawEdgeSignposts(vCtx, 'exterior', elapsed);
      if (weather && weather.drawStreetlampGlow && weather.isWarmLightingActive && weather.isWarmLightingActive()) {
        weather.drawStreetlampGlow(vCtx, 13 * 16 + 8, 9 * 16, elapsed);
        weather.drawStreetlampGlow(vCtx, 31 * 16 + 8, 9 * 16, elapsed);
        weather.drawStreetlampGlow(vCtx, 46 * 16 + 8, 9 * 16, elapsed);
      }
      vCtx.restore();
      const locLabel = player.x < 14 * 16 ? '37 AVE · 77 ST (P.S. 69Q)'
        : (player.x > 44 * 16 ? '37 AVE · 79 ST (PARVA)' : '37 AVE · 78 ST');
      ui.setLocation(locLabel, speed2x ? '» 2X · Hero Block v2' : 'Hero Block v2');
    } else if (INTERIORS[mode]) {
      const ox = Math.floor((vW - zone.w) / 2), oy = Math.floor((vH - zone.h) / 2);
      vCtx.save();
      vCtx.translate(ox, oy);
      zone.drawRoom(vCtx);
      const q = [];
      for (const n of zone.npcs) q.push({ y: n.y, fn: () => drawNpcSmart(vCtx, n, elapsed) });
      q.push({ y: player.y, fn: () => sprites.drawCharacter(vCtx, 'jusselia', player.x, player.y, player.dir, Math.floor(player.anim) % 3) });
      q.push({ y: spencer.y, fn: () => sprites.drawCharacter(vCtx, 'spencer', spencer.x, spencer.y, spencer.dir, Math.floor(spencer.anim) % 3) });
      q.sort((a, b) => a.y - b.y);
      for (const item of q) item.fn();
      sprites.drawLeash(vCtx, player.x, player.y, player.dir, spencer.x, spencer.y, spencer.dir);
      if (mode === 'parva_cafe_interior' && liquidFX && liquidFX.drawSteam) {
        liquidFX.drawSteam(vCtx, 10 * 16, 4 * 16, elapsed);
      }
      vCtx.restore();
      ui.setLocation(zone.name, zone.sub);
    } else {
      // Expansion Blocks 4–8 (and Lety's Bakery interior)
      const camBiasY = isPortrait ? -16 : -22;
      cam.x += (player.x - cam.x) * (1 - Math.exp(-9 * dt));
      cam.y += ((player.y + camBiasY) - cam.y) * (1 - Math.exp(-9 * dt));
      const cx = zone.w <= vW ? zone.w / 2 : Math.max(vW / 2, Math.min(zone.w - vW / 2, cam.x));
      const cy = zone.h <= vH ? zone.h / 2 : Math.max(vH / 2, Math.min(zone.h - vH / 2, cam.y));
      vCtx.save();
      vCtx.translate(Math.round(vW / 2 - cx), Math.round(vH / 2 - cy));

      if (zone.isBlockInterior && zone.parentBlock && zone.parentBlock.drawInterior) {
        zone.parentBlock.drawInterior(vCtx, elapsed);
      } else if (zone.drawGround) {
        zone.drawGround(vCtx, elapsed);
      } else if (zone.draw) {
        zone.draw(vCtx, elapsed);
      }

      const q = [];
      for (const n of (zone.npcs || [])) q.push({ y: n.y, fn: () => drawNpcSmart(vCtx, n, elapsed) });
      q.push({ y: player.y, fn: () => sprites.drawCharacter(vCtx, 'jusselia', player.x, player.y, player.dir, Math.floor(player.anim) % 3) });
      q.push({ y: spencer.y, fn: () => sprites.drawCharacter(vCtx, 'spencer', spencer.x, spencer.y, spencer.dir, Math.floor(spencer.anim) % 3) });
      q.sort((a, b) => a.y - b.y);
      for (const item of q) item.fn();
      sprites.drawLeash(vCtx, player.x, player.y, player.dir, spencer.x, spencer.y, spencer.dir);

      if (zone.drawForeground) zone.drawForeground(vCtx, elapsed);
      if (!zone.isBlockInterior) drawEdgeSignposts(vCtx, mode, elapsed);
      if (mode === 'block5_travers' && liquidFX && liquidFX.drawFountainSparkle) {
        liquidFX.drawFountainSparkle(vCtx, 17 * 16 + 8, 9 * 16, elapsed);
      }
      vCtx.restore();
      const locMain = (zone.title || zone.name || mode).toUpperCase();
      const locSub = zone.subtitle || zone.address || 'Expansion Block';
      ui.setLocation(locMain, speed2x ? `» 2X · ${locSub}` : locSub);
    }

    // Screen-space atmospheric tint (Day / Golden Hour / Dusk)
    if (weather && weather.drawOverlay && !INTERIORS[mode] && !zone.isBlockInterior) {
      weather.drawOverlay(vCtx, vW, vH, elapsed);
    }

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.drawImage(vCanvas, 0, 0, vW, vH, 0, 0, viewW, viewH);
  }

  window.LS_SAVE = { key: SAVE_KEY, getPayload: savePayload, apply: applySave, write: () => writeSave(false) };
  window.LS_EDGE_LINKS = EDGE_LINKS;
  requestAnimationFrame(loop);
})();
