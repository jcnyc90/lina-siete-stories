(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const locName = document.getElementById('loc-name');
  const promptChip = document.getElementById('prompt-chip');
  const dialogueEl = document.getElementById('dialogue');
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const muralModal = document.getElementById('mural-modal');
  const muralClose = document.getElementById('mural-close');
  const mapModal = document.getElementById('map-modal');
  const mapGrid = document.getElementById('map-pins');
  const mapBtn = document.getElementById('map-btn');
  const mapClose = document.getElementById('map-close');
  const soundBtn = document.getElementById('sound-btn');
  const fadeEl = document.getElementById('fade');

  // --- Procedural Web Audio (100% free, zero audio file downloads) ---
  let audioCtx = null;
  let soundOn = false;
  let windGain = null;
  let stepSoundTimer = 0;

  function initAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    // Soft breeze noise buffer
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

  // Matched painterly 4-frame walk sheet (336x122 -> 4 frames of 84x122)
  const paintedWalk = loadImg('assets/jusselia_painted_walk.png');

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

  // --- Game State ---
  let sceneData = null;
  let worldMap = null;
  let currentScene = 'post_office_ext';
  let transitioning = false;
  let animTime = 0;
  const player = { x: 380, y: 585, speed: 255, facing: 'right', moving: false, step: 0 };
  const keys = {};

  // Typewriter dialogue state
  let dialogueQueue = [];
  let activeLine = null;
  let typedChars = 0;
  let typeTimer = 0;

  function showDialogue(lines) {
    dialogueQueue = lines.slice();
    nextDialogueLine();
  }

  function nextDialogueLine() {
    if (dialogueQueue.length === 0) {
      dialogueEl.style.display = 'none';
      activeLine = null;
      return;
    }
    activeLine = dialogueQueue.shift();
    typedChars = 0;
    typeTimer = 0;
    dialogueSpeaker.textContent = activeLine.speaker;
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

  function handleInteract() {
    if (transitioning) return;
    if (mapModal.style.display === 'flex') { mapModal.style.display = 'none'; return; }
    if (muralModal.style.display === 'flex') { muralModal.style.display = 'none'; return; }
    if (dialogueEl.style.display === 'flex') { advanceDialogue(); return; }
    const spot = nearestHotspot();
    if (!spot) return;
    playBlip(560, 0.05, 0.035);
    if (spot.transition) {
      transitionScene(spot.transition.target, spot.transition.x, spot.transition.y, spot.transition.facing);
    } else if (spot.modal === 'mural') {
      muralModal.style.display = 'flex';
    } else if (spot.dialogue) {
      showDialogue(spot.dialogue);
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

    // Update wind-blown leaves & golden-hour motes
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

    if (transitioning || dialogueEl.style.display === 'flex' || muralModal.style.display === 'flex' || mapModal.style.display === 'flex') {
      player.moving = false;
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

    const spot = nearestHotspot();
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

    // Grounded golden-hour shadow
    ctx.fillStyle = 'rgba(57, 46, 64, 0.32)';
    ctx.beginPath();
    ctx.ellipse(sx + 8, sy + 2, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Footstep dust puffs
    for (const p of puffs) {
      const a = Math.max(0, p.life / p.max) * 0.4;
      ctx.fillStyle = `rgba(235, 220, 198, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 + (1 - p.life / p.max) * 5, 0, Math.PI * 2);
      ctx.fill();
    }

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

  function render() {
    const sc = sceneData.scenes[currentScene];
    ctx.fillStyle = '#231c2c';
    ctx.fillRect(0, 0, 1280, 720);

    const bg = loadImg(sc.bg);
    if (bg.ready) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(bg, 0, 0, 1280, 720);
      // Subtle wind sway ripple on exterior tree canopies
      if (sc.ambient && sc.ambient.canopyZones) {
        for (const z of sc.ambient.canopyZones) {
          const sway = Math.sin(animTime * 1.9) * 3.5;
          ctx.drawImage(bg, z.x, z.y, z.w, z.h, z.x + sway, z.y, z.w, z.h);
        }
      }
    }

    // Subtle hotspot markers
    const pulse = 0.22 + 0.14 * Math.sin(animTime * 4);
    for (const h of sc.hotspots) {
      ctx.fillStyle = `rgba(244, 193, 93, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 168, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    drawPlayer();

    // Living-world atmosphere overlays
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
    fetch('world/scenes.json').then(r => r.json()),
    fetch('world/WORLD_MAP.json').then(r => r.json())
  ]).then(([sData, mData]) => {
    sceneData = sData;
    worldMap = mData;
    currentScene = sData.initialScene;
    player.x = sData.playerStart.x;
    player.y = sData.playerStart.y;
    player.facing = sData.playerStart.facing;
    const sc = sceneData.scenes[currentScene];
    locName.textContent = sc.label;
    loadImg(sc.bg);
    renderMapPins();
    if (sc.introDialogue) showDialogue(sc.introDialogue);
    requestAnimationFrame(loop);
  });
})();
