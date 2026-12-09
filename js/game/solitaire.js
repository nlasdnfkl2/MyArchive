// ============================================================
// GAMEPACK MODULE — 클론다이크 솔리테어 95 (Winnable-Verified Multi-Mode Edition)
// 매판 무작위 셔플 + 내장 고속 솔버 검증(완승 가능 배치만 출제)
// 1장 뽑기 / 3장 뽑기 / 베가스 모드 + 실행 취소 + 스마트 힌트 + 통합 포인트 연동
// ============================================================

window.GamePackModules = window.GamePackModules || {};

window.GamePackModules.solitaire = {
  render(ctx) {
    const { stage, icons = {}, playTone = () => {}, esc, setCleanup, awardPoints, rewards, setStatus } = ctx;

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

    const BEST_RECORD_KEY = 'myarchive95_solitaire_best_v1';

    const MODE_CONFIGS = {
      draw1: {
        id: 'draw1',
        label: '1장 뽑기',
        desc: '덱에서 1장씩 뽑는 표준 모드 (해법 검증됨 · 무제한 리로드)',
        drawCount: 1,
        maxReloads: Infinity,
        isVegas: false,
        rewardPt: Number(rewards?.SOLITAIRE_WIN) || 100
      },
      draw3: {
        id: 'draw3',
        label: '3장 뽑기',
        desc: '덱에서 3장씩 뽑아 맨 위 카드만 사용하는 상급 모드 (해법 검증됨)',
        drawCount: 3,
        maxReloads: Infinity,
        isVegas: false,
        rewardPt: 180
      },
      vegas: {
        id: 'vegas',
        label: '베가스 1장',
        desc: '-$52 시작 · 완성집 카드당 +$5 · 리로드 1회 제한 (해법 검증됨)',
        drawCount: 1,
        maxReloads: 1,
        isVegas: true,
        rewardPt: 160
      }
    };

    const SUITS = [
      { key: 'S', symbol: '♠', color: '#111111', isRed: false },
      { key: 'H', symbol: '♥', color: '#d63031', isRed: true },
      { key: 'D', symbol: '♦', color: '#d63031', isRed: true },
      { key: 'C', symbol: '♣', color: '#111111', isRed: false }
    ];
    const RANK_LABELS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

    let currentModeId = 'draw1';
    let tableau = [];
    let stock = [];
    let waste = [];
    let foundations = { S: [], H: [], D: [], C: [] };
    let selected = null;
    let hintTarget = null;
    let moves = 0;
    let reloadCount = 0;
    let vegasScore = -52;
    let elapsedSec = 0;
    let timerId = null;
    let winHandled = false;
    let rewardSummaryText = '';
    let lastActionKey = '';
    let undoStack = [];
    let dealVerifyInfo = { verified: true, attempts: 1 };

    const getMode = () => MODE_CONFIGS[currentModeId] || MODE_CONFIGS.draw1;

    // ------------------------------------------------------------
    // 무작위 엔트로피 셔플 & 고속 클론다이크 해법 검증 솔버
    // ------------------------------------------------------------
    const randomInt = maxExclusive => {
      if (maxExclusive <= 1) return 0;
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const buf = new Uint32Array(1);
        const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
        let val = 0;
        do {
          window.crypto.getRandomValues(buf);
          val = buf[0];
        } while (val >= limit);
        return val % maxExclusive;
      }
      return Math.floor(Math.random() * maxExclusive);
    };

    const createShuffledDeckIds = () => {
      const ids = Array.from({ length: 52 }, (_, i) => i);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        const tmp = ids[i];
        ids[i] = ids[j];
        ids[j] = tmp;
      }
      return ids;
    };

    const cardSuitIdx = id => (id / 13) | 0; // 0:S(흑), 1:H(적), 2:D(적), 3:C(흑)
    const cardRankNum = id => (id % 13) + 1; // 1..13
    const isRedSuit = s => s === 1 || s === 2;

    const isSafeFoundationMove = (cardId, fTops) => {
      const s = cardSuitIdx(cardId);
      const r = cardRankNum(cardId);
      if (fTops[s] !== r - 1) return false;
      if (r <= 2) return true;
      if (isRedSuit(s)) {
        return fTops[0] >= r - 1 && fTops[3] >= r - 1;
      }
      return fTops[1] >= r - 1 && fTops[2] >= r - 1;
    };

    const normalizeSolverState = state => {
      let changed = true;
      while (changed) {
        changed = false;
        // 1. 각 열의 맨 위가 비어 있고 뒷면 카드가 있으면 자동 개방
        for (let c = 0; c < 7; c++) {
          const col = state.tab[c];
          if (col.up.length === 0 && col.down.length > 0) {
            col.up.push(col.down.pop());
            changed = true;
          }
        }
        // 2. 지배 조건을 만족하는 안전 완성집 이동 자동 수행
        if (state.waste.length > 0) {
          const wTop = state.waste[state.waste.length - 1];
          if (isSafeFoundationMove(wTop, state.f)) {
            state.waste.pop();
            state.f[cardSuitIdx(wTop)] += 1;
            changed = true;
          }
        }
        for (let c = 0; c < 7; c++) {
          const up = state.tab[c].up;
          if (up.length > 0) {
            const top = up[up.length - 1];
            if (isSafeFoundationMove(top, state.f)) {
              up.pop();
              state.f[cardSuitIdx(top)] += 1;
              changed = true;
            }
          }
        }
      }
    };

    const hashSolverState = state => {
      const fPart = `${state.f[0]},${state.f[1]},${state.f[2]},${state.f[3]}`;
      const tPart = state.tab
        .map(col => `${col.down.length}:${col.up.join('.')}`)
        .join('|');
      return `${fPart}#${tPart}#${state.stock.join('.')}#${state.waste.join('.')}#${state.reloads}`;
    };

    const cloneSolverState = state => ({
      f: [state.f[0], state.f[1], state.f[2], state.f[3]],
      tab: state.tab.map(col => ({
        down: col.down.slice(),
        up: col.up.slice()
      })),
      stock: state.stock.slice(),
      waste: state.waste.slice(),
      reloads: state.reloads
    });

    const isDealSolvable = (deckIds, mode, maxNodes = 4800) => {
      const deck = deckIds.slice();
      const tab = Array.from({ length: 7 }, () => ({ down: [], up: [] }));
      for (let col = 0; col < 7; col++) {
        for (let row = 0; row <= col; row++) {
          const cid = deck.pop();
          if (row === col) tab[col].up.push(cid);
          else tab[col].down.push(cid);
        }
      }

      const initState = {
        f: [0, 0, 0, 0],
        tab,
        stock: deck,
        waste: [],
        reloads: Number.isFinite(mode.maxReloads) ? mode.maxReloads : 99
      };

      normalizeSolverState(initState);

      const visited = new Set();
      const stack = [initState];
      let explored = 0;

      while (stack.length > 0 && explored < maxNodes) {
        const cur = stack.pop();
        explored += 1;

        if (cur.f[0] === 13 && cur.f[1] === 13 && cur.f[2] === 13 && cur.f[3] === 13) {
          return true;
        }

        const key = hashSolverState(cur);
        if (visited.has(key)) continue;
        visited.add(key);

        const nextStates = [];

        // 후보 A: 덱에서 카드 뽑기 / 리로드 (후순위로 탐색되도록 먼저 push)
        if (cur.stock.length > 0) {
          const ns = cloneSolverState(cur);
          const n = Math.min(mode.drawCount, ns.stock.length);
          for (let i = 0; i < n; i++) {
            ns.waste.push(ns.stock.pop());
          }
          normalizeSolverState(ns);
          nextStates.push(ns);
        } else if (cur.waste.length > 0 && cur.reloads > 0) {
          const ns = cloneSolverState(cur);
          ns.stock = ns.waste.reverse();
          ns.waste = [];
          ns.reloads -= 1;
          normalizeSolverState(ns);
          nextStates.push(ns);
        }

        // 후보 B: Waste 맨 위 카드를 Tableau 열로 내리기
        if (cur.waste.length > 0) {
          const wTop = cur.waste[cur.waste.length - 1];
          const wSuit = cardSuitIdx(wTop);
          const wRank = cardRankNum(wTop);
          const wRed = isRedSuit(wSuit);

          let placedEmpty = false;
          for (let dest = 0; dest < 7; dest++) {
            const dUp = cur.tab[dest].up;
            if (dUp.length === 0) {
              if (wRank === 13 && !placedEmpty) {
                placedEmpty = true;
                const ns = cloneSolverState(cur);
                ns.tab[dest].up.push(ns.waste.pop());
                normalizeSolverState(ns);
                nextStates.push(ns);
              }
            } else {
              const dTop = dUp[dUp.length - 1];
              if (isRedSuit(cardSuitIdx(dTop)) !== wRed && cardRankNum(dTop) === wRank + 1) {
                const ns = cloneSolverState(cur);
                ns.tab[dest].up.push(ns.waste.pop());
                normalizeSolverState(ns);
                nextStates.push(ns);
              }
            }
          }

          // Waste 카드를 완성집으로 올리기
          if (cur.f[wSuit] === wRank - 1) {
            const ns = cloneSolverState(cur);
            ns.waste.pop();
            ns.f[wSuit] += 1;
            normalizeSolverState(ns);
            nextStates.push(ns);
          }
        }

        // 후보 C: Tableau 열 간 이동 (뒷면 개방 우선)
        for (let src = 0; src < 7; src++) {
          const sCol = cur.tab[src];
          if (sCol.up.length === 0) continue;

          for (let k = 0; k < sCol.up.length; k++) {
            // 부분 이동(k > 0)은 바로 위 카드(k - 1)가 완성집으로 직행 가능할 때만 허용해 가지 폭발 방지
            if (k > 0) {
              const aboveCard = sCol.up[k - 1];
              if (cur.f[cardSuitIdx(aboveCard)] !== cardRankNum(aboveCard) - 1) continue;
            }

            const leadCard = sCol.up[k];
            const lSuit = cardSuitIdx(leadCard);
            const lRank = cardRankNum(leadCard);
            const lRed = isRedSuit(lSuit);
            const uncoversDown = k === 0 && sCol.down.length > 0;

            // 빈 열에서 빈 열로 K만 옮기는 무의미한 이동 제외
            if (k === 0 && sCol.down.length === 0 && lRank === 13) {
              // 다른 비어 있지 않은 열 위에 올릴 수는 없으므로 건너뜀
              continue;
            }

            let movedToEmpty = false;
            for (let dest = 0; dest < 7; dest++) {
              if (dest === src) continue;
              const dUp = cur.tab[dest].up;
              if (dUp.length === 0) {
                if (lRank === 13 && !movedToEmpty && (uncoversDown || k > 0)) {
                  movedToEmpty = true;
                  const ns = cloneSolverState(cur);
                  const slice = ns.tab[src].up.splice(k);
                  ns.tab[dest].up.push(...slice);
                  normalizeSolverState(ns);
                  nextStates.push(ns);
                }
              } else {
                const dTop = dUp[dUp.length - 1];
                if (isRedSuit(cardSuitIdx(dTop)) !== lRed && cardRankNum(dTop) === lRank + 1) {
                  // 이미 같은 색의 상위 카드 위에서 동일 랭크 카드 위로 단순 수평 이동만 하는 경우 억제
                  if (!uncoversDown && k === 0) continue;
                  const ns = cloneSolverState(cur);
                  const slice = ns.tab[src].up.splice(k);
                  ns.tab[dest].up.push(...slice);
                  normalizeSolverState(ns);
                  nextStates.push(ns);
                }
              }
            }
          }

          // 열 맨 위 카드를 완성집으로 올리기
          const topCard = sCol.up[sCol.up.length - 1];
          const tSuit = cardSuitIdx(topCard);
          const tRank = cardRankNum(topCard);
          if (cur.f[tSuit] === tRank - 1) {
            const ns = cloneSolverState(cur);
            ns.tab[src].up.pop();
            ns.f[tSuit] += 1;
            normalizeSolverState(ns);
            nextStates.push(ns);
          }
        }

        for (let i = 0; i < nextStates.length; i++) {
          stack.push(nextStates[i]);
        }
      }

      return false;
    };

    const generateWinnableDeckIds = mode => {
      // 1단계: 빠른 탐색(4,800 노드)으로 최대 80회 무작위 셔플 검증
      for (let attempt = 1; attempt <= 80; attempt++) {
        const candidate = createShuffledDeckIds();
        if (isDealSolvable(candidate, mode, 4800)) {
          return { deckIds: candidate, attempts: attempt, verified: true };
        }
      }
      // 2단계: 희귀 난이도 대비 심층 탐색(14,000 노드)으로 추가 검증
      for (let attempt = 81; attempt <= 140; attempt++) {
        const candidate = createShuffledDeckIds();
        if (isDealSolvable(candidate, mode, 14000)) {
          return { deckIds: candidate, attempts: attempt, verified: true };
        }
      }
      return { deckIds: createShuffledDeckIds(), attempts: 140, verified: false };
    };

    const buildCardObjectFromId = id => {
      const s = SUITS[cardSuitIdx(id)];
      const r = cardRankNum(id);
      return {
        suit: s.key,
        symbol: s.symbol,
        color: s.color,
        isRed: s.isRed,
        rank: r,
        rankText: RANK_LABELS[r],
        label: `${s.symbol}${RANK_LABELS[r]}`,
        faceUp: false
      };
    };

    // ------------------------------------------------------------
    // 기록 저장 & 타이머
    // ------------------------------------------------------------
    const loadBestRecords = () => {
      try {
        return JSON.parse(localStorage.getItem(BEST_RECORD_KEY) || '{}');
      } catch {
        return {};
      }
    };

    const saveBestRecord = (modeId, sec, moveCnt) => {
      try {
        const all = loadBestRecords();
        const prev = all[modeId];
        if (!prev || sec < prev.sec || (sec === prev.sec && moveCnt < prev.moves)) {
          all[modeId] = { sec, moves: moveCnt };
          localStorage.setItem(BEST_RECORD_KEY, JSON.stringify(all));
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

    const formatMMSS = sec => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    };

    const startTimerIfNeeded = () => {
      if (timerId || winHandled) return;
      timerId = setInterval(() => {
        if (winHandled) {
          stopTimer();
          return;
        }
        elapsedSec += 1;
        const timerEl = document.getElementById('sol-timer-val');
        if (timerEl) timerEl.textContent = formatMMSS(elapsedSec);
      }, 1000);
    };

    const cloneCards = arr => arr.map(c => ({ ...c }));

    const pushUndoSnapshot = () => {
      undoStack.push({
        tableau: tableau.map(cloneCards),
        stock: cloneCards(stock),
        waste: cloneCards(waste),
        foundations: {
          S: cloneCards(foundations.S),
          H: cloneCards(foundations.H),
          D: cloneCards(foundations.D),
          C: cloneCards(foundations.C)
        },
        moves,
        reloadCount,
        vegasScore
      });
      if (undoStack.length > 30) undoStack.shift();
    };

    const restoreUndoSnapshot = () => {
      if (undoStack.length === 0 || winHandled) return false;
      const snap = undoStack.pop();
      tableau = snap.tableau;
      stock = snap.stock;
      waste = snap.waste;
      foundations = snap.foundations;
      moves = snap.moves;
      reloadCount = snap.reloadCount;
      vegasScore = snap.vegasScore;
      selected = null;
      hintTarget = null;
      lastActionKey = '';
      return true;
    };

    const initGame = () => {
      stopTimer();
      const mode = getMode();
      const generated = generateWinnableDeckIds(mode);
      dealVerifyInfo = {
        verified: generated.verified,
        attempts: generated.attempts
      };

      const fullDeck = generated.deckIds.map(buildCardObjectFromId);

      tableau = Array.from({ length: 7 }, () => []);
      for (let col = 0; col < 7; col++) {
        for (let row = 0; row <= col; row++) {
          const card = fullDeck.pop();
          if (row === col) card.faceUp = true;
          tableau[col].push(card);
        }
      }

      stock = fullDeck;
      waste = [];
      foundations = { S: [], H: [], D: [], C: [] };
      selected = null;
      hintTarget = null;
      moves = 0;
      reloadCount = 0;
      vegasScore = -52;
      elapsedSec = 0;
      winHandled = false;
      rewardSummaryText = '';
      lastActionKey = '';
      undoStack = [];
    };

    const revealTopTableau = () => {
      tableau.forEach(pile => {
        if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
          pile[pile.length - 1].faceUp = true;
        }
      });
    };

    const getSelectedCard = () => {
      if (!selected) return null;
      if (selected.zone === 'waste') {
        return waste.length > 0 ? waste[waste.length - 1] : null;
      }
      if (selected.zone === 'tableau') {
        const pile = tableau[selected.col];
        return pile && pile[selected.idx] ? pile[selected.idx] : null;
      }
      return null;
    };

    const canMoveToFoundation = card => {
      if (!card) return false;
      const fPile = foundations[card.suit];
      return fPile.length === 0 ? card.rank === 1 : fPile[fPile.length - 1].rank === card.rank - 1;
    };

    const canMoveToTableau = (card, targetCol) => {
      if (!card) return false;
      const destPile = tableau[targetCol];
      if (destPile.length === 0) return card.rank === 13;
      const topCard = destPile[destPile.length - 1];
      return topCard.faceUp && topCard.isRed !== card.isRed && topCard.rank === card.rank + 1;
    };

    const tryAutoFoundation = (zone, col, idx) => {
      if (zone === 'waste' && waste.length > 0) {
        const top = waste[waste.length - 1];
        if (canMoveToFoundation(top)) {
          pushUndoSnapshot();
          foundations[top.suit].push(waste.pop());
          vegasScore += 5;
          moves++;
          selected = null;
          hintTarget = null;
          lastActionKey = `f:${top.suit}`;
          playTone('open');
          return true;
        }
      } else if (zone === 'tableau') {
        const pile = tableau[col];
        if (idx === pile.length - 1) {
          const top = pile[pile.length - 1];
          if (canMoveToFoundation(top)) {
            pushUndoSnapshot();
            foundations[top.suit].push(pile.pop());
            revealTopTableau();
            vegasScore += 5;
            moves++;
            selected = null;
            hintTarget = null;
            lastActionKey = `f:${top.suit}`;
            playTone('open');
            return true;
          }
        }
      }
      return false;
    };

    const findBestHint = () => {
      if (waste.length > 0) {
        const wTop = waste[waste.length - 1];
        if (canMoveToFoundation(wTop)) {
          return {
            fromZone: 'waste',
            toZone: 'foundation',
            suit: wTop.suit,
            text: `힌트: 버린 카드 [${wTop.label}]를 완성집(${wTop.symbol})으로 올리십시오.`
          };
        }
      }

      for (let col = 0; col < 7; col++) {
        const pile = tableau[col];
        if (pile.length > 0) {
          const top = pile[pile.length - 1];
          if (canMoveToFoundation(top)) {
            return {
              fromZone: 'tableau',
              col,
              idx: pile.length - 1,
              toZone: 'foundation',
              suit: top.suit,
              text: `힌트: ${col + 1}열의 [${top.label}]를 완성집(${top.symbol})으로 올리십시오.`
            };
          }
        }
      }

      for (let col = 0; col < 7; col++) {
        const pile = tableau[col];
        const firstUpIdx = pile.findIndex(c => c.faceUp);
        if (firstUpIdx < 0) continue;
        const leadCard = pile[firstUpIdx];
        const revealsHidden = firstUpIdx > 0;

        for (let dest = 0; dest < 7; dest++) {
          if (dest === col) continue;
          if (!canMoveToTableau(leadCard, dest)) continue;
          if (tableau[dest].length === 0 && !revealsHidden) continue;
          return {
            fromZone: 'tableau',
            col,
            idx: firstUpIdx,
            toZone: 'tableau',
            destCol: dest,
            text: `힌트: ${col + 1}열의 [${leadCard.label}] 묶음을 ${dest + 1}열로 이동하십시오.`
          };
        }
      }

      if (waste.length > 0) {
        const wTop = waste[waste.length - 1];
        for (let dest = 0; dest < 7; dest++) {
          if (canMoveToTableau(wTop, dest)) {
            return {
              fromZone: 'waste',
              toZone: 'tableau',
              destCol: dest,
              text: `힌트: 버린 카드 [${wTop.label}]를 ${dest + 1}열로 내리십시오.`
            };
          }
        }
      }

      const mode = getMode();
      if (stock.length > 0) {
        return {
          fromZone: 'stock',
          toZone: 'waste',
          text: `힌트: 좌측 상단 DECK을 클릭해 새 카드를 뽑으십시오.`
        };
      }
      if (waste.length > 0 && reloadCount < mode.maxReloads) {
        return {
          fromZone: 'stock',
          toZone: 'waste',
          text: `힌트: DECK의 [RELOAD] 버튼을 눌러 버린 카드를 다시 뒤집으십시오.`
        };
      }

      return {
        fromZone: 'none',
        text: '힌트: 현재 진행 가능한 수가 보이지 않습니다. [실행 취소]로 직전 분기점으로 돌아가 보십시오.'
      };
    };

    const grantSolitaireWinReward = mode => {
      let totalPt = mode.rewardPt;
      let bonusText = '';
      if (mode.isVegas && vegasScore > 0) {
        totalPt += vegasScore;
        bonusText = ` (베가스 흑자 +${vegasScore}pt 포함)`;
      } else if (!mode.isVegas && elapsedSec <= 180) {
        const speedBonus = 30;
        totalPt += speedBonus;
        bonusText = ` (3분 이내 완주 보너스 +${speedBonus}pt)`;
      }

      const awardFn =
        typeof awardPoints === 'function'
          ? awardPoints
          : typeof window.awardGamePackPoints === 'function'
          ? window.awardGamePackPoints
          : typeof window.awardArchivePoints === 'function'
          ? window.awardArchivePoints
          : null;

      if (!awardFn) {
        return `기록: ${formatMMSS(elapsedSec)} (${moves}회 이동)`;
      }

      const res = awardFn(totalPt, `클론다이크 솔리테어 95 [${mode.label}] 완승 보상`);
      if (res && res.ok) {
        return `기록: ${formatMMSS(elapsedSec)} (${moves}회) · 통합 포인트 +${totalPt} pt 적립${bonusText}`;
      }
      return `기록: ${formatMMSS(elapsedSec)} (${moves}회) · 공용 단말기 연습 모드`;
    };

    const checkSolitaireWin = () => {
      const totalDone = Object.values(foundations).reduce((s, p) => s + p.length, 0);
      if (totalDone === 52) {
        if (!winHandled) {
          winHandled = true;
          stopTimer();
          const mode = getMode();
          const isBest = saveBestRecord(mode.id, elapsedSec, moves);
          const msg = grantSolitaireWinReward(mode);
          rewardSummaryText = isBest ? `[신기록 달성] ${msg}` : msg;
          playTone('fanfare');
        }
        return true;
      }
      return false;
    };

    const renderWasteContent = () => {
      if (waste.length === 0) {
        return '<span style="color:#cccccc;font-size:0.78rem;">WASTE</span>';
      }
      const mode = getMode();
      if (mode.drawCount === 1 || waste.length === 1) {
        const top = waste[waste.length - 1];
        return `<span style="color:${top.color};font-size:0.92rem;font-weight:900;">${safeEsc(top.label)}</span>`;
      }
      const visibleSlice = waste.slice(-Math.min(3, waste.length));
      return `
        <div style="display:flex;align-items:center;justify-content:center;gap:2px;width:100%;padding:0 2px;box-sizing:border-box;overflow:hidden;">
          ${visibleSlice
            .map((c, i) => {
              const isLast = i === visibleSlice.length - 1;
              return `<span style="padding:1px 3px;border:1px solid ${isLast ? '#111111' : '#999999'};background:${
                isLast ? '#fff6bf' : '#f2f2f2'
              };color:${c.color};font-size:${isLast ? '0.82rem' : '0.68rem'};font-weight:900;opacity:${
                isLast ? '1' : '0.78'
              };line-height:1.1;white-space:nowrap;">${safeEsc(c.label)}</span>`;
            })
            .join('')}
        </div>
      `;
    };

    const draw = () => {
      const mode = getMode();
      const isWon = checkSolitaireWin();
      const animKey = lastActionKey;
      lastActionKey = '';
      const activeCard = getSelectedCard();
      const canSingleFoundation =
        activeCard &&
        (selected.zone === 'waste' ||
          (selected.zone === 'tableau' && selected.idx === tableau[selected.col].length - 1));

      const bestRec = loadBestRecords()[mode.id];
      const bestText = bestRec ? `${formatMMSS(bestRec.sec)} (${bestRec.moves}회)` : '기록없음';
      const reloadsLeft = Number.isFinite(mode.maxReloads)
        ? Math.max(0, mode.maxReloads - reloadCount)
        : null;

      stage.innerHTML = `
        <div class="box-head">
          <span>클론다이크 솔리테어 95 — ${safeEsc(mode.label)} (보상 +${mode.rewardPt}pt)</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <span class="tag-mini" style="background:#d4f8d4;color:#004d00;">${
              dealVerifyInfo.verified ? `해법검증 OK (${dealVerifyInfo.attempts}회차)` : '무작위 배분'
            }</span>
            <span class="tag-mini">최단기록: ${safeEsc(bestText)}</span>
          </div>
        </div>

        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
          ${Object.values(MODE_CONFIGS)
            .map(
              m => `
              <button type="button" class="btn95 sm ${currentModeId === m.id ? 'yellow' : ''}" data-sol-mode="${m.id}">
                ${safeEsc(m.label)}
              </button>
            `
            )
            .join('')}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          <span style="font-size:0.73rem;font-weight:800;color:#222;">${safeEsc(mode.desc)}</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn95 sm" id="btn-sol-undo" ${undoStack.length === 0 || isWon ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>
              실행 취소 (${undoStack.length})
            </button>
            <button type="button" class="btn95 sm green" id="btn-sol-hint" ${isWon ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>
              힌트
            </button>
            <button type="button" class="btn95 sky sm" id="btn-sol-auto" ${isWon ? 'disabled style="opacity:0.55;cursor:not-allowed;"' : ''}>
              [AUTO] 자동 올리기
            </button>
            <button type="button" class="btn95 yellow sm" id="btn-sol-new">새 카드 배분</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:#c0c0c0;border-top:2px solid #808080;border-left:2px solid #808080;border-right:2px solid #ffffff;border-bottom:2px solid #ffffff;padding:4px 8px;margin-bottom:8px;font-family:'Consolas',monospace;font-size:0.76rem;font-weight:900;">
          <span>이동: ${moves}회</span>
          ${
            mode.isVegas
              ? `<span style="color:${vegasScore >= 0 ? '#006400' : '#b00000'};">베가스 잔고: ${
                  vegasScore >= 0 ? `+$${vegasScore}` : `-$${Math.abs(vegasScore)}`
                }</span>`
              : `<span>완성: ${Object.values(foundations).reduce((s, p) => s + p.length, 0)} / 52장</span>`
          }
          <span>시간: <span id="sol-timer-val">${formatMMSS(elapsedSec)}</span></span>
        </div>

        ${
          isWon
            ? `<div style="margin-bottom:8px;padding:6px 8px;background:#d4f8d4;border:2px solid #111;font-size:0.76rem;font-weight:900;color:#004d00;">${
                icons.trophy || '★'
              } [CLEAR] 52장 모든 카드를 완성집에 정렬했습니다! ${safeEsc(rewardSummaryText)}</div>`
            : hintTarget
            ? `<div style="margin-bottom:8px;padding:5px 8px;background:#fff8c6;border:2px solid #111;font-size:0.74rem;font-weight:900;color:#111;">${safeEsc(
                hintTarget.text
              )}</div>`
            : ''
        }

        <div style="background:#006432;border:2px solid #111;padding:8px;color:#fff;box-sizing:border-box;">
          <div class="gp-sol-top-grid">
            <button type="button" id="sol-stock" class="${animKey === 'stock' ? 'gp-anim-pop' : ''}" style="height:56px;min-width:0;border:2px solid ${
              hintTarget?.fromZone === 'stock' ? '#ffd83b' : '#111'
            };box-shadow:${
              hintTarget?.fromZone === 'stock' ? '0 0 0 2px #ffd83b' : 'none'
            };background:${
              stock.length
                ? '#000080'
                : reloadsLeft === 0
                ? 'rgba(0,0,0,0.35)'
                : 'rgba(255,255,255,0.15)'
            };color:${reloadsLeft === 0 && !stock.length ? '#ff7675' : '#ffd83b'};font-weight:900;font-size:0.72rem;cursor:pointer;line-height:1.2;">
              ${
                stock.length
                  ? `DECK<br/>(${stock.length})`
                  : reloadsLeft === 0
                  ? 'NO<br/>RELOAD'
                  : reloadsLeft !== null
                  ? `RELOAD<br/>(${reloadsLeft}회)`
                  : '[RELOAD]'
              }
            </button>

            <div id="sol-waste" class="${animKey === 'waste' ? 'gp-anim-pop' : ''}" style="height:56px;min-width:0;border:2px solid ${
              (selected && selected.zone === 'waste') || hintTarget?.fromZone === 'waste'
                ? '#ffd83b'
                : '#111'
            };background:${
              waste.length ? '#ffffff' : 'rgba(255,255,255,0.1)'
            };display:flex;align-items:center;justify-content:center;font-weight:900;cursor:pointer;box-shadow:${
              (selected && selected.zone === 'waste') || hintTarget?.fromZone === 'waste'
                ? '0 0 0 2px #ffd83b'
                : 'none'
            };transform:${
              selected && selected.zone === 'waste' ? 'translateY(-2px)' : 'none'
            };transition:transform 0.12s ease;">
              ${renderWasteContent()}
            </div>

            <div></div>

            ${SUITS.map(s => {
              const pile = foundations[s.key];
              const top = pile[pile.length - 1];
              const fAnim = animKey === `f:${s.key}` ? 'gp-anim-pop' : '';
              const isHinted =
                (canSingleFoundation &&
                  activeCard.suit === s.key &&
                  canMoveToFoundation(activeCard)) ||
                (hintTarget?.toZone === 'foundation' && hintTarget.suit === s.key);
              return `<button type="button" class="sol-found ${fAnim}" data-suit="${s.key}" style="height:56px;min-width:0;border:2px solid ${
                isHinted ? '#39ff14' : '#111'
              };box-shadow:${isHinted ? '0 0 0 2px #39ff14' : 'none'};background:${
                top ? '#ffffff' : 'rgba(255,255,255,0.15)'
              };color:${top ? top.color : '#ffd83b'};font-weight:900;font-size:0.86rem;cursor:pointer;">
                ${top ? safeEsc(top.label) : `${s.symbol} A`}
              </button>`;
            }).join('')}
          </div>

          <div class="gp-sol-tab-grid">
            ${tableau
              .map((pile, colIdx) => {
                const isColHinted =
                  (activeCard &&
                    !(selected && selected.zone === 'tableau' && selected.col === colIdx) &&
                    canMoveToTableau(activeCard, colIdx)) ||
                  (hintTarget?.toZone === 'tableau' && hintTarget.destCol === colIdx);
                return `
              <div class="sol-col" data-col="${colIdx}" style="min-height:216px;min-width:0;border:${
                  isColHinted ? '2px solid #39ff14' : '1.5px dashed rgba(255,255,255,0.35)'
                };background:${
                  isColHinted ? 'rgba(57,255,20,0.08)' : 'transparent'
                };padding:2px;display:flex;flex-direction:column;box-sizing:border-box;">
                ${
                  pile.length === 0
                    ? `<div style="height:46px;display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:900;color:${
                        isColHinted ? '#39ff14' : 'rgba(255,255,255,0.5)'
                      };">[K]</div>`
                    : ''
                }
                ${pile
                  .map((card, cIdx) => {
                    const isSel =
                      selected &&
                      selected.zone === 'tableau' &&
                      selected.col === colIdx &&
                      cIdx >= selected.idx;
                    const isHintFrom =
                      hintTarget?.fromZone === 'tableau' &&
                      hintTarget.col === colIdx &&
                      cIdx >= hintTarget.idx;
                    const isLanded = animKey === `t:${colIdx}:${cIdx}`;
                    const isTopCard = cIdx === pile.length - 1;
                    if (!card.faceUp) {
                      return `<div class="gp-sol-facedown"></div>`;
                    }
                    return `<button type="button" class="sol-card gp-sol-card ${
                      isLanded ? 'gp-anim-pop' : ''
                    }" data-col="${colIdx}" data-cidx="${cIdx}" style="height:${
                      isTopCard ? '44px' : '34px'
                    };min-width:0;border:2px solid ${
                      isSel || isHintFrom ? '#ffd83b' : '#111'
                    };border-radius:2px;background:${
                      isSel ? '#fff6bf' : isHintFrom ? '#fffbe0' : '#ffffff'
                    };color:${
                      card.color
                    };font-weight:900;font-size:0.8rem;display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;padding:2px 4px;cursor:pointer;box-shadow:0 1px 0 rgba(0,0,0,0.35);transform:${
                      isSel ? 'translateY(-2px)' : 'none'
                    };position:relative;z-index:${cIdx + 1};">
                    <span style="display:flex;justify-content:space-between;align-items:center;line-height:1;">
                      <span>${safeEsc(card.label)}</span>
                      <span style="font-size:0.66rem;opacity:0.75;">${safeEsc(card.symbol)}</span>
                    </span>
                    ${
                      isTopCard
                        ? `<span style="align-self:flex-end;font-size:0.78rem;line-height:1;opacity:0.85;">${safeEsc(
                            card.symbol
                          )}</span>`
                        : ''
                    }
                  </button>`;
                  })
                  .join('')}
              </div>
            `;
              })
              .join('')}
          </div>
        </div>
        <div style="margin-top:6px;font-size:0.73rem;font-weight:800;color:#444;line-height:1.4;">
          조작 안내: 무작위 셔플 후 내장 솔버가 클리어 가능 여부를 검증한 판만 출제됩니다. 카드를 선택하면 이동 가능한 위치가 초록색으로 강조되며, 잘못 움직였을 때는 [실행 취소]로 되돌릴 수 있습니다.
        </div>
      `;

      stage.querySelectorAll('[data-sol-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextMode = btn.dataset.solMode;
          if (!MODE_CONFIGS[nextMode]) return;
          currentModeId = nextMode;
          playTone('click');
          initGame();
          draw();
        });
      });

      document.getElementById('btn-sol-new')?.addEventListener('click', () => {
        playTone('click');
        initGame();
        draw();
      });

      document.getElementById('btn-sol-undo')?.addEventListener('click', () => {
        if (restoreUndoSnapshot()) {
          playTone('click');
          draw();
        }
      });

      document.getElementById('btn-sol-hint')?.addEventListener('click', () => {
        if (isWon) return;
        hintTarget = findBestHint();
        playTone('click');
        draw();
      });

      document.getElementById('btn-sol-auto')?.addEventListener('click', () => {
        if (isWon) return;
        let movedAny = false;
        let progress = true;
        while (progress) {
          progress = false;
          if (waste.length > 0 && canMoveToFoundation(waste[waste.length - 1])) {
            if (!movedAny) pushUndoSnapshot();
            const c = waste.pop();
            foundations[c.suit].push(c);
            vegasScore += 5;
            moves++;
            movedAny = true;
            progress = true;
            lastActionKey = `f:${c.suit}`;
          }
          for (let col = 0; col < 7; col++) {
            const pile = tableau[col];
            if (pile.length > 0 && canMoveToFoundation(pile[pile.length - 1])) {
              if (!movedAny) pushUndoSnapshot();
              const c = pile.pop();
              foundations[c.suit].push(c);
              revealTopTableau();
              vegasScore += 5;
              moves++;
              movedAny = true;
              progress = true;
              lastActionKey = `f:${c.suit}`;
            }
          }
        }
        if (movedAny) {
          startTimerIfNeeded();
          selected = null;
          hintTarget = null;
          playTone('open');
          draw();
        } else {
          playTone('click');
          if (typeof setStatus === 'function') {
            setStatus('지금 바로 완성집에 올릴 수 있는 카드가 없습니다.');
          }
        }
      });

      document.getElementById('sol-stock')?.addEventListener('click', () => {
        if (isWon) return;
        selected = null;
        hintTarget = null;
        if (stock.length > 0) {
          pushUndoSnapshot();
          startTimerIfNeeded();
          const drawNum = Math.min(mode.drawCount, stock.length);
          for (let i = 0; i < drawNum; i++) {
            const drawn = stock.pop();
            drawn.faceUp = true;
            waste.push(drawn);
          }
          lastActionKey = 'waste';
          moves++;
          playTone('click');
          draw();
        } else if (waste.length > 0) {
          if (reloadCount >= mode.maxReloads) {
            playTone('boom');
            if (typeof setStatus === 'function') {
              setStatus('베가스 모드 덱 리로드 횟수(1회)를 모두 사용했습니다.', true);
            }
            return;
          }
          pushUndoSnapshot();
          startTimerIfNeeded();
          stock = waste.reverse().map(c => ({ ...c, faceUp: false }));
          waste = [];
          reloadCount += 1;
          lastActionKey = 'stock';
          moves++;
          playTone('click');
          draw();
        }
      });

      document.getElementById('sol-waste')?.addEventListener('click', () => {
        if (!waste.length || isWon) return;
        startTimerIfNeeded();
        hintTarget = null;
        if (selected && selected.zone === 'waste') {
          if (!tryAutoFoundation('waste')) selected = null;
          draw();
          return;
        }
        selected = { zone: 'waste' };
        playTone('click');
        draw();
      });

      stage.querySelectorAll('.sol-found').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!selected || isWon) return;
          const targetSuit = btn.dataset.suit;
          let movingCard = null;
          if (selected.zone === 'waste' && waste.length > 0) {
            movingCard = waste[waste.length - 1];
          } else if (selected.zone === 'tableau') {
            const pile = tableau[selected.col];
            if (selected.idx === pile.length - 1) movingCard = pile[pile.length - 1];
          }

          if (movingCard && movingCard.suit === targetSuit && canMoveToFoundation(movingCard)) {
            pushUndoSnapshot();
            startTimerIfNeeded();
            if (selected.zone === 'waste') {
              waste.pop();
            } else {
              tableau[selected.col].pop();
              revealTopTableau();
            }
            foundations[targetSuit].push(movingCard);
            vegasScore += 5;
            moves++;
            selected = null;
            hintTarget = null;
            lastActionKey = `f:${targetSuit}`;
            playTone('open');
            draw();
          }
        });
      });

      stage.querySelectorAll('.sol-card').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          if (isWon) return;
          const col = Number(btn.dataset.col);
          const cIdx = Number(btn.dataset.cidx);
          startTimerIfNeeded();
          hintTarget = null;

          if (selected) {
            if (selected.zone === 'tableau' && selected.col === col && selected.idx === cIdx) {
              if (!tryAutoFoundation('tableau', col, cIdx)) selected = null;
              draw();
              return;
            }

            let movingCard = null;
            if (selected.zone === 'waste') movingCard = waste[waste.length - 1];
            else if (selected.zone === 'tableau') movingCard = tableau[selected.col][selected.idx];

            if (movingCard && canMoveToTableau(movingCard, col)) {
              pushUndoSnapshot();
              if (selected.zone === 'waste') {
                tableau[col].push(waste.pop());
                lastActionKey = `t:${col}:${tableau[col].length - 1}`;
              } else {
                const startLandIdx = tableau[col].length;
                const movedSlice = tableau[selected.col].splice(selected.idx);
                tableau[col].push(...movedSlice);
                revealTopTableau();
                lastActionKey = `t:${col}:${startLandIdx}`;
              }
              moves++;
              selected = null;
              playTone('click');
              draw();
              return;
            }
          }

          selected = { zone: 'tableau', col, idx: cIdx };
          playTone('click');
          draw();
        });
      });

      stage.querySelectorAll('.sol-col').forEach(colEl => {
        colEl.addEventListener('click', () => {
          if (isWon) return;
          const col = Number(colEl.dataset.col);
          if (!selected || tableau[col].length > 0) return;

          let movingCard = null;
          if (selected.zone === 'waste') movingCard = waste[waste.length - 1];
          else if (selected.zone === 'tableau') movingCard = tableau[selected.col][selected.idx];

          if (movingCard && canMoveToTableau(movingCard, col)) {
            pushUndoSnapshot();
            startTimerIfNeeded();
            if (selected.zone === 'waste') {
              tableau[col].push(waste.pop());
            } else {
              const movedSlice = tableau[selected.col].splice(selected.idx);
              tableau[col].push(...movedSlice);
              revealTopTableau();
            }
            moves++;
            selected = null;
            hintTarget = null;
            lastActionKey = `t:${col}:0`;
            playTone('click');
            draw();
          }
        });
      });
    };

    initGame();
    draw();
  }
};
