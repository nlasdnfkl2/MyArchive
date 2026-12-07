// ============================================================
// MY-ARCHIVE 95 OS — Pure Window Manager & Desktop Shell UI
// (Single-Tap Mobile Launch, Touch Targets >= 36px, BSOD Padding, Folder Grouping)
// ============================================================

window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
window.__MOD_VERSIONS.windowMgr = typeof APP_BUILD_VERSION !== 'undefined' ? APP_BUILD_VERSION : 'v2026.12.07-touch-media-bsod';

const ALL_DESKTOP_THEMES = [
  'theme-teal',
  'theme-navy',
  'theme-olive',
  'theme-plum',
  'theme-brick',
  'theme-matrix',
  'theme-grid'
];

const PORTFOLIO_VIRTUAL_URL = 'https://nlasdnfkl2.github.io/my-webpage/';
const LIBTEACHER_INTERVIEW_URL = 'https://nlasdnfkl2.github.io/Imyong_Myeonjeob_LibTeacher_plus/';

const WM_RESPONSIVE_STYLE_ID = 'myarchive95-wm-responsive-style';
const ACCOUNT_POPUP_ID = 'myarchive95-account-menu-popup';
const JUKEBOX_WIDGET_ID = 'win95-mini-jukebox-widget';
const SEC_RET_HOVER_DESC =
  'SEC-RET.EXE — 1초(SEC) 단위 턴제 체스·리턴(RET) 레트로 디펜스. 이동 칸과 분기점 능력(3회 다이스)만 선택하며 시간 역행·잔상 리턴을 활용합니다.';

function isPortraitOrCompactViewport() {
  return window.innerWidth <= 768 || (window.innerHeight > window.innerWidth && window.innerWidth <= 900);
}

function isSingleTapTouchDevice() {
  return (
    isPortraitOrCompactViewport() ||
    window.matchMedia?.('(pointer: coarse)')?.matches ||
    'ontouchstart' in window
  );
}

function getTopMenubarBottom() {
  const menubar = document.querySelector('.os-menubar, .top-menubar');
  if (menubar) {
    const rect = menubar.getBoundingClientRect();
    if (rect.height > 0) {
      return Math.max(0, Math.round(rect.bottom));
    }
  }
  return isPortraitOrCompactViewport() ? 30 : 30;
}

function getWindowCoordinateBounds(winEl) {
  const menubarBottom = getTopMenubarBottom();
  const taskbarHeight = document.querySelector('.os-taskbar')?.offsetHeight || 38;
  const viewportHeight = window.visualViewport?.height || window.innerHeight;
  const offsetParent = winEl && winEl.offsetParent;

  if (offsetParent && offsetParent !== document.body && offsetParent !== document.documentElement) {
    const parentRect = offsetParent.getBoundingClientRect();
    const minTop = Math.max(0, Math.round(menubarBottom - parentRect.top));
    const availableHeight = Math.max(200, Math.round(viewportHeight - menubarBottom - taskbarHeight));
    const maxTop = Math.max(minTop, availableHeight - 36);
    return {
      minTop,
      maxTop,
      menubarBottom,
      taskbarHeight,
      viewportHeight,
      parentLeft: Math.round(parentRect.left),
      parentTop: Math.round(parentRect.top)
    };
  }

  const minTop = menubarBottom;
  const maxTop = Math.max(minTop, Math.round(viewportHeight - taskbarHeight - 36));
  return {
    minTop,
    maxTop,
    menubarBottom,
    taskbarHeight,
    viewportHeight,
    parentLeft: 0,
    parentTop: 0
  };
}

function applyWindowManagerResponsiveStyle() {
  if (document.getElementById(WM_RESPONSIVE_STYLE_ID)) return;
  const parent = document.head || document.documentElement;
  if (!parent) return;

  const style = document.createElement('style');
  style.id = WM_RESPONSIVE_STYLE_ID;
  style.textContent = `
    .os-menubar,
    .top-menubar {
      max-width: 100vw;
      flex-wrap: nowrap !important;
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
    }
    .os-menubar::-webkit-scrollbar,
    .top-menubar::-webkit-scrollbar {
      display: none;
    }
    .os-menubar > *,
    .top-menubar > *,
    .menu-bar-left,
    .menu-bar-right,
    .menu-item-wrap,
    .menu-root,
    .status-pill,
    .os-brand-badge {
      flex-shrink: 0;
      white-space: nowrap;
    }

    /* 오른쪽 위 동기화 상태를 아이콘 전용 배지로 압축 */
    #archive-sync-status,
    #sync-status-pill,
    .sync-status-pill,
    [data-sync-status-badge] {
      width: 24px !important;
      min-width: 24px !important;
      max-width: 24px !important;
      height: 22px !important;
      padding: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      overflow: hidden !important;
      font-size: 0 !important;
      gap: 0 !important;
      cursor: help;
    }
    #archive-sync-status > *:not(.sync-icon-only):not(svg):not(.archive-sync-spin),
    #sync-status-pill > *:not(.sync-icon-only):not(svg):not(.archive-sync-spin),
    .sync-status-pill > *:not(.sync-icon-only):not(svg):not(.archive-sync-spin),
    [data-sync-status-badge] > *:not(.sync-icon-only):not(svg):not(.archive-sync-spin) {
      display: none !important;
    }
    #archive-sync-status .sync-icon-only,
    #sync-status-pill .sync-icon-only,
    .sync-status-pill .sync-icon-only,
    [data-sync-status-badge] .sync-icon-only,
    #archive-sync-status .archive-sync-spin,
    #sync-status-pill .archive-sync-spin {
      font-size: 13px !important;
      line-height: 1 !important;
      display: inline-flex !important;
      align-items: center;
      justify-content: center;
    }

    .desktop-workspace {
      top: var(--menubar-bottom, 30px);
      height: calc(var(--app-vh, 100dvh) - var(--menubar-bottom, 30px) - 38px);
      padding-top: 6px;
    }
    .desk-icon,
    .desktop-icon {
      height: 84px !important;
      max-height: 84px !important;
      align-self: start;
      justify-content: flex-start;
      overflow: hidden;
      touch-action: manipulation;
    }
    .desk-icon-box,
    .desktop-icon-art {
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .desktop-icon-label {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      line-height: 1.2;
      width: 100%;
    }
    .wm-grouped-away {
      display: none !important;
    }

    /* 폴더 내부 그리드 (단일 탭/클릭 즉시 실행) */
    .wm-folder-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
      gap: 10px 6px;
      padding: 10px;
      background: #ffffff;
      border-top: 2px solid #808080;
      border-left: 2px solid #808080;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
      min-height: 170px;
      align-content: start;
    }
    .wm-folder-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 68px;
      padding: 6px 4px;
      background: transparent;
      border: 1px dotted transparent;
      color: #111111;
      cursor: pointer;
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 800;
      text-align: center;
      word-break: keep-all;
      touch-action: manipulation;
    }
    .wm-folder-item:hover,
    .wm-folder-item:focus {
      background: #000080;
      color: #ffffff;
      border-color: #ffff00;
      outline: none;
    }
    .wm-folder-item-art {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* 우측 하단 별도 주크박스 미니 위젯 */
    #${JUKEBOX_WIDGET_ID} {
      position: fixed;
      right: 10px;
      bottom: 44px;
      z-index: 2147483500;
      width: 248px;
      background: #c0c0c0;
      color: #111111;
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      box-shadow: 3px 3px 0 #111111;
      font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
      font-size: 0.75rem;
      display: none;
    }
    #${JUKEBOX_WIDGET_ID}.open {
      display: block;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-titlebar {
      background: linear-gradient(90deg, #000080, #1084d0);
      color: #ffffff;
      padding: 4px 6px;
      min-height: 36px;
      font-weight: 900;
      font-size: 0.72rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: move;
      user-select: none;
      touch-action: none;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-lcd {
      background: #0c1814;
      color: #39ff14;
      border-top: 2px solid #404040;
      border-left: 2px solid #404040;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
      padding: 6px 8px;
      margin: 6px 6px 5px;
      font-family: Consolas, "DungGeunMo", monospace;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-track {
      font-size: 0.74rem;
      font-weight: 900;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #7dff6b;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-sub {
      font-size: 0.66rem;
      color: #ffd83b;
      margin-top: 2px;
      display: flex;
      justify-content: space-between;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-controls {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      padding: 0 6px 6px;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-btn {
      min-height: 36px;
      background: #c0c0c0;
      color: #111111;
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      padding: 4px 2px;
      font-family: inherit;
      font-size: 0.7rem;
      font-weight: 900;
      cursor: pointer;
      text-align: center;
      touch-action: manipulation;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-btn:active {
      border-top: 2px solid #404040;
      border-left: 2px solid #404040;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
    }
    #${JUKEBOX_WIDGET_ID} .jbw-btn.accent {
      background: #ffd83b;
    }

    .floating-win {
      box-sizing: border-box;
      max-width: calc(100vw - 12px);
      max-height: calc(var(--app-vh, 100vh) - var(--menubar-bottom, 30px) - 42px);
      min-width: 0;
    }
    .floating-win.open:not(.minimized) {
      display: flex;
      flex-direction: column;
    }
    .floating-win .win-titlebar {
      flex-shrink: 0;
      min-width: 0;
    }
    .floating-win .win-title-left {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .floating-win .win-title-left span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .floating-win .win-ctrl-btns {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .floating-win .win-ctrl-btn {
      min-height: 36px;
      min-width: 36px;
      touch-action: manipulation;
    }
    .floating-win .win-body {
      flex: 1 1 auto;
      min-height: 0;
      min-width: 0;
      overflow-y: auto;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .floating-win .win-body button,
    .floating-win .win-body a.btn95 {
      min-height: 36px;
      touch-action: manipulation;
    }
    .floating-win .win-body table,
    .floating-win .win-body ul,
    .floating-win .win-body ol,
    .floating-win .sunken-box {
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .taskmgr-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      min-width: 0;
    }
    .taskmgr-row > span:first-child {
      flex: 1 1 140px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .menu-dropdown,
    .menu-list,
    [role="menu"] {
      max-width: calc(100vw - 16px);
      max-height: calc(var(--app-vh, 100vh) - 96px);
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    #start-menu {
      max-width: calc(100vw - 12px);
      max-height: calc(var(--app-vh, 100vh) - 64px);
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    .os-taskbar {
      max-width: 100vw;
      box-sizing: border-box;
    }
    #taskbar-windows {
      min-width: 0;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .taskbar-tab {
      max-width: 180px;
      min-height: 36px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex-shrink: 0;
      touch-action: manipulation;
    }
    #${ACCOUNT_POPUP_ID} {
      position: fixed;
      z-index: 2147483640;
      min-width: 196px;
      background: #c0c0c0;
      color: #111111;
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      box-shadow: 2px 2px 0 #000000;
      padding: 4px;
      font-size: 0.78rem;
      font-weight: 800;
      display: none;
    }
    #${ACCOUNT_POPUP_ID}.open {
      display: block;
    }
    #${ACCOUNT_POPUP_ID} .acct-pop-header {
      background: #000080;
      color: #ffffff;
      padding: 4px 6px;
      margin-bottom: 4px;
      font-size: 0.74rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }
    #${ACCOUNT_POPUP_ID} .acct-pop-btn {
      display: block;
      width: 100%;
      min-height: 36px;
      text-align: left;
      background: #c0c0c0;
      color: #111111;
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      padding: 6px 8px;
      margin-top: 3px;
      cursor: pointer;
      font-size: 0.76rem;
      font-weight: 800;
      touch-action: manipulation;
    }
    #${ACCOUNT_POPUP_ID} .acct-pop-btn:hover {
      background: #d4d4d4;
    }
    #${ACCOUNT_POPUP_ID} .acct-pop-btn:active {
      border-top: 2px solid #404040;
      border-left: 2px solid #404040;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
    }
    #${ACCOUNT_POPUP_ID} .acct-pop-btn.danger {
      color: #990000;
    }
    #sec-ret-hover-tooltip {
      position: fixed;
      z-index: 2147483600;
      max-width: 265px;
      padding: 8px 10px;
      background: #fffef5;
      color: #111111;
      border: 2.5px solid #111111;
      box-shadow: 4px 4px 0 #111111;
      font-family: 'Pretendard Variable', 'Pretendard', sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.42;
      pointer-events: none;
      display: none;
    }
    #sec-ret-hover-tooltip .sec-ret-tt-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 4px;
      padding-bottom: 3px;
      border-bottom: 1.5px solid #111111;
      font-weight: 900;
      font-size: 11px;
    }
    #sec-ret-hover-tooltip .sec-ret-tt-tags {
      background: #05d9e8;
      color: #111111;
      border: 1.5px solid #111111;
      padding: 0 4px;
      font-size: 10px;
      font-weight: 900;
    }

    /* BSOD 파란 화면 패딩 및 레이아웃 보정 */
    #win95-bsod,
    .win95-bsod,
    .bsod-screen {
      padding: clamp(18px, 4.5vw, 44px) !important;
      box-sizing: border-box !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch;
    }
    #win95-bsod > div,
    .win95-bsod > div,
    .bsod-screen > div {
      padding: clamp(12px, 3vw, 24px);
      box-sizing: border-box;
    }

    body.wm-portrait-mode .os-menubar,
    body.wm-portrait-mode .top-menubar {
      height: 30px;
      padding: 0 6px;
      gap: 4px;
    }
    body.wm-portrait-mode .os-brand-badge {
      font-size: 0.68rem;
      padding: 1px 5px;
      margin-right: 2px;
    }
    body.wm-portrait-mode .menu-root {
      min-height: 28px;
      padding: 2px 6px;
      font-size: 0.72rem;
    }
    body.wm-portrait-mode .status-pill {
      font-size: 0.66rem;
      padding: 1px 5px;
    }
    body.wm-portrait-mode .desktop-workspace {
      overflow-x: hidden;
      overflow-y: auto;
      padding: 6px 8px 64px;
      -webkit-overflow-scrolling: touch;
    }
    body.wm-portrait-mode .desktop-icons,
    body.wm-portrait-mode .icon-grid {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)) !important;
      grid-auto-flow: row !important;
      grid-template-rows: none !important;
      grid-auto-columns: auto !important;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      gap: 8px 6px !important;
      align-items: start;
    }
    body.wm-portrait-mode .desk-icon,
    body.wm-portrait-mode .desktop-icon {
      width: 100% !important;
      min-height: 84px !important;
      height: 84px !important;
      max-height: 84px !important;
      padding: 4px 2px !important;
      font-size: 0.69rem !important;
      touch-action: manipulation;
    }
    body.wm-portrait-mode .desk-icon-box,
    body.wm-portrait-mode .desktop-icon-art {
      width: 38px !important;
      height: 38px !important;
    }
    body.wm-portrait-mode .floating-win.open:not(.minimized) {
      position: fixed !important;
      left: 6px !important;
      right: 6px !important;
      top: var(--menubar-bottom, 30px) !important;
      width: calc(100vw - 12px) !important;
      max-width: calc(100vw - 12px) !important;
      height: auto !important;
      max-height: calc(var(--app-vh, 100vh) - var(--menubar-bottom, 30px) - 42px) !important;
      transform: none !important;
    }
    body.wm-portrait-mode .floating-win .win-body {
      padding: 8px !important;
    }
    body.wm-portrait-mode #win-portfolio iframe {
      min-height: 52vh !important;
    }
    body.wm-portrait-mode .taskbar-tab {
      max-width: 120px;
      font-size: 0.74rem;
    }

    @media (max-width: 480px) {
      #win-about-license .about-links-grid {
        grid-template-columns: 1fr !important;
      }
      .taskmgr-row > div {
        width: 100%;
        justify-content: flex-end;
      }
      .os-taskbar {
        flex-wrap: nowrap;
        height: 38px !important;
        padding: 0 4px;
        gap: 4px;
      }
      #win95-bsod,
      .win95-bsod,
      .bsod-screen {
        padding: 20px 18px !important;
      }
    }
  `;
  parent.appendChild(style);
}

