// ============================================================
// MY-ARCHIVE 95 OS — 3D CRT Animation, BIOS POST, Splash & Text SETUP
// Policy: Top-Left Skip + Hide Skip On BIOS + Stop At BIOS (Block Post-BIOS)
// ============================================================

window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
window.__MOD_VERSIONS.bootAnimation = 'v2026.12.08-bios-loop-fixed';

const ANIM_SETUP_KEY = 'myarchive95_setup_v1';
const DEFAULT_ANIM_SETUP = { resolution: '100', theme: 'theme-teal', crt: true, sound: true };
const THEME_CLASSES = ['theme-teal', 'theme-navy', 'theme-olive', 'theme-plum', 'theme-brick', 'theme-matrix', 'theme-grid'];
const SETUP_RESPONSIVE_STYLE_ID = 'myarchive95-setup-overlay-style';
const UNIFIED_SKIP_ID = 'os-unified-skip-btn';

// 기존 대기 화면(CLICK TO RETRACE)이 뜨지 않도록 차단 및 BIOS 이후 진행 잠금
window.mountPreClickStartScreen = function () {};
window.__ARCHIVE_GATE_DISMISSED = true;
if (typeof window.__BOOT_STOP_AT_BIOS !== 'boolean') {
  window.__BOOT_STOP_AT_BIOS = true;
}

function syncAnimViewportHeight() {
  const vv = window.visualViewport;
  const vh = vv && typeof vv.height === 'number' && vv.height > 0
    ? Math.round(vv.height)
    : window.innerHeight;
  if (vh > 0) {
    document.documentElement.style.setProperty('--anim-app-vh', `${vh}px`);
  }
}

function animSafeEsc(str) {
  if (typeof window.esc === 'function') return window.esc(str);
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function loadInitialSetup() {
  try {
    const raw = localStorage.getItem(ANIM_SETUP_KEY);
    return raw ? { ...DEFAULT_ANIM_SETUP, ...JSON.parse(raw) } : null;
  } catch { return null; }
}

function isAnimSoundEnabled() {
  if (typeof window.__WIN95_SOUND_ENABLED === 'boolean') return window.__WIN95_SOUND_ENABLED;
  const setup = loadInitialSetup();
  return setup ? Boolean(setup.sound) : true;
}

function animSafeTone(type) {
  if (!isAnimSoundEnabled() || typeof window.playRetroTone !== 'function') return;
  try { window.playRetroTone(type); } catch {}
}

function getAnimAudioContext() {
  if (typeof window.getWaitAudioContext === 'function') return window.getWaitAudioContext();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  return Ctx ? new Ctx() : null;
}

function triggerForwardMusicFor3dAnimation() {
  if (window.__BOOT_SKIP_TO_DESKTOP === true || !isAnimSoundEnabled()) return;
  try {
    if (typeof window.__startForwardMusicFor3dAnimation === 'function') {
      window.__startForwardMusicFor3dAnimation();
    } else if (typeof window.__playForwardBootMusic === 'function') {
      window.__playForwardBootMusic();
    }
  } catch {}
}

function stopBootMusicAfterBios() {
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

function hideAllSkipButtons() {
  const unifiedBtn = document.getElementById(UNIFIED_SKIP_ID);
  if (unifiedBtn) {
    unifiedBtn.style.setProperty('display', 'none', 'important');
  }
  document.querySelectorAll('button, [role="button"], a').forEach((el) => {
    if (!el || el.id === UNIFIED_SKIP_ID) return;
    const txt = (el.textContent || '').trim().toUpperCase();
    if (txt.includes('SKIP TO BIOS')) {
      el.style.setProperty('display', 'none', 'important');
    }
  });
}

function hideLegacySkipButtonsKeepUnified() {
  document.querySelectorAll('button, [role="button"], a').forEach((el) => {
    if (!el || el.id === UNIFIED_SKIP_ID) return;
    const txt = (el.textContent || '').trim().toUpperCase();
    if (txt.includes('SKIP TO BIOS')) {
      el.style.setProperty('display', 'none', 'important');
    }
  });
}

function isBiosVisibleNow() {
  const biosEl = document.getElementById('boot-stage-bios');
  if (!biosEl) return false;
  const st = window.getComputedStyle(biosEl);
  if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
  const rect = biosEl.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function triggerAnimSkipToBios() {
  window.__BOOT_STOP_AT_BIOS = true;
  document.getElementById('retro-3d-crt-stage')?.remove();
  document.getElementById('brutal-js-preloader')?.remove();
  document.getElementById('brutal-tape-spine-gate')?.remove();

  const state = window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = { bootSeqId: 0, timers: [] });
  if (state.__biosPostStatus === 'running' || state.__biosPostStatus === 'completed') {
    hideAllSkipButtons();
    return;
  }
  state.bootSeqId = (state.bootSeqId || 0) + 1;
  runBiosPostSequenceOnly(state.bootSeqId, state);
}

function ensureUnifiedTopSkipButtonForAnim() {
  hideLegacySkipButtonsKeepUnified();

  if (window.__ARCHIVE_LOGGED_IN || isBiosVisibleNow()) {
    hideAllSkipButtons();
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
    btn.title = '부팅 스킵 후 BIOS 화면으로 이동 (ESC)';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerAnimSkipToBios();
    });
    parent.appendChild(btn);
  }

  btn.style.cssText =
    'position:fixed;top:max(12px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));right:auto;bottom:auto;z-index:2147483647;background:#ffe600;color:#111111;border:3px solid #111111;box-shadow:4px 4px 0 #111111;padding:6px 12px;min-height:36px;display:inline-flex;align-items:center;justify-content:center;font-family:"DungGeunMo","Galmuri11","Fixedsys",monospace;font-size:12px;font-weight:900;cursor:pointer;';
}

