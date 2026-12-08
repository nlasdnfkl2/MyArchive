// ============================================================
// MY-ARCHIVE 95 OS — Neo-Brutalism / Pop-Art Boot Preloader
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.brutalPreloader = 'v2026.12.08-bios-anim-topleft-skip-clean';

  const TARGET_AVG_MS = 3500, HOLD_MS = 1000, WAIT_SETUP_KEY = 'myarchive95_setup_v1';
  const LOADER_ID = 'brutal-js-preloader', STYLE_ID = 'brutal-js-preloader-style';
  const TAPE_GATE_ID = 'brutal-tape-spine-gate', TAPE_FADE_MS = 420;
  const UNIFIED_SKIP_ID = 'os-unified-skip-btn';
  const TICKER_DURATION_SEC = 24;
  const BINARY_AUDIO_URL = './test.txt';

  const BIOS_POST_LOGS = [
    'Detecting Primary Master ... MY-ARCHIVE MULTI-USER DB [OK]',
    'Detecting Primary Slave  ... CENTRAL FEED & ARCHIVE STORE [OK]',
    'Initializing SVGA BIOS   ... AWARD / VESA COMPATIBLE [OK]',
    'Checking RTC & CMOS NVRAM... OK',
    'Mounting Drive C:        ... C:\\MY-ARCHIVE\\EXPLORER.EXE',
    'BIOS POST COMPLETE. HALTED AT BIOS SCREEN.'
  ];

  const FILE_WEIGHTS = [
    ['css/style.css', 2.4],
    ['js/archive-app.js', 6.8],
    ['js/browser-app.js', 4.6],
    ['js/community-app.js', 4.2],
    ['js/boot-animation.js', 3.4],
    ['js/window-mgr.js', 3.2],
    ['js/shell-builder.js', 2.8],
    ['js/boot-login.js', 2.6],
    ['js/visualizer.js', 2.4],
    ['js/win95-widgets.js', 2.2],
    ['js/jukebox.js', 2.0],
    ['js/config.js', 1.8],
    ['js/boot-wait.js', 1.6],
    ['js/boot-controller.js', 1.4],
    ['js/print95.js', 1.8],
    ['js/recycle-bin.js', 1.6],
    ['js/setup-backup.js', 2.0],
    ['js/game/solitaire.js', 2.2],
    ['js/game/minesweeper.js', 1.8],
    ['js/game/yut.js', 2.6],
    ['js/game/hilo.js', 1.6],
    ['js/game/sec-ret-sprites.js', 1.4],
    ['js/game/sec-ret.js', 1.8],
    ['js/gamepack.js', 1.6]
  ];

  let lastKey = '', bannerShown = false, powerOffQueued = false, done = false, started = false;
  let plannedMs = null, estimatedBootMs = TARGET_AVG_MS + HOLD_MS;
  let rewindCtl = null, forwardCtl = null, currentRatio = 0;
  let loaderSequenceStarted = false, tapeGateDismissed = false, skippedPreload = false;
  let biosAnimTimer = null, biosAnimStarted = false;

  let cachedRawBytes = null;
  let audioLoadPromise = null;
  const decodedBufferCache = new WeakMap();
  const reversedBufferCache = new WeakMap();

  // BIOS 화면까지만 진행하고 이후 단계 진행을 차단하는 플래그
  window.__BOOT_STOP_AT_BIOS = true;
  window.mountPreClickStartScreen = function () {};
  window.__ARCHIVE_GATE_DISMISSED = true;
  window.__PRELOAD_REWIND_ACTIVE = true;
  window.__BRUTAL_PRELOAD_DONE = false;

  const isSoundAllowed = () => {
    if (typeof window.__WIN95_SOUND_ENABLED === 'boolean') return window.__WIN95_SOUND_ENABLED;
    try {
      const parsed = JSON.parse(localStorage.getItem(WAIT_SETUP_KEY) || 'null');
      return typeof parsed?.sound === 'boolean' ? parsed.sound : true;
    } catch { return true; }
  };

  function getSharedAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      return typeof window.getWaitAudioContext === 'function' ? window.getWaitAudioContext() : new AudioCtx();
    } catch {
      return null;
    }
  }

  function stopRewindAudio() {
    try { rewindCtl?.stop?.(); } catch {}
    rewindCtl = null;
  }

  function stopForwardAudio() {
    window.__PRELOAD_REWIND_ACTIVE = false;
    try { forwardCtl?.stop?.(); } catch {}
    forwardCtl = null;
    try {
      if (typeof window.stopPreClickWaitAudio === 'function') {
        window.stopPreClickWaitAudio();
      }
    } catch {}
  }

  function stopAllPreloadAndBootAudio() {
    stopRewindAudio();
    stopForwardAudio();
  }

  window.__stopWaitMusicForBios = stopAllPreloadAndBootAudio;
  window.__stopBootForwardMusic = stopAllPreloadAndBootAudio;

  function formatModuleLabel(filePath) {
    const clean = String(filePath || '').replace(/^\.\//, '');
    if (!clean) return 'MODULE';
    const parts = clean.split('/');
    const folder = parts.length > 1 ? parts[0].toUpperCase() : 'ROOT';
    return `[${folder}] ${clean}`;
  }

  function parseTextToBytes(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
      throw new Error('test.txt is empty');
    }

    const trimmed = rawText.trim();

    const tokens = trimmed.split(/[^01]+/).filter(Boolean);
    const nonBitOrSep = trimmed.replace(/[01\s]/g, '');
    if (tokens.length > 1 && tokens.every((t) => t.length <= 8) && nonBitOrSep.length === 0) {
      const bytes = new Uint8Array(tokens.length);
      for (let i = 0; i < tokens.length; i++) {
        bytes[i] = parseInt(tokens[i].padEnd(8, '0'), 2) & 0xff;
      }
      return bytes;
    }

    const compact = trimmed.replace(/\s+/g, '');
    const isPureBitStream = /^[01]+$/.test(compact);
    if (!isPureBitStream && /^[A-Za-z0-9+/=]+$/.test(compact)) {
      const normalized = compact.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
      const binStr = atob(padded);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) {
        bytes[i] = binStr.charCodeAt(i);
      }
      return bytes;
    }

    const bitsOnly = trimmed.replace(/[^01]/g, '');
    if (bitsOnly.length < 8) {
      throw new Error('Invalid binary or base64 stream in test.txt');
    }

    const usableLen = bitsOnly.length - (bitsOnly.length % 8);
    const byteLen = usableLen / 8;
    const bytes = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i++) {
      const chunk = bitsOnly.slice(i * 8, i * 8 + 8);
      bytes[i] = parseInt(chunk, 2) & 0xff;
    }
    return bytes;
  }

  function ensureBinaryAudioBytes() {
    if (cachedRawBytes) return Promise.resolve(cachedRawBytes);
    if (audioLoadPromise) return audioLoadPromise;

    audioLoadPromise = fetch(BINARY_AUDIO_URL, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((txt) => {
        const bytes = parseTextToBytes(txt);
        cachedRawBytes = bytes;
        return bytes;
      })
      .catch((err) => {
        audioLoadPromise = null;
        throw err;
      });

    return audioLoadPromise;
  }

  function synthesizeFallbackForwardBuffer(ctx) {
    const sr = ctx.sampleRate;
    const bpm = 90;
    const beatSec = 60 / bpm;
    const melodyNotes = [
      [440.00, 3], [392.00, 4],
      [440.00, 3], [392.00, 4],
      [293.66, 1], [392.00, 3], [349.23, 4],
      [293.66, 1], [392.00, 3], [349.23, 4]
    ];

    const totalBeats = melodyNotes.reduce((acc, [, b]) => acc + b, 0);
    const len = Math.max(1, Math.floor(sr * totalBeats * beatSec));
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);

    const segments = [];
    let cursorBeat = 0;
    for (const [freq, beats] of melodyNotes) {
      const startSec = cursorBeat * beatSec;
      const durSec = beats * beatSec;
      segments.push({ freq, startSec, endSec: startSec + durSec, durSec });
      cursorBeat += beats;
    }

    let segIdx = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      while (segIdx < segments.length - 1 && t >= segments[segIdx].endSec) segIdx++;
      const seg = segments[segIdx];
      const localT = Math.max(0, t - seg.startSec);
      const remainT = Math.max(0, seg.endSec - t);
      const env = Math.min(1, localT / 0.022) * Math.min(1, remainT / 0.045) * (0.68 + 0.32 * Math.exp(-localT * 1.45));
      const f = seg.freq;
      const leadTone =
        Math.sin(2 * Math.PI * f * t) * 0.56 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.14 +
        Math.sin(2 * Math.PI * f * 0.5 * t) * 0.22;
      const wow = 1 + 0.0045 * Math.sin(2 * Math.PI * 2.1 * t);
      ch[i] = Math.max(-0.95, Math.min(0.95, leadTone * env * (0.94 + 0.06 * wow)));
    }
    return buf;
  }

  function decodeBytesToAudioBuffer(ctx, bytes) {
    const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    return new Promise((resolve, reject) => {
      try {
        const p = ctx.decodeAudioData(
          copy,
          (decoded) => resolve(decoded),
          (err) => reject(err || new Error('decodeAudioData failed'))
        );
        if (p && typeof p.then === 'function') p.then(resolve, reject);
      } catch (err) {
        reject(err);
      }
    });
  }

  function loadTestTxtForwardBuffer(ctx) {
    const cached = decodedBufferCache.get(ctx);
    if (cached) return Promise.resolve(cached);

    const job = ensureBinaryAudioBytes()
      .then((bytes) => decodeBytesToAudioBuffer(ctx, bytes))
      .catch(() => synthesizeFallbackForwardBuffer(ctx))
      .then((buf) => {
        decodedBufferCache.set(ctx, buf);
        return buf;
      });

    decodedBufferCache.set(ctx, job);
    return job;
  }

  function buildReversedBufferFromForward(ctx, fwdBuf) {
    const cachedRev = reversedBufferCache.get(fwdBuf);
    if (cachedRev) return cachedRev;

    const { numberOfChannels, length, sampleRate } = fwdBuf;
    const revBuf = ctx.createBuffer(numberOfChannels, length, sampleRate);
    for (let chIdx = 0; chIdx < numberOfChannels; chIdx++) {
      const srcCh = fwdBuf.getChannelData(chIdx);
      const dstCh = revBuf.getChannelData(chIdx);
      for (let i = 0, j = length - 1; i < length; i++, j--) {
        dstCh[i] = srcCh[j];
      }
    }
    reversedBufferCache.set(fwdBuf, revBuf);
    return revBuf;
  }

  function createNostalgicParodyForwardBuffer(ctx) {
    const cached = decodedBufferCache.get(ctx);
    if (cached && typeof cached.getChannelData === 'function') return cached;

    loadTestTxtForwardBuffer(ctx).catch(() => {});
    return synthesizeFallbackForwardBuffer(ctx);
  }

  function createNostalgicParodyBuffer(ctx) {
    const fwdBuf = createNostalgicParodyForwardBuffer(ctx);
    return buildReversedBufferFromForward(ctx, fwdBuf);
  }

  window.createNostalgicParodyForwardBuffer = createNostalgicParodyForwardBuffer;
  window.loadTestTxtForwardBuffer = loadTestTxtForwardBuffer;

  function playTapeInsertDalkak(ctx, startTime) {
    const mkNoiseBurst = (offset, dur, filterType, freqStart, freqEnd, q, peak, decayPow = 2.2) => {
      const t0 = startTime + offset;
      const len = Math.max(32, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const p = i / len;
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - p, decayPow);
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd && freqEnd !== freqStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
      }
      if (q) filter.Q.setValueAtTime(q, t0);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0003, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.008, dur * 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0003, t0 + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.01);
    };

    const mkThud = (offset, freqStart, freqEnd, dur, peak, type = 'sine') => {
      const t0 = startTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + dur);

      gain.gain.setValueAtTime(0.0003, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0003, t0 + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    };

    mkNoiseBurst(0.0, 0.085, 'bandpass', 950, 1450, 1.4, 0.14, 1.4);
    mkThud(0.075, 165, 52, 0.065, 0.34, 'sine');
    mkThud(0.078, 290, 95, 0.032, 0.12, 'triangle');
    mkNoiseBurst(0.115, 0.022, 'bandpass', 2200, 1100, 2.5, 0.24, 3.0);
    mkThud(0.115, 420, 140, 0.024, 0.18, 'triangle');
    mkNoiseBurst(0.152, 0.018, 'highpass', 1900, 1900, 1.0, 0.28, 3.4);
    mkThud(0.152, 1850, 620, 0.018, 0.20, 'triangle');
  }

  function triggerInsertClickSound(sharedCtx) {
    if (!isSoundAllowed()) return;
    const ctx = sharedCtx || getSharedAudioContext();
    if (!ctx) return;
    const runClick = () => {
      try { playTapeInsertDalkak(ctx, ctx.currentTime); } catch {}
    };
    if (ctx.state === 'running') {
      runClick();
    } else {
      ctx.resume().then(runClick).catch(runClick);
    }
  }

  function computeRewindPlaybackRate(ratio) {
    const p = Math.max(0, Math.min(1, ratio));
    const rate = 0.5 + Math.pow(p, 1.15) * 1.0;
    return Math.max(0.5, Math.min(1.5, rate));
  }

  function startRewindAudio(opts = {}) {
    if (skippedPreload || done || window.__BRUTAL_PRELOAD_DONE === true) return null;
    stopForwardAudio();
    const skipInitialClick = Boolean(opts && opts.skipInitialClick);
    window.__PRELOAD_REWIND_ACTIVE = true;
    ensureBinaryAudioBytes().catch(() => {});

    if (rewindCtl || !isSoundAllowed()) {
      return rewindCtl;
    }

    let ctx = null, src = null, filter = null, gain = null, stopped = false, rafAccel = 0, unlockBound = null, triggerSeq = 0;

    const beginTapeRewind = () => {
      if (stopped || skippedPreload || !ctx || src) return;
      const seq = ++triggerSeq;
      window.__PRELOAD_REWIND_ACTIVE = true;
      const clickAt = ctx.currentTime;
      if (!skipInitialClick) {
        playTapeInsertDalkak(ctx, clickAt);
      }

      loadTestTxtForwardBuffer(ctx).then((fwdBuf) => {
        if (stopped || skippedPreload || seq !== triggerSeq || !ctx || src) return;
        const revBuf = buildReversedBufferFromForward(ctx, fwdBuf);
        const rewindStart = skipInitialClick
          ? Math.max(ctx.currentTime + 0.01, clickAt)
          : Math.max(ctx.currentTime + 0.02, clickAt + 0.11);
        const initRate = computeRewindPlaybackRate(currentRatio);

        src = ctx.createBufferSource();
        src.buffer = revBuf;
        src.loop = true;
        src.playbackRate.setValueAtTime(initRate, rewindStart);

        filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600 + currentRatio * 1800, rewindStart);
        filter.Q.setValueAtTime(1.1, rewindStart);

        gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0002, rewindStart);
        gain.gain.linearRampToValueAtTime(0.18, rewindStart + 0.05);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(rewindStart);

        const tickSpeed = () => {
          if (stopped || !src || !ctx) return;
          const p = Math.max(0, Math.min(1, currentRatio));
          const speed = computeRewindPlaybackRate(p);
          const cutoff = 1600 + p * 1800;
          try {
            src.playbackRate.setTargetAtTime(speed, ctx.currentTime, 0.04);
            if (filter) filter.frequency.setTargetAtTime(cutoff, ctx.currentTime, 0.05);
          } catch {}
          rafAccel = requestAnimationFrame(tickSpeed);
        };
        rafAccel = requestAnimationFrame(tickSpeed);
      }).catch(() => {});
    };

    try {
      ctx = getSharedAudioContext();
      if (!ctx) return null;
      if (ctx.state === 'running') {
        beginTapeRewind();
      } else {
        ctx.resume().then(() => { if (!stopped) beginTapeRewind(); }).catch(() => {});
        unlockBound = () => {
          if (stopped) return;
          ctx.resume().then(() => { if (!stopped) beginTapeRewind(); }).catch(() => {});
        };
        window.addEventListener('pointerdown', unlockBound, { once: true, passive: true });
        window.addEventListener('keydown', unlockBound, { once: true, passive: true });
      }
    } catch {
      return null;
    }

    rewindCtl = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        triggerSeq += 1;
        if (rafAccel) cancelAnimationFrame(rafAccel);
        if (unlockBound) {
          window.removeEventListener('pointerdown', unlockBound);
          window.removeEventListener('keydown', unlockBound);
        }
        try {
          if (ctx && gain) {
            const t = ctx.currentTime;
            gain.gain.cancelScheduledValues(t);
            gain.gain.setValueAtTime(0.0001, t);
          }
          try { src?.stop(); } catch {}
          try { src?.disconnect(); filter?.disconnect(); gain?.disconnect(); } catch {}
        } catch {}
        rewindCtl = null;
      }
    };
    return rewindCtl;
  }

  function startForwardMusicFor3dAnimation() {
    if (window.__BOOT_SKIP_TO_DESKTOP === true) return null;
    stopRewindAudio();
    window.__PRELOAD_REWIND_ACTIVE = true;
    if (forwardCtl || !isSoundAllowed()) return forwardCtl;

    let ctx = null, src = null, filter = null, gain = null, stopped = false, seq = 0;

    const beginForward = () => {
      if (stopped || window.__BOOT_SKIP_TO_DESKTOP === true || !ctx || src) return;
      const mySeq = ++seq;
      loadTestTxtForwardBuffer(ctx).then((fwdBuf) => {
        if (stopped || window.__BOOT_SKIP_TO_DESKTOP === true || mySeq !== seq || !ctx || src) return;
        const t0 = Math.max(ctx.currentTime + 0.01, ctx.currentTime);

        src = ctx.createBufferSource();
        src.buffer = fwdBuf;
        src.loop = true;
        src.playbackRate.setValueAtTime(1.0, t0);

        filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3400, t0);
        filter.Q.setValueAtTime(0.85, t0);

        gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0002, t0);
        gain.gain.linearRampToValueAtTime(0.18, t0 + 0.08);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(t0);
      }).catch(() => {});
    };

    try {
      ctx = getSharedAudioContext();
      if (!ctx) return null;
      if (ctx.state === 'running') {
        beginForward();
      } else {
        ctx.resume().then(() => { if (!stopped) beginForward(); }).catch(() => {});
      }
    } catch {
      return null;
    }

    forwardCtl = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        seq += 1;
        try {
          if (ctx && gain) {
            const t = ctx.currentTime;
            gain.gain.cancelScheduledValues(t);
            gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value || 0.18), t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          }
          setTimeout(() => {
            try { src?.stop(); } catch {}
            try { src?.disconnect(); filter?.disconnect(); gain?.disconnect(); } catch {}
          }, 140);
        } catch {}
        forwardCtl = null;
        window.__PRELOAD_REWIND_ACTIVE = false;
      }
    };
    return forwardCtl;
  }

  window.__startForwardMusicFor3dAnimation = startForwardMusicFor3dAnimation;

  function hideUnifiedTopSkipButton() {
    const btn = document.getElementById(UNIFIED_SKIP_ID);
    if (btn) {
      btn.style.setProperty('display', 'none', 'important');
    }
  }

  function runBiosPostAnimation() {
    const biosStage = document.getElementById('boot-stage-bios');
    if (!biosStage) return;

    if (biosAnimTimer) {
      clearInterval(biosAnimTimer);
      biosAnimTimer = null;
    }
    biosAnimStarted = true;

    const ramEl = document.getElementById('bios-ram-count');
    const logEl = document.getElementById('bios-log-lines');
    const syncBadge = document.getElementById('bios-sync-badge');

    if (ramEl) ramEl.textContent = '640';
    if (logEl) logEl.innerHTML = '';
    if (syncBadge) {
      syncBadge.textContent = 'HOST SYNC: TESTING RAM';
      syncBadge.style.color = '#55ff55';
    }

    let ram = 640;
    const maxRam = 65536;
    let logIdx = 0;

    biosAnimTimer = setInterval(() => {
      if (ram < maxRam) {
        ram = Math.min(maxRam, ram + 4096);
        if (ramEl) ramEl.textContent = String(ram);
        return;
      }

      if (ramEl) ramEl.textContent = String(maxRam);

      if (logIdx < BIOS_POST_LOGS.length) {
        if (logEl) {
          const line = document.createElement('div');
          line.textContent = BIOS_POST_LOGS[logIdx];
          line.style.color = logIdx === BIOS_POST_LOGS.length - 1 ? '#55ff55' : '#e5e7eb';
          line.style.fontFamily = "'Consolas', 'Courier New', monospace";
          line.style.fontSize = '0.82rem';
          line.style.lineHeight = '1.45';
          logEl.appendChild(line);
        }
        logIdx += 1;
        return;
      }

      if (syncBadge) {
        syncBadge.textContent = 'HOST SYNC: BIOS HALTED';
        syncBadge.style.color = '#ffff55';
      }

      clearInterval(biosAnimTimer);
      biosAnimTimer = null;
    }, 80);
  }

  // 바이오스 화면까지만 노출하고 이후 단계(splash/login/desktop)로 진행하지 않도록 잠금
  function showBiosOnlyAndHaltAfterBios() {
    window.__BOOT_STOP_AT_BIOS = true;
    hideUnifiedTopSkipButton();

    if (typeof window.mountArchiveShell === 'function' && !document.getElementById('os-boot-overlay')) {
      window.mountArchiveShell();
    }

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) {
      overlay.style.setProperty('display', 'flex', 'important');
      overlay.style.setProperty('visibility', 'visible', 'important');
      overlay.style.setProperty('opacity', '1', 'important');
    }
    const biosStage = document.getElementById('boot-stage-bios');
    if (biosStage) {
      biosStage.style.setProperty('display', 'block', 'important');
      biosStage.style.setProperty('visibility', 'visible', 'important');
      biosStage.style.setProperty('opacity', '1', 'important');
      biosStage.classList.add('active', 'is-active');
    }
    ['boot-stage-splash', 'boot-stage-login', 'boot-stage-desktop'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.classList.remove('active', 'is-active');
      }
    });

    if (!biosAnimStarted || !biosAnimTimer) {
      runBiosPostAnimation();
    }
  }

  window.__showBiosOnlyAndHaltAfterBios = showBiosOnlyAndHaltAfterBios;

  function skipPreloaderImmediate() {
    if (skippedPreload && done) return;
    skippedPreload = true;
    done = true;
    powerOffQueued = true;
    tapeGateDismissed = true;
    loaderSequenceStarted = true;
    window.__BRUTAL_PRELOAD_DONE = true;
    window.__BOOT_STOP_AT_BIOS = true;
    window.mountPreClickStartScreen = function () {};
    stopAllPreloadAndBootAudio();

    try { document.getElementById(TAPE_GATE_ID)?.remove(); } catch {}
    try { document.getElementById(LOADER_ID)?.remove(); } catch {}
    try { document.getElementById('retro-3d-crt-stage')?.remove(); } catch {}

    showBiosOnlyAndHaltAfterBios();
  }

  window.__skipBrutalPreloaderNow = skipPreloaderImmediate;

  function ensureUnifiedTopSkipButton() {
    if (skippedPreload || done) {
      hideUnifiedTopSkipButton();
      return;
    }
    let btn = document.getElementById(UNIFIED_SKIP_ID);
    if (!btn) {
      const parent = document.body || document.documentElement;
      if (!parent) return;
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = UNIFIED_SKIP_ID;
      btn.className = 'os-unified-top-skip-btn';
      btn.title = '부팅 스킵 후 BIOS 화면으로 이동 (ESC)';
      btn.setAttribute('aria-label', '부팅 스킵 후 BIOS 화면으로 이동 (ESC)');
      btn.textContent = 'SKIP TO BIOS [ESC]';
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        skipPreloaderImmediate();
      });
      parent.appendChild(btn);
    }
    btn.style.setProperty('top', '12px', 'important');
    btn.style.setProperty('left', '12px', 'important');
    btn.style.setProperty('right', 'auto', 'important');
    btn.style.setProperty('bottom', 'auto', 'important');
  }

  function bindGlobalEscSkip() {
    if (window.__OS_UNIFIED_ESC_BOUND) return;
    window.__OS_UNIFIED_ESC_BOUND = true;
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' || ev.keyCode === 27) {
        ev.preventDefault();
        skipPreloaderImmediate();
      }
    }, true);
  }

  function getShuffledEntries() {
    const arr = FILE_WEIGHTS.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function computeWeightedDurations(entries) {
    const raw = entries.map(([, w]) => w * (0.75 + Math.random() * 0.5));
    const sum = raw.reduce((a, b) => a + b, 0) || 1;
    const totalTarget = TARGET_AVG_MS * (0.92 + Math.random() * 0.16);
    return raw.map((v) => Math.max(70, Math.round((v / sum) * totalTarget)));
  }

  function estimateTotalBootMs(durations) {
    const seqMs = Array.isArray(durations) && durations.length > 0
      ? durations.reduce((acc, ms) => acc + ms, 0)
      : TARGET_AVG_MS;
    return seqMs + HOLD_MS;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID) || !(document.head || document.documentElement)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      @keyframes brutalTvPowerOff{0%{transform:scaleX(1) scaleY(1);filter:brightness(1);opacity:1}45%{transform:scaleX(1.04) scaleY(.012);filter:brightness(1.9);opacity:1}78%{transform:scaleX(.06) scaleY(.012);filter:brightness(2.4);opacity:.95}100%{transform:scaleX(0) scaleY(0);filter:brightness(0);opacity:0}}
      @keyframes tickerScrollLeft{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
      @keyframes bubblePopExaggerated{0%{transform:translateY(14px) scale(.35) rotate(-9deg);opacity:0}45%{transform:translateY(-10px) scale(1.18) rotate(4deg);opacity:1}72%{transform:translateY(2px) scale(.94) rotate(-2deg);opacity:1}100%{transform:translateY(0) scale(1) rotate(0);opacity:1}}
      @keyframes completeStampSlam{0%{transform:scale(2.1) rotate(-14deg);opacity:0}55%{transform:scale(.92) rotate(5deg);opacity:1}80%{transform:scale(1.06) rotate(-2deg);opacity:1}100%{transform:scale(1) rotate(-3deg);opacity:1}}
      @keyframes cardShakePunch{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(-3px,-2px) rotate(-1.2deg)}50%{transform:translate(3px,2px) rotate(1.2deg)}75%{transform:translate(-2px,1px) rotate(-.6deg)}}
      @keyframes popStripeShift{0%{background-position:0 0}100%{background-position:32px 0}}
      @keyframes tapeSpineFloat{0%,100%{transform:perspective(960px) rotateX(8deg) rotateY(-12deg) rotateZ(-1.4deg) translateY(0px)}50%{transform:perspective(960px) rotateX(10deg) rotateY(-9deg) rotateZ(-0.6deg) translateY(-5px)}}
      .os-unified-top-skip-btn{position:fixed;top:12px;left:12px;right:auto;bottom:auto;z-index:2147483647;background:#ffe600;color:#111;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:6px 12px;font-size:12px;font-weight:900;letter-spacing:.04em;cursor:pointer;font-family:'Pretendard Variable','Pretendard',monospace;line-height:1.2}
      .os-unified-top-skip-btn:hover{background:#ff2a6d;color:#fff}
      .os-unified-top-skip-btn:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #111}
      #${LOADER_ID}{position:fixed;inset:0;z-index:2147483640;background:#ffe600 radial-gradient(#111 1.4px,transparent 1.4px);background-size:16px 16px;color:#111;font-family:'Pretendard Variable','Pretendard',-apple-system,BlinkMacSystemFont,sans-serif;display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;transform-origin:center;overflow:hidden}
      #${LOADER_ID}.is-tape-gated .brutal-ticker-strip,
      #${LOADER_ID}.is-tape-gated .brutal-center-wrap{filter:blur(7px) saturate(.88);transform:scale(1.02);transition:filter .35s ease,transform .35s ease;pointer-events:none;user-select:none}
      #${LOADER_ID}.tv-power-off{animation:brutalTvPowerOff .48s cubic-bezier(.7,0,.84,0) forwards;pointer-events:none}
      .brutal-ticker-strip{width:100%;background:#111;color:#fff;border-top:4px solid #111;border-bottom:4px solid #111;overflow:hidden;white-space:nowrap;padding:8px 0;box-sizing:border-box;transition:filter .35s ease,transform .35s ease}
      .brutal-ticker-track{display:inline-flex;width:max-content;animation:tickerScrollLeft ${TICKER_DURATION_SEC}s linear infinite}
      .brutal-ticker-msg{display:inline-block;padding-right:48px;font-size:13px;font-weight:900;letter-spacing:.08em}
      .brutal-center-wrap{flex:1;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;transition:filter .35s ease,transform .35s ease}
      .brutal-loader-card{position:relative;width:100%;max-width:580px;background:#fff;border:4px solid #111;box-shadow:10px 10px 0 #111;padding:22px;box-sizing:border-box}
      .brutal-loader-card.is-punching{animation:cardShakePunch .24s cubic-bezier(.22,1,.36,1)}
      .brutal-loader-card.is-complete{background:#e9ffe8}
      .brutal-loader-top{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:3px solid #111;padding-bottom:12px;margin-bottom:16px;flex-wrap:wrap}
      .brutal-loader-badge{background:#ff2a6d;color:#fff;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:4px 10px;font-size:12px;font-weight:900;letter-spacing:.05em}
      .brutal-loader-badge.is-complete{background:#111;color:#39ff14}
      .brutal-loader-pct{background:#05d9e8;color:#111;border:3px solid #111;box-shadow:3px 3px 0 #111;padding:3px 10px;font-size:18px;font-weight:900;font-variant-numeric:tabular-nums}
      .brutal-loader-pct.is-complete{background:#39ff14}
      .brutal-loader-title{margin:0 0 18px;font-size:22px;font-weight:900;letter-spacing:-.02em}
      .brutal-bar-stage{position:relative;padding-top:46px;margin-bottom:16px}
      .brutal-speech-bubble{position:absolute;top:0;left:0;max-width:100%;background:#111;color:#fff;border:3px solid #111;box-shadow:4px 4px 0 rgba(17,17,17,.28);padding:6px 12px;font-size:12px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform-origin:24px 100%;z-index:5}
      .brutal-speech-bubble::after{content:'';position:absolute;left:18px;bottom:-9px;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #111}
      .brutal-speech-bubble.is-popping{animation:bubblePopExaggerated .42s cubic-bezier(.34,1.56,.64,1)}
      .brutal-speech-bubble.is-complete{background:#39ff14;color:#111}
      .brutal-speech-bubble.is-complete::after{border-top-color:#39ff14}
      .brutal-complete-stamp{display:none;margin-top:10px;background:#111;color:#ffe600;border:3px solid #111;box-shadow:5px 5px 0 #ff2a6d;padding:8px 12px;font-size:13px;font-weight:900;letter-spacing:.05em;text-align:center}
      .brutal-complete-stamp.is-visible{display:block;animation:completeStampSlam .42s cubic-bezier(.22,1.35,.36,1) forwards}
      .popart-progress-track{position:relative;width:100%;height:32px;background:#fff repeating-linear-gradient(-45deg,rgba(17,17,17,.14) 0,rgba(17,17,17,.14) 6px,transparent 6px,transparent 12px);background-size:17px 17px;animation:popStripeShift .7s linear infinite;border:4px solid #111;box-shadow:5px 5px 0 #111;box-sizing:border-box;overflow:hidden}
      .popart-progress-fill{height:100%;width:0;background:#ff2a6d;border-right:4px solid #111;box-sizing:border-box;transition:width 70ms linear,background-color .14s ease}
      .brutal-file-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:152px;overflow-y:auto;scrollbar-width:none;-ms-overflow-style:none;padding:8px;background:#ffe600;border:3px solid #111;font-size:12px;font-weight:700;scroll-behavior:smooth}
      .brutal-file-list::-webkit-scrollbar{display:none}
      .brutal-file-item{padding:5px 7px;border:2px solid #111;background:#fff;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:transform 90ms ease}
      .brutal-file-item.is-active{background:#05d9e8;color:#111;font-weight:900;transform:translate(-1px,-1px);box-shadow:2px 2px 0 #111}
      .brutal-file-item.is-done{background:#111;color:#fff;font-weight:800}

      #${TAPE_GATE_ID}{position:fixed;inset:0;z-index:2147483645;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;background:rgba(17,17,17,.36);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);opacity:1;transition:opacity ${TAPE_FADE_MS}ms cubic-bezier(.22,1,.36,1),backdrop-filter ${TAPE_FADE_MS}ms ease,-webkit-backdrop-filter ${TAPE_FADE_MS}ms ease;box-sizing:border-box}
      #${TAPE_GATE_ID}.is-fading{opacity:0;backdrop-filter:blur(0px);-webkit-backdrop-filter:blur(0px);pointer-events:none}
      .retro-tape-spine-btn{position:relative;display:block;width:min(450px,92vw);padding:0;border:0;background:transparent;cursor:pointer;outline:none;transform-style:preserve-3d;animation:tapeSpineFloat 3.2s ease-in-out infinite;transition:transform .22s cubic-bezier(.22,1,.36,1),opacity ${TAPE_FADE_MS}ms ease}
      .retro-tape-spine-btn:hover{animation-play-state:paused;transform:perspective(960px) rotateX(5deg) rotateY(-6deg) rotateZ(0deg) translateY(-4px) scale(1.02)}
      .retro-tape-spine-btn:active,.retro-tape-spine-btn.is-clicked{animation-play-state:paused;transform:perspective(960px) rotateX(10deg) rotateY(-12deg) rotateZ(-1.4deg) translate(4px,6px) scale(.97)}
      #${TAPE_GATE_ID}.is-fading .retro-tape-spine-btn{opacity:0;transform:perspective(960px) rotateX(14deg) rotateY(-18deg) translateY(14px) scale(.94)}
      .retro-tape-3d-body{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:92px;padding:12px 16px;background:linear-gradient(180deg,#3d424b 0%,#262a30 48%,#16181c 100%);border-top:2px solid #79818f;border-left:2px solid #6b7280;border-right:3px solid #090a0c;border-bottom:4px solid #07080a;box-shadow:0 10px 0 #111,0 18px 0 #090a0c,10px 18px 0 rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.16);box-sizing:border-box}
      .retro-tape-3d-body::before{content:'';position:absolute;left:0;right:0;bottom:-12px;height:10px;background:linear-gradient(180deg,#22252a 0%,#101215 100%);border-left:2px solid #3a3f47;border-right:2px solid #090a0c;border-bottom:2px solid #090a0c;transform:skewX(28deg);transform-origin:top left;pointer-events:none}
      .retro-tape-screw{position:relative;flex-shrink:0;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e6e9ef 0%,#9aa1ad 55%,#4b5058 100%);border:1.5px solid #111;box-shadow:inset 0 1px 1px rgba(255,255,255,.7),0 1px 2px rgba(0,0,0,.7)}
      .retro-tape-screw::after{content:'';position:absolute;top:50%;left:2px;right:2px;height:1.5px;background:#2b2f36;transform:translateY(-50%) rotate(32deg)}
      .retro-tape-sticker{position:relative;flex:1;min-width:0;background:linear-gradient(180deg,#fffdf5 0%,#f7f1dc 100%);border:2px solid #1b1d21;box-shadow:inset 0 0 0 2px #e6dcc0,0 2px 0 rgba(0,0,0,.35);padding:7px 12px 8px;text-align:left;overflow:hidden}
      .retro-tape-sticker-stripe{height:9px;margin:-7px -12px 7px -12px;background:repeating-linear-gradient(90deg,#e63946 0 18px,#1d3557 18px 36px,#f4a261 36px 54px);border-bottom:1.5px solid #1b1d21}
      .retro-tape-sticker-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-family:var(--font-mono,'Consolas','Courier New',monospace);font-size:10px;font-weight:900;letter-spacing:.08em;color:#3b4048;margin-bottom:2px}
      .retro-tape-sticker-title{font-family:'Pretendard Variable','Pretendard',sans-serif;font-size:15px;font-weight:900;color:#111;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .retro-tape-sticker-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;font-family:var(--font-mono,'Consolas','Courier New',monospace);font-size:10px;font-weight:800;color:#1d3557}
      .retro-tape-click-pill{background:#ffe600;color:#111;border:1.5px solid #111;padding:1px 6px;font-size:10px;font-weight:900;box-shadow:1.5px 1.5px 0 #111}

      @media(max-width:520px){.brutal-file-list{grid-template-columns:1fr}.brutal-loader-card{padding:16px;box-shadow:6px 6px 0 #111}.retro-tape-3d-body{padding:10px 11px;gap:8px;min-height:84px}.retro-tape-sticker-title{font-size:13.5px}}
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  const buildTicker = (files) => {
    const line = `MY-ARCHIVE 95 WIN95 PRELOADER ★ TEST.TXT REWIND ★ ${files.map(formatModuleLabel).join(' /// ')} ★ `;
    return `<span class="brutal-ticker-msg">${line}</span><span class="brutal-ticker-msg">${line}</span>`;
  };

  function mount(files) {
    if (skippedPreload || done) return;
    injectStyle();
    bindGlobalEscSkip();
    ensureUnifiedTopSkipButton();
    const parent = document.body || document.documentElement;
    if (!parent) return;
    let el = document.getElementById(LOADER_ID);
    if (el) {
      if (document.body && el.parentElement !== document.body) document.body.appendChild(el);
      if (!tapeGateDismissed) el.classList.add('is-tape-gated');
      return;
    }
    el = document.createElement('div');
    el.id = LOADER_ID;
    if (!tapeGateDismissed) el.classList.add('is-tape-gated');
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <div class="brutal-ticker-strip" aria-hidden="true"><div class="brutal-ticker-track">${buildTicker(files)}</div></div>
      <div class="brutal-center-wrap">
        <div class="brutal-loader-card" id="brutal-loader-card">
          <div class="brutal-loader-top">
            <span class="brutal-loader-badge" id="brutal-loader-badge">WIN95 MODULE LOADER</span>
            <span class="brutal-loader-pct" id="brutal-loader-pct">0%</span>
          </div>
          <h1 class="brutal-loader-title" id="brutal-loader-title">WIN95 SYSTEM MODULES LOADING</h1>
          <div class="brutal-bar-stage">
            <div class="brutal-speech-bubble" id="brutal-speech-bubble">✓ LOADING MODULE...</div>
            <div class="popart-progress-track"><div class="popart-progress-fill" id="brutal-loader-fill"></div></div>
            <div class="brutal-complete-stamp" id="brutal-complete-stamp">★ WIN95 SYSTEM MODULES READY — LAUNCHING BIOS ★</div>
          </div>
          <div class="brutal-file-list" id="brutal-loader-list">
            ${files.map((f, i) => `<div class="brutal-file-item" data-file-idx="${i}" title="${f}">${formatModuleLabel(f)}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="brutal-ticker-strip" aria-hidden="true"><div class="brutal-ticker-track" style="animation-direction:reverse">${buildTicker(files)}</div></div>
    `;
    parent.appendChild(el);
  }

  function startLoaderSequenceIfReady() {
    if (skippedPreload || done || loaderSequenceStarted || !tapeGateDismissed) return;
    loaderSequenceStarted = true;
    const loaderEl = document.getElementById(LOADER_ID);
    loaderEl?.classList.remove('is-tape-gated');

    startRewindAudio({ skipInitialClick: true });

    if (!started) {
      started = true;
      let stepsDone = false, ready = document.readyState !== 'loading';
      const tryFinish = () => { if (!skippedPreload && stepsDone && ready && !powerOffQueued && !done) finishSequence(files); };
      if (!ready) {
        document.addEventListener('DOMContentLoaded', () => { ready = true; mount(files); tryFinish(); }, { once: true });
      }
      runWeightedSequence(entries, durations, () => { stepsDone = true; tryFinish(); });
    }
  }

  function mountTapeSpineGate(files) {
    if (skippedPreload || done) return;
    injectStyle();
    bindGlobalEscSkip();
    ensureUnifiedTopSkipButton();
    mount(files);
    const parent = document.body || document.documentElement;
    if (!parent || tapeGateDismissed || document.getElementById(TAPE_GATE_ID)) return;

    const gate = document.createElement('div');
    gate.id = TAPE_GATE_ID;
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-label', '카세트 테이프 라벨 시작 버튼');
    gate.innerHTML = `
      <button type="button" class="retro-tape-spine-btn" id="retro-tape-spine-btn" aria-label="테이프 라벨 클릭하여 로딩 시작">
        <span class="retro-tape-3d-body">
          <span class="retro-tape-screw" aria-hidden="true"></span>
          <span class="retro-tape-sticker">
            <span class="retro-tape-sticker-stripe" aria-hidden="true"></span>
            <span class="retro-tape-sticker-top">
              <span>SIDE A // 90 MIN</span>
              <span>CHROME TYPE II</span>
            </span>
            <div class="retro-tape-sticker-title">MY-ARCHIVE 95 — SYSTEM TAPE</div>
            <div class="retro-tape-sticker-sub">
              <span>REWIND &amp; BOOT</span>
              <span class="retro-tape-click-pill">CLICK TO INSERT</span>
            </div>
          </span>
          <span class="retro-tape-screw" aria-hidden="true"></span>
        </span>
      </button>
    `;

    let triggered = false;
    const onActivate = (ev) => {
      ev?.preventDefault?.();
      if (triggered || skippedPreload) return;
      triggered = true;
      tapeGateDismissed = true;

      const btn = gate.querySelector('#retro-tape-spine-btn');
      btn?.classList.add('is-clicked');
      gate.classList.add('is-fading');
      document.getElementById(LOADER_ID)?.classList.remove('is-tape-gated');

      const sharedCtx = getSharedAudioContext();
      triggerInsertClickSound(sharedCtx);

      setTimeout(() => {
        if (skippedPreload) return;
        gate.remove();
        startLoaderSequenceIfReady();
      }, TAPE_FADE_MS);
    };

    gate.querySelector('#retro-tape-spine-btn')?.addEventListener('click', onActivate, { once: true });
    parent.appendChild(gate);
  }

  const barColor = (pct) => (pct < 35 ? '#ff2a6d' : pct < 70 ? '#05d9e8' : pct < 100 ? '#ffe600' : '#39ff14');

  const reanimate = (el, cls) => {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };

  function updateProgress(ratio, file, idx, total) {
    if (skippedPreload || done) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    currentRatio = clamped;
    const pct = Math.round(clamped * 100);
    const pctEl = document.getElementById('brutal-loader-pct');
    const fillEl = document.getElementById('brutal-loader-fill');
    const bubbleEl = document.getElementById('brutal-speech-bubble');
    const cardEl = document.getElementById('brutal-loader-card');
    const listEl = document.getElementById('brutal-loader-list');

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (fillEl) { fillEl.style.width = `${pct}%`; fillEl.style.backgroundColor = barColor(pct); }

    const key = `${idx}:${file || ''}`;
    if (file && key !== lastKey) {
      lastKey = key;
      if (bubbleEl) {
        bubbleEl.textContent = `✓ [${idx + 1}/${total}] ${formatModuleLabel(file)}`;
        reanimate(bubbleEl, 'is-popping');
      }
      if (cardEl && pct < 100) reanimate(cardEl, 'is-punching');
    }

    if (listEl) {
      let activeItem = null;
      listEl.querySelectorAll('.brutal-file-item').forEach((item, i) => {
        item.classList.remove('is-active', 'is-done');
        if (i < idx) item.classList.add('is-done');
        else if (i === idx) { item.classList.add('is-active'); activeItem = item; }
      });
      if (activeItem) {
        const targetTop = activeItem.offsetTop - listEl.offsetTop - listEl.clientHeight / 2 + activeItem.offsetHeight / 2;
        listEl.scrollTop = Math.max(0, targetTop);
      }
    }
  }

  function showComplete(count) {
    if (skippedPreload || bannerShown) return;
    bannerShown = true;
    currentRatio = 1;
    stopRewindAudio();
    document.getElementById('brutal-loader-card')?.classList.add('is-complete');
    const badge = document.getElementById('brutal-loader-badge');
    const pct = document.getElementById('brutal-loader-pct');
    const title = document.getElementById('brutal-loader-title');
    const bubble = document.getElementById('brutal-speech-bubble');
    if (badge) { badge.textContent = 'WIN95 READY'; badge.classList.add('is-complete'); }
    if (pct) { pct.textContent = '100%'; pct.classList.add('is-complete'); }
    if (title) title.textContent = 'WIN95 MODULES LOADED — READY!';
    if (bubble) { bubble.textContent = `✓ ${count} MODULES LOADED!`; bubble.classList.add('is-complete'); reanimate(bubble, 'is-popping'); }
    document.getElementById('brutal-complete-stamp')?.classList.add('is-visible');
    const listEl = document.getElementById('brutal-loader-list');
    if (listEl) {
      listEl.querySelectorAll('.brutal-file-item').forEach((item) => {
        item.classList.remove('is-active');
        item.classList.add('is-done');
      });
      listEl.scrollTop = listEl.scrollHeight;
    }
  }

  function triggerNextScreen() {
    if (skippedPreload || window.__BOOT_SKIP_TO_DESKTOP === true) return;
    window.__BRUTAL_PRELOAD_DONE = true;
    window.mountPreClickStartScreen = function () {};
    stopAllPreloadAndBootAudio();
    showBiosOnlyAndHaltAfterBios();
  }

  function powerOffNow() {
    if (skippedPreload || done) return;
    done = true;
    stopAllPreloadAndBootAudio();
    const el = document.getElementById(LOADER_ID);
    if (!el) return triggerNextScreen();

    const fx = window.triggerTvTurnOffEffect || window.playTvPowerOffAnimation;
    if (typeof fx === 'function') { try { fx(el); } catch { el.classList.add('tv-power-off'); } }
    else el.classList.add('tv-power-off');

    setTimeout(() => {
      try { el.remove(); } catch {}
      triggerNextScreen();
    }, 500);
  }

  function finishSequence(files) {
    if (skippedPreload || powerOffQueued || done) return;
    powerOffQueued = true;
    const lastLabel = files[files.length - 1] ? formatModuleLabel(files[files.length - 1]) : 'MODULES';
    updateProgress(1, `${lastLabel} — LOADED!`, files.length, files.length);
    showComplete(files.length);
    setTimeout(powerOffNow, HOLD_MS);
  }

  function runWeightedSequence(entries, durations, onComplete) {
    const files = entries.map(([name]) => name);
    const total = Math.max(1, files.length);
    plannedMs = durations.reduce((a, b) => a + b, 0);
    let idx = 0, doneMs = 0;

    const step = () => {
      if (skippedPreload || done || powerOffQueued) return;
      mount(files);
      const file = files[idx] || files[total - 1];
      const stepMs = durations[idx] || 120;
      const t0 = performance.now();

      const tick = () => {
        if (skippedPreload || done || powerOffQueued) return;
        mount(files);
        const elapsed = Math.max(0, performance.now() - t0);
        const ratio = Math.min(1, (doneMs + Math.min(stepMs, elapsed)) / plannedMs);
        updateProgress(ratio, file, idx, total);
        if (elapsed < stepMs) return requestAnimationFrame(tick);

        doneMs += stepMs;
        idx += 1;
        if (idx < total) step();
        else { updateProgress(1, file, total - 1, total); onComplete(); }
      };
      requestAnimationFrame(tick);
    };
    step();
  }

  const entries = getShuffledEntries();
  const files = entries.map(([name]) => name);
  const durations = computeWeightedDurations(entries);
  plannedMs = durations.reduce((a, b) => a + b, 0);
  estimatedBootMs = estimateTotalBootMs(durations);
  window.__PRELOAD_ESTIMATED_BOOT_MS = estimatedBootMs;

  bindGlobalEscSkip();
  ensureBinaryAudioBytes().catch(() => {});

  const initGate = () => {
    bindGlobalEscSkip();
    ensureUnifiedTopSkipButton();
    mountTapeSpineGate(files);
  };

  if (document.body) {
    initGate();
  } else {
    document.addEventListener('DOMContentLoaded', initGate, { once: true });
  }

  window.addEventListener('load', () => {
    if (skippedPreload || done) return;
    bindGlobalEscSkip();
    ensureUnifiedTopSkipButton();
    mount(files);
    if (!tapeGateDismissed) return;
    startLoaderSequenceIfReady();
  }, { once: true });
})();