// ============================================================
// 0-A. 우측 상단 동기화 상태 아이콘 전용 압축 래퍼
// ============================================================
function renderSyncStatusIconOnly(state = 'done', detailText = '동기화 완료') {
  const candidates = document.querySelectorAll(
    '#archive-sync-status, #sync-status-pill, .sync-status-pill, [data-sync-status-badge]'
  );
  const iconMap = {
    syncing: { symbol: '↻', color: '#0066cc', spin: true, label: detailText || '동기화 중' },
    done: { symbol: '●', color: '#00a844', spin: false, label: detailText || '동기화 완료' },
    error: { symbol: '▲', color: '#d63031', spin: false, label: detailText || '동기화 오류' },
    offline: { symbol: '○', color: '#666666', spin: false, label: detailText || '오프라인 캐시' }
  };
  const cfg = iconMap[state] || iconMap.done;

  candidates.forEach(el => {
    el.title = cfg.label;
    el.setAttribute('aria-label', cfg.label);
    el.innerHTML = `<span class="sync-icon-only ${cfg.spin ? 'archive-sync-spin' : ''}" style="color:${cfg.color};font-weight:900;">${cfg.symbol}</span>`;
  });
}

function installSyncStatusIconWrapper() {
  renderSyncStatusIconOnly('done', '동기화 완료');
  const origSetSync = window.setArchiveSyncStatus;
  window.setArchiveSyncStatus = function (state, text) {
    if (typeof origSetSync === 'function') {
      try { origSetSync(state, text); } catch {}
    }
    renderSyncStatusIconOnly(state, text);
  };
}

// ============================================================
// 0-B. 우측 하단 'J' 트레이 아이콘 -> 별도 주크박스 미니 위젯
// ============================================================
function getJukeboxWidgetState() {
  const titleEl = document.querySelector('#win-jukebox .jb-now-title, #jb-current-title, #jukebox-now-playing');
  const audioEl = document.querySelector('#win-jukebox audio');
  const trackName = (titleEl?.textContent || '').trim() || 'JUKEBOX 95 — 대기 중';
  const isPlaying = audioEl ? !audioEl.paused : false;
  return { trackName, isPlaying, audioEl };
}

function updateMiniJukeboxWidgetDisplay() {
  const widget = document.getElementById(JUKEBOX_WIDGET_ID);
  if (!widget) return;
  const { trackName, isPlaying } = getJukeboxWidgetState();
  const trackNode = widget.querySelector('.jbw-track');
  const stateNode = widget.querySelector('.jbw-state');
  const playBtn = widget.querySelector('[data-jbw-act="playpause"]');
  if (trackNode) trackNode.textContent = trackName;
  if (stateNode) stateNode.textContent = isPlaying ? '▶ PLAYING' : '■ READY';
  if (playBtn) playBtn.textContent = isPlaying ? '❚❚' : '▶';
}

function ensureMiniJukeboxWidget() {
  applyWindowManagerResponsiveStyle();
  let widget = document.getElementById(JUKEBOX_WIDGET_ID);
  if (widget) return widget;

  widget = document.createElement('div');
  widget.id = JUKEBOX_WIDGET_ID;
  widget.innerHTML = `
    <div class="jbw-titlebar">
      <span style="display:flex;align-items:center;gap:5px;">
        <span style="background:#ffd83b;color:#111;padding:0 4px;font-weight:900;">J</span>
        <span>JUKEBOX MINI</span>
      </span>
      <div style="display:flex;gap:3px;">
        <button type="button" data-jbw-act="expand" title="주크박스 본창 열기" style="background:#c0c0c0;color:#111;border:1px solid #fff;min-height:36px;min-width:36px;font-size:0.72rem;font-weight:900;padding:0 6px;cursor:pointer;touch-action:manipulation;">□</button>
        <button type="button" data-jbw-act="close" title="위젯 닫기" style="background:#c0c0c0;color:#111;border:1px solid #fff;min-height:36px;min-width:36px;font-size:0.72rem;font-weight:900;padding:0 6px;cursor:pointer;touch-action:manipulation;">X</button>
      </div>
    </div>
    <div class="jbw-lcd">
      <div class="jbw-track">JUKEBOX 95 — 대기 중</div>
      <div class="jbw-sub">
        <span class="jbw-state">■ READY</span>
        <span>STEREO 95</span>
      </div>
    </div>
    <div class="jbw-controls">
      <button type="button" class="jbw-btn" data-jbw-act="prev" title="이전 곡">|◀</button>
      <button type="button" class="jbw-btn accent" data-jbw-act="playpause" title="재생 / 일시정지">▶</button>
      <button type="button" class="jbw-btn" data-jbw-act="next" title="다음 곡">▶|</button>
      <button type="button" class="jbw-btn" data-jbw-act="mood" title="무드 선곡">MOOD</button>
    </div>
  `;
  (document.body || document.documentElement).appendChild(widget);

  const titlebar = widget.querySelector('.jbw-titlebar');
  let dragging = false;
  let sx = 0;
  let sy = 0;
  let origLeft = 0;
  let origTop = 0;
  titlebar?.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dragging = true;
    const rect = widget.getBoundingClientRect();
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';
    widget.style.left = `${rect.left}px`;
    widget.style.top = `${rect.top}px`;
    sx = e.clientX;
    sy = e.clientY;
    origLeft = rect.left;
    origTop = rect.top;
  });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    const nextL = Math.max(4, Math.min(window.innerWidth - widget.offsetWidth - 4, origLeft + (e.clientX - sx)));
    const nextT = Math.max(getTopMenubarBottom(), Math.min(window.innerHeight - widget.offsetHeight - 40, origTop + (e.clientY - sy)));
    widget.style.left = `${nextL}px`;
    widget.style.top = `${nextT}px`;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  widget.addEventListener('click', e => {
    const btn = e.target.closest('[data-jbw-act]');
    if (!btn) return;
    const act = btn.dataset.jbwAct;
    if (typeof playRetroTone === 'function') playRetroTone('click');

    if (act === 'close') {
      widget.classList.remove('open');
      return;
    }
    if (act === 'expand') {
      widget.classList.remove('open');
      openWindow('win-jukebox');
      return;
    }
    if (act === 'mood') {
      if (window.Win95Widgets?.openMoodMusic) window.Win95Widgets.openMoodMusic();
      else openWindow('win-mood');
      return;
    }

    const { audioEl } = getJukeboxWidgetState();
    if (act === 'playpause') {
      const jbPlayBtn = document.querySelector('#win-jukebox #btn-jb-play, #win-jukebox [data-jb-action="play"]');
      if (jbPlayBtn) {
        jbPlayBtn.click();
      } else if (audioEl) {
        if (audioEl.paused) audioEl.play().catch(() => {});
        else audioEl.pause();
      } else {
        openWindow('win-jukebox');
      }
      setTimeout(updateMiniJukeboxWidgetDisplay, 80);
    } else if (act === 'prev') {
      document.querySelector('#win-jukebox #btn-jb-prev, #win-jukebox [data-jb-action="prev"]')?.click();
      setTimeout(updateMiniJukeboxWidgetDisplay, 80);
    } else if (act === 'next') {
      document.querySelector('#win-jukebox #btn-jb-next, #win-jukebox [data-jb-action="next"]')?.click();
      setTimeout(updateMiniJukeboxWidgetDisplay, 80);
    }
  });

  setInterval(() => {
    if (widget.classList.contains('open')) updateMiniJukeboxWidgetDisplay();
  }, 1000);

  return widget;
}

function toggleMiniJukeboxWidget() {
  const widget = ensureMiniJukeboxWidget();
  const willOpen = !widget.classList.contains('open');
  widget.classList.toggle('open', willOpen);
  if (willOpen) {
    updateMiniJukeboxWidgetDisplay();
    if (typeof playRetroTone === 'function') playRetroTone('open');
  } else if (typeof playRetroTone === 'function') {
    playRetroTone('close');
  }
}

function syncWindowManagerViewportHeight() {
  applyWindowManagerResponsiveStyle();
  const isPortrait = isPortraitOrCompactViewport();
  document.body?.classList.toggle('wm-portrait-mode', isPortrait);

  const vh = window.visualViewport && typeof window.visualViewport.height === 'number' && window.visualViewport.height > 0
    ? Math.round(window.visualViewport.height)
    : window.innerHeight;
  if (vh > 0) {
    document.documentElement.style.setProperty('--app-vh', `${vh}px`);
  }
  document.documentElement.style.setProperty('--menubar-bottom', `${getTopMenubarBottom()}px`);
}

