// ============================================================
// MY-ARCHIVE 95 OS — SEC-RET (1-Sec Turn Chess Return Defense + Combat/Defense FX)
// (Class Shop, Inheritance, Skill-Specific Attack/Hit & Defense Visual FX)
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.secRet = 'v2026.12.09-sec-ret-v9-combat-fx';

  window.GamePackModules = window.GamePackModules || {};

  const DEFAULT_GAS_URL =
    'https://script.google.com/macros/s/AKfycbwH-hzWi2Z3_oTFt0PWBhzYMP10VEx4e-32E9EW7d5SMF2k_bwxQL0_3ONaQ8Ze3sdKUQ/exec';
  const LEADERBOARD_CACHE_KEY = 'myarchive95_secret_leaderboard_v1';
  const UNLOCKED_CHARS_KEY = 'myarchive95_secret_unlocked_chars_v1';
  const SELECTED_CHAR_KEY = 'myarchive95_secret_selected_char_v1';
  const LOCAL_FALLBACK_PTS_KEY = 'myarchive95_secret_local_pts_v1';

  const ICON_STYLE_ID = 'myarchive95-secret-icon-style';
  const SECRET_WIN_ID = 'win-sec-ret-exe';
  const SECRET_DESKTOP_BTN_ID = 'sec-ret-desktop-icon-btn';

  const BOARD_SIZE = 7;
  const MAX_LEVEL = 30;
  const STEP_MS = 230;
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
      retEcho: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" fill="none" stroke="#00f5d4" stroke-width="2" stroke-dasharray="3 2"/></svg>`,
      pawn: `<svg viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="3" width="10" height="5" fill="#74b9ff" stroke="#111" stroke-width="1.5"/><rect x="9" y="5" width="6" height="2" fill="#ffe600"/><rect x="5" y="9" width="7" height="10" fill="#0984e3" stroke="#111" stroke-width="1.5"/><rect x="7" y="11" width="3" height="6" fill="#ffe600"/><rect x="13" y="9" width="6" height="9" fill="#dfe6e9" stroke="#111" stroke-width="1.5"/><rect x="16" y="6" width="2" height="6" fill="#ffffff"/></svg>`,
      knight: `<svg viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><polygon points="7,19 8,8 15,4 18,8 14,12 17,19" fill="#ff9f43" stroke="#111" stroke-width="1.5"/><rect x="11" y="6" width="2" height="2" fill="#111"/><rect x="6" y="13" width="4" height="6" fill="#e67e22" stroke="#111" stroke-width="1.2"/></svg>`,
      bishop: `<svg viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><polygon points="12,2 17,9 15,19 9,19 7,9" fill="#a29bfe" stroke="#111" stroke-width="1.5"/><rect x="11" y="5" width="2" height="5" fill="#ffe600"/><rect x="9" y="7" width="6" height="2" fill="#ffe600"/></svg>`,
      rook: `<svg viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="13" width="13" height="6" fill="#d63031" stroke="#111" stroke-width="1.5"/><rect x="6" y="7" width="7" height="6" fill="#ffe600" stroke="#111" stroke-width="1.4"/><rect x="7" y="4" width="5" height="3" fill="#ff7675" stroke="#111" stroke-width="1.2"/><rect x="13" y="9" width="9" height="2" fill="#05d9e8"/><polygon points="21,7 24,10 21,13" fill="#ffffff"/></svg>`,
      queen: `<svg viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><polygon points="4,8 7,12 12,5 17,12 20,8 18,19 6,19" fill="#ffe600" stroke="#111" stroke-width="1.5"/><circle cx="12" cy="13" r="2.2" fill="#ff2a6d"/></svg>`,
      king: `<svg viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><rect x="11" y="2" width="2" height="5" fill="#ffe600"/><rect x="9" y="4" width="6" height="2" fill="#ffe600"/><rect x="6" y="7" width="12" height="12" fill="#2d3436" stroke="#ffe600" stroke-width="1.6"/><polygon points="8,11 12,8 16,11 15,17 9,17" fill="#00f5d4"/></svg>`
    },
    attacks: {
      pawnShield: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M4 3h10v6l-5 6-5-6V3z" fill="#0984e3" stroke="#111" stroke-width="1.4"/><rect x="8" y="5" width="2" height="6" fill="#ffe600"/></svg>`,
      rookLance: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><rect x="2" y="8" width="11" height="2.5" fill="#05d9e8" stroke="#111" stroke-width="1"/><polygon points="12,5 17,9.2 12,13.5" fill="#ffe600" stroke="#111" stroke-width="1.1"/></svg>`,
      kingBlade: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="9,2 12,11 6,11" fill="#00f5d4" stroke="#111" stroke-width="1.2"/><rect x="5" y="11" width="8" height="2" fill="#ffe600"/><rect x="8" y="13" width="2" height="3" fill="#111"/></svg>`,
      rook: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><rect x="4" y="3" width="10" height="4" fill="#ff2a6d"/><rect x="6" y="7" width="6" height="6" fill="#ff2a6d"/><rect x="3" y="13" width="12" height="2" fill="#111"/></svg>`,
      bishop: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="9,2 14,9 9,16 4,9" fill="#a29bfe" stroke="#111" stroke-width="1.5"/></svg>`,
      knight: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M5 15V9l4-6 4 2-2 4h3v6H5z" fill="#ff9f43" stroke="#111" stroke-width="1.2"/></svg>`,
      queen: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="2,14 4,5 9,10 14,5 16,14" fill="#ffe600" stroke="#111" stroke-width="1.2"/></svg>`,
      retEchoStrike: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="6" fill="none" stroke="#00f5d4" stroke-width="2"/><circle cx="9" cy="9" r="2" fill="#00f5d4"/></svg>`,
      retRewindWave: `<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><polygon points="11,3 4,9 11,15" fill="#39ff14" stroke="#111" stroke-width="1.2"/></svg>`
    },
    fx: {
      shieldBash: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v7l-7 9-7-9V4z" fill="rgba(9,132,227,0.55)" stroke="#74b9ff" stroke-width="2"/><path d="M10 7h4v8h-4z" fill="#ffe600"/></svg>`,
      lanceBeam: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="9" width="15" height="6" fill="rgba(5,217,232,0.55)" stroke="#05d9e8" stroke-width="1.6"/><polygon points="15,5 23,12 15,19" fill="#ffe600" stroke="#111" stroke-width="1.4"/></svg>`,
      prismBeam: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 22,12 12,22 2,12" fill="rgba(162,155,254,0.48)" stroke="#a29bfe" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#ffffff"/></svg>`,
      knightShock: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="rgba(255,159,67,0.42)" stroke="#ff9f43" stroke-width="2.2" stroke-dasharray="4 2"/><polygon points="12,5 15,12 12,19 9,12" fill="#ffe600"/></svg>`,
      queenWave: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9" fill="rgba(255,230,0,0.55)" stroke="#ff2a6d" stroke-width="1.6"/></svg>`,
      kingSlash: `<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="3" x2="21" y2="21" stroke="#00f5d4" stroke-width="3.5"/><line x1="21" y1="3" x2="3" y2="21" stroke="#ffe600" stroke-width="2"/></svg>`,
      retPulse: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#00f5d4" stroke-width="2.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#39ff14" stroke-width="2"/></svg>`,
      critSpark: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,1 14,8 22,6 16,12 22,18 14,16 12,23 10,16 2,18 8,12 2,6 10,8" fill="#ffe600" stroke="#ff2a6d" stroke-width="1.4"/></svg>`,
      aegisDome: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="rgba(5,217,232,0.34)" stroke="#05d9e8" stroke-width="2.4"/><polygon points="12,6 17,9 17,15 12,18 7,15 7,9" fill="none" stroke="#ffffff" stroke-width="1.3"/></svg>`,
      shieldBlock: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="rgba(5,217,232,0.55)" stroke="#ffffff" stroke-width="2.5"/><path d="M8 12l3 3 5-6" fill="none" stroke="#ffe600" stroke-width="2.4"/></svg>`,
      thornSpike: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9" fill="#a29bfe" stroke="#111" stroke-width="1.5"/></svg>`,
      returnVortex: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="rgba(57,255,20,0.35)" stroke="#39ff14" stroke-width="2.5" stroke-dasharray="5 3"/><polygon points="13,6 7,12 13,18" fill="#ffe600"/></svg>`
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

  // ------------------------------------------------------------
  // 6종 체스 기물 캐릭터 정의
  // ------------------------------------------------------------
  const CHARACTER_CLASSES = {
    pawn: {
      id: 'pawn',
      name: '폰',
      role: '중장 방패 기사',
      cost: 0,
      accent: '#0984e3',
      attackSummary: '근접 1칸 방패 강타 (적 1칸 밀쳐내기)',
      traitSummary: '고체력·고방어 기사 · 피격 피해 경감 & 반사 특화',
      baseMaxHp: 136,
      baseAtk: 15,
      baseArmor: 5,
      dmgTakenMult: 0.85,
      critChance: 0.1,
      multRet: 1.0,
      maxDice: 3,
      choiceCount: 3,
      initLoadout(st) {
        st.attacks.pawnShield = 1;
        st.defenses.thorn = 1;
        st.shield = 16;
      }
    },
    knight: {
      id: 'knight',
      name: '나이트',
      role: '기동 척후 기사',
      cost: 150,
      accent: '#e67e22',
      attackSummary: 'L자 8방향 도약 충격파 (고치명타)',
      traitSummary: '기본 L자 기동 보유 · 치명타 확률 26% 특화',
      baseMaxHp: 105,
      baseAtk: 15,
      baseArmor: 2,
      dmgTakenMult: 1.0,
      critChance: 0.26,
      multRet: 1.1,
      maxDice: 3,
      choiceCount: 3,
      initLoadout(st) {
        st.attacks.knight = 1;
        st.moveModes.knight = 1;
      }
    },
    bishop: {
      id: 'bishop',
      name: '비숍',
      role: '대각 프리즘 사제',
      cost: 220,
      accent: '#6c5ce7',
      attackSummary: '대각선 4방향 4칸 프리즘 광선',
      traitSummary: 'RET 위력 ×1.30 · 원거리 대각 제압 및 시간 회귀 특화',
      baseMaxHp: 96,
      baseAtk: 14,
      baseArmor: 2,
      dmgTakenMult: 1.0,
      critChance: 0.14,
      multRet: 1.3,
      maxDice: 3,
      choiceCount: 3,
      initLoadout(st) {
        st.attacks.bishop = 1;
        st.attacks.retEcho = 1;
      }
    },
    rook: {
      id: 'rook',
      name: '룩',
      role: '창을 든 말 탄 중기병',
      cost: 300,
      accent: '#d63031',
      attackSummary: '상하좌우 4칸 기병창 직선 관통 돌격',
      traitSummary: '기본 직선 활주 보유 · 일직선 적 동시 관통 & 후열 추가 피해',
      baseMaxHp: 118,
      baseAtk: 17,
      baseArmor: 3,
      dmgTakenMult: 0.95,
      critChance: 0.15,
      multRet: 1.0,
      maxDice: 3,
      choiceCount: 3,
      initLoadout(st) {
        st.attacks.rookLance = 1;
        st.moveModes.dashRange = 1;
      }
    },
    queen: {
      id: 'queen',
      name: '퀸',
      role: '전방위 왕관 지휘관',
      cost: 450,
      accent: '#b8860b',
      attackSummary: '전방위 8방향 2칸 왕관 파동',
      traitSummary: '직선·대각선 동시 제압 · 균형 잡힌 상급 지휘관',
      baseMaxHp: 112,
      baseAtk: 16,
      baseArmor: 3,
      dmgTakenMult: 0.95,
      critChance: 0.18,
      multRet: 1.15,
      maxDice: 4,
      choiceCount: 3,
      initLoadout(st) {
        st.attacks.queen = 1;
      }
    },
    king: {
      id: 'king',
      name: '킹',
      role: '만능 계승 군주',
      cost: 600,
      accent: '#111111',
      attackSummary: '인접 1칸 왕의 단검 (짧은 사거리)',
      traitSummary: 'HP·방어 취약(피격 +15%) 대신 모든 기물의 전용 능력까지 4택 전승 가능',
      baseMaxHp: 76,
      baseAtk: 13,
      baseArmor: 0,
      dmgTakenMult: 1.15,
      critChance: 0.16,
      multRet: 1.2,
      maxDice: 4,
      choiceCount: 4,
      canLearnAllSignatures: true,
      initLoadout(st) {
        st.attacks.kingBlade = 1;
      }
    }
  };

  function getMergedSpriteBank() {
    const bank = (window.GamePackModules && window.GamePackModules.secretSprites) || {};
    return {
      hero: { ...FALLBACK_SPRITES.hero, ...(bank.hero || {}) },
      attacks: { ...FALLBACK_SPRITES.attacks, ...(bank.attacks || {}) },
      fx: { ...FALLBACK_SPRITES.fx, ...(bank.fx || {}) },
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
            rgba(0, 0, 0, 0.12) 0px,
            rgba(0, 0, 0, 0.12) 1px,
            rgba(255, 255, 255, 0.02) 1px,
            rgba(255, 255, 255, 0.02) 3px
          ),
          radial-gradient(circle at center, transparent 70%, rgba(0, 0, 0, 0.22) 100%);
      }

      /* 보드 & 피격 쉐이크 */
      @keyframes secBoardShake {
        0%, 100% { transform: translate(0, 0); }
        20% { transform: translate(-4px, 2px); }
        40% { transform: translate(4px, -2px); }
        60% { transform: translate(-3px, -2px); }
        80% { transform: translate(3px, 2px); }
      }
      @keyframes secHitFlash {
        0% { transform: scale(1.2); filter: brightness(2.2) contrast(1.3); }
        50% { transform: scale(0.92); filter: brightness(1.5); }
        100% { transform: scale(1); filter: brightness(1); }
      }
      @keyframes secFloatUp {
        0% { transform: translateY(5px) scale(0.82); opacity: 1; }
        65% { transform: translateY(-9px) scale(1.08); opacity: 1; }
        100% { transform: translateY(-16px) scale(0.96); opacity: 0; }
      }

      /* 스킬별 전용 모션 애니메이션 */
      @keyframes secFxLanceThrust {
        0% { opacity: 0.98; transform: scale(0.75); filter: brightness(1.6); }
        55% { opacity: 0.92; transform: scale(1.08); }
        100% { opacity: 0.18; transform: scale(1); }
      }
      @keyframes secFxShieldBash {
        0% { opacity: 0.98; transform: scale(0.65); }
        50% { opacity: 0.95; transform: scale(1.16); }
        100% { opacity: 0.2; transform: scale(1); }
      }
      @keyframes secFxRippleRing {
        0% { opacity: 0.95; transform: scale(0.45); }
        70% { opacity: 0.8; transform: scale(1.12); }
        100% { opacity: 0.12; transform: scale(1.25); }
      }
      @keyframes secFxSlashCross {
        0% { opacity: 1; transform: scale(0.5) rotate(-18deg); }
        50% { opacity: 0.95; transform: scale(1.14) rotate(0deg); }
        100% { opacity: 0.15; transform: scale(1) rotate(8deg); }
      }
      @keyframes secFxCritBurst {
        0% { opacity: 1; transform: scale(0.4) rotate(0deg); filter: brightness(1.8); }
        50% { opacity: 1; transform: scale(1.24) rotate(25deg); }
        100% { opacity: 0; transform: scale(1.35) rotate(45deg); }
      }
      @keyframes secFxDefenseDome {
        0% { opacity: 0.2; transform: scale(0.6); }
        45% { opacity: 0.98; transform: scale(1.12); filter: brightness(1.4); }
        100% { opacity: 0.35; transform: scale(1); }
      }
      @keyframes secFxReturnVortex {
        0% { opacity: 1; transform: scale(1.3) rotate(180deg); }
        60% { opacity: 0.9; transform: scale(0.95) rotate(0deg); }
        100% { opacity: 0.2; transform: scale(1.1) rotate(-90deg); }
      }
      @keyframes secHeroBob {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-2px); }
      }

      .sec-board-shake { animation: secBoardShake 0.24s steps(4); }
      .sec-cell-hit { animation: secHitFlash 0.26s steps(3); }
      .sec-dmg-pop { animation: secFloatUp 0.56s steps(5) forwards; }
      .sec-hero-idle { animation: secHeroBob 1.1s steps(2) infinite; }

      .sec-fx-overlay {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .sec-fx-overlay svg {
        width: 88% !important;
        height: 88% !important;
        display: block;
      }
      .sec-fx-lance { animation: secFxLanceThrust 0.32s steps(4) forwards; }
      .sec-fx-bash { animation: secFxShieldBash 0.3s steps(4) forwards; }
      .sec-fx-ripple { animation: secFxRippleRing 0.36s steps(4) forwards; }
      .sec-fx-slash { animation: secFxSlashCross 0.28s steps(3) forwards; }
      .sec-fx-crit { animation: secFxCritBurst 0.38s steps(4) forwards; }
      .sec-fx-defense { animation: secFxDefenseDome 0.42s steps(4) forwards; }
      .sec-fx-vortex { animation: secFxReturnVortex 0.45s steps(5) forwards; }

      .sec-shield-aura {
        position: absolute;
        inset: 2px;
        border: 2px solid #05d9e8;
        box-shadow: inset 0 0 6px rgba(5, 217, 232, 0.75);
        pointer-events: none;
        z-index: 2;
      }
      .sec-slow-aura {
        position: absolute;
        inset: 2px;
        border: 1.5px dashed #a29bfe;
        pointer-events: none;
        z-index: 1;
      }

      .sec-move-tile:hover {
        filter: brightness(1.12);
        box-shadow: inset 0 0 0 2px #111111, 0 0 10px rgba(255, 230, 0, 0.85) !important;
        z-index: 6;
      }
      .sec-preview-tile {
        box-shadow: inset 0 0 0 2px #ff2a6d !important;
      }
      .sec-preview-enemy {
        background: #ff7675 !important;
        box-shadow: inset 0 0 0 2px #ff2a6d !important;
      }
      .sec-choice-card:hover {
        transform: translate(-2px, -2px);
        box-shadow: 4px 4px 0 #111111 !important;
        background: #fff9db !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // ------------------------------------------------------------
  // 능력 카드 풀
  // ------------------------------------------------------------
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
      isAvailable(st) {
        return st.level < MAX_LEVEL;
      },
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
      isAvailable(st) {
        return st.level < MAX_LEVEL;
      },
      apply(st, api) {
        api.gainLevels(2, true);
      }
    },
    {
      id: 'sig_pawn_bastion',
      kind: 'signature',
      ownerClass: 'pawn',
      spriteKey: 'pawnShield',
      badge: '폰 진화 · 철벽',
      name: '철벽 방패진',
      statLine: '방어 +3 · 방패 강타 주변 8칸 확장',
      apply(st) {
        st.baseArmor += 3;
        st.attacks.pawnShield = Math.max(1, (st.attacks.pawnShield || 0) + 1);
        st.classPerks.pawnWideBash = true;
      }
    },
    {
      id: 'sig_pawn_fortress',
      kind: 'signature',
      ownerClass: 'pawn',
      spriteKey: 'pawnShield',
      badge: '폰 진화 · 불굴',
      name: '기사의 불굴 갑주',
      statLine: '피격 피해 -15% · 반사 가시 +1',
      apply(st) {
        st.dmgTakenMult = +(st.dmgTakenMult * 0.85).toFixed(3);
        st.defenses.thorn = (st.defenses.thorn || 0) + 1;
      }
    },
    {
      id: 'borrow_pawn_shield',
      kind: 'borrow',
      fromClass: 'pawn',
      spriteKey: 'pawnShield',
      badge: '차용 · 폰 방패',
      name: '중장 방패술 전승',
      statLine: '방어 +2 · 인접 방패 강타(밀쳐내기) 습득',
      apply(st) {
        st.baseArmor += 2;
        st.attacks.pawnShield = (st.attacks.pawnShield || 0) + 1;
      }
    },
    {
      id: 'sig_rook_cavalry_charge',
      kind: 'signature',
      ownerClass: 'rook',
      spriteKey: 'rookLance',
      badge: '룩 진화 · 랜스차지',
      name: '기마 랜스 돌격',
      statLine: '이동 방향으로 5칸 초관통 기병창 추가 발사',
      apply(st) {
        st.attacks.rookLance = Math.max(1, (st.attacks.rookLance || 0) + 1);
        st.classPerks.rookCharge = true;
      }
    },
    {
      id: 'sig_rook_pierce_armor',
      kind: 'signature',
      ownerClass: 'rook',
      spriteKey: 'rookLance',
      badge: '룩 진화 · 파쇄창',
      name: '중기병 파쇄 창끝',
      statLine: '관통 사거리 +1칸 · 관통 적중당 보호막 +5',
      apply(st) {
        st.attacks.rookLance = Math.max(1, (st.attacks.rookLance || 0) + 1);
        st.classPerks.rookShieldOnHit = true;
      }
    },
    {
      id: 'borrow_rook_lance',
      kind: 'borrow',
      fromClass: 'rook',
      spriteKey: 'rookLance',
      badge: '차용 · 룩 기병창',
      name: '기병창 관통술 전승',
      statLine: '상하좌우 4칸 직선 관통 기병창 공격 습득',
      apply(st) {
        st.attacks.rookLance = (st.attacks.rookLance || 0) + 1;
      }
    },
    {
      id: 'sig_knight_trample',
      kind: 'signature',
      ownerClass: 'knight',
      spriteKey: 'knight',
      badge: '나이트 진화 · 유린',
      name: '기마 유린 도약',
      statLine: 'L자 충격파 강화 · 착지 주변 4칸 회전 베기',
      apply(st) {
        st.attacks.knight = Math.max(1, (st.attacks.knight || 0) + 1);
        st.classPerks.knightSweep = true;
      }
    },
    {
      id: 'borrow_knight_combo',
      kind: 'borrow',
      fromClass: 'knight',
      spriteKey: 'knight',
      badge: '차용 · 나이트',
      name: 'L자 도약 전술 전승',
      statLine: 'L자 이동 칸 추가 + L자 8방향 충격파 습득',
      apply(st) {
        st.moveModes.knight = (st.moveModes.knight || 0) + 1;
        st.attacks.knight = (st.attacks.knight || 0) + 1;
      }
    },
    {
      id: 'sig_bishop_refract',
      kind: 'signature',
      ownerClass: 'bishop',
      spriteKey: 'bishop',
      badge: '비숍 진화 · 굴절',
      name: '성광 프리즘 굴절',
      statLine: '대각 광선 강화 · 적중 시 인접 적 연쇄 광선',
      apply(st) {
        st.attacks.bishop = Math.max(1, (st.attacks.bishop || 0) + 1);
        st.classPerks.bishopRefract = true;
      }
    },
    {
      id: 'borrow_bishop_prism',
      kind: 'borrow',
      fromClass: 'bishop',
      spriteKey: 'bishop',
      badge: '차용 · 비숍',
      name: '대각 프리즘 광선 전승',
      statLine: '대각선 4방향 3칸 광선 공격 습득',
      apply(st) {
        st.attacks.bishop = (st.attacks.bishop || 0) + 1;
      }
    },
    {
      id: 'sig_queen_dominion',
      kind: 'signature',
      ownerClass: 'queen',
      spriteKey: 'queen',
      badge: '퀸 진화 · 칙령',
      name: '여왕의 절대 칙령',
      statLine: '전방위 8방향 파동 3칸 확장 · 매 턴 발동',
      apply(st) {
        st.attacks.queen = Math.max(1, (st.attacks.queen || 0) + 1);
        st.classPerks.queenEveryTurn = true;
      }
    },
    {
      id: 'borrow_queen_wave',
      kind: 'borrow',
      fromClass: 'queen',
      spriteKey: 'queen',
      badge: '차용 · 퀸',
      name: '왕관 전방위 파동 전승',
      statLine: '주변 8방향 전방위 파동 공격 습득',
      apply(st) {
        st.attacks.queen = (st.attacks.queen || 0) + 1;
      }
    },
    {
      id: 'sig_king_sovereign',
      kind: 'signature',
      ownerClass: 'king',
      spriteKey: 'kingBlade',
      badge: '킹 진화 · 패왕',
      name: '만왕의 병기 통합',
      statLine: '전승 중첩당 ATK·HP +10% · 주사위 +1',
      apply(st) {
        st.diceLeft += 1;
        st.multAtk = +(st.multAtk * 1.15).toFixed(3);
        st.multHp = +(st.multHp * 1.15).toFixed(3);
        st.hp = Math.min(getMaxHp(st), st.hp + 20);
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
      id: 'move_line_dash',
      kind: 'defense',
      badge: 'DASH +1',
      name: '직선·대각 활주',
      statLine: '연속 이동 사거리 +1칸',
      apply(st) {
        st.moveModes.dashRange = (st.moveModes.dashRange || 0) + 1;
      }
    },
    {
      id: 'def_return_3s',
      kind: 'defense',
      badge: '3S RETURN',
      name: '3초 전 귀환',
      statLine: '치명 위기 시 3초 전 회귀 발동',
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
      statLine: '4초마다 보호막 자동 충전',
      apply(st) {
        st.defenses.aegis = (st.defenses.aegis || 0) + 1;
        st.shield = Math.max(st.shield, getShieldGain(st));
      }
    }
  ];

  // ------------------------------------------------------------
  // 포인트 & 캐릭터 해금 저장소
  // ------------------------------------------------------------
  function loadUnlockedChars() {
    try {
      const raw = localStorage.getItem(UNLOCKED_CHARS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.from(new Set(['pawn', ...(Array.isArray(arr) ? arr : [])]));
    } catch {
      return ['pawn'];
    }
  }

  function saveUnlockedChars(list) {
    try {
      const set = new Set(['pawn', ...(Array.isArray(list) ? list : [])]);
      localStorage.setItem(UNLOCKED_CHARS_KEY, JSON.stringify(Array.from(set)));
    } catch {}
  }

  function loadSelectedCharId() {
    try {
      const id = localStorage.getItem(SELECTED_CHAR_KEY) || 'pawn';
      const unlocked = loadUnlockedChars();
      if (CHARACTER_CLASSES[id] && unlocked.includes(id)) return id;
    } catch {}
    return 'pawn';
  }

  function saveSelectedCharId(id) {
    try {
      if (CHARACTER_CLASSES[id]) localStorage.setItem(SELECTED_CHAR_KEY, id);
    } catch {}
  }

  function getLocalFallbackPoints() {
    try {
      const raw = localStorage.getItem(LOCAL_FALLBACK_PTS_KEY);
      if (raw === null) {
        localStorage.setItem(LOCAL_FALLBACK_PTS_KEY, '300');
        return 300;
      }
      const n = Number(raw);
      return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 300;
    } catch {
      return 300;
    }
  }

  function setLocalFallbackPoints(val) {
    try {
      localStorage.setItem(LOCAL_FALLBACK_PTS_KEY, String(Math.max(0, Math.floor(val))));
    } catch {}
  }

  function createPointWallet(ctx = {}) {
    const readBalance = () => {
      try {
        if (typeof ctx.getPoints === 'function') {
          const v = Number(ctx.getPoints());
          if (Number.isFinite(v)) return v;
        }
        if (typeof window.getArchivePoints === 'function') {
          const v = Number(window.getArchivePoints());
          if (Number.isFinite(v)) return v;
        }
        if (typeof window.getGamePackPoints === 'function') {
          const v = Number(window.getGamePackPoints());
          if (Number.isFinite(v)) return v;
        }
        if (typeof getCurrentUser === 'function') {
          const u = getCurrentUser();
          if (u && Number.isFinite(Number(u.points))) return Number(u.points);
        }
        if (window.currentUser && Number.isFinite(Number(window.currentUser.points))) {
          return Number(window.currentUser.points);
        }
      } catch {}
      return getLocalFallbackPoints();
    };

    const spend = (cost, reason) => {
      if (cost <= 0) return { ok: true };
      const cur = readBalance();
      if (cur < cost) {
        return { ok: false, message: `포인트 부족 (필요: ${cost}PT / 보유: ${cur}PT)` };
      }
      try {
        if (typeof ctx.spendPoints === 'function') {
          const r = ctx.spendPoints(cost, reason);
          if (r && r.ok) return { ok: true };
        }
        if (typeof window.spendArchivePoints === 'function') {
          const r = window.spendArchivePoints(cost, reason);
          if (r && r.ok) return { ok: true };
        }
        if (typeof window.spendGamePackPoints === 'function') {
          const r = window.spendGamePackPoints(cost, reason);
          if (r && r.ok) return { ok: true };
        }
        if (typeof ctx.awardPoints === 'function') {
          const r = ctx.awardPoints(-cost, reason);
          if (r && r.ok) return { ok: true };
        }
        if (typeof window.awardArchivePoints === 'function') {
          const r = window.awardArchivePoints(-cost, reason);
          if (r && r.ok) return { ok: true };
        }
      } catch {}
      setLocalFallbackPoints(cur - cost);
      return { ok: true };
    };

    const earn = (pts, reason) => {
      if (pts <= 0) return { ok: false };
      try {
        const fn =
          typeof ctx.awardPoints === 'function'
            ? ctx.awardPoints
            : typeof window.awardGamePackPoints === 'function'
            ? window.awardGamePackPoints
            : typeof window.awardArchivePoints === 'function'
            ? window.awardArchivePoints
            : null;
        if (fn) {
          const r = fn(pts, reason);
          if (r && r.ok) return { ok: true, earned: pts };
        }
      } catch {}
      setLocalFallbackPoints(getLocalFallbackPoints() + pts);
      return { ok: true, earned: pts };
    };

    return { readBalance, spend, earn };
  }

  // ------------------------------------------------------------
  // 리더보드 & GAS 연동
  // ------------------------------------------------------------
  function getGasUrl() {
    if (typeof GAS_WEB_APP_URL === 'string' && GAS_WEB_APP_URL.trim()) return GAS_WEB_APP_URL.trim();
    if (typeof window.GAS_WEB_APP_URL === 'string' && window.GAS_WEB_APP_URL.trim())
      return window.GAS_WEB_APP_URL.trim();
    if (typeof APPS_SCRIPT_URL === 'string' && APPS_SCRIPT_URL.trim()) return APPS_SCRIPT_URL.trim();
    if (typeof window.APPS_SCRIPT_URL === 'string' && window.APPS_SCRIPT_URL.trim())
      return window.APPS_SCRIPT_URL.trim();
    return DEFAULT_GAS_URL;
  }

  function getCurrentPlayerName() {
    try {
      if (typeof getCurrentUser === 'function') {
        const u = getCurrentUser();
        if (u && u.username) return String(u.username).trim();
      }
      if (window.currentUser && window.currentUser.username)
        return String(window.currentUser.username).trim();
      if (window.activeUser && window.activeUser.username)
        return String(window.activeUser.username).trim();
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
      localStorage.setItem(
        LEADERBOARD_CACHE_KEY,
        JSON.stringify(Array.isArray(entries) ? entries : [])
      );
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
      body: JSON.stringify({ action: 'submit_secret_score', ...payload })
    });
    const data = await res.json();
    if (data && data.status === 'success' && Array.isArray(data.entries)) {
      saveCachedLeaderboard(data.entries);
    }
    return data;
  }

  // ------------------------------------------------------------
  // 전투 수치 & 전용 시각 이펙트 기록
  // ------------------------------------------------------------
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

  function dirToAngle(dx, dy) {
    return Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
  }

  /**
   * 셀별 공격/스킬/방어 시각 이펙트 누적기
   * @param {Object} opts { color, text, isHit, fxKind, angle, isCrit, defKind }
   */
  function markFx(st, x, y, opts = {}) {
    if (x < 0 || y < 0 || x >= BOARD_SIZE || y >= BOARD_SIZE) return;
    const key = `${x},${y}`;
    const prev = st.fxCells.get(key) || {};
    st.fxCells.set(key, {
      color: opts.color || prev.color || '#05d9e8',
      text: opts.text || prev.text || '',
      isHit: Boolean(opts.isHit || prev.isHit),
      fxKind: opts.fxKind || prev.fxKind || '',
      angle: Number.isFinite(opts.angle) ? opts.angle : prev.angle || 0,
      isCrit: Boolean(opts.isCrit || prev.isCrit),
      defKind: opts.defKind || prev.defKind || ''
    });
  }

  function createInitialState(charId = 'pawn') {
    const cls = CHARACTER_CLASSES[charId] || CHARACTER_CLASSES.pawn;
    const startX = Math.floor(BOARD_SIZE / 2);
    const startY = Math.floor(BOARD_SIZE / 2);

    const st = {
      status: 'playing',
      charId: cls.id,
      charName: cls.name,
      charRole: cls.role,
      canLearnAllSignatures: Boolean(cls.canLearnAllSignatures),
      choiceCount: cls.choiceCount || 3,
      inheritedCount: 0,
      sec: 0,
      level: 1,
      xp: 0,
      kills: 0,
      x: startX,
      y: startY,
      lastMoveDir: [0, -1],
      lastAction: 'move',
      baseMaxHp: cls.baseMaxHp,
      baseAtk: cls.baseAtk,
      baseArmor: cls.baseArmor,
      dmgTakenMult: cls.dmgTakenMult,
      multAtk: 1,
      multHp: 1,
      multCritDmg: 1.5,
      multRet: cls.multRet,
      critChance: cls.critChance,
      hp: cls.baseMaxHp,
      shield: 0,
      returnCooldown: 0,
      maxDice: cls.maxDice || 3,
      diceLeft: cls.maxDice || 3,
      choiceQueue: [],
      pendingChoices: null,
      pickedHistory: [],
      scoreSubmittedForRun: false,
      pointAwardedForRun: 0,
      shakeBoard: false,
      classPerks: {},
      attacks: {
        pawnShield: 0,
        rookLance: 0,
        kingBlade: 0,
        rook: 0,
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
      history: [{ sec: 0, x: startX, y: startY, hp: cls.baseMaxHp, shield: 0 }],
      enemies: [],
      fxCells: new Map(),
      logs: [`00s · ${cls.name} 출격`]
    };

    if (typeof cls.initLoadout === 'function') cls.initLoadout(st);
    st.hp = getMaxHp(st);
    st.history[0].hp = st.hp;
    st.history[0].shield = st.shield;

    // 출격 직후 방어막 보유 시 개시 이펙트
    if (st.shield > 0) {
      markFx(st, startX, startY, {
        color: '#05d9e8',
        text: `SHD ${st.shield}`,
        defKind: 'aegisDome'
      });
    }

    spawnInitialEnemies(st);
    return st;
  }

  function pushLog(st, msg) {
    st.logs.unshift(msg);
    if (st.logs.length > 6) st.logs.length = 6;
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
      if (!targets.has(key)) targets.set(key, { x: nx, y: ny, mode });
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
      for (const [dx, dy] of jumps) addTarget(st.x + dx, st.y + dy, 'knight');
    }

    return Array.from(targets.values());
  }

  function computeAttackPreviewCells(st, originX, originY, nextSec, echoPos = null) {
    const preview = new Set();
    const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const diag4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const all8 = [...dirs4, ...diag4];
    const knight8 = [
      [2, 1], [2, -1], [-2, 1], [-2, -1],
      [1, 2], [1, -2], [-1, 2], [-1, -2]
    ];

    const addCell = (tx, ty) => {
      if (tx >= 0 && ty >= 0 && tx < BOARD_SIZE && ty < BOARD_SIZE) {
        preview.add(`${tx},${ty}`);
      }
    };

    if (st.attacks.pawnShield > 0) {
      const list = st.classPerks.pawnWideBash ? all8 : dirs4;
      for (const [dx, dy] of list) addCell(originX + dx, originY + dy);
    }
    if (st.attacks.kingBlade > 0) {
      for (const [dx, dy] of dirs4) addCell(originX + dx, originY + dy);
    }
    if (st.attacks.rookLance > 0) {
      const range = st.classPerks.rookShieldOnHit ? 5 : 4;
      for (const [dx, dy] of dirs4) {
        for (let r = 1; r <= range; r++) {
          const tx = originX + dx * r;
          const ty = originY + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          preview.add(`${tx},${ty}`);
        }
      }
    }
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
      const bRange = st.charId === 'bishop' ? 4 : 3;
      for (const [dx, dy] of diag4) {
        for (let r = 1; r <= bRange; r++) {
          const tx = originX + dx * r;
          const ty = originY + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.knight > 0) {
      for (const [dx, dy] of knight8) addCell(originX + dx, originY + dy);
      if (st.classPerks.knightSweep) {
        for (const [dx, dy] of dirs4) addCell(originX + dx, originY + dy);
      }
    }
    if (st.attacks.queen > 0 && (nextSec % 2 === 0 || st.classPerks.queenEveryTurn)) {
      const qRange = st.classPerks.queenEveryTurn ? 3 : 2;
      for (const [dx, dy] of all8) {
        for (let r = 1; r <= qRange; r++) {
          const tx = originX + dx * r;
          const ty = originY + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          preview.add(`${tx},${ty}`);
        }
      }
    }
    if (st.attacks.retEcho > 0 && echoPos) {
      for (const [dx, dy] of dirs4) addCell(echoPos.x + dx, echoPos.y + dy);
    }
    if (st.attacks.retWave > 0 && nextSec % 3 === 0) {
      for (const [dx, dy] of all8) addCell(originX + dx, originY + dy);
    }
    return preview;
  }

  function makeEnemy(st, forceType = null) {
    const edges = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      edges.push([i, 0], [i, BOARD_SIZE - 1], [0, i], [BOARD_SIZE - 1, i]);
    }
    const freeEdges = edges.filter(
      ([ex, ey]) => !(ex === st.x && ey === st.y) && !getEnemyAt(st, ex, ey)
    );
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

  function rollAbilityChoices(st) {
    const eligible = ABILITY_POOL.filter(card => {
      if (typeof card.isAvailable === 'function' && !card.isAvailable(st)) return false;
      if (card.kind === 'signature') {
        if (st.canLearnAllSignatures) return true;
        return card.ownerClass === st.charId;
      }
      if (card.kind === 'borrow') {
        return card.fromClass !== st.charId;
      }
      return true;
    });

    const pool = eligible.slice();
    const picks = [];
    const targetCount = st.choiceCount || 3;
    while (picks.length < targetCount && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool.splice(idx, 1)[0]);
    }
    return picks;
  }

  function applyLevelUpStatGrowth(st, levelsCount) {
    if (levelsCount <= 0) return;
    const hpBonus = st.charId === 'pawn' ? 12 : st.charId === 'king' ? 5 : 8;
    const atkBonus = st.charId === 'rook' || st.charId === 'queen' ? 3 : 2;
    st.baseMaxHp += hpBonus * levelsCount;
    st.baseAtk += atkBonus * levelsCount;
    if (st.level % 3 === 0 && st.charId !== 'king') st.baseArmor += 1;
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
      if (CHOICE_LEVELS.has(st.level)) st.choiceQueue.push(st.level);
    }
  }

  function flushChoiceQueue(st) {
    if (st.status === 'gameover' || st.status === 'victory') return;
    if (st.pendingChoices) return;
    if (st.choiceQueue.length > 0) {
      const lv = st.choiceQueue.shift();
      st.pendingChoices = rollAbilityChoices(st);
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

  function damageEnemy(st, enemy, rawDmg, opts = {}) {
    if (!enemy || enemy.hp <= 0) return;
    const isCrit = Math.random() < st.critChance;
    const dmg = Math.max(1, Math.round(rawDmg * (isCrit ? st.multCritDmg : 1)));
    enemy.hp -= dmg;
    st.shakeBoard = true;

    markFx(st, enemy.x, enemy.y, {
      color: isCrit ? '#ffe600' : opts.color || '#ff2a6d',
      text: opts.label || (isCrit ? `CRIT ${dmg}!` : `-${dmg}`),
      isHit: true,
      fxKind: opts.fxKind,
      angle: opts.angle,
      isCrit
    });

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
    const scaledIncoming = Math.round(rawIncoming * (st.dmgTakenMult || 1));
    let dmg = Math.max(1, scaledIncoming - st.baseArmor);

    if (st.shield > 0) {
      const absorbed = Math.min(st.shield, dmg);
      st.shield -= absorbed;
      dmg -= absorbed;
      // 방어막 흡수 시각 이펙트
      markFx(st, st.x, st.y, {
        color: '#05d9e8',
        text: `SHD -${absorbed}`,
        isHit: true,
        defKind: 'shieldBlock'
      });
    }

    if (dmg > 0) {
      st.hp = Math.max(0, st.hp - dmg);
      st.shakeBoard = true;
      markFx(st, st.x, st.y, {
        color: '#ff4757',
        text: `-${dmg}`,
        isHit: true
      });
      pushLog(st, `${st.sec}s · HIT -${dmg}`);
    }

    // 가시 반사 방어 이펙트
    if (st.defenses.thorn > 0 && fromEnemy && fromEnemy.hp > 0) {
      const thornDmg = Math.max(4, Math.round(getAtk(st) * 0.45 * st.defenses.thorn));
      damageEnemy(st, fromEnemy, thornDmg, {
        color: '#a29bfe',
        label: `반사 ${thornDmg}`,
        fxKind: 'thornSpike'
      });
    }

    // 3초 전 귀환 발동 시 회귀 소용돌이 이펙트
    if (st.hp <= 0 && st.defenses.return3s > 0 && st.returnCooldown <= 0) {
      const snapIdx = Math.max(0, st.history.length - 1 - 3);
      const snap = st.history[snapIdx] || st.history[0];
      const restoreHp = Math.max(Math.round(getMaxHp(st) * 0.65), snap.hp);
      st.x = snap.x;
      st.y = snap.y;
      st.hp = Math.min(getMaxHp(st), restoreHp);
      st.shield = Math.max(st.shield, snap.shield || 0);
      st.returnCooldown = Math.max(4, 9 - st.defenses.return3s);
      markFx(st, st.x, st.y, {
        color: '#39ff14',
        text: `RET ${snap.sec}s!`,
        isHit: true,
        defKind: 'returnVortex'
      });
      pushLog(st, `${st.sec}s · RET → ${snap.sec}s`);
      return;
    }

    if (st.hp <= 0) {
      st.hp = 0;
      st.status = 'gameover';
      pushLog(st, `${st.sec}s · KO · LV.${st.level}`);
    }
  }

  function tryPushEnemy(st, enemy, dx, dy) {
    if (!enemy || enemy.hp <= 0) return false;
    const px = enemy.x + Math.sign(dx);
    const py = enemy.y + Math.sign(dy);
    if (
      px >= 0 &&
      py >= 0 &&
      px < BOARD_SIZE &&
      py < BOARD_SIZE &&
      !(px === st.x && py === st.y) &&
      !getEnemyAt(st, px, py)
    ) {
      enemy.x = px;
      enemy.y = py;
      return true;
    }
    return false;
  }

  function runAttacksForTurn(st, playTone) {
    const baseAtk = getAtk(st);
    const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const diag4 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const all8 = [...dirs4, ...diag4];
    const knight8 = [
      [2, 1], [2, -1], [-2, 1], [-2, -1],
      [1, 2], [1, -2], [-1, 2], [-1, -2]
    ];

    // 1. 폰: 중장 방패 강타 (방패 돌출 + 넉백 충격파)
    if (st.attacks.pawnShield > 0) {
      const dmg = Math.round(baseAtk * (1.2 + (st.attacks.pawnShield - 1) * 0.35));
      const swingDirs = st.classPerks.pawnWideBash ? all8 : dirs4;
      for (const [dx, dy] of swingDirs) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) continue;
        const angle = dirToAngle(dx, dy);
        markFx(st, tx, ty, { color: 'rgba(9,132,227,0.34)', fxKind: 'shieldBash', angle });
        const hit = getEnemyAt(st, tx, ty);
        if (hit) {
          damageEnemy(st, hit, dmg, {
            color: '#0984e3',
            fxKind: 'shieldBash',
            angle
          });
          if (tryPushEnemy(st, hit, dx, dy)) {
            markFx(st, hit.x, hit.y, {
              color: 'rgba(116,185,255,0.45)',
              text: '밀침!',
              fxKind: 'knightShock'
            });
          }
        }
      }
    }

    // 2. 킹: 왕의 단검 (청록 교차 검격 이펙트)
    if (st.attacks.kingBlade > 0) {
      const dmg = Math.round(baseAtk * 0.95);
      for (const [dx, dy] of dirs4) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) continue;
        markFx(st, tx, ty, { color: 'rgba(0,245,212,0.32)', fxKind: 'kingSlash' });
        const hit = getEnemyAt(st, tx, ty);
        if (hit) {
          damageEnemy(st, hit, dmg, { color: '#00f5d4', fxKind: 'kingSlash' });
        }
      }
    }

    // 3. 룩(말 탄 창기병): 기병창 관통 직선 빔 + 관통 적중 이펙트
    if (st.attacks.rookLance > 0) {
      const baseLanceDmg = Math.round(baseAtk * (1.05 + (st.attacks.rookLance - 1) * 0.35));
      const range = st.classPerks.rookShieldOnHit ? 5 : 4;
      for (const [dx, dy] of dirs4) {
        const angle = dirToAngle(dx, dy);
        let pierceCount = 0;
        for (let r = 1; r <= range; r++) {
          const tx = st.x + dx * r;
          const ty = st.y + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          markFx(st, tx, ty, {
            color: 'rgba(5,217,232,0.3)',
            fxKind: 'lanceBeam',
            angle
          });
          const hit = getEnemyAt(st, tx, ty);
          if (hit) {
            pierceCount += 1;
            const pierceMult = 1 + (pierceCount - 1) * 0.25;
            damageEnemy(st, hit, Math.round(baseLanceDmg * pierceMult), {
              color: '#05d9e8',
              label: pierceCount > 1 ? `관통 ${pierceCount}!` : '',
              fxKind: 'lanceBeam',
              angle
            });
            if (st.classPerks.rookShieldOnHit) {
              st.shield += 5;
              markFx(st, st.x, st.y, {
                color: '#05d9e8',
                text: 'SHD +5',
                defKind: 'aegisDome'
              });
            }
          }
        }
      }

      if (st.classPerks.rookCharge && st.lastMoveDir) {
        const [cdx, cdy] = st.lastMoveDir;
        if (cdx !== 0 || cdy !== 0) {
          const angle = dirToAngle(cdx, cdy);
          for (let r = 1; r <= 5; r++) {
            const tx = st.x + cdx * r;
            const ty = st.y + cdy * r;
            if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
            markFx(st, tx, ty, {
              color: 'rgba(255,230,0,0.42)',
              fxKind: 'lanceBeam',
              angle
            });
            const hit = getEnemyAt(st, tx, ty);
            if (hit) {
              damageEnemy(st, hit, Math.round(baseLanceDmg * 0.8), {
                color: '#ffe600',
                label: '랜스돌격!',
                fxKind: 'lanceBeam',
                angle
              });
            }
          }
        }
      }
    }

    // 4. 차용 룩 빔
    if (st.attacks.rook > 0) {
      const dmg = Math.round(baseAtk * (0.85 + (st.attacks.rook - 1) * 0.35));
      for (const [dx, dy] of dirs4) {
        const angle = dirToAngle(dx, dy);
        for (let r = 1; r <= 3; r++) {
          const tx = st.x + dx * r;
          const ty = st.y + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          markFx(st, tx, ty, {
            color: 'rgba(255,42,109,0.34)',
            fxKind: 'lanceBeam',
            angle
          });
          const hit = getEnemyAt(st, tx, ty);
          if (hit) {
            damageEnemy(st, hit, dmg, {
              color: '#ff2a6d',
              fxKind: 'lanceBeam',
              angle
            });
          }
        }
      }
    }

    // 5. 비숍: 대각 프리즘 광선 & 연쇄 굴절 이펙트
    if (st.attacks.bishop > 0) {
      const dmg = Math.round(baseAtk * (0.95 + (st.attacks.bishop - 1) * 0.35));
      const bRange = st.charId === 'bishop' ? 4 : 3;
      for (const [dx, dy] of diag4) {
        for (let r = 1; r <= bRange; r++) {
          const tx = st.x + dx * r;
          const ty = st.y + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          markFx(st, tx, ty, {
            color: 'rgba(162,155,254,0.35)',
            fxKind: 'prismBeam'
          });
          const hit = getEnemyAt(st, tx, ty);
          if (hit) {
            damageEnemy(st, hit, Math.round(dmg * (1 + (r - 1) * 0.12)), {
              color: '#a29bfe',
              fxKind: 'prismBeam'
            });
            if (st.classPerks.bishopRefract) {
              for (const [rx, ry] of dirs4) {
                const sub = getEnemyAt(st, tx + rx, ty + ry);
                if (sub && sub !== hit) {
                  damageEnemy(st, sub, Math.round(dmg * 0.55), {
                    color: '#a29bfe',
                    label: '굴절!',
                    fxKind: 'prismBeam'
                  });
                }
              }
            }
          }
        }
      }
    }

    // 6. 나이트: L자 도약 낙하 충격파
    if (st.attacks.knight > 0) {
      const dmg = Math.round(baseAtk * (1.1 + (st.attacks.knight - 1) * 0.4));
      for (const [dx, dy] of knight8) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) continue;
        markFx(st, tx, ty, {
          color: 'rgba(255,159,67,0.34)',
          fxKind: 'knightShock'
        });
        const hit = getEnemyAt(st, tx, ty);
        if (hit) {
          damageEnemy(st, hit, dmg, {
            color: '#ff9f43',
            fxKind: 'knightShock'
          });
        }
      }
      if (st.classPerks.knightSweep) {
        for (const [dx, dy] of dirs4) {
          const tx = st.x + dx;
          const ty = st.y + dy;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) continue;
          markFx(st, tx, ty, {
            color: 'rgba(255,159,67,0.34)',
            fxKind: 'kingSlash'
          });
          const hit = getEnemyAt(st, tx, ty);
          if (hit) {
            damageEnemy(st, hit, Math.round(dmg * 0.7), {
              color: '#ff9f43',
              fxKind: 'kingSlash'
            });
          }
        }
      }
    }

    // 7. 퀸: 전방위 왕관 파동 이펙트
    if (st.attacks.queen > 0 && (st.sec % 2 === 0 || st.classPerks.queenEveryTurn)) {
      const dmg = Math.round(baseAtk * (1.15 + (st.attacks.queen - 1) * 0.4));
      const qRange = st.classPerks.queenEveryTurn ? 3 : 2;
      for (const [dx, dy] of all8) {
        for (let r = 1; r <= qRange; r++) {
          const tx = st.x + dx * r;
          const ty = st.y + dy * r;
          if (tx < 0 || ty < 0 || tx >= BOARD_SIZE || ty >= BOARD_SIZE) break;
          markFx(st, tx, ty, {
            color: 'rgba(255,230,0,0.36)',
            fxKind: 'queenWave'
          });
          const hit = getEnemyAt(st, tx, ty);
          if (hit) {
            damageEnemy(st, hit, dmg, {
              color: '#ffe600',
              fxKind: 'queenWave'
            });
          }
        }
      }
    }

    // 8. RET 잔상 공명 파동
    if (st.attacks.retEcho > 0) {
      const echoSnap = st.history[Math.max(0, st.history.length - 1 - 2)];
      if (echoSnap) {
        const echoDmg = Math.round(baseAtk * st.multRet * (0.9 + (st.attacks.retEcho - 1) * 0.35));
        markFx(st, echoSnap.x, echoSnap.y, {
          color: 'rgba(0,245,212,0.38)',
          text: 'RET',
          fxKind: 'retPulse'
        });
        for (const [dx, dy] of dirs4) {
          const tx = echoSnap.x + dx;
          const ty = echoSnap.y + dy;
          markFx(st, tx, ty, {
            color: 'rgba(0,245,212,0.32)',
            fxKind: 'retPulse'
          });
          const hit = getEnemyAt(st, tx, ty);
          if (hit) {
            damageEnemy(st, hit, echoDmg, {
              color: '#00f5d4',
              fxKind: 'retPulse'
            });
          }
        }
      }
    }

    // 9. RET 역행 펄스 파동
    if (st.attacks.retWave > 0 && st.sec % 3 === 0) {
      const waveDmg = Math.round(baseAtk * st.multRet * (1.05 + (st.attacks.retWave - 1) * 0.4));
      for (const [dx, dy] of all8) {
        const tx = st.x + dx;
        const ty = st.y + dy;
        markFx(st, tx, ty, {
          color: 'rgba(57,255,20,0.36)',
          fxKind: 'retPulse'
        });
        const hit = getEnemyAt(st, tx, ty);
        if (hit) {
          damageEnemy(st, hit, waveDmg, {
            color: '#39ff14',
            label: 'RET!',
            fxKind: 'retPulse'
          });
          tryPushEnemy(st, hit, dx, dy);
        }
      }
    }

    st.enemies = st.enemies.filter(e => e.hp > 0);
    if (typeof playTone === 'function') playTone('click');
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

  // ------------------------------------------------------------
  // 메인 스테이지 렌더링
  // ------------------------------------------------------------
  function renderSecretGame(ctx = {}) {
    const { stage, icons = {}, playTone = () => {}, esc, setCleanup } = ctx;
    if (!stage) return;

    const safeEsc =
      typeof esc === 'function'
        ? esc
        : str =>
            String(str ?? '').replace(/[&<>"']/g, c => ({
              '&': '&amp;',
              '<': '&lt;',
              '>': '&gt;',
              '"': '&quot;',
              "'": '&#39;'
            }[c]));

    ensureIconStyles();
    const spriteBank = getMergedSpriteBank();
    const wallet = createPointWallet(ctx);

    let unlockedChars = loadUnlockedChars();
    let selectedCharId = loadSelectedCharId();
    let shopExpanded = true;
    let shopNotice = '';

    let state = createInitialState(selectedCharId);
    let leaderboard = loadCachedLeaderboard();
    let lbStatusMsg = '';
    let busyTurn = false;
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

    function updateHoverPreviewDOM(hoverPos) {
      const cellEls = stage.querySelectorAll('[data-cx][data-cy]');
      if (!cellEls.length) return;

      let previewSet = new Set();
      if (hoverPos && state.status === 'playing' && !busyTurn) {
        const echoSnap = state.history.length >= 2 ? state.history[state.history.length - 2] : null;
        previewSet = computeAttackPreviewCells(state, hoverPos.x, hoverPos.y, state.sec + 1, echoSnap);
      }

      cellEls.forEach(el => {
        const key = `${el.dataset.cx},${el.dataset.cy}`;
        const hasEnemy = el.dataset.hasEnemy === '1';
        const isPrev = previewSet.has(key);
        el.classList.toggle('sec-preview-tile', isPrev && !hasEnemy);
        el.classList.toggle('sec-preview-enemy', isPrev && hasEnemy);
      });
    }

    const handleKeyDown = e => {
      if (destroyed) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (state.status === 'choosing' && state.pendingChoices) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx < state.pendingChoices.length) {
            e.preventDefault();
            selectAbility(idx);
          }
        } else if ((e.key === 'r' || e.key === 'R') && state.diceLeft > 0) {
          e.preventDefault();
          rerollChoices();
        }
        return;
      }

      if (state.status === 'playing' && !busyTurn) {
        const dirMap = {
          ArrowUp: [0, -1],
          w: [0, -1],
          W: [0, -1],
          ArrowDown: [0, 1],
          s: [0, 1],
          S: [0, 1],
          ArrowLeft: [-1, 0],
          a: [-1, 0],
          A: [-1, 0],
          ArrowRight: [1, 0],
          d: [1, 0],
          D: [1, 0],
          q: [-1, -1],
          Q: [-1, -1],
          e: [1, -1],
          E: [1, -1],
          z: [-1, 1],
          Z: [-1, 1],
          c: [1, 1],
          C: [1, 1]
        };
        const delta = dirMap[e.key];
        if (delta) {
          const nx = state.x + delta[0];
          const ny = state.y + delta[1];
          const targets = getMoveTargets(state);
          if (targets.some(t => t.x === nx && t.y === ny)) {
            e.preventDefault();
            advanceOneSecond(nx, ny);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (typeof setCleanup === 'function') {
      setCleanup(() => {
        destroyed = true;
        clearTimers();
        window.removeEventListener('keydown', handleKeyDown);
      });
    }

    async function refreshLeaderboard(forcePaint = true) {
      const list = await fetchSecRetLeaderboard();
      if (destroyed) return;
      leaderboard = list;
      if (forcePaint) paint();
    }

    async function submitScoreNow(playerNameInput = '') {
      const playerName =
        String(playerNameInput || getCurrentPlayerName() || '문태양')
          .trim()
          .slice(0, 20) || '문태양';
      const score = computeScore(state);
      lbStatusMsg = 'SYNC...';
      paint();

      try {
        const res = await submitSecRetLeaderboardScore({
          player: playerName,
          score,
          wave: Math.max(1, Math.floor(state.sec / 5) + 1),
          turns: state.sec,
          mode: `[${state.charName}] LV.${state.level} · ${state.kills}K`,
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

      const earnedPt = Math.max(10, Math.floor(computeScore(state) / 60));
      const res = wallet.earn(earnedPt, `SEC-RET [${state.charName}] 전투 보상`);
      if (res && res.ok) state.pointAwardedForRun = earnedPt;
      submitScoreNow();
    }

    const jumpApi = {
      gainLevels(n, allowChoiceTrigger) {
        if (n <= 0) return;
        const prevChoiceQueue = state.choiceQueue.slice();
        triggerLevelUp(state, n);
        if (!allowChoiceTrigger) state.choiceQueue = prevChoiceQueue;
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
      shopExpanded = false;
      clearTimers();
      state.fxCells.clear();
      state.shakeBoard = false;

      const dx = chosen.x - state.x;
      const dy = chosen.y - state.y;
      state.lastMoveDir = [Math.sign(dx), Math.sign(dy)];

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

      // 에기스 실드 충전 방어 이펙트
      if (state.defenses.aegis > 0 && state.sec % 4 === 0) {
        const gain = getShieldGain(state);
        state.shield = Math.max(st.shield || 0, gain);
        markFx(state, state.x, state.y, {
          color: '#05d9e8',
          text: `SHD +${gain}`,
          defKind: 'aegisDome'
        });
      }

      playTone('click');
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
      if (card.kind === 'borrow' || (card.kind === 'signature' && card.ownerClass !== state.charId)) {
        state.inheritedCount += 1;
        if (state.charId === 'king') {
          state.multAtk = +(state.multAtk * 1.1).toFixed(3);
          state.multRet = +(state.multRet * 1.1).toFixed(3);
        }
      }

      state.pickedHistory.push(card.name);
      state.pendingChoices = null;
      state.status = 'playing';
      pushLog(state, `${state.sec}s · +${card.badge}`);

      playTone('open');
      flushChoiceQueue(state);
      paint();
    }

    function rerollChoices() {
      if (!state.pendingChoices || state.status !== 'choosing') return;
      if (state.diceLeft <= 0) return;
      state.diceLeft -= 1;
      state.pendingChoices = rollAbilityChoices(state);
      playTone('click');
      pushLog(state, `${state.sec}s · DICE (${state.diceLeft}/${state.maxDice})`);
      paint();
    }

    function selectOrUnlockCharacter(charId) {
      const cls = CHARACTER_CLASSES[charId];
      if (!cls) return;

      if (unlockedChars.includes(charId)) {
        selectedCharId = charId;
        saveSelectedCharId(charId);
        shopNotice = `[${cls.name} · ${cls.role}] 병과가 선택되었습니다.`;
        playTone('click');
        restartGame(charId);
        return;
      }

      const spent = wallet.spend(cls.cost, `SEC-RET 기물 병과 해금 [${cls.name}]`);
      if (!spent.ok) {
        shopNotice = spent.message || '포인트가 부족합니다.';
        playTone('boom');
        paint();
        return;
      }

      unlockedChars = Array.from(new Set([...unlockedChars, charId]));
      saveUnlockedChars(unlockedChars);
      selectedCharId = charId;
      saveSelectedCharId(charId);
      shopNotice = `[해금 완료] ${cls.name}(${cls.role}) 출격 준비 완료!`;
      playTone('fanfare');
      restartGame(charId);
    }

    function restartGame(overrideCharId = null) {
      clearTimers();
      busyTurn = false;
      lbStatusMsg = '';
      const targetChar = overrideCharId || selectedCharId || 'pawn';
      state = createInitialState(targetChar);
      playTone('click');
      paint();
    }

    // ------------------------------------------------------------
    // 셀별 스킬 & 방어 이펙트 HTML 생성기
    // ------------------------------------------------------------
    function buildCellFxHtml(fx) {
      if (!fx) return '';

      const fxAnimMap = {
        lanceBeam: 'sec-fx-lance',
        shieldBash: 'sec-fx-bash',
        knightShock: 'sec-fx-ripple',
        prismBeam: 'sec-fx-ripple',
        queenWave: 'sec-fx-ripple',
        kingSlash: 'sec-fx-slash',
        retPulse: 'sec-fx-ripple',
        thornSpike: 'sec-fx-slash'
      };

      const fxSvg = fx.fxKind && spriteBank.fx[fx.fxKind] ? spriteBank.fx[fx.fxKind] : '';
      const fxAnimClass = fxAnimMap[fx.fxKind] || 'sec-fx-ripple';
      const rotateStyle = fx.angle ? `transform:rotate(${fx.angle}deg);` : '';

      const defSvg = fx.defKind && spriteBank.fx[fx.defKind] ? spriteBank.fx[fx.defKind] : '';
      const defAnimClass = fx.defKind === 'returnVortex' ? 'sec-fx-vortex' : 'sec-fx-defense';

      const critSvg = fx.isCrit && spriteBank.fx.critSpark ? spriteBank.fx.critSpark : '';

      return `
        <div style="position:absolute;inset:0;z-index:4;background:${fx.color};opacity:0.42;pointer-events:none;"></div>
        ${
          fxSvg
            ? `<div class="sec-fx-overlay ${fxAnimClass}" style="z-index:5;${rotateStyle}">${fxSvg}</div>`
            : ''
        }
        ${
          defSvg
            ? `<div class="sec-fx-overlay ${defAnimClass}" style="z-index:6;">${defSvg}</div>`
            : ''
        }
        ${
          critSvg
            ? `<div class="sec-fx-overlay sec-fx-crit" style="z-index:7;">${critSvg}</div>`
            : ''
        }
        ${
          fx.text
            ? `<span class="sec-dmg-pop" style="position:absolute;top:1px;right:2px;z-index:8;font-size:0.58rem;font-weight:900;color:${
                fx.isCrit ? '#b30000' : '#111'
              };background:${
                fx.defKind ? '#a8fffa' : '#ffe600'
              };padding:0 3px;border:1px solid #111;font-family:Consolas,monospace;pointer-events:none;white-space:nowrap;">${safeEsc(
                fx.text
              )}</span>`
            : ''
        }
      `;
    }

    // ------------------------------------------------------------
    // UI 서브 패널 렌더러
    // ------------------------------------------------------------
    function renderClassShopPanel() {
      if (!shopExpanded) return '';
      const curPoints = wallet.readBalance();

      return `
        <div class="sunken-box" style="margin-bottom:8px;padding:8px;background:#f4f7ff;border:2px solid #000080;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <span style="font-size:0.76rem;font-weight:900;color:#000080;">
              체스 기물 병과 선택 & 포인트 해금 상점 (보유: ${curPoints.toLocaleString()} PT)
            </span>
            <button type="button" class="btn95 sm" id="secret-close-shop-btn">접기 ▲</button>
          </div>
          ${
            shopNotice
              ? `<div style="margin-bottom:6px;padding:4px 6px;background:#fff8c6;border:1.5px solid #111;font-size:0.71rem;font-weight:900;color:#111;">${safeEsc(
                  shopNotice
                )}</div>`
              : ''
          }
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;">
            ${Object.values(CHARACTER_CLASSES)
              .map(cls => {
                const isUnlocked = unlockedChars.includes(cls.id);
                const isSelected = state.charId === cls.id;
                const heroIcon = wrapSprite(spriteBank.hero[cls.id] || spriteBank.hero.idle, 22);
                return `
                  <div style="background:${
                    isSelected ? '#fff9db' : '#ffffff'
                  };border:2px solid ${
                  isSelected ? '#000080' : '#111'
                };padding:6px;display:flex;flex-direction:column;justify-content:space-between;gap:4px;">
                    <div>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:3px;">
                        <span style="display:inline-flex;align-items:center;gap:5px;font-size:0.78rem;font-weight:900;color:${
                          cls.accent
                        };">
                          ${heroIcon}
                          <span>${safeEsc(cls.name)}</span>
                        </span>
                        <span class="tag-mini" style="background:${
                          isSelected ? '#000080' : isUnlocked ? '#d4f8d4' : '#ffeaa7'
                        };color:${isSelected ? '#ffe600' : '#111'};">
                          ${isSelected ? '출격중' : isUnlocked ? '보유중' : `${cls.cost} PT`}
                        </span>
                      </div>
                      <div style="font-size:0.68rem;font-weight:900;color:#222;margin-bottom:2px;">${safeEsc(
                        cls.role
                      )}</div>
                      <div style="font-size:0.66rem;font-weight:800;color:#004d40;line-height:1.3;">· 공격: ${safeEsc(
                        cls.attackSummary
                      )}</div>
                      <div style="font-size:0.65rem;font-weight:700;color:#444;line-height:1.3;">· 특징: ${safeEsc(
                        cls.traitSummary
                      )}</div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-top:3px;padding-top:3px;border-top:1px dashed #ccc;">
                      <span style="font-family:Consolas,monospace;font-size:0.64rem;font-weight:800;color:#333;">
                        HP ${cls.baseMaxHp} · ATK ${cls.baseAtk} · ARM ${cls.baseArmor}
                      </span>
                      <button type="button" class="btn95 sm ${
                        isSelected ? 'sky' : isUnlocked ? 'green' : 'yellow'
                      }" data-pick-char="${cls.id}">
                        ${isSelected ? '재출격' : isUnlocked ? '선택' : `구매 (${cls.cost}PT)`}
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    function renderLeaderboardPanel(st) {
      const curScore = computeScore(st);
      const topRows = (Array.isArray(leaderboard) ? leaderboard : []).slice(0, 8);

      return `
        <div class="sunken-box" style="margin-top:8px;padding:7px;background:#ffffff;font-size:0.72rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;border-bottom:1px solid #808080;padding-bottom:4px;">
            <strong style="color:#000080;">RANK · ${curScore}PTS</strong>
            <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">
              <input type="text" id="secret-player-input" value="${safeEsc(
                getCurrentPlayerName()
              )}" maxlength="20" style="width:82px;padding:2px 5px;font-size:0.7rem;border:1.5px solid #111;" />
              <button type="button" class="btn95 sm green" id="secret-submit-score-btn">SAVE</button>
              <button type="button" class="btn95 sm" id="secret-refresh-lb-btn">↻</button>
            </div>
          </div>
          ${
            lbStatusMsg
              ? `<div style="margin-bottom:4px;font-size:0.7rem;font-weight:900;color:#000080;">${safeEsc(
                  lbStatusMsg
                )}</div>`
              : ''
          }
          ${
            topRows.length === 0
              ? `<div style="padding:8px;text-align:center;color:#666;">---</div>`
              : `
              <div style="max-height:128px;overflow-y:auto;">
                ${topRows
                  .map(
                    (row, idx) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 5px;border-bottom:1px solid #e5e5e5;font-family:var(--font-mono,Consolas,monospace);font-size:0.7rem;">
                    <span><strong>#${idx + 1} ${safeEsc(row.player || 'ANON')}</strong> · ${safeEsc(
                      row.mode || '-'
                    )} · ${safeEsc(row.turns ?? 0)}s</span>
                    <strong style="color:#b30000;">${safeEsc(row.score ?? 0)}</strong>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
          }
        </div>
      `;
    }

    function renderAbilitySummaryBar(st) {
      const chips = [];
      if (st.attacks.pawnShield > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.pawnShield, 13)}방패×${st.attacks.pawnShield}`);
      if (st.attacks.rookLance > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.rookLance, 13)}기병창×${st.attacks.rookLance}`);
      if (st.attacks.kingBlade > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.kingBlade, 13)}왕검×${st.attacks.kingBlade}`);
      if (st.attacks.rook > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.rook, 13)}×${st.attacks.rook}`);
      if (st.attacks.bishop > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.bishop, 13)}×${st.attacks.bishop}`);
      if (st.attacks.knight > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.knight, 13)}×${st.attacks.knight}`);
      if (st.attacks.queen > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.queen, 13)}×${st.attacks.queen}`);
      if (st.attacks.retEcho > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.retEchoStrike, 13)}×${st.attacks.retEcho}`);
      if (st.attacks.retWave > 0)
        chips.push(`${wrapSprite(spriteBank.attacks.retRewindWave, 13)}×${st.attacks.retWave}`);
      if (st.inheritedCount > 0)
        chips.push(`<span class="tag-mini" style="background:#ffeaa7;">전승×${st.inheritedCount}</span>`);
      if (st.defenses.return3s > 0)
        chips.push(
          `<span class="tag-mini">3S:${st.returnCooldown > 0 ? `${st.returnCooldown}s` : 'RDY'}</span>`
        );
      if (st.defenses.chronoSlow > 0)
        chips.push(`<span class="tag-mini">SLOW×${st.defenses.chronoSlow}</span>`);
      if (st.defenses.aegis > 0 || st.shield > 0)
        chips.push(`<span class="tag-mini">SHD:${st.shield}</span>`);
      if (st.defenses.thorn > 0)
        chips.push(`<span class="tag-mini">THN×${st.defenses.thorn}</span>`);
      if (st.moveModes.knight > 0)
        chips.push(`<span class="tag-mini">L×${st.moveModes.knight}</span>`);
      if (st.moveModes.dashRange > 0)
        chips.push(`<span class="tag-mini">DASH+${st.moveModes.dashRange}</span>`);

      const nextChoiceLv = getNextChoiceLevelAfter(st.level);

      return `
        <div class="sunken-box" style="margin-top:8px;padding:6px 8px;background:#fffef5;font-size:0.72rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
          <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
            ${chips.join('') || '<span class="tag-mini">기본 무장</span>'}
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
              ${(icons && icons.star) || '★'} LV.${st.level} 능력 선택 [1~${st.pendingChoices.length}] ${
        st.charId === 'king' ? '· 만능 계승 4택' : ''
      }
            </div>
            <button type="button" class="btn95 sm" id="secret-reroll-btn" ${
              st.diceLeft <= 0 ? 'disabled' : ''
            } style="display:inline-flex;align-items:center;gap:4px;">
              ${diceIcon}
              <span>[R] ${st.diceLeft}/${st.maxDice}</span>
            </button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:7px;">
            ${st.pendingChoices
              .map((c, idx) => {
                const rawIconSvg =
                  (c.spriteKey && spriteBank.attacks[c.spriteKey]) ||
                  (c.kind === 'mult' && spriteBank.abilities.multStat) ||
                  (c.kind === 'jump' && spriteBank.abilities.levelJump) ||
                  (c.kind === 'attack' && spriteBank.abilities.attackMod) ||
                  spriteBank.abilities.defenseMod ||
                  '';
                const iconSvg = wrapSprite(rawIconSvg, 18);
                const badgeBg =
                  c.kind === 'signature'
                    ? '#d4f8d4'
                    : c.kind === 'borrow'
                    ? '#ffeaa7'
                    : '#efefef';
                return `
                <button type="button" class="btn95 sec-choice-card secret-choice-btn" data-cidx="${idx}" style="text-align:left;padding:7px 8px;background:#ffffff;display:flex;flex-direction:column;gap:4px;height:auto;white-space:normal;transition:transform 0.08s ease, box-shadow 0.08s ease;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%;">
                    <span style="display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:0.78rem;">
                      <span class="tag-mini" style="padding:0 4px;">${idx + 1}</span>
                      ${iconSvg}
                      <span>${safeEsc(c.name)}</span>
                    </span>
                    <span class="tag-mini" style="background:${badgeBg};">${safeEsc(c.badge)}</span>
                  </div>
                  <div style="font-size:0.7rem;font-weight:800;color:#222;font-family:var(--font-mono,Consolas,monospace);">${safeEsc(
                    c.statLine
                  )}</div>
                </button>
              `;
              })
              .join('')}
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

      const needXp = xpRequiredForLevel(state.level);
      const xpPct =
        state.level >= MAX_LEVEL ? 100 : Math.min(100, Math.round((state.xp / needXp) * 100));
      const hpPct = Math.max(0, Math.min(100, Math.round((state.hp / getMaxHp(state)) * 100)));

      const clockIcon = wrapSprite(spriteBank.abilities.clockSec, 16);
      const activeHeroSprite =
        spriteBank.hero[state.charId] || spriteBank.hero[busyTurn ? 'move' : 'idle'] || '';
      const heroSvg = activeHeroSprite
        ? wrapSprite(activeHeroSprite, 25)
        : `<span style="font-weight:900;">${safeEsc(state.charName[0] || 'R')}</span>`;
      const echoSvg = wrapSprite(spriteBank.hero.retEcho, 21);

      let bannerHtml = '';
      if (state.status === 'gameover') {
        bannerHtml = `
          <div class="sunken-box gp-anim-pop" style="margin-top:8px;padding:9px;background:#ffd1d6;border:2px solid #111;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-family:var(--font-mono,Consolas,monospace);font-size:0.78rem;font-weight:900;">
              KO · [${safeEsc(state.charName)}] ${state.sec}s · LV.${state.level} · ${computeScore(state)}PTS ${
          state.pointAwardedForRun > 0 ? `(+${state.pointAwardedForRun}PT 적립)` : ''
        }
            </div>
            <button type="button" class="btn95 yellow sm" id="secret-restart-btn">RETRY</button>
          </div>
        `;
      } else if (state.status === 'victory') {
        bannerHtml = `
          <div class="sunken-box gp-anim-pop" style="margin-top:8px;padding:9px;background:#d8ffdc;border:2px solid #111;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-family:var(--font-mono,Consolas,monospace);font-size:0.78rem;font-weight:900;">
              ${(icons && icons.trophy) || '★'} CLEAR · [${safeEsc(state.charName)}] ${state.sec}s · LV.${
          state.level
        } · ${computeScore(state)}PTS ${
          state.pointAwardedForRun > 0 ? `(+${state.pointAwardedForRun}PT 적립)` : ''
        }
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
          const isEcho =
            !isHero &&
            echoSnap &&
            echoSnap.x === x &&
            echoSnap.y === y &&
            (state.attacks.retEcho > 0 || state.defenses.return3s > 0);
          const isReturnTrail =
            !isHero &&
            !isEcho &&
            returnSnap &&
            returnSnap.x === x &&
            returnSnap.y === y &&
            state.defenses.return3s > 0;
          const enemy = getEnemyAt(state, x, y);
          const moveMode = moveMap.get(coordKey);
          const fx = state.fxCells.get(coordKey);

          let bg = isDark ? '#7c968b' : '#f5f1e3';
          let borderStyle = '1px solid #35403b';
          let cursor = 'default';
          let dataAttr = `data-cx="${x}" data-cy="${y}" data-has-enemy="${enemy ? '1' : '0'}"`;
          let extraClass = '';

          if (moveMode) {
            cursor = 'pointer';
            extraClass += ' sec-move-tile';
            bg =
              moveMode === 'knight'
                ? '#ffeaa7'
                : moveMode === 'dash'
                ? '#bceef2'
                : '#d2ffd8';
            borderStyle = '2px solid #008000';
            dataAttr += ` data-mx="${x}" data-my="${y}"`;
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
            const eHpPct = Math.max(
              8,
              Math.min(100, Math.round((enemy.hp / Math.max(1, enemy.maxHp)) * 100))
            );
            if (state.defenses.chronoSlow > 0) {
              inner += `<div class="sec-slow-aura"></div>`;
            }
            inner += `
              <div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;line-height:1;width:100%;pointer-events:none;">
                ${eSvg}
                <div style="width:82%;height:4px;background:#111;border:1px solid #000;margin-top:1px;">
                  <div style="width:${eHpPct}%;height:100%;background:#ff4757;"></div>
                </div>
                <span style="font-size:0.56rem;font-weight:900;background:#111;color:#fff;padding:0 2px;margin-top:1px;font-family:Consolas,monospace;">${enemy.hp}</span>
              </div>
            `;
          }
          if (isHero) {
            if (state.shield > 0) {
              inner += `<div class="sec-shield-aura"></div>`;
            }
            inner += `
              <div class="${busyTurn ? '' : 'sec-hero-idle'}" style="position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;line-height:1;pointer-events:none;">
                ${heroSvg}
                <span style="font-size:0.55rem;font-weight:900;background:#000080;color:#ffe600;padding:0 3px;font-family:Consolas,monospace;">${safeEsc(
                  state.charName
                )}</span>
              </div>
            `;
          } else if (moveMode && !enemy) {
            const dotColor =
              moveMode === 'knight' ? '#e67e22' : moveMode === 'dash' ? '#0984e3' : '#008000';
            inner += `<span style="width:8px;height:8px;border:1.5px solid #111;background:${dotColor};pointer-events:none;"></span>`;
          }

          if (fx) {
            inner += buildCellFxHtml(fx);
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

      const curPts = wallet.readBalance();

      stage.innerHTML = `
        <div class="sec-retro-stage">
          <div class="sec-retro-crt-layer"></div>

          <div class="box-head" style="margin-bottom:7px;">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-family:var(--font-mono,Consolas,monospace);">
              <span style="display:inline-flex;align-items:center;gap:4px;font-weight:900;">
                ${clockIcon}
                <span>${String(state.sec).padStart(2, '0')}S</span>
              </span>
              <span class="tag-mini" style="background:#000080;color:#ffe600;">${safeEsc(
                state.charName
              )}</span>
              <span class="tag-mini">LV.${state.level}/${MAX_LEVEL}</span>
              <span class="tag-mini">PT ${curPts.toLocaleString()}</span>
              <span class="tag-mini">${computeScore(state)}PTS</span>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="btn95 sm ${
                shopExpanded ? 'yellow' : 'sky'
              }" id="secret-toggle-shop-btn">
                병과/상점
              </button>
              <button type="button" class="btn95 sm" id="secret-reset-top">RESET</button>
            </div>
          </div>

          ${renderClassShopPanel()}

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
            <div class="${
              state.shakeBoard ? 'sec-board-shake' : ''
            }" style="display:grid;grid-template-columns:repeat(${BOARD_SIZE},minmax(0,1fr));border:3px solid #111;background:#111;max-width:390px;width:100%;box-shadow:4px 4px 0 rgba(0,0,0,0.35);">
              ${cellsHtml.join('')}
            </div>

            <div class="sunken-box" style="padding:7px;background:#10141c;color:#39ff14;font-family:var(--font-mono,Consolas,monospace);font-size:0.68rem;">
              <div style="color:#ffe600;font-weight:900;margin-bottom:4px;border-bottom:1px solid rgba(255,230,0,0.25);padding-bottom:2px;">
                ${safeEsc(state.charRole)}
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;max-height:220px;overflow-y:auto;">
                ${state.logs
                  .map(
                    l =>
                      `<div style="border-bottom:1px dashed rgba(57,255,20,0.2);padding-bottom:2px;">&gt; ${safeEsc(
                        l
                      )}</div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          ${renderChoiceOverlay(state)}
          ${bannerHtml}
          ${renderAbilitySummaryBar(state)}
          ${renderLeaderboardPanel(state)}
        </div>
      `;

      stage.querySelector('#secret-toggle-shop-btn')?.addEventListener('click', () => {
        shopExpanded = !shopExpanded;
        playTone('click');
        paint();
      });

      stage.querySelector('#secret-close-shop-btn')?.addEventListener('click', () => {
        shopExpanded = false;
        playTone('click');
        paint();
      });

      stage.querySelectorAll('[data-pick-char]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectOrUnlockCharacter(btn.dataset.pickChar);
        });
      });

      stage.querySelectorAll('[data-mx][data-my]').forEach(btn => {
        const mx = Number(btn.dataset.mx);
        const my = Number(btn.dataset.my);
        btn.addEventListener('mouseenter', () => {
          updateHoverPreviewDOM({ x: mx, y: my });
        });
        btn.addEventListener('mouseleave', () => {
          updateHoverPreviewDOM(null);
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

      stage.querySelector('#secret-reroll-btn')?.addEventListener('click', rerollChoices);
      stage.querySelector('#secret-restart-btn')?.addEventListener('click', () => restartGame());
      stage.querySelector('#secret-reset-top')?.addEventListener('click', () => restartGame());

      stage.querySelector('#secret-submit-score-btn')?.addEventListener('click', () => {
        const inputEl = stage.querySelector('#secret-player-input');
        submitScoreNow(inputEl ? inputEl.value : '');
      });

      stage.querySelector('#secret-refresh-lb-btn')?.addEventListener('click', () => {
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

    paint();
    refreshLeaderboard(true);
  }

  // ------------------------------------------------------------
  // 바탕화면 아이콘 & 독립 실행 창 동기화
  // ------------------------------------------------------------
  function openSecRetExeWindow() {
    ensureIconStyles();

    if (typeof window.openSecRetWindow === 'function' && !window.__openingSecRetFromModule) {
      window.__openingSecRetFromModule = true;
      try {
        window.openSecRetWindow();
        return;
      } catch {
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
      winEl.style.cssText =
        'width:min(680px, calc(100vw - 16px)); left:96px; top:56px; z-index:220;';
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
        try {
          enableWindowDrag(winEl);
        } catch {}
      }

      winEl.querySelector('.win-ctrl-btn.close')?.addEventListener('click', () => {
        if (typeof closeWindow === 'function') {
          try {
            closeWindow(SECRET_WIN_ID);
            return;
          } catch {}
        }
        if (typeof winEl.__cleanupSecRet === 'function') {
          try {
            winEl.__cleanupSecRet();
          } catch {}
          winEl.__cleanupSecRet = null;
        }
        winEl.classList.remove('open');
        winEl.style.display = 'none';
      });
    }

    winEl.classList.add('open');
    winEl.style.display = 'flex';
    if (typeof openWindow === 'function') {
      try {
        openWindow(SECRET_WIN_ID);
      } catch {}
    }

    const stage = document.getElementById('sec-ret-exe-stage');
    const mod = window.GamePackModules && window.GamePackModules.secret;
    if (stage && mod && typeof mod.render === 'function') {
      if (typeof winEl.__cleanupSecRet === 'function') {
        try {
          winEl.__cleanupSecRet();
        } catch {}
      }
      mod.render({
        stage,
        icons: window.ICONS || window.RetroIcons || window.GAMEPACK_PIXEL_ICONS || {},
        playTone: window.playRetroTone || function () {},
        esc:
          window.esc ||
          function (s) {
            return String(s ?? '').replace(/[&<>"']/g, c => ({
              '&': '&amp;',
              '<': '&lt;',
              '>': '&gt;',
              '"': '&quot;',
              "'": '&#39;'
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
      document.querySelectorAll(
        '[data-app], [data-win], [data-target], button, a, .desktop-icon, .desk-icon, .icon-item'
      )
    ).filter(el => {
      if (el.id === SECRET_DESKTOP_BTN_ID) return false;
      const txt = (el.textContent || '').trim().toUpperCase();
      const attr = `${el.dataset.app || ''} ${el.dataset.win || ''} ${
        el.dataset.target || ''
      }`.toUpperCase();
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
          try {
            winEl.__cleanupSecRet();
          } catch {}
          winEl.__cleanupSecRet = null;
        }
      }
    });

    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type !== 'childList' || !m.addedNodes.length) continue;
        for (const node of m.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.id === SECRET_DESKTOP_BTN_ID || node.closest(`#${SECRET_DESKTOP_BTN_ID}`))
            continue;
          if (
            node.matches?.(
              '#desktop-icons, .desktop-icons, .desktop, [data-app], [data-win], [data-target], button, a, .desktop-icon, .desk-icon, .icon-item'
            ) ||
            node.querySelector?.(
              '[data-app], [data-win], [data-target], button, a, .desktop-icon, .desk-icon, .icon-item'
            )
          ) {
            scheduleSecRetIconSync();
            return;
          }
        }
      }
    });
    observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true
    });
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