function ensureSetupOverlayResponsiveStyle() {
  syncAnimViewportHeight();
  if (document.getElementById(SETUP_RESPONSIVE_STYLE_ID)) return;
  const parent = document.head || document.documentElement;
  if (!parent) return;

  const style = document.createElement('style');
  style.id = SETUP_RESPONSIVE_STYLE_ID;
  style.textContent = `
    #bios-text-setup-overlay {
      position: fixed;
      inset: 0;
      width: 100vw;
      max-width: 100%;
      height: 100vh;
      height: 100dvh;
      min-height: var(--anim-app-vh, 100vh);
      z-index: 999999;
      background: #000080;
      color: #ffffff;
      font-family: "DungGeunMo","Galmuri11","Fixedsys",monospace;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: calc(max(12px, env(safe-area-inset-top)) + 44px) max(16px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
      box-sizing: border-box;
      user-select: none;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
    }
    #bios-text-setup-overlay .bios-setup-box {
      width: 100%;
      max-width: 680px;
      min-width: 0;
      border: 2px solid #ffffff;
      outline: 2px solid #000080;
      background: #000080;
      box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.55);
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      margin: 0 auto;
      flex-shrink: 0;
    }
    #bios-text-setup-overlay .bios-setup-header {
      background: #c0c0c0;
      color: #000080;
      padding: 6px 10px;
      font-weight: 700;
      font-size: 0.9rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      border-bottom: 2px solid #ffffff;
    }
    #bios-text-setup-overlay .bios-setup-mode-tag {
      flex-shrink: 0;
      font-size: 0.82rem;
    }
    #bios-text-setup-overlay .bios-setup-body {
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: 0.88rem;
      min-width: 0;
    }
    #bios-text-setup-overlay .bios-setup-desc {
      color: #ffff55;
      line-height: 1.5;
      word-break: keep-all;
    }
    #bios-text-setup-overlay .bios-setup-grid {
      border: 1px solid #80bfff;
      padding: 12px;
      display: grid;
      gap: 10px;
      min-width: 0;
    }
    #bios-text-setup-overlay .bios-setup-row {
      display: grid;
      grid-template-columns: 155px minmax(0, 1fr);
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    #bios-text-setup-overlay .bios-setup-label {
      color: #00ffff;
      font-weight: 700;
    }
    #bios-text-setup-overlay .bios-setup-select {
      background: #040826;
      color: #ffffff;
      border: 1px solid #80bfff;
      padding: 6px 8px;
      font-family: inherit;
      font-size: 0.86rem;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      min-height: 38px;
      box-sizing: border-box;
    }
    #bios-text-setup-overlay .bios-setup-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      color: #c0c0c0;
      font-size: 0.8rem;
    }
    #bios-text-setup-overlay .bios-setup-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    #bios-text-setup-overlay .bios-setup-actions button {
      min-height: 38px;
      cursor: pointer;
      font-family: inherit;
      font-weight: 700;
      touch-action: manipulation;
    }
    @media (max-width: 640px), (max-height: 560px) {
      #bios-text-setup-overlay {
        justify-content: flex-start;
        padding: calc(max(10px, env(safe-area-inset-top)) + 44px) max(10px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
      }
      #bios-text-setup-overlay .bios-setup-box {
        box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.55);
      }
      #bios-text-setup-overlay .bios-setup-header {
        font-size: 0.82rem;
        padding: 6px 8px;
      }
      #bios-text-setup-overlay .bios-setup-body {
        padding: 12px;
        gap: 10px;
        font-size: 0.84rem;
      }
      #bios-text-setup-overlay .bios-setup-grid {
        padding: 10px;
        gap: 10px;
      }
      #bios-text-setup-overlay .bios-setup-row {
        grid-template-columns: 1fr;
        gap: 5px;
      }
      #bios-text-setup-overlay .bios-setup-select {
        font-size: 16px;
        min-height: 42px;
        padding: 8px 10px;
      }
      #bios-text-setup-overlay .bios-setup-footer {
        flex-direction: column;
        align-items: stretch;
        gap: 8px;
      }
      #bios-text-setup-overlay .bios-setup-actions {
        width: 100%;
      }
      #bios-text-setup-overlay .bios-setup-actions button {
        flex: 1 1 130px;
        min-height: 42px;
        font-size: 0.88rem;
      }
    }
  `;
  parent.appendChild(style);
}