function positionOpenMenubarDropdowns() {
  const menubarBottom = getTopMenubarBottom();
  document.querySelectorAll('.menu-item-wrap.open .menu-dropdown').forEach(dd => {
    const wrap = dd.closest('.menu-item-wrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    dd.style.position = 'fixed';
    dd.style.top = `${menubarBottom}px`;
    const ddWidth = dd.offsetWidth || 230;
    const clampedLeft = Math.max(6, Math.min(window.innerWidth - ddWidth - 6, Math.round(rect.left)));
    dd.style.left = `${clampedLeft}px`;
  });
}

document.addEventListener('click', () => {
  requestAnimationFrame(positionOpenMenubarDropdowns);
});

// ============================================================
// 0-C. 계정 전환 / 로그아웃 상태 관리 & 팝업 메뉴
// ============================================================
const ACCOUNT_TRIGGER_SELECTOR =
  '[data-current-user], #current-user-label, #current-user-name, #user-badge, .current-user-name, .user-badge-name, [data-account-trigger], .account-chip, .user-pill';

function getCurrentAccountLabel() {
  try {
    if (window.currentUser && window.currentUser.username) return String(window.currentUser.username);
    if (window.activeUser && window.activeUser.username) return String(window.activeUser.username);
    const saved =
      localStorage.getItem('myarchive95_current_user') ||
      localStorage.getItem('currentUser') ||
      (typeof STORAGE_KEYS !== 'undefined' && STORAGE_KEYS.USER ? localStorage.getItem(STORAGE_KEYS.USER) : null);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.username) return String(parsed.username);
    }
  } catch {}
  return '공용';
}

function applyAccountSwitch(targetUser) {
  const nextUser = targetUser || { id: 'USR-PUBLIC', username: '공용', role: 'public' };
  window.currentUser = nextUser;
  window.activeUser = nextUser;

  try {
    localStorage.setItem('myarchive95_current_user', JSON.stringify(nextUser));
    localStorage.setItem('currentUser', JSON.stringify(nextUser));
    if (typeof STORAGE_KEYS !== 'undefined' && STORAGE_KEYS.USER) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(nextUser));
    }
  } catch {}

  document.querySelectorAll(ACCOUNT_TRIGGER_SELECTOR).forEach(el => {
    if (el.children.length === 0) {
      el.textContent = nextUser.username;
    } else {
      const nameNode = el.querySelector('.name, .username, span:last-child');
      if (nameNode) nameNode.textContent = nextUser.username;
    }
  });

  if (typeof renderArchiveView === 'function') {
    try { renderArchiveView(); } catch {}
  }

  window.dispatchEvent(new CustomEvent('user:changed', { detail: { user: nextUser } }));
  window.dispatchEvent(new CustomEvent('auth:changed', { detail: { user: nextUser } }));
}

function openAccountSwitcherModalOrPrompt() {
  const fnCandidates = [
    window.openAccountSwitchModal,
    window.openLoginModal,
    window.openUserModal,
    window.openAuthModal
  ];
  for (const fn of fnCandidates) {
    if (typeof fn === 'function') {
      try {
        fn();
        return;
      } catch {}
    }
  }

  const modalWinIds = ['win-login', 'win-auth', 'win-account', 'win-user-switch'];
  for (const id of modalWinIds) {
    if (document.getElementById(id)) {
      openWindow(id);
      return;
    }
  }

  const inputName = window.prompt('전환할 계정 이름을 입력하세요 (예: 공용, 문태양):', getCurrentAccountLabel());
  if (inputName && inputName.trim()) {
    const cleanName = inputName.trim();
    const role = cleanName === '문태양' ? 'owner' : (cleanName === '공용' ? 'public' : 'member');
    applyAccountSwitch({
      id: role === 'public' ? 'USR-PUBLIC' : `USR-${cleanName}`,
      username: cleanName,
      role
    });
  }
}

