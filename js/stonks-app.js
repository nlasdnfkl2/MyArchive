// ============================================================
// MY-ARCHIVE 95 OS — STONKS95.EXE Real-Time KR/US Stock Terminal
// 10,000 pt Initial Seed · 1 pt = 1,000 KRW or $1 USD · Live Quotes & PnL
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.stonksApp = 'v2026.12.09-realtime-1000krw-1usd-pt';

  const STORAGE_KEY = 'myarchive95_stonks_state_v4';
  const DEFAULT_SEED_POINTS = 10000; // 신규 가입 기본 지급 10,000 pt
  const KRW_PER_PT = 1000; // 한국 주식 환산 기준: 1,000원 = 1 pt
  const USD_PER_PT = 1; // 미국 주식 환산 기준: $1 = 1 pt
  const FEE_RATE = 0.0015; // 0.15% 위탁 매매 수수료
  const DEFAULT_USD_KRW = 1430;

  function roundPt2(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 0;
    return Math.round(n * 100) / 100;
  }

  function convertRawToPt(rawPrice, currency, fxMode = 'DIRECT', usdKrwRate = DEFAULT_USD_KRW) {
    const raw = Number(rawPrice) || 0;
    const cur = String(currency || 'KRW').toUpperCase();
    if (cur === 'USD') {
      if (fxMode === 'FX_KRW') {
        return Math.max(0.01, roundPt2((raw * (usdKrwRate || DEFAULT_USD_KRW)) / KRW_PER_PT));
      }
      return Math.max(0.01, roundPt2(raw / USD_PER_PT));
    }
    if (cur === 'PT') {
      return Math.max(0.01, roundPt2(raw));
    }
    return Math.max(0.01, roundPt2(raw / KRW_PER_PT));
  }

  const DEFAULT_STOCKS = [
    // 한국 실제 상장 종목 (KRX · 1,000원 = 1 pt)
    {
      ticker: '005930.KS',
      name: '삼성전자',
      sector: 'KRX · 반도체',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 56800,
      prevRawPrice: 55900,
      price: 56.8,
      prevPrice: 55.9,
      history: [55.2, 55.6, 56.1, 55.9, 56.8]
    },
    {
      ticker: '000660.KS',
      name: 'SK하이닉스',
      sector: 'KRX · AI메모리',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 184500,
      prevRawPrice: 180200,
      price: 184.5,
      prevPrice: 180.2,
      history: [176.0, 178.5, 181.0, 180.2, 184.5]
    },
    {
      ticker: '035420.KS',
      name: 'NAVER',
      sector: 'KRX · 인터넷/AI',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 204500,
      prevRawPrice: 201000,
      price: 204.5,
      prevPrice: 201.0,
      history: [197.5, 199.0, 202.0, 201.0, 204.5]
    },
    {
      ticker: '005380.KS',
      name: '현대차',
      sector: 'KRX · 모빌리티',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 218000,
      prevRawPrice: 220500,
      price: 218.0,
      prevPrice: 220.5,
      history: [223.0, 221.5, 220.0, 220.5, 218.0]
    },
    // 미국 실제 상장 종목 (NASDAQ · $1 = 1 pt)
    {
      ticker: 'NVDA',
      name: 'NVIDIA (엔비디아)',
      sector: 'NASDAQ · AI칩',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 138.5,
      prevRawPrice: 134.2,
      price: 138.5,
      prevPrice: 134.2,
      history: [131.0, 133.5, 135.8, 134.2, 138.5]
    },
    {
      ticker: 'AAPL',
      name: 'Apple (애플)',
      sector: 'NASDAQ · 빅테크',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 242.8,
      prevRawPrice: 240.1,
      price: 242.8,
      prevPrice: 240.1,
      history: [237.4, 239.0, 241.2, 240.1, 242.8]
    },
    {
      ticker: 'TSLA',
      name: 'Tesla (테슬라)',
      sector: 'NASDAQ · EV/로봇',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 389.2,
      prevRawPrice: 395.0,
      price: 389.2,
      prevPrice: 395.0,
      history: [375.0, 384.0, 398.5, 395.0, 389.2]
    },
    {
      ticker: 'MSFT',
      name: 'Microsoft (마이크로소프트)',
      sector: 'NASDAQ · 클라우드/AI',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 446.5,
      prevRawPrice: 443.0,
      price: 446.5,
      prevPrice: 443.0,
      history: [439.2, 441.0, 444.1, 443.0, 446.5]
    },
    {
      ticker: 'QQQ',
      name: 'Invesco QQQ ETF',
      sector: 'NASDAQ · 지수ETF',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 521.4,
      prevRawPrice: 517.6,
      price: 521.4,
      prevPrice: 517.6,
      history: [512.0, 515.3, 518.9, 517.6, 521.4]
    },
    // MY-ARCHIVE 95 가상 테마주
    {
      ticker: 'LIB95',
      name: '문헌정보테크',
      sector: '가상 · 도서관인프라',
      market: 'VIRTUAL',
      currency: 'PT',
      rawPrice: 42.5,
      prevRawPrice: 41.2,
      price: 42.5,
      prevPrice: 41.2,
      history: [39.8, 40.5, 41.2, 41.9, 42.5]
    },
    {
      ticker: 'FROG',
      name: '개구리펌웨어',
      sector: '가상 · 임베디드MCU',
      market: 'VIRTUAL',
      currency: 'PT',
      rawPrice: 28.4,
      prevRawPrice: 29.1,
      price: 28.4,
      prevPrice: 29.1,
      history: [27.5, 28.9, 29.6, 29.1, 28.4]
    },
    {
      ticker: 'PTM79',
      name: '상변화쿨링랩',
      sector: '가상 · 하드웨어열관리',
      market: 'VIRTUAL',
      currency: 'PT',
      rawPrice: 83.2,
      prevRawPrice: 80.4,
      price: 83.2,
      prevPrice: 80.4,
      history: [76.5, 78.2, 79.0, 80.4, 83.2]
    }
  ];

  function createDefaultUser(name, seed = DEFAULT_SEED_POINTS) {
    const cleanSeed = Math.max(0, roundPt2(Number(seed) ?? DEFAULT_SEED_POINTS));
    return {
      name,
      seedMoney: cleanSeed,
      cash: cleanSeed,
      realizedPnl: 0,
      holdings: {},
      orders: [],
      pointLogs: [],
      createdAt: new Date().toISOString()
    };
  }

  function createInitialState() {
    const users = {
      문태양: createDefaultUser('문태양', DEFAULT_SEED_POINTS),
      공용: createDefaultUser('공용', DEFAULT_SEED_POINTS)
    };

    return {
      currentUser: '문태양',
      tickCount: 0,
      activeTab: 'market',
      marketFilter: 'ALL', // ALL | REAL | VIRTUAL
      fxMode: 'DIRECT', // DIRECT (1,000원 = $1 = 1pt) | FX_KRW (실시간환율 원화환산 후 1,000원 = 1pt)
      selectedTicker: '005930.KS',
      usdKrwRate: DEFAULT_USD_KRW,
      lastLiveSyncAt: '',
      stocks: DEFAULT_STOCKS.map(s => ({ ...s, history: [...s.history] })),
      users
    };
  }

  let state = loadState();
  let autoTickTimer = null;
  let liveAutoSyncTimer = null;
  let isLiveSyncing = false;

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
      parsed.usdKrwRate = Number(parsed.usdKrwRate) || DEFAULT_USD_KRW;
      parsed.marketFilter = parsed.marketFilter || 'ALL';
      parsed.fxMode = parsed.fxMode === 'FX_KRW' ? 'FX_KRW' : 'DIRECT';
      Object.values(parsed.users).forEach(u => {
        if (!Array.isArray(u.pointLogs)) u.pointLogs = [];
        if (!Array.isArray(u.orders)) u.orders = [];
        if (!u.holdings || typeof u.holdings !== 'object') u.holdings = {};
        if (typeof u.realizedPnl !== 'number') u.realizedPnl = 0;
      });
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

  function formatPt(num, forceDecimals = false) {
    const val = roundPt2(Number(num) || 0);
    const hasDecimal = Math.abs(val - Math.round(val)) >= 0.005;
    if (forceDecimals || hasDecimal) {
      return `${val.toLocaleString('ko-KR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })} pt`;
    }
    return `${Math.round(val).toLocaleString('ko-KR')} pt`;
  }

  function formatSignedPt(num) {
    const val = roundPt2(Number(num) || 0);
    const sign = val > 0 ? '+' : '';
    return `${sign}${formatPt(val)}`;
  }

  function formatPct(pct) {
    const val = Number(pct) || 0;
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(2)}%`;
  }

  function getStock(ticker) {
    return state.stocks.find(s => s.ticker === ticker) || state.stocks[0];
  }

  function getActiveSessionUserObj() {
    if (typeof window.getCurrentUser === 'function') {
      return window.getCurrentUser();
    }
    return window.currentOsUser || { username: state.currentUser || '문태양', role: 'owner', points: DEFAULT_SEED_POINTS };
  }

  function isGuestPublicSession(userObj) {
    const target = userObj || getActiveSessionUserObj();
    if (!target) return true;
    const role = String(target.role || '').trim().toLowerCase();
    return role === 'public' || String(target.username || '').trim() === '공용';
  }

  function getGasUrl() {
    if (typeof GAS_WEB_APP_URL !== 'undefined' && GAS_WEB_APP_URL) return String(GAS_WEB_APP_URL).trim();
    if (window.GAS_WEB_APP_URL) return String(window.GAS_WEB_APP_URL).trim();
    if (window.CONFIG?.GAS_WEB_APP_URL) return String(window.CONFIG.GAS_WEB_APP_URL).trim();
    return '';
  }

  function getCurrentUser() {
    if (!state.users[state.currentUser]) {
      const sess = getActiveSessionUserObj();
      const initPts = typeof sess?.points === 'number' ? sess.points : DEFAULT_SEED_POINTS;
      state.users[state.currentUser] = createDefaultUser(state.currentUser, initPts);
    }
    return state.users[state.currentUser];
  }

  function reapplyConversionMode() {
    state.stocks.forEach(st => {
      if (st.market !== 'REAL') return;
      const rawNow = Number(st.rawPrice) || 0;
      const rawPrev = Number(st.prevRawPrice) || rawNow;
      st.price = convertRawToPt(rawNow, st.currency, state.fxMode, state.usdKrwRate);
      st.prevPrice = convertRawToPt(rawPrev, st.currency, state.fxMode, state.usdKrwRate);
      if (Array.isArray(st.rawHistory) && st.rawHistory.length >= 2) {
        st.history = st.rawHistory.map(v =>
          convertRawToPt(v, st.currency, state.fxMode, state.usdKrwRate)
        );
      }
    });
  }

  // ------------------------------------------------------------
  // 전역 통합 포인트 동기화 및 지급/차감 엔진
  // ------------------------------------------------------------
  function syncSessionCashBalance(username, nextCash, delta = 0, reason = '') {
    const cleanCash = Math.max(0, roundPt2(Number(nextCash) || 0));
    const sess = getActiveSessionUserObj();

    if (sess && sess.username === username) {
      const updated = { ...sess, points: cleanCash };
      if (typeof window.setCurrentUser === 'function') {
        window.setCurrentUser(updated);
      } else {
        window.currentOsUser = updated;
        if (typeof window.updateShellPointsBadge === 'function') {
          window.updateShellPointsBadge(cleanCash);
        }
      }
    }

    if (Array.isArray(window.registeredOsUsers)) {
      window.registeredOsUsers = window.registeredOsUsers.map(u =>
        u.username === username ? { ...u, points: cleanCash } : u
      );
    }

    const apiUrl = getGasUrl();
    if (apiUrl && username && username !== '공용') {
      fetch(apiUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'award_points',
          username,
          delta: roundPt2(Number(delta) || 0),
          points: cleanCash,
          reason: reason || 'STONKS95 거래 정산'
        })
      }).catch(() => {});
    }

    try {
      window.dispatchEvent(
        new CustomEvent('points:updated', {
          detail: { username, points: cleanCash, delta, reason }
        })
      );
    } catch {}
  }

  function awardArchivePoints(amount, reason = '활동 보상', targetUsername = '') {
    const delta = roundPt2(Number(amount) || 0);
    if (delta === 0) return { ok: false, message: '변동 포인트가 0입니다.' };

    const sess = getActiveSessionUserObj();
    const username = String(targetUsername || sess?.username || state.currentUser || '').trim();
    if (!username || username === '공용' || (sess && sess.username === username && isGuestPublicSession(sess))) {
      return {
        ok: false,
        message: '공용 단말기(비로그인) 상태에서는 포인트가 적립·차감되지 않습니다.'
      };
    }

    if (!state.users[username]) {
      const basePts = sess && sess.username === username && typeof sess.points === 'number'
        ? sess.points
        : DEFAULT_SEED_POINTS;
      state.users[username] = createDefaultUser(username, basePts);
    }

    const trader = state.users[username];
    const nextCash = roundPt2(trader.cash + delta);
    if (nextCash < 0) {
      return {
        ok: false,
        message: `가용 포인트가 부족합니다. (보유: ${formatPt(trader.cash)}, 필요: ${formatPt(Math.abs(delta))})`
      };
    }

    trader.cash = nextCash;
    if (delta > 0) {
      trader.seedMoney = roundPt2(Math.max(0, (Number(trader.seedMoney) || 0) + delta));
    }
    trader.pointLogs = [
      {
        id: `PTS-${Date.now().toString(36).toUpperCase()}`,
        ts: new Date().toISOString(),
        delta,
        balance: nextCash,
        reason: String(reason || '전산 포인트 정산')
      },
      ...(trader.pointLogs || [])
    ].slice(0, 100);

    saveState();
    syncSessionCashBalance(username, nextCash, delta, reason);
    renderStonksApp();

    const statusLeft = document.getElementById('status-left');
    if (statusLeft && sess?.username === username) {
      statusLeft.textContent = `[POINT] ${formatSignedPt(delta)} (${reason}) — 현재 가용 잔액: ${formatPt(nextCash)}`;
    }

    return {
      ok: true,
      points: nextCash,
      delta,
      message: `${formatSignedPt(delta)} 반영 완료 (잔액: ${formatPt(nextCash)})`
    };
  }

  function spendArchivePoints(amount, reason = '포인트 사용', targetUsername = '') {
    const cost = Math.abs(roundPt2(Number(amount) || 0));
    if (cost <= 0) return { ok: true, points: getUserPoints(targetUsername) };
    return awardArchivePoints(-cost, reason, targetUsername);
  }

  function getUserPoints(targetUsername = '') {
    const sess = getActiveSessionUserObj();
    const username = String(targetUsername || sess?.username || state.currentUser || '').trim();
    if (!username) return 0;
    if (state.users[username]) return roundPt2(Number(state.users[username].cash) || 0);
    if (sess && sess.username === username && typeof sess.points === 'number') {
      return roundPt2(sess.points);
    }
    return DEFAULT_SEED_POINTS;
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

    const cash = roundPt2(user.cash);
    const roundedHoldings = roundPt2(holdingsValue);
    const totalAsset = roundPt2(cash + roundedHoldings);
    const seed = Math.max(1, Number(user.seedMoney) || DEFAULT_SEED_POINTS);
    const profitAmount = roundPt2(totalAsset - seed);
    const profitRate = (profitAmount / seed) * 100;
    const unrealizedPnl = roundPt2(holdingsValue - costBasis);
    const realizedPnl = roundPt2(Number(user.realizedPnl) || 0);

    return {
      cash,
      holdingsValue: roundedHoldings,
      totalAsset,
      profitAmount,
      profitRate,
      unrealizedPnl,
      realizedPnl
    };
  }

  function getRankings() {
    const regUsers = Array.isArray(window.registeredOsUsers) ? window.registeredOsUsers : [];
    regUsers.forEach(ru => {
      const uname = String(ru?.username || '').trim();
      const role = String(ru?.role || '').trim().toLowerCase();
      if (!uname || uname === '공용' || role === 'public') return;
      if (!state.users[uname]) {
        const pts = typeof ru.points === 'number' ? ru.points : DEFAULT_SEED_POINTS;
        state.users[uname] = createDefaultUser(uname, pts);
      } else if (uname !== state.currentUser && typeof ru.points === 'number') {
        state.users[uname].cash = Math.max(0, roundPt2(ru.points));
      }
    });

    return Object.values(state.users)
      .filter(u => u && u.name && u.name !== '공용')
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
          realizedPnl: m.realizedPnl,
          tradeCount: (u.orders || []).length
        };
      })
      .sort((a, b) => b.totalAsset - a.totalAsset || b.profitRate - a.profitRate);
  }

  // ------------------------------------------------------------
  // 한국/미국 주식 실시간 시세 수신 (Yahoo Finance 1분봉 차트 API + 다중 프록시)
  // ------------------------------------------------------------
  function normalizeInputSymbol(raw) {
    const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9.\-=^]/g, '');
    if (!clean) return '';
    if (/^\d{6}$/.test(clean)) return `${clean}.KS`;
    return clean;
  }

  async function fetchYahooChartJson(symbol) {
    const targetUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      symbol
    )}?interval=1m&range=1d&includePrePost=true&_ts=${Date.now()}`;
    const endpoints = [
      `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`
    ];

    for (const url of endpoints) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 6000);
        const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
        clearTimeout(timer);
        if (!res.ok) continue;
        const json = await res.json();
        const result = json?.chart?.result?.[0];
        if (result && result.meta && typeof result.meta.regularMarketPrice === 'number') {
          return result;
        }
      } catch {}
    }
    return null;
  }

  async function syncRealMarketQuotes(options = {}) {
    if (isLiveSyncing) return { ok: false, message: '이미 실시간 시세 회선을 수신하는 중입니다.' };
    isLiveSyncing = true;
    if (!options.silent) renderStonksApp();

    try {
      const fxResult = await fetchYahooChartJson('USDKRW=X');
      if (fxResult?.meta?.regularMarketPrice > 500) {
        state.usdKrwRate = Math.round(fxResult.meta.regularMarketPrice * 10) / 10;
      }

      const realStocks = state.stocks.filter(s => s.market === 'REAL');
      let updatedCount = 0;

      await Promise.all(
        realStocks.map(async st => {
          const result = await fetchYahooChartJson(st.ticker);
          if (!result) return;
          const meta = result.meta;
          const currency = String(meta.currency || st.currency || 'USD').toUpperCase();
          const rawNow = Number(meta.regularMarketPrice);
          const rawPrev = Number(meta.chartPreviousClose || meta.previousClose || rawNow);
          const closes = (result.indicators?.quote?.[0]?.close || []).filter(
            v => typeof v === 'number' && Number.isFinite(v)
          );

          st.currency = currency;
          st.rawPrice = rawNow;
          st.prevRawPrice = rawPrev;
          st.prevPrice = convertRawToPt(rawPrev, currency, state.fxMode, state.usdKrwRate);
          st.price = convertRawToPt(rawNow, currency, state.fxMode, state.usdKrwRate);

          if (meta.shortName || meta.longName) {
            st.name = st.name.includes('(') ? st.name : (meta.shortName || st.name);
          }

          if (closes.length >= 2) {
            const sampled = closes.slice(-14);
            st.rawHistory = sampled;
            st.history = sampled.map(c =>
              convertRawToPt(c, currency, state.fxMode, state.usdKrwRate)
            );
          } else {
            st.rawHistory = [...(st.rawHistory || [rawPrev]).slice(-13), rawNow];
            st.history = [...(st.history || [st.prevPrice]).slice(-13), st.price];
          }
          st.isLiveSynced = true;
          updatedCount += 1;
        })
      );

      if (updatedCount > 0) {
        state.lastLiveSyncAt = new Date().toLocaleTimeString('ko-KR');
        saveState();
        isLiveSyncing = false;
        renderStonksApp();
        return {
          ok: true,
          message: `실시간 시세 ${updatedCount}종목 반영 완료 (1,000원 = 1pt / $1 = 1pt · ${state.lastLiveSyncAt})`
        };
      }

      isLiveSyncing = false;
      renderStonksApp();
      return {
        ok: false,
        message: '실시간 시세 서버 응답 지연 — 기존 기준가 유지 (회선 확인 후 재시도하십시오)'
      };
    } catch {
      isLiveSyncing = false;
      renderStonksApp();
      return { ok: false, message: '실시간 시세 동기화 중 네트워크 회선 오류가 발생했습니다.' };
    }
  }

  async function addCustomRealTicker(rawSymbol) {
    const symbol = normalizeInputSymbol(rawSymbol);
    if (!symbol) return { ok: false, message: '종목 코드(예: 005930, NVDA, AMD)를 입력하십시오.' };

    const existing = state.stocks.find(s => s.ticker === symbol);
    if (existing) {
      state.selectedTicker = existing.ticker;
      state.marketFilter = 'ALL';
      saveState();
      renderStonksApp();
      return { ok: true, message: `[${symbol}] 이미 등록된 종목입니다. 선택 전환 완료.` };
    }

    isLiveSyncing = true;
    renderStonksApp();

    let result = await fetchYahooChartJson(symbol);
    let finalSymbol = symbol;
    if (!result && symbol.endsWith('.KS')) {
      const kqSymbol = symbol.replace(/\.KS$/, '.KQ');
      result = await fetchYahooChartJson(kqSymbol);
      if (result) finalSymbol = kqSymbol;
    }

    isLiveSyncing = false;

    if (!result) {
      renderStonksApp();
      return {
        ok: false,
        message: `[${symbol}] 종목을 조회할 수 없습니다. (한국 6자리 코드 또는 미국 티커 확인)`
      };
    }

    const meta = result.meta;
    const currency = String(
      meta.currency || (finalSymbol.endsWith('.KS') || finalSymbol.endsWith('.KQ') ? 'KRW' : 'USD')
    ).toUpperCase();
    const rawNow = Number(meta.regularMarketPrice);
    const rawPrev = Number(meta.chartPreviousClose || meta.previousClose || rawNow);
    const closes = (result.indicators?.quote?.[0]?.close || []).filter(
      v => typeof v === 'number' && Number.isFinite(v)
    );
    const sampled = closes.length >= 2 ? closes.slice(-14) : [rawPrev, rawNow];

    const newStock = {
      ticker: finalSymbol,
      name: String(meta.shortName || meta.symbol || finalSymbol).slice(0, 24),
      sector: `${meta.exchangeName || (currency === 'KRW' ? 'KRX' : 'US')} · 실시간`,
      market: 'REAL',
      currency,
      rawPrice: rawNow,
      prevRawPrice: rawPrev,
      price: convertRawToPt(rawNow, currency, state.fxMode, state.usdKrwRate),
      prevPrice: convertRawToPt(rawPrev, currency, state.fxMode, state.usdKrwRate),
      rawHistory: sampled,
      history: sampled.map(c => convertRawToPt(c, currency, state.fxMode, state.usdKrwRate)),
      isLiveSynced: true
    };

    state.stocks.unshift(newStock);
    state.selectedTicker = newStock.ticker;
    state.marketFilter = 'ALL';
    state.lastLiveSyncAt = new Date().toLocaleTimeString('ko-KR');
    saveState();
    beep('open');
    renderStonksApp();

    return {
      ok: true,
      message: `실시간 종목 [${newStock.ticker} · ${newStock.name}] 편입 완료 (${formatPt(newStock.price, true)})`
    };
  }

  // ------------------------------------------------------------
  // 가상 테마주 시세 틱 변동 (실제 종목은 보호)
  // ------------------------------------------------------------
  function simulateMarketTick(stepCount = 1) {
    const count = Math.max(1, Math.min(20, Number(stepCount) || 1));
    for (let i = 0; i < count; i++) {
      state.tickCount += 1;
      state.stocks.forEach(st => {
        if (st.market === 'REAL') return;
        st.prevPrice = st.price;
        st.prevRawPrice = st.rawPrice;
        const deltaPct = (Math.random() - 0.485) * 0.095;
        const nextPrice = Math.max(1, roundPt2(st.price * (1 + deltaPct)));
        st.price = nextPrice;
        st.rawPrice = nextPrice;
        st.history = [...(st.history || []).slice(-19), nextPrice];
      });
    }
    saveState();
    renderStonksApp();
    emitStonksEvent('tick', { tickCount: state.tickCount });
  }

  // ------------------------------------------------------------
  // 매수 / 매도 주문 체결 (실제 시장 무영향 · 사이트 내 포인트 수익 정산)
  // ------------------------------------------------------------
  function executeOrder(type, ticker, rawShares) {
    const sess = getActiveSessionUserObj();
    if (isGuestPublicSession(sess)) {
      return {
        ok: false,
        message: '공용 단말기(비로그인) 상태에서는 주문을 체결할 수 없습니다. 개인 계정으로 접속하십시오.'
      };
    }

    const user = getCurrentUser();
    const stock = getStock(ticker);
    const parsedShares = Number(rawShares);
    const shares = Number.isFinite(parsedShares) ? Math.round(parsedShares * 100) / 100 : 0;

    if (!stock) return { ok: false, message: '선택된 종목을 찾을 수 없습니다.' };
    if (shares < 0.01) return { ok: false, message: '주문 수량은 최소 0.01주 이상이어야 합니다.' };

    const price = stock.price;
    const gross = roundPt2(shares * price);
    const fee = roundPt2(gross * FEE_RATE);
    let realizedDelta = 0;

    if (type === 'BUY') {
      const totalCost = Math.max(0.01, roundPt2(gross + fee));
      if (user.cash + 1e-6 < totalCost) {
        return {
          ok: false,
          message: `가용 포인트 부족 (필요: ${formatPt(totalCost)}, 보유: ${formatPt(user.cash)})`
        };
      }
      user.cash = Math.max(0, roundPt2(user.cash - totalCost));
      const curPos = user.holdings[stock.ticker] || { shares: 0, avgPrice: 0 };
      const nextShares = Math.round((curPos.shares + shares) * 100) / 100;
      const nextAvg =
        nextShares > 0
          ? roundPt2((curPos.shares * curPos.avgPrice + gross) / nextShares)
          : price;
      user.holdings[stock.ticker] = { shares: nextShares, avgPrice: nextAvg };
    } else if (type === 'SELL') {
      const curPos = user.holdings[stock.ticker];
      if (!curPos || curPos.shares + 1e-6 < shares) {
        return {
          ok: false,
          message: `보유 수량 부족 (보유: ${curPos?.shares || 0}주, 요청: ${shares}주)`
        };
      }
      const actualShares = Math.min(curPos.shares, shares);
      const actualGross = roundPt2(actualShares * price);
      const actualFee = roundPt2(actualGross * FEE_RATE);
      const netProceeds = Math.max(0, roundPt2(actualGross - actualFee));
      realizedDelta = roundPt2((price - curPos.avgPrice) * actualShares - actualFee);

      user.cash = roundPt2(user.cash + netProceeds);
      user.realizedPnl = roundPt2((Number(user.realizedPnl) || 0) + realizedDelta);

      const remain = Math.round((curPos.shares - actualShares) * 100) / 100;
      if (remain >= 0.01) {
        user.holdings[stock.ticker] = { shares: remain, avgPrice: curPos.avgPrice };
      } else {
        delete user.holdings[stock.ticker];
      }
    } else {
      return { ok: false, message: '잘못된 주문 구분입니다.' };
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
      total: gross,
      realizedDelta
    };
    user.orders = [order, ...(user.orders || [])].slice(0, 200);

    saveState();
    syncSessionCashBalance(
      user.name,
      user.cash,
      type === 'BUY' ? -roundPt2(gross + fee) : Math.max(0, roundPt2(gross - fee)),
      `STONKS95 ${type === 'BUY' ? '매수' : '매도'}: ${stock.name} ${shares}주`
    );
    beep('open');
    renderStonksApp();
    emitStonksEvent('order', { user: user.name, order });

    const pnlSuffix =
      type === 'SELL' ? ` · 실현손익: ${formatSignedPt(realizedDelta)}` : '';

    return {
      ok: true,
      message: `[가상체결] ${type === 'BUY' ? '매수' : '매도'}: ${stock.name} ${shares}주 @ ${formatPt(price, true)}${pnlSuffix} (잔액: ${formatPt(user.cash)})`,
      order
    };
  }

  function resetCurrentUserSeed(seedPoints = DEFAULT_SEED_POINTS) {
    const sess = getActiveSessionUserObj();
    if (isGuestPublicSession(sess)) {
      return { ok: false, message: '공용 단말기 계정에는 원장 초기화를 적용할 수 없습니다.' };
    }
    const user = getCurrentUser();
    const seed = Math.max(100, roundPt2(Number(seedPoints) || DEFAULT_SEED_POINTS));
    state.users[user.name] = createDefaultUser(user.name, seed);
    saveState();
    syncSessionCashBalance(user.name, seed, 0, 'STONKS95 원장 초기화');
    beep('click');
    renderStonksApp();
    return { ok: true, message: `[${user.name}] 전산 원장 초기화 완료 (${formatPt(seed)})` };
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

  // ------------------------------------------------------------
  // 엑셀 통합 문서(.xlsx) 저장 (SheetJS 동적 로드 + XML 폴백)
  // ------------------------------------------------------------
  let __xlsxLoaderPromise = null;
  function loadSheetJsLibrary() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (__xlsxLoaderPromise) return __xlsxLoaderPromise;

    const urls = [
      'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
    ];

    __xlsxLoaderPromise = new Promise(resolve => {
      let idx = 0;
      const tryNext = () => {
        if (window.XLSX) return resolve(window.XLSX);
        if (idx >= urls.length) return resolve(null);
        const s = document.createElement('script');
        s.src = urls[idx++];
        s.async = true;
        s.onload = () => resolve(window.XLSX || null);
        s.onerror = tryNext;
        document.head.appendChild(s);
      };
      tryNext();
    });
    return __xlsxLoaderPromise;
  }

  function buildWorkbookSheetsData() {
    const user = getCurrentUser();
    const metrics = calcUserMetrics(user);
    const nowStr = new Date().toLocaleString('ko-KR');

    const summarySheet = [
      {
        이용자: user.name,
        저장일시: nowStr,
        환산기준:
          state.fxMode === 'FX_KRW'
            ? `실시간환율 원화환산 후 1,000원 = 1 pt (1$=${state.usdKrwRate}원)`
            : '한국 1,000원 = 1 pt · 미국 $1 = 1 pt',
        초기시드_PT: user.seedMoney,
        가용포인트_PT: metrics.cash,
        주식평가포인트_PT: metrics.holdingsValue,
        총평가포인트_PT: metrics.totalAsset,
        미실현평가손익_PT: metrics.unrealizedPnl,
        누적실현손익_PT: metrics.realizedPnl,
        총누적손익_PT: metrics.profitAmount,
        누적수익률_PCT: Number(metrics.profitRate.toFixed(2))
      }
    ];

    const portfolioRows = Object.entries(user.holdings || {})
      .filter(([, p]) => p && p.shares > 0)
      .map(([ticker, pos]) => {
        const st = getStock(ticker);
        const cur = st ? st.price : pos.avgPrice;
        const evalAmt = roundPt2(cur * pos.shares);
        const pnl = roundPt2((cur - pos.avgPrice) * pos.shares);
        const roi = pos.avgPrice > 0 ? ((cur - pos.avgPrice) / pos.avgPrice) * 100 : 0;
        return {
          티커: ticker,
          종목명: st?.name || ticker,
          구분: st?.market === 'REAL' ? '실시간상장주' : '가상테마주',
          보유수량: pos.shares,
          평균매입단가_PT: pos.avgPrice,
          현재가_PT: cur,
          평가포인트_PT: evalAmt,
          미실현평가손익_PT: pnl,
          수익률_PCT: Number(roi.toFixed(2))
        };
      });
    if (!portfolioRows.length) {
      portfolioRows.push({ 안내: '현재 보유 중인 종목이 없습니다.' });
    }

    const orderRows = (user.orders || []).map(o => ({
      주문번호: o.id,
      체결일시: new Date(o.ts).toLocaleString('ko-KR'),
      매매구분: o.type === 'BUY' ? '매수' : '매도',
      티커: o.ticker,
      종목명: o.stockName,
      수량: o.shares,
      체결단가_PT: o.price,
      위탁수수료_PT: o.fee,
      정산금액_PT: o.total,
      실현손익_PT: o.type === 'SELL' ? o.realizedDelta || 0 : 0
    }));
    if (!orderRows.length) {
      orderRows.push({ 안내: '체결된 주문 내역이 없습니다.' });
    }

    const marketRows = state.stocks.map(st => {
      const diffPct = st.prevPrice > 0 ? ((st.price - st.prevPrice) / st.prevPrice) * 100 : 0;
      return {
        티커: st.ticker,
        종목명: st.name,
        섹터_시장: st.sector,
        데이터구분: st.market === 'REAL' ? '실시간시세' : '가상시세',
        통화: st.currency || 'KRW',
        원시장현재가: st.rawPrice,
        환산현재가_PT: st.price,
        전일대비등락률_PCT: Number(diffPct.toFixed(2))
      };
    });

    const rankRows = getRankings().map((r, idx) => ({
      순위: idx + 1,
      이용자: r.name,
      가용포인트_PT: r.cash,
      주식평가포인트_PT: r.holdingsValue,
      총보유포인트_PT: r.totalAsset,
      누적실현손익_PT: r.realizedPnl,
      총누적손익_PT: r.profitAmount,
      수익률_PCT: Number(r.profitRate.toFixed(2)),
      거래횟수: r.tradeCount
    }));

    return {
      '1_계정요약': summarySheet,
      '2_보유포트폴리오': portfolioRows,
      '3_체결내역': orderRows,
      '4_실시간시세표': marketRows,
      '5_통합포인트랭킹': rankRows
    };
  }

  function downloadFallbackExcelXml(sheetsMap, baseFilename) {
    const escXml = v =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const worksheetsXml = Object.entries(sheetsMap)
      .map(([sheetName, rows]) => {
        const headers = rows.length ? Object.keys(rows[0]) : ['정보'];
        const headerRow = `<Row>${headers
          .map(h => `<Cell><Data ss:Type="String">${escXml(h)}</Data></Cell>`)
          .join('')}</Row>`;
        const bodyRows = rows
          .map(row => {
            const cells = headers
              .map(h => {
                const val = row[h];
                const isNum = typeof val === 'number' && Number.isFinite(val);
                return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escXml(val)}</Data></Cell>`;
              })
              .join('');
            return `<Row>${cells}</Row>`;
          })
          .join('');
        return `<Worksheet ss:Name="${escXml(sheetName.slice(0, 31))}"><Table>${headerRow}${bodyRows}</Table></Worksheet>`;
      })
      .join('');

    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<?mso-application progid="Excel.Sheet"?>` +
      `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
      worksheetsXml +
      `</Workbook>`;

    const blob = new Blob(['\uFEFF' + xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseFilename}.xls`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportStonksToExcel() {
    const user = getCurrentUser();
    const stamp = new Date().toISOString().slice(0, 10);
    const baseFilename = `STONKS95_포인트원장_${user.name}_${stamp}`;
    const sheetsMap = buildWorkbookSheetsData();

    const XLSX = await loadSheetJsLibrary();
    if (XLSX && XLSX.utils && typeof XLSX.writeFile === 'function') {
      const wb = XLSX.utils.book_new();
      Object.entries(sheetsMap).forEach(([sheetName, rows]) => {
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
      });
      XLSX.writeFile(wb, `${baseFilename}.xlsx`);
      beep('open');
      return { ok: true, message: `엑셀 통합 원장 저장 완료: ${baseFilename}.xlsx (5개 시트)` };
    }

    downloadFallbackExcelXml(sheetsMap, baseFilename);
    beep('open');
    return { ok: true, message: `엑셀 원장 파일 저장 완료: ${baseFilename}.xls (5개 시트)` };
  }

  // ------------------------------------------------------------
  // 미니 스파크라인 SVG 렌더링
  // ------------------------------------------------------------
  function renderSparklineSvg(history, isUp) {
    const arr = Array.isArray(history) && history.length >= 2 ? history : [1, 1];
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    const span = max - min || 1;
    const w = 64;
    const h = 18;
    const pts = arr
      .map((v, i) => {
        const x = ((i / (arr.length - 1)) * (w - 4) + 2).toFixed(1);
        const y = (h - 3 - ((v - min) / span) * (h - 6)).toFixed(1);
        return `${x},${y}`;
      })
      .join(' ');
    const stroke = isUp ? '#c00000' : '#0000b8';
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;"><polyline fill="none" stroke="${stroke}" stroke-width="1.8" points="${pts}"/></svg>`;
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
        min-height: 100%;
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
      .st95-sim-notice {
        background: #eef6ff;
        border: 2px solid #111111;
        color: #111111;
        padding: 5px 8px;
        font-size: 0.74rem;
        font-weight: 800;
        line-height: 1.4;
      }
      .st95-live-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        background: #d8e6f3;
        border: 2px solid #111111;
        padding: 6px 8px;
      }
      .st95-guest-banner {
        background: #fff3cd;
        border: 2px solid #111111;
        color: #111111;
        padding: 6px 8px;
        font-size: 0.76rem;
        font-weight: 800;
      }
      .st95-summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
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
        font-size: 0.86rem;
        font-weight: 900;
        margin-top: 2px;
      }
      .st95-pos { color: #c00000; }
      .st95-neg { color: #0000b8; }
      .st95-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        align-items: center;
      }
      .st95-btn {
        min-height: 30px;
        padding: 4px 10px;
        background: #c0c0c0;
        color: #111111;
        border-top: 2px solid #ffffff;
        border-left: 2px solid #ffffff;
        border-right: 2px solid #111111;
        border-bottom: 2px solid #111111;
        font-size: 0.75rem;
        font-weight: 900;
        cursor: pointer;
        touch-action: manipulation;
        white-space: nowrap;
      }
      .st95-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .st95-btn:active:not(:disabled),
      .st95-btn.active {
        background: #ffd83b;
        border-top: 2px solid #111111;
        border-left: 2px solid #111111;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
      }
      .st95-btn.buy { background: #ffcccc; }
      .st95-btn.sell { background: #cce5ff; }
      .st95-btn.live { background: #b8f7c4; }
      .st95-btn.excel { background: #1f7a3e; color: #ffffff; }
      .st95-panel {
        flex: 1 1 auto;
        background: #ffffff;
        border-top: 2px solid #808080;
        border-left: 2px solid #808080;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
        padding: 8px;
        overflow-x: auto;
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
        white-space: nowrap;
      }
      .st95-table th {
        background: #dfdfdf;
        font-weight: 900;
      }
      .st95-table tr.selected-row {
        background: #fff7c2;
      }
      .st95-badge-real {
        display: inline-block;
        padding: 1px 5px;
        background: #000080;
        color: #ffd83b;
        font-family: 'Consolas', monospace;
        font-size: 0.66rem;
        font-weight: 900;
      }
      .st95-badge-virt {
        display: inline-block;
        padding: 1px 5px;
        background: #666666;
        color: #ffffff;
        font-family: 'Consolas', monospace;
        font-size: 0.66rem;
        font-weight: 900;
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

  function startLiveAutoSync() {
    if (liveAutoSyncTimer) return;
    liveAutoSyncTimer = setInterval(() => {
      syncRealMarketQuotes({ silent: true });
    }, 15000);
  }

  function stopLiveAutoSync() {
    if (!liveAutoSyncTimer) return;
    clearInterval(liveAutoSyncTimer);
    liveAutoSyncTimer = null;
  }

  function renderStonksApp(targetContainer) {
    ensureStonksStyles();
    const container =
      targetContainer ||
      document.getElementById('stonks95-app-mount') ||
      document.querySelector('[data-app="stonks95"]');
    if (!container) return;

    const sess = getActiveSessionUserObj();
    const isGuest = isGuestPublicSession(sess);
    const user = getCurrentUser();
    const metrics = calcUserMetrics(user);
    const selected = getStock(state.selectedTicker);
    const pnlCls = metrics.profitRate >= 0 ? 'st95-pos' : 'st95-neg';
    const fxLabel =
      state.fxMode === 'FX_KRW'
        ? `실시간환율 원화환산 후 1,000원 = 1pt (1$=${state.usdKrwRate.toLocaleString()}원)`
        : '한국 1,000원 = 1 pt · 미국 $1 = 1 pt';

    container.innerHTML = `
      <div class="st95-root">
        <div class="st95-topbar">
          <div class="st95-user-badge">
            STONKS95.EXE · 접속자: ${safeEsc(user.name)} · 환산: ${fxLabel}
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="st95-btn" id="st95-toggle-fx" title="환산 기준 전환">
              기준: ${state.fxMode === 'FX_KRW' ? '환율연동(1,000원=1pt)' : '1,000원=$1=1pt'}
            </button>
            <button type="button" class="st95-btn" id="st95-switch-account" title="로그온 화면으로 이동하여 계정 전환">계정 전환</button>
            <button type="button" class="st95-btn excel" id="st95-export-xlsx">엑셀(.xlsx) 원장 저장</button>
          </div>
        </div>

        <div class="st95-sim-notice">
          [실시간 모의투자 안내] 한국(KRX)·미국(NASDAQ) 실제 주가를 실시간 수신(1,000원 = 1 pt / $1 = 1 pt)하여 반영합니다. 본 사이트의 매수·매도는 실제 증권시장 시세에 영향을 주지 않으며, 사이트 내 포인트 수익으로만 정산·표시됩니다.
        </div>

        ${
          isGuest
            ? `<div class="st95-guest-banner">[GUEST] 현재 '공용' 단말기 비로그인 모드입니다. 실시간 시세 및 포인트 랭킹 열람만 가능하며, 개인 계정으로 접속하면 초기 10,000 pt로 모의투자를 시작할 수 있습니다.</div>`
            : ''
        }

        <div class="st95-live-bar">
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="st95-btn live" id="st95-sync-real" ${isLiveSyncing ? 'disabled' : ''}>
              ${isLiveSyncing ? '실시간 시세 수신 중...' : '지금 시세 갱신'}
            </button>
            <button type="button" class="st95-btn ${liveAutoSyncTimer ? 'active' : ''}" id="st95-live-auto">
              실시간 자동수신: ${liveAutoSyncTimer ? 'ON (15초)' : 'OFF'}
            </button>
            <input id="st95-custom-ticker" class="st95-input" style="width:145px;" placeholder="티커 (005930, AMD)" />
            <button type="button" class="st95-btn" id="st95-add-ticker">+ 실시간 종목 편입</button>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="st95-btn" id="st95-tick-1">가상주 +1틱</button>
            <button type="button" class="st95-btn" id="st95-tick-auto">가상자동: ${autoTickTimer ? 'ON' : 'OFF'}</button>
          </div>
        </div>

        <div class="st95-summary-grid">
          <div class="st95-stat-box">
            <div class="st95-stat-label">총 평가 포인트</div>
            <div class="st95-stat-val">${formatPt(metrics.totalAsset)}</div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">가용 포인트 (주문가능)</div>
            <div class="st95-stat-val" style="color:#000080;">${formatPt(metrics.cash)}</div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">보유 주식 평가액</div>
            <div class="st95-stat-val">${formatPt(metrics.holdingsValue)}</div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">사이트 내 총 수익 / 수익률</div>
            <div class="st95-stat-val ${pnlCls}">
              ${formatSignedPt(metrics.profitAmount)} (${formatPct(metrics.profitRate)})
            </div>
          </div>
          <div class="st95-stat-box">
            <div class="st95-stat-label">평가손익 / 확정 실현손익</div>
            <div class="st95-stat-val" style="font-size:0.78rem;">
              <span class="${metrics.unrealizedPnl >= 0 ? 'st95-pos' : 'st95-neg'}">평가 ${formatSignedPt(metrics.unrealizedPnl)}</span>
              ·
              <span class="${metrics.realizedPnl >= 0 ? 'st95-pos' : 'st95-neg'}">실현 ${formatSignedPt(metrics.realizedPnl)}</span>
            </div>
          </div>
        </div>

        <div class="st95-tabs">
          <button type="button" class="st95-btn ${state.activeTab === 'market' ? 'active' : ''}" data-st-tab="market">호가/매수매도</button>
          <button type="button" class="st95-btn ${state.activeTab === 'portfolio' ? 'active' : ''}" data-st-tab="portfolio">보유 포트폴리오</button>
          <button type="button" class="st95-btn ${state.activeTab === 'orders' ? 'active' : ''}" data-st-tab="orders">체결원장 (${(user.orders || []).length})</button>
          <button type="button" class="st95-btn ${state.activeTab === 'rank' ? 'active' : ''}" data-st-tab="rank">통합 포인트 랭킹</button>
          <button type="button" class="st95-btn" id="st95-reset-seed" style="margin-left:auto;" ${isGuest ? 'disabled' : ''}>초기 10,000pt 리셋</button>
        </div>

        <div class="st95-panel" id="st95-tab-body">
          ${renderTabBody(user, selected, isGuest)}
        </div>

        <div class="st95-status-msg" id="st95-status">
          READY · 위탁수수료 0.15% · 최근 실시간 시세 반영: ${state.lastLiveSyncAt || '초기화 수신 중...'}
        </div>
      </div>
    `;

    bindStonksEvents(container, selected, isGuest);
  }

  function renderTabBody(user, selected, isGuest) {
    if (state.activeTab === 'portfolio') {
      const entries = Object.entries(user.holdings || {}).filter(([, p]) => p && p.shares > 0);
      if (!entries.length) {
        return `<div style="padding:12px;color:#555;">현재 보유 중인 주식이 없습니다. [호가/매수매도] 탭에서 가용 포인트로 한국·미국 종목을 매수해 보십시오.</div>`;
      }
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>구분</th>
              <th>종목</th>
              <th>보유수량</th>
              <th>평균단가</th>
              <th>현재가</th>
              <th>평가손익</th>
              <th>수익률</th>
              <th>정산</th>
            </tr>
          </thead>
          <tbody>
            ${entries
              .map(([ticker, pos]) => {
                const st = getStock(ticker);
                const cur = st ? st.price : pos.avgPrice;
                const pnl = roundPt2((cur - pos.avgPrice) * pos.shares);
                const rate = pos.avgPrice > 0 ? ((cur - pos.avgPrice) / pos.avgPrice) * 100 : 0;
                const cls = rate >= 0 ? 'st95-pos' : 'st95-neg';
                const badge =
                  st?.market === 'REAL'
                    ? `<span class="st95-badge-real">LIVE</span>`
                    : `<span class="st95-badge-virt">SIM</span>`;
                return `
                  <tr>
                    <td>${badge}</td>
                    <td><strong>${safeEsc(ticker)}</strong> ${safeEsc(st?.name || '')}</td>
                    <td>${pos.shares}주</td>
                    <td>${formatPt(pos.avgPrice, true)}</td>
                    <td>${formatPt(cur, true)}</td>
                    <td class="${cls}"><strong>${formatSignedPt(pnl)}</strong></td>
                    <td class="${cls}"><strong>${formatPct(rate)}</strong></td>
                    <td>
                      <button type="button" class="st95-btn sell" style="min-height:24px;padding:2px 6px;font-size:0.7rem;" data-st-sell-all="${safeEsc(ticker)}" data-st-sell-qty="${pos.shares}" ${isGuest ? 'disabled' : ''}>전량매도</button>
                    </td>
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
        return `<div style="padding:12px;color:#555;">전산 원장에 기록된 가상 체결 내역이 없습니다.</div>`;
      }
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>구분</th>
              <th>종목</th>
              <th>수량</th>
              <th>체결단가</th>
              <th>수수료</th>
              <th>실현손익</th>
              <th>체결시각</th>
            </tr>
          </thead>
          <tbody>
            ${orders
              .slice(0, 40)
              .map(o => {
                const timeStr = new Date(o.ts).toTimeString().slice(0, 8);
                const rPnl = o.type === 'SELL' ? roundPt2(o.realizedDelta || 0) : 0;
                const rCls = rPnl > 0 ? 'st95-pos' : rPnl < 0 ? 'st95-neg' : '';
                return `
                  <tr>
                    <td class="${o.type === 'BUY' ? 'st95-pos' : 'st95-neg'}"><strong>${
                  o.type === 'BUY' ? '매수' : '매도'
                }</strong></td>
                    <td>${safeEsc(o.ticker)} (${safeEsc(o.stockName || '')})</td>
                    <td>${o.shares}주</td>
                    <td>${formatPt(o.price, true)}</td>
                    <td>${formatPt(o.fee, true)}</td>
                    <td class="${rCls}">${o.type === 'SELL' ? `<strong>${formatSignedPt(rPnl)}</strong>` : '-'}</td>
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
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
          <span style="font-size:0.74rem;font-weight:800;color:#333;">※ 순위는 각 이용자의 <strong>총 보유 포인트 (가용 포인트 + 보유 주식 평가액)</strong> 합계 기준으로 산정됩니다.</span>
          <button type="button" class="st95-btn" id="st95-refresh-rank" style="min-height:26px;padding:2px 8px;font-size:0.72rem;">↻ 전산 원장 갱신</button>
        </div>
        <table class="st95-table">
          <thead>
            <tr>
              <th>순위</th>
              <th>이용자</th>
              <th>총 보유 포인트</th>
              <th>가용 포인트</th>
              <th>주식 평가액</th>
              <th>총 수익</th>
              <th>수익률</th>
              <th>체결</th>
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
                    <td>${safeEsc(r.name)} ${isCur ? '<strong>(접속중)</strong>' : ''}</td>
                    <td><strong>${formatPt(r.totalAsset)}</strong></td>
                    <td>${formatPt(r.cash)}</td>
                    <td>${formatPt(r.holdingsValue)}</td>
                    <td class="${cls}">${formatSignedPt(r.profitAmount)}</td>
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

    const filteredStocks = state.stocks.filter(st => {
      if (state.marketFilter === 'REAL') return st.market === 'REAL';
      if (state.marketFilter === 'VIRTUAL') return st.market !== 'REAL';
      return true;
    });

    const ownedQty = user.holdings[selected.ticker]?.shares || 0;
    const rawSub =
      selected.currency === 'USD'
        ? ` ($${Number(selected.rawPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`
        : selected.currency === 'KRW'
        ? ` (${Number(selected.rawPrice || 0).toLocaleString('ko-KR')}원)`
        : '';

    return `
      <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap;">
        <button type="button" class="st95-btn ${state.marketFilter === 'ALL' ? 'active' : ''}" data-st-filter="ALL">전체 (${state.stocks.length})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'REAL' ? 'active' : ''}" data-st-filter="REAL">실시간 상장주 (${state.stocks.filter(s => s.market === 'REAL').length})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'VIRTUAL' ? 'active' : ''}" data-st-filter="VIRTUAL">가상 테마주 (${state.stocks.filter(s => s.market !== 'REAL').length})</button>
      </div>

      <table class="st95-table">
        <thead>
          <tr>
            <th>구분</th>
            <th>티커</th>
            <th>종목명</th>
            <th>섹터</th>
            <th>환산현재가 (pt)</th>
            <th>등락</th>
            <th>추이</th>
            <th>보유</th>
          </tr>
        </thead>
        <tbody>
          ${filteredStocks
            .map(st => {
              const diffPct =
                st.prevPrice > 0 ? ((st.price - st.prevPrice) / st.prevPrice) * 100 : 0;
              const isUp = diffPct >= 0;
              const cls = isUp ? 'st95-pos' : 'st95-neg';
              const activeCls = st.ticker === selected.ticker ? 'selected-row' : '';
              const hQty = user.holdings[st.ticker]?.shares || 0;
              const badge =
                st.market === 'REAL'
                  ? `<span class="st95-badge-real">${st.isLiveSynced ? 'LIVE' : 'REAL'}</span>`
                  : `<span class="st95-badge-virt">SIM</span>`;
              const subNote =
                st.currency === 'USD'
                  ? ` <span style="color:#555;font-size:0.68rem;">($${Number(st.rawPrice || 0).toFixed(2)})</span>`
                  : st.currency === 'KRW'
                  ? ` <span style="color:#555;font-size:0.68rem;">(${Number(st.rawPrice || 0).toLocaleString('ko-KR')}원)</span>`
                  : '';

              return `
                <tr class="${activeCls}" data-st-row="${safeEsc(st.ticker)}" style="cursor:pointer;">
                  <td>${badge}</td>
                  <td><strong>${safeEsc(st.ticker)}</strong></td>
                  <td>${safeEsc(st.name)}</td>
                  <td>${safeEsc(st.sector)}</td>
                  <td><strong>${formatPt(st.price, true)}</strong>${subNote}</td>
                  <td class="${cls}">${formatPct(diffPct)}</td>
                  <td>${renderSparklineSvg(st.history, isUp)}</td>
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
          · 현재가 <strong>${formatPt(selected.price, true)}${rawSub}</strong> · 보유 <strong>${ownedQty}주</strong>
        </div>
        <label style="display:inline-flex;align-items:center;gap:4px;">
          수량:
          <input type="number" id="st95-qty" class="st95-input" style="width:78px;" min="0.01" step="any" value="1" ${isGuest ? 'disabled' : ''} />
        </label>
        <button type="button" class="st95-btn buy" id="st95-buy-btn" ${isGuest ? 'disabled' : ''}>매수 주문</button>
        <button type="button" class="st95-btn sell" id="st95-sell-btn" ${isGuest ? 'disabled' : ''}>매도 주문</button>
      </div>
    `;
  }

  function bindStonksEvents(container, selected, isGuest) {
    const statusEl = container.querySelector('#st95-status');
    const setStatus = (msg, isErr = false) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.style.color = isErr ? '#ff7675' : '#48dbfb';
    };

    container.querySelector('#st95-toggle-fx')?.addEventListener('click', () => {
      beep('click');
      state.fxMode = state.fxMode === 'FX_KRW' ? 'DIRECT' : 'FX_KRW';
      reapplyConversionMode();
      saveState();
      renderStonksApp(container);
      setStatus(
        state.fxMode === 'FX_KRW'
          ? `환산 기준 변경: 실시간 환율(${state.usdKrwRate}원) 원화 환산 후 1,000원 = 1 pt`
          : '환산 기준 변경: 한국 1,000원 = 1 pt · 미국 $1 = 1 pt'
      );
    });

    container.querySelector('#st95-switch-account')?.addEventListener('click', () => {
      beep('click');
      if (typeof window.logoutToLoginScreen === 'function') {
        window.logoutToLoginScreen();
      }
    });

    container.querySelector('#st95-export-xlsx')?.addEventListener('click', async () => {
      setStatus('엑셀 통합 원장(.xlsx) 생성 중...');
      const res = await exportStonksToExcel();
      setStatus(res.message, !res.ok);
    });

    container.querySelector('#st95-sync-real')?.addEventListener('click', async () => {
      beep('click');
      const res = await syncRealMarketQuotes();
      setStatus(res.message, !res.ok);
    });

    container.querySelector('#st95-live-auto')?.addEventListener('click', () => {
      beep('click');
      if (liveAutoSyncTimer) {
        stopLiveAutoSync();
      } else {
        syncRealMarketQuotes({ silent: true });
        startLiveAutoSync();
      }
      renderStonksApp(container);
    });

    container.querySelector('#st95-add-ticker')?.addEventListener('click', async () => {
      const input = container.querySelector('#st95-custom-ticker');
      const res = await addCustomRealTicker(input?.value);
      setStatus(res.message, !res.ok);
    });

    container.querySelector('#st95-custom-ticker')?.addEventListener('keydown', async e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const res = await addCustomRealTicker(e.target.value);
        setStatus(res.message, !res.ok);
      }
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

    container.querySelectorAll('[data-st-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        beep('click');
        state.marketFilter = btn.dataset.stFilter;
        saveState();
        renderStonksApp(container);
      });
    });

    container.querySelectorAll('[data-st-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        beep('click');
        state.activeTab = btn.dataset.stTab;
        saveState();
        renderStonksApp(container);
      });
    });

    container.querySelector('#st95-refresh-rank')?.addEventListener('click', async () => {
      beep('click');
      setStatus('중앙 전산실 회원 포인트 원장을 조회하는 중...');
      const apiUrl = getGasUrl();
      if (apiUrl) {
        try {
          const res = await fetch(`${apiUrl}?action=users`, { redirect: 'follow' });
          const json = await res.json();
          if (json?.status === 'success' && Array.isArray(json.users)) {
            window.registeredOsUsers = json.users;
          }
        } catch {}
      }
      renderStonksApp(container);
      setStatus('통합 포인트 랭킹 갱신이 완료되었습니다.');
    });

    container.querySelector('#st95-reset-seed')?.addEventListener('click', () => {
      if (isGuest) return;
      const res = resetCurrentUserSeed(DEFAULT_SEED_POINTS);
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

    container.querySelectorAll('[data-st-sell-all]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isGuest) return;
        const ticker = btn.dataset.stSellAll;
        const qty = Number(btn.dataset.stSellQty) || 0;
        const res = executeOrder('SELL', ticker, qty);
        setStatus(res.message, !res.ok);
      });
    });

    container.querySelector('#st95-buy-btn')?.addEventListener('click', () => {
      if (isGuest) return;
      const qty = container.querySelector('#st95-qty')?.value;
      const res = executeOrder('BUY', selected.ticker, qty);
      setStatus(res.message, !res.ok);
    });

    container.querySelector('#st95-sell-btn')?.addEventListener('click', () => {
      if (isGuest) return;
      const qty = container.querySelector('#st95-qty')?.value;
      const res = executeOrder('SELL', selected.ticker, qty);
      setStatus(res.message, !res.ok);
    });
  }

  function syncWithSessionUser() {
    const sess = getActiveSessionUserObj();
    const sessName = String(sess?.username || '').trim();
    if (!sessName) return;

    state.currentUser = sessName;
    if (!state.users[sessName]) {
      const initPts = typeof sess.points === 'number' ? sess.points : DEFAULT_SEED_POINTS;
      state.users[sessName] = createDefaultUser(sessName, initPts);
    } else if (typeof sess.points === 'number' && !isGuestPublicSession(sess)) {
      state.users[sessName].cash = Math.max(0, roundPt2(sess.points));
    }
    saveState();

    if (typeof window.updateShellPointsBadge === 'function') {
      window.updateShellPointsBadge(state.users[sessName].cash);
    }
  }

  function openStonksWindow() {
    syncWithSessionUser();
    startLiveAutoSync();
    if (typeof window.openWindow === 'function') {
      window.openWindow('win-stonks');
    } else {
      document.getElementById('win-stonks')?.classList.add('open', 'focused');
    }
    setTimeout(() => {
      renderStonksApp();
      syncRealMarketQuotes({ silent: true });
    }, 20);
  }

  window.addEventListener('DOMContentLoaded', () => {
    syncWithSessionUser();
    startLiveAutoSync();
    renderStonksApp();
    syncRealMarketQuotes({ silent: true });
  });

  window.addEventListener('user:login', () => {
    syncWithSessionUser();
    renderStonksApp();
  });

  window.addEventListener('auth:login', () => {
    syncWithSessionUser();
    renderStonksApp();
  });

  window.awardArchivePoints = awardArchivePoints;
  window.spendArchivePoints = spendArchivePoints;
  window.getUserPoints = getUserPoints;

  window.Stonks95App = {
    open: openStonksWindow,
    render: renderStonksApp,
    syncReal: syncRealMarketQuotes,
    addTicker: addCustomRealTicker,
    exportExcel: exportStonksToExcel,
    tick: simulateMarketTick,
    buy: (ticker, shares) => executeOrder('BUY', ticker, shares),
    sell: (ticker, shares) => executeOrder('SELL', ticker, shares),
    resetSeed: resetCurrentUserSeed,
    awardPoints: awardArchivePoints,
    spendPoints: spendArchivePoints,
    getUserPoints,
    getRankings,
    getState: () => JSON.parse(JSON.stringify(state))
  };
})();