function applyInitialSetupToSystem(cfg) {
  const settings = { ...DEFAULT_ANIM_SETUP, ...(cfg || {}) };

  document.body.classList.remove(...THEME_CLASSES);
  document.body.classList.add(THEME_CLASSES.includes(settings.theme) ? settings.theme : 'theme-teal');

  const fontMap = { '90': '13px', '110': '15px' };
  document.documentElement.style.fontSize = fontMap[settings.resolution] || '14px';

  let crtEl = document.querySelector('.crt-overlay');
  if (!crtEl && settings.crt) {
    crtEl = document.createElement('div');
    crtEl.className = 'crt-overlay';
    document.body.appendChild(crtEl);
  }
  if (crtEl) {
    crtEl.classList.toggle('hidden', !settings.crt);
    crtEl.style.display = settings.crt ? 'block' : 'none';
  }

  window.__WIN95_SOUND_ENABLED = Boolean(settings.sound);
  if (!settings.sound) window.playRetroTone = () => {};

  try { localStorage.setItem(ANIM_SETUP_KEY, JSON.stringify(settings)); } catch {}
}

function openInitialSetupScreen(forceOpen = false, onCompleteCallback = null) {
  if (window.__BOOT_SKIP_TO_DESKTOP === true) {
    const existingCfg = loadInitialSetup();
    applyInitialSetupToSystem(existingCfg || DEFAULT_ANIM_SETUP);
    if (typeof window.__onInitialSetupComplete === 'function') {
      return window.__onInitialSetupComplete();
    }
    if (typeof onCompleteCallback === 'function') {
      return onCompleteCallback();
    }
    return;
  }

  ensureSetupOverlayResponsiveStyle();
  ensureUnifiedTopSkipButtonForAnim();
  document.body.classList.add('boot-locked');
  const existingCfg = loadInitialSetup();

  const runNextAfterSetup = () => {
    if (typeof window.__onInitialSetupComplete === 'function') {
      return window.__onInitialSetupComplete();
    }
    if (typeof onCompleteCallback === 'function') {
      return onCompleteCallback();
    }
    if (typeof window.__runActualBiosSequence === 'function') {
      return window.__runActualBiosSequence({ alreadyClicked: true });
    }
    if (typeof window.__origStartBiosBootSequence === 'function') {
      return window.__origStartBiosBootSequence({ alreadyClicked: true });
    }
  };

  if (existingCfg && !forceOpen) {
    applyInitialSetupToSystem(existingCfg);
    runNextAfterSetup();
    return;
  }

  const current = existingCfg || { ...DEFAULT_ANIM_SETUP };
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
        <span class="bios-setup-mode-tag">[TEXT MODE]</span>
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
    </div>`;

  document.body.appendChild(overlay);
  overlay.scrollTop = 0;

  const readFormValues = () => ({
    resolution: document.getElementById('setup-res-select')?.value || '100',
    theme: document.getElementById('setup-theme-select')?.value || 'theme-teal',
    crt: (document.getElementById('setup-crt-select')?.value || 'on') === 'on',
    sound: (document.getElementById('setup-sound-select')?.value || 'on') === 'on'
  });

  let setupFinalized = false;
  const finalizeSetup = (cfgToSave, isEscSkip = false) => {
    if (setupFinalized) return;
    setupFinalized = true;
    window.removeEventListener('keydown', onSetupKeyDown, true);
    applyInitialSetupToSystem(cfgToSave);
    if (isEscSkip) {
      window.__onInitialSetupComplete = null;
      overlay.remove();
      triggerAnimSkipToBios();
      return;
    }
    overlay.remove();
    runNextAfterSetup();
  };

  function onSetupKeyDown(e) {
    if (!document.getElementById('bios-text-setup-overlay')) return;
    if (e.key === 'Enter' && document.activeElement?.tagName !== 'SELECT') {
      e.preventDefault(); e.stopPropagation(); finalizeSetup(readFormValues(), false);
    } else if (e.key === 'Escape' || e.keyCode === 27) {
      e.preventDefault(); e.stopPropagation(); finalizeSetup(DEFAULT_ANIM_SETUP, true);
    }
  }

  window.addEventListener('keydown', onSetupKeyDown, true);
  document.getElementById('btn-setup-save')?.addEventListener('click', () => finalizeSetup(readFormValues(), false));
  document.getElementById('btn-setup-default')?.addEventListener('click', () => finalizeSetup(DEFAULT_ANIM_SETUP, false));
}

function triggerCrtPowerOnFlash(targetEl) {
  if (!targetEl || typeof targetEl.animate !== 'function') return;
  try {
    targetEl.animate([
      { transform: 'scaleY(0.01) scaleX(0.18)', filter: 'brightness(4.2) drop-shadow(0 0 28px #ffffff)', opacity: 0.95 },
      { transform: 'scaleY(0.028) scaleX(1.02)', filter: 'brightness(3.2) drop-shadow(0 0 22px #a8f5ff)', opacity: 1, offset: 0.42 },
      { transform: 'scaleY(1.01) scaleX(1)', filter: 'brightness(1.85) drop-shadow(0 0 12px rgba(255,255,255,0.6))', opacity: 1, offset: 0.72 },
      { transform: 'scaleY(1) scaleX(1)', filter: 'brightness(1) drop-shadow(0 0 0 transparent)', opacity: 1 }
    ], { duration: 820, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  } catch {}
}

function applyRetroBiosViewportStyle(biosEl) {
  if (!(biosEl instanceof Node)) return;

  Object.assign(biosEl.style, {
    position: 'relative',
    overflow: 'hidden',
    background: '#050608',
    imageRendering: 'pixelated',
    fontFamily: "'DungGeunMo','Galmuri11','Fixedsys','Courier New',monospace",
    webkitFontSmoothing: 'none',
    mozOsxFontSmoothing: 'grayscale',
    fontSmooth: 'never'
  });

  let inner = biosEl.querySelector('.retro-bios-vga-inner');
  if (!(inner instanceof HTMLElement)) {
    inner = document.createElement('div');
    inner.className = 'retro-bios-vga-inner';

    const existingChildren = Array.from(biosEl.childNodes);
    for (const child of existingChildren) {
      if (child instanceof Node && child !== inner) {
        inner.appendChild(child);
      }
    }

    if (inner instanceof Node) {
      biosEl.appendChild(inner);
    }
  }

  const vgaWidth = 640, vgaHeight = 480;
  Object.assign(inner.style, {
    width: `${vgaWidth}px`,
    height: `${vgaHeight}px`,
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
    textShadow: '1px 0 0 rgba(255,255,255,0.14),0 0 5px rgba(180,220,255,0.22)'
  });

  const updateScale = () => {
    const scale = Math.min(
      (window.innerWidth || vgaWidth) / vgaWidth,
      (window.innerHeight || vgaHeight) / vgaHeight
    );
    inner.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(4)})`;
  };
  updateScale();

  if (!biosEl.__retroResizeBound) {
    biosEl.__retroResizeBound = true;
    window.addEventListener('resize', updateScale);
  }

  if (!biosEl.querySelector('.retro-bios-crt-mask')) {
    const mask = document.createElement('div');
    mask.className = 'retro-bios-crt-mask';
    mask.style.cssText =
      'position:absolute;inset:0;pointer-events:none;z-index:20;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0.34) 0px,rgba(0,0,0,0.34) 2px,rgba(255,255,255,0.02) 2px,rgba(255,255,255,0.02) 4px),radial-gradient(circle at center,rgba(0,0,0,0) 58%,rgba(0,0,0,0.68) 100%);';
    if (mask instanceof Node) {
      biosEl.appendChild(mask);
    }
  }
}

