/* Lina Siete Stories v2 — Core 60 FPS Engine (Purple Leash + Full ?qa=bot Lobby & Hotspot Tests) */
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

  let audioCtx = null, bgmOn = false, bgmTimer = null;
  function ensureAudio() {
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
  function sfxSelect() { ensureAudio(); beep(520, 0.05, 0.03); }
  function sfxDoor() { ensureAudio(); beep(340, 0.07, 0.035); setTimeout(() => beep(480, 0.08, 0.03), 65); }

  const sprites = window.LinaSprites.createSpriteLoader();
  const EXT = window.LinaWorldV2.EXTERIOR;
  const LOBBY = window.LinaWorldV2.LOBBY;

  let mode = 'exterior';
  let speed2x = false;
  let running = false;
  let transitioning = false;
  let storyFlags = {};
  const player = { x: EXT.spawn.x, y: EXT.spawn.y, dir: EXT.spawn.dir, anim: 0, vx: 0, vy: 0 };
  const spencer = { x: player.x - 18, y: player.y + 2, dir: 0, anim: 0, trail: [] };
  const cam = { x: player.x, y: player.y };
  let nearby = null;
  let autoSaveTimer = 0;

  function savePayload() {
    return { version: 2, savedAt: new Date().toISOString(), mode, x: Math.round(player.x), y: Math.round(player.y), dir: player.dir, speed2x, storyFlags };
  }
  function writeSave(showMsg) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(savePayload()));
      if (showMsg) ui.setSaveStatus('Saved offline!');
      return true;
    } catch (e) {
      if (showMsg) ui.setSaveStatus('Save unavailable', false);
      return false;
    }
  }
  function applySave(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.x !== 'number' || typeof raw.y !== 'number') return false;
    mode = raw.mode === 'interior' ? 'interior' : 'exterior';
    const zone = mode === 'interior' ? LOBBY : EXT;
    player.x = Math.max(18, Math.min(zone.w - 18, raw.x));
    player.y = Math.max(48, Math.min(zone.h - 10, raw.y));
    player.dir = Number.isInteger(raw.dir) ? Math.max(0, Math.min(3, raw.dir)) : 0;
    spencer.x = player.x - 18; spencer.y = player.y + 2; spencer.trail = [];
    cam.x = player.x; cam.y = player.y;
    speed2x = !!raw.speed2x;
    storyFlags = (raw.storyFlags && typeof raw.storyFlags === 'object' && !Array.isArray(raw.storyFlags)) ? { ...raw.storyFlags } : {};
    ui.setSpeedUi(speed2x);
    ui.setObjective(window.LinaStoryCh1.getObjective(storyFlags));
    return true;
  }

  function enterLobby() {
    if (transitioning) return;
    sfxDoor(); transitioning = true; fadeEl.classList.add('on');
    setTimeout(() => {
      mode = 'interior';
      player.x = LOBBY.exitX; player.y = LOBBY.exitY - 18; player.dir = 1;
      spencer.x = player.x - 18; spencer.y = player.y + 2; spencer.trail = [];
      fadeEl.classList.remove('on'); transitioning = false; writeSave(false);
    }, 180);
  }
  function exitLobby() {
    if (transitioning) return;
    sfxDoor(); transitioning = true; fadeEl.classList.add('on');
    setTimeout(() => {
      mode = 'exterior';
      player.x = 29 * 16 + 8; player.y = 9 * 16 + 6; player.dir = 0;
      spencer.x = player.x - 18; spencer.y = player.y + 2; spencer.trail = [];
      cam.x = player.x; cam.y = player.y;
      fadeEl.classList.remove('on'); transitioning = false; writeSave(false);
    }, 180);
  }

  function triggerHotspot(id) {
    window.LinaStoryCh1.handleHotspot(id, storyFlags, (k, v) => {
      storyFlags[k] = v; ui.setObjective(window.LinaStoryCh1.getObjective(storyFlags)); writeSave(false);
    }, ui.openDialog);
  }

  const ui = window.LinaUIV2.initUI({
    sfxSelect,
    getState: () => ({ mode, player }),
    onToggleSpeed: () => { sfxSelect(); speed2x = !speed2x; ui.setSpeedUi(speed2x); writeSave(false); },
    onToggleBgm: () => {
      ensureAudio(); sfxSelect(); bgmOn = !bgmOn; ui.setBgmUi(bgmOn);
      if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
      if (bgmOn) {
        const notes = [262, 330, 392, 440, 392, 330, 294, 392];
        let ni = 0;
        bgmTimer = setInterval(() => { if (bgmOn) beep(notes[ni++ % notes.length], 0.14, 0.015); }, 320);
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
      if (w.mode === 'interior') enterLobby();
      else {
        mode = 'exterior'; player.x = w.x; player.y = w.y; player.dir = 0;
        spencer.x = player.x - 18; spencer.y = player.y + 2; spencer.trail = [];
        cam.x = player.x; cam.y = player.y; writeSave(false);
      }
    },
    onAction: () => {
      if (!nearby) return;
      if (nearby.interior) { enterLobby(); return; }
      if (nearby.exit) { exitLobby(); return; }
      triggerHotspot(nearby.id);
    },
    onRun: (v) => { running = v; },
  });

  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) applySave(JSON.parse(saved));
  } catch (e) { ui.setSaveStatus('Ignored corrupt save', false); }
  ui.setObjective(window.LinaStoryCh1.getObjective(storyFlags));

  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'Enter') {
      if (ui.isDialogOpen()) ui.advanceDialog();
      else if (nearby) {
        if (nearby.interior) enterLobby();
        else if (nearby.exit) exitLobby();
        else triggerHotspot(nearby.id);
      }
    }
    if (e.code === 'KeyX') { speed2x = !speed2x; ui.setSpeedUi(speed2x); writeSave(false); }
    if (e.code === 'KeyM') document.getElementById('map-btn').click();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function resolveSolids(ent, solids, pad = 7) {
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

  // Extended ?qa=bot: walks hotspots, tests lobby enter/exit, and verifies Chapter 1 triggers!
  const qaEnabled = new URLSearchParams(window.location.search).get('qa') === 'bot';
  const qaHud = document.getElementById('qa-bot-hud');
  const qaState = document.getElementById('qa-state');
  const qaMetrics = document.getElementById('qa-metrics');
  const qaLog = document.getElementById('qa-log');
  const qaToggle = document.getElementById('qa-toggle-btn');
  const qaTargets = [
    { name: '78-02 Mailbox', type: 'hotspot', id: 'c1_mailbox', x: 25 * 16 + 4, y: 10 * 16 + 10 },
    { name: 'Enter Lobby',   type: 'enter_lobby', x: 29 * 16 + 8, y: 8 * 16 + 12 },
    { name: 'Clerk Ch.1',    type: 'lobby_clerk', id: 'c1_clerk', x: 7 * 16, y: 5 * 16 + 14 },
    { name: 'Exit Lobby',    type: 'exit_lobby',  x: 7 * 16, y: 10 * 16 + 8 },
    { name: 'P.S. 69Q Folder', type: 'hotspot', id: 'c1_folder', x: 11 * 16 + 8, y: 10 * 16 + 10 },
    { name: 'Andrea / Parva',  type: 'hotspot', id: 'c1_parva',  x: 38 * 16, y: 10 * 16 + 10 },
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
    const dx = tgt.x - player.x, dy = tgt.y - player.y, d = Math.hypot(dx, dy);
    qa.t += dt;
    if (Math.hypot(player.x - qa.lx, player.y - qa.ly) < 0.6) qa.stuck += dt;
    else { qa.stuck = Math.max(0, qa.stuck - dt * 0.5); qa.lx = player.x; qa.ly = player.y; }
    if (d < 18) {
      if (tgt.type === 'enter_lobby') enterLobby();
      else if (tgt.type === 'exit_lobby') exitLobby();
      else if (tgt.id) { storyFlags[tgt.id] = true; ui.setObjective(window.LinaStoryCh1.getObjective(storyFlags)); }
      qa.pass++; qa.idx++; qa.t = 0; qa.stuck = 0; updateQa();
      return { ix: 0, iy: 0 };
    }
    if (qa.stuck > 1.8 || qa.t > 10) {
      qa.fail++; qa.log.push(`STUCK @ ${tgt.name} (${Math.round(player.x)},${Math.round(player.y)})`);
      qa.idx++; qa.t = 0; qa.stuck = 0; updateQa();
      return { ix: 0, iy: 0 };
    }
    return { ix: dx / (d + 1e-6), iy: dy / (d + 1e-6) };
  }

  function pickDir(dx, dy, cur) {
    if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) return cur;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : (dy > 0 ? 0 : 1);
  }

  let lastTs = performance.now();
  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    const elapsed = ts / 1000;

    ui.tickDialog(dt);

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

    const zone = mode === 'interior' ? LOBBY : EXT;
    player.x = Math.max(18, Math.min(zone.w - 18, player.x));
    player.y = Math.max(mode === 'interior' ? 48 : 20, Math.min(zone.h - 10, player.y));
    resolveSolids(player, zone.solids, 7);

    if (Math.hypot(player.vx, player.vy) > 4) {
      player.dir = pickDir(ix, iy, player.dir);
      player.anim += dt * (speed2x ? 10 : 7);
    } else player.anim = 0;

    if (mode === 'interior' && !transitioning && player.y > LOBBY.h - 15 && Math.abs(player.x - LOBBY.exitX) < 16) {
      exitLobby();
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
    for (const hs of zone.hotspots) {
      const d = Math.hypot(player.x - hs.x, player.y - hs.y);
      if (d < hs.r && d < bestD) { bestD = d; nearby = hs; }
    }
    ui.setActionPrompt(nearby ? nearby.label : null);

    autoSaveTimer += dt;
    if (!qa.active && autoSaveTimer > 3 && Math.hypot(player.vx, player.vy) > 4) {
      autoSaveTimer = 0; writeSave(false);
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
      for (const n of EXT.npcs) q.push({ y: n.y, fn: () => sprites.drawNpc(vCtx, n.x, n.y, n, elapsed) });
      q.push({ y: player.y, fn: () => sprites.drawCharacter(vCtx, 'jusselia', player.x, player.y, player.dir, Math.floor(player.anim) % 3) });
      q.push({ y: spencer.y, fn: () => sprites.drawCharacter(vCtx, 'spencer', spencer.x, spencer.y, spencer.dir, Math.floor(spencer.anim) % 3) });
      q.sort((a, b) => a.y - b.y);
      for (const item of q) item.fn();
      // Dynamic curved 1px purple leash between Jusselia's hand & Spencer's collar
      sprites.drawLeash(vCtx, player.x, player.y, player.dir, spencer.x, spencer.y, spencer.dir);
      vCtx.restore();
      const locLabel = player.x < 14 * 16 ? '37 AVE · 77 ST (P.S. 69Q)' : '37 AVE · 78 ST';
      ui.setLocation(locLabel, speed2x ? '» 2X · Hero Block v2' : 'Hero Block v2');
    } else {
      const ox = Math.floor((vW - LOBBY.w) / 2), oy = Math.floor((vH - LOBBY.h) / 2);
      vCtx.save();
      vCtx.translate(ox, oy);
      LOBBY.drawRoom(vCtx);
      const q = [];
      for (const n of LOBBY.npcs) q.push({ y: n.y, fn: () => sprites.drawNpc(vCtx, n.x, n.y, n, elapsed) });
      q.push({ y: player.y, fn: () => sprites.drawCharacter(vCtx, 'jusselia', player.x, player.y, player.dir, Math.floor(player.anim) % 3) });
      q.push({ y: spencer.y, fn: () => sprites.drawCharacter(vCtx, 'spencer', spencer.x, spencer.y, spencer.dir, Math.floor(spencer.anim) % 3) });
      q.sort((a, b) => a.y - b.y);
      for (const item of q) item.fn();
      sprites.drawLeash(vCtx, player.x, player.y, player.dir, spencer.x, spencer.y, spencer.dir);
      vCtx.restore();
      ui.setLocation(LOBBY.name, LOBBY.sub);
    }

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.drawImage(vCanvas, 0, 0, vW, vH, 0, 0, viewW, viewH);
  }

  requestAnimationFrame(loop);
})();
