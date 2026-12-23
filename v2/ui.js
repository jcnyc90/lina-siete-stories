/* Lina Siete Stories v2 — Mobile-First UI, Dialogue, Three-Block Map Modal & Save Controls */
(function (root) {
  function initUI(hooks) {
    const dialogBox = document.getElementById('dialog-box');
    const dialogSpeaker = document.getElementById('dialog-speaker');
    const dialogText = document.getElementById('dialog-text');
    const dialogCursor = document.getElementById('dialog-cursor');
    const speedBtn = document.getElementById('speed-btn');
    const bgmBtn = document.getElementById('bgm-btn');
    const mapBtn = document.getElementById('map-btn');
    const mapClose = document.getElementById('map-close');
    const mapModal = document.getElementById('map-modal');
    const minimap = document.getElementById('minimap');
    const saveStatus = document.getElementById('save-status');
    const objText = document.getElementById('obj-text');
    const locMain = document.getElementById('loc-main');
    const locSub = document.getElementById('loc-sub');
    const btnA = document.getElementById('btn-a');
    const btnB = document.getElementById('btn-b');

    let activeDialog = null;

    // Celebratory toast banner for Chapter 1 Complete!
    const toastEl = document.createElement('div');
    toastEl.className = 'eb-box';
    toastEl.style.cssText = 'position:fixed;top:max(88px,14vh);left:50%;transform:translateX(-50%);padding:6px 12px;font-size:11px;color:#ffe27a;border-color:#7ef2a6;z-index:26;display:none;white-space:nowrap;';
    document.body.appendChild(toastEl);
    let toastTimer = null;
    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.style.display = 'block';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, 3600);
    }

    function openDialog(speaker, lines) {
      activeDialog = { speaker, lines, index: 0, chars: 0 };
      dialogSpeaker.textContent = speaker;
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
      g.fillStyle = '#4e8c54';
      g.fillRect(0, 0, w, h);

      const ext = root.LinaWorldV2.EXTERIOR;
      const sx = w / ext.w, sy = h / ext.h;
      g.fillStyle = '#44495e';
      g.fillRect(14 * 16 * sx, 0, 3 * 16 * sx, h);
      g.fillRect(42 * 16 * sx, 0, 3 * 16 * sx, h);
      g.fillRect(0, 12 * 16 * sy, w, 6 * 16 * sy);
      g.fillStyle = '#e8dcc3';
      g.fillRect(0, 8 * 16 * sy, 14 * 16 * sx, 4 * 16 * sy);
      g.fillRect(17 * 16 * sx, 8 * 16 * sy, 25 * 16 * sx, 4 * 16 * sy);
      g.fillRect(45 * 16 * sx, 8 * 16 * sy, 15 * 16 * sx, 4 * 16 * sy);
      // Buildings
      g.fillStyle = '#a84f3f'; g.fillRect(3 * 16 * sx, 1 * 16 * sy, 9 * 16 * sx, 7 * 16 * sy);
      g.fillStyle = '#b85c4b'; g.fillRect(18 * 16 * sx, 2 * 16 * sy, 6 * 16 * sx, 6 * 16 * sy);
      g.fillStyle = '#e6d6b5'; g.fillRect(25 * 16 * sx, 1 * 16 * sy, 9 * 16 * sx, 7 * 16 * sy);
      g.fillStyle = '#d9955e'; g.fillRect(35 * 16 * sx, 2 * 16 * sy, 6 * 16 * sx, 6 * 16 * sy);
      g.fillStyle = '#b56c4c'; g.fillRect(47 * 16 * sx, 1 * 16 * sy, 9 * 16 * sx, 7 * 16 * sy);
      for (const hs of ext.hotspots) {
        g.fillStyle = hs.interior ? '#ffe24a' : '#7ef2a6';
        g.fillRect(hs.x * sx - 2.5, hs.y * sy - 2.5, 5, 5);
      }
      const px0 = state.mode === 'post_office_lobby' ? 29.5 * 16 : (state.mode === 'parva_cafe_interior' ? 51.5 * 16 : state.player.x);
      const py0 = state.mode === 'exterior' ? state.player.y : 8 * 16;
      g.fillStyle = '#ff5a5f'; g.fillRect(px0 * sx - 4, py0 * sy - 4, 8, 8);
      g.strokeStyle = '#fffdf5'; g.lineWidth = 1.5; g.strokeRect(px0 * sx - 4, py0 * sy - 4, 8, 8);
    }

    dialogBox.addEventListener('click', advanceDialog);
    speedBtn.addEventListener('click', () => hooks.onToggleSpeed());
    bgmBtn.addEventListener('click', () => hooks.onToggleBgm());
    mapBtn.addEventListener('click', () => { hooks.sfxSelect(); drawMinimap(hooks.getState()); mapModal.classList.add('open'); });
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

    const warpGrid = document.getElementById('warp-grid');
    const warps = [
      { label: '★ P.S. 69Q (77-02)', x: 11 * 16 + 8, y: 10 * 16 + 8, mode: 'exterior' },
      { label: '★ 78-02 Post Office', x: 29 * 16 + 8, y: 10 * 16 + 8, mode: 'exterior' },
      { label: '★ Post Office Lobby', mode: 'post_office_lobby' },
      { label: '★ Parva Cafe (79 St)', x: 51 * 16 + 8, y: 10 * 16 + 8, mode: 'exterior' },
      { label: '★ Inside Parva Cafe', mode: 'parva_cafe_interior' },
    ];
    for (const w of warps) {
      const b = document.createElement('button');
      b.className = 'warp-btn'; b.textContent = w.label;
      b.addEventListener('click', () => { hooks.sfxSelect(); hooks.onWarp(w); mapModal.classList.remove('open'); });
      warpGrid.appendChild(b);
    }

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
      setObjective: (t) => { objText.textContent = t; },
      setLocation: (main, sub) => { locMain.textContent = main; locSub.textContent = sub; },
      setSpeedUi: (on) => { speedBtn.textContent = on ? '» 2X' : '1X'; speedBtn.classList.toggle('active', on); },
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
