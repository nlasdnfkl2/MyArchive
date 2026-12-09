// ============================================================
// MY-ARCHIVE 95 OS — Unified Boot Sequence, Audio & BIOS Engine
// Consolidates: preloader, wait-audio, 3D CRT, setup, BIOS POST & lifecycle
// Policy: Top-Left Skip + Hide Skip On BIOS + Auto Proceed To Splash & Login
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootSequence = 'v2026.12.08-unified-2file-login';

  const SETUP_STORAGE_KEY = 'myarchive95_setup_v1';
  const DEFAULT_SETUP = { resolution: '100', theme: 'theme-teal', crt: true, sound: true };
  const THEME_CLASSES = ['theme-teal', 'theme-navy', 'theme-olive', 'theme-plum', 'theme-brick', 'theme-matrix', 'theme-grid'];

  const LOADER_ID = 'brutal-js-preloader';
  const TAPE_GATE_ID = 'brutal-tape-spine-gate';
  const UNIFIED_SKIP_ID = 'os-unified-skip-btn';
  const BOOT_STYLE_ID = 'myarchive95-unified-boot-style';
  const BINARY_AUDIO_URL = './test.txt';

  const TARGET_PRELOAD_MS = 3500;
  const HOLD_AFTER_PRELOAD_MS = 900;
  const TAPE_FADE_MS = 400;

  // MyArchive/ 디렉토리 구조 기준 실제 파일 목록 가중치
  const FILE_WEIGHTS = [
    ['css/style.css', 2.4],
    ['js/archive-app.js', 6.8],
    ['js/browser-app.js', 4.6],
    ['js/community-app.js', 4.2],
    ['js/boot-sequence.js', 3.6],
    ['js/boot-login.js', 2.8],
    ['js/window-mgr.js', 3.2],
    ['js/shell-builder.js', 2.8],
    ['js/visualizer.js', 2.4],
    ['js/win95-widgets.js', 2.2],
    ['js/jukebox.js', 2.0],
    ['js/config.js', 1.8],
    ['js/print95.js', 1.8],
    ['js/recycle-bin.js', 1.6],
    ['js/setup-backup.js', 2.0],
    ['js/tutorial-achievements.js', 1.8],
    ['js/stonks-app.js', 1.8],
    ['js/EXIT.js', 1.4],
    ['js/gamepack-shell.js', 1.6],
    ['js/game/solitaire.js', 2.2],
    ['js/game/minesweeper.js', 1.8],
    ['js/game/yut.js', 2.6],
    ['js/game/hilo.js', 1.6],
    ['js/game/sec-ret-sprites.js', 1.4],
    ['js/game/sec-ret.js', 1.8]
  ];

  // 전역 부팅 정책 및 단일 상태 머신
  window.__ARCHIVE_LOGGED_IN = Boolean(window.__ARCHIVE_LOGGED_IN);
  window.__ARCHIVE_GATE_DISMISSED = true;
  window.__BOOT_SKIP_TO_DESKTOP = Boolean(window.__BOOT_SKIP_TO_DESKTOP);
  if (typeof window.__BOOT_STOP_AT_BIOS !== 'boolean') {
    window.__BOOT_STOP_AT_BIOS = false;
  }

  const bootState = window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = {});
  Object.assign(bootState, {
    seqId: bootState.seqId || 0,
    stage: 'preload',       // 'preload' | 'setup' | 'crt3d' | 'bios' | 'splash' | 'login' | 'done'
    biosStatus: 'idle',     // 'idle' | 'running' | 'completed'
    preloadDone: false,
    timers: [],
    ramInterval: null,
    biosBeepPlayed: false,
    startupSoundPlayed: false
  });

  // ------------------------------------------------------------
  // 1. 공통 유틸리티 & 반응형 뷰포트 가드
  // ------------------------------------------------------------
  function syncBootViewportMetrics() {
    const vv = window.visualViewport;
    const vh = vv && typeof vv.height === 'number' && vv.height > 0 ? Math.round(vv.height) : window.innerHeight;
    if (vh > 0) {
      document.documentElement.style.setProperty('--app-vh', `${vh}px`);
      document.documentElement.style.setProperty('--anim-app-vh', `${vh}px`);
    }
  }

  function loadInitialSetup() {
    try {
      const raw = localStorage.getItem(SETUP_STORAGE_KEY);
      return raw ? { ...DEFAULT_SETUP, ...JSON.parse(raw) } : null;
    } catch {
      return null;
    }
  }

  function isSoundEnabled() {
    if (typeof window.__WIN95_SOUND_ENABLED === 'boolean') return window.__WIN95_SOUND_ENABLED;
    const setup = loadInitialSetup();
    return setup ? Boolean(setup.sound) : true;
  }

  function applyInitialSetupToSystem(cfg) {
    const settings = { ...DEFAULT_SETUP, ...(cfg || {}) };
    if (document.body) {
      document.body.classList.remove(...THEME_CLASSES);
      document.body.classList.add(THEME_CLASSES.includes(settings.theme) ? settings.theme : 'theme-teal');
    }
    const fontMap = { '90': '13px', '110': '15px' };
    document.documentElement.style.fontSize = fontMap[settings.resolution] || '14px';

    let crtEl = document.querySelector('.crt-overlay');
    if (!crtEl && settings.crt && document.body) {
      crtEl = document.createElement('div');
      crtEl.className = 'crt-overlay';
      document.body.appendChild(crtEl);
    }
    if (crtEl) {
      crtEl.classList.toggle('hidden', !settings.crt);
      crtEl.style.display = settings.crt ? 'block' : 'none';
    }

    window.__WIN95_SOUND_ENABLED = Boolean(settings.sound);
    try { localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(settings)); } catch {}
  }

  function clearBootTimers(bumpSeq = false) {
    if (bumpSeq) bootState.seqId += 1;
    if (bootState.ramInterval) {
      clearInterval(bootState.ramInterval);
      bootState.ramInterval = null;
    }
    if (Array.isArray(bootState.timers)) {
      bootState.timers.forEach(clearTimeout);
      bootState.timers = [];
    }
  }

  function setPreLoginLock(locked) {
    if (!document.body) return;
    document.body.classList.toggle('boot-locked', Boolean(locked));
    document.body.classList.toggle('pre-login-lock', Boolean(locked));
  }

  function injectUnifiedBootStyles() {
    if (document.getElementById(BOOT_STYLE_ID)) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;

    const style = document.createElement('style');
    style.id = BOOT_STYLE_ID;
    style.textContent = `
      html, body { max-width: 100%; overflow-x: hidden; box-sizing: border-box; }
      *, *::before, *::after { box-sizing: border-box; }

      /* 좌상단 통합 스킵 버튼 */
      #${UNIFIED_SKIP_ID} {
        position: fixed !important;
        top: max(12px, env(safe-area-inset-top)) !important;
        left: max(12px, env(safe-area-inset-left)) !important;
        right: auto !important;
        bottom: auto !important;
        z-index: 2147483647 !important;
        background: #ffe600 !important;
        color: #111111 !important;
        border: 3px solid #111111 !important;
        box-shadow: 4px 4px 0 #111111 !important;
        padding: 6px 12px !important;
        min-height: 36px !important;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-family: "DungGeunMo", "Galmuri11", "Fixedsys", "Consolas", monospace !important;
        font-size: 12px !important;
        font-weight: 900 !important;
        letter-spacing: 0.03em;
        cursor: pointer !important;
        touch-action: manipulation;
      }
      #${UNIFIED_SKIP_ID}:hover { background: #ff2a6d !important; color: #ffffff !important; }
      #${UNIFIED_SKIP_ID}:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0 #111111 !important; }

      /* 프리로더 & 카세트 테이프 게이트 */
      @keyframes brutalTvPowerOff {
        0% { transform: scaleX(1) scaleY(1); filter: brightness(1); opacity: 1; }
        45% { transform: scaleX(1.04) scaleY(0.012); filter: brightness(1.9); opacity: 1; }
        78% { transform: scaleX(0.06) scaleY(0.012); filter: brightness(2.4); opacity: 0.95; }
        100% { transform: scaleX(0) scaleY(0); filter: brightness(0); opacity: 0; }
      }
      @keyframes tickerScrollLeft { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      @keyframes bubblePopExaggerated {
        0% { transform: translateY(14px) scale(0.35) rotate(-9deg); opacity: 0; }
        45% { transform: translateY(-10px) scale(1.18) rotate(4deg); opacity: 1; }
        72% { transform: translateY(2px) scale(0.94) rotate(-2deg); opacity: 1; }
        100% { transform: translateY(0) scale(1) rotate(0); opacity: 1; }
      }
      @keyframes completeStampSlam {
        0% { transform: scale(2.1) rotate(-14deg); opacity: 0; }
        55% { transform: scale(0.92) rotate(5deg); opacity: 1; }
        80% { transform: scale(1.06) rotate(-2deg); opacity: 1; }
        100% { transform: scale(1) rotate(-3deg); opacity: 1; }
      }
      @keyframes cardShakePunch {
        0%, 100% { transform: translate(0, 0) rotate(0); }
        25% { transform: translate(-3px, -2px) rotate(-1.2deg); }
        50% { transform: translate(3px, 2px) rotate(1.2deg); }
        75% { transform: translate(-2px, 1px) rotate(-0.6deg); }
      }
      @keyframes popStripeShift { 0% { background-position: 0 0; } 100% { background-position: 32px 0; } }
      @keyframes tapeSpineFloat {
        0%, 100% { transform: perspective(960px) rotateX(8deg) rotateY(-12deg) rotateZ(-1.4deg) translateY(0px); }
        50% { transform: perspective(960px) rotateX(10deg) rotateY(-9deg) rotateZ(-0.6deg) translateY(-5px); }
      }

      #${LOADER_ID} {
        position: fixed; inset: 0; z-index: 2147483640;
        background: #ffe600 radial-gradient(#111 1.4px, transparent 1.4px);
        background-size: 16px 16px;
        color: #111;
        font-family: 'Pretendard Variable', 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
        display: flex; flex-direction: column; justify-content: space-between;
        transform-origin: center; overflow: hidden;
      }
      #${LOADER_ID}.is-tape-gated .brutal-ticker-strip,
      #${LOADER_ID}.is-tape-gated .brutal-center-wrap {
        filter: blur(7px) saturate(0.88);
        transform: scale(1.02);
        transition: filter 0.35s ease, transform 0.35s ease;
        pointer-events: none; user-select: none;
      }
      #${LOADER_ID}.tv-power-off {
        animation: brutalTvPowerOff 0.48s cubic-bezier(0.7, 0, 0.84, 0) forwards;
        pointer-events: none;
      }
      .brutal-ticker-strip {
        width: 100%; background: #111; color: #fff;
        border-top: 4px solid #111; border-bottom: 4px solid #111;
        overflow: hidden; white-space: nowrap; padding: 8px 0;
      }
      .brutal-ticker-track { display: inline-flex; width: max-content; animation: tickerScrollLeft 24s linear infinite; }
      .brutal-ticker-msg { display: inline-block; padding-right: 48px; font-size: 13px; font-weight: 900; letter-spacing: 0.08em; }
      .brutal-center-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 18px; }
      .brutal-loader-card {
        position: relative; width: 100%; max-width: 580px;
        background: #fff; border: 4px solid #111; box-shadow: 10px 10px 0 #111; padding: 22px;
      }
      .brutal-loader-card.is-punching { animation: cardShakePunch 0.24s cubic-bezier(0.22, 1, 0.36, 1); }
      .brutal-loader-card.is-complete { background: #e9ffe8; }
      .brutal-loader-top {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        border-bottom: 3px solid #111; padding-bottom: 12px; margin-bottom: 16px; flex-wrap: wrap;
      }
      .brutal-loader-badge { background: #ff2a6d; color: #fff; border: 3px solid #111; box-shadow: 3px 3px 0 #111; padding: 4px 10px; font-size: 12px; font-weight: 900; }
      .brutal-loader-badge.is-complete { background: #111; color: #39ff14; }
      .brutal-loader-pct { background: #05d9e8; color: #111; border: 3px solid #111; box-shadow: 3px 3px 0 #111; padding: 3px 10px; font-size: 18px; font-weight: 900; font-variant-numeric: tabular-nums; }
      .brutal-loader-pct.is-complete { background: #39ff14; }
      .brutal-loader-title { margin: 0 0 18px; font-size: 22px; font-weight: 900; letter-spacing: -0.02em; }
      .brutal-bar-stage { position: relative; padding-top: 46px; margin-bottom: 16px; }
      .brutal-speech-bubble {
        position: absolute; top: 0; left: 0; max-width: 100%;
        background: #111; color: #fff; border: 3px solid #111; box-shadow: 4px 4px 0 rgba(17, 17, 17, 0.28);
        padding: 6px 12px; font-size: 12px; font-weight: 900;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transform-origin: 24px 100%; z-index: 5;
      }
      .brutal-speech-bubble::after { content: ''; position: absolute; left: 18px; bottom: -9px; border-left: 7px solid transparent; border-right: 7px solid transparent; border-top: 9px solid #111; }
      .brutal-speech-bubble.is-popping { animation: bubblePopExaggerated 0.42s cubic-bezier(0.34, 1.56, 0.64, 1); }
      .brutal-speech-bubble.is-complete { background: #39ff14; color: #111; }
      .brutal-speech-bubble.is-complete::after { border-top-color: #39ff14; }
      .brutal-complete-stamp { display: none; margin-top: 10px; background: #111; color: #ffe600; border: 3px solid #111; box-shadow: 5px 5px 0 #ff2a6d; padding: 8px 12px; font-size: 13px; font-weight: 900; text-align: center; }
      .brutal-complete-stamp.is-visible { display: block; animation: completeStampSlam 0.42s cubic-bezier(0.22, 1.35, 0.36, 1) forwards; }
      .popart-progress-track {
        position: relative; width: 100%; height: 32px;
        background: #fff repeating-linear-gradient(-45deg, rgba(17, 17, 17, 0.14) 0, rgba(17, 17, 17, 0.14) 6px, transparent 6px, transparent 12px);
        background-size: 17px 17px; animation: popStripeShift 0.7s linear infinite;
        border: 4px solid #111; box-shadow: 5px 5px 0 #111; overflow: hidden;
      }
      .popart-progress-fill { height: 100%; width: 0; background: #ff2a6d; border-right: 4px solid #111; transition: width 70ms linear, background-color 0.14s ease; }
      .brutal-file-list {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px;
        max-height: 152px; overflow-y: auto; scrollbar-width: none;
        padding: 8px; background: #ffe600; border: 3px solid #111; font-size: 12px; font-weight: 700;
      }
      .brutal-file-list::-webkit-scrollbar { display: none; }
      .brutal-file-item { padding: 5px 7px; border: 2px solid #111; background: #fff; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .brutal-file-item.is-active { background: #05d9e8; color: #111; font-weight: 900; transform: translate(-1px, -1px); box-shadow: 2px 2px 0 #111; }
      .brutal-file-item.is-done { background: #111; color: #fff; font-weight: 800; }

      #${TAPE_GATE_ID} {
        position: fixed; inset: 0; z-index: 2147483645;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px;
        background: rgba(17, 17, 17, 0.36); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px);
        opacity: 1; transition: opacity ${TAPE_FADE_MS}ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter ${TAPE_FADE_MS}ms ease;
      }
      #${TAPE_GATE_ID}.is-fading { opacity: 0; backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px); pointer-events: none; }
      .retro-tape-spine-btn {
        position: relative; display: block; width: min(450px, 92vw); padding: 0; border: 0; background: transparent;
        cursor: pointer; outline: none; transform-style: preserve-3d; animation: tapeSpineFloat 3.2s ease-in-out infinite;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity ${TAPE_FADE_MS}ms ease;
      }
      .retro-tape-spine-btn:hover { animation-play-state: paused; transform: perspective(960px) rotateX(5deg) rotateY(-6deg) translateY(-4px) scale(1.02); }
      .retro-tape-spine-btn:active, .retro-tape-spine-btn.is-clicked { animation-play-state: paused; transform: perspective(960px) rotateX(10deg) rotateY(-12deg) translate(4px, 6px) scale(0.97); }
      .retro-tape-3d-body {
        position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 92px; padding: 12px 16px;
        background: linear-gradient(180deg, #3d424b 0%, #262a30 48%, #16181c 100%);
        border-top: 2px solid #79818f; border-left: 2px solid #6b7280; border-right: 3px solid #090a0c; border-bottom: 4px solid #07080a;
        box-shadow: 0 10px 0 #111, 0 18px 0 #090a0c, 10px 18px 0 rgba(0, 0, 0, 0.45), inset 0 2px 0 rgba(255, 255, 255, 0.16);
      }
      .retro-tape-screw {
        position: relative; flex-shrink: 0; width: 14px; height: 14px; border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #e6e9ef 0%, #9aa1ad 55%, #4b5058 100%);
        border: 1.5px solid #111;
      }
      .retro-tape-sticker {
        position: relative; flex: 1; min-width: 0;
        background: linear-gradient(180deg, #fffdf5 0%, #f7f1dc 100%);
        border: 2px solid #1b1d21; box-shadow: inset 0 0 0 2px #e6dcc0, 0 2px 0 rgba(0, 0, 0, 0.35);
        padding: 7px 12px 8px; text-align: left; overflow: hidden;
      }
      .retro-tape-sticker-stripe {
        height: 9px; margin: -7px -12px 7px -12px;
        background: repeating-linear-gradient(90deg, #e63946 0 18px, #1d3557 18px 36px, #f4a261 36px 54px);
        border-bottom: 1.5px solid #1b1d21;
      }
      .retro-tape-sticker-top { display: flex; align-items: center; justify-content: space-between; font-family: monospace; font-size: 10px; font-weight: 900; color: #3b4048; margin-bottom: 2px; }
      .retro-tape-sticker-title { font-size: 15px; font-weight: 900; color: #111; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .retro-tape-sticker-sub { display: flex; align-items: center; justify-content: space-between; margin-top: 4px; font-family: monospace; font-size: 10px; font-weight: 800; color: #1d3557; }
      .retro-tape-click-pill { background: #ffe600; color: #111; border: 1.5px solid #111; padding: 1px 6px; font-size: 10px; font-weight: 900; box-shadow: 1.5px 1.5px 0 #111; }

      /* 최초 실행 TEXT SETUP 유틸리티 */
      #bios-text-setup-overlay {
        position: fixed; inset: 0; width: 100vw; height: var(--app-vh, 100dvh); z-index: 999999;
        background: #000080; color: #ffffff;
        font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: calc(max(12px, env(safe-area-inset-top)) + 44px) 16px 20px;
        user-select: none; overflow-y: auto;
      }
      #bios-text-setup-overlay .bios-setup-box { width: 100%; max-width: 680px; border: 2px solid #ffffff; outline: 2px solid #000080; background: #000080; box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.55); }
      #bios-text-setup-overlay .bios-setup-header { background: #c0c0c0; color: #000080; padding: 6px 10px; font-weight: 700; font-size: 0.9rem; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #ffffff; }
      #bios-text-setup-overlay .bios-setup-body { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; font-size: 0.88rem; }
      #bios-text-setup-overlay .bios-setup-desc { color: #ffff55; line-height: 1.5; word-break: keep-all; }
      #bios-text-setup-overlay .bios-setup-grid { border: 1px solid #80bfff; padding: 12px; display: grid; gap: 10px; }
      #bios-text-setup-overlay .bios-setup-row { display: grid; grid-template-columns: 155px minmax(0, 1fr); align-items: center; gap: 8px; }
      #bios-text-setup-overlay .bios-setup-label { color: #00ffff; font-weight: 700; }
      #bios-text-setup-overlay .bios-setup-select { background: #040826; color: #ffffff; border: 1px solid #80bfff; padding: 6px 8px; font-family: inherit; font-size: 0.86rem; width: 100%; min-height: 38px; }
      #bios-text-setup-overlay .bios-setup-footer { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; color: #c0c0c0; font-size: 0.8rem; }
      #bios-text-setup-overlay .bios-setup-actions { display: flex; gap: 8px; flex-wrap: wrap; }
      #bios-text-setup-overlay .bios-setup-actions button { min-height: 38px; cursor: pointer; font-family: inherit; font-weight: 700; }

      @media (max-width: 640px) {
        .brutal-file-list { grid-template-columns: 1fr; }
        .brutal-loader-card { padding: 16px; box-shadow: 6px 6px 0 #111; }
        #bios-text-setup-overlay { justify-content: flex-start; }
        #bios-text-setup-overlay .bios-setup-row { grid-template-columns: 1fr; gap: 5px; }
        #bios-text-setup-overlay .bios-setup-select { font-size: 16px; min-height: 42px; }
      }
    `;
    parent.appendChild(style);
  }

  // ------------------------------------------------------------
  // 2. 통합 스킵 버튼 & ESC 단축키 제어 (BIOS 진입 시 자동 숨김)
  // ------------------------------------------------------------
  function hideUnifiedSkipButton() {
    const btn = document.getElementById(UNIFIED_SKIP_ID);
    if (btn) btn.style.setProperty('display', 'none', 'important');
    document.querySelectorAll('.boot-stage-skip-btn, #bios-skip-to-bios-btn').forEach(el => {
      el.style.setProperty('display', 'none', 'important');
    });
  }

  function ensureUnifiedSkipButton() {
    if (window.__ARCHIVE_LOGGED_IN || bootState.stage === 'bios' || bootState.stage === 'login' || bootState.stage === 'done') {
      hideUnifiedSkipButton();
      return;
    }
    injectUnifiedBootStyles();
    let btn = document.getElementById(UNIFIED_SKIP_ID);
    if (!btn) {
      const parent = document.body || document.documentElement;
      if (!parent) return;
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = UNIFIED_SKIP_ID;
      btn.textContent = 'SKIP TO BIOS >> [ESC]';
      btn.title = '부팅 스킵 후 BIOS 화면으로 이동 (ESC)';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        skipToBios();
      });
      parent.appendChild(btn);
    }
    btn.style.setProperty('display', 'inline-flex', 'important');
  }

  function skipToBios() {
    window.__BOOT_STOP_AT_BIOS = false;
    window.__BRUTAL_PRELOAD_DONE = true;
    bootState.preloadDone = true;

    stopAllBootAudio();
    document.getElementById(TAPE_GATE_ID)?.remove();
    document.getElementById(LOADER_ID)?.remove();
    document.getElementById('retro-3d-crt-stage')?.remove();
    document.getElementById('bios-text-setup-overlay')?.remove();

    hideUnifiedSkipButton();
    enterBiosStage();
  }

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.keyCode !== 27) return;
    if (window.__ARCHIVE_LOGGED_IN) return;
    if (document.getElementById('bios-text-setup-overlay')) return;
    if (bootState.stage === 'bios' || bootState.stage === 'login' || bootState.stage === 'done') return;

    e.preventDefault();
    e.stopImmediatePropagation();
    skipToBios();
  }, true);

  // ------------------------------------------------------------
  // 3. 통합 Web Audio API 사운드 엔진
  // ------------------------------------------------------------
  let __sharedAudioCtx = null;
  let __rewindCtl = null;
  let __forwardCtl = null;
  let __cachedRawBytes = null;
  let __audioLoadPromise = null;
  const __decodedBufferCache = new WeakMap();
  const __reversedBufferCache = new WeakMap();

  function getWaitAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!__sharedAudioCtx || __sharedAudioCtx.state === 'closed') {
      __sharedAudioCtx = new AudioCtx();
    }
    if (__sharedAudioCtx.state === 'suspended') {
      __sharedAudioCtx.resume().catch(() => {});
    }
    return __sharedAudioCtx;
  }

  function stopRewindAudio() {
    try { __rewindCtl?.stop?.(); } catch {}
    __rewindCtl = null;
  }

  function stopForwardMusic() {
    try { __forwardCtl?.stop?.(); } catch {}
    __forwardCtl = null;
  }

  function stopAllBootAudio() {
    stopRewindAudio();
    stopForwardMusic();
  }

  function parseTextToBytes(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) throw new Error('test.txt is empty');
    const trimmed = rawText.trim();
    const tokens = trimmed.split(/[^01]+/).filter(Boolean);
    const nonBitOrSep = trimmed.replace(/[01\s]/g, '');
    if (tokens.length > 1 && tokens.every((t) => t.length <= 8) && nonBitOrSep.length === 0) {
      const bytes = new Uint8Array(tokens.length);
      for (let i = 0; i < tokens.length; i++) bytes[i] = parseInt(tokens[i].padEnd(8, '0'), 2) & 0xff;
      return bytes;
    }
    const compact = trimmed.replace(/\s+/g, '');
    if (!/^[01]+$/.test(compact) && /^[A-Za-z0-9+/=]+$/.test(compact)) {
      const norm = compact.replace(/-/g, '+').replace(/_/g, '/');
      const padded = norm.padEnd(Math.ceil(norm.length / 4) * 4, '=');
      const binStr = atob(padded);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      return bytes;
    }
    const bitsOnly = trimmed.replace(/[^01]/g, '');
    if (bitsOnly.length < 8) throw new Error('Invalid stream in test.txt');
    const byteLen = Math.floor(bitsOnly.length / 8);
    const bytes = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i++) bytes[i] = parseInt(bitsOnly.slice(i * 8, i * 8 + 8), 2) & 0xff;
    return bytes;
  }

  function ensureBinaryAudioBytes() {
    if (__cachedRawBytes) return Promise.resolve(__cachedRawBytes);
    if (__audioLoadPromise) return __audioLoadPromise;
    __audioLoadPromise = fetch(BINARY_AUDIO_URL, { cache: 'no-store' })
      .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.text(); })
      .then((txt) => { __cachedRawBytes = parseTextToBytes(txt); return __cachedRawBytes; })
      .catch((err) => { __audioLoadPromise = null; throw err; });
    return __audioLoadPromise;
  }

  function synthesizeFallbackForwardBuffer(ctx) {
    const sr = ctx.sampleRate;
    const beatSec = 60 / 90;
    const melodyNotes = [
      [440.00, 3], [392.00, 4], [440.00, 3], [392.00, 4],
      [293.66, 1], [392.00, 3], [349.23, 4], [293.66, 1], [392.00, 3], [349.23, 4]
    ];
    const totalBeats = melodyNotes.reduce((acc, [, b]) => acc + b, 0);
    const len = Math.max(1, Math.floor(sr * totalBeats * beatSec));
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);

    const segments = [];
    let cursor = 0;
    for (const [freq, beats] of melodyNotes) {
      const startSec = cursor * beatSec;
      const durSec = beats * beatSec;
      segments.push({ freq, startSec, endSec: startSec + durSec });
      cursor += beats;
    }

    let segIdx = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      while (segIdx < segments.length - 1 && t >= segments[segIdx].endSec) segIdx++;
      const seg = segments[segIdx];
      const localT = Math.max(0, t - seg.startSec);
      const remainT = Math.max(0, seg.endSec - t);
      const env = Math.min(1, localT / 0.022) * Math.min(1, remainT / 0.045) * (0.68 + 0.32 * Math.exp(-localT * 1.45));
      const tone = Math.sin(2 * Math.PI * seg.freq * t) * 0.56 + Math.sin(2 * Math.PI * seg.freq * 2 * t) * 0.14 + Math.sin(2 * Math.PI * seg.freq * 0.5 * t) * 0.22;
      const wow = 1 + 0.0045 * Math.sin(2 * Math.PI * 2.1 * t);
      ch[i] = Math.max(-0.95, Math.min(0.95, tone * env * (0.94 + 0.06 * wow)));
    }
    return buf;
  }

  function loadTestTxtForwardBuffer(ctx) {
    const cached = __decodedBufferCache.get(ctx);
    if (cached) return Promise.resolve(cached);
    const job = ensureBinaryAudioBytes()
      .then((bytes) => {
        const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        return new Promise((resolve, reject) => {
          const p = ctx.decodeAudioData(copy, resolve, (err) => reject(err || new Error('decode failed')));
          if (p && typeof p.then === 'function') p.then(resolve, reject);
        });
      })
      .catch(() => synthesizeFallbackForwardBuffer(ctx))
      .then((buf) => { __decodedBufferCache.set(ctx, buf); return buf; });
    __decodedBufferCache.set(ctx, job);
    return job;
  }

  function buildReversedBufferFromForward(ctx, fwdBuf) {
    const cached = __reversedBufferCache.get(fwdBuf);
    if (cached) return cached;
    const { numberOfChannels, length, sampleRate } = fwdBuf;
    const revBuf = ctx.createBuffer(numberOfChannels, length, sampleRate);
    for (let chIdx = 0; chIdx < numberOfChannels; chIdx++) {
      const srcCh = fwdBuf.getChannelData(chIdx);
      const dstCh = revBuf.getChannelData(chIdx);
      for (let i = 0, j = length - 1; i < length; i++, j--) dstCh[i] = srcCh[j];
    }
    __reversedBufferCache.set(fwdBuf, revBuf);
    return revBuf;
  }

  function playTapeInsertDalkak(ctx, startTime) {
    if (!isSoundEnabled() || !ctx) return;
    const mkNoise = (offset, dur, filterType, fStart, fEnd, q, peak, decayPow = 2.2) => {
      const t0 = startTime + offset;
      const len = Math.max(32, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decayPow);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const filter = ctx.createBiquadFilter(); filter.type = filterType; filter.frequency.setValueAtTime(fStart, t0);
      if (fEnd && fEnd !== fStart) filter.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t0 + dur);
      if (q) filter.Q.setValueAtTime(q, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0003, t0);
      gain.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.008, dur * 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0003, t0 + dur);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start(t0); src.stop(t0 + dur + 0.01);
    };
    const mkThud = (offset, fStart, fEnd, dur, peak, type = 'sine') => {
      const t0 = startTime + offset;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(fStart, t0); osc.frequency.exponentialRampToValueAtTime(Math.max(30, fEnd), t0 + dur);
      gain.gain.setValueAtTime(0.0003, t0); gain.gain.linearRampToValueAtTime(peak, t0 + 0.003); gain.gain.exponentialRampToValueAtTime(0.0003, t0 + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.01);
    };
    mkNoise(0.0, 0.085, 'bandpass', 950, 1450, 1.4, 0.14, 1.4);
    mkThud(0.075, 165, 52, 0.065, 0.34, 'sine');
    mkNoise(0.115, 0.022, 'bandpass', 2200, 1100, 2.5, 0.24, 3.0);
    mkNoise(0.152, 0.018, 'highpass', 1900, 1900, 1.0, 0.28, 3.4);
    mkThud(0.152, 1850, 620, 0.018, 0.20, 'triangle');
  }

  function playButtonClickSound(options = {}) {
    if (!isSoundEnabled()) return;
    try {
      const ctx = getWaitAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const gap = typeof options.gapSec === 'number' ? options.gapSec : 0.072;
      const vol = typeof options.volume === 'number' ? options.volume : 1.0;

      const oscIn = ctx.createOscillator(), gainIn = ctx.createGain();
      oscIn.type = 'triangle'; oscIn.frequency.setValueAtTime(520, now); oscIn.frequency.exponentialRampToValueAtTime(175, now + 0.028);
      gainIn.gain.setValueAtTime(0.0005, now); gainIn.gain.linearRampToValueAtTime(0.24 * vol, now + 0.0025); gainIn.gain.exponentialRampToValueAtTime(0.0004, now + 0.034);
      oscIn.connect(gainIn); gainIn.connect(ctx.destination);
      oscIn.start(now); oscIn.stop(now + 0.038);

      const tOut = now + gap;
      const oscOut = ctx.createOscillator(), gainOut = ctx.createGain();
      oscOut.type = 'square'; oscOut.frequency.setValueAtTime(1450, tOut); oscOut.frequency.exponentialRampToValueAtTime(3650, tOut + 0.018);
      gainOut.gain.setValueAtTime(0.0005, tOut); gainOut.gain.linearRampToValueAtTime(0.22 * vol, tOut + 0.002); gainOut.gain.exponentialRampToValueAtTime(0.0004, tOut + 0.026);
      oscOut.connect(gainOut); gainOut.connect(ctx.destination);
      oscOut.start(tOut); oscOut.stop(tOut + 0.03);
    } catch {}
  }

  function playBiosPostBeep(freq = 880, dur = 0.14) {
    if (!isSoundEnabled()) return;
    try {
      const ctx = getWaitAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'square'; osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
    } catch {}
  }

  function playDriveSeekTick() {
    if (!isSoundEnabled()) return;
    try {
      const ctx = getWaitAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(145, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.045);
    } catch {}
  }

  function playWin95StartupSound(forceOnce = true, stateArg = null) {
    const st = stateArg || bootState;
    if (!isSoundEnabled() || (forceOnce && st?.startupSoundPlayed)) return;
    if (st) st.startupSoundPlayed = true;
    try {
      const ctx = getWaitAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const masterGain = ctx.createGain(), delay = ctx.createDelay(), delayGain = ctx.createGain();
      delay.delayTime.value = 0.3; delayGain.gain.value = 0.4;
      masterGain.connect(ctx.destination); masterGain.connect(delay); delay.connect(delayGain); delayGain.connect(masterGain);
      masterGain.gain.setValueAtTime(0.6, now); masterGain.gain.exponentialRampToValueAtTime(0.001, now + 4.5);

      [130.81, 196.00, 261.63].forEach((freq, idx) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = idx === 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(0.2, now + 1.2); gain.gain.exponentialRampToValueAtTime(0.001, now + 4.0);
        osc.connect(gain); gain.connect(masterGain); osc.start(now); osc.stop(now + 4.5);
      });

      const chimeNotes = [659.25, 783.99, 587.33, 523.25], offsets = [0.4, 0.6, 0.9, 1.2];
      chimeNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain(), t0 = now + offsets[idx];
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now); osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, now); gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.25, t0 + 0.05); gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.5);
        osc.connect(gain); gain.connect(masterGain); osc.start(now); osc.stop(t0 + 1.6);
      });
    } catch {}
  }

  let __currentPreloadRatio = 0;

  function startRewindAudio() {
    stopForwardMusic();
    if (__rewindCtl || !isSoundEnabled() || bootState.preloadDone) return __rewindCtl;

    let ctx = null, src = null, filter = null, gain = null, stopped = false, rafAccel = 0;
    const launch = () => {
      if (stopped || !ctx || src || bootState.preloadDone) return;
      loadTestTxtForwardBuffer(ctx).then((fwdBuf) => {
        if (stopped || !ctx || src || bootState.preloadDone) return;
        const revBuf = buildReversedBufferFromForward(ctx, fwdBuf);
        const t0 = ctx.currentTime + 0.02;
        src = ctx.createBufferSource(); src.buffer = revBuf; src.loop = true;
        src.playbackRate.setValueAtTime(0.5 + Math.pow(__currentPreloadRatio, 1.15), t0);

        filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600 + __currentPreloadRatio * 1800, t0);
        filter.Q.setValueAtTime(1.1, t0);

        gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0002, t0);
        gain.gain.linearRampToValueAtTime(0.18, t0 + 0.05);

        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        src.start(t0);

        const tick = () => {
          if (stopped || !src || !ctx) return;
          const p = Math.max(0, Math.min(1, __currentPreloadRatio));
          try {
            src.playbackRate.setTargetAtTime(Math.max(0.5, Math.min(1.5, 0.5 + Math.pow(p, 1.15))), ctx.currentTime, 0.04);
            if (filter) filter.frequency.setTargetAtTime(1600 + p * 1800, ctx.currentTime, 0.05);
          } catch {}
          rafAccel = requestAnimationFrame(tick);
        };
        rafAccel = requestAnimationFrame(tick);
      }).catch(() => {});
    };

    try {
      ctx = getWaitAudioContext();
      if (ctx) {
        if (ctx.state === 'running') launch();
        else ctx.resume().then(() => { if (!stopped) launch(); }).catch(() => {});
      }
    } catch {}

    __rewindCtl = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        if (rafAccel) cancelAnimationFrame(rafAccel);
        try {
          if (ctx && gain) { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(0.0001, ctx.currentTime); }
          src?.stop(); src?.disconnect(); filter?.disconnect(); gain?.disconnect();
        } catch {}
        __rewindCtl = null;
      }
    };
    return __rewindCtl;
  }

  function startForwardMusicFor3dAnimation() {
    if (window.__BOOT_SKIP_TO_DESKTOP === true || window.__ARCHIVE_LOGGED_IN) return null;
    stopRewindAudio();
    if (__forwardCtl || !isSoundEnabled()) return __forwardCtl;

    let ctx = null, src = null, filter = null, gain = null, stopped = false;
    const launch = () => {
      if (stopped || !ctx || src) return;
      loadTestTxtForwardBuffer(ctx).then((fwdBuf) => {
        if (stopped || !ctx || src) return;
        const t0 = ctx.currentTime + 0.01;
        src = ctx.createBufferSource(); src.buffer = fwdBuf; src.loop = true; src.playbackRate.setValueAtTime(1.0, t0);
        filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.setValueAtTime(3400, t0);
        gain = ctx.createGain(); gain.gain.setValueAtTime(0.0002, t0); gain.gain.linearRampToValueAtTime(0.18, t0 + 0.08);
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        src.start(t0);
      }).catch(() => {});
    };

    try {
      ctx = getWaitAudioContext();
      if (ctx) {
        if (ctx.state === 'running') launch();
        else ctx.resume().then(() => { if (!stopped) launch(); }).catch(() => {});
      }
    } catch {}

    __forwardCtl = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        try {
          if (ctx && gain) {
            const t = ctx.currentTime;
            gain.gain.cancelScheduledValues(t);
            gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value || 0.18), t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          }
          setTimeout(() => { try { src?.stop(); src?.disconnect(); filter?.disconnect(); gain?.disconnect(); } catch {} }, 140);
        } catch {}
        __forwardCtl = null;
      }
    };
    return __forwardCtl;
  }

  // ------------------------------------------------------------
  // 4. 1단계: 카세트 테이프 게이트 & Brutal 프리로더
  // ------------------------------------------------------------
  function formatModuleLabel(filePath) {
    const clean = String(filePath || '').replace(/^\.\//, '');
    const parts = clean.split('/');
    const folder = parts.length > 1 ? parts[0].toUpperCase() : 'ROOT';
    return `[${folder}] ${clean}`;
  }

  function initPreloaderAndTapeGate() {
    if (window.__BOOT_SKIP_TO_DESKTOP === true || window.__ARCHIVE_LOGGED_IN) {
      bootState.preloadDone = true;
      window.__BRUTAL_PRELOAD_DONE = true;
      return;
    }

    injectUnifiedBootStyles();
    ensureUnifiedSkipButton();
    ensureBinaryAudioBytes().catch(() => {});

    const entries = FILE_WEIGHTS.slice();
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    const files = entries.map(([name]) => name);
    const rawWeights = entries.map(([, w]) => w * (0.75 + Math.random() * 0.5));
    const weightSum = rawWeights.reduce((a, b) => a + b, 0) || 1;
    const totalTarget = TARGET_PRELOAD_MS * (0.92 + Math.random() * 0.16);
    const durations = rawWeights.map((v) => Math.max(70, Math.round((v / weightSum) * totalTarget)));

    const buildTicker = () => {
      const line = `MY-ARCHIVE 95 WIN95 PRELOADER ★ TEST.TXT REWIND ★ ${files.map(formatModuleLabel).join(' /// ')} ★ `;
      return `<span class="brutal-ticker-msg">${line}</span><span class="brutal-ticker-msg">${line}</span>`;
    };

    const parent = document.body || document.documentElement;
    if (!parent) return;

    const loaderEl = document.createElement('div');
    loaderEl.id = LOADER_ID;
    loaderEl.className = 'is-tape-gated';
    loaderEl.setAttribute('role', 'status');
    loaderEl.innerHTML = `
      <div class="brutal-ticker-strip" aria-hidden="true"><div class="brutal-ticker-track">${buildTicker()}</div></div>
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
            <div class="brutal-complete-stamp" id="brutal-complete-stamp">★ WIN95 SYSTEM MODULES READY — BOOTING ★</div>
          </div>
          <div class="brutal-file-list" id="brutal-loader-list">
            ${files.map((f, i) => `<div class="brutal-file-item" data-file-idx="${i}" title="${f}">${formatModuleLabel(f)}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="brutal-ticker-strip" aria-hidden="true"><div class="brutal-ticker-track" style="animation-direction:reverse">${buildTicker()}</div></div>
    `;

    const gateEl = document.createElement('div');
    gateEl.id = TAPE_GATE_ID;
    gateEl.setAttribute('role', 'dialog');
    gateEl.setAttribute('aria-label', '카세트 테이프 라벨 시작 버튼');
    gateEl.innerHTML = `
      <button type="button" class="retro-tape-spine-btn" id="retro-tape-spine-btn" aria-label="테이프 라벨 클릭하여 로딩 시작">
        <span class="retro-tape-3d-body">
          <span class="retro-tape-screw" aria-hidden="true"></span>
          <span class="retro-tape-sticker">
            <span class="retro-tape-sticker-stripe" aria-hidden="true"></span>
            <span class="retro-tape-sticker-top"><span>SIDE A // 90 MIN</span><span>CHROME TYPE II</span></span>
            <div class="retro-tape-sticker-title">MY-ARCHIVE 95 — SYSTEM TAPE</div>
            <div class="retro-tape-sticker-sub"><span>REWIND &amp; BOOT</span><span class="retro-tape-click-pill">CLICK TO INSERT</span></div>
          </span>
          <span class="retro-tape-screw" aria-hidden="true"></span>
        </span>
      </button>
    `;

    parent.appendChild(loaderEl);
    parent.appendChild(gateEl);

    const barColor = (pct) => (pct < 35 ? '#ff2a6d' : pct < 70 ? '#05d9e8' : pct < 100 ? '#ffe600' : '#39ff14');
    const reanimate = (el, cls) => {
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    };

    let lastKey = '';
    const updateProgress = (ratio, file, idx, total) => {
      if (bootState.preloadDone || bootState.stage !== 'preload') return;
      const clamped = Math.max(0, Math.min(1, ratio));
      __currentPreloadRatio = clamped;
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
    };

    const completePreloader = () => {
      if (bootState.preloadDone || bootState.stage !== 'preload') return;
      bootState.preloadDone = true;
      window.__BRUTAL_PRELOAD_DONE = true;
      stopRewindAudio();

      document.getElementById('brutal-loader-card')?.classList.add('is-complete');
      const badge = document.getElementById('brutal-loader-badge');
      const pct = document.getElementById('brutal-loader-pct');
      const title = document.getElementById('brutal-loader-title');
      const bubble = document.getElementById('brutal-speech-bubble');
      const listEl = document.getElementById('brutal-loader-list');

      if (badge) { badge.textContent = 'WIN95 READY'; badge.classList.add('is-complete'); }
      if (pct) { pct.textContent = '100%'; pct.classList.add('is-complete'); }
      if (title) title.textContent = 'WIN95 MODULES LOADED — READY!';
      if (bubble) { bubble.textContent = `✓ ${files.length} MODULES LOADED!`; bubble.classList.add('is-complete'); reanimate(bubble, 'is-popping'); }
      document.getElementById('brutal-complete-stamp')?.classList.add('is-visible');
      if (listEl) {
        listEl.querySelectorAll('.brutal-file-item').forEach((item) => { item.classList.remove('is-active'); item.classList.add('is-done'); });
        listEl.scrollTop = listEl.scrollHeight;
      }

      setTimeout(() => {
        if (bootState.stage !== 'preload') return;
        loaderEl.classList.add('tv-power-off');
        setTimeout(() => {
          loaderEl.remove();
          if (bootState.stage === 'preload') {
            startBiosBootSequence({ alreadyClicked: true, autoStart: true });
          }
        }, 480);
      }, HOLD_AFTER_PRELOAD_MS);
    };

    const runModulesSequence = () => {
      const total = Math.max(1, files.length);
      const plannedMs = durations.reduce((a, b) => a + b, 0);
      let idx = 0, doneMs = 0;

      const step = () => {
        if (bootState.preloadDone || bootState.stage !== 'preload') return;
        const file = files[idx] || files[total - 1];
        const stepMs = durations[idx] || 120;
        const t0 = performance.now();

        const tick = () => {
          if (bootState.preloadDone || bootState.stage !== 'preload') return;
          const elapsed = Math.max(0, performance.now() - t0);
          const ratio = Math.min(1, (doneMs + Math.min(stepMs, elapsed)) / plannedMs);
          updateProgress(ratio, file, idx, total);
          if (elapsed < stepMs) return requestAnimationFrame(tick);

          doneMs += stepMs;
          idx += 1;
          if (idx < total) step();
          else {
            updateProgress(1, `${formatModuleLabel(file)} — LOADED!`, total, total);
            completePreloader();
          }
        };
        requestAnimationFrame(tick);
      };
      step();
    };

    let tapeClicked = false;
    gateEl.querySelector('#retro-tape-spine-btn')?.addEventListener('click', (ev) => {
      ev.preventDefault();
      if (tapeClicked || bootState.preloadDone || bootState.stage !== 'preload') return;
      tapeClicked = true;

      const btn = gateEl.querySelector('#retro-tape-spine-btn');
      btn?.classList.add('is-clicked');
      gateEl.classList.add('is-fading');
      loaderEl.classList.remove('is-tape-gated');

      const ctx = getWaitAudioContext();
      if (ctx) {
        if (ctx.state === 'running') playTapeInsertDalkak(ctx, ctx.currentTime);
        else ctx.resume().then(() => playTapeInsertDalkak(ctx, ctx.currentTime)).catch(() => {});
      }

      setTimeout(() => {
        gateEl.remove();
        if (bootState.stage === 'preload' && !bootState.preloadDone) {
          startRewindAudio();
          runModulesSequence();
        }
      }, TAPE_FADE_MS);
    }, { once: true });
  }

  // ------------------------------------------------------------
  // 5. 2단계: 최초 실행 TEXT SETUP & 3D CRT 모니터 연출
  // ------------------------------------------------------------
  function openInitialSetupScreen(forceOpen = false, onCompleteCallback = null) {
    const existingCfg = loadInitialSetup();
    const proceed = () => {
      if (typeof onCompleteCallback === 'function') onCompleteCallback();
    };

    if (window.__BOOT_SKIP_TO_DESKTOP === true || (existingCfg && !forceOpen)) {
      applyInitialSetupToSystem(existingCfg || DEFAULT_SETUP);
      proceed();
      return;
    }

    bootState.stage = 'setup';
    injectUnifiedBootStyles();
    ensureUnifiedSkipButton();
    setPreLoginLock(true);

    const current = existingCfg || { ...DEFAULT_SETUP };
    document.getElementById('bios-text-setup-overlay')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'bios-text-setup-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'MY-ARCHIVE 95 SYSTEM SETUP UTILITY');
    overlay.innerHTML = `
      <div class="bios-setup-box">
        <div class="bios-setup-header">
          <span>MY-ARCHIVE 95 SYSTEM SETUP UTILITY v1.0</span>
          <span>[TEXT MODE]</span>
        </div>
        <div class="bios-setup-body">
          <div class="bios-setup-desc">최초 실행 환경설정입니다. 원하는 표시 및 사운드 옵션을 선택한 뒤 [저장 및 부팅]을 누르십시오. (설정은 브라우저에 저장됩니다)</div>
          <div class="bios-setup-grid">
            <div class="bios-setup-row"><label for="setup-res-select" class="bios-setup-label">1. 화면 해상도</label><select id="setup-res-select" class="bios-setup-select"><option value="90" ${current.resolution === '90' ? 'selected' : ''}>COMPACT (90% / 13px)</option><option value="100" ${current.resolution === '100' ? 'selected' : ''}>STANDARD (100% / 14px - 기본)</option><option value="110" ${current.resolution === '110' ? 'selected' : ''}>LARGE (110% / 15px)</option></select></div>
            <div class="bios-setup-row"><label for="setup-theme-select" class="bios-setup-label">2. 바탕화면 테마</label><select id="setup-theme-select" class="bios-setup-select"><option value="theme-teal" ${current.theme === 'theme-teal' ? 'selected' : ''}>WIN95 TEAL (#008080 - 기본)</option><option value="theme-navy" ${current.theme === 'theme-navy' ? 'selected' : ''}>DEEP NAVY (#102542)</option><option value="theme-olive" ${current.theme === 'theme-olive' ? 'selected' : ''}>MILITARY OLIVE (#3B5323)</option><option value="theme-plum" ${current.theme === 'theme-plum' ? 'selected' : ''}>RETRO PLUM (#4A2545)</option><option value="theme-brick" ${current.theme === 'theme-brick' ? 'selected' : ''}>BRICK WALL PATTERN</option><option value="theme-matrix" ${current.theme === 'theme-matrix' ? 'selected' : ''}>MATRIX TERMINAL GRID</option><option value="theme-grid" ${current.theme === 'theme-grid' ? 'selected' : ''}>DRAFTING PAPER GRID</option></select></div>
            <div class="bios-setup-row"><label for="setup-crt-select" class="bios-setup-label">3. CRT 스캔라인</label><select id="setup-crt-select" class="bios-setup-select"><option value="on" ${current.crt ? 'selected' : ''}>ENABLED (스캔라인 켜기 - 기본)</option><option value="off" ${!current.crt ? 'selected' : ''}>DISABLED (스캔라인 끄기)</option></select></div>
            <div class="bios-setup-row"><label for="setup-sound-select" class="bios-setup-label">4. 시스템 사운드</label><select id="setup-sound-select" class="bios-setup-select"><option value="on" ${current.sound ? 'selected' : ''}>ENABLED (비프음/부팅음 켜기 - 기본)</option><option value="off" ${!current.sound ? 'selected' : ''}>MUTED (무음 모드)</option></select></div>
          </div>
          <div class="bios-setup-footer">
            <span>[ENTER] 저장 및 부팅 · [ESC] BIOS로 이동</span>
            <div class="bios-setup-actions">
              <button type="button" id="btn-setup-default" style="background:#040826;color:#ffffff;border:1px solid #80bfff;padding:5px 10px;">기본값으로 진행</button>
              <button type="button" id="btn-setup-save" style="background:#c0c0c0;color:#000080;border:2px solid #ffffff;padding:5px 14px;">저장 및 부팅</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const readValues = () => ({
      resolution: document.getElementById('setup-res-select')?.value || '100',
      theme: document.getElementById('setup-theme-select')?.value || 'theme-teal',
      crt: (document.getElementById('setup-crt-select')?.value || 'on') === 'on',
      sound: (document.getElementById('setup-sound-select')?.value || 'on') === 'on'
    });

    let finalized = false;
    const finalize = (cfgToSave, isEscSkip = false) => {
      if (finalized) return;
      finalized = true;
      window.removeEventListener('keydown', onKeyDown, true);
      applyInitialSetupToSystem(cfgToSave);
      overlay.remove();
      if (isEscSkip) skipToBios();
      else proceed();
    };

    function onKeyDown(e) {
      if (!document.getElementById('bios-text-setup-overlay')) return;
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'SELECT') {
        e.preventDefault(); e.stopPropagation(); finalize(readValues(), false);
      } else if (e.key === 'Escape' || e.keyCode === 27) {
        e.preventDefault(); e.stopPropagation(); finalize(DEFAULT_SETUP, true);
      }
    }

    window.addEventListener('keydown', onKeyDown, true);
    document.getElementById('btn-setup-save')?.addEventListener('click', () => finalize(readValues(), false));
    document.getElementById('btn-setup-default')?.addEventListener('click', () => finalize(DEFAULT_SETUP, false));
  }

  let __threePromise = null;
  function loadThreeJsLibrary() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (__threePromise) return __threePromise;
    __threePromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
      s.async = true;
      s.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('THREE unavailable')));
      s.onerror = () => reject(new Error('Failed to load THREE'));
      document.head.appendChild(s);
    });
    return __threePromise;
  }

  function buildLowPolyCrt3dGroup(THREE) {
    const root = new THREE.Group();
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0xd0ccc0, roughness: 0.78, metalness: 0.04, flatShading: true });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x67645a, roughness: 0.85, metalness: 0.08, flatShading: true });
    const backShellMat = new THREE.MeshStandardMaterial({ color: 0x9c988a, roughness: 0.82, metalness: 0.06, flatShading: true });

    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };

    addBox(3.24, 0.34, 0.36, 0, 1.13, 1.04, bezelMat);
    addBox(3.24, 0.54, 0.42, 0, -1.03, 1.06, bezelMat);
    addBox(0.36, 1.92, 0.36, -1.44, 0.01, 1.04, bezelMat);
    addBox(0.36, 1.92, 0.36, 1.44, 0.01, 1.04, bezelMat);
    addBox(2.58, 1.96, 0.14, 0, 0.01, 0.96, darkTrimMat);

    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 384;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#d8e4f0'; ctx.font = 'bold 18px Consolas, monospace'; ctx.fillText('AWARD MODULAR BIOS v4.51PG', 22, 38);
    ctx.fillStyle = '#7cd4ff'; ctx.font = '15px Consolas, monospace'; ctx.fillText('MY-ARCHIVE 95 WORKSTATION', 22, 66);
    ctx.fillStyle = '#66ff66'; ctx.fillText('CPU: PENTIUM-CLASS 133MHz [OK]', 22, 106); ctx.fillText('MEMORY TEST: 65536K OK', 22, 130);
    ctx.fillStyle = '#ffff66'; ctx.fillText('BIOS READY...', 22, 174);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.44, 1.82),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, emissive: 0x16222c, emissiveIntensity: 0.55 })
    );
    screenMesh.position.set(0, 0.01, 1.06);
    root.add(screenMesh);

    addBox(3.12, 2.5, 1.22, 0, 0, 0.26, bezelMat);
    const rearCone = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.68, 1.16, 6), backShellMat);
    rearCone.rotation.x = Math.PI / 2; rearCone.position.set(0, 0.04, -0.88);
    root.add(rearCone);

    return root;
  }

  function play3dCrtMonitorAnimation(options = {}) {
    return new Promise((resolve) => {
      if (window.__BOOT_SKIP_TO_DESKTOP === true || bootState.stage === 'bios') {
        document.getElementById('retro-3d-crt-stage')?.remove();
        resolve();
        return;
      }

      bootState.stage = 'crt3d';
      ensureUnifiedSkipButton();
      startForwardMusicFor3dAnimation();

      document.getElementById('retro-3d-crt-stage')?.remove();
      const stage = document.createElement('div');
      stage.id = 'retro-3d-crt-stage';
      stage.style.cssText = 'position:fixed;inset:0;z-index:1000000;background:#000000;opacity:1;transition:opacity 0.24s ease;user-select:none;';
      document.body.appendChild(stage);

      let finished = false, rafId = 0, renderer = null, onResize = null;
      const bootStartTime = performance.now();
      const zoomDurationMs = 950;
      const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

      const finish = () => {
        if (finished) return;
        finished = true;
        if (onResize) window.removeEventListener('resize', onResize);
        stage.style.opacity = '0';
        setTimeout(() => {
          if (rafId) cancelAnimationFrame(rafId);
          try { renderer?.dispose(); renderer?.domElement?.remove(); } catch {}
          stage.remove();
          resolve();
        }, 230);
      };

      loadThreeJsLibrary()
        .then((THREE) => {
          if (finished || bootState.stage !== 'crt3d') return finish();
          const w = window.innerWidth || 1280, h = window.innerHeight || 720;
          const scene = new THREE.Scene();
          scene.background = new THREE.Color(0x000000);

          const camera = new THREE.PerspectiveCamera(42, w / h, 0.05, 100);
          camera.position.set(0, 0, 8.6);

          renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
          renderer.setSize(w, h);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          stage.appendChild(renderer.domElement);

          scene.add(new THREE.AmbientLight(0xffffff, 1.2));
          const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.9); keyLight.position.set(4.5, 5.5, 6.0); scene.add(keyLight);

          const crtModel = buildLowPolyCrt3dGroup(THREE);
          crtModel.scale.setScalar(0.76);
          scene.add(crtModel);

          onResize = () => {
            if (finished || !renderer) return;
            camera.aspect = (window.innerWidth || 1280) / (window.innerHeight || 720);
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth || 1280, window.innerHeight || 720);
          };
          window.addEventListener('resize', onResize);

          const animate = (now) => {
            if (finished || bootState.stage !== 'crt3d') return finish();
            const elapsed = Math.max(0, now - bootStartTime);
            const zEase = easeInOutQuart(Math.min(1, elapsed / zoomDurationMs));
            camera.position.z = 8.6 * (1 - zEase) + 2.2 * zEase;
            camera.lookAt(0, 0, 0.5 * zEase);
            renderer.render(scene, camera);

            if (elapsed >= zoomDurationMs) return finish();
            rafId = requestAnimationFrame(animate);
          };
          rafId = requestAnimationFrame(animate);
        })
        .catch(() => finish());
    });
  }

  // ------------------------------------------------------------
  // 6. 3단계: BIOS POST 연출 & 후속 로그인 전환 제어
  // ------------------------------------------------------------
  function triggerCrtPowerOnFlash(targetEl) {
    if (!targetEl || typeof targetEl.animate !== 'function') return;
    try {
      targetEl.animate([
        { transform: 'scaleY(0.01) scaleX(0.18)', filter: 'brightness(4.2) drop-shadow(0 0 28px #ffffff)', opacity: 0.95 },
        { transform: 'scaleY(0.028) scaleX(1.02)', filter: 'brightness(3.2) drop-shadow(0 0 22px #a8f5ff)', opacity: 1, offset: 0.42 },
        { transform: 'scaleY(1.01) scaleX(1)', filter: 'brightness(1.85)', opacity: 1, offset: 0.72 },
        { transform: 'scaleY(1) scaleX(1)', filter: 'brightness(1)', opacity: 1 }
      ], { duration: 820, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    } catch {}
  }

  function applyRetroBiosViewportStyle(biosEl) {
    if (!(biosEl instanceof HTMLElement)) return;
    Object.assign(biosEl.style, {
      position: 'relative',
      overflow: 'hidden',
      background: '#050608',
      imageRendering: 'pixelated',
      fontFamily: "'DungGeunMo','Galmuri11','Fixedsys','Courier New',monospace"
    });

    let inner = biosEl.querySelector('.retro-bios-vga-inner');
    if (!inner) {
      inner = document.createElement('div');
      inner.className = 'retro-bios-vga-inner';
      Array.from(biosEl.childNodes).forEach((child) => {
        if (child !== inner) inner.appendChild(child);
      });
      biosEl.appendChild(inner);
    }

    const vgaW = 640, vgaH = 480;
    Object.assign(inner.style, {
      width: `${vgaW}px`,
      height: `${vgaH}px`,
      position: 'absolute',
      top: '50%',
      left: '50%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxSizing: 'border-box',
      padding: '18px 22px',
      fontSize: '15px',
      lineHeight: '1.38',
      letterSpacing: '0.02em',
      textShadow: '1px 0 0 rgba(255,255,255,0.14), 0 0 5px rgba(180,220,255,0.22)'
    });

    const updateScale = () => {
      const scale = Math.min((window.innerWidth || vgaW) / vgaW, (window.innerHeight || vgaH) / vgaH);
      inner.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
    };
    updateScale();
    if (!biosEl.__retroResizeBound) {
      biosEl.__retroResizeBound = true;
      window.addEventListener('resize', updateScale);
    }

    if (!biosEl.querySelector('.retro-bios-crt-mask')) {
      const mask = document.createElement('div');
      mask.className = 'retro-bios-crt-mask';
      mask.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0.34) 0px,rgba(0,0,0,0.34) 2px,rgba(255,255,255,0.02) 2px,rgba(255,255,255,0.02) 4px),radial-gradient(circle at center,rgba(0,0,0,0) 58%,rgba(0,0,0,0.68) 100%);';
      biosEl.appendChild(mask);
    }
  }

  function enterBiosStage(forceRestart = false) {
    if (window.__BOOT_SKIP_TO_DESKTOP === true) return;

    bootState.stage = 'bios';
    window.__BOOT_STAGE = 'bios';
    hideUnifiedSkipButton();
    stopRewindAudio();

    if (!document.getElementById('os-boot-overlay') && typeof window.mountArchiveShell === 'function') {
      try { window.mountArchiveShell(); } catch {}
    }

    setPreLoginLock(true);

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) {
      overlay.classList.remove('boot-fade-out');
      overlay.style.display = 'flex';
      overlay.style.visibility = 'visible';
      overlay.style.opacity = '1';
      overlay.style.background = '#000000';
    }

    const biosEl = document.getElementById('boot-stage-bios');
    if (biosEl) {
      biosEl.style.display = 'flex';
      biosEl.style.visibility = 'visible';
      biosEl.style.opacity = '1';
      biosEl.classList.add('active', 'is-active');
      applyRetroBiosViewportStyle(biosEl);
    }

    ['boot-stage-splash', 'boot-stage-login', 'boot-stage-desktop'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'none';
        el.style.visibility = 'hidden';
      }
    });

    if (forceRestart) {
      clearBootTimers(true);
      bootState.biosStatus = 'idle';
      bootState.biosBeepPlayed = false;
    }

    if (bootState.biosStatus === 'running' || bootState.biosStatus === 'completed') {
      stopForwardMusic();
      return;
    }

    runBiosPostSequenceOnly(bootState.seqId, bootState);
  }

  function runBiosPostSequenceOnly(seqId, stateArg, onSetStage) {
    const st = stateArg || bootState;
    if (st.biosStatus === 'running' || st.biosStatus === 'completed') return;
    st.biosStatus = 'running';
    st.stage = 'bios';
    hideUnifiedSkipButton();

    const biosEl = document.getElementById('boot-stage-bios');
    if (biosEl) {
      triggerCrtPowerOnFlash(biosEl);
      const footerLeft = biosEl.querySelector('.bios-footer-bar span');
      if (footerLeft && window.__BOOT_STOP_AT_BIOS === false) {
        footerLeft.innerHTML = 'Press <b>DEL</b> for CMOS Setup · CLICK OR ENTER TO CONTINUE';
      }
    }

    const ramEl = document.getElementById('bios-ram-count');
    const logEl = document.getElementById('bios-log-lines');
    const syncBadge = document.getElementById('bios-sync-badge');

    if (logEl) logEl.innerHTML = '';
    if (ramEl) ramEl.textContent = '640';
    if (syncBadge) {
      syncBadge.textContent = 'HOST SYNC: MEMORY TEST';
      syncBadge.style.color = '#7cd4ff';
    }

    let ramVal = 640;
    st.ramInterval = setInterval(() => {
      if (st.stage !== 'bios') {
        clearInterval(st.ramInterval);
        st.ramInterval = null;
        return;
      }
      ramVal = Math.min(65536, ramVal + 4096);
      if (ramEl) ramEl.textContent = String(ramVal);
      if (ramVal >= 65536) {
        clearInterval(st.ramInterval);
        st.ramInterval = null;
        if (!st.biosBeepPlayed) {
          st.biosBeepPlayed = true;
          playBiosPostBeep(920, 0.12);
        }
      }
    }, 45);

    const postSteps = [
      { delay: 240, text: 'Detecting IDE Primary Master   ... MY-ARCHIVE-HDD [OK]', tick: true },
      { delay: 500, text: 'Detecting IDE Primary Slave    ... JUKEBOX-CDROM 4X [OK]', tick: true },
      { delay: 780, text: 'Initializing Sound Blaster 16  ... Port 220H IRQ 5 DMA 1 [OK]', tick: true },
      { delay: 1060, text: 'Connecting Archive Host        ... Network Drive Mounted [OK]', tick: true },
      { delay: 1340, text: 'Verifying DMI Pool Data ........ Update Success', tick: false },
      {
        delay: 1620,
        text: window.__BOOT_STOP_AT_BIOS === true
          ? 'BIOS POST COMPLETE — HALTED AT BIOS STAGE'
          : 'BIOS POST COMPLETE — LOADING MY-ARCHIVE 95...',
        accent: true,
        isFinal: true
      }
    ];

    postSteps.forEach((step) => {
      st.timers.push(setTimeout(() => {
        if (st.stage !== 'bios') return;
        if (step.tick) playDriveSeekTick();
        if (logEl) {
          const line = document.createElement('div');
          line.textContent = step.text;
          if (step.accent) {
            line.style.color = '#ffff55';
            line.style.fontWeight = '900';
            line.style.marginTop = '8px';
          }
          logEl.appendChild(line);
        }
        if (syncBadge && step.text.includes('Archive Host')) {
          syncBadge.textContent = 'HOST SYNC: CONNECTED';
          syncBadge.style.color = '#55ff55';
        }
        if (step.isFinal) {
          st.biosStatus = 'completed';
          stopForwardMusic();
          if (syncBadge) {
            syncBadge.textContent = window.__BOOT_STOP_AT_BIOS === true ? 'HOST SYNC: BIOS HALTED' : 'HOST SYNC: READY';
            syncBadge.style.color = '#ffff55';
          }

          if (window.__BOOT_STOP_AT_BIOS !== true && typeof window.setBootStage === 'function') {
            st.timers.push(setTimeout(() => {
              if (st.stage !== 'bios') return;
              if (typeof onSetStage === 'function') onSetStage('splash');
              else window.setBootStage('splash');
              st.timers.push(setTimeout(() => {
                if (st.stage === 'splash') window.setBootStage('login');
              }, 1400));
            }, 600));
          }
        }
      }, step.delay));
    });
  }

  function startBiosBootSequence(options = {}) {
    if (window.__BOOT_SKIP_TO_DESKTOP === true || window.__ARCHIVE_LOGGED_IN) return;
    if (bootState.stage === 'bios' || bootState.biosStatus === 'running' || bootState.biosStatus === 'completed') {
      if (!options.forceRestart) {
        enterBiosStage(false);
        return;
      }
    }

    const seqId = ++bootState.seqId;
    const runCrtAndBios = () => {
      if (seqId !== bootState.seqId || bootState.stage === 'bios') return;
      if (options.skip3d) {
        enterBiosStage(Boolean(options.forceRestart));
      } else {
        play3dCrtMonitorAnimation(options).then(() => {
          if (seqId === bootState.seqId && bootState.stage !== 'bios') {
            enterBiosStage(Boolean(options.forceRestart));
          }
        });
      }
    };

    openInitialSetupScreen(false, runCrtAndBios);
  }

  // ------------------------------------------------------------
  // 7. 셸 기본 액션 바인딩 (포트폴리오 가상 창 등)
  // ------------------------------------------------------------
  function bindShellDefaults() {
    if (typeof window.openCommunityBoard !== 'function') {
      window.openCommunityBoard = function () {
        const winEl = document.getElementById('win-community');
        if (winEl) {
          winEl.classList.add('open', 'focused');
          winEl.style.display = 'block';
        }
      };
    }

    const portfolioIcon = document.getElementById('icon-portfolio');
    const portfolioWin = document.getElementById('win-portfolio');
    const portfolioFrame = document.getElementById('portfolio-frame');
    const portfolioUrlBar = document.getElementById('portfolio-url-bar');
    const portfolioReloadBtn = document.getElementById('btn-portfolio-reload');
    const portfolioStatusLeft = document.getElementById('portfolio-status-left');
    const defaultUrl = 'https://nlasdnfkl2.github.io/my-webpage/';

    const loadPortfolio = (forceReload) => {
      if (!portfolioFrame) return;
      const url = (portfolioUrlBar && portfolioUrlBar.value.trim()) || defaultUrl;
      if (!portfolioFrame.getAttribute('src') || forceReload) {
        if (portfolioStatusLeft) portfolioStatusLeft.textContent = '포트폴리오 불러오는 중...';
        portfolioFrame.setAttribute('src', url);
      }
    };

    if (portfolioFrame && !portfolioFrame.__bound) {
      portfolioFrame.__bound = true;
      portfolioFrame.addEventListener('load', () => {
        if (portfolioFrame.getAttribute('src') && portfolioStatusLeft) {
          portfolioStatusLeft.textContent = '연결 완료 — ' + portfolioFrame.getAttribute('src');
        }
      });
    }
    if (portfolioIcon && !portfolioIcon.__bound) {
      portfolioIcon.__bound = true;
      portfolioIcon.addEventListener('click', () => {
        if (portfolioWin) {
          portfolioWin.classList.remove('minimized');
          portfolioWin.classList.add('open', 'focused');
          portfolioWin.style.display = '';
        }
        loadPortfolio(false);
      });
    }
    if (portfolioReloadBtn && !portfolioReloadBtn.__bound) {
      portfolioReloadBtn.__bound = true;
      portfolioReloadBtn.addEventListener('click', () => loadPortfolio(true));
    }
  }

  // 기존 모듈들과의 하위 호환성 전역 노출
  const mountPreClickStartScreen = function (onStart) {
    if (typeof onStart === 'function' && !mountPreClickStartScreen.__started) {
      mountPreClickStartScreen.__started = true;
      try { onStart(); } catch {}
    }
    return () => {};
  };
  mountPreClickStartScreen.__bypassed = true;

  Object.assign(window, {
    loadInitialSetup,
    applyInitialSetupToSystem,
    openInitialSetupScreen,
    triggerCrtPowerOnFlash,
    applyRetroBiosViewportStyle,
    play3dCrtMonitorAnimation,
    playBiosPostBeep,
    playDriveSeekTick,
    playWin95StartupSound,
    runBiosPostSequenceOnly,
    startBiosBootSequence,
    stopBootMusicAfterBios: stopForwardMusic,
    stopPreClickWaitAudio: stopAllBootAudio,
    getWaitAudioContext,
    playButtonClickSound,
    mountPreClickStartScreen,
    triggerAnimSkipToBios: skipToBios,
    hideAllSkipButtons: hideUnifiedSkipButton,
    BootBiosFix: {
      skipToBios,
      playBiosAnimation: () => enterBiosStage(true),
      showBiosOverlay: () => enterBiosStage(false),
      sync: ensureUnifiedSkipButton
    }
  });

  window.addEventListener('resize', syncBootViewportMetrics, { passive: true });
  window.addEventListener('orientationchange', syncBootViewportMetrics, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncBootViewportMetrics, { passive: true });
  }

  function bootstrap() {
    syncBootViewportMetrics();
    injectUnifiedBootStyles();
    if (!document.getElementById('os-boot-overlay') && typeof window.mountArchiveShell === 'function') {
      window.mountArchiveShell();
    }
    setPreLoginLock(true);
    bindShellDefaults();
    initPreloaderAndTapeGate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
