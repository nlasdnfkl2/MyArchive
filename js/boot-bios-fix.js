// ============================================================
// MY-ARCHIVE 95 OS — BIOS Animation & Top-Left SKIP Button Fix
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.bootBiosFix = 'v2026.12.08-bios-anim-topleft-skip';

  const SKIP_BTN_ID = 'bios-skip-to-bios-btn';
  let biosAnimStarted = false;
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

  function isBiosStageActive() {
    const biosEl = document.getElementById('boot-stage-bios');
    if (isElementVisible(biosEl)) return true;

    const stage = String(window.__BOOT_STAGE || window.BOOT_STAGE || '').toLowerCase();
    return stage === 'bios';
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

    // 초기 부팅 잠금 상태이고 아직 BIOS가 안 떴다면 스킵 버튼 노출
    const overlay = document.getElementById('os-boot-overlay');
    const isBootLocked =
      document.body.classList.contains('boot-locked') ||
      document.body.classList.contains('pre-login-lock') ||
      (overlay && isElementVisible(overlay));

    return Boolean(isBootLocked);
  }

  function ensureSkipButton() {
    let btn = document.getElementById(SKIP_BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = SKIP_BTN_ID;
      btn.textContent = 'SKIP TO BIOS';
      btn.setAttribute('aria-label', 'SKIP TO BIOS');
      btn.addEventListener('click', triggerSkipToBios);
      document.body.appendChild(btn);
    }

    // 항상 왼쪽 상단 고정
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

    // BIOS 화면이 되면 숨김 처리
    if (isBiosStageActive() || !isPreBiosStageActive()) {
      btn.style.display = 'none';
    } else {
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.justifyContent = 'center';
    }
  }

  function showBiosOverlay() {
    const overlay = document.getElementById('os-boot-overlay');
    const biosEl = document.getElementById('boot-stage-bios');
    const splashEl = document.getElementById('boot-stage-splash');
    const loginEl = document.getElementById('boot-stage-login');

    if (splashEl) splashEl.style.display = 'none';
    if (loginEl) loginEl.style.display = 'none';

    if (overlay) {
      overlay.style.display = 'flex';
      overlay.style.alignItems = 'center';
      overlay.style.justifyContent = 'center';
      overlay.style.background = '#000000';
    }

    if (biosEl) {
      biosEl.style.display = 'block';
      biosEl.style.visibility = 'visible';
      biosEl.style.opacity = '1';
    }

    // 프리로더 요소가 남아 있다면 숨김
    ['#brutal-preloader', '.brutal-preloader', '[data-preloader]'].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        el.style.display = 'none';
      });
    });

    startBiosAnimationIfNeeded();
    syncUiState();
  }

  function triggerSkipToBios() {
    window.__BOOT_STOP_AT_BIOS = true;
    window.__BOOT_STAGE = 'bios';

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

  function startBiosAnimationIfNeeded() {
    const biosEl = document.getElementById('boot-stage-bios');
    if (!biosEl || !isElementVisible(biosEl)) return;

    const ramEl = document.getElementById('bios-ram-count');
    const logEl = document.getElementById('bios-log-lines');
    const syncBadge = document.getElementById('bios-sync-badge');

    // 이미 로그가 다 채워졌고 타이머도 없으면 중복 실행 방지
    if (biosAnimStarted && !biosAnimTimer) return;

    biosAnimStarted = true;
    if (biosAnimTimer) {
      clearInterval(biosAnimTimer);
      biosAnimTimer = null;
    }

    if (logEl && logEl.children.length === 0) {
      logEl.innerHTML = '';
    }

    let ram = 640;
    const targetRam = 65536;
    let logIndex = 0;

    if (syncBadge) {
      syncBadge.textContent = 'HOST SYNC: POST RUNNING';
      syncBadge.style.color = '#55ff55';
    }

    biosAnimTimer = setInterval(() => {
      if (!isElementVisible(document.getElementById('boot-stage-bios'))) {
        clearInterval(biosAnimTimer);
        biosAnimTimer = null;
        return;
      }

      if (ram < targetRam) {
        ram = Math.min(targetRam, ram + 4096);
        if (ramEl) {
          ramEl.textContent = String(ram);
        }
        return;
      }

      if (ramEl) {
        ramEl.textContent = String(targetRam);
      }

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
    }, 85);
  }

  function syncUiState() {
    ensureSkipButton();
    if (isBiosStageActive()) {
      startBiosAnimationIfNeeded();
    }
  }

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      triggerSkipToBios();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.mountArchiveShell === 'function' && !document.getElementById('os-boot-overlay')) {
      window.mountArchiveShell();
    }
    syncUiState();

    const observer = new MutationObserver(() => {
      syncUiState();
    });
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['style', 'class']
    });

    setInterval(syncUiState, 250);
  });

  window.BootBiosFix = {
    skipToBios: triggerSkipToBios,
    playBiosAnimation: () => {
      biosAnimStarted = false;
      startBiosAnimationIfNeeded();
    },
    sync: syncUiState
  };
})();
