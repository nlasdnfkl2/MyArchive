// ============================================================
// MY-ARCHIVE 95 OS — Boot Lifecycle Controller (Stage Flow)
// Flow: Preloader -> Forward Music & 3D CRT Animation -> BIOS -> Splash -> Logon
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootController = 'v2026.12.07-skip-esc-front-flow-v4';

  const SETUP_STORAGE_KEY = 'myarchive95_setup_v1';
  const RESPONSIVE_STYLE_ID = 'myarchive95-responsive-guard-style';

  window.__ARCHIVE_LOGGED_IN = false;
  window.__ARCHIVE_GATE_DISMISSED = true;
  window.__BOOT_SKIP_TO_DESKTOP = false;

  if (typeof window.mountPreClickStartScreen !== 'function' || window.mountPreClickStartScreen.__bypassed !== true) {
    const bypassedMount = function (onStart) {
      if (typeof onStart === 'function') {
        try { onStart(); } catch {}
      }
    };
    bypassedMount.__bypassed = true;
    window.mountPreClickStartScreen = bypassedMount;
  }

  let __waitBootStarted = false;
  let __firstScreenMounted = false;
  let __stageMusicStopped = false;
  let __postAnimSetupShown = false;
  let __postAnimSetupResumed = false;
  let __continueToBiosFn = null;
  let __preloadWatcherTimer = null;
  let __noPreloaderFallbackTimer = null;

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
      #os-boot-overlay,
      #boot-stage-bios,
      #boot-stage-splash,
      #boot-stage-login,
      #bios-text-setup-overlay,
      #win95-account-settings-modal {
        max-width: 100vw;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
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
      .boot-stage-skip-btn {
        position: fixed;
        top: max(12px, env(safe-area-inset-top));
        right: max(12px, env(safe-area-inset-right));
        z-index: 2147483646;
        background: #ffe600;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 3px 3px 0 #111111;
        padding: 6px 12px;
        min-height: 36px;
        font-family: "DungGeunMo","Galmuri11","Fixedsys",monospace;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        touch-action: manipulation;
      }
      .boot-stage-skip-btn:hover {
        background: #ff2a6d;
        color: #ffffff;
      }
      @media (max-width: 768px) {
        #os-boot-overlay {
          align-items: flex-start !important;
          padding: max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
        }
        #boot-stage-login,
        #boot-stage-bios,
        #boot-stage-splash {
          padding: 8px;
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
        #boot-stage-bios {
          font-size: 11px !important;
          line-height: 1.35 !important;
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
    if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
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

  function clearAllBootTimers() {
    clearPreloadWatchTimers();
    const state = window.__ARCHIVE_BOOT_STATE;
    if (state) {
      state.bootSeqId = (state.bootSeqId || 0) + 1;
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

  function skipBootFrontEndToLogin() {
    window.__BOOT_SKIP_TO_DESKTOP = true;
    window.__BRUTAL_PRELOAD_DONE = true;
    __waitBootStarted = true;
    __firstScreenMounted = true;
    clearAllBootTimers();
    stopBootMusicAfterBiosEnd();
    dismissPreClickStartScreen();

    ['brutal-tape-spine-gate', 'brutal-js-preloader', 'retro-3d-crt-stage', 'bios-text-setup-overlay', '.boot-stage-skip-btn'].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        try { el.remove(); } catch {}
      });
    });

    if (!document.getElementById('os-boot-overlay') && typeof window.mountArchiveShell === 'function') {
      try { window.mountArchiveShell(); } catch {}
    }

    const overlay = document.getElementById('os-boot-overlay');
    const biosEl = document.getElementById('boot-stage-bios');
    const splashEl = document.getElementById('boot-stage-splash');
    const loginEl = document.getElementById('boot-stage-login');

    if (biosEl) biosEl.style.display = 'none';
    if (splashEl) splashEl.style.display = 'none';

    if (loginEl && overlay) {
      setPreLoginLock(true);
      overlay.style.display = 'flex';
      loginEl.style.display = 'flex';
    } else if (typeof window.finishDesktopLogin === 'function') {
      window.__ARCHIVE_LOGGED_IN = true;
      setPreLoginLock(false);
      window.finishDesktopLogin();
    } else if (overlay) {
      overlay.style.display = 'none';
      setPreLoginLock(false);
    }
  }

  window.__skipBootFrontEndToLogin = skipBootFrontEndToLogin;

  function ensureStageSkipButton() {
    const overlay = document.getElementById('os-boot-overlay');
    if (!overlay || window.__ARCHIVE_LOGGED_IN) {
      document.querySelectorAll('.boot-stage-skip-btn').forEach(el => el.remove());
      return;
    }
    if (!overlay.querySelector('.boot-stage-skip-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'boot-stage-skip-btn';
      btn.textContent = 'SKIP >> [ESC]';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        skipBootFrontEndToLogin();
      });
      overlay.appendChild(btn);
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
    let wasBiosVisible = false;

    const checkStages = () => {
      syncViewportLayoutMetrics();
      ensureStageSkipButton();
      const biosStage = document.getElementById('boot-stage-bios');
      const splashStage = document.getElementById('boot-stage-splash');
      const loginStage = document.getElementById('boot-stage-login');

      const biosVisible = Boolean(biosStage && isElementVisible(biosStage));
      const splashVisible = Boolean(splashStage && isElementVisible(splashStage));
      const loginVisible = Boolean(loginStage && isElementVisible(loginStage));

      if ((wasBiosVisible && !biosVisible) || splashVisible || loginVisible) {
        stopBootMusicAfterBiosEnd();
      }
      wasBiosVisible = biosVisible;
    };

    checkStages();

    const targetRoot = document.getElementById('os-boot-overlay') || document.body || document.documentElement;
    if (!targetRoot || typeof MutationObserver !== 'function') return;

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
    if (window.__BOOT_SKIP_TO_DESKTOP === true || __postAnimSetupResumed) return;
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
  }

  window.__onInitialSetupComplete = proceedToBiosAfterSetup;

  function watchSetupModalClose() {
    const findSetupEl = () => document.getElementById('bios-text-setup-overlay');

    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(() => {
        const curEl = findSetupEl();
        if (__postAnimSetupResumed || window.__BOOT_SKIP_TO_DESKTOP === true) {
          observer.disconnect();
          return;
        }
        if (!curEl || !isElementVisible(curEl)) {
          observer.disconnect();
          proceedToBiosAfterSetup();
        }
      });

      observer.observe(document.body || document.documentElement, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ['style', 'class', 'hidden']
      });
    }
  }

  function runBeforeBiosAfterAnimation(continueToBiosFn) {
    if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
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
    if (window.__BOOT_SKIP_TO_DESKTOP === true || __waitBootStarted || window.__ARCHIVE_LOGGED_IN) return;
    __waitBootStarted = true;
    dismissPreClickStartScreen();

    startForwardMusicSafely();

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) overlay.style.display = 'flex';

    const bootOpts = { alreadyClicked: true, autoStart: true };
    if (typeof window.startBiosBootSequence === 'function') {
      return window.startBiosBootSequence(bootOpts);
    }
    if (typeof window.__origStartBiosBootSequence === 'function') {
      return window.__origStartBiosBootSequence(bootOpts);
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
    if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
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
      if (window.__BOOT_SKIP_TO_DESKTOP === true || window.__ARCHIVE_LOGGED_IN || __waitBootStarted || __firstScreenMounted) {
        clearPreloadWatchTimers();
        return;
      }
      if (window.__BRUTAL_PRELOAD_DONE === true) {
        startBootAfterPreloadConfirmed();
      }
    }, 120);

    __noPreloaderFallbackTimer = setTimeout(() => {
      if (window.__BOOT_SKIP_TO_DESKTOP !== true && window.__BRUTAL_PRELOAD_DONE !== true && !getActivePreloaderElement()) {
        window.__BRUTAL_PRELOAD_DONE = true;
        startBootAfterPreloadConfirmed();
      }
    }, 2500);
  }

  function createControllerBiosWrapper(rawFn) {
    const wrapped = function (opts) {
      if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
      if (window.__BRUTAL_PRELOAD_DONE !== true && getActivePreloaderElement()) {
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
        if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
        startForwardMusicSafely();
        const overlay = document.getElementById('os-boot-overlay');
        if (overlay) overlay.style.display = 'flex';
        const mergedOpts = Object.assign({ alreadyClicked: true, autoStart: true }, opts || {});
        return window.__origStartBiosBootSequence.call(window, mergedOpts);
      };
    }

    if (typeof window.skipBiosPostToSplash === 'function' && !window.skipBiosPostToSplash.__biosAudioHooked) {
      const origSkip = window.skipBiosPostToSplash;
      const wrappedSkip = function () {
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
      if (e.key !== 'Escape') return;
      if (window.__ARCHIVE_LOGGED_IN) return;
      if (document.getElementById('bios-text-setup-overlay')) return;
      const hasFrontStage = Boolean(
        document.getElementById( 'brutal-tape-spine-gate' ) ||
        document.getElementById( 'brutal-js-preloader' ) ||
        document.getElementById( 'retro-3d-crt-stage' ) ||
        (document.getElementById('boot-stage-bios') && isElementVisible(document.getElementById('boot-stage-bios'))) ||
        (document.getElementById('boot-stage-splash') && isElementVisible(document.getElementById('boot-stage-splash')))
      );
      if (!hasFrontStage) return;
      e.preventDefault();
      e.stopPropagation();
      skipBootFrontEndToLogin();
    }, true);
  }

  function bindBiosAdvanceFallback() {
    if (window.__biosAdvanceBound) return;
    window.__biosAdvanceBound = true;

    const handleBiosAdvance = (e) => {
      if (e.target && e.target.closest && e.target.closest('.boot-stage-skip-btn')) return;
      const biosStage = document.getElementById('boot-stage-bios');
      if (!biosStage || biosStage.style.display === 'none') return;
      if (e.type === 'keydown') {
        const key = (e.key || '').toUpperCase();
        if (key === 'DELETE' || key === 'DEL' || key === 'ESCAPE') return;
      }
      stopBootMusicAfterBiosEnd();
      if (typeof window.skipBiosPostToSplash === 'function') {
        window.skipBiosPostToSplash();
      }
    };

    window.addEventListener('keydown', handleBiosAdvance, true);
    window.addEventListener('pointerdown', handleBiosAdvance, true);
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

  document.addEventListener('DOMContentLoaded', () => {
    syncViewportLayoutMetrics();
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
  });

  window.addEventListener('load', () => {
    syncViewportLayoutMetrics();
    hookBootLifecycle();
    bindShellActions();
    bindGlobalEscapeSkip();
    observeBiosEndAppearance();
  }, { once: true });
})();