let __threeScriptPromise = null;

function loadThreeJsLibrary() {
  if (window.THREE) return Promise.resolve(window.THREE);
  if (__threeScriptPromise) return __threeScriptPromise;
  __threeScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
    script.async = true;
    script.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('THREE unavailable')));
    script.onerror = () => reject(new Error('Failed to load THREE'));
    document.head.appendChild(script);
  });
  return __threeScriptPromise;
}

function createCrtScreenCanvasTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#05080c'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#d8e4f0'; ctx.font = 'bold 18px Consolas, monospace'; ctx.fillText('AWARD MODULAR BIOS v4.51PG', 22, 38);
  ctx.fillStyle = '#7cd4ff'; ctx.font = '15px Consolas, monospace'; ctx.fillText('MY-ARCHIVE 95 WORKSTATION', 22, 66);
  ctx.fillStyle = '#66ff66'; ctx.fillText('CPU: PENTIUM-CLASS 133MHz [OK]', 22, 106); ctx.fillText('MEMORY TEST: 65536K OK', 22, 130);
  ctx.fillStyle = '#ffff66'; ctx.fillText('BIOS READY...', 22, 174);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < canvas.height; y += 4) ctx.fillRect(0, y, canvas.width, 1.5);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildLowPolyCrt3dGroup(THREE) {
  const root = new THREE.Group();
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0xd0ccc0, roughness: 0.78, metalness: 0.04, flatShading: true });
  const bevelRidgeMat = new THREE.MeshStandardMaterial({ color: 0xc2beb0, roughness: 0.8, metalness: 0.05, flatShading: true });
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

  const screenGeo = new THREE.PlaneGeometry(2.44, 1.82, 10, 8);
  const posAttr = screenGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i) / 1.22, y = posAttr.getY(i) / 0.91;
    posAttr.setZ(i, Math.max(0, 1 - 0.32 * (x * x + y * y)) * 0.08);
  }
  screenGeo.computeVertexNormals();

  const screenMesh = new THREE.Mesh(screenGeo, new THREE.MeshStandardMaterial({
    map: createCrtScreenCanvasTexture(THREE), roughness: 0.25, metalness: 0.05,
    emissive: 0x16222c, emissiveIntensity: 0.55, flatShading: true
  }));
  screenMesh.position.set(0, 0.01, 1.06);
  root.add(screenMesh);

  const pwrBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b6fd8, roughness: 0.45, metalness: 0.15, flatShading: true })
  );
  pwrBtn.rotation.x = Math.PI / 2;
  pwrBtn.position.set(1.28, -1.03, 1.27);
  root.add(pwrBtn);

  addBox(0.07, 0.05, 0.06, -1.18, -1.03, 1.28, new THREE.MeshStandardMaterial({
    color: 0x3be85e, emissive: 0x22b542, emissiveIntensity: 0.85, flatShading: true
  }));

  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(-0.75, -1.24); chevronShape.lineTo(0.86, -1.24); chevronShape.lineTo(1.06, 0.0);
  chevronShape.lineTo(0.86, 1.24); chevronShape.lineTo(-0.75, 1.24); chevronShape.closePath();
  const chevronSideGeo = new THREE.ExtrudeGeometry(chevronShape, { depth: 0.24, bevelEnabled: false, steps: 1 });
  chevronSideGeo.rotateY(Math.PI / 2);

  const leftSide = new THREE.Mesh(chevronSideGeo, bevelRidgeMat); leftSide.position.set(-1.58, 0, 0.24); root.add(leftSide);
  const rightSide = new THREE.Mesh(chevronSideGeo, bevelRidgeMat); rightSide.position.set(1.34, 0, 0.24); root.add(rightSide);

  addBox(3.12, 2.5, 1.22, 0, 0, 0.26, bezelMat);

  const rearCone = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.68, 1.16, 6), backShellMat);
  rearCone.rotation.x = Math.PI / 2; rearCone.position.set(0, 0.04, -0.88);
  root.add(rearCone);

  addBox(1.32, 1.22, 0.22, 0, 0.04, -1.48, darkTrimMat);
  addBox(1.16, 0.34, 0.84, 0, -1.36, 0.14, darkTrimMat);

  const baseShape = new THREE.Shape();
  baseShape.moveTo(-0.92, -0.92); baseShape.lineTo(0.92, -0.92); baseShape.lineTo(1.14, 0.0);
  baseShape.lineTo(0.92, 0.92); baseShape.lineTo(-0.92, 0.92); baseShape.lineTo(-1.14, 0.0); baseShape.closePath();
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, { depth: 0.22, bevelEnabled: false, steps: 1 });
  baseGeo.rotateX(Math.PI / 2);

  const base = new THREE.Mesh(baseGeo, bezelMat); base.position.set(0, -1.52, 0.16);
  root.add(base);

  return root;
}

