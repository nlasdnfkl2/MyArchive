// ============================================================
// MY-ARCHIVE 95 OS — Boot Lifecycle Controller (Stage Flow)
// Policy: Top-Left Skip + Hide Skip On BIOS + Stop At BIOS (Block Post-BIOS)
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootController = 'v2026.12.08-bios-single-run-sync';

  const SETUP_STORAGE_KEY = 'myarchive95_setup_v1';
  const RESPONSIVE_STYLE_ID = 'myarchive95-responsive-guard-style';
  const UNIFIED_SKIP_ID = 'os-unified-skip-btn';

  window.__ARCHIVE_LOGGED_IN = false;
  window.__ARCHIVE_GATE_DISMISSED = true;
  window.__BOOT_SKIP_TO_DESKTOP = false;
  window.__BOOT_STOP_AT_BIOS = true;

  if (typeof window.mountPreClickStartScreen !== 'function' || window.mountPreClickStartScreen.__bypassed !== true) {
    const bypassedMount = function (onStart) {
      if (bypassedMount.__started) return () => {};
      bypassedMount.__started = true;
      if (typeof onStart === 'function') {
        try { onStart(); } catch {}
      }
      return () => {};
    };
    bypassedMount.__bypassed = true;
    window.mountPreClickStartScreen = bypassedMount;
  }

  let __waitBootStarted = false;
  let __pendingBootStart = false;
  let __pendingBootFallbackTimer = null;
  let __firstScreenMounted = false;
  let __stageMusicStopped = false;
  let __postAnimSetupShown = false;
  let __postAnimSetupResumed = false;
  let __continueToBiosFn = null;
  let __preloadWatcherTimer = null;
  let __noPreloaderFallbackTimer = null;
  let __biosObserverAttached = false;
  let __isCheckingStages = false;

  function applyResponsiveViewportGuard() {
    if (document.getElementById(RESPONSIVE_STYLE_ID)) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;

    const style = document.createElement('style');
    style.id = RESPONSIVE_STYLE_ID;
    style.textContent = `
      html, body {
        max-width: 100%;
        overflow-x: hidden;
        box-sizing: border-box;
      }
      *, *::before, *::after {
        box-sizing: border-box;
      }
      #${UNIFIED_SKIP_ID} {
        position: fixed;
        top: max(12px, env(safe-area-inset-top));
        left: max(12px, env(safe-area-inset-left));
        right: auto;
        bottom: auto;
        z-index: 2147483647;
        background: #ffe600;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 4px 4px 0 #111111;
        padding: 6px 12px;
        min-height: 36px;
        font-family: "DungGeunMo","Galmuri11","Fixedsys",monospace;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        touch-action: manipulation;
      }
      #${UNIFIED_SKIP_ID}:hover {
        background: #ff2a6d;
        color: #ffffff;
      }
      #${UNIFIED_SKIP_ID}:active {
        transform: translate(2px, 2px);
        box-shadow: 2px 2px 0 #111111;
      }
      #os-boot-overlay,
      #boot-stage-splash,
      #boot-stage-login,
      #bios-text-setup-overlay,
      #win95-account-settings-modal {
        max-width: 100vw;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
      }
      #boot-stage-bios {
        width: 100%;
        height: 100%;
        max-width: 100vw;
        overflow: hidden;
      }
      #boot-stage-bios pre,
      #boot-stage-bios .bios-screen,
      #boot-stage-bios .bios-panel,
      #bios-text-setup-overlay > div,
      .win95-login-dialog,
      .win95-splash-card {
        max-width: 100%;
        min-width: 0;
      }
      .win95-logon-grid {
        min-width: 0;
      }
      .win95-logon-input,
      .win95-login-dialog select,
      .win95-login-dialog input {
        max-width: 100%;
        min-width: 0;
      }
      #desktop-area,
      .os-window,
      .os-window-body,
      .os-menubar,
      .os-taskbar {
        max-width: 100vw;
      }
      .os-window {
        min-width: 0;
      }
      .os-window-body {
        overflow: auto;
        -webkit-overflow-scrolling: touch;
      }
      .os-window-body table,
      .os-window-body ul,
      .os-window-body ol {
        max-width: 100%;
      }
      @media (max-width: 768px) {
        #os-boot-overlay {
          align-items: flex-start !important;
          padding: 0 !important;
        }
        #boot-stage-bios {
          padding: 0 !important;
          width: 100% !important;
          height: 100% !important;
          min-height: 100% !important;
          overflow: hidden !important;
        }
        #boot-stage-login,
        #boot-stage-splash {
          padding: max(10px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
          height: auto !important;
          min-height: 100% !important;
          align-items: flex-start !important;
        }
        .win95-login-dialog,
        .win95-splash-card {
          width: 100% !important;
          max-width: 100% !important;
          margin: 4px auto !important;
        }
        .win95-logon-grid {
          grid-template-columns: 1fr !important;
          gap: 6px !important;
        }
        .win95-avatar-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        }
        .os-window:not(.minimized).open {
          left: 4px !important;
          right: 4px !important;
          width: calc(100vw - 8px) !important;
          max-width: calc(100vw - 8px) !important;
          max-height: calc(100dvh - 88px) !important;
        }
        .os-taskbar {
          flex-wrap: wrap;
          height: auto !important;
          min-height: 36px;
          gap: 4px;
          padding: 4px;
        }
      }
      @media (max-width: 480px) {
        .win95-avatar-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
        .win95-logon-actions {
          flex-direction: column;
          align-items: stretch !important;
        }
        .win95-logon-actions button {
          width: 100%;
        }
      }
      @media (max-height: 620px) and (orientation: landscape) {
        #os-boot-overlay {
          align-items: flex-start !important;
        }
        .win95-login-dialog {
          margin-top: 8px !important;
          margin-bottom: 16px !important;
        }
      }
    `;
    parent.appendChild(style);
  }

  function syncViewportLayoutMetrics() {
    applyResponsiveViewportGuard();
    const vv = window.visualViewport;
    const vh = vv && typeof vv.height === 'number' && vv.height > 0
      ? Math.round(vv.height)
      : window.innerHeight;
    if (vh > 0) {
      document.documentElement.style.setProperty('--app-vh', `${vh}px`);
    }
  }

  function hasSavedSetupData() {
    try {
      const raw = localStorage.getItem(SETUP_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0);
    } catch {
      return false;
    }
  }

  function startForwardMusicSafely() {
    if (window.__BOOT_SKIP_TO_DESKTOP === true || isBiosStageActive()) return;
    __stageMusicStopped = false;
    try {
      if (typeof window.__startForwardMusicFor3dAnimation === 'function') {
        window.__startForwardMusicFor3dAnimation();
      }
    } catch {}
  }

  function stopBootMusicAfterBiosEnd() {
    if (__stageMusicStopped) return;
    __stageMusicStopped = true;
    try {
      if (typeof window.__stopBootForwardMusic === 'function') {
        window.__stopBootForwardMusic();
      } else if (typeof window.__stopWaitMusicForBios === 'function') {
        window.__stopWaitMusicForBios();
      }
    } catch {}
    try {
      if (typeof window.stopPreClickWaitAudio === 'function') {
        window.stopPreClickWaitAudio();
      }
    } catch {}
  }

  function clearAllBootTimers(bumpSeq = true) {
    clearPreloadWatchTimers();
    if (__pendingBootFallbackTimer) {
      clearTimeout(__pendingBootFallbackTimer);
      __pendingBootFallbackTimer = null;
    }
    const state = window.__ARCHIVE_BOOT_STATE;
    if (state) {
      if (bumpSeq) {
        state.bootSeqId = (state.bootSeqId || 0) + 1;
      }
      if (state.ramInterval) {
        clearInterval(state.ramInterval);
        state.ramInterval = null;
      }
      if (Array.isArray(state.timers)) {
        state.timers.forEach(clearTimeout);
        state.timers = [];
      }
    }
  }

  function hideSkipButtonForBios() {
    const btn = document.getElementById(UNIFIED_SKIP_ID);
    if (btn && btn.style.display !== 'none') {
      btn.style.setProperty('display', 'none', 'important');
    }
    document.querySelectorAll('.boot-stage-skip-btn').forEach((el) => {
      try {
        if (el.style.display !== 'none') {
          el.style.setProperty('display', 'none', 'important');
        }
      } catch {}
    });
  }

  // BIOS 화면까지만 노출하고 이후 단계(splash/login/desktop)로 진행되지 않도록 고정
  function holdAtBiosScreenOnly(options = {}) {
    const startPostAnim = Boolean(options && options.startPostAnim);
    window.__BOOT_STOP_AT_BIOS = true;
    window.__BOOT_STAGE = 'bios';
    __pendingBootStart = false;

    const state = window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = { bootSeqId: 0, timers: [] });
    const biosAlreadyRunningOrDone = state.__biosPostStatus === 'running' || state.__biosPostStatus === 'completed';

    if (!biosAlreadyRunningOrDone) {
      clearAllBootTimers(!startPostAnim);
    }
    stopBootMusicAfterBiosEnd();
    hideSkipButtonForBios();

    if (!document.getElementById('os-boot-overlay') && typeof window.mountArchiveShell === 'function') {
      try { window.mountArchiveShell(); } catch {}
    }

    setPreLoginLock(true);

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      overlay.style.visibility = 'visible';
      overlay.style.opacity = '1';
    }

    const biosEl = document.getElementById('boot-stage-bios');
    if (biosEl) {
      biosEl.style.display = 'flex';
      biosEl.style.visibility = 'visible';
      biosEl.style.opacity = '1';
      biosEl.classList.add('active', 'is-active');
    }

    ['boot-stage-splash', 'boot-stage-login', 'boot-stage-desktop'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = 'none';
        el.style.visibility = 'hidden';
        el.classList.remove('active', 'is-active');
      }
    });

    if (startPostAnim && !biosAlreadyRunningOrDone) {
      if (typeof window.BootBiosFix?.showBiosOverlay === 'function') {
        state.__biosPostStatus = 'running';
        window.BootBiosFix.showBiosOverlay();
      } else if (typeof window.runBiosPostSequenceOnly === 'function') {
        state.__biosPostStatus = 'running';
        state.bootSeqId = (state.bootSeqId || 0) + 1;
        window.runBiosPostSequenceOnly(state.bootSeqId, state);
      }
    }
  }

  function skipToBiosAndStop() {
    window.__BRUTAL_PRELOAD_DONE = true;
    window.__BOOT_STOP_AT_BIOS = true;
    __waitBootStarted = true;
    __pendingBootStart = false;
    __firstScreenMounted = true;
    __postAnimSetupResumed = true;
    dismissPreClickStartScreen();

    ['brutal-tape-spine-gate', 'brutal-js-preloader', 'retro-3d-crt-stage', 'bios-text-setup-overlay', '.boot-stage-skip-btn'].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        try { el.remove(); } catch {}
      });
    });

    holdAtBiosScreenOnly({ startPostAnim: true });
  }

  window.__skipBootFrontEndToLogin = skipToBiosAndStop;
  window.__enterBiosOnlyMode = () => holdAtBiosScreenOnly({ startPostAnim: true });

  function isBiosStageActive() {
    const biosEl = document.getElementById('boot-stage-bios');
    if (!biosEl) return false;
    const st = window.getComputedStyle ? window.getComputedStyle(biosEl) : null;
    if (biosEl.style.display === 'none' || biosEl.hidden) return false;
    if (st && (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0)) return false;
    const rect = biosEl.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function ensureUnifiedTopSkipButton() {
    if (window.__ARCHIVE_LOGGED_IN || isBiosStageActive()) {
      hideSkipButtonForBios();
      return;
    }
    let btn = document.getElementById(UNIFIED_SKIP_ID);
    if (!btn) {
      const parent = document.body || document.documentElement;
      if (!parent) return;

      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = UNIFIED_SKIP_ID;
      btn.textContent = 'SKIP TO BIOS >> [ESC]';
      btn.title = '부팅 애니메이션 스킵 후 BIOS 화면으로 이동 (ESC)';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        skipToBiosAndStop();
      });
      parent.appendChild(btn);
    }
    if (btn.style.display === 'none') {
      btn.style.setProperty('display', 'inline-flex', 'important');
    }
  }

  function isElementVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (el.style.display === 'none' || el.hidden) return false;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    return true;
  }

  function observeBiosEndAppearance() {
    const checkStages = () => {
      if (__isCheckingStages) return;
      __isCheckingStages = true;
      try {
        hookBootLifecycle();
        ensureUnifiedTopSkipButton();

        if (isBiosStageActive()) {
          stopBootMusicAfterBiosEnd();
        }

        if (window.__BOOT_STOP_AT_BIOS === true) {
          const splashStage = document.getElementById('boot-stage-splash');
          const loginStage = document.getElementById('boot-stage-login');
          if (splashStage && isElementVisible(splashStage)) {
            splashStage.style.display = 'none';
            splashStage.style.visibility = 'hidden';
          }
          if (loginStage && isElementVisible(loginStage) && !window.__ARCHIVE_LOGGED_IN) {
            loginStage.style.display = 'none';
            loginStage.style.visibility = 'hidden';
          }
        }
      } finally {
        __isCheckingStages = false;
      }
    };

    checkStages();

    if (__biosObserverAttached || typeof MutationObserver !== 'function') return;
    const targetRoot = document.body || document.documentElement;
    if (!targetRoot) return;
    __biosObserverAttached = true;

    const observer = new MutationObserver(() => {
      checkStages();
    });

    observer.observe(targetRoot, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['style', 'class', 'hidden']
    });
  }

  function setPreLoginLock(locked) {
    if (!document.body) return;
    if (locked) {
      document.body.classList.add('boot-locked');
      document.body.classList.add('pre-login-lock');
    } else {
      document.body.classList.remove('boot-locked');
      document.body.classList.remove('pre-login-lock');
    }
  }

  function dismissPreClickStartScreen() {
    window.__ARCHIVE_GATE_DISMISSED = true;
    const hitLayer = document.getElementById('pre-click-start-hit-layer');
    if (hitLayer) {
      hitLayer.style.pointerEvents = 'none';
      hitLayer.remove();
    }
    const waitScreen = document.getElementById('pre-click-start-screen');
    if (waitScreen) {
      waitScreen.remove();
    }
  }

  function proceedToBiosAfterSetup() {
    if (__postAnimSetupResumed) return;
    __postAnimSetupResumed = true;

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
    }

    const fn = __continueToBiosFn;
    __continueToBiosFn = null;
    if (typeof fn === 'function') {
      return fn();
    }
    holdAtBiosScreenOnly({ startPostAnim: true });
  }

  window.__onInitialSetupComplete = proceedToBiosAfterSetup;

  function watchSetupModalClose() {
    const findSetupEl = () => document.getElementById('bios-text-setup-overlay');

    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(() => {
        const curEl = findSetupEl();
        if (__postAnimSetupResumed) {
          observer.disconnect();
          return;
        }
        if (!curEl || !isElementVisible(curEl)) {
          observer.disconnect();
          proceedToBiosAfterSetup();
        }
      });

      observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  function runBeforeBiosAfterAnimation(continueToBiosFn) {
    __continueToBiosFn = continueToBiosFn;

    if (__postAnimSetupShown || __postAnimSetupResumed || hasSavedSetupData() || typeof window.openInitialSetupScreen !== 'function') {
      return proceedToBiosAfterSetup();
    }

    __postAnimSetupShown = true;

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
    }

    try {
      window.openInitialSetupScreen(true, proceedToBiosAfterSetup);
    } catch {
      try {
        window.openInitialSetupScreen();
      } catch {
        return proceedToBiosAfterSetup();
      }
    }
    watchSetupModalClose();
  }

  window.__runBeforeBiosAfterAnimation = runBeforeBiosAfterAnimation;

  function enterBootAfterStartClick() {
    if (__waitBootStarted || window.__ARCHIVE_LOGGED_IN) return;
    hookBootLifecycle();
    dismissPreClickStartScreen();

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) overlay.style.display = 'flex';

    const bootOpts = { alreadyClicked: true, autoStart: true };
    if (typeof window.startBiosBootSequence === 'function') {
      __waitBootStarted = true;
      __pendingBootStart = false;
      if (__pendingBootFallbackTimer) {
        clearTimeout(__pendingBootFallbackTimer);
        __pendingBootFallbackTimer = null;
      }
      startForwardMusicSafely();
      return window.startBiosBootSequence(bootOpts);
    }
    if (typeof window.__origStartBiosBootSequence === 'function') {
      __waitBootStarted = true;
      __pendingBootStart = false;
      if (__pendingBootFallbackTimer) {
        clearTimeout(__pendingBootFallbackTimer);
        __pendingBootFallbackTimer = null;
      }
      startForwardMusicSafely();
      return window.__origStartBiosBootSequence(bootOpts);
    }

    // boot-animation.js가 아직 로드되기 전이면 조기 BIOS 진입으로 충돌하지 않고 대기
    __pendingBootStart = true;
    if (!__pendingBootFallbackTimer) {
      __pendingBootFallbackTimer = setTimeout(() => {
        __pendingBootFallbackTimer = null;
        if (__waitBootStarted || window.__ARCHIVE_LOGGED_IN || !__pendingBootStart) return;
        __waitBootStarted = true;
        __pendingBootStart = false;
        holdAtBiosScreenOnly({ startPostAnim: true });
      }, 1500);
    }
  }

  window.__enterBootAfterStartClick = enterBootAfterStartClick;

  function clearPreloadWatchTimers() {
    if (__preloadWatcherTimer) {
      clearInterval(__preloadWatcherTimer);
      __preloadWatcherTimer = null;
    }
    if (__noPreloaderFallbackTimer) {
      clearTimeout(__noPreloaderFallbackTimer);
      __noPreloaderFallbackTimer = null;
    }
  }

  function startBootAfterPreloadConfirmed() {
    if (window.__BRUTAL_PRELOAD_DONE !== true) return;
    clearPreloadWatchTimers();
    if (__firstScreenMounted || window.__ARCHIVE_LOGGED_IN || __waitBootStarted) return;
    __firstScreenMounted = true;
    enterBootAfterStartClick();
  }

  window.__startBootAfterPreloadConfirmed = startBootAfterPreloadConfirmed;
  window.__onBrutalPreloadReady = function () {
    window.__BRUTAL_PRELOAD_DONE = true;
    startBootAfterPreloadConfirmed();
  };

  function getActivePreloaderElement() {
    return (
      document.getElementById('brutal-js-preloader') ||
      document.querySelector('[data-preloader], .preloader, #preloader')
    );
  }

  function startPreloaderCompletionWatcher() {
    if (__preloadWatcherTimer) return;

    __preloadWatcherTimer = setInterval(() => {
      hookBootLifecycle();
      if (window.__ARCHIVE_LOGGED_IN || __waitBootStarted || __firstScreenMounted) {
        clearPreloadWatchTimers();
        return;
      }
      if (window.__BRUTAL_PRELOAD_DONE === true) {
        startBootAfterPreloadConfirmed();
      }
    }, 120);

    __noPreloaderFallbackTimer = setTimeout(() => {
      if (window.__BRUTAL_PRELOAD_DONE !== true && !getActivePreloaderElement()) {
        window.__BRUTAL_PRELOAD_DONE = true;
        startBootAfterPreloadConfirmed();
      }
    }, 2500);
  }

  function createControllerBiosWrapper(rawFn) {
    const wrapped = function (opts) {
      if (window.__BRUTAL_PRELOAD_DONE !== true && getActivePreloaderElement()) {
        return;
      }
      const state = window.__ARCHIVE_BOOT_STATE;
      if (isBiosStageActive() || (state && (state.__biosPostStatus === 'running' || state.__biosPostStatus === 'completed'))) {
        holdAtBiosScreenOnly({ startPostAnim: false });
        return;
      }
      if (!window.__ARCHIVE_LOGGED_IN) {
        setPreLoginLock(true);
      }
      startForwardMusicSafely();
      const overlay = document.getElementById('os-boot-overlay');
      if (overlay) overlay.style.display = 'flex';
      const mergedOpts = Object.assign({ alreadyClicked: true, autoStart: true }, opts || {});
      return rawFn.call(this, mergedOpts);
    };
    wrapped.__bootControllerWrapped = true;
    return wrapped;
  }

  function hookBootLifecycle() {
    if (typeof window.startBiosBootSequence === 'function' && !window.startBiosBootSequence.__bootControllerWrapped) {
      window.__origStartBiosBootSequence = window.startBiosBootSequence;
      window.startBiosBootSequence = createControllerBiosWrapper(window.__origStartBiosBootSequence);
      window.__runActualBiosSequence = function (opts) {
        startForwardMusicSafely();
        const overlay = document.getElementById('os-boot-overlay');
        if (overlay) overlay.style.display = 'flex';
        const mergedOpts = Object.assign({ alreadyClicked: true, autoStart: true }, opts || {});
        return window.__origStartBiosBootSequence.call(window, mergedOpts);
      };

      if (__pendingBootStart && !__waitBootStarted && !window.__ARCHIVE_LOGGED_IN) {
        enterBootAfterStartClick();
      }
    }

    if (typeof window.runBiosPostSequenceOnly === 'function' && !window.runBiosPostSequenceOnly.__bootControllerWrapped) {
      const origRunBiosPost = window.runBiosPostSequenceOnly;
      const wrappedRunBiosPost = function (seqId, stateArg) {
        const state = stateArg || window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = { bootSeqId: 0, timers: [] });
        if (state.__biosPostStatus === 'running' || state.__biosPostStatus === 'completed') {
          return;
        }
        state.__biosPostStatus = 'running';
        return origRunBiosPost.apply(this, arguments);
      };
      wrappedRunBiosPost.__bootControllerWrapped = true;
      window.runBiosPostSequenceOnly = wrappedRunBiosPost;
    }

    if (typeof window.skipBiosPostToSplash === 'function' && !window.skipBiosPostToSplash.__biosAudioHooked) {
      const origSkip = window.skipBiosPostToSplash;
      const wrappedSkip = function () {
        if (window.__BOOT_STOP_AT_BIOS === true) {
          const state = window.__ARCHIVE_BOOT_STATE;
          if (state) state.__biosPostStatus = 'completed';
          holdAtBiosScreenOnly({ startPostAnim: false });
          return;
        }
        stopBootMusicAfterBiosEnd();
        return origSkip.apply(this, arguments);
      };
      wrappedSkip.__biosAudioHooked = true;
      window.skipBiosPostToSplash = wrappedSkip;
    }

    if (typeof window.finishDesktopLogin === 'function' && !window.finishDesktopLogin.__archiveHooked) {
      const origFinish = window.finishDesktopLogin;
      const wrappedFinish = function () {
        window.__ARCHIVE_LOGGED_IN = true;
        stopBootMusicAfterBiosEnd();
        dismissPreClickStartScreen();
        document.getElementById(UNIFIED_SKIP_ID)?.remove();
        document.querySelectorAll('.boot-stage-skip-btn').forEach(el => {
          try { el.remove(); } catch {}
        });
        const res = origFinish.apply(this, arguments);
        setPreLoginLock(false);
        return res;
      };
      wrappedFinish.__archiveHooked = true;
      window.finishDesktopLogin = wrappedFinish;
    }
  }

  function bindGlobalEscapeSkip() {
    if (window.__globalEscapeSkipBound) return;
    window.__globalEscapeSkipBound = true;

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' && e.keyCode !== 27) return;
      if (window.__ARCHIVE_LOGGED_IN) return;
      if (document.getElementById('bios-text-setup-overlay')) return;
      e.preventDefault();
      e.stopPropagation();
      skipToBiosAndStop();
    }, true);
  }

  function bindBiosAdvanceFallback() {
    window.__biosAdvanceBound = true;
  }

  if (typeof window.openCommunityBoard !== 'function') {
    window.openCommunityBoard = function () {
      const winEl = document.getElementById('win-community');
      if (winEl) {
        winEl.classList.add('open', 'focused');
        winEl.style.display = 'block';
      }
    };
  }

  if (typeof window.openAccountSettingsModal !== 'function') {
    window.openAccountSettingsModal = function () {
      if (window.__BOOT_STOP_AT_BIOS === true && !window.__ARCHIVE_LOGGED_IN) {
        holdAtBiosScreenOnly({ startPostAnim: false });
        return;
      }
      const loginStage = document.getElementById('boot-stage-login');
      const overlay = document.getElementById('os-boot-overlay');
      if (overlay && loginStage) {
        setPreLoginLock(true);
        overlay.style.display = 'flex';
        loginStage.style.display = 'flex';
      }
    };
  }

  function bindShellActions() {
    document.querySelectorAll('#icon-community, #mnu-open-community, #sm-community').forEach((el) => {
      if (el && !el.__communityBound) {
        el.__communityBound = true;
        el.addEventListener('click', () => {
          if (typeof window.openCommunityBoard === 'function') window.openCommunityBoard();
        });
      }
    });

    const userBadge = document.getElementById('active-user-badge');
    if (userBadge && !userBadge.__accountBound) {
      userBadge.__accountBound = true;
      userBadge.addEventListener('click', () => {
        if (typeof window.openAccountSettingsModal === 'function') window.openAccountSettingsModal();
      });
    }

    const portfolioIcon = document.getElementById('icon-portfolio');
    const portfolioWin = document.getElementById('win-portfolio');
    const portfolioFrame = document.getElementById('portfolio-frame');
    const portfolioUrlBar = document.getElementById('portfolio-url-bar');
    const portfolioReloadBtn = document.getElementById('btn-portfolio-reload');
    const portfolioStatusLeft = document.getElementById('portfolio-status-left');
    const portfolioUrl = 'https://nlasdnfkl2.github.io/my-webpage/';

    function ensurePortfolioLoaded(forceReload) {
      if (!portfolioFrame) return;
      const targetUrl = (portfolioUrlBar && portfolioUrlBar.value.trim()) || portfolioUrl;
      if (!portfolioFrame.getAttribute('src') || forceReload) {
        if (portfolioStatusLeft) portfolioStatusLeft.textContent = '포트폴리오 불러오는 중...';
        portfolioFrame.setAttribute('src', targetUrl);
      }
    }

    if (portfolioFrame && !portfolioFrame.__loadBound) {
      portfolioFrame.__loadBound = true;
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
        ensurePortfolioLoaded(false);
      });
    }

    if (portfolioReloadBtn && !portfolioReloadBtn.__bound) {
      portfolioReloadBtn.__bound = true;
      portfolioReloadBtn.addEventListener('click', () => {
        ensurePortfolioLoaded(true);
      });
    }
  }

  ['brutal:preload-done', 'brutal:preload-complete', 'preloader:complete', 'preloader:done'].forEach((evtName) => {
    window.addEventListener(evtName, () => {
      window.__BRUTAL_PRELOAD_DONE = true;
      startBootAfterPreloadConfirmed();
    }, { once: true });
  });

  window.addEventListener('resize', syncViewportLayoutMetrics, { passive: true });
  window.addEventListener('orientationchange', syncViewportLayoutMetrics, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewportLayoutMetrics, { passive: true });
  }

  function initBootController() {
    syncViewportLayoutMetrics();
    ensureUnifiedTopSkipButton();
    if (!document.getElementById('os-boot-overlay') && typeof window.mountArchiveShell === 'function') {
      window.mountArchiveShell();
    }
    setPreLoginLock(true);
    hookBootLifecycle();
    bindShellActions();
    bindGlobalEscapeSkip();
    bindBiosAdvanceFallback();
    observeBiosEndAppearance();

    if (window.__BRUTAL_PRELOAD_DONE === true) {
      startBootAfterPreloadConfirmed();
      return;
    }

    startPreloaderCompletionWatcher();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBootController, { once: true });
  } else {
    initBootController();
  }

  window.addEventListener('load', () => {
    syncViewportLayoutMetrics();
    ensureUnifiedTopSkipButton();
    hookBootLifecycle();
    bindShellActions();
    bindGlobalEscapeSkip();
    observeBiosEndAppearance();
  }, { once: true });
})();
