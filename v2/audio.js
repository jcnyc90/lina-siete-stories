/* Lina Siete Stories v2 — Cozy Web Audio API Chiptune & SFX Engine (Task #11)
 * Zero external audio assets; 100% offline iPhone Safari friendly.
 * Provides an optional gentle ambient chiptune loop + crisp SFX triggers:
 *   step(), doorChime(), mailboxClink(), dialogueBlip(voice), pickup(), chapterComplete()
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'lina_siete_v2_audio_muted';

  // Gentle 16-bit SNES afternoon stroll frequencies (Hz)
  var MELODY_STEPS = [
    523.25, 0, 659.25, 587.33, 523.25, 0, 392.00, 440.00, // C5 E5 D5 C5 G4 A4
    493.88, 0, 587.33, 523.25, 440.00, 0, 392.00, 0,      // B4 D5 C5 A4 G4
    440.00, 0, 523.25, 659.25, 587.33, 0, 523.25, 493.88, // A4 C5 E5 D5 C5 B4
    392.00, 0, 440.00, 493.88, 523.25, 0, 0, 0,           // G4 A4 B4 C5
  ];

  var BASS_STEPS = [
    174.61, 174.61, 174.61, 174.61, // F3
    164.81, 164.81, 164.81, 164.81, // E3
    146.83, 146.83, 146.83, 146.83, // D3
    130.81, 130.81, 130.81, 130.81, // C3
  ];

  var VOICE_PITCH = {
    jusselia: 420,
    spencer: 540,
    andrea: 460,
    clerk: 310,
    neighbor: 370,
    default: 400,
  };

  function safeStorageGet(key) {
    try {
      if (root && root.localStorage) {
        return root.localStorage.getItem(key);
      }
    } catch (_e) {
      // Ignore storage access errors.
    }
    return null;
  }

  function safeStorageSet(key, value) {
    try {
      if (root && root.localStorage) {
        root.localStorage.setItem(key, value);
        return true;
      }
    } catch (_e) {
      // Ignore storage access errors.
    }
    return false;
  }

  var state = {
    ctx: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    muted: false,
    musicPlaying: false,
    musicTimer: null,
    stepIndex: 0,
    musicVolume: 0.16,
    sfxVolume: 0.34,
    lastStepTime: 0,
  };

  var savedMute = safeStorageGet(STORAGE_KEY);
  if (savedMute === '1' || savedMute === 'true') {
    state.muted = true;
  }

  function ensureContext() {
    if (state.ctx) {
      if (state.ctx.state === 'suspended' && typeof state.ctx.resume === 'function') {
        state.ctx.resume().catch(function () {});
      }
      return state.ctx;
    }

    var AudioCtor = root && (root.AudioContext || root.webkitAudioContext);
    if (!AudioCtor) return null;

    try {
      var ctx = new AudioCtor();
      var master = ctx.createGain();
      var music = ctx.createGain();
      var sfx = ctx.createGain();

      master.gain.value = state.muted ? 0 : 1;
      music.gain.value = state.musicVolume;
      sfx.gain.value = state.sfxVolume;

      music.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);

      state.ctx = ctx;
      state.masterGain = master;
      state.musicGain = music;
      state.sfxGain = sfx;
      return ctx;
    } catch (_e) {
      return null;
    }
  }

  function unlock() {
    var ctx = ensureContext();
    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(function () {});
    }
    return Boolean(ctx);
  }

  function playTone(opts) {
    if (state.muted) return;
    var ctx = ensureContext();
    if (!ctx) return;

    var dest = opts.bus === 'music' ? state.musicGain : state.sfxGain;
    if (!dest) return;

    var now = ctx.currentTime + (opts.delay || 0);
    var dur = opts.duration || 0.12;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = opts.type || 'triangle';
    osc.frequency.setValueAtTime(opts.freq || 440, now);
    if (typeof opts.freqEnd === 'number') {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + dur);
    }

    var peak = typeof opts.volume === 'number' ? opts.volume : 0.25;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.015, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function setMuted(muted) {
    state.muted = Boolean(muted);
    safeStorageSet(STORAGE_KEY, state.muted ? '1' : '0');
    if (state.masterGain && state.ctx) {
      state.masterGain.gain.setTargetAtTime(state.muted ? 0 : 1, state.ctx.currentTime, 0.02);
    }
    return state.muted;
  }

  function isMuted() {
    return state.muted;
  }

  function toggleMute() {
    var next = setMuted(!state.muted);
    if (!next) unlock();
    return next;
  }

  function setMusicVolume(val) {
    var v = Math.max(0, Math.min(1, Number(val) || 0));
    state.musicVolume = v;
    if (state.musicGain && state.ctx) {
      state.musicGain.gain.setTargetAtTime(v, state.ctx.currentTime, 0.03);
    }
  }

  function setSfxVolume(val) {
    var v = Math.max(0, Math.min(1, Number(val) || 0));
    state.sfxVolume = v;
    if (state.sfxGain && state.ctx) {
      state.sfxGain.gain.setTargetAtTime(v, state.ctx.currentTime, 0.03);
    }
  }

  function tickMusic() {
    if (!state.musicPlaying || state.muted) return;
    var ctx = state.ctx;
    if (!ctx || ctx.state !== 'running') return;

    var idx = state.stepIndex;
    var mel = MELODY_STEPS[idx % MELODY_STEPS.length];
    if (mel > 0) {
      playTone({
        bus: 'music',
        type: 'triangle',
        freq: mel,
        duration: 0.24,
        volume: 0.22,
      });
    }

    if (idx % 2 === 0) {
      var bass = BASS_STEPS[Math.floor(idx / 2) % BASS_STEPS.length];
      playTone({
        bus: 'music',
        type: 'sine',
        freq: bass,
        duration: 0.42,
        volume: 0.20,
      });
    }

    // Soft chiptune sparkle on beat 6 and 14
    if (idx % 8 === 6) {
      playTone({
        bus: 'music',
        type: 'square',
        freq: 783.99,
        duration: 0.09,
        volume: 0.045,
      });
    }

    state.stepIndex = (idx + 1) % MELODY_STEPS.length;
  }

  function startMusic() {
    if (state.musicPlaying) return true;
    unlock();
    state.musicPlaying = true;
    state.musicTimer = setInterval(tickMusic, 290);
    return true;
  }

  function stopMusic() {
    state.musicPlaying = false;
    if (state.musicTimer) {
      clearInterval(state.musicTimer);
      state.musicTimer = null;
    }
  }

  /* -------- Crisp SFX Triggers -------- */

  function step() {
    if (state.muted) return;
    var nowMs = Date.now();
    if (nowMs - state.lastStepTime < 140) return;
    state.lastStepTime = nowMs;

    var base = 115 + Math.random() * 26;
    playTone({
      type: 'triangle',
      freq: base,
      freqEnd: 70,
      duration: 0.055,
      volume: 0.14,
    });
  }

  function doorChime() {
    if (state.muted) return;
    playTone({ type: 'sine', freq: 659.25, duration: 0.14, volume: 0.22, delay: 0.0 });
    playTone({ type: 'triangle', freq: 523.25, duration: 0.22, volume: 0.20, delay: 0.11 });
  }

  function mailboxClink() {
    if (state.muted) return;
    playTone({ type: 'square', freq: 920, freqEnd: 520, duration: 0.07, volume: 0.12, delay: 0.0 });
    playTone({ type: 'triangle', freq: 1318.5, freqEnd: 880, duration: 0.11, volume: 0.16, delay: 0.05 });
  }

  function dialogueBlip(voice) {
    if (state.muted) return;
    var base = VOICE_PITCH[voice] || VOICE_PITCH.default;
    var freq = base + (Math.random() - 0.5) * 44;
    playTone({
      type: 'square',
      freq: freq,
      freqEnd: freq * 0.94,
      duration: 0.042,
      volume: 0.09,
    });
  }

  function pickup() {
    if (state.muted) return;
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      playTone({
        type: 'triangle',
        freq: notes[i],
        duration: 0.13,
        volume: 0.20,
        delay: i * 0.065,
      });
    }
  }

  function chapterComplete() {
    if (state.muted) return;
    var fanfare = [
      { freq: 523.25, delay: 0.00, dur: 0.14 },
      { freq: 659.25, delay: 0.11, dur: 0.14 },
      { freq: 783.99, delay: 0.22, dur: 0.14 },
      { freq: 1046.5, delay: 0.34, dur: 0.36 },
      { freq: 783.99, delay: 0.34, dur: 0.36, type: 'sine', vol: 0.15 },
    ];
    for (var i = 0; i < fanfare.length; i++) {
      var n = fanfare[i];
      playTone({
        type: n.type || 'triangle',
        freq: n.freq,
        duration: n.dur,
        volume: n.vol || 0.24,
        delay: n.delay,
      });
    }
  }

  function getState() {
    return {
      muted: state.muted,
      musicPlaying: state.musicPlaying,
      musicVolume: state.musicVolume,
      sfxVolume: state.sfxVolume,
    };
  }

  function restoreState(saved) {
    if (!saved || typeof saved !== 'object') return getState();
    if (typeof saved.muted === 'boolean') setMuted(saved.muted);
    if (typeof saved.musicVolume === 'number') setMusicVolume(saved.musicVolume);
    if (typeof saved.sfxVolume === 'number') setSfxVolume(saved.sfxVolume);
    return getState();
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    unlock: unlock,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    startMusic: startMusic,
    stopMusic: stopMusic,
    setMusicVolume: setMusicVolume,
    setSfxVolume: setSfxVolume,
    step: step,
    doorChime: doorChime,
    mailboxClink: mailboxClink,
    dialogueBlip: dialogueBlip,
    pickup: pickup,
    chapterComplete: chapterComplete,
    getState: getState,
    restoreState: restoreState,
  };

  root.LinaAudio = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