const easeInOutQuart = t => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

function play3dCrtMonitorAnimation(options = {}) {
  return new Promise(resolve => {
    if (window.__BOOT_SKIP_TO_DESKTOP === true) {
      document.getElementById('retro-3d-crt-stage')?.remove();
      resolve();
      return;
    }

    ensureSetupOverlayResponsiveStyle();
    ensureUnifiedTopSkipButtonForAnim();
    document.getElementById('retro-3d-crt-stage')?.remove();
    document.getElementById('pre-click-start-screen')?.remove();
    document.getElementById('pre-click-start-hit-layer')?.remove();

    triggerForwardMusicFor3dAnimation();

    const forceAutoPlay = Boolean(options.autoStart === true);

    const stage = document.createElement('div');
    stage.id = 'retro-3d-crt-stage';
    stage.style.cssText = 'position:fixed;inset:0;z-index:1000000;background:#000000;opacity:1;transition:opacity 0.25s ease;cursor:grab;user-select:none;touch-action:none;';

    document.body.appendChild(stage);

    let finished = false, rafId = 0, renderer = null, cleanupFn = null;
    let triggeredBoot = forceAutoPlay;
    let bootStartTime = forceAutoPlay ? performance.now() : 0;

    let targetYaw = 0;
    let targetPitch = 0;
    let currentYaw = 0;
    let currentPitch = 0;

    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointerPos = { x: 0, y: 0 };
    let movedDistance = 0;

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      if (typeof cleanupFn === 'function') cleanupFn();
      stage.style.opacity = '0';
      stage.style.pointerEvents = 'none';
      setTimeout(() => {
        if (rafId) cancelAnimationFrame(rafId);
        if (renderer) {
          try { renderer.dispose(); renderer.domElement?.remove(); } catch {}
        }
        stage.remove();
        resolve();
      }, 240);
    };

    const triggerMonitorBoot = () => {
      if (triggeredBoot || finished || window.__BOOT_SKIP_TO_DESKTOP === true) return;
      triggeredBoot = true;
      bootStartTime = performance.now();
      triggerForwardMusicFor3dAnimation();
      window.playButtonClickSound?.({ gapSec: 0.068, volume: 1.05 });
    };

    const bootZoomDurationMs = 950;

    loadThreeJsLibrary()
      .then(THREE => {
        if (finished || window.__BOOT_SKIP_TO_DESKTOP === true) return;

        const width = window.innerWidth || 1280, height = window.innerHeight || 720;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100);
        const baseCamPos = new THREE.Vector3(0, 0, 8.6);
        const baseLookAt = new THREE.Vector3(0, 0, 0);
        camera.position.copy(baseCamPos);
        camera.lookAt(baseLookAt);

        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        stage.appendChild(renderer.domElement);

        scene.add(new THREE.AmbientLight(0xffffff, 1.15));
        const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.95); keyLight.position.set(4.5, 5.5, 6.0); scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x9ec5ff, 0.95); rimLight.position.set(-5.0, 2.0, -4.0); scene.add(rimLight);

        const crtModel = buildLowPolyCrt3dGroup(THREE);
        crtModel.scale.setScalar(0.76);
        crtModel.position.set(0, 0, 0);
        crtModel.rotation.set(0, 0, 0);
        crtModel.visible = true;
        scene.add(crtModel);

        const raycaster = new THREE.Raycaster();
        const pointerNdc = new THREE.Vector2();

        const updateNdc = (clientX, clientY) => {
          const rect = renderer.domElement.getBoundingClientRect();
          pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        };

        const isPointerOverMonitor = (clientX, clientY) => {
          updateNdc(clientX, clientY);
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObject(crtModel, true);
          return hits.length > 0;
        };

        const onPointerDown = e => {
          if (triggeredBoot || finished) return;
          triggerForwardMusicFor3dAnimation();
          isDragging = true;
          movedDistance = 0;
          pointerDownPos = { x: e.clientX, y: e.clientY };
          lastPointerPos = { x: e.clientX, y: e.clientY };
          stage.style.cursor = 'grabbing';
        };

        const onPointerMove = e => {
          if (triggeredBoot || finished) return;
          const dxFromLast = e.clientX - lastPointerPos.x;
          const dyFromLast = e.clientY - lastPointerPos.y;
          lastPointerPos = { x: e.clientX, y: e.clientY };

          if (isDragging) {
            movedDistance += Math.hypot(dxFromLast, dyFromLast);
            targetYaw = Math.max(-0.95, Math.min(0.95, targetYaw + dxFromLast * 0.0055));
            targetPitch = Math.max(-0.55, Math.min(0.55, targetPitch + dyFromLast * 0.0045));
          } else {
            const nx = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
            const ny = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
            targetYaw = nx * 0.35;
            targetPitch = -ny * 0.22;
          }

          const overMonitor = isPointerOverMonitor(e.clientX, e.clientY);
          stage.style.cursor = isDragging ? 'grabbing' : (overMonitor ? 'pointer' : 'grab');
        };

        const onPointerUp = e => {
          if (!isDragging) return;
          isDragging = false;
          const totalMove = Math.max(movedDistance, Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y));
          const overMonitor = isPointerOverMonitor(e.clientX, e.clientY);
          stage.style.cursor = overMonitor ? 'pointer' : 'grab';

          if (!triggeredBoot && totalMove < 7 && overMonitor) {
            triggerMonitorBoot();
          }
        };

        const onResize = () => {
          if (finished || !renderer) return;
          const w = window.innerWidth || 1280, h = window.innerHeight || 720;
          camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
        };

        stage.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('resize', onResize);

        cleanupFn = () => {
          stage.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('resize', onResize);
        };

        const animateFrame = now => {
          if (finished || window.__BOOT_SKIP_TO_DESKTOP === true) return;

          currentYaw += (targetYaw - currentYaw) * 0.12;
          currentPitch += (targetPitch - currentPitch) * 0.12;

          if (!triggeredBoot) {
            const radius = 8.6;
            camera.position.x = Math.sin(currentYaw) * radius;
            camera.position.z = Math.cos(currentYaw) * radius;
            camera.position.y = Math.sin(currentPitch) * 2.8;
            camera.lookAt(baseLookAt);
          } else {
            const elapsed = Math.max(0, now - bootStartTime);
            const zEase = easeInOutQuart(Math.min(1, elapsed / bootZoomDurationMs));
            const startX = Math.sin(currentYaw) * 8.6;
            const startY = Math.sin(currentPitch) * 2.8;
            const startZ = Math.cos(currentYaw) * 8.6;

            camera.position.x = startX * (1 - zEase);
            camera.position.y = startY * (1 - zEase);
            camera.position.z = startZ * (1 - zEase) + 2.2 * zEase;
            camera.lookAt(0, 0, 0.5 * zEase);

            if (elapsed >= bootZoomDurationMs) {
              finishIntro();
              return;
            }
          }

          renderer.render(scene, camera);
          rafId = requestAnimationFrame(animateFrame);
        };
        rafId = requestAnimationFrame(animateFrame);
      })
      .catch(() => { if (!finished) finishIntro(); });
  });
}

