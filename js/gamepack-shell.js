// ============================================================
// MY-ARCHIVE 95 OS — Retro Mini-Game Pack Shell (GAMEPACK95.EXE)
// Unified Points Economy & 1995 PC-Comm / Win95 Terminal Edition
// ============================================================

window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
window.__MOD_VERSIONS.gamepack = 'v2026.12.09-gamepack-unified-points';

window.GamePackModules = window.GamePackModules || {};

const GP_RESPONSIVE_STYLE_ID = 'myarchive95-gamepack-responsive-style';

// 미니게임 종목별 기본 포인트 보상 기준 (하위 모듈 공용 참조)
const GAMEPACK_POINT_REWARDS = {
  SOLITAIRE_CLEAR: 120,
  MINE_CLEAR: 80,
  YUT_WIN: 100,
  HILO_STREAK_UNIT: 15,
  SECRET_STAGE_UNIT: 20
};

let activeGameTab = 'solitaire';
let cleanupActiveGame = null;

// 1995년 16x16 도트 픽셀 SVG 아이콘 (이모지 미사용)
const GAMEPACK_PIXEL_ICONS = {
  mine: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M7 1h2v2h2v1h1v2h2v2h-2v2h-1v1H9v2H7v-2H5v-1H4V8H2V6h2V4h1V3h2V1z"/>
      <path fill="#000000" d="M3 2h2v2H3V2zm8 0h2v2h-2V2zM3 10h2v2H3v-2zm8 0h2v2h-2v-2z"/>
      <path fill="#ffffff" d="M6 5h2v2H6V5z"/>
    </svg>`,
  flag: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#ff0000" d="M4 2h5v1h2v2H9v1H4V2z"/>
      <path fill="#000000" d="M8 6h1v6H8V6zM5 12h7v1H5v-1zM4 13h9v2H4v-2z"/>
    </svg>`,
  star: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M7 1h2v3h5v2h-2v2h1v5h-2v-1H9v-1H7v1H5v1H3V8h1V6H2V4h5V1z"/>
      <path fill="#ffd83b" d="M7 2h2v3h4v1h-2v2h1v4h-2v-1H9v-1H7v1H6v1H4V8h1V6H3V5h4V2z"/>
    </svg>`,
  trophy: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M4 1h8v2h2v4h-2v1h-2v2H9v2h3v2H4v-2h3v-2H6V8H4V7H2V3h2V1z"/>
      <path fill="#ffd83b" d="M5 2h6v5H9v2H7V7H5V2zM3 4h1v2H3V4zm9 0h1v2h-1V4zM5 12h6v1H5v-1z"/>
    </svg>`,
  yutStick: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#111111" d="M6 1h4v14H6V1z"/>
      <path fill="#f5deb3" d="M7 2h2v12H7V2z"/>
      <path fill="#b8860b" d="M7 5h2v1H7V5zm0 5h2v1H7v-1z"/>
    </svg>`,
  nodeDot: `
    <svg width="10" height="10" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
      <rect x="2" y="1" width="4" height="6" fill="#6d4c2f"/>
      <rect x="1" y="2" width="6" height="4" fill="#8d6542"/>
      <rect x="3" y="3" width="2" height="2" fill="#fff3c4"/>
    </svg>`,
  nodeStar: `
    <svg width="12" height="12" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
      <rect x="3" y="0" width="2" height="8" fill="#d63031"/>
      <rect x="0" y="3" width="8" height="2" fill="#d63031"/>
      <rect x="2" y="2" width="4" height="4" fill="#ffd83b"/>
    </svg>`,
  nodeGoal: `
    <svg width="12" height="12" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
      <rect x="1" y="1" width="2" height="6" fill="#111111"/>
      <rect x="3" y="1" width="4" height="3" fill="#008000"/>
    </svg>`,
  tokenPlayer: `
    <svg width="12" height="12" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
      <rect x="2" y="1" width="4" height="6" fill="#111111"/>
      <rect x="1" y="2" width="6" height="4" fill="#1e90ff"/>
      <rect x="3" y="2" width="2" height="2" fill="#b8ecff"/>
    </svg>`,
  tokenAi: `
    <svg width="12" height="12" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0;">
      <rect x="2" y="1" width="4" height="6" fill="#111111"/>
      <rect x="1" y="2" width="6" height="4" fill="#ff4757"/>
      <rect x="3" y="2" width="2" height="2" fill="#ffd1d6"/>
    </svg>`
};

function getGamePackUser() {
  if (typeof window.getCurrentUser === 'function') {
    return window.getCurrentUser();
  }
  return window.currentOsUser || { username: '문태양', role: 'owner', points: 10000 };
}

function isGuestGamePackUser(userObj) {
  const me = userObj || getGamePackUser();
  if (!me) return true;
  const role = String(me.role || '').trim().toLowerCase();
  const uname = String(me.username || '').trim();
  return role === 'public' || uname === '' || uname === '공용';
}

function getGamePackPoints() {
  const me = getGamePackUser();
  if (isGuestGamePackUser(me)) return 0;
  if (typeof window.getUserPoints === 'function') {
    return Number(window.getUserPoints(me.username)) || 0;
  }
  return Number(me?.points ?? 10000) || 0;
}

function formatGamePackPt(val) {
  const num = Math.round((Number(val) || 0) * 100) / 100;
  if (Math.abs(num - Math.round(num)) >= 0.005) {
    return `${num.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} pt`;
  }
  return `${Math.round(num).toLocaleString('ko-KR')} pt`;
}

function setGamePackStatus(msg, isError = false) {
  const el = document.getElementById('gp-status-line');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isError ? '#ff7675' : '#48dbfb';
}

function refreshGamePackPointsHud() {
  const me = getGamePackUser();
  const isGuest = isGuestGamePackUser(me);
  const badge = document.getElementById('gp-user-points-val');
  if (badge) {
    badge.textContent = isGuest ? '비로그인(미적립)' : formatGamePackPt(getGamePackPoints());
  }
}

function awardGamePackPoints(amount, reason = '미니게임 보상') {
  const delta = Math.round((Number(amount) || 0) * 100) / 100;
  if (delta === 0) return { ok: false, message: '변동 포인트가 0입니다.' };

  const me = getGamePackUser();
  if (isGuestGamePackUser(me)) {
    const msg = '[GUEST] 공용 단말기(비로그인) 상태에서는 게임 포인트가 적립되지 않습니다.';
    setGamePackStatus(msg, true);
    return { ok: false, message: msg };
  }

  if (typeof window.awardArchivePoints === 'function') {
    const res = window.awardArchivePoints(delta, reason, me.username);
    refreshGamePackPointsHud();
    if (res?.ok) {
      if (delta > 0) safePlayGameTone('open');
      setGamePackStatus(`[전산정산] ${reason}: ${delta > 0 ? '+' : ''}${formatGamePackPt(delta)} (잔액: ${formatGamePackPt(res.points)})`);
    } else if (res?.message) {
      setGamePackStatus(res.message, true);
    }
    return res;
  }

  return { ok: false, message: '통합 포인트 전산 모듈이 로드되지 않았습니다.' };
}

function spendGamePackPoints(amount, reason = '미니게임 참가비') {
  const cost = Math.abs(Math.round((Number(amount) || 0) * 100) / 100);
  if (cost <= 0) return { ok: true, points: getGamePackPoints() };
  return awardGamePackPoints(-cost, reason);
}

function applyGamePackResponsiveStyle() {
  if (document.getElementById(GP_RESPONSIVE_STYLE_ID)) return;
  const parent = document.head || document.documentElement;
  if (!parent) return;

  const style = document.createElement('style');
  style.id = GP_RESPONSIVE_STYLE_ID;
  style.textContent = `
    @keyframes gpPopIn {
      0% { transform: scale(0.92) translateY(2px); opacity: 0.65; }
      70% { transform: scale(1.03) translateY(-1px); opacity: 1; }
      100% { transform: scale(1) translateY(0); opacity: 1; }
    }
    @keyframes gpYutToss {
      0% { transform: translateY(0) rotate(0deg); }
      35% { transform: translateY(-7px) rotate(-6deg); }
      70% { transform: translateY(2px) rotate(4deg); }
      100% { transform: translateY(0) rotate(0deg); }
    }
    @keyframes gpPulseTarget {
      0%, 100% { box-shadow: inset 0 0 0 2px #d63031, 0 0 0 0 rgba(214, 48, 49, 0.35); }
      50% { box-shadow: inset 0 0 0 2px #d63031, 0 0 0 3px rgba(214, 48, 49, 0); }
    }
    .gp-anim-pop {
      animation: gpPopIn 0.22s steps(5, end);
    }
    .gp-anim-toss {
      animation: gpYutToss 0.34s steps(5, end);
    }
    .gp-yut-target {
      animation: gpPulseTarget 1.1s infinite;
    }
    .gp-sol-card {
      transition: transform 0.12s ease, background-color 0.12s ease, border-color 0.12s ease;
    }
    .gp-sol-card:active {
      transform: translateY(1px);
    }
    .gp-hud-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      background: #000080;
      color: #ffffff;
      border: 2px solid #111111;
      padding: 6px 8px;
      margin-bottom: 8px;
      font-family: var(--font-mono, "Consolas", monospace);
      font-size: 0.76rem;
    }
    .gp-hud-pt-pill {
      display: inline-block;
      background: #ffd83b;
      color: #111111;
      border: 1.5px solid #111111;
      padding: 1px 7px;
      font-weight: 900;
    }
    .gp-reward-strip {
      background: #fffdf2;
      border-top: 2px solid #808080;
      border-left: 2px solid #808080;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
      padding: 5px 8px;
      margin-bottom: 8px;
      font-size: 0.72rem;
      font-weight: 800;
      color: #222222;
      line-height: 1.4;
    }
    .gp-guest-notice {
      background: #fff3cd;
      border: 2px solid #111111;
      color: #111111;
      padding: 5px 8px;
      margin-bottom: 8px;
      font-size: 0.73rem;
      font-weight: 800;
    }
    .gp-status-bar {
      margin-top: 8px;
      padding: 5px 8px;
      background: #111111;
      color: #48dbfb;
      font-family: var(--font-mono, "Consolas", monospace);
      font-size: 0.72rem;
      font-weight: 800;
    }
    #gamepack-body .gp-tab-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
    }
    #gamepack-body .gp-tab-bar .pill-btn {
      flex: 1 1 auto;
      min-width: 104px;
      text-align: center;
      box-sizing: border-box;
    }
    #gamepack-stage {
      min-width: 0;
      box-sizing: border-box;
      overflow-x: hidden;
    }
    #gamepack-stage .box-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
    }
    .gp-sol-top-grid,
    .gp-sol-tab-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 5px;
    }
    .gp-sol-top-grid {
      margin-bottom: 10px;
    }
    .gp-sol-tab-grid {
      align-items: start;
      min-height: 220px;
    }
    .gp-sol-facedown {
      height: 15px;
      background: repeating-linear-gradient(
        45deg,
        #000080,
        #000080 3px,
        #1e40af 3px,
        #1e40af 6px
      );
      border: 1.5px solid #111;
      border-radius: 2px;
      box-sizing: border-box;
    }
    .gp-sol-facedown + .gp-sol-facedown,
    .gp-sol-facedown + .gp-sol-card {
      margin-top: -5px;
    }
    .gp-sol-card + .gp-sol-card {
      margin-top: -12px;
    }
    .gp-mine-grid {
      display: grid;
      grid-template-columns: repeat(8, 34px);
      gap: 0;
      border: 2px solid #808080;
      background: #808080;
    }
    .gp-mine-cell {
      width: 34px;
      height: 34px;
      font-weight: 900;
      font-size: 0.9rem;
      font-family: var(--font-mono, Consolas, monospace);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      box-sizing: border-box;
    }
    .gp-yut-board {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 3px;
      background: #b99b62;
      border: 2.5px solid #111111;
      padding: 5px;
      margin-bottom: 10px;
      box-shadow: inset 0 0 0 2px #e6d2a2;
    }
    .gp-yut-footer-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
      gap: 8px;
    }
    .gp-hilo-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 12px;
    }
    @media (prefers-reduced-motion: reduce) {
      .gp-anim-pop,
      .gp-anim-toss,
      .gp-yut-target {
        animation: none !important;
      }
      .gp-sol-card {
        transition: none !important;
      }
    }
    @media (max-width: 768px) {
      #gamepack-body .gp-tab-bar .pill-btn {
        flex: 1 1 calc(33.33% - 6px);
        min-width: 0;
        font-size: 0.74rem;
        padding: 6px 6px;
      }
      .gp-yut-footer-grid {
        grid-template-columns: minmax(0, 1fr) !important;
      }
      .gp-yut-board {
        gap: 2px;
        padding: 3px;
      }
      .yut-board-cell {
        min-height: 44px !important;
        padding: 2px !important;
      }
    }
    @media (max-width: 600px) {
      .gp-sol-top-grid,
      .gp-sol-tab-grid {
        gap: 3px;
      }
      .gp-sol-top-grid > button,
      .gp-sol-top-grid > div {
        height: 46px !important;
        font-size: 0.72rem !important;
      }
      .gp-sol-card {
        height: 32px !important;
        font-size: 0.72rem !important;
        padding: 2px 3px !important;
      }
      .gp-sol-card + .gp-sol-card {
        margin-top: -10px;
      }
      .gp-mine-grid {
        grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
        width: 100%;
        max-width: 288px;
      }
      .gp-mine-cell {
        width: 100% !important;
        aspect-ratio: 1 / 1;
        height: auto !important;
        font-size: 0.8rem !important;
      }
      .gp-hilo-grid {
        grid-template-columns: minmax(0, 1fr) !important;
        gap: 8px;
      }
    }
  `;
  parent.appendChild(style);
}

function safePlayGameTone(type) {
  if (typeof playRetroTone === 'function') {
    playRetroTone(type);
  }
}

function safeGameEsc(str) {
  if (typeof esc === 'function') return esc(str);
  return String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function getGameArchivePool() {
  if (typeof getMyVisibleArchiveItems === 'function') {
    return getMyVisibleArchiveItems();
  }
  return Array.isArray(window.archiveItems) ? window.archiveItems : [];
}

function setGameCleanup(fn) {
  cleanupActiveGame = typeof fn === 'function' ? fn : null;
}

function runGameCleanup() {
  if (typeof cleanupActiveGame === 'function') {
    cleanupActiveGame();
    cleanupActiveGame = null;
  }
}

const GAME_TABS = [
  { id: 'solitaire', label: '카드 솔리테어 95' },
  { id: 'mine', label: '지뢰찾기 95 (8x8)' },
  { id: 'yut', label: '레트로 윷놀이 vs AI' },
  { id: 'hilo', label: '작품 별점 하이로우' },
  { id: 'secret', label: 'SEC-RET 회귀방어' }
];

function launchActiveGame(tabId) {
  const stage = document.getElementById('gamepack-stage');
  if (!stage) return;

  runGameCleanup();

  const mod = window.GamePackModules && window.GamePackModules[tabId];
  if (mod && typeof mod.render === 'function') {
    mod.render({
      stage,
      icons: GAMEPACK_PIXEL_ICONS,
      playTone: safePlayGameTone,
      getArchivePool: getGameArchivePool,
      esc: safeGameEsc,
      setCleanup: setGameCleanup,
      awardPoints: awardGamePackPoints,
      spendPoints: spendGamePackPoints,
      getPoints: getGamePackPoints,
      rewards: GAMEPACK_POINT_REWARDS,
      setStatus: setGamePackStatus
    });
  } else {
    stage.innerHTML = `<div style="padding:20px;text-align:center;font-weight:800;">오락실 모듈(${safeGameEsc(tabId)})이 아직 적재되지 않았습니다.</div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyGamePackResponsiveStyle();
  window.addEventListener('window:opened', ev => {
    if (ev.detail && ev.detail.id === 'win-gamepack') {
      renderGamePackShell();
    }
  });
  window.addEventListener('window:closed', ev => {
    if (ev.detail && ev.detail.id === 'win-gamepack') {
      runGameCleanup();
    }
  });
  window.addEventListener('points:updated', () => {
    refreshGamePackPointsHud();
  });
  window.addEventListener('user:login', () => {
    const win = document.getElementById('win-gamepack');
    if (win && win.classList.contains('open')) renderGamePackShell();
  });
  window.addEventListener('auth:login', () => {
    const win = document.getElementById('win-gamepack');
    if (win && win.classList.contains('open')) renderGamePackShell();
  });
});

