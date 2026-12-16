(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const stageWrap = document.getElementById('stage-wrap');
  const soundBtnModal = document.getElementById('sound-btn-modal');
  let cw = 1280, ch = 720;
  function syncCanvasSize() {
    if (!stageWrap) return;
    const r = stageWrap.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const aspect = r.width / r.height;
    if (aspect >= 1.2) {
      cw = 1280; ch = Math.round(1280 / aspect);
    } else {
      cw = 720; ch = Math.round(720 / aspect);
    }
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
  }
  syncCanvasSize();
  window.addEventListener('resize', syncCanvasSize);

  // Direct touch-and-drag virtual joystick on the canvas
  const joy = { active: false, id: null, ox: 0, oy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };
  function canvasPt(touch) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (touch.clientX - r.left) * (cw / r.width),
      y: (touch.clientY - r.top) * (ch / r.height)
    };
  }
  canvas.addEventListener('touchstart', (e) => {
    if (titleActive || anyModalOpen() || dialogueEl.style.display === 'flex') return;
    e.preventDefault();
    const t = e.changedTouches[0];
    const p = canvasPt(t);
    joy.active = true; joy.id = t.identifier;
    joy.ox = p.x; joy.oy = p.y; joy.cx = p.x; joy.cy = p.y;
    joy.dx = 0; joy.dy = 0;
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    if (!joy.active) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) {
        const p = canvasPt(t);
        const rx = p.x - joy.ox, ry = p.y - joy.oy;
        const dist = Math.hypot(rx, ry);
        const maxR = 64;
        if (dist > 8) {
          joy.dx = rx / Math.max(dist, maxR);
          joy.dy = ry / Math.max(dist, maxR);
          const clamp = Math.min(dist, maxR);
          joy.cx = joy.ox + (rx / dist) * clamp;
          joy.cy = joy.oy + (ry / dist) * clamp;
        } else {
          joy.dx = 0; joy.dy = 0; joy.cx = joy.ox; joy.cy = joy.oy;
        }
      }
    }
  }, { passive: false });
  const endJoy = (e) => {
    if (!joy.active) return;
    for (const t of e.changedTouches) {
      if (t.identifier === joy.id) {
        joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0;
      }
    }
  };
  canvas.addEventListener('touchend', endJoy, { passive: false });
  canvas.addEventListener('touchcancel', endJoy, { passive: false });

  function drawJoystick() {
    if (!joy.active) return;
    ctx.save();
    ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 44, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(25, 20, 34, 0.35)'; ctx.fill();
    ctx.strokeStyle = 'rgba(244, 193, 93, 0.72)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(joy.cx, joy.cy, 19, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 193, 93, 0.85)'; ctx.fill();
    ctx.restore();
  }

  const locName = document.getElementById('loc-name');
  const promptChip = document.getElementById('prompt-chip');
  const toastEl = document.getElementById('toast');
  const dialogueEl = document.getElementById('dialogue');
  const dialoguePortrait = document.getElementById('dialogue-portrait');
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const muralModal = document.getElementById('mural-modal');
  const muralClose = document.getElementById('mural-close');
  const caseModal = document.getElementById('case-modal');
  const caseBtn = document.getElementById('case-btn');
  const caseTitle = document.getElementById('case-title');
  const caseObjective = document.getElementById('case-objective');
  const clueList = document.getElementById('clue-list');
  const chGrid = document.getElementById('ch-grid');
  const caseClose = document.getElementById('case-close');
  const caseReset = document.getElementById('case-reset');
  const finaleModal = document.getElementById('finale-modal');
  const finaleTitle = document.getElementById('finale-title');
  const finaleText = document.getElementById('finale-text');
  const finaleNext = document.getElementById('finale-next');
  const finaleClose = document.getElementById('finale-close');
  const mapModal = document.getElementById('map-modal');
  const mapGrid = document.getElementById('map-pins');
  const mapBtn = document.getElementById('map-btn');
  const mapClose = document.getElementById('map-close');
  const soundBtn = document.getElementById('sound-btn');
  const fadeEl = document.getElementById('fade');
  const titleScreen = document.getElementById('title-screen');
  const titlePlayBtn = document.getElementById('title-play-btn');
  const titleNewBtn = document.getElementById('title-new-btn');
  const titleTwinBtn = document.getElementById('title-twin-btn');
  const twinBtn = document.getElementById('twin-btn');
  const bikeBtn = document.getElementById('bike-btn');
  let titleActive = true;
  let mode = 'overworld'; // One seamless free-roam Queens world!
  let twinData = null;
  let onBike = false;
  const twinPlayer = { x: 1450, y: 2815, facing: 'right', moving: false, step: 0 };
  const twinSpencer = { x: 1410, y: 2822, facing: 'right', moving: false, step: 0 };

  // --- Procedural Web Audio ---
  let audioCtx = null;
  let soundOn = false;
  let windGain = null;
  let stepSoundTimer = 0;

  function initAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    const bufLen = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 0.8;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    windGain = audioCtx.createGain();
    windGain.gain.value = 0.0;
    noise.connect(filter).connect(windGain).connect(audioCtx.destination);
    noise.start();
  }

  function toggleSound() {
    initAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    soundOn = !soundOn;
    const stxt = soundOn ? 'Sound: On' : 'Sound: Off'; soundBtn.textContent = stxt; if (soundBtnModal) soundBtnModal.textContent = stxt;
    updateWindVolume();
  }

  function updateWindVolume() {
    if (!windGain || !audioCtx) return;
    const sc = sceneData && sceneData.scenes[currentScene];
    const target = soundOn && sc && sc.exterior ? 0.07 : 0.0;
    windGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.25);
  }

  function playBlip(freq = 520, dur = 0.045, vol = 0.04) {
    if (!soundOn || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  }

  function playClueChime() {
    if (!soundOn || !audioCtx) return;
    playBlip(587, 0.09, 0.05);
    setTimeout(() => playBlip(880, 0.14, 0.05), 90);
  }

  function playStep() {
    if (!soundOn || !audioCtx) return;
    playBlip(135 + Math.random() * 25, 0.035, 0.025);
  }

  soundBtn.addEventListener('click', toggleSound); if (soundBtnModal) soundBtnModal.addEventListener('click', toggleSound);

  // --- Asset Loader ---
  const imageCache = {};
  function loadImg(src) {
    if (imageCache[src]) return imageCache[src];
    const img = new Image();
    img.ready = false;
    img.onload = () => { img.ready = true; };
    img.src = src;
    imageCache[src] = img;
    return img;
  }

  const paintedWalk = loadImg('assets/jusselia_painted_walk.png');
  const spencerWalk = loadImg('assets/spencer_painted_walk.png');

  // --- 8-Chapter Campaign State (persisted in localStorage) ---
  const STORAGE_KEY = 'lina_siete_campaign_v1';
  let campaign = { activeChapter: 1, completedSteps: {}, completedChapters: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      campaign = {
        activeChapter: saved.activeChapter || 1,
        completedSteps: saved.completedSteps || {},
        completedChapters: saved.completedChapters || {}
      };
    }
  } catch (_) {}

  function saveCampaign() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign)); } catch (_) {}
  }

  function currentChapterObj() {
    if (!sceneData || !sceneData.chapters) return null;
    return sceneData.chapters.find(c => c.num === campaign.activeChapter) || sceneData.chapters[0];
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, 3200);
  }

  function updateCampaignUI() {
    const ch = currentChapterObj();
    if (!ch) return;
    const doneSteps = ch.steps.filter(s => campaign.completedSteps[s.id]).length;
    const isDone = Boolean(campaign.completedChapters[ch.num]);

    caseBtn.textContent = 'Stories';
    if (isDone) caseBtn.classList.add('case-ready');
    else caseBtn.classList.remove('case-ready');

    caseTitle.textContent = `Chapter ${ch.num} · ${ch.title}`;
    caseObjective.textContent = ch.summary;

    clueList.innerHTML = '';
    for (const s of ch.steps) {
      const found = Boolean(campaign.completedSteps[s.id]);
      const li = document.createElement('li');
      li.className = 'clue-item' + (found ? ' found' : '');
      li.textContent = `${found ? '✓ ' : '○ '}${s.label}`;
      clueList.appendChild(li);
    }

    chGrid.innerHTML = '';
    for (const c of sceneData.chapters) {
      const btn = document.createElement('button');
      const done = Boolean(campaign.completedChapters[c.num]);
      btn.className = 'ch-chip' + (c.num === ch.num ? ' active' : '') + (done ? ' done' : '');
      btn.textContent = `Ch. ${c.num}${done ? ' ✓' : ''}`;
      btn.onclick = () => jumpToChapter(c.num);
      chGrid.appendChild(btn);
    }
  }

  function jumpToChapter(num) {
    const ch = sceneData.chapters.find(c => c.num === num);
    if (!ch) return;
    campaign.activeChapter = num;
    saveCampaign();
    updateCampaignUI();
    caseModal.style.display = 'none';
    finaleModal.style.display = 'none';
    transitionScene(ch.startScene, ch.startPos.x, ch.startPos.y, ch.startPos.facing);
    showToast(`Chapter ${ch.num}: ${ch.title}`);
  }

  function hotspotActiveStepId(h) {
    const ch = currentChapterObj();
    if (!ch) return null;
    const candidates = h.stepIds ? h.stepIds : (h.stepId ? [h.stepId] : []);
    for (const sid of candidates) {
      if (ch.steps.some(s => s.id === sid) && !campaign.completedSteps[sid]) return sid;
    }
    return null;
  }

  function completeStep(stepId) {
    const ch = currentChapterObj();
    if (!ch || !stepId || campaign.completedSteps[stepId]) return;
    campaign.completedSteps[stepId] = true;
    saveCampaign();
    playClueChime();

    const allDone = ch.steps.every(s => campaign.completedSteps[s.id]);
    if (allDone) {
      campaign.completedChapters[ch.num] = true;
      saveCampaign();
      updateCampaignUI();
      finaleTitle.textContent = ch.num === 8
        ? 'Lina Siete Stories Complete!'
        : `Chapter ${ch.num} Complete · ${ch.title}`;
      finaleText.textContent = ch.completeText;
      if (ch.num < 8) {
        const nextCh = sceneData.chapters.find(c => c.num === ch.num + 1);
        finaleNext.style.display = 'inline-block';
        finaleNext.textContent = `Start Ch. ${nextCh.num}: ${nextCh.title} ▸`;
        finaleNext.onclick = () => jumpToChapter(nextCh.num);
      } else {
        finaleNext.style.display = 'none';
      }
      finaleModal.style.display = 'flex';
    } else {
      updateCampaignUI();
      const doneCount = ch.steps.filter(s => campaign.completedSteps[s.id]).length;
      showToast(`Ch. ${ch.num} Progress (${doneCount}/${ch.steps.length}) logged!`);
    }
  }

  // --- Living-World Particles & Pigeons ---
  const leaves = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 97) % 1280, y: (i * 53) % 680,
    vx: 26 + (i % 4) * 9, vy: 14 + (i % 3) * 6,
    rot: i * 0.7, vrot: 1.4 + (i % 3) * 0.6, phase: i * 1.1,
    color: i % 3 === 0 ? '#E89B3C' : (i % 3 === 1 ? '#D46B34' : '#F2C96B'),
    w: 7 + (i % 3) * 2, h: 4 + (i % 2)
  }));

  const motes = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 61) % 1280, y: 90 + (i * 41) % 560,
    vx: 8 + (i % 4) * 4, vy: 3 + (i % 3) * 2,
    size: i % 3 === 0 ? 4 : 2.5, phase: i * 0.85
  }));

  const puffs = [];
  const pigeons = [
    { x: 420, y: 618, dir: 1, peck: 0, fly: 0, baseY: 618 },
    { x: 860, y: 626, dir: -1, peck: 1.7, fly: 0, baseY: 626 }
  ];

  function updatePigeons(dt, sc) {
    if (!sc.ambient || !sc.ambient.pigeons) return;
    for (const pg of pigeons) {
      pg.peck += dt * 4.5;
      if (pg.fly > 0) {
        pg.fly -= dt;
        pg.x += pg.dir * 165 * dt;
        pg.y -= 95 * dt;
        if (pg.fly <= 0 || pg.y < 120 || pg.x < -40 || pg.x > 1320) {
          pg.x = pg.dir > 0 ? 180 + Math.random() * 260 : 840 + Math.random() * 280;
          pg.y = pg.baseY;
          pg.dir = Math.random() > 0.5 ? 1 : -1;
          pg.fly = 0;
        }
      } else {
        const dPlayer = Math.hypot(player.x - pg.x, player.y - pg.y);
        const dSpencer = Math.hypot(spencer.x - pg.x, spencer.y - pg.y);
        if (dPlayer < 72 || dSpencer < 68) {
          pg.fly = 1.8;
          pg.dir = pg.x >= player.x ? 1 : -1;
          playBlip(760, 0.04, 0.018);
        } else {
          pg.x += pg.dir * 16 * dt;
          if (pg.x < 140) pg.dir = 1;
          if (pg.x > 1140) pg.dir = -1;
        }
      }
    }
  }

  function drawPigeons(sc) {
    if (!sc.ambient || !sc.ambient.pigeons) return;
    for (const pg of pigeons) {
      const px = Math.round(pg.x), py = Math.round(pg.y);
      const isFlying = pg.fly > 0;
      const flap = isFlying ? Math.sin(animTime * 28) * 6 : 0;
      const nod = !isFlying && Math.sin(pg.peck) > 0.65 ? 2 : 0;
      ctx.save();
      if (!isFlying) {
        ctx.fillStyle = 'rgba(57, 46, 64, 0.25)';
        ctx.beginPath(); ctx.ellipse(px, py + 2, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.translate(px, py);
      if (pg.dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = '#7e869c'; ctx.strokeStyle = '#392e40'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, -5, 8, 5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5e667a';
      ctx.beginPath(); ctx.ellipse(-2, -6 - Math.abs(flap) * 0.5, 6, 3.2 + Math.abs(flap) * 0.35, isFlying ? -0.45 : -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#557d72';
      ctx.beginPath(); ctx.arc(6 + nod, -9 + nod, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e89b3c';
      ctx.beginPath(); ctx.moveTo(9 + nod, -9 + nod); ctx.lineTo(13 + nod, -8 + nod); ctx.lineTo(9 + nod, -7 + nod); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function drawWindowGlow(sc) {
    if (!sc.ambient || !sc.ambient.windowGlow) return;
    const pulse = 0.09 + 0.045 * Math.sin(animTime * 1.4);
    ctx.save();
    for (const w of sc.ambient.windowGlow) {
      const cx = w.x + w.w / 2, cy = w.y + w.h / 2;
      const r = Math.max(w.w, w.h) * 0.85;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
      g.addColorStop(0, `rgba(255, 214, 128, ${pulse.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 214, 128, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(w.x - 40, w.y - 40, w.w + 80, w.h + 80);
    }
    ctx.restore();
  }

  function drawGoldenVignette() {
    ctx.save();
    const g = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
    g.addColorStop(0, 'rgba(255, 220, 150, 0)');
    g.addColorStop(1, 'rgba(38, 26, 48, 0.24)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }

  // --- Game State ---
  let sceneData = null;
  let worldMap = null;
  let currentScene = 'post_office_ext';
  let transitioning = false;
  let animTime = 0;
  const player = { x: 380, y: 585, speed: 255, facing: 'right', moving: false, step: 0 };
  const spencer = { x: 312, y: 592, speed: 238, facing: 'right', moving: false, step: 0, alert: false };
  const keys = {};

  let dialogueQueue = [];
  let activeLine = null;
  let typedChars = 0;
  let typeTimer = 0;
  let onDialogueEnd = null;

  function applySpeakerStyle(speaker) {
    const s = (speaker || '').toLowerCase();
    if (s === 'spencer') {
      dialoguePortrait.src = 'assets/spencer_portrait.png';
      dialoguePortrait.style.borderColor = '#f4c15d';
      dialogueSpeaker.style.color = '#f4c15d';
    } else if (s === 'jusselia') {
      dialoguePortrait.src = 'assets/jusselia_v3_portrait.png';
      dialoguePortrait.style.borderColor = '#ffc2d1';
      dialogueSpeaker.style.color = '#ffc2d1';
    } else {
      dialoguePortrait.src = 'assets/jusselia_v3_portrait.png';
      dialoguePortrait.style.borderColor = '#5ee389';
      dialogueSpeaker.style.color = '#5ee389';
    }
  }

  function showDialogue(lines, afterFn) {
    dialogueQueue = lines.slice();
    onDialogueEnd = afterFn || null;
    nextDialogueLine();
  }

  function nextDialogueLine() {
    if (dialogueQueue.length === 0) {
      dialogueEl.style.display = 'none';
      activeLine = null;
      if (onDialogueEnd) {
        const fn = onDialogueEnd;
        onDialogueEnd = null;
        fn();
      }
      return;
    }
    activeLine = dialogueQueue.shift();
    typedChars = 0;
    typeTimer = 0;
    dialogueSpeaker.textContent = activeLine.speaker;
    applySpeakerStyle(activeLine.speaker);
    dialogueText.textContent = '';
    dialogueEl.style.display = 'flex';
  }

  function advanceDialogue() {
    if (!activeLine) return;
    if (typedChars < activeLine.text.length) {
      typedChars = activeLine.text.length;
      dialogueText.textContent = activeLine.text;
      return;
    }
    playBlip(620, 0.04, 0.03);
    nextDialogueLine();
  }

  function snapSpencerBehindPlayer(sc) {
    const offset = player.facing === 'right' ? -66 : 66;
    spencer.x = Math.max(sc.minX, Math.min(sc.maxX, player.x + offset));
    spencer.y = Math.max(sc.minY, Math.min(sc.maxY, player.y + 6));
    spencer.facing = player.facing;
    spencer.moving = false;
    spencer.step = 0;
  }

  function transitionScene(target, x, y, facing) {
    if (transitioning || !sceneData.scenes[target]) return;
    transitioning = true;
    fadeEl.style.opacity = '1';
    setTimeout(() => {
      currentScene = target;
      const sc = sceneData.scenes[target];
      player.x = x;
      player.y = y;
      player.facing = facing || 'right';
      snapSpencerBehindPlayer(sc);
      locName.textContent = sc.label;
      loadImg(sc.bg);
      updateWindVolume();
      fadeEl.style.opacity = '0';
      setTimeout(() => { transitioning = false; }, 260);
    }, 260);
  }

  function nearestHotspot() {
    const sc = sceneData.scenes[currentScene];
    let best = null, bestD = Infinity;
    for (const h of sc.hotspots) {
      const d = Math.hypot(player.x - h.x, player.y - h.y);
      if (d < h.r && d < bestD) { best = h; bestD = d; }
    }
    return best;
  }

  function anyModalOpen() {
    return (
      mapModal.style.display === 'flex' ||
      muralModal.style.display === 'flex' ||
      caseModal.style.display === 'flex' ||
      finaleModal.style.display === 'flex'
    );
  }

  function nearestTwinPlace() {
    if (!twinData) return null;
    let best = null, bestD = Infinity;
    for (const pl of twinData.places) {
      const d = Math.hypot(twinPlayer.x - pl.x, twinPlayer.y - pl.y);
      if (d < 52 && d < bestD) { best = pl; bestD = d; }
    }
    return best;
  }

  function enterOverworld(anchorSceneId) {
    if (!twinData) {
      showToast('Loading 16,000 real Queens buildings…');
      return;
    }
    mode = 'overworld';
    twinBtn.textContent = 'Street';
    bikeBtn.style.display = 'inline-block';
    if (anchorSceneId) {
      const match = twinData.places.find(p => p.scene === anchorSceneId);
      if (match) {
        twinPlayer.x = match.x;
        twinPlayer.y = match.y + 22;
        twinSpencer.x = match.x - 28;
        twinSpencer.y = match.y + 26;
      }
    }
    locName.textContent = `Queens Digital Twin · ${twinData.meta.buildingCount.toLocaleString()} Real Buildings`;
    updateWindVolume();
  }

  function exitOverworldToScene(sceneId) {
    mode = 'scene';
    twinBtn.textContent = 'World';
    bikeBtn.style.display = 'none';
    const sc = sceneData.scenes[sceneId] || sceneData.scenes[currentScene];
    transitionScene(sceneId || currentScene, (sc.minX + sc.maxX) / 2, (sc.minY + sc.maxY) / 2, 'right');
  }

  twinBtn.addEventListener('click', () => {
    if (mode === 'scene') enterOverworld(currentScene);
    else exitOverworldToScene(currentScene);
  });

  bikeBtn.addEventListener('click', () => {
    onBike = !onBike;
    bikeBtn.textContent = onBike ? 'Citi Bike' : 'Walk';
    showToast(onBike ? 'Citi Bike mode — fast cruise across Queens!' : 'Walking mode');
  });

  function updateOverworld(dt) {
    if (!twinData) return;
    let dx = 0, dy = 0;
    if (keys.ArrowLeft || keys.a || keys.A) dx -= 1;
    if (keys.ArrowRight || keys.d || keys.D) dx += 1;
    if (keys.ArrowUp || keys.w || keys.W) dy -= 1;
    if (keys.ArrowDown || keys.s || keys.S) dy += 1;
    if (joy.active && (joy.dx || joy.dy)) { dx += joy.dx; dy += joy.dy; }

    const spd = onBike ? 480 : 195;
    if (dx !== 0 || dy !== 0) {
      if (dx < 0) twinPlayer.facing = 'left';
      else if (dx > 0) twinPlayer.facing = 'right';
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;
      twinPlayer.x = Math.max(40, Math.min(twinData.meta.worldW - 40, twinPlayer.x + dx * spd * dt));
      twinPlayer.y = Math.max(40, Math.min(twinData.meta.worldH - 40, twinPlayer.y + dy * spd * dt));
      twinPlayer.moving = true;
      twinPlayer.step += dt * (onBike ? 11 : 7.5);
    } else {
      twinPlayer.moving = false;
      twinPlayer.step = 0;
    }

    const tx = twinPlayer.x + (twinPlayer.facing === 'right' ? -28 : 28);
    const ty = twinPlayer.y + 4;
    const sdx = tx - twinSpencer.x, sdy = ty - twinSpencer.y;
    const sdist = Math.hypot(sdx, sdy);
    if (sdist > 8) {
      const m = Math.min(sdist, (spd * 0.96) * dt);
      twinSpencer.x += (sdx / sdist) * m;
      twinSpencer.y += (sdy / sdist) * m;
      if (Math.abs(sdx) > 2) twinSpencer.facing = sdx < 0 ? 'left' : 'right';
      twinSpencer.moving = true;
      twinSpencer.step += dt * 10;
    } else {
      twinSpencer.moving = false;
      twinSpencer.step = 0;
      twinSpencer.facing = twinPlayer.facing;
    }

    const near = nearestTwinPlace();
    if (near) {
      const verb = near.scene ? 'Enter Street View:' : (near.cat === 'historic' ? 'Historic Plaque:' : 'Inspect:');
      promptChip.textContent = `${verb} ${near.name} (${near.address}) — E / Interact`;
      promptChip.style.display = 'block';
      locName.textContent = `${near.name} · ${near.address}`;
    } else {
      promptChip.style.display = 'none';
      if (Math.floor(animTime * 2) !== (window._lastStTick || -1)) {
        window._lastStTick = Math.floor(animTime * 2);
        let bestSt = null, bestD = 120;
        for (const st of twinData.streets) {
          if (!st.n) continue;
          const m = st.p[Math.floor(st.p.length / 2)];
          const d = Math.hypot(twinPlayer.x - m[0], twinPlayer.y - m[1]);
          if (d < bestD) { bestD = d; bestSt = st.n; }
        }
        locName.textContent = bestSt ? `Jackson Heights · ${bestSt}` : 'Jackson Heights · Free Roam';
      }
    }
  }

  function renderOverworld() {
    if (!twinData) return;
    // Warm sunlit concrete ground base
    syncCanvasSize();
    ctx.fillStyle = '#e4d5bc';
    ctx.fillRect(0, 0, cw, ch);

    const zoom = onBike ? 0.95 : (cw < 900 ? 1.2 : 1.35);
    const viewW = cw / zoom;
    const viewH = ch / zoom;
    const camX = Math.max(0, Math.min(twinData.meta.worldW - viewW, twinPlayer.x - viewW / 2));
    const camY = Math.max(0, Math.min(twinData.meta.worldH - viewH, twinPlayer.y - viewH / 2));

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    // 0. Official Jackson Heights Historic District golden zone
    if (twinData.historicDistricts) {
      for (const hd of twinData.historicDistricts) {
        ctx.save();
        ctx.fillStyle = 'rgba(244, 193, 93, 0.14)';
        ctx.strokeStyle = 'rgba(214, 148, 42, 0.78)';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        hd.p.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 1. Real NYC Parks (26 parks in box)
    ctx.fillStyle = '#7ea364';
    ctx.strokeStyle = '#4e6b40';
    ctx.lineWidth = 2;
    for (const pk of twinData.parks) {
      ctx.beginPath();
      pk.p.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 2. Real NYC Streets (1,275 street centerlines)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const labeled = new Set();
    for (const st of twinData.streets) {
      const p0 = st.p[0];
      if (p0[0] < camX - 240 || p0[0] > camX + viewW + 240 || p0[1] < camY - 240 || p0[1] > camY + viewH + 240) continue;
      const isMajor = /BOULEVARD|AVENUE|BROADWAY|ROOSEVELT|EXPRESSWAY|PARKWAY/i.test(st.n);
      ctx.strokeStyle = '#4b4356';
      ctx.lineWidth = isMajor ? 18 : 11;
      ctx.beginPath();
      st.p.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
      ctx.stroke();

      if (isMajor) {
        ctx.strokeStyle = 'rgba(244, 193, 93, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([7, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 3. Real NYC Building Footprints (16,000 buildings, viewport-culled 2.5D painterly extrusion!)
    const pad = 40;
    const minVX = camX - pad, maxVX = camX + viewW + pad;
    const minVY = camY - pad, maxVY = camY + viewH + pad;
    const palette = ['#c46c52', '#b8624b', '#d18460', '#a95c50', '#c97856'];

    for (let i = 0; i < twinData.buildings.length; i++) {
      const b = twinData.buildings[i];
      if (b[2] < minVX || b[0] > maxVX || b[3] < minVY || b[1] > maxVY) continue;
      const h = Math.min(22, Math.max(4, Math.round(b[4] * 0.22)));
      const coords = b[5];

      // Ground shadow
      ctx.fillStyle = 'rgba(57, 46, 64, 0.26)';
      ctx.beginPath();
      for (let j = 0; j < coords.length; j += 2) {
        if (j === 0) ctx.moveTo(coords[j] + 4, coords[j + 1] + 4);
        else ctx.lineTo(coords[j] + 4, coords[j + 1] + 4);
      }
      ctx.closePath();
      ctx.fill();

      // Extruded wall base
      ctx.fillStyle = '#7e4848';
      ctx.beginPath();
      for (let j = 0; j < coords.length; j += 2) {
        if (j === 0) ctx.moveTo(coords[j], coords[j + 1]);
        else ctx.lineTo(coords[j], coords[j + 1]);
      }
      ctx.closePath();
      ctx.fill();

      // Sunlit roof offset upward by height h
      ctx.fillStyle = palette[i % palette.length];
      ctx.strokeStyle = '#392e40';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let j = 0; j < coords.length; j += 2) {
        if (j === 0) ctx.moveTo(coords[j], coords[j + 1] - h);
        else ctx.lineTo(coords[j], coords[j + 1] - h);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 4. Clean Street Name Labels
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    for (const st of twinData.streets) {
      if (!st.n || labeled.has(st.n)) continue;
      const mid = st.p[Math.floor(st.p.length / 2)];
      if (mid[0] < camX + 60 || mid[0] > camX + viewW - 60 || mid[1] < camY + 40 || mid[1] > camY + viewH - 40) continue;
      labeled.add(st.n);
      ctx.fillStyle = 'rgba(25, 20, 34, 0.78)';
      const tw = ctx.measureText(st.n).width + 10;
      ctx.fillRect(mid[0] - tw / 2, mid[1] - 7, tw, 14);
      ctx.fillStyle = '#fff3d6';
      ctx.fillText(st.n, mid[0], mid[1] + 3);
    }

    // 5. Verified IRL Landmark, Historic Building & Shop Pins (40+ Exact GPS locations!)
    const pulse = 0.5 + 0.5 * Math.sin(animTime * 4.5);
    for (const pl of twinData.places) {
      if (pl.x < minVX - 80 || pl.x > maxVX + 80 || pl.y < minVY - 80 || pl.y > maxVY + 80) continue;
      const dist = Math.hypot(twinPlayer.x - pl.x, twinPlayer.y - pl.y);
      const isHero = Boolean(pl.scene);
      const color = isHero ? '#f4c15d' : (pl.cat === 'historic' ? '#e89b3c' : (pl.cat === 'transit' ? '#7ec8f8' : '#5ee389'));

      if (isHero || dist < 160) {
        ctx.fillStyle = isHero
          ? `rgba(244, 193, 93, ${(0.22 + 0.22 * pulse).toFixed(2)})`
          : `rgba(94, 227, 137, ${(0.18 + 0.16 * pulse).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(pl.x, pl.y, (isHero ? 16 : 12) + pulse * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = color; ctx.strokeStyle = '#392e40'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(pl.x, pl.y, isHero ? 7 : 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Show crisp label for hero pins or any pin within 260px of Jusselia (keeps map super readable!)
      if (isHero || dist < 260) {
        const tag = dist < 150 ? `${pl.name} · ${pl.address}` : pl.name;
        ctx.font = 'bold 10px sans-serif';
        const w = ctx.measureText(tag).width + 10;
        ctx.fillStyle = 'rgba(25, 20, 34, 0.90)';
        ctx.strokeStyle = color; ctx.lineWidth = 1.1;
        ctx.fillRect(pl.x - w / 2, pl.y - 26, w, 15);
        ctx.strokeRect(pl.x - w / 2, pl.y - 26, w, 15);
        ctx.fillStyle = '#fff7e8';
        ctx.fillText(tag, pl.x, pl.y - 15);
      }
    }

    // 6. Draw Spencer & Jusselia scaled cleanly on the real Queens Digital Twin
    if (spencerWalk.ready) {
      const fw = spencerWalk.naturalWidth / 4, fh = spencerWalk.naturalHeight;
      const col = twinSpencer.moving ? (Math.floor(twinSpencer.step) % 4) : 0;
      ctx.save();
      ctx.translate(Math.round(twinSpencer.x), Math.round(twinSpencer.y));
      if (twinSpencer.facing === 'left') ctx.scale(-1, 1);
      ctx.drawImage(spencerWalk, col * fw, 0, fw, fh, -16, -26, 32, 30);
      ctx.restore();
    }
    if (paintedWalk.ready) {
      const fw = paintedWalk.naturalWidth / 4, fh = paintedWalk.naturalHeight;
      const col = twinPlayer.moving ? 1 + (Math.floor(twinPlayer.step) % 3) : 0;
      ctx.save();
      ctx.translate(Math.round(twinPlayer.x), Math.round(twinPlayer.y));
      if (twinPlayer.facing === 'left') ctx.scale(-1, 1);
      ctx.drawImage(paintedWalk, col * fw, 0, fw, fh, -21, -54, 42, 61);
      ctx.restore();
    }

    ctx.restore();
    drawSunbeams();
    for (const lf of leaves) {
      ctx.save(); ctx.translate(lf.x, lf.y); ctx.rotate(lf.rot);
      ctx.fillStyle = lf.color; ctx.fillRect(-lf.w / 2, -lf.h / 2, lf.w, lf.h);
      ctx.restore();
    }
    drawGoldenVignette();
    drawJoystick();
  }

  function handleInteract() {
    if (titleActive || transitioning) return;
    if (finaleModal.style.display === 'flex') { finaleModal.style.display = 'none'; return; }
    if (caseModal.style.display === 'flex') { caseModal.style.display = 'none'; return; }
    if (mapModal.style.display === 'flex') { mapModal.style.display = 'none'; return; }
    if (muralModal.style.display === 'flex') { muralModal.style.display = 'none'; return; }
    if (dialogueEl.style.display === 'flex') { advanceDialogue(); return; }
    if (mode === 'overworld') {
      const near = nearestTwinPlace();
      if (near) {
        playBlip(640, 0.06, 0.04);
        if (near.scene) {
          exitOverworldToScene(near.scene);
        } else {
          const spk = near.cat === 'historic' ? 'Historic Plaque' : 'Jusselia';
          showDialogue([
            { speaker: spk, text: `${near.name} (${near.address}) — ${near.blurb}` },
            { speaker: 'Spencer', text: near.cat === 'shop' ? '*Sniff-sniff!* Good smells coming from this block!' : '*Tail wag!* Real Jackson Heights history right beneath our paws!' }
          ]);
        }
      }
      return;
    }
    const spot = nearestHotspot();
    if (!spot) return;
    playBlip(560, 0.05, 0.035);

    if (spot.transition) {
      transitionScene(spot.transition.target, spot.transition.x, spot.transition.y, spot.transition.facing);
      return;
    }

    const activeStep = hotspotActiveStepId(spot);

    if (spot.modal === 'mural') {
      muralModal.style.display = 'flex';
      if (activeStep) completeStep(activeStep);
      return;
    }

    const chNum = String(campaign.activeChapter);
    const lines = (spot.chapterDialogue && spot.chapterDialogue[chNum]) || spot.dialogue;
    if (lines) {
      showDialogue(lines, () => {
        if (activeStep) completeStep(activeStep);
      });
    }
  }

  function renderMapPins() {
    if (!worldMap || !mapGrid) return;
    mapGrid.innerHTML = '';
    for (const lm of worldMap.landmarks) {
      const btn = document.createElement('button');
      btn.className = 'map-pin ' + (lm.status === 'live' ? 'live' : 'planned');
      btn.style.left = lm.mapPos.x + '%';
      btn.style.top = lm.mapPos.y + '%';
      btn.innerHTML = `<span class="dot"></span><span>${lm.name}</span>`;
      btn.onclick = () => {
        mapModal.style.display = 'none';
        if (mode === 'overworld' && twinData) {
          const match = twinData.places.find(p => p.id === lm.id || p.scene === lm.sceneId);
          if (match) {
            twinPlayer.x = match.x; twinPlayer.y = match.y + 22;
            twinSpencer.x = match.x - 28; twinSpencer.y = match.y + 26;
            showToast(`Traveled to ${match.name} (${match.address})`);
            return;
          }
        }
        if (lm.sceneId && sceneData.scenes[lm.sceneId]) {
          const sc = sceneData.scenes[lm.sceneId];
          transitionScene(lm.sceneId, (sc.minX + sc.maxX) / 2, (sc.minY + sc.maxY) / 2, 'right');
        }
      };
      mapGrid.appendChild(btn);
    }
  }

  caseBtn.addEventListener('click', () => {
    updateCampaignUI();
    caseModal.style.display = caseModal.style.display === 'flex' ? 'none' : 'flex';
  });
  caseClose.addEventListener('click', () => { caseModal.style.display = 'none'; });
  caseReset.addEventListener('click', () => {
    campaign = { activeChapter: 1, completedSteps: {}, completedChapters: {} };
    saveCampaign();
    updateCampaignUI();
    jumpToChapter(1);
  });
  finaleClose.addEventListener('click', () => { finaleModal.style.display = 'none'; });
  mapBtn.addEventListener('click', () => { mapModal.style.display = mapModal.style.display === 'flex' ? 'none' : 'flex'; });
  mapClose.addEventListener('click', () => { mapModal.style.display = 'none'; });
  dialogueEl.addEventListener('click', advanceDialogue);
  muralClose.addEventListener('click', () => { muralModal.style.display = 'none'; });
  document.getElementById('interact-btn').addEventListener('click', handleInteract);

  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (titleActive) return;
    if (e.key === 'm' || e.key === 'M') mapModal.style.display = mapModal.style.display === 'flex' ? 'none' : 'flex';
    if (e.key === 'c' || e.key === 'C') { updateCampaignUI(); caseModal.style.display = caseModal.style.display === 'flex' ? 'none' : 'flex'; }
    if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleInteract(); }
  });
  window.addEventListener('keyup', (e) => { keys[e.key] = false; });

  document.querySelectorAll('.dpad .btn').forEach((btn) => {
    const k = btn.dataset.key;
    const down = (e) => { e.preventDefault(); e.stopPropagation(); keys[k] = true; btn.classList.add('active'); };
    const up = (e) => { if (e && e.cancelable) e.preventDefault(); keys[k] = false; btn.classList.remove('active'); };
    btn.addEventListener('touchstart', down, { passive: false });
    btn.addEventListener('touchend', up, { passive: false });
    btn.addEventListener('touchcancel', up, { passive: false });
    btn.addEventListener('mousedown', down);
    btn.addEventListener('mouseup', up);
    btn.addEventListener('mouseleave', up);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  function update(dt) {
    animTime += dt;
    const sc = sceneData.scenes[currentScene];

    const gust = 1 + 0.45 * Math.sin(animTime * 0.7);
    for (const lf of leaves) {
      lf.x += lf.vx * gust * dt;
      lf.y += (lf.vy + Math.sin(animTime * 2.5 + lf.phase) * 12) * dt;
      lf.rot += lf.vrot * dt;
      if (lf.x > 1300) { lf.x = -20; lf.y = Math.random() * 480; }
      if (lf.y > 700) { lf.y = -15; lf.x = Math.random() * 1280; }
    }
    for (const m of motes) {
      m.x = (m.x + m.vx * gust * dt) % 1280;
      m.y += (m.vy + Math.sin(animTime * 1.8 + m.phase) * 5) * dt;
      if (m.y > 680) m.y = 60;
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) puffs.splice(i, 1);
    }

    updatePigeons(dt, sc);

    if (activeLine && typedChars < activeLine.text.length) {
      typeTimer += dt;
      while (typeTimer >= 0.022 && typedChars < activeLine.text.length) {
        typeTimer -= 0.022;
        typedChars++;
        if (typedChars % 4 === 0) playBlip(480 + (typedChars % 5) * 18, 0.025, 0.015);
      }
      dialogueText.textContent = activeLine.text.slice(0, typedChars);
    }

    if (titleActive || transitioning || dialogueEl.style.display === 'flex' || anyModalOpen()) {
      player.moving = false; spencer.moving = false; promptChip.style.display = 'none'; return;
    }
    if (mode === 'overworld') { updateOverworld(dt); return; }
    if (false) {
      player.moving = false;
      spencer.moving = false;
      promptChip.style.display = 'none';
      return;
    }

    let dx = 0, dy = 0;
    if (keys.ArrowLeft || keys.a || keys.A) dx -= 1;
    if (keys.ArrowRight || keys.d || keys.D) dx += 1;
    if (keys.ArrowUp || keys.w || keys.W) dy -= 1;
    if (keys.ArrowDown || keys.s || keys.S) dy += 1;
    if (joy.active && (joy.dx || joy.dy)) { dx += joy.dx; dy += joy.dy; }

    if (dx !== 0 || dy !== 0) {
      if (dx < 0) player.facing = 'left';
      else if (dx > 0) player.facing = 'right';
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;
      player.x = Math.max(sc.minX, Math.min(sc.maxX, player.x + dx * player.speed * dt));
      player.y = Math.max(sc.minY, Math.min(sc.maxY, player.y + dy * player.speed * 0.65 * dt));
      player.moving = true;
      player.step += dt * 7.5;
      stepSoundTimer -= dt;
      if (stepSoundTimer <= 0) {
        stepSoundTimer = 0.28;
        playStep();
        puffs.push({ x: player.x, y: player.y + 2, vx: -dx * 16, vy: -8, life: 0.35, max: 0.35 });
      }
    } else {
      player.moving = false;
      player.step = 0;
      stepSoundTimer = 0.08;
    }

    const targetX = player.x + (player.facing === 'right' ? -64 : 64);
    const targetY = player.y + 6;
    const sdx = targetX - spencer.x, sdy = targetY - spencer.y;
    const sdist = Math.hypot(sdx, sdy);
    if (sdist > 14) {
      const move = Math.min(sdist, spencer.speed * dt);
      spencer.x = Math.max(sc.minX, Math.min(sc.maxX, spencer.x + (sdx / sdist) * move));
      spencer.y = Math.max(sc.minY, Math.min(sc.maxY, spencer.y + (sdy / sdist) * move));
      if (Math.abs(sdx) > 4) spencer.facing = sdx < 0 ? 'left' : 'right';
      spencer.moving = true;
      spencer.step += dt * 9.5;
    } else {
      spencer.moving = false;
      spencer.step = 0;
      spencer.facing = player.facing;
    }

    const spot = nearestHotspot();
    spencer.alert = Boolean(spot && hotspotActiveStepId(spot));
    if (spot) {
      promptChip.textContent = spot.label + ' (E / Interact)';
      promptChip.style.display = 'block';
    } else {
      promptChip.style.display = 'none';
    }
  }

  function drawSunbeams() {
    ctx.save();
    const alpha = 0.065 + 0.025 * Math.sin(animTime * 0.8);
    const grad = ctx.createLinearGradient(0, 0, 900, 620);
    grad.addColorStop(0, `rgba(255, 224, 150, ${alpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(540, 0); ctx.lineTo(1060, 720); ctx.lineTo(280, 720); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    const sx = Math.round(player.x), sy = Math.round(player.y);
    const bob = player.moving ? Math.abs(Math.sin(player.step * Math.PI * 0.5)) * 2 : 0;
    ctx.fillStyle = 'rgba(57, 46, 64, 0.32)';
    ctx.beginPath(); ctx.ellipse(sx + 8, sy + 2, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (paintedWalk.ready) {
      const fw = paintedWalk.naturalWidth / 4, fh = paintedWalk.naturalHeight;
      const col = player.moving ? 1 + (Math.floor(player.step) % 3) : 0;
      ctx.save();
      ctx.translate(sx, Math.round(sy - bob));
      if (player.facing === 'left') ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(paintedWalk, col * fw, 0, fw, fh, Math.round(-fw / 2), Math.round(-fh + 8), fw, fh);
      ctx.restore();
    }
  }

  function drawSpencer() {
    const sx = Math.round(spencer.x), sy = Math.round(spencer.y);
    const bob = spencer.moving ? Math.abs(Math.sin(spencer.step * Math.PI * 0.5)) * 2.5 : Math.sin(animTime * 3.5) * 0.8;
    ctx.fillStyle = 'rgba(57, 46, 64, 0.28)';
    ctx.beginPath(); ctx.ellipse(sx + 4, sy + 1, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    if (spencerWalk.ready) {
      const fw = spencerWalk.naturalWidth / 4, fh = spencerWalk.naturalHeight;
      const col = spencer.moving ? (Math.floor(spencer.step) % 4) : 0;
      ctx.save();
      ctx.translate(sx, Math.round(sy - bob));
      if (spencer.facing === 'left') ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spencerWalk, col * fw, 0, fw, fh, Math.round(-fw / 2), Math.round(-fh + 5), fw, fh);
      ctx.restore();
    }
    if (spencer.alert) {
      const ay = Math.round(sy - 66 + Math.sin(animTime * 7) * 3);
      ctx.save();
      ctx.fillStyle = '#f4c15d'; ctx.strokeStyle = '#392e40'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, ay, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1b1424'; ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', sx, ay + 1);
      ctx.restore();
    }
  }

  function render() {
    if (mode === 'overworld') { renderOverworld(); return; }
    syncCanvasSize();
    const sc = sceneData.scenes[currentScene];
    ctx.fillStyle = '#231c2c';
    ctx.fillRect(0, 0, cw, ch);

    const scScale = Math.max(cw / 1280, ch / 720);
    const visW = cw / scScale;
    const visH = ch / scScale;
    const scCamX = Math.max(0, Math.min(1280 - visW, player.x - visW / 2));
    const scCamY = Math.max(0, Math.min(720 - visH, (720 - visH) * 0.65));
    ctx.save();
    ctx.scale(scScale, scScale);
    ctx.translate(-scCamX, -scCamY);

    const bg = loadImg(sc.bg);
    if (bg.ready) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(bg, 0, 0, 1280, 720);
      if (sc.ambient && sc.ambient.canopyZones) {
        for (const z of sc.ambient.canopyZones) {
          const sway = Math.sin(animTime * 1.9) * 3.5;
          ctx.drawImage(bg, z.x, z.y, z.w, z.h, z.x + sway, z.y, z.w, z.h);
        }
      }
    }

    for (const p of puffs) {
      const a = Math.max(0, p.life / p.max) * 0.4;
      ctx.fillStyle = `rgba(235, 220, 198, ${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4 + (1 - p.life / p.max) * 5, 0, Math.PI * 2); ctx.fill();
    }

    const pulse = 0.24 + 0.16 * Math.sin(animTime * 4);
    for (const h of sc.hotspots) {
      const isFresh = Boolean(hotspotActiveStepId(h));
      ctx.fillStyle = isFresh ? `rgba(94, 227, 137, ${(pulse + 0.12).toFixed(2)})` : `rgba(244, 193, 93, ${pulse.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(h.x, h.y, isFresh ? 14 : 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isFresh ? 'rgba(180, 255, 205, 0.95)' : 'rgba(255, 232, 168, 0.85)';
      ctx.lineWidth = 2; ctx.stroke();
    }

    if (spencer.y < player.y) { drawSpencer(); drawPlayer(); }
    else { drawPlayer(); drawSpencer(); }

    drawPigeons(sc);
    drawWindowGlow(sc);
    if (sc.ambient && sc.ambient.sunbeams) drawSunbeams();

    if (sc.ambient && sc.ambient.dustMotes) {
      ctx.fillStyle = 'rgba(255, 228, 162, 0.55)';
      for (const m of motes) { ctx.beginPath(); ctx.arc(m.x, m.y, m.size * 0.55, 0, Math.PI * 2); ctx.fill(); }
    }

    if (sc.ambient && sc.ambient.windLeaves) {
      for (const lf of leaves) {
        ctx.save(); ctx.translate(lf.x, lf.y); ctx.rotate(lf.rot);
        ctx.fillStyle = lf.color; ctx.fillRect(-lf.w / 2, -lf.h / 2, lf.w, lf.h);
        ctx.restore();
      }
    }
    drawGoldenVignette();
    ctx.restore();
    drawJoystick();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  Promise.all([
    fetch('world/scenes.json?v=11').then(r => r.json()),
    fetch('world/WORLD_MAP.json?v=11').then(r => r.json())
  ]).then(([sData, mData]) => {
    sceneData = sData;
    worldMap = mData;
    const ch = currentChapterObj();
    currentScene = ch ? ch.startScene : sData.initialScene;
    player.x = ch ? ch.startPos.x : sData.playerStart.x;
    player.y = ch ? ch.startPos.y : sData.playerStart.y;
    player.facing = ch ? ch.startPos.facing : sData.playerStart.facing;
    const sc = sceneData.scenes[currentScene];
    snapSpencerBehindPlayer(sc);
    locName.textContent = sc.label;
    loadImg(sc.bg);
    renderMapPins();
    updateCampaignUI();

    const hasProgress = Object.keys(campaign.completedSteps).length > 0 || campaign.activeChapter > 1;
    if (hasProgress) {
      titlePlayBtn.textContent = 'Explore Queens ▸';
      titleNewBtn.style.display = 'inline-block';
    }

    function startFromTitle(reset, goTwin) {
      if (!titleActive) return;
      titleActive = false;
      titleScreen.style.opacity = '0';
      titleScreen.style.pointerEvents = 'none';
      setTimeout(() => { titleScreen.style.display = 'none'; }, 280);
      try {
        initAudio();
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      } catch (_) {}
      if (reset) {
        campaign = { activeChapter: 1, completedSteps: {}, completedChapters: {} };
        saveCampaign();
        updateCampaignUI();
        const ch1 = sceneData.chapters[0];
        currentScene = ch1.startScene;
        player.x = ch1.startPos.x; player.y = ch1.startPos.y; player.facing = ch1.startPos.facing;
        snapSpencerBehindPlayer(sceneData.scenes[currentScene]);
        locName.textContent = sceneData.scenes[currentScene].label;
        loadImg(sceneData.scenes[currentScene].bg);
      }
      if (!goTwin) { mode = 'scene'; twinBtn.textContent = 'World'; bikeBtn.style.display = 'none'; }
      if (goTwin) {
        if (twinData) {
          enterOverworld('post_office_ext');
        } else {
          window._pendingTwin = true;
          showToast('Loading 16,000 real Queens buildings…');
        }
        return;
      }
      const activeSc = sceneData.scenes[currentScene];
      if (campaign.activeChapter === 1 && Object.keys(campaign.completedSteps).length === 0 && activeSc.introDialogue) {
        showDialogue(activeSc.introDialogue);
      }
    }

    function bindTap(el, fn) {
      if (!el) return;
      let fired = false;
      const run = (e) => {
        if (fired) return;
        fired = true;
        setTimeout(() => { fired = false; }, 350);
        if (e) e.preventDefault();
        fn();
      };
      el.addEventListener('click', run);
      el.addEventListener('touchend', run, { passive: false });
    }

    bindTap(titlePlayBtn, () => startFromTitle(false, true));
    bindTap(titleNewBtn, () => startFromTitle(true, true));
    bindTap(titleTwinBtn, () => startFromTitle(false, false));

    fetch('world/queens_twin.json?v=13')
      .then(r => r.json())
      .then(d => {
        twinData = d;
        const po = d.places.find(p => p.id === 'post_office_ext');
        if (po) {
          twinPlayer.x = po.x; twinPlayer.y = po.y + 22;
          twinSpencer.x = po.x - 28; twinSpencer.y = po.y + 26;
        }
        if (window._pendingTwin) {
          window._pendingTwin = false;
          enterOverworld('post_office_ext');
        }
      })
      .catch(() => { showToast('Queens Twin still syncing — tap Queens Twin in a moment'); });
    requestAnimationFrame(loop);
  }).catch((err) => {
    locName.textContent = 'Syncing files… refresh in 15s';
    console.error(err);
  });
})();
