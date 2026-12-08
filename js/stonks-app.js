// ============================================================
// MY-ARCHIVE 95 OS — STONKS95.EXE Mock Stock Trading App
// Multi-User Seed Money, Buy/Sell Execution, Portfolio & ROI Leaderboard
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.stonksApp = 'v2026.12.08-stonks95-session-sync';

  const STORAGE_KEY = 'myarchive95_stonks_state_v1';
  const DEFAULT_SEED_MONEY = 10000000; // 1,000만 원
  const FEE_RATE = 0.0015; // 0.15% 거래 수수료

  const DEFAULT_STOCKS = [
    {
      ticker: 'LIB95',
      name: '문헌정보테크',
      sector: '도서관·지식인프라',
      price: 42500,
      prevPrice: 41200,
      history: [39800, 40500, 41200, 41900, 42500]
    },
    {
      ticker: 'FROG',
      name: '개구리펌웨어',
      sector: '임베디드·MCU',
      price: 28400,
      prevPrice: 29100,
      history: [27500, 28900, 29600, 29100, 28400]
    },
    {
      ticker: 'W95OS',
      name: '레트로윈도우즈',
      sector: 'UI/UX·아카이브',
      price: 64000,
      prevPrice: 61500,
      history: [58000, 59400, 60200, 61500, 64000]
    },
    {
      ticker: 'KONGU',
      name: '공주캠퍼스넷',
      sector: '에듀테크·캠퍼스',
      price: 15800,
      prevPrice: 15800,
      history: [15200, 15500, 15900, 15800, 15800]
    },
    {
      ticker: 'PTM79',
      name: '상변화쿨링랩',
      sector: '하드웨어·열관리',
      price: 83200,
      prevPrice: 80400,
      history: [76500, 78200, 79000, 80400, 83200]
    }
  ];

  function createDefaultUser(name, seed = DEFAULT_SEED_MONEY) {
    return {
      name,
      seedMoney: seed,
      cash: seed,
      holdings: {}, // { [ticker]: { shares, avgPrice } }
      orders: [], // { id, ts, type, ticker, stockName, shares, price, fee, total }
      createdAt: new Date().toISOString()
    };
  }

  function createInitialState() {
    const users = {
      문태양: createDefaultUser('문태양', DEFAULT_SEED_MONEY),
      공용: createDefaultUser('공용', DEFAULT_SEED_MONEY)
    };
    // 초기 예시 포지션(문태양)
    users.문태양.holdings.LIB95 = { shares: 20, avgPrice: 40500 };
    users.문태양.cash -= 20 * 40500;
    users.문태양.orders.push({
      id: 'ORD-INIT-1',
      ts: new Date().toISOString(),
      type: 'BUY',
      ticker: 'LIB95',
      stockName: '문헌정보테크',
      shares: 20,
      price: 40500,
      fee: 0,
      total: 810000
    });

    return {
      currentUser: '문태양',
      tickCount: 0,
      activeTab: 'market', // market | portfolio | orders | rank
      selectedTicker: 'LIB95',
      stocks: DEFAULT_STOCKS.map(s => ({ ...s, history: [...s.history] })),
      users
    };
  }

  let state = loadState();
  let autoTickTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.users || !Array.isArray(parsed.stocks)) {
        return createInitialState();
      }
      if (!parsed.currentUser || !parsed.users[parsed.currentUser]) {
        parsed.currentUser = Object.keys(parsed.users)[0] || '문태양';
      }
      return parsed;
    } catch {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function safeEsc(str) {
    if (typeof window.esc === 'function') return window.esc(str);
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function beep(type = 'click') {
    if (typeof window.playRetroTone === 'function') {
      window.playRetroTone(type);
    }
  }

  function formatKrw(num) {
    const n = Math.round(Number(num) || 0);
    return `${n.toLocaleString('ko-KR')}원`;
  }

  function formatPct(pct) {
    const val = Number(pct) || 0;
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(2)}%`;
  }

  function getStock(ticker) {
    return state.stocks.find(s => s.ticker === ticker) || state.stocks[0];
  }

  function getCurrentUser() {
    if (!state.users[state.currentUser]) {
      state.users[state.currentUser] = createDefaultUser(state.currentUser);
    }
    return state.users[state.currentUser];
  }

  function calcUserMetrics(user) {
    let holdingsValue = 0;
    let costBasis = 0;

    Object.entries(user.holdings || {}).forEach(([ticker, pos]) => {
      if (!pos || pos.shares <= 0) return;
      const st = getStock(ticker);
      const curPrice = st ? st.price : pos.avgPrice;
      holdingsValue += pos.shares * curPrice;
      costBasis += pos.shares * pos.avgPrice;
    });

    const totalAsset = Math.round(user.cash + holdingsValue);
    const seed = Math.max(1, Number(user.seedMoney) || DEFAULT_SEED_MONEY);
    const profitAmount = totalAsset - seed;
    const profitRate = (profitAmount / seed) * 100;
    const unrealizedPnl = Math.round(holdingsValue - costBasis);

    return {
      cash: Math.round(user.cash),
      holdingsValue: Math.round(holdingsValue),
      totalAsset,
      profitAmount,
      profitRate,
      unrealizedPnl
    };
  }

  function getRankings() {
    return Object.values(state.users)
      .map(u => {
        const m = calcUserMetrics(u);
        return {
          name: u.name,
          seedMoney: u.seedMoney,
          totalAsset: m.totalAsset,
          cash: m.cash,
          holdingsValue: m.holdingsValue,
          profitAmount: m.profitAmount,
          profitRate: m.profitRate,
          tradeCount: (u.orders || []).length
        };
      })
      .sort((a, b) => b.profitRate - a.profitRate || b.totalAsset - a.totalAsset);
  }

  function simulateMarketTick(stepCount = 1) {
    const count = Math.max(1, Math.min(20, Number(stepCount) || 1));
    for (let i = 0; i < count; i++) {
      state.tickCount += 1;
      state.stocks.forEach(st => {
        st.prevPrice = st.price;
        const deltaPct = (Math.random() - 0.485) * 0.095;
        const nextPrice = Math.max(1000, Math.round((st.price * (1 + deltaPct)) / 100) * 100);
        st.price = nextPrice;
        st.history = [...(st.history || []).slice(-19), nextPrice];
      });
    }
    saveState();
    renderStonksApp();
    emitStonksEvent('tick', { tickCount: state.tickCount });
  }

  function executeOrder(type, ticker, rawShares) {
    const user = getCurrentUser();
    const stock = getStock(ticker);
    const shares = Math.floor(Number(rawShares) || 0);

    if (!stock) return { ok: false, message: '종목을 찾을 수 없습니다.' };
    if (shares <= 0) return { ok: false, message: '수량은 1주 이상이어야 합니다.' };

    const price = stock.price;
    const gross = shares * price;
    const fee = Math.round(gross * FEE_RATE);

    if (type === 'BUY') {
      const totalCost = gross + fee;
      if (user.cash < totalCost) {
        return {
          ok: false,
          message: `예수금 부족 (필요: ${formatKrw(totalCost)}, 보유: ${formatKrw(user.cash)})`
        };
      }
      user.cash -= totalCost;
      const curPos = user.holdings[stock.ticker] || { shares: 0, avgPrice: 0 };
      const nextShares = curPos.shares + shares;
      const nextAvg =
        nextShares > 0
          ? Math.round((curPos.shares * curPos.avgPrice + gross) / nextShares)
          : price;
      user.holdings[stock.ticker] = { shares: nextShares, avgPrice: nextAvg };
    } else if (type === 'SELL') {
      const curPos = user.holdings[stock.ticker];
      if (!curPos || curPos.shares < shares) {
        return {
          ok: false,
          message: `보유 수량 부족 (보유: ${curPos?.shares || 0}주, 요청: ${shares}주)`
        };
      }
      const netProceeds = Math.max(0, gross - fee);
      user.cash += netProceeds;
      const remain = curPos.shares - shares;
      if (remain > 0) {
        user.holdings[stock.ticker] = { shares: remain, avgPrice: curPos.avgPrice };
      } else {
        delete user.holdings[stock.ticker];
      }
    } else {
      return { ok: false, message: '잘못된 주문 유형입니다.' };
    }

    const order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      ts: new Date().toISOString(),
      type,
      ticker: stock.ticker,
      stockName: stock.name,
      shares,
      price,
      fee,
      total: gross
    };
    user.orders = [order, ...(user.orders || [])].slice(0, 100);

    saveState();
    beep('open');
    renderStonksApp();
    emitStonksEvent('order', { user: user.name, order });
    return {
      ok: true,
      message: `${type === 'BUY' ? '매수' : '매도'} 체결: ${stock.name} ${shares}주 @ ${formatKrw(price)}`,
      order
    };
  }

  function switchOrCreateUser(rawName, seedMoney = DEFAULT_SEED_MONEY) {
    const clean = String(rawName || '')
      .trim()
      .replace(/[^A-Za-z0-9_가-힣-]/g, '')
      .slice(0, 16);
    if (!clean) return { ok: false, message: '유효한 이용자 ID를 입력하세요.' };

    const seed = Math.max(100000, Number(seedMoney) || DEFAULT_SEED_MONEY);
    const isNew = !state.users[clean];
    if (isNew) {
      state.users[clean] = createDefaultUser(clean, seed);
    }
    state.currentUser = clean;
    saveState();
    beep('click');
    renderStonksApp();
    emitStonksEvent('user-change', { user: clean, isNew });
    return {
      ok: true,
      message: isNew
        ? `신규 이용자 [${clean}] 생성 및 시드머니 ${formatKrw(seed)} 지급`
        : `이용자 [${clean}] 전환 완료`
    };
  }

  function resetCurrentUserSeed(seedMoney = DEFAULT_SEED_MONEY) {
    const user = getCurrentUser();
    const seed = Math.max(100000, Number(seedMoney) || DEFAULT_SEED_MONEY);
    state.users[user.name] = createDefaultUser(user.name, seed);
    saveState();
    beep('click');
    renderStonksApp();
    return { ok: true, message: `[${user.name}] 시드머니 ${formatKrw(seed)} 초기화 완료` };
  }

  function emitStonksEvent(action, payload) {
    try {
      window.dispatchEvent(
        new CustomEvent('stonks:update', {
          detail: { action, currentUser: state.currentUser, payload }
        })
      );
    } catch {}
  }

  function ensureStonksStyles() {
    if (document.getElementById('stonks95-app-style')) return;
    const style = document.createElement('style');
    style.id = 'stonks95-app-style';
    style.textContent = `
      .st95-root {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px;
        background: #c0c0c0;
        color: #111111;
        font-family: 'Pretendard Variable', Pretendard, 'Consolas', sans-serif;
        font-size: 0.8rem;
        box-sizing: border-box;
      }
      .st95-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        background: #000080;
        color: #ffffff;
        padding: 6px 8px;
        border: 2px solid #111111;
      }
      .st95-user-badge {
        font-family: 'Consolas', monospace;
        font-weight: 900;
        font-size: 0.78rem;
        color: #ffd83b;
      }
      .st95-summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
        gap: 6px;
      }
      .st95-stat-box {
        background: #fffdf2;
        border-top: 2px solid #808080;
        border-left: 2px solid #808080;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
        padding: 6px 8px;
      }
      .st95-stat-label {
        font-size: 0.68rem;
        font-weight: 800;
        color: #444444;
      }
      .st95-stat-val {
        font-family: 'Consolas', monospace;
        font-size: 0.88rem;
        font-weight: 900;
        margin-top: 2px;
      }
      .st95-pos { color: #c00000; }
      .st95-neg { color: #0000b8; }
      .st95-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .st95-btn {
        min-height: 32px;
        padding: 4px 10px;
        background: #c0c0c0;
        color: #111111;
        border-top: 2px solid #ffffff;
        border-left: 2px solid #ffffff;
        border-right: 2px solid #111111;
        border-bottom: 2px solid #111111;
        font-size: 0.76rem;
        font-weight: 900;
        cursor: pointer;
        touch-action: manipulation;
      }
      .st95-btn:active,
      .st95-btn.active {
        background: #ffd83b;
        border-top: 2px solid #111111;
        border-left: 2px solid #111111;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
      }
      .st95-btn.buy { background: #ffcccc; }
      .st95-btn.sell { background: #cce5ff; }
      .st95-panel {
        background: #ffffff;
        border-top: 2px solid #808080;
        border-left: 2px solid #808080;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
        padding: 8px;
      }
      .st95-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.75rem;
      }
      .st95-table th,
      .st95-table td {
        border: 1px solid #808080;
        padding: 5px 6px;
        text-align: left;
      }
      .st95-table th {
        background: #dfdfdf;
        font-weight: 900;
      }
      .st95-table tr.selected-row {
        background: #fff7c2;
      }
      .st95-trade-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed #808080;
      }
      .st95-input {
        min-height: 30px;
        padding: 3px 6px;
        border-top: 2px solid #808080;
        border-left: 2px solid #808080;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
        font-family: 'Consolas', monospace;
        font-size: 0.78rem;
        background: #ffffff;
        color: #111111;
      }
      .st95-status-msg {
        font-family: 'Consolas', monospace;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 5px 8px;
        background: #111111;
        color: #48dbfb;
      }
    `;
    document.head.appendChild(style);
  }

  function renderStonksApp(targetContainer) {
    ensureStonksStyles();
    const container =
      targetContainer ||
      document.getElementById('stonks95-app-mount') ||
      document.querySelector('[data-app="stonks95"]');
    if (!container) return;

    const user = getCurrentUser();
    const metrics = calcUserMetrics(user);
    const selected = getStock(state.selectedTicker);
    const pnlCls = metrics.profitRate >= 0 ? 'st95-pos' : 'st95-neg';

    container.innerHTML = `
      <div class="st95-root">
        <div class="st95-topbar">
          <div class="st95-user-badge">
            STONKS95.EXE · USER: ${safeEsc(user.name)} · TICK #${state.tickCount}
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <select id="st95-user-select" class="st95-input">
              ${Object.keys(state.users)
                .map(
                  uName =>
                    `<option value="${safeEsc(uName)}" ${
                      uName === state.currentUser ? 'selected' : ''
                    }>${safeEsc(uName)}</option>`
                )
                .join('')}
            </select>
            <input id="st95-new-user" class="st95-input" style="width:92px;" placeholder="새 ID" />
            <button type="button" class="st95-btn" id="st95-add-user">접속/등록</button>
            <button type="button" class="st95-btn" id="st95-tick-1">시세 +1틱</button>
            <button type="button" class="st95-btn" id="st95-tick-auto">자동변동: ${
              autoTickTimer ? 'ON' : 'OFF'
            }</button>
          </div>
        </div>

        <div class="st95-summary-grid">
          <div class="st95-stat-box">
            <div class="st95-stat-label">총 평가자산</div>
            <div class="st95-stat-val">${formatKrw(metrics.totalAsset)}</div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">주문가능 예수금</div>
            <div class="st95-stat-val">${formatKrw(metrics.cash)}</div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">주식 평가액</div>
            <div class="st95-stat-val">${formatKrw(metrics.holdingsValue)}</div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">누적 손익 / 수익률</div>
            <div class="st95-stat-val ${pnlCls}">
              ${formatKrw(metrics.profitAmount)} (${formatPct(metrics.profitRate)})
            </div>
          </div>
        </div>

        <div class="st95-tabs">
          <button type="button" class="st95-btn ${
            state.activeTab === 'market' ? 'active' : ''
          }" data-st-tab="market">호가/매수매도</button>
          <button type="button" class="st95-btn ${
            state.activeTab === 'portfolio' ? 'active' : ''
          }" data-st-tab="portfolio">포트폴리오</button>
          <button type="button" class="st95-btn ${
            state.activeTab === 'orders' ? 'active' : ''
          }" data-st-tab="orders">체결내역 (${(user.orders || []).length})</button>
          <button type="button" class="st95-btn ${
            state.activeTab === 'rank' ? 'active' : ''
          }" data-st-tab="rank">수익률 랭킹</button>
          <button type="button" class="st95-btn" id="st95-reset-seed" style="margin-left:auto;">시드 초기화</button>
        </div>

        <div class="st95-panel" id="st95-tab-body">
          ${renderTabBody(user, selected)}
        </div>

        <div class="st95-status-msg" id="st95-status">
          READY · 수수료 0.15% · 기본 시드머니 ${formatKrw(DEFAULT_SEED_MONEY)}
        </div>
      </div>
    `;

    bindStonksEvents(container, selected);
  }

  function renderTabBody(user, selected) {
    if (state.activeTab === 'portfolio') {
      const entries = Object.entries(user.holdings || {}).filter(([, p]) => p && p.shares > 0);
      if (!entries.length) {
        return `<div style="padding:12px;color:#555;">보유 중인 종목이 없습니다. [호가/매수매도] 탭에서 매수해 보세요.</div>`;
      }
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>종목</th>
              <th>보유수량</th>
              <th>평단가</th>
              <th>현재가</th>
              <th>평가손익</th>
              <th>수익률</th>
            </tr>
          </thead>
          <tbody>
            ${entries
              .map(([ticker, pos]) => {
                const st = getStock(ticker);
                const cur = st ? st.price : pos.avgPrice;
                const pnl = (cur - pos.avgPrice) * pos.shares;
                const rate = pos.avgPrice > 0 ? ((cur - pos.avgPrice) / pos.avgPrice) * 100 : 0;
                const cls = rate >= 0 ? 'st95-pos' : 'st95-neg';
                return `
                  <tr>
                    <td><strong>${safeEsc(ticker)}</strong> ${safeEsc(st?.name || '')}</td>
                    <td>${pos.shares}주</td>
                    <td>${formatKrw(pos.avgPrice)}</td>
                    <td>${formatKrw(cur)}</td>
                    <td class="${cls}">${formatKrw(pnl)}</td>
                    <td class="${cls}">${formatPct(rate)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      `;
    }

    if (state.activeTab === 'orders') {
      const orders = user.orders || [];
      if (!orders.length) {
        return `<div style="padding:12px;color:#555;">체결된 주문 내역이 없습니다.</div>`;
      }
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>구분</th>
              <th>종목</th>
              <th>수량</th>
              <th>체결가</th>
              <th>수수료</th>
              <th>시각</th>
            </tr>
          </thead>
          <tbody>
            ${orders
              .slice(0, 25)
              .map(o => {
                const timeStr = new Date(o.ts).toTimeString().slice(0, 8);
                return `
                  <tr>
                    <td class="${o.type === 'BUY' ? 'st95-pos' : 'st95-neg'}"><strong>${
                  o.type === 'BUY' ? '매수' : '매도'
                }</strong></td>
                    <td>${safeEsc(o.ticker)}</td>
                    <td>${o.shares}주</td>
                    <td>${formatKrw(o.price)}</td>
                    <td>${formatKrw(o.fee)}</td>
                    <td>${safeEsc(timeStr)}</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      `;
    }

    if (state.activeTab === 'rank') {
      const ranks = getRankings();
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>순위</th>
              <th>이용자</th>
              <th>총자산</th>
              <th>손익금액</th>
              <th>수익률</th>
              <th>거래횟수</th>
            </tr>
          </thead>
          <tbody>
            ${ranks
              .map((r, idx) => {
                const cls = r.profitRate >= 0 ? 'st95-pos' : 'st95-neg';
                const isCur = r.name === state.currentUser;
                return `
                  <tr class="${isCur ? 'selected-row' : ''}">
                    <td><strong>#${idx + 1}</strong></td>
                    <td>${safeEsc(r.name)} ${isCur ? '(나)' : ''}</td>
                    <td>${formatKrw(r.totalAsset)}</td>
                    <td class="${cls}">${formatKrw(r.profitAmount)}</td>
                    <td class="${cls}"><strong>${formatPct(r.profitRate)}</strong></td>
                    <td>${r.tradeCount}회</td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      `;
    }

    const ownedQty = user.holdings[selected.ticker]?.shares || 0;
    return `
      <table class="st95-table">
        <thead>
          <tr>
            <th>티커</th>
            <th>종목명</th>
            <th>섹터</th>
            <th>현재가</th>
            <th>등락</th>
            <th>보유</th>
          </tr>
        </thead>
        <tbody>
          ${state.stocks
            .map(st => {
              const diffPct =
                st.prevPrice > 0 ? ((st.price - st.prevPrice) / st.prevPrice) * 100 : 0;
              const cls = diffPct >= 0 ? 'st95-pos' : 'st95-neg';
              const activeCls = st.ticker === selected.ticker ? 'selected-row' : '';
              const hQty = user.holdings[st.ticker]?.shares || 0;
              return `
                <tr class="${activeCls}" data-st-row="${safeEsc(st.ticker)}" style="cursor:pointer;">
                  <td><strong>${safeEsc(st.ticker)}</strong></td>
                  <td>${safeEsc(st.name)}</td>
                  <td>${safeEsc(st.sector)}</td>
                  <td><strong>${formatKrw(st.price)}</strong></td>
                  <td class="${cls}">${formatPct(diffPct)}</td>
                  <td>${hQty}주</td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>

      <div class="st95-trade-bar">
        <div>
          선택 종목: <strong>${safeEsc(selected.ticker)} (${safeEsc(selected.name)})</strong>
          · 현재가 <strong>${formatKrw(selected.price)}</strong> · 보유 <strong>${ownedQty}주</strong>
        </div>
        <label style="display:inline-flex;align-items:center;gap:4px;">
          수량:
          <input type="number" id="st95-qty" class="st95-input" style="width:76px;" min="1" value="10" />
        </label>
        <button type="button" class="st95-btn buy" id="st95-buy-btn">매수</button>
        <button type="button" class="st95-btn sell" id="st95-sell-btn">매도</button>
      </div>
    `;
  }

  function bindStonksEvents(container, selected) {
    const statusEl = container.querySelector('#st95-status');
    const setStatus = (msg, isErr = false) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.style.color = isErr ? '#ff7675' : '#48dbfb';
    };

    container.querySelector('#st95-user-select')?.addEventListener('change', e => {
      switchOrCreateUser(e.target.value);
    });

    container.querySelector('#st95-add-user')?.addEventListener('click', () => {
      const input = container.querySelector('#st95-new-user');
      const res = switchOrCreateUser(input?.value);
      setStatus(res.message, !res.ok);
    });

    container.querySelector('#st95-tick-1')?.addEventListener('click', () => {
      beep('click');
      simulateMarketTick(1);
    });

    container.querySelector('#st95-tick-auto')?.addEventListener('click', () => {
      beep('click');
      if (autoTickTimer) {
        clearInterval(autoTickTimer);
        autoTickTimer = null;
      } else {
        autoTickTimer = setInterval(() => simulateMarketTick(1), 3500);
      }
      renderStonksApp(container);
    });

    container.querySelectorAll('[data-st-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        beep('click');
        state.activeTab = btn.dataset.stTab;
        saveState();
        renderStonksApp(container);
      });
    });

    container.querySelector('#st95-reset-seed')?.addEventListener('click', () => {
      const res = resetCurrentUserSeed(DEFAULT_SEED_MONEY);
      setStatus(res.message, !res.ok);
    });

    container.querySelectorAll('[data-st-row]').forEach(row => {
      row.addEventListener('click', () => {
        beep('click');
        state.selectedTicker = row.dataset.stRow;
        saveState();
        renderStonksApp(container);
      });
    });

    container.querySelector('#st95-buy-btn')?.addEventListener('click', () => {
      const qty = container.querySelector('#st95-qty')?.value;
      const res = executeOrder('BUY', selected.ticker, qty);
      setStatus(res.message, !res.ok);
    });

    container.querySelector('#st95-sell-btn')?.addEventListener('click', () => {
      const qty = container.querySelector('#st95-qty')?.value;
      const res = executeOrder('SELL', selected.ticker, qty);
      setStatus(res.message, !res.ok);
    });
  }

  function syncWithSessionUser() {
    const sessUser =
      window.currentOsUser?.username ||
      window.currentSessionUser?.username ||
      window.activeUser?.username ||
      window.currentUser ||
      '';
    if (typeof sessUser === 'string' && sessUser.trim() && state.users[sessUser.trim()]) {
      state.currentUser = sessUser.trim();
      saveState();
    }
  }

  function openStonksWindow() {
    syncWithSessionUser();
    if (typeof window.openWindow === 'function') {
      window.openWindow('win-stonks');
    } else {
      document.getElementById('win-stonks')?.classList.add('open', 'focused');
    }
    setTimeout(() => renderStonksApp(), 20);
  }

  window.addEventListener('DOMContentLoaded', () => {
    syncWithSessionUser();
    renderStonksApp();
  });

  window.addEventListener('auth:login', () => {
    syncWithSessionUser();
    renderStonksApp();
  });

  window.Stonks95App = {
    open: openStonksWindow,
    render: renderStonksApp,
    tick: simulateMarketTick,
    buy: (ticker, shares) => executeOrder('BUY', ticker, shares),
    sell: (ticker, shares) => executeOrder('SELL', ticker, shares),
    switchUser: switchOrCreateUser,
    resetSeed: resetCurrentUserSeed,
    getRankings,
    getState: () => JSON.parse(JSON.stringify(state))
  };
})();