function performAccountLogout() {
  try {
    localStorage.removeItem('myarchive95_current_user');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('myarchive95_session');
    if (typeof STORAGE_KEYS !== 'undefined') {
      if (STORAGE_KEYS.USER) localStorage.removeItem(STORAGE_KEYS.USER);
      if (STORAGE_KEYS.SESSION) localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  } catch {}

  window.currentUser = null;
  window.activeUser = null;

  applyAccountSwitch({ id: 'USR-PUBLIC', username: '공용', role: 'public' });
  if (typeof playRetroTone === 'function') playRetroTone('click');
  window.dispatchEvent(new CustomEvent('auth:logout'));

  if (typeof window.openLoginModal === 'function') {
    try { window.openLoginModal(); return; } catch {}
  }
  if (typeof window.openAuthModal === 'function') {
    try { window.openAuthModal(); return; } catch {}
  }
  const loginWin = document.getElementById('win-login') || document.getElementById('win-auth');
  if (loginWin) {
    openWindow(loginWin.id);
  }
}

function ensureAccountPopup() {
  applyWindowManagerResponsiveStyle();
  let pop = document.getElementById(ACCOUNT_POPUP_ID);
  if (pop) return pop;

  pop = document.createElement('div');
  pop.id = ACCOUNT_POPUP_ID;
  pop.setAttribute('role', 'menu');
  pop.innerHTML = `
    <div class="acct-pop-header">
      <span id="acct-pop-title">계정: 공용</span>
      <button type="button" id="acct-pop-close" style="background:#c0c0c0;color:#111;border:1px solid #fff;min-height:36px;min-width:36px;font-size:0.75rem;font-weight:900;cursor:pointer;padding:0 6px;touch-action:manipulation;">X</button>
    </div>
    <button type="button" class="acct-pop-btn" id="acct-btn-switch">계정 전환</button>
    <button type="button" class="acct-pop-btn" id="acct-btn-public">공용 계정으로 전환</button>
    <button type="button" class="acct-pop-btn danger" id="acct-btn-logout">로그아웃</button>
  `;
  (document.body || document.documentElement).appendChild(pop);

  pop.querySelector('#acct-pop-close')?.addEventListener('click', e => {
    e.stopPropagation();
    pop.classList.remove('open');
  });

  pop.querySelector('#acct-btn-switch')?.addEventListener('click', e => {
    e.stopPropagation();
    pop.classList.remove('open');
    openAccountSwitcherModalOrPrompt();
  });

  pop.querySelector('#acct-btn-public')?.addEventListener('click', e => {
    e.stopPropagation();
    pop.classList.remove('open');
    applyAccountSwitch({ id: 'USR-PUBLIC', username: '공용', role: 'public' });
  });

  pop.querySelector('#acct-btn-logout')?.addEventListener('click', e => {
    e.stopPropagation();
    pop.classList.remove('open');
    performAccountLogout();
  });

  return pop;
}

function toggleAccountMenuAtElement(anchorEl) {
  const pop = ensureAccountPopup();
  const titleEl = pop.querySelector('#acct-pop-title');
  if (titleEl) {
    titleEl.textContent = `계정: ${getCurrentAccountLabel()}`;
  }

  const willOpen = !pop.classList.contains('open');
  if (!willOpen) {
    pop.classList.remove('open');
    return;
  }

  pop.classList.add('open');
  const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : null;
  if (rect) {
    const left = Math.min(window.innerWidth - 208, Math.max(8, rect.left));
    const top = Math.min(window.innerHeight - 160, rect.bottom + 4);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  } else {
    pop.style.left = '24px';
    pop.style.top = '40px';
  }
}

document.addEventListener('click', e => {
  const target = e.target;
  if (!target || !(target instanceof Element)) return;

  const pop = document.getElementById(ACCOUNT_POPUP_ID);

  const actionBtn = target.closest('button, a, [role="menuitem"], .menu-item');
  if (actionBtn) {
    const txt = (actionBtn.textContent || '').trim();
    const isLogoutBtn =
      actionBtn.id === 'acct-btn-logout' ||
      actionBtn.id === 'btn-logout' ||
      actionBtn.id === 'mnu-logout' ||
      actionBtn.matches('[data-action="logout"], .btn-logout') ||
      txt === '로그아웃';

    if (isLogoutBtn) {
      e.preventDefault();
      e.stopPropagation();
      if (pop) pop.classList.remove('open');
      performAccountLogout();
      return;
    }

    const isSwitchBtn =
      actionBtn.id === 'acct-btn-switch' ||
      actionBtn.id === 'btn-switch-account' ||
      actionBtn.id === 'mnu-switch-account' ||
      actionBtn.matches('[data-action="switch-account"], .btn-switch-account') ||
      txt === '계정 전환';

    if (isSwitchBtn) {
      e.preventDefault();
      e.stopPropagation();
      if (pop) pop.classList.remove('open');
      openAccountSwitcherModalOrPrompt();
      return;
    }
  }

  const accountTrigger = target.closest(ACCOUNT_TRIGGER_SELECTOR);
  if (accountTrigger && (!pop || !pop.contains(accountTrigger))) {
    e.preventDefault();
    e.stopPropagation();
    toggleAccountMenuAtElement(accountTrigger);
    return;
  }

  if (pop && pop.classList.contains('open') && !pop.contains(target)) {
    pop.classList.remove('open');
  }
}, true);

function sanitizeRetroWindowTitle(rawTitle) {
  return String(rawTitle || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '')
    .replace(/오디오\s*비주얼라이저?/gi, '연관어 망 분석기')
    .replace(/^\[\s*\]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stopMediaInClosedWindow(winEl) {
  if (!winEl) return;

  winEl.querySelectorAll('audio, video').forEach(media => {
    try {
      media.pause();
      if (Number.isFinite(media.duration)) {
        media.currentTime = 0;
      }
    } catch {}
  });

  winEl.querySelectorAll('iframe').forEach(frame => {
    try {
      const currentSrc = frame.getAttribute('src');
      if (currentSrc && currentSrc !== 'about:blank') {
        if (!frame.dataset.suspendedSrc) {
          frame.dataset.suspendedSrc = currentSrc;
        }
        frame.setAttribute('src', 'about:blank');
      }
    } catch {}
  });

  window.dispatchEvent(new CustomEvent('window:closed', { detail: { id: winEl.id, element: winEl } }));
}

function restoreMediaInOpenedWindow(winEl) {
  if (!winEl) return;

  winEl.querySelectorAll('iframe[data-suspended-src]').forEach(frame => {
    try {
      const savedSrc = frame.dataset.suspendedSrc;
      const currentSrc = frame.getAttribute('src');
      if (savedSrc && (!currentSrc || currentSrc === 'about:blank')) {
        frame.setAttribute('src', savedSrc);
      }
      delete frame.dataset.suspendedSrc;
    } catch {}
  });
}

function clampWindowToViewport(winEl) {
  if (!winEl) return;
  syncWindowManagerViewportHeight();

  const bounds = getWindowCoordinateBounds(winEl);

  if (isPortraitOrCompactViewport()) {
    if (winEl.classList.contains('open') && !winEl.classList.contains('minimized')) {
      winEl.style.left = '6px';
      winEl.style.top = `${bounds.menubarBottom}px`;
      winEl.style.maxHeight = `${Math.max(220, Math.round(bounds.viewportHeight - bounds.menubarBottom - bounds.taskbarHeight - 4))}px`;
    }
    return;
  }

  if (winEl.classList.contains('win-maximized')) return;

  const maxAvailWidth = Math.max(280, window.innerWidth - 16);
  const maxAvailHeight = Math.max(200, Math.round(bounds.viewportHeight - bounds.menubarBottom - bounds.taskbarHeight - 4));
  winEl.style.maxWidth = `${maxAvailWidth}px`;
  winEl.style.maxHeight = `${maxAvailHeight}px`;

  if (winEl.style.transform && winEl.style.transform.includes('translate')) {
    const rect = winEl.getBoundingClientRect();
    winEl.style.transform = 'none';
    winEl.style.left = `${Math.max(0, Math.round(rect.left - bounds.parentLeft))}px`;
    winEl.style.top = `${Math.max(bounds.minTop, Math.round(rect.top - bounds.parentTop))}px`;
  }

  const winWidth = winEl.offsetWidth || 320;
  const maxLeft = Math.max(0, window.innerWidth - Math.min(winWidth, 180));

  const currentLeft = winEl.offsetLeft;
  const currentTop = winEl.offsetTop;

  if (Number.isFinite(currentLeft)) {
    const clampedLeft = Math.max(0, Math.min(maxLeft, currentLeft));
    if (clampedLeft !== currentLeft) {
      winEl.style.left = `${clampedLeft}px`;
    }
  }

  if (Number.isFinite(currentTop)) {
    const clampedTop = Math.max(bounds.minTop, Math.min(bounds.maxTop, currentTop));
    if (clampedTop !== currentTop) {
      winEl.style.top = `${clampedTop}px`;
    }
  }
}

// ============================================================
// 1. 멀티 윈도우 제어 (포커스, 열기/닫기, 최소화, 작업표시줄 동기화)
// ============================================================
function focusWindow(winEl) {
  if (!winEl) return;
  document.querySelectorAll('.floating-win').forEach(w => w.classList.remove('focused'));
  winEl.classList.remove('minimized');
  winEl.classList.add('focused');
  if (typeof topZIndex !== 'undefined') {
    winEl.style.zIndex = String(++topZIndex);
  } else {
    window.__fallbackTopZ = (window.__fallbackTopZ || 240) + 1;
    winEl.style.zIndex = String(window.__fallbackTopZ);
  }
  syncTaskbar();
}

function openWindow(winId) {
  const winEl = document.getElementById(winId);
  if (!winEl) return;
  const wasClosed = !winEl.classList.contains('open');
  restoreMediaInOpenedWindow(winEl);
  winEl.classList.add('open');
  winEl.classList.remove('minimized');
  clampWindowToViewport(winEl);
  focusWindow(winEl);
  if (wasClosed && winId !== 'win-sys-msgbox' && typeof playRetroTone === 'function') {
    playRetroTone('open');
  }
  window.dispatchEvent(new CustomEvent('window:opened', { detail: { id: winId } }));
}

function closeWindow(winId) {
  const winEl = document.getElementById(winId);
  if (!winEl) return;
  if (typeof playRetroTone === 'function') playRetroTone('close');
  stopMediaInClosedWindow(winEl);
  if (winEl.dataset.dynamic === 'true') {
    winEl.remove();
  } else {
    winEl.classList.remove('open', 'focused', 'minimized', 'win-maximized');
  }
  syncTaskbar();
}

function minimizeWindow(winId) {
  const winEl = document.getElementById(winId);
  if (!winEl) return;
  if (typeof playRetroTone === 'function') playRetroTone('click');
  winEl.classList.add('minimized');
  winEl.classList.remove('focused');
  syncTaskbar();
}

function syncTaskbar() {
  const container = document.getElementById('taskbar-windows');
  if (!container) return;
  container.innerHTML = '';

  document.querySelectorAll('.floating-win.open').forEach(winEl => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'taskbar-tab' + (winEl.classList.contains('focused') && !winEl.classList.contains('minimized') ? ' active' : '');
    const cleanTitle = sanitizeRetroWindowTitle(winEl.dataset.winTitle || winEl.id);
    tab.textContent = cleanTitle || winEl.id;
    tab.title = cleanTitle || winEl.id;
    tab.addEventListener('click', () => {
      if (winEl.classList.contains('minimized') || !winEl.classList.contains('focused')) {
        focusWindow(winEl);
      } else {
        minimizeWindow(winEl.id);
      }
    });
    container.appendChild(tab);
  });
}

// ============================================================
// 2. 창 타이틀바 드래그 이동 (마우스 및 터치 지원)
// ============================================================
function enableWindowDrag(winEl) {
  if (!winEl || winEl.dataset.dragBound === 'true') return;
  winEl.dataset.dragBound = 'true';

  winEl.addEventListener('mousedown', () => focusWindow(winEl));
  winEl.addEventListener('touchstart', () => focusWindow(winEl), { passive: true });

  const handle = winEl.querySelector('.draggable');
  if (!handle) return;

  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;

  const onStart = (clientX, clientY, target) => {
    if (target.closest('button, a, input, select, textarea')) return;
    if (isPortraitOrCompactViewport()) return;
    if (winEl.classList.contains('win-maximized')) return;
    isDragging = true;
    focusWindow(winEl);

    if (winEl.style.transform && winEl.style.transform.includes('translate')) {
      const bounds = getWindowCoordinateBounds(winEl);
      const rect = winEl.getBoundingClientRect();
      winEl.style.transform = 'none';
      winEl.style.left = `${Math.max(0, Math.round(rect.left - bounds.parentLeft))}px`;
      winEl.style.top = `${Math.max(bounds.minTop, Math.round(rect.top - bounds.parentTop))}px`;
    }

    startX = clientX;
    startY = clientY;
    origLeft = winEl.offsetLeft;
    origTop = winEl.offsetTop;
  };

  const onMove = (clientX, clientY) => {
    if (!isDragging) return;
    const bounds = getWindowCoordinateBounds(winEl);
    const nextLeft = Math.max(0, Math.min(window.innerWidth - 120, origLeft + (clientX - startX)));
    const nextTop = Math.max(bounds.minTop, Math.min(bounds.maxTop, origTop + (clientY - startY)));
    winEl.style.left = `${nextLeft}px`;
    winEl.style.top = `${nextTop}px`;
  };

  const onEnd = () => {
    isDragging = false;
  };

  handle.addEventListener('mousedown', e => onStart(e.clientX, e.clientY, e.target));
  window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onEnd);

  handle.addEventListener('touchstart', e => {
    if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
  }, { passive: true });
  window.addEventListener('touchmove', e => {
    if (isDragging && e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', onEnd);
}

document.addEventListener('click', e => {
  const ctrlBtn = e.target.closest('[data-action][data-target]');
  if (!ctrlBtn) return;
  e.preventDefault();
  e.stopPropagation();
  const action = ctrlBtn.dataset.action;
  const targetId = ctrlBtn.dataset.target;
  if (action === 'minimize') minimizeWindow(targetId);
  if (action === 'close') closeWindow(targetId);
});

// ============================================================
// 2-0. 포트폴리오 & 사서교사 임용 면접 가상 브라우저 윈도우 (#win-portfolio)
// ============================================================
function openPortfolioWindow(forceReload = false, customUrl = '') {
  const targetUrl = String(customUrl || '').trim() || PORTFOLIO_VIRTUAL_URL;
  const winEl = document.getElementById('win-portfolio');
  const frameEl = document.getElementById('portfolio-frame');
  const urlBar = document.getElementById('portfolio-url-bar');
  const extLink = document.getElementById('btn-portfolio-ext');
  const statusLeft = document.getElementById('portfolio-status-left');

  if (urlBar) urlBar.value = targetUrl;
  if (extLink) extLink.href = targetUrl;

  if (frameEl) {
    const currentSrc = frameEl.getAttribute('src');
    const suspendedSrc = frameEl.dataset.suspendedSrc;
    const urlChanged = currentSrc && currentSrc !== 'about:blank' && currentSrc !== targetUrl;
    if (!currentSrc || currentSrc === 'about:blank' || forceReload || urlChanged) {
      delete frameEl.dataset.suspendedSrc;
      frameEl.setAttribute('src', suspendedSrc && !urlChanged && !forceReload ? suspendedSrc : targetUrl);
      if (statusLeft) statusLeft.textContent = `불러오는 중: ${targetUrl}`;
    } else if (statusLeft) {
      statusLeft.textContent = `연결됨: ${targetUrl}`;
    }
  }

  if (winEl) {
    openWindow('win-portfolio');
  } else {
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }
}

function openLibTeacherInterviewWindow(forceReload = false) {
  if (typeof window.openVirtualBrowser === 'function') {
    try {
      window.openVirtualBrowser(LIBTEACHER_INTERVIEW_URL);
      return;
    } catch {}
  }
  openPortfolioWindow(forceReload, LIBTEACHER_INTERVIEW_URL);
}

function bindPortfolioWindow() {
  const iconPortfolio = document.getElementById('icon-portfolio');
  const frameEl = document.getElementById('portfolio-frame');
  const reloadBtn = document.getElementById('btn-portfolio-reload');
  const statusLeft = document.getElementById('portfolio-status-left');
  const urlBar = document.getElementById('portfolio-url-bar');

  if (iconPortfolio && !iconPortfolio.dataset.portfolioBound) {
    iconPortfolio.dataset.portfolioBound = 'true';
    iconPortfolio.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      openPortfolioWindow(false, PORTFOLIO_VIRTUAL_URL);
    });
  }

  if (reloadBtn && !reloadBtn.dataset.portfolioBound) {
    reloadBtn.dataset.portfolioBound = 'true';
    reloadBtn.addEventListener('click', () => {
      if (typeof playRetroTone === 'function') playRetroTone('click');
      const activeUrl = (urlBar && urlBar.value && urlBar.value.trim()) || PORTFOLIO_VIRTUAL_URL;
      openPortfolioWindow(true, activeUrl);
    });
  }

  if (frameEl && !frameEl.dataset.portfolioBound) {
    frameEl.dataset.portfolioBound = 'true';
    frameEl.addEventListener('load', () => {
      const src = frameEl.getAttribute('src');
      if (src && src !== 'about:blank' && statusLeft) {
        statusLeft.textContent = `로드 완료: ${src}`;
      }
    });
  }
}

// ============================================================
// 2-1. 제작자 소개 및 라이선스 정보 팝업 창 (About & License 95)
// ============================================================
function openAboutAndLicenseWindow(initialTab = 'creator') {
  const winId = 'win-about-license';
  let winEl = document.getElementById(winId);

  if (!winEl) {
    winEl = document.createElement('div');
    winEl.id = winId;
    winEl.className = 'floating-win';
    winEl.dataset.winTitle = '제작자 및 라이선스 정보 — MY-ARCHIVE 95';
    winEl.dataset.dynamic = 'true';

    const buildVer = window.__MOD_VERSIONS?.windowMgr || 'v2026.12.07';

    winEl.innerHTML = `
      <div class="win-titlebar draggable">
        <div class="win-title-left" style="display:flex;align-items:center;gap:6px;">
          <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
            <rect x="2" y="1" width="12" height="14" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>
            <rect x="4" y="3" width="8" height="3" fill="#000080"/>
            <rect x="4" y="8" width="8" height="1.5" fill="#111111"/>
            <rect x="4" y="11" width="5" height="1.5" fill="#111111"/>
          </svg>
          <span>제작자 및 라이선스 정보 — MY-ARCHIVE 95</span>
        </div>
        <div class="win-ctrl-btns">
          <button type="button" class="win-ctrl-btn" data-action="minimize" data-target="${winId}" title="최소화">_</button>
          <button type="button" class="win-ctrl-btn" data-action="close" data-target="${winId}" title="닫기">X</button>
        </div>
      </div>
      <div class="win-body" style="padding:12px;">
        <div style="display:flex;align-items:center;gap:12px;background:#19191f;color:#ffffff;border:2px solid #111111;padding:10px 12px;margin-bottom:10px;">
          <div style="width:42px;height:42px;background:#ffd83b;border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg width="28" height="28" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
              <rect x="2" y="2" width="12" height="12" fill="#008080" stroke="#111111" stroke-width="1.5"/>
              <rect x="4" y="4" width="8" height="5" fill="#ffffff"/>
              <rect x="5" y="10" width="6" height="2" fill="#ffd83b"/>
            </svg>
          </div>
          <div style="min-width:0;flex:1;">
            <div style="font-family:var(--font-mono, Consolas, monospace);font-size:0.92rem;font-weight:900;color:#ffd83b;word-break:break-word;">
              MY-ARCHIVE 95 OS
            </div>
            <div style="font-size:0.75rem;color:#48dbfb;font-weight:700;margin-top:2px;word-break:break-word;">
              Retro Desktop Personal Archive &amp; Web Utility Shell (${buildVer})
            </div>
          </div>
        </div>

        <div style="display:flex;gap:4px;margin-bottom:8px;">
          <button type="button" class="btn95 sm yellow" data-about-tab="creator" style="flex:1;min-width:0;">제작자 설명</button>
          <button type="button" class="btn95 sm" data-about-tab="license" style="flex:1;min-width:0;">라이선스 · 고지</button>
        </div>

        <div id="about-pane-creator" class="sunken-box" style="padding:10px;background:#ffffff;color:#111111;font-size:0.8rem;line-height:1.55;word-break:keep-all;">
          <div style="font-weight:900;font-size:0.86rem;color:#000080;margin-bottom:6px;border-bottom:1px solid #c0c0c0;padding-bottom:4px;">
            CREATOR PROFILE — 제작자 안내
          </div>
          <p style="margin:0 0 8px 0;">
            <b>MY-ARCHIVE 95 OS</b>는 1995년 클래식 데스크톱 인터페이스의 감성을 바탕으로, 음악·독서·영상·일상 기록과 웹 유틸리티를 한 공간에 수집하기 위해 제작된 개인 웹 아카이브 프로젝트입니다.
          </p>
          <ul style="margin:0 0 10px 0;padding-left:18px;">
            <li><b>기획 · 디자인 · 개발:</b> nlasdnfkl2 (nn80300)</li>
            <li><b>주요 구성:</b> 주크박스 95, 무드 뮤직 로컬 AI, 탐색기 95, 플로팅 위젯 &amp; 타임라인 보관함</li>
            <li><b>문의 및 업데이트 기록:</b> 아래 공식 블로그 및 GitHub 저장소에서 확인할 수 있습니다.</li>
          </ul>
          <div class="about-links-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <a href="https://blog.naver.com/nn80300" target="_blank" rel="noopener noreferrer" class="btn95 yellow sm" style="text-decoration:none;text-align:center;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:0;">
              <span>Naver Blog (nn80300)</span>
            </a>
            <a href="https://github.com/nlasdnfkl2" target="_blank" rel="noopener noreferrer" class="btn95 sky sm" style="text-decoration:none;text-align:center;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:0;">
              <span>GitHub (nlasdnfkl2)</span>
            </a>
          </div>
        </div>

        <div id="about-pane-license" class="sunken-box" style="display:none;padding:10px;background:#ffffff;color:#111111;font-size:0.76rem;line-height:1.5;max-height:215px;overflow-y:auto;font-family:var(--font-mono, Consolas, monospace);word-break:break-word;">
          <div style="font-weight:900;color:#000080;margin-bottom:6px;">
            MIT License — Copyright (c) 2026 nlasdnfkl2 (nn80300)
          </div>
          <p style="margin:0 0 8px 0;">
            Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, subject to the following conditions:
          </p>
          <p style="margin:0 0 8px 0;">
            The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
          </p>
          <p style="margin:0 0 8px 0;color:#444444;">
            THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
          </p>
          <div style="border-top:1px dashed #808080;padding-top:6px;margin-top:6px;color:#222222;">
            <b>[외부 연동 및 저작권 고지]</b><br/>
- 주크박스 및 위젯 내 스트리밍 영상·음원의 저작권은 각 원저작자 및 YouTube 게시자에게 있습니다.<br/>
- 본 프로젝트의 UI 스타일은 1995년 클래식 OS 데스크톱 메타포를 오마주한 창작 디자인입니다.
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px;flex-wrap:wrap;">
          <span style="font-family:var(--font-mono, Consolas, monospace);font-size:0.7rem;color:#333333;">
            All Rights Reserved · 1995–2026
          </span>
          <button type="button" class="btn95 green sm" id="btn-about-ok" style="min-width:74px;">확인</button>
        </div>
      </div>
    `;

    (document.getElementById('dynamic-windows-container') || document.body).appendChild(winEl);
    const bounds = getWindowCoordinateBounds(winEl);
    const initLeft = Math.max(12, Math.round((window.innerWidth - Math.min(460, window.innerWidth - 24)) / 2));
    const initTop = Math.max(bounds.minTop, Math.min(bounds.maxTop, Math.round((bounds.viewportHeight - 430) / 2) - bounds.parentTop));
    winEl.style.cssText = `width:min(460px, calc(100vw - 16px)); left:${initLeft}px; top:${initTop}px;`;
    enableWindowDrag(winEl);

    winEl.querySelectorAll('[data-about-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        if (typeof playRetroTone === 'function') playRetroTone('click');
        const mode = tabBtn.dataset.aboutTab;
        winEl.querySelectorAll('[data-about-tab]').forEach(b => b.classList.toggle('yellow', b.dataset.aboutTab === mode));
        const creatorPane = winEl.querySelector('#about-pane-creator');
        const licensePane = winEl.querySelector('#about-pane-license');
        if (creatorPane) creatorPane.style.display = mode === 'creator' ? 'block' : 'none';
        if (licensePane) licensePane.style.display = mode === 'license' ? 'block' : 'none';
      });
    });

    winEl.querySelector('#btn-about-ok')?.addEventListener('click', () => {
      closeWindow(winId);
    });
  }

  const targetTabBtn = winEl.querySelector(`[data-about-tab="${initialTab}"]`);
  if (targetTabBtn) targetTabBtn.click();

  openWindow(winId);
}

