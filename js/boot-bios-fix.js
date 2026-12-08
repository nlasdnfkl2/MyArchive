// ============================================================
// MY-ARCHIVE 95 OS — BIOS Animation & Top-Left SKIP Button Fix
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootBiosFix = 'v2026.12.08-bios-anim-single-run-v4';

  const SKIP_BTN_ID = 'os-unified-skip-btn';
  const LEGACY_SKIP_IDS = new Set(['bios-skip-to-bios-btn']);
  let biosAnimRunning = false;
  let biosAnimCompleted = false;
  let biosAnimTimer = null;
  let isSyncingUi = false;
  let finalLogHtml = '';

  const BIOS_LOG_ENTRIES = [
    'Detecting Primary Master ... MY-ARCHIVE MULTI-USER DB',
    'Detecting Primary Slave  ... CENTRAL FEED & ARCHIVE STORE',
    'Initializing VGA BIOS    ... AWARD / VESA SVGA COMPATIBLE',
    'Checking RTC & CMOS NVRAM ... OK',
    'Mounting Virtual Drive C: ... C:\\MY-ARCHIVE\\EXPLORER.EXE',
    'BIOS POST COMPLETED. SYSTEM READY.'
  ];

  const PRELOADER_SELECTORS = [
    '#brutal-js-preloader',
    '#brutal-tape-spine-gate',
    '#brutal-preloader',
    '.brutal-preloader',
    '[data-preloader]',
    '#retro-3d-crt-stage'
  ];

  function isElementVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function findLegacySkipButtons() {
    const candidates = Array.from(
      document.querySelectorAll('button, [role="button"], a, .boot-stage-skip-btn')
    );
    return candidates.filter(el => {
      if (!el || el.id === SKIP_BTN_ID) return false;
      if (LEGACY_SKIP_IDS.has(el.id)) return true;
      const txt = (el.textContent || '').trim().toUpperCase();
      return txt.includes('SKIP TO BIOS') || txt === 'SKIP';
    });
  }

  function hideLegacySkipButtons() {
    findLegacySkipButtons().forEach(btn => {
      if (btn.style.display !== 'none') {
        btn.style.setProperty('display', 'none', 'important');
        btn.style.setProperty('visibility', 'hidden', 'important');
        btn.style.setProperty('pointer-events', 'none', 'important');
      }
    });
  }

  function hideUnifiedSkipButton() {
    const btn = document.getElementById(SKIP_BTN_ID);
    if (btn && btn.style.display !== 'none') {
      btn.style.setProperty('display', 'none', 'important');
    }
  }

  function isBiosStageActive() {
    if (window.__ARCHIVE_LOGGED_IN) return false;
    const biosEl = document.getElementById('boot-stage-bios');
    if (isElementVisible(biosEl)) return true;
    return String(window.__BOOT_STAGE || window.BOOT_STAGE || '').toLowerCase() === 'bios';
  }

  function isPreBiosStageActive() {
    if (window.__ARCHIVE_LOGGED_IN || isBiosStageActive()) return false;

    const stageSelectors = [
      ...PRELOADER_SELECTORS,
      '#boot-stage-splash',
      '#boot-stage-login'
    ];
    const hasVisibleStage = stageSelectors.some(sel => {
      const node = document.querySelector(sel);
      return node && isElementVisible(node);
    });
    if (hasVisibleStage) return true;

    const overlay = document.getElementById('os-boot-overlay');
    return Boolean(
      document.body.classList.contains('boot-locked') ||
      document.body.classList.contains('pre-login-lock') ||
      (overlay && isElementVisible(overlay))
    );
  }

  function applyUnifiedSkipButtonBaseStyle(btn) {
    if (!btn || btn.dataset.styled === '1') return;
    btn.dataset.styled = '1';
    btn.style.setProperty('position', 'fixed', 'important');
    btn.style.setProperty('top', 'max(12px, env(safe-area-inset-top))', 'important');
    btn.style.setProperty('left', 'max(12px, env(safe-area-inset-left))', 'important');
    btn.style.setProperty('right', 'auto', 'important');
    btn.style.setProperty('bottom', 'auto', 'important');
    btn.style.setProperty('z-index', '2147483647', 'important');
    btn.style.setProperty('padding', '6px 10px', 'important');
    btn.style.setProperty('min-height', '34px', 'important');
    btn.style.setProperty('background', '#ffff00', 'important');
    btn.style.setProperty('color', '#111111', 'important');
    btn.style.setProperty('border', '2px solid #111111', 'important');
    btn.style.setProperty('box-shadow', '2px 2px 0 #111111', 'important');
    btn.style.setProperty('font-family', "'Consolas', 'Courier New', monospace", 'important');
    btn.style.setProperty('font-size', '12px', 'important');
    btn.style.setProperty('font-weight', '900', 'important');
    btn.style.setProperty('cursor', 'pointer', 'important');
    btn.style.setProperty('line-height', '1.2', 'important');
    btn.style.setProperty('align-items', 'center', 'important');
    btn.style.setProperty('justify-content', 'center', 'important');
  }

  function ensureSkipButton() {
    hideLegacySkipButtons();

    if (window.__ARCHIVE_LOGGED_IN || isBiosStageActive() || !isPreBiosStageActive()) {
      hideUnifiedSkipButton();
      return;
    }

    let btn = document.getElementById(SKIP_BTN_ID);
    if (!btn) {
      const parent = document.body || document.documentElement;
      if (!parent) return;

      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = SKIP_BTN_ID;
      btn.textContent = 'SKIP TO BIOS';
      btn.setAttribute('aria-label', 'SKIP TO BIOS');
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        triggerSkipToBios();
      });
      parent.appendChild(btn);
    }

    applyUnifiedSkipButtonBaseStyle(btn);
    if (btn.style.display !== 'inline-flex') {
      btn.style.setProperty('display', 'inline-flex', 'important');
    }
  }

  function stopBootAudioSafely() {
    try { window.stopPreClickWaitAudio?.(); } catch {}
    try { window.__stopBootForwardMusic?.(); } catch {}
    try { window.__stopWaitMusicForBios?.(); } catch {}
  }

  function cancelCompetingBiosTimers(status = 'running') {
    const state = window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = { bootSeqId: 0, timers: [] });
    state.bootSeqId = (state.bootSeqId || 0) + 1;
    state.__biosPostStatus = status;
    state.stage = 'bios';
    if (state.ramInterval) {
      clearInterval(state.ramInterval);
      state.ramInterval = null;
    }
    if (Array.isArray(state.timers)) {
      state.timers.forEach(clearTimeout);
      state.timers = [];
    }
  }

  function forceHidePreloaders() {
    const selectors = [
      ...PRELOADER_SELECTORS,
      '#boot-stage-splash',
      '#boot-stage-login',
      '#boot-stage-desktop'
    ];
    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        if (el.id === 'os-boot-overlay' || el.id === 'boot-stage-bios') return;
        if (el.style.display !== 'none') {
          el.style.setProperty('display', 'none', 'important');
          el.style.setProperty('visibility', 'hidden', 'important');
          el.style.setProperty('opacity', '0', 'important');
        }
      });
    });
  }

  function restoreCompletedBiosSnapshot() {
    if (!biosAnimCompleted || !finalLogHtml) return;
    const ramEl = document.getElementById('bios-ram-count');
    const logEl = document.getElementById('bios-log-lines');
    const syncBadge = document.getElementById('bios-sync-badge');

    if (ramEl && ramEl.textContent !== '65536') {
      ramEl.textContent = '65536';
    }
    if (logEl && logEl.innerHTML !== finalLogHtml) {
      logEl.innerHTML = finalLogHtml;
    }
    if (syncBadge && syncBadge.textContent !== 'HOST SYNC: BIOS READY') {
      syncBadge.textContent = 'HOST SYNC: BIOS READY';
      syncBadge.style.color = '#ffff55';
    }
  }

  function showBiosOverlay(forceRestart = false) {
    window.__BRUTAL_PRELOAD_DONE = true;
    window.__ARCHIVE_GATE_DISMISSED = true;
    window.__BOOT_STOP_AT_BIOS = true;
    window.__BOOT_STAGE = 'bios';

    stopBootAudioSafely();

    if (typeof window.mountArchiveShell === 'function' && !document.getElementById('os-boot-overlay')) {
      try { window.mountArchiveShell(); } catch {}
    }

    document.body?.classList.add('boot-locked', 'pre-login-lock');
    forceHidePreloaders();

    const overlay = document.getElementById('os-boot-overlay');
    const biosEl = document.getElementById('boot-stage-bios');

    if (overlay) {
      overlay.classList.remove('boot-fade-out');
      overlay.style.setProperty('display', 'flex', 'important');
      overlay.style.setProperty('visibility', 'visible', 'important');
      overlay.style.setProperty('opacity', '1', 'important');
      overlay.style.setProperty('z-index', '200000', 'important');
      overlay.style.setProperty('background', '#000000', 'important');
    }

    if (biosEl) {
      biosEl.classList.add('active', 'is-active');
      biosEl.style.setProperty('display', 'flex', 'important');
      biosEl.style.setProperty('visibility', 'visible', 'important');
      biosEl.style.setProperty('opacity', '1', 'important');
    }

    if (forceRestart || (!biosAnimRunning && !biosAnimCompleted)) {
      startBiosAnimation(forceRestart);
    } else if (biosAnimCompleted) {
      restoreCompletedBiosSnapshot();
    }

    hideUnifiedSkipButton();
    hideLegacySkipButtons();
  }

  function triggerSkipToBios() {
    if (biosAnimRunning || biosAnimCompleted) {
      showBiosOverlay(false);
      return;
    }
    if (typeof window.skipToBios === 'function' && !window.skipToBios.__biosFixWrapped) {
      try { window.skipToBios(); } catch {}
    } else if (typeof window.showBiosStage === 'function' && !window.showBiosStage.__biosFixWrapped) {
      try { window.showBiosStage(); } catch {}
    }
    showBiosOverlay(false);
  }

  function startBiosAnimation(forceRestart = false) {
    const biosEl = document.getElementById('boot-stage-bios');
    if (!biosEl) return;

    if (forceRestart) {
      if (biosAnimTimer) {
        clearInterval(biosAnimTimer);
        biosAnimTimer = null;
      }
      biosAnimRunning = false;
      biosAnimCompleted = false;
      finalLogHtml = '';
    }

    if (biosAnimRunning || biosAnimCompleted) {
      if (biosAnimCompleted) restoreCompletedBiosSnapshot();
      return;
    }

    cancelCompetingBiosTimers('running');
    biosAnimRunning = true;

    const ramEl = document.getElementById('bios-ram-count');
    const logEl = document.getElementById('bios-log-lines');
    const syncBadge = document.getElementById('bios-sync-badge');

    if (logEl) logEl.innerHTML = '';
    if (ramEl) ramEl.textContent = '640';

    let ram = 640;
    const targetRam = 65536;
    let logIndex = 0;

    if (syncBadge) {
      syncBadge.textContent = 'HOST SYNC: POST RUNNING';
      syncBadge.style.color = '#55ff55';
    }

    biosAnimTimer = setInterval(() => {
      const currentBios = document.getElementById('boot-stage-bios');
      if (!currentBios || window.__ARCHIVE_LOGGED_IN || currentBios.style.display === 'none') {
        clearInterval(biosAnimTimer);
        biosAnimTimer = null;
        biosAnimRunning = false;
        return;
      }

      if (ram < targetRam) {
        ram = Math.min(targetRam, ram + 4096);
        if (ramEl) ramEl.textContent = String(ram);
        return;
      }

      if (ramEl) ramEl.textContent = String(targetRam);

      if (logIndex < BIOS_LOG_ENTRIES.length) {
        if (logEl) {
          const line = document.createElement('div');
          line.textContent = BIOS_LOG_ENTRIES[logIndex];
          line.style.color = logIndex === BIOS_LOG_ENTRIES.length - 1 ? '#55ff55' : '#cccccc';
          line.style.fontFamily = "'Consolas', 'Courier New', monospace";
          line.style.fontSize = '0.82rem';
          line.style.lineHeight = '1.45';
          logEl.appendChild(line);
        }
        logIndex += 1;
        return;
      }

      if (syncBadge) {
        syncBadge.textContent = 'HOST SYNC: BIOS READY';
        syncBadge.style.color = '#ffff55';
      }

      clearInterval(biosAnimTimer);
      biosAnimTimer = null;
      biosAnimRunning = false;
      biosAnimCompleted = true;
      if (logEl) finalLogHtml = logEl.innerHTML;
      cancelCompetingBiosTimers('completed');
    }, 85);
  }

  function hookCompetingBootApis() {
    // 다른 스크립트의 runBiosPostSequenceOnly가 중복 실행되지 않도록 단일화
    if (typeof window.runBiosPostSequenceOnly === 'function' && !window.runBiosPostSequenceOnly.__biosFixWrapped) {
      const wrappedRunBios = function () {
        showBiosOverlay(false);
      };
      wrappedRunBios.__biosFixWrapped = true;
      window.runBiosPostSequenceOnly = wrappedRunBios;
    }

    // BIOS 정지 모드에서 스플래시/로그인 전환 시도가 BIOS 재시작 루프를 유발하지 않도록 차단
    if (typeof window.skipBiosPostToSplash === 'function' && !window.skipBiosPostToSplash.__biosFixWrapped) {
      const origSkipSplash = window.skipBiosPostToSplash;
      const wrappedSkipSplash = function () {
        if (window.__BOOT_STOP_AT_BIOS !== false && !window.__ARCHIVE_LOGGED_IN) {
          showBiosOverlay(false);
          return;
        }
        return origSkipSplash.apply(this, arguments);
      };
      wrappedSkipSplash.__biosFixWrapped = true;
      window.skipBiosPostToSplash = wrappedSkipSplash;
    }

    // 이미 BIOS가 실행 중이거나 완료된 뒤 startBiosBootSequence가 재호출되는 것 차단
    if (typeof window.startBiosBootSequence === 'function' && !window.startBiosBootSequence.__biosFixWrapped) {
      const origStartBios = window.startBiosBootSequence;
      const wrappedStartBios = function () {
        if (biosAnimRunning || biosAnimCompleted || isBiosStageActive()) {
          showBiosOverlay(false);
          return;
        }
        return origStartBios.apply(this, arguments);
      };
      wrappedStartBios.__biosFixWrapped = true;
      window.startBiosBootSequence = wrappedStartBios;
    }
  }

  function syncUiState() {
    if (isSyncingUi) return;
    isSyncingUi = true;
    try {
      hookCompetingBootApis();
      ensureSkipButton();

      if (isBiosStageActive()) {
        if (biosAnimCompleted) {
          restoreCompletedBiosSnapshot();
        } else if (!biosAnimRunning) {
          startBiosAnimation(false);
        }
      }
    } finally {
      isSyncingUi = false;
    }
  }

  window.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' || e.keyCode === 27) {
        if (document.getElementById('bios-text-setup-overlay')) return;
        if (window.__ARCHIVE_LOGGED_IN) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        triggerSkipToBios();
      }
    },
    true
  );

  function bootstrapBiosFix() {
    if (typeof window.mountArchiveShell === 'function' && !document.getElementById('os-boot-overlay')) {
      try { window.mountArchiveShell(); } catch {}
    }
    syncUiState();

    const targetRoot = document.body || document.documentElement;
    if (targetRoot && typeof MutationObserver === 'function') {
      const observer = new MutationObserver(() => {
        syncUiState();
      });
      observer.observe(targetRoot, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ['style', 'class']
      });
    }

    setInterval(syncUiState, 250);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapBiosFix, { once: true });
  } else {
    bootstrapBiosFix();
  }

  window.addEventListener('load', syncUiState, { once: true });

  window.BootBiosFix = {
    skipToBios: triggerSkipToBios,
    playBiosAnimation: () => showBiosOverlay(true),
    showBiosOverlay: () => showBiosOverlay(false),
    sync: syncUiState
  };
})();
