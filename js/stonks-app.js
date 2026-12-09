// ============================================================
// MY-ARCHIVE 95 OS — STONKS95.EXE Real & Mock Stock Trading App
// Live KR/US Market Quotes (FX Converted), Portfolio, Ranking & Excel (.xlsx) Export
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.stonksApp = 'v2026.12.09-stonks95-live-xlsx';

  const STORAGE_KEY = 'myarchive95_stonks_state_v2';
  const DEFAULT_SEED_MONEY = 10000000; // 1,000만 원
  const FEE_RATE = 0.0015; // 0.15% 거래 수수료
  const DEFAULT_USD_KRW = 1430;

  const DEFAULT_STOCKS = [
    // 한국 실제 상장 종목 (KRX)
    {
      ticker: '005930.KS',
      name: '삼성전자',
      sector: 'KRX · 반도체',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 56800,
      price: 56800,
      prevPrice: 55900,
      history: [55200, 55600, 56100, 55900, 56800]
    },
    {
      ticker: '000660.KS',
      name: 'SK하이닉스',
      sector: 'KRX · AI메모리',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 184500,
      price: 184500,
      prevPrice: 180200,
      history: [176000, 178500, 181000, 180200, 184500]
    },
    {
      ticker: '035420.KS',
      name: 'NAVER',
      sector: 'KRX · 인터넷/AI',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 204500,
      price: 204500,
      prevPrice: 201000,
      history: [197500, 199000, 202000, 201000, 204500]
    },
    {
      ticker: '005380.KS',
      name: '현대차',
      sector: 'KRX · 모빌리티',
      market: 'REAL',
      currency: 'KRW',
      rawPrice: 218000,
      price: 218000,
      prevPrice: 220500,
      history: [223000, 221500, 220000, 220500, 218000]
    },
    // 미국 실제 상장 종목 (NASDAQ/NYSE — 실시간 환율 반영 원화 환산)
    {
      ticker: 'NVDA',
      name: 'NVIDIA (엔비디아)',
      sector: 'NASDAQ · AI칩',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 138.5,
      price: Math.round(138.5 * DEFAULT_USD_KRW),
      prevPrice: Math.round(134.2 * DEFAULT_USD_KRW),
      history: [131.0, 133.5, 135.8, 134.2, 138.5]
    },
    {
      ticker: 'AAPL',
      name: 'Apple (애플)',
      sector: 'NASDAQ · 빅테크',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 242.8,
      price: Math.round(242.8 * DEFAULT_USD_KRW),
      prevPrice: Math.round(240.1 * DEFAULT_USD_KRW),
      history: [237.4, 239.0, 241.2, 240.1, 242.8]
    },
    {
      ticker: 'TSLA',
      name: 'Tesla (테슬라)',
      sector: 'NASDAQ · EV/로봇',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 389.2,
      price: Math.round(389.2 * DEFAULT_USD_KRW),
      prevPrice: Math.round(395.0 * DEFAULT_USD_KRW),
      history: [375.0, 384.0, 398.5, 395.0, 389.2]
    },
    {
      ticker: 'QQQ',
      name: 'Invesco QQQ ETF',
      sector: 'NASDAQ · 지수ETF',
      market: 'REAL',
      currency: 'USD',
      rawPrice: 521.4,
      price: Math.round(521.4 * DEFAULT_USD_KRW),
      prevPrice: Math.round(517.6 * DEFAULT_USD_KRW),
      history: [512.0, 515.3, 518.9, 517.6, 521.4]
    },
    // MY-ARCHIVE 95 가상 테마주
    {
      ticker: 'LIB95',
      name: '문헌정보테크',
      sector: '가상 · 도서관인프라',
      market: 'VIRTUAL',
      currency: 'KRW',
      rawPrice: 42500,
      price: 42500,
      prevPrice: 41200,
      history: [39800, 40500, 41200, 41900, 42500]
    },
    {
      ticker: 'FROG',
      name: '개구리펌웨어',
      sector: '가상 · 임베디드MCU',
      market: 'VIRTUAL',
      currency: 'KRW',
      rawPrice: 28400,
      price: 28400,
      prevPrice: 29100,
      history: [27500, 28900, 29600, 29100, 28400]
    },
    {
      ticker: 'PTM79',
      name: '상변화쿨링랩',
      sector: '가상 · 하드웨어열관리',
      market: 'VIRTUAL',
      currency: 'KRW',
      rawPrice: 83200,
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
      holdings: {},
      orders: [],
      createdAt: new Date().toISOString()
    };
  }

  function createInitialState() {
    const users = {
      문태양: createDefaultUser('문태양', DEFAULT_SEED_MONEY),
      공용: createDefaultUser('공용', DEFAULT_SEED_MONEY)
    };
    users.문태양.holdings['005930.KS'] = { shares: 20, avgPrice: 55900 };
    users.문태양.cash -= 20 * 55900;
    users.문태양.orders.push({
      id: 'ORD-INIT-1',
      ts: new Date().toISOString(),
      type: 'BUY',
      ticker: '005930.KS',
      stockName: '삼성전자',
      shares: 20,
      price: 55900,
      fee: 0,
      total: 1118000
    });

    return {
      currentUser: '문태양',
      tickCount: 0,
      activeTab: 'market',
      marketFilter: 'ALL', // ALL | REAL | VIRTUAL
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

  // ------------------------------------------------------------
  // 실제 주식 시세 연동 (Yahoo Finance Chart API + 다중 CORS 프록시)
  // ------------------------------------------------------------
  function normalizeInputSymbol(raw) {
    const clean = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9.\-=^]/g, '');
    if (!clean) return '';
    // 한국 6자리 숫자 종목코드 입력 시 자동으로 .KS 부여
    if (/^\d{6}$/.test(clean)) return `${clean}.KS`;
    return clean;
  }

  async function fetchYahooChartJson(symbol) {
    const targetUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      symbol
    )}?interval=1d&range=5d`;
    const endpoints = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
      `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`
    ];

    for (const url of endpoints) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 6500);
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
    if (isLiveSyncing) return { ok: false, message: '이미 실제 시세를 동기화하는 중입니다.' };
    isLiveSyncing = true;
    if (!options.silent) renderStonksApp();

    try {
      // 1. USD/KRW 실시간 환율 조회
      const fxResult = await fetchYahooChartJson('USDKRW=X');
      if (fxResult?.meta?.regularMarketPrice > 500) {
        state.usdKrwRate = Math.round(fxResult.meta.regularMarketPrice * 10) / 10;
      }

      // 2. 등록된 모든 REAL 종목 병렬 시세 갱신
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

          const fx = currency === 'KRW' ? 1 : state.usdKrwRate || DEFAULT_USD_KRW;
          st.currency = currency;
          st.rawPrice = rawNow;
          st.prevPrice = Math.max(1, Math.round(rawPrev * fx));
          st.price = Math.max(1, Math.round(rawNow * fx));
          if (meta.shortName || meta.longName) {
            st.name = st.name.includes('(') ? st.name : (meta.shortName || st.name);
          }
          if (closes.length >= 2) {
            st.history = closes.slice(-10);
          } else {
            st.history = [...(st.history || []).slice(-9), rawNow];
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
          message: `실제 시세 ${updatedCount}종목 동기화 완료 (환율 1$ = ${state.usdKrwRate.toLocaleString()}원 · ${state.lastLiveSyncAt})`
        };
      }

      isLiveSyncing = false;
      renderStonksApp();
      return {
        ok: false,
        message: '실시간 시세 서버 응답 지연 — 로컬 기준가 유지 (네트워크 확인 후 재시도)'
      };
    } catch {
      isLiveSyncing = false;
      renderStonksApp();
      return { ok: false, message: '실제 시세 동기화 중 네트워크 오류가 발생했습니다.' };
    }
  }

  async function addCustomRealTicker(rawSymbol) {
    const symbol = normalizeInputSymbol(rawSymbol);
    if (!symbol) return { ok: false, message: '티커(예: 005930, AAPL, MSFT)를 입력하세요.' };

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
    // 6자리 숫자였는데 .KS 실패 시 코스닥(.KQ) 재시도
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
    const currency = String(meta.currency || (finalSymbol.endsWith('.KS') || finalSymbol.endsWith('.KQ') ? 'KRW' : 'USD')).toUpperCase();
    const rawNow = Number(meta.regularMarketPrice);
    const rawPrev = Number(meta.chartPreviousClose || meta.previousClose || rawNow);
    const fx = currency === 'KRW' ? 1 : state.usdKrwRate || DEFAULT_USD_KRW;
    const closes = (result.indicators?.quote?.[0]?.close || []).filter(
      v => typeof v === 'number' && Number.isFinite(v)
    );

    const newStock = {
      ticker: finalSymbol,
      name: String(meta.shortName || meta.symbol || finalSymbol).slice(0, 24),
      sector: `${meta.exchangeName || (currency === 'KRW' ? 'KRX' : 'US')} · 실시간`,
      market: 'REAL',
      currency,
      rawPrice: rawNow,
      price: Math.max(1, Math.round(rawNow * fx)),
      prevPrice: Math.max(1, Math.round(rawPrev * fx)),
      history: closes.length >= 2 ? closes.slice(-10) : [rawPrev, rawNow],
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
      message: `실제 종목 [${newStock.ticker} · ${newStock.name}] 추가 완료 (${formatKrw(newStock.price)})`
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
        if (st.market === 'REAL') return; // 실제 주식은 가상 랜덤 틱에서 제외
        st.prevPrice = st.price;
        const deltaPct = (Math.random() - 0.485) * 0.095;
        const nextPrice = Math.max(1000, Math.round((st.price * (1 + deltaPct)) / 100) * 100);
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
  // 매수 / 매도 주문 체결
  // ------------------------------------------------------------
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
    user.orders = [order, ...(user.orders || [])].slice(0, 200);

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

  // ------------------------------------------------------------
  // 엑셀 시트(.xlsx) 저장 (SheetJS 동적 로드 + 오프라인 XML .xls 폴백)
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
        적용환율_USDKRW: state.usdKrwRate,
        초기시드머니: user.seedMoney,
        주문가능예수금: metrics.cash,
        주식평가액: metrics.holdingsValue,
        총평가자산: metrics.totalAsset,
        누적손익금액: metrics.profitAmount,
        누적수익률_PCT: Number(metrics.profitRate.toFixed(2))
      }
    ];

    const portfolioRows = Object.entries(user.holdings || {})
      .filter(([, p]) => p && p.shares > 0)
      .map(([ticker, pos]) => {
        const st = getStock(ticker);
        const cur = st ? st.price : pos.avgPrice;
        const evalAmt = cur * pos.shares;
        const pnl = (cur - pos.avgPrice) * pos.shares;
        const roi = pos.avgPrice > 0 ? ((cur - pos.avgPrice) / pos.avgPrice) * 100 : 0;
        return {
          티커: ticker,
          종목명: st?.name || ticker,
          구분: st?.market === 'REAL' ? '실제주식' : '가상테마주',
          보유수량: pos.shares,
          평균매입가_KRW: pos.avgPrice,
          현재가_KRW: cur,
          평가금액_KRW: evalAmt,
          평가손익_KRW: pnl,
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
      체결단가_KRW: o.price,
      거래수수료_KRW: o.fee,
      정산총액_KRW: o.total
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
        데이터구분: st.market === 'REAL' ? '실제시세' : '가상시세',
        원화현재가_KRW: st.price,
        원래통화: st.currency || 'KRW',
        원래통화가: st.rawPrice || st.price,
        전일대비등락률_PCT: Number(diffPct.toFixed(2))
      };
    });

    const rankRows = getRankings().map((r, idx) => ({
      순위: idx + 1,
      이용자: r.name,
      초기시드머니: r.seedMoney,
      총평가자산: r.totalAsset,
      누적손익금액: r.profitAmount,
      수익률_PCT: Number(r.profitRate.toFixed(2)),
      거래횟수: r.tradeCount
    }));

    return {
      '1_계정요약': summarySheet,
      '2_보유포트폴리오': portfolioRows,
      '3_체결내역': orderRows,
      '4_실시간시세표': marketRows,
      '5_수익률랭킹': rankRows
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
    const baseFilename = `STONKS95_투자내역_${user.name}_${stamp}`;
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
      return { ok: true, message: `엑셀 통합 문서 저장 완료: ${baseFilename}.xlsx (5개 시트)` };
    }

    downloadFallbackExcelXml(sheetsMap, baseFilename);
    beep('open');
    return { ok: true, message: `엑셀 시트 파일 저장 완료: ${baseFilename}.xls (5개 시트)` };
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
      .st95-summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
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
            STONKS95.EXE · USER: ${safeEsc(user.name)} · FX: 1$=${state.usdKrwRate.toLocaleString()}원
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
            <input id="st95-new-user" class="st95-input" style="width:82px;" placeholder="새 ID" />
            <button type="button" class="st95-btn" id="st95-add-user">접속/등록</button>
            <button type="button" class="st95-btn excel" id="st95-export-xlsx">📊 엑셀(.xlsx) 저장</button>
          </div>
        </div>

        <div class="st95-live-bar">
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="st95-btn live" id="st95-sync-real" ${isLiveSyncing ? 'disabled' : ''}>
              ${isLiveSyncing ? '⏳ 실제 시세 수신 중...' : '🌐 실제 시세 동기화'}
            </button>
            <button type="button" class="st95-btn" id="st95-live-auto">
              실시간 자동갱신: ${liveAutoSyncTimer ? 'ON (30초)' : 'OFF'}
            </button>
            <input id="st95-custom-ticker" class="st95-input" style="width:140px;" placeholder="티커 (005930, AMD)" />
            <button type="button" class="st95-btn" id="st95-add-ticker">+ 실제 종목 추가</button>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="st95-btn" id="st95-tick-1">가상주 +1틱</button>
            <button type="button" class="st95-btn" id="st95-tick-auto">가상자동: ${autoTickTimer ? 'ON' : 'OFF'}</button>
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
          <button type="button" class="st95-btn ${state.activeTab === 'market' ? 'active' : ''}" data-st-tab="market">호가/매수매도</button>
          <button type="button" class="st95-btn ${state.activeTab === 'portfolio' ? 'active' : ''}" data-st-tab="portfolio">포트폴리오</button>
          <button type="button" class="st95-btn ${state.activeTab === 'orders' ? 'active' : ''}" data-st-tab="orders">체결내역 (${(user.orders || []).length})</button>
          <button type="button" class="st95-btn ${state.activeTab === 'rank' ? 'active' : ''}" data-st-tab="rank">수익률 랭킹</button>
          <button type="button" class="st95-btn" id="st95-reset-seed" style="margin-left:auto;">시드 초기화</button>
        </div>

        <div class="st95-panel" id="st95-tab-body">
          ${renderTabBody(user, selected)}
        </div>

        <div class="st95-status-msg" id="st95-status">
          READY · 수수료 0.15% · 최근 실제시세 동기화: ${state.lastLiveSyncAt || '대기중 (상단 [실제 시세 동기화] 클릭)'}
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
              <th>구분</th>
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
                const badge =
                  st?.market === 'REAL'
                    ? `<span class="st95-badge-real">LIVE</span>`
                    : `<span class="st95-badge-virt">SIM</span>`;
                return `
                  <tr>
                    <td>${badge}</td>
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
              .slice(0, 40)
              .map(o => {
                const timeStr = new Date(o.ts).toTimeString().slice(0, 8);
                return `
                  <tr>
                    <td class="${o.type === 'BUY' ? 'st95-pos' : 'st95-neg'}"><strong>${
                  o.type === 'BUY' ? '매수' : '매도'
                }</strong></td>
                    <td>${safeEsc(o.ticker)} (${safeEsc(o.stockName || '')})</td>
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

    const filteredStocks = state.stocks.filter(st => {
      if (state.marketFilter === 'REAL') return st.market === 'REAL';
      if (state.marketFilter === 'VIRTUAL') return st.market !== 'REAL';
      return true;
    });

    const ownedQty = user.holdings[selected.ticker]?.shares || 0;
    const rawSub =
      selected.currency === 'USD'
        ? ` ($${Number(selected.rawPrice || 0).toFixed(2)})`
        : '';

    return `
      <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap;">
        <button type="button" class="st95-btn ${state.marketFilter === 'ALL' ? 'active' : ''}" data-st-filter="ALL">전체 (${state.stocks.length})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'REAL' ? 'active' : ''}" data-st-filter="REAL">🌐 실제 주식 (${state.stocks.filter(s => s.market === 'REAL').length})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'VIRTUAL' ? 'active' : ''}" data-st-filter="VIRTUAL">🎮 가상 테마주 (${state.stocks.filter(s => s.market !== 'REAL').length})</button>
      </div>

      <table class="st95-table">
        <thead>
          <tr>
            <th>구분</th>
            <th>티커</th>
            <th>종목명</th>
            <th>섹터</th>
            <th>원화현재가</th>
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
              const usdNote =
                st.currency === 'USD'
                  ? ` <span style="color:#555;font-size:0.68rem;">($${Number(st.rawPrice || 0).toFixed(2)})</span>`
                  : '';

              return `
                <tr class="${activeCls}" data-st-row="${safeEsc(st.ticker)}" style="cursor:pointer;">
                  <td>${badge}</td>
                  <td><strong>${safeEsc(st.ticker)}</strong></td>
                  <td>${safeEsc(st.name)}</td>
                  <td>${safeEsc(st.sector)}</td>
                  <td><strong>${formatKrw(st.price)}</strong>${usdNote}</td>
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
          · 현재가 <strong>${formatKrw(selected.price)}${rawSub}</strong> · 보유 <strong>${ownedQty}주</strong>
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

    container.querySelector('#st95-export-xlsx')?.addEventListener('click', async () => {
      setStatus('엑셀 통합 문서(.xlsx) 생성 중...');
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
        clearInterval(liveAutoSyncTimer);
        liveAutoSyncTimer = null;
      } else {
        syncRealMarketQuotes({ silent: true });
        liveAutoSyncTimer = setInterval(() => syncRealMarketQuotes({ silent: true }), 30000);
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
    setTimeout(() => {
      renderStonksApp();
      syncRealMarketQuotes({ silent: true });
    }, 20);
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
    syncReal: syncRealMarketQuotes,
    addTicker: addCustomRealTicker,
    exportExcel: exportStonksToExcel,
    tick: simulateMarketTick,
    buy: (ticker, shares) => executeOrder('BUY', ticker, shares),
    sell: (ticker, shares) => executeOrder('SELL', ticker, shares),
    switchUser: switchOrCreateUser,
    resetSeed: resetCurrentUserSeed,
    getRankings,
    getState: () => JSON.parse(JSON.stringify(state))
  };
})();