// ============================================================
// 2-2. SEC-RET.EXE 전용 창 & 호버 설명 툴팁
// ============================================================
let secRetCleanupFn = null;

function ensureSecRetHoverTooltip() {
  let tt = document.getElementById('sec-ret-hover-tooltip');
  if (tt) return tt;
  const parent = document.body || document.documentElement;
  if (!parent) return null;

  tt = document.createElement('div');
  tt.id = 'sec-ret-hover-tooltip';
  tt.setAttribute('role', 'tooltip');
  tt.innerHTML = `
    <div class="sec-ret-tt-head">
      <span>SEC-RET.EXE</span>
      <span class="sec-ret-tt-tags">SEC · RET(RETURN·RETRO)</span>
    </div>
    <div>${SEC_RET_HOVER_DESC}</div>
  `;
  parent.appendChild(tt);
  return tt;
}

function positionSecRetHoverTooltip(clientX, clientY) {
  const tt = ensureSecRetHoverTooltip();
  if (!tt) return;
  tt.style.display = 'block';
  const rect = tt.getBoundingClientRect();
  const pad = 12;
  let left = clientX + 14;
  let top = clientY + 14;
  if (left + rect.width > window.innerWidth - pad) {
    left = Math.max(pad, clientX - rect.width - 14);
  }
  if (top + rect.height > window.innerHeight - pad) {
    top = Math.max(pad, clientY - rect.height - 14);
  }
  tt.style.left = `${left}px`;
  tt.style.top = `${top}px`;
}

function hideSecRetHoverTooltip() {
  const tt = document.getElementById('sec-ret-hover-tooltip');
  if (tt) tt.style.display = 'none';
}

function bindSecRetHoverTooltipEvents(el) {
  if (!el || el.dataset.secRetTooltipBound === 'true') return;
  el.dataset.secRetTooltipBound = 'true';
  el.addEventListener('pointerenter', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    positionSecRetHoverTooltip(e.clientX, e.clientY);
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const tt = document.getElementById('sec-ret-hover-tooltip');
    if (tt && tt.style.display === 'block') {
      positionSecRetHoverTooltip(e.clientX, e.clientY);
    }
  });
  el.addEventListener('pointerleave', () => {
    hideSecRetHoverTooltip();
  });
}

function openSecRetWindow() {
  const winId = 'win-sec-ret';
  hideSecRetHoverTooltip();

  if (typeof secRetCleanupFn === 'function') {
    try { secRetCleanupFn(); } catch {}
    secRetCleanupFn = null;
  }

  let winEl = document.getElementById(winId);
  if (!winEl) {
    winEl = document.createElement('div');
    winEl.id = winId;
    winEl.className = 'floating-win';
    winEl.dataset.winTitle = 'SEC-RET.EXE — 1초 턴제 체스·리턴(RET) 디펜스';
    winEl.dataset.dynamic = 'true';

    winEl.innerHTML = `
      <div class="win-titlebar draggable">
        <div class="win-title-left" style="display:flex;align-items:center;gap:6px;">
          <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
            <path fill="#ffe600" d="M6 1h4v2h2v2h-1v2h2v3h-1v2h1v3H3v-3h1v-2H3V7h2V5H4V3h2V1z"/>
            <path fill="#05d9e8" d="M7 2h2v2H7V2zm-1 3h4v2H6V5z"/>
          </svg>
          <span>SEC-RET.EXE — 1초 턴제 체스·리턴(RET) 디펜스</span>
        </div>
        <div class="win-ctrl-btns">
          <button type="button" class="win-ctrl-btn" data-action="minimize" data-target="${winId}" title="최소화">_</button>
          <button type="button" class="win-ctrl-btn" data-action="close" data-target="${winId}" title="닫기">X</button>
        </div>
      </div>
      <div class="win-body" style="padding:10px;">
        <div id="sec-ret-stage" class="sunken-box"></div>
      </div>
    `;

    (document.getElementById('dynamic-windows-container') || document.body).appendChild(winEl);
    const bounds = getWindowCoordinateBounds(winEl);
    const initLeft = Math.max(12, Math.round((window.innerWidth - Math.min(660, window.innerWidth - 24)) / 2));
    const initTop = Math.max(bounds.minTop, Math.min(bounds.maxTop, Math.round((bounds.viewportHeight - 540) / 2) - bounds.parentTop));
    winEl.style.cssText = `width:min(660px, calc(100vw - 16px)); left:${initLeft}px; top:${initTop}px;`;
    enableWindowDrag(winEl);
  }

  openWindow(winId);

  const stage = document.getElementById('sec-ret-stage');
  if (!stage) return;

  const mod = window.GamePackModules && window.GamePackModules.secret;
  if (mod && typeof mod.render === 'function') {
    mod.render({
      stage,
      icons: window.GAMEPACK_PIXEL_ICONS || {},
      playTone: type => {
        if (typeof playRetroTone === 'function') playRetroTone(type);
      },
      getArchivePool: () =>
        typeof getMyVisibleArchiveItems === 'function'
          ? getMyVisibleArchiveItems()
          : Array.isArray(window.archiveItems)
            ? window.archiveItems
            : [],
      esc: typeof esc === 'function' ? esc : s => String(s ?? ''),
      setCleanup: fn => {
        secRetCleanupFn = typeof fn === 'function' ? fn : null;
      }
    });
  } else {
    stage.innerHTML = '<div style="padding:20px;text-align:center;font-weight:900;">SEC-RET 모듈이 로드되지 않았습니다.</div>';
  }
}

window.addEventListener('window:closed', ev => {
  if (ev.detail && ev.detail.id === 'win-sec-ret' && typeof secRetCleanupFn === 'function') {
    try { secRetCleanupFn(); } catch {}
    secRetCleanupFn = null;
  }
});

// ============================================================
// 3. 바탕화면 폴더 그룹화 + 단일 탭 실행
// ============================================================
function bindSingleTapActivation(el, handler) {
  if (!el || el.dataset.singleTapBound === 'true') return;
  el.dataset.singleTapBound = 'true';

  let touchMoved = false;
  let lastTouchTriggeredAt = 0;

  el.addEventListener(
    'touchstart',
    () => {
      touchMoved = false;
    },
    { passive: true }
  );

  el.addEventListener(
    'touchmove',
    () => {
      touchMoved = true;
    },
    { passive: true }
  );

  el.addEventListener('touchend', e => {
    if (touchMoved) return;
    if (e.target && e.target.closest('button, a, input, select, textarea')) return;
    lastTouchTriggeredAt = Date.now();
    e.preventDefault();
    e.stopPropagation();
    handler(e);
  });

  el.addEventListener('click', e => {
    if (Date.now() - lastTouchTriggeredAt < 450) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (isSingleTapTouchDevice()) {
      e.stopPropagation();
    }
    handler(e);
  });
}

