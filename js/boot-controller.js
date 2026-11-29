// ============================================================
// MY-ARCHIVE 95 OS — Boot Lifecycle Controller (Stage Flow)
// Flow: Tape Gate -> Preloader -> 3D CRT Animation -> BIOS -> Splash -> Logon
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootController = 'v2026.11.30-preload-gated-forward-music';

  const SETUP_STORAGE_KEY = 'myarchive95_setup_v1';
  const RESPONSIVE_STYLE_ID = 'myarchive95-responsive-guard-style';

  window.__ARCHIVE_LOGGED_IN = false;
  window.__ARCHIVE_GATE_DISMISSED = true;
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
  let __fallbackStartTimer = null;
  let __preloaderPollTimer = null;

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
      @media (max-width: 768px) {
        #os-boot-overlay {
          align-items: flex-start !important;
          padding: 8px;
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
    __stageMusicStopped = false;
    try {
      if (typeof window.__startForwardMusicFor3dAnimation === 'function') {
        window.__startForwardMusicFor3dAnimation();
      }
    } catch {}
  }

  // BIOS 화면이 끝난 뒤(스플래시/로그인 진입 시) 순방향 부팅 음악 정지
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

  function isElementVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (el.style.display === 'none' || el.hidden) return false;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    return true;
  }

  // BIOS 화면 진입 시에는 음악을 유지하고, BIOS가 끝나 스플래시/로그인이 나타나면 음악을 정지
  function observeBiosEndAppearance() {
    let wasBiosVisible = false;

    const checkStages = () => {
      syncViewportLayoutMetrics();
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
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ['style', 'class', 'hidden']
      });
    }
  }

  // 3D 애니메이션 완료 후 ~ BIOS 화면 진입 직전에 호출되는 훅 (음악은 BIOS 종료 시까지 유지)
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
    __waitBootStarted = true;
    dismissPreClickStartScreen();

    // 프리로더 종료 직후 순방향 음악 재생 시작
    startForwardMusicSafely();

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay) overlay.style.display = 'flex';

    const bootOpts = { alreadyClicked: true, autoStart: true };
    if (typeof window.__origStartBiosBootSequence === 'function') {
      return window.__origStartBiosBootSequence(bootOpts);
    }
    if (typeof window.startBiosBootSequence === 'function') {
      return window.startBiosBootSequence(bootOpts);
    }
  }

  window.__enterBootAfterStartClick = enterBootAfterStartClick;

  function clearPreloadWatchTimers() {
    if (__fallbackStartTimer) {
      clearTimeout(__fallbackStartTimer);
      __fallbackStartTimer = null;
    }
    if (__preloaderPollTimer) {
      clearInterval(__preloaderPollTimer);
      __preloaderPollTimer = null;
    }
  }

  function startBootAfterPreloadConfirmed() {
    clearPreloadWatchTimers();
    if (__firstScreenMounted || window.__ARCHIVE_LOGGED_IN || __waitBootStarted) return;
    __firstScreenMounted = true;
    enterBootAfterStartClick();
  }

  // 프리로더 쪽에서 호출하는 훅: 프리로더가 끝난 뒤 순방향 음악과 부팅 시퀀스를 시작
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
    if (__preloaderPollTimer) return;
    let sawPreloaderEl = Boolean(getActivePreloaderElement());

    __preloaderPollTimer = setInterval(() => {
      if (window.__ARCHIVE_LOGGED_IN || __waitBootStarted || __firstScreenMounted) {
        clearPreloadWatchTimers();
        return;
      }

      if (window.__BRUTAL_PRELOAD_DONE === true) {
        startBootAfterPreloadConfirmed();
        return;
      }

      const curPreloader = getActivePreloaderElement();
      if (curPreloader) {
        sawPreloaderEl = true;
        return;
      }

      // 프리로더가 이미 생성되었다가 DOM에서 제거된 경우 완료로 간주
      if (sawPreloaderEl) {
        window.__BRUTAL_PRELOAD_DONE = true;
        startBootAfterPreloadConfirmed();
      }
    }, 100);

    // 프리로더가 아예 존재하지 않는 페이지 환경을 위한 안전 폴백
    __fallbackStartTimer = setTimeout(() => {
      if (!window.__ARCHIVE_LOGGED_IN && !__waitBootStarted && !__firstScreenMounted && !getActivePreloaderElement()) {
        window.__BRUTAL_PRELOAD_DONE = true;
        startBootAfterPreloadConfirmed();
      }
    }, 1800);
  }

  function createControllerBiosWrapper(rawFn) {
    const wrapped = function (opts) {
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
        const res = origFinish.apply(this, arguments);
        setPreLoginLock(false);
        return res;
      };
      wrappedFinish.__archiveHooked = true;
      window.finishDesktopLogin = wrappedFinish;
    }
  }

  function bindBiosAdvanceFallback() {
    if (window.__biosAdvanceBound) return;
    window.__biosAdvanceBound = true;

    const handleBiosAdvance = (e) => {
      const biosStage = document.getElementById('boot-stage-bios');
      if (!biosStage || biosStage.style.display === 'none') return;
      if (e.type === 'keydown') {
        const key = (e.key || '').toUpperCase();
        if (key === 'DELETE' || key === 'DEL') return;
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
    observeBiosEndAppearance();
  }, { once: true });
})();
