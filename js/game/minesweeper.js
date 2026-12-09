// ============================================================
// GAMEPACK MODULE — 지뢰찾기 95 (Multi-Mode · Win95 WINMINE Edition)
// 초급(8x8) / 중급(12x12) / 고급(16x12) / 타임어택(60초) + 통합 포인트 연동
// ============================================================

window.GamePackModules = window.GamePackModules || {};

window.GamePackModules.mine = {
  render(ctx) {
    const { stage, icons, playTone, esc, setCleanup, awardPoints, rewards, setStatus } = ctx;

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

    const BEST_RECORD_KEY = 'myarchive95_mine_best_records_v1';

    const MODE_CONFIGS = {
      beginner: {
        id: 'beginner',
        label: '초급 8×8',
        desc: '8×8 격자 · 지뢰 10개 (첫 클릭 안전 보장)',
        rows: 8,
        cols: 8,
        mines: 10,
        timeLimitSec: 0,
        rewardPt: Number(rewards?.MINE_CLEAR) || 80,
        maxBoardPx: 296,
        cellFont: '0.9rem'
      },
      intermediate: {
        id: 'intermediate',
        label: '중급 12×12',
        desc: '12×12 격자 · 지뢰 24개 (표준 전산실 소탕)',
        rows: 12,
        cols: 12,
        mines: 24,
        timeLimitSec: 0,
        rewardPt: 150,
        maxBoardPx: 384,
        cellFont: '0.8rem'
      },
      expert: {
        id: 'expert',
        label: '고급 16×12',
        desc: '16×12 격자 · 지뢰 40개 (고밀도 지뢰밭)',
        rows: 12,
        cols: 16,
        mines: 40,
        timeLimitSec: 0,
        rewardPt: 240,
        maxBoardPx: 464,
        cellFont: '0.74rem'
      },
      timeattack: {
        id: 'timeattack',
        label: '타임어택 60초',
        desc: '8×8 격자 · 지뢰 10개 · 60초 제한 (잔여 초당 +1pt 보너스)',
        rows: 8,
        cols: 8,
        mines: 10,
        timeLimitSec: 60,
        rewardPt: 130,
        maxBoardPx: 296,
        cellFont: '0.9rem'
      }
    };

    const NUM_COLORS = {
      1: '#0000ff',
      2: '#008000',
      3: '#ff0000',
      4: '#000080',
      5: '#800000',
      6: '#008080',
      7: '#000000',
      8: '#808080'
    };

    let currentModeId = 'beginner';
    let flagMode = false;
    let gameOver = false;
    let won = false;
    let timeExpired = false;
    let boomPos = null;
    let minesGenerated = false;
    let scannerUsed = false;
    let elapsedSec = 0;
    let timerId = null;
    let rewardSummaryText = '';
    let board = [];

    const loadBestRecords = () => {
      try {
        return JSON.parse(localStorage.getItem(BEST_RECORD_KEY) || '{}');
      } catch {
        return {};
      }
    };

    const saveBestRecord = (modeId, sec) => {
      try {
        const records = loadBestRecords();
        const prev = Number(records[modeId]);
        if (!Number.isFinite(prev) || sec < prev) {
          records[modeId] = sec;
          localStorage.setItem(BEST_RECORD_KEY, JSON.stringify(records));
          return true;
        }
      } catch {}
      return false;
    };

    const stopTimer = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    if (typeof setCleanup === 'function') {
      setCleanup(stopTimer);
    }

    const formatLed = num => {
      const clamped = Math.max(-99, Math.min(999, Math.floor(Number(num) || 0)));
      if (clamped < 0) return `-${String(Math.abs(clamped)).padStart(2, '0')}`;
      return String(clamped).padStart(3, '0');
    };

    const getMode = () => MODE_CONFIGS[currentModeId] || MODE_CONFIGS.beginner;

    const grantMineClearReward = (mode, clearSec) => {
      let totalPt = mode.rewardPt;
      let speedBonus = 0;
      if (mode.timeLimitSec > 0) {
        speedBonus = Math.max(0, mode.timeLimitSec - clearSec);
        totalPt += speedBonus;
      }

      const reason =
        speedBonus > 0
          ? `지뢰찾기 95 [${mode.label}] 소탕 (+스피드 보너스 ${speedBonus}pt)`
          : `지뢰찾기 95 [${mode.label}] 소탕 보상`;

      const awardFn =
        typeof awardPoints === 'function'
          ? awardPoints
          : typeof window.awardGamePackPoints === 'function'
          ? window.awardGamePackPoints
          : typeof window.awardArchivePoints === 'function'
          ? window.awardArchivePoints
          : null;

      if (!awardFn) {
        return `완주 기록: ${clearSec}초`;
      }

      const res = awardFn(totalPt, reason);
      if (res && res.ok) {
        return `완주 기록: ${clearSec}초 · 통합 포인트 +${totalPt} pt 적립 완료`;
      }
      return `완주 기록: ${clearSec}초 · 공용 단말기 연습 모드(포인트 미적립)`;
    };

    const startTimerIfNeeded = () => {
      if (timerId || gameOver) return;
      const mode = getMode();
      timerId = setInterval(() => {
        if (gameOver) {
          stopTimer();
          return;
        }
        elapsedSec += 1;

        if (mode.timeLimitSec > 0 && elapsedSec >= mode.timeLimitSec) {
          elapsedSec = mode.timeLimitSec;
          timeExpired = true;
          gameOver = true;
          stopTimer();
          revealAllMines();
          playTone('boom');
          if (typeof setStatus === 'function') {
            setStatus('지뢰찾기 95 타임어택 제한 시간이 초과되었습니다.', true);
          }
          draw();
          return;
        }

        const timeEl = document.getElementById('mine-led-time');
        if (timeEl) {
          const displaySec =
            mode.timeLimitSec > 0 ? Math.max(0, mode.timeLimitSec - elapsedSec) : elapsedSec;
          timeEl.textContent = formatLed(displaySec);
        }
      }, 1000);
    };

    const initBoardState = () => {
      stopTimer();
      const mode = getMode();
      gameOver = false;
      won = false;
      timeExpired = false;
      boomPos = null;
      minesGenerated = false;
      scannerUsed = false;
      elapsedSec = 0;
      rewardSummaryText = '';

      board = Array.from({ length: mode.rows }, () =>
        Array.from({ length: mode.cols }, () => ({
          mine: false,
          open: false,
          flag: false,
          count: 0
        }))
      );
    };

    const generateMinesExcluding = (safeR, safeC) => {
      const mode = getMode();
      let placed = 0;
      while (placed < mode.mines) {
        const r = Math.floor(Math.random() * mode.rows);
        const c = Math.floor(Math.random() * mode.cols);
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        if (!board[r][c].mine) {
          board[r][c].mine = true;
          placed++;
        }
      }

      for (let r = 0; r < mode.rows; r++) {
        for (let c = 0; c < mode.cols; c++) {
          if (board[r][c].mine) continue;
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < mode.rows && nc >= 0 && nc < mode.cols && board[nr][nc].mine) {
                cnt++;
              }
            }
          }
          board[r][c].count = cnt;
        }
      }
      minesGenerated = true;
    };

    const reveal = (r, c) => {
      const mode = getMode();
      if (r < 0 || r >= mode.rows || c < 0 || c >= mode.cols) return;
      const cell = board[r][c];
      if (cell.open || cell.flag) return;
      cell.open = true;
      if (cell.count === 0 && !cell.mine) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            reveal(r + dr, c + dc);
          }
        }
      }
    };

    const revealAllMines = () => {
      const mode = getMode();
      for (let r = 0; r < mode.rows; r++) {
        for (let c = 0; c < mode.cols; c++) {
          if (board[r][c].mine) board[r][c].open = true;
        }
      }
    };

    const checkWin = () => {
      const mode = getMode();
      let safeOpened = 0;
      for (let r = 0; r < mode.rows; r++) {
        for (let c = 0; c < mode.cols; c++) {
          if (!board[r][c].mine && board[r][c].open) safeOpened++;
        }
      }
      if (safeOpened === mode.rows * mode.cols - mode.mines) {
        won = true;
        gameOver = true;
        stopTimer();
        // 승리 시 미표식 지뢰에 자동 깃발 표시
        for (let r = 0; r < mode.rows; r++) {
          for (let c = 0; c < mode.cols; c++) {
            if (board[r][c].mine) board[r][c].flag = true;
          }
        }
        const isNewBest = saveBestRecord(mode.id, elapsedSec);
        const rewardMsg = grantMineClearReward(mode, elapsedSec);
        rewardSummaryText = isNewBest ? `[신기록 달성] ${rewardMsg}` : rewardMsg;
        playTone('fanfare');
      }
    };

    const handleChordOpen = (r, c) => {
      const mode = getMode();
      const center = board[r][c];
      if (!center.open || center.count <= 0) return;

      let adjacentFlags = 0;
      const hiddenNeighbors = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= mode.rows || nc < 0 || nc >= mode.cols) continue;
          const nb = board[nr][nc];
          if (nb.flag) adjacentFlags++;
          else if (!nb.open) hiddenNeighbors.push({ r: nr, c: nc, cell: nb });
        }
      }

      if (adjacentFlags !== center.count || hiddenNeighbors.length === 0) return;

      for (const item of hiddenNeighbors) {
        if (item.cell.mine) {
          boomPos = { r: item.r, c: item.c };
          gameOver = true;
          stopTimer();
          revealAllMines();
          playTone('boom');
          return;
        }
        reveal(item.r, item.c);
      }
      playTone('click');
      checkWin();
    };

    const useSafeScanner = () => {
      if (gameOver || scannerUsed) return;
      const mode = getMode();
      if (!minesGenerated) {
        generateMinesExcluding(Math.floor(mode.rows / 2), Math.floor(mode.cols / 2));
      }
      const candidates = [];
      for (let r = 0; r < mode.rows; r++) {
        for (let c = 0; c < mode.cols; c++) {
          if (!board[r][c].mine && !board[r][c].open && !board[r][c].flag) {
            candidates.push({ r, c });
          }
        }
      }
      if (candidates.length === 0) return;

      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      scannerUsed = true;
      startTimerIfNeeded();
      reveal(pick.r, pick.c);
      playTone('open');
      checkWin();
      if (typeof setStatus === 'function' && !won) {
        setStatus(`전산 스캐너 작동: (${pick.r + 1}행, ${pick.c + 1}열) 안전 구역을 개방했습니다.`);
      }
      draw();
    };

    const draw = () => {
      const mode = getMode();
      const flagCount = board.flat().filter(c => c.flag).length;
      const remainMines = mode.mines - flagCount;
      const displayTime =
        mode.timeLimitSec > 0 ? Math.max(0, mode.timeLimitSec - elapsedSec) : elapsedSec;
      const bestSec = loadBestRecords()[mode.id];
      const faceBadge = won ? '[B_B]' : timeExpired ? '[T_T]' : gameOver ? '[X_X]' : '[^_^]';

      let statusBanner = '';
      if (won) {
        statusBanner = `<div style="margin-bottom:8px;padding:6px 8px;background:#d4f8d4;border:2px solid #111;font-size:0.76rem;font-weight:900;color:#004d00;">${icons.trophy} [CLEAR] 모든 지뢰를 소탕했습니다! ${safeEsc(rewardSummaryText)}</div>`;
      } else if (timeExpired) {
        statusBanner = `<div style="margin-bottom:8px;padding:6px 8px;background:#ffe0e0;border:2px solid #111;font-size:0.76rem;font-weight:900;color:#800000;">${icons.mine} [TIME OVER] 60초 제한 시간이 만료되었습니다.</div>`;
      } else if (gameOver) {
        statusBanner = `<div style="margin-bottom:8px;padding:6px 8px;background:#ffe0e0;border:2px solid #111;font-size:0.76rem;font-weight:900;color:#800000;">${icons.mine} [BOOM] 매설된 지뢰가 폭발했습니다.</div>`;
      }

      stage.innerHTML = `
        <div class="box-head">
          <span>지뢰찾기 95 — ${safeEsc(mode.label)} (보상 +${mode.rewardPt}pt${mode.timeLimitSec > 0 ? '+' : ''})</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <span class="tag-mini">최단기록: ${Number.isFinite(Number(bestSec)) ? `${bestSec}초` : '기록없음'}</span>
          </div>
        </div>

        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
          ${Object.values(MODE_CONFIGS)
            .map(
              m => `
              <button type="button" class="btn95 sm ${currentModeId === m.id ? 'yellow' : ''}" data-mine-mode="${m.id}">
                ${safeEsc(m.label)}
              </button>
            `
            )
            .join('')}
        </div>

        <div style="font-size:0.73rem;font-weight:800;color:#222;margin-bottom:8px;">
          모드 안내: ${safeEsc(mode.desc)}
        </div>

        ${statusBanner}

        <div style="background:#c0c0c0;border-top:2px solid #ffffff;border-left:2px solid #ffffff;border-right:2px solid #808080;border-bottom:2px solid #808080;padding:8px;box-sizing:border-box;">
          <!-- WINMINE 상단 LED 계기판 -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#c0c0c0;border-top:2px solid #808080;border-left:2px solid #808080;border-right:2px solid #ffffff;border-bottom:2px solid #ffffff;padding:5px 8px;margin-bottom:8px;">
            <div style="background:#111111;color:#ff3b30;font-family:'Consolas',monospace;font-size:1.05rem;font-weight:900;padding:2px 7px;border:1.5px solid #404040;letter-spacing:0.06em;" title="남은 지뢰 수">
              ${formatLed(remainMines)}
            </div>

            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:center;">
              <button type="button" class="btn95 sm" id="btn-mine-reset" style="font-family:'Consolas',monospace;font-weight:900;" title="현재 모드 새 게임">${faceBadge} 새 게임</button>
              <button type="button" class="btn95 sm ${flagMode ? 'pink' : ''}" id="btn-mine-flag">${icons.flag} 깃발: ${flagMode ? 'ON' : 'OFF'}</button>
              <button type="button" class="btn95 sm sky" id="btn-mine-scan" ${scannerUsed || gameOver ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>
                ${scannerUsed ? '스캔완료' : '안전스캔(1회)'}
              </button>
            </div>

            <div id="mine-led-time" style="background:#111111;color:#ff3b30;font-family:'Consolas',monospace;font-size:1.05rem;font-weight:900;padding:2px 7px;border:1.5px solid #404040;letter-spacing:0.06em;" title="${mode.timeLimitSec > 0 ? '남은 시간(초)' : '경과 시간(초)'}">
              ${formatLed(displayTime)}
            </div>
          </div>

          <!-- 지뢰 격자 보드 -->
          <div style="display:flex;justify-content:center;overflow-x:auto;">
            <div class="gp-mine-grid" style="grid-template-columns:repeat(${mode.cols}, minmax(0, 1fr));width:100%;max-width:${mode.maxBoardPx}px;">
              ${board
                .map((row, r) =>
                  row
                    .map((cell, c) => {
                      let contentHtml = '';
                      let extraStyle = `width:100%;aspect-ratio:1/1;height:auto;font-size:${mode.cellFont};`;
                      if (cell.open) {
                        const isBoom = boomPos && boomPos.r === r && boomPos.c === c;
                        const bg = cell.mine ? (isBoom ? '#ff0000' : '#d8d8d8') : '#dcdcdc';
                        const txtColor = NUM_COLORS[cell.count] || '#111111';
                        extraStyle += `background:${bg};color:${txtColor};border:1px solid #808080;`;
                        contentHtml = cell.mine ? icons.mine : cell.count ? String(cell.count) : '';
                      } else {
                        extraStyle +=
                          'background:#c0c0c0;border-width:2px;border-style:solid;border-color:#ffffff #808080 #808080 #ffffff;';
                        if (cell.flag) {
                          contentHtml = icons.flag;
                        }
                      }
                      return `<button type="button" class="mine-cell gp-mine-cell" data-r="${r}" data-c="${c}" style="${extraStyle}">${contentHtml}</button>`;
                    })
                    .join('')
                )
                .join('')}
            </div>
          </div>
        </div>

        <div style="margin-top:6px;font-size:0.73rem;font-weight:800;color:#444;line-height:1.4;">
          조작 안내: 좌클릭으로 구역을 개방(첫 클릭 안전 보장)하고, 우클릭 또는 [깃발] 버튼으로 지뢰를 표식하십시오. 이미 열린 숫자 칸을 클릭하면 주변 깃발 수가 일치할 때 인접 구역이 일괄 개방됩니다.
        </div>
      `;

      stage.querySelectorAll('[data-mine-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.mineMode;
          if (!MODE_CONFIGS[nextMode]) return;
          currentModeId = nextMode;
          playTone('click');
          initBoardState();
          draw();
        });
      });

      document.getElementById('btn-mine-flag')?.addEventListener('click', () => {
        flagMode = !flagMode;
        playTone('click');
        draw();
      });

      document.getElementById('btn-mine-scan')?.addEventListener('click', () => {
        useSafeScanner();
      });

      document.getElementById('btn-mine-reset')?.addEventListener('click', () => {
        playTone('click');
        initBoardState();
        draw();
      });

      stage.querySelectorAll('.mine-cell').forEach(btn => {
        btn.addEventListener('contextmenu', e => {
          e.preventDefault();
          if (gameOver) return;
          const r = Number(btn.dataset.r);
          const c = Number(btn.dataset.c);
          const cell = board[r][c];
          if (!cell.open) {
            cell.flag = !cell.flag;
            playTone('click');
            draw();
          }
        });

        btn.addEventListener('click', () => {
          if (gameOver) return;
          const r = Number(btn.dataset.r);
          const c = Number(btn.dataset.c);
          const cell = board[r][c];

          if (cell.open) {
            handleChordOpen(r, c);
            draw();
            return;
          }

          if (flagMode) {
            cell.flag = !cell.flag;
            playTone('click');
            draw();
            return;
          }

          if (cell.flag) return;

          if (!minesGenerated) {
            generateMinesExcluding(r, c);
          }
          startTimerIfNeeded();

          if (cell.mine) {
            boomPos = { r, c };
            gameOver = true;
            stopTimer();
            revealAllMines();
            playTone('boom');
          } else {
            reveal(r, c);
            playTone('click');
            checkWin();
          }
          draw();
        });
      });
    };

    initBoardState();
    draw();
  }
};