function getRecycleBinIconSvg(hasItems) {
  return hasItems
    ? `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="8" y="4" width="16" height="3" fill="#c0c0c0" stroke="#111111" stroke-width="1.5"/>
        <rect x="13" y="2" width="6" height="2" fill="#808080" stroke="#111111" stroke-width="1"/>
        <polygon points="7,7 25,7 23,28 9,28" fill="#e0e0e0" stroke="#111111" stroke-width="2"/>
        <rect x="10" y="5" width="5" height="4" fill="#ffe600" stroke="#111111" stroke-width="1"/>
        <rect x="16" y="4" width="6" height="5" fill="#48dbfb" stroke="#111111" stroke-width="1"/>
        <rect x="12" y="11" width="2" height="13" fill="#666666"/>
        <rect x="15" y="11" width="2" height="13" fill="#666666"/>
        <rect x="18" y="11" width="2" height="13" fill="#666666"/>
      </svg>`
    : `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="8" y="5" width="16" height="3" fill="#c0c0c0" stroke="#111111" stroke-width="1.5"/>
        <rect x="13" y="3" width="6" height="2" fill="#808080" stroke="#111111" stroke-width="1"/>
        <polygon points="7,8 25,8 23,28 9,28" fill="#e0e0e0" stroke="#111111" stroke-width="2"/>
        <rect x="12" y="11" width="2" height="13" fill="#808080"/>
        <rect x="15" y="11" width="2" height="13" fill="#808080"/>
        <rect x="18" y="11" width="2" height="13" fill="#808080"/>
      </svg>`;
}

function getWin95FolderIconSvg(accentColor = '#ffd83b') {
  return `
    <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
      <path d="M3 7h9l2 3h15v16H3z" fill="${accentColor}" stroke="#111111" stroke-width="2"/>
      <rect x="4" y="11" width="24" height="2" fill="#ffffff" opacity="0.75"/>
      <rect x="3" y="13" width="26" height="13" fill="${accentColor}" stroke="#111111" stroke-width="2"/>
    </svg>`;
}

function refreshRecycleBinDesktopIcon() {
  const iconEl = document.getElementById('icon-recycle-bin');
  if (!iconEl) return;
  const items = window.RecycleBinApp?.getItems?.() || [];
  const count = items.length;
  const artEl = iconEl.querySelector('.desktop-icon-art');
  const labelEl = iconEl.querySelector('.desktop-icon-label');
  if (artEl) artEl.innerHTML = getRecycleBinIconSvg(count > 0);
  if (labelEl) labelEl.textContent = count > 0 ? `RECYCLE.BIN (${count})` : 'RECYCLE.BIN';
}

window.addEventListener('recyclebin:changed', refreshRecycleBinDesktopIcon);

const DESKTOP_FOLDER_GROUPS = [
  {
    id: 'folder-media-studio',
    winId: 'win-folder-media',
    label: '음악·감상',
    accent: '#48dbfb',
    items: [
      { id: 'icon-jukebox', label: '주크박스 95', action: () => openWindow('win-jukebox') },
      { id: 'icon-cdplayer', label: 'CD Player', action: () => (window.Win95Widgets?.openCdPlayer ? window.Win95Widgets.openCdPlayer() : openWindow('win-jukebox')) },
      { id: 'icon-mood-music', label: 'Mood Music AI', action: () => (window.Win95Widgets?.openMoodMusic ? window.Win95Widgets.openMoodMusic() : openWindow('win-mood')) },
      { id: 'icon-mood', label: '기분별 명작 추천', action: () => openWindow('win-mood') },
      { id: 'icon-visualizer', label: '연관어 망 분석기', action: () => openWindow('win-visualizer') }
    ]
  },
  {
    id: 'folder-archive-tools',
    winId: 'win-folder-archive',
    label: '기록·탐색',
    accent: '#ffd83b',
    items: [
      { id: 'icon-timeline', label: '감상 연대기', action: () => openWindow('win-timeline') },
      { id: 'icon-calendar', label: '월력·기념일', action: () => openWindow('win-calendar') },
      { id: 'icon-stamp', label: '인장·가계부', action: () => openWindow('win-stamp') },
      { id: 'icon-mailbox', label: '전자 우체통', action: () => openWindow('win-mailbox') },
      { id: 'icon-memo', label: '간이 메모장', action: () => openWindow('win-memo') },
      { id: 'icon-graph', label: '연관어 망 분석기', action: () => (document.getElementById('win-graph') ? openWindow('win-graph') : openWindow('win-visualizer')) },
      {
        id: 'icon-ocean',
        label: '정보바다 탐색기',
        action: () => {
          if (typeof window.openVirtualBrowser === 'function') {
            window.openVirtualBrowser('about:home');
          } else if (document.getElementById('win-browser')) {
            openWindow('win-browser');
          } else {
            openWindow('win-main');
          }
        }
      }
    ]
  },
  {
    id: 'folder-arcade-zone',
    winId: 'win-folder-arcade',
    label: '오락·퀴즈',
    accent: '#ff6b81',
    items: [
      { id: 'icon-gamepack', label: '오락실 95', action: () => openWindow('win-gamepack') },
      { id: 'icon-quiz', label: '기억력 퀴즈 95', action: () => openWindow('win-quiz') },
      { id: 'icon-sec-ret', label: 'SEC-RET.EXE', action: () => openSecRetWindow() }
    ]
  },
  {
    id: 'folder-system-utils',
    winId: 'win-folder-system',
    label: '시스템·도구',
    accent: '#a3e635',
    items: [
      { id: 'icon-clock', label: 'Clock 95', action: () => window.Win95Widgets?.openClock?.() },
      { id: 'icon-print95', label: 'PRINT95.EXE', action: () => window.openPrint95Window?.() },
      { id: 'icon-setup-backup', label: 'SETUP.EXE', action: () => window.openSetupBackupWindow?.() },
      { id: 'icon-portfolio', label: '포트폴리오', action: () => openPortfolioWindow(false, PORTFOLIO_VIRTUAL_URL) },
      { id: 'icon-libteacher-interview', label: '사서교사 임용 면접', action: () => openLibTeacherInterviewWindow(false) },
      { id: 'icon-about-license', label: '제작자 · 라이선스', action: () => openAboutAndLicenseWindow('creator') }
    ]
  }
];

function openDesktopFolderWindow(group) {
  if (!group) return;
  let winEl = document.getElementById(group.winId);
  if (!winEl) {
    winEl = document.createElement('div');
    winEl.id = group.winId;
    winEl.className = 'floating-win';
    winEl.dataset.winTitle = `C:\\DESKTOP\\${group.label}`;
    winEl.dataset.dynamic = 'true';

    winEl.innerHTML = `
      <div class="win-titlebar draggable">
        <div class="win-title-left" style="display:flex;align-items:center;gap:6px;">
          <span style="display:inline-flex;width:16px;height:16px;align-items:center;justify-content:center;">${getWin95FolderIconSvg(group.accent)}</span>
          <span>C:\\DESKTOP\\${group.label}</span>
        </div>
        <div class="win-ctrl-btns">
          <button type="button" class="win-ctrl-btn" data-action="minimize" data-target="${group.winId}" title="최소화">_</button>
          <button type="button" class="win-ctrl-btn" data-action="close" data-target="${group.winId}" title="닫기">X</button>
        </div>
      </div>
      <div class="win-body" style="padding:8px;">
        <div class="wm-folder-grid"></div>
        <div style="margin-top:6px;font-size:0.72rem;color:#333;font-weight:800;display:flex;justify-content:space-between;">
          <span>${group.resolvedItems.length}개 항목</span>
          <span>MY-ARCHIVE 95 FOLDER</span>
        </div>
      </div>
    `;

    const grid = winEl.querySelector('.wm-folder-grid');
    group.resolvedItems.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wm-folder-item';
      btn.innerHTML = `
        <span class="wm-folder-item-art">${item.svg}</span>
        <span>${item.label}</span>
      `;
      if (item.id === 'icon-sec-ret') {
        bindSecRetHoverTooltipEvents(btn);
      }
      bindSingleTapActivation(btn, () => {
        hideSecRetHoverTooltip();
        if (typeof playRetroTone === 'function') playRetroTone('open');
        item.action();
      });
      grid.appendChild(btn);
    });

    (document.getElementById('dynamic-windows-container') || document.body).appendChild(winEl);
    const bounds = getWindowCoordinateBounds(winEl);
    const initLeft = Math.max(16, Math.round((window.innerWidth - Math.min(430, window.innerWidth - 28)) / 2));
    const initTop = Math.max(bounds.minTop + 12, Math.min(bounds.maxTop, Math.round((bounds.viewportHeight - 320) / 2) - bounds.parentTop));
    winEl.style.cssText = `width:min(430px, calc(100vw - 24px)); left:${initLeft}px; top:${initTop}px;`;
    enableWindowDrag(winEl);
  }

  openWindow(group.winId);
}

