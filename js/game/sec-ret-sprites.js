// ============================================================
// MY-ARCHIVE 95 OS — SEC-RET Code-Only Pixel SVG Sprite Bank
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.secRetSprites = 'v2026.12.09-sprites-v2';

  window.GamePackModules = window.GamePackModules || {};

  function svgWrap(viewBox, inner, extraStyle = '') {
    return `<svg class="secret-pixel-svg" viewBox="${viewBox}" shape-rendering="crispEdges" aria-hidden="true" style="display:block;${extraStyle}">${inner}</svg>`;
  }

  // 1. 플레이어 체스 기물 스프라이트 (기본 + 6종 병과)
  const HERO_SPRITES = {
    idle: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M6 1h4v2h2v2h-1v2h2v3h-1v2h1v3H3v-3h1v-2H3V7h2V5H4V3h2V1z"/>
      <path fill="#05d9e8" d="M7 2h2v2H7V2zm-1 3h4v2H6V5z"/>
      <path fill="#ffe600" d="M7 5h2v1H7V5z"/>
      <path fill="#1e90ff" d="M5 7h6v3H5V7zm0 3h6v2H5v-2z"/>
      <path fill="#ffffff" d="M6 8h1v1H6V8zm3 0h1v1H9V8z"/>
      <path fill="#00f5d4" d="M4 13h3v1H4v-1zm5 0h3v1H9v-1z"/>
    `),
    move: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M6 1h4v2h2v2h-1v2h3v3h-2v2h1v3H4v-3h1v-2H3V7h2V5H4V3h2V1z"/>
      <path fill="#05d9e8" d="M7 2h2v2H7V2zm-1 3h4v2H6V5z"/>
      <path fill="#ffe600" d="M7 5h2v1H7V5z"/>
      <path fill="#1e90ff" d="M5 7h6v4H5V7z"/>
      <path fill="#39ff14" d="M6 8h1v1H6V8zm3 0h1v1H9V8z"/>
      <path fill="#00f5d4" d="M2 8h2v1H2V8zm-1 2h3v1H1v-1z"/>
    `),
    retEcho: svgWrap('0 0 16 16', `
      <path fill="#00f5d4" d="M6 2h4v2h1v3h1v3h-1v3H5v-3H4V7h1V4h1V2z" opacity="0.55"/>
      <path fill="#111111" d="M6 4h4v2H6V4zm-1 4h6v3H5V8z" opacity="0.45"/>
      <path fill="#ffe600" d="M7 5h2v1H7V5z" opacity="0.7"/>
    `),
    // 폰: 중장 방패 보병 기사
    pawn: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M5 2h6v4H5V2zM2 6h6v7l-3 2-3-2V6zm6 0h5v7H8V6zm4-2h2v6h-2V4z"/>
      <path fill="#74b9ff" d="M6 3h4v2H6V3z"/>
      <path fill="#0984e3" d="M3 7h4v5l-2 1-2-1V7z"/>
      <path fill="#ffe600" d="M4 8h2v3H4V8z"/>
      <path fill="#dfe6e9" d="M9 7h3v5H9V7zm3-3h1v5h-1V4z"/>
    `),
    // 나이트: 기마 척후 기사
    knight: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M5 1h5v2h2v3h-2v2h2v6H3v-3h2V6H4V3h1V1z"/>
      <path fill="#ff9f43" d="M6 2h3v2h2v2H7v5H5V5h1V2z"/>
      <path fill="#ffe600" d="M8 3h1v1H8V3zM5 12h6v1H5v-1z"/>
    `),
    // 비숍: 대각 프리즘 사제
    bishop: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M7 1h2v2h2v5h-1v3h2v3H4v-3h2V8H5V3h2V1z"/>
      <path fill="#a29bfe" d="M7 2h2v6H6V3h1V2zm-1 10h4v1H6v-1z"/>
      <path fill="#ffe600" d="M7 4h2v1H7V4zm0 2h2v1H7V6z"/>
    `),
    // 룩: 창을 든 말 탄 중기병
    rook: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M4 2h5v3H8v2h3v2h4v2h-4v3H2v-4h2V7h1V5H4V2z"/>
      <path fill="#ffe600" d="M5 3h3v1H5V3z"/>
      <path fill="#d63031" d="M3 9h7v4H3V9z"/>
      <path fill="#05d9e8" d="M8 7h6v1H8V7z"/>
      <path fill="#ffffff" d="M13 6h2v3h-2V6z"/>
    `),
    // 퀸: 전방위 왕관 지휘관
    queen: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 3h2v2h2V2h1v1h2V2h1v3h2V3h2v4l-2 5v2H4v-2L2 7V3z"/>
      <path fill="#ffe600" d="M4 5h2v2h4V5h2v2l-1 4H5L4 7V5z"/>
      <path fill="#ff2a6d" d="M7 7h2v2H7V7z"/>
    `),
    // 킹: 만능 계승 군주
    king: svgWrap('0 0 16 16', `
      <path fill="#ffe600" d="M7 1h2v2h2v1H9v1H7V4H5V3h2V1z"/>
      <path fill="#111111" d="M4 5h8v2h1v6h-1v2H4v-2H3V7h1V5z"/>
      <path fill="#00f5d4" d="M5 7h6v5H5V7z"/>
      <path fill="#ffe600" d="M7 8h2v3H7V8z"/>
    `)
  };

  // 2. 공격 방식 SVG 아이콘 & 이펙트
  const ATTACK_SPRITES = {
    pawnShield: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M3 2h10v6l-5 6-5-6V2z"/>
      <path fill="#0984e3" d="M4 3h8v5l-4 5-4-5V3z"/>
      <path fill="#ffe600" d="M7 4h2v6H7V4z"/>
    `),
    rookLance: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M1 7h9V4l5 4-5 4V9H1V7z"/>
      <path fill="#05d9e8" d="M2 8h8v1H2V8z"/>
      <path fill="#ffe600" d="M10 6l3 2-3 2V6z"/>
    `),
    kingBlade: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M7 1h2v8h3v2H9v4H7v-4H4V9h3V1z"/>
      <path fill="#00f5d4" d="M7 2h2v7H7V2z"/>
      <path fill="#ffe600" d="M5 9h6v1H5V9z"/>
    `),
    rook: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M3 2h2v2h2V2h2v2h2V2h2v4h-2v5h2v3H3v-3h2V6H3V2z"/>
      <path fill="#ff2a6d" d="M6 6h4v5H6V6z"/>
      <path fill="#ffe600" d="M7 7h2v3H7V7z"/>
    `),
    bishop: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M7 1h2v2h2v2h1v4h-1v2h2v3H3v-3h2V9H4V5h1V3h2V1z"/>
      <path fill="#a29bfe" d="M7 2h2v2h1v5H6V4h1V2z"/>
      <path fill="#ffffff" d="M7 5h1v2H7V5z"/>
    `),
    knight: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M6 1h4v1h2v2h1v4h-2v2h2v4H3v-3h2V8H4V5h2V1z"/>
      <path fill="#ff9f43" d="M7 2h2v2h2v3H8v4H6V7H5V5h2V2z"/>
      <path fill="#111111" d="M8 4h1v1H8V4z"/>
    `),
    queen: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 3h2v2h2V2h1v1h2V2h1v3h2V3h2v4l-2 5v2H4v-2L2 7V3z"/>
      <path fill="#ffe600" d="M4 5h2v2h4V5h2v2l-1 4H5L4 7V5z"/>
      <path fill="#ff2a6d" d="M7 7h2v2H7V7z"/>
    `),
    retEchoStrike: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M5 1h6v2h2v4h-2v2h2v4h-2v2H5v-2H3v-4h2V7H3V3h2V1z"/>
      <path fill="#00f5d4" d="M6 2h4v4H6V2zm0 8h4v4H6v-4z"/>
      <path fill="#ffe600" d="M4 7h8v2H4V7z"/>
    `),
    retRewindWave: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M6 1h4v2h3v2h2v6h-2v2h-3v2H6v-2H3v-2H1V5h2V3h3V1z"/>
      <path fill="#05d9e8" d="M6 3h4v2h2v6h-2v2H6v-2H4V5h2V3z"/>
      <path fill="#39ff14" d="M7 5h2v2h2v2H9v2H7V9H5V7h2V5z"/>
    `)
  };

  // 3. 적 기물 SVG 스프라이트
  const ENEMY_SPRITES = {
    pawn: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M6 2h4v4h-1v1h2v2H9v2h2v3H5v-3h2V9H5V7h2V6H6V2z"/>
      <path fill="#ff4757" d="M7 3h2v3H7V3zm-1 5h4v1H6V8zm0 4h4v1H6v-1z"/>
    `),
    knight: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M6 1h4v2h2v4h-2v3h2v4H4v-3h2V7H4V4h2V1z"/>
      <path fill="#ff6b81" d="M7 2h2v2h2v2H7v5H6V6H5V4h2V2z"/>
    `),
    bishop: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M7 1h2v2h2v5h-1v3h2v3H4v-3h2V8H5V3h2V1z"/>
      <path fill="#c56cf0" d="M7 2h2v6H6V3h1V2zm-1 10h4v1H6v-1z"/>
    `),
    rook: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M3 2h2v2h2V2h2v2h2V2h2v4h-1v5h2v3H2v-3h2V6H3V2z"/>
      <path fill="#eb2f06" d="M5 6h6v6H5V6z"/>
      <path fill="#ffd83b" d="M7 8h2v2H7V8z"/>
    `),
    boss: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 2h3v2h2V1h2v3h2V2h3v4l-1 6v2H3v-2L2 6V2z"/>
      <path fill="#ff2a6d" d="M4 5h8v6H4V5z"/>
      <path fill="#ffe600" d="M6 6h4v4H6V6z"/>
      <path fill="#111111" d="M7 7h2v2H7V7z"/>
    `)
  };

  // 4. 능력 카드 & 보드 마커 SVG 아이콘
  const ABILITY_SPRITES = {
    multStat: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 2h12v12H2V2z"/>
      <path fill="#ffe600" d="M3 3h10v10H3V3z"/>
      <path fill="#111111" d="M5 5h2v2h2V5h2v2L9 8l2 2v1H9V9H7v2H5v-1l2-2-2-1V5z"/>
    `),
    levelJump: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 2h12v12H2V2z"/>
      <path fill="#39ff14" d="M3 3h10v10H3V3z"/>
      <path fill="#111111" d="M7 4h2v3h2v2H9v3H7V9H5V7h2V4z"/>
    `),
    attackMod: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 2h12v12H2V2z"/>
      <path fill="#05d9e8" d="M3 3h10v10H3V3z"/>
      <path fill="#ff2a6d" d="M10 4h2v2l-5 5H5V9l5-5z"/>
    `),
    defenseMod: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 2h12v12H2V2z"/>
      <path fill="#a29bfe" d="M3 3h10v10H3V3z"/>
      <path fill="#ffffff" d="M5 4h6v4l-3 4-3-4V4z"/>
      <path fill="#000080" d="M6 5h4v3l-2 2-2-2V5z"/>
    `),
    dice: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M2 2h12v12H2V2z"/>
      <path fill="#ffffff" d="M3 3h10v10H3V3z"/>
      <path fill="#111111" d="M5 5h2v2H5V5zm4 4h2v2H9V9zM7 7h2v2H7V7z"/>
    `),
    clockSec: svgWrap('0 0 16 16', `
      <path fill="#111111" d="M5 1h6v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2V4h1V2h2V1z"/>
      <path fill="#fffef5" d="M5 2h6v1h2v9h-2v1H5v-1H3V3h2V2z"/>
      <path fill="#ff2a6d" d="M7 4h2v4h3v2H7V4z"/>
    `)
  };

  window.GamePackModules.secretSprites = {
    hero: HERO_SPRITES,
    attacks: ATTACK_SPRITES,
    enemies: ENEMY_SPRITES,
    abilities: ABILITY_SPRITES
  };
})();