function renderGamePackShell() {
  applyGamePackResponsiveStyle();
  runGameCleanup();

  const body = document.getElementById('gamepack-body');
  if (!body) return;

  const me = getGamePackUser();
  const isGuest = isGuestGamePackUser(me);
  const ptsText = isGuest ? '비로그인(미적립)' : formatGamePackPt(getGamePackPoints());

  body.innerHTML = `
    <div class="gp-hud-bar">
      <div>
        <strong>GAMEPACK95.EXE</strong> · 접속자: <span style="color:#ffd83b;font-weight:900;">${safeGameEsc(me?.username || '공용')}</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span>가용 포인트: <span class="gp-hud-pt-pill" id="gp-user-points-val">${safeGameEsc(ptsText)}</span></span>
        <button type="button" class="btn95 sm" id="btn-gp-open-stonks" style="min-height:22px;padding:1px 7px;font-size:0.7rem;">증권단말기 이동</button>
      </div>
    </div>

    ${
      isGuest
        ? `<div class="gp-guest-notice">[GUEST] 현재 '공용' 단말기 비로그인 모드입니다. 미니게임 연습은 가능하나 승리 보상 포인트는 개인 계정 접속 시에만 적립됩니다.</div>`
        : ''
    }

    <div class="gp-reward-strip">
      ${GAMEPACK_PIXEL_ICONS.trophy} <strong>전산 포인트 보상 기준:</strong>
      솔리테어 완주 <strong>+${GAMEPACK_POINT_REWARDS.SOLITAIRE_CLEAR}pt</strong> ·
      지뢰찾기 소탕 <strong>+${GAMEPACK_POINT_REWARDS.MINE_CLEAR}pt</strong> ·
      윷놀이 승리 <strong>+${GAMEPACK_POINT_REWARDS.YUT_WIN}pt</strong> ·
      별점 하이로우 연승당 <strong>+${GAMEPACK_POINT_REWARDS.HILO_STREAK_UNIT}pt</strong> ·
      SEC-RET 방어 단계당 <strong>+${GAMEPACK_POINT_REWARDS.SECRET_STAGE_UNIT}pt</strong>
    </div>

    <div class="gp-tab-bar" role="tablist" aria-label="미니게임 선택">
      ${GAME_TABS.map(t => `
        <button type="button" class="pill-btn ${activeGameTab === t.id ? 'active' : ''}" data-gtab="${t.id}">${t.label}</button>
      `).join('')}
    </div>

    <div id="gamepack-stage" class="sunken-box"></div>

    <div class="gp-status-bar" id="gp-status-line">
      READY · 종목을 선택하여 플레이하십시오. 달성 보상은 통합 포인트 원장에 즉시 적립됩니다.
    </div>
  `;

  document.getElementById('btn-gp-open-stonks')?.addEventListener('click', () => {
    safePlayGameTone('click');
    if (window.Stonks95App && typeof window.Stonks95App.open === 'function') {
      window.Stonks95App.open();
    } else if (typeof openWindow === 'function') {
      openWindow('win-stonks');
    }
  });

  body.querySelectorAll('[data-gtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      safePlayGameTone('click');
      activeGameTab = btn.dataset.gtab;
      renderGamePackShell();
    });
  });

  launchActiveGame(activeGameTab);
}

window.renderGamePackShell = renderGamePackShell;
window.GAMEPACK_PIXEL_ICONS = GAMEPACK_PIXEL_ICONS;
window.GAMEPACK_POINT_REWARDS = GAMEPACK_POINT_REWARDS;
window.awardGamePackPoints = awardGamePackPoints;
window.spendGamePackPoints = spendGamePackPoints;