function playBiosPostBeep(freq = 880, dur = 0.14) {
  if (!isAnimSoundEnabled()) return;
  try {
    const ctx = getAnimAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
  } catch {}
}

function playDriveSeekTick() {
  if (!isAnimSoundEnabled()) return;
  try {
    const ctx = getAnimAudioContext();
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

function playWin95StartupSound(forceOnce = true, bootState = null) {
  if (!isAnimSoundEnabled() || (forceOnce && bootState?.startupSoundPlayed)) return;
  if (bootState) bootState.startupSoundPlayed = true;
  try {
    const ctx = getAnimAudioContext();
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
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now); osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, now); gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.25, t0 + 0.05); gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.5);
      osc.connect(gain); gain.connect(masterGain); osc.start(now); osc.stop(t0 + 1.6);
    });
  } catch {}
}

function ensureBiosStageDom(overlay) {
  let biosEl = document.getElementById('boot-stage-bios');
  if (biosEl) return biosEl;
  const host = overlay || document.getElementById('os-boot-overlay') || document.body;
  if (!host) return null;

  biosEl = document.createElement('div');
  biosEl.id = 'boot-stage-bios';
  biosEl.style.cssText = 'display:flex;flex-direction:column;width:100%;height:100%;background:#050608;color:#d8e4f0;padding:18px;box-sizing:border-box;';
  biosEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
      <span style="font-weight:900;color:#ffffff;">AWARD MODULAR BIOS v4.51PG — MY-ARCHIVE 95</span>
      <span id="bios-sync-badge" style="color:#7cd4ff;font-weight:700;">ARCHIVE HOST: STANDBY</span>
    </div>
    <div style="margin-bottom:10px;color:#a8c8e8;">BASE MEMORY CHECK: <span id="bios-ram-count">640</span>K OK</div>
    <div id="bios-log-lines" style="display:flex;flex-direction:column;gap:4px;font-size:13px;"></div>
    <div style="margin-top:14px;color:#ffff55;font-size:12px;">[BIOS HALT MODE] BIOS SCREEN LOCKED — POST-BIOS STAGE BLOCKED</div>
  `;
  host.appendChild(biosEl);
  return biosEl;
}

function runBiosPostSequenceOnly(seqId, bootState, onSetStage) {
  if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
  window.__BOOT_STOP_AT_BIOS = true;

  // BIOS 화면 진입 시 스킵 버튼 숨김
  hideAllSkipButtons();

  const state = bootState || window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = { bootSeqId: seqId || 1, timers: [] });

  // 이미 BIOS POST 텍스트 시퀀스가 실행 중이거나 완료된 경우 재시작(무한 반복) 차단
  if (state.__biosPostStatus === 'running' || state.__biosPostStatus === 'completed') {
    return;
  }
  state.__biosPostStatus = 'running';

  const activeSeqId = typeof seqId === 'number' ? seqId : (state.bootSeqId || 1);
  state.bootSeqId = activeSeqId;
  state.stage = 'bios';
  state.biosBeepPlayed = false;

  triggerForwardMusicFor3dAnimation();

  const overlay = document.getElementById('os-boot-overlay');
  if (overlay) {
    overlay.style.display = 'flex';
    overlay.style.visibility = 'visible';
    overlay.style.opacity = '1';
  }

  const biosEl = ensureBiosStageDom(overlay);
  if (biosEl) {
    biosEl.style.display = 'flex';
    biosEl.style.visibility = 'visible';
    biosEl.style.opacity = '1';
    biosEl.hidden = false;
  }

  ['boot-stage-splash', 'boot-stage-login', 'boot-stage-desktop'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  applyRetroBiosViewportStyle(biosEl);
  triggerCrtPowerOnFlash(biosEl);

  const ramEl = biosEl?.querySelector('#bios-ram-count') || document.getElementById('bios-ram-count');
  const logEl = biosEl?.querySelector('#bios-log-lines') || document.getElementById('bios-log-lines');
  const syncBadge = biosEl?.querySelector('#bios-sync-badge') || document.getElementById('bios-sync-badge');
  if (logEl) logEl.innerHTML = '';
  if (ramEl) ramEl.textContent = '640';
  if (syncBadge) {
    syncBadge.textContent = 'ARCHIVE HOST: MEMORY TEST';
    syncBadge.style.color = '#7cd4ff';
  }

  if (state.ramInterval) { clearInterval(state.ramInterval); state.ramInterval = null; }
  if (Array.isArray(state.timers)) { state.timers.forEach(clearTimeout); state.timers = []; }
  else { state.timers = []; }

  const setStageSafe = (nextStage) => {
    hideAllSkipButtons();
    if (window.__BOOT_STOP_AT_BIOS === true && nextStage !== 'bios') {
      state.stage = 'bios';
      if (biosEl) biosEl.style.display = 'flex';
      ['boot-stage-splash', 'boot-stage-login'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      return;
    }
    if (nextStage === 'bios') {
      state.stage = 'bios';
      return;
    }
    state.stage = nextStage;
    if (typeof onSetStage === 'function') {
      try { onSetStage(nextStage); } catch {}
    }
  };

  let ramVal = 640;
  state.ramInterval = setInterval(() => {
    if (activeSeqId !== state.bootSeqId || state.stage !== 'bios') { clearInterval(state.ramInterval); state.ramInterval = null; return; }
    ramVal += 4096;
    if (ramVal >= 65536) {
      ramVal = 65536;
      clearInterval(state.ramInterval); state.ramInterval = null;
      if (!state.biosBeepPlayed && state.stage === 'bios') { state.biosBeepPlayed = true; playBiosPostBeep(920, 0.12); }
    }
    if (ramEl) ramEl.textContent = String(ramVal);
  }, 45);

  const postSteps = [
    { delay: 220, text: 'Detecting IDE Primary Master   ... MY-ARCHIVE-HDD [OK]', tick: true },
    { delay: 480, text: 'Detecting IDE Primary Slave    ... JUKEBOX-CDROM 4X [OK]', tick: true },
    { delay: 760, text: 'Initializing Sound Blaster 16  ... Port 220H IRQ 5 DMA 1 [OK]', tick: true },
    { delay: 1040, text: 'Connecting Archive Host        ... Network Drive Mounted [OK]', tick: true },
    { delay: 1320, text: 'Verifying DMI Pool Data ........ Update Success', tick: false },
    { delay: 1600, text: 'BIOS POST COMPLETE — HALTED AT BIOS STAGE', tick: false, accent: true, isFinal: true }
  ];

  postSteps.forEach(step => {
    state.timers.push(setTimeout(() => {
      if (activeSeqId !== state.bootSeqId || state.stage !== 'bios' || !logEl) return;
      if (step.tick) playDriveSeekTick();
      const line = document.createElement('div');
      line.textContent = step.text;
      if (step.accent) { line.style.color = '#ffff55'; line.style.fontWeight = '900'; line.style.marginTop = '8px'; }
      logEl.appendChild(line);
      if (syncBadge && step.text.includes('Archive Host')) { syncBadge.textContent = 'ARCHIVE HOST: CONNECTED'; syncBadge.style.color = '#55ff55'; }
      if (step.isFinal) {
        state.__biosPostStatus = 'completed';
      }
    }, step.delay));
  });
}

if (typeof window.startBiosBootSequence !== 'function') {
  window.startBiosBootSequence = function (opts = {}) {
    if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
    const state = window.__ARCHIVE_BOOT_STATE || (window.__ARCHIVE_BOOT_STATE = { bootSeqId: 0, timers: [] });
    state.bootSeqId = (state.bootSeqId || 0) + 1;
    const seqId = state.bootSeqId;

    const launchBios = () => {
      if (window.__BOOT_SKIP_TO_DESKTOP === true) return;
      const startBios = () => runBiosPostSequenceOnly(seqId, state);
      if (typeof window.__runBeforeBiosAfterAnimation === 'function') {
        window.__runBeforeBiosAfterAnimation(startBios);
      } else {
        startBios();
      }
    };

    play3dCrtMonitorAnimation({ alreadyClicked: true, autoStart: true, ...opts }).then(() => {
      if (seqId === state.bootSeqId && window.__BOOT_SKIP_TO_DESKTOP !== true) launchBios();
    });
  };
}

// 전역 ESC 리스너 (프리로더/3D CRT/SETUP 중 언제든 BIOS POST 애니메이션으로 직행)
if (!window.__BOOT_ANIM_ESC_BOUND) {
  window.__BOOT_ANIM_ESC_BOUND = true;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.keyCode === 27) {
      if (document.getElementById('bios-text-setup-overlay')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      triggerAnimSkipToBios();
    }
  }, true);
}

window.addEventListener('resize', syncAnimViewportHeight, { passive: true });
window.addEventListener('orientationchange', syncAnimViewportHeight, { passive: true });
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncAnimViewportHeight, { passive: true });
}

// 초기 진입 시 왼쪽 상단 스킵 버튼 확보
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    syncAnimViewportHeight();
    ensureUnifiedTopSkipButtonForAnim();
  }, { once: true });
} else {
  syncAnimViewportHeight();
  ensureUnifiedTopSkipButtonForAnim();
}

Object.assign(window, {
  loadInitialSetup, applyInitialSetupToSystem, openInitialSetupScreen, triggerCrtPowerOnFlash,
  applyRetroBiosViewportStyle, play3dCrtMonitorAnimation, playBiosPostBeep, playDriveSeekTick,
  playWin95StartupSound, runBiosPostSequenceOnly, stopBootMusicAfterBios,
  triggerAnimSkipToBios, hideAllSkipButtons
});
