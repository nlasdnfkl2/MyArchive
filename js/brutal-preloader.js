// ============================================================
// MY-ARCHIVE 95 OS — BRUTAL PRELOADER (Slow Marquee & Strict Completion)
// File: js/brutal-preloader.js
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.brutalPreloader = 'v2026.11.30-slow-marquee-strict-done';

  const PRELOADER_ID = 'brutal-js-preloader';
  const STYLE_ID = 'brutal-js-preloader-style';

  // 위아래 글자 이동 속도 조절 (값이 클수록 느리고 차분하게 흐름)
  const TOP_MARQUEE_DURATION_SEC = 34;
  const BOTTOM_MARQUEE_DURATION_SEC = 38;
  const PROGRESS_STEP_INTERVAL_MS = 95;
  const EXIT_FADE_MS = 450;

  window.__BRUTAL_PRELOAD_DONE = false;
  let __completedOnce = false;
  let __progressTimer = null;

  function injectPreloaderStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${PRELOADER_ID} {
        position: fixed;
        inset: 0;
        z-index: 1000090;
        background: #ffe600;
        color: #111111;
        font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        overflow: hidden;
        user-select: none;
        opacity: 1;
        transition: opacity ${EXIT_FADE_MS}ms ease;
      }
      #${PRELOADER_ID}.is-leaving {
        opacity: 0;
        pointer-events: none;
      }

      .bp-rail {
        width: 100%;
        background: #111111;
        color: #ffe600;
        border-top: 3px solid #111111;
        border-bottom: 3px solid #111111;
        padding: 7px 0;
        overflow: hidden;
        white-space: nowrap;
      }
      .bp-rail--bottom {
        background: #111111;
        color: #39ff14;
      }
      .bp-marquee-track {
        display: inline-flex;
        align-items: center;
        gap: 36px;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.06em;
        will-change: transform;
      }
      .bp-marquee-track--top {
        animation: bpMarqueeLeft ${TOP_MARQUEE_DURATION_SEC}s linear infinite;
      }
      .bp-marquee-track--bottom {
        animation: bpMarqueeRight ${BOTTOM_MARQUEE_DURATION_SEC}s linear infinite;
      }

      @keyframes bpMarqueeLeft {
        0% { transform: translateX(0%); }
        100% { transform: translateX(-50%); }
      }
      @keyframes bpMarqueeRight {
        0% { transform: translateX(-50%); }
        100% { transform: translateX(0%); }
      }

      .bp-center {
        margin: auto;
        width: min(540px, calc(100vw - 28px));
        background: #ffffff;
        border: 4px solid #111111;
        box-shadow: 8px 8px 0 #111111;
        padding: 18px 20px;
      }
      .bp-title {
        font-size: clamp(1.15rem, 3.2vw, 1.65rem);
        font-weight: 900;
        line-height: 1.2;
        margin-bottom: 6px;
      }
      .bp-sub {
        font-size: 12px;
        font-weight: 800;
        color: #333333;
        margin-bottom: 14px;
      }
      .bp-bar-outer {
        width: 100%;
        height: 24px;
        background: #e6e6e6;
        border: 3px solid #111111;
        padding: 2px;
        box-sizing: border-box;
      }
      .bp-bar-inner {
        height: 100%;
        width: 0%;
        background: #ff2a85;
        transition: width 90ms linear;
      }
      .bp-meta {
        margin-top: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        font-weight: 900;
      }
    `;
    parent.appendChild(style);
  }

  function buildMarqueeContent(text, repeats = 6) {
    const chunk = Array.from({ length: repeats }, () => `<span>${text}</span>`).join('');
    return `${chunk}${chunk}`;
  }

  function notifyPreloadFinished() {
    if (__completedOnce) return;
    __completedOnce = true;
    window.__BRUTAL_PRELOAD_DONE = true;

    try {
      window.dispatchEvent(new CustomEvent('brutal:preload-done'));
    } catch {}

    if (typeof window.__onBrutalPreloadReady === 'function') {
      try {
        window.__onBrutalPreloadReady();
      } catch {}
    }
  }

  function finishAndRemovePreloader(el) {
    if (!el || el.dataset.finishing === 'true') return;
    el.dataset.finishing = 'true';
    el.classList.add('is-leaving');

    setTimeout(() => {
      try {
        el.remove();
      } catch {}
      notifyPreloadFinished();
    }, EXIT_FADE_MS);
  }

  function mountBrutalPreloader() {
    if (__completedOnce) return;
    if (document.getElementById(PRELOADER_ID)) return;

    injectPreloaderStyles();

    const el = document.createElement('div');
    el.id = PRELOADER_ID;
    el.innerHTML = `
      <div class="bp-rail">
        <div class="bp-marquee-track bp-marquee-track--top">
          ${buildMarqueeContent('MY-ARCHIVE 95 OS // CULTURAL &amp; ART ARCHIVE WORKSTATION // NEO-BRUTALISM EDITION', 5)}
        </div>
      </div>

      <div class="bp-center">
        <div class="bp-title">LOADING ARCHIVE ASSETS...</div>
        <div class="bp-sub" id="bp-status-label">리소스와 모듈을 불러오는 중입니다.</div>
        <div class="bp-bar-outer">
          <div class="bp-bar-inner" id="bp-bar-fill"></div>
        </div>
        <div class="bp-meta">
          <span id="bp-pct-label">0%</span>
          <span>WAIT FOR PRELOAD COMPLETE</span>
        </div>
      </div>

      <div class="bp-rail bp-rail--bottom">
        <div class="bp-marquee-track bp-marquee-track--bottom">
          ${buildMarqueeContent('BOOKS · MUSIC · CINEMA · SERIES · WEB // DO NOT SKIP PRELOADER', 5)}
        </div>
      </div>
    `;

    (document.body || document.documentElement).appendChild(el);

    const fillEl = document.getElementById('bp-bar-fill');
    const pctEl = document.getElementById('bp-pct-label');
    const statusEl = document.getElementById('bp-status-label');

    let pct = 0;
    __progressTimer = setInterval(() => {
      const increment = pct < 70 ? 4 + Math.random() * 4 : 2 + Math.random() * 3;
      pct = Math.min(100, pct + increment);
      const rounded = Math.floor(pct);

      if (fillEl) fillEl.style.width = `${rounded}%`;
      if (pctEl) pctEl.textContent = `${rounded}%`;
      if (statusEl) {
        if (rounded < 35) statusEl.textContent = '데스크톱 셸 및 테마 스타일 준비 중...';
        else if (rounded < 75) statusEl.textContent = '아카이브 모듈 및 미니게임 스크립트 점검 중...';
        else if (rounded < 100) statusEl.textContent = '부팅 시퀀스 핸드오프 준비 중...';
        else statusEl.textContent = '프리로드 완료! 부팅 시퀀스로 전환합니다.';
      }

      if (rounded >= 100) {
        clearInterval(__progressTimer);
        __progressTimer = null;
        setTimeout(() => finishAndRemovePreloader(el), 220);
      }
    }, PROGRESS_STEP_INTERVAL_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBrutalPreloader, { once: true });
  } else {
    mountBrutalPreloader();
  }
})();
