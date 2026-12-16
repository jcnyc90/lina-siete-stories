(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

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
  const caseClose = document.getElementById('case-close');
  const caseReset = document.getElementById('case-reset');
  const caseObjective = document.getElementById('case-objective');
  const clueList = document.getElementById('clue-list');
  const finaleModal = document.getElementById('finale-modal');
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
  let titleActive = true;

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
    soundBtn.textContent = soundOn ? 'Sound: On' : 'Sound: Off';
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

  soundBtn.addEventListener('click', toggleSound);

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

  // --- Case #1 State (persisted in localStorage) ---
  const CASE_STORAGE_KEY = 'lina_siete_case1_v1';
  const CLUE_DEFS = [
    {
      id: 'clue_receipt',
      title: '1. Crumpled Routing Receipt (78-02 Mailbox)',
      hint: 'Check the blue USPS mailbox outside the 78-02 Post Office.',
      detail: 'Spencer sniffed out a stamped routing receipt for a misrouted bundle of tenant notices.'
    },
    {
      id: 'clue_clerk',
      title: '2. Postal Clerk Tip (78-02 Lobby)',
      hint: 'Step inside the 78-02 Post Office lobby and ask the clerk at the service counter.',
      detail: 'The carrier dropped a yellow 78-02 Annex folder heading west past 78th St toward P.S. 69Q.'
    },
    {
      id: 'clue_folder',
      title: '3. Yellow 78-02 Annex Folder (P.S. 69Q)',
      hint: 'Cross 78th St west to P.S. 69Q and inspect the yellow folder beside the street tree.',
      detail: 'Stamped "DELIVER TO PARVA TABLE, 79TH ST." Head east to 79th St & Parva Cafe to close the case.'
    }
  ];

  let caseState = { clues: {}, solved: false };
  try {
    const saved = JSON.parse(localStorage.getItem(CASE_STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      caseState = { clues: saved.clues || {}, solved: Boolean(saved.solved) };
    }
  } catch (_) {}

  function saveCaseState() {
    try { localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(caseState)); } catch (_) {}
  }

  function clueCount() {
    return CLUE_DEFS.filter(c => caseState.clues[c.id]).length;
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, 3200);
  }

  function updateCaseUI() {
    const count = clueCount();
    if (caseState.solved) {
      caseBtn.textContent = 'Case #1 ✓';
      caseBtn.classList.add('case-ready');
      caseObjective.textContent = 'Case #1 Solved! Next lead: Travers Park (Chapter 2).';
    } else if (count === CLUE_DEFS.length) {
      caseBtn.textContent = `Case: ${count}/3 ★`;
      caseBtn.classList.add('case-ready');
      caseObjective.textContent = 'All 3 clues found! Head east to 79th St & Parva Cafe and inspect the bistro table.';
    } else {
      caseBtn.textContent = `Case: ${count}/3`;
      caseBtn.classList.remove('case-ready');
      caseObjective.textContent = 'Collect all 3 clues along 37th Ave with Spencer, then bring them to Parva Cafe on 79th St.';
    }

    clueList.innerHTML = '';
    for (const c of CLUE_DEFS) {
      const found = Boolean(caseState.clues[c.id]);
      const li = document.createElement('li');
      li.className = 'clue-item' + (found ? ' found' : '');
      li.innerHTML = `<b>${found ? '✓ ' : '○ '}${c.title}</b><span>${found ? c.detail : c.hint}</span>`;
      clueList.appendChild(li);
    }
  }

  function collectClue(clueId) {
    if (!clueId || caseState.clues[clueId]) return;
    caseState.clues[clueId] = true;
    saveCaseState();
    updateCaseUI();
    playClueChime();
    const def = CLUE_DEFS.find(c => c.id === clueId);
    showToast(`Clue Logged (${clueCount()}/3): ${def ? def.title.replace(/^\d+\.\s*/, '') : clueId}`);
  }

  // --- Living-World Particles ---
  const leaves = Array.from({ length: 14 }, (_, i) => ({
    x: (i * 97) % 1280,
    y: (i * 53) % 680,
    vx: 26 + (i % 4) * 9,
    vy: 14 + (i % 3) * 6,
    rot: i * 0.7,
    vrot: 1.4 + (i % 3) * 0.6,
    phase: i * 1.1,
    color: i % 3 === 0 ? '#E89B3C' : (i % 3 === 1 ? '#D46B34' : '#F2C96B'),
    w: 7 + (i % 3) * 2,
    h: 4 + (i % 2)
  }));

  const motes = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 61) % 1280,
    y: 90 + (i * 41) % 560,
    vx: 8 + (i % 4) * 4,
    vy: 3 + (i % 3) * 2,
    size: i % 3 === 0 ? 4 : 2.5,
    phase: i * 0.85
  }));

  const puffs = [];

  // Living Queens animated pigeons (peck, strut, and flutter away if Jusselia/Spencer get close)
  const pigeons = [
    { x: 420, y: 618, vx: 14, dir: 1, peck: 0, fly: 0, baseY: 618 },
    { x: 860, y: 626, vx: -12, dir: -1, peck: 1.7, fly: 0, baseY: 626 }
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
      const px = Math.round(pg.x);
      const py = Math.round(pg.y);
      const isFlying = pg.fly > 0;
      const flap = isFlying ? Math.sin(animTime * 28) * 6 : 0;
      const nod = !isFlying && Math.sin(pg.peck) > 0.65 ? 2 : 0;

      ctx.save();
      if (!isFlying) {
        ctx.fillStyle = 'rgba(57, 46, 64, 0.25)';
        ctx.beginPath();
        ctx.ellipse(px, py + 2, 9, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.translate(px, py);
      if (pg.dir < 0) ctx.scale(-1, 1);

      // Body
      ctx.fillStyle = '#7e869c';
      ctx.strokeStyle = '#392e40';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -5, 8, 5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wing (flapping when startled)
      ctx.fillStyle = '#5e667a';
      ctx.beginPath();
      ctx.ellipse(-2, -6 - Math.abs(flap) * 0.5, 6, 3.2 + Math.abs(flap) * 0.35, isFlying ? -0.45 : -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Head & iridescent neck
      ctx.fillStyle = '#557d72';
      ctx.beginPath();
      ctx.arc(6 + nod, -9 + nod, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Beak
      ctx.fillStyle = '#e89b3c';
      ctx.beginPath();
      ctx.moveTo(9 + nod, -9 + nod);
      ctx.lineTo(13 + nod, -8 + nod);
      ctx.lineTo(9 + nod, -7 + nod);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawWindowGlow(sc) {
    if (!sc.ambient || !sc.ambient.windowGlow) return;
    const pulse = 0.09 + 0.045 * Math.sin(animTime * 1.4);
    ctx.save();
    for (const w of sc.ambient.windowGlow) {
      const cx = w.x + w.w / 2;
      const cy = w.y + w.h / 2;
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

  // Typewriter dialogue state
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
    } else if (s === 'andrea' || s === 'postal clerk') {
      dialoguePortrait.src = 'assets/jusselia_v3_portrait.png';
      dialoguePortrait.style.borderColor = '#5ee389';
      dialogueSpeaker.style.color = '#5ee389';
    } else {
      dialoguePortrait.src = 'assets/jusselia_v3_portrait.png';
      dialoguePortrait.style.borderColor = '#ffc2d1';
      dialogueSpeaker.style.color = '#ffc2d1';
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

  function handleInteract() {
    if (transitioning) return;
    if (finaleModal.style.display === 'flex') { finaleModal.style.display = 'none'; return; }
    if (caseModal.style.display === 'flex') { caseModal.style.display = 'none'; return; }
    if (mapModal.style.display === 'flex') { mapModal.style.display = 'none'; return; }
    if (muralModal.style.display === 'flex') { muralModal.style.display = 'none'; return; }
    if (dialogueEl.style.display === 'flex') { advanceDialogue(); return; }
    const spot = nearestHotspot();
    if (!spot) return;
    playBlip(560, 0.05, 0.035);

    if (spot.transition) {
      transitionScene(spot.transition.target, spot.transition.x, spot.transition.y, spot.transition.facing);
      return;
    }
    if (spot.modal === 'mural') {
      muralModal.style.display = 'flex';
      return;
    }
    if (spot.caseFinale) {
      if (clueCount() >= CLUE_DEFS.length) {
        const lines = spot.solvedDialogue || spot.dialogue;
        showDialogue(lines, () => {
          caseState.solved = true;
          saveCaseState();
          updateCaseUI();
          playClueChime();
          finaleModal.style.display = 'flex';
        });
      } else {
        const remaining = CLUE_DEFS.length - clueCount();
        showDialogue([
          { speaker: 'Andrea', text: `Hey Jusselia! Saving you a cortado at Parva. Sounds like you're still missing ${remaining} clue${remaining > 1 ? 's' : ''} from 37th Ave.` },
          { speaker: 'Spencer', text: '*Ruff!* Check the Case Notebook in the top bar—my nose says the Post Office and P.S. 69Q still have leads!' }
        ]);
      }
      return;
    }
    if (spot.dialogue) {
      showDialogue(spot.dialogue, () => {
        if (spot.clueId) collectClue(spot.clueId);
      });
    }
  }

  // --- Interactive Neighborhood Map ---
  function renderMapPins() {
    if (!worldMap || !mapGrid) return;
    mapGrid.innerHTML = '';
    for (const lm of worldMap.landmarks) {
      const btn = document.createElement('button');
      btn.className = 'map-pin ' + (lm.status === 'live' ? 'live' : 'planned');
      btn.style.left = lm.mapPos.x + '%';
      btn.style.top = lm.mapPos.y + '%';
      btn.innerHTML = `<span class="dot"></span><span>${lm.name.split(' (')[0]}</span>`;
      btn.onclick = () => {
        if (lm.sceneId && sceneData.scenes[lm.sceneId]) {
          mapModal.style.display = 'none';
          const sc = sceneData.scenes[lm.sceneId];
          transitionScene(lm.sceneId, (sc.minX + sc.maxX) / 2, (sc.minY + sc.maxY) / 2, 'right');
        } else {
          mapModal.style.display = 'none';
          showDialogue([{ speaker: 'Jusselia', text: `${lm.name} (${lm.address}) — ${lm.notes}` }]);
        }
      };
      mapGrid.appendChild(btn);
    }
  }

  caseBtn.addEventListener('click', () => {
    updateCaseUI();
    caseModal.style.display = caseModal.style.display === 'flex' ? 'none' : 'flex';
  });
  caseClose.addEventListener('click', () => { caseModal.style.display = 'none'; });
  caseReset.addEventListener('click', () => {
    caseState = { clues: {}, solved: false };
    saveCaseState();
    updateCaseUI();
    showToast('Case #1 reset — ready to replay!');
  });
  finaleClose.addEventListener('click', () => { finaleModal.style.display = 'none'; });
  mapBtn.addEventListener('click', () => {
    mapModal.style.display = mapModal.style.display === 'flex' ? 'none' : 'flex';
  });
  mapClose.addEventListener('click', () => { mapModal.style.display = 'none'; });
  dialogueEl.addEventListener('click', advanceDialogue);
  muralClose.addEventListener('click', () => { muralModal.style.display = 'none'; });
  document.getElementById('interact-btn').addEventListener('click', handleInteract);

  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'm' || e.key === 'M') {
      mapModal.style.display = mapModal.style.display === 'flex' ? 'none' : 'flex';
    }
    if (e.key === 'c' || e.key === 'C') {
      updateCaseUI();
      caseModal.style.display = caseModal.style.display === 'flex' ? 'none' : 'flex';
    }
    if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleInteract();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.key] = false; });

  document.querySelectorAll('.dpad .btn').forEach((btn) => {
    const k = btn.dataset.key;
    const down = (e) => { e.preventDefault(); keys[k] = true; btn.classList.add('active'); };
    const up = (e) => { e.preventDefault(); keys[k] = false; btn.classList.remove('active'); };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });

  function update(dt) {
    animTime += dt;
    const sc = sceneData.scenes[currentScene];

    // Living-world leaves & motes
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
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) puffs.splice(i, 1);
    }

    updatePigeons(dt, sc);

    // Typewriter update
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

    // Spencer companion follow AI
    const targetX = player.x + (player.facing === 'right' ? -64 : 64);
    const targetY = player.y + 6;
    const sdx = targetX - spencer.x;
    const sdy = targetY - spencer.y;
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

    // Check if near an uncollected clue hotspot so Spencer alerts!
    const spot = nearestHotspot();
    spencer.alert = Boolean(
      spot && ((spot.clueId && !caseState.clues[spot.clueId]) || (spot.caseFinale && clueCount() >= CLUE_DEFS.length && !caseState.solved))
    );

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
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(540, 0); ctx.lineTo(1060, 720); ctx.lineTo(280, 720);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    const sx = Math.round(player.x);
    const sy = Math.round(player.y);
    const bob = player.moving ? Math.abs(Math.sin(player.step * Math.PI * 0.5)) * 2 : 0;

    ctx.fillStyle = 'rgba(57, 46, 64, 0.32)';
    ctx.beginPath();
    ctx.ellipse(sx + 8, sy + 2, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (paintedWalk.ready) {
      const fw = paintedWalk.naturalWidth / 4; // 84
      const fh = paintedWalk.naturalHeight;    // 122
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
    const sx = Math.round(spencer.x);
    const sy = Math.round(spencer.y);
    const bob = spencer.moving ? Math.abs(Math.sin(spencer.step * Math.PI * 0.5)) * 2.5 : Math.sin(animTime * 3.5) * 0.8;

    ctx.fillStyle = 'rgba(57, 46, 64, 0.28)';
    ctx.beginPath();
    ctx.ellipse(sx + 4, sy + 1, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (spencerWalk.ready) {
      const fw = spencerWalk.naturalWidth / 4; // 64
      const fh = spencerWalk.naturalHeight;    // 60
      const col = spencer.moving ? (Math.floor(spencer.step) % 4) : 0;
      ctx.save();
      ctx.translate(sx, Math.round(sy - bob));
      if (spencer.facing === 'left') ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spencerWalk, col * fw, 0, fw, fh, Math.round(-fw / 2), Math.round(-fh + 5), fw, fh);
      ctx.restore();
    }

    // Golden clue alert bubble above Spencer when sniffing a fresh lead
    if (spencer.alert) {
      const ay = Math.round(sy - 66 + Math.sin(animTime * 7) * 3);
      ctx.save();
      ctx.fillStyle = '#f4c15d';
      ctx.strokeStyle = '#392e40';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, ay, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b1424';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', sx, ay + 1);
      ctx.restore();
    }
  }

  function render() {
    const sc = sceneData.scenes[currentScene];
    ctx.fillStyle = '#231c2c';
    ctx.fillRect(0, 0, 1280, 720);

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

    // Footstep dust puffs
    for (const p of puffs) {
      const a = Math.max(0, p.life / p.max) * 0.4;
      ctx.fillStyle = `rgba(235, 220, 198, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 + (1 - p.life / p.max) * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle hotspot markers (mint glow for uncollected clues, gold for general spots)
    const pulse = 0.24 + 0.16 * Math.sin(animTime * 4);
    for (const h of sc.hotspots) {
      const isFreshClue = Boolean(
        (h.clueId && !caseState.clues[h.clueId]) ||
        (h.caseFinale && clueCount() >= CLUE_DEFS.length && !caseState.solved)
      );
      ctx.fillStyle = isFreshClue
        ? `rgba(94, 227, 137, ${(pulse + 0.12).toFixed(2)})`
        : `rgba(244, 193, 93, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(h.x, h.y, isFreshClue ? 14 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isFreshClue ? 'rgba(180, 255, 205, 0.95)' : 'rgba(255, 232, 168, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Depth-sort Jusselia & Spencer naturally by Y coordinate
    if (spencer.y < player.y) {
      drawSpencer();
      drawPlayer();
    } else {
      drawPlayer();
      drawSpencer();
    }

    drawPigeons(sc);

    // Living-world atmosphere overlays
    drawWindowGlow(sc);
    if (sc.ambient && sc.ambient.sunbeams) drawSunbeams();

    if (sc.ambient && sc.ambient.dustMotes) {
      ctx.fillStyle = 'rgba(255, 228, 162, 0.55)';
      for (const m of motes) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (sc.ambient && sc.ambient.windLeaves) {
      for (const lf of leaves) {
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.rot);
        ctx.fillStyle = lf.color;
        ctx.fillRect(-lf.w / 2, -lf.h / 2, lf.w, lf.h);
        ctx.restore();
      }
    }
    drawGoldenVignette();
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
    fetch('world/scenes.json?v=7').then(r => r.json()),
    fetch('world/WORLD_MAP.json?v=7').then(r => r.json())
  ]).then(([sData, mData]) => {
    sceneData = sData;
    worldMap = mData;
    currentScene = sData.initialScene;
    player.x = sData.playerStart.x;
    player.y = sData.playerStart.y;
    player.facing = sData.playerStart.facing;
    const sc = sceneData.scenes[currentScene];
    snapSpencerBehindPlayer(sc);
    locName.textContent = sc.label;
    loadImg(sc.bg);
    renderMapPins();
    updateCaseUI();
    if (clueCount() > 0 || caseState.solved) {
      titlePlayBtn.textContent = caseState.solved ? 'Continue Exploring ▸' : `Continue Case #1 (${clueCount()}/3) ▸`;
      titleNewBtn.style.display = 'inline-block';
    }
    function startFromTitle(reset) {
      if (reset) {
        caseState = { clues: {}, solved: false };
        saveCaseState();
        updateCaseUI();
      }
      initAudio();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      titleActive = false;
      titleScreen.style.opacity = '0';
      setTimeout(() => { titleScreen.style.display = 'none'; }, 350);
      if (sc.introDialogue && clueCount() === 0 && !caseState.solved) {
        showDialogue(sc.introDialogue);
      }
    }
    titlePlayBtn.addEventListener('click', () => startFromTitle(false));
    titleNewBtn.addEventListener('click', () => startFromTitle(true));
    requestAnimationFrame(loop);
  });
})();
