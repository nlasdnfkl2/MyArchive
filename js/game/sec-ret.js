// ============================================================
// MY-ARCHIVE 95 OS — SEC-RET (1-Sec Turn Chess Return Defense + Leaderboard + Icon Patch)
// (Self-Explanatory Visual UI, RET Ghost Trail, Keyboard Shortcuts, Retro Scanline FX)
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.secRet = 'v2026.12.07-sec-ret-v7-os-synced';

  window.GamePackModules = window.GamePackModules || {};

  const DEFAULT_GAS_URL =
    'https://script.google.com/macros/s/AKfycbwH-hzWi2Z3_oTFt0PWBhzYMP10VEx4e-32E9EW7d5SMF2k_bwxQL0_3ONaQ8Ze3sdKUQ/exec';
  const LEADERBOARD_CACHE_KEY = 'myarchive95_secret_leaderboard_v1';
  const ICON_STYLE_ID = 'myarchive95-secret-icon-style';
  const SECRET_WIN_ID = 'win-sec-ret-exe';
  const SECRET_DESKTOP_BTN_ID = 'sec-ret-desktop-icon-btn';

  const BOARD_SIZE = 7;
  const MAX_LEVEL = 30;
  const MAX_DICE = 3;
  const STEP_MS = 240;
  const CHOICE_LEVELS = new Set([2, 3, 4, 5, 7, 9, 12, 15, 18, 20, 23, 27, 30]);

  const SECRET_EXE_ICON_SVG = `
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" style="display:block;shape-rendering:crispEdges;">
      <rect x="2" y="2" width="28" height="28" fill="#141824" stroke="#ffe600" stroke-width="2"/>
      <circle cx="16" cy="16" r="9" fill="none" stroke="#05d9e8" stroke-width="2"/>
      <line x1="16" y1="16" x2="16" y2="10" stroke="#ffe600" stroke-width="2"/>
      <line x1="16" y1="16" x2="21" y2="18" stroke="#ff2a6d" stroke-width="2"/>
      <rect x="13" y="3" width="6" height="3" fill="#ffe600"/>
    </svg>
  `;

  const FALLBACK_SPRITES = {
    hero: {
      idle: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" fill="#000080" stroke="#ffe600" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#05d9e8"/></svg>`,
      move: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" fill="#111" stroke="#39ff14" stroke-width="2"/><polygon points="9,8 17,12 9,16" fill="#ffe600"/></svg>`,
      retEcho: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" fill="none" stroke="#00f5d4" stroke-width="2" stroke-dasharray="3 2"/></svg>`
    },
    attacks: {
      rook: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><rect x="4" y="3" width="10" height="4" fill="#ff2a6d"/><rect x="6" y="7" width="6" height="6" fill="#ff2a6d"/><rect x="3" y="13" width="12" height="2" fill="#111"/></svg>`,
      bishop: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="9,2 14,9 9,16 4,9" fill="#a29bfe" stroke="#111" stroke-width="1.5"/></svg>`,
      knight: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M5 15V9l4-6 4 2-2 4h3v6H5z" fill="#ff9f43" stroke="#111" stroke-width="1.2"/></svg>`,
      queen: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="2,14 4,5 9,10 14,5 16,14" fill="#ffe600" stroke="#111" stroke-width="1.2"/></svg>`,
      retEchoStrike: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="6" fill="none" stroke="#00f5d4" stroke-width="2"/><circle cx="9" cy="9" r="2" fill="#00f5d4"/></svg>`,
      retRewindWave: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="11,3 4,9 11,15" fill="#39ff14" stroke="#111" stroke-width="1.2"/></svg>`
    },
    enemies: {
      pawn: `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="6" r="3.5" fill="#d63031"/><rect x="6" y="10" width="8" height="6" fill="#d63031"/></svg>`,
      knight: `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><polygon points="5,16 6,6 13,3 15,7 12,10 15,16" fill="#e17055"/></svg>`,
      bishop: `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><polygon points="10,2 15,10 10,18 5,10" fill="#6c5ce7"/></svg>`,
      rook: `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><rect x="5" y="4" width="10" height="12" fill="#2d3436" stroke="#ff7675" stroke-width="1.5"/></svg>`,
      boss: `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><rect x="3" y="3" width="14" height="14" fill="#6b0000" stroke="#ffe600" stroke-width="2"/><circle cx="10" cy="10" r="3" fill="#ffe600"/></svg>`
    },
    abilities: {
      clockSec: `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="#fff" stroke="#111" stroke-width="1.8"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="#111" stroke-width="1.8"/></svg>`,
      dice: `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="2" fill="#fff" stroke="#111" stroke-width="1.6"/><circle cx="5.5" cy="5.5" r="1.2" fill="#111"/><circle cx="10.5" cy="10.5" r="1.2" fill="#111"/></svg>`,
      multStat: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><rect x="2" y="2" width="14" height="14" fill="#ffeaa7" stroke="#111" stroke-width="1.5"/><text x="9" y="12" text-anchor="middle" font-size="9" font-weight="900" fill="#111">×</text></svg>`,
      levelJump: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="9,2 15,9 11,9 11,16 7,16 7,9 3,9" fill="#05d9e8" stroke="#111" stroke-width="1.2"/></svg>`,
      attackMod: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="9,2 16,15 9,12 2,15" fill="#ff2a6d" stroke="#111" stroke-width="1.2"/></svg>`,
      defenseMod: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="9,2 15,5 14,12 9,16 4,12 3,5" fill="#55efc4" stroke="#111" stroke-width="1.2"/></svg>`
    }
  };

  function getMergedSpriteBank() {
    const bank = (window.GamePackModules && window.GamePackModules.secretSprites) || {};
    return {
      hero: { ...FALLBACK_SPRITES.hero, ...(bank.hero || {}) },
      attacks: { ...FALLBACK_SPRITES.attacks, ...(bank.attacks || {}) },
      enemies: { ...FALLBACK_SPRITES.enemies, ...(bank.enemies || {}) },
      abilities: { ...FALLBACK_SPRITES.abilities, ...(bank.abilities || {}) }
    };
  }

  function wrapSprite(svgHtml, sizePx = 16) {
    if (!svgHtml) return '';
    return `<span class="sec-ret-sprite-slot" style="width:${sizePx}px;height:${sizePx}px;">${svgHtml}</span>`;
  }

  function ensureIconStyles() {
    if (document.getElementById(ICON_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = ICON_STYLE_ID;
    style.textContent = `
      .sec-ret-inline-icon,
      .sec-ret-sprite-slot {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        overflow: hidden;
        line-height: 0;
      }
      .sec-ret-inline-icon {
        width: 24px;
        height: 24px;
      }
      .sec-ret-inline-icon svg,
      .sec-ret-sprite-slot svg {
        display: block;
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
      }
      #${SECRET_WIN_ID} .win-body {
        overflow-x: hidden;
      }

      /* 레트로 CRT 스캔라인 & 비네트 */
      .sec-retro-stage {
        position: relative;
        overflow: hidden;
      }
      .sec-retro-crt-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 15;
        background:
          repeating-linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0.14) 0px,
            rgba(0, 0, 0, 0.14) 1px,
            rgba(255, 255, 255, 0.02) 1px,
            rgba(255, 255, 255, 0.02) 3px
          ),
          radial-gradient(circle at center, transparent 66%, rgba(0, 0, 0, 0.28) 100%);
      }

      @keyframes secBoardShake {
        0%, 100% { transform: translate(0, 0); }
        20% { transform: translate(-4px, 2px); }
        40% { transform: translate(4px, -2px); }
        60% { transform: translate(-3px, -2px); }
        80% { transform: translate(3px, 2px); }
      }
      @keyframes secHitFlash {
        0% { transform: scale(1.22); filter: brightness(2.1) contrast(1.3); }
        50% { transform: scale(0.92); filter: brightness(1.5); }
        100% { transform: scale(1); filter: brightness(1); }
      }
      @keyframes secFloatUp {
        0% { transform: translateY(5px) scale(0.85); opacity: 1; }
        70% { transform: translateY(-10px) scale(1.08); opacity: 1; }
        100% { transform: translateY(-16px) scale(1); opacity: 0; }
      }
      @keyframes secBeamFlash {
        0% { opacity: 0.78; transform: scale(1.08); }
        100% { opacity: 0.22; transform: scale(1); }
      }
      @keyframes secHeroBob {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-2px); }
      }

      .sec-board-shake {
        animation: secBoardShake 0.24s steps(4);
      }
      .sec-cell-hit {
        animation: secHitFlash 0.26s steps(3);
      }
      .sec-dmg-pop {
        animation: secFloatUp 0.55s steps(5) forwards;
      }
      .sec-beam-fx {
        animation: secBeamFlash 0.3s steps(3) forwards;
      }
      .sec-hero-idle {
        animation: secHeroBob 1.1s steps(2) infinite;
      }
      .sec-move-tile:hover {
        filter: brightness(1.12);
        box-shadow: inset 0 0 0 2px #111111, 0 0 10px rgba(255, 230, 0, 0.85) !important;
        z-index: 6;
      }
      .sec-choice-card:hover {
        transform: translate(-2px, -2px);
        box-shadow: 4px 4px 0 #111111 !important;
        background: #fff9db !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  const ABILITY_POOL = [
    {
      id: 'mult_atk',
      kind: 'mult',
      badge: 'ATK ×1.25',
      name: '초시계 증폭기',
      statLine: '공격력 ×1.25',
      apply(st) {
        st.multAtk = +(st.multAtk * 1.25).toFixed(3);
      }
    },
    {
      id: 'mult_hp',
      kind: 'mult',
      badge: 'HP ×1.30',
      name: '강철 기어 코어',
      statLine: '최대HP ×1.30 · HP +30%',
      apply(st) {
        st.multHp = +(st.multHp * 1.3).toFixed(3);
        const maxHp = getMaxHp(st);
        st.hp = Math.min(maxHp, Math.round(st.hp + maxHp * 0.3));
      }
    },
    {
      id: 'mult_crit',
      kind: 'mult',
      badge: 'CRIT ×1.35',
      name: '임계 회심 배율기',
      statLine: '치명타 ×1.35 · 확률 +10%',
      apply(st) {
        st.multCritDmg = +(st.multCritDmg * 1.35).toFixed(3);
        st.critChance = Math.min(0.85, +(st.critChance + 0.1).toFixed(2));
      }
    },
    {
      id: 'mult_ret_power',
      kind: 'mult',
      badge: 'RET ×1.35',
      name: '회귀 위상 증폭',
      statLine: 'RET 위력 ×1.35',
      apply(st) {
        st.multRet = +(st.multRet * 1.35).toFixed(3);
      }
    },
    {
      id: 'jump_to_next_choice',
      kind: 'jump',
      badge: 'LEAP → 분기',
      name: '타임 리프',
      statLine: '다음 분기 레벨 즉시 도달',
      apply(st, api) {
        api.jumpToNextChoiceLevel();
      }
    },
    {
      id: 'jump_plus_two',
      kind: 'jump',
      badge: 'LV +2',
      name: '파라독스 점프',
      statLine: '즉시 +2 레벨 상승',
      apply(st, api) {
        api.gainLevels(2, true);
      }
    },
    {
      id: 'atk_rook',
      kind: 'attack',
      spriteKey: 'rook',
      badge: 'ROOK +',
      name: '룩 직선 참격빔',
      statLine: '상하좌우 3칸 참격 (1s)',
      apply(st) {
        st.attacks.rook = (st.attacks.rook || 0) + 1;
      }
    },
    {
      id: 'atk_bishop',
      kind: 'attack',
      spriteKey: 'bishop',
      badge: 'BISHOP +',
      name: '비숍 대각 프리즘',
      statLine: '대각 3칸 광선 (1s)',
      apply(st) {
        st.attacks.bishop = (st.attacks.bishop || 0) + 1;
      }
    },
    {
      id: 'atk_knight',
      kind: 'attack',
      spriteKey: 'knight',
      badge: 'KNIGHT +',
      name: '나이트 L자 충격파',
      statLine: 'L자 8방향 타격 (1s)',
      apply(st) {
        st.attacks.knight = (st.attacks.knight || 0) + 1;
      }
    },
    {
      id: 'atk_queen',
      kind: 'attack',
      spriteKey: 'queen',
      badge: 'QUEEN +',
      name: '퀸 전방위 왕관파',
      statLine: '주변 8칸 파동 (2s)',
      apply(st) {
        st.attacks.queen = (st.attacks.queen || 0) + 1;
      }
    },
    {
      id: 'atk_ret_echo',
      kind: 'attack',
      spriteKey: 'retEchoStrike',
      badge: 'RET ECHO',
      name: '회귀 잔상 공명',
      statLine: '2초 전 잔상 십자 타격',
      apply(st) {
        st.attacks.retEcho = (st.attacks.retEcho || 0) + 1;
      }
    },
    {
      id: 'atk_ret_wave',
      kind: 'attack',
      spriteKey: 'retRewindWave',
      badge: 'RET WAVE',
      name: '역행 펄스',
      statLine: '주변 8칸 역행 + 넉백 (3s)',
      apply(st) {
        st.attacks.retWave = (st.attacks.retWave || 0) + 1;
      }
    },
    {
      id: 'move_knight_leap',
      kind: 'defense',
      badge: 'MOVE L',
      name: '나이트 도약 기동',
      statLine: 'L자 이동 칸 추가',
      apply(st) {
        st.moveModes.knight = (st.moveModes.knight || 0) + 1;
      }
    },
    {
      id: 'move_line_dash',
      kind: 'defense',
      badge: 'DASH +1',
      name: '직선·대각 활주',
      statLine: '연속 이동 사거리 증가',
      apply(st) {
        st.moveModes.dashRange = (st.moveModes.dashRange || 0) + 1;
      }
    },
    {
      id: 'def_return_3s',
      kind: 'defense',
      badge: '3S RETURN',
      name: '3초 전 귀환',
      statLine: '치명타/위기 시 3초 전 회귀',
      apply(st) {
        st.defenses.return3s = (st.defenses.return3s || 0) + 1;
        st.returnCooldown = 0;
      }
    },
    {
      id: 'def_chrono_slow',
      kind: 'defense',
      badge: 'SLOW 0.5×',
      name: '시간 둔화 장판',
      statLine: '적 이동 주기 2초로 감속',
      apply(st) {
        st.defenses.chronoSlow = (st.defenses.chronoSlow || 0) + 1;
      }
    },
    {
      id: 'def_aegis_shield',
      kind: 'defense',
      badge: 'SHD +',
      name: '에기스 실드',
      statLine: '4초마다 보호막 생성',
      apply(st) {
        st.defenses.aegis = (st.defenses.aegis || 0) + 1;
        st.shield = Math.max(st.shield, getShieldGain(st));
      }
    },
    {
      id: 'def_thorn_gear',
      kind: 'defense',
      badge: 'ARM +2',
      name: '가시 톱니 방패',
      statLine: '방어 +2 · 피격 반사',
      apply(st) {
        st.defenses.thorn = (st.defenses.thorn || 0) + 1;
        st.baseArmor += 2;
      }
    }
  ];

  function getGasUrl() {
    if (typeof GAS_WEB_APP_URL === 'string' && GAS_WEB_APP_URL.trim()) {
      return GAS_WEB_APP_URL.trim();
    }
    if (typeof window.GAS_WEB_APP_URL === 'string' && window.GAS_WEB_APP_URL.trim()) {
      return window.GAS_WEB_APP_URL.trim();
    }
    if (typeof APPS_SCRIPT_URL === 'string' && APPS_SCRIPT_URL.trim()) {
      return APPS_SCRIPT_URL.trim();
    }
    if (typeof window.APPS_SCRIPT_URL === 'string' && window.APPS_SCRIPT_URL.trim()) {
      return window.APPS_SCRIPT_URL.trim();
    }
    return DEFAULT_GAS_URL;
  }

  function getCurrentPlayerName() {
    try {
      if (typeof getCurrentUser === 'function') {
        const u = getCurrentUser();
        if (u && u.username) return String(u.username).trim();
      }
      if (window.currentUser && window.currentUser.username) {
        return String(window.currentUser.username).trim();
      }
      if (window.activeUser && window.activeUser.username) {
        return String(window.activeUser.username).trim();
      }
    } catch {}
    return '문태양';
  }

  function computeScore(st) {
    return Math.max(0, Math.round(st.kills * 120 + st.level * 180 + st.sec * 15));
  }

  function loadCachedLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_CACHE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCachedLeaderboard(entries) {
    try {
      localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(Array.isArray(entries) ? entries : []));
    } catch {}
  }

  async function fetchSecRetLeaderboard() {
    const url = getGasUrl();
    if (!url) return loadCachedLeaderboard();
    try {
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}action=secret_leaderboard&limit=15&_=${Date.now()}`);
      const data = await res.json();
      if (data && data.status === 'success' && Array.isArray(data.entries)) {
        saveCachedLeaderboard(data.entries);
        return data.entries;
      }
    } catch {}
    return loadCachedLeaderboard();
  }

  async function submitSecRetLeaderboardScore(payload) {
    const url = getGasUrl();
    if (!url) return null;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'submit_secret_score',
        ...payload
      })
    });
    const data = await res.json();
    if (data && data.status === 'success' && Array.isArray(data.entries)) {
      saveCachedLeaderboard(data.entries);
    }
    return data;
  }

  function getMaxHp(st) {
    return Math.max(20, Math.round(st.baseMaxHp * st.multHp));
  }

  function getAtk(st) {
    return Math.max(5, Math.round(st.baseAtk * st.multAtk));
  }

  function getShieldGain(st) {
    const lv = st.defenses.aegis || 0;
    if (lv <= 0) return 0;
    return Math.round((12 + lv * 8 + st.level * 1.5) * st.multHp);
  }

  function xpRequiredForLevel(lv) {
    return Math.round(24 + lv * 11 + Math.pow(lv, 1.35) * 2.2);
  }

  function createInitialState() {
    const startX = Math.floor(BOARD_SIZE / 2);
    const startY = Math.floor(BOARD_SIZE / 2);
    const st = {
      status: 'playing',
      sec: 0,
      level: 1,
      xp: 0,
      kills: 0,
      x: startX,
      y: startY,
      lastAction: 'move',
      baseMaxHp: 100,
      baseAtk: 14,
      baseArmor: 2,
      multAtk: 1,
      multHp: 1,
      multCritDmg: 1.5,
      multRet: 1,
      critChance: 0.12,
      hp: 100,
      shield: 0,
      returnCooldown: 0,
      diceLeft: MAX_DICE,
      choiceQueue: [],
      pendingChoices: null,
      pickedHistory: [],
      scoreSubmittedForRun: false,
      shakeBoard: false,
      attacks: {
        rook: 1,
        bishop: 0,
        knight: 0,
        queen: 0,
        retEcho: 0,
        retWave: 0
      },
      moveModes: {
        knight: 0,
        dashRange: 0
      },
      defenses: {
        return3s: 0,
        chronoSlow: 0,
        aegis: 0,
        thorn: 0
      },
      history: [
        { sec: 0, x: startX, y: startY, hp: 100, shield: 0 }
      ],
      enemies: [],
      fxCells: new Map(),
      logs: ['00s · BOOT OK']
    };
    st.hp = getMaxHp(st);
    st.history[0].hp = st.hp;
    spawnInitialEnemies(st);
    return st;
  }

  function pushLog(st, msg) {
    st.logs.unshift(msg);
    if (st.logs.length > 6) st.logs.length = 6;
  }

  function markFx(st, x, y, color, text = '', isHit = false) {
    if (x < 0 || y < 0 || x >= BOARD_SIZE || y >= BOARD_SIZE) return;
    const prev = st.fxCells.get(`${x},${y}`);
    st.fxCells.set(`${x},${y}`, {
      color,
      text: text || (prev ? prev.text : ''),
      isHit: isHit || Boolean(prev && prev.isHit)
    });
  }

  function getEnemyAt(st, x, y) {
    return st.enemies.find(e => e.hp > 0 && e.x === x && e.y === y) || null;
  }

  function getMoveTargets(st) {
    const targets = new Map();
    const addTarget = (nx, ny, mode) => {
      if (nx < 0 || ny < 0 || nx >= BOARD_SIZE || ny >= BOARD_SIZE) return;
      if (nx === st.x && ny === st.y) return;
      if (getEnemyAt(st, nx, ny)) return;
      const key = `${nx},${ny}`;
      if (!targets.has(key)) {
        targets.set(key, { x: nx, y: ny, mode });
      }
    };

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        addTarget(st.x + dx, st.y + dy, 'step');
      }
    }

    const dashSteps = st.moveModes.dashRange > 0 ? Math.min(3, 1 + st.moveModes.dashRange) : 0;
    if (dashSteps >= 2) {
      const dirs = [
        [1, 0], [-1, 0], [0, 1], [0, -1],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
      ];
      for (const [dx, dy] of dirs) {
        for (let step = 2; step <= dashSteps; step++) {
          const nx = st.x + dx * step;
          const ny = st.y + dy * step;
          if (nx < 0 || ny < 0 || nx >= BOARD_SIZE || ny >= BOARD_SIZE) break;
          if (getEnemyAt(st, nx, ny)) break;
          addTarget(nx, ny, 'dash');
        }
      }
    }

    if (st.moveModes.knight > 0) {
      const jumps = [
        [2, 1], [2, -1], [-2, 1], [-2, -1],
        [1, 2], [1, -2], [-1, 2], [-1, -2]
      ];
      for (const [dx, dy] of jumps) {
        addTarget(st.x + dx, st.y + dy, 'knight');
      }
    }

    return Array.from(targets.values());
  }

  function computeAttackPreviewCells(st, originX, originY, nextSec, echoPos = null) {
    const preview = new Set();
    const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const diag4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const knight8 = [
      [2, 1], [2, -1], [-2, 1], [-2, -1],
      [1, 2], [1, -2], [-1, 2], [-1, -2]
    ];

    if (st.attacks.rook > 0) {
      for (const [dx, dy] of dirs4) {
        for (let r = 1; r <= 3; r++) {
          const tx = originX + dx * r;
          const ty = originY + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.bishop > 0) {
      for (const [dx, dy] of diag4) {
        for (let r = 1; r <= 3; r++) {
          const tx = originX + dx * r;
          const ty = originY + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.knight > 0) {
      for (const [dx, dy] of knight8) {
        const tx = originX + dx;
        const ty = originY + dy;
        if (tx >= 0 && ty >= 0 && tx < BOARD_SIZE && ty < BOARD_SIZE) {
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.queen > 0 && nextSec % 2 === 0) {
      for (const [dx, dy] of [...dirs4, ...diag4]) {
        const tx = originX + dx;
        const ty = originY + dy;
        if (tx >= 0 && ty >= 0 && tx < BOARD_SIZE && ty < BOARD_SIZE) {
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.retEcho > 0 && echoPos) {
      for (const [dx, dy] of dirs4) {
        const tx = echoPos.x + dx;
        const ty = echoPos.y + dy;
        if (tx >= 0 && ty >= 0 && tx < BOARD_SIZE && ty < BOARD_SIZE) {
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.retWave > 0 && nextSec % 3 === 0) {
      for (const [dx, dy] of [...dirs4, ...diag4]) {
        const tx = originX + dx;
        const ty = originY + dy;
        if (tx >= 0 && ty >= 0 && tx < BOARD_SIZE && ty < BOARD_SIZE) {
          preview.add(`${tx},${ty}`);
        }
      }
    }
    return preview;
  }

  function makeEnemy(st, forceType = null) {
    const edges = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      edges.push([i, 0], [i, BOARD_SIZE - 1], [0, i], [BOARD_SIZE - 1, i]);
    }
    const freeEdges = edges.filter(([ex, ey]) => !(ex === st.x && ey === st.y) && !getEnemyAt(st, ex, ey));
    if (freeEdges.length === 0) return null;
    const [x, y] = freeEdges[Math.floor(Math.random() * freeEdges.length)];

    let type = forceType;
    if (!type) {
      const r = Math.random();
      if (st.sec >= 18 && r < 0.22) type = 'rook';
      else if (st.sec >= 12 && r < 0.45) type = 'bishop';
      else if (st.sec >= 6 && r < 0.7) type = 'knight';
      else type = 'pawn';
    }

    const scale = 1 + (st.level - 1) * 0.14 + st.sec * 0.015;
    const configs = {
      pawn: { hp: 20, atk: 6, xp: 10, moveEvery: 1 },
      knight: { hp: 32, atk: 9, xp: 15, moveEvery: 1 },
      bishop: { hp: 38, atk: 11, xp: 18, moveEvery: 1 },
      rook: { hp: 56, atk: 14, xp: 24, moveEvery: 1 },
      boss: { hp: 140, atk: 20, xp: 60, moveEvery: 1 }
    };
    const cfg = configs[type] || configs.pawn;
    return {
      id: `${st.sec}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      x,
      y,
      maxHp: Math.round(cfg.hp * scale),
      hp: Math.round(cfg.hp * scale),
      atk: Math.max(2, Math.round(cfg.atk * (1 + (st.level - 1) * 0.08 + st.sec * 0.008))),
      xp: cfg.xp,
      moveEvery: cfg.moveEvery,
      stepAccum: 0
    };
  }

  function spawnInitialEnemies(st) {
    for (let i = 0; i < 3; i++) {
      const e = makeEnemy(st, i === 0 ? 'pawn' : null);
      if (e) st.enemies.push(e);
    }
  }

  function rollAbilityChoices() {
    const pool = ABILITY_POOL.slice();
    const picks = [];
    while (picks.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool.splice(idx, 1)[0]);
    }
    return picks;
  }

  function applyLevelUpStatGrowth(st, levelsCount) {
    if (levelsCount <= 0) return;
    st.baseMaxHp += 8 * levelsCount;
    st.baseAtk += 2 * levelsCount;
    if (st.level % 3 === 0) {
      st.baseArmor += 1;
    }
    const maxHp = getMaxHp(st);
    st.hp = Math.min(maxHp, st.hp + 10 * levelsCount);
  }

  function triggerLevelUp(st, count = 1) {
    for (let i = 0; i < count; i++) {
      if (st.level >= MAX_LEVEL) {
        st.level = MAX_LEVEL;
        break;
      }
      st.level += 1;
      applyLevelUpStatGrowth(st, 1);
      if (CHOICE_LEVELS.has(st.level)) {
        st.choiceQueue.push(st.level);
      }
    }
  }

  function flushChoiceQueue(st) {
    if (st.status === 'gameover' || st.status === 'victory') return;
    if (st.pendingChoices) return;
    if (st.choiceQueue.length > 0) {
      const lv = st.choiceQueue.shift();
      st.pendingChoices = rollAbilityChoices();
      st.status = 'choosing';
      pushLog(st, `${st.sec}s · LV.${lv} PICK`);
    }
  }

  function getNextChoiceLevelAfter(currentLv) {
    for (let lv = currentLv + 1; lv <= MAX_LEVEL; lv++) {
      if (CHOICE_LEVELS.has(lv)) return lv;
    }
    return MAX_LEVEL;
  }

  function damageEnemy(st, enemy, rawDmg, color = '#ff2a6d', label = '') {
    if (!enemy || enemy.hp <= 0) return;
    const isCrit = Math.random() < st.critChance;
    const dmg = Math.max(1, Math.round(rawDmg * (isCrit ? st.multCritDmg : 1)));
    enemy.hp -= dmg;
    st.shakeBoard = true;
    markFx(st, enemy.x, enemy.y, isCrit ? '#ffe600' : color, label || (isCrit ? `${dmg}!` : `-${dmg}`), true);

    if (enemy.hp <= 0) {
      enemy.hp = 0;
      st.kills += 1;
      st.xp += enemy.xp;
      while (st.level < MAX_LEVEL && st.xp >= xpRequiredForLevel(st.level)) {
        st.xp -= xpRequiredForLevel(st.level);
        triggerLevelUp(st, 1);
      }
    }
  }

  function applyDamageToHero(st, rawIncoming, fromEnemy = null) {
    if (st.status !== 'playing' && st.status !== 'choosing') return;
    let dmg = Math.max(1, rawIncoming - st.baseArmor);

    if (st.shield > 0) {
      const absorbed = Math.min(st.shield, dmg);
      st.shield -= absorbed;
      dmg -= absorbed;
      markFx(st, st.x, st.y, '#05d9e8', `-${absorbed}`, true);
    }

    if (dmg > 0) {
      st.hp = Math.max(0, st.hp - dmg);
      st.shakeBoard = true;
      markFx(st, st.x, st.y, '#ff4757', `-${dmg}`, true);
      pushLog(st, `${st.sec}s · HIT -${dmg}`);
    }

    if (st.defenses.thorn > 0 && fromEnemy && fromEnemy.hp > 0) {
      const thornDmg = Math.max(4, Math.round(getAtk(st) * 0.45 * st.defenses.thorn));
      damageEnemy(st, fromEnemy, thornDmg, '#a29bfe', `${thornDmg}`);
    }

    if (st.hp <= 0 && st.defenses.return3s > 0 && st.returnCooldown <= 0) {
      const snapIdx = Math.max(0, st.history.length - 1 - 3);
      const snap = st.history[snapIdx] || st.history[0];
      const restoreHp = Math.max(Math.round(getMaxHp(st) * 0.65), snap.hp);
      st.x = snap.x;
      st.y = snap.y;
      st.hp = Math.min(getMaxHp(st), restoreHp);
      st.shield = Math.max(st.shield, snap.shield || 0);
      st.returnCooldown = Math.max(4, 9 - st.defenses.return3s);
      markFx(st, st.x, st.y, '#39ff14', `RET ${snap.sec}s`, true);
      pushLog(st, `${st.sec}s · RET → ${snap.sec}s`);
      return;
    }

    if (st.hp <= 0) {
      st.hp = 0;
      st.status = 'gameover';
      pushLog(st, `${st.sec}s · KO · LV.${st.level}`);
    }
  }

  function runAttacksForTurn(st, playTone) {
    const baseAtk = getAtk(st);
    const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const diag4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const knight8 = [
      [2, 1], [2, -1], [-2, 1], [-2, -1],
      [1, 2], [1, -2], [-1, 2], [-1, -2]
    ];

    if (st.attacks.rook > 0) {
      const dmg = Math.round(baseAtk * (0.85 + (st.attacks.rook - 1) * 0.35));
      for (const [dx, dy] of dirs4) {
        for (let r = 1; r <= 3; r++) {
          const tx = st.x + dx * r;
          const ty = st.y + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          markFx(st, tx, ty, '#ff2a6d');
          const hit = getEnemyAt(st, tx, ty);
          if (hit) damageEnemy(st, hit, dmg, '#ff2a6d');
        }
      }
    }

    if (st.attacks.bishop > 0) {
      const dmg = Math.round(baseAtk * (0.9 + (st.attacks.bishop - 1) * 0.35));
      for (const [dx, dy] of diag4) {
        for (let r = 1; r <= 3; r++) {
          const tx = st.x + dx * r;
          const ty = st.y + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          markFx(st, tx, ty, '#a29bfe');
          const hit = getEnemyAt(st, tx, ty);
          if (hit) damageEnemy(st, hit, dmg, '#a29bfe');
        }
      }
    }

    if (st.attacks.knight > 0) {
      const dmg = Math.round(baseAtk * (1.1 + (st.attacks.knight - 1) * 0.4));
      for (const [dx, dy] of knight8) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) continue;
        markFx(st, tx, ty, '#ff9f43');
        const hit = getEnemyAt(st, tx, ty);
        if (hit) damageEnemy(st, hit, dmg, '#ff9f43');
      }
    }

    if (st.attacks.queen > 0 && st.sec % 2 === 0) {
      const dmg = Math.round(baseAtk * (1.15 + (st.attacks.queen - 1) * 0.4));
      for (const [dx, dy] of [...dirs4, ...diag4]) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        markFx(st, tx, ty, '#ffe600');
        const hit = getEnemyAt(st, tx, ty);
        if (hit) damageEnemy(st, hit, dmg, '#ffe600');
      }
    }

    if (st.attacks.retEcho > 0) {
      const echoSnap = st.history[Math.max(0, st.history.length - 1 - 2)];
      if (echoSnap) {
        const echoDmg = Math.round(baseAtk * st.multRet * (0.85 + (st.attacks.retEcho - 1) * 0.35));
        markFx(st, echoSnap.x, echoSnap.y, '#00f5d4', 'RET');
        for (const [dx, dy] of dirs4) {
          const tx = echoSnap.x + dx;
          const ty = echoSnap.y + dy;
          markFx(st, tx, ty, '#00f5d4');
          const hit = getEnemyAt(st, tx, ty);
          if (hit) damageEnemy(st, hit, echoDmg, '#00f5d4');
        }
      }
    }

    if (st.attacks.retWave > 0 && st.sec % 3 === 0) {
      const waveDmg = Math.round(baseAtk * st.multRet * (1.0 + (st.attacks.retWave - 1) * 0.4));
      for (const [dx, dy] of [...dirs4, ...diag4]) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        const hit = getEnemyAt(st, tx, ty);
        if (hit) {
          damageEnemy(st, hit, waveDmg, '#39ff14', 'RET!');
          const pushX = hit.x + dx;
          const pushY = hit.y + dy;
          if (
            hit.hp > 0 &&
            pushX >= 0 && pushY >= 0 && pushX < BOARD_SIZE && pushY < BOARD_SIZE &&
            !(pushX === st.x && pushY === st.y) &&
            !getEnemyAt(st, pushX, pushY)
          ) {
            hit.x = pushX;
            hit.y = pushY;
          }
        }
      }
    }

    st.enemies = st.enemies.filter(e => e.hp > 0);
    if (typeof playTone === 'function') {
      playTone('click');
    }
  }

  function stepEnemiesOneSec(st) {
    const slowActive = st.defenses.chronoSlow > 0;
    const moveThreshold = slowActive ? 2 : 1;

    for (const e of st.enemies) {
      if (e.hp <= 0) continue;
      e.stepAccum += 1;
      if (e.stepAccum < moveThreshold) continue;
      e.stepAccum = 0;

      const dx = st.x - e.x;
      const dy = st.y - e.y;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));

      if (dist <= 1) {
        applyDamageToHero(st, e.atk, e);
        if (st.status === 'gameover') return;
        continue;
      }

      const stepX = dx === 0 ? 0 : dx / Math.abs(dx);
      const stepY = dy === 0 ? 0 : dy / Math.abs(dy);
      const candidates = [
        [e.x + stepX, e.y + stepY],
        [e.x + stepX, e.y],
        [e.x, e.y + stepY]
      ];

      for (const [nx, ny] of candidates) {
        if (nx < 0 || ny < 0 || nx >= BOARD_SIZE || ny >= BOARD_SIZE) continue;
        if (nx === st.x && ny === st.y) {
          applyDamageToHero(st, e.atk, e);
          if (st.status === 'gameover') return;
          break;
        }
        if (!getEnemyAt(st, nx, ny)) {
          e.x = nx;
          e.y = ny;
          break;
        }
      }
    }

    const aliveCount = st.enemies.filter(e => e.hp > 0).length;
    const maxCap = Math.min(14, 5 + Math.floor(st.level / 2));
    if (aliveCount < maxCap && (st.sec % 2 === 1 || st.level >= 5)) {
      const forceBoss = st.sec > 0 && st.sec % 30 === 0;
      const spawned = makeEnemy(st, forceBoss ? 'boss' : null);
      if (spawned) st.enemies.push(spawned);
    }
  }

  function renderSecretGame({ stage, icons, playTone, esc, setCleanup }) {
    ensureIconStyles();
    const spriteBank = getMergedSpriteBank();

    let state = createInitialState();
    let leaderboard = loadCachedLeaderboard();
    let lbStatusMsg = '';
    let busyTurn = false;
    let hoverTarget = null;
    let timers = [];
    let destroyed = false;

    const clearTimers = () => {
      timers.forEach(id => clearTimeout(id));
      timers = [];
    };

    const schedule = (fn, delay) => {
      const id = setTimeout(() => {
        if (destroyed) return;
        fn();
      }, delay);
      timers.push(id);
      return id;
    };

    const handleKeyDown = (e) => {
      if (destroyed) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (state.status === 'choosing' && state.pendingChoices) {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          e.preventDefault();
          selectAbility(Number(e.key) - 1);
        } else if ((e.key === 'r' || e.key === 'R') && state.diceLeft > 0) {
          e.preventDefault();
          rerollChoices();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    setCleanup(() => {
      destroyed = true;
      clearTimers();
      window.removeEventListener('keydown', handleKeyDown);
    });

    async function refreshLeaderboard(forcePaint = true) {
      const list = await fetchSecRetLeaderboard();
      if (destroyed) return;
      leaderboard = list;
      if (forcePaint) paint();
    }

    async function submitScoreNow(playerNameInput = '') {
      const playerName = String(playerNameInput || getCurrentPlayerName() || '문태양').trim().slice(0, 20) || '문태양';
      const score = computeScore(state);
      lbStatusMsg = 'SYNC...';
      paint();

      try {
        const res = await submitSecRetLeaderboardScore({
          player: playerName,
          score,
          wave: Math.max(1, Math.floor(state.sec / 5) + 1),
          turns: state.sec,
          mode: `LV.${state.level} · ${state.kills}K`,
          note: state.pickedHistory.slice(-2).join(', ')
        });
        if (destroyed) return;
        if (res && res.status === 'success') {
          state.scoreSubmittedForRun = true;
          if (Array.isArray(res.entries)) leaderboard = res.entries;
          lbStatusMsg = res.rank ? `#${res.rank} · ${score}PTS` : `${score}PTS OK`;
        } else {
          lbStatusMsg = (res && res.message) || 'ERR';
        }
      } catch {
        lbStatusMsg = 'OFFLINE';
      }
      paint();
    }

    function maybeAutoSubmitRunEnd() {
      if (state.scoreSubmittedForRun) return;
      if (state.status !== 'gameover' && state.status !== 'victory') return;
      if (state.sec <= 0 && state.kills <= 0) return;
      state.scoreSubmittedForRun = true;
      submitScoreNow();
    }

    const jumpApi = {
      gainLevels(n, allowChoiceTrigger) {
        if (n <= 0) return;
        const prevChoiceQueue = state.choiceQueue.slice();
        triggerLevelUp(state, n);
        if (!allowChoiceTrigger) {
          state.choiceQueue = prevChoiceQueue;
        }
      },
      jumpToNextChoiceLevel() {
        const targetLv = getNextChoiceLevelAfter(state.level);
        if (targetLv > state.level) {
          const diff = targetLv - state.level;
          triggerLevelUp(state, diff);
          pushLog(state, `${state.sec}s · LEAP→LV.${targetLv}`);
        }
      }
    };

    function advanceOneSecond(targetX, targetY) {
      if (busyTurn || state.status !== 'playing') return;
      const validTargets = getMoveTargets(state);
      const chosen = validTargets.find(t => t.x === targetX && t.y === targetY);
      if (!chosen) return;

      busyTurn = true;
      hoverTarget = null;
      clearTimers();
      state.fxCells.clear();
      state.shakeBoard = false;

      state.sec += 1;
      state.x = chosen.x;
      state.y = chosen.y;
      state.lastAction = 'move';
      if (state.returnCooldown > 0) state.returnCooldown -= 1;

      state.history.push({
        sec: state.sec,
        x: state.x,
        y: state.y,
        hp: state.hp,
        shield: state.shield
      });
      if (state.history.length > 8) state.history.shift();

      if (state.defenses.aegis > 0 && state.sec % 4 === 0) {
        const gain = getShieldGain(state);
        state.shield = Math.max(st.shield, gain);
        markFx(state, state.x, state.y, '#05d9e8', `+${gain}`);
      }

      if (typeof playTone === 'function') playTone('click');
      paint();

      schedule(() => {
        if (state.status === 'gameover') {
          busyTurn = false;
          maybeAutoSubmitRunEnd();
          paint();
          return;
        }
        runAttacksForTurn(state, playTone);
        paint();

        schedule(() => {
          state.shakeBoard = false;
          if (state.status !== 'gameover') {
            stepEnemiesOneSec(state);
          }
          if (state.status !== 'gameover' && state.level >= MAX_LEVEL && state.sec >= 60) {
            state.status = 'victory';
            pushLog(state, `${state.sec}s · CLEAR!`);
          }
          flushChoiceQueue(state);
          busyTurn = false;
          maybeAutoSubmitRunEnd();
          paint();
        }, STEP_MS);
      }, STEP_MS);
    }

    function selectAbility(index) {
      if (!state.pendingChoices || state.status !== 'choosing') return;
      const card = state.pendingChoices[index];
      if (!card) return;

      card.apply(state, jumpApi);
      state.pickedHistory.push(card.name);
      state.pendingChoices = null;
      state.status = 'playing';
      pushLog(state, `${state.sec}s · +${card.badge}`);

      if (typeof playTone === 'function') playTone('open');
      flushChoiceQueue(state);
      paint();
    }

    function rerollChoices() {
      if (!state.pendingChoices || state.status !== 'choosing') return;
      if (state.diceLeft <= 0) return;
      state.diceLeft -= 1;
      state.pendingChoices = rollAbilityChoices();
      if (typeof playTone === 'function') playTone('click');
      pushLog(state, `${state.sec}s · DICE (${state.diceLeft}/${MAX_DICE})`);
      paint();
    }

    function restartGame() {
      clearTimers();
      busyTurn = false;
      hoverTarget = null;
      lbStatusMsg = '';
      state = createInitialState();
      if (typeof playTone === 'function') playTone('click');
      paint();
    }

    function renderLeaderboardPanel(st) {
      const curScore = computeScore(st);
      const topRows = (Array.isArray(leaderboard) ? leaderboard : []).slice(0, 8);

      return `
        <div class="sunken-box" style="margin-top:8px;padding:7px;background:#ffffff;font-size:0.72rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;border-bottom:1px solid #808080;padding-bottom:4px;">
            <strong style="color:#000080;">RANK · ${curScore}PTS</strong>
            <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
              <input type="text" id="secret-player-input" value="${esc(getCurrentPlayerName())}" maxlength="20" style="width:82px;padding:2px 5px;font-size:0.7rem;border:1.5px solid #111;" />
              <button type="button" class="btn95 sm green" id="secret-submit-score-btn">SAVE</button>
              <button type="button" class="btn95 sm" id="secret-refresh-lb-btn">↻</button>
            </div>
          </div>
          ${lbStatusMsg ? `<div style="margin-bottom:4px;font-size:0.7rem;font-weight:900;color:#000080;">${esc(lbStatusMsg)}</div>` : ''}
          ${topRows.length === 0
            ? `<div style="padding:8px;text-align:center;color:#666;">---</div>`
            : `
              <div style="max-height:128px;overflow-y:auto;">
                ${topRows.map((row, idx) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 5px;border-bottom:1px solid #e5e5e5;font-family:var(--font-mono,Consolas,monospace);font-size:0.7rem;">
                    <span><strong>#${idx + 1} ${esc(row.player || 'ANON')}</strong> · ${esc(row.mode || '-')} · ${esc(row.turns ?? 0)}s</span>
                    <strong style="color:#b30000;">${esc(row.score ?? 0)}</strong>
                  </div>
                `).join('')}
              </div>
            `
          }
        </div>
      `;
    }

    function renderAbilitySummaryBar(st) {
      const chips = [];
      if (st.attacks.rook > 0) chips.push(`${wrapSprite(spriteBank.attacks.rook, 13)}×${st.attacks.rook}`);
      if (st.attacks.bishop > 0) chips.push(`${wrapSprite(spriteBank.attacks.bishop, 13)}×${st.attacks.bishop}`);
      if (st.attacks.knight > 0) chips.push(`${wrapSprite(spriteBank.attacks.knight, 13)}×${st.attacks.knight}`);
      if (st.attacks.queen > 0) chips.push(`${wrapSprite(spriteBank.attacks.queen, 13)}×${st.attacks.queen}`);
      if (st.attacks.retEcho > 0) chips.push(`${wrapSprite(spriteBank.attacks.retEchoStrike, 13)}×${st.attacks.retEcho}`);
      if (st.attacks.retWave > 0) chips.push(`${wrapSprite(spriteBank.attacks.retRewindWave, 13)}×${st.attacks.retWave}`);
      if (st.defenses.return3s > 0) chips.push(`<span class="tag-mini">3S:${st.returnCooldown > 0 ? `${st.returnCooldown}s` : 'RDY'}</span>`);
      if (st.defenses.chronoSlow > 0) chips.push(`<span class="tag-mini">SLOW×${st.defenses.chronoSlow}</span>`);
      if (st.defenses.aegis > 0) chips.push(`<span class="tag-mini">SHD:${st.shield}</span>`);
      if (st.defenses.thorn > 0) chips.push(`<span class="tag-mini">THN×${st.defenses.thorn}</span>`);
      if (st.moveModes.knight > 0) chips.push(`<span class="tag-mini">L×${st.moveModes.knight}</span>`);
      if (st.moveModes.dashRange > 0) chips.push(`<span class="tag-mini">DASH+${st.moveModes.dashRange}</span>`);

      const nextChoiceLv = getNextChoiceLevelAfter(st.level);

      return `
        <div class="sunken-box" style="margin-top:8px;padding:6px 8px;background:#fffef5;font-size:0.72rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
            ${chips.join('') || '<span class="tag-mini">ROOK×1</span>'}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:var(--font-mono,Consolas,monospace);color:#111;font-weight:800;">
            <span>ATK ${getAtk(st)}(×${st.multAtk})</span>
            <span>ARM ${st.baseArmor}</span>
            <span>RET ×${st.multRet}</span>
            <span>KILL ${st.kills}</span>
            <span class="tag-mini">NEXT LV.${nextChoiceLv}</span>
          </div>
        </div>
      `;
    }

    function renderChoiceOverlay(st) {
      if (st.status !== 'choosing' || !st.pendingChoices) return '';
      const diceIcon = wrapSprite(spriteBank.abilities.dice, 15);
      return `
        <div class="sunken-box gp-anim-pop" style="margin-top:8px;padding:9px;background:#ffe600;border:2.5px solid #111;box-shadow:4px 4px 0 #111;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px;">
            <div style="font-weight:900;font-size:0.84rem;letter-spacing:0.03em;">
              ${(icons && icons.star) || ''} LV.${st.level} [1~3]
            </div>
            <button type="button" class="btn95 sm" id="secret-reroll-btn" ${st.diceLeft <= 0 ? 'disabled' : ''} style="display:inline-flex;align-items:center;gap:4px;">
              ${diceIcon}
              <span>[R] ${st.diceLeft}/${MAX_DICE}</span>
            </button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:7px;">
            ${st.pendingChoices.map((c, idx) => {
              const rawIconSvg =
                (c.spriteKey && spriteBank.attacks[c.spriteKey]) ||
                (c.kind === 'mult' && spriteBank.abilities.multStat) ||
                (c.kind === 'jump' && spriteBank.abilities.levelJump) ||
                (c.kind === 'attack' && spriteBank.abilities.attackMod) ||
                spriteBank.abilities.defenseMod ||
                '';
              const iconSvg = wrapSprite(rawIconSvg, 18);
              return `
                <button type="button" class="btn95 sec-choice-card secret-choice-btn" data-cidx="${idx}" style="text-align:left;padding:7px 8px;background:#ffffff;display:flex;flex-direction:column;gap:4px;height:auto;white-space:normal;transition:transform 0.08s ease, box-shadow 0.08s ease;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%;">
                    <span style="display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:0.78rem;">
                      <span class="tag-mini" style="padding:0 4px;">${idx + 1}</span>
                      ${iconSvg}
                      <span>${esc(c.name)}</span>
                    </span>
                    <span class="tag-mini">${esc(c.badge)}</span>
                  </div>
                  <div style="font-size:0.7rem;font-weight:800;color:#222;font-family:var(--font-mono,Consolas,monospace);">${esc(c.statLine)}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    function paint() {
      if (destroyed) return;
      const moveTargets = state.status === 'playing' && !busyTurn ? getMoveTargets(state) : [];
      const moveMap = new Map(moveTargets.map(t => [`${t.x},${t.y}`, t.mode]));
      const echoSnap = state.history.length >= 3 ? state.history[state.history.length - 3] : null;
      const returnSnap = state.history.length >= 4 ? state.history[state.history.length - 4] : null;
      const previewCells = hoverTarget
        ? computeAttackPreviewCells(state, hoverTarget.x, hoverTarget.y, state.sec + 1, echoSnap)
        : new Set();

      const needXp = xpRequiredForLevel(state.level);
      const xpPct = state.level >= MAX_LEVEL ? 100 : Math.min(100, Math.round((state.xp / needXp) * 100));
      const hpPct = Math.max(0, Math.min(100, Math.round((state.hp / getMaxHp(state)) * 100)));

      const clockIcon = wrapSprite(spriteBank.abilities.clockSec, 16);
      const heroSvg = spriteBank.hero[busyTurn ? 'move' : 'idle']
        ? wrapSprite(spriteBank.hero[busyTurn ? 'move' : 'idle'], 25)
        : '<span style="font-weight:900;">R</span>';
      const echoSvg = wrapSprite(spriteBank.hero.retEcho, 21);

      let bannerHtml = '';
      if (state.status === 'gameover') {
        bannerHtml = `
          <div class="sunken-box gp-anim-pop" style="margin-top:8px;padding:9px;background:#ffd1d6;border:2px solid #111;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-family:var(--font-mono,Consolas,monospace);font-size:0.78rem;font-weight:900;">
              KO · ${state.sec}s · LV.${state.level} · ${computeScore(state)}PTS
            </div>
            <button type="button" class="btn95 yellow sm" id="secret-restart-btn">RETRY</button>
          </div>
        `;
      } else if (state.status === 'victory') {
        bannerHtml = `
          <div class="sunken-box gp-anim-pop" style="margin-top:8px;padding:9px;background:#d8ffdc;border:2px solid #111;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-family:var(--font-mono,Consolas,monospace);font-size:0.78rem;font-weight:900;">
              ${(icons && icons.trophy) || ''} CLEAR · ${state.sec}s · LV.${state.level} · ${computeScore(state)}PTS
            </div>
            <button type="button" class="btn95 yellow sm" id="secret-restart-btn">RETRY</button>
          </div>
        `;
      }

      const cellsHtml = [];
      for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
          const coordKey = `${x},${y}`;
          const isDark = (x + y) % 2 === 1;
          const isHero = state.x === x && state.y === y;
          const isEcho = !isHero && echoSnap && echoSnap.x === x && echoSnap.y === y && (state.attacks.retEcho > 0 || state.defenses.return3s > 0);
          const isReturnTrail = !isHero && !isEcho && returnSnap && returnSnap.x === x && returnSnap.y === y && state.defenses.return3s > 0;
          const enemy = getEnemyAt(state, x, y);
          const moveMode = moveMap.get(coordKey);
          const isPreview = previewCells.has(coordKey);
          const fx = state.fxCells.get(coordKey);

          let bg = isDark ? '#7c968b' : '#f5f1e3';
          let borderStyle = '1px solid #35403b';
          let cursor = 'default';
          let dataAttr = '';
          let extraClass = '';

          if (moveMode) {
            cursor = 'pointer';
            extraClass += ' sec-move-tile';
            bg = moveMode === 'knight' ? '#ffeaa7' : moveMode === 'dash' ? '#bceef2' : '#d2ffd8';
            borderStyle = '2px solid #008000';
            dataAttr = `data-mx="${x}" data-my="${y}"`;
          }

          if (isPreview) {
            borderStyle = '2px solid #ff2a6d';
            if (!moveMode) {
              bg = enemy ? '#ff7675' : '#ffd6e0';
            }
          }

          if (fx && fx.isHit) {
            extraClass += ' sec-cell-hit';
          }

          let inner = '';
          if (isEcho) {
            inner += `<div style="position:absolute;inset:2px;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0.75;">${echoSvg}</div>`;
          } else if (isReturnTrail) {
            inner += `<span style="position:absolute;bottom:2px;left:2px;font-size:0.5rem;font-weight:900;background:#111;color:#39ff14;padding:0 2px;font-family:Consolas,monospace;pointer-events:none;">-3s</span>`;
          }
          if (enemy) {
            const eSvg = wrapSprite(spriteBank.enemies[enemy.type] || spriteBank.enemies.pawn, 21);
            const eHpPct = Math.max(8, Math.min(100, Math.round((enemy.hp / Math.max(1, enemy.maxHp)) * 100)));
            inner += `
              <div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;line-height:1;width:100%;">
                ${eSvg}
                <div style="width:82%;height:4px;background:#111;border:1px solid #000;margin-top:1px;">
                  <div style="width:${eHpPct}%;height:100%;background:${isPreview ? '#ffe600' : '#ff4757'};"></div>
                </div>
                <span style="font-size:0.56rem;font-weight:900;background:#111;color:#fff;padding:0 2px;margin-top:1px;font-family:Consolas,monospace;">${enemy.hp}</span>
              </div>
            `;
          }
          if (isHero) {
            inner += `
              <div class="${busyTurn ? '' : 'sec-hero-idle'}" style="position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;line-height:1;">
                ${heroSvg}
                <span style="font-size:0.56rem;font-weight:900;background:#000080;color:#ffe600;padding:0 3px;font-family:Consolas,monospace;">RET</span>
              </div>
            `;
          } else if (moveMode && !enemy) {
            const dotColor = moveMode === 'knight' ? '#e67e22' : moveMode === 'dash' ? '#0984e3' : '#008000';
            inner += `<span style="width:8px;height:8px;border:1.5px solid #111;background:${dotColor};pointer-events:none;"></span>`;
          }

          if (isPreview && !fx) {
            inner += `<div style="position:absolute;inset:2px;border:1.5px dashed #ff2a6d;pointer-events:none;z-index:2;"></div>`;
          }

          if (fx) {
            inner += `
              <div class="sec-beam-fx" style="position:absolute;inset:0;z-index:4;background:${fx.color};pointer-events:none;"></div>
              ${fx.text ? `<span class="sec-dmg-pop" style="position:absolute;top:1px;right:2px;z-index:5;font-size:0.6rem;font-weight:900;color:#111;background:#ffe600;padding:0 2px;border:1px solid #111;font-family:Consolas,monospace;pointer-events:none;">${esc(fx.text)}</span>` : ''}
            `;
          }

          cellsHtml.push(`
            <button
              type="button"
              class="${extraClass.trim()}"
              ${dataAttr}
              ${moveMode ? '' : 'disabled'}
              style="position:relative;aspect-ratio:1/1;width:100%;background:${bg};border:${borderStyle};cursor:${cursor};display:flex;align-items:center;justify-content:center;padding:0;box-sizing:border-box;overflow:hidden;"
            >${inner}</button>
          `);
        }
      }

      stage.innerHTML = `
        <div class="sec-retro-stage">
          <div class="sec-retro-crt-layer"></div>

          <div class="box-head" style="margin-bottom:7px;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-family:var(--font-mono,Consolas,monospace);">
              <span style="display:inline-flex;align-items:center;gap:4px;font-weight:900;">
                ${clockIcon}
                <span>${String(state.sec).padStart(2, '0')}S</span>
              </span>
              <span class="tag-mini">LV.${state.level}/${MAX_LEVEL}</span>
              <span class="tag-mini">DICE ${state.diceLeft}/${MAX_DICE}</span>
              <span class="tag-mini">${computeScore(state)}PTS</span>
            </div>
            <button type="button" class="btn95 sm" id="secret-reset-top">RESET</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-bottom:7px;font-size:0.72rem;font-weight:800;font-family:var(--font-mono,Consolas,monospace);">
            <div class="sunken-box" style="padding:5px 7px;background:#fff;">
              <div style="display:flex;justify-content:space-between;margin-bottom:3px;">
                <span>HP ${state.hp}/${getMaxHp(state)}</span>
                <span>SHD ${state.shield}</span>
              </div>
              <div style="height:8px;background:#dcdcdc;border:1px solid #111;">
                <div style="height:100%;width:${hpPct}%;background:#ff4757;transition:width 0.16s ease;"></div>
              </div>
            </div>
            <div class="sunken-box" style="padding:5px 7px;background:#fff;">
              <div style="display:flex;justify-content:space-between;margin-bottom:3px;">
                <span>LV.${state.level}</span>
                <span>${state.level >= MAX_LEVEL ? 'MAX' : `${state.xp}/${needXp}`}</span>
              </div>
              <div style="height:8px;background:#dcdcdc;border:1px solid #111;">
                <div style="height:100%;width:${xpPct}%;background:#05d9e8;transition:width 0.16s ease;"></div>
              </div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,165px);gap:8px;align-items:start;">
            <div class="${state.shakeBoard ? 'sec-board-shake' : ''}" style="display:grid;grid-template-columns:repeat(${BOARD_SIZE},minmax(0,1fr));border:3px solid #111;background:#111;max-width:390px;width:100%;box-shadow:4px 4px 0 rgba(0,0,0,0.35);">
              ${cellsHtml.join('')}
            </div>

            <div class="sunken-box" style="padding:7px;background:#10141c;color:#39ff14;font-family:var(--font-mono,Consolas,monospace);font-size:0.68rem;">
              <div style="display:flex;flex-direction:column;gap:4px;max-height:245px;overflow-y:auto;">
                ${state.logs.map(l => `<div style="border-bottom:1px dashed rgba(57,255,20,0.2);padding-bottom:2px;">&gt; ${esc(l)}</div>`).join('')}
              </div>
            </div>
          </div>

          ${renderChoiceOverlay(state)}
          ${bannerHtml}
          ${renderAbilitySummaryBar(state)}
          ${renderLeaderboardPanel(state)}
        </div>
      `;

      stage.querySelectorAll('[data-mx][data-my]').forEach(btn => {
        const mx = Number(btn.dataset.mx);
        const my = Number(btn.dataset.my);
        btn.addEventListener('mouseenter', () => {
          if (busyTurn || state.status !== 'playing') return;
          hoverTarget = { x: mx, y: my };
          paint();
        });
        btn.addEventListener('mouseleave', () => {
          if (!hoverTarget) return;
          if (hoverTarget.x === mx && hoverTarget.y === my) {
            hoverTarget = null;
            paint();
          }
        });
        btn.addEventListener('click', () => {
          advanceOneSecond(mx, my);
        });
      });

      stage.querySelectorAll('.secret-choice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.cidx);
          selectAbility(idx);
        });
      });

      const rerollBtn = stage.querySelector('#secret-reroll-btn');
      if (rerollBtn) rerollBtn.addEventListener('click', rerollChoices);

      const restartBtn = stage.querySelector('#secret-restart-btn');
      if (restartBtn) restartBtn.addEventListener('click', restartGame);

      const resetTopBtn = stage.querySelector('#secret-reset-top');
      if (resetTopBtn) resetTopBtn.addEventListener('click', restartGame);

      const submitScoreBtn = stage.querySelector('#secret-submit-score-btn');
      if (submitScoreBtn) {
        submitScoreBtn.addEventListener('click', () => {
          const inputEl = stage.querySelector('#secret-player-input');
          submitScoreNow(inputEl ? inputEl.value : '');
        });
      }

      const refreshLbBtn = stage.querySelector('#secret-refresh-lb-btn');
      if (refreshLbBtn) {
        refreshLbBtn.addEventListener('click', () => {
          lbStatusMsg = 'SYNC...';
          paint();
          refreshLeaderboard(true).then(() => {
            if (!destroyed) {
              lbStatusMsg = '';
              paint();
            }
          });
        });
      }
    }

    paint();
    refreshLeaderboard(true);
  }

  function openSecRetExeWindow() {
    ensureIconStyles();

    if (typeof window.openSecRetWindow === 'function' && !window.__openingSecRetFromModule) {
      window.__openingSecRetFromModule = true;
      try {
        window.openSecRetWindow();
        return;
      } catch {
        // fallback below
      } finally {
        window.__openingSecRetFromModule = false;
      }
    }

    let winEl = document.getElementById(SECRET_WIN_ID);
    if (!winEl) {
      winEl = document.createElement('div');
      winEl.id = SECRET_WIN_ID;
      winEl.className = 'floating-win';
      winEl.dataset.winTitle = '[EXE] SEC-RET.exe';
      winEl.dataset.dynamic = 'true';
      winEl.style.cssText = 'width:min(680px, calc(100vw - 16px)); left:96px; top:56px; z-index:220;';
      winEl.innerHTML = `
        <div class="win-titlebar draggable" style="background:#000080;color:#ffffff;">
          <div class="win-title-left">
            <span class="win-title-dot" style="background:#ffe600;"></span>
            <span>SEC-RET.exe — 1-Sec Return Defense</span>
          </div>
          <div class="win-controls">
            <button type="button" class="win-ctrl-btn" data-action="minimize" data-target="${SECRET_WIN_ID}" title="_">_</button>
            <button type="button" class="win-ctrl-btn close" data-action="close" data-target="${SECRET_WIN_ID}" title="X">X</button>
          </div>
        </div>
        <div class="win-body" style="padding:10px;max-height:78vh;overflow-y:auto;">
          <div id="sec-ret-exe-stage"></div>
        </div>
      `;
      (document.getElementById('dynamic-windows-container') || document.body).appendChild(winEl);
      if (typeof enableWindowDrag === 'function') {
        try { enableWindowDrag(winEl); } catch {}
      }
    }

    winEl.classList.add('open');
    winEl.style.display = 'flex';
    if (typeof openWindow === 'function') {
      try { openWindow(SECRET_WIN_ID); } catch {}
    }

    const stage = document.getElementById('sec-ret-exe-stage');
    const mod = window.GamePackModules && window.GamePackModules.secret;
    if (stage && mod && typeof mod.render === 'function') {
      if (typeof winEl.__cleanupSecRet === 'function') {
        try { winEl.__cleanupSecRet(); } catch {}
      }
      mod.render({
        stage,
        icons: window.ICONS || window.RetroIcons || window.GAMEPACK_PIXEL_ICONS || {},
        playTone: window.playRetroTone || function () {},
        esc: window.esc || function (s) {
          return String(s ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
          }[c]));
        },
        setCleanup(fn) {
          winEl.__cleanupSecRet = fn;
        }
      });
    }
  }

  function ensureSecRetIcon() {
    ensureIconStyles();

    const existingCandidates = Array.from(
      document.querySelectorAll('[data-app], [data-win], [data-target], button, a, .desktop-icon, .desk-icon, .icon-item')
    ).filter(el => {
      if (el.id === SECRET_DESKTOP_BTN_ID) return false;
      const txt = (el.textContent || '').trim().toUpperCase();
      const attr = `${el.dataset.app || ''} ${el.dataset.win || ''} ${el.dataset.target || ''}`.toUpperCase();
      return txt.includes('SEC-RET') || attr.includes('SEC-RET') || attr.includes('SECRET');
    });

    existingCandidates.forEach(el => {
      if (!el.dataset.secRetBound) {
        el.dataset.secRetBound = '1';
        el.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          openSecRetExeWindow();
        });
      }
      const iconBox = el.querySelector('.desk-icon-box, .icon-img, .app-icon, svg, img');
      if (!iconBox) {
        const wrap = document.createElement('span');
        wrap.className = 'sec-ret-inline-icon';
        wrap.innerHTML = SECRET_EXE_ICON_SVG;
        el.prepend(wrap);
      } else if (iconBox.tagName === 'IMG' && (!iconBox.complete || iconBox.naturalWidth === 0)) {
        const wrap = document.createElement('span');
        wrap.className = 'sec-ret-inline-icon';
        wrap.innerHTML = SECRET_EXE_ICON_SVG;
        iconBox.replaceWith(wrap);
      }
    });

    const desktopContainer =
      document.querySelector('.desktop-icons') ||
      document.querySelector('#desktop-icons') ||
      document.querySelector('.desktop');

    if (desktopContainer && !document.getElementById(SECRET_DESKTOP_BTN_ID)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = SECRET_DESKTOP_BTN_ID;
      btn.className = 'desk-icon';
      btn.title = 'SEC-RET.exe';
      btn.innerHTML = `
        <div class="desk-icon-box" style="background:#141824;display:flex;align-items:center;justify-content:center;">${SECRET_EXE_ICON_SVG}</div>
        <span>SEC-RET.exe</span>
      `;
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        openSecRetExeWindow();
      });
      desktopContainer.appendChild(btn);
    }
  }

  let iconSyncRafId = null;
  function scheduleSecRetIconSync() {
    if (iconSyncRafId !== null) return;
    iconSyncRafId = requestAnimationFrame(() => {
      iconSyncRafId = null;
      ensureSecRetIcon();
    });
  }

  function initSecRetIconSync() {
    ensureSecRetIcon();

    window.addEventListener('window:closed', ev => {
      if (ev.detail && ev.detail.id === SECRET_WIN_ID) {
        const winEl = document.getElementById(SECRET_WIN_ID);
        if (winEl && typeof winEl.__cleanupSecRet === 'function') {
          try { winEl.__cleanupSecRet(); } catch {}
          winEl.__cleanupSecRet = null;
        }
      }
    });

    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type !== 'childList' || !m.addedNodes.length) continue;
        for (const node of m.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.id === SECRET_DESKTOP_BTN_ID || node.closest(`#${SECRET_DESKTOP_BTN_ID}`)) continue;
          if (node.matches?.('#desktop-icons, .desktop-icons, .desktop, [data-app], [data-win], [data-target], button, a, .desktop-icon, .desk-icon, .icon-item') ||
              node.querySelector?.('[data-app], [data-win], [data-target], button, a, .desktop-icon, .desk-icon, .icon-item')) {
            scheduleSecRetIconSync();
            return;
          }
        }
      }
    });
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSecRetIconSync);
  } else {
    initSecRetIconSync();
  }

  window.openSecRetExeWindow = openSecRetExeWindow;
  window.ensureSecRetIcon = ensureSecRetIcon;

  window.GamePackModules.secret = {
    id: 'secret',
    title: 'SEC-RET // RETURN DEFENSE',
    render: renderSecretGame,
    openWindow: openSecRetExeWindow,
    ensureIcon: ensureSecRetIcon
  };
})();
