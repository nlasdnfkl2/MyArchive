// ============================================================
// MY-ARCHIVE 95 OS — BIOS Animation & Top-Left SKIP Button Fix
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootBiosFix = 'v2026.12.08-bios-anim-clean-skip';

  const SKIP_BTN_ID = 'bios-skip-to-bios-btn';
  let biosAnimRunning = false;
  let biosAnimTimer = null;

  const BIOS_LOG_ENTRIES = [
    'Detecting Primary Master ... MY-ARCHIVE MULTI-USER DB',
    'Detecting Primary Slave  ... CENTRAL FEED & ARCHIVE STORE',
    'Initializing VGA BIOS    ... AWARD / VESA SVGA COMPATIBLE',
    'Checking RTC & CMOS NVRAM ... OK',
    'Mounting Virtual Drive C: ... C:\\MY-ARCHIVE\\EXPLORER.EXE',
    'BIOS POST COMPLETED. SYSTEM READY.'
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
      document.querySelectorAll('button, [role="button"], a')
    );
    return candidates.filter(el => {
      if (!el || el.id === SKIP_BTN_ID) return false;
      const txt = (el.textContent || '').trim().toUpperCase();
      return txt.includes('SKIP TO BIOS');
    });
  }

  function hideLegacySkipButtons() {
    findLegacySkipButtons().forEach(btn => {
      btn.style.setProperty('display', 'none', 'important');
      btn.style.setProperty('visibility', 'hidden', 'important');
      btn.style.setProperty('pointer-events', 'none', 'important');
    });
  }

  function isBiosStageActive() {
    const biosEl = document.getElementById('boot-stage-bios');
    if (isElementVisible(biosEl)) return true;
    return String(window.__BOOT_STAGE || window.BOOT_STAGE || '').toLowerCase() === 'bios';
  }

  function isPreBiosStageActive() {
    if (isBiosStageActive()) return false;

    const preloaderSelectors = [
      '#brutal-preloader',
      '.brutal-preloader',
      '[data-preloader]',
      '#boot-stage-splash',
      '#boot-stage-login'
    ];
    const hasVisiblePre = preloaderSelectors.some(sel => {
      const node = document.querySelector(sel);
      return node && isElementVisible(node);
    });
    if (hasVisiblePre) return true;

    const overlay = document.getElementById('os-boot-overlay');
    return Boolean(
      document.body.classList.contains('boot-locked') ||
      document.body.classList.contains('pre-login-lock') ||
      (overlay && isElementVisible(overlay))
    );
  }

  function ensureSkipButton() {
    hideLegacySkipButtons();

    let btn = document.getElementById(SKIP_BTN_ID);
    if (!btn) {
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
      document.body.appendChild(btn);
    }

    btn.style.position = 'fixed';
    btn.style.top = '12px';
    btn.style.left = '12px';
    btn.style.right = 'auto';
    btn.style.bottom = 'auto';
    btn.style.zIndex = '2147483647';
    btn.style.padding = '6px 10px';
    btn.style.background = '#ffff00';
    btn.style.color = '#111111';
    btn.style.border = '2px solid #111111';
    btn.style.boxShadow = '2px 2px 0 #111111';
    btn.style.fontFamily = "'Consolas', 'Courier New', monospace";
    btn.style.fontSize = '12px';
    btn.style.fontWeight = '900';
    btn.style.cursor = 'pointer';
    btn.style.lineHeight = '1.2';

    if (isBiosStageActive() || !isPreBiosStageActive()) {
      btn.style.display = 'none';
    } else {
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.justifyContent = 'center';
    }
  }

  function forceHidePreloaders() {
    const selectors = [
      '#brutal-preloader',
      '.brutal-preloader',
      '[data-preloader]',
      '#boot-stage-splash',
      '#boot-stage-login'
    ];
    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        if (el.id === 'os-boot-overlay' || el.id === 'boot-stage-bios') return;
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.style.setProperty('opacity', '0', 'important');
      });
    });
  }

  function showBiosOverlay() {
    window.__BOOT_STOP_AT_BIOS = true;
    window.__BOOT_STAGE = 'bios';

    if (typeof window.mountArchiveShell === 'function' && !document.getElementById('os-boot-overlay')) {
      window.mountArchiveShell();
    }

    forceHidePreloaders();

    const overlay = document.getElementById('os-boot-overlay');
    const biosEl = document.getElementById('boot-stage-bios');

    if (overlay) {
      overlay.style.setProperty('display', 'flex', 'important');
      overlay.style.setProperty('visibility', 'visible', 'important');
      overlay.style.setProperty('opacity', '1', 'important');
      overlay.style.setProperty('z-index', '200000', 'important');
      overlay.style.setProperty('background', '#000000', 'important');
    }

    if (biosEl) {
      biosEl.style.setProperty('display', 'block', 'important');
      biosEl.style.setProperty('visibility', 'visible', 'important');
      biosEl.style.setProperty('opacity', '1', 'important');
    }

    startBiosAnimation(true);
    syncUiState();
  }

  function triggerSkipToBios() {
    if (typeof window.skipToBios === 'function') {
      try {
        window.skipToBios();
      } catch {}
    } else if (typeof window.showBiosStage === 'function') {
      try {
        window.showBiosStage();
      } catch {}
    }
    showBiosOverlay();
  }

  function startBiosAnimation(forceRestart = false) {
    const biosEl = document.getElementById('boot-stage-bios');
    if (!biosEl) return;

    if (forceRestart && biosAnimTimer) {
      clearInterval(biosAnimTimer);
      biosAnimTimer = null;
      biosAnimRunning = false;
    }

    if (biosAnimRunning) return;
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
      if (!currentBios || !isElementVisible(currentBios)) {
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
    }, 85);
  }

  function syncUiState() {
    ensureSkipButton();
    if (isBiosStageActive()) {
      startBiosAnimation(false);
    }
  }

  // 기존 리스너가 ESC를 막거나 멈추는 경우를 대비해 capture 단계에서 우선 처리
  window.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' || e.keyCode === 27) {
        e.preventDefault();
        e.stopImmediatePropagation();
        triggerSkipToBios();
      }
    },
    true
  );

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.mountArchiveShell === 'function' && !document.getElementById('os-boot-overlay')) {
      window.mountArchiveShell();
    }
    syncUiState();

    const observer = new MutationObserver(() => {
      syncUiState();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['style', 'class']
    });

    setInterval(syncUiState, 200);
  });

  window.BootBiosFix = {
    skipToBios: triggerSkipToBios,
    playBiosAnimation: () => startBiosAnimation(true),
    sync: syncUiState
  };
})();