function injectDesktopWidgetIcons() {
  const sampleIcon =
    document.getElementById('icon-jukebox') ||
    document.getElementById('icon-main') ||
    document.getElementById('icon-calendar');
  const iconContainer = sampleIcon ? sampleIcon.parentElement : document.querySelector('.desktop-icons, .icon-grid');

  if (!iconContainer) return;

  const sampleTag = sampleIcon ? sampleIcon.tagName.toLowerCase() : 'button';
  const sampleClass = sampleIcon ? sampleIcon.className : 'desk-icon desktop-icon';

  const secRetHeroSvg =
    window.GamePackModules?.secretSprites?.hero?.idle ||
    `
      <svg width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <path fill="#111111" d="M6 1h4v2h2v2h-1v2h2v3h-1v2h1v3H3v-3h1v-2H3V7h2V5H4V3h2V1z"/>
        <path fill="#05d9e8" d="M7 2h2v2H7V2zm-1 3h4v2H6V5z"/>
        <path fill="#ffe600" d="M7 5h2v1H7V5z"/>
        <path fill="#1e90ff" d="M5 7h6v5H5V7z"/>
        <path fill="#00f5d4" d="M4 13h3v1H4v-1zm5 0h3v1H9v-1z"/>
      </svg>`;

  const fallbackSvgs = {
    'icon-cdplayer': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <circle cx="16" cy="17" r="11" fill="#e4e4e4" stroke="#111111" stroke-width="2"/>
        <polygon points="16,17 9,10 14,7" fill="#48dbfb"/>
        <polygon points="16,17 23,24 18,27" fill="#ff9ff3"/>
        <circle cx="16" cy="17" r="4" fill="#ffffff" stroke="#111111" stroke-width="2"/>
        <path d="M21 4h6v10h-2V7h-2v8a2.5 2.5 0 1 1-2-2.4V4z" fill="#111111"/>
      </svg>`,
    'icon-mood-music': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="4" y="5" width="24" height="22" fill="#ffd83b" stroke="#111111" stroke-width="2"/>
        <circle cx="11" cy="13" r="2" fill="#111111"/>
        <circle cx="21" cy="13" r="2" fill="#111111"/>
        <path d="M10 19q6 5 12 0" fill="none" stroke="#111111" stroke-width="2"/>
        <path d="M23 3h6v8h-2V5h-2v6a2 2 0 1 1-2-2V3z" fill="#ff2e55"/>
      </svg>`,
    'icon-clock': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" fill="#ffd83b" stroke="#111111" stroke-width="2"/>
        <rect x="7" y="7" width="18" height="18" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>
        <rect x="15" y="9" width="2" height="8" fill="#111111"/>
        <rect x="15" y="15" width="7" height="2" fill="#d63031"/>
      </svg>`,
    'icon-sec-ret': secRetHeroSvg,
    'icon-libteacher-interview': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" fill="#ffd83b" stroke="#111111" stroke-width="2"/>
        <rect x="7" y="7" width="18" height="5" fill="#000080"/>
        <rect x="8" y="15" width="16" height="2" fill="#111111"/>
        <rect x="8" y="19" width="12" height="2" fill="#111111"/>
        <rect x="8" y="23" width="9" height="2" fill="#008080"/>
      </svg>`,
    'icon-print95': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="8" y="3" width="16" height="8" fill="#ffffff" stroke="#111111" stroke-width="2"/>
        <rect x="4" y="10" width="24" height="12" fill="#c0c0c0" stroke="#111111" stroke-width="2"/>
        <rect x="21" y="13" width="3" height="3" fill="#00cc44"/>
        <rect x="8" y="18" width="16" height="11" fill="#fffef7" stroke="#111111" stroke-width="2"/>
        <rect x="11" y="21" width="10" height="1.5" fill="#111111"/>
        <rect x="11" y="24" width="7" height="1.5" fill="#111111"/>
      </svg>`,
    'icon-setup-backup': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="4" y="4" width="24" height="24" fill="#008080" stroke="#111111" stroke-width="2"/>
        <rect x="8" y="4" width="16" height="9" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>
        <rect x="17" y="6" width="4" height="5" fill="#111111"/>
        <rect x="7" y="16" width="18" height="10" fill="#ffe600" stroke="#111111" stroke-width="1.5"/>
        <rect x="10" y="19" width="12" height="2" fill="#111111"/>
        <rect x="10" y="22" width="8" height="2" fill="#000080"/>
      </svg>`,
    'icon-about-license': `
      <svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="5" y="3" width="22" height="26" fill="#ffffff" stroke="#111111" stroke-width="2"/>
        <rect x="5" y="3" width="22" height="6" fill="#000080"/>
        <rect x="9" y="13" width="14" height="2" fill="#111111"/>
        <rect x="9" y="17" width="14" height="2" fill="#111111"/>
        <rect x="9" y="21" width="9" height="2" fill="#008080"/>
        <rect x="20" y="20" width="4" height="5" fill="#ffd83b" stroke="#111111" stroke-width="1"/>
      </svg>`
  };

  const allDomIcons = Array.from(iconContainer.querySelectorAll('.desk-icon, .desktop-icon, button, a'));
  const findDomIconByIdOrLabel = (id, label) => {
    const byId = document.getElementById(id);
    if (byId && iconContainer.contains(byId)) return byId;
    const norm = label.replace(/\s+/g, '').toUpperCase();
    return allDomIcons.find(el => (el.textContent || '').replace(/\s+/g, '').toUpperCase() === norm) || null;
  };

  DESKTOP_FOLDER_GROUPS.forEach(group => {
    group.resolvedItems = [];
    group.items.forEach(item => {
      const domEl = findDomIconByIdOrLabel(item.id, item.label);
      let svgHtml = fallbackSvgs[item.id] || getWin95FolderIconSvg(group.accent);
      if (domEl) {
        const art = domEl.querySelector('.desk-icon-box, .desktop-icon-art, svg');
        if (art) {
          svgHtml = art.tagName.toLowerCase() === 'svg' ? art.outerHTML : art.innerHTML;
        }
        domEl.classList.add('wm-grouped-away');
      }
      group.resolvedItems.push({
        ...item,
        svg: svgHtml
      });
    });

    if (!document.getElementById(group.id)) {
      const folderBtn = document.createElement(sampleTag);
      if (sampleTag === 'button') folderBtn.type = 'button';
      folderBtn.id = group.id;
      folderBtn.className = sampleClass;
      folderBtn.title = `${group.label} (${group.resolvedItems.length}개 항목)`;
      folderBtn.innerHTML = `
        <span class="desktop-icon-art">${getWin95FolderIconSvg(group.accent)}</span>
        <span class="desktop-icon-label">${group.label}</span>
      `;
      bindSingleTapActivation(folderBtn, () => {
        if (typeof playRetroTone === 'function') playRetroTone('open');
        openDesktopFolderWindow(group);
      });
      iconContainer.appendChild(folderBtn);
    }
  });

  if (!document.getElementById('icon-recycle-bin')) {
    const binInitialCount = (window.RecycleBinApp?.getItems?.() || []).length;
    const binBtn = document.createElement(sampleTag);
    if (sampleTag === 'button') binBtn.type = 'button';
    binBtn.id = 'icon-recycle-bin';
    binBtn.className = sampleClass;
    binBtn.title = 'RECYCLE.BIN — 삭제한 감상 기록 임시 보관 및 복원';
    binBtn.innerHTML = `
      <span class="desktop-icon-art">${getRecycleBinIconSvg(binInitialCount > 0)}</span>
      <span class="desktop-icon-label">${binInitialCount > 0 ? `RECYCLE.BIN (${binInitialCount})` : 'RECYCLE.BIN'}</span>
    `;
    bindSingleTapActivation(binBtn, () => {
      if (typeof playRetroTone === 'function') playRetroTone('open');
      window.openRecycleBinWindow?.();
    });
    iconContainer.appendChild(binBtn);
  }

  // 바탕화면에 직접 노출된 기존 아이콘들도 단일 탭 실행 보장
  iconContainer.querySelectorAll('.desk-icon:not(.wm-grouped-away), .desktop-icon:not(.wm-grouped-away)').forEach(el => {
    if (el.id && (el.id.startsWith('folder-') || el.id === 'icon-recycle-bin')) return;
    if (el.dataset.singleTapBound === 'true') return;
    el.dataset.singleTapBound = 'true';
    let touchMoved = false;
    let lastTouchAt = 0;
    el.addEventListener('touchstart', () => { touchMoved = false; }, { passive: true });
    el.addEventListener('touchmove', () => { touchMoved = true; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (touchMoved) return;
      lastTouchAt = Date.now();
      e.preventDefault();
      e.stopPropagation();
      el.click();
    });
    el.addEventListener('click', e => {
      if (Date.now() - lastTouchAt < 450) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  });
}

function injectAboutMenuItems() {
  const existingMenuBtn = document.getElementById('mnu-open-about-license');
  if (existingMenuBtn && !existingMenuBtn.dataset.bound) {
    existingMenuBtn.dataset.bound = 'true';
    existingMenuBtn.addEventListener('click', () => openAboutAndLicenseWindow('creator'));
  }

  const extraMenuEntries = [
    {
      mnuId: 'mnu-open-print95',
      smId: 'sm-print95',
      label: 'PRINT95.EXE (인쇄 미리보기)...',
      action: () => window.openPrint95Window?.()
    },
    {
      mnuId: 'mnu-open-setup-backup',
      smId: 'sm-setup-backup',
      label: 'SETUP.EXE (데이터 백업 마법사)...',
      action: () => window.openSetupBackupWindow?.()
    },
    {
      mnuId: 'mnu-open-recycle-bin',
      smId: 'sm-recycle-bin',
      label: 'RECYCLE.BIN (휴지통)...',
      action: () => window.openRecycleBinWindow?.()
    },
    {
      mnuId: 'mnu-open-libteacher-interview',
      smId: 'sm-libteacher-interview',
      label: '사서교사 임용 면접...',
      action: () => openLibTeacherInterviewWindow(false)
    },
    {
      mnuId: 'mnu-open-about-license',
      smId: 'sm-about-license',
      label: '제작자 및 라이선스 정보...',
      action: () => openAboutAndLicenseWindow('creator')
    }
  ];

  const dropdownLists = document.querySelectorAll(
    '.top-menubar .menu-dropdown, .menubar .menu-dropdown, .win-menubar .menu-dropdown, .menu-list, [role="menu"]'
  );
  const targetDropdown = dropdownLists.length ? dropdownLists[dropdownLists.length - 1] : null;

  if (targetDropdown && !document.getElementById('mnu-open-about-license')) {
    const sampleItem = targetDropdown.querySelector('button, a, .menu-item, li');
    const sep = document.createElement('div');
    sep.style.cssText = 'height:1px;background:#808080;border-bottom:1px solid #ffffff;margin:4px 2px;';
    targetDropdown.appendChild(sep);

    extraMenuEntries.forEach(entry => {
      if (document.getElementById(entry.mnuId)) return;
      const mnuBtn = document.createElement(sampleItem && sampleItem.tagName.toLowerCase() === 'a' ? 'a' : 'button');
      if (mnuBtn.tagName.toLowerCase() === 'button') mnuBtn.type = 'button';
      if (mnuBtn.tagName.toLowerCase() === 'a') mnuBtn.href = `#${entry.mnuId}`;
      mnuBtn.id = entry.mnuId;
      if (sampleItem && sampleItem.className) mnuBtn.className = sampleItem.className;
      mnuBtn.textContent = entry.label;
      mnuBtn.addEventListener('click', e => {
        e.preventDefault();
        entry.action();
      });
      targetDropdown.appendChild(mnuBtn);
    });
  }

  const startMenuList = document.querySelector('#start-menu .start-menu-items, #start-menu-list, .start-menu-list');
  if (startMenuList) {
    extraMenuEntries.forEach(entry => {
      if (document.getElementById(entry.smId)) return;
      const smBtn = document.createElement('button');
      smBtn.type = 'button';
      smBtn.id = entry.smId;
      smBtn.className = 'start-menu-item';
      smBtn.textContent = entry.label.replace(/\.\.\.$/, '');
      smBtn.addEventListener('click', () => {
        document.getElementById('start-menu')?.classList.add('hidden');
        entry.action();
      });
      startMenuList.appendChild(smBtn);
    });
  }
}

// ============================================================
// 4. 바탕화면 테마, CRT 효과, 시스템 시계, BSOD 및 창 런처 바인딩
// ============================================================
function applyTheme(themeName, persist = true) {
  const safeTheme = String(themeName || 'teal').trim() || 'teal';
  document.body.classList.remove(...ALL_DESKTOP_THEMES);
  document.body.classList.add(`theme-${safeTheme}`);

  if (persist && typeof loadLocalCache === 'function' && typeof saveLocalCache === 'function' && typeof STORAGE_KEYS !== 'undefined') {
    const prefs = loadLocalCache(STORAGE_KEYS.PREFS, { theme: 'teal', crt: false, soundEnabled: true }) || {};
    prefs.theme = safeTheme;
    saveLocalCache(STORAGE_KEYS.PREFS, prefs);
  }
}

function applyCrtOverlayState(enabled) {
  const crtEnabled = Boolean(enabled);
  const crtEl = document.getElementById('crt-overlay');
  if (crtEl) {
    crtEl.classList.toggle('hidden', !crtEnabled);
    crtEl.style.display = crtEnabled ? 'block' : 'none';
  }
  const topChk = document.getElementById('chk-crt');
  if (topChk) topChk.checked = crtEnabled;
  const dispChk = document.getElementById('chk-crt-scanline');
  if (dispChk) dispChk.checked = crtEnabled;
}

function applyDesktopPreferences() {
  const prefs = (typeof loadLocalCache === 'function' && typeof STORAGE_KEYS !== 'undefined')
    ? (loadLocalCache(STORAGE_KEYS.PREFS, { theme: 'teal', crt: false, soundEnabled: true }) || {})
    : { theme: 'teal', crt: false, soundEnabled: true };

  applyTheme(prefs.theme || 'teal', false);
  applyCrtOverlayState(Boolean(prefs.crt));
}

function updateTaskbarClock() {
  const el = document.getElementById('taskbar-clock');
  if (!el) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  el.textContent = `${hh}:${mm}`;
}

function triggerBsodEasterEgg() {
  applyWindowManagerResponsiveStyle();
  if (typeof playRetroTone === 'function') playRetroTone('boom');
  const existing = document.getElementById('win95-bsod');
  if (existing) existing.remove();

  const bsod = document.createElement('div');
  bsod.id = 'win95-bsod';
  bsod.className = 'win95-bsod';
  bsod.style.cssText = 'position:fixed;inset:0;background:#0000aa;color:#ffffff;font-family:monospace;z-index:20000;display:flex;align-items:center;justify-content:center;padding:clamp(18px, 4vw, 44px);cursor:pointer;overflow-y:auto;';
  bsod.innerHTML = `
    <div style="max-width:620px;width:100%;padding:clamp(12px, 3vw, 24px);line-height:1.7;word-break:keep-all;">
      <div style="background:#c0c0c0;color:#0000aa;display:inline-block;padding:3px 10px;font-weight:900;margin-bottom:18px;">MY-ARCHIVE 95 OS</div>
      <p style="margin-bottom:14px;">치명적인 취향 과부하 예외 0E가 0028:C0011E36에서 발생했습니다. 현재 실행 중인 감상 기록은 중앙 Google Sheets 및 LocalStorage에 안전하게 보호되고 있습니다.</p>
      <p style="margin-bottom:14px;">* 화면의 아무 곳이나 클릭하거나 키보드의 아무 키나 누르면 데스크톱으로 복귀합니다.</p>
      <p style="text-align:center;margin-top:24px;">Press any key to continue _</p>
    </div>
  `;
  const closeBsod = () => {
    bsod.remove();
    document.removeEventListener('keydown', closeBsod);
  };
  bsod.addEventListener('click', closeBsod);
  document.addEventListener('keydown', closeBsod);
  document.body.appendChild(bsod);
}

const handleViewportResize = () => {
  syncWindowManagerViewportHeight();
  positionOpenMenubarDropdowns();
  document.querySelectorAll('.floating-win.open').forEach(clampWindowToViewport);
  const scr = document.getElementById('win95-screensaver');
  const canvas = document.getElementById('screensaver-canvas');
  if (scr && canvas && scr.style.display === 'block') {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
};

window.addEventListener('resize', handleViewportResize, { passive: true });
window.addEventListener('orientationchange', handleViewportResize, { passive: true });
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', handleViewportResize, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  syncWindowManagerViewportHeight();
  installSyncStatusIconWrapper();
  ensureAccountPopup();
  ensureSecRetHoverTooltip();
  applyDesktopPreferences();
  injectDesktopWidgetIcons();
  injectAboutMenuItems();
  bindPortfolioWindow();
  document.querySelectorAll('.floating-win').forEach(winEl => {
    enableWindowDrag(winEl);
    clampWindowToViewport(winEl);
  });
  syncTaskbar();
  updateTaskbarClock();
  setInterval(updateTaskbarClock, 15000);

  document.querySelectorAll('[data-theme-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeOpt, true);
      if (typeof playRetroTone === 'function') playRetroTone('click');
    });
  });

  document.getElementById('mnu-toggle-crt')?.addEventListener('click', () => {
    const prefs = loadLocalCache(STORAGE_KEYS.PREFS, { theme: 'teal', crt: false, soundEnabled: true });
    prefs.crt = !prefs.crt;
    saveLocalCache(STORAGE_KEYS.PREFS, prefs);
    applyCrtOverlayState(prefs.crt);
    if (typeof playRetroTone === 'function') playRetroTone('click');
  });

  document.getElementById('chk-crt')?.addEventListener('change', e => {
    const prefs = loadLocalCache(STORAGE_KEYS.PREFS, { theme: 'teal', crt: false, soundEnabled: true });
    prefs.crt = Boolean(e.target.checked);
    saveLocalCache(STORAGE_KEYS.PREFS, prefs);
    applyCrtOverlayState(prefs.crt);
    if (typeof playRetroTone === 'function') playRetroTone('click');
  });

  document.getElementById('mnu-toggle-sound')?.addEventListener('click', () => {
    const prefs = loadLocalCache(STORAGE_KEYS.PREFS, { theme: 'teal', crt: false, soundEnabled: true });
    prefs.soundEnabled = prefs.soundEnabled === false ? true : false;
    saveLocalCache(STORAGE_KEYS.PREFS, prefs);
    if (prefs.soundEnabled && typeof playRetroTone === 'function') playRetroTone('open');
    if (typeof showWin95MessageBox === 'function') {
      showWin95MessageBox('오디오 설정 — MY-ARCHIVE 95', prefs.soundEnabled ? '8비트 레트로 효과음이 활성화되었습니다.' : '8비트 레트로 효과음이 음소거되었습니다.', 'click');
    }
  });

  document.getElementById('mnu-trigger-bsod')?.addEventListener('click', triggerBsodEasterEgg);

  const bindLauncher = (selectors, winId) => {
    selectors.forEach(sel => {
      document.getElementById(sel)?.addEventListener('click', () => openWindow(winId));
    });
  };

  bindLauncher(['icon-calendar', 'mnu-open-calendar', 'sm-calendar'], 'win-calendar');
  bindLauncher(['icon-mood', 'mnu-open-mood', 'sm-mood'], 'win-mood');
  bindLauncher(['icon-quiz', 'mnu-open-quiz', 'sm-quiz'], 'win-quiz');
  bindLauncher(['icon-timeline', 'mnu-open-timeline', 'sm-timeline'], 'win-timeline');
  bindLauncher(['icon-stamp', 'mnu-open-stamp', 'sm-stamp'], 'win-stamp');
  bindLauncher(['icon-mailbox', 'mnu-open-mailbox', 'sm-mailbox'], 'win-mailbox');
  bindLauncher(['icon-jukebox', 'mnu-open-jukebox'], 'win-jukebox');
  bindLauncher(['icon-visualizer', 'mnu-open-visualizer'], 'win-visualizer');
  bindLauncher(['icon-gamepack', 'mnu-open-gamepack'], 'win-gamepack');

  const trayJukeboxBtn = document.getElementById('tray-jukebox-mini');
  if (trayJukeboxBtn) {
    trayJukeboxBtn.title = '주크박스 미니 위젯 열기/닫기';
    trayJukeboxBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      toggleMiniJukeboxWidget();
    });
  }

  ['mnu-open-print95', 'sm-print95'].forEach(sel => {
    const el = document.getElementById(sel);
    if (el && !el.dataset.bound) {
      el.dataset.bound = 'true';
      el.addEventListener('click', () => window.openPrint95Window?.());
    }
  });

  ['mnu-open-recycle-bin', 'sm-recycle-bin'].forEach(sel => {
    const el = document.getElementById(sel);
    if (el && !el.dataset.bound) {
      el.dataset.bound = 'true';
      el.addEventListener('click', () => window.openRecycleBinWindow?.());
    }
  });

  ['mnu-open-setup-backup', 'sm-setup-backup'].forEach(sel => {
    const el = document.getElementById(sel);
    if (el && !el.dataset.bound) {
      el.dataset.bound = 'true';
      el.addEventListener('click', () => window.openSetupBackupWindow?.());
    }
  });

  ['mnu-open-libteacher-interview', 'sm-libteacher-interview'].forEach(sel => {
    const el = document.getElementById(sel);
    if (el && !el.dataset.bound) {
      el.dataset.bound = 'true';
      el.addEventListener('click', () => openLibTeacherInterviewWindow(false));
    }
  });

  ['mnu-open-cdplayer', 'sm-cdplayer'].forEach(sel => {
    document.getElementById(sel)?.addEventListener('click', () => {
      window.Win95Widgets?.openCdPlayer?.();
    });
  });

  ['mnu-open-mood-music', 'sm-mood-music'].forEach(sel => {
    document.getElementById(sel)?.addEventListener('click', () => {
      window.Win95Widgets?.openMoodMusic?.();
    });
  });

  ['mnu-open-clock', 'sm-clock', 'taskbar-clock'].forEach(sel => {
    const el = document.getElementById(sel);
    if (!el) return;
    if (sel === 'taskbar-clock') {
      el.style.cursor = 'pointer';
      el.title = '클릭하여 Clock 95 위젯 열기';
    }
    el.addEventListener('click', () => {
      window.Win95Widgets?.openClock?.();
    });
  });

  ['mnu-open-calendar-widget', 'sm-calendar-widget'].forEach(sel => {
    document.getElementById(sel)?.addEventListener('click', () => {
      window.Win95Widgets?.openCalendar?.();
    });
  });
});

