/* Lina Siete Stories v2 — Mobile-First UI, Dialogue, 8-Block Travel Map, Time Toggle & Save Controls */
(function (root) {
  function initUI(hooks) {
    const dialogBox = document.getElementById('dialog-box');
    const dialogSpeaker = document.getElementById('dialog-speaker');
    const dialogText = document.getElementById('dialog-text');
    const dialogCursor = document.getElementById('dialog-cursor');
    const timeBtn = document.getElementById('time-btn');
    const speedBtn = document.getElementById('speed-btn');
    const bgmBtn = document.getElementById('bgm-btn');
    const mapBtn = document.getElementById('map-btn');
    const mapClose = document.getElementById('map-close');
    const mapModal = document.getElementById('map-modal');
    const minimap = document.getElementById('minimap');
    const saveStatus = document.getElementById('save-status');
    const objTag = document.getElementById('obj-tag');
    const objText = document.getElementById('obj-text');
    const locMain = document.getElementById('loc-main');
    const locSub = document.getElementById('loc-sub');
    const btnA = document.getElementById('btn-a');
    const btnB = document.getElementById('btn-b');

    let activeDialog = null;

    // Celebratory toast banner for milestones & pickups
    const toastEl = document.createElement('div');
    toastEl.className = 'eb-box';
    toastEl.style.cssText = 'position:fixed;top:max(88px,14vh);left:50%;transform:translateX(-50%);padding:6px 12px;font-size:11px;color:#ffe27a;border-color:#7ef2a6;z-index:26;display:none;white-space:nowrap;';
    document.body.appendChild(toastEl);
    let toastTimer = null;
    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.style.display = 'block';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, 3400);
    }

    function openDialog(speaker, lines) {
      if (!Array.isArray(lines)) lines = [String(lines || '')];
      activeDialog = { speaker: speaker || 'NOTE', lines, index: 0, chars: 0 };
      dialogSpeaker.textContent = activeDialog.speaker;
      dialogText.textContent = '';
      dialogBox.classList.add('open');
      hooks.sfxSelect();
    }
    function advanceDialog() {
      if (!activeDialog) return;
      const full = activeDialog.lines[activeDialog.index];
      if (activeDialog.chars < full.length) {
        activeDialog.chars = full.length; dialogText.textContent = full; return;
      }
      hooks.sfxSelect();
      activeDialog.index++;
      if (activeDialog.index >= activeDialog.lines.length) {
        activeDialog = null; dialogBox.classList.remove('open');
      } else {
        activeDialog.chars = 0; dialogText.textContent = '';
      }
    }
    function tickDialog(dt) {
      if (!activeDialog) return;
      const full = activeDialog.lines[activeDialog.index];
      if (activeDialog.chars < full.length) {
        activeDialog.chars = Math.min(full.length, activeDialog.chars + dt * 52);
        dialogText.textContent = full.slice(0, Math.floor(activeDialog.chars));
        dialogCursor.style.visibility = 'hidden';
      } else dialogCursor.style.visibility = 'visible';
    }
    function setSaveStatus(msg, ok = true) {
      saveStatus.textContent = msg;
      saveStatus.style.color = ok ? '#7ef2a6' : '#ff9c9c';
    }

    function drawMinimap(state) {
      const g = minimap.getContext('2d');
      const w = minimap.width, h = minimap.height;
      g.clearRect(0, 0, w, h);

      // Clean neighborhood overview schematic
      g.fillStyle = '#2e5938';
      g.fillRect(0, 0, w, h);

      // Streets grid
      g.fillStyle = '#44495e';
      g.fillRect(0, 18, w, 14);      // Northern Blvd
      g.fillRect(0, 54, w, 14);      // 34th Ave (Travers Park)
      g.fillRect(0, 90, w, 16);      // 37th Ave (Hero Corridor)
      g.fillRect(0, 126, w, 16);     // Roosevelt Ave (7 Train)
      g.fillRect(48, 12, 12, h - 18);  // 74th St
      g.fillRect(114, 12, 12, h - 18); // 78th St
      g.fillRect(184, 12, 12, h - 18); // 79th St
      g.fillRect(256, 12, 12, h - 18); // 82nd St

      // Elevated 7 Train highlight on Roosevelt
      g.fillStyle = '#b953b8';
      g.fillRect(0, 132, w, 4);

      const pins = [
        { mode: 'block5_travers', label: 'TRAVERS', x: 132, y: 40, col: '#69c96c' },
        { mode: 'northern_blvd', label: 'NORTHERN', x: 244, y: 12, col: '#f59f42' },
        { mode: 'exterior', label: 'P.S.69Q', x: 84, y: 80, col: '#e66c55' },
        { mode: 'exterior', label: '78-02 PO', x: 136, y: 80, col: '#e8dcc3' },
        { mode: 'exterior', label: 'PARVA', x: 204, y: 80, col: '#d9955e' },
        { mode: 'block4_lety', label: "LETY'S", x: 102, y: 108, col: '#ff8fb1' },
        { mode: 'block6_courtyard', label: 'COURTYD', x: 244, y: 78, col: '#7ef2a6' },
        { mode: 'roosevelt_7train', label: '7 TRAIN', x: 58, y: 122, col: '#d988ff' },
      ];

      g.font = 'bold 8px monospace';
      g.textAlign = 'center';
      for (const p of pins) {
        g.fillStyle = p.col;
        g.fillRect(p.x - 16, p.y - 6, 32, 12);
        g.strokeStyle = '#161229';
        g.lineWidth = 1.5;
        g.strokeRect(p.x - 16, p.y - 6, 32, 12);
        g.fillStyle = '#161229';
        g.fillText(p.label, p.x, p.y + 3);
      }

      // Active player beacon
      let px0 = 136, py0 = 80;
      if (state.mode === 'exterior') {
        px0 = state.player.x < 14 * 16 ? 84 : (state.player.x > 44 * 16 ? 204 : 136);
        py0 = 80;
      } else if (state.mode === 'post_office_lobby') {
        px0 = 136; py0 = 80;
      } else if (state.mode === 'parva_cafe_interior') {
        px0 = 204; py0 = 80;
      } else if (state.mode === 'block4_lety' || state.mode === 'lety_bakery_interior') {
        px0 = 102; py0 = 108;
      } else if (state.mode === 'block5_travers') {
        px0 = 132; py0 = 40;
      } else if (state.mode === 'block6_courtyard') {
        px0 = 244; py0 = 78;
      } else if (state.mode === 'roosevelt_7train') {
        px0 = 58; py0 = 122;
      } else if (state.mode === 'northern_blvd') {
        px0 = 244; py0 = 12;
      }
      g.strokeStyle = '#fffdf5';
      g.lineWidth = 2;
      g.strokeRect(px0 - 18, py0 - 8, 36, 16);
      g.fillStyle = '#ff5a5f';
      g.fillRect(px0 - 3, py0 - 12, 6, 6);
      g.textAlign = 'left';
    }

    const warpButtons = [];
    function refreshWarpHighlight(activeMode) {
      for (const item of warpButtons) {
        const isCurrent = item.warp.mode === activeMode;
        item.el.classList.toggle('active', isCurrent);
      }
    }

    dialogBox.addEventListener('click', advanceDialog);
    if (timeBtn) timeBtn.addEventListener('click', () => hooks.onCycleTime());
    speedBtn.addEventListener('click', () => hooks.onToggleSpeed());
    bgmBtn.addEventListener('click', () => hooks.onToggleBgm());
    mapBtn.addEventListener('click', () => {
      hooks.sfxSelect();
      const st = hooks.getState();
      drawMinimap(st);
      refreshWarpHighlight(st.mode);
      mapModal.classList.add('open');
    });
    mapClose.addEventListener('click', () => mapModal.classList.remove('open'));
    mapModal.addEventListener('click', (e) => { if (e.target === mapModal) mapModal.classList.remove('open'); });

    document.getElementById('save-now-btn').addEventListener('click', () => { hooks.sfxSelect(); hooks.onSaveNow(); });
    document.getElementById('export-save-btn').addEventListener('click', () => { hooks.sfxSelect(); hooks.onExportSave(); });
    const importFile = document.getElementById('import-save-file');
    document.getElementById('import-save-btn').addEventListener('click', () => { hooks.sfxSelect(); importFile.value = ''; importFile.click(); });
    importFile.addEventListener('change', (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => hooks.onImportSave(String(r.result || ''));
      r.readAsText(f);
    });

    const heroGrid = document.getElementById('warp-grid-hero');
    const extGrid = document.getElementById('warp-grid-ext');
    const heroWarps = [
      { label: '★ P.S. 69Q (77-02)', x: 11 * 16 + 8, y: 10 * 16 + 8, mode: 'exterior' },
      { label: '★ 78-02 Post Office', x: 29 * 16 + 8, y: 10 * 16 + 8, mode: 'exterior' },
      { label: '★ Post Office Lobby', mode: 'post_office_lobby' },
      { label: '★ Parva Cafe (79 St)', x: 51 * 16 + 8, y: 10 * 16 + 8, mode: 'exterior' },
      { label: '★ Inside Parva Cafe', mode: 'parva_cafe_interior' },
    ];
    const extWarps = [
      { label: "B4 · Lety's Bakery", mode: 'block4_lety' },
      { label: 'B5 · Travers Park', mode: 'block5_travers' },
      { label: 'B6 · Garden Courtyard', mode: 'block6_courtyard' },
      { label: 'B7 · Roosevelt / 7 Train', mode: 'roosevelt_7train' },
      { label: 'B8 · Northern Blvd', mode: 'northern_blvd' },
    ];

    function addWarpButtons(list, container) {
      if (!container) return;
      for (const w of list) {
        const b = document.createElement('button');
        b.className = 'warp-btn';
        b.textContent = w.label;
        b.addEventListener('click', () => {
          hooks.sfxSelect();
          hooks.onWarp(w);
          mapModal.classList.remove('open');
        });
        container.appendChild(b);
        warpButtons.push({ warp: w, el: b });
      }
    }
    addWarpButtons(heroWarps, heroGrid);
    addWarpButtons(extWarps, extGrid);

    const stickZone = document.getElementById('stick-zone');
    const stickBase = document.getElementById('stick-base');
    const stickKnob = document.getElementById('stick-knob');
    const stick = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
    stickZone.addEventListener('pointerdown', (e) => {
      stick.active = true; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY;
      stick.dx = 0; stick.dy = 0;
      stickBase.style.left = e.clientX + 'px'; stickBase.style.top = e.clientY + 'px';
      stickBase.style.display = 'block'; stickKnob.style.transform = 'translate(-50%, -50%)';
    });
    window.addEventListener('pointermove', (e) => {
      if (!stick.active || e.pointerId !== stick.id) return;
      const rx = e.clientX - stick.ox, ry = e.clientY - stick.oy;
      const maxR = 32, d = Math.hypot(rx, ry), clamped = Math.min(maxR, d);
      const ang = Math.atan2(ry, rx);
      stick.dx = d > 6 ? (Math.cos(ang) * clamped) / maxR : 0;
      stick.dy = d > 6 ? (Math.sin(ang) * clamped) / maxR : 0;
      stickKnob.style.transform = `translate(calc(-50% + ${stick.dx * maxR}px), calc(-50% + ${stick.dy * maxR}px))`;
    });
    const endStick = (e) => {
      if (stick.active && e.pointerId === stick.id) {
        stick.active = false; stick.dx = 0; stick.dy = 0; stickBase.style.display = 'none';
      }
    };
    window.addEventListener('pointerup', endStick);
    window.addEventListener('pointercancel', endStick);

    btnA.addEventListener('click', () => { if (activeDialog) advanceDialog(); else hooks.onAction(); });
    btnB.addEventListener('pointerdown', () => hooks.onRun(true));
    btnB.addEventListener('pointerup', () => hooks.onRun(false));
    btnB.addEventListener('pointercancel', () => hooks.onRun(false));

    return {
      openDialog, advanceDialog, tickDialog, showToast,
      isDialogOpen: () => !!activeDialog,
      isMapOpen: () => mapModal.classList.contains('open'),
      setSaveStatus,
      setObjective: (t, tag) => { objText.textContent = t; if (tag && objTag) objTag.textContent = tag; },
      setLocation: (main, sub) => { locMain.textContent = main; locSub.textContent = sub; },
      setTimeUi: (label, isWarm) => {
        if (!timeBtn) return;
        timeBtn.textContent = label;
        timeBtn.classList.toggle('active', !!isWarm);
      },
      setSpeedUi: (on) => { speedBtn.textContent = on ? '»2X' : '1X'; speedBtn.classList.toggle('active', on); },
      setBgmUi: (on) => bgmBtn.classList.toggle('active', on),
      setActionPrompt: (label) => {
        if (label && !activeDialog) { btnA.classList.add('ready'); btnA.innerHTML = label + '<br>A'; }
        else { btnA.classList.remove('ready'); btnA.innerHTML = 'CHK<br>A'; }
      },
      stick,
    };
  }
  root.LinaUIV2 = { initUI };
})(window);
