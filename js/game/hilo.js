// ============================================================
// GAMEPACK MODULE — 작품 별점 하이로우 (Star Rating Hi-Lo)
// Unified Points Economy & 1995 PC-Comm / Win95 Terminal Edition
// ============================================================

window.GamePackModules = window.GamePackModules || {};

window.GamePackModules.hilo = {
  render({ stage, icons, playTone, getArchivePool, esc, awardPoints, rewards, setStatus }) {
    const pool = getArchivePool();
    const unitPt = Number(rewards?.HILO_STREAK_UNIT) || 15;

    if (!pool || pool.length < 2) {
      stage.innerHTML = `<div style="padding:20px;text-align:center;font-weight:800;">별점 하이로우 대결을 진행하려면 최소 2건 이상의 감상 기록이 필요합니다. 먼저 자료실에 감상 기록을 등록해 주십시오.</div>`;
      return;
    }

    let streak = 0;
    let bestStreak = 0;
    let sessionEarnedPt = 0;
    let feedback = `오른쪽 작품의 평점이 왼쪽 기준 작품보다 높거나 같을지 선택하십시오. (정답 시 연승당 +${unitPt} pt 적립)`;

    const grantStreakReward = currentStreak => {
      const earned = currentStreak * unitPt;
      const awardFn =
        typeof awardPoints === 'function'
          ? awardPoints
          : typeof window.awardGamePackPoints === 'function'
          ? window.awardGamePackPoints
          : typeof window.awardArchivePoints === 'function'
          ? window.awardArchivePoints
          : null;

      if (!awardFn) return { ok: false, earned, isGuest: false };
      const res = awardFn(earned, `별점 하이로우 ${currentStreak}연승 보상`);
      if (res && res.ok) {
        sessionEarnedPt += earned;
        return { ok: true, earned, isGuest: false };
      }
      return { ok: false, earned, isGuest: true };
    };

    const pickPair = () => {
      const aIdx = Math.floor(Math.random() * pool.length);
      let bIdx = Math.floor(Math.random() * pool.length);
      while (bIdx === aIdx) bIdx = Math.floor(Math.random() * pool.length);
      return [pool[aIdx], pool[bIdx]];
    };

    let [leftItem, rightItem] = pickPair();
    let revealed = false;

    const draw = () => {
      stage.innerHTML = `
        <div class="box-head">
          <span>작품 별점 하이로우 대결</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <span class="tag-mini">연속 정답: ${streak}연승</span>
            <span class="tag-mini" style="background:var(--brutal-yellow);">최고: ${bestStreak}연승</span>
            <span class="tag-mini" style="background:#b8f7c4;">획득: +${sessionEarnedPt.toLocaleString('ko-KR')} pt</span>
          </div>
        </div>
        <p style="font-size:0.82rem;font-weight:800;margin-bottom:10px;">${esc(feedback)}</p>
        <div class="gp-hilo-grid">
          <div class="sunken-box gp-anim-pop" style="text-align:center;background:#fff6bf;min-width:0;">
            <div style="font-size:0.75rem;font-weight:800;">[기준 작품 · ${esc(leftItem.category || '기록')}]</div>
            <div style="font-size:0.95rem;font-weight:900;margin:4px 0;word-break:break-word;">${esc(leftItem.title)}</div>
            <div style="font-size:0.75rem;color:#555;margin-bottom:6px;word-break:break-word;">${esc(leftItem.creator)}</div>
            <div style="font-size:1.15rem;font-weight:900;color:#d63031;display:flex;align-items:center;justify-content:center;gap:4px;">
              ${icons.star}<span>${leftItem.rating}점</span>
            </div>
          </div>
          <div class="sunken-box ${revealed ? 'gp-anim-pop' : ''}" style="text-align:center;background:#e8f8ff;min-width:0;">
            <div style="font-size:0.75rem;font-weight:800;">[도전 작품 · ${esc(rightItem.category || '기록')}]</div>
            <div style="font-size:0.95rem;font-weight:900;margin:4px 0;word-break:break-word;">${esc(rightItem.title)}</div>
            <div style="font-size:0.75rem;color:#555;margin-bottom:6px;word-break:break-word;">${esc(rightItem.creator)}</div>
            <div style="font-size:1.15rem;font-weight:900;color:#000080;display:flex;align-items:center;justify-content:center;gap:4px;">
              ${icons.star}<span>${revealed ? `${rightItem.rating}점` : '?점'}</span>
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          ${!revealed ? `
            <button type="button" class="btn95 green sm" id="btn-hilo-up">▲ 높거나 같다 (&gt;= ${leftItem.rating}점)</button>
            <button type="button" class="btn95 pink sm" id="btn-hilo-down">▼ 더 낮다 (&lt; ${leftItem.rating}점)</button>
          ` : `
            <button type="button" class="btn95 yellow sm" id="btn-hilo-next">다음 라운드 진행 &gt;&gt;</button>
          `}
        </div>
      `;

      const handleGuess = isHigherOrEqual => {
        revealed = true;
        const rScore = Number(rightItem.rating);
        const lScore = Number(leftItem.rating);
        const isCorrect = isHigherOrEqual ? rScore >= lScore : rScore < lScore;

        if (isCorrect) {
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
          const rewardInfo = grantStreakReward(streak);
          const ptSuffix = rewardInfo.ok
            ? ` (통합 포인트 +${rewardInfo.earned} pt 적립 완료)`
            : rewardInfo.isGuest
            ? ' (공용 단말기 연습 모드 — 포인트 미적립)'
            : '';
          feedback = `[정답 · ${streak}연승] 「${rightItem.title}」의 평점은 ${rightItem.rating}점입니다.${ptSuffix}`;
          playTone('fanfare');
        } else {
          streak = 0;
          const reasonText = isHigherOrEqual
            ? `평점은 ${rightItem.rating}점으로 기준보다 낮았습니다.`
            : `평점은 ${rightItem.rating}점으로 기준보다 높거나 같았습니다.`;
          feedback = `[판정 실패 · 연승 초기화] 「${rightItem.title}」의 ${reasonText}`;
          if (typeof setStatus === 'function') {
            setStatus('별점 하이로우 판정 실패 — 연승 기록이 0으로 초기화되었습니다.', true);
          }
          playTone('boom');
        }
        draw();
      };

      document.getElementById('btn-hilo-up')?.addEventListener('click', () => handleGuess(true));
      document.getElementById('btn-hilo-down')?.addEventListener('click', () => handleGuess(false));

      document.getElementById('btn-hilo-next')?.addEventListener('click', () => {
        [leftItem, rightItem] = pickPair();
        revealed = false;
        feedback = `오른쪽 작품의 평점이 왼쪽 기준 작품보다 높거나 같을지 선택하십시오. (현재 ${streak}연승 · 다음 정답 시 +${(streak + 1) * unitPt} pt)`;
        playTone('click');
        draw();
      });
    };

    draw();
  }
};