// ============================================================
// 5. Windows 95 작업 관리자 (Ctrl+Alt+Delete) & 화면 보호기
// ============================================================
function openTaskManager() {
  openWindow('win-taskmgr');
  renderTaskManagerList();
}

function renderTaskManagerList() {
  const listBox = document.getElementById('taskmgr-list');
  if (!listBox) return;
  const openWins = Array.from(document.querySelectorAll('.floating-win.open'));
  if (openWins.length === 0) {
    listBox.innerHTML = '<div style="padding:12px;color:#555;font-size:0.8rem;">현재 실행 중인 응용 프로그램이 없습니다.</div>';
    return;
  }
  listBox.innerHTML = openWins.map(w => {
    const title = sanitizeRetroWindowTitle(w.dataset.winTitle || w.id) || w.id;
    const status = w.classList.contains('minimized') ? '최소화됨' : '응답 중';
    return `
      <div class="taskmgr-row" data-win-id="${esc(w.id)}">
        <span><b>${esc(title)}</b></span>
        <span style="font-size:0.74rem;color:#006600;font-weight:800;">[${status}]</span>
        <div style="display:flex;gap:4px;">
          <button type="button" class="btn95 sm" data-tm-focus="${esc(w.id)}" style="padding:4px 8px;font-size:0.72rem;">전환</button>
          <button type="button" class="btn95 pink sm" data-tm-kill="${esc(w.id)}" style="padding:4px 8px;font-size:0.72rem;">작업 끝내기</button>
        </div>
      </div>
    `;
  }).join('');

  listBox.querySelectorAll('[data-tm-focus]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.tmFocus);
      if (target) focusWindow(target);
    });
  });

  listBox.querySelectorAll('[data-tm-kill]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeWindow(btn.dataset.tmKill);
      renderTaskManagerList();
    });
  });
}

let screensaverAnimId = null;

function startWin95Screensaver() {
  const scr = document.getElementById('win95-screensaver');
  const canvas = document.getElementById('screensaver-canvas');
  if (!scr || !canvas) return;

  scr.style.display = 'block';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  const colors = ['#ff4b4b', '#4be36a', '#4ba3ff', '#ffd83b', '#ff9f43', '#a29bfe'];
  const sprites = Array.from({ length: 14 }, (_, i) => ({
    x: Math.random() * Math.max(10, canvas.width - 96),
    y: Math.random() * Math.max(10, canvas.height - 50),
    vx: (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 2.2),
    vy: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 2.0),
    color: colors[i % colors.length],
    label: i % 2 === 0 ? 'ARCHIVE 95' : 'WIN95 OS'
  }));

  const stopScreensaver = () => {
    if (screensaverAnimId) {
      cancelAnimationFrame(screensaverAnimId);
      screensaverAnimId = null;
    }
    scr.style.display = 'none';
    document.removeEventListener('keydown', stopScreensaver);
  };

  scr.onclick = stopScreensaver;
  document.addEventListener('keydown', stopScreensaver);

  const loop = () => {
    if (scr.style.display === 'none') return;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    sprites.forEach(s => {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x <= 0 || s.x + 96 >= canvas.width) s.vx *= -1;
      if (s.y <= 0 || s.y + 34 >= canvas.height) s.vy *= -1;

      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, 96, 34);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(s.x, s.y, 96, 34);
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.label, s.x + 48, s.y + 21);
    });

    screensaverAnimId = requestAnimationFrame(loop);
  };
  screensaverAnimId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.altKey && (e.key === 'Delete' || e.key === 'Backspace')) {
    e.preventDefault();
    openTaskManager();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mnu-open-taskmgr')?.addEventListener('click', openTaskManager);
  document.getElementById('mnu-start-screensaver')?.addEventListener('click', startWin95Screensaver);
  document.getElementById('btn-tm-refresh')?.addEventListener('click', renderTaskManagerList);
  document.getElementById('btn-tm-reboot')?.addEventListener('click', () => {
    closeWindow('win-taskmgr');
    if (typeof startBiosBootSequence === 'function') startBiosBootSequence();
  });
});

window.focusWindow = focusWindow;
window.openWindow = openWindow;
window.closeWindow = closeWindow;
window.minimizeWindow = minimizeWindow;
window.syncTaskbar = syncTaskbar;
window.enableWindowDrag = enableWindowDrag;
window.applyTheme = applyTheme;
window.triggerBsodEasterEgg = triggerBsodEasterEgg;
window.openTaskManager = openTaskManager;
window.startWin95Screensaver = startWin95Screensaver;
window.openAboutAndLicenseWindow = openAboutAndLicenseWindow;
window.openPortfolioWindow = openPortfolioWindow;
window.openLibTeacherInterviewWindow = openLibTeacherInterviewWindow;
window.openSecRetWindow = openSecRetWindow;
window.clampWindowToViewport = clampWindowToViewport;
window.applyAccountSwitch = applyAccountSwitch;
window.openAccountSwitcherModalOrPrompt = openAccountSwitcherModalOrPrompt;
window.performAccountLogout = performAccountLogout;
window.toggleMiniJukeboxWidget = toggleMiniJukeboxWidget;
