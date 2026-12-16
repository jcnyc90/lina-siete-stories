(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const stageWrap = document.getElementById('stage-wrap');

  const locName = document.getElementById('loc-name');
  const promptChip = document.getElementById('prompt-chip');
  const toastEl = document.getElementById('toast');
  const dialogueEl = document.getElementById('dialogue');
  const dialoguePortrait = document.getElementById('dialogue-portrait');
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const caseModal = document.getElementById('case-modal');
  const caseBtn = document.getElementById('case-btn');
  const caseClose = document.getElementById('case-close');
  const soundBtn = document.getElementById('sound-btn');
  const soundBtnModal = document.getElementById('sound-btn-modal');
  const titleScreen = document.getElementById('title-screen');
  const titlePlayBtn = document.getElementById('title-play-btn');

  let titleActive = true;
  let cw = 1280, ch = 720;

  function syncCanvasSize() {
    if (!stageWrap) return;
    const r = stageWrap.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const aspect = r.width / r.height;
    if (aspect >= 1.2) {
      cw = 1024;
      ch = Math.round(1024 / aspect);
    } else {
      cw = 520;
      ch = Math.round(520 / aspect);
    }
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
  }
  syncCanvasSize();
  window.addEventListener('resize', syncCanvasSize);

  // --- Procedural Web Audio ---
  let audioCtx = null;
  let soundOn = false;
  let stepTimer = 0;

  function initAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  }
  function toggleSound() {
    try {
      initAudio();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (_) {}
    soundOn = !soundOn;
    const t = soundOn ? 'Sound: On' : 'Sound: Off';
    if (soundBtn) soundBtn.textContent = t;
    if (soundBtnModal) soundBtnModal.textContent = t;
  }
  if (soundBtn) soundBtn.addEventListener('click', toggleSound);
  if (soundBtnModal) soundBtnModal.addEventListener('click', toggleSound);

  function playBlip(freq = 520, dur = 0.045, vol = 0.035) {
    if (!soundOn || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(vol, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  // --- Sprites ---
  function loadImg(src) {
    const img = new Image();
    img.ready = false;
    img.onload = () => { img.ready = true; };
    img.src = src;
    return img;
  }
  const jusseliaWalk = loadImg('assets/jusselia_painted_walk.png');
  const spencerWalk = loadImg('assets/spencer_painted_walk.png');

  // =========================================================================
  // ONE CONTINUOUS SCROLLING 2D 3/4 JACKSON HEIGHTS WORLD (N / S / E / W)
  // Real Jackson Heights Grid:
  //   Streets (West -> East): 73rd St .. 83rd St
  //   Avenues (North -> South): Northern Blvd, 34th Ave, 35th Ave, 37th Ave, Roosevelt Ave
  // =========================================================================
  const ST_X = {
    73: 220, 74: 660, 75: 1100, 76: 1540, 77: 1980,
    78: 2420, 79: 2860, 80: 3300, 81: 3740, 82: 4180, 83: 4620
  };
  const AVE_Y = {
    northern: 260,
    ave34: 820,
    ave35: 1380,
    ave37: 1940,
    roosevelt: 2500
  };
  const WORLD_W = 4860;
  const WORLD_H = 2820;
  const ROAD_W = 84;
  const AVE_H = 92;
  const SIDEWALK = 34;

  // Deterministic pseudo-random helper for cozy window lights & tree placement
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // Real Jackson Heights Landmarks, Historic Buildings & Local Spots
  const LANDMARKS = [
    // 37th Ave South Side (between 37th Ave and Roosevelt Ave)
    {
      id: 'ps69', name: 'P.S. 69Q', addr: '77-02 37th Ave',
      st: 77, ave: 'ave37', side: 'south', style: 'school',
      wall: '#9c4b3f', roof: '#6f3a36', awning: '#2a5a44', floors: 4,
      blurb: 'Historic Jackson Heights public elementary school right across from Lety\'s Bakery.'
    },
    {
      id: 'post_office', name: '78-02 Post Office', addr: '78-02 37th Ave',
      st: 78, ave: 'ave37', side: 'south', style: 'limestone',
      wall: '#d8cbb4', roof: '#9e8f7a', awning: '#2f4e73', floors: 3,
      blurb: '1937 Art Deco limestone Jackson Heights Post Office — home to the 1940 New Deal lobby mural.'
    },
    {
      id: 'mango_rico', name: 'Mango Rico', addr: '75-28 37th Ave',
      st: 75, ave: 'ave37', side: 'south', style: 'shop',
      wall: '#c26c49', roof: '#8f4934', awning: '#d98a2b', floors: 2,
      blurb: 'Bright neighborhood favorite for fresh tropical juices, batidos, and mango cups.'
    },
    {
      id: 'pilates', name: '2nd Story Pilates', addr: '81-10 37th Ave',
      st: 81, ave: 'ave37', side: 'south', style: 'shop',
      wall: '#a8654e', roof: '#7c4839', awning: '#5b4b7a', floors: 3,
      blurb: 'Sunlit second-floor movement studio overlooking the 37th Ave tree canopy.'
    },

    // 37th Ave North Side (between 35th Ave and 37th Ave)
    {
      id: 'kl_deli', name: 'K & L Delicatessen', addr: '76-01 37th Ave',
      st: 76, ave: 'ave37', side: 'north', style: 'shop',
      wall: '#9e5344', roof: '#743b33', awning: '#b83d35', floors: 3,
      blurb: 'Classic Jackson Heights corner deli and neighborhood staple on 37th Ave.'
    },
    {
      id: 'letys', name: "Lety's Bakery & Cafe", addr: '77-07 37th Ave',
      st: 77, ave: 'ave37', side: 'north', style: 'shop',
      wall: '#b8684c', roof: '#854736', awning: '#2e6f56', floors: 2,
      blurb: 'Warm empanadas, pan de bono, and cortaditos right across from P.S. 69Q.'
    },
    {
      id: 'arepa_lady', name: 'Arepa Lady', addr: '77-17 37th Ave',
      st: 77, ave: 'ave37', side: 'north', slot: 1, style: 'shop',
      wall: '#c77a52', roof: '#8f5238', awning: '#c98a2c', floors: 2,
      blurb: 'Legendary Colombian arepas de choclo and quesillo griddled hot to order.'
    },
    {
      id: 'parva_37', name: 'Parva Cafe', addr: '37th Ave & 79th St',
      st: 79, ave: 'ave37', side: 'north', style: 'shop',
      wall: '#a35645', roof: '#783c32', awning: '#c95238', floors: 3,
      blurb: 'Cozy neighborhood cafe with warm pastries, espresso, and sunlit sidewalk tables.'
    },
    {
      id: 'patel_bros', name: 'Patel Brothers', addr: '37-27 74th St',
      st: 74, ave: 'ave37', side: 'south', style: 'shop',
      wall: '#b36b48', roof: '#7d4932', awning: '#d47e26', floors: 2,
      blurb: 'Iconic South Asian grocer filling 74th St with cardamom, fresh produce, and sweets.'
    },

    // Historic Garden Apartments (35th Ave & 34th Ave Historic District!)
    {
      id: 'greystones', name: 'The Greystones (1917)', addr: '35th Ave & 80th St',
      st: 80, ave: 'ave35', side: 'north', style: 'historic',
      wall: '#bfb6a8', roof: '#787168', awning: '#2d5444', floors: 5,
      blurb: 'Early Jackson Heights landmarked limestone & grey-brick garden apartments.'
    },
    {
      id: 'towers', name: 'The Towers (1924)', addr: '34th Ave & 80th St',
      st: 80, ave: 'ave34', side: 'south', style: 'historic',
      wall: '#9c4c40', roof: '#6b332d', awning: '#2f5c48', floors: 6,
      blurb: 'Grand Neo-Georgian garden apartment complex with a private lush central courtyard.'
    },
    {
      id: 'chateau', name: 'The Chateau (1922)', addr: '34th Ave & 81st St',
      st: 81, ave: 'ave34', side: 'south', style: 'historic',
      wall: '#a86452', roof: '#4e5969', awning: '#385882', floors: 5,
      blurb: 'French Renaissance mansard-roof garden apartments designed by Andrew J. Thomas.'
    },
    {
      id: 'berkeley', name: 'The Berkeley (1937)', addr: '35th Ave & 77th St',
      st: 77, ave: 'ave35', side: 'north', style: 'historic',
      wall: '#b05b46', roof: '#753c31', awning: '#2c5a46', floors: 6,
      blurb: 'Art Deco pre-war co-op anchoring the western edge of the Historic District.'
    },

    // Northern Blvd
    {
      id: 'parva_nb', name: 'Parva Bakeshop', addr: '82-01 Northern Blvd',
      st: 82, ave: 'northern', side: 'north', style: 'shop',
      wall: '#b86c50', roof: '#824936', awning: '#c44d39', floors: 2,
      blurb: 'Beloved Colombian bakery on Northern Blvd known for almojabanas and fresh bread.'
    },
    {
      id: 'train7', name: '74th St–Broadway / 7 Train', addr: '74-01 Roosevelt Ave',
      st: 74, ave: 'roosevelt', side: 'north', style: 'transit',
      wall: '#7e7688', roof: '#524b5c', awning: '#8d3b9c', floors: 2,
      blurb: 'The heart of Queens transit — elevated 7 train rattling overhead above Roosevelt Ave.'
    }
  ];

  // Build every solid city block of Jackson Heights (real buildings + parks + plazas!)
  const buildings = [];
  const parks = [];
  const trees = [];
  const lamps = [];

  const aveOrder = ['northern', 'ave34', 'ave35', 'ave37', 'roosevelt'];
  const stNums = [73, 74, 75, 76, 77, 78, 79, 80, 81, 82];

  // 1. Travers Park (77th St to 78th St, right on 34th Ave Open Street!)
  parks.push({
    name: 'Travers Park & Farmers Market',
    addr: '78-01 34th Ave',
    x: ST_X[77] + ROAD_W / 2 + SIDEWALK,
    y: AVE_Y.northern + AVE_H / 2 + SIDEWALK,
    w: (ST_X[78] - ST_X[77]) - ROAD_W - SIDEWALK * 2,
    h: (AVE_Y.ave34 - AVE_Y.northern) - AVE_H - SIDEWALK * 2,
    isMarket: true
  });

  // 2. Diversity Plaza (73rd St to 74th St, between 37th Ave and Roosevelt Ave!)
  parks.push({
    name: 'Diversity Plaza',
    addr: '37-11 73rd St',
    x: ST_X[73] + ROAD_W / 2 + SIDEWALK,
    y: AVE_Y.ave37 + AVE_H / 2 + SIDEWALK,
    w: (ST_X[74] - ST_X[73]) - ROAD_W - SIDEWALK * 2,
    h: (AVE_Y.roosevelt - AVE_Y.ave37) - AVE_H - SIDEWALK * 2,
    isPlaza: true
  });

  function isParkBlock(st, topAve) {
    if (st === 77 && topAve === 'northern') return true; // Travers Park
    if (st === 73 && topAve === 'ave37') return true;    // Diversity Plaza
    return false;
  }

  // Generate warm 3/4 Jackson Heights brick buildings for every city block
  let bId = 0;
  const brickWalls = ['#9e5042', '#8c463d', '#ab5e48', '#b56e52', '#824a46', '#a85a4b', '#c2815d'];
  const brickRoofs = ['#6e3731', '#63312d', '#7a4134', '#804c3a', '#5c3333', '#753d35', '#8a5840'];
  const awnings = ['#2e6f56', '#b5443a', '#c98a2c', '#385882', '#7a3b58', '#3c6b47'];

  for (let ai = 0; ai < aveOrder.length - 1; ai++) {
    const topAve = aveOrder[ai];
    const botAve = aveOrder[ai + 1];
    const yTop = AVE_Y[topAve] + AVE_H / 2 + SIDEWALK;
    const yBot = AVE_Y[botAve] - AVE_H / 2 - SIDEWALK;
    const blockH = yBot - yTop;

    for (const st of stNums) {
      const xLeft = ST_X[st] + ROAD_W / 2 + SIDEWALK;
      const xRight = ST_X[st + 1] - ROAD_W / 2 - SIDEWALK;
      const blockW = xRight - xLeft;

      // Curbside autumn trees & streetlamps along every block
      for (let tx = xLeft + 24; tx < xRight - 16; tx += 95) {
        trees.push({ x: tx, y: yTop - 14, r: 16 + (bId % 4), hue: (tx + yTop) % 3 });
        trees.push({ x: tx + 34, y: yBot + 14, r: 16 + ((bId + 1) % 4), hue: (tx + yBot) % 3 });
      }
      lamps.push({ x: xLeft - 6, y: yTop - 14 });
      lamps.push({ x: xRight + 6, y: yBot + 14 });

      if (isParkBlock(st, topAve)) continue;

      // Split each city block into a North row (facing topAve) and South row (facing botAve)
      // with a charming Jackson Heights garden courtyard / alleyway between them!
      const isCommercialBot = (botAve === 'ave37' || botAve === 'roosevelt');
      const isCommercialTop = (topAve === 'ave37' || topAve === 'northern');
      const rowH = Math.floor((blockH - 36) / 2);

      // North half of block (faces topAve) — 2 buildings side by side
      const colsTop = 2;
      const wTop = Math.floor((blockW - 10) / colsTop);
      for (let c = 0; c < colsTop; c++) {
        bId++;
        const lm = LANDMARKS.find(l => l.st === st && l.ave === topAve && l.side === 'south' && (l.slot || 0) === c);
        const bx = xLeft + c * (wTop + 10);
        const by = yTop;
        const floors = lm ? lm.floors : (isCommercialTop ? 2 + (bId % 2) : 4 + (bId % 2));
        buildings.push({
          id: lm ? lm.id : `b_${bId}`,
          x: bx, y: by, w: wTop, h: rowH,
          wallH: 22 + floors * 14,
          floors,
          wall: lm ? lm.wall : brickWalls[bId % brickWalls.length],
          roof: lm ? lm.roof : brickRoofs[bId % brickRoofs.length],
          awning: lm ? lm.awning : (isCommercialTop ? awnings[bId % awnings.length] : null),
          name: lm ? lm.name : null,
          addr: lm ? lm.addr : null,
          blurb: lm ? lm.blurb : null,
          style: lm ? lm.style : (isCommercialTop ? 'shop' : 'apt'),
          seed: bId
        });
      }

      // South half of block (faces botAve) — 2 buildings side by side
      const colsBot = 2;
      const wBot = Math.floor((blockW - 10) / colsBot);
      for (let c = 0; c < colsBot; c++) {
        bId++;
        const lm = LANDMARKS.find(l => l.st === st && l.ave === botAve && l.side === 'north' && (l.slot || 0) === c);
        const bx = xLeft + c * (wBot + 10);
        const by = yBot - rowH;
        const floors = lm ? lm.floors : (isCommercialBot ? 2 + (bId % 2) : 4 + (bId % 2));
        buildings.push({
          id: lm ? lm.id : `b_${bId}`,
          x: bx, y: by, w: wBot, h: rowH,
          wallH: 22 + floors * 14,
          floors,
          wall: lm ? lm.wall : brickWalls[bId % brickWalls.length],
          roof: lm ? lm.roof : brickRoofs[bId % brickRoofs.length],
          awning: lm ? lm.awning : (isCommercialBot ? awnings[bId % awnings.length] : null),
          name: lm ? lm.name : null,
          addr: lm ? lm.addr : null,
          blurb: lm ? lm.blurb : null,
          style: lm ? lm.style : (isCommercialBot ? 'shop' : 'apt'),
          seed: bId
        });
      }
    }
  }

  // Also add Northern Blvd North-side shops (including Parva Bakeshop at 82-01 Northern Blvd!)
  for (const st of stNums) {
    bId++;
    const xLeft = ST_X[st] + ROAD_W / 2 + SIDEWALK;
    const xRight = ST_X[st + 1] - ROAD_W / 2 - SIDEWALK;
    const lm = LANDMARKS.find(l => l.st === st && l.ave === 'northern' && l.side === 'north');
    buildings.push({
      id: lm ? lm.id : `bn_${bId}`,
      x: xLeft, y: 36, w: xRight - xLeft, h: AVE_Y.northern - AVE_H / 2 - SIDEWALK - 36,
      wallH: 48,
      floors: 2,
      wall: lm ? lm.wall : brickWalls[bId % brickWalls.length],
      roof: lm ? lm.roof : brickRoofs[bId % brickRoofs.length],
      awning: lm ? lm.awning : awnings[bId % awnings.length],
      name: lm ? lm.name : null,
      addr: lm ? lm.addr : null,
      blurb: lm ? lm.blurb : null,
      style: 'shop',
      seed: bId
    });
  }

  // --- Player & Spencer starting right on 37th Ave & 78th St sidewalk in front of 78-02 Post Office! ---
  const player = {
    x: ST_X[78] + 95,
    y: AVE_Y.ave37 + AVE_H / 2 + 16,
    facing: 'right',
    moving: false,
    step: 0,
    speed: 205
  };
  const spencer = {
    x: player.x - 42,
    y: player.y + 4,
    facing: 'right',
    moving: false,
    step: 0,
    speed: 200
  };

  // --- Ambient Leaves & Passing 7 Train ---
  const leaves = Array.from({ length: 24 }, () => ({
    x: Math.random() * 1280,
    y: Math.random() * 900,
    vx: 16 + Math.random() * 24,
    vy: 10 + Math.random() * 18,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 2.5,
    w: 5 + Math.random() * 4,
    h: 3 + Math.random() * 3,
    color: ['#e89b3c', '#d96b38', '#f4c15d', '#c94c38'][Math.floor(Math.random() * 4)]
  }));
  let trainX = -600;
  let animTime = 0;

  // --- Dialogue ---
  let dialogueQueue = [];
  let activeLine = null;
  let typedChars = 0;
  let typeTimer = 0;

  function showDialogue(lines) {
    dialogueQueue = lines.slice();
    dialogueEl.style.display = 'flex';
    nextLine();
  }
  function nextLine() {
    if (!dialogueQueue.length) {
      dialogueEl.style.display = 'none';
      activeLine = null;
      return;
    }
    activeLine = dialogueQueue.shift();
    typedChars = 0;
    typeTimer = 0;
    dialogueSpeaker.textContent = activeLine.speaker;
    dialogueText.textContent = '';
    dialoguePortrait.src = activeLine.speaker === 'Spencer'
      ? 'assets/spencer_portrait.png'
      : 'assets/jusselia_v3_portrait.png';
  }
  function advanceDialogue() {
    if (!activeLine) return;
    if (typedChars < activeLine.text.length) {
      typedChars = activeLine.text.length;
      dialogueText.textContent = activeLine.text;
    } else {
      playBlip(540, 0.04, 0.03);
      nextLine();
    }
  }
  dialogueEl.addEventListener('click', advanceDialogue);

  // --- Collision (Solid Buildings — Smooth Sidewalk Gliding!) ---
  function hitsBuilding(px, py) {
    const r = 10;
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (px + r > b.x && px - r < b.x + b.w && py + 6 > b.y && py - 8 < b.y + b.h) {
        return true;
      }
    }
    return false;
  }

  function nearestInteractable() {
    let best = null, bestD = 78;
    for (const b of buildings) {
      if (!b.name) continue;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h; // front doorway
      const d = Math.hypot(player.x - cx, player.y - cy);
      if (d < bestD) { bestD = d; best = b; }
    }
    for (const pk of parks) {
      const cx = pk.x + pk.w / 2, cy = pk.y + pk.h / 2;
      if (player.x > pk.x - 20 && player.x < pk.x + pk.w + 20 && player.y > pk.y - 20 && player.y < pk.y + pk.h + 20) {
        return { name: pk.name, addr: pk.addr, blurb: pk.isMarket ? 'Lush neighborhood park & Sunday Greenmarket right along the 34th Ave Open Street!' : 'Lively Jackson Heights pedestrian plaza filled with street food, music, and neighbors.' };
      }
    }
    return best;
  }

  function handleInteract() {
    if (titleActive) return;
    if (caseModal && caseModal.style.display === 'flex') { caseModal.style.display = 'none'; return; }
    if (dialogueEl.style.display === 'flex') { advanceDialogue(); return; }
    const near = nearestInteractable();
    if (near) {
      playBlip(620, 0.05, 0.04);
      showDialogue([
        { speaker: 'Jusselia', text: `${near.name} (${near.addr}) — ${near.blurb}` },
        { speaker: 'Spencer', text: '*Tail wag!* Ready to keep exploring the neighborhood!' }
      ]);
    }
  }

  // --- Controls: Keyboard + Bulletproof iOS SVG D-Pad + Direct Touch-and-Drag Joystick ---
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (!titleActive && (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      handleInteract();
    }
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
  document.getElementById('interact-btn').addEventListener('click', handleInteract);

  const joy = { active: false, id: null, ox: 0, oy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };
  function canvasPt(touch) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (touch.clientX - r.left) * (cw / r.width),
      y: (touch.clientY - r.top) * (ch / r.height)
    };
  }
  canvas.addEventListener('touchstart', (e) => {
    if (titleActive || dialogueEl.style.display === 'flex' || (caseModal && caseModal.style.display === 'flex')) return;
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
        const maxR = 56;
        if (dist > 6) {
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

  if (caseBtn && caseModal) {
    caseBtn.addEventListener('click', () => {
      caseModal.style.display = caseModal.style.display === 'flex' ? 'none' : 'flex';
    });
  }
  if (caseClose && caseModal) {
    caseClose.addEventListener('click', () => { caseModal.style.display = 'none'; });
  }

  function startFromTitle(e) {
    if (e) e.preventDefault();
    if (!titleActive) return;
    titleActive = false;
    titleScreen.style.opacity = '0';
    titleScreen.style.pointerEvents = 'none';
    setTimeout(() => { titleScreen.style.display = 'none'; }, 260);
    try {
      initAudio();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (_) {}
  }
  titlePlayBtn.addEventListener('click', startFromTitle);
  titlePlayBtn.addEventListener('touchend', startFromTitle, { passive: false });

  // --- Update Loop (100% Seamless N / S / E / W Movement!) ---
  function currentStreetLabel() {
    let bestSt = 78, bestStD = Infinity;
    for (const [num, x] of Object.entries(ST_X)) {
      const d = Math.abs(player.x - x);
      if (d < bestStD) { bestStD = d; bestSt = num; }
    }
    const aveNames = {
      northern: 'Northern Blvd',
      ave34: '34th Ave Open St',
      ave35: '35th Ave',
      ave37: '37th Ave',
      roosevelt: 'Roosevelt Ave'
    };
    let bestAve = '37th Ave', bestAveD = Infinity;
    for (const [k, y] of Object.entries(AVE_Y)) {
      const d = Math.abs(player.y - y);
      if (d < bestAveD) { bestAveD = d; bestAve = aveNames[k]; }
    }
    return `${bestAve} & ${bestSt}th St`;
  }

  function update(dt) {
    animTime += dt;
    trainX += 260 * dt;
    if (trainX > WORLD_W + 700) trainX = -700;

    for (const lf of leaves) {
      lf.x += lf.vx * dt;
      lf.y += (lf.vy + Math.sin(animTime * 2.2 + lf.x * 0.01) * 10) * dt;
      lf.rot += lf.vrot * dt;
      if (lf.x > cw + 20) lf.x = -20;
      if (lf.y > ch + 20) lf.y = -20;
    }

    if (activeLine && typedChars < activeLine.text.length) {
      typeTimer += dt;
      while (typeTimer >= 0.02 && typedChars < activeLine.text.length) {
        typeTimer -= 0.02;
        typedChars++;
      }
      dialogueText.textContent = activeLine.text.slice(0, typedChars);
    }

    if (titleActive || dialogueEl.style.display === 'flex' || (caseModal && caseModal.style.display === 'flex')) {
      player.moving = false; spencer.moving = false;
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
      if (dx < -0.1) player.facing = 'left';
      else if (dx > 0.1) player.facing = 'right';
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;

      const nx = Math.max(80, Math.min(WORLD_W - 80, player.x + dx * player.speed * dt));
      const ny = Math.max(120, Math.min(WORLD_H - 80, player.y + dy * player.speed * dt));
      if (!hitsBuilding(nx, player.y)) player.x = nx;
      if (!hitsBuilding(player.x, ny)) player.y = ny;

      player.moving = true;
      player.step += dt * 7.8;
      stepTimer -= dt;
      if (stepTimer <= 0) {
        stepTimer = 0.28;
        playBlip(135 + Math.random() * 20, 0.03, 0.02);
      }
    } else {
      player.moving = false;
      player.step = 0;
    }

    // Spencer trots smoothly beside/behind Jusselia
    const tx = player.x + (player.facing === 'right' ? -38 : 38);
    const ty = player.y + 4;
    const sdx = tx - spencer.x, sdy = ty - spencer.y;
    const sdist = Math.hypot(sdx, sdy);
    if (sdist > 10) {
      const m = Math.min(sdist, spencer.speed * dt);
      spencer.x += (sdx / sdist) * m;
      spencer.y += (sdy / sdist) * m;
      if (Math.abs(sdx) > 3) spencer.facing = sdx < 0 ? 'left' : 'right';
      spencer.moving = true;
      spencer.step += dt * 10;
    } else {
      spencer.moving = false;
      spencer.step = 0;
      spencer.facing = player.facing;
    }

    const near = nearestInteractable();
    if (near) {
      promptChip.textContent = `${near.name} (${near.addr}) — Tap Interact`;
      promptChip.style.display = 'block';
      locName.textContent = near.name;
    } else {
      promptChip.style.display = 'none';
      locName.textContent = currentStreetLabel();
    }
  }

  // =========================================================================
  // COZY 2D 3/4 RPG RENDERER (Stardew / EarthBound / Golden-Hour Queens Style)
  // =========================================================================
  function drawBuilding(b) {
    const roofY = b.y - b.wallH;

    // Ground drop shadow
    ctx.fillStyle = 'rgba(38, 28, 46, 0.26)';
    ctx.fillRect(b.x + 8, b.y + 8, b.w, b.h);

    // 1. South-Facing 3/4 Brick / Limestone Front Facade
    const faceY = b.y + b.h - b.wallH;
    ctx.fillStyle = b.wall;
    ctx.fillRect(b.x, faceY, b.w, b.wallH);

    // Subtle horizontal brick courses & cornice trim
    ctx.fillStyle = 'rgba(42, 28, 38, 0.14)';
    for (let cy = faceY + 12; cy < b.y + b.h - 24; cy += 12) {
      ctx.fillRect(b.x, cy, b.w, 1.5);
    }
    ctx.fillStyle = 'rgba(255, 244, 224, 0.28)';
    ctx.fillRect(b.x, faceY, b.w, 4);

    // 2. Rooftop (3/4 top face)
    ctx.fillStyle = b.roof;
    ctx.fillRect(b.x, roofY, b.w, b.h);
    ctx.strokeStyle = '#362a3d';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, roofY, b.w, b.h);

    // Inner roof parapet ledge
    ctx.fillStyle = 'rgba(32, 24, 40, 0.22)';
    ctx.fillRect(b.x + 8, roofY + 8, b.w - 16, b.h - 16);

    // 3. Upper-Story Apartment Windows (warm golden evening lights + limestone sills)
    const winFloors = Math.max(1, Math.min(4, Math.floor((b.wallH - 28) / 20)));
    const cols = Math.max(2, Math.floor((b.w - 22) / 28));
    const stepX = (b.w - 22) / cols;
    for (let f = 0; f < winFloors; f++) {
      const wy = faceY + 10 + f * 20;
      if (wy > b.y + b.h - 32) break;
      for (let c = 0; c < cols; c++) {
        const wx = b.x + 11 + c * stepX + (stepX - 13) / 2;
        const lit = hash(b.seed * 19 + f * 7 + c * 3) > 0.52;
        ctx.fillStyle = lit ? '#ffe29c' : '#33293c';
        ctx.fillRect(wx, wy, 13, 13);
        ctx.strokeStyle = '#2c2233';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(wx, wy, 13, 13);
        // Window mullion & warm limestone sill
        ctx.fillStyle = '#e8dcc6';
        ctx.fillRect(wx - 1.5, wy + 13, 16, 2.5);
      }
    }

    // 4. Ground-Floor Storefront OR Stoop Entrance
    const baseY = b.y + b.h;
    if (b.awning) {
      // Glowing shop display windows + doorway
      ctx.fillStyle = '#2d2336';
      ctx.fillRect(b.x + 8, baseY - 24, b.w - 16, 24);
      ctx.fillStyle = '#ffe5a8';
      ctx.fillRect(b.x + 12, baseY - 20, b.w * 0.32, 16);
      ctx.fillRect(b.x + b.w - 12 - b.w * 0.32, baseY - 20, b.w * 0.32, 16);
      // Warm wood door in center
      ctx.fillStyle = '#6b422d';
      ctx.fillRect(b.x + b.w / 2 - 11, baseY - 22, 22, 22);
      ctx.fillStyle = '#f4c15d';
      ctx.fillRect(b.x + b.w / 2 + 5, baseY - 12, 3, 3);

      // Striped cozy awning
      ctx.fillStyle = b.awning;
      ctx.fillRect(b.x + 5, baseY - 30, b.w - 10, 9);
      ctx.fillStyle = 'rgba(255, 247, 232, 0.35)';
      for (let sx = b.x + 9; sx < b.x + b.w - 12; sx += 14) {
        ctx.fillRect(sx, baseY - 30, 6, 9);
      }
      ctx.strokeStyle = '#2b2033';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x + 5, baseY - 30, b.w - 10, 9);
    } else {
      // Pre-war apartment doorway & limestone stoop
      ctx.fillStyle = '#5c3c2e';
      ctx.fillRect(b.x + b.w / 2 - 13, baseY - 24, 26, 24);
      ctx.fillStyle = '#d9ccb6';
      ctx.fillRect(b.x + b.w / 2 - 18, baseY - 4, 36, 7);
    }

    // Outline front facade cleanly
    ctx.strokeStyle = '#362a3d';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, faceY, b.w, b.wallH);

    // 5. Real Storefront / Landmark Signboard
    if (b.name) {
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(b.name).width + 16;
      const sx = b.x + b.w / 2;
      const sy = baseY - 39;
      ctx.fillStyle = 'rgba(24, 18, 34, 0.92)';
      ctx.strokeStyle = '#f4c15d';
      ctx.lineWidth = 1.6;
      ctx.fillRect(sx - tw / 2, sy - 10, tw, 20);
      ctx.strokeRect(sx - tw / 2, sy - 10, tw, 20);
      ctx.fillStyle = '#fff7e8';
      ctx.fillText(b.name, sx, sy);
    }
  }

  function drawTree(t) {
    const sway = Math.sin(animTime * 1.8 + t.x * 0.03) * 2.2;
    // Shadow
    ctx.fillStyle = 'rgba(38, 28, 46, 0.25)';
    ctx.beginPath(); ctx.ellipse(t.x + 4, t.y + 4, t.r * 0.95, t.r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    // Trunk
    ctx.fillStyle = '#5e4030';
    ctx.fillRect(t.x - 3.5, t.y - 16, 7, 18);
    // Layered golden-autumn & leafy green canopy
    const cols = [
      ['#4b7a44', '#699952', '#8db865'],
      ['#b86a35', '#d98c3f', '#f0b654'],
      ['#567d46', '#7ba356', '#c99c47']
    ][t.hue % 3];
    ctx.fillStyle = cols[0];
    ctx.beginPath(); ctx.arc(t.x + sway, t.y - 22, t.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cols[1];
    ctx.beginPath(); ctx.arc(t.x - 4 + sway, t.y - 25, t.r * 0.78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cols[2];
    ctx.beginPath(); ctx.arc(t.x + 4 + sway, t.y - 28, t.r * 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2f2436';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(t.x + sway, t.y - 22, t.r, 0, Math.PI * 2); ctx.stroke();
  }

  function drawCharacter(chObj, sprite, isSpencer) {
    const bob = chObj.moving ? Math.abs(Math.sin(chObj.step * Math.PI * 0.5)) * 2.2 : 0;
    ctx.fillStyle = 'rgba(38, 28, 46, 0.36)';
    ctx.beginPath();
    ctx.ellipse(chObj.x, chObj.y + 2, isSpencer ? 15 : 18, isSpencer ? 5 : 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (sprite.ready) {
      const fw = sprite.naturalWidth / 4, fh = sprite.naturalHeight;
      const col = isSpencer
        ? (chObj.moving ? Math.floor(chObj.step) % 4 : 0)
        : (chObj.moving ? 1 + (Math.floor(chObj.step) % 3) : 0);
      const dw = isSpencer ? 44 : 54;
      const dh = isSpencer ? 41 : 78;
      ctx.save();
      ctx.translate(Math.round(chObj.x), Math.round(chObj.y - bob));
      if (chObj.facing === 'left') ctx.scale(-1, 1);
      ctx.drawImage(sprite, col * fw, 0, fw, fh, -dw / 2, -dh + 6, dw, dh);
      ctx.restore();
    }
  }

  function render() {
    syncCanvasSize();
    const camX = Math.max(0, Math.min(WORLD_W - cw, player.x - cw / 2));
    const camY = Math.max(0, Math.min(WORLD_H - ch, player.y - ch / 2));

    // 1. Sunlit Sidewalk Base
    ctx.fillStyle = '#dfd1ba';
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // Subtle sidewalk paving tile grid inside viewport
    ctx.strokeStyle = 'rgba(130, 112, 92, 0.14)';
    ctx.lineWidth = 1;
    const gx0 = Math.floor(camX / 32) * 32;
    const gy0 = Math.floor(camY / 32) * 32;
    for (let x = gx0; x < camX + cw + 32; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, camY); ctx.lineTo(x, camY + ch); ctx.stroke();
    }
    for (let y = gy0; y < camY + ch + 32; y += 32) {
      ctx.beginPath(); ctx.moveTo(camX, y); ctx.lineTo(camX + cw, y); ctx.stroke();
    }

    // 2. Parks & Plazas (Travers Park & Diversity Plaza)
    for (const pk of parks) {
      if (pk.x + pk.w < camX - 60 || pk.x > camX + cw + 60 || pk.y + pk.h < camY - 60 || pk.y > camY + ch + 60) continue;
      if (pk.isPlaza) {
        ctx.fillStyle = '#d4bf9e';
        ctx.fillRect(pk.x, pk.y, pk.w, pk.h);
        ctx.strokeStyle = '#9c8669'; ctx.lineWidth = 3;
        ctx.strokeRect(pk.x, pk.y, pk.w, pk.h);
        // Cozy cafe umbrellas in Diversity Plaza
        for (let ux = pk.x + 60; ux < pk.x + pk.w - 40; ux += 85) {
          for (let uy = pk.y + 70; uy < pk.y + pk.h - 50; uy += 110) {
            ctx.fillStyle = '#c95238';
            ctx.beginPath(); ctx.arc(ux, uy, 16, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#fff5e0'; ctx.lineWidth = 2; ctx.stroke();
          }
        }
      } else {
        // Travers Park lush green lawn & gravel walking paths
        ctx.fillStyle = '#6c9c54';
        ctx.fillRect(pk.x, pk.y, pk.w, pk.h);
        ctx.fillStyle = '#cbb99d';
        ctx.fillRect(pk.x + pk.w / 2 - 22, pk.y, 44, pk.h);
        ctx.fillRect(pk.x, pk.y + pk.h / 2 - 20, pk.w, 40);
        // Sunday Farmers Market white canopies along 34th Ave edge!
        for (let mx = pk.x + 30; mx < pk.x + pk.w - 50; mx += 72) {
          ctx.fillStyle = '#fff8eb';
          ctx.fillRect(mx, pk.y + pk.h - 46, 52, 34);
          ctx.strokeStyle = '#2e6f56'; ctx.lineWidth = 2;
          ctx.strokeRect(mx, pk.y + pk.h - 46, 52, 34);
        }
      }
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(24, 18, 34, 0.84)';
      const tw = ctx.measureText(pk.name).width + 18;
      ctx.fillRect(pk.x + pk.w / 2 - tw / 2, pk.y + 16, tw, 24);
      ctx.fillStyle = '#f4c15d';
      ctx.fillText(pk.name, pk.x + pk.w / 2, pk.y + 32);
    }

    // 3. Real Jackson Heights Avenues (East-West) & Numbered Cross Streets (North-South)
    // Curbs
    ctx.fillStyle = '#b5a48b';
    for (const y of Object.values(AVE_Y)) ctx.fillRect(0, y - AVE_H / 2 - 4, WORLD_W, AVE_H + 8);
    for (const x of Object.values(ST_X)) ctx.fillRect(x - ROAD_W / 2 - 4, 0, ROAD_W + 8, WORLD_H);

    // Asphalt roadways (34th Ave Open Street is warm pedestrian-friendly tan-grey!)
    for (const [k, y] of Object.entries(AVE_Y)) {
      ctx.fillStyle = k === 'ave34' ? '#635c6b' : '#4a4454';
      ctx.fillRect(0, y - AVE_H / 2, WORLD_W, AVE_H);
      // Golden double centerlines on major avenues
      if (k !== 'ave34') {
        ctx.strokeStyle = 'rgba(244, 193, 93, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([16, 12]);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    for (const x of Object.values(ST_X)) {
      ctx.fillStyle = '#4a4454';
      ctx.fillRect(x - ROAD_W / 2, 0, ROAD_W, WORLD_H);
    }

    // White NYC Crosswalk Zebra Stripes at Every Intersection!
    ctx.fillStyle = 'rgba(255, 248, 236, 0.68)';
    for (const x of Object.values(ST_X)) {
      if (x < camX - 120 || x > camX + cw + 120) continue;
      for (const y of Object.values(AVE_Y)) {
        if (y < camY - 120 || y > camY + ch + 120) continue;
        for (let s = -28; s <= 28; s += 14) {
          ctx.fillRect(x + s - 3, y - AVE_H / 2 - 14, 7, 12);
          ctx.fillRect(x + s - 3, y + AVE_H / 2 + 2, 7, 12);
          ctx.fillRect(x - ROAD_W / 2 - 14, y + s - 3, 12, 7);
          ctx.fillRect(x + ROAD_W / 2 + 2, y + s - 3, 12, 7);
        }
      }
    }

    // Classic Green NYC Street Signs at Intersections
    const aveLabels = { northern: 'NORTHERN BLVD', ave34: '34 AVE OPEN ST', ave35: '35 AVE', ave37: '37 AVE', roosevelt: 'ROOSEVELT AVE' };
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    for (const [stNum, x] of Object.entries(ST_X)) {
      if (x < camX - 100 || x > camX + cw + 100) continue;
      for (const [ak, y] of Object.entries(AVE_Y)) {
        if (y < camY - 100 || y > camY + ch + 100) continue;
        const label = `${aveLabels[ak]} · ${stNum} ST`;
        const tw = ctx.measureText(label).width + 12;
        ctx.fillStyle = '#1b5e3a';
        ctx.strokeStyle = '#e8f5ec';
        ctx.lineWidth = 1.2;
        ctx.fillRect(x - tw / 2, y - 9, tw, 18);
        ctx.strokeRect(x - tw / 2, y - 9, tw, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, x, y + 3.5);
      }
    }

    // 4. Y-Sorted 3/4 Buildings, Trees, Spencer & Jusselia!
    const drawList = [];
    for (const b of buildings) {
      if (b.x + b.w < camX - 80 || b.x > camX + cw + 80 || b.y + b.h < camY - 120 || b.y - b.wallH > camY + ch + 80) continue;
      drawList.push({ type: 'b', y: b.y + b.h, obj: b });
    }
    for (const t of trees) {
      if (t.x < camX - 50 || t.x > camX + cw + 50 || t.y < camY - 60 || t.y > camY + ch + 60) continue;
      drawList.push({ type: 't', y: t.y, obj: t });
    }
    drawList.push({ type: 'spencer', y: spencer.y });
    drawList.push({ type: 'player', y: player.y });
    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      if (item.type === 'b') drawBuilding(item.obj);
      else if (item.type === 't') drawTree(item.obj);
      else if (item.type === 'spencer') drawCharacter(spencer, spencerWalk, true);
      else if (item.type === 'player') drawCharacter(player, jusseliaWalk, false);
    }

    // 5. Elevated 7 Train Viaduct & Passing Purple-Line 7 Train on Roosevelt Ave!
    const ry = AVE_Y.roosevelt;
    if (ry > camY - 120 && ry < camY + ch + 120) {
      ctx.fillStyle = 'rgba(28, 22, 36, 0.32)';
      ctx.fillRect(camX, ry - 20, cw, 44);
      ctx.fillStyle = '#3c3647';
      ctx.fillRect(camX, ry - 32, cw, 22);
      ctx.strokeStyle = '#7e768c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(camX, ry - 24); ctx.lineTo(camX + cw, ry - 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(camX, ry - 16); ctx.lineTo(camX + cw, ry - 16); ctx.stroke();

      // Silver 7 Train cars with purple stripe!
      for (let car = 0; car < 5; car++) {
        const cx = trainX - car * 116;
        if (cx + 110 < camX || cx > camX + cw) continue;
        ctx.fillStyle = '#cfd4de';
        ctx.fillRect(cx, ry - 36, 108, 22);
        ctx.fillStyle = '#8b3a9c';
        ctx.fillRect(cx, ry - 20, 108, 4);
        ctx.fillStyle = '#ffe5a3';
        for (let w = 10; w < 96; w += 18) ctx.fillRect(cx + w, ry - 32, 11, 8);
        ctx.strokeStyle = '#2d2638'; ctx.lineWidth = 1.5;
        ctx.strokeRect(cx, ry - 36, 108, 22);
      }
    }

    ctx.restore();

    // 6. Golden-Hour Sunbeams, Drifting Autumn Leaves & Virtual Joystick Ring
    const grad = ctx.createLinearGradient(0, 0, cw * 0.75, ch * 0.85);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.08)');
    grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    for (const lf of leaves) {
      ctx.save(); ctx.translate(lf.x, lf.y); ctx.rotate(lf.rot);
      ctx.fillStyle = lf.color; ctx.fillRect(-lf.w / 2, -lf.h / 2, lf.w, lf.h);
      ctx.restore();
    }

    if (joy.active) {
      ctx.save();
      ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 42, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(25, 20, 34, 0.34)'; ctx.fill();
      ctx.strokeStyle = 'rgba(244, 193, 93, 0.78)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(joy.cx, joy.cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 193, 93, 0.88)'; ctx.fill();
      ctx.restore();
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
  locName.textContent = '37th Ave & 78th St';
  requestAnimationFrame(loop);
})();
