// ============================================================
// GAMEPACK MODULE — 레트로 윷놀이 95 vs AI (3D Low-Poly Engine + 7x7 Board)
// 실시간 3D 플랫 셰이딩 폴리곤 윷 투척 & 입체 윷판/말 애니메이션
// ============================================================

window.GamePackModules = window.GamePackModules || {};

window.GamePackModules.yut = {
  render(ctx) {
    const {
      stage,
      icons = {},
      playTone = () => {},
      esc,
      setCleanup,
      awardPoints,
      rewards,
      setStatus
    } = ctx;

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

    const NODE_META = {
      0: { label: '출발 대기', short: '대기', kind: 'start' },
      1: { label: '1칸(우하)', short: '1', kind: 'outer' },
      2: { label: '2칸(우)', short: '2', kind: 'outer' },
      3: { label: '3칸(우)', short: '3', kind: 'outer' },
      4: { label: '4칸(우상전)', short: '4', kind: 'outer' },
      5: { label: '우상 모서리★', short: '5★', kind: 'corner' },
      6: { label: '6칸(상)', short: '6', kind: 'outer' },
      7: { label: '7칸(상)', short: '7', kind: 'outer' },
      8: { label: '8칸(상)', short: '8', kind: 'outer' },
      9: { label: '9칸(좌상전)', short: '9', kind: 'outer' },
      10: { label: '좌상 모서리★', short: '10★', kind: 'corner' },
      11: { label: '11칸(좌)', short: '11', kind: 'outer' },
      12: { label: '12칸(좌)', short: '12', kind: 'outer' },
      13: { label: '13칸(좌)', short: '13', kind: 'outer' },
      14: { label: '14칸(좌하전)', short: '14', kind: 'outer' },
      15: { label: '좌하 모서리', short: '15', kind: 'corner' },
      16: { label: '16칸(하)', short: '16', kind: 'outer' },
      17: { label: '17칸(하)', short: '17', kind: 'outer' },
      18: { label: '18칸(하)', short: '18', kind: 'outer' },
      19: { label: '19칸(골인전)', short: '19', kind: 'outer' },
      20: { label: '출발·골인점', short: '출/골', kind: 'goal' },
      21: { label: '우상 지름길1', short: '우지1', kind: 'diag' },
      22: { label: '우상 지름길2', short: '우지2', kind: 'diag' },
      23: { label: '중앙 방★', short: '중앙★', kind: 'center' },
      24: { label: '중앙→좌하1', short: '중좌1', kind: 'diag' },
      25: { label: '중앙→좌하2', short: '중좌2', kind: 'diag' },
      26: { label: '좌상 지름길1', short: '좌지1', kind: 'diag' },
      27: { label: '좌상 지름길2', short: '좌지2', kind: 'diag' },
      28: { label: '중앙→골인1', short: '중골1', kind: 'diag' },
      29: { label: '중앙→골인2', short: '중골2', kind: 'diag' },
      GOAL: { label: '완주(GOAL)', short: '완주', kind: 'goal' }
    };

    const BOARD_GRID_LAYOUT = [
      [10, 9, 8, null, 7, 6, 5],
      [11, 26, null, null, null, 21, 4],
      [12, null, 27, null, 22, null, 3],
      [null, null, null, 23, null, null, null],
      [13, null, 24, null, 28, null, 2],
      [14, 25, null, null, null, 29, 1],
      [15, 16, 17, null, 18, 19, 20]
    ];

    // 7x7 기하 좌표에서 추출한 3D 보드 평면 좌표 (-1.0 ~ +1.0)
    const NODE_3D_COORDS = {};
    BOARD_GRID_LAYOUT.forEach((row, rIdx) => {
      row.forEach((nodeId, cIdx) => {
        if (nodeId !== null) {
          NODE_3D_COORDS[nodeId] = {
            x: (cIdx - 3) / 3,
            z: (rIdx - 3) / 3
          };
        }
      });
    });
    NODE_3D_COORDS[0] = { x: 1.32, z: 0.72 };
    NODE_3D_COORDS.GOAL = { x: 1.32, z: 0.15 };

    const BOARD_EDGES = [
      [20, 1], [1, 2], [2, 3], [3, 4], [4, 5],
      [5, 6], [6, 7], [7, 8], [8, 9], [9, 10],
      [10, 11], [11, 12], [12, 13], [13, 14], [14, 15],
      [15, 16], [16, 17], [17, 18], [18, 19], [19, 20],
      [5, 21], [21, 22], [22, 23], [23, 24], [24, 25], [25, 15],
      [10, 26], [26, 27], [27, 23], [23, 28], [28, 29], [29, 20]
    ];

    const YUT_OUTCOMES = [
      { name: '도', steps: 1, bonusThrow: false, flatCount: 1 },
      { name: '개', steps: 2, bonusThrow: false, flatCount: 2 },
      { name: '걸', steps: 3, bonusThrow: false, flatCount: 3 },
      { name: '윷', steps: 4, bonusThrow: true, flatCount: 4 },
      { name: '모', steps: 5, bonusThrow: true, flatCount: 0 }
    ];

    let tokens = {
      player: [0, 0],
      ai: [0, 0]
    };

    let turn = 'player';
    let pendingThrow = null;
    let activeTokenIdx = 0;
    let sticks = [true, false, false, false];
    let lastThrowLabel = '대기 중';
    let statusMsg = '내 차례! [윷 던지기]를 눌러 3D 윷가락을 굴리십시오.';
    let winner = null;
    let rewardText = '';
    let aiTimerId = null;
    let rafId = null;
    let movedNodeId = null;

    // 3D 렌더링 및 카메라 상태
    let viewMode = '3d'; // '3d' | '2d'
    let camYaw = -0.26;
    let camTilt = 0.78;
    let hoveredNodeId = null;
    let projectedNodeHits = [];

    // 3D 윷 투척 물리 애니메이션 상태
    let tossPhysics = {
      active: false,
      startMs: 0,
      durationMs: 760,
      sticksMeta: [0, 1, 2, 3].map(i => ({
        baseX: -0.9 + i * 0.6,
        spinX: 0,
        spinY: 0,
        spinZ: 0,
        phase: i * 0.5,
        finalFlat: i === 0
      }))
    };

    // 3D 말 이동 점프 & 폭발 파티클 상태
    let moveHopAnim = null; // { side, indices, fromPos, toPos, startMs, durationMs }
    let polyParticles = [];

    const clearAllTimers = () => {
      if (aiTimerId) {
        clearTimeout(aiTimerId);
        aiTimerId = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    if (typeof setCleanup === 'function') {
      setCleanup(clearAllTimers);
    }

    // ------------------------------------------------------------
    // 3D 벡터 & 플랫 셰이딩 폴리곤 유틸리티
    // ------------------------------------------------------------
    const normalize3 = v => {
      const len = Math.hypot(v.x, v.y, v.z) || 1;
      return { x: v.x / len, y: v.y / len, z: v.z / len };
    };

    const LIGHT_DIR = normalize3({ x: -0.45, y: 0.88, z: 0.55 });

    const shadeHexColor = (hex, intensity) => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      const r = (num >> 16) & 255;
      const g = (num >> 8) & 255;
      const b = num & 255;
      const f = Math.max(0.35, Math.min(1.25, intensity));
      const nr = Math.min(255, Math.round(r * f));
      const ng = Math.min(255, Math.round(g * f));
      const nb = Math.min(255, Math.round(b * f));
      return `rgb(${nr},${ng},${nb})`;
    };

    const rotatePoint3D = (pt, rx, ry, rz) => {
      let { x, y, z } = pt;
      if (rx) {
        const c = Math.cos(rx);
        const s = Math.sin(rx);
        const ny = y * c - z * s;
        const nz = y * s + z * c;
        y = ny;
        z = nz;
      }
      if (ry) {
        const c = Math.cos(ry);
        const s = Math.sin(ry);
        const nx = x * c + z * s;
        const nz = -x * s + z * c;
        x = nx;
        z = nz;
      }
      if (rz) {
        const c = Math.cos(rz);
        const s = Math.sin(rz);
        const nx = x * c - y * s;
        const ny = x * s + y * c;
        x = nx;
        y = ny;
      }
      return { x, y, z };
    };

    const projectBoardPoint = (pt, cx, cy, fov, camDist, yaw, tilt) => {
      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const x1 = pt.x * cyaw - pt.z * syaw;
      const z1 = pt.x * syaw + pt.z * cyaw;

      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const depth = Math.max(0.25, camDist - z1 * ct - pt.y * st);
      const screenYWorld = z1 * st - pt.y * ct;
      const scale = fov / depth;

      return {
        sx: cx + x1 * scale,
        sy: cy + screenYWorld * scale,
        depth,
        scale
      };
    };

    const drawShadedPolygon = (g, pts2d, worldPts, baseColor, strokeColor = '#111111', lineWidth = 1.1) => {
      if (pts2d.length < 3) return;
      const v1 = {
        x: worldPts[1].x - worldPts[0].x,
        y: worldPts[1].y - worldPts[0].y,
        z: worldPts[1].z - worldPts[0].z
      };
      const v2 = {
        x: worldPts[2].x - worldPts[0].x,
        y: worldPts[2].y - worldPts[0].y,
        z: worldPts[2].z - worldPts[0].z
      };
      const normal = normalize3({
        x: v1.y * v2.z - v1.z * v2.y,
        y: v1.z * v2.x - v1.x * v2.z,
        z: v1.x * v2.y - v1.y * v2.x
      });
      const ndotl = Math.max(0, normal.x * LIGHT_DIR.x + normal.y * LIGHT_DIR.y + normal.z * LIGHT_DIR.z);
      const fill = shadeHexColor(baseColor, 0.56 + ndotl * 0.58);

      g.beginPath();
      g.moveTo(pts2d[0].sx, pts2d[0].sy);
      for (let i = 1; i < pts2d.length; i++) {
        g.lineTo(pts2d[i].sx, pts2d[i].sy);
      }
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      if (strokeColor) {
        g.strokeStyle = strokeColor;
        g.lineWidth = lineWidth;
        g.stroke();
      }
    };

    const spawnBurstParticles = (nodeId, primaryColor, secondaryColor, count = 18) => {
      const origin = NODE_3D_COORDS[nodeId] || { x: 0, z: 0 };
      const now = performance.now();
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
        const spd = 0.35 + Math.random() * 0.65;
        polyParticles.push({
          x: origin.x,
          y: 0.08,
          z: origin.z,
          vx: Math.cos(ang) * spd,
          vy: 0.9 + Math.random() * 1.1,
          vz: Math.sin(ang) * spd,
          size: 0.032 + Math.random() * 0.025,
          color: i % 2 === 0 ? primaryColor : secondaryColor,
          rot: Math.random() * Math.PI * 2,
          bornMs: now,
          lifeMs: 650 + Math.random() * 250
        });
      }
    };

    const triggerStickTossAnimation = outcomeSticks => {
      tossPhysics = {
        active: true,
        startMs: performance.now(),
        durationMs: 740,
        sticksMeta: [0, 1, 2, 3].map(i => ({
          baseX: -0.96 + i * 0.64,
          spinX: (Math.PI * 2) * (2 + Math.floor(Math.random() * 2)),
          spinY: (Math.random() - 0.5) * 2.4,
          spinZ: (Math.random() - 0.5) * 1.2,
          phase: i * 0.42,
          finalFlat: Boolean(outcomeSticks[i])
        }))
      };
    };

    // ------------------------------------------------------------
    // 윷놀이 규칙 및 상태 전이 로직
    // ------------------------------------------------------------
    const rollYut = () => {
      const r = Math.random();
      let picked;
      if (r < 0.25) picked = YUT_OUTCOMES[0];
      else if (r < 0.58) picked = YUT_OUTCOMES[1];
      else if (r < 0.84) picked = YUT_OUTCOMES[2];
      else if (r < 0.94) picked = YUT_OUTCOMES[3];
      else picked = YUT_OUTCOMES[4];

      const nextSticks = [false, false, false, false];
      for (let i = 0; i < picked.flatCount; i++) nextSticks[i] = true;
      for (let i = nextSticks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [nextSticks[i], nextSticks[j]] = [nextSticks[j], nextSticks[i]];
      }
      return { ...picked, sticks: nextSticks };
    };

    const computeDestination = (side, tokenIdx, steps, useShortcut) => {
      const cur = tokens[side][tokenIdx];
      if (cur === 'GOAL') return 'GOAL';

      if (cur === 0) {
        return steps >= 20 ? 'GOAL' : steps;
      }

      if (cur >= 1 && cur <= 20) {
        if (cur === 5 && useShortcut) {
          const diagPath = [5, 21, 22, 23, 24, 25, 15, 16, 17, 18, 19, 20, 'GOAL'];
          return diagPath[Math.min(diagPath.length - 1, steps)];
        }
        if (cur === 10 && useShortcut) {
          const diagPath = [10, 26, 27, 23, 28, 29, 20, 'GOAL'];
          return diagPath[Math.min(diagPath.length - 1, steps)];
        }
        const nextOuter = cur + steps;
        return nextOuter > 20 ? 'GOAL' : nextOuter;
      }

      if (cur === 21 || cur === 22) {
        const path =
          cur === 21
            ? [21, 22, 23, 24, 25, 15, 16, 17, 18, 19, 20, 'GOAL']
            : [22, 23, 24, 25, 15, 16, 17, 18, 19, 20, 'GOAL'];
        return path[Math.min(path.length - 1, steps)];
      }

      if (cur === 23) {
        if (useShortcut) {
          const goalPath = [23, 28, 29, 20, 'GOAL'];
          return goalPath[Math.min(goalPath.length - 1, steps)];
        }
        const leftDownPath = [23, 24, 25, 15, 16, 17, 18, 19, 20, 'GOAL'];
        return leftDownPath[Math.min(leftDownPath.length - 1, steps)];
      }

      if (cur === 24 || cur === 25) {
        const path =
          cur === 24
            ? [24, 25, 15, 16, 17, 18, 19, 20, 'GOAL']
            : [25, 15, 16, 17, 18, 19, 20, 'GOAL'];
        return path[Math.min(path.length - 1, steps)];
      }

      if (cur === 26 || cur === 27) {
        const path =
          cur === 26
            ? [26, 27, 23, 28, 29, 20, 'GOAL']
            : [27, 23, 28, 29, 20, 'GOAL'];
        return path[Math.min(path.length - 1, steps)];
      }

      if (cur === 28 || cur === 29) {
        const path = cur === 28 ? [28, 29, 20, 'GOAL'] : [29, 20, 'GOAL'];
        return path[Math.min(path.length - 1, steps)];
      }

      return 'GOAL';
    };

    const canOfferShortcut = pos => pos === 5 || pos === 10 || pos === 23;

    const getStackedIndices = (side, tokenIdx) => {
      const pos = tokens[side][tokenIdx];
      if (pos === 0 || pos === 'GOAL') return [tokenIdx];
      return tokens[side]
        .map((p, i) => (p === pos ? i : -1))
        .filter(i => i !== -1);
    };

    const checkWinner = () => {
      if (tokens.player.every(p => p === 'GOAL')) return 'player';
      if (tokens.ai.every(p => p === 'GOAL')) return 'ai';
      return null;
    };

    const ensureValidActiveToken = () => {
      if (tokens.player[activeTokenIdx] !== 'GOAL') return;
      const nextIdx = tokens.player.findIndex(p => p !== 'GOAL');
      if (nextIdx !== -1) activeTokenIdx = nextIdx;
    };

    const grantYutWinReward = () => {
      const pts = Number(rewards?.YUT_WIN) || 120;
      const awardFn =
        typeof awardPoints === 'function'
          ? awardPoints
          : typeof window.awardGamePackPoints === 'function'
          ? window.awardGamePackPoints
          : typeof window.awardArchivePoints === 'function'
          ? window.awardArchivePoints
          : null;
      if (!awardFn) return '';
      const res = awardFn(pts, '레트로 윷놀이 95 vs AI 승리 보상');
      if (res && res.ok) {
        return ` (통합 포인트 +${pts} pt 적립 완료)`;
      }
      return '';
    };

    const executeMove = (side, tokenIdx, useShortcut = false) => {
      if (!pendingThrow || winner) return;
      const { steps, bonusThrow } = pendingThrow;
      const enemySide = side === 'player' ? 'ai' : 'player';
      const sideLabel = side === 'player' ? '내 말(P)' : 'AI';

      const curPos = tokens[side][tokenIdx];
      if (curPos === 'GOAL') return;

      const stacked = getStackedIndices(side, tokenIdx);
      const destPos = computeDestination(side, tokenIdx, steps, useShortcut);

      // 3D 말 점프 궤적 애니메이션 등록
      moveHopAnim = {
        side,
        indices: stacked.slice(),
        fromPos: curPos,
        toPos: destPos,
        startMs: performance.now(),
        durationMs: 420
      };

      const wasUnstacked = stacked.length === 1;
      stacked.forEach(idx => {
        tokens[side][idx] = destPos;
      });
      movedNodeId = destPos;

      const isNowStacked =
        wasUnstacked &&
        destPos !== 'GOAL' &&
        destPos !== 0 &&
        tokens[side].filter(p => p === destPos).length > 1;

      let captured = false;
      if (destPos !== 'GOAL' && destPos !== 0) {
        tokens[enemySide].forEach((ePos, eIdx) => {
          if (ePos === destPos) {
            tokens[enemySide][eIdx] = 0;
            captured = true;
          }
        });
      }

      if (captured) {
        spawnBurstParticles(destPos, '#ff3b30', '#ffd83b', 24);
      } else if (isNowStacked) {
        spawnBurstParticles(destPos, '#ffd83b', '#48dbfb', 16);
      } else {
        spawnBurstParticles(
          destPos,
          side === 'player' ? '#48dbfb' : '#ff7675',
          '#ffffff',
          10
        );
      }

      const stackedText =
        stacked.length > 1
          ? `${stacked.map(i => (side === 'player' ? `P${i + 1}` : `A${i + 1}`)).join('+')} 업기`
          : side === 'player'
          ? `P${tokenIdx + 1}`
          : `A${tokenIdx + 1}`;

      pendingThrow = null;
      winner = checkWinner();

      if (winner) {
        playTone('fanfare');
        if (winner === 'player') {
          rewardText = grantYutWinReward();
          statusMsg = `승리! 내 말 두 개가 모두 완주했습니다!${rewardText}`;
          if (typeof setStatus === 'function') {
            setStatus(`레트로 윷놀이 95 AI 대전 승리!${rewardText}`);
          }
        } else {
          statusMsg = '패배! AI가 먼저 두 말을 완주했습니다.';
        }
        draw();
        return;
      }

      if (captured) {
        playTone('open');
        statusMsg = `${sideLabel}(${stackedText}) 상대 말 잡기 성공! 한 번 더 던지세요.`;
        if (side === 'ai') scheduleAiTurn();
        draw();
        return;
      }

      playTone(destPos === 'GOAL' ? 'open' : 'click');

      if (bonusThrow) {
        statusMsg = `${sideLabel}(${stackedText}) ${lastThrowLabel} 보너스! 한 번 더 던지세요.`;
        if (side === 'ai') scheduleAiTurn();
        draw();
        return;
      }

      turn = enemySide;
      statusMsg =
        turn === 'player'
          ? '내 차례입니다. [윷 던지기]를 누르세요.'
          : 'AI가 3D 윷가락을 던지는 중...';
      draw();
      if (turn === 'ai') scheduleAiTurn();
    };

    const pickBestAiMove = steps => {
      const enemyArr = tokens.player;
      const candidates = [];

      for (let idx = 0; idx < 2; idx++) {
        const cur = tokens.ai[idx];
        if (cur === 'GOAL') continue;

        const options = canOfferShortcut(cur) ? [false, true] : [false];
        for (const useSc of options) {
          const dest = computeDestination('ai', idx, steps, useSc);
          let score = 0;
          if (dest === 'GOAL') score += 160;
          else if (typeof dest === 'number') {
            score += dest * 2;
            if (enemyArr.some(ep => ep === dest)) score += 115;
            if (tokens.ai.some((ap, ai) => ai !== idx && ap === dest)) score += 45;
            if (useSc) score += 30;
          }
          candidates.push({ idx, useSc, score });
        }
      }

      if (!candidates.length) return null;
      candidates.sort((a, b) => b.score - a.score);
      return candidates[0];
    };

    const scheduleAiTurn = () => {
      clearAiTimer();
      if (winner) return;

      aiTimerId = setTimeout(() => {
        if (winner || turn !== 'ai') return;
        const rolled = rollYut();
        sticks = rolled.sticks;
        pendingThrow = rolled;
        triggerStickTossAnimation(rolled.sticks);
        lastThrowLabel = `${rolled.name} (+${rolled.steps})`;
        playTone('click');
        statusMsg = `AI가 [${rolled.name} +${rolled.steps}칸]을 던졌습니다.`;
        draw();

        aiTimerId = setTimeout(() => {
          if (winner || turn !== 'ai' || !pendingThrow) return;
          const best = pickBestAiMove(pendingThrow.steps);
          if (best) {
            executeMove('ai', best.idx, best.useSc);
          } else {
            pendingThrow = null;
            turn = 'player';
            statusMsg = '내 차례입니다. [윷 던지기]를 누르세요.';
            draw();
          }
        }, 720);
      }, 650);
    };

    // ------------------------------------------------------------
    // 3D 저다각형(Low-Poly) 윷 투척 & 입체 윷판 실시간 렌더러
    // ------------------------------------------------------------
    const render3DStickScene = (canvas, nowMs) => {
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(240, canvas.clientWidth || 320);
      const cssH = 88;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      const g = canvas.getContext('2d');
      g.save();
      g.scale(dpr, dpr);

      // 레트로 멍석 배경
      g.fillStyle = '#d8c28d';
      g.fillRect(0, 0, cssW, cssH);

      g.strokeStyle = 'rgba(120, 88, 42, 0.28)';
      g.lineWidth = 1;
      for (let gx = 0; gx < cssW; gx += 16) {
        g.beginPath();
        g.moveTo(gx, 0);
        g.lineTo(gx, cssH);
        g.stroke();
      }
      for (let gy = 0; gy < cssH; gy += 14) {
        g.beginPath();
        g.moveTo(0, gy);
        g.lineTo(cssW, gy);
        g.stroke();
      }

      const cx = cssW / 2;
      const cy = cssH * 0.56;
      const fov = Math.min(cssW * 0.62, 230);
      const camDist = 3.1;
      const tilt = 0.72;

      let tNorm = 1;
      if (tossPhysics.active) {
        tNorm = Math.min(1, (nowMs - tossPhysics.startMs) / tossPhysics.durationMs);
        if (tNorm >= 1) tossPhysics.active = false;
      }

      const halfW = 0.13;
      const halfL = 0.56;
      const halfH = 0.085;

      for (let i = 0; i < 4; i++) {
        const meta = tossPhysics.sticksMeta[i];
        const isFlat = Boolean(sticks[i]);

        // 바운스 물리 궤적 계산
        let hopY = 0;
        let rx = isFlat ? 0 : Math.PI;
        let ry = (i - 1.5) * 0.08;
        let rz = 0;

        if (tossPhysics.active) {
          if (tNorm < 0.62) {
            const u = tNorm / 0.62;
            hopY = Math.sin(u * Math.PI) * 1.15;
          } else if (tNorm < 0.86) {
            const u = (tNorm - 0.62) / 0.24;
            hopY = Math.sin(u * Math.PI) * 0.34;
          } else {
            const u = (tNorm - 0.86) / 0.14;
            hopY = Math.sin(u * Math.PI) * 0.1;
          }
          const easeRemain = Math.pow(1 - tNorm, 1.4);
          rx += easeRemain * meta.spinX;
          ry += Math.sin(tNorm * Math.PI) * meta.spinY;
          rz += easeRemain * meta.spinZ;
        }

        const worldCenter = { x: meta.baseX, y: hopY + halfH, z: 0 };

        // 바닥 그림자 폴리곤
        const shadowScale = Math.max(0.55, 1 - hopY * 0.35);
        const shPts = [
          { x: worldCenter.x - halfW * 1.2 * shadowScale, y: 0, z: -halfL * shadowScale },
          { x: worldCenter.x + halfW * 1.2 * shadowScale, y: 0, z: -halfL * shadowScale },
          { x: worldCenter.x + halfW * 1.2 * shadowScale, y: 0, z: halfL * shadowScale },
          { x: worldCenter.x - halfW * 1.2 * shadowScale, y: 0, z: halfL * shadowScale }
        ].map(p => projectBoardPoint(p, cx, cy, fov, camDist, 0, tilt));

        g.beginPath();
        g.moveTo(shPts[0].sx, shPts[0].sy);
        shPts.slice(1).forEach(p => g.lineTo(p.sx, p.sy));
        g.closePath();
        g.fillStyle = 'rgba(40, 25, 10, 0.28)';
        g.fill();

        // 6각 프리즘 윷가락 메쉬 (배=평면 1면, 등=각진 3면)
        const profile = [
          { x: -halfW, y: -halfH }, // 배 좌측
          { x: halfW, y: -halfH },  // 배 우측
          { x: halfW * 0.82, y: halfH * 0.45 },
          { x: 0, y: halfH },       // 등 꼭대기
          { x: -halfW * 0.82, y: halfH * 0.45 }
        ];

        const frontRingW = [];
        const backRingW = [];
        const frontRing2D = [];
        const backRing2D = [];

        for (let k = 0; k < profile.length; k++) {
          const pFrontLocal = rotatePoint3D({ x: profile[k].x, y: profile[k].y, z: halfL }, rx, ry, rz);
          const pBackLocal = rotatePoint3D({ x: profile[k].x, y: profile[k].y, z: -halfL }, rx, ry, rz);
          const wf = {
            x: worldCenter.x + pFrontLocal.x,
            y: worldCenter.y + pFrontLocal.y,
            z: worldCenter.z + pFrontLocal.z
          };
          const wb = {
            x: worldCenter.x + pBackLocal.x,
            y: worldCenter.y + pBackLocal.y,
            z: worldCenter.z + pBackLocal.z
          };
          frontRingW.push(wf);
          backRingW.push(wb);
          frontRing2D.push(projectBoardPoint(wf, cx, cy, fov, camDist, 0, tilt));
          backRing2D.push(projectBoardPoint(wb, cx, cy, fov, camDist, 0, tilt));
        }

        // 면 깊이 정렬(Painter's Algorithm)
        const faces = [];
        for (let k = 0; k < profile.length; k++) {
          const next = (k + 1) % profile.length;
          const isBellyFace = k === 0;
          const color = isBellyFace ? '#fff7d6' : '#ba7c40';
          const wPts = [frontRingW[k], frontRingW[next], backRingW[next], backRingW[k]];
          const p2d = [frontRing2D[k], frontRing2D[next], backRing2D[next], backRing2D[k]];
          const avgDepth = p2d.reduce((acc, p) => acc + p.depth, 0) / 4;
          faces.push({ wPts, p2d, color, avgDepth, isBellyFace, sideIdx: k });
        }
        // 앞단면 캡
        faces.push({
          wPts: frontRingW,
          p2d: frontRing2D,
          color: '#e5b882',
          avgDepth: frontRing2D.reduce((acc, p) => acc + p.depth, 0) / profile.length,
          isCap: true
        });

        faces.sort((a, b) => b.avgDepth - a.avgDepth);

        for (const f of faces) {
          drawShadedPolygon(g, f.p2d, f.wPts, f.color, '#111111', 1.2);
          // 윷 등(반대편)일 때 X자 음각 표식 렌더링
          if (!f.isCap && !f.isBellyFace && f.sideIdx === 2) {
            const mid1 = {
              sx: (f.p2d[0].sx + f.p2d[3].sx) * 0.5,
              sy: (f.p2d[0].sy + f.p2d[3].sy) * 0.5
            };
            const mid2 = {
              sx: (f.p2d[1].sx + f.p2d[2].sx) * 0.5,
              sy: (f.p2d[1].sy + f.p2d[2].sy) * 0.5
            };
            g.strokeStyle = '#4a2808';
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(mid1.sx - 4, mid1.sy - 3);
            g.lineTo(mid2.sx + 4, mid2.sy + 3);
            g.moveTo(mid2.sx - 4, mid2.sy - 3);
            g.lineTo(mid1.sx + 4, mid1.sy + 3);
            g.stroke();
          }
        }

        // 하단 상태 라벨 태그
        const labelPt = projectBoardPoint({ x: meta.baseX, y: 0, z: halfL + 0.24 }, cx, cy, fov, camDist, 0, tilt);
        const badgeText = tossPhysics.active ? '...' : isFlat ? '배' : '등';
        g.fillStyle = isFlat && !tossPhysics.active ? '#ffd83b' : '#111111';
        g.fillRect(labelPt.sx - 12, labelPt.sy - 7, 24, 13);
        g.strokeStyle = '#111111';
        g.lineWidth = 1;
        g.strokeRect(labelPt.sx - 12, labelPt.sy - 7, 24, 13);
        g.fillStyle = isFlat && !tossPhysics.active ? '#111111' : '#ffffff';
        g.font = '900 9px Consolas, Pretendard, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(badgeText, labelPt.sx, labelPt.sy);
      }

      g.restore();
    };

    const drawLowPolyPawn = (g, worldCenter, baseColor, trimColor, label, isSelected, cx, cy, fov, camDist, yaw, tilt) => {
      const sides = 8;
      const rBase = 0.088;
      const rMid = 0.062;
      const rTop = 0.036;
      const hMid = 0.14;
      const hTop = 0.23;

      const ringBottomW = [];
      const ringMidW = [];
      const ringTopW = [];
      const ringBottom2D = [];
      const ringMid2D = [];
      const ringTop2D = [];

      for (let i = 0; i < sides; i++) {
        const ang = (Math.PI * 2 * i) / sides + Math.PI / 8;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);

        const pb = { x: worldCenter.x + cosA * rBase, y: worldCenter.y, z: worldCenter.z + sinA * rBase };
        const pm = { x: worldCenter.x + cosA * rMid, y: worldCenter.y + hMid, z: worldCenter.z + sinA * rMid };
        const pt = { x: worldCenter.x + cosA * rTop, y: worldCenter.y + hTop, z: worldCenter.z + sinA * rTop };

        ringBottomW.push(pb);
        ringMidW.push(pm);
        ringTopW.push(pt);
        ringBottom2D.push(projectBoardPoint(pb, cx, cy, fov, camDist, yaw, tilt));
        ringMid2D.push(projectBoardPoint(pm, cx, cy, fov, camDist, yaw, tilt));
        ringTop2D.push(projectBoardPoint(pt, cx, cy, fov, camDist, yaw, tilt));
      }

      // 선택 강조 링
      if (isSelected) {
        g.beginPath();
        g.moveTo(ringBottom2D[0].sx, ringBottom2D[0].sy);
        ringBottom2D.slice(1).forEach(p => g.lineTo(p.sx, p.sy));
        g.closePath();
        g.strokeStyle = '#ffd83b';
        g.lineWidth = 3.2;
        g.stroke();
      }

      const faces = [];
      for (let i = 0; i < sides; i++) {
        const next = (i + 1) % sides;
        const lowerW = [ringBottomW[i], ringBottomW[next], ringMidW[next], ringMidW[i]];
        const lower2D = [ringBottom2D[i], ringBottom2D[next], ringMid2D[next], ringMid2D[i]];
        faces.push({
          wPts: lowerW,
          p2d: lower2D,
          color: baseColor,
          depth: lower2D.reduce((s, p) => s + p.depth, 0) / 4
        });

        const upperW = [ringMidW[i], ringMidW[next], ringTopW[next], ringTopW[i]];
        const upper2D = [ringMid2D[i], ringMid2D[next], ringTop2D[next], ringTop2D[i]];
        faces.push({
          wPts: upperW,
          p2d: upper2D,
          color: trimColor,
          depth: upper2D.reduce((s, p) => s + p.depth, 0) / 4
        });
      }

      faces.sort((a, b) => b.depth - a.depth);
      for (const f of faces) {
        drawShadedPolygon(g, f.p2d, f.wPts, f.color, '#111111', 1);
      }

      // 윗면 캡
      drawShadedPolygon(g, ringTop2D, ringTopW, '#ffd83b', '#111111', 1);

      // 말 이름표 배지
      const head2D = projectBoardPoint(
        { x: worldCenter.x, y: worldCenter.y + hTop + 0.08, z: worldCenter.z },
        cx,
        cy,
        fov,
        camDist,
        yaw,
        tilt
      );
      const badgeW = Math.max(22, label.length * 6.5 + 8);
      g.fillStyle = '#111111';
      g.fillRect(head2D.sx - badgeW / 2, head2D.sy - 8, badgeW, 13);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1;
      g.strokeRect(head2D.sx - badgeW / 2, head2D.sy - 8, badgeW, 13);
      g.fillStyle = '#ffd83b';
      g.font = '900 9px Consolas, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, head2D.sx, head2D.sy - 1.5);
    };

    const render3DBoardScene = (canvas, nowMs, { canPlayerMove, normalDest, shortcutDest }) => {
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(260, canvas.clientWidth || 380);
      const cssH = Math.min(340, Math.max(245, Math.round(cssW * 0.68)));
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      const g = canvas.getContext('2d');
      g.save();
      g.scale(dpr, dpr);

      // 레트로 3D 폴리곤 스카이 & 원근 격자 배경
      g.fillStyle = '#141c2b';
      g.fillRect(0, 0, cssW, cssH);

      g.strokeStyle = 'rgba(72, 219, 251, 0.14)';
      g.lineWidth = 1;
      for (let gx = 0; gx <= cssW; gx += 24) {
        g.beginPath();
        g.moveTo(gx, 0);
        g.lineTo(gx, cssH);
        g.stroke();
      }
      for (let gy = 0; gy <= cssH; gy += 24) {
        g.beginPath();
        g.moveTo(0, gy);
        g.lineTo(cssW, gy);
        g.stroke();
      }

      const cx = cssW * 0.46;
      const cy = cssH * 0.54;
      const fov = Math.min(cssW * 0.64, 310);
      const camDist = 3.55;

      // 1. 입체 나무 윷판 베이스 슬래브 (두께 0.12)
      const slabR = 1.18;
      const slabH = -0.12;
      const topCornersW = [
        { x: -slabR, y: 0, z: -slabR },
        { x: slabR, y: 0, z: -slabR },
        { x: slabR, y: 0, z: slabR },
        { x: -slabR, y: 0, z: slabR }
      ];
      const botCornersW = topCornersW.map(p => ({ x: p.x, y: slabH, z: p.z }));
      const topCorners2D = topCornersW.map(p => projectBoardPoint(p, cx, cy, fov, camDist, camYaw, camTilt));
      const botCorners2D = botCornersW.map(p => projectBoardPoint(p, cx, cy, fov, camDist, camYaw, camTilt));

      // 옆면 4개 깊이 정렬 렌더링
      const sideQuads = [];
      for (let i = 0; i < 4; i++) {
        const next = (i + 1) % 4;
        const wPts = [topCornersW[i], topCornersW[next], botCornersW[next], botCornersW[i]];
        const p2d = [topCorners2D[i], topCorners2D[next], botCorners2D[next], botCorners2D[i]];
        sideQuads.push({
          wPts,
          p2d,
          depth: p2d.reduce((s, p) => s + p.depth, 0) / 4
        });
      }
      sideQuads.sort((a, b) => b.depth - a.depth);
      for (const sq of sideQuads) {
        drawShadedPolygon(g, sq.p2d, sq.wPts, '#8c5a2b', '#111111', 1.4);
      }

      // 윗면 판재
      drawShadedPolygon(g, topCorners2D, topCornersW, '#efe0b8', '#111111', 1.6);

      // 2. 윷판 연결 선로 렌더링
      for (const [aId, bId] of BOARD_EDGES) {
        const pa = NODE_3D_COORDS[aId];
        const pb = NODE_3D_COORDS[bId];
        if (!pa || !pb) continue;
        const p2a = projectBoardPoint({ x: pa.x, y: 0.004, z: pa.z }, cx, cy, fov, camDist, camYaw, camTilt);
        const p2b = projectBoardPoint({ x: pb.x, y: 0.004, z: pb.z }, cx, cy, fov, camDist, camYaw, camTilt);
        const isDiag = aId > 20 || bId > 20;
        g.beginPath();
        g.moveTo(p2a.sx, p2a.sy);
        g.lineTo(p2b.sx, p2b.sy);
        g.strokeStyle = isDiag ? 'rgba(0, 90, 160, 0.55)' : 'rgba(60, 40, 15, 0.65)';
        g.lineWidth = isDiag ? 2 : 2.5;
        g.stroke();
      }

      // 3. 각 노드(1~29) 입체 8각 폴리곤 발판 & 클릭 히트박스 계산
      const nodeEntries = [];
      for (let nid = 1; nid <= 29; nid++) {
        const c3 = NODE_3D_COORDS[nid];
        const proj = projectBoardPoint({ x: c3.x, y: 0.015, z: c3.z }, cx, cy, fov, camDist, camYaw, camTilt);
        nodeEntries.push({ nid, c3, proj });
      }
      nodeEntries.sort((a, b) => b.proj.depth - a.proj.depth);

      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.008);
      const nextHits = [];

      for (const { nid, c3, proj } of nodeEntries) {
        const meta = NODE_META[nid];
        const isBig = nid === 20 || meta.kind === 'corner' || meta.kind === 'center';
        const isNormalTarget = canPlayerMove && normalDest === nid;
        const isShortcutTarget = canPlayerMove && shortcutDest === nid;
        const isTarget = isNormalTarget || isShortcutTarget;
        const isHovered = hoveredNodeId === nid && isTarget;

        const rNode = isBig ? 0.115 : 0.084;
        const hNode = isTarget ? 0.032 + pulse * 0.016 : 0.018;

        let fillColor = '#ffffff';
        if (nid === 20) fillColor = '#7bed9f';
        else if (meta.kind === 'center') fillColor = '#ff9ff3';
        else if (meta.kind === 'corner') fillColor = '#ffd83b';
        else if (meta.kind === 'diag') fillColor = '#70a1ff';

        if (isTarget) fillColor = isHovered ? '#ffffff' : '#39ff14';

        const ring8W = [];
        const ring82D = [];
        for (let k = 0; k < 8; k++) {
          const ang = (Math.PI * 2 * k) / 8 + Math.PI / 8;
          const wp = { x: c3.x + Math.cos(ang) * rNode, y: hNode, z: c3.z + Math.sin(ang) * rNode };
          ring8W.push(wp);
          ring82D.push(projectBoardPoint(wp, cx, cy, fov, camDist, camYaw, camTilt));
        }

        drawShadedPolygon(
          g,
          ring82D,
          ring8W,
          fillColor,
          isTarget ? '#d63031' : '#111111',
          isTarget ? 2 : 1.1
        );

        // 노드 번호/약칭 라벨
        g.fillStyle = '#111111';
        g.font = isBig ? '900 9px Consolas, sans-serif' : '800 8px Consolas, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(meta.short, proj.sx, proj.sy - hNode * proj.scale * 0.4);

        if (isTarget) {
          nextHits.push({
            nodeId: nid,
            useSc: Boolean(isShortcutTarget && !isNormalTarget),
            sx: proj.sx,
            sy: proj.sy,
            radius: Math.max(18, rNode * proj.scale * 1.35)
          });

          // 도착 가능 노드 상단 바운스 표식
          const arrowY = proj.sy - 16 - pulse * 5;
          g.fillStyle = '#d63031';
          g.fillRect(proj.sx - 13, arrowY - 7, 26, 12);
          g.fillStyle = '#ffffff';
          g.font = '900 8px Consolas, sans-serif';
          g.fillText(isShortcutTarget && !isNormalTarget ? '지름!' : '도착', proj.sx, arrowY - 1);
        }
      }

      // 완주(GOAL) 전용 3D 목적지 패드
      const goalC3 = NODE_3D_COORDS.GOAL;
      const goalProj = projectBoardPoint({ x: goalC3.x, y: 0.02, z: goalC3.z }, cx, cy, fov, camDist, camYaw, camTilt);
      const isGoalTarget = canPlayerMove && (normalDest === 'GOAL' || shortcutDest === 'GOAL');
      g.fillStyle = isGoalTarget ? '#39ff14' : '#2f3542';
      g.strokeStyle = isGoalTarget ? '#d63031' : '#ffffff';
      g.lineWidth = 2;
      g.fillRect(goalProj.sx - 24, goalProj.sy - 13, 48, 26);
      g.strokeRect(goalProj.sx - 24, goalProj.sy - 13, 48, 26);
      g.fillStyle = isGoalTarget ? '#111111' : '#ffd83b';
      g.font = '900 9px Consolas, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(isGoalTarget ? '완주 클릭!' : 'GOAL', goalProj.sx, goalProj.sy);

      if (isGoalTarget) {
        nextHits.push({
          nodeId: 'GOAL',
          useSc: Boolean(shortcutDest === 'GOAL' && normalDest !== 'GOAL'),
          sx: goalProj.sx,
          sy: goalProj.sy,
          radius: 26
        });
      }

      projectedNodeHits = nextHits;

      // 4. 3D 말(Tokens) 목록 구성 & 깊이 정렬 후 렌더링
      const renderTokens = [];
      const addSideTokens = (side, baseColor, trimColor, prefix) => {
        const posBuckets = new Map();
        tokens[side].forEach((pos, idx) => {
          if (pos === 'GOAL') return;
          const key = String(pos);
          if (!posBuckets.has(key)) posBuckets.set(key, []);
          posBuckets.get(key).push(idx);
        });

        posBuckets.forEach(idxList => {
          idxList.forEach((tIdx, stackOrder) => {
            const curPos = tokens[side][tIdx];
            const baseCoord =
              curPos === 0
                ? {
                    x: NODE_3D_COORDS[0].x + (side === 'player' ? -0.06 : 0.14),
                    z: NODE_3D_COORDS[0].z + (tIdx === 0 ? -0.14 : 0.14)
                  }
                : NODE_3D_COORDS[curPos] || { x: 0, z: 0 };

            let wx = baseCoord.x;
            let wz = baseCoord.z;
            let wy = 0.022 + stackOrder * 0.21;

            // 이동 점프 포물선 보간
            if (
              moveHopAnim &&
              moveHopAnim.side === side &&
              moveHopAnim.indices.includes(tIdx)
            ) {
              const u = Math.min(1, (nowMs - moveHopAnim.startMs) / moveHopAnim.durationMs);
              if (u >= 1) {
                moveHopAnim = null;
              } else {
                const fromC = NODE_3D_COORDS[moveHopAnim.fromPos] || baseCoord;
                const toC = NODE_3D_COORDS[moveHopAnim.toPos] || baseCoord;
                wx = fromC.x + (toC.x - fromC.x) * u;
                wz = fromC.z + (toC.z - fromC.z) * u;
                wy += Math.sin(u * Math.PI) * 0.42;
              }
            }

            const pProj = projectBoardPoint({ x: wx, y: wy, z: wz }, cx, cy, fov, camDist, camYaw, camTilt);
            const label =
              idxList.length > 1 && stackOrder === idxList.length - 1
                ? idxList.map(i => `${prefix}${i + 1}`).join('+')
                : `${prefix}${tIdx + 1}`;

            renderTokens.push({
              worldCenter: { x: wx, y: wy, z: wz },
              baseColor,
              trimColor,
              label,
              isSelected: side === 'player' && activeTokenIdx === tIdx,
              depth: pProj.depth
            });
          });
        });
      };

      addSideTokens('player', '#1e40af', '#48dbfb', 'P');
      addSideTokens('ai', '#c0392b', '#ff9ff3', 'A');

      renderTokens.sort((a, b) => b.depth - a.depth);
      for (const tk of renderTokens) {
        drawLowPolyPawn(
          g,
          tk.worldCenter,
          tk.baseColor,
          tk.trimColor,
          tk.label,
          tk.isSelected,
          cx,
          cy,
          fov,
          camDist,
          camYaw,
          camTilt
        );
      }

      // 5. 잡기/업기 3D 폴리곤 파편 파티클 업데이트 및 렌더링
      if (polyParticles.length > 0) {
        const alive = [];
        for (const pt of polyParticles) {
          const age = nowMs - pt.bornMs;
          if (age >= pt.lifeMs) continue;
          alive.push(pt);
          const dtSec = age / 1000;
          const px = pt.x + pt.vx * dtSec;
          const py = Math.max(0.02, pt.y + pt.vy * dtSec - 1.6 * dtSec * dtSec);
          const pz = pt.z + pt.vz * dtSec;
          const p2 = projectBoardPoint({ x: px, y: py, z: pz }, cx, cy, fov, camDist, camYaw, camTilt);
          const sz = Math.max(3, pt.size * p2.scale * (1 - age / pt.lifeMs));

          g.save();
          g.translate(p2.sx, p2.sy);
          g.rotate(pt.rot + dtSec * 6);
          g.fillStyle = pt.color;
          g.strokeStyle = '#111111';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(0, -sz);
          g.lineTo(sz * 0.9, sz * 0.7);
          g.lineTo(-sz * 0.9, sz * 0.7);
          g.closePath();
          g.fill();
          g.stroke();
          g.restore();
        }
        polyParticles = alive;
      }

      // 좌상단 HUD 워터마크
      g.fillStyle = 'rgba(0, 0, 0, 0.55)';
      g.fillRect(8, 8, 148, 18);
      g.fillStyle = '#48dbfb';
      g.font = '900 9px Consolas, sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('3D POLYGON ENGINE · YUT95', 14, 17);

      g.restore();
    };

    const startRenderLoop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      const tick = nowMs => {
        const stickCanvas = document.getElementById('yut-3d-sticks-canvas');
        const boardCanvas = document.getElementById('yut-3d-board-canvas');

        if (!stickCanvas && !boardCanvas) {
          rafId = null;
          return;
        }

        if (stickCanvas) {
          render3DStickScene(stickCanvas, nowMs);
        }

        if (boardCanvas && viewMode === '3d') {
          const canPlayerMove = Boolean(!winner && turn === 'player' && pendingThrow);
          const curPos = tokens.player[activeTokenIdx];
          const normalDest =
            canPlayerMove && curPos !== 'GOAL'
              ? computeDestination('player', activeTokenIdx, pendingThrow.steps, false)
              : null;
          const shortcutDest =
            canPlayerMove && curPos !== 'GOAL' && canOfferShortcut(curPos)
              ? computeDestination('player', activeTokenIdx, pendingThrow.steps, true)
              : null;

          render3DBoardScene(boardCanvas, nowMs, {
            canPlayerMove,
            normalDest,
            shortcutDest
          });
        }

        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    // ------------------------------------------------------------
    // UI 렌더링 및 이벤트 바인딩
    // ------------------------------------------------------------
    const renderNodeGraphic = (nodeId, kind) => {
      if (nodeId === 20) return icons.nodeGoal || '◎';
      if (kind === 'center' || kind === 'corner') return icons.nodeStar || '★';
      return icons.nodeDot || '·';
    };

    const draw = () => {
      ensureValidActiveToken();

      const pGoal = tokens.player.filter(p => p === 'GOAL').length;
      const aiGoal = tokens.ai.filter(p => p === 'GOAL').length;
      const pWaiting = tokens.player.map((p, i) => (p === 0 ? `P${i + 1}` : null)).filter(Boolean);
      const aiWaiting = tokens.ai.map((p, i) => (p === 0 ? `A${i + 1}` : null)).filter(Boolean);
      const canPlayerMove = Boolean(!winner && turn === 'player' && pendingThrow);

      const curPos = tokens.player[activeTokenIdx];
      const normalDest =
        canPlayerMove && curPos !== 'GOAL'
          ? computeDestination('player', activeTokenIdx, pendingThrow.steps, false)
          : null;
      const shortcutDest =
        canPlayerMove && curPos !== 'GOAL' && canOfferShortcut(curPos)
          ? computeDestination('player', activeTokenIdx, pendingThrow.steps, true)
          : null;

      const getActionBadgeForDest = dest => {
        if (!dest) return '';
        if (dest === 'GOAL') return '완주!';
        if (typeof dest === 'number' && dest > 0) {
          const hitsEnemy = tokens.ai.some(ap => ap === dest);
          const stacksSelf = tokens.player.some((pp, i) => i !== activeTokenIdx && pp === dest);
          if (hitsEnemy) return '잡기!';
          if (stacksSelf) return '업기!';
          return '이동';
        }
        return '';
      };

      const render2DBoardCell = (nodeId, rIdx, cIdx) => {
        if (nodeId === null) {
          const isOuterEdgeSpacer = rIdx === 0 || rIdx === 6 || cIdx === 0 || cIdx === 6;
          return `<div style="min-height:44px;border:${
            isOuterEdgeSpacer ? '1px dashed rgba(90,65,30,0.35)' : '1px solid rgba(90,65,30,0.12)'
          };background:${
            isOuterEdgeSpacer ? 'rgba(255,248,225,0.45)' : 'rgba(255,248,225,0.16)'
          };display:flex;align-items:center;justify-content:center;">
            <span style="width:4px;height:4px;background:rgba(110,80,40,0.28);display:inline-block;"></span>
          </div>`;
        }

        const meta = NODE_META[nodeId];
        const pHere = tokens.player.map((pos, i) => (pos === nodeId ? `P${i + 1}` : null)).filter(Boolean);
        const aiHere = tokens.ai.map((pos, i) => (pos === nodeId ? `A${i + 1}` : null)).filter(Boolean);

        const isNormalTarget = normalDest === nodeId;
        const isShortcutTarget = shortcutDest === nodeId;
        const isTarget = isNormalTarget || isShortcutTarget;
        const isJustMoved = movedNodeId === nodeId;

        let bg = '#fffdf7';
        if (nodeId === 20) bg = '#dff7e3';
        else if (meta.kind === 'center') bg = '#ffe1f0';
        else if (meta.kind === 'corner') bg = '#fff1a8';
        else if (meta.kind === 'diag') bg = '#e0f3ff';
        if (isTarget) bg = '#b8ff9e';

        const targetHint = isTarget
          ? getActionBadgeForDest(isShortcutTarget ? shortcutDest : normalDest)
          : '';

        return `
          <button type="button"
            class="yut-board-cell ${isTarget ? 'gp-yut-target' : ''} ${isJustMoved ? 'gp-anim-pop' : ''}"
            data-node="${nodeId}"
            data-sc="${isShortcutTarget && !isNormalTarget ? '1' : '0'}"
            style="min-height:46px;min-width:0;width:100%;border:${
              isTarget ? '2.5px solid #d63031' : '1.5px solid #111'
            };background:${bg};padding:2px 3px;display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;cursor:${
          isTarget ? 'pointer' : 'default'
        };text-align:left;position:relative;box-sizing:border-box;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:1px;min-width:0;">
              <span style="display:inline-flex;align-items:center;gap:2px;font-size:0.62rem;font-weight:900;color:#111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                ${renderNodeGraphic(nodeId, meta.kind)}
                <span>${safeEsc(meta.short)}</span>
              </span>
              ${
                targetHint
                  ? `<span style="background:#d63031;color:#fff;font-size:0.56rem;font-weight:900;padding:0 2px;border:1px solid #111;flex-shrink:0;">${safeEsc(
                      targetHint
                    )}</span>`
                  : ''
              }
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:2px;min-height:16px;align-items:center;">
              ${
                pHere.length
                  ? `<span style="display:inline-flex;align-items:center;gap:1px;background:#000080;color:#fff;font-size:0.6rem;font-weight:900;padding:1px 3px;border:1px solid #111;">${
                      icons.tokenPlayer || ''
                    }${pHere.join('+')}</span>`
                  : ''
              }
              ${
                aiHere.length
                  ? `<span style="display:inline-flex;align-items:center;gap:1px;background:#d63031;color:#fff;font-size:0.6rem;font-weight:900;padding:1px 3px;border:1px solid #111;">${
                      icons.tokenAi || ''
                    }${aiHere.join('+')}</span>`
                  : ''
              }
              ${
                !pHere.length && !aiHere.length && isTarget
                  ? `<span style="font-size:0.58rem;font-weight:900;color:#005a16;">도착</span>`
                  : ''
              }
            </div>
          </button>
        `;
      };

      movedNodeId = null;

      stage.innerHTML = `
        <div class="box-head">
          <span>레트로 윷놀이 95 vs AI — 완주: 내 말 ${pGoal}/2 · AI ${aiGoal}/2</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn95 sm ${viewMode === '3d' ? 'sky' : ''}" id="btn-yut-view-toggle">
              ${viewMode === '3d' ? '2D 격자 뷰' : '3D 폴리곤 뷰'}
            </button>
            <button type="button" class="btn95 yellow sm" id="btn-yut-reset">새 판 시작</button>
          </div>
        </div>

        <div style="background:#efe4c4;border:2px solid #111;padding:8px;color:#111;box-sizing:border-box;">
          <!-- 상단 턴 & 던지기 바 -->
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:2px solid #111;padding:7px 8px;margin-bottom:8px;">
            <div style="font-size:0.79rem;font-weight:900;min-width:0;flex:1;">${safeEsc(statusMsg)}</div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="tag-mini">${safeEsc(lastThrowLabel)}</span>
              ${
                !winner && turn === 'player' && !pendingThrow
                  ? `<button type="button" class="btn95 pink sm" id="btn-yut-throw">${
                      icons.yutStick || ''
                    } 윷 던지기</button>`
                  : ''
              }
            </div>
          </div>

          <!-- 실시간 3D 저다각형(Low-Poly) 윷 투척 스테이지 -->
          <div style="background:#c8b078;border:2px solid #111;padding:5px;margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.71rem;font-weight:900;margin-bottom:4px;padding:0 2px;">
              <span style="color:#000080;">출발 대기(P): ${pWaiting.length ? safeEsc(pWaiting.join(', ')) : '없음'}</span>
              <span style="font-family:'Consolas',monospace;color:#222;">[3D POLY YUT TOSS]</span>
              <span style="color:#d63031;">출발 대기(AI): ${aiWaiting.length ? safeEsc(aiWaiting.join(', ')) : '없음'}</span>
            </div>
            <canvas id="yut-3d-sticks-canvas" style="width:100%;height:88px;display:block;border:1.5px solid #111;background:#d8c28d;"></canvas>
          </div>

          <!-- 3D 폴리곤 윷판 또는 2D 7x7 윷판 -->
          ${
            viewMode === '3d'
              ? `
            <div style="background:#101724;border:2px solid #111;padding:6px;margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:5px;">
                <span style="font-size:0.7rem;font-weight:800;color:#a0e9ff;">
                  초록색 입체 칸을 직접 클릭하거나 아래 이동 버튼으로 말을 전진시키십시오.
                </span>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="btn95 sm" id="btn-yut-cam-rotl" title="시점 좌회전">↺ 회전</button>
                  <button type="button" class="btn95 sm" id="btn-yut-cam-reset" title="기본 쿼터뷰">쿼터뷰</button>
                  <button type="button" class="btn95 sm" id="btn-yut-cam-rotr" title="시점 우회전">↻ 회전</button>
                </div>
              </div>
              <canvas id="yut-3d-board-canvas" style="width:100%;height:260px;display:block;border:1.5px solid #48dbfb;cursor:pointer;touch-action:manipulation;"></canvas>
            </div>
          `
              : `
            <div class="gp-yut-board" style="margin-bottom:8px;">
              ${BOARD_GRID_LAYOUT.map((row, rIdx) =>
                row.map((nodeId, cIdx) => render2DBoardCell(nodeId, rIdx, cIdx)).join('')
              ).join('')}
            </div>
          `
          }

          <!-- 하단 말 조작 및 AI 현황 -->
          <div class="gp-yut-footer-grid">
            <div style="background:#fff;border:2px solid #111;padding:8px;min-width:0;">
              <div style="font-size:0.75rem;font-weight:900;color:#000080;margin-bottom:6px;display:flex;align-items:center;gap:4px;">
                ${icons.tokenPlayer || ''}<span>내 말 선택 & 이동</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${tokens.player
                  .map((pos, idx) => {
                    const isDone = pos === 'GOAL';
                    const isSelected = activeTokenIdx === idx && !isDone;
                    const posLabel = isDone ? '완주!' : NODE_META[pos].label;
                    const stacked = getStackedIndices('player', idx);
                    const stackBadge =
                      stacked.length > 1
                        ? ` (${stacked.map(i => `P${i + 1}`).join('+')} 업힘)`
                        : '';
                    const showShortcut = canPlayerMove && !isDone && canOfferShortcut(pos);
                    const destNormal =
                      canPlayerMove && !isDone
                        ? computeDestination('player', idx, pendingThrow.steps, false)
                        : null;
                    const destLabel =
                      destNormal === 'GOAL'
                        ? '완주'
                        : destNormal
                        ? NODE_META[destNormal].short
                        : '';

                    return `
                      <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
                        <button type="button"
                          class="btn95 sm ${isSelected ? 'sky' : ''}"
                          data-yut-select="${idx}"
                          ${isDone ? 'disabled' : ''}>
                          P${idx + 1}: ${posLabel}${stackBadge}
                        </button>
                        ${
                          canPlayerMove && !isDone
                            ? `
                          <button type="button" class="btn95 green sm" data-yut-move="${idx}" data-sc="0">
                            일반 이동 → ${destLabel}
                          </button>
                        `
                            : ''
                        }
                        ${
                          showShortcut
                            ? `
                          <button type="button" class="btn95 yellow sm" data-yut-move="${idx}" data-sc="1">
                            ★ 지름길 이동
                          </button>
                        `
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>

            <div style="background:#fff;border:2px solid #111;padding:8px;min-width:0;">
              <div style="font-size:0.75rem;font-weight:900;color:#d63031;margin-bottom:6px;display:flex;align-items:center;gap:4px;">
                ${icons.tokenAi || ''}<span>AI 말 위치</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;font-size:0.74rem;font-weight:800;">
                ${tokens.ai
                  .map((pos, idx) => {
                    const posLabel = pos === 'GOAL' ? '완주!' : NODE_META[pos].label;
                    return `<div class="tag-mini">A${idx + 1}: ${safeEsc(posLabel)}</div>`;
                  })
                  .join('')}
              </div>
              <div style="margin-top:8px;font-size:0.68rem;color:#555;font-weight:700;line-height:1.35;">
                · 모서리(5★, 10★)와 중앙(23★)에서 지름길 진입 가능.<br/>
                · 상대 칸에 가면 말을 잡고 한 번 더 던집니다.
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('btn-yut-view-toggle')?.addEventListener('click', () => {
        viewMode = viewMode === '3d' ? '2d' : '3d';
        playTone('click');
        draw();
      });

      document.getElementById('btn-yut-cam-rotl')?.addEventListener('click', () => {
        camYaw -= 0.28;
        playTone('click');
      });

      document.getElementById('btn-yut-cam-rotr')?.addEventListener('click', () => {
        camYaw += 0.28;
        playTone('click');
      });

      document.getElementById('btn-yut-cam-reset')?.addEventListener('click', () => {
        camYaw = -0.26;
        camTilt = 0.78;
        playTone('click');
      });

      document.getElementById('btn-yut-reset')?.addEventListener('click', () => {
        clearAllTimers();
        playTone('click');
        this.render({ stage, icons, playTone, esc, setCleanup, awardPoints, rewards, setStatus });
      });

      document.getElementById('btn-yut-throw')?.addEventListener('click', () => {
        if (winner || turn !== 'player' || pendingThrow) return;
        const rolled = rollYut();
        sticks = rolled.sticks;
        pendingThrow = rolled;
        triggerStickTossAnimation(rolled.sticks);
        lastThrowLabel = `${rolled.name} (+${rolled.steps})`;
        playTone('click');

        const hasMovable = tokens.player.some(p => p !== 'GOAL');
        if (!hasMovable) {
          pendingThrow = null;
          turn = 'ai';
          statusMsg = '이동할 내 말이 없어 AI 턴으로 넘어갑니다.';
          draw();
          scheduleAiTurn();
          return;
        }

        ensureValidActiveToken();
        statusMsg = `[${rolled.name} +${rolled.steps}칸] 초록색 도착 칸을 누르거나 [일반 이동]을 누르세요.`;
        draw();
      });

      stage.querySelectorAll('[data-yut-select]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.yutSelect);
          if (tokens.player[idx] === 'GOAL') return;
          activeTokenIdx = idx;
          playTone('click');
          draw();
        });
      });

      stage.querySelectorAll('[data-yut-move]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!canPlayerMove) return;
          const idx = Number(btn.dataset.yutMove);
          const useSc = btn.dataset.sc === '1';
          activeTokenIdx = idx;
          executeMove('player', idx, useSc);
        });
      });

      // 2D 격자 보드 셀 클릭
      stage.querySelectorAll('.yut-board-cell').forEach(cellBtn => {
        cellBtn.addEventListener('click', () => {
          if (!canPlayerMove) return;
          const nodeId = Number(cellBtn.dataset.node);
          const useSc = cellBtn.dataset.sc === '1';
          const targetMatch = useSc ? shortcutDest === nodeId : normalDest === nodeId;
          if (!targetMatch) return;
          executeMove('player', activeTokenIdx, useSc);
        });
      });

      // 3D 캔버스 호버 & 클릭 히트 테스트
      const boardCanvas = document.getElementById('yut-3d-board-canvas');
      if (boardCanvas) {
        const findHitNode = clientX => {
          return (eClientX, eClientY) => {
            const rect = boardCanvas.getBoundingClientRect();
            const mx = eClientX - rect.left;
            const my = eClientY - rect.top;
            let closest = null;
            let bestDist = Infinity;
            for (const hit of projectedNodeHits) {
              const dist = Math.hypot(mx - hit.sx, my - hit.sy);
              if (dist <= hit.radius && dist < bestDist) {
                bestDist = dist;
                closest = hit;
              }
            }
            return closest;
          };
        };
        const hitTester = findHitNode();

        boardCanvas.addEventListener('pointermove', e => {
          const hit = hitTester(e.clientX, e.clientY);
          hoveredNodeId = hit ? hit.nodeId : null;
          boardCanvas.style.cursor = hit ? 'pointer' : 'default';
        });

        boardCanvas.addEventListener('pointerleave', () => {
          hoveredNodeId = null;
        });

        boardCanvas.addEventListener('click', e => {
          if (!canPlayerMove) return;
          const hit = hitTester(e.clientX, e.clientY);
          if (!hit) return;
          executeMove('player', activeTokenIdx, hit.useSc);
        });
      }

      startRenderLoop();
    };

    draw();
  }
};
